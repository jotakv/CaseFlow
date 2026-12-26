"""Register / update the CaseFlow plug-in assembly and its Custom APIs in Dataverse, inside solution CaseFlow.

Idempotent: updates the assembly content if it exists; creates plugin types, Custom APIs and parameters only if missing.
Custom APIs: al_AssignCaseWork (US-04.3), al_TransitionRequestStatus (US-04.1) and al_SubmitWorkReport (US-04.4).
Usage: CASEFLOW_DATAVERSE_URL=https://<org>.crm<N>.dynamics.com python3 -I register.py <path-to-CaseFlow.Plugins.dll>
"""
import base64, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dv import get, call, q

SOL = {"MSCRM.SolutionUniqueName": "CaseFlow"}
post = lambda p, b: call("POST", p, b, SOL)
patch = lambda p, b: call("PATCH", p, b, SOL)

ASM = "CaseFlow.Plugins"
# Custom API field types: 0 Boolean, 7 Integer, 10 String, 12 Guid
APIS = [
    {
        "unique": "al_AssignCaseWork", "type": "CaseFlow.Plugins.AssignCaseWork", "friendly": "AssignCaseWork",
        "display": "AL Assign Case Work",
        "description": "Crea una asignación con historial y ownership coherentes (US-04.3). Idempotente por AssignmentKey.",
        "request": [
            ("RequestId", 12, False, "Solicitud a asignar."),
            ("AssignmentRole", 7, False, "Rol: 120910000 Officer, 120910001 Technician, 120910002 Approver, 120910003 Reviewer."),
            ("AssigneeUserId", 12, True, "Usuario asignado. Exactamente uno entre usuario y equipo."),
            ("AssigneeTeamId", 12, True, "Equipo asignado. Exactamente uno entre usuario y equipo."),
            ("WorkItemId", 12, True, "Trabajo técnico. Obligatorio para Technician."),
            ("Reason", 10, True, "Motivo de la asignación o reasignación."),
            ("AssignmentKey", 10, True, "Clave idempotente (al_assignmentkey)."),
            ("CorrelationId", 10, True, "RunId u otro identificador de correlación (solo traza)."),
            ("ActorChannel", 7, True, "Canal del actor (al_channel), para el historial de estados. Informativo."),
        ],
        "response": [
            ("AssignmentId", 12, "Asignación creada o reutilizada."),
            ("Outcome", 10, "Created o Reused."),
            ("Sequence", 7, "Secuencia de la asignación en su ámbito."),
            ("SupersededCount", 7, "Asignaciones activas anteriores marcadas como Superseded."),
        ],
    },
    {
        "unique": "al_TransitionRequestStatus", "type": "CaseFlow.Plugins.TransitionRequestStatus", "friendly": "TransitionRequestStatus",
        "display": "AL Transition Request Status",
        "description": "Transición controlada de al_request según la matriz de la spec 6.3, con historial (US-04.1). Idempotente por OperationKey.",
        "request": [
            ("RequestId", 12, False, "Solicitud."),
            ("TargetStatus", 7, False, "Estado destino (al_requeststatus)."),
            ("Action", 10, False, "Acción de la matriz: Submit, StartReview, MoveToFinalDecision, StartWork, ResumeWork, Close."),
            ("Reason", 10, True, "Motivo (obligatorio solo en las transiciones que lo exigen)."),
            ("ActorChannel", 7, False, "Canal del actor (al_channel). Informativo, no concede permisos."),
            ("OperationKey", 10, False, "Clave idempotente del intento lógico (máx. 200)."),
            ("CorrelationId", 10, True, "Identificador de correlación (máx. 100)."),
            ("ExpectedRowVersion", 10, True, "RowVersion leída por el cliente; si se envía, se exige que coincida."),
            ("WorkItemId", 12, True, "Solo StartWork/ResumeWork: limita el cambio a ese trabajo técnico (propuesta aditiva al contrato)."),
        ],
        "response": [
            ("Success", 0, "true si la transición se aplicó o ya estaba aplicada con la misma clave."),
            ("PreviousStatus", 7, "Estado anterior."),
            ("CurrentStatus", 7, "Estado resultante."),
            ("WasDuplicate", 0, "true si se devolvió el resultado de una operación anterior con la misma OperationKey."),
            ("StatusHistoryId", 12, "Registro al_statushistory de la transición."),
            ("CurrentRowVersion", 10, "RowVersion de la solicitud después de la operación."),
        ],
    },
    {
        "unique": "al_SubmitWorkReport", "type": "CaseFlow.Plugins.SubmitWorkReport", "friendly": "SubmitWorkReport",
        "display": "AL Submit Work Report",
        "description": "Envía un informe técnico en borrador con versionado y agregación multi-tarea (US-04.4). Idempotente por ClientOperationId.",
        "request": [
            ("WorkReportId", 12, False, "Informe al_workreport en Draft."),
            ("ClientOperationId", 10, True, "Clave idempotente del envío (máx. 100). Si falta se usa la guardada en el informe."),
            ("CorrelationId", 10, True, "Identificador de correlación (máx. 100)."),
        ],
        "response": [
            ("Success", 0, "true en envío efectivo o duplicado reconocido."),
            ("WorkReportId", 12, "Informe enviado."),
            ("VersionNumber", 7, "Versión confirmada del informe."),
            ("WasDuplicate", 0, "true si era un reintento con la misma ClientOperationId."),
        ],
    },
]

dll = sys.argv[1]
content = base64.b64encode(open(dll, 'rb').read()).decode()
a = get(q(f"pluginassemblies?$select=pluginassemblyid&$filter=name eq '{ASM}'"))['value']
if a:
    asm_id = a[0]['pluginassemblyid']
    patch(f"pluginassemblies({asm_id})", {"content": content})
    print("assembly updated", asm_id)
else:
    asm_id = post("pluginassemblies", {"name": ASM, "content": content, "isolationmode": 2, "sourcetype": 0,
                                       "description": "CaseFlow server-side operations (EPIC 04)."})['pluginassemblyid']
    print("assembly created", asm_id)

registered = {"assembly": asm_id}
for spec in APIS:
    api = spec["unique"]
    t = get(q(f"plugintypes?$select=plugintypeid&$filter=typename eq '{spec['type']}'"))['value']
    type_id = t[0]['plugintypeid'] if t else post("plugintypes", {
        "typename": spec["type"], "name": spec["type"], "friendlyname": spec["friendly"],
        "description": f"Main operation of {api}.", "pluginassemblyid@odata.bind": f"/pluginassemblies({asm_id})"})['plugintypeid']
    c = get(q(f"customapis?$select=customapiid&$filter=uniquename eq '{api}'"))['value']
    api_id = c[0]['customapiid'] if c else post("customapis", {
        "uniquename": api, "name": api, "displayname": spec["display"], "description": spec["description"],
        "bindingtype": 0, "isfunction": False, "isprivate": False, "allowedcustomprocessingsteptype": 0,
        "PluginTypeId@odata.bind": f"/plugintypes({type_id})"})['customapiid']
    print(api, "plugin type", type_id, "custom api", api_id)
    have = {x['uniquename'] for x in get(q(f"customapirequestparameters?$select=uniquename&$filter=_customapiid_value eq {api_id}"))['value']}
    for name, typ, opt, desc in spec["request"]:
        if name not in have:
            post("customapirequestparameters", {"uniquename": name, "name": f"{api}.{name}", "displayname": name, "description": desc,
                                                 "type": typ, "isoptional": opt, "CustomAPIId@odata.bind": f"/customapis({api_id})"})
            print("  request param", name)
    have = {x['uniquename'] for x in get(q(f"customapiresponseproperties?$select=uniquename&$filter=_customapiid_value eq {api_id}"))['value']}
    for name, typ, desc in spec["response"]:
        if name not in have:
            post("customapiresponseproperties", {"uniquename": name, "name": f"{api}.{name}", "displayname": name, "description": desc,
                                                  "type": typ, "CustomAPIId@odata.bind": f"/customapis({api_id})"})
            print("  response prop", name)
    registered[api] = {"plugintype": type_id, "customapi": api_id}

json.dump(registered, open(os.environ.get('CASEFLOW_REGISTERED_FILE', 'registered.json'), 'w'), indent=1)
print("done")
