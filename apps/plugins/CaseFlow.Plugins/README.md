# CaseFlow.Plugins — Custom APIs `al_AssignCaseWork` (US-04.3), `al_TransitionRequestStatus` (US-04.1) y `al_SubmitWorkReport` (US-04.4)

Ensamblado de plug-ins de Dataverse con la operación principal de tres Custom APIs. `Common.cs` reúne la lectura de parámetros, los errores, la autorización y la escritura de `al_statushistory`.
Evidencias: [US-04.3](../../../docs/sdd/epic-04/evidences/US-04.3-evidence.md) · [US-04.1](../../../docs/sdd/epic-04/evidences/US-04.1-evidence.md) · [US-04.4](../../../docs/sdd/epic-04/evidences/US-04.4-evidence.md).

> **Ubicación:** el plan [`CF-D1-002`](../../../docs/sdd/epic-04/specs/CF-D1-002-caseflow-plugins-unification.md) propone unificar los plugins en el repositorio `caseflow-plugins`. Este código es el que está **desplegado y probado en DEV**; se guarda aquí hasta que el equipo haga esa unificación (ver [CONFLICTS](../../../knowledge/CONFLICTS.md)).

| Elemento | Valor |
|---|---|
| Ensamblado | `CaseFlow.Plugins` · .NET Framework 4.6.2 · sandbox · firmado con nombre seguro |
| Tipo | `CaseFlow.Plugins.AssignCaseWork` (operación principal de la Custom API, sin pasos registrados) |
| Custom API | `al_AssignCaseWork` · acción sin enlace (unbound) · solución `CaseFlow` |
| Entradas | `RequestId` (Guid), `AssignmentRole` (Integer), `AssigneeUserId`/`AssigneeTeamId` (Guid, exactamente uno), `WorkItemId` (Guid, obligatorio para Technician), `Reason`, `AssignmentKey`, `CorrelationId` (String, opcionales) |
| Salidas | `AssignmentId` (Guid), `Outcome` (`Created` o `Reused`), `Sequence`, `SupersededCount` (Integer) |
| Entrada añadida 25-12-2026 | `ActorChannel` (Integer, opcional, `al_channel`): canal que se guarda en el historial. Las transiciones que hace la asignación quedan en `al_statushistory` (`AssignOfficer`, `AssignTechnician`) |
| Errores | `InvalidPluginExecutionException` con prefijo `CASEFLOW_CONTRACT:`, `CASEFLOW_FUNCTIONAL:`, `CASEFLOW_CONFLICT:` o `CASEFLOW_AUTHORIZATION:`; los flujos lo clasifican con ese prefijo |

| `al_TransitionRequestStatus` | |
|---|---|
| Tipo | `CaseFlow.Plugins.TransitionRequestStatus` |
| Entradas | `RequestId` (Guid), `TargetStatus` (Integer), `Action` (String), `ActorChannel` (Integer), `OperationKey` (String) obligatorias; `Reason`, `CorrelationId`, `ExpectedRowVersion` (String) opcionales |
| Salidas | `Success`, `WasDuplicate` (Boolean), `PreviousStatus`, `CurrentStatus` (Integer), `StatusHistoryId` (Guid), `CurrentRowVersion` (String) |
| Transiciones directas | `Submit`, `StartReview`, `MoveToFinalDecision`, `StartWork`, `ResumeWork`, `Close`. Las demás de la matriz se rechazan indicando su operación |
| Entrada añadida 26-12-2026 | `WorkItemId` (Guid, opcional, solo `StartWork`/`ResumeWork`): mueve solo ese trabajo técnico. Si la solicitud ya está In Progress (otro trabajo empezó antes) mueve solo el trabajo y no escribe historial (`StatusHistoryId` vacío). Es un agregado al contrato acordado: pendiente de revisión |

| `al_SubmitWorkReport` | |
|---|---|
| Tipo | `CaseFlow.Plugins.SubmitWorkReport` |
| Entradas | `WorkReportId` (Guid) obligatoria; `ClientOperationId`, `CorrelationId` (String, máx. 100) opcionales |
| Salidas | `Success`, `WasDuplicate` (Boolean), `WorkReportId` (Guid), `VersionNumber` (Integer) |
| Qué hace | Envía un informe en Draft: autorización del técnico asignado, mínimos (`al_result`, `al_summary`, `al_findings`), versión única y mayor, la versión anterior pasa a Superseded sin cambios, el trabajo pasa a Submitted y la solicitud a Work Completed (con historial `SubmitReport`) solo cuando todos los trabajos no cancelados están Submitted/Accepted. Idempotente por `ClientOperationId` |

## Compilar

```bash
dotnet build -c Release apps/plugins/CaseFlow.Plugins
```

El proyecto **necesita `CaseFlow.Plugins.snk`**, que no está en el repositorio (`.gitignore`). Debe ser la misma clave con la que se registró el ensamblado en DEV: si se usa otra, cambia el token de clave pública y Dataverse no permite actualizar el ensamblado existente. Guárdenla en un lugar privado del equipo.

Es el único proyecto .NET del repositorio y no tiene tests .NET: no se ejecuta `dotnet test` aquí. Si este código se copia al repositorio del motor, hay que excluir su carpeta del `.csproj` del motor (`DefaultItemExcludes`).

## Registrar o actualizar

Los scripts están en [`tools/`](tools/). Usan el token de la sesión de Azure CLI y la URL de Dataverse en una variable de entorno:

```bash
export CASEFLOW_DATAVERSE_URL="https://<org>.crm<N>.dynamics.com"
az login
python3 -I apps/plugins/CaseFlow.Plugins/tools/register.py apps/plugins/CaseFlow.Plugins/bin/Release/net462/CaseFlow.Plugins.dll
```

`register.py` es idempotente: actualiza el contenido del ensamblado si existe y crea los tipos, las Custom APIs y sus parámetros solo si faltan, todo dentro de la solución `CaseFlow`. Una vez registrada, la Custom API viaja con la solución (`pac solution export/import`), así que en TEST/PROD no hace falta este script.

## Probar (solo DEV)

```bash
export CASEFLOW_TEST_EMAIL="<buzón de pruebas>"
python3 -I apps/plugins/CaseFlow.Plugins/tools/run_ca_tests.py
```

Crea datos sintéticos `TEST-CLAUDE`, ejecuta los casos de US-04.3 y guarda los IDs creados en `test_ids_api.json` (ignorado por `.gitignore`) para limpiarlos después.

```bash
python3 -I apps/plugins/CaseFlow.Plugins/tools/run_transition_tests.py
```

Casos de US-04.1. Usa el tipo `TECH_SUPPORT` y necesita US-05.1 encendido con una regla Officer que asigne al usuario que ejecuta el script. Guarda los IDs en `test_ids_transition.json`.

```bash
python3 -I apps/plugins/CaseFlow.Plugins/tools/run_submit_tests.py
```

Casos de US-04.4 y del ajuste `WorkItemId` (17). Mismos requisitos que el anterior. Guarda los IDs en `test_ids_submit.json`.

```bash
python3 -I apps/plugins/CaseFlow.Plugins/tools/cleanup_test_data.py
```

Borra todos los datos sintéticos `TEST-CLAUDE` (solicitudes y sus filas relacionadas, contactos de prueba).
