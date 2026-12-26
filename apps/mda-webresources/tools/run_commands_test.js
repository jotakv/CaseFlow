require('./harness.js'); const H = global.H, C = CaseFlow.Commands, ids = JSON.parse(require('fs').readFileSync(process.argv[3]));
const S = { Draft: 120910000, Submitted: 120910001, AO: 120910002, IR: 120910003 };
const out = []; const ok = (n, c, i = '') => { out.push([n, !!c]); console.log((c ? 'PASS ' : 'FAIL ') + n, i); };
const api = async (p) => (await fetch(process.env.ORG + '/api/data/v9.2/' + p, { headers: { Accept: 'application/json' } })).json();
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  const R = ids.R, me = ids.me;
  // enable rules
  ok('Regla: Enviar visible solo en Draft', C.canSubmit(H.form(R, { al_requeststatus: S.Draft })) && !C.canSubmit(H.form(R, { al_requeststatus: S.Submitted })));
  ok('Regla: nada visible en formulario nuevo', !C.canSubmit(H.form(null, { al_requeststatus: S.Draft }, 1)));
  ok('Regla: Iniciar revisión solo en Assigned to Officer', C.canStartReview(H.form(R, { al_requeststatus: S.AO })) && !C.canStartReview(H.form(R, { al_requeststatus: S.IR })));
  ok('Regla: Cerrar solo en Approved/Rejected', C.canClose(H.form(R, { al_requeststatus: 120910010 })) && !C.canClose(H.form(R, { al_requeststatus: S.IR })));
  // cancel does nothing
  H.setConfirm(false); await C.submit(H.form(R, { al_requeststatus: S.Draft }));
  ok('Cancelar en el diálogo no cambia nada', (await api(`al_requests(${R})?$select=al_requeststatus`)).al_requeststatus === S.Draft);
  H.setConfirm(true);
  // submit
  await C.submit(H.form(R, { al_requeststatus: S.Draft }));
  const r1 = await api(`al_requests(${R})?$select=al_requeststatus`);
  ok('Enviar: Draft -> Submitted vía al_TransitionRequestStatus', r1.al_requeststatus !== S.Draft && H.log.filter(l => l.startsWith('ALERT')).length === 0, H.log.join(' | '));
  // wait for US-05.1
  let st; for (let i = 0; i < 24; i++) { st = (await api(`al_requests(${R})?$select=al_requeststatus`)).al_requeststatus; if (st === S.AO) break; await sleep(10000); }
  ok('US-05.1 asigna funcionario tras el botón Enviar', st === S.AO, st);
  // start review
  await C.startReview(H.form(R, { al_requeststatus: S.AO }));
  ok('Iniciar revisión: -> In Review', (await api(`al_requests(${R})?$select=al_requeststatus`)).al_requeststatus === S.IR, H.log.join(' | '));
  // error path: start review again -> friendly alert
  const n0 = H.log.length; await C.startReview(H.form(R, { al_requeststatus: S.AO }));
  ok('Error de negocio se muestra como alerta sin prefijo técnico', H.log.slice(n0).some(l => l.startsWith('ALERT Conditions not met') && !l.includes('CASEFLOW_')), H.log.slice(n0).join(' | '));
  // work item onload (create)
  const attrs = { al_workitemstatus: null, al_requestid: [{ id: '{' + R + '}', entityType: 'al_request' }] };
  C.onWorkItemLoad({ getFormContext: () => H.form(null, attrs, 1) });
  ok('Trabajo nuevo: estado Pending y campos descriptivos editables', attrs.al_workitemstatus === 120910000 && H.log.includes('disabled al_name false') && H.log.includes('submitmode al_workitemstatus always'));
  // assign technician from work item form
  H.setLookup({ id: '{' + me + '}', name: 'Usuario de prueba', entityType: 'systemuser' });
  const wf = H.form(ids.W, { al_workitemstatus: 120910000, al_requestid: [{ id: '{' + R.toUpperCase() + '}', entityType: 'al_request' }] });
  ok('Regla: Asignar técnico visible con trabajo Pending', C.canAssignTechnician(wf));
  await C.assignTechnician(wf);
  const w = await api(`al_workitems(${ids.W})?$select=al_workitemstatus,_ownerid_value`), r2 = await api(`al_requests(${R})?$select=al_requeststatus`);
  ok('Asignar técnico: trabajo Assigned y solicitud Assigned to Technician', w.al_workitemstatus === 120910001 && w._ownerid_value === me && r2.al_requeststatus === 120910005, H.log.slice(-3).join(' | '));
  // double click: same key, no new assignment
  await C.assignTechnician(wf);
  const as = (await api(`al_assignments?$select=al_assignmentid&$filter=_al_requestid_value eq ${R} and al_assignmentrole eq 120910001 and al_assignmentstatus eq 120910000`)).value;
  ok('Segundo clic tras el cambio crea reasignación controlada (1 activa)', as.length === 1, as.length);
  const hist = (await api(`al_statushistories?$select=al_action,al_actorchannel&$filter=_al_requestid_value eq ${R}&$orderby=al_sequence asc`)).value;
  ok('Historial con canal Model-driven App', hist.map(h => h.al_action).join(',') === 'Submit,AssignOfficer,StartReview,AssignTechnician' && hist.filter(h => h.al_action !== 'AssignOfficer').every(h => h.al_actorchannel === 120910001), hist.map(h => h.al_action + ':' + h.al_actorchannel).join(','));
  console.log(`\n${out.filter(x => x[1]).length}/${out.length} PASS`);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
