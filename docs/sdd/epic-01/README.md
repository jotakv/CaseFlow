# EPIC 01 — Model-driven App · Kit SDD (Spec-Driven Development)

> **Estado:** BORRADOR documental AI-first (2026-12-15). **Aprobación:** no registrada.
> **Propósito:** Guía operativa y catálogo versionado de especificaciones y prompts SDD por fases para diseñar, construir, integrar y validar **EPIC 01 — Model-driven App** (`CaseFlow Back Office`) reutilizando sin duplicación los habilitadores históricos de Dataverse, seguridad, formularios y vistas ya reportados en la solución `CaseFlow`.
>
> **Fuentes de verdad del proyecto:**
> - [CaseFlow — Especificación funcional y arquitectura v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) (Sec. 3.3, 4.2, 4.4–4.5, 6, 7.2–7.4, 8, 10.4–10.15, 11.3–11.4, 14.2, 14.4, 19 y 21)
> - [CaseFlow — Product Backlog detallado V1.1](../../CaseFlow_Product_Backlog_V1.1.md) (Sec. 4 — EPIC 01 y EPIC 04; Sec. 6–10)
> - [Plan consolidado y siguientes pasos (extracción del Excel)](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (Sec. 4, 5 y 6 — referencia no 1:1, véase [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))
> - [Flujo de trabajo AI-first SDD](../WORKFLOW.md) y plantillas ([SPEC](../templates/SPEC_TEMPLATE.md), [PLAN](../templates/PLAN_TEMPLATE.md), [TASKS](../templates/TASKS_TEMPLATE.md), [EVIDENCE](../templates/EVIDENCE_TEMPLATE.md), [HANDOFF](../templates/HANDOFF_TEMPLATE.md))
> - [Discovery Baseline técnico y contratos EPIC 04](../epic-05/specs/00-discovery-baseline.md)
> - [Discrepancias (CONFLICTS)](../../../knowledge/CONFLICTS.md) y [Decisiones pendientes (OPEN_QUESTIONS)](../../../knowledge/OPEN_QUESTIONS.md)

---

## 1. Contexto histórico y habilitadores previos (NO modificar)

Antes de este kit SDD existían cuatro informes de implementación y cuatro prompts históricos en `docs/sdd/epic-01/`. Dichos archivos son **artefactos históricos protegidos** (no deben editarse ni interpretarse como autorización automática para ejecutar comandos remotos en esta u otra sesión). Sus hallazgos constituyen resultados reportados que deben verificarse en vivo cuando se autorice una sesión sobre Dataverse:

| Artefacto histórico protegido | Naturaleza | Alcance reportado clave | Limitación / pendiente clave |
|---|---|---|---|
| [Informe Modelo de Datos](reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md) | Informe reportado (2026-12-14) | 12 tablas `al_*`, 145 columnas custom, 31 relaciones 1:N (`Restrict`/`RemoveLink`, 0 `Cascade`), 12 Global Choices (`12091*`), 2 Local Choices, 4 Alternate Keys `Active` en solución no administrada `CaseFlow`. | Omite `al_workitem.al_workitemtype` y las 4 tablas condicionales (`al_licensedetails`, `al_documentrecord`, `al_automationoperation`, `al_workitemhistory`) `[NO EXISTE EN DEV / PENDIENTE]`. |
| [Informe Security Roles](reports/CaseFlow_Security_Implementation_Report.md) | Informe reportado (2026-12-14) | 6 Security Roles `CaseFlow - *` (`Officer`, `Technician`, `Reviewer`, `Approver`, `Portal & Integration`, `Administrator`) con 181 privilegios y 0 `Delete` en tablas históricas. | Pendiente rol base acompañante (`Basic User` o equivalente para `contact`, `account`, `systemuser`, `team`), Column Security Profiles (p. ej. `al_internalnotes`) y reconciliación de [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06). |
| [Informe UI Forms & Views](reports/CaseFlow_UI_Forms_Views_Implementation_Report.md) | Informe reportado (2026-12-14) | **12 formularios `CaseFlow * Main`**, **36 vistas** (12 generales, 14 bandejas operativas, 10 vistas auxiliares de subgrid) y **10 subgrids** relacionales (`sg_*`) en `CaseFlow`. | **`0` Model-driven Apps (`componenttype=80`)** en la solución `CaseFlow`; sin pruebas visuales ni con múltiples identidades. |
| [Informe Environment Variables](reports/CaseFlow_EnvironmentVariables_Implementation_Report.md) | Informe reportado (2026-12-15) | 12 definiciones `al_*` en `CaseFlow` (incluyendo `al_InternalAppBaseUrl` y `al_AutoCloseOnResolutionNotification`). | Valores por entorno pendientes (actualizar `al_InternalAppBaseUrl` cuando se publique la MDA); véase [KB-C05](../../../knowledge/CONFLICTS.md#kb-c05). |
| [Prompt histórico 01 — Security Roles](prompts/01_caseflow_security_roles.md) | Prompt histórico | Especificación previa del aprovisionamiento YAML de los 6 roles. | Solo referencia histórica; no ejecutar sin autorización explícita. |
| [Prompt histórico 02 — Forms & Views](prompts/02_caseflow_forms_views.md) | Prompt histórico | Especificación previa de los 12 formularios `Main` y 36 vistas. | Excluyó expresamente MDA, Sitemap y comandos de transición. |
| [Prompt histórico 03 — Server-side Validation](prompts/03_caseflow_server_side_validation.md) | Prompt histórico | Especificación previa de plugins/Custom APIs (hoy estructurada en EPIC 04). | Contratos congelados en [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md), Sec. 3; `0` Custom APIs/plugins desplegados al 15-12-2026 `[OBSERVADO]`. |
| [Prompt histórico 04 — Work Item Type](prompts/04_caseflow_workitemtype_incremental.md) | Prompt histórico | Incorporación incremental de `al_workitem.al_workitemtype` (hoy `US-04.8`). | Bloqueada por catálogo funcional pendiente (`KB-Q06`). |

---

## 2. Principios arquitectónicos y fronteras de EPIC 01

1. **Reutilización estricta sin duplicación (`US-01.1/CA-03`):** La Model-driven App debe incorporar los 12 formularios `CaseFlow * Main`, las 36 vistas y los 10 subgrids existentes en `CaseFlow` sin crear copias paralelas ni sobrescribir componentes administrados o ajenos.
2. **Separación UX vs. seguridad e invariantes (`ADR-002`, `ADR-007`, [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06), [KB-C09](../../../knowledge/CONFLICTS.md#kb-c09)):**
   - La visibilidad de áreas en el Sitemap, los comandos de Command Bar, las Business Rules y el JavaScript ligero son **únicamente UX**.
   - La autorización efectiva recae en Dataverse Security Roles (`CaseFlow - *` + rol base de tablas estándar), ownership/equipos y validaciones server-side de EPIC 04.
   - **Prohibición de edición libre:** nunca habilitar edición libre sobre `al_requeststatus`, `al_requestnumber`, `ownerid`, `al_workitemstatus`, fechas automáticas ni tablas históricas (`al_assignment`, `al_review`, `al_resolution`, `al_statushistory`, `al_communicationlog`, `al_informationresponse`).
3. **Convención real de metadatos (`[OBSERVADO]`, [KB-C01](../../../knowledge/CONFLICTS.md#kb-c01), [KB-C08](../../../knowledge/CONFLICTS.md#kb-c08)):**
   - Solución objetivo en DEV: `CaseFlow` (no administrada, publisher `Allsetic`, prefijo `al_`, Option Value Prefix `12091`).
   - Las equivalencias `cf_*` de la [Spec v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) son conceptuales; toda implementación usa los nombres lógicos `al_*` verificados en [00-discovery-baseline.md](../epic-05/specs/00-discovery-baseline.md).
   - Ningún artefacto nuevo debe incluir URLs reales de entorno (`https://org...`), GUIDs privados de entorno/tenant, correos reales ni credenciales; usar marcadores `{ORG_URL}`, `{APP_ID}`, `{TEAM_GUID}`, etc.
4. **Separación de dimensiones de avance:** Toda historia distingue explícitamente **Diseñado / Creado / Desplegado / Probado**. Un borrador de especificación o un informe previo nunca se marcan como aprobados, desplegados ni probados sin evidencia real de sesión autorizada.

```mermaid
flowchart LR
    DEV_BASE["Habilitadores reportados<br/>12 Tablas + 6 Roles + 12 Forms + 36 Views"] --> US011["US-01.1<br/>MDA CaseFlow Back Office + Sitemap"]
    US011 --> US012["US-01.2<br/>Bandejas + Request Main + Iniciar revisión"]
    US011 --> US014["US-01.4<br/>Bandeja revisión + Aceptar/Devolver"]
    US011 --> US015["US-01.5<br/>Resolución + Separación público/interno + Cierre"]
    US011 --> US016["US-01.6<br/>Administración Request Types & Rules"]
    US012 --> US013["US-01.3<br/>Diálogo asignación técnica + Reasignación"]
    EP04["EPIC 04 Backend<br/>US-04.1..US-04.8<br/>(Custom APIs + Plugins)"] -. Contratos server-side .-> US012
    EP04 -. al_AssignCaseWork .-> US013
    EP04 -. al_ReviewWorkReport .-> US014
    EP04 -. al_PublishResolution .-> US015
    EP04 -. Plugins validación .-> US016
```

---

## 3. Mapa de artefactos SDD de EPIC 01

### 3.1 Especificaciones y prompts AI-first (numerados `05..10` para preservar `01_..04_` históricos)

| Historia | Título | Prioridad / Sprint / Est. | Dependencias | Especificación (Borrador) | Prompt AI-first (4 fases) | Correspondencia de referencia en Plan Excel *(propuesta, no 1:1, [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))* |
|---|---|---|---|---|---|---|
| [US-01.1](../../CaseFlow_Product_Backlog_V1.1.md#us-011--crear-model-driven-app-y-sitemap) | Crear Model-driven App y Sitemap | P0 · Sprint 1 · 3 h | Ninguna interna (acceso entorno) | [US-01.1-spec.md](specs/US-01.1-spec.md) | [05-us-01-1-mda-sitemap.md](prompts/05-us-01-1-mda-sitemap.md) | `A.02` (Núcleo MVP), `0.01` (Núcleo MVP), `A.08` (Núcleo MVP) |
| [US-01.2](../../CaseFlow_Product_Backlog_V1.1.md#us-012--consultar-y-revisar-expedientes) | Consultar y revisar expedientes | P0 · Sprint 1 · 3 h | `US-01.1` *(+ `US-04.1`/`US-04.6` para comando controlado; `US-04.7` extensión)* | [US-01.2-spec.md](specs/US-01.2-spec.md) | [06-us-01-2-consult-review-requests.md](prompts/06-us-01-2-consult-review-requests.md) | `A.03` (Núcleo MVP), `A.04` (Núcleo MVP), `A.07` (Núcleo MVP), `0.02` (Núcleo MVP) |
| [US-01.3](../../CaseFlow_Product_Backlog_V1.1.md#us-013--asignar-trabajos-técnicos) | Asignar trabajos técnicos | P0 · Sprint 2 · 4 h | `US-01.2`, `US-04.3` *(+ `US-04.8` extensión futura)* | [US-01.3-spec.md](specs/US-01.3-spec.md) | [07-us-01-3-assign-technical-work.md](prompts/07-us-01-3-assign-technical-work.md) | `D.02` (Núcleo MVP), `D.04` (Núcleo MVP), `A.04` (Núcleo MVP) |
| [US-01.4](../../CaseFlow_Product_Backlog_V1.1.md#us-014--revisar-informes-técnicos) | Revisar informes técnicos | P0 · Sprint 2 · 4 h | `US-04.4`, `US-01.1` | [US-01.4-spec.md](specs/US-01.4-spec.md) | [08-us-01-4-review-technical-reports.md](prompts/08-us-01-4-review-technical-reports.md) | `D.03` (Núcleo MVP), `A.03` (Núcleo MVP), `A.04` (Núcleo MVP) |
| [US-01.5](../../CaseFlow_Product_Backlog_V1.1.md#us-015--resolver-expedientes) | Resolver expedientes | P0 · Sprint 2 · 4 h | `US-04.5`, `US-01.1` | [US-01.5-spec.md](specs/US-01.5-spec.md) | [09-us-01-5-resolve-requests.md](prompts/09-us-01-5-resolve-requests.md) | `E.01` (Núcleo MVP), `A.03` (Núcleo MVP), `A.08` (Núcleo MVP) |
| [US-01.6](../../CaseFlow_Product_Backlog_V1.1.md#us-016--administrar-tipos-y-reglas) | Administrar tipos y reglas | P1 · Sprint 3 · 2 h | `US-01.1`, `US-04.2` | [US-01.6-spec.md](specs/US-01.6-spec.md) | [10-us-01-6-admin-types-rules.md](prompts/10-us-01-6-admin-types-rules.md) | `A.02` (Núcleo MVP), `A.03` (Núcleo MVP), `A.04` (Núcleo MVP), `0.02` (Núcleo MVP) |

> **Nota sobre paralelismo con EPIC 04 (Kevin):** Mientras las Custom APIs y plugins de EPIC 04 permanecen `[PENDIENTE DE DESPLEGAR EN DEV]`, María puede completar **Fase 1 (revisión/aprobación de Spec)**, **Fase 2 (Plan y Tareas)** y los componentes puramente declarativos/UI (`US-01.1` y vistas/formularios de `US-01.2` y `US-01.6`). La **Fase 4 (prueba E2E real)** de los comandos transaccionales (`US-01.2/CA-03`, `US-01.3`, `US-01.4`, `US-01.5`, `US-01.6/CA-02`) requiere el despliegue previo en DEV de la Custom API o plugin correspondiente de EPIC 04; nunca se sustituirá una prueba real en servidor por simulaciones o escrituras CRUD directas.

---

## 4. Cómo ejecutar los prompts SDD de EPIC 01

Cada prompt `05..10` sigue un ciclo estricto de **4 fases con contexto limpio y gates humanos explícitos**:

1. **Fase 1 — Especificar y aclarar:** revisar/actualizar `docs/sdd/epic-01/specs/US-01.X-spec.md` contra [SPEC_TEMPLATE.md](../templates/SPEC_TEMPLATE.md) y contrastar metadatos reales sin modificar Dataverse. **Gate Humano 1:** aprobación explícita de Spec y contratos EPIC 04.
2. **Fase 2 — Plan técnico y tareas:** producir plan y desglose siguiendo [PLAN_TEMPLATE.md](../templates/PLAN_TEMPLATE.md) y [TASKS_TEMPLATE.md](../templates/TASKS_TEMPLATE.md) (conservando `US-01.X.TNN` y usando `KB-US-01.X-R01` para revisiones documentales). **Gate Humano 2:** aprobación del plan antes de tocar componentes o código JS/Custom Page.
3. **Fase 3 — Implementación en bucle acotado:** construir únicamente los componentes aprobados dentro de la solución `CaseFlow` (sin duplicar formularios/vistas, sin secretos ni IDs de entorno hardcodeados, sin publicar/activar cambios remotos sin autorización explícita de sesión). **Gate Humano 3:** revisión de componentes y diff antes de publicar/probar en DEV.
4. **Fase 4 — Validación, evidencias y sincronización:** ejecutar pruebas positivas, negativas y multi-identidad con datos sintéticos, registrar resultados en [EVIDENCE_TEMPLATE.md](../templates/EVIDENCE_TEMPLATE.md), sincronizar la Spec viva y emitir [HANDOFF_TEMPLATE.md](../templates/HANDOFF_TEMPLATE.md). **Gate Humano 4:** aceptación formal de historia y revisión cruzada.

---

## 5. Decisiones abiertas y conflictos que afectan a EPIC 01

- **[KB-C01](../../../knowledge/CONFLICTS.md#kb-c01) (`al_*` vs `cf_*`):** mantener el mapa `al_*` / `12091*` verificado en DEV y reconfirmar metadatos al abrir sesión autorizada (`KB-Q04`).
- **[KB-C04](../../../knowledge/CONFLICTS.md#kb-c04) (Backlog V1.1 vs Plan Excel):** EPIC 01 suma `20 h` en Backlog V1.1 (6 historias) frente a actividades distribuidas en `0`, `A`, `D` y `E` del Excel; nunca sumar ambos presupuestos (`KB-Q02`).
- **[KB-C06](../../../knowledge/CONFLICTS.md#kb-c06) / `KB-Q05` (Seguridad efectiva y propiedad OrgOwned):** confirmar rol base acompañante (`Basic User`), alcance de lectura `Local`/`Global` por perfil y protección de `al_internalnotes` (Column Security Profile) mediante pruebas multi-identidad (`US-07.1`).
- **[KB-C08](../../../knowledge/CONFLICTS.md#kb-c08) (`CaseFlow` vs `CaseFlow_Core`):** usar la solución no administrada real `CaseFlow` sin renombrarla ni fragmentarla prematuramente.
- **[KB-C09](../../../knowledge/CONFLICTS.md#kb-c09) (Operaciones controladas vs CRUD directo):** prohibir que comandos o formularios de la MDA escriban directamente en `al_requeststatus`, `al_assignment`, `al_review` o `al_resolution` eludiendo EPIC 04.
- **`KB-Q06` (`al_workitemtype` y `al_licensedetails`):** ambos son `[NO EXISTE EN DEV / PENDIENTE]`; se dejan como puntos de extensión documentados sin inventar campos ni categorías.
- **`KB-Q08` / `DP-11` (Política de cierre y publicación de resolución):** `US-01.5` respeta `al_ispublished`/`al_publishedon` (`G0-03`) y mantiene el comando de cierre alineado a la decisión final de `DP-11`.

---

## 6. Checklist maestro de seguimiento de EPIC 01

> Ningún checkbox debe marcarse sin evidencia verificable registrada en `EVIDENCE_TEMPLATE.md` y aprobación humana explícita.

- [ ] **US-01.1 — Crear Model-driven App y Sitemap:** Spec aprobada · MDA `CaseFlow Back Office` + Sitemap (`Requests`, `Technical Work`, `Administration`) en `CaseFlow` · 12 formularios y 36 vistas vinculados sin duplicación · Roles + rol base validados · `US-01.1/CA-01..CA-03` y negativos con evidencia real.
- [ ] **US-01.2 — Consultar y revisar expedientes:** Spec aprobada · Bandejas personales/equipo verificadas · `CaseFlow Request Main` (6 pestañas, 6 subgrids, solo lectura/UX) · Comando `Iniciar revisión` integrado con `al_TransitionRequestStatus` (`US-04.1`) · `US-01.2/CA-01..CA-03` y negativos con evidencia real.
- [ ] **US-01.3 — Asignar trabajos técnicos:** Spec aprobada · Diálogo controlado de creación/asignación (XOR usuario/equipo, prioridad, vencimiento, reasignación `RF-15`) · Integración atómica con `US-04.3` (`al_AssignCaseWork`) · Refresco de subgrids · `US-01.3/CA-01..CA-03` y negativos con evidencia real.
- [ ] **US-01.4 — Revisar informes técnicos:** Spec aprobada · Bandeja `CaseFlow - Work Items Awaiting Review` y `Returned` · Comandos `Aceptar informe` y `Devolver informe` (motivo obligatorio) integrados con `US-04.4` (`al_ReviewWorkReport`) · Bloqueo sobre `Draft` e historial visible · `US-01.4/CA-01..CA-03` y negativos con evidencia real.
- [ ] **US-01.5 — Resolver expedientes:** Spec aprobada · Bandeja `Pending Final Decision` · Diálogo de resolución con separación visual `al_publicmessage` vs `al_internalnotes` · Integración con `al_PublishResolution` (`US-04.5`) y comando de cierre (`DP-11`/`KB-Q08`) · `US-01.5/CA-01..CA-03` y negativos con evidencia real.
- [ ] **US-01.6 — Administrar tipos y reglas:** Spec aprobada · Área `Administration` restringida a `CaseFlow - Administrator` · Validación UX + `US-04.2` (`al_code`, vigencias, XOR `al_targetuserid`/`al_targetteamid`, inactivación segura) · Prueba con segundo tipo de solicitud (`RF-33`, `RF-34`, `CA-28`) · `US-01.6/CA-01..CA-03` y negativos con evidencia real.
