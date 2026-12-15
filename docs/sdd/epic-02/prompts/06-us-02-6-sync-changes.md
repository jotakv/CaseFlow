# Prompt 06 — US-02.6: Sincronizar cambios (SDD)

- **Historia:** Como técnico quiero recuperar mis cambios al volver a tener conexión.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 5 h · **Sprint:** 3 ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-026--sincronizar-cambios))
- **Dependencias:** [US-02.5](../specs/US-02.5-spec.md) (perfil offline y trabajo sin red), [US-04.4](../../epic-04/specs/US-04.4-spec.md) (`al_SubmitWorkReport` idempotente — `[ACORDADO]`, `[PENDIENTE DE DESPLEGAR EN DEV]`). Entrada directa para [US-07.3](../../epic-07/specs/US-07.3-spec.md).
- **Spec viva:** [US-02.6-spec.md](../specs/US-02.6-spec.md) · **Guía EPIC 02:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-02.6.T01` — Mostrar estado de sincronización.
  - `US-02.6.T02` — Procesar solicitudes pendientes en servidor tras sincronizar.
  - `US-02.6.T03` — Diseñar recuperación de errores y conflictos.
- **Criterios de aceptación:**
  - `US-02.6/CA-01` — Un borrador offline llega a Dataverse al reconectar.
  - `US-02.6/CA-02` — El envío pendiente se procesa una sola vez.
  - `US-02.6/CA-03` — Un conflicto se informa sin pérdida silenciosa de datos.
- **Reglas y conflictos clave:** `RF-31`, `RF-32`, `RN-10`, `RN-11`, `RN-12`, `RN-19`, `RN-25`, `CA-27`, `al_clientoperationid`, `al_wr_item_ver_key`, [KB-C02](../../../../knowledge/CONFLICTS.md#kb-c02) / `KB-Q01`, `KB-Q07`.

> **Control de seguridad operativa:** este archivo es una guía SDD por fases. Leer estos prompts **NO autoriza** modificar la Canvas App, cambiar esquemas Dataverse ni activar flujos de sincronización en DEV sin autorización explícita de sesión y cierre previo de `KB-Q01`/`KB-Q07`. Cero secretos, cero correos reales, cero URLs reales (`{ORG_URL}`) ni GUIDs privados.

---

## Fase 1 — Descubrimiento y refinamiento de Spec (sin implementar ni modificar DEV)

```text
Actúa como arquitecto senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques la aplicación, flujos ni Dataverse todavía.

CONTEXTO A LEER (conjunto mínimo)
- AGENTS.md
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-02/specs/US-02.6-spec.md
- docs/sdd/epic-02/specs/US-02.5-spec.md
- docs/sdd/epic-02/specs/US-02.4-spec.md
- docs/sdd/epic-04/specs/US-04.4-spec.md
- docs/sdd/epic-07/specs/US-07.3-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 `al_workreport`, `al_clientoperationid`, `al_wr_item_ver_key`; Sec. 3 `al_SubmitWorkReport`)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 10.22 concurrencia, Sec. 13.2–13.5 máquina conceptual, Sec. 14.3, Sec. 15.6, Sec. 19.2 CA-27)
- knowledge/CONFLICTS.md (KB-C02, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q01, KB-Q07)

OBJETIVO
Refina `docs/sdd/epic-02/specs/US-02.6-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md` asegurando trazabilidad completa de UX de sincronización, idempotencia server-side y manejo de conflictos sin pérdida silenciosa (`RN-25`).

REQUISITOS QUE LA SPEC DEBE CERRAR SIN AMBIGÜEDAD
1. Modelo conceptual de estados UX (`US-02.6.T01`, Sec. 13.4):
   - Incluir `Ready` / `LocallyChanged` / `Syncing` / `Synced` / `Conflict` / `Failed` aclarando explícitamente que es un **modelo conceptual de UX y soporte**, NO nombres literales de API del control nativo offline.
   - Exigir diferenciación visual + textual (accesibilidad Sec. 15.6) entre borrador local, envío pendiente, confirmado, conflicto y error.
2. Procesamiento único en servidor (`US-02.6.T02`, `US-02.6/CA-02`, `RN-19`):
   - Contrastar Alternativa A (confirmación guiada online invocando `al_SubmitWorkReport` sin cambios de esquema) vs. Alternativa B (marca aditiva + orquestación asíncrona) y exigir decisión explícita en `KB-Q07` antes de implementar.
   - Garantizar doble protección en servidor: `al_clientoperationid` (deduplicación en `al_SubmitWorkReport` devolviendo `WasDuplicate = true`) + Alternate Key activa `al_wr_item_ver_key` (`al_workitemid` + `al_versionnumber`).
3. Conflictos y recuperación (`US-02.6.T03`, `US-02.6/CA-03`, `RN-25`):
   - Cubrir explícitamente reasignación/cancelación concurrente del `al_workitem` (`RN-10` / `US-07.3/CA-02`), colisión de versión/concurrencia (`RowVersion` / `al_wr_item_ver_key`), validación funcional `RN-11` y cortes intermitentes de red.
   - Prohibir resolución por sobrescritura silenciosa; registrar la decisión de negocio pendiente en `KB-Q07`.

ENTREGA
Actualiza el borrador `US-02.6-spec.md` y presenta a negocio, María y Kevin los puntos exactos a cerrar en `KB-Q07` antes de Fase 2.
```

> **Gate humano 1:** Negocio, Kevin y María cierran `KB-Q07` (Alternativa A vs. B y política de conflictos `C1`/`C2`) y aprueban `US-02.6-spec.md`.

---

## Fase 2 — Plan técnico y desglose de tareas

```text
Actúa como arquitecto técnico de Power Apps / Dataverse siguiendo `docs/sdd/WORKFLOW.md`.
NO modifiques la aplicación ni Dataverse todavía.

ENTRADAS
- Spec aprobada con decisión `KB-Q07` registrada: `docs/sdd/epic-02/specs/US-02.6-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Elabora el Plan técnico (`PLAN_TEMPLATE.md`) para la pantalla "Estado de sincronización" (`scrSyncStatus` o convención en inglés en `CaseFlow`) y su flujo de recuperación:
   - Mapeo exacto de señales reales de Power Apps Mobile (`Connection.Connected`, errores de Dataverse, estado de `al_workreport` + `al_clientoperationid`) al modelo conceptual UX (`Ready`..`Failed`).
   - Implementación detallada de la alternativa aprobada en `KB-Q07` para invocar `al_SubmitWorkReport(WorkReportId, ClientOperationId, CorrelationId)` una sola vez tras la reconexión.
   - Flujo UX de recuperación para cada escenario: `C1` (reasignación/cancelación), `C2` (colisión de versión), `C3` (error de validación `RN-11`) y `C4` (error transitorio con botón *"Reintentar"* reutilizando el mismo `al_clientoperationid`).
   - Guion de pruebas coordinado con `US-07.3` en dispositivo físico real (sin navegador simulado).
2. Elabora las Tareas (`TASKS_TEMPLATE.md`) conservando `US-02.6.T01`, `US-02.6.T02`, `US-02.6.T03` y `KB-US-02.6-R01`.

REGLAS
- Si se eligió Alternativa B (cambio aditivo en `al_workreport`), aislar la aprobación del cambio de esquema Dataverse antes de editar la app (Spec v2 Sec. 18.9).
- Cero secretos, cero correos reales ni URLs/GUIDs privados.
```

> **Gate humano 2:** María y Kevin aprueban el Plan técnico y autorizan explícitamente el alcance en DEV (`CaseFlow`) para Fase 3.

---

## Fase 3 — Implementación en bucle acotado

```text
Implementa ÚNICAMENTE el plan aprobado para `US-02.6` según `docs/sdd/epic-02/specs/US-02.6-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma que existe autorización explícita en esta sesión (con `KB-Q01` y `KB-Q07` cerrados) para modificar `CaseFlow` en DEV. Si falta autorización o `KB-Q07` sigue abierto, DETENTE y registra el bloqueo.

REGLAS DE IMPLEMENTACIÓN
1. Implementa en `CaseFlow` la pantalla "Estado de sincronización" y la barra/indicador persistente en la Canvas App:
   - Distingue siempre con icono + texto entre sincronizado, pendiente local, sincronizando, conflicto y error.
   - Bloquea doble disparo durante `Syncing` y reutiliza el mismo `al_clientoperationid` en cualquier reintento manual o automático.
2. Conecta el envío pendiente post-reconexión a `al_SubmitWorkReport` (`US-04.4`) según la alternativa aprobada en `KB-Q07`, sin saltarse validaciones server-side ni mutar `al_reportstatus = 120910001` por `Patch`.
3. Implementa la presentación detallada y saneada de conflictos/errores (`C1`–`C4`) conservando el contenido redactado por el técnico visible en solo lectura hasta acción explícita del usuario (`RN-25`).
4. Ejecuta App Checker y comprueba ausencia de secretos o literales de entorno.

Detente y solicita aprobación de Gate 3 antes de ejecutar las pruebas físicas y concurrentes de Fase 4.
```

> **Gate humano 3:** María revisa el flujo de sincronización, manejo de `al_clientoperationid`, tratamiento de errores/conflictos y confirma despliegue de `al_SubmitWorkReport` (`US-04.4`) en DEV antes de Fase 4.

---

## Fase 4 — Validación en dispositivo físico real, pruebas de conflicto, evidencias y Handoff

```text
Actúa como QA móvil y arquitecto revisor para cerrar `US-02.6` con evidencia real (y preparar traspaso a `US-07.3`).

PRERREQUISITOS OBLIGATORIOS
- Dispositivo físico real con Power Apps Mobile (nunca navegador web — `CA-27`, `US-02.6/T-NEG-01`).
- `al_SubmitWorkReport` (`US-04.4`) desplegada en DEV (nunca certificar `CA-02` con mocks).

SECUENCIA DE VALIDACIÓN (datos sintéticos)
1. **US-02.6/CA-01 (Recuperación de borrador offline):** Con un borrador `Draft (120910000)` guardado en modo avión (`US-02.5/CA-02`), desactivar modo avión → verificar transición visual del estado de sincronización y confirmar en Dataverse DEV la llegada íntegra del borrador con su `al_clientoperationid`.
2. **US-02.6/CA-02 (Procesamiento único e idempotencia):** Procesar el envío pendiente tras reconexión y forzar un segundo reintento con el mismo `al_clientoperationid` → verificar en Dataverse `1` único `al_workreport` en `Submitted (120910001)`, respuesta `WasDuplicate = true` en el segundo intento y `0` notificaciones duplicadas en `US-05.3`.
3. **US-02.6/CA-03 y T-SEC-01 (Conflicto / reasignación concurrente `RN-25`):** Con `Tech A` en modo avión editando su borrador, un `Officer` reasigna la tarea a `Tech B` en back-office (`US-04.3`). Luego `Tech A` recupera red y sincroniza → verificar que el servidor rechaza el envío de `Tech A` (`RN-10`), la app muestra explícitamente el conflicto/motivo sin borrar silenciosamente el borrador local de `Tech A`, y el trabajo de `Tech B` queda intacto. Probar también colisión de versión (`al_wr_item_ver_key`) si aplica.
4. **Recuperación de error funcional (`C3`):** Sincronizar un borrador incompleto (`RN-11`), verificar estado `Failed` con motivo claro, completar campos faltantes y reintentar con éxito.

CIERRE DOCUMENTAL
1. Registra toda la evidencia saneada en `docs/sdd/epic-02/evidences/US-02.6-evidence.md` (`docs/sdd/templates/EVIDENCE_TEMPLATE.md`).
2. Sincroniza las 4 dimensiones (`Diseñado / Creado / Desplegado / Probado`) en `docs/sdd/epic-02/specs/US-02.6-spec.md`.
3. Redacta continuidad con `docs/sdd/templates/HANDOFF_TEMPLATE.md` dirigida a QA de `docs/sdd/epic-07/specs/US-07.3-spec.md`.
4. Si está autorizado localmente, ejecuta `python -X utf8 scripts/validate_knowledge.py` y adjunta el resultado.
```

> **Gate humano 4:** María y Kevin revisan evidencias de reconexión, idempotencia y conflicto concurrente en dispositivo físico y aprueban el traspaso formal a `US-07.3`.
