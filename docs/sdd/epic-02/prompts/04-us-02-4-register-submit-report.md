# Prompt 04 — US-02.4: Registrar y enviar informe (SDD)

- **Historia:** Como técnico quiero guardar un borrador y enviar mi informe para revisión.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 4 h · **Sprint:** 2 ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-024--registrar-y-enviar-informe))
- **Dependencias:** [US-02.3](../specs/US-02.3-spec.md) (detalle y contexto), [US-04.4](../../epic-04/specs/US-04.4-spec.md) (`al_SubmitWorkReport` — `[ACORDADO]`, `[PENDIENTE DE DESPLEGAR EN DEV]`).
- **Spec viva:** [US-02.4-spec.md](../specs/US-02.4-spec.md) · **Guía EPIC 02:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-02.4.T01` — Crear formulario de informe.
  - `US-02.4.T02` — Validar campos y guardar borrador.
  - `US-02.4.T03` — Implementar envío online o solicitud pendiente de sincronización.
- **Criterios de aceptación:**
  - `US-02.4/CA-01` — El borrador puede editarse.
  - `US-02.4/CA-02` — El envío válido crea un informe revisable.
  - `US-02.4/CA-03` — Un informe enviado no puede alterarse libremente.
- **Reglas y contratos clave:** `RF-19`, `RF-20`, `RF-21`, `RN-11`, `RN-12`, `RN-19`, `ADR-007`, `DP-07`, `al_SubmitWorkReport`, `al_wr_item_ver_key`, [US-05.3-spec.md](../../epic-05/specs/US-05.3-spec.md).

> **Control de seguridad operativa:** este archivo es una guía SDD por fases. Leer estos prompts **NO autoriza** modificar la Canvas App, invocar APIs en DEV ni activar flujos de notificación sin autorización explícita de sesión. Cero secretos, cero correos reales, cero URLs reales (`{ORG_URL}`) ni GUIDs privados.

---

## Fase 1 — Descubrimiento y refinamiento de Spec (sin implementar ni modificar DEV)

```text
Actúa como arquitecto senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO escribas fórmulas en DEV ni modifiques Dataverse todavía.

CONTEXTO A LEER (conjunto mínimo)
- AGENTS.md
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-02/specs/US-02.4-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 `al_workreport`, `al_wr_item_ver_key`, Choices `al_reportstatus`/`al_workresult`; Sec. 3 contrato `al_SubmitWorkReport`)
- docs/sdd/epic-04/specs/US-04.4-spec.md
- docs/sdd/epic-05/specs/US-05.3-spec.md (confirmar que `Draft = 120910000` nunca dispara notificación)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3 `CaseFlow - Technician` sobre `al_workreport`)
- knowledge/CONFLICTS.md (KB-C01, KB-C02, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q01, KB-Q07)

OBJETIVO
Refina `docs/sdd/epic-02/specs/US-02.4-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md` asegurando alineación 100% exacta con el contrato `al_SubmitWorkReport` (`US-04.4`) y la barrera anti-borrador de `US-05.3`.

REQUISITOS QUE LA SPEC DEBE CERRAR SIN AMBIGÜEDAD
1. Esquema exacto de `al_workreport`:
   - Campos editables en `Draft (120910000)`: `al_result` (`al_workresult` `120910000..120910003`), `al_summary` (250), `al_findings` (4000), `al_recommendation` (4000).
   - Campos controlados: `al_name` (`ApplicationRequired`), `al_workitemid` (`ApplicationRequired`), `al_versionnumber` (`ApplicationRequired`, parte de `al_wr_item_ver_key`), `al_reportstatus`, `al_authoruserid`, `al_submittedon` (solo servidor), `al_supersedesreportid`, `al_clientoperationid` (GUID estable cliente para `RN-19`).
2. Validación de mínimos (`RN-11`) y `DP-07`:
   - Exigir `al_result`, `al_summary` y `al_findings` antes de enviar; señalar `DP-07` pendiente por si negocio amplía campos mínimos para licencias.
3. Versionado e inmutabilidad (`RN-12`, `US-02.4/CA-03`):
   - Modo solo lectura obligatorio para `Submitted (120910001)`, `Accepted (120910002)` y `Superseded (120910003)`, respaldado por bloqueo server-side (`US-04.2`/`US-04.4`).
   - Nueva versión `vN+1` enlazada vía `al_supersedesreportid` cuando el `al_workitem` está `Returned (120910004)`.
4. Doble ruta de envío (`US-02.4.T03`):
   - Online: guardar borrador + invocar `al_SubmitWorkReport(WorkReportId, ClientOperationId, CorrelationId)`.
   - Offline: NO invocar Custom API sin red (`US-02.5/CA-03`); guardar borrador con `al_clientoperationid` y marcar solicitud pendiente claramente etiquetada como no confirmada en servidor.

ENTREGA
Actualiza el borrador `US-02.4-spec.md` y lista cualquier ajuste de contrato a confirmar con Kevin antes de Fase 2.
```

> **Gate humano 1:** María y Kevin confirman el contrato exacto de `al_SubmitWorkReport`, el manejo de `al_clientoperationid` y la política de versionado antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y desglose de tareas

```text
Actúa como arquitecto técnico de Power Apps / Dataverse siguiendo `docs/sdd/WORKFLOW.md`.
NO modifiques la aplicación ni Dataverse todavía.

ENTRADAS
- Spec revisada: `docs/sdd/epic-02/specs/US-02.4-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Elabora el Plan técnico (`PLAN_TEMPLATE.md`) para la pantalla de informe técnico (`scrWorkReport` o convención en inglés en `CaseFlow`):
   - Lógica de resolución de informe activo (abrir borrador `Draft` existente, mostrar solo lectura si `Submitted`/`Accepted`, o habilitar creación de `vN+1` con `al_supersedesreportid` si `Returned`).
   - Formulario con validación visual por campo (`RN-11`), contador de caracteres de `al_summary` (máx. 250) y prevención de doble clic durante el envío.
   - Integración online con `al_SubmitWorkReport` pasando `WorkReportId`, `ClientOperationId` (persistido previamente en `al_clientoperationid`) y `CorrelationId`.
   - Rama offline coherente con `US-02.5` y `US-02.6` (sin simular confirmación de servidor).
   - Historial solo lectura de versiones anteriores del `al_workitem`.
2. Elabora las Tareas (`TASKS_TEMPLATE.md`) conservando `US-02.4.T01`, `US-02.4.T02`, `US-02.4.T03` y `KB-US-02.4-R01`.

REGLAS
- Nunca escribir `al_reportstatus = 120910001 (Submitted)` ni `al_submittedon` directamente con `Patch` desde Canvas App; esa transición pertenece exclusivamente a `al_SubmitWorkReport` (`ADR-007`).
- Cero secretos, cero correos reales ni URLs/GUIDs privados.
```

> **Gate humano 2:** María aprueba el Plan técnico y autoriza explícitamente el alcance de trabajo en DEV (`CaseFlow`) para Fase 3.

---

## Fase 3 — Implementación en bucle acotado

```text
Implementa ÚNICAMENTE el plan aprobado para `US-02.4` según `docs/sdd/epic-02/specs/US-02.4-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma autorización explícita en esta sesión para editar la Canvas App de `CaseFlow` en DEV. Si no existe autorización, DETENTE sin modificar entornos remotos.

REGLAS DE IMPLEMENTACIÓN
1. Implementa el formulario de `al_workreport` y su historial de versiones en la solución `CaseFlow`:
   - Guardar borrador: crea/actualiza fila en `al_workreport` con `al_reportstatus = Draft (120910000)`, `al_name`, `al_workitemid`, `al_versionnumber`, `al_authoruserid`, `al_supersedesreportid` (si aplica) y `al_clientoperationid` estable.
   - Enviar online: valida campos mínimos (`RN-11`), guarda borrador e invoca `al_SubmitWorkReport`. Si `al_SubmitWorkReport` aún no está desplegada en DEV, NO sustituir con mutación directa a `Submitted`; dejar el punto de integración preparado y registrar el bloqueo de Fase 4.
   - Enviar offline: si `!Connection.Connected`, guarda borrador con `al_clientoperationid`, registra intención pendiente de sincronización y muestra banner explícito de *"Pendiente de sincronizar y confirmar en servidor"*.
   - Modo solo lectura estricto para cualquier informe con `al_reportstatus <> Draft (120910000)`.
2. Verifica App Checker (0 errores críticos) y ausencia de secretos/IDs de entorno hardcodeados.

Detente y presenta el resultado técnico antes de ejecutar la validación E2E de Fase 4.
```

> **Gate humano 3:** María revisa fórmulas Power Fx, confirmación de no mutación directa de `al_reportstatus = Submitted` y disponibilidad en DEV de `al_SubmitWorkReport` (`US-04.4`) antes de Fase 4.

---

## Fase 4 — Validación, evidencias reales y sincronización de Spec

```text
Actúa como QA y arquitecto revisor para cerrar `US-02.4` con evidencia real en DEV.

PRERREQUISITO E2E
Para cerrar `US-02.4/CA-02` y `CA-03` como `Aprobado` es obligatorio que `al_SubmitWorkReport` y los plugins de inmutabilidad (`US-04.2` + `US-04.4`) estén desplegados en DEV. Si aún no lo están, marca esos criterios como `Bloqueado por despliegue US-04.4` (jamás aprobar con mocks).

SECUENCIA DE VALIDACIÓN (datos sintéticos)
1. **US-02.4/CA-01 (Borrador editable sin aviso):** Crear borrador, guardar, reabrir, editar y volver a guardar → verificar `al_reportstatus = 120910000 (Draft)` y `0` notificaciones enviadas en `US-05.3` / `al_communicationlog`.
2. **US-02.4/T-NEG-01 (Campos mínimos `RN-11`):** Intentar enviar borrador sin `al_result`, `al_summary` o `al_findings` → comprobar bloqueo en UX y rechazo en `al_SubmitWorkReport`.
3. **US-02.4/CA-02 (Envío válido):** Completar campos mínimos y enviar online → verificar `al_reportstatus = 120910001`, `al_submittedon` poblado, `al_workitemstatus = 120910003`, `al_requeststatus = 120910007` y visibilidad en bandeja de revisión (`US-01.4`).
4. **US-02.4/CA-03 (Inmutabilidad `RN-12`):** Verificar modo solo lectura en Canvas App e intentar `PATCH` directo por Web API con el token de `Tech A` sobre el informe `Submitted` → confirmar rechazo server-side.
5. **US-02.4/T-VER-01 (Corrección tras devolución):** Tras devolución de `v1`, crear y enviar `v2` → confirmar `al_versionnumber = 2`, `al_supersedesreportid = v1` y `v1` intacto.
6. **US-02.4/T-CONC-01 (Idempotencia `RN-19`):** Reenviar con mismo `al_clientoperationid` → confirmar `WasDuplicate = true` sin duplicar registro.

CIERRE DOCUMENTAL
1. Registra evidencias en `docs/sdd/epic-02/evidences/US-02.4-evidence.md` (`docs/sdd/templates/EVIDENCE_TEMPLATE.md`).
2. Sincroniza las 4 dimensiones (`Diseñado / Creado / Desplegado / Probado`) en `docs/sdd/epic-02/specs/US-02.4-spec.md`.
3. Redacta continuidad con `docs/sdd/templates/HANDOFF_TEMPLATE.md` hacia `US-02.5`.
4. Si está autorizado localmente, ejecuta `python -X utf8 scripts/validate_knowledge.py` y adjunta el resultado.
```

> **Gate humano 4:** María y Kevin revisan las evidencias de envío, inmutabilidad y versionado y confirman el cierre o bloqueos pendientes de `US-02.4`.
