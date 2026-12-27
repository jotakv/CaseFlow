# Evidencia de Ejecución — `CF-FIX-04` Fase B (`DEV`)

- **Fecha (UTC):** `2026-12-27`
- **Tarea Factory:** `CF-FIX-04` (sustituye la Fase B pendiente de `CF-D1-002`)
- **Historias / Conflictos / Hallazgos:** `US-04.1`, `US-04.2`, `US-04.3`, `US-04.4`, `US-04.6` · `KB-C12` (resuelto) · `F-01`..`F-12`
- **Entorno verificado:** `DEV` (solución no administrada `CaseFlow`)
- **Privacidad (`LAW-05`):** cero URLs de entorno, GUIDs reales, correos/UPNs, tokens, contenido `.snk` o rutas absolutas locales.
- **Decisión `G-15`:** `ExecutePrivilegeName` omitido en esta ejecución (`G-15` permanece abierto).

---

## 1. Hallazgo y Corrección Previa al Despliegue (`Portal Application User`)

Durante el preflight read-only en `DEV` se detectó que las solicitudes reales de Power Pages son creadas por la identidad `# Portals-CaseFlow 3`, cuyos roles en Dataverse son `Portal Application User`, `Service Writer` y `Service Deleter` (ningún usuario en `DEV` tiene `CaseFlow - Portal & Integration`).

- **Corrección aplicada en `caseflow-plugins`:** se añadió `SecurityRoles.PortalApplicationUser = "Portal Application User"` en `CaseFlowConstants.cs`, se amplió `ValidateRequest.StampSourceChannel` para reconocer ambos roles (`CaseFlow - Portal & Integration` y `Portal Application User`), se añadieron 3 regresiones en `AdapterSecurityRegressionTests.cs` y se actualizó `README.md`.
- **Verificación local firmada (`Release`):**
  - `dotnet build CaseFlow.Plugins.slnx -c Release` → **`0` warnings, `0` errors**
  - `CaseFlow.Plugins.Tests` (`net10.0`) → **`198/198` PASS**
  - `CaseFlow.Plugins.AdapterTests` (`net462`) → **`40/40` PASS**
  - `register_plugins.py --check-token` → **`OK: CaseFlow.Plugins 1.0.0.0 PublicKeyToken=7721c60528b681d1`** (clave privada `.snk` ignorada por Git)

---

## 2. Esquema y Despliegue en `DEV` (bajo `env_lock.py`)

| Paso | Resultado |
| --- | --- |
| Preflight `al_statushistory.al_operationkey` | `20` filas, `20` valores no nulos, **`0` duplicados** |
| Preflight `al_resolution.al_ispublished` | **Existe** en metadatos de `DEV` |
| `allsetic-dataverse-engine` (`plan` → `apply` → `verify`) | Alternate Key **`al_sh_opkey_unique`** creada (`0` updates, `0` errores, `runtimeVerified: true`) y confirmada **`Active`** |
| `register_plugins.py --apply --confirm-env DEV` | **`OK: DEV matches the plan.`** Ensamblado `CaseFlow.Plugins` actualizado *in-place*; tipos y parámetros de `al_AssignCaseWork`, `al_TransitionRequestStatus` y `al_SubmitWorkReport` preservados (`0` `DRIFT`); `ValidateRequest` creado con pasos `Create` y `Update` (`PreImage`, PreOperation síncrono) |

---

## 3. Verificación Multi-Rol No-Admin en `DEV` (`TEST-LAW-07`)

Ejecutado mediante `AppUser` OAuth + impersonación `MSCRMCallerID` con las cuentas sintéticas no-admin (`CaseFlow Synth Officer`, `CaseFlow Synth Technician`, `CaseFlow Synth Approver`) y la identidad real `# Portals-CaseFlow 3`. Datos sintéticos `TEST-CF-FIX-04` eliminados al finalizar.

| Verificación | Resultado |
| --- | --- |
| `LAW07.1..4` privilegios directos (`SYN_TECH` y `SYN_APPROVER`) | **PASS (`4/4`)** — `GET al_communicationlogs` → `403`, `POST al_statushistories` → `403`, `PATCH al_requests` → `403` |
| `LAW07.5` prueba de `InitiatingUserId` (`SYN_TECH` invoca `Close`) | **PASS** — rechazado con `CASEFLOW_AUTHORIZATION` |
| `OFFICER.1..5` flujo completo (`Create` Draft, `Submit`, `AssignOfficer`, `StartReview`, `AssignTechnician` W1+W2) | **PASS (`5/5`)** — historial con actor `SYN_OFFICER` |
| `F-05` (`CF-001052`) `AssignTechnician` desde `Assigned to Officer` | **PASS** — `CASEFLOW_FUNCTIONAL` (`400`) |
| `F-07.1..2` reasignación sin `Reason` y asignación en `Closed` | **PASS (`2/2`)** — rechazadas |
| `F-02.1..3` `SYN_TECH` `StartWork(W1)`, `StartWork(W2)` (`workItemOnly`) y `ResumeWork` | **PASS (`3/3`)** — `StatusHistoryId` vacío en rama `workItemOnly`, actor `SYN_TECH` en historial |
| `F-01` + `F-09` `SYN_TECH` `SubmitWorkReport(WR1)` con `W2` abierto | **PASS** — v1, `W1` `Submitted`, solicitud permanece `In Progress` |
| `F-01` + `F-10` `SYN_TECH` `SubmitWorkReport(WR2_V2)` sobre v1 de otro autor | **PASS** — v2, v1 `Superseded`, solicitud `Work Completed` con actor `SYN_TECH` |
| `F-04` `SYN_APPROVER` `Close` sin lectura sobre `al_communicationlog` | **PASS** — `Closed`, `al_closedon` informado, actor `SYN_APPROVER` |
| `F-08.1..2` `ValidateRequest` bloqueo `PATCH al_requeststatus` (`SYN_OFFICER` y Admin) | **PASS (`2/2`)** — `CASEFLOW_AUTHORIZATION` (`400`) |
| `LAW04.1..2` `# Portals-CaseFlow 3` `Create` (omitido y forjado `120910001`) | **PASS (`2/2`)** — ambos persistidos con `al_sourcechannel = 120910000` (`Power Pages`) |
| `F-11.1..4` `OperationKey` duplicada entre solicitudes, replay idempotente y clave DB | **PASS (`4/4`)** — `CASEFLOW_CONFLICT` (`400`), `WasDuplicate: true` (`200`), `al_sh_opkey_unique` violada (`412`), `p1` permanece `Draft` |
| `F-12.1` sanitización de errores negativos | **PASS** — `7` respuestas analizadas, `0` nombres de privilegios, `0` GUIDs |

**Total verificado:** **`28/28` PASS** (sin conceder `prvWriteal_request` ni `prvCreateal_statushistory` a `Technician` ni `Reviewer`).

---

## 4. Limpieza, Lock y Retiro

- **Residuales sintéticos `TEST-CF-FIX-04`:** `al_requests: 0`, `al_workitems: 0`, `al_statushistories: 0`, `contacts: 0`.
- **Bloqueo `env_lock.py`:** liberado (`active_count: 0`, `stale_count: 0`).
- **Retiro:** `apps/plugins/` eliminado de `CaseFlow` tras confirmar paridad en `DEV` y `KB-C12` marcado como resuelto en `knowledge/CONFLICTS.md`. La copia externa no-Git `CaseFlow.Plugins` se conserva pendiente de confirmación explícita del usuario para su borrado.
- **Observación de harness:** `Basic User` + `CaseFlow - Officer` no tiene `AppendTo` sobre `contact` propiedad de otra cuenta (el fixture `R_FLOW` se creó como Admin asignado a `SYN_OFFICER`).
- **Desbloqueo:** `CF-FIX-03` Fase B (portado UX/EN de `caseflow3-portal` y retiro de `al_sourcechannel` de `Webapi/al_request/fields`) queda **desbloqueado** en lo referente a servidor (`ValidateRequest` activo y sellando `al_sourcechannel = 120910000`).
