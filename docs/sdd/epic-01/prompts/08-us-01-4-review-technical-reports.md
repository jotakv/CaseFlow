# Prompt 08 — US-01.4: Revisar informes técnicos (SDD AI-first)

> **Estado del prompt:** BORRADOR operativo SDD (2026-12-15). Este archivo es una guía estructurada; **no autoriza por sí mismo operaciones externas** sobre Dataverse, publicaciones ni ejecuciones remotas sin confirmación explícita en la sesión activa.
> **Navegación:** [Kit EPIC 01](../README.md) · [Spec US-01.4](../specs/US-01.4-spec.md) · [Backlog US-01.4](../../../CaseFlow_Product_Backlog_V1.1.md#us-014--revisar-informes-técnicos) · [WORKFLOW](../../WORKFLOW.md)

- **Historia:** Como revisor quiero aceptar o devolver informes para garantizar la calidad del trabajo.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 4 h · **Sprint:** 2
- **Dependencias:** [US-04.4](../../epic-04/specs/US-04.4-spec.md) (`al_ReviewWorkReport` y ciclo de informes/revisiones), [US-01.1](../specs/US-01.1-spec.md) (MDA y área `Technical Work`).
- **Subtareas del backlog:**
  - `US-01.4.T01` — Configurar bandeja de revisión.
  - `US-01.4.T02` — Crear comandos de aceptación y devolución.
  - `US-01.4.T03` — Mostrar motivo e historial.
- **Criterios de aceptación:** `US-01.4/CA-01`, `US-01.4/CA-02`, `US-01.4/CA-03` (+ `US-01.4/T-NEG-01`, `T-SEC-01`, `T-CONC-01`).
- **RF / RN / ADR:** `RF-20`, `RF-22`, `RN-11`, `RN-12`, `RN-13`, `RN-17`, `RN-19`, `RN-21`, `ADR-002`, `ADR-006`, `ADR-007`.
- **Conflictos / Preguntas:** [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01), [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04), [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06), [KB-C09](../../../../knowledge/CONFLICTS.md#kb-c09), [OPEN_QUESTIONS](../../../../knowledge/OPEN_QUESTIONS.md) (`KB-Q04`, `KB-Q05`).
- **Correspondencia de referencia en Plan Consolidado (propuesta, no 1:1, [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04)):** [Plan Consolidado](../../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md), Sec. 5 — `D.03`, `A.03`, `A.04` (**Núcleo MVP**).

---

## Fase 1 — Especificar y aclarar (`US-01.4-spec.md`, solo lectura, sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse ni crees comandos o diálogos todavía. Este prompt NO autoriza operaciones externas.

CONTEXTO A LEER (solo lo necesario)
- docs/sdd/epic-01/README.md
- docs/sdd/epic-01/specs/US-01.4-spec.md
- docs/sdd/epic-01/specs/US-01.1-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/CaseFlow_Product_Backlog_V1.1.md (secciones US-01.4, US-04.4)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 4.2, 5.2, 5.5, 6.3–6.4, 7.3, 8, 10.7–10.9, 14.2)
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md (bandejas `Work Items Awaiting Review` y `Returned Work Items`, formularios `Work Item`/`Work Report`/`Review` y subgrids `sg_workitem_reports`, `sg_workreport_reviews`)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (rol `CaseFlow - Reviewer` y lectura de `al_review` por `CaseFlow - Technician`)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 y 3 — Choices `12091*` y referencia `al_ReviewWorkReport`)
- docs/sdd/epic-04/specs/US-04.4-spec.md
- knowledge/CONFLICTS.md (KB-C01, KB-C06, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05)

OBJETIVO
Revisa y refina `docs/sdd/epic-01/specs/US-01.4-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md`:
1. Confirma la reutilización sin duplicación de `CaseFlow - Work Items Awaiting Review` (`distinct="true"`, `al_workitemstatus = 120910003` + `inner join` a `al_workreport` `al_reportstatus = 120910001`), `CaseFlow - Returned Work Items` (`120910004`), `CaseFlow Work Item Main`, `CaseFlow Work Report Main` y `CaseFlow Review Main`.
2. Cierra con `US-04.4-spec.md` la firma exacta de `al_ReviewWorkReport` (`US-01.4-D01`) y la matriz exacta de roles autorizados (`US-01.4-D02`: `CaseFlow - Reviewer` vs `CaseFlow - Officer`).
3. Verifica las reglas estrictas de bloqueo: imposibilidad total (UX + servidor) de revisar un informe en `Draft (120910000)`, `Accepted (120910002)` o `Superseded (120910003)` (`US-01.4/CA-03`), obligatoriedad de `al_returnreason` al devolver (`RN-13`), inmutabilidad del informe revisado (`RN-12`) y visibilidad del motivo e historial de versiones para el técnico (`US-01.4/CA-02`).
4. Conserva la nota de seguridad sobre reducir `Write: Local` de `CaseFlow - Reviewer` en `al_workitem`/`al_workreport` una vez desplegada `al_ReviewWorkReport` (`KB-C06`).

REGLAS ESTRICTAS
- CERO secretos, CERO correos reales, CERO URLs reales ni GUIDs privados.
- No incluyas `al_workitemhistory` ni `al_workitem.al_workitemtype` (`[NO EXISTE EN DEV / PENDIENTE]`).
- Conserva `Estado: BORRADOR` y `Aprobación: no registrada`, con las 4 dimensiones separadas.
```

> **Gate Humano 1:** María aprueba `US-01.4-spec.md` y congela con Kevin el contrato de `al_ReviewWorkReport` (`US-01.4-D01`) y la autoridad de revisión (`US-01.4-D02`).

---

## Fase 2 — Plan técnico y tareas (`PLAN_TEMPLATE.md` y `TASKS_TEMPLATE.md`)

```text
Actúa como Ingeniero Senior de Microsoft Power Platform (Model-driven Apps, Command Bar y Custom Pages) siguiendo SDD.
NO modifiques Dataverse todavía. Este prompt NO autoriza operaciones externas.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-01/specs/US-01.4-spec.md`
- Plantillas obligatorias: `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`
- Contrato backend congelado: `docs/sdd/epic-04/specs/US-04.4-spec.md`

OBJETIVO
Elabora el Plan técnico (`PLAN_TEMPLATE.md`) y el desglose de tareas (`TASKS_TEMPLATE.md`) para `US-01.4`:
1. `KB-US-01.4-R01`: comprobación de contrato `al_ReviewWorkReport` y visibilidad de `al_review.al_returnreason` para la identidad `CaseFlow - Technician`.
2. `US-01.4.T01`: configuración en `CaseFlow Back Office` (área `Technical Work`) de `CaseFlow - Work Items Awaiting Review` como vista por defecto del revisor y `CaseFlow - Returned Work Items` como vista de seguimiento, sin duplicar vistas.
3. `US-01.4.T02`: diseño de los comandos Command Bar **"Aceptar informe"** (`ReviewDecision = 120910000`) y **"Devolver informe"** (`ReviewDecision = 120910001`) en `CaseFlow Work Report Main` (habilitados solo cuando `al_reportstatus == 120910001`), con diálogo modal controlado (comentarios obligatorios; `al_returnreason` obligatorio en devolución), invocación a `al_ReviewWorkReport` con `OperationKey` idempotente, anti-doble clic y refresco de formulario/subgrid.
4. `US-01.4.T03`: verificación de solo lectura en `CaseFlow Work Report Main` y `CaseFlow Review Main`, ocultamiento UX de `+ New Review` libre en `sg_workreport_reviews` y presentación clara de la cadena de versiones (`al_versionnumber`, `al_supersedesreportid`) y `al_returnreason` en `sg_workitem_reports` / `sg_workreport_reviews`.
5. Plan de pruebas positivo, negativo, seguridad y concurrencia (`CA-01..CA-03`, `T-NEG-01`, `T-SEC-01`, `T-CONC-01`).

REGLAS ESTRICTAS
- Conserva IDs `US-01.4.T01..T03` y prefijo `KB-US-01.4-R01`.
- Prohibido implementar escritura directa en `al_review`, `al_workreport` o `al_workitem` desde cliente (`KB-C09`).
- Espera aprobación humana (Gate 2) antes de pasar a la Fase 3.
```

> **Gate Humano 2:** Revisa el plan de comandos/diálogo de revisión, confirma 0 bypass CRUD y autoriza Fase 3.

---

## Fase 3 — Implementación en bucle acotado (requiere autorización explícita de sesión)

```text
Implementa ÚNICAMENTE el plan aprobado en Gate 2 para `US-01.4` según `docs/sdd/epic-01/specs/US-01.4-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma autorización explícita del humano en esta sesión para modificar la solución `CaseFlow` en DEV `{ENV_ALIAS}` y verifica si `al_ReviewWorkReport` (`US-04.4`) está desplegada en DEV. Si aún no está desplegada, implementa solo la parte UI/contrato local sin bypass CRUD y declara el bloqueo de pruebas E2E.

REGLAS DE IMPLEMENTACIÓN
1. Reutiliza sin duplicar `CaseFlow - Work Items Awaiting Review`, `CaseFlow - Returned Work Items`, `CaseFlow Work Item Main`, `CaseFlow Work Report Main`, `CaseFlow Review Main` y los subgrids `sg_workitem_reports` y `sg_workreport_reviews`.
2. Mantén todos los campos de `CaseFlow Work Report Main` y `CaseFlow Review Main` en solo lectura; oculta `+ New` directo en `sg_workreport_reviews` como mejora UX.
3. Crea los comandos **"Aceptar informe"** y **"Devolver informe"** y su diálogo modal dentro de la solución `CaseFlow` (nomenclatura técnica en inglés con prefijo `al_`, sin GUIDs ni `{ORG_URL}` hardcodeados).
4. Bloquea UX de ambos comandos cuando `al_reportstatus != 120910001 (Submitted)` (especialmente `Draft 120910000`, `Accepted 120910002`, `Superseded 120910003`) y exige `al_returnreason` no vacío antes de permitir confirmar una devolución.
5. Invoca exclusivamente `al_ReviewWorkReport` con `OperationKey` estable, deshabilita el botón en vuelo, muestra mensajes saneados ante error y refresca formulario + `sg_workreport_reviews` tras éxito.
6. Detente antes de publicar/validar y presenta el inventario de cambios para aprobación humana (Gate 3).
```

> **Gate Humano 3:** Revisa los comandos, el diálogo de aceptación/devolución y la ausencia de mutaciones directas antes de autorizar publicación y Fase 4.

---

## Fase 4 — Validación, evidencias y sincronización (`EVIDENCE_TEMPLATE.md` y `HANDOFF_TEMPLATE.md`)

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para validar `US-01.4` con datos sintéticos en DEV.

PRERREQUISITO
El humano ha autorizado la publicación y pruebas en DEV y `al_ReviewWorkReport` (`US-04.4`) está desplegada en DEV. Si `US-04.4` aún no existe en DEV, valida solo `T01` (bandejas con datos sintéticos) y marca `CA-01`, `CA-02`, `CA-03` y negativos server-side como `bloqueado`.

SECUENCIA DE VALIDACIÓN OBLIGATORIA
1. **US-01.4/CA-01 (Aceptar informe):** sobre un informe sintético v1 en `Submitted (120910001)` visible en `CaseFlow - Work Items Awaiting Review`, ejecuta **"Aceptar informe"** con `CaseFlow - Reviewer` y verifica `al_review` (`Accepted 120910000`), `al_workreport` (`Accepted 120910002`), `al_workitem` (`Accepted 120910005`), transición coherente de `al_requeststatus` → `Pending Final Decision (120910009)` + `al_statushistory` y salida de la bandeja de espera.
2. **US-01.4/CA-02 (Devolver informe con motivo y visibilidad técnica):** intenta devolver sin `al_returnreason` (confirmando bloqueo), luego devuelve con motivo válido; verifica `al_review` (`Returned for Correction 120910001`), preservación intacta de v1 (`RN-12`), `al_workitem` en `Returned (120910004)` visible en `CaseFlow - Returned Work Items`, `al_requeststatus = Returned to Technician (120910008)`, y lectura efectiva de `al_returnreason` e historial con identidad sintética `CaseFlow - Technician`.
3. **US-01.4/CA-03 (Bloqueo sobre Draft):** con un `al_workreport` en `Draft (120910000)`, confirma exclusión de `Work Items Awaiting Review`, comandos deshabilitados en UI y rechazo server-side de `al_ReviewWorkReport`.
4. **Inmutabilidad, seguridad y concurrencia:** ejecuta `US-01.4/T-NEG-01` (revisión sobre `Accepted`/`Superseded` o edición de informe enviado), `T-SEC-01` (técnico intentando auto-aprobarse) y `T-CONC-01` (doble revisión simultánea sin duplicar `al_review`).
5. Registra evidencias saneadas con `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, sincroniza `docs/sdd/epic-01/specs/US-01.4-spec.md` (`Diseñado / Creado / Desplegado / Probado`) y emite `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate Humano 4:** Revisión de evidencias y aceptación formal por María con revisión cruzada de Kevin.
