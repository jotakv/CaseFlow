"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const AdminForms = require("../al_caseflow_admin_forms.js");
const { makeForm } = require("./form_mock.js");
const user = [{ id: "22222222-2222-4222-8222-222222222222" }];
const team = [{ id: "33333333-3333-4333-8333-333333333333" }];
const validRule = { al_assignmentrole: 120910000, al_sortorder: 1, al_isactive: false,
    al_targetuserid: user, al_targetteamid: null, al_validfrom: null, al_validto: null };

for (const formType of [1, 2]) {
    test(`request type code lock for formType=${formType}`, () => {
        const mock = makeForm({ al_code: "SYNTHETIC" }, { formType });
        mock.controls.get("al_code").disabled = true;
        AdminForms.onRequestTypeLoad(mock.context);
        assert.equal(mock.controls.get("al_code").disabled, formType !== 1);
    });
}
for (const [name, from, to, expected] of [
    ["reversed", new Date(2026, 11, 25), new Date(2026, 11, 24), false],
    ["equal", new Date(2026, 11, 25), new Date(2026, 11, 25), true],
    ["ordered", new Date(2026, 11, 24), new Date(2026, 11, 25), true],
    ["open start", null, new Date(2026, 11, 25), true],
    ["open end", new Date(2026, 11, 25), null, true]
]) {
    for (const handler of ["onRequestTypeSave", "onAssignmentRuleSave"]) {
        test(`${handler}: ${name} date range`, () => {
            const mock = makeForm({ ...validRule, al_validfrom: from, al_validto: to });
            assert.equal(AdminForms[handler](mock.context), expected);
            assert.equal(mock.stats.prevented, expected ? 0 : 1);
            assert.equal(mock.controls.get("al_validto").notices.size, expected ? 0 : 1);
        });
    }
}
test("corrected dates clear the previous field error", () => {
    const mock = makeForm({ al_validfrom: new Date(2026, 11, 25), al_validto: new Date(2026, 11, 24) });
    AdminForms.onRequestTypeSave(mock.context);
    mock.attributes.get("al_validto").value = new Date(2026, 11, 26);
    assert.equal(AdminForms.onRequestTypeSave(mock.context), true);
    assert.equal(mock.controls.get("al_validto").notices.size, 0);
});
test("safe deactivation warns without preventing save or changing values; reactivation clears warning", () => {
    const mock = makeForm({ al_isactive: false });
    AdminForms.onRequestTypeActiveChange(mock.context);
    const notification = mock.notifications.get("caseflow_safe_deactivation");
    assert.equal(notification.level, "WARNING");
    assert.match(notification.message, /RN-22 \/ RN-28/);
    assert.equal(mock.attributes.get("al_isactive").value, false);
    assert.equal(mock.stats.prevented, 0);
    mock.attributes.get("al_isactive").value = true;
    AdminForms.onRequestTypeActiveChange(mock.context);
    assert.equal(mock.notifications.size, 0);
});
test("assignment rule load sets all three functional required levels", () => {
    const mock = makeForm(validRule);
    AdminForms.onAssignmentRuleLoad(mock.context);
    for (const name of ["al_assignmentrole", "al_sortorder", "al_isactive"]) assert.equal(mock.attributes.get(name).required, "required");
});
for (const name of ["al_assignmentrole", "al_sortorder", "al_isactive"]) {
    test(`assignment rule save rejects missing ${name}`, () => {
        const mock = makeForm({ ...validRule, [name]: null });
        assert.equal(AdminForms.onAssignmentRuleSave(mock.context), false);
        assert.equal(mock.stats.prevented, 1);
        assert.ok(mock.controls.get(name).notices.has("caseflow_required"));
        mock.attributes.get(name).value = validRule[name];
        assert.equal(AdminForms.onAssignmentRuleSave(mock.context), true);
        assert.equal(mock.controls.get(name).notices.size, 0);
    });
}
for (const order of [0, -1, 0.5, NaN]) {
    test(`invalid sortorder ${order} blocks save`, () => {
        const mock = makeForm({ ...validRule, al_sortorder: order });
        assert.equal(AdminForms.onAssignmentRuleSave(mock.context), false);
        assert.equal(mock.stats.prevented, 1);
    });
}
for (const [name, targetUser, targetTeam, expected] of [
    ["both empty", null, null, false], ["empty arrays", [], [], false], ["both set", user, team, false],
    ["user only", user, null, true], ["team only", null, team, true]
]) {
    test(`assignment XOR ${name}`, () => {
        const mock = makeForm({ ...validRule, al_targetuserid: targetUser, al_targetteamid: targetTeam });
        assert.equal(AdminForms.onAssignmentRuleSave(mock.context), expected);
        assert.equal(mock.stats.prevented, expected ? 0 : 1);
        assert.equal(mock.notifications.size, expected ? 0 : 1);
    });
}
test("target changes immediately warn or clear warning without erasing selections", () => {
    const mock = makeForm({ ...validRule, al_targetteamid: team });
    assert.equal(AdminForms.onTargetChange(mock.context), false);
    assert.deepEqual(mock.attributes.get("al_targetuserid").value, user);
    assert.deepEqual(mock.attributes.get("al_targetteamid").value, team);
    mock.attributes.get("al_targetuserid").value = [];
    assert.equal(AdminForms.onTargetChange(mock.context), true);
    assert.equal(mock.notifications.size, 0);
});
test("CommonJS and browser global exports are the same instance", () => {
    assert.equal(globalThis.CaseFlow.AdminForms, AdminForms);
});
