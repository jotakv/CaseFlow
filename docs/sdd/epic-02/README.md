# EPIC 02 — Canvas App y evaluación Code Apps (Trabajo técnico y offline) · Kit SDD

> **Estado documental:** `BORRADOR` · **Fecha:** 2026-12-15 · **Aprobación:** no registrada.
> **Propósito:** Guía operativa y catálogo versionado de artefactos SDD (*Spec-Driven Development*, AI-first) para evaluar, diseñar, construir, probar y gobernar **EPIC 02 — Canvas App y evaluación Code Apps (Trabajo técnico y offline)** de **CaseFlow**.
> **Regla de autoridad:** Este kit describe diseño y procedimiento operativo propuestos. Leer este documento o sus prompts **no autoriza** operaciones remotas en entornos Dataverse/Power Platform, publicación de aplicaciones ni despliegue de perfiles offline sin autorización explícita de sesión.

---

## 1. Fuentes de verdad y estado real observado

### Fuentes canónicas de referencia
- [Especificación funcional y arquitectura v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) (Sec. 3.2–3.3 `ADR-002`/`004`/`007`/`009`, Sec. 4.3, Sec. 6, Sec. 7.3, Sec. 7.5 `RF-29`–`RF-32`, Sec. 8 `RN-08`–`RN-13`/`19`/`21`/`24`/`25`, Sec. 10.5–10.9, Sec. 11.3–11.4, Sec. 13, Sec. 14.3, Sec. 15, Sec. 19 `CA-12`–`17`/`26`–`27`, Sec. 21 `DP-04`/`07`/`10`).
- [Product Backlog detallado V1.1](../../CaseFlow_Product_Backlog_V1.1.md) (EPIC 02: `US-02.1` a `US-02.7`, Sec. 6–10).
- [Plan consolidado y siguientes pasos](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (Sec. 1, Sec. 4.2 Canvas App parcial, Sec. 4.3 Offline pendiente, Sec. 5 actividades `A.08`, `D.01`, `F.01`–`F.05`, Sec. 6).
- [Discovery Baseline técnico EPIC 05](../epic-05/specs/00-discovery-baseline.md) (Sec. 1.1 inventario real en `CaseFlow`, Sec. 2 metadatos `al_*` y Choices `12091*`, Sec. 3 contratos backend congelados `al_TransitionRequestStatus`, `al_AssignCaseWork`, `al_SubmitWorkReport`).
- [Informe de seguridad de roles EPIC 01](../epic-01/reports/CaseFlow_Security_Implementation_Report.md) (Sec. 3 privilegios actuales de `CaseFlow - Technician` y Sec. 6 rol base pendiente).
- [Flujo SDD general](../WORKFLOW.md) · [Estado observado](../../../knowledge/CURRENT_STATE.md) · [Discrepancias](../../../knowledge/CONFLICTS.md) · [Decisiones pendientes](../../../knowledge/OPEN_QUESTIONS.md).

### Estado honesto en 4 dimensiones (EPIC 02 global)

| Dimensión | Estado | Detalle verificado en repositorio y fuentes |
|---|---|---|
| **Diseñado** | `[ ]` *(Borrador en curso)* | 7 borradores de especificación (`US-02.1`–`US-02.7`) y 7 prompts SDD creados localmente; **aprobación humana no registrada**. |
| **Creado** | `[ ]` *(Parcial reportado fuera de repo)* | `[OBSERVADO]` [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md) (Sec. 1.1) reporta 1 Canvas App (`componenttype=300`) en la solución `CaseFlow` de DEV, y el [Plan consolidado](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (Sec. 4.2) menciona una Canvas App `'CaseFlow'` parcial (primera galería y formulario). **Sin embargo, su código fuente / paquete `.msapp` NO existe en este repositorio** (`CURRENT_STATE.md`). |
| **Desplegado** | `[ ]` | Ni la Canvas App completa de trabajo técnico ni el Mobile Offline Profile ni los contratos backend (`al_AssignCaseWork`, `al_SubmitWorkReport`) están desplegados y verificados en DEV. |
| **Probado** | `[ ]` | Ninguna historia `US-02.1`–`US-02.7` dispone de evidencia de pruebas online, de aislamiento multi-identidad ni de pruebas offline en **dispositivo físico real**. |

---

## 2. Conflictos abiertos y decisiones bloqueantes (tratamiento frontal)

Este kit **no resuelve por intuición** los conflictos registrados entre fuentes canónicas; los mantiene visibles en cada spec afectada:

| Conflicto / Pregunta | Descripción concreta en EPIC 02 | Historias afectadas | Regla operativa en este kit |
|---|---|---|---|
| [KB-C02](../../../knowledge/CONFLICTS.md#kb-c02) · `KB-Q01` | **Offline obligatorio vs. condicional:** [Backlog V1.1](../../CaseFlow_Product_Backlog_V1.1.md) (Sec. 1 y `US-02.5`/`US-02.6`) define offline técnico como **obligatorio para la demo**; [Spec v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) (`ADR-009`, `RF-29`–`RF-32`, Sec. 13.6) y el [Plan consolidado](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (Incremento F, `F.01`–`F.05`, 47 h) lo clasifican como **extensión condicional fuera del MVP**. | `US-02.1`, `US-02.5`, `US-02.6`, `US-07.3` | El Product Owner debe confirmar el alcance de la siguiente entrega (`KB-Q01`). El spike `US-02.1` y el diseño documental pueden prepararse sin esperar; la implementación offline (`US-02.5`/`02.6`) solo se compromete tras decisión explícita. |
| [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06) · `KB-Q05` | **Seguridad diseñada vs. privilegios reportados:** `CaseFlow - Technician` tiene actualmente `[OBSERVADO]` `al_request (R:L)`, `al_workitem (R:L, W:B, A:B, At:L)`, `al_workreport (C:B, R:L, W:B, A:B, At:B)`, `al_assignment (R:G)` y `al_review (R:G)`. Leer toda la Business Unit o toda la organización contradice el aislamiento esperado (`RN-08`, `RN-24`, actividad `A.08`). | `US-02.2`, `US-02.3`, `US-02.4`, `US-02.5` | **Nunca confiar en filtros Power Fx de galerías como control de seguridad (`US-02.2/CA-03`).** Exigir revisión de privilegios (`A.08` / `0.01`) y pruebas negativas con dos técnicos distintos (`Tech A` vs. `Tech B`). |
| [KB-C01](../../../knowledge/CONFLICTS.md#kb-c01) · `KB-Q04` | **Prefijo `cf_*` vs. `al_*`:** Spec v2 propone `cf_*`; DEV observado usa `al_*` y OptionSet `12091*` en la solución `CaseFlow` ([KB-C08](../../../knowledge/CONFLICTS.md#kb-c08)). | Todas (`US-02.1`–`US-02.7`) | Usar exclusivamente metadatos reales `al_*` y valores `12091*` verificados en [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md), documentando equivalencia conceptual `cf_*`. |
| [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04) · `KB-Q02` | **Dos presupuestos no sumables:** Backlog V1.1 estima EPIC 02 en **25 h** (7 historias P0); el Plan consolidado estima el incremento condicional F en **47 h** (5 actividades) + partes en `A.08` y `D.01`. | Planificación EPIC 02 | Toda tabla de correspondencia con el plan consolidado es **propuesta / de referencia (no 1:1 ni suma de presupuestos)**. |
| [KB-C09](../../../knowledge/CONFLICTS.md#kb-c09) · `KB-Q07` | **Escritura directa vs. API transaccional y conflictos offline:** las invariantes de transición, asignación y envío de informes residen en servidor (`ADR-007`, `US-04.1`–`US-04.4`). Además, la política exacta de resolución de conflictos offline y el mecanismo de disparo post-sincronización están pendientes de acuerdo con negocio y backend (`KB-Q07`). | `US-02.2`, `US-02.4`, `US-02.5`, `US-02.6` | No prometer ejecución de Custom APIs sin conexión (`US-02.5/CA-03`), no mutar estados protegidos libremente desde Power Fx y no resolver conflictos con sobrescritura silenciosa (`RN-25`). |

---

## 3. Frontera arquitectónica y secuencia de EPIC 02

```mermaid
flowchart LR
    S1A["Sprint 1 · US-02.1<br/>Spike Code Apps vs Canvas<br/>(ADR propuesto + dispositivo real)"] --> S1B["Sprint 1 · US-02.7<br/>Decidir acceso Canvas<br/>otros perfiles (PO)"]
    S1A --> S2A["Sprint 2 · US-02.2<br/>Mis tareas (al_workitem)<br/>dep. US-04.3"]
    S2A --> S2B["Sprint 2 · US-02.3<br/>Contexto mínimo expediente<br/>(al_request + devolución)"]
    S2B --> S2C["Sprint 2 · US-02.4<br/>Borrador y envío informe<br/>(al_workreport + US-04.4)"]
    S2C --> GATE{"Decisión KB-Q01 / ADR-009<br/>¿Offline en esta entrega?"}
    GATE -->|Sí| S3A["Sprint 3 · US-02.5<br/>Perfil offline y trabajo sin red<br/>(Power Apps Mobile real)"]
    S3A --> S3B["Sprint 3 · US-02.6<br/>UX sync, reenvío idempotente<br/>y conflictos (dep. US-04.4)"]
    S3B --> QA["Sprint 4 · US-07.3<br/>QA offline y conflictos"]
    GATE -->|No / diferido| MVP["Cierre modo online<br/>(offline como extensión documentada)"]
```

### Principios arquitectónicos no negociables de EPIC 02
1. **Un único modelo en Dataverse (`ADR-001`):** la aplicación móvil consume directamente tablas reales `al_*` en `CaseFlow`; nunca mantiene copias maestras independientes.
2. **Separación de canales (`ADR-002`, `ADR-003`, `ADR-004`):** Power Pages es el canal externo del ciudadano, Model-driven App es el back-office del funcionario/aprobador/admin, y Canvas App se reserva inicialmente para el trabajo técnico móvil. No duplicar el back-office ni asumir acceso de contactos de portal a Canvas App (`US-02.7/CA-02`).
3. **Invariantes en servidor (`ADR-007`):** Power Fx valida UX (obligatoriedad visual, estados vacíos, avisos), pero la autorización, transición de estados (`RN-10`), requisitos mínimos de envío (`RN-11`), versionado/inmutabilidad (`RN-12`) e idempotencia (`RN-19`) se hacen cumplir en Dataverse (plugins / Custom APIs de EPIC 04).
4. **Offline es un requisito de datos y dispositivo real (`ADR-009`, `RN-24`, `RN-25`):** requiere perfil mínimo de datos, prohibición de prometer Custom APIs sin red (`US-02.5/CA-03`), manejo explícito de conflictos sin pérdida silenciosa y evidencia obligatoria en **Power Apps Mobile sobre dispositivo físico real** (nunca en navegador ni simulador).

---

## 4. Mapa de artefactos y secuencia recomendada

| Orden | Historia | Spec viva | Prompt AI-first | Sprint | Est. (Backlog) | Dependencias | Gate humano clave |
|---:|---|---|---|---:|---:|---|---|
| 1 | `US-02.1` | [specs/US-02.1-spec.md](specs/US-02.1-spec.md) | [prompts/01-us-02-1-evaluate-codeapps-canvas.md](prompts/01-us-02-1-evaluate-codeapps-canvas.md) | 1 | 3 h | Entorno DEV y dispositivo real | Aprobar ADR de tecnología móvil y confirmar alcance `KB-Q01` |
| 2 | `US-02.7` | [specs/US-02.7-spec.md](specs/US-02.7-spec.md) | [prompts/07-us-02-7-decide-canvas-other-profiles.md](prompts/07-us-02-7-decide-canvas-other-profiles.md) | 1 | 2 h | `US-02.1` | Decisión conjunta explícita Kevin + María (sin implementar fuera de alcance) |
| 3 | `US-02.2` | [specs/US-02.2-spec.md](specs/US-02.2-spec.md) | [prompts/02-us-02-2-view-assigned-work.md](prompts/02-us-02-2-view-assigned-work.md) | 2 | 3 h | `US-02.1`, [US-04.3](../epic-04/specs/US-04.3-spec.md) | Verificar aislamiento `CaseFlow - Technician` (`KB-C06`/`A.08`) y arranque validado en servidor |
| 4 | `US-02.3` | [specs/US-02.3-spec.md](specs/US-02.3-spec.md) | [prompts/03-us-02-3-view-request-context.md](prompts/03-us-02-3-view-request-context.md) | 2 | 2 h | `US-02.2` | Verificar exclusión total de notas internas/PII innecesaria y aviso de datos offline faltantes |
| 5 | `US-02.4` | [specs/US-02.4-spec.md](specs/US-02.4-spec.md) | [prompts/04-us-02-4-register-submit-report.md](prompts/04-us-02-4-register-submit-report.md) | 2 | 4 h | `US-02.3`, [US-04.4](../epic-04/specs/US-04.4-spec.md) | Verificar borrador editable, `al_SubmitWorkReport`, versionado `RN-12` e inmutabilidad |
| 6 | `US-02.5` | [specs/US-02.5-spec.md](specs/US-02.5-spec.md) | [prompts/05-us-02-5-work-offline.md](prompts/05-us-02-5-work-offline.md) | 3 | 6 h | `US-02.1`, `US-02.4` | Aprobar perfil offline mínimo (`RN-24`) y evidencia real en dispositivo físico (modo avión) |
| 7 | `US-02.6` | [specs/US-02.6-spec.md](specs/US-02.6-spec.md) | [prompts/06-us-02-6-sync-changes.md](prompts/06-us-02-6-sync-changes.md) | 3 | 5 h | `US-02.5`, [US-04.4](../epic-04/specs/US-04.4-spec.md) | Aprobar política de conflictos (`KB-Q07`), idempotencia `al_clientoperationid` y prueba en dispositivo real (base para [US-07.3](../epic-07/specs/US-07.3-spec.md)) |

*Total orientativo EPIC 02 en [Backlog V1.1](../../CaseFlow_Product_Backlog_V1.1.md): **25 horas-persona** (7 historias P0, responsable principal: María; revisión cruzada y contratos backend: Kevin).*

### Correspondencia propuesta con el Plan Consolidado (solo referencia — véase [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))

> **Aviso metodológico obligatorio:** la tabla siguiente es una **correspondencia propuesta / de referencia**. **NO existe relación 1:1** entre las 39 historias del Backlog V1.1 y las 30 actividades del Excel, ni pueden sumarse sus presupuestos (141 h vs. 248 h).

| Historia EPIC 02 | Actividades relacionadas en [Plan consolidado](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) | Clasificación en el Plan | Relación / observación |
|---|---|---|---|
| `US-02.1` | `F.01` (16 h — Activar Offline Canvas App / ADR-009) | **Condicional** | Coincidencia parcial en evaluación de viabilidad, dispositivos y decisión `ADR-009`; el plan no contempla específicamente el spike comparativo con Code Apps. |
| `US-02.2`, `US-02.3`, `US-02.4` | `F.02` (12 h — Canvas App del técnico, diseño y datos entre pantallas), `D.01` (12 h — Vista de asignaciones del técnico), `A.08` (4 h — Ajuste de roles `Technician`) | `F.02`: **Condicional** · `D.01` y `A.08`: **Núcleo (MVP)** | `A.08` es prerrequisito transversal de seguridad (`KB-C06`) para `US-02.2`–`02.5`. `D.01` y `F.02` cubren parcialmente el circuito técnico online. |
| `US-02.5` | `F.03` (8 h — Perfil offline: tablas, filtros, datos mínimos), `F.05` (3 h — Pruebas en dispositivos reales) | **Condicional** | Cobertura directa propuesta del perfil mínimo (`RN-24`) y validación en hardware real. |
| `US-02.6` | `F.04` (8 h — Sincronización: estados pendientes, conflictos, idempotencia `al_clientoperationid`), `F.05` (3 h) | **Condicional** | Coincide con la mecánica de sincronización, conflictos e idempotencia (`US-02.6` + `US-07.3`). |
| `US-02.7` | Sin actividad dedicada explícita en el Excel | N/A | Decisión añadida explícitamente en Backlog V1.1 (Sec. 2 y Sec. 10) para acotar el alcance de otros perfiles antes de construir. |

---

## 5. Referencia rápida de metadatos reales en DEV (`al_*`, `12091*`)

Basado en [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md) y [CaseFlow_Dataverse_DataModel_Implementation_Report.md](../epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md):

| Tabla (`[OBSERVADO]`) | Equiv. Spec v2 (`KB-C01`) | Ownership | Privilegio actual `CaseFlow - Technician` | Uso en EPIC 02 |
|---|---|---|---|---|
| `al_workitem` | `cf_workitem` | `UserOwned` | `R:L, W:B, A:B, At:L` *(acotar `R` en `A.08`)* | Núcleo de `US-02.2`–`02.6` (lista, detalle, inicio, estado) |
| `al_workreport` | `cf_workreport` | `UserOwned` | `C:B, R:L, W:B, A:B, At:B` *(acotar `R` + inmutabilidad server-side)* | Núcleo de `US-02.4`–`02.6`; Alternate Key activa `al_wr_item_ver_key` (`al_workitemid` + `al_versionnumber`) |
| `al_request` | `cf_request` | `UserOwned` | `R:L` *(acotar en `A.08`)* | Contexto mínimo solo lectura en `US-02.3` y perfil offline acotado `US-02.5` |
| `al_requesttype` | `cf_requesttype` | `OrganizationOwned` | `R:G` | Lectura de nombre/código y flag `al_offlineeligible` |
| `al_assignment` | `cf_assignment` | `OrganizationOwned` | `R:G` *(revisar en `0.01`/`A.08`)* | Verificación de asignación activa (`Technician 120910001`, `Active 120910000`) |
| `al_review` | `cf_review` | `OrganizationOwned` | `R:G` *(revisar en `0.01`/`A.08`)* | Solo lectura del motivo de devolución (`al_returnreason`) si `Returned` |
| `al_resolution`, `al_communicationlog`, `al_assignmentrule` | `cf_resolution`, `cf_communicationlog`, `cf_assignmentrule` | `OrganizationOwned` | `—` *(sin acceso)* | **PROHIBIDAS** en Canvas técnica y en el perfil offline (`RN-24`, `US-02.3/CA-02`) |

### Componentes que `[NO EXISTE EN DEV / PENDIENTE]` (no referenciar como activos)
- Columna `al_workitem.al_workitemtype` (`US-04.8`, `KB-Q06`).
- Tablas condicionales: `al_licensedetails` (`DP-01`), `al_documentrecord` (`DP-08` / `RF-35`), `al_automationoperation`, `al_workitemhistory`.
- Contratos backend congelados `[ACORDADO]` / `[PENDIENTE DE DESPLEGAR EN DEV]`: `al_TransitionRequestStatus` (`US-04.1`), `al_AssignCaseWork` (`US-04.3`), `al_SubmitWorkReport` y `al_ReviewWorkReport` (`US-04.4`).

---

## 6. Cómo ejecutar los prompts SDD de EPIC 02 con agentes IA

Cada prompt en `docs/sdd/epic-02/prompts/` sigue [WORKFLOW.md](../WORKFLOW.md) en **4 fases separadas con gates humanos**:
1. **Fase 1 — Especificar y validar contexto:** refina la spec de la historia (`SPEC_TEMPLATE.md`) con el contexto mínimo acotado. **Gate 1:** revisión de metadatos, conflictos y criterios.
2. **Fase 2 — Plan técnico y tareas (o protocolo de evaluación/decisión):** crea Plan (`PLAN_TEMPLATE.md`), Tareas (`TASKS_TEMPLATE.md`) y, cuando aplique (`US-02.1`, `US-02.7`), ADR propuesto (`ADR_TEMPLATE.md`). **Gate 2:** aprobación del diseño antes de tocar entorno o crear artefactos.
3. **Fase 3 — Implementación / ejecución acotada:** ejecuta el trabajo aprobado solo tras autorización explícita de sesión en DEV (`CaseFlow`), respetando `ADR-007` y sin secretos ni IDs hardcodeados. **Gate 3:** revisión técnica y comprobación de controles negativos.
4. **Fase 4 — Validación real, evidencias y handoff:** ejecuta pruebas positivas, negativas y en dispositivo físico (cuando aplique offline), registra evidencia (`EVIDENCE_TEMPLATE.md`), actualiza las 4 dimensiones en la Spec viva y entrega continuidad (`HANDOFF_TEMPLATE.md`). **Gate 4:** aceptación formal y revisión cruzada por Kevin.

### Plantillas transversales enlazadas
- [SPEC_TEMPLATE.md](../templates/SPEC_TEMPLATE.md) · [PLAN_TEMPLATE.md](../templates/PLAN_TEMPLATE.md) · [TASKS_TEMPLATE.md](../templates/TASKS_TEMPLATE.md) · [EVIDENCE_TEMPLATE.md](../templates/EVIDENCE_TEMPLATE.md) · [ADR_TEMPLATE.md](../templates/ADR_TEMPLATE.md) · [HANDOFF_TEMPLATE.md](../templates/HANDOFF_TEMPLATE.md).

---

## 7. Reglas de oro y controles no negociables

- **Cero secretos y cero datos reales:** sin contraseñas, tokens, correos reales, URLs reales de organizaciones Dataverse (`{ORG_URL}`) ni GUIDs privados de tenant/entorno en specs, prompts, código Power Fx o evidencias.
- **Datos sintéticos y cuentas de prueba diferenciadas:** todas las pruebas de autorización y offline usan usuarios sintéticos (`Tech A`, `Tech B`, `Officer`, `Reviewer`).
- **Sin promesas falsas de offline:** nunca prometer ejecución de Custom APIs sin red (`US-02.5/CA-03`), ni dar por probado offline en navegador o simulador (Spec v2 Sec. 19.2 `CA-26`/`CA-27`).
- **Verificación de entorno `EmailTrial` / Developer:** antes de iniciar pruebas en DEV, validar vigencia, tipo de entorno y licenciamiento móvil/offline en Power Platform Admin Center (Spec v2 Sec. 17.7 y [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md) Sec. 1.1).
- **Integridad documental:** tras cualquier cambio documental local en este repositorio, ejecutar `python -X utf8 scripts/validate_knowledge.py` en la sesión autorizada correspondiente.

---

## 8. Checklist maestro de seguimiento de EPIC 02

> Ninguna casilla debe marcarse hasta contar con aprobación registrada y evidencia real verificada por criterio.

- [ ] **US-02.1** — Spike Code Apps vs. Canvas Offline ejecutado en dispositivo real · Limitaciones/coste documentados · ADR propuesto y aprobado · `US-02.1/CA-01..CA-03` con evidencia.
- [ ] **US-02.7** — Identidad/licencias y operaciones por perfil evaluadas · Decisión explícita conjunta Kevin + María registrada · Historias nuevas estimadas solo si se aprueba ampliación · `US-02.7/CA-01..CA-03` con evidencia.
- [ ] **US-02.2** — Pantalla "Mis tareas" en `CaseFlow` · Filtros UX, estados vacíos y arranque de tarea validado en servidor · Seguridad efectiva `CaseFlow - Technician` revisada (`A.08`/`KB-C06`) y probada con 2 técnicos · `US-02.2/CA-01..CA-03` con evidencia.
- [ ] **US-02.3** — Detalle de tarea y contexto mínimo de `al_request` + devolución `al_review` · Exclusión certificada de notas internas/PII innecesaria · Aviso de datos offline faltantes · `US-02.3/CA-01..CA-03` con evidencia.
- [ ] **US-02.4** — Formulario de informe técnico (`al_workreport`) · Borrador `Draft` editable sin disparar `US-05.3` · Envío online vía `al_SubmitWorkReport` (`US-04.4`) o cola pendiente offline · Versionado e inmutabilidad `RN-12` · `US-02.4/CA-01..CA-03` con evidencia.
- [ ] **US-02.5** — Decisión `KB-Q01` confirmada · Mobile Offline Profile mínimo (`RN-24`) · Sincronización inicial y trabajo sin red en Power Apps Mobile (dispositivo físico real) · Sin promesas de Custom API offline · `US-02.5/CA-01..CA-03` con evidencia.
- [ ] **US-02.6** — UX de sincronización (`Ready`..`Failed` conceptual) · Procesamiento único en servidor vía `al_clientoperationid` y `al_wr_item_ver_key` · Manejo explícito de conflictos (`RN-25`, `KB-Q07`) · `US-02.6/CA-01..CA-03` con evidencia.
- [ ] **Cierre EPIC 02** — Revisión arquitectónica y de seguridad cruzada (María + Kevin), exportación controlada en `CaseFlow` sin secretos, y traspaso verificado a [US-07.3](../epic-07/specs/US-07.3-spec.md).
