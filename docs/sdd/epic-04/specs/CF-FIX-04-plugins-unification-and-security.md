# SDD Fix — `CF-FIX-04`: Unificación `apps/plugins/` → `caseflow-plugins` (`KB-C12`), Seguridad No-Admin y `US-04.2`

- **Task ID:** `CF-FIX-04` (sustituye la Fase B pendiente de [CF-D1-002](CF-D1-002-caseflow-plugins-unification.md))
- **Historias / Conflictos / Hallazgos:** `US-04.1`, `US-04.2`, `US-04.3`, `US-04.4`, `US-04.6` · `KB-C12` · `F-01`..`F-12` ([AUDIT-8004ce4-reconciliation.md](../evidences/AUDIT-8004ce4-reconciliation.md))
- **Prioridad:** `P0` (bloquea pruebas multi-rol no-admin `TEST-LAW-07` y desbloquea [CF-FIX-03](../../epic-03/specs/CF-FIX-03-portal-source-ux-en-and-e2e-alignment.md))
- **Rol asignado:** `dataverse-engineer` → verificación independiente `qa-engineer`
- **Repositorios en alcance:** `caseflow-plugins` (canónico registrado como `plugins`), `CaseFlow` (`contracts/dataverse/caseflow.yaml`, evidencias y retiro posterior de `apps/plugins/`), `allsetic` (`state.py`, `gate_runner.py`)
- **Prerrequisito Fase B (DEV):** disponer de la clave privada original `CaseFlow.Plugins.snk` (`PublicKeyToken=7721c60528b681d1`, fuera de Git) y autorización explícita `DEV_WRITE_AUTHORIZED`.

---

## 1. Objetivo

Unificar el código desplegado en DEV (`CaseFlow/apps/plugins/CaseFlow.Plugins/`) dentro del repositorio hermano canónico `caseflow-plugins`, remediando todos los hallazgos P0 y P1 de [AUDIT-8004ce4-reconciliation.md](../evidences/AUDIT-8004ce4-reconciliation.md) sin romper compatibilidad con Canvas App (`WorkItemId`) ni `al_SubmitWorkReport`, añadiendo pruebas automatizadas `net462` que auditen la identidad (`svc` caller vs `sys` elevada) en cada escritura, añadiendo Alternate Key sobre `al_statushistory.al_operationkey`, fijando `al_sourcechannel` server-side en `ValidateRequest` (`US-04.2`), registrando `ValidateRequest` y retirando finalmente `CaseFlow/apps/plugins/`.

> **Regla de seguridad (`TEST-LAW-07` / `LAW-03`):** NO conceder `prvWriteal_request` ni `prvCreateal_statushistory` a `CaseFlow - Technician` ni `CaseFlow - Reviewer`. Las Custom APIs autorizan al caller (`InitiatingUserId`) primero, bloquean y re-leen después, y ejecutan escrituras/lecturas transversales mediante `sys` (`CreateOrganizationService(null)`) registrando siempre a `InitiatingUserId` como actor.

---

## 2. Alcance de Hallazgos Cubiertos (`F-01`..`F-12`)

| ID | Severidad | Corrección exigida en `CF-FIX-04` |
| --- | --- | --- |
| `F-01` | **P0** | `SubmitWorkReport.cs`: autorizar `RN-10` primero; ejecutar bloqueo `al_request`, update de estado e inserción de `al_statushistory` con `sys`. |
| `F-02` | **P0** | `TransitionRequestStatus.cs`: autorizar primero; ejecutar `Lock()`, update de `al_request` e inserción de `al_statushistory` con `sys` para `StartWork`/`ResumeWork` (incl. rama `workItemOnly`). |
| `F-03` | **P0** | `KB-C12`: portar `WorkItemId`, `ActorChannel` nullable, `al_SubmitWorkReport` y prefijo `CASEFLOW_AUTHORIZATION` a `caseflow-plugins` antes de cualquier despliegue. |
| `F-04` | P1 | `TransitionRequestStatus.cs`: `ValidateClose` lee `al_communicationlog` con `sys` tras validar rol (`CloseRoles` incluye `CaseFlow - Approver`). |
| `F-05` | P1 | `AssignCaseWork.cs` (`CF-001052`): rechazar `AssignTechnician` si la `al_request` no está en `{In Review, Assigned to Technician, In Progress, Returned to Technician}`. |
| `F-06` | P1 | `AssignCaseWork.cs`: re-leer `al_request`, `al_workitem` e idempotencia **después** de adquirir el bloqueo de fila. |
| `F-07` | P1 | `AssignCaseWork.cs`: bloquear solicitudes terminales (`Approved`/`Rejected`/`Closed`), trabajos `Accepted`/`Cancelled`, `al_requirestechnicalwork = false` y exigir `Reason` en reasignaciones. |
| `F-08` | P1 | `ValidateRequest.cs` (`US-04.2`): desplegar validación PreOperation `Create`/`Update` confiando en escrituras `sys` originadas por las Custom APIs, y añadir sellado server-side de `al_sourcechannel = 120910000` en altas del portal (`LAW-04`). |
| `F-09` | P1 | `SubmitWorkReport.cs`: leer trabajos hermanos y versiones previas con `sys` para evitar cierres prematuros de `Work Completed` en multi-BU. |
| `F-10` | P1 | `SubmitWorkReport.cs`: enlazar/marcar `Superseded` el informe previo con `sys` tras autorización, evitando fallos por permiso `Basic` tras reasignación. |
| `F-11` | P1 | `CaseFlow/contracts/dataverse/caseflow.yaml`: añadir Alternate Key `al_sh_opkey_unique` en `al_statushistory.al_operationkey` y mapear el fallo de clave duplicada en plugin. |
| `F-12` | P1 | `PluginBase.cs`: sanitizar fallos de plataforma (`LAW-05`), devolviendo mensaje genérico `CASEFLOW_*` + `CorrelationId` al caller y dejando el detalle solo en `ITracingService`. |

---

## 3. Diseño Archivo por Archivo

### 3.1 `caseflow-plugins/src/CaseFlow.Plugins.Domain/` (`net462;net10.0`)
1. **`CaseFlowConstants.cs`:** añadir enums de `al_workitemstatus`, `al_reportstatus` y `al_result`, constantes de tablas/columnas `al_workreport`, `al_resolution`, `al_communicationlog`, y `ChannelPowerPages = 120910000`.
2. **`DomainErrors.cs`:** mapear `CF_ERR_UNAUTHORIZED` al prefijo `CASEFLOW_AUTHORIZATION`.
3. **`StatusHistoryFactory.cs`:** hacer `ActorChannel` nullable (`int?`) para compatibilidad temporal con `US-05.1` hasta su actualización.
4. **`WorkItemStartPolicy.cs` *(nuevo)*:** encapsular selección por `WorkItemId`, rama `workItemOnly` y replay idempotente cuando el trabajo ya está `In Progress`.
5. **`AssignCaseWorkContract.cs`:** añadir `ActorChannel` opcional (`0` tratado como ausente) + política pura de guardas de estado para `F-05` y `F-07`.
6. **`SubmitWorkReportRules.cs` *(nuevo)*:** campos mínimos (`RN-11`), versionado (`RN-12`), cadena `al_supersedesreportid`, idempotencia por `ClientOperationId` y agregación multi-tarea hacia `Work Completed`.
7. **`RequestValidationRules.cs`:** añadir regla de sellado/protección server-side de `al_sourcechannel = 120910000` en `Create` para el usuario de aplicación/portal, bloqueando sobrescritura no autorizada por clientes (`US-04.2` / `LAW-04`).

### 3.2 `caseflow-plugins/src/CaseFlow.Plugins/` (`net462`, ensamblado único)
8. **`PluginBase.cs`:** sanitizar excepciones de plataforma (`F-12`), sin filtrar nombres de privilegios ni GUIDs de principales al cliente.
9. **`Common.cs` *(nuevo)*:** utilidades únicas de parseo, `FindActive`, `HasAnyRole`, `IsAssignee`, `ActiveAssignments` y creación de `al_statushistory` vía `StatusHistoryFactory` usando `sys` (manteniendo `InitiatingUserId` como actor).
10. **`AssignCaseWork.cs`:** partir de la versión DEV (`ActorChannel`, historial, bloqueo sobre `al_laststatuschangedon` sin re-disparar `US-05.1`), aplicando `F-05`, `F-06` y `F-07`.
11. **`TransitionRequestStatus.cs`:** orden estricto **autorizar → bloquear (`sys`) → re-leer → escribir (`sys`)**; soportar `WorkItemId` / `workItemOnly`, `F-02`, `F-04` (`ValidateClose` lee `al_communicationlog` con `sys`), `F-11` (mapeo de clave duplicada) y mantener los mensajes `CONTRACT` con el nombre de la API propietaria.
12. **`SubmitWorkReport.cs` *(nuevo)*:** portar con las 3 entradas y 4 salidas exactas de DEV, orden **autorizar → bloquear (`sys`) → re-leer → validar/versionar/agregar (`sys`)**, cubriendo `F-01`, `F-09` y `F-10`.
13. **`ValidateRequest.cs`:** verificar que `ParentContext` confíe en escrituras `sys` ejecutadas desde `al_TransitionRequestStatus`, `al_AssignCaseWork` y `al_SubmitWorkReport`, y sellar `al_sourcechannel = 120910000` en `Create` del canal portal.

### 3.3 Pruebas Automatizadas Offline
14. **`tests/CaseFlow.Plugins.Tests/` (`net10.0`, xUnit):**
    - Conservar los `149` tests existentes (ajustar solo expectativas de `ErrorCategoryMapperTests.cs` para `CASEFLOW_AUTHORIZATION` y `ContractTests.cs` para `ActorChannel`).
    - Añadir `SubmitWorkReportRulesTests`, `WorkItemStartPolicyTests`, `AssignmentPolicyTests` (incl. regresión `CF-001052`) y tests de sellado server-side de `al_sourcechannel`.
15. **`tests/CaseFlow.Plugins.AdapterTests/` *(nuevo, `net462`, xUnit)*:**
    - Implementar `FakeOrganizationServiceFactory` que registre **qué identidad (`svc` caller vs `sys` elevada)** ejecuta cada `Create`/`Update`/`RetrieveMultiple`.
    - Casos de regresión obligatorios:
      - `F-01`: `CaseFlow - Technician` ejecuta `SubmitWorkReport` sin `prvWriteal_request` ni `prvCreateal_statushistory`.
      - `F-02`: `CaseFlow - Technician` ejecuta `StartWork` y `ResumeWork` (incluida rama `workItemOnly`).
      - `F-04`: `CaseFlow - Approver` ejecuta `Close` sin lectura sobre `al_communicationlog`.
      - `F-09`: agregación `Work Completed` detecta trabajos hermanos en otra BU.
      - `F-10`: técnico reasignado puede reemplazar (`Superseded`) la v1 de otro técnico.
      - `F-12`: un fallo de plataforma se devuelve sanitizado al caller con `CorrelationId`.

### 3.4 Contrato Dataverse y Registro
16. **`CaseFlow/contracts/dataverse/caseflow.yaml`:** añadir Alternate Key `al_sh_opkey_unique` sobre `al_statushistory.al_operationkey` (validar offline con `allsetic-dataverse-engine validate --json`; en DEV verificar `0` duplicados antes de `apply`).
17. **`caseflow-plugins/scripts/register_plugins.py`:** añadir `WorkItemId`, `ActorChannel`, `al_SubmitWorkReport`, modo `--apply` (conservando guardas de entorno y `--check-token 7721c60528b681d1` fail-closed) y registro de pasos `ValidateRequest` (`Create`/`Update`).

---

## 4. Fases y Orden de Despliegue

### Fase A — Unificación Local y Pruebas Offline (Autorizable sin DEV)
1. Implementar los cambios 1–17 en `caseflow-plugins` y `CaseFlow/contracts/dataverse/caseflow.yaml`.
2. Compilar `CaseFlow.Plugins.slnx` en `Release` (`net462;net10.0`, `0` errores) y ejecutar ambos proyectos xUnit (`Domain` + `AdapterTests`).
3. Validar `G-01..G-11` offline en `allsetic`.

### Fase B — Despliegue Controlado en DEV (Stop Gate: `.snk` + `DEV_WRITE_AUTHORIZED`)
1. Confirmar `PublicKeyToken=7721c60528b681d1` con `CaseFlow.Plugins.snk` privado.
2. Adquirir `env_lock.py --env dev` y confirmar `pac org who` == `DEV`.
3. Verificar `0` duplicados en `al_statushistory.al_operationkey` y aplicar Alternate Key `al_sh_opkey_unique` vía `allsetic-dataverse-engine` (`plan` → `apply` → `verify`).
4. Subir ensamblado unificado preservando los 3 tipos (`AssignCaseWork`, `TransitionRequestStatus`, `SubmitWorkReport`) y `ExecutePrivilegeName` si aplica.
5. Ejecutar regresión multi-rol real **no-admin** (`TEST-LAW-07`): `SYN_TECH` (`StartWork`, `ResumeWork`, `SubmitWorkReport`), `SYN_APPROVER` (`Close`), `SYN_OFFICER` (negativo `AssignTechnician` antes de `In Review` = `CF-001052`).
6. Registrar pasos de `ValidateRequest` (`US-04.2`) en último lugar y confirmar que `al_sourcechannel = 120910000` se sella server-side en altas del portal (desbloqueando Fase B de [CF-FIX-03](../../epic-03/specs/CF-FIX-03-portal-source-ux-en-and-e2e-alignment.md)).
7. Retirar `CaseFlow/apps/plugins/` y marcar `KB-C12` como resuelto en [CONFLICTS.md](../../../../knowledge/CONFLICTS.md).

---

## 5. Comandos de Verificación (Fase A)

```powershell
# caseflow-plugins
dotnet build CaseFlow.Plugins.slnx -c Release
dotnet test tests/CaseFlow.Plugins.Tests/CaseFlow.Plugins.Tests.csproj -c Release
dotnet test tests/CaseFlow.Plugins.AdapterTests/CaseFlow.Plugins.AdapterTests.csproj -c Release

# CaseFlow & allsetic
python -X utf8 scripts/validate_knowledge.py
python factory/orchestrator/gate_runner.py --project caseflow --offline --gate G-01,G-02,G-03,G-04,G-05,G-06,G-07,G-08,G-09,G-10,G-11
```

---

## 6. Criterios de Aceptación

- [ ] `CaseFlow.Plugins.Domain` (`net462;net10.0`), `CaseFlow.Plugins` (`net462`), `CaseFlow.Plugins.Tests` (`net10.0`) y `CaseFlow.Plugins.AdapterTests` (`net462`) compilan y pasan al 100% (`0` fallos).
- [ ] `AdapterTests` demuestra con identidad simulada que `F-01`, `F-02`, `F-04`, `F-09`, `F-10` y `F-12` están resueltos.
- [ ] Regresión `CF-001052` (`F-05`) y guardas `F-06`/`F-07` cubiertas en xUnit.
- [ ] `RequestValidationRules` + `ValidateRequest` sellan `al_sourcechannel = 120910000` server-side para altas del portal.
- [ ] Alternate Key `al_sh_opkey_unique` declarada en `caseflow.yaml` y validada por `G-04`.
- [ ] `G-01..G-11` pasan offline (`exit 0`, `0` fugas de `.snk` o secretos en `G-07`).
- [ ] En Fase B (solo tras autorización DEV + `.snk`): pruebas no-admin PASS, `ValidateRequest` activo y `CaseFlow/apps/plugins/` retirado.

---

## 7. Decisiones Abiertas (Kevin + María)

- Aprobación formal del parámetro `WorkItemId` en contrato `G0-04`.
- Confirmar conjunto permitido de estados padre para `AssignTechnician` (`F-05`).
- Confirmar política para `CaseFlow - Administrator` en `Submit`/`Close` (matriz estricta recomendada).
- Confirmar si `MoveToFinalDecision` exige Officer *asignado* (DEV) o *autorizado* (spec).

---

## 8. Fuera de Alcance

- Implementación de `al_ReviewWorkReport` (`US-04.4` revisión) y `al_PublishResolution` (`US-04.5`).
- Cambios en `caseflow3-portal` y `tests/e2e-portal/` (cubiertos en [CF-FIX-03](../../epic-03/specs/CF-FIX-03-portal-source-ux-en-and-e2e-alignment.md)).
- Arreglo de Canvas App (`al_reportstatus = Draft` / `nfTxt`) y Ribbon MDA (`caseflow_commands.js`), recomendados en tarea separada tras `CF-FIX-04`.
