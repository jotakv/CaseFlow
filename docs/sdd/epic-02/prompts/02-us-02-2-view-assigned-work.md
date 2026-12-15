# Prompt 02 — US-02.2: Consultar trabajos asignados (SDD)

- **Historia:** Como técnico quiero ver mis trabajos para organizar mi actividad.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 3 h · **Sprint:** 2 ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-022--consultar-trabajos-asignados))
- **Dependencias:** [US-02.1](../specs/US-02.1-spec.md) (ADR tecnológico aprobado), [US-04.3](../../epic-04/specs/US-04.3-spec.md) (`al_AssignCaseWork` — `[ACORDADO]`, `[PENDIENTE DE DESPLEGAR EN DEV]`), ajuste de seguridad `A.08` ([KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06)).
- **Spec viva:** [US-02.2-spec.md](../specs/US-02.2-spec.md) · **Guía EPIC 02:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-02.2.T01` — Crear pantalla de listado.
  - `US-02.2.T02` — Añadir filtros y estados.
  - `US-02.2.T03` — Configurar navegación y mensajes vacíos.
- **Criterios de aceptación:**
  - `US-02.2/CA-01` — El técnico ve los trabajos autorizados.
  - `US-02.2/CA-02` — Puede abrir un trabajo.
  - `US-02.2/CA-03` — No se confía en filtros de interfaz como control de seguridad.
- **Reglas y conflictos clave:** `RF-16`, `RF-18`, `RN-08`, `RN-10`, `RN-21`, `ADR-007`, [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06) / `KB-Q05`, [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01).

> **Control de seguridad operativa:** este archivo es una guía SDD por fases. Leer estos prompts **NO autoriza** modificar entornos Dataverse/Power Apps, alterar Security Roles ni publicar aplicaciones sin autorización explícita de sesión. Cero secretos, cero correos reales, cero URLs reales (`{ORG_URL}`) ni GUIDs privados.

---

## Fase 1 — Descubrimiento y refinamiento de Spec (sin implementar ni modificar DEV)

```text
Actúa como arquitecto senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques la Canvas App, roles de seguridad ni entornos externos en esta fase.

CONTEXTO A LEER (conjunto mínimo)
- AGENTS.md
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-02/specs/US-02.2-spec.md
- docs/sdd/epic-02/specs/US-02.1-spec.md (y ADR resultante si ya existe)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 `al_workitem`, `al_assignment`, `al_request` y Choices `al_workitemstatus` 120910000..120910006; Sec. 3 contratos `al_TransitionRequestStatus` y `al_AssignCaseWork`)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3 privilegios actuales `CaseFlow - Technician` y Sec. 6 rol base acompañante)
- docs/sdd/epic-04/specs/US-04.3-spec.md
- knowledge/CONFLICTS.md (KB-C01, KB-C06, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q05)

OBJETIVO
Refina `docs/sdd/epic-02/specs/US-02.2-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md` para dejar completamente cerrados los contratos de datos, UX delegable, arranque de tarea validado en servidor y requisitos de seguridad efectiva.

REQUISITOS QUE LA SPEC DEBE CERRAR SIN AMBIGÜEDAD
1. Metadatos reales sin inventar:
   - Usar únicamente columnas reales de `al_workitem`, `al_request` y `al_assignment` observadas en DEV y los 7 valores enteros de `al_workitemstatus` (`120910000`..`120910006`).
   - Confirmar que `al_workitem.al_workitemtype` permanece marcado como `[NO EXISTE EN DEV / PENDIENTE]` (`US-04.8`) y no se enlaza todavía.
2. Seguridad efectiva vs. filtros UX (`US-02.2/CA-03`, `RN-08`, `KB-C06`):
   - Separar explícitamente los filtros Power Fx de usabilidad (delegables) del control de seguridad en Dataverse.
   - Documentar el bloqueo exacto derivado de los privilegios actuales `CaseFlow - Technician` (`al_workitem R:L`, `al_request R:L`, `al_assignment R:G`) y su dependencia con la actividad `A.08` / `KB-Q05`.
3. Arranque / reanudación de tarea (`RF-18`, `RN-10`, `CA-13`):
   - Prohibir mutar `al_workitemstatus` o `al_requeststatus` libremente mediante `Patch` sin validación de servidor; alinear la firma con Kevin (`US-04.1`–`04.3`).
4. Navegación, estados vacíos y accesibilidad:
   - Definir mensajes vacíos claros, deep-link seguro (desde `US-05.2`) y señalización de estado/prioridad con texto + icono (no solo color, Sec. 15.6).

ENTREGA
Actualiza el borrador `US-02.2-spec.md` (sin marcar aprobado) y resume cualquier contrato pendiente con Kevin antes de pasar a Fase 2.
```

> **Gate humano 1:** María revisa `US-02.2-spec.md` y confirma con Kevin la operación server-side de inicio de tarea y el estado de la actividad de seguridad `A.08` (`KB-Q05`).

---

## Fase 2 — Plan técnico y desglose de tareas

```text
Actúa como arquitecto técnico de Power Apps / Dataverse siguiendo `docs/sdd/WORKFLOW.md`.
NO modifiques la aplicación ni Dataverse todavía.

ENTRADAS
- Spec revisada: `docs/sdd/epic-02/specs/US-02.2-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Elabora el Plan técnico (`PLAN_TEMPLATE.md`) para la pantalla "Mis tareas" dentro de la solución `CaseFlow`:
   - Decisión de punto de partida (evolucionar la Canvas App existente en `CaseFlow` o crear `CaseFlow_Technician` limpia según el ADR de `US-02.1`).
   - Consultas delegables a `al_workitems` con proyección mínima (`al_name`, `al_workitemstatus`, `al_priority`, `al_dueon`, `al_offlineeligible`, `al_requestid`), filtros UX por estado (`Activas` / `Devueltas` / `Enviadas` / `Completadas`), prioridad y ordenación por `al_dueon asc`.
   - Diseño de estados vacíos (sin tareas, filtro sin resultados, error de carga) y navegación tipada al detalle (`US-02.3`).
   - Integración del botón "Iniciar tarea" / "Reanudar tarea" contra la operación controlada de servidor (sin duplicar reglas de negocio en Power Fx).
   - Plan de pruebas positivas y negativas con dos técnicos sintéticos (`Tech A` y `Tech B`, ambos con `CaseFlow - Technician` + rol base) en UI y consulta directa Dataverse (`US-02.2/CA-03`).
2. Elabora las Tareas (`TASKS_TEMPLATE.md`) conservando `US-02.2.T01`, `US-02.2.T02`, `US-02.2.T03` y añadiendo `KB-US-02.2-R01` (verificación de `A.08` y rol base).

REGLAS
- Nomenclatura técnica en inglés dentro de `CaseFlow` (Backlog V1.1 DoD Sec. 7).
- Cero secretos, cero correos reales ni URLs/GUIDs hardcodeados (`{ORG_URL}`, `{APP_ID}`).
```

> **Gate humano 2:** María aprueba el Plan técnico y autoriza explícitamente el alcance de trabajo en DEV (`CaseFlow`) para la Fase 3.

---

## Fase 3 — Implementación en bucle acotado

```text
Implementa ÚNICAMENTE el plan aprobado para `US-02.2` según `docs/sdd/epic-02/specs/US-02.2-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma que existe autorización explícita en esta sesión para modificar la aplicación dentro de la solución `CaseFlow` en DEV. Si no la hay, DETENTE y entrega únicamente artefactos locales/documentales sin tocar entornos remotos.

REGLAS DE IMPLEMENTACIÓN
1. Construye la pantalla "Mis tareas" (`scrMyWorkItems` o convención acordada en inglés) dentro de la solución `CaseFlow`:
   - Galería principal delegable sobre `al_workitem` (sin warnings de delegación en Power Apps Studio).
   - Filtros UX de estado, prioridad y orden por vencimiento, más mensajes vacíos diferenciados.
   - Navegación a pantalla de detalle (`US-02.3`) pasando el `al_workitem` seleccionado; manejo seguro de parámetro deep-link sin bypass de seguridad.
   - Acción "Iniciar tarea" / "Reanudar tarea" conectada a la operación controlada de servidor (`US-04.1`–`04.3`) cuando esté desplegada; si el backend aún está pendiente en DEV, NO sustituir con un `Patch` libre de estados — dejar documentado el bloqueo de integración.
2. Verifica ausencia total de orígenes de datos prohibidos (`al_resolution`, `al_communicationlog`, `al_assignmentrule`), literales de entorno o credenciales embebidas.
3. Exporta/versiona el cambio en el repositorio de código autorizado (cuando aplique) y ejecuta App Checker (0 errores críticos de fórmulas/delegación/accesibilidad).

Detente tras la verificación técnica local/DEV y presenta el resultado antes de pasar a la validación multi-identidad de Fase 4.
```

> **Gate humano 3:** María revisa el App Checker, la ausencia de warnings de delegación/literales hardcodeados y confirma que los usuarios sintéticos `Tech A` y `Tech B` tienen los roles correctos antes de Fase 4.

---

## Fase 4 — Validación multi-identidad, evidencias y sincronización de Spec

```text
Actúa como ingeniero de QA y arquitecto revisor para validar `US-02.2` con evidencia real.

SECUENCIA DE VALIDACIÓN (con datos sintéticos en DEV autorizado)
1. **US-02.2/CA-01 (Positivo):** Iniciar sesión como `Tech A` (`CaseFlow - Technician` + rol base) y comprobar que "Mis tareas" muestra sus tareas autorizadas (`Assigned`, `In Progress`, `Returned`) con referencia, estado, prioridad y vencimiento exactos, y que los filtros UX responden correctamente.
2. **US-02.2/CA-02 (Navegación y vacío):** Abrir una tarea hacia `US-02.3` y probar un filtro sin coincidencias / usuario sin tareas para verificar mensajes vacíos claros.
3. **US-02.2/CA-03 (Negativo / Seguridad efectiva):** Con `Tech A`, intentar acceder al `al_workitem` de `Tech B` (misma BU) por deep-link/GUID y por consulta directa Dataverse Web API. Si `A.08` aún no se ha aplicado y Dataverse devuelve la fila de `Tech B`, registrar **OBLIGATORIAMENTE** el criterio como `Fallido` o `Bloqueado por KB-C06/A.08` (jamás aprobarlo apoyándose en filtros Power Fx).
4. **US-02.2/T-NEG-01 y T-NEG-02:** Intentar iniciar una tarea sin asignación activa (`Pending` o reasignada a `Tech B`) y confirmar rechazo server-side (`RN-10`), así como ausencia de controles de aprobación/edición de `al_request` (`RN-21`).

CIERRE DOCUMENTAL
1. Registra todas las pruebas en `docs/sdd/epic-02/evidences/US-02.2-evidence.md` siguiendo `docs/sdd/templates/EVIDENCE_TEMPLATE.md` (sin secretos ni datos reales).
2. Sincroniza `docs/sdd/epic-02/specs/US-02.2-spec.md` actualizando honestamente las 4 dimensiones (`Diseñado / Creado / Desplegado / Probado`).
3. Crea entrega de continuidad con `docs/sdd/templates/HANDOFF_TEMPLATE.md` para `US-02.3`.
4. Si está autorizado localmente, ejecuta `python -X utf8 scripts/validate_knowledge.py` y reporta el resultado exacto.
```

> **Gate humano 4:** María y Kevin revisan la evidencia multi-identidad y confirman cierre de `US-02.2` o seguimiento del bloqueo `KB-C06`/`A.08`.
