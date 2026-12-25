/* CaseFlow request UX only. Authorization and atomic changes belong to Custom APIs. */
(function () {
    "use strict";

    const RequestStatus = Object.freeze({
        Draft: 120910000, Submitted: 120910001, AssignedToOfficer: 120910002,
        InReview: 120910003, MoreInformationRequired: 120910004,
        AssignedToTechnician: 120910005, InProgress: 120910006, WorkCompleted: 120910007,
        ReturnedToTechnician: 120910008, PendingFinalDecision: 120910009,
        Approved: 120910010, Rejected: 120910011, Closed: 120910012
    });
    const AssignmentRole = Object.freeze({
        Officer: 120910000, Technician: 120910001, Approver: 120910002, Reviewer: 120910003
    });
    const ActorChannel = Object.freeze({ ModelDrivenApp: 120910001 });
    const StaticReadOnlyFields = Object.freeze([
        "al_requestnumber", "al_requeststatus", "ownerid", "al_sourcechannel", "al_receivedon",
        "al_submittedon", "al_laststatuschangedon", "al_resolvedon", "al_closedon"
    ]);
    const TerminalStatuses = Object.freeze([120910010, 120910011, 120910012]);
    const inFlightForms = new WeakSet();
    const inFlightRecords = new Set();
    const previousDisabled = new WeakMap();
    const pendingAttempts = new Map();
    const notificationId = "caseflow_start_review";
    const value = (form, name) => form.getAttribute(name)?.getValue();
    const present = item => typeof item === "string" && item.trim().length > 0;
    const cleanId = item => typeof item === "string" ? item.trim().replace(/^\{(.*)\}$/, "$1").toLowerCase() : "";
    const validId = item => /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(cleanId(item)) &&
        cleanId(item) !== "00000000-0000-0000-0000-000000000000";
    const recordId = form => cleanId(form.data?.entity?.getId());

    function onLoad(executionContext, options = {}) {
        const form = executionContext.getFormContext();
        const terminal = TerminalStatuses.includes(value(form, "al_requeststatus"));
        form.ui.controls.forEach(control => {
            if (typeof control.setDisabled !== "function") return;
            const name = control.getAttribute?.()?.getName() || control.getName?.();
            if (StaticReadOnlyFields.includes(name)) {
                control.setDisabled(true);
            } else if (terminal) {
                if (!previousDisabled.has(control)) previousDisabled.set(control, control.getDisabled?.() ?? false);
                control.setDisabled(true);
            } else if (previousDisabled.has(control)) {
                control.setDisabled(previousDisabled.get(control));
                previousDisabled.delete(control);
            }
        });
        // Also cover header/BPF controls bound to each protected attribute.
        StaticReadOnlyFields.forEach(name => {
            form.getAttribute(name)?.controls?.forEach(control => control.setDisabled?.(true));
            form.getControl(name)?.setDisabled?.(true);
        });
        const lookup = value(form, "al_requesttypeid")?.[0];
        const capabilities = options.requestTypeCapabilities || lookup?.requestTypeCapabilities || lookup || {};
        [
            ["al_requirestechnicalwork", "tab_technical_work", "Technical Work"],
            ["al_allowsadditionalinfo", "tab_additional_info", "Additional Information"]
        ].forEach(([field, tabName, fallback]) => {
            const enabled = capabilities[field] ?? value(form, field);
            // Unknown capabilities leave the existing form layout untouched.
            if (enabled === true || enabled === false || enabled === 0 || enabled === 1) {
                (form.ui.tabs.get(tabName) || form.ui.tabs.get(fallback))?.setVisible(Boolean(enabled));
            }
        });
    }

    function canStartReview(form) {
        return form.ui.getFormType() !== 1 &&
            value(form, "al_requeststatus") === RequestStatus.AssignedToOfficer &&
            value(form, "statecode") === 0 && !inFlightForms.has(form) &&
            !inFlightRecords.has(recordId(form));
    }

    function apiRequest(operationName, parameters, types) {
        const request = { ...parameters };
        // Metadata is callable by Xrm, but is not part of the JSON parameter payload.
        Object.defineProperty(request, "getMetadata", { value: () => ({
            boundParameter: null, operationType: 0, operationName,
            parameterTypes: Object.fromEntries(Object.entries(types).map(([name, typeName]) =>
                [name, { typeName, structuralProperty: 1 }]))
        }) });
        return request;
    }

    function buildStartReviewRequest({ requestId, clientOpId, reason = "", correlationId = "" }) {
        if (!validId(requestId) || !present(clientOpId) || clientOpId.includes("|") ||
            typeof reason !== "string" || typeof correlationId !== "string") {
            throw new Error("A valid request and client operation identifier are required.");
        }
        const operationKey = `START_REVIEW|${cleanId(requestId)}|${clientOpId.trim()}`;
        if (operationKey.length > 200 || correlationId.length > 100) throw new Error("Operation identifiers are too long.");
        return apiRequest("al_TransitionRequestStatus", {
            RequestId: cleanId(requestId), TargetStatus: RequestStatus.InReview, Action: "StartReview",
            ActorChannel: ActorChannel.ModelDrivenApp, OperationKey: operationKey,
            Reason: reason, CorrelationId: correlationId
        }, {
            RequestId: "Edm.Guid", TargetStatus: "Edm.Int32", Action: "Edm.String",
            ActorChannel: "Edm.Int32", OperationKey: "Edm.String", Reason: "Edm.String", CorrelationId: "Edm.String"
        });
    }

    async function readResponse(response) {
        if (!response || response.ok !== true) throw new Error("The operation could not be completed.");
        const body = await response.json();
        if (!body || typeof body !== "object") throw new Error("Invalid operation response.");
        return body;
    }

    async function refresh(form, options) {
        await form.data.refresh(false);
        await form.getControl("sg_request_statushistory")?.refresh?.();
        onLoad({ getFormContext: () => form }, options);
    }

    async function startReview(form, options = {}) {
        const id = recordId(form);
        if (inFlightForms.has(form) || inFlightRecords.has(id)) return { executed: false, reason: "IN_FLIGHT" };
        if (options.transitionApiDeployed !== true) {
            form.ui.setFormNotification("Start review is unavailable until the transition API is deployed and verified.", "WARNING", notificationId);
            return { executed: false, reason: "API_NOT_DEPLOYED" };
        }
        if (!canStartReview(form)) return { executed: false, reason: "NOT_ELIGIBLE" };
        inFlightForms.add(form);
        inFlightRecords.add(id);
        let completed = false;
        let duplicate = false;
        try {
            form.ui.refreshRibbon?.();
            form.ui.clearFormNotification(notificationId);
            const reason = options.reason ?? "";
            let request = pendingAttempts.get(id);
            // Preserve the key after an uncertain network failure; callers can supply an explicit attempt ID.
            if (!request || request.Reason !== reason || options.clientOpId || options.correlationId) {
                request = buildStartReviewRequest({ requestId: id,
                    clientOpId: options.clientOpId ?? globalThis.crypto.randomUUID(), reason,
                    correlationId: options.correlationId ?? globalThis.crypto.randomUUID() });
                pendingAttempts.set(id, request);
            }
            const xrm = options.xrm || globalThis.Xrm;
            const result = await readResponse(await xrm.WebApi.online.execute(request));
            duplicate = result.WasDuplicate === true;
            if (!duplicate && result.Success !== true) throw new Error("Review was not started.");
            completed = true;
            pendingAttempts.delete(id);
            await refresh(form, options);
            if (!duplicate) form.ui.setFormNotification("Review started.", "INFO", notificationId);
            return { executed: true, wasDuplicate: duplicate };
        } catch {
            // Never display raw platform error text, identifiers, response bodies, or stack traces.
            const message = completed
                ? "The operation completed, but the form could not refresh. Reload the form."
                : "Unable to start review. Refresh the form and try again. Contact support if the problem persists.";
            if (!completed) {
                try { await refresh(form, options); } catch { /* Keep the sanitized operation error. */ }
            }
            form.ui.setFormNotification(message, "ERROR", notificationId);
            return { executed: completed, reason: completed ? "REFRESH_FAILED" : "API_ERROR", wasDuplicate: duplicate };
        } finally {
            inFlightForms.delete(form);
            inFlightRecords.delete(id);
            form.ui.refreshRibbon?.();
        }
    }

    function validateAssignWorkInput(input = {}) {
        const errors = [];
        if (!validId(input.RequestId)) errors.push("RequestId must identify an existing request.");
        if (!Object.values(AssignmentRole).includes(input.AssignmentRole)) errors.push("AssignmentRole is invalid.");
        const user = present(input.AssigneeUserId);
        const team = present(input.AssigneeTeamId);
        if (user === team) errors.push("Select exactly one assignee user or team.");
        for (const field of ["AssigneeUserId", "AssigneeTeamId", "WorkItemId"]) {
            if (input[field] != null && input[field] !== "" && !validId(input[field])) errors.push(`${field} must be a valid identifier.`);
        }
        if (input.AssignmentRole === AssignmentRole.Technician && !validId(input.WorkItemId)) errors.push("Technician assignments require WorkItemId.");
        if (input.AssignmentRole === AssignmentRole.Officer && present(input.WorkItemId)) errors.push("Officer assignments cannot include WorkItemId.");
        if (input.isReassignment === true && !present(input.Reason)) errors.push("Reassignment requires a reason.");
        for (const [field, max] of [["AssignmentKey", 200], ["Reason", 4000], ["CorrelationId", 100]]) {
            if (input[field] != null && (typeof input[field] !== "string" || input[field].length > max)) errors.push(`${field} is invalid.`);
        }
        return { valid: errors.length === 0, errors };
    }

    function buildAssignCaseWorkRequest(input) {
        const validation = validateAssignWorkInput(input);
        if (!validation.valid) throw new Error(validation.errors.join(" "));
        return apiRequest("al_AssignCaseWork", {
            RequestId: cleanId(input.RequestId), AssignmentRole: input.AssignmentRole,
            AssigneeUserId: cleanId(input.AssigneeUserId) || null,
            AssigneeTeamId: cleanId(input.AssigneeTeamId) || null,
            WorkItemId: cleanId(input.WorkItemId) || null,
            AssignmentKey: input.AssignmentKey?.trim() || null,
            Reason: input.Reason ?? "", CorrelationId: input.CorrelationId ?? ""
        }, {
            RequestId: "Edm.Guid", AssignmentRole: "Edm.Int32", AssigneeUserId: "Edm.Guid",
            AssigneeTeamId: "Edm.Guid", WorkItemId: "Edm.Guid", AssignmentKey: "Edm.String",
            Reason: "Edm.String", CorrelationId: "Edm.String"
        });
    }

    async function assignCaseWork(xrm, input) {
        const request = buildAssignCaseWorkRequest(input);
        try {
            const result = await readResponse(await xrm.WebApi.online.execute(request));
            const { AssignmentId, Outcome, Sequence, SupersededCount } = result;
            if (!validId(AssignmentId) || !present(Outcome) || !Number.isInteger(Sequence) ||
                !Number.isInteger(SupersededCount)) throw new Error("Invalid assignment response.");
            return { AssignmentId, Outcome, Sequence, SupersededCount };
        } catch {
            throw new Error("Unable to assign work. Refresh and verify the assignment before retrying. Contact support if the problem persists.");
        }
    }

    const RequestForm = Object.freeze({ RequestStatus, AssignmentRole, ActorChannel, StaticReadOnlyFields,
        TerminalStatuses, onLoad, canStartReview, buildStartReviewRequest, startReview,
        validateAssignWorkInput, buildAssignCaseWorkRequest, assignCaseWork });
    globalThis.CaseFlow = globalThis.CaseFlow || {};
    globalThis.CaseFlow.RequestForm = RequestForm;
    if (typeof module !== "undefined" && module.exports) module.exports = RequestForm;
}());
