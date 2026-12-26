"""Minimal Dataverse Web API client for the CaseFlow Custom API scripts.

Configuration (environment variables, never committed):
  CASEFLOW_DATAVERSE_URL  e.g. https://<org>.crm<N>.dynamics.com
The access token is taken from the Azure CLI session (`az login` with an account that has System Customizer or higher).
"""
import json, os, subprocess, urllib.request, urllib.error, urllib.parse

ORG = os.environ.get("CASEFLOW_DATAVERSE_URL", "").rstrip("/")
if not ORG:
    raise SystemExit("Set CASEFLOW_DATAVERSE_URL to the target Dataverse URL")
API = ORG + "/api/data/v9.2/"
_tok = None


def token():
    global _tok
    if not _tok:
        _tok = subprocess.check_output(["az", "account", "get-access-token", "--resource", ORG,
                                        "--query", "accessToken", "-o", "tsv"], text=True).strip()
    return _tok


def call(method, path, body=None, headers=None):
    url = path if path.startswith("http") else API + path
    data = json.dumps(body).encode() if body is not None else None
    h = {"Authorization": "Bearer " + token(), "Accept": "application/json", "OData-Version": "4.0",
         "Content-Type": "application/json", "Prefer": "return=representation"}
    h.update(headers or {})
    req = urllib.request.Request(url, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(req) as r:
            raw = r.read()
            return json.loads(raw) if raw else {"_status": r.status, "_entityid": r.headers.get("OData-EntityId")}
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{method} {path} -> {e.code}: {e.read().decode()[:600]}")


def get(path):
    return call("GET", path)


def post(path, body, headers=None):
    return call("POST", path, body, headers)


def patch(path, body, headers=None):
    return call("PATCH", path, body, headers)


def delete(path):
    return call("DELETE", path)


def q(s):
    """Percent-encode a relative Web API path (spaces, quotes in $filter, etc.)."""
    return urllib.parse.quote(s, safe="=&$,()'/:@?")
