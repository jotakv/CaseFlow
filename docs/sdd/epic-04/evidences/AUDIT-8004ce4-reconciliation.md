# Auditoría Técnica y Plan de Conciliación — `CaseFlow@8004ce4` (DEV `1.0.0.18`)

- **Fecha (UTC):** `2026-12-26`
- **Tarea Factory:** `CF-AUDIT-8004CE4` (`allsetic/execution/tasks/CF-AUDIT-8004CE4.yaml`)
- **Commit auditado:** `CaseFlow@8004ce4` (86 archivos, `+23.198 / -970`, 0 archivos congelados modificados en `knowledge/audit/source-baseline.json`)
- **Entorno inspeccionado (read-only):** `DEV` — solución no administrada `CaseFlow` `1.0.0.18`
- **Privacidad (`LAW-05`):** cero URLs de entorno, GUIDs reales, correos/UPNs, tokens o rutas absolutas.
- **Equipos ejecutores (1 nivel, carriles disjuntos):** Claude Code CLI (EPIC 04 plugins), OpenAI Codex CLI (Canvas, MDA Ribbon, `G-03` y anonimización `US-05.1`), GitHub Copilot CLI (`caseflow3-portal`), Antigravity (DEV read-only, verificación independiente y síntesis).

---

## 1. Veredicto por Componente

| Componente | Veredicto | Motivo principal |
| --- | --- | --- |
| **Plugins EPIC 04** ([apps/plugins/CaseFlow.Plugins/](../../../../apps/plugins/CaseFlow.Plugins/README.md)) | **`BLOQUEADO_CORREGIR`** | `SubmitWorkReport.cs:94` y `TransitionRequestStatus.cs:207-214` bloquean/escriben `al_request` e historial usando `PluginUserService` (`svc`), pero **`CaseFlow - Technician` tiene `prvWriteal_request: null` y `prvCreateal_statushistory: null` en DEV**. `Approver` falla en `Close` por falta de lectura en `al_communicationlog`. `AssignCaseWork.cs` carece de guarda de estado (`CF-001052`). Divergencia activa frente a `caseflow-plugins` (`KB-C12`). |
| **MDA Ribbon e iconos** ([caseflow_commands.js](../../../../apps/mda-webresources/al_/scripts/caseflow_commands.js)) | **`BLOQUEADO_CORREGIR`** | `canAssignTechnician` (línea 177) no verifica que `al_request` esté en `In Review` (causa UI de `CF-001052`), `canAssignReviewer` (línea 182) no valida estado alguno, `onWorkItemLoad` fuerza `al_workitemstatus = Pending` desde cliente, `showError` no sanitiza errores según `LAW-05` y existe duplicación funcional frente a `al_caseflow_request_form.js`. |
| **Canvas App** (`apps/canvas/`) | **`BLOQUEADO_CORREGIR`** | `Start` (ambas pantallas) y `Submit report` ya invocan `Environment.al_TransitionRequestStatus` (con `WorkItemId`) y `Environment.al_SubmitWorkReport`, pero persisten 2 operaciones `Patch()` de creación que escriben `al_reportstatus = Draft` (`LAW-03_VIOLATION`), 3 avisos de delegación + 1 accesibilidad en SARIF, y 9 claves residuales en español en `nfTxt` (`nfLang = "en"`). |
| **Power Pages** ([patch_portal_bundle.py](../../../../apps/power-pages/tools/patch_portal_bundle.py) vs `caseflow3-portal`) | **`BLOQUEADO_CORREGIR`** | El parche modifica el bundle compilado en DEV (un futuro despliegue desde `caseflow3-portal` lo sobrescribirá). `Webapi/al_request/fields` en DEV ahora expone `al_sourcechannel` (drift frente a [portal-security-policy.yaml](../../../../contracts/power-pages/portal-security-policy.yaml)). Traducir `"Solicitud no disponible"` → `"Request not available"` rompe `TC-06`/`TC-08`/`TC-09` en `tests/e2e-portal/`. |
| **Flow `US-05.1`** (`AL Request Submitted Auto Assign`) | **`APROBADO_CON_OBSERVACIONES`** | Confirmado activo en DEV (`statecode = 1`, `statuscode = 2`), `0` registros residuales `TEST-CLAUDE`, pero **`passesActorChannel: false`** (`AssignOfficer` queda con `channel: null` en historial) y el flujo no clasifica el prefijo `CASEFLOW_AUTHORIZATION`. |
| **Docs y Gates (`G-01..G-11`)** | **`APROBADO`** | `knowledge/TRACEABILITY.md` regenerado vía `scripts/refresh_indexes.py` (`G-03` restaurado a `PASS`) y GUID literal de [US-05.1-evidence.md](../../epic-05/evidences/US-05.1-evidence.md) anonimizado a `<flow-id>`. **11/11 gates en `PASS` (`exit=0`)**, `992` archivos escaneados por `G-07` con `0` fugas. |

---

## 2. Hallazgos Verificados en Vivo en DEV (Read-Only, `1.0.0.18`)

- **Privilegios reales en DEV:**
  - `CaseFlow - Technician`: `prvWriteal_request = null`, `prvReadal_request = 2 (Local)`, `prvWriteal_workitem = 1 (Basic)`, `prvWriteal_workreport = 1 (Basic)`, `prvCreateal_statushistory = null`.
  - `CaseFlow - Reviewer`: `prvWriteal_request = null`, `prvReadal_request = 4 (Deep)`, `prvWriteal_workitem = 2 (Local)`, `prvWriteal_workreport = 2 (Local)`, `prvCreateal_statushistory = null`.
  - `CaseFlow - Officer`: `prvWriteal_request = 2 (Local)`, `prvCreateal_statushistory = 8 (Global)`.
  - `CaseFlow - Approver`: `prvWriteal_request = 2 (Local)`, `prvCreateal_statushistory = 8 (Global)` *(sin lectura en `al_communicationlog`)*.
- **Custom APIs:** `al_AssignCaseWork` (incl. `ActorChannel` opcional), `al_TransitionRequestStatus` (incl. `WorkItemId` opcional), `al_SubmitWorkReport` (`3` inputs / `4` outputs) — las tres tienen **`executeprivilegename: null`** y `allowedcustomprocessingsteptype: 0`.
- **Portal `CaseFlow 3`:** `Webapi/al_request/fields` incluye `al_sourcechannel`; `al_requeststatus` y `al_submittedon` permanecen excluidos.
- **Datos residuales y drift:** `TEST-CLAUDE = 0`. `CF-001052`: `al_requeststatus = 120910002` (`Assigned to Officer`) con work item `120910002` (`In Progress`). `CF-001053`: `al_requeststatus = 120910005` (`Assigned to Technician`) con work item `120910003` (`Submitted`). `CF-001054`: `al_requeststatus = 120910007` (`Work Completed`), work item `120910003` (`Submitted`), historial completo con `AssignOfficer` sin canal (`null`).

---

## 3. Lista Priorizada de Defectos y Riesgos (P0 / P1)

| ID | Prio | Componente | Archivo / Línea | Hallazgo e impacto real |
| --- | --- | --- | --- | --- |
| `F-01` | **P0** | Plugins | `SubmitWorkReport.cs:94, 197, 203` | Bloqueo, actualización de `al_request` y creación de historial con `svc` → **fallará con un `CaseFlow - Technician` real no-admin**. |
| `F-02` | **P0** | Plugins | `TransitionRequestStatus.cs:109, 181, 183, 207-214` | Mismo defecto en `Lock()`, update e historial para `StartWork`/`ResumeWork` (incluso rama `workItemOnly`). No conceder `Write` en `al_request` ni `Create` en `al_statushistory` al técnico; ejecutar con `sys` tras autorizar. |
| `F-03` | **P0** | Arquitectura (`KB-C12`) | `apps/plugins/` vs `caseflow-plugins` | Desplegar `caseflow-plugins` actual rompería Canvas (`WorkItemId`) y `al_SubmitWorkReport`; mantener Fase B congelada hasta portar. |
| `F-04` | **P1** | Plugins | `TransitionRequestStatus.cs:277-289` | `ValidateClose` lee `al_communicationlog` con `svc` → **`Approver` siempre falla al cerrar**. |
| `F-05` | **P1** | Plugins + MDA (`CF-001052`) | `AssignCaseWork.cs:84-95, 187-198` · `caseflow_commands.js:177-182` | Falta guarda de estado padre en servidor y ribbon para `AssignTechnician` (y en `canAssignReviewer`). |
| `F-06` | **P1** | Plugins | `AssignCaseWork.cs:84-86 vs 121, 178, 193` | Lectura de estado antes del bloqueo (riesgo de carrera con `MoveToFinalDecision`). |
| `F-07` | **P1** | Plugins | `AssignCaseWork.cs:85, 92, 193` | Faltan guardas para `Approved`/`Rejected`/`Closed`, work items `Accepted`/`Cancelled`, `al_requirestechnicalwork` y motivo en reasignación. |
| `F-08` | **P1** | `LAW-03` | `caseflow-security.yaml` + sin `ValidateRequest` | Sin plugins `US-04.2`, usuarios internos pueden escribir `al_requeststatus` y un técnico puede marcar `al_workitemstatus = Accepted`. |
| `F-09` | **P1** | Plugins | `SubmitWorkReport.cs:124-136, 178-195` | Lecturas de trabajos hermanos/versiones con `svc` (ámbito `Local`): puede cerrar `Work Completed` prematuramente en multi-BU. |
| `F-10` | **P1** | Plugins | `SubmitWorkReport.cs:158, 166` | Enlazar/marcar `Superseded` el informe previo con `svc` falla tras reasignación a otro técnico (`Basic`). |
| `F-11` | **P1** | Esquema | `caseflow.yaml` + `al_statushistory.al_operationkey` | Sin Alternate Key sobre `al_operationkey`; riesgo de duplicados concurrentes entre solicitudes distintas. |
| `F-12` | **P1** | `LAW-05` | `PluginBase.cs:61` · `caseflow_commands.js:54` | Mensajes crudos de plataforma expuestos al cliente (IDs/privilegios). |
| `F-13` | **P1** | Canvas | `frmWorkReport.pa.yaml:1199, 1304` (`.fx.yaml:1411, 1519`) | Dos `Patch()` de creación escriben `al_reportstatus = Draft` (`LAW-03_VIOLATION`); `0` `SubmitForm()`. |
| `F-14` | **P1** | Portal / E2E | `patch_portal_bundle.py` vs `caseflow3-portal` / `tests/e2e-portal/` | Parche sobre bundle compilado + drift de `al_sourcechannel` en `Webapi/al_request/fields` + aserciones en español (`"Solicitud no disponible"`, regex de lista vacía) rotas al cambiar a inglés. |
| `F-15` | **P1** | Flow `US-05.1` | `AL Request Submitted Auto Assign` | No envía `ActorChannel = 120910003` (`Power Automate`) ni clasifica `CASEFLOW_AUTHORIZATION`. |

*Nota de verificación sobre `tools/run_commands_test.js`:* requiere **dos argumentos** (ruta de `caseflow_commands.js` + JSON de IDs de prueba), ejecuta transiciones/asignaciones contra Dataverse real y sus `FAIL` no devuelven código de salida distinto de `0` (solo `CRASH`). Con red bloqueada en local, pasaron `4/4` comprobaciones offline.

---

## 4. Plan de Acción Exacto en 3 Pasos

1. **Unificar `apps/plugins/` → `caseflow-plugins` (`KB-C12`) con tests offline:**
   - Portar `WorkItemId` (`WorkItemStartPolicy.cs`), `ActorChannel` nullable en `StatusHistoryFactory`, `SubmitWorkReportRules.cs` + `SubmitWorkReport.cs`, y prefijo `CASEFLOW_AUTHORIZATION`.
   - Corregir `F-01`, `F-02`, `F-04`, `F-05`..`F-07`, `F-09`, `F-10` y `F-12` (autorizar primero, bloquear y re-leer después, ejecutar escrituras/lecturas internas con `sys` conservando `InitiatingUserId` como actor, y sanitizar `PluginBase.cs`).
   - Añadir proyecto de tests `net462` con `IOrganizationService` simulado que registre **qué identidad** realiza cada escritura (capturando regresiones `F-01`/`F-02`/`F-04`), mantener los 149+ tests xUnit, agregar Alternate Key en `al_statushistory.al_operationkey` y, al final, registrar `ValidateRequest` (`US-04.2`) y retirar `apps/plugins/`.
2. **Portar UX/EN a `caseflow3-portal` y alinear `G-06` + `tests/e2e-portal/`:**
   - Portar traducciones EN (`index.html`, `src/main.tsx`, `DateTime.tsx`, `requestStatus.ts`, páginas y componentes) y capa UX (`theme.css`, `Layout.tsx`, `webApi.ts`, `authService.ts`, `NewRequest.tsx`, `LoginButton.tsx`) manteniendo rutas en español por compatibilidad.
   - Resolver `al_sourcechannel`: retirar del payload cliente y `Webapi/al_request/fields` cuando el plugin server-side de `US-04.2` lo fije al crear (manteniendo `portal-security-policy.yaml` estricto).
   - Actualizar `tests/e2e-portal/` (`UNAVAILABLE_TEXT = "Request not available"`, regex de vacío en inglés `"You don't have any requests yet."`), corregir `isAnonymousDenial` async y alinear `US-03.2-03.3-test-spec.md`.
3. **Re-ejecutar pruebas multi-rol no-admin en DEV (`TEST-LAW-07`) y corregir deuda restante:**
   - Ejecutar `StartWork`, `ResumeWork`, `SubmitWorkReport` con `SYN_TECH` real no-admin, `Close` con `SYN_APPROVER`, y `AssignTechnician` negativo antes de `In Review` (mirroreado en `caseflow_commands.js:177` + `onWorkItemLoad`).
   - Actualizar `US-05.1` para enviar `ActorChannel = 120910003` y manejar `CASEFLOW_AUTHORIZATION`; limpiar/cerrar estados de `CF-001052` y `CF-001053`; eliminar `al_reportstatus = Draft` en Canvas y limpiar claves españolas en `nfTxt` y avisos de delegación (`galTasks.Items`).

---

## 5. Verificaciones Locales Frescas (Wave 2)

| Repo / Check | Resultado |
| --- | --- |
| `CaseFlow`: `refresh_indexes.py --check` | **PASS** (`current`) |
| `CaseFlow`: `validate_knowledge.py` | **PASS** (`7` checks, `0` errors) |
| `CaseFlow`: `extract_excel.py --check` | **PASS** (`312` cells, `53` formulas) |
| `CaseFlow`: `mda-webresources` / `e2e-mda` / `e2e-portal` | **63/63** · **12/12** · **5/5** PASS |
| `allsetic`: `workspace.py check` | **PASS** (`11` roots) |
| `allsetic`: `gate_runner.py --offline --gate G-01..G-11` | **11/11 PASS (`exit=0`)** (`G-07`: `992` files, `0` leaks) |
| `allsetic`: `env_lock.py status --json` | **`active_count: 0`, `stale_count: 0`** |
