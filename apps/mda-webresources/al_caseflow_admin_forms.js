/* CaseFlow administrative UX. Server validation and security roles remain mandatory. */
(function () {
    "use strict";
    const requiredFields = ["al_assignmentrole", "al_sortorder", "al_isactive"];
    const value = (form, name) => form.getAttribute(name)?.getValue();
    const missing = item => item == null || item === "" || (Array.isArray(item) && item.length === 0);

    function fieldError(form, name, message, id) {
        const attribute = form.getAttribute(name);
        const apply = control => message ? control.setNotification?.(message, id) : control.clearNotification?.(id);
        if (attribute?.controls) attribute.controls.forEach(apply);
        else if (form.getControl(name)) apply(form.getControl(name));
    }

    function validDates(form) {
        const from = value(form, "al_validfrom");
        const to = value(form, "al_validto");
        const valid = missing(from) || missing(to) || from <= to;
        fieldError(form, "al_validto", valid ? null : "Valid to must be on or after valid from.", "caseflow_dates");
        return valid;
    }

    function onRequestTypeLoad(executionContext) {
        const form = executionContext.getFormContext();
        const locked = form.ui.getFormType() !== 1;
        const attribute = form.getAttribute("al_code");
        if (attribute?.controls) attribute.controls.forEach(control => control.setDisabled(locked));
        else form.getControl("al_code")?.setDisabled(locked);
    }

    function onRequestTypeSave(executionContext) {
        const valid = validDates(executionContext.getFormContext());
        if (!valid) executionContext.getEventArgs().preventDefault();
        return valid;
    }

    function onRequestTypeActiveChange(executionContext) {
        const form = executionContext.getFormContext();
        const id = "caseflow_safe_deactivation";
        if (value(form, "al_isactive") === false) {
            form.ui.setFormNotification("Use deactivation to stop new requests while preserving existing cases and their history. Do not delete referenced request types (RN-22 / RN-28).", "WARNING", id);
        } else form.ui.clearFormNotification(id);
    }

    function onAssignmentRuleLoad(executionContext) {
        const form = executionContext.getFormContext();
        requiredFields.forEach(name => form.getAttribute(name)?.setRequiredLevel("required"));
        onTargetChange(executionContext);
    }

    function onTargetChange(executionContext) {
        const form = executionContext.getFormContext();
        const valid = missing(value(form, "al_targetuserid")) !== missing(value(form, "al_targetteamid"));
        const id = "caseflow_assignment_target";
        // Preserve the administrator's selections; clear the warning as soon as XOR holds.
        if (valid) form.ui.clearFormNotification(id);
        else form.ui.setFormNotification("Select exactly one target: a user or a team.", "WARNING", id);
        return valid;
    }

    function onAssignmentRuleSave(executionContext) {
        const form = executionContext.getFormContext();
        let valid = true;
        requiredFields.forEach(name => {
            const empty = missing(value(form, name));
            fieldError(form, name, empty ? "This field is required." : null, "caseflow_required");
            if (empty) valid = false;
        });
        const order = value(form, "al_sortorder");
        const orderValid = Number.isInteger(order) && order >= 1;
        fieldError(form, "al_sortorder", orderValid ? null : "Sort order must be a whole number of at least 1.", "caseflow_sortorder");
        const datesValid = validDates(form);
        const targetValid = onTargetChange(executionContext);
        valid = valid && orderValid && datesValid && targetValid;
        if (!valid) executionContext.getEventArgs().preventDefault();
        return valid;
    }

    const AdminForms = Object.freeze({ onRequestTypeLoad, onRequestTypeSave, onRequestTypeActiveChange,
        onAssignmentRuleLoad, onTargetChange, onAssignmentRuleSave });
    globalThis.CaseFlow = globalThis.CaseFlow || {};
    globalThis.CaseFlow.AdminForms = AdminForms;
    if (typeof module !== "undefined" && module.exports) module.exports = AdminForms;
}());
