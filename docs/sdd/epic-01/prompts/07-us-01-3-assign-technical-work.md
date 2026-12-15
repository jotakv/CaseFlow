# Prompt 07 — US-01.3: Asignar trabajos técnicos (SDD AI-first)

> **Estado del prompt:** BORRADOR operativo SDD (2026-12-15). Este archivo es una guía estructurada; **no autoriza por sí mismo operaciones externas** sobre Dataverse, publicaciones ni pruebas remotas sin confirmación explícita en la sesión activa.
> **Navegación:** [Kit EPIC 01](../README.md) · [Spec US-01.3](../specs/US-01.3-spec.md) · [Backlog US-01.3](../../../CaseFlow_Product_Backlog_V1.1.md#us-013--asignar-trabajos-técnicos) · [WORKFLOW](../../WORKFLOW.md)

- **Historia:** Como funcionario quiero asignar un trabajo a un técnico para tramitar el expediente.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 4 h · **Sprint:** 2
- **Dependencias:** [US-01.2](../specs/US-01.2-spec.md), [US-04.3](../../epic-04/specs/US-04.3-spec.md) (`al_AssignCaseWork` y operación atómica de creación+asignación) · Extensión futura: [US-04.8](../../epic-04/specs/US-04.8-spec.md) (`al_workitem.al_workitemtype` `[NO EXISTE EN DEV / PENDIENTE]`).
- **Subtareas del backlog:**
  - `US-01.3.T01` — Diseñar diálogo de asignación.
  - `US-01.3.T02` — Seleccionar técnico y descripción.
  - `US-01.3.T03` — Invocar operación controlada y refrescar formulario.
- **Criterios de aceptación:** `US-01.3/CA-01`, `US-01.3/CA-02`, `US-01.3/CA-03` (+ `US-01.3/T-POS-01` reasignación `RF-15`, `T-SEC-01`, `T-NEG-01`, `T-CONC-01`).
- **RF / RN / ADR:** `RF-14`, `RF-15`, `RN-08`, `RN-09`, `RN-17`, `RN-19`, `ADR-002`, `ADR-006`, `ADR-007`.
- **Conflictos / Preguntas:** [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01), [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04), [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06), [KB-C09](../../../../knowledge/CONFLICTS.md#kb-c09), [OPEN_QUESTIONS](../../../../knowledge/OPEN_QUESTIONS.md) (`KB-Q04`, `KB-Q06`).
- **Correspondencia de referencia en Plan Consolidado (propuesta, no 1:1, [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04)):** [Plan Consolidado](../../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md), Sec. 5 — `D.02`, `D.04`, `A.04` (**Núcleo MVP**).

---

## Fase 1 — Especificar y aclarar (`US-01.3-spec.md`, solo lectura, sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse ni crees Custom Pages o scripts todavía. Este prompt NO autoriza operaciones externas.

CONTEXTO A LEER (solo lo necesario)
- docs/sdd/epic-01/README.md
- docs/sdd/epic-01/specs/US-01.3-spec.md
- docs/sdd/epic-01/specs/US-01.2-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/CaseFlow_Product_Backlog_V1.1.md (secciones US-01.3, US-04.3, US-04.8)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 4.2, 5.2, 5.5, 6.3–6.4, 7.2, 8, 10.6–10.7, 10.26, 11.4, 14.2)
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (tablas `al_workitem` y `al_assignment`)
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md (subgrids `sg_request_workitems`, `sg_request_assignments`, `sg_workitem_assignments`)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 y 3 — contrato `al_AssignCaseWork`)
- docs/sdd/epic-04/specs/US-04.3-spec.md y docs/sdd/epic-04/specs/US-04.8-spec.md
- knowledge/CONFLICTS.md (KB-C01, KB-C06, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q06)

OBJETIVO
Revisa y refina `docs/sdd/epic-01/specs/US-01.3-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md` asegurando que no queden ambigüedades:
1. Confirma el contrato atómico con `US-04.3` (`US-01.3-D01`): cómo se crean `al_workitem` + `al_assignment` (`Technician 120910001`) + actualización de `al_workitem.ownerid` (sin sobrescribir `al_request.ownerid`) + transición de `al_requeststatus` (`Assigned to Technician 120910005`) en una única transacción de servidor para garantizar 0 cambios parciales (`US-01.3/CA-03`).
2. Confirma el flujo de reasignación (`RF-15`) con motivo `al_reason` obligatorio invocando `al_AssignCaseWork` sobre `al_workitem` existente (pasando asignación previa a `Superseded 120910002` con `al_endedon`).
3. Detalla los controles del diálogo (título, descripción, prioridad `120910000..120910003`, vencimiento `al_dueon`, `al_requiresreview`, `al_offlineeligible`, selector XOR de `systemuser` activo o `team`, y punto de extensión reservado para `al_workitemtype` `[NO EXISTE EN DEV / PENDIENTE]`).
4. Verifica el refresco de `sg_request_workitems`, `sg_request_assignments`, `sg_request_statushistory` y el saneamiento de errores (`INVALID_CANDIDATE`, `UNAUTHORIZED`, transitorios).

REGLAS ESTRICTAS
- CERO secretos, CERO correos reales, CERO URLs reales ni GUIDs privados.
- No inventes categorías de `al_workitemtype` (`KB-Q06`) ni habilites QuickCreate en tablas históricas/asignaciones.
- Conserva `Estado: BORRADOR` y `Aprobación: no registrada`, con las 4 dimensiones separadas.
```

> **Gate Humano 1:** María y Kevin confirman `US-01.3-D01` (contrato atómico creación+asignación en `US-04.3`), `DP-04` y aprueban `US-01.3-spec.md` antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y tareas (`PLAN_TEMPLATE.md` y `TASKS_TEMPLATE.md`)

```text
Actúa como Ingeniero Senior de Microsoft Power Platform (Model-driven Apps, Custom Pages y Dataverse APIs) siguiendo SDD.
NO modifiques Dataverse todavía. Este prompt NO autoriza operaciones externas.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-01/specs/US-01.3-spec.md`
- Plantillas obligatorias: `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`
- Contrato backend confirmado: `docs/sdd/epic-04/specs/US-04.3-spec.md`

OBJETIVO
Elabora el Plan técnico (`PLAN_TEMPLATE.md`) y el desglose de tareas (`TASKS_TEMPLATE.md`) para `US-01.3`:
1. `KB-US-01.3-R01`: verificación de compatibilidad exacta entre el diálogo y los parámetros de `US-04.3` (creación+asignación atómica y reasignación `RF-15`).
2. `US-01.3.T01`: diseño de la Custom Page modal (`al_AssignTechnicalWorkDialog`, nombres en inglés) abierta desde Command Bar vía `Xrm.Navigation.navigateTo` (`target: 2`), tanto en modo *Alta + Asignación* desde `CaseFlow Request Main` como en modo *Reasignación* desde `CaseFlow Work Item Main`.
3. `US-01.3.T02`: selector XOR de destinatario (`systemuser` filtrado a `isdisabled eq false` vs `team`), campos de tarea (`al_name`, `al_description`, `al_priority`, `al_dueon`, `al_requiresreview`, `al_offlineeligible`), `al_reason` obligatorio en reasignación, y marcador limpio para futura columna `al_workitemtype`.
4. `US-01.3.T03`: invocación de la operación controlada de `US-04.3` con `AssignmentKey` determinista, bloqueo de botón anti-doble clic, mapeo de errores saneados, cierre del diálogo y refresco inmediato de `CaseFlow Request Main` y subgrids (`sg_request_workitems`, `sg_request_assignments`, `sg_request_statushistory`). Ocultamiento UX de `+ New` libre en `sg_request_assignments`/`sg_workitem_assignments`.
5. Plan de pruebas positivo, negativo, seguridad, atomicidad y concurrencia (`CA-01..CA-03`, `T-POS-01`, `T-SEC-01`, `T-NEG-01`, `T-CONC-01`).

REGLAS ESTRICTAS
- Conserva IDs `US-01.3.T01..T03` y prefijo `KB-US-01.3-R01`.
- Prohibido proponer dos llamadas cliente separadas (`POST al_workitem` + `al_AssignCaseWork`) sin atomicidad garantizada (`US-01.3/CA-03`).
- Espera aprobación humana (Gate 2) antes de pasar a la Fase 3.
```

> **Gate Humano 2:** Revisa el plan de la Custom Page modal, el contrato atómico con `US-04.3` y los criterios de prueba antes de autorizar Fase 3.

---

## Fase 3 — Implementación en bucle acotado (requiere autorización explícita de sesión)

```text
Implementa ÚNICAMENTE el plan aprobado en Gate 2 para `US-01.3` según `docs/sdd/epic-01/specs/US-01.3-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma autorización explícita del humano en esta sesión para modificar la solución `CaseFlow` en DEV `{ENV_ALIAS}` y verifica si la operación de `US-04.3` ya existe en DEV. Si `US-04.3` no está desplegada aún, implementa solo la parte UI/contrato local sin bypass CRUD y declara el bloqueo de integración.

REGLAS DE IMPLEMENTACIÓN
1. Crea la Custom Page modal y el comando Command Bar dentro de la solución `CaseFlow` (nomenclatura técnica en inglés, prefijo `al_`, sin hardcodear GUIDs ni `{ORG_URL}`).
2. Incorpora la Custom Page a `CaseFlow Back Office` sin duplicar formularios ni vistas existentes.
3. Implementa la regla XOR en UX (radio/toggle *User* vs *Team* que limpia el selector opuesto), la obligatoriedad de descripción/título (y de `al_reason` en reasignación) y la generación de `AssignmentKey` estable por acción.
4. Conecta exclusivamente la operación atómica controlada de `US-04.3` (nunca escribas directamente `al_assignment`, `al_requeststatus` ni `al_request.ownerid`).
5. Al retornar `Success == true`, cierra el diálogo y refresca el formulario padre y sus subgrids `sg_request_workitems`, `sg_request_assignments` y `sg_request_statushistory`. Ante error, muestra mensaje saneado y mantén abierto el diálogo para corrección.
6. Detente antes de publicar/probar y presenta el resumen de componentes y reglas implementadas (Gate 3).
```

> **Gate Humano 3:** Verifica en revisión cruzada que no existen escrituras CRUD directas ni posibles cambios parciales antes de autorizar publicación y Fase 4.

---

## Fase 4 — Validación, evidencias y sincronización (`EVIDENCE_TEMPLATE.md` y `HANDOFF_TEMPLATE.md`)

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para validar `US-01.3` con datos sintéticos en DEV.

PRERREQUISITO
El humano ha autorizado la publicación y pruebas en DEV y `US-04.3` está desplegada en DEV. Si `US-04.3` no está desplegada, marca los criterios dependientes como `bloqueado` (nunca `aprobado` con mocks).

SECUENCIA DE VALIDACIÓN OBLIGATORIA
1. **US-01.3/CA-01 (Alta y asignación válida):** con `CaseFlow - Officer` sobre expediente en `In Review (120910003)` con `al_requirestechnicalwork = true`, asigna un trabajo a un técnico activo (y prueba un segundo caso a un equipo `team`), verificando `al_workitem` `Assigned (120910001)`, `al_assignment` única `Active`, `al_workitem.ownerid` actualizado, `al_request.ownerid` intacto y `al_requeststatus = Assigned to Technician (120910005)` + `al_statushistory`.
2. **US-01.3/CA-02 (Refresco inmediato):** confirma que al cerrar el diálogo aparecen de inmediato la tarea con el técnico visible en `sg_request_workitems` y la asignación en `sg_request_assignments`.
3. **US-01.3/CA-03 (Asignación inválida sin cambios parciales):** fuerza asignación con usuario deshabilitado, XOR inválido o expediente en estado no elegible; confirma mensaje saneado y verifica por consulta antes/después que se crearon `0` filas en `al_workitem`, `al_assignment` y `al_statushistory`.
4. **US-01.3/T-POS-01 (Reasignación `RF-15`):** reasigna el trabajo a otro técnico activo con motivo obligatorio y verifica `al_assignment` previa `Superseded` con `al_endedon`, nueva `Active` con `al_reason` y `al_workitem.ownerid` actualizado.
5. **Seguridad, reglas y concurrencia:** ejecuta `US-01.3/T-SEC-01` (identidad sin permiso), `T-NEG-01` (`al_requirestechnicalwork = false`) y `T-CONC-01` (doble envío con mismo `AssignmentKey`).
6. Documenta resultados con `docs/sdd/templates/EVIDENCE_TEMPLATE.md` (sin secretos ni PII real), sincroniza `docs/sdd/epic-01/specs/US-01.3-spec.md` (`Diseñado / Creado / Desplegado / Probado`) y entrega `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate Humano 4:** Revisión de evidencias y aceptación formal por María con revisión cruzada de Kevin.
