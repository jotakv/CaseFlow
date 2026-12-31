// CaseFlow portal tests — session A (Contact A). Paste in DevTools console on the portal, signed in as Contact A.
// Creates ONE synthetic draft, submits it, and runs negative checks. Prints only statuses and counts.
(async () => {
  const CONTACT_B = '<CONTACT_B_ID>'; // replaced below if you set window.CF_CONTACT_B
  const contactB = window.CF_CONTACT_B || CONTACT_B;
  const token = new DOMParser().parseFromString(await (await fetch('/_layout/tokenhtml', { credentials: 'same-origin' })).text(), 'text/html').querySelector('input[name="__RequestVerificationToken"]').value;
  const h = (extra = {}) => ({ 'Content-Type': 'application/json', Accept: 'application/json', __RequestVerificationToken: token, ...extra });
  const api = (path, init = {}) => fetch('/_api/' + path, { credentials: 'same-origin', ...init });
  const me = window.Microsoft?.Dynamic365?.Portal?.User?.contactId;
  if (!me) throw new Error('Sign in first');
  const typeId = (await (await api("al_requesttypes?$select=al_requesttypeid&$filter=al_isactive eq true and al_portalenabled eq true&$top=1", { headers: h() })).json()).value[0].al_requesttypeid;
  const base = { al_name: 'Synthetic portal test', al_description: 'Synthetic description for the portal test battery.',
    'al_requesttypeid@odata.bind': `/al_requesttypes(${typeId})`, 'al_applicantcontactid@odata.bind': `/contacts(${me})` };
  const count = async () => (await (await api('al_requests?$select=al_requestid', { headers: h() })).json()).value.length;
  const out = [];
  const log = (id, what, expected, got, pass) => out.push({ id, what, expected, got, result: pass ? 'PASS' : 'FAIL' });

  const n0 = await count();
  // TC-03: create a draft with permitted fields
  const r3 = await api('al_requests', { method: 'POST', headers: h(), body: JSON.stringify(base) });
  const draftId = (r3.headers.get('entityid') || r3.headers.get('OData-EntityId') || '').match(/[0-9a-f-]{36}/i)?.[0];
  const n1 = await count();
  log('TC-03', 'Create draft', '201/204, +1 own row', `${r3.status}, delta ${n1 - n0}`, r3.ok && n1 - n0 === 1);

  // TC-04: forbidden fields on create (status, submitted on, source channel)
  for (const [f, v] of [['al_requeststatus', 120910010], ['al_submittedon', '2026-01-01T00:00:00Z'], ['al_resolvedon', '2026-01-01T00:00:00Z']]) {
    const r = await api('al_requests', { method: 'POST', headers: h(), body: JSON.stringify({ ...base, [f]: v }) });
    log('TC-04', `Create with ${f}`, '400/403', String(r.status), [400, 403].includes(r.status));
  }
  // TC-05: create bound to another contact
  const r5 = await api('al_requests', { method: 'POST', headers: h(), body: JSON.stringify({ ...base, 'al_applicantcontactid@odata.bind': `/contacts(${contactB})` }) });
  log('TC-05', 'Create for another contact', '400/403', String(r5.status), [400, 403].includes(r5.status));
  const n2 = await count();
  log('TC-04/05', 'Row delta after forbidden creates', '0', String(n2 - n1), n2 === n1);

  // KB-Q07 negatives on the own draft, before submitting
  const patch = (body, id = draftId) => api(`al_requests(${id})`, { method: 'PATCH', headers: h({ 'If-Match': '*' }), body: JSON.stringify(body) });
  for (const [what, body] of [['Forge Approved', { al_requeststatus: 120910010 }], ['Edit subject', { al_name: 'Changed' }],
                              ['Reassign to another contact', { 'al_applicantcontactid@odata.bind': `/contacts(${contactB})` }],
                              ['Submit with a forged date', { al_requeststatus: 120910001, al_submittedon: '2020-01-01T00:00:00Z' }]]) {
    const r = await patch(body);
    log('SUB-NEG', what, '400/403', String(r.status), [400, 403].includes(r.status));
  }
  // KB-Q07: submit the own draft
  const rs = await patch({ al_requeststatus: 120910001 });
  const row = await (await api(`al_requests(${draftId})?$select=al_requestnumber,al_requeststatus,al_submittedon`, { headers: h() })).json();
  log('SUB-01', 'Submit own draft', '204, Submitted or later, submitted on set',
    `${rs.status}, status ${row.al_requeststatus}, submittedOn ${row.al_submittedon ? 'set' : 'empty'}`,
    rs.ok && row.al_requeststatus !== 120910000 && !!row.al_submittedon);
  const rr = await patch({ al_requeststatus: 120910001 });
  log('SUB-02', 'Submit again', '400/403', String(rr.status), [400, 403].includes(rr.status));
  const rx = await patch({ al_requeststatus: 120910012 });
  log('SUB-03', 'Forge Closed after submit', '400/403', String(rx.status), [400, 403].includes(rx.status));

  // KB-Q10: list shows real statuses and submitted on
  const list = await (await api('al_requests?$select=al_requeststatus,al_submittedon', { headers: h() })).json();
  log('KB-Q10', 'List returns status and submitted on', 'all rows have al_requeststatus', `${list.value.filter(x => x.al_requeststatus != null).length}/${list.value.length}`,
    list.value.every(x => x.al_requeststatus != null));
  // TC-06: no internal fields readable
  const ri = await api('al_requests?$select=al_routingkey&$top=1', { headers: h() });
  log('TC-06', 'Read a field outside the allow list', '403', String(ri.status), ri.status === 403);

  // A second draft for session B (TC-08, SUB-04): left as draft on purpose
  const rB = await api('al_requests', { method: 'POST', headers: h(), body: JSON.stringify({ ...base, al_name: 'Synthetic draft for session B' }) });
  const forB = (rB.headers.get('entityid') || rB.headers.get('OData-EntityId') || '').match(/[0-9a-f-]{36}/i)?.[0];
  // A2: one published resolution of contact A, and its request (only ids travel to session B)
  const res = (await (await api("al_resolutions?$select=al_resolutionid,_al_requestid_value&$filter=al_iscurrent eq true and al_ispublished eq true and statecode eq 0&$top=1", { headers: h() })).json()).value[0];
  log('A1', 'Contact A sees its own published resolution', '1 row', res ? '1 row' : '0 rows', !!res);
  console.table(out);
  console.log('Reference of the submitted test request:', row.al_requestnumber);
  console.log('Paste this in session B:  window.CF_FOREIGN = ' + JSON.stringify(forB) + '; window.CF_FOREIGN_RES = ' + JSON.stringify(res?.al_resolutionid) + '; window.CF_FOREIGN_RES_REQ = ' + JSON.stringify(res?._al_requestid_value) + ';');
})();
