// Runs caseflow_commands.js with a mocked Xrm/formContext and the real Dataverse Web API (bearer token).
const fs = require('fs');
const ORG = process.env.ORG, TOKEN = process.env.TOKEN;
const realFetch = global.fetch;
global.fetch = (url, opt) => { opt.headers.Authorization = 'Bearer ' + TOKEN; return realFetch(url, opt); };
const log = []; let confirmAnswer = true, lookupAnswer = null;
global.Xrm = {
  Utility: { getGlobalContext: () => ({ getClientUrl: () => ORG }), showProgressIndicator() {}, closeProgressIndicator() {},
             lookupObjects: async () => lookupAnswer ? [lookupAnswer] : [] },
  Navigation: { openConfirmDialog: async () => ({ confirmed: confirmAnswer }),
                openAlertDialog: async (a) => { log.push('ALERT ' + a.title + ': ' + a.text); } }
};
global.window = global;
eval(fs.readFileSync(process.argv[2], 'utf8'));
function form(entityId, attrs, formType = 2) {
  const controls = {};
  return { ui: { getFormType: () => formType, refreshRibbon() {} },
    data: { entity: { getId: () => entityId ? '{' + entityId.toUpperCase() + '}' : '', getIsDirty: () => false }, refresh: async () => {} },
    getAttribute: (n) => n in attrs ? { getValue: () => attrs[n], setValue: (v) => { attrs[n] = v; }, setSubmitMode: (m) => log.push('submitmode ' + n + ' ' + m) } : null,
    getControl: (n) => (controls[n] = controls[n] || { setDisabled: (d) => log.push('disabled ' + n + ' ' + d) }) };
}
module.exports = { form, log, setConfirm: (v) => { confirmAnswer = v; }, setLookup: (v) => { lookupAnswer = v; } };
global.H = module.exports;
