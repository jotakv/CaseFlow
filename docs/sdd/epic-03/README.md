# EPIC 03 — Power Pages (Portal ciudadano) · Kit SDD (Spec-Driven Development)

Estado: BORRADOR. Fecha: 2026-12-15. Responsable propuesta: María (revisión cruzada propuesta: Kevin). Aprobación: no registrada.

> **Propósito:** Guía operativa y catálogo versionado de especificaciones SDD y prompts AI-first por fases para diseñar, implementar, asegurar y probar **EPIC 03 — Power Pages** de **CaseFlow**, el canal externo autenticado para que la persona solicitante presente solicitudes, consulte su progreso, responda requerimientos de información adicional y consulte la resolución pública vigente con aislamiento estricto por `contact`.
>
> **Fuentes de verdad y referencias del repositorio:**
> - [CaseFlow — Especificación funcional y arquitectura v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) (Sec. 3.3, 4.1, 5.1–5.5, 6, 7.1–7.5, 8, 10, 11.1–11.6, 14.1, 15.1–15.7, 17.4–17.7, 18.9, 19 y 21)
> - [CaseFlow — Product Backlog detallado V1.1](../../CaseFlow_Product_Backlog_V1.1.md) (EPIC 03, Sec. 4, 6, 7, 8, 9 y 10)
> - [Plan consolidado y siguientes pasos](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (Sec. 4, 5 — actividades `C.01`–`C.05`, `E.02`, `G.01` — y Sec. 6; correspondencia solo de referencia, véase [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))
> - [Flujo de trabajo AI-first SDD](../WORKFLOW.md)
> - [Discovery Baseline técnico (EPIC 05)](../epic-05/specs/00-discovery-baseline.md) (metadatos reales `al_*` / `12091*`, `G0-01`–`G0-06`)
> - Informes base de EPIC 01: [Modelo de datos](../epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md), [Roles de seguridad](../epic-01/reports/CaseFlow_Security_Implementation_Report.md), [UI Formularios y Vistas](../epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md) y [Variables de entorno](../epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md)
> - Registro de [Discrepancias](../../../knowledge/CONFLICTS.md) y [Decisiones pendientes](../../../knowledge/OPEN_QUESTIONS.md)

---

## 1. Principios SDD y fronteras arquitectónicas de EPIC 03

Este kit aplica los principios de [WORKFLOW.md](../WORKFLOW.md) y la arquitectura de [Spec v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) (`ADR-001`, `ADR-003`, `ADR-005`, `ADR-007`, `ADR-010`) al desarrollo del portal ciudadano:

1. **Separación estricta de canal y dominio (`ADR-003` + `ADR-007`):** Power Pages es el canal externo autenticado sobre Dataverse. No mantiene copias paralelas de los expedientes, no autoriza decisiones administrativas ni reemplaza las invariantes server-side de EPIC 04.
2. **Seguridad Zero-Trust en datos y operaciones (`RN-07`, `RN-20`, Sec. 11.1–11.2):** ocultar campos o botones en JavaScript/Liquid **nunca** constituye seguridad. El aislamiento real se impone mediante autenticación externa vinculada a `contact`, `Web Role`, `Table Permissions` de alcance `Contact`/`Parent`, lista blanca explícita de columnas en formularios/vistas/Portal Web API y validación server-side en Dataverse.
3. **Mecanismo de entrada hacia el backend sin suposiciones ([KB-Q07](../../../knowledge/OPEN_QUESTIONS.md), [Backlog V1.1](../../CaseFlow_Product_Backlog_V1.1.md), Sec. 8):** **NO** se debe asumir invocación directa no soportada de Custom APIs de Dataverse desde Power Pages. Para el envío de solicitud (`US-03.2`) y la respuesta a requerimiento (`US-03.4`), el contrato de entrada debe validarse y ejecutarse en servidor mediante un patrón soportado (p. ej. Basic/Multistep Form con asociación server-side de `contact` + Plugin PreOperation/PostOperation de [US-04.1](../epic-04/specs/US-04.1-spec.md) / [US-04.2](../epic-04/specs/US-04.2-spec.md) / [US-04.7](../epic-04/specs/US-04.7-spec.md), o patrón server-side acordado explícitamente en `KB-Q07`).
4. **Separación estricta de estado real:** toda historia se sigue de forma independiente en **Diseñado / Creado / Desplegado / Probado**. Un borrador SDD o una configuración sin pruebas negativas con dos contactos sintéticos (`Contact A` vs `Contact B`) y usuario anónimo jamás se marca como probado.

```mermaid
flowchart LR
    U[Ciudadano externo] -->|HTTPS| PP[Power Pages<br/>Site CaseFlow]
    PP -->|Auth DP-02| IDP[Identity Provider]
    PP -->|Sesión vinculada| C[(Dataverse: contact)]
    PP -->|Web Role: CF External Applicant| TP[Table Permissions<br/>Contact / Parent]
    TP -->|Lectura catálogo filtrado| RT[(al_requesttype)]
    TP -->|Scope Contact<br/>al_contact_request_applicant| REQ[(al_request)]
    TP -->|Scope Parent| IR[(al_informationrequest)]
    TP -->|Scope Parent| IRES[(al_informationresponse)]
    TP -->|Scope Parent + Filtro publicación G0-03| RES[(al_resolution)]
    REQ --> BE[Backend Server-Side EPIC 04<br/>Plugins / Custom APIs US-04.1..04.7]
    IRES --> BE
    REQ -. evento Submitted .-> PA1[Power Automate<br/>US-05.1 Auto-asignación]
    RES -. evento Published G0-03 .-> PA4[Power Automate<br/>US-05.4 Aviso resolución]
```

---

## 2. Baseline de metadatos reales (`al_*` / `12091*`) y matriz Zero-Trust del portal

> **Reconciliación de prefijo ([KB-C01](../../../knowledge/CONFLICTS.md#kb-c01)):** [Spec v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) usa nombres conceptuales `cf_*`. En el entorno DEV inspeccionado y reportado ([00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md), Sec. 2 y [Informe Modelo](../epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md), Sec. B–E), el publisher real es **`Allsetic`**, el prefijo de tablas/columnas es **`al_`** y el prefijo de OptionSets es **`12091`** (`[OBSERVADO]` en informes previos; verificar antes de escribir en DEV, véase `KB-Q04`).

### 2.1 Tablas PERMITIDAS en Power Pages y diseño de Table Permissions (`[PROPUESTA]` sobre metadatos `[OBSERVADO]`)

Todos los permisos siguientes se asocian exclusivamente al Web Role **`CF External Applicant`** (`[PROPUESTA]` alineada con [Spec v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 11.2). **El Web Role `Anonymous Users` tiene CERO permisos sobre estas tablas de expediente.**

| Tabla lógica (`al_*`) | Equivalente Spec v2 | Access Type | Relación 1:N verificada (`[OBSERVADO]`) | Privilegios mínimos (`Delete = NO`) | Historias | Restricciones críticas de seguridad |
|---|---|---|---|---|---|---|
| `al_requesttype` | `cf_requesttype` | `Global` *(solo catálogo público filtrado)* | — | `Read` (y `AppendTo` solo para lookup en alta) | `US-03.2`, `US-03.3` | Filtrar siempre `al_isactive = true`, `al_portalenabled = true` y vigencia (`al_validfrom`/`al_validto`) en alta (`RN-03`, `RN-22`). No exponer `al_defaultofficerteamid` ni `al_defaultapproverteamid`. |
| `al_request` | `cf_request` | **`Contact`** | **`al_contact_request_applicant`** (`al_applicantcontactid`) | `Read`, `Create`, `Write` *(solo borrador `Draft`)*, `Append`, `AppendTo` | `US-03.1`–`US-03.5` | **PROHIBIDO `Global`.** Asociación de `al_applicantcontactid` forzada en servidor (Basic Form `Associate Current Portal User` + Plugin `US-04.2`). Rechazar edición si `al_requeststatus != 120910000 (Draft)` (`RN-15`, `RN-20`). |
| `al_informationrequest` | `cf_informationrequest` | **`Parent`** *(hija de `al_request`)* | **`al_request_informationrequest`** (`al_requestid`) | `Read`, `AppendTo` *(sin `Create`, `Write` ni `Delete`)* | `US-03.4` | Exponer únicamente `al_question`, `al_publicinstruction`, `al_dueon`, `al_informationstatus`, `al_requestedon`. No exponer `al_requestedbyuserid` ni notas internas. |
| `al_informationresponse` | `cf_informationresponse` | **`Parent`** *(hija de `al_informationrequest`)* | **`al_informationrequest_informationresponse`** (`al_informationrequestid`) | `Read`, `Create`, `Append` *(sin `Write` post-envío ni `Delete`)* | `US-03.4` | `al_respondercontactid` vinculado en servidor al `contact` autenticado (`al_contact_informationresponse_responder`). `al_submissionchannel = 120910000 (Power Pages)`. Bloqueo server-side (`US-04.7`) si la petición no está `Open (120910000)`. |
| `al_resolution` | `cf_resolution` | **`Parent`** *(hija de `al_request`)* | **`al_request_resolution`** (`al_requestid`) | `Read` *(solo lectura)* | `US-03.5` | Filtrar obligatoriamente **`al_iscurrent = true` y `al_ispublished = true`** (`G0-03`, `[PENDIENTE DE DESPLEGAR EN DEV]`). **EXCLUSIÓN ABSOLUTA de `al_internalnotes`, `al_reason` y `al_decidedbyuserid`** en formularios, vistas, Liquid, Web API y evaluar Column Security Profile (`US-03.5` / `KB-C06`). |

### 2.2 Tablas PROHIBIDAS en Power Pages por defecto (`RN-07`, `RN-20`, Sec. 11.2)

Las siguientes tablas existentes en `CaseFlow` (`[OBSERVADO]`) **NO deben tener Table Permissions ni habilitarse en Portal Web API** para el ciudadano externo:

| Tabla lógica (`al_*`) | Equivalente Spec v2 | Motivo de exclusión del portal |
|---|---|---|
| `al_workitem` | `cf_workitem` | Gestión técnica interna, tareas y asignaciones de técnicos. |
| `al_workreport` | `cf_workreport` | Informes técnicos, hallazgos y recomendaciones internas. |
| `al_review` | `cf_review` | Revisiones internas y motivos de devolución a técnicos. |
| `al_assignment` | `cf_assignment` | Responsables internos, usuarios/equipos y reasignaciones. |
| `al_statushistory` | `cf_statushistory` | Auditoría interna con actores (`systemuser`), correlación y claves operativas. |
| `al_communicationlog` | `cf_communicationlog` | Trazas técnicas de envío, errores saneados, plantillas e idempotencia (`US-05.5` CA-03). |
| `al_assignmentrule` | `cf_assignmentrule` | Reglas internas de enrutamiento de funcionarios/equipos. |

### 2.3 Columnas PROHIBIDAS y controles de superficie de exposición

- **Columnas estrictamente prohibidas en formularios, vistas, Liquid y Portal Web API (`Webapi/<table>/fields`):**
  - `al_resolution.al_internalnotes` (notas internas restringidas — **prohibición absoluta** en `US-03.5` y `US-05.4`).
  - `al_resolution.al_reason` (justificación interna de la decisión; al ciudadano se expone `al_publicmessage`) y `al_resolution.al_decidedbyuserid` (identidad interna del aprobador).
  - `al_request.ownerid` (no editable nunca desde portal y no exponer identidad interna de funcionario/equipo), `al_request.al_routingkey`, `al_request.al_requeststatus` (no editable libremente por el ciudadano).
  - `al_informationrequest.al_requestedbyuserid` y `al_informationrequest.al_reason` *(mantener interno salvo aprobación explícita en `DP-06`; usar `al_question` y `al_publicinstruction` para el ciudadano)*.
  - `al_requesttype.al_defaultofficerteamid`, `al_requesttype.al_defaultapproverteamid`, `al_requesttype.al_offlineeligible`.
  - Toda columna de `al_communicationlog.*`, stack traces, GUIDs internos de flujos o mensajes de error técnicos sin sanear.
- **Regla estricta de Portal Web API:** si se habilita Portal Web API en alguna tabla del portal, `Webapi/<table>/fields` debe declarar una **lista blanca exacta de columnas públicas** — **PROHIBIDO usar `*`** — y solo en las operaciones estrictamente necesarias.

### 2.4 Componentes condicionales que NO existen en DEV (`[NO EXISTE EN DEV / PENDIENTE]`)

Según [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md) (Sec. 2.1) y el [Informe Modelo](../epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md) (Sec. G):

- **`al_licensedetails`** (`cf_licensedetails`, `DP-01`, actividad `G.01` Condicional): `[NO EXISTE EN DEV / PENDIENTE]` — no referenciar en formularios ni permisos del núcleo MVP de `US-03.2` hasta decisión de negocio (`KB-Q06`).
- **`al_documentrecord`** (`cf_documentrecord`, `DP-08`, `RF-35`, actividad `C.04` Condicional): `[NO EXISTE EN DEV / PENDIENTE]` — los adjuntos del portal quedan explícitamente fuera del núcleo MVP hasta definir modelo, límites, extensiones, almacenamiento y antimalware.
- **`al_automationoperation`**, **`al_workitemhistory`** y **`al_workitem.al_workitemtype`**: `[NO EXISTE EN DEV / PENDIENTE]` — sin impacto directo en el portal ciudadano.
- **`al_resolution.al_ispublished`** y **`al_resolution.al_publishedon`** (`G0-03`): `[ACORDADO]` / `[PENDIENTE DE DESPLEGAR EN DEV]` — cambio aditivo de backend (`US-04.5`) imprescindible antes de desplegar y probar `US-03.5`.

### 2.5 Prerrequisitos de entorno, ALM e identidades

- **Entorno DEV (`EmailTrial` / Developer):** [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md) reporta `OrgType: EmailTrial` (`[OBSERVADO]` el 15-12-2026). Antes de crear el sitio Power Pages en `US-03.1`, validar en *Power Platform Admin Center* (`Type`, `Managed`, fecha de expiración y cuota de sitios Power Pages) conforme a [Spec v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 17.7 (`[PENDIENTE DE VERIFICAR/DECIDIR]`).
- **Variable de entorno `al_PortalBaseUrl`:** reportada como creada en `CaseFlow` sin valor asignado en [Informe Variables](../epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md) (Sec. 3 y 5; véase [KB-C05](../../../knowledge/CONFLICTS.md#kb-c05)). Tras crear el sitio en `US-03.1`, registrar su URL de DEV únicamente como `environmentvariablevalue` fuera de la solución (`includeValueInSolution: false`), sin hardcodearla en Git.
- **Separación de roles:** el Security Role `CaseFlow - Portal & Integration` ([Informe Seguridad](../epic-01/reports/CaseFlow_Security_Implementation_Report.md), Sec. 3 y 6.2) es para cuentas técnicas / integración de Dataverse; el acceso ciudadano se gobierna en Power Pages mediante `Web Role` (`CF External Applicant`) y `Table Permissions` (revisar alcance efectivo y [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06)).

---

## 3. Mapa de artefactos y secuencia de ejecución de EPIC 03

### 3.1 Plantillas SDD compartidas del repositorio

| Plantilla | Uso en EPIC 03 |
|---|---|
| [SPEC_TEMPLATE.md](../templates/SPEC_TEMPLATE.md) | Estructura base de cada especificación `docs/sdd/epic-03/specs/US-03.X-spec.md`. |
| [PLAN_TEMPLATE.md](../templates/PLAN_TEMPLATE.md) | Plan técnico en Fase 2 antes de crear páginas, formularios o permisos en DEV. |
| [TASKS_TEMPLATE.md](../templates/TASKS_TEMPLATE.md) | Descomposición acotada conservando `US-03.X.TNN` y prefijo `KB-US-03.X-R01` para preparación documental. |
| [EVIDENCE_TEMPLATE.md](../templates/EVIDENCE_TEMPLATE.md) | Registro obligatorio de resultados reales (Anexo D) con pruebas positivas, negativas y A/B. |
| [HANDOFF_TEMPLATE.md](../templates/HANDOFF_TEMPLATE.md) | Cierre de sesión y traspaso de contexto sin perder bloqueos ni autorizaciones. |

> **MVP iterativo con el plugin Power Pages de Claude Code:** [00-power-pages-mvp-iterativo.md](prompts/00-power-pages-mvp-iterativo.md) propone cuatro prompts cortos (esqueleto, autenticación, lectura con permisos por `contact`, alta de borrador + pruebas A/B) para una primera versión mínima. No sustituye los prompts por historia ni cierra `KB-Q07`, `DP-02` o `G0-03`.

### 3.2 Secuencia de historias, specs, prompts y correspondencia con el Plan

> **Nota sobre estimaciones y correspondencia ([KB-C04](../../../knowledge/CONFLICTS.md#kb-c04)):** el [Backlog V1.1](../../CaseFlow_Product_Backlog_V1.1.md) estima EPIC 03 en **19 h base** (5 historias). La columna de actividades del [Plan consolidado](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) es una **correspondencia propuesta / de referencia** (no es una relación 1:1 ni se deben sumar las horas de ambos documentos).

| Orden | Historia Backlog | Prio / Sprint / Est. | Dependencias Backlog | Spec SDD | Prompt AI-first | Correspondencia propuesta Plan (no 1:1, `KB-C04`) | Gate humano clave |
|---:|---|---|---|---|---|---|---|
| 1 | [US-03.1 — Autenticación ciudadana](../../CaseFlow_Product_Backlog_V1.1.md#us-031--autenticación-ciudadana) | `P0` · S1 · `4 h` | Ninguna interna; acceso a entorno | [US-03.1-spec.md](specs/US-03.1-spec.md) | [01-us-03-1-citizen-auth.md](prompts/01-us-03-1-citizen-auth.md) | `C.01` (**Núcleo MVP**), `C.05` (**Núcleo MVP**) | Cerrar `DP-02` (IdP) y aprobar sitio + Web Role + Table Permissions iniciales sin acceso global/anónimo. |
| 2 | [US-03.2 — Crear y enviar solicitud](../../CaseFlow_Product_Backlog_V1.1.md#us-032--crear-y-enviar-solicitud) | `P0` · S1 · `5 h` | `US-03.1`, [US-04.1](../epic-04/specs/US-04.1-spec.md) | [US-03.2-spec.md](specs/US-03.2-spec.md) | [02-us-03-2-create-submit-request.md](prompts/02-us-03-2-create-submit-request.md) | `C.02` (**Núcleo MVP**), `C.03` (**Núcleo MVP**); excluye `C.04` (**Condicional**) y `G.01` (**Condicional**) | Acordar `KB-Q07` (mecanismo de envío server-side), validar catálogo filtrado y probar rechazo anti-suplantación. |
| 3 | [US-03.3 — Consultar solicitudes y estado](../../CaseFlow_Product_Backlog_V1.1.md#us-033--consultar-solicitudes-y-estado) | `P0` · S2 · `3 h` | `US-03.2` | [US-03.3-spec.md](specs/US-03.3-spec.md) | [03-us-03-3-view-requests-status.md](prompts/03-us-03-3-view-requests-status.md) | `C.01` (**Núcleo MVP**), `C.02` (**Núcleo MVP**), `C.05` (**Núcleo MVP**) | Aprobar mapeo público de 13 estados `al_requeststatus` y certificar pruebas IDOR `Contact A` vs `Contact B`. |
| 4 | [US-03.4 — Aportar información adicional](../../CaseFlow_Product_Backlog_V1.1.md#us-034--aportar-información-adicional) | `P1` · S3 · `4 h` | `US-03.3`, [US-04.7](../epic-04/specs/US-04.7-spec.md) | [US-03.4-spec.md](specs/US-03.4-spec.md) | [04-us-03-4-provide-additional-info.md](prompts/04-us-03-4-provide-additional-info.md) | `C.01` (**Núcleo MVP**), `C.02` (**Núcleo MVP**), `C.05` (**Núcleo MVP**); `C.04` (**Condicional**) | Confirmar `DP-06` y contrato `US-04.7`; probar bloqueo ante respuesta ajena o requerimiento cerrado. |
| 5 | [US-03.5 — Consultar resolución](../../CaseFlow_Product_Backlog_V1.1.md#us-035--consultar-resolución) | `P0` · S3 · `3 h` | `US-03.3`, [US-04.5](../epic-04/specs/US-04.5-spec.md) | [US-03.5-spec.md](specs/US-03.5-spec.md) | [05-us-03-5-view-resolution.md](prompts/05-us-03-5-view-resolution.md) | `E.02` (**Núcleo MVP**), `C.01` (**Núcleo MVP**), `C.05` (**Núcleo MVP**) | Verificar despliegue `G0-03` (`al_ispublished`/`al_publishedon`) y certificar 0 fuga de `al_internalnotes` y preliminares. |

---

## 4. Protocolo obligatorio de pruebas multi-identidad (Contact A vs Contact B + Anónimo)

Ninguna historia de EPIC 03 puede darse por probada sin ejecutar pruebas reales en DEV con **dos contactos sintéticos distintos** (`Contact A` y `Contact B`, con registros propios `Request A` y `Request B`) más un **visitante anónimo** ([Spec v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 11.5 y 19.2 `CA-23`):

| Vector de prueba | Actor de prueba | Comportamiento obligatorio | Historias aplicables |
|---|---|---|---|
| **Acceso anónimo** | Sin sesión autenticada | Redirección a inicio de sesión o `401/403`; cero datos de `al_request`, `al_informationrequest`, `al_informationresponse` ni `al_resolution`. | `US-03.1`–`US-03.5` |
| **Listado propio** | `Contact A` autenticado | Visualiza exclusivamente `Request A`; `Request B` no aparece en listado ni paginación. | `US-03.1`, `US-03.3`, `US-03.4`, `US-03.5` |
| **IDOR por URL directa** | `Contact A` abriendo URL con `{REQUEST_B_GUID}` (o `{INFO_REQUEST_B_GUID}` / `{RESOLUTION_B_GUID}`) | Acceso denegado / registro no encontrado; cero exposición de metadatos o mensajes de error que confirmen existencia de `Request B`. | `US-03.1`, `US-03.3`, `US-03.4`, `US-03.5` |
| **IDOR por Portal Web API** | `Contact A` invocando `/_api/al_requests({REQUEST_B_GUID})` o tablas hijas/prohibidas | `403 Forbidden` / `404 Not Found`; tablas prohibidas (`al_workitem`, `al_communicationlog`, etc.) inaccesibles (`403`). | `US-03.1`, `US-03.3`, `US-03.4`, `US-03.5` |
| **Suplantación en escritura** | `Contact A` manipulando `al_applicantcontactid` o `al_respondercontactid` con `{CONTACT_B_GUID}` o enviando `ownerid`/`al_requeststatus` arbitrario | Ignorado/sobrescrito en servidor o rechazado por validación server-side (`US-04.2`/`US-04.7`); jamás se crea o modifica un registro en nombre de `Contact B`. | `US-03.1`, `US-03.2`, `US-03.4` |
| **Fuga de datos internos** | `Contact A` consultando su propio `Request A` con `al_internalnotes = 'INTERNAL-MARKER'` o resolución preliminar (`al_ispublished = false`) | Marcador ausente en HTML, Liquid, respuestas XHR y Portal Web API; resolución preliminar completamente invisible. | `US-03.3`, `US-03.4`, `US-03.5` |

---

## 5. Reglas de oro, conflictos y decisiones abiertas de EPIC 03

### 5.1 Controles operativos no negociables

- **Cero secretos, URLs reales ni PII:** no copiar URLs reales de entornos Dataverse, GUIDs de entorno/tenant, `ClientSecret`, certificados IdP ni correos reales en specs, prompts, código Liquid/JS ni evidencias. Usar marcadores `{ORG_URL}`, `{PORTAL_BASE_URL}`, `{CONTACT_A_GUID}`, `{CONTACT_B_GUID}`.
- **Aprobación explícita antes de cambios remotos ([Spec v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 18.9):** crear/modificar Web Roles, Table Permissions, Site Settings de Web API o publicar cambios en Power Pages exige autorización explícita en la sesión.
- **Sin lógica de seguridad solo en cliente:** JavaScript y Liquid solo mejoran UX y presentación; la autorización e invariantes viven en Table Permissions, configuración server-side del portal y plugins/APIs de EPIC 04.

### 5.2 Conflictos y decisiones abiertas relevantes

| ID | Tema | Impacto en EPIC 03 | Qué queda bloqueado | Qué puede continuar |
|---|---|---|---|---|
| `DP-02` | Proveedor de identidad externa ([Spec v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 21.1) | Define configuración IdP en `US-03.1` (Entra External ID / B2C / registro local temporal en DEV solo si autorizado). | Configuración definitiva de IdP en `US-03.1.T02`. | Spec, diseño de Web Role `CF External Applicant`, Table Permissions y páginas base. |
| [KB-Q07](../../../knowledge/OPEN_QUESTIONS.md) | Mecanismo de entrada desde portal hacia backend ([Backlog V1.1](../../CaseFlow_Product_Backlog_V1.1.md), Sec. 8) | Define cómo `US-03.2` y `US-03.4` disparan validaciones/transiciones de `US-04.1`/`US-04.2`/`US-04.7` sin invocar Custom APIs no soportadas desde cliente. | Implementación de envío (`US-03.2.T03`) y reanudación (`US-03.4.T03`). | Diseño de formularios, catálogo filtrado, listas y pruebas de aislamiento de lectura. |
| `DP-01` / [KB-Q06](../../../knowledge/OPEN_QUESTIONS.md) | Campos de licencia y `al_licensedetails` (`G.01` Condicional) | No bloquea MVP (`al_request` núcleo). | Formulario extendido de licencias (fuera de MVP). | `US-03.2` sobre campos núcleo de `al_request`. |
| `DP-06` | Política de requerimientos de información adicional | Define vencimientos, ediciones permitidas y si hay múltiples respuestas en `US-03.4`. | Reglas de vencimiento y reapertura en `US-03.4`. | Flujo base de requerimiento `Open` → respuesta única → `In Review`. |
| `DP-08` | Adjuntos (`RF-35`, `al_documentrecord`, `C.04` Condicional) | Fuera de MVP. | Carga/descarga segura de documentos en `US-03.2`/`US-03.4`. | Todo el alcance P0 y P1 de texto/datos estructurados. |
| `G0-03` / [KB-Q08](../../../knowledge/OPEN_QUESTIONS.md) | Columnas `al_ispublished`/`al_publishedon` en `al_resolution` y política `DP-11` | Imprescindible para filtrar resoluciones publicadas en `US-03.5` y alinear con [US-05.4](../epic-05/specs/US-05.4-spec.md). | Despliegue y prueba E2E de `US-03.5`. | Spec, diseño de vistas/permisos y plan de pruebas negativas. |
| [KB-C01](../../../knowledge/CONFLICTS.md#kb-c01) / [KB-C05](../../../knowledge/CONFLICTS.md#kb-c05) / [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06) / [KB-C08](../../../knowledge/CONFLICTS.md#kb-c08) / [KB-C09](../../../knowledge/CONFLICTS.md#kb-c09) | Prefijo `al_*` vs `cf_*`, estado de `al_PortalBaseUrl`, propiedad `OrganizationOwned` de `al_resolution` y solución `CaseFlow` | Exige verificar metadatos reales en DEV (`KB-Q04`), evaluar Column Security Profile sobre `al_internalnotes` (`KB-Q05`) y respetar contratos EPIC 04. | Escritura/publicación en DEV sin verificación previa. | Toda la fase documental, diseño de permisos y guiones de prueba. |

---

## 6. Checklist maestro de seguimiento de EPIC 03

> **Regla de estado estricto:** ninguna casilla se marca `[x]` hasta contar con aprobación registrada (Diseñado) o evidencia reproducible en `EVIDENCE_TEMPLATE.md` (Creado / Desplegado / Probado).

| Historia | Diseñado (Spec aprobada) | Creado (Artefactos / Config) | Desplegado en DEV | Probado (CA + Negativos A/B) |
|---|---|---|---|---|
| `US-03.1` — Autenticación ciudadana | `[ ]` *(borrador)* | `[ ]` | `[ ]` | `[ ]` |
| `US-03.2` — Crear y enviar solicitud | `[ ]` *(borrador)* | `[ ]` | `[ ]` | `[ ]` |
| `US-03.3` — Consultar solicitudes y estado | `[ ]` *(borrador)* | `[ ]` | `[ ]` | `[ ]` |
| `US-03.4` — Aportar información adicional (`P1`) | `[ ]` *(borrador)* | `[ ]` | `[ ]` | `[ ]` |
| `US-03.5` — Consultar resolución | `[ ]` *(borrador)* | `[ ]` | `[ ]` | `[ ]` |

### Checklist detallado por historia

- [ ] **US-03.1 — Autenticación ciudadana:** Spec aprobada · `DP-02` cerrado · Sitio en DEV autorizado + `al_PortalBaseUrl` configurada · Proveedor de identidad vinculado a `contact` · Web Role `CF External Applicant` y Table Permissions iniciales sin acceso global/anónimo · `US-03.1/CA-01`, `CA-02`, `CA-03` y negativos con evidencia real.
- [ ] **US-03.2 — Crear y enviar solicitud:** Spec aprobada · `KB-Q07` acordado con EPIC 04 · Catálogo `al_requesttype` filtrado (`al_isactive`, `al_portalenabled`, vigencia) · Asociación server-side de `al_applicantcontactid` · Envío controlado `Draft` → `Submitted` con referencia `CF-XXXXXX` y `al_submittedon` server-side · `US-03.2/CA-01`, `CA-02`, `CA-03` y anti-suplantación con evidencia real.
- [ ] **US-03.3 — Consultar solicitudes y estado:** Spec aprobada · Páginas "Mis solicitudes" y "Detalle de solicitud" · Mapeo público accesible de los 13 estados `al_requeststatus` · Table Permission `Contact` (`al_contact_request_applicant`) verificada · `US-03.3/CA-01`, `CA-02`, `CA-03` e IDOR (lista, URL directa, Web API) con `Contact A` vs `Contact B` y anónimo.
- [ ] **US-03.4 — Aportar información adicional (`P1`):** Spec aprobada · `DP-06` y contrato `US-04.7` cerrados · Visualización de requerimientos `Open (120910000)` sin campos internos · Formulario de respuesta `al_informationresponse` con `al_respondercontactid` server-side y `al_submissionchannel = 120910000` · Reanudación controlada `More Information Required` → `In Review` · `US-03.4/CA-01`, `CA-02`, `CA-03` y rechazo de duplicados/ajenos con evidencia real.
- [ ] **US-03.5 — Consultar resolución:** Spec aprobada · `G0-03` (`al_ispublished`/`al_publishedon`) y `US-04.5` desplegados en DEV · Table Permission `Parent` (`al_request_resolution`) solo lectura · Filtro `al_iscurrent = true and al_ispublished = true` · Exclusión total de `al_internalnotes` (UI, Liquid, Web API y evaluación de Column Security Profile) · `US-03.5/CA-01`, `CA-02`, `CA-03` y pruebas negativas con evidencia real.
