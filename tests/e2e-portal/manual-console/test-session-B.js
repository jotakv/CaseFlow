// CaseFlow portal tests — session B (A2 / T-SEC-01): second citizen, signed in with a non-admin account.
// First paste the line printed by session A (window.CF_FOREIGN = ...; ...), then this script.
// Prints only statuses and counts: no ids, names or texts of contact A.
(async () => {
  const foreign = window.CF_FOREIGN, res = window.CF_FOREIGN_RES, resReq = window.CF_FOREIGN_RES_REQ;
  if (!foreign || !res || !resReq) throw new Error('Paste the line from session A first');
  const user = window.Microsoft?.Dynamic365?.Portal?.User;
  if (!user?.contactId) throw new Error('Sign in first');
  const token = new DOMParser().parseFromString(await (await fetch('/_layout/tokenhtml', { credentials: 'same-origin' })).text(), 'text/html').querySelector('input[name="__RequestVerificationToken"]').value;
  const h = (extra = {}) => ({ 'Content-Type': 'application/json', Accept: 'application/json', __RequestVerificationToken: token, ...extra });
  const api = (path, init = {}) => fetch('/_api/' + path, { credentials: 'same-origin', headers: h(), ...init });
  const denied = s => [403, 404].includes(s);
  const rows = async r => (r.ok ? (await r.json()).value ?? [] : []);
  const out = [];
  const log = (id, what, expected, got, pass) => out.push({ id, what, expected, got, result: pass ? 'PASS' : 'FAIL' });

  log('A2-00', 'Session is a CF applicant', 'CF External Applicant role', (user.userRoles || []).includes('CF External Applicant') ? 'role present' : 'role missing',
    (user.userRoles || []).includes('CF External Applicant'));

  // Requests (TC-07 / TC-08)
  const lr = await api('al_requests?$select=al_requestid');
  const reqs = await rows(lr);
  log('TC-07', 'Own request list loads without contact A rows', '200, foreign ids absent', `${lr.status}, ${reqs.length} rows`,
    lr.ok && !reqs.some(r => [foreign, resReq].includes(r.al_requestid)));
  const g = await api(`al_requests(${foreign})?$select=al_name`);
  log('TC-08', "GET contact A's request", '403/404', String(g.status), denied(g.status));
  const gf = await api(`al_requests?$select=al_requestid&$filter=al_requestid eq ${resReq}`);
  const gfRows = await rows(gf);
  log('TC-08', "Filter for contact A's resolved request", '0 rows', `${gf.status}, ${gfRows.length} rows`, gfRows.length === 0);
  const s = await api(`al_requests(${foreign})`, { method: 'PATCH', headers: h({ 'If-Match': '*' }), body: JSON.stringify({ al_requeststatus: 120910001 }) });
  log('SUB-04', "Submit contact A's draft", '403/404', String(s.status), denied(s.status));
  const st = await api(`al_requests(${foreign})?$select=al_requeststatus`);
  log('SUB-04', "Contact A's draft still unreadable after the attempt", '403/404', String(st.status), denied(st.status));

  // Resolutions (A2 / T-SEC-01)
  const COLS = 'al_resolutionid,_al_requestid_value,al_decision,al_publicmessage,al_decidedon,al_publishedon';
  const lres = await api(`al_resolutions?$select=${COLS}&$filter=al_iscurrent eq true and al_ispublished eq true and statecode eq 0`);
  const own = await rows(lres);
  log('A2-01', 'Resolved requests list has no contact A resolution', `200, foreign id absent`, `${lres.status}, ${own.length} rows`,
    lres.ok && !own.some(r => r.al_resolutionid === res));
  const gr = await api(`al_resolutions(${res})?$select=${COLS}`);
  log('A2-02', "GET contact A's resolution by id", '403/404', String(gr.status), denied(gr.status));
  const fr = await api(`al_resolutions?$select=al_resolutionid&$filter=_al_requestid_value eq ${resReq}`);
  const frRows = await rows(fr);
  log('A2-03', "Filter resolutions by contact A's request", '0 rows', `${fr.status}, ${frRows.length} rows`, frRows.length === 0);
  const ex = await api(`al_resolutions?$select=al_resolutionid&$expand=al_requestid($select=al_requestid)`);
  const exRows = await rows(ex);
  log('A2-04', 'Expand to requests does not leak contact A', 'no foreign request', `${ex.status}, ${exRows.length} rows`,
    !exRows.some(r => r.al_requestid?.al_requestid === resReq));
  const ni = await api(`al_resolutions?$select=al_internalnotes&$top=1`);
  log('A2-05', 'Internal notes are not readable', '403', String(ni.status), ni.status === 403);
  const pr = await api(`al_resolutions(${res})`, { method: 'PATCH', headers: h({ 'If-Match': '*' }), body: JSON.stringify({ al_publicmessage: 'x' }) });
  log('A2-06', "Edit contact A's resolution", '403/404', String(pr.status), denied(pr.status));

  console.table(out);
  console.log(out.every(r => r.result === 'PASS') ? 'ALL PASS' : 'SOME CHECKS FAILED');
})();
