# Prompt 03 — US-04.3: Asignación y reasignación (`al_AssignCaseWork`)

> **Estado:** BORRADOR SDD (`2026-12-15`) · **Aviso de gobernanza:** este prompt es una guía operativa reutilizable; leerlo **no** autoriza cambios de esquema ni despliegues en Dataverse. Toda escritura remota exige confirmación explícita del alcance en la sesión activa ([WORKFLOW](../../WORKFLOW.md), [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) Sec. 18.9).

- **Historia:** Como funcionario quiero que las asignaciones mantengan propiedad e historial coherentes ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-043--asignación-y-reasignación)).
- **Spec viva:** [US-04.3-spec.md](../specs/US-04.3-spec.md) · **Guía EPIC 04:** [README](../README.md)
- **Responsable:** Kevin (revisión cruzada propuesta: María) · **Prioridad:** `P0` · **Estimación:** `5 h` · **Sprint:** `1`
- **Dependencias:** `US-04.1` ([US-04.1-spec.md](../specs/US-04.1-spec.md)), `US-04.6` ([US-04.6-spec.md](../specs/US-04.6-spec.md)) y prerrequisito aditivo `G0-05` (`al_assign_key_unique` en `al_assignment.al_assignmentkey`). **Desbloquea E2E de [`US-05.1`](../../epic-05/specs/US-05.1-spec.md) y [`US-05.2`](../../epic-05/specs/US-05.2-spec.md).**
- **Subtareas:** `US-04.3.T01` (contrato de asignación), `US-04.3.T02` (resolver reglas y candidatos válidos), `US-04.3.T03` (actualizar ownership y registro `al_assignment` de forma atómica), más `KB-US-04.3-R01` (despliegue previo de `al_assign_key_unique` `G0-05`).
- **Criterios de aceptación:** `US-04.3/CA-01`, `US-04.3/CA-02`, `US-04.3/CA-03` y negativos/concurrencia `US-04.3/T-NEG-01..03`.
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE](../../templates/SPEC_TEMPLATE.md) · [PLAN_TEMPLATE](../../templates/PLAN_TEMPLATE.md) · [TASKS_TEMPLATE](../../templates/TASKS_TEMPLATE.md) · [EVIDENCE_TEMPLATE](../../templates/EVIDENCE_TEMPLATE.md) · [HANDOFF_TEMPLATE](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery y alineación de contrato (`US-04.3-spec.md` + `G0-05`)

```text
Actúa como Arquitecto Senior de Dataverse Plug-ins siguiendo Spec-Driven Development (SDD).
NO modifiques código, YAML ni Dataverse en esta fase.
NO copies secretos, correos reales, URLs reales de entorno ni GUIDs privados.

CONTEXTO MÍNIMO A LEER
- docs/sdd/epic-04/README.md
- docs/sdd/epic-04/specs/US-04.3-spec.md
- docs/sdd/epic-04/specs/US-04.1-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.4 G0-05, Sec. 3 G0-04, Sec. 6.1 G0-06)
- docs/sdd/epic-05/specs/US-05.1-spec.md (Sec. 3.3 y Sec. 4.2 — invocación a al_AssignCaseWork)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 5.5, 6.3, 10.6, 10.15, 10.26, 11.4, 21.1 DP-03/DP-04)
- docs/sdd/templates/SPEC_TEMPLATE.md
- knowledge/CONFLICTS.md (KB-C01, KB-C06, KB-C09)

OBJETIVO
Revisa y cierra los detalles pendientes de `docs/sdd/epic-04/specs/US-04.3-spec.md` (manteniendo `Estado: BORRADOR` hasta aprobación humana):
1. Verifica en solo lectura (si tienes acceso autorizado a `{ENV_ALIAS}`) si la Alternate Key `al_assign_key_unique` (`G0-05`) sobre `al_assignment.al_assignmentkey` ya existe o sigue pendiente (`KB-Q04`).
2. Confirma fidelidad exacta con el contrato congelado `al_AssignCaseWork` (`G0-04`) consumido por `US-05.1`:
   - Entradas: `RequestId`, `WorkItemId` (opt; req si `Technician`), `AssignmentRole` (`120910000`/`120910001`/`120910003` + política para `120910002`), `AssigneeUserId` (opt XOR), `AssigneeTeamId` (opt XOR), `Reason` (opt), `AssignmentKey` (req), `CorrelationId` (opt).
   - Salidas: `Success`, `AssignmentId`, `WasDuplicate`, `ResultCode` (`ASSIGNED` / `DUPLICATE_IGNORED` / `INVALID_CANDIDATE` / `UNAUTHORIZED`).
   - Aclara con María si `INVALID_CANDIDATE`/`UNAUTHORIZED` devuelven `Success = false` o lanzan `InvalidPluginExecutionException` para coherencia con `Scope_Catch` de `US-05.1`.
3. Confirma las invariantes críticas:
   - XOR estricto usuario/equipo y validación de usuario activo (`isdisabled == false`) o equipo Owner válido.
   - Asignación `Active (120910000)` única por ámbito (`(RequestId, NULL, Officer)` vs `(RequestId, WorkItemId, Technician)`) protegida bajo concurrencia mediante `RowVersion` del registro padre + `al_assign_key_unique`.
   - Reasignación no destructiva: previa → `Superseded (120910002)` + `al_endedon` UTC; nueva → `Active`, `al_sequence + 1`.
   - Gobierno de `ownerid`: `Officer` actualiza `al_request.ownerid`; `Technician` actualiza `al_workitem.ownerid` **sin tocar `al_request.ownerid`**; `Reviewer`/`Approver` no alteran `ownerid`.
   - Resolución determinista de `al_assignmentrule` (`routingkey` exacto → genérica → `al_defaultofficerteamid` → bandeja manual sin asignación arbitraria).

Detente y presenta la revisión para Gate humano 1.
```

> **Gate humano 1:** Kevin y María aprueban `US-04.3-spec.md` y confirman el comportamiento de salida ante `INVALID_CANDIDATE`/`UNAUTHORIZED` antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico (esquema aditivo `G0-05` + `al_AssignCaseWork` + tareas)

```text
Actúa como Arquitecto de Dataverse Plug-ins y especialista ALM siguiendo SDD.
NO modifiques código, YAML ni Dataverse todavía.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-04/specs/US-04.3-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Elabora el Plan técnico siguiendo `PLAN_TEMPLATE.md` en dos bloques claramente separados:
   - **Bloque A (Cambio aditivo de esquema `G0-05` en `allsetic-dataverse-engine`):** añadir `al_assign_key_unique` sobre `al_assignment.al_assignmentkey` en `schemas/caseflow.yaml` + test unitario en `CaseFlowEngineTests`, verificando que es 100% aditivo e idempotente.
   - **Bloque B (Backend C# en `CaseFlow.Plugins`):**
     - `Domain/AssignmentRuleResolver.cs`: evaluación determinista pura de `al_assignmentrule` con validación XOR, vigencia (`validfrom`/`validto`), `sortorder`, `routingkey` exacto/genérico y fallback `al_defaultofficerteamid`.
     - `Services/AssignmentService.cs`: arbitraje de concurrencia sobre padre (`al_request`/`al_workitem` con `IfRowVersionMatches`), deduplicación por `AssignmentKey`, transición de asignación previa a `Superseded`, creación de nueva `al_assignment` (`al_name` poblado), actualización atómica de `ownerid` e invocación interna a la transición de estado + `al_statushistory` (`US-04.1` + `US-04.6`).
     - `CustomApis/AssignCaseWorkPlugin.cs` y manifiesto de registro de `al_AssignCaseWork` en `CaseFlow`.
2. Descompone las tareas siguiendo `TASKS_TEMPLATE.md` conservando `US-04.3.T01`, `US-04.3.T02`, `US-04.3.T03` y `KB-US-04.3-R01`.

Detente para Gate humano 2.
```

> **Gate humano 2:** Aprobar el cambio aditivo `G0-05` y la arquitectura transaccional de `al_AssignCaseWork` antes de codificar.

---

## Fase 3 — Implementación local y pruebas unitarias

```text
Implementa ÚNICAMENTE el plan aprobado de `US-04.3` en los repositorios locales autorizados (`allsetic-dataverse-engine` para `G0-05` y `CaseFlow.Plugins` para `al_AssignCaseWork`).
NO ejecutes `apply` ni registres componentes en DEV todavía. Cero secretos ni GUIDs privados.

REGLAS DE IMPLEMENTACIÓN
1. En `schemas/caseflow.yaml`, añade únicamente la Alternate Key `al_assign_key_unique` sobre `al_assignment.al_assignmentkey` y actualiza tests del motor para validarla offline (`validate` + `dotnet test`).
2. En `CaseFlow.Plugins`, implementa `AssignmentRuleResolver`, `AssignmentService` y `AssignCaseWorkPlugin` respetando 100% los nombres de parámetros/respuestas congelados en `G0-04`.
3. Garantiza que asignar `Technician` jamás modifica `al_request.ownerid` y que asignar `Reviewer`/`Approver` no altera ningún `ownerid`.
4. Garantiza que `al_assignment.al_name` (ApplicationRequired) siempre se rellena con un formato legible y saneado.
5. Implementa pruebas unitarias en `CaseFlow.Plugins.Tests` cubriendo:
   - `US-04.3/CA-01`: asignación inicial `Officer` (usuario y equipo) y `Technician` con `WorkItemId`.
   - `US-04.3/CA-02`: reasignación con motivo (`Superseded` + `al_endedon` + `al_sequence` incrementado + nuevo `ownerid`).
   - `US-04.3/CA-03`: sin regla ni fallback, usuario destino `isdisabled = true`, regla expirada/inactiva -> sin asignación arbitraria.
   - `US-04.3/T-NEG-01..03`: violaciones XOR, `Technician` sin `WorkItemId`, `WorkItemId` de otro `Request`, duplicado por `AssignmentKey` y actor sin permisos (`Technician` intentando asignar).

Entrega resultados de build/tests locales y `validate`/`plan` de solo lectura (si autorizado) para Gate humano 3.
```

> **Gate humano 3:** Revisar diff, `plan` aditivo de `G0-05` y tests unitarios antes de autorizar despliegue en DEV.

---

## Fase 4 — Despliegue en DEV (`G0-05` + API), pruebas concurrentes y sincronización

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para cerrar `US-04.3` en DEV.

PRERREQUISITO OBLIGATORIO
Ejecuta esta fase ÚNICAMENTE tras autorización explícita en esta sesión sobre `{ENV_ALIAS}` y usando datos sintéticos.

SECUENCIA DE VALIDACIÓN EN DEV
1. Aplicar y verificar la Alternate Key `al_assign_key_unique` (`G0-05`) en `CaseFlow` hasta confirmar estado `Active` e idempotencia (`plan` -> `[NO CHANGE]`).
2. Registrar/actualizar `al_AssignCaseWork` en `CaseFlow` según el manifiesto de Fase 3.
3. Ejecutar pruebas funcionales, negativas y de concurrencia reales en DEV:
   - `US-04.3/CA-01`: asignación inicial `Officer` (`Submitted -> Assigned to Officer`, `al_request.ownerid`, `al_statushistory`) y `Technician` (`al_workitem.ownerid` sin alterar `al_request.ownerid`, `al_workitemstatus = Assigned`).
   - `US-04.3/CA-02`: reasignación `Officer` y reasignación `Technician` verificando fila previa `Superseded` + `al_endedon` intacta y nueva fila `Active`.
   - `US-04.3/CA-03`: candidato inactivo / sin regla -> expediente sigue `Submitted` sin asignación arbitraria.
   - `US-04.3/T-NEG-02`: 2 llamadas concurrentes paralelas contra la misma solicitud (misma `AssignmentKey` y claves distintas) verificando exactamente 1 asignación `Active` y 0 duplicados.
   - `US-04.3/T-NEG-03`: intento desde rol `CaseFlow - Technician` -> `UNAUTHORIZED`.
   - Coordinar con María la verificación de desbloqueo de `US-05.1` (`check-dependencies` / `plan`) y disparo de `US-05.2`.
4. Registrar evidencias en `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, sincronizar `docs/sdd/epic-04/specs/US-04.3-spec.md` (4 dimensiones) y redactar `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate humano 4:** Revisión de evidencias y confirmación conjunta con María del desbloqueo de EPIC 05 (`US-05.1`/`US-05.2`).
