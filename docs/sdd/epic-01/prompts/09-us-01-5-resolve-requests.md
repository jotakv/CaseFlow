# Prompt 09 — US-01.5: Resolver expedientes (SDD AI-first)

> **Estado del prompt:** BORRADOR operativo SDD (2026-12-15). Este archivo es una guía estructurada; **no autoriza por sí mismo operaciones externas** sobre Dataverse, publicaciones ni pruebas remotas sin confirmación explícita en la sesión activa.
> **Navegación:** [Kit EPIC 01](../README.md) · [Spec US-01.5](../specs/US-01.5-spec.md) · [Backlog US-01.5](../../../CaseFlow_Product_Backlog_V1.1.md#us-015--resolver-expedientes) · [WORKFLOW](../../WORKFLOW.md)

- **Historia:** Como aprobador quiero aprobar o rechazar una solicitud para comunicar una decisión formal.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 4 h · **Sprint:** 2
- **Dependencias:** [US-04.5](../../epic-04/specs/US-04.5-spec.md) (`al_PublishResolution`), [US-04.1](../../epic-04/specs/US-04.1-spec.md) (`al_TransitionRequestStatus` para cierre), [US-01.1](../specs/US-01.1-spec.md) (MDA) · Cambio aditivo `G0-03` (`al_ispublished`/`al_publishedon`).
- **Subtareas del backlog:**
  - `US-01.5.T01` — Diseñar diálogo de resolución.
  - `US-01.5.T02` — Separar mensaje público y notas internas.
  - `US-01.5.T03` — Conectar comandos de decisión y cierre.
- **Criterios de aceptación:** `US-01.5/CA-01`, `US-01.5/CA-02`, `US-01.5/CA-03` (+ `US-01.5/T-POS-01` cierre `RF-28`, `T-NEG-01`, `T-NEG-02`, `T-CONC-01`).
- **RF / RN / ADR:** `RF-23`, `RF-24`, `RF-28`, `RN-14`, `RN-15`, `RN-16`, `RN-17`, `RN-18`, `RN-19`, `RN-21`, `RN-23`, `ADR-002`, `ADR-005`, `ADR-006`, `ADR-007`.
- **Conflictos / Preguntas:** [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01), [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04), [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06), [KB-C09](../../../../knowledge/CONFLICTS.md#kb-c09), [OPEN_QUESTIONS](../../../../knowledge/OPEN_QUESTIONS.md) (`KB-Q04`, `KB-Q05`, `KB-Q08` / `DP-11`).
- **Correspondencia de referencia en Plan Consolidado (propuesta, no 1:1, [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04)):** [Plan Consolidado](../../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md), Sec. 5 — `E.01`, `A.03`, `A.08` (**Núcleo MVP**).

---

## Fase 1 — Especificar y aclarar (`US-01.5-spec.md`, solo lectura, sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse ni crees Custom Pages o comandos todavía. Este prompt NO autoriza operaciones externas.

CONTEXTO A LEER (solo lo necesario)
- docs/sdd/epic-01/README.md
- docs/sdd/epic-01/specs/US-01.5-spec.md
- docs/sdd/epic-01/specs/US-01.2-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/CaseFlow_Product_Backlog_V1.1.md (secciones US-01.5, US-04.5, US-04.1)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 4.4–4.5, 5.2, 5.5, 6.3–6.4, 7.4, 8, 10.10, 10.26, 14.2, 21.1 DP-05/DP-11)
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md (`Requests Pending Final Decision`, `Current Resolutions`, `CaseFlow Resolution Main`, `sg_request_resolutions`)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (`CaseFlow - Approver` y protección de `al_internalnotes`)
- docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md (`al_AutoCloseOnResolutionNotification`)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.4 `G0-03` y Sec. 3 contrato `al_PublishResolution`)
- docs/sdd/epic-04/specs/US-04.5-spec.md y docs/sdd/epic-04/specs/US-04.1-spec.md
- knowledge/CONFLICTS.md (KB-C01, KB-C06, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05, KB-Q08)

OBJETIVO
Revisa y refina `docs/sdd/epic-01/specs/US-01.5-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md`:
1. Confirma el flujo desde `CaseFlow - Requests Pending Final Decision` (`120910009`) hasta el diálogo **"Registrar resolución"**, con decisión `Approved (120910000)` / `Rejected (120910001)`, `al_reason` obligatorio, separación visual inequívoca entre `al_publicmessage` (obligatorio, visible externamente) y `al_internalnotes` (opcional, restringido internamente), y vigencias `al_effectivefrom`/`al_effectiveto`.
2. Valida la alineación 1:1 con el contrato congelado `al_PublishResolution` (`US-04.5` / `G0-03` / `G0-04`): validación server-side de rol `CaseFlow - Approver` (`US-01.5/CA-01`), bloqueo si quedan `al_workitem` obligatorios no `Accepted (120910005)` (`US-01.5/CA-03`), unicidad de `al_iscurrent = true` y publicación `al_ispublished = true`/`al_publishedon`.
3. Confirma el contrato del comando **"Cerrar expediente"** (`Approved`/`Rejected` → `Closed 120910012` vía `al_TransitionRequestStatus`) y su alineación con `DP-11` / `KB-Q08` y `al_AutoCloseOnResolutionNotification = "no"`, garantizando que un error en `al_communicationlog` nunca revierte la resolución (`RN-18`).
4. Deja documentada la recomendación de Column Security Profile sobre `al_internalnotes` (`A.08`, `KB-C06`) y confirma que ninguna vista ni subgrid expone `al_internalnotes`.

REGLAS ESTRICTAS
- CERO secretos, CERO correos reales, CERO URLs reales ni GUIDs privados.
- Conserva `Estado: BORRADOR` y `Aprobación: no registrada`, con las 4 dimensiones separadas.
```

> **Gate Humano 1:** María y Kevin aprueban `US-01.5-spec.md`, revisan el estado de `DP-11` (`KB-Q08`) y confirman los contratos de `al_PublishResolution` y `al_TransitionRequestStatus`.

---

## Fase 2 — Plan técnico y tareas (`PLAN_TEMPLATE.md` y `TASKS_TEMPLATE.md`)

```text
Actúa como Ingeniero Senior de Microsoft Power Platform (Model-driven Apps, Custom Pages y Seguridad Dataverse) siguiendo SDD.
NO modifiques Dataverse todavía. Este prompt NO autoriza operaciones externas.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-01/specs/US-01.5-spec.md`
- Plantillas obligatorias: `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`
- Contratos backend: `docs/sdd/epic-04/specs/US-04.5-spec.md` y `docs/sdd/epic-04/specs/US-04.1-spec.md`

OBJETIVO
Elabora el Plan técnico (`PLAN_TEMPLATE.md`) y el desglose de tareas (`TASKS_TEMPLATE.md`) para `US-01.5`:
1. `KB-US-01.5-R01`: verificación de prerrequisitos en DEV (`G0-03` `al_ispublished`/`al_publishedon`, `al_PublishResolution`, `al_TransitionRequestStatus` y política `DP-11`/`KB-Q08`).
2. `US-01.5.T01`: diseño de la Custom Page modal (`al_ResolveRequestDialog`) abierta desde `CaseFlow Request Main` cuando `al_requeststatus == 120910009` (con precheck informativo UX de `al_workitem` pendientes y validación de `al_effectivefrom <= al_effectiveto`).
3. `US-01.5.T02`: diseño de la separación visual explícita en dos bloques diferenciados (*Public Applicant Communication* con `al_publicmessage` obligatorio + advertencia de exposición externa vs *Internal Notes Restricted* con `al_internalnotes` opcional), coherente con `CaseFlow Resolution Main`, y comprobación de exclusión de `al_internalnotes` en todas las vistas/subgrids.
4. `US-01.5.T03`: conexión del comando **"Registrar resolución"** a `al_PublishResolution` (`OperationKey` estable, anti-doble clic, refresco de `sg_request_resolutions` y bloqueo visual post-resolución `RN-15`) y del comando **"Cerrar expediente"** a `al_TransitionRequestStatus` (`TargetStatus = 120910012`), más ocultamiento UX de `+ New Resolution` libre en `sg_request_resolutions`.
5. Plan de pruebas completo (`CA-01..CA-03`, `T-POS-01`, `T-NEG-01`, `T-NEG-02`, `T-CONC-01`).

REGLAS ESTRICTAS
- Conserva IDs `US-01.5.T01..T03` y prefijo `KB-US-01.5-R01`.
- Prohibido escribir directamente en `al_resolution` o `al_requeststatus` desde cliente (`KB-C09`).
- Espera aprobación humana (Gate 2) antes de pasar a la Fase 3.
```

> **Gate Humano 2:** Revisa el diseño de separación público/interno, la protección por rol `Approver` y los criterios de bloqueo antes de autorizar Fase 3.

---

## Fase 3 — Implementación en bucle acotado (requiere autorización explícita de sesión)

```text
Implementa ÚNICAMENTE el plan aprobado en Gate 2 para `US-01.5` según `docs/sdd/epic-01/specs/US-01.5-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma autorización explícita del humano en esta sesión para modificar la solución `CaseFlow` en DEV `{ENV_ALIAS}` y verifica si `G0-03` y `al_PublishResolution` (`US-04.5`) están desplegados. Si faltan en DEV, entrega únicamente la parte UI/contrato local sin bypass CRUD y declara el bloqueo.

REGLAS DE IMPLEMENTACIÓN
1. Crea la Custom Page modal de resolución y los comandos Command Bar **"Registrar resolución"** y **"Cerrar expediente"** dentro de `CaseFlow` (nomenclatura técnica en inglés, prefijo `al_`, sin GUIDs ni `{ORG_URL}` hardcodeados).
2. Reutiliza sin duplicar `CaseFlow - Requests Pending Final Decision`, `CaseFlow - Current Resolutions`, `CaseFlow Resolution Main` y `sg_request_resolutions`. Verifica que `al_internalnotes` no se añade a ninguna vista ni subgrid.
3. Implementa la separación visual clara entre `al_publicmessage` (obligatorio) y `al_internalnotes` (opcional restringido), el bloqueo UX si faltan `al_reason`/`al_publicmessage` o si `al_effectivefrom > al_effectiveto`, y el precheck informativo de `al_workitem` no aceptados.
4. Conecta exclusivamente `al_PublishResolution` y `al_TransitionRequestStatus` (`TargetStatus = 120910012`) con `OperationKey` estable y manejo saneado de errores. Oculta `+ New` directo en `sg_request_resolutions`.
5. Al confirmar resolución, refresca `CaseFlow Request Main` mostrando la resolución vigente (`al_iscurrent = true`) y aplica el bloqueo UX de solo lectura (`RN-15`).
6. Detente antes de publicar/probar y presenta el inventario de componentes para aprobación humana (Gate 3).
```

> **Gate Humano 3:** Revisa la separación de `al_publicmessage`/`al_internalnotes`, la invocación exclusiva de Custom APIs y la ausencia de duplicados antes de autorizar publicación y Fase 4.

---

## Fase 4 — Validación, evidencias y sincronización (`EVIDENCE_TEMPLATE.md` y `HANDOFF_TEMPLATE.md`)

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para validar `US-01.5` con identidades sintéticas diferenciadas en DEV.

PRERREQUISITO
El humano ha autorizado la publicación y pruebas en DEV y `US-04.5` (`al_PublishResolution`) + `US-04.1` (`al_TransitionRequestStatus`) + `G0-03` están desplegados. Si falta alguno en DEV, marca los criterios dependientes como `bloqueado` (nunca `aprobado`).

SECUENCIA DE VALIDACIÓN OBLIGATORIA
1. **US-01.5/CA-01 (Solo aprobador autorizado resuelve):** prueba positiva de aprobación y rechazo con `CaseFlow - Approver` (con `al_reason`, `al_publicmessage` y `al_internalnotes`), y pruebas negativas con `CaseFlow - Officer`, `Technician`, `Reviewer` y `Administrator` sin rol aprobador confirmando rechazo server-side (`RN-14`, `RN-21`).
2. **US-01.5/CA-02 (Resolución vigente visible y separación público/interno):** verifica `al_iscurrent = true` (y `al_ispublished = true`) en `sg_request_resolutions` y `CaseFlow - Current Resolutions`, la separación visual en `CaseFlow Resolution Main`, la ausencia total de `al_internalnotes` en vistas/subgrids y el bloqueo de `CaseFlow Request Main` (`RN-15`).
3. **US-01.5/CA-03 (Bloqueo con trabajos obligatorios pendientes):** sobre expediente con un `al_workitem` obligatorio en estado distinto de `Accepted (120910005)`, intenta resolver con `CaseFlow - Approver` desde diálogo y vía API y demuestra bloqueo con `0` filas creadas en `al_resolution`.
4. **Cierre, validación negativa y concurrencia:** ejecuta `US-01.5/T-POS-01` (**"Cerrar expediente"** → `Closed 120910012` + `al_statushistory` + `Closed Requests`), `T-NEG-01` (`al_reason`/`al_publicmessage` vacíos o vigencia invertida), `T-NEG-02` (cierre sin resolución y edición post-resolución) y `T-CONC-01` (doble envío con igual `OperationKey`).
5. Registra evidencias saneadas con `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, sincroniza `docs/sdd/epic-01/specs/US-01.5-spec.md` (`Diseñado / Creado / Desplegado / Probado`) y emite `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate Humano 4:** Revisión de evidencias y aceptación formal por María con revisión cruzada de Kevin.
