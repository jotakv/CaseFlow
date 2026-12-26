"""Downloads or uploads web files of a Power Pages code site through the Dataverse Web API (powerpagecomponent.filecontent).

  python3 -I portal_webfiles.py download <site_id> <dir> index.html index-XXXX.js index-XXXX.css
  python3 -I portal_webfiles.py upload   <site_id> <dir> index.html index-XXXX.js index-XXXX.css

Requires CASEFLOW_DATAVERSE_URL and an Azure CLI session (see dv.py). Upload changes the live site: keep a copy of the
downloaded originals, and clear the portal cache afterwards (<portal>/_services/about -> Clear cache).
"""
import os, sys, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dv
from dv import get, q

if len(sys.argv) < 5 or sys.argv[1] not in ('download', 'upload'): sys.exit(__doc__)
mode, site, folder, names = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
os.makedirs(folder, exist_ok=True)
for name in names:
    rows = get(q(f"powerpagecomponents?$select=powerpagecomponentid&$filter=_powerpagesiteid_value eq {site} "
                 f"and powerpagecomponenttype eq 3 and name eq '{name}'"))['value']
    if len(rows) != 1: sys.exit(f"{name}: expected 1 web file, found {len(rows)}")
    url = f"{dv.ORG}/api/data/v9.2/powerpagecomponents({rows[0]['powerpagecomponentid']})/filecontent"
    auth = {"Authorization": "Bearer " + dv.token()}
    if mode == 'download':
        data = urllib.request.urlopen(urllib.request.Request(url + "/$value", headers=auth)).read()
        open(os.path.join(folder, name), 'wb').write(data)
    else:
        data = open(os.path.join(folder, name), 'rb').read()
        urllib.request.urlopen(urllib.request.Request(url, data=data, method="PATCH", headers={
            **auth, "Content-Type": "application/octet-stream", "x-ms-file-name": name}))
        back = urllib.request.urlopen(urllib.request.Request(url + "/$value", headers=auth)).read()
        if back != data: sys.exit(f"{name}: uploaded content does not match")
    print(mode, name, len(data), 'bytes')
