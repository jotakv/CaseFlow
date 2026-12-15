# EPIC 04 — Backend y lógica de negocio (Custom APIs y plugins) · Kit SDD

> **Estado del kit:** BORRADOR documental (`2026-12-15`). **Aprobación:** no registrada.
> **Propósito:** Guía operativa AI-first y catálogo versionado de especificaciones (`specs/`) y prompts por fases (`prompts/`) para diseñar, implementar, registrar, probar y auditar **EPIC 04 — Backend y lógica de negocio** de **CaseFlow** en Microsoft Dataverse (Custom APIs, plugins síncronos en C# y cambios aditivos controlados de esquema).
>
> **Fuentes canónicas y de referencia:**
> - [CaseFlow — Especificación funcional y arquitectura v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) (Sec. 6, 7, 8, 10.4–10.15, 10.21–10.26, 11.3–11.4, 12.7, 19 y 21)
> - [CaseFlow — Product Backlog detallado V1.1](../../CaseFlow_Product_Backlog_V1.1.md) (EPIC 04: `US-04.1`–`US-04.8`, Sec. 6–10)
> - [Flujo de trabajo AI-first SDD](../WORKFLOW.md) y [plantillas SDD](../templates/SPEC_TEMPLATE.md)
> - [Discovery Baseline y contratos congelados (Gate 0)](../epic-05/specs/00-discovery-baseline.md) (Sec. 2, 3 y 6)
> - [Plan consolidado y siguientes pasos](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (Sec. 4, 5 y 6 — solo referencia no 1:1, véase [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))
> - [Discrepancias (CONFLICTS)](../../../knowledge/CONFLICTS.md) · [Decisiones pendientes (OPEN_QUESTIONS)](../../../knowledge/OPEN_QUESTIONS.md) · [Estado observado (CURRENT_STATE)](../../../knowledge/CURRENT_STATE.md)
> - Contexto histórico EPIC 01 (solo información, nunca autorización de ejecución): [Prompt 3 — Validación server-side](../epic-01/prompts/03_caseflow_server_side_validation.md), [Prompt 4 — `al_workitemtype`](../epic-01/prompts/04_caseflow_workitemtype_incremental.md), [Informe de modelo de datos](../epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md), [Informe de seguridad](../epic-01/reports/CaseFlow_Security_Implementation_Report.md), [Informe de UI](../epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md) e [Informe de variables de entorno](../epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md).

---

## 1. Principios SDD y frontera arquitectónica de EPIC 04

Este kit aplica los cuatro pilares de **Spec-Driven Development (AI-first)** al backend transaccional de CaseFlow en Dataverse:

1. **La especificación manda (`Spec-as-Source-of-Truth`):** ningún agente crea código C#, registra pasos de plugin ni despliega Custom APIs sin una especificación aprobada (`docs/sdd/epic-04/specs/US-04.X-spec.md`) alineada con los metadatos reales (`al_*`, Choices `12091*`) y los contratos congelados de Gate 0.
2. **Invariantes transaccionales en servidor ([ADR-007](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 3.3 y 12.7):**
   - **Plugins y Custom APIs (EPIC 04 — Kevin)** son la única autoridad de negocio para transiciones de estado, autorización efectiva por registro/rol/equipo, exclusividad XOR, unicidad de asignación activa, actualización atómica de `ownerid` + `al_assignment`, inmutabilidad y versionado de informes, resolución vigente única y escritura transaccional de `al_statushistory`.
   - **Power Automate (EPIC 05 — María)** orquesta efectos secundarios asíncronos (enrutamiento invocando `al_AssignCaseWork`, notificaciones, trazabilidad en `al_communicationlog`, recuperación ante fallos). **Nunca** ejecuta escrituras directas que eludan las Custom APIs ni sustituye validaciones transaccionales (véase [KB-C09](../../../knowledge/CONFLICTS.md#kb-c09)).
   - **UI (MDA, Canvas, Power Pages)** solo aporta ergonomía; ocultar controles o marcar campos `disabled` no constituye autorización ni integridad.
3. **Separación estricta de estado en 4 dimensiones:** todo artefacto separa **Diseñado / Creado / Desplegado / Probado**. En este repositorio documental no existe aún proyecto `.NET` de plugins (`CaseFlow.Plugins`), código C#, ensamblado compilado ni ejecución de pruebas contra Dataverse (`[OBSERVADO]` en [CURRENT_STATE](../../../knowledge/CURRENT_STATE.md)).
4. **Cero secretos y cero operaciones remotas implícitas:** ninguna spec ni prompt contiene credenciales, correos reales, URLs reales de entorno (`{ORG_URL}`) ni GUIDs privados de solución/entorno (`{SOLUTION_ID}`). Todo registro en Dataverse DEV requiere autorización humana explícita en la sesión activa.

---

## 2. Baseline técnico real (`al_*` vs `cf_*`) y cambios aditivos Gate 0

### 2.1 Estado observado en DEV y reconciliación de prefijo ([KB-C01](../../../knowledge/CONFLICTS.md#kb-c01))

- `[OBSERVADO]` en [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md) (Sec. 1 y 2) y en el [Informe de modelo de datos](../epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md):
  - Solución no administrada **`CaseFlow`** (véase [KB-C08](../../../knowledge/CONFLICTS.md#kb-c08) respecto a `CaseFlow_Core` en Spec v2), Publisher **`Allsetic`**, prefijo **`al_`** y prefijo de OptionSet **`12091`**.
  - **12 tablas custom `al_*`** desplegadas (145 columnas custom, 31 relaciones 1:N sin `Cascade Delete`, 12 Global Choices + 2 Local Choices, 4 Alternate Keys activas: `al_requesttype_code_key`, `al_req_number_key`, `al_wr_item_ver_key`, `al_comm_idempotency_key`), todas con `IsOptimisticConcurrencyEnabled = true`, `IsAuditEnabled = false` y campo primario `al_name` `ApplicationRequired`.
  - **6 Security Roles** en `CaseFlow`: `CaseFlow - Officer`, `CaseFlow - Technician`, `CaseFlow - Reviewer`, `CaseFlow - Approver`, `CaseFlow - Portal & Integration`, `CaseFlow - Administrator` (181 privilegios; 0 privilegios `Delete` en tablas históricas). Véase [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06) y [KB-Q05](../../../knowledge/OPEN_QUESTIONS.md) sobre ámbito `OrganizationOwned` / `Local` / `Global`.
  - **12 definiciones de Environment Variables** reportadas (incluida `al_AutoCloseOnResolutionNotification`, Boolean, default `no`), valores por entorno pendientes ([KB-C05](../../../knowledge/CONFLICTS.md#kb-c05)).
  - **0 Custom APIs y 0 Plugin Steps** desplegados actualmente en `CaseFlow` (`[OBSERVADO]` en discovery; pendiente de verificación remota autorizada según `KB-Q04`).
- `[NO EXISTE EN DEV / PENDIENTE]` (no referenciar en código ni plugins como si existieran):
  - Tablas condicionales de Spec v2: `al_licensedetails`, `al_documentrecord`, `al_automationoperation`, `al_workitemhistory`.
  - Columna `al_workitem.al_workitemtype` (cubierta de forma incremental y condicionada a catálogo aprobado en [`US-04.8`](specs/US-04.8-spec.md)).

### 2.2 Cambios aditivos previos acordados en Gate 0 (`G0-02`, `G0-03`, `G0-05`)

Acordados por Kevin y María en [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md) (Sec. 2.4 y 6.1) como cambios estrictamente aditivos y retrocompatibles sobre `CaseFlow` (`[ACORDADO]` / `[PENDIENTE DE VERIFICAR/DECIDIR]` su estado de despliegue en DEV antes de activar E2E):

| ID Gate 0 | Componente Dataverse | Cambio aditivo acordado | Consumidores / Impacto | Historia / Responsable |
|---|---|---|---|---|
| **G0-02** | `al_communicationlog.al_eventtype` (Local Choice) | Añadir dos opciones sin alterar `120910000`–`120910004`: `120910005 = WorkReportSubmitted` y `120910006 = AutomationFailed`. | Desbloquea `US-05.3` (notificación informe listo) y `US-05.5` (`Scope_Catch` de `US-05.1`). No rompe vistas ni flujos existentes. | Aprovisionamiento esquema `CaseFlow` (Kevin + María); coordinado con `US-04.4` y `US-05.3`/`05.5` |
| **G0-03** | `al_resolution` (Tabla) | Añadir `al_ispublished` (`Boolean`, default `false`) y `al_publishedon` (`DateTime` UTC, opcional). | Desbloquea criterio verificable de publicación en `al_PublishResolution` (`US-04.5`) y trigger `US-05.4` (`al_ispublished eq true and al_iscurrent eq true`) + consulta ciudadana `US-03.5`. | [`US-04.5`](specs/US-04.5-spec.md) (Kevin + María) |
| **G0-05** | `al_assignment.al_assignmentkey` (Alternate Key) | Crear Alternate Key **`al_assign_key_unique`** sobre `al_assignmentkey` (admite `NULL` en asignaciones manuales; impone unicidad atómica en asignaciones automáticas/claveadas). | Desbloquea deduplicación atómica en `al_AssignCaseWork` (`US-04.3`) y `US-05.1` (`CA-03`), difiriendo `al_automationoperation` fuera del MVP. | [`US-04.3`](specs/US-04.3-spec.md) (Kevin + María) |

> **Nota sobre cambios aditivos adicionales propuestos (`[PROPUESTA]`):** la posible creación de Alternate Keys adicionales (p. ej. `al_statushistory.al_operationkey`, `al_workreport.al_clientoperationid` o clave de versión en `al_resolution`) o la activación de Dataverse Auditing (`IsAuditEnabled = true`) en `al_workitem` (`US-04.6`, Spec v2 Sec. 10.25) se mantienen explícitamente como propuestas técnicas en las specs correspondientes; no se dan por aprobadas ni desplegadas sin autorización explícita (Spec v2, Sec. 18.9).

### 2.3 Matriz de contratos Custom API (congelados en Gate 0 + propuestos)

| Historia | `UniqueName` | Estado del contrato | Binding / Tipo | Rol principal / Consumidores |
|---|---|---|---|---|
| `US-04.1` + `US-04.6` | **`al_TransitionRequestStatus`** | `[ACORDADO]` (`G0-04`) + reconciliación opcional `ExpectedRowVersion` `[PROPUESTA]` | Unbound Custom API (`Action`) | Transiciones controladas de `al_request` + `al_statushistory` atómico (MDA, Canvas, integración/portal validado, EPIC 05). |
| `US-04.3` | **`al_AssignCaseWork`** | `[ACORDADO]` (`G0-04`, `G0-05`) | Unbound Custom API (`Action`) | Asignación/reasignación atómica (`Officer`, `Technician`, `Reviewer`) + `ownerid` + `al_assignment`. Consumida por `US-05.1` y MDA `US-01.3`; dispara `US-05.2`. |
| `US-04.4` | **`al_SubmitWorkReport`** | `[ACORDADO]` (`G0-04`) | Unbound Custom API (`Action`) | Envío atómico de informe técnico (`Draft` → `Submitted`), versionado y avance coherente de `al_workitem`/`al_request`. Dispara `US-05.3`. |
| `US-04.4` | **`al_ReviewWorkReport`** | `[PROPUESTA]` (nombrada en `00-discovery-baseline.md` Sec. 3) | Unbound Custom API (`Action`) | Aceptación o devolución con motivo (`al_review`) e inmutabilidad del informe revisado. Consumida por MDA `US-01.4`. |
| `US-04.5` | **`al_PublishResolution`** | `[ACORDADO]` (`G0-04`, `G0-03`) | Unbound Custom API (`Action`) | Publicación atómica de `al_resolution` (`al_iscurrent = true`, `al_ispublished = true`, `al_publishedon`), transición a `Approved`/`Rejected` + `al_statushistory`. Dispara `US-05.4` y habilita `US-03.5`. |
| `US-04.7` | **`al_RequestAdditionalInfo`** | `[PROPUESTA]` | Unbound Custom API (`Action`) | Apertura atómica de `al_informationrequest` + transición `In Review` → `More Information Required` + `al_statushistory`. Consumida por MDA `US-01.2`. |
| `US-04.7` | **`al_SubmitInformationResponse`** | `[PROPUESTA]` *(ruta portal bloqueada por `KB-Q07` / `DP-02` / `DP-06`)* | Unbound Custom API (`Action`) | Registro de `al_informationresponse` validando Contact titular y petición abierta + retorno controlado a `In Review` + `al_statushistory`. |

---

## 3. Mapa de artefactos, secuencia de ejecución y referencia al Plan

### 3.1 Secuencia recomendada de historias, specs y prompts

```mermaid
flowchart LR
    G0["Cambios aditivos Gate 0<br/>G0-02 · G0-03 · G0-05"] --> US41["US-04.1<br/>al_TransitionRequestStatus"]
    US41 --> US46["US-04.6<br/>al_statushistory atómico"]
    US41 --> US42["US-04.2<br/>Plugins de validación CRUD"]
    US41 --> US43["US-04.3<br/>al_AssignCaseWork"]
    US42 --> US44["US-04.4<br/>Informes y revisiones"]
    US43 --> US44
    US44 --> US45["US-04.5<br/>al_PublishResolution y cierre"]
    US41 --> US47["US-04.7<br/>Información adicional (P1)"]
    US42 --> US47
    CAT["Catálogo aprobado<br/>KB-Q06"] -. desbloquea despliegue .-> US48["US-04.8<br/>al_workitemtype (P1)"]
```

| Orden | Historia | Prioridad / Sprint / Est. | Dependencias (Backlog V1.1) | Spec SDD | Prompt AI-first | Gate humano clave |
|---:|---|---|---|---|---|---|
| 1 | **US-04.1** — Custom API de transición | `P0` · S1 · `5 h` | Ninguna interna; acceso entorno | [US-04.1-spec.md](specs/US-04.1-spec.md) | [01-us-04-1-transition-api.md](prompts/01-us-04-1-transition-api.md) | Confirmar reconciliación `ExpectedRowVersion` y matriz 15 transiciones antes de implementar |
| 2 | **US-04.6** — Historial y trazabilidad | `P0` · S1 · `3 h` | `US-04.1` | [US-04.6-spec.md](specs/US-04.6-spec.md) | [06-us-04-6-status-history-traceability.md](prompts/06-us-04-6-status-history-traceability.md) | Validar esquema transaccional de `al_statushistory`, rollback atómico y política de auditoría de `al_workitem` |
| 3 | **US-04.2** — Plugins de validación | `P0` · S1 · `6 h` | `US-04.1` | [US-04.2-spec.md](specs/US-04.2-spec.md) | [02-us-04-2-validation-plugins.md](prompts/02-us-04-2-validation-plugins.md) | Aprobar matriz de pasos/mensajes/imágenes y pruebas negativas de bypass CRUD |
| 4 | **US-04.3** — Asignación y reasignación | `P0` · S1 · `5 h` | `US-04.1` (+ `G0-05`) | [US-04.3-spec.md](specs/US-04.3-spec.md) | [03-us-04-3-assignment-reassignment.md](prompts/03-us-04-3-assignment-reassignment.md) | Desplegar `al_assign_key_unique` (`G0-05`), confirmar `al_AssignCaseWork` con María (`US-05.1`/`05.2`) |
| 5 | **US-04.4** — Envío y revisión de informes | `P0` · S2 · `5 h` | `US-04.1`, `US-04.2`, `US-04.3` | [US-04.4-spec.md](specs/US-04.4-spec.md) | [04-us-04-4-report-submission-review.md](prompts/04-us-04-4-report-submission-review.md) | Confirmar `al_ReviewWorkReport`, política multi-tarea, mínimos `DP-07` y `G0-02` (`120910005`) |
| 6 | **US-04.5** — Aprobación rechazo y cierre | `P0` · S2 · `5 h` | `US-04.1`, `US-04.4` (+ `G0-03`) | [US-04.5-spec.md](specs/US-04.5-spec.md) | [05-us-04-5-resolution-closure.md](prompts/05-us-04-5-resolution-closure.md) | Desplegar `al_ispublished`/`al_publishedon` (`G0-03`), cerrar `DP-05` y `DP-11`/`KB-Q08` antes de auto-cierre |
| 7 | **US-04.7** — Gestionar requerimientos de información | `P1` · S3 · `4 h` | `US-04.1`, `US-04.2` | [US-04.7-spec.md](specs/US-04.7-spec.md) | [07-us-04-7-information-requests.md](prompts/07-us-04-7-information-requests.md) | Confirmar contratos `al_RequestAdditionalInfo`/`al_SubmitInformationResponse` y bloqueo portal (`KB-Q07`/`DP-02`/`DP-06`) |
| 8 | **US-04.8** — Incorporar tipo de trabajo | `P1` · S2 · `2 h` | Ninguna interna; acceso entorno | [US-04.8-spec.md](specs/US-04.8-spec.md) | [08-us-04-8-work-item-type.md](prompts/08-us-04-8-work-item-type.md) | **Bloqueo duro de ejecución:** aprobar catálogo de categorías (`KB-Q06`) antes de editar YAML o desplegar |

> **Nota sobre orden `US-04.6` vs `US-04.2`:** aunque el Backlog numera `US-04.6` después de `US-04.5`, ambas (`US-04.1` y `US-04.6`) están en **Sprint 1** y `US-04.6` solo depende de `US-04.1`. Integrar el escritor transaccional de `al_statushistory` inmediatamente junto a `US-04.1` evita retrabajo en `US-04.3`, `US-04.4`, `US-04.5` y `US-04.7`.

### 3.2 Correspondencia propuesta con el Plan de Siguientes Pasos (solo referencia, no 1:1)

> **Advertencia ([KB-C04](../../../knowledge/CONFLICTS.md#kb-c04) y `KB-Q02`):** el [Plan consolidado y siguientes pasos](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (248 h base, 30 actividades) y el [Product Backlog V1.1](../../CaseFlow_Product_Backlog_V1.1.md) (141 h base, 39 historias; EPIC 04 suma 35 h) usan unidades y alcances distintos. La tabla siguiente es una **correspondencia propuesta / de referencia (no 1:1)**; **no sumar presupuestos**.

| Historia EPIC 04 | Actividades de referencia en Plan Siguientes Pasos | Clasificación en Plan | Observaciones de reconciliación |
|---|---|---|---|
| `US-04.1` | `A.05` (6 h), `A.07` (4 h, parcial), `0.01` (4 h, dependencia) | **Núcleo (MVP)** | `A.05` agrupa máquina de estados e invariantes; `A.07` mezcla botones MDA con Custom APIs. |
| `US-04.2` | `A.05` (6 h), `0.01` (4 h), `A.01` (2 h), `A.08` (4 h, coordinación) | **Núcleo (MVP)** | `0.01` y `A.08` tratan propiedad/privilegios (`KB-C06`/`KB-Q05`) que complementan pero no sustituyen plugins. |
| `US-04.3` | `A.01` (2 h — `al_assignmentkey`), `D.01` (12 h — entregable «Operación atómica», véase Sec. 6 del Plan), `D.02` (12 h, parcial), `D.04` (12 h) | **Núcleo (MVP)** | `B.01` (12 h) pertenece a `US-05.1`, que debe invocar `al_AssignCaseWork` y no crear `al_assignment` directo ([KB-C09](../../../knowledge/CONFLICTS.md#kb-c09)). |
| `US-04.4` | `D.03` (12 h), `A.05` (6 h — `RN-10`/`RN-11`), `F.04` (8 h, referencia offline `al_clientoperationid`) | **Núcleo (MVP)** (`D.03`, `A.05`) · **Condicional** (`F.04`) | `F.04` solo aporta referencia de idempotencia offline (`KB-C02`/`KB-Q01`); el núcleo de `US-04.4` no requiere offline. |
| `US-04.5` | `E.01` (16 h), `A.05` (6 h — `RN-15`) | **Núcleo (MVP)** | `E.01` menciona «Custom API o Power Automate»; conforme a `ADR-007` y `G0-04` se resuelve con Custom API transaccional `al_PublishResolution` ([KB-C09](../../../knowledge/CONFLICTS.md#kb-c09)). |
| `US-04.6` | `A.06` (8 h), `A.01` (2 h — `al_operationkey`/auditoría) | **Núcleo (MVP)** | Coincide con la escritura automática de `al_statushistory` desde plugin/API en la misma transacción. |
| `US-04.7` | `A.07` (4 h, parcial — acción «Solicitar información»), `C.02` (8 h, parcial — respuesta portal) | **Núcleo (MVP)** | El Plan no incluye una actividad backend separada para requerimientos de información; aquí se acota en `US-04.7` (P1). |
| `US-04.8` | Sin actividad dedicada; referencia contextual `A.01` (2 h, ajustes modelo) y `G.01` (14 h, extensión licencias) | **Núcleo (MVP)** (`A.01`) · **Condicional** (`G.01`) | `al_workitemtype` NO es `al_licensedetails`, pero ambas dependen de decisiones de negocio sobre el catálogo de licencias (`KB-Q06`, `DP-01`). |

---

## 4. Cómo ejecutar los prompts AI-first de EPIC 04

Los 8 prompts en `docs/sdd/epic-04/prompts/` son agnósticos de herramienta (Claude Code, GitHub Copilot CLI, Codex CLI o Antigravity) y se estructuran en **4 fases acotadas con gates humanos**:

1. **Fase 1 — Discovery y refinamiento de Spec:** lectura de solo lectura del entorno/repositorio de plugins y validación de metadatos reales (`al_*`, Choices `12091*`, `RowVersion`, privilegios) contra `US-04.X-spec.md`. Produce/actualiza la Spec siguiendo [SPEC_TEMPLATE.md](../templates/SPEC_TEMPLATE.md). **Gate humano 1:** aprobar Spec y contratos antes de diseñar/codificar.
2. **Fase 2 — Plan técnico y Tareas:** definición de clases C# (Dominio puro vs Servicios vs Adaptadores `IPlugin`/Custom APIs), estrategia de concurrencia/idempotencia, manifiesto de registro de pasos/imágenes y descomposición de tareas usando [PLAN_TEMPLATE.md](../templates/PLAN_TEMPLATE.md) y [TASKS_TEMPLATE.md](../templates/TASKS_TEMPLATE.md) (y [ADR_TEMPLATE.md](../templates/ADR_TEMPLATE.md) si surge una decisión material). **Gate humano 2:** aprobar Plan y Tareas antes de escribir código.
3. **Fase 3 — Implementación en bucle acotado y pruebas unitarias locales:** codificación en el repositorio de plugins autorizado (aislado de los motores `.NET 10`, verificando target framework/SDK soportado por Dataverse Sandbox), pruebas unitarias positivas/negativas/bypass y generación de manifiestos reproducibles sin desplegar aún en DEV. **Gate humano 3:** revisar diff, cobertura unitaria, ausencia de secretos y manifiesto de registro antes de autorizar despliegue en DEV.
4. **Fase 4 — Despliegue controlado en DEV, pruebas reales/concurrentes, evidencias y sincronización:** únicamente con autorización de sesión explícita, registrar ensamblado/pasos/Custom APIs en `CaseFlow`, ejecutar pruebas reales positivas, negativas, de seguridad multi-identidad y de concurrencia (dos clientes), registrar resultados en [EVIDENCE_TEMPLATE.md](../templates/EVIDENCE_TEMPLATE.md), actualizar la Spec viva y emitir [HANDOFF_TEMPLATE.md](../templates/HANDOFF_TEMPLATE.md). **Gate humano 4:** aceptación y revisión cruzada (Kevin / María).

---

## 5. Controles de seguridad, calidad y riesgos transversales

- **Sin secretos ni datos reales:** nunca copiar `ClientSecret`, tokens, URLs reales de organizaciones Dataverse, GUIDs privados de entorno/tenant ni correos personales en specs, código, logs (`ITracingService`) o evidencias.
- **Autorización efectiva en servidor:** derivar siempre identidad y fechas de autoría del contexto autenticado (`IPluginExecutionContext.InitiatingUserId` / verificación de contacto externo); nunca confiar en `ActorUserId`, `ContactId` o `Channel` suministrados sin verificación por el cliente.
- **Errores saneados:** toda violación de negocio o seguridad se rechaza con `InvalidPluginExecutionException` con código/mensaje funcional claro, sin filtrar stack traces, SQL, GUIDs internos no autorizados, `al_internalnotes` ni credenciales.
- **Concurrencia real vs mocks:** los tests unitarios con mocks demuestran lógica de dominio, **nunca** aislamiento transaccional ni unicidad bajo concurrencia en Dataverse. Los criterios de concurrencia exigen prueba de integración real en DEV con dos llamadas concurrentes.
- **Decisiones abiertas que acotan partes específicas (sin bloquear el trabajo independiente):**
  - `KB-Q04`: verificar en remoto qué metadatos, variables y cambios aditivos (`G0-02`, `G0-03`, `G0-05`) existen antes de `apply`/registro.
  - `KB-Q05` / [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06): revisar ámbito `OrganizationOwned` vs aislamiento por usuario/equipo en roles `CaseFlow - *`.
  - `KB-Q06` / `DP-01`: catálogo aprobado de `al_workitemtype` (bloquea despliegue de `US-04.8`).
  - `KB-Q07` / `DP-02` / `DP-06`: mecanismo fiable de entrada desde Power Pages (bloquea ruta portal de `US-04.7` y envío portal de `US-04.1`) y política offline (`KB-Q01` / `DP-10`).
  - `KB-Q08` / `DP-05` / `DP-11`: autoridad de aprobación y política de cierre automático/manual (`US-04.5`).

---

## 6. Checklist maestro de seguimiento de EPIC 04

> Ningún checkbox debe marcarse sin evidencia real verificada y aprobación registrada. Un checkbox no sustituye a un registro de evidencia ([WORKFLOW.md](../WORKFLOW.md)).

- [ ] **Prerrequisitos aditivos Gate 0 en DEV:** `G0-02` (`al_communicationlog.al_eventtype` + `120910005`/`120910006`), `G0-03` (`al_resolution.al_ispublished`/`al_publishedon`), `G0-05` (`al_assign_key_unique` en `al_assignment.al_assignmentkey`) verificados en `CaseFlow`.
- [ ] **US-04.1:** Spec aprobada · `al_TransitionRequestStatus` implementada · Desplegada en DEV · `US-04.1/CA-01..CA-03` + negativos/concurrencia probados con evidencia.
- [ ] **US-04.6:** Spec aprobada · Escritura transaccional de `al_statushistory` y protección anti-edición implementadas · Desplegada en DEV · `US-04.6/CA-01..CA-03` + rollback probados con evidencia.
- [ ] **US-04.2:** Spec aprobada · Plugins síncronos PreValidation/PreOperation (CRUD/Assign/Upsert/Delete) implementados · Desplegados en DEV · `US-04.2/CA-01..CA-03` + pruebas de bypass probados con evidencia.
- [ ] **US-04.3:** Spec aprobada · `al_AssignCaseWork` y resolución determinista de `al_assignmentrule` implementados · Desplegados en DEV · `US-04.3/CA-01..CA-03` + concurrencia probados con evidencia (desbloquea E2E de `US-05.1`/`US-05.2`).
- [ ] **US-04.4:** Spec aprobada · `al_SubmitWorkReport` y `al_ReviewWorkReport` implementadas · Desplegadas en DEV · `US-04.4/CA-01..CA-03` + multi-tarea/inmutabilidad probados con evidencia (desbloquea E2E de `US-05.3`).
- [ ] **US-04.5:** Spec aprobada · `al_PublishResolution` y política de cierre (`DP-11`/`KB-Q08`) implementadas · Desplegadas en DEV · `US-04.5/CA-01..CA-03` + segregación/idempotencia probados con evidencia (desbloquea E2E de `US-05.4` y `US-03.5`).
- [ ] **US-04.7:** Spec aprobada · `al_RequestAdditionalInfo` y `al_SubmitInformationResponse` (con ruta portal sujeta a `KB-Q07`) implementadas · Desplegadas en DEV · `US-04.7/CA-01..CA-03` + anti-suplantación probados con evidencia.
- [ ] **US-04.8:** Catálogo aprobado (`KB-Q06`) · Spec aprobada · YAML/metadatos `al_workitem.al_workitemtype` + UI/validación actualizados · Plan idempotente y migración segura verificados · `US-04.8/CA-01..CA-03` probados con evidencia.
- [ ] **Revisión cruzada y cierre de EPIC 04:** DoD de Backlog V1.1 Sec. 7 verificado por Kevin y revisado por María; evidencias sincronizadas en `docs/sdd/epic-04/`.
