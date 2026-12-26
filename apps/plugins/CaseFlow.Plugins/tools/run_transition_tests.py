"""US-04.1 tests for al_TransitionRequestStatus in DEV (synthetic TEST-CLAUDE data), integrated with US-05.1 and al_AssignCaseWork.

Requires: CASEFLOW_DATAVERSE_URL; optional CASEFLOW_TEST_EMAIL (applicant contact email), CASEFLOW_TEST_IDS_FILE.
US-05.1 must be ON with an Officer rule for the request type used, assigning the caller.
"""
import os, sys, json, time, uuid
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dv import get, post, patch, call, q

IDS = os.environ.get('CASEFLOW_TEST_IDS_FILE', 'test_ids_transition.json')
b = lambda es, i: f"/{es}({i})"
MDA, PP = 120910001, 120910000
S = {120910000: 'Draft', 120910001: 'Submitted', 120910002: 'Assigned to Officer', 120910003: 'In Review',
     120910005: 'Assigned to Technician', 120910006: 'In Progress', 120910009: 'Pending Final Decision'}
results = []


def check(name, ok, info=""):
    results.append((name, ok)); print(("PASS " if ok else "FAIL ") + name, str(info)[:220])


def tr(rid, target, action, key=None, channel=MDA, **extra):
    body = {"RequestId": rid, "TargetStatus": target, "Action": action, "ActorChannel": channel,
            "OperationKey": key or f"TEST-CLAUDE|{action}|{uuid.uuid4()}"}
    body.update({k: v for k, v in extra.items() if v is not None})
    try:
        return call("POST", "al_TransitionRequestStatus", body)
    except RuntimeError as e:
        return {"_error": str(e)}


def status(rid):
    return get(f"al_requests({rid})?$select=al_requeststatus,al_submittedon,al_laststatuschangedon")


def history(rid):
    return get(q(f"al_statushistories?$select=al_action,al_fromstatus,al_tostatus,al_sequence,al_operationkey,al_actorchannel,_al_actoruserid_value&$filter=_al_requestid_value eq {rid}&$orderby=al_sequence asc"))['value']


def err(r, token):
    return token in r.get('_error', '')


def wait_status(rid, value, seconds=240):
    for _ in range(seconds // 10):
        if status(rid)['al_requeststatus'] == value:
            return True
        time.sleep(10)
    return False


me = get("WhoAmI")['UserId']
rt = get(q("al_requesttypes?$select=al_requesttypeid&$filter=al_code eq 'TECH_SUPPORT'"))['value'][0]['al_requesttypeid']
ids = {'me': me}
ids['contact'] = post('contacts', {'firstname': 'TEST-CLAUDE', 'lastname': 'US041', 'emailaddress1': os.environ.get('CASEFLOW_TEST_EMAIL', 'applicant@example.com')})['contactid']


def mkreq(name, contact=True):
    body = {'al_name': name, 'al_description': 'Solicitud sintética (TEST-CLAUDE)', 'al_priority': 120910001, 'al_sourcechannel': 120910001,
            'al_requeststatus': 120910000, 'al_requesttypeid@odata.bind': b('al_requesttypes', rt)}
    if contact:
        body['al_applicantcontactid@odata.bind'] = b('contacts', ids['contact'])
    return post('al_requests', body)['al_requestid']


ids['R1'] = mkreq('TEST-CLAUDE US041 R1 recorrido'); ids['R2'] = mkreq('TEST-CLAUDE US041 R2 concurrencia')
ids['R3'] = mkreq('TEST-CLAUDE US041 R3 sin contacto', contact=False)
json.dump(ids, open(IDS, 'w'), indent=1)
R1, R2, R3 = ids['R1'], ids['R2'], ids['R3']

# ---- CA-02: contract and matrix
check("CA-02 Acción y destino incoherentes -> CONTRACT", err(tr(R1, 120910010, "Submit"), "CASEFLOW_CONTRACT"))
check("CA-02 Draft -> Approved (Approve) -> CONTRACT vía al_PublishResolution", err(tr(R1, 120910010, "Approve"), "al_PublishResolution"))
check("CA-02 AssignTechnician directo -> CONTRACT vía al_AssignCaseWork", err(tr(R1, 120910005, "AssignTechnician"), "al_AssignCaseWork"))
check("CA-02 Acción desconocida -> CONTRACT", err(tr(R1, 120910003, "Jump"), "CASEFLOW_CONTRACT"))
r = tr(R1, 120910003, "StartReview")
check("CA-02 StartReview desde Draft -> FUNCTIONAL y sin cambios", err(r, "CASEFLOW_FUNCTIONAL") and status(R1)['al_requeststatus'] == 120910000 and not history(R1), r.get('_error'))
check("T-NEG-03 Submit desde Power Pages -> bloqueado (KB-Q07)", err(tr(R1, 120910001, "Submit", channel=PP), "KB-Q07") and status(R1)['al_requeststatus'] == 120910000)
check("Precondición: Submit sin contacto -> FUNCTIONAL", err(tr(R3, 120910001, "Submit"), "applicant contact") and status(R3)['al_requeststatus'] == 120910000)

# ---- T-NEG-02: obsolete row version
rv_old = get(q(f"al_requests?$select=al_requestid&$filter=al_requestid eq {R2}"))['value'][0]['@odata.etag'].split('"')[1]
patch(f"al_requests({R2})", {'al_description': 'Solicitud sintética (TEST-CLAUDE) editada por otro usuario'})
r = tr(R2, 120910001, "Submit", ExpectedRowVersion=rv_old)
check("T-NEG-02 ExpectedRowVersion obsoleta -> CONFLICT sin cambios", err(r, "CASEFLOW_CONFLICT") and status(R2)['al_requeststatus'] == 120910000, r.get('_error'))

# ---- CA-01: Submit (Draft -> Submitted) and US-05.1 integration
k_submit = f"TEST-CLAUDE|Submit|{R1}"
r = tr(R1, 120910001, "Submit", key=k_submit, CorrelationId="test-us041")
s = status(R1); h = history(R1)
check("CA-01 Submit: Draft -> Submitted con historial", r.get('Success') is True and r.get('PreviousStatus') == 120910000 and r.get('CurrentStatus') == 120910001
      and r.get('WasDuplicate') is False and s['al_submittedon'] and len(h) == 1 and h[0]['al_action'] == 'Submit' and h[0]['al_actorchannel'] == MDA
      and h[0]['_al_actoruserid_value'] == me, r)
check("CA-01 CurrentRowVersion informado", bool(r.get('CurrentRowVersion')), r.get('CurrentRowVersion'))

# ---- CA-03: idempotency
r2 = tr(R1, 120910001, "Submit", key=k_submit)
check("CA-03 Reintento misma clave -> WasDuplicate, sin historial nuevo", r2.get('WasDuplicate') is True and r2.get('StatusHistoryId') == r.get('StatusHistoryId') and len(history(R1)) <= 2, r2)
check("T-NEG-01 Misma clave en otra solicitud -> CONFLICT", err(tr(R2, 120910001, "Submit", key=k_submit), "CASEFLOW_CONFLICT") and status(R2)['al_requeststatus'] == 120910000)

ok = wait_status(R1, 120910002)
h = history(R1)
check("Integración US-05.1: Submitted -> Assigned to Officer con historial AssignOfficer", ok and any(x['al_action'] == 'AssignOfficer' and x['al_fromstatus'] == 120910001 for x in h),
      [(x['al_sequence'], x['al_action']) for x in h])

# ---- CA-01: StartReview by the assigned officer
r = tr(R1, 120910003, "StartReview")
check("CA-01 StartReview: Assigned to Officer -> In Review", r.get('CurrentStatus') == 120910003 and status(R1)['al_requeststatus'] == 120910003, r)

# ---- Work item + technician through al_AssignCaseWork, with history
ids['W1'] = post('al_workitems', {'al_name': 'TEST-CLAUDE US041 Trabajo', 'al_requiresreview': True, 'al_workitemstatus': 120910000,
                                  'al_requestid@odata.bind': b('al_requests', R1)})['al_workitemid']
json.dump(ids, open(IDS, 'w'), indent=1)
r = tr(R1, 120910006, "StartWork")
check("CA-02 StartWork desde In Review (sin técnico) -> FUNCTIONAL sin cambios", err(r, "CASEFLOW_FUNCTIONAL") and status(R1)['al_requeststatus'] == 120910003, r.get('_error'))
a = call("POST", "al_AssignCaseWork", {"RequestId": R1, "AssignmentRole": 120910001, "AssigneeUserId": me, "WorkItemId": ids['W1'],
                                        "Reason": "Prueba US-04.1", "AssignmentKey": f"TEST-CLAUDE|TECH|{ids['W1']}", "ActorChannel": MDA})
h = history(R1)
check("al_AssignCaseWork Technician: In Review -> Assigned to Technician con historial", a.get('Outcome') == 'Created' and status(R1)['al_requeststatus'] == 120910005
      and h[-1]['al_action'] == 'AssignTechnician' and h[-1]['al_actorchannel'] == MDA, [(x['al_sequence'], x['al_action']) for x in h])

# ---- CA-01: StartWork by the technician (request and work item)
r = tr(R1, 120910006, "StartWork", channel=120910002)
w = get(f"al_workitems({ids['W1']})?$select=al_workitemstatus,al_startedon")
check("CA-01 StartWork: Assigned to Technician -> In Progress y trabajo técnico In Progress", r.get('CurrentStatus') == 120910006 and w['al_workitemstatus'] == 120910002 and w['al_startedon'], r)

# ---- MoveToFinalDecision precondition on R2 (requires technical work, no accepted work items)
r = tr(R2, 120910001, "Submit")
ok = wait_status(R2, 120910002)
tr(R2, 120910003, "StartReview")
r = tr(R2, 120910009, "MoveToFinalDecision")
check("Precondición: MoveToFinalDecision sin trabajos aceptados -> FUNCTIONAL", err(r, "every work item must be Accepted") and status(R2)['al_requeststatus'] == 120910003, r.get('_error'))

h = history(R1)
check("Historial completo y secuencial", [x['al_sequence'] for x in h] == list(range(1, len(h) + 1)) and [x['al_action'] for x in h] == ['Submit', 'AssignOfficer', 'StartReview', 'AssignTechnician', 'StartWork'],
      [x['al_action'] for x in h])

print(f"\n{sum(1 for _, ok in results if ok)}/{len(results)} PASS")
