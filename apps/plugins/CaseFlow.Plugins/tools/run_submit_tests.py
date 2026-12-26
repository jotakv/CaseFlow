"""US-04.4 tests for al_SubmitWorkReport, plus the multi-work-item StartWork adjustment of al_TransitionRequestStatus.

DEV only, synthetic TEST-CLAUDE data. Requires CASEFLOW_DATAVERSE_URL; optional CASEFLOW_TEST_EMAIL, CASEFLOW_TEST_IDS_FILE.
US-05.1 must be ON with an Officer rule for TECH_SUPPORT that assigns the caller.
"""
import os, sys, json, time, uuid
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dv import get, post, patch, call, q

IDS = os.environ.get('CASEFLOW_TEST_IDS_FILE', 'test_ids_submit.json')
b = lambda es, i: f"/{es}({i})"
MDA, CANVAS = 120910001, 120910002
EMPTY = "00000000-0000-0000-0000-000000000000"
results = []


def check(name, ok, info=""):
    results.append((name, ok)); print(("PASS " if ok else "FAIL ") + name, str(info)[:200])


def api(name, body):
    try:
        return call("POST", name, {k: v for k, v in body.items() if v is not None})
    except RuntimeError as e:
        return {"_error": str(e)}


def tr(rid, target, action, channel=MDA, **extra):
    return api("al_TransitionRequestStatus", dict(RequestId=rid, TargetStatus=target, Action=action, ActorChannel=channel,
                                                  OperationKey=f"TEST-CLAUDE|{action}|{uuid.uuid4()}", **extra))


def submit(rep, op=None):
    return api("al_SubmitWorkReport", {"WorkReportId": rep, "ClientOperationId": op, "CorrelationId": "test-us044"})


req = lambda r: get(f"al_requests({r})?$select=al_requeststatus")['al_requeststatus']
wi = lambda w: get(f"al_workitems({w})?$select=al_workitemstatus,al_startedon,al_submittedon")
rpt = lambda r: get(f"al_workreports({r})?$select=al_reportstatus,al_submittedon,al_versionnumber,_al_supersedesreportid_value,_al_authoruserid_value,al_summary,al_clientoperationid")
hist = lambda r: [h['al_action'] for h in get(q(f"al_statushistories?$select=al_action&$filter=_al_requestid_value eq {r}&$orderby=al_sequence asc"))['value']]
err = lambda r, t: t in r.get('_error', '')

me = get("WhoAmI")['UserId']
rt = get(q("al_requesttypes?$select=al_requesttypeid&$filter=al_code eq 'TECH_SUPPORT'"))['value'][0]['al_requesttypeid']
ids = {'me': me, 'reports': []}
save = lambda: json.dump(ids, open(IDS, 'w'), indent=1)
ids['contact'] = post('contacts', {'firstname': 'TEST-CLAUDE', 'lastname': 'US044', 'emailaddress1': os.environ.get('CASEFLOW_TEST_EMAIL', 'applicant@example.com')})['contactid']
R = ids['R'] = post('al_requests', {'al_name': 'TEST-CLAUDE US044 dos trabajos', 'al_description': 'Solicitud sintética (TEST-CLAUDE)', 'al_priority': 120910001,
                                    'al_sourcechannel': 120910001, 'al_requeststatus': 120910000, 'al_requesttypeid@odata.bind': b('al_requesttypes', rt),
                                    'al_applicantcontactid@odata.bind': b('contacts', ids['contact'])})['al_requestid']
save()

# ---- Setup through the real operations: Submit -> US-05.1 -> StartReview -> two work items assigned to the caller
tr(R, 120910001, "Submit")
for _ in range(24):
    if req(R) == 120910002: break
    time.sleep(10)
tr(R, 120910003, "StartReview")
for k in ('W1', 'W2', 'W3'):
    ids[k] = post('al_workitems', {'al_name': f'TEST-CLAUDE US044 {k}', 'al_requiresreview': True, 'al_workitemstatus': 120910000,
                                   'al_requestid@odata.bind': b('al_requests', R)})['al_workitemid']
save()
W1, W2, W3 = ids['W1'], ids['W2'], ids['W3']
for k in ('W1', 'W2'):
    api("al_AssignCaseWork", {"RequestId": R, "AssignmentRole": 120910001, "AssigneeUserId": me, "WorkItemId": ids[k], "AssignmentKey": f"TEST-CLAUDE|TECH|{ids[k]}", "ActorChannel": MDA})
check("Setup: solicitud Assigned to Technician con 2 trabajos asignados", req(R) == 120910005, req(R))

# ---- al_TransitionRequestStatus adjustment: StartWork per work item
r = tr(R, 120910006, "StartWork", channel=CANVAS, WorkItemId=W1)
check("StartWork W1: solicitud -> In Progress, solo W1 In Progress", r.get('CurrentStatus') == 120910006 and wi(W1)['al_workitemstatus'] == 120910002 and wi(W2)['al_workitemstatus'] == 120910001, r)
r = tr(R, 120910006, "StartWork", channel=CANVAS, WorkItemId=W2)
check("StartWork W2 con solicitud ya In Progress: mueve solo W2, sin historial nuevo", r.get('Success') and r.get('StatusHistoryId') == EMPTY and wi(W2)['al_workitemstatus'] == 120910002 and hist(R).count('StartWork') == 1, r)
check("StartWork de un trabajo sin asignar al usuario (W3) -> AUTHORIZATION", err(tr(R, 120910006, "StartWork", WorkItemId=W3), "CASEFLOW_AUTHORIZATION"))
check("WorkItemId con otra acción -> CONTRACT", err(tr(R, 120910009, "MoveToFinalDecision", WorkItemId=W1), "CASEFLOW_CONTRACT"))


def draft(w, name, findings=True, version=None):
    body = {'al_name': name, 'al_summary': 'Resumen sintético', 'al_result': 120910000, 'al_reportstatus': 120910000,
            'al_workitemid@odata.bind': b('al_workitems', w)}
    if findings: body['al_findings'] = 'Hallazgos sintéticos'
    if version: body['al_versionnumber'] = version
    rid = post('al_workreports', body)['al_workreportid']; ids['reports'].append(rid); save(); return rid


# ---- T-NEG-01: minimum fields
R1 = draft(W1, 'TEST-CLAUDE US044 W1 v1', findings=False)
check("T-NEG-01 Informe sin hallazgos -> FUNCTIONAL y sigue Draft", err(submit(R1), "needs findings") and rpt(R1)['al_reportstatus'] == 120910000)
patch(f"al_workreports({R1})", {'al_findings': 'Hallazgos sintéticos'})

# ---- CA-01 + multi-task: W1 submitted, W2 still open -> request stays In Progress
C1 = f"TEST-CLAUDE-{uuid.uuid4()}"
r = submit(R1, C1); x = rpt(R1)
check("CA-01 Envío W1 v1: informe Submitted, versión 1, autor = usuario", r.get('Success') and r.get('VersionNumber') == 1 and r.get('WasDuplicate') is False
      and x['al_reportstatus'] == 120910001 and x['al_submittedon'] and x['_al_authoruserid_value'] == me and x['al_clientoperationid'] == C1, r)
check("CA-01 Trabajo W1 -> Submitted con fecha", wi(W1)['al_workitemstatus'] == 120910003 and wi(W1)['al_submittedon'])
check("T-NEG-04 (envío) W2 abierto: la solicitud sigue In Progress", req(R) == 120910006 and 'SubmitReport' not in hist(R), req(R))

# ---- T-NEG-05: idempotency
r = submit(R1, C1)
check("T-NEG-05 Reintento con la misma ClientOperationId -> WasDuplicate, sin cambios", r.get('WasDuplicate') is True and r.get('VersionNumber') == 1, r)
r = submit(R1)
check("Reintento sin ClientOperationId usa la guardada -> WasDuplicate", r.get('WasDuplicate') is True, r)
R2 = draft(W2, 'TEST-CLAUDE US044 W2 v1')
check("Misma ClientOperationId en otro informe -> CONFLICT", err(submit(R2, C1), "CASEFLOW_CONFLICT") and rpt(R2)['al_reportstatus'] == 120910000)
R3 = draft(W3, 'TEST-CLAUDE US044 W3 v1')
check("Informe de un trabajo sin asignación del usuario -> AUTHORIZATION", err(submit(R3), "CASEFLOW_AUTHORIZATION"))

patch(f"al_workitems({W3})", {'al_workitemstatus': 120910006})  # W3 Cancelled: excluded from the aggregation
# ---- Last open work item submitted -> request Work Completed + history
r = submit(R2, f"TEST-CLAUDE-{uuid.uuid4()}")
check("CA-01 Último trabajo enviado: solicitud -> Work Completed con historial SubmitReport", r.get('Success') and req(R) == 120910007 and hist(R)[-1] == 'SubmitReport', hist(R))

# ---- Versioning: a second version of W1 (setup puts W1 back In Progress, as ResumeWork would after a return)
R1v2 = draft(W1, 'TEST-CLAUDE US044 W1 v2')
check("Informe nuevo con el trabajo ya Submitted -> FUNCTIONAL", err(submit(R1v2), "must be In Progress"))
patch(f"al_workitems({W1})", {'al_workitemstatus': 120910002})  # setup only: al_ReviewWorkReport (return) is not built yet
r = submit(R1v2, f"TEST-CLAUDE-{uuid.uuid4()}"); v1, v2 = rpt(R1), rpt(R1v2)
check("CA-02 (envío) v2: versión 2, apunta a v1 y v1 pasa a Superseded sin cambiar su contenido",
      r.get('VersionNumber') == 2 and v2['_al_supersedesreportid_value'] == R1 and v1['al_reportstatus'] == 120910003
      and v1['al_summary'] == 'Resumen sintético' and v1['al_versionnumber'] == 1 and v1['al_submittedon'] == x['al_submittedon'], (r, v1['al_reportstatus']))
try:
    draft(W1, 'TEST-CLAUDE US044 W1 v1 duplicada', version=1); dup = "created"
except RuntimeError as e:
    dup = str(e)
check("Versión repetida del mismo trabajo -> la clave al_wr_item_ver_key la rechaza", "0x80060892" in dup, dup[:120])

print(f"\n{sum(1 for _, ok in results if ok)}/{len(results)} PASS")
