"use strict";

function makeForm(values = {}, { formType = 2, id = "11111111-1111-4111-8111-111111111111", fallbackTabs = false } = {}) {
    const attributes = new Map();
    const controls = new Map();
    const notifications = new Map();
    const history = [];
    const stats = { refresh: 0, subgrid: 0, ribbon: 0, prevented: 0 };
    for (const [name, initial] of Object.entries(values)) {
        const attribute = { value: initial, required: "none", getName: () => name,
            getValue() { return this.value; }, setValue(next) { this.value = next; },
            setRequiredLevel(level) { this.required = level; } };
        const control = { disabled: false, notices: new Map(), getName: () => name,
            getAttribute: () => attribute, getDisabled() { return this.disabled; },
            setDisabled(flag) { this.disabled = flag; },
            setNotification(message, key) { this.notices.set(key, message); },
            clearNotification(key) { this.notices.delete(key); } };
        attribute.controls = [control];
        attributes.set(name, attribute);
        controls.set(name, control);
    }
    const tabs = new Map((fallbackTabs ? ["Technical Work", "Additional Information"] :
        ["tab_technical_work", "tab_additional_info"]).map(name =>
        [name, { visible: true, setVisible(flag) { this.visible = flag; } }]));
    controls.set("sg_request_statushistory", { refresh() { stats.subgrid++; } });
    const form = {
        getAttribute: name => attributes.get(name) || null,
        getControl: name => controls.get(name) || null,
        ui: { getFormType: () => formType, controls: { forEach: fn => controls.forEach(fn) },
            tabs: { get: name => tabs.get(name) || null },
            setFormNotification(message, level, key) { notifications.set(key, { message, level }); history.push({ message, level }); },
            clearFormNotification(key) { notifications.delete(key); }, refreshRibbon() { stats.ribbon++; } },
        data: { entity: { getId: () => id }, async refresh(save) { if (save !== false) throw new Error("Unexpected save"); stats.refresh++; } }
    };
    const context = { getFormContext: () => form, getEventArgs: () => ({ preventDefault() { stats.prevented++; } }) };
    return { form, context, attributes, controls, tabs, notifications, history, stats };
}

module.exports = { makeForm };
