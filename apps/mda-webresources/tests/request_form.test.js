"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const RequestForm = require("../al_caseflow_request_form.js");
const { makeForm } = require("./form_mock.js");
const { RequestStatus: Status, AssignmentRole: Role } = RequestForm;
const requestId = "11111111-1111-4111-8111-111111111111";
const userId = "22222222-2222-4222-8222-222222222222";
const teamId = "33333333-3333-4333-8333-333333333333";
const workId = "44444444-4444-4444-8444-444444444444";
const assignmentId = "55555555-5555-4555-8555-555555555555";
const options = { transitionApiDeployed: true, clientOpId: "synthetic-operation", correlationId: "synthetic-correlation" };
const response = body => ({ ok: true, json: async () => body });
const officer = { RequestId: requestId, AssignmentRole: Role.Officer, AssigneeUserId: userId };
const editableForm = (status = Status.AssignedToOfficer, settings) => makeForm({
    ...Object.fromEntries(RequestForm.StaticReadOnlyFields.map(name => [name, null])),
    al_requeststatus: status, statecode: 0, al_name: "Synthetic case", al_description: "Synthetic description"
}, settings);
function mockXrm(execute) {
    const calls = { execute: 0, crud: 0, requests: [] };
    const forbidden = () => { calls.crud++; throw new Error("Unexpected CRUD"); };
    return { calls, xrm: { WebApi: { updateRecord: forbidden, createRecord: forbidden, deleteRecord: forbidden,
        online: { execute: async req => { calls.execute++; calls.requests.push(req); return execute(req); } } } } };
}

for (const status of [Status.Approved, Status.Rejected, Status.Closed]) {
    test(`terminal status ${status} locks editable and protected controls`, () => {
        const mock = editableForm(status);
        RequestForm.onLoad(mock.context);
        for (const control of mock.controls.values()) if (control.setDisabled) assert.equal(control.disabled, true);
    });
}
test("InReview leaves editable controls enabled and static fields disabled, including headers", () => {
    const mock = editableForm(Status.InReview);
    const header = { disabled: false, setDisabled(flag) { this.disabled = flag; } };
    mock.attributes.get("ownerid").controls.push(header);
    RequestForm.onLoad(mock.context);
    assert.equal(mock.controls.get("al_name").disabled, false);
    RequestForm.StaticReadOnlyFields.forEach(name => assert.equal(mock.controls.get(name).disabled, true));
    assert.equal(header.disabled, true);
});
test("repeated load restores only locks owned by this handler", () => {
    const mock = editableForm(Status.Closed);
    mock.controls.get("al_description").disabled = true;
    RequestForm.onLoad(mock.context);
    RequestForm.onLoad(mock.context);
    mock.attributes.get("al_requeststatus").value = Status.InReview;
    RequestForm.onLoad(mock.context);
    assert.equal(mock.controls.get("al_name").disabled, false);
    assert.equal(mock.controls.get("al_description").disabled, true);
    assert.equal(mock.controls.get("al_requeststatus").disabled, true);
});
for (const fallbackTabs of [false, true]) {
    test(`capabilities toggle both tabs (fallback=${fallbackTabs})`, () => {
        const mock = editableForm(Status.InReview, { fallbackTabs });
        for (const [technical, additional] of [[false, true], [true, false], [false, false], [true, true]]) {
            RequestForm.onLoad(mock.context, { requestTypeCapabilities: {
                al_requirestechnicalwork: technical, al_allowsadditionalinfo: additional } });
            assert.deepEqual([...mock.tabs.values()].map(tab => tab.visible), [technical, additional]);
        }
    });
}
test("capabilities can come from lookup or available attributes; unknown leaves layout intact", () => {
    const lookup = makeForm({ al_requesttypeid: [{ al_requirestechnicalwork: false, al_allowsadditionalinfo: true }] });
    RequestForm.onLoad(lookup.context);
    assert.deepEqual([...lookup.tabs.values()].map(tab => tab.visible), [false, true]);
    const fields = makeForm({ al_requirestechnicalwork: true, al_allowsadditionalinfo: false });
    RequestForm.onLoad(fields.context);
    assert.deepEqual([...fields.tabs.values()].map(tab => tab.visible), [true, false]);
    const unknown = editableForm();
    unknown.tabs.get("tab_technical_work").visible = false;
    RequestForm.onLoad(unknown.context);
    assert.equal(unknown.tabs.get("tab_technical_work").visible, false);
});
test("canStartReview allows only assigned, active, existing records", () => {
    for (const status of Object.values(Status)) assert.equal(RequestForm.canStartReview(editableForm(status).form), status === Status.AssignedToOfficer);
    assert.equal(RequestForm.canStartReview(editableForm(undefined, { formType: 1 }).form), false);
    const inactive = editableForm();
    inactive.attributes.get("statecode").value = 1;
    assert.equal(RequestForm.canStartReview(inactive.form), false);
    inactive.attributes.get("statecode").value = null;
    assert.equal(RequestForm.canStartReview(inactive.form), false);
});
test("start review request has the seven frozen inputs and unbound action metadata", () => {
    const req = RequestForm.buildStartReviewRequest({ requestId: `{${requestId}}`, clientOpId: "attempt", reason: "Synthetic reason", correlationId: "correlation" });
    assert.deepEqual(JSON.parse(JSON.stringify(req)), { RequestId: requestId, TargetStatus: 120910003,
        Action: "StartReview", ActorChannel: 120910001, OperationKey: `START_REVIEW|${requestId}|attempt`,
        Reason: "Synthetic reason", CorrelationId: "correlation" });
    const metadata = req.getMetadata();
    assert.equal(metadata.operationName, "al_TransitionRequestStatus");
    assert.equal(metadata.boundParameter, null);
    assert.equal(metadata.operationType, 0);
    assert.equal(metadata.parameterTypes.RequestId.typeName, "Edm.Guid");
    assert.equal(metadata.parameterTypes.ActorChannel.typeName, "Edm.Int32");
    assert.deepEqual(Object.keys(metadata.parameterTypes).sort(), Object.keys(req).sort());
    assert.throws(() => RequestForm.buildStartReviewRequest({ requestId, clientOpId: "" }));
});
test("default and false deployment gate perform zero API or CRUD calls", async () => {
    const mock = editableForm();
    const api = mockXrm(() => { throw new Error("Must not execute"); });
    for (const gate of [undefined, false, "true"]) {
        assert.deepEqual(await RequestForm.startReview(mock.form, { xrm: api.xrm, transitionApiDeployed: gate }), { executed: false, reason: "API_NOT_DEPLOYED" });
    }
    assert.equal(api.calls.execute, 0);
    assert.equal(api.calls.crud, 0);
    assert.equal(mock.history.at(-1).level, "WARNING");
});
test("deployed start review rejects ineligible records before execute", async () => {
    const api = mockXrm(() => response({ Success: true }));
    assert.deepEqual(await RequestForm.startReview(editableForm(Status.Closed).form, { ...options, xrm: api.xrm }), { executed: false, reason: "NOT_ELIGIBLE" });
    assert.equal(api.calls.execute, 0);
});
for (const duplicate of [false, true]) {
    test(`deployed transition refreshes form and history; duplicate=${duplicate}`, async () => {
        const mock = editableForm();
        const api = mockXrm(() => response({ Success: true, WasDuplicate: duplicate, CurrentStatus: Status.InReview }));
        assert.deepEqual(await RequestForm.startReview(mock.form, { ...options, xrm: api.xrm }), { executed: true, wasDuplicate: duplicate });
        assert.equal(api.calls.execute, 1);
        assert.equal(api.calls.crud, 0);
        assert.equal(mock.stats.refresh, 1);
        assert.equal(mock.stats.subgrid, 1);
        assert.equal(mock.history.length, duplicate ? 0 : 1);
        assert.equal(RequestForm.canStartReview(mock.form), true);
    });
}
test("double clicks and concurrent contexts for the same record execute once", async () => {
    const mock = editableForm();
    let finish;
    const api = mockXrm(() => new Promise(resolve => { finish = resolve; }));
    const first = RequestForm.startReview(mock.form, { ...options, xrm: api.xrm });
    assert.equal(RequestForm.canStartReview(mock.form), false);
    for (const form of [mock.form, editableForm().form]) {
        assert.equal(RequestForm.canStartReview(form), false);
        assert.deepEqual(await RequestForm.startReview(form, { ...options, xrm: api.xrm }), { executed: false, reason: "IN_FLIGHT" });
    }
    finish(response({ WasDuplicate: true }));
    await first;
    assert.equal(api.calls.execute, 1);
    assert.equal(RequestForm.canStartReview(mock.form), true);
});
for (const kind of ["exception", "http", "business", "json"]) {
    test(`transition failure is sanitized and releases guard (${kind})`, async () => {
        const mock = editableForm();
        const secret = "SYNTHETIC_PRIVATE_DETAIL";
        const api = mockXrm(() => {
            if (kind === "exception") throw new Error(secret);
            if (kind === "http") return { ok: false, json: async () => ({ message: secret }) };
            if (kind === "json") return { ok: true, json: async () => { throw new Error(secret); } };
            return response({ Success: false, message: secret });
        });
        const result = await RequestForm.startReview(mock.form, { ...options, xrm: api.xrm });
        assert.equal(result.executed, false);
        assert.equal(result.reason, "API_ERROR");
        assert.equal(mock.history.at(-1).level, "ERROR");
        assert.equal(JSON.stringify(mock.history).includes(secret), false);
        assert.equal(RequestForm.canStartReview(mock.form), true);
        assert.equal(api.calls.crud, 0);
        assert.equal(mock.stats.refresh, 1);
    });
}
test("uncertain failure retains the automatically generated operation key for retry", async () => {
    const mock = editableForm(undefined, { id: "66666666-6666-4666-8666-666666666666" });
    const api = mockXrm(() => { if (api.calls.execute === 1) throw new Error("Synthetic failure"); return response({ WasDuplicate: true }); });
    await RequestForm.startReview(mock.form, { transitionApiDeployed: true, xrm: api.xrm });
    const result = await RequestForm.startReview(mock.form, { transitionApiDeployed: true, xrm: api.xrm });
    assert.equal(result.wasDuplicate, true);
    assert.equal(api.calls.requests[0].OperationKey, api.calls.requests[1].OperationKey);
});
test("refresh failure after success does not report the operation as unexecuted", async () => {
    const mock = editableForm();
    mock.form.data.refresh = async () => { throw new Error("SYNTHETIC_PRIVATE_DETAIL"); };
    const api = mockXrm(() => response({ Success: true }));
    const result = await RequestForm.startReview(mock.form, { ...options, xrm: api.xrm });
    assert.equal(result.executed, true);
    assert.equal(result.reason, "REFRESH_FAILED");
    assert.equal(JSON.stringify(mock.history).includes("SYNTHETIC_PRIVATE_DETAIL"), false);
});
const invalidAssignments = [
    ["missing request", { ...officer, RequestId: null }],
    ["invalid role", { ...officer, AssignmentRole: 123 }],
    ["neither assignee", { ...officer, AssigneeUserId: null }],
    ["both assignees", { ...officer, AssigneeTeamId: teamId }],
    ["technician without work", { ...officer, AssignmentRole: Role.Technician }],
    ["officer with work", { ...officer, WorkItemId: workId }],
    ["reassignment blank reason", { ...officer, isReassignment: true, Reason: "  " }]
];
for (const [name, input] of invalidAssignments) {
    test(`assignment rejects ${name} without executing`, async () => {
        const api = mockXrm(() => response({}));
        assert.equal(RequestForm.validateAssignWorkInput(input).valid, false);
        assert.throws(() => RequestForm.buildAssignCaseWorkRequest(input));
        await assert.rejects(RequestForm.assignCaseWork(api.xrm, input));
        assert.equal(api.calls.execute, 0);
    });
}
test("assignment uses exact KB-C11 eight inputs and four outputs, with optional key", async () => {
    const expected = { AssignmentId: assignmentId, Outcome: "Created", Sequence: 1, SupersededCount: 0 };
    const api = mockXrm(() => response({ ...expected, Success: true, WasDuplicate: true, ResultCode: "IGNORE" }));
    const result = await RequestForm.assignCaseWork(api.xrm, officer);
    assert.deepEqual(result, expected);
    const req = api.calls.requests[0];
    assert.deepEqual(Object.keys(req).sort(), ["RequestId", "AssignmentRole", "AssigneeUserId", "AssigneeTeamId", "WorkItemId", "AssignmentKey", "Reason", "CorrelationId"].sort());
    assert.equal(req.AssignmentKey, null);
    assert.equal(req.AssigneeTeamId, null);
    assert.equal(req.WorkItemId, null);
    const metadata = req.getMetadata();
    assert.equal(metadata.operationName, "al_AssignCaseWork");
    assert.equal(metadata.operationType, 0);
    assert.equal(metadata.boundParameter, null);
    assert.deepEqual(Object.keys(metadata.parameterTypes).sort(), Object.keys(req).sort());
    for (const [name, type] of Object.entries(metadata.parameterTypes)) {
        assert.deepEqual(type, { typeName: name === "AssignmentRole" ? "Edm.Int32" :
            ["RequestId", "AssigneeUserId", "AssigneeTeamId", "WorkItemId"].includes(name) ? "Edm.Guid" : "Edm.String", structuralProperty: 1 });
    }
    assert.equal(api.calls.crud, 0);
});
test("technician team reassignment sends existing work ID, key and reason, never UX flags", async () => {
    const input = { RequestId: requestId, AssignmentRole: Role.Technician, AssigneeTeamId: teamId,
        WorkItemId: workId, AssignmentKey: "synthetic-assignment", Reason: "Synthetic reassignment", CorrelationId: "synthetic", isReassignment: true };
    assert.equal(RequestForm.validateAssignWorkInput(input).valid, true);
    const req = RequestForm.buildAssignCaseWorkRequest(input);
    assert.equal(req.WorkItemId, workId);
    assert.equal(req.AssigneeUserId, null);
    assert.equal(req.isReassignment, undefined);
    const expected = { AssignmentId: assignmentId, Outcome: "Reused", Sequence: 2, SupersededCount: 1 };
    const api = mockXrm(() => response(expected));
    assert.deepEqual(await RequestForm.assignCaseWork(api.xrm, input), expected);
});
test("approver and reviewer are valid roles", () => {
    for (const role of [Role.Approver, Role.Reviewer]) assert.equal(RequestForm.validateAssignWorkInput({ ...officer, AssignmentRole: role }).valid, true);
});
test("assignment errors and malformed output are sanitized", async () => {
    for (const execute of [() => { throw new Error("SYNTHETIC_PRIVATE_DETAIL"); }, () => ({ ok: false }), () => response({ Success: true })]) {
        const api = mockXrm(execute);
        await assert.rejects(RequestForm.assignCaseWork(api.xrm, officer), error =>
            error.message.startsWith("Unable to assign work.") && !error.message.includes("SYNTHETIC_PRIVATE_DETAIL"));
    }
});
test("both web resources expose browser globals without CommonJS and contain no CRUD identifiers", () => {
    const sandbox = { CaseFlow: { preserved: true } };
    for (const file of ["al_caseflow_request_form.js", "al_caseflow_admin_forms.js"]) {
        const source = fs.readFileSync(path.join(__dirname, "..", file), "utf8");
        assert.doesNotMatch(source, /updateRecord|createRecord|deleteRecord|upsert/i);
        vm.runInNewContext(source, sandbox);
    }
    assert.equal(sandbox.CaseFlow.preserved, true);
    assert.equal(typeof sandbox.CaseFlow.RequestForm.onLoad, "function");
    assert.equal(typeof sandbox.CaseFlow.AdminForms.onRequestTypeLoad, "function");
    assert.equal(globalThis.CaseFlow.RequestForm, RequestForm);
});

test("MDA binds the exact 12 forms and 36 unique UI views on the 14 Sitemap tables", () => {
    const root = path.resolve(__dirname, "../../..");
    const read = relative => fs.readFileSync(path.join(root, relative), "utf8").replace(/\r\n/g, "\n");
    const contract = read("contracts/dataverse/caseflow-mda.yaml");
    const ui = read("contracts/dataverse/caseflow-ui.yaml");
    const sitemap = read("contracts/dataverse/caseflow-mda-sitemap.xml");
    const plan = read("docs/sdd/epic-01/evidences/US-01.1-mda-plan.md").split("### 4.1")[1].split("### 4.2")[0];
    assert.match(contract, /^version: 1\nlanguageCode: 1033\n/);
    assert.match(contract, /    uniqueName: al_caseflowbackoffice|  - uniqueName: al_caseflowbackoffice/);
    assert.match(contract, /    clientType: 4\n/);
    assert.match(contract, /    sitemapXmlPath: caseflow-mda-sitemap.xml\n/);
    assert.doesNotMatch(contract, /imports:|al_licensedetails|al_documentrecord|al_automationoperation|al_workitemhistory|al_workitemtype|CaseFlow - Technician|CaseFlow - Portal & Integration/);
    const blocks = [...contract.matchAll(/^      - logicalName: (\w+)\n([\s\S]*?)(?=^      - logicalName:|^    securityRoles:)/gm)];
    const tableNames = blocks.map(match => match[1]);
    assert.equal(new Set(tableNames).size, 14);
    assert.deepEqual(tableNames.slice().sort(), [...sitemap.matchAll(/<SubArea [^>]*Entity="(\w+)"/g)].map(match => match[1]).sort());
    const inventory = { forms: [], views: [] };
    for (const [, table, block] of blocks) {
        if (["contact", "account"].includes(table)) {
            assert.match(block, /        standard: true\n        forms: \[\]\n        views: \[\]/);
            continue;
        }
        assert.match(block, /        standard: false/);
        for (const kind of ["forms", "views"]) {
            const section = block.split(`        ${kind}:\n`)[1].split(/^        \w+:/m)[0];
            for (const match of section.matchAll(/^          - (.+)$/gm)) {
                inventory[kind].push(`${table}|${match[1]}`);
                assert.ok(plan.includes(`\`${match[1]}\``), match[1]);
            }
        }
    }
    for (const [kind, count] of [["forms", 12], ["views", 36]]) {
        const section = ui.split(`${kind}:\n`)[1].split(/^\w+:/m)[0];
        const expected = section.split(/^  - name:/m).slice(1).map(block =>
            `al_${block.match(/^    table: (.+)$/m)[1]}|${block.match(/^    displayName: (.+)$/m)[1]}`);
        assert.equal(inventory[kind].length, count);
        assert.equal(new Set(inventory[kind].map(item => item.split("|")[1])).size, count);
        assert.deepEqual(inventory[kind].sort(), expected.sort());
    }
    assert.equal(inventory.views.filter(name => name.includes("CaseFlow - All ")).length, 12);
    assert.equal(inventory.views.filter(name => name.includes("CaseFlow - Subgrid ")).length, 10);
    assert.deepEqual(contract.split("    securityRoles:\n")[1].trim().split("\n").map(line => line.trim()),
        ["Officer", "Reviewer", "Approver", "Administrator"].map(role => `- CaseFlow - ${role}`));
});
