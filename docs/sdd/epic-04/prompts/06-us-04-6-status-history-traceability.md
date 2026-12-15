# Prompt 06 — US-04.6: Historial y trazabilidad (`al_statushistory`)

> **Estado:** BORRADOR SDD (`2026-12-15`) · **Aviso de gobernanza:** este prompt es una guía operativa reutilizable; leerlo **no** autoriza operaciones remotas, activación de auditoría ni despliegues en Dataverse. Toda escritura remota exige confirmación explícita del alcance en la sesión activa ([WORKFLOW](../../WORKFLOW.md), [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) Sec. 18.9).

- **Historia:** Como auditor quiero conocer quién realizó cada transición y cuándo ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-046--historial-y-trazabilidad)).
- **Spec viva:** [US-04.6-spec.md](../specs/US-04.6-spec.md) · **Guía EPIC 04:** [README](../README.md)
- **Responsable:** Kevin (revisión cruzada propuesta: María) · **Prioridad:** `P0` · **Estimación:** `3 h` · **Sprint:** `1`
- **Dependencias:** `US-04.1` ([US-04.1-spec.md](../specs/US-04.1-spec.md)). *(Recomendado implementar inmediatamente junto a `US-04.1` antes de `US-04.3`, `US-04.4`, `US-04.5` y `US-04.7`.)*
- **Subtareas:** `US-04.6.T01` (escritura de `al_statushistory` en transacción), `US-04.6.T02` (registrar actor, origen y destino), `US-04.6.T03` (proteger historial contra modificación no autorizada), más `KB-US-04.6-R01` (decisión sobre Dataverse Auditing en `al_workitem` y Alternate Key opcional `al_operationkey`).
- **Criterios de aceptación:** `US-04.6/CA-01`, `US-04.6/CA-02`, `US-04.6/CA-03` y negativos/concurrencia `US-04.6/T-NEG-01..02`.
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE](../../templates/SPEC_TEMPLATE.md) · [PLAN_TEMPLATE](../../templates/PLAN_TEMPLATE.md) · [TASKS_TEMPLATE](../../templates/TASKS_TEMPLATE.md) · [EVIDENCE_TEMPLATE](../../templates/EVIDENCE_TEMPLATE.md) · [HANDOFF_TEMPLATE](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery y cierre de Spec (`US-04.6-spec.md`)

```text
Actúa como Arquitecto Senior de Dataverse Plug-ins y Auditoría siguiendo Spec-Driven Development (SDD).
NO escribas código ni modifiques Dataverse todavía.
NO copies secretos, correos reales, URLs reales de entorno ni GUIDs privados.

CONTEXTO MÍNIMO A LEER
- docs/sdd/epic-04/README.md
- docs/sdd/epic-04/specs/US-04.6-spec.md
- docs/sdd/epic-04/specs/US-04.1-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.1 y Sec. 3)
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (Sec. C.8)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3 — permisos de al_statushistory)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 10.11, 10.22, 10.25, 12.8, 19.2 CA-30)
- docs/sdd/templates/SPEC_TEMPLATE.md

OBJETIVO
Audita y refina `docs/sdd/epic-04/specs/US-04.6-spec.md` (manteniendo `Estado: BORRADOR` hasta aprobación humana) para cerrar:
1. Verificación en solo lectura (si tienes acceso autorizado a `{ENV_ALIAS}`) de las 13 columnas de `al_statushistory` (en especial `al_name` `ApplicationRequired`) y del estado `IsAuditEnabled` en `al_workitem` y `al_request`.
2. Contrato completo de escritura transaccional:
   - Poblamiento exacto de `al_name`, `al_requestid`, `al_fromstatus`, `al_tostatus`, `al_action`, `al_reason`, `al_actoruserid` / `al_actorcontactid` (derivados del servidor, nunca del payload), `al_actorchannel`, `al_changedon` (UTC inmutable), `al_sequence` (creciente bajo arbitraje `RowVersion` de `al_request`), `al_correlationid` y `al_operationkey`.
   - Prohibición de generar filas cuando `al_fromstatus == al_tostatus` o cuando se editan campos ajenos al estado.
3. Estrategia de rollback atómico total (`US-04.6/CA-02`): no capturar excepciones de escritura para continuar; toda excepción revierte `al_request`, entidades hijas y `al_statushistory`.
4. Protección de `al_statushistory` (`US-04.6/T03`): bloquear `Create` directo (sin marca interna de servidor `SharedVariables`), `Update` y `Delete` para todo perfil.
5. Alcance de `al_workitem` (Spec v2 Sec. 10.25): confirmar que NO se mezclan estados de `al_workitem` en `al_statushistory` ni se crea `al_workitemhistory`; documentar recomendación sobre Dataverse Auditing nativo (`KB-US-04.6-R01`) y Alternate Key opcional sobre `al_operationkey`.

Detente y presenta la revisión para Gate humano 1.
```

> **Gate humano 1:** Kevin y María aprueban `US-04.6-spec.md` y deciden sobre `KB-US-04.6-R01` (Dataverse Auditing en `al_workitem` y posible Alternate Key `al_operationkey`) antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y descomposición de tareas

```text
Actúa como Arquitecto de Dataverse Plug-ins siguiendo SDD.
NO modifiques código ni Dataverse todavía.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-04/specs/US-04.6-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Elabora el Plan técnico siguiendo `PLAN_TEMPLATE.md`:
   - `Services/StatusHistoryWriter.cs`: componente reutilizable invocado dentro de la transacción de `US-04.1`, `US-04.3`, `US-04.4`, `US-04.5` y `US-04.7`; calcula `al_sequence` bajo el bloqueo optimista del `UpdateRequest` de `al_request`, construye `al_name` determinista (<= 150 chars, sin PII), fija `al_changedon = DateTime.UtcNow` y `al_actoruserid`/`al_actorcontactid` verificados, e inyecta token transaccional en `SharedVariables`.
   - `Plugins/StatusHistoryProtectionPlugin.cs`: pasos síncronos en `PreOperation (20)` sobre `Create`, `Update` y `Delete` de `al_statushistory` (rechaza `Create` sin token transaccional legítimo, y rechaza todo `Update` y `Delete`).
   - Manifiesto de registro de los 3 pasos protectores en `CaseFlow` (y cambio aditivo de `IsAuditEnabled` / Alternate Key solo si fueron aprobados en Gate 1).
   - Estrategia de prueba de rollback atómico real en DEV y de concurrencia sobre `al_sequence`.
2. Descompone tareas siguiendo `TASKS_TEMPLATE.md` conservando `US-04.6.T01`, `US-04.6.T02`, `US-04.6.T03` y `KB-US-04.6-R01`.

Detente para Gate humano 2.
```

> **Gate humano 2:** Aprobar arquitectura de `StatusHistoryWriter`, `StatusHistoryProtectionPlugin` y estrategia de prueba de rollback antes de codificar.

---

## Fase 3 — Implementación en bucle acotado y pruebas unitarias

```text
Implementa ÚNICAMENTE el plan aprobado de `US-04.6` en `CaseFlow.Plugins` y `CaseFlow.Plugins.Tests`.
NO despliegues en DEV todavía. Cero secretos, cero URLs privadas, cero GUIDs de entorno.

REGLAS DE IMPLEMENTACIÓN
1. Implementa `StatusHistoryWriter` e intégralo en `US-04.1` (y deja la interfaz lista para `US-04.3`, `US-04.4`, `US-04.5` y `US-04.7`).
2. Implementa `StatusHistoryProtectionPlugin` (stateless) bloqueando `Create` directo, `Update` y `Delete` con `InvalidPluginExecutionException` saneada.
3. Garantiza que ningún fallo se traga silenciosamente: si falla cualquier escritura, la excepción se propaga para abortar la transacción.
4. Escribe pruebas unitarias cubriendo:
   - `US-04.6/CA-01`: generación exacta de 1 registro por transición efectiva, `al_sequence` creciente y 0 registros ante edición de campos no-estado o repetición del mismo estado.
   - `US-04.6/CA-02`: propagación de excepción y ausencia de historial ante fallo de validación o fallo de escritura.
   - `US-04.6/CA-03`: actor derivado del servidor (ignorando spoofing), canal correcto y `al_changedon` UTC inmutable en reintentos.
   - `US-04.6/T-NEG-01`: rechazo de `Create` directo, `Update` y `Delete` sobre `al_statushistory`.

Ejecuta build y tests unitarios y presenta resultados para Gate humano 3.
```

> **Gate humano 3:** Revisar diff, cobertura unitaria 100% PASS y manifiesto de registro antes de desplegar en DEV.

---

## Fase 4 — Despliegue en DEV, pruebas de rollback/bypass y sincronización

```text
Actúa como Ingeniero de QA y Auditor Técnico para validar `US-04.6` en DEV.

PRERREQUISITO OBLIGATORIO
Ejecuta esta fase SOLO con autorización explícita de sesión en `{ENV_ALIAS}` (solución `CaseFlow`) y datos sintéticos.

SECUENCIA DE VALIDACIÓN EN DEV
1. Desplegar el ensamblado y registrar los pasos protectores de `al_statushistory` (`Create`, `Update`, `Delete` en `PreOperation`) en `CaseFlow` (y aplicar `IsAuditEnabled` sobre `al_workitem` solo si fue aprobado y autorizado en esta sesión).
2. Ejecutar pruebas reales en DEV:
   - `US-04.6/CA-01`: ejecutar varias transiciones consecutivas reales sobre un expediente sintético -> verificar 1 fila en `al_statushistory` por transición, `al_sequence` sin saltos y 0 filas al editar `al_description` en `Draft`.
   - `US-04.6/CA-02`: provocar fallo de transición y verificar rollback atómico (0 filas huérfanas en `al_statushistory` y estado intacto en `al_request`).
   - `US-04.6/CA-03`: verificar `al_actoruserid`, `al_actorchannel` y `al_changedon` UTC reales con dos identidades distintas; reintentar con igual `OperationKey` confirmando fecha inmutable.
   - `US-04.6/T-NEG-01`: intentar `POST`, `PATCH` y `DELETE` directo contra `/al_statushistories` con roles `Officer`, `Approver` y `Administrator` -> todos bloqueados.
   - `US-04.6/T-NEG-02`: 2 transiciones simultáneas en paralelo sobre el mismo expediente -> 0 secuencias duplicadas.
3. Documentar evidencias con `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, sincronizar `docs/sdd/epic-04/specs/US-04.6-spec.md` (4 dimensiones) y redactar `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate humano 4:** Revisión de evidencias de trazabilidad y rollback por Kevin y María.
