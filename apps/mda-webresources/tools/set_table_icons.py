"""Publish the table icons (al_/icons/table_<name>.svg) and set them as IconVectorName of the CaseFlow tables.

Idempotent. Run from the repository root:
  CASEFLOW_DATAVERSE_URL=https://<org>.crm<N>.dynamics.com python3 -I model-driven-app/tools/set_table_icons.py
"""
import base64, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'plugins', 'CaseFlow.Plugins', 'tools'))
from dv import get, call, q

H = {"MSCRM.SolutionUniqueName": "CaseFlow"}
ICONS = os.path.join(ROOT, 'model-driven-app', 'webresources', 'al_', 'icons')
TABLES = ['request', 'assignment', 'informationrequest', 'informationresponse', 'resolution', 'communicationlog',
          'statushistory', 'workitem', 'workreport', 'review', 'requesttype', 'assignmentrule']

ids = []
for k in TABLES:
    name = f'al_/icons/table_{k}.svg'
    content = base64.b64encode(open(os.path.join(ICONS, f'table_{k}.svg'), 'rb').read()).decode()
    w = get(q(f"webresourceset?$select=webresourceid&$filter=name eq '{name}'"))['value']
    if w:
        call('PATCH', f"webresourceset({w[0]['webresourceid']})", {"content": content}, H); ids.append(w[0]['webresourceid'])
    else:
        ids.append(call('POST', 'webresourceset', {"name": name, "displayname": f"CaseFlow - table icon {k}", "webresourcetype": 11, "content": content}, H)['webresourceid'])
# icons must be published before the tables point to them
call('POST', 'PublishXml', {"ParameterXml": "<importexportxml><webresources>" + ''.join(f'<webresource>{{{i}}}</webresource>' for i in ids) + "</webresources></importexportxml>"})

for k in TABLES:
    md = {a: v for a, v in get(f"EntityDefinitions(LogicalName='al_{k}')").items() if not a.startswith('@')}
    md['IconVectorName'] = f'al_/icons/table_{k}.svg'
    call('PUT', f"EntityDefinitions({md['MetadataId']})", md, {**H, "MSCRM.MergeLabels": "true"})
    print('al_' + k, md['IconVectorName'])
call('POST', 'PublishXml', {"ParameterXml": "<importexportxml><entities>" + ''.join(f'<entity>al_{k}</entity>' for k in TABLES) + "</entities></importexportxml>"})
print('published')
