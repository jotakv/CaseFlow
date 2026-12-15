# Prompt 04 — US-04.4: Envío y revisión de informes (`al_SubmitWorkReport` y `al_ReviewWorkReport`)

> **Estado:** BORRADOR SDD (`2026-12-15`) · **Aviso de gobernanza:** este prompt es una guía operativa reutilizable; leerlo **no** autoriza cambios remotos ni despliegues en Dataverse. Toda operación sobre entornos externos exige autorización explícita en la sesión activa ([WORKFLOW](../../WORKFLOW.md), [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) Sec. 18.9).

- **Historia:** Como responsable técnico quiero controlar el ciclo de informes y revisiones ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-044--envío-y-revisión-de-informes)).
- **Spec viva:** [US-04.4-spec.md](../specs/US-04.4-spec.md) · **Guía EPIC 04:** [README](../README.md)
- **Responsable:** Kevin (revisión cruzada propuesta: María) · **Prioridad:** `P0` · **Estimación:** `5 h` · **Sprint:** `2`
- **Dependencias:** `US-04.1`, `US-04.2`, `US-04.3`, `US-04.6` (+ coordinación con `G0-02` `al_eventtype = 120910005` para E2E con [`US-05.3`](../../epic-05/specs/US-05.3-spec.md)).
- **Subtareas:** `US-04.4.T01` (envío y versionado), `US-04.4.T02` (aceptación y devolución), `US-04.4.T03` (proteger informes enviados y validar estado de `al_workitem`), más `KB-US-04.4-R01` (confirmar contrato `al_ReviewWorkReport` y `G0-02`).
- **Criterios de aceptación:** `US-04.4/CA-01`, `US-04.4/CA-02`, `US-04.4/CA-03` y negativos/multi-tarea `US-04.4/T-NEG-01..05`.
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE](../../templates/SPEC_TEMPLATE.md) · [PLAN_TEMPLATE](../../templates/PLAN_TEMPLATE.md) · [TASKS_TEMPLATE](../../templates/TASKS_TEMPLATE.md) · [EVIDENCE_TEMPLATE](../../templates/EVIDENCE_TEMPLATE.md) · [HANDOFF_TEMPLATE](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery y cierre de contratos (`US-04.4-spec.md`)

```text
Actúa como Arquitecto Senior de Dataverse Plug-ins siguiendo Spec-Driven Development (SDD).
NO escribas código ni modifiques Dataverse todavía.
NO copies secretos, correos reales, URLs reales de entorno ni GUIDs privados.

CONTEXTO MÍNIMO A LEER
- docs/sdd/epic-04/README.md
- docs/sdd/epic-04/specs/US-04.4-spec.md
- docs/sdd/epic-04/specs/US-04.2-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.1–2.4 G0-02, Sec. 3 G0-04)
- docs/sdd/epic-05/specs/US-05.3-spec.md (Sec. 3 y Sec. 4 — trigger sobre al_workreport)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 6.3, 7.3, 8, 10.7–10.9, 10.22, 10.25–10.26, 21.1 DP-07)
- docs/sdd/templates/SPEC_TEMPLATE.md

OBJETIVO
Audita y refina `docs/sdd/epic-04/specs/US-04.4-spec.md` (manteniendo `Estado: BORRADOR` hasta aprobación humana) para cerrar:
1. Contrato congelado `al_SubmitWorkReport` (`G0-04`): `WorkReportId`, `ClientOperationId`, `CorrelationId` -> `Success`, `WorkReportId`, `VersionNumber`, `WasDuplicate`; verificación de mínimos conocidos (`al_result`, `al_summary`, `al_findings`, separando campos pendientes de `DP-07`) y Alternate Key `al_wr_item_ver_key`.
2. Contrato propuesto `al_ReviewWorkReport` (`[PROPUESTA]`): validar parámetros de entrada/salida con Kevin y María para consumo desde MDA (`US-01.4`), incluyendo `Comments` obligatorios, `ReturnReason` obligatorio cuando `ReviewDecision = 120910001 (Returned for Correction)` (`RN-13`) y segregación estricta (`InitiatingUserId != al_authoruserid`, `RN-21`).
3. Política de versionado e inmutabilidad (`RN-12`):
   - Cadena `al_supersedesreportid` en el mismo `al_workitemid`, versión estrictamente creciente, sin autorreferencias ni ciclos.
   - Al enviar `v2`, `v1` pasa a `Superseded (120910003)` sin alterar su contenido, autoría ni `al_submittedon`.
4. Política de agregación multi-tarea (`al_workitem` -> `al_request`):
   - No avanzar `al_request` a `Work Completed (120910007)` ni a `Pending Final Decision (120910009)` si quedan `al_workitem` obligatorios (no cancelados) pendientes.
   - Definir comportamiento conservador para tareas con `al_requiresreview = false` y expedientes cuyas tareas fueron canceladas.
5. Coordinación con `G0-02`: confirmar si `al_communicationlog.al_eventtype` ya tiene `120910005 = WorkReportSubmitted` y `120910006 = AutomationFailed` antes de las pruebas E2E con `US-05.3`.

Detente y presenta la revisión para Gate humano 1.
```

> **Gate humano 1:** Kevin y María aprueban `US-04.4-spec.md`, confirman el contrato de `al_ReviewWorkReport` y la política multi-tarea antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y descomposición de tareas

```text
Actúa como Arquitecto de Dataverse Plug-ins siguiendo SDD.
NO modifiques código ni Dataverse todavía.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-04/specs/US-04.4-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Redacta el Plan técnico siguiendo `PLAN_TEMPLATE.md`:
   - `Domain/WorkReportPolicy.cs`: validación de mínimos (`al_result`, `al_summary`, `al_findings`), integridad de cadena `al_supersedesreportid` (detección de ciclos y validación de mismo `al_workitemid`), y evaluador de agregación multi-tarea (`WorkItemAggregationPolicy`).
   - `Services/WorkReportService.cs`: `SubmitAsync/ExecuteSubmit` (idempotencia por `ClientOperationId`, transición `Draft -> Submitted`, actualización de `v(n-1) -> Superseded`, actualización de `al_workitem` y avance condicional de `al_request` + `al_statushistory`) y `ExecuteReview` (creación inmutable de `al_review`, segregación `RN-21`, aceptación o devolución con motivo `RN-13` y avance condicional de `al_request` + `al_statushistory`).
   - `CustomApis/SubmitWorkReportPlugin.cs` y `CustomApis/ReviewWorkReportPlugin.cs` + refuerzo en los plugins de `US-04.2` para inmutabilidad de `al_workreport` y `al_review`.
   - (Opcional si se incluye en este incremento) cambio aditivo `G0-02` (`120910005`/`120910006` en `al_communicationlog.al_eventtype`) en `schemas/caseflow.yaml`.
   - Manifiesto de registro de ambas Custom APIs en `CaseFlow`.
2. Descompone tareas siguiendo `TASKS_TEMPLATE.md` conservando `US-04.4.T01`, `US-04.4.T02`, `US-04.4.T03` y `KB-US-04.4-R01`.

Detente para Gate humano 2.
```

> **Gate humano 2:** Aprobar arquitectura de versionado, agregación multi-tarea y manifiesto de registro antes de codificar.

---

## Fase 3 — Implementación en bucle acotado y pruebas unitarias

```text
Implementa ÚNICAMENTE el plan aprobado de `US-04.4` en `CaseFlow.Plugins` y `CaseFlow.Plugins.Tests` (y el cambio aditivo `G0-02` en `schemas/caseflow.yaml` solo si quedó aprobado en Fase 2).
NO despliegues en DEV todavía. Cero secretos, cero URLs privadas, cero GUIDs de entorno.

REGLAS DE IMPLEMENTACIÓN
1. Implementa `al_SubmitWorkReport` respetando exactamente los parámetros congelados en `G0-04`, validando asignación `Technician` activa, `al_workitemstatus = In Progress`, mínimos conocidos y cadena de versiones.
2. Implementa `al_ReviewWorkReport` exigiendo rol `Reviewer`/`Officer`, bloqueando auto-aceptación del técnico autor (`RN-21`), exigiendo `ReturnReason` en devoluciones (`RN-13`) y conservando intacto el informe revisado (`RN-12`).
3. Asegura que el avance global de `al_request` respeta la agregación multi-tarea (cero avances prematuros si quedan tareas pendientes).
4. Escribe pruebas unitarias completas cubriendo `US-04.4/CA-01`, `CA-02`, `CA-03` y `T-NEG-01..05` (mínimos incompletos, edición de informe `Submitted`, auto-aceptación por técnico, devolución sin motivo, 2 tareas con solo 1 aceptada, reintento con `ClientOperationId` y ciclo en `al_supersedesreportid`).

Ejecuta build y suite unitaria y entrega reporte para Gate humano 3.
```

> **Gate humano 3:** Revisar diff, resultados unitarios 100% PASS y manifiesto de registro antes de desplegar en DEV.

---

## Fase 4 — Despliegue en DEV, pruebas reales/multi-tarea y sincronización

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para validar `US-04.4` en DEV.

PRERREQUISITO OBLIGATORIO
Ejecuta esta fase SOLO con autorización explícita de sesión en `{ENV_ALIAS}` (solución `CaseFlow`) y datos sintéticos.

SECUENCIA DE VALIDACIÓN EN DEV
1. Registrar `al_SubmitWorkReport` y `al_ReviewWorkReport` en `CaseFlow` (y aplicar `G0-02` si está autorizado en esta sesión).
2. Ejecutar pruebas reales con identidades sintéticas (`Technician`, `Reviewer`, `Officer`):
   - `US-04.4/CA-01`: envío válido de `v1` -> `al_workreport = Submitted (120910001)`, `al_workitem = Submitted (120910003)`, `al_request = Work Completed (120910007)` + `al_statushistory`.
   - `US-04.4/CA-02`: devolución con motivo -> `al_review` creado, `v1` intacto, `al_workitem = Returned`, `al_request = Returned to Technician`; reenvío de `v2` con `al_supersedesreportid = v1` -> `v1` pasa a `Superseded` sin alterar contenido y `v2` queda `Submitted`.
   - `US-04.4/CA-03`: aceptación de `v2` -> `al_review` `Accepted`, `al_workreport = Accepted`, `al_workitem = Accepted` (`al_completedon` UTC), `al_request = Pending Final Decision` + `al_statushistory`.
   - `US-04.4/T-NEG-01..05`: mínimos vacíos, bypass edición `v1` `Submitted`, auto-aceptación del Técnico A, devolución sin motivo, expediente con 2 tareas (solo 1 aceptada no avanza `al_request`) y reintento con `ClientOperationId` / carrera de versión `al_wr_item_ver_key`.
   - Coordinar con María prueba E2E con `US-05.3` una vez aplicado `G0-02` (`120910005`).
3. Registrar evidencias en `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, sincronizar `docs/sdd/epic-04/specs/US-04.4-spec.md` (4 dimensiones) y redactar `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate humano 4:** Revisión de evidencias por Kevin y validación cruzada con María (`US-05.3`).
