"""US-04.3 CA tests for al_AssignCaseWork in DEV, with synthetic TEST-CLAUDE data. Writes ids to test_ids_api.json."""
import os, sys, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dv import get, post, patch, call, q

IDS = os.environ.get('CASEFLOW_TEST_IDS_FILE', 'test_ids_api.json')  # keep out of git
b = lambda es, i: f"/{es}({i})"
ST = {120910000: 'Active', 120910001: 'Completed', 120910002: 'Superseded', 120910003: 'Cancelled'}
RQ = {120910001: 'Submitted', 120910002: 'Assigned to Officer', 120910003: 'In Review', 120910005: 'Assigned to Technician'}
results = []


def api(**params):
    try:
        return call("POST", "al_AssignCaseWork", {k: v for k, v in params.items() if v is not None})
    except RuntimeError as e:
        return {"_error": str(e)}


def check(name, ok, info=""):
    results.append((name, ok)); print(("PASS " if ok else "FAIL ") + name, info)


def assignments(r):
    return get(q(f"al_assignments?$select=al_name,al_assignmentrole,al_assignmentstatus,al_sequence,al_endedon,al_assignmentkey,_al_assigneeuserid_value,_al_assigneeteamid_value,_al_workitemid_value,_al_assignedbyuserid_value&$filter=_al_requestid_value eq {r}&$orderby=al_sequence asc"))['value']


def req(r):
    return get(f"al_requests({r})?$select=al_requeststatus,_ownerid_value")


me = get("WhoAmI")['UserId']
team = get(q("teams?$select=teamid&$filter=isdefault eq true and teamtype eq 0"))['value'][0]['teamid']  # default BU team, no security roles
disabled = get(q("systemusers?$select=systemuserid&$filter=isdisabled eq true and accessmode eq 0"))['value'][0]['systemuserid']  # any disabled user
ids = {'me': me}
ids['contact'] = post('contacts', {'firstname': 'TEST-CLAUDE', 'lastname': 'API', 'emailaddress1': os.environ.get('CASEFLOW_TEST_EMAIL', 'applicant@example.com')})['contactid']
ids['rt'] = post('al_requesttypes', {'al_name': 'TEST-CLAUDE Tipo API', 'al_code': 'TESTCLAUDEAPI', 'al_isactive': True, 'al_allowsadditionalinfo': True, 'al_defaultpriority': 120910001,
                                     'al_offlineeligible': False, 'al_portalenabled': False, 'al_requiresfinaldecision': True, 'al_requirestechnicalwork': True})['al_requesttypeid']
def mkreq(name):
    return post('al_requests', {'al_name': name, 'al_description': 'Solicitud sintética (TEST-CLAUDE)', 'al_priority': 120910001, 'al_sourcechannel': 120910005, 'al_requeststatus': 120910001,
                                'al_requesttypeid@odata.bind': b('al_requesttypes', ids['rt']), 'al_applicantcontactid@odata.bind': b('contacts', ids['contact'])})['al_requestid']
ids['R1'] = mkreq('TEST-CLAUDE API R1'); ids['R2'] = mkreq('TEST-CLAUDE API R2')
ids['W1'] = post('al_workitems', {'al_name': 'TEST-CLAUDE API Trabajo W1', 'al_requiresreview': True, 'al_workitemstatus': 120910000, 'al_requestid@odata.bind': b('al_requests', ids['R1'])})['al_workitemid']
json.dump(ids, open(IDS, 'w'), indent=1)
R1 = ids['R1']

# CA-01 (part 1): first Officer assignment
r = api(RequestId=R1, AssignmentRole=120910000, AssigneeUserId=me, Reason='Prueba CA-01', AssignmentKey=f'TEST-CLAUDE|OFFICER|{R1}|1', CorrelationId='test-ca01')
a = assignments(R1); s = req(R1)
check("CA-01 Officer creado", r.get('Outcome') == 'Created' and len(a) == 1 and a[0]['al_assignmentstatus'] == 120910000 and a[0]['al_sequence'] == 1 and a[0]['_al_assignedbyuserid_value'] == me, r)
check("Ownership: request.ownerid = asignado y Submitted -> Assigned to Officer", s['_ownerid_value'] == me and s['al_requeststatus'] == 120910002, RQ.get(s['al_requeststatus']))

# Idempotency: same key
r2 = api(RequestId=R1, AssignmentRole=120910000, AssigneeUserId=me, AssignmentKey=f'TEST-CLAUDE|OFFICER|{R1}|1')
check("Idempotencia: misma clave -> Reused, sin fila nueva", r2.get('Outcome') == 'Reused' and r2.get('AssignmentId') == r.get('AssignmentId') and len(assignments(R1)) == 1, r2)

# Key used by another request -> conflict
r3 = api(RequestId=ids['R2'], AssignmentRole=120910000, AssigneeUserId=me, AssignmentKey=f'TEST-CLAUDE|OFFICER|{R1}|1')
check("Clave de otra solicitud -> CASEFLOW_CONFLICT", 'CASEFLOW_CONFLICT' in r3.get('_error', '') and len(assignments(ids['R2'])) == 0, r3.get('_error', r3)[:200])

# CA-03: invalid candidates -> nothing written
before = (len(assignments(R1)), req(R1))
cases = {
    "usuario y equipo a la vez": dict(AssigneeUserId=me, AssigneeTeamId=team),
    "sin usuario ni equipo": dict(),
    "usuario deshabilitado": dict(AssigneeUserId=disabled),
    "equipo inexistente": dict(AssigneeTeamId='00000000-0000-0000-0000-000000000001'),
}
for label, extra in cases.items():
    rr = api(RequestId=R1, AssignmentRole=120910000, AssignmentKey=f'TEST-CLAUDE|BAD|{label}', **extra)
    ok = rr.get('_error', '').find('CASEFLOW_') >= 0 and (len(assignments(R1)), req(R1)) == before
    check(f"CA-03 sin candidato válido ({label}) -> error, sin cambios", ok, rr.get('_error', rr)[:160])
rr = api(RequestId=R1, AssignmentRole=120910001, AssigneeUserId=me)
check("Technician sin WorkItemId -> CASEFLOW_CONTRACT", 'CASEFLOW_CONTRACT' in rr.get('_error', ''), rr.get('_error', rr)[:160])

# Atomicity: reassignment to a team without security roles fails on the owner change -> everything rolled back
rr = api(RequestId=R1, AssignmentRole=120910000, AssigneeTeamId=team, AssignmentKey=f'TEST-CLAUDE|OFFICER|{R1}|team')
a = assignments(R1)
check("Atomicidad: fallo al cambiar owner revierte todo (la anterior sigue Active, no hay fila nueva)",
      '_error' in rr and len(a) == 1 and a[0]['al_assignmentstatus'] == 120910000, rr.get('_error', rr)[:220])

# CA-02: reassignment keeps history (Officer, second user = me again with a new key)
r4 = api(RequestId=R1, AssignmentRole=120910000, AssigneeUserId=me, Reason='Reasignación CA-02', AssignmentKey=f'TEST-CLAUDE|OFFICER|{R1}|2')
a = assignments(R1)
off = [x for x in a if x['al_assignmentrole'] == 120910000]
check("CA-02 reasignación: anterior Superseded con al_endedon, nueva Active seq 2",
      r4.get('Outcome') == 'Created' and r4.get('SupersededCount') == 1 and len(off) == 2 and off[0]['al_assignmentstatus'] == 120910002 and off[0]['al_endedon'] and off[1]['al_assignmentstatus'] == 120910000 and off[1]['al_sequence'] == 2, r4)
check("CA-01 una sola asignación activa por ámbito y rol", sum(1 for x in off if x['al_assignmentstatus'] == 120910000) == 1)

# Technician: work item scope, ownership and transitions
patch(f"al_requests({R1})", {'al_requeststatus': 120910003})  # In Review
r5 = api(RequestId=R1, AssignmentRole=120910001, AssigneeUserId=me, WorkItemId=ids['W1'], AssignmentKey=f'TEST-CLAUDE|TECH|{ids["W1"]}|1')
w = get(f"al_workitems({ids['W1']})?$select=al_workitemstatus,_ownerid_value,al_assignedon"); s = req(R1)
a = assignments(R1)
check("Technician: asignación con WorkItem, owner del trabajo, Pending -> Assigned, In Review -> Assigned to Technician",
      r5.get('Outcome') == 'Created' and w['_ownerid_value'] == me and w['al_workitemstatus'] == 120910001 and w['al_assignedon'] and s['al_requeststatus'] == 120910005, r5)
check("El ámbito Technician no toca la asignación Officer activa",
      sum(1 for x in a if x['al_assignmentrole'] == 120910000 and x['al_assignmentstatus'] == 120910000) == 1 and sum(1 for x in a if x['al_assignmentrole'] == 120910001) == 1)

print("\nAsignaciones de R1:")
for x in assignments(R1):
    print(f"  seq {x['al_sequence']} role {x['al_assignmentrole']} {ST[x['al_assignmentstatus']]:10} ended={x['al_endedon']} key={x['al_assignmentkey']} name={x['al_name']}")
print(f"\n{sum(ok for _, ok in results)}/{len(results)} PASS")
