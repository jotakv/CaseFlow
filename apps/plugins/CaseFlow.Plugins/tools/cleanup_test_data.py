"""Deletes every synthetic TEST-CLAUDE record created by the test scripts (DEV only). Requires CASEFLOW_DATAVERSE_URL."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dv import get, call, q

CHILDREN = [('al_statushistories', 'al_statushistoryid'), ('al_assignments', 'al_assignmentid'),
            ('al_communicationlogs', 'al_communicationlogid'), ('al_workitems', 'al_workitemid')]
n = 0
for rep in get(q("al_workreports?$select=al_workreportid&$filter=startswith(al_name,'TEST-CLAUDE')"))['value']:
    call("DELETE", f"al_workreports({rep['al_workreportid']})"); n += 1
for r in get(q("al_requests?$select=al_requestid&$filter=startswith(al_name,'TEST-CLAUDE')"))['value']:
    rid = r['al_requestid']
    for w in get(q(f"al_workitems?$select=al_workitemid&$filter=_al_requestid_value eq {rid}"))['value']:
        for rep in get(q(f"al_workreports?$select=al_workreportid&$filter=_al_workitemid_value eq {w['al_workitemid']}"))['value']:
            call("DELETE", f"al_workreports({rep['al_workreportid']})"); n += 1
    for es, key in CHILDREN:
        for x in get(q(f"{es}?$select={key}&$filter=_al_requestid_value eq {rid}"))['value']:
            call("DELETE", f"{es}({x[key]})"); n += 1
    call("DELETE", f"al_requests({rid})"); n += 1
for c in get(q("contacts?$select=contactid&$filter=firstname eq 'TEST-CLAUDE'"))['value']:
    call("DELETE", f"contacts({c['contactid']})"); n += 1
left = sum(len(get(q(f"{es}?$select=al_name&$filter=startswith(al_name,'TEST-CLAUDE')"))['value']) for es in ['al_requests', 'al_workitems', 'al_workreports'])
print(f"deleted {n} records, leftovers {left}")
