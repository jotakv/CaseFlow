# Prompt 01 — US-04.1: Custom API de transición (`al_TransitionRequestStatus`)

> **Estado:** BORRADOR SDD (`2026-12-15`) · **Aviso de gobernanza:** este prompt es una guía operativa reutilizable; leerlo **no** autoriza operaciones remotas sobre Dataverse ni despliegues. Toda escritura remota exige confirmación explícita del alcance en la sesión activa ([WORKFLOW](../../WORKFLOW.md), [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) Sec. 18.9).

- **Historia:** Como arquitecto quiero centralizar las transiciones para mantener coherencia entre canales ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-041--custom-api-de-transición)).
- **Spec viva:** [US-04.1-spec.md](../specs/US-04.1-spec.md) · **Guía EPIC 04:** [README](../README.md)
- **Responsable:** Kevin (revisión cruzada propuesta: María) · **Prioridad:** `P0` · **Estimación:** `5 h` · **Sprint:** `1`
- **Dependencias:** Ninguna interna; acceso autorizado al entorno DEV y repositorio de plugins.
- **Subtareas:** `US-04.1.T01` (matriz de estados y contrato `al_TransitionRequestStatus`), `US-04.1.T02` (autorización y validación origen/destino), `US-04.1.T03` (registrar y probar API), más `KB-US-04.1-R01` (confirmar reconciliación opcional `ExpectedRowVersion` / `CurrentRowVersion` con María y Kevin).
- **Criterios de aceptación:** `US-04.1/CA-01`, `US-04.1/CA-02`, `US-04.1/CA-03` y negativos/concurrencia `US-04.1/T-NEG-01..04`.
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE](../../templates/SPEC_TEMPLATE.md) · [PLAN_TEMPLATE](../../templates/PLAN_TEMPLATE.md) · [TASKS_TEMPLATE](../../templates/TASKS_TEMPLATE.md) · [EVIDENCE_TEMPLATE](../../templates/EVIDENCE_TEMPLATE.md) · [HANDOFF_TEMPLATE](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery sin modificaciones y cierre de Spec (`US-04.1-spec.md`)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform / Dataverse Plug-ins siguiendo Spec-Driven Development (SDD).
NO escribas código C#, NO registres componentes ni modifiques Dataverse en esta fase.
NO copies secretos, correos reales, URLs reales de entorno ni GUIDs privados de tenant/solución.

CONTEXTO MÍNIMO A LEER
- docs/sdd/epic-04/README.md
- docs/sdd/epic-04/specs/US-04.1-spec.md
- docs/sdd/epic-04/specs/US-04.6-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 y Sec. 3 — contrato G0-04)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 6, 8, 10.4–10.5, 10.11, 10.21–10.22, 11.3–11.4, 12.7)
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (Sec. C.1, C.2, C.8, E)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3)
- docs/sdd/templates/SPEC_TEMPLATE.md
- knowledge/CONFLICTS.md y knowledge/OPEN_QUESTIONS.md

OBJETIVO
Audita y refina `docs/sdd/epic-04/specs/US-04.1-spec.md` (siguiendo `SPEC_TEMPLATE.md`, manteniendo `Estado: BORRADOR` hasta aprobación humana) para cerrar sin ambigüedad:
1. Verificación en solo lectura (si tienes acceso autorizado a `{ENV_ALIAS}`) de metadatos reales en la solución `CaseFlow`:
   - `al_request` (`IsOptimisticConcurrencyEnabled`, `al_requeststatus` `120910000`–`120910012`, fechas y lookups).
   - Existencia o ausencia real de `al_TransitionRequestStatus` y de Plugin Steps previos (`KB-Q04`).
   - Confirmación en documentación oficial vigente de Microsoft del target framework, SDK y firma admitidos por Dataverse Sandbox.
2. Contrato definitivo de `al_TransitionRequestStatus`:
   - Preservar íntegramente los 7 parámetros de entrada y 5 propiedades de salida congelados en `G0-04` (`00-discovery-baseline.md` Sec. 3) para no romper EPIC 05.
   - Documentar y someter a aprobación la reconciliación aditiva opcional `ExpectedRowVersion` (entrada opcional) y `CurrentRowVersion` (salida) para concurrencia optimista (`ConcurrencyBehavior.IfRowVersionMatches`).
3. Matriz completa de las 15 transiciones válidas (Spec v2 Sec. 6.3):
   - Verificar pares `(FromStatus, Action, TargetStatus)`, rol/asignación efectiva, precondiciones y fechas UTC (`al_submittedon` solo en primer envío efectivo `RN-05`, `al_laststatuschangedon`, `al_resolvedon`, `al_closedon`).
   - Prohibición explícita de `More Information Required (120910004) -> Closed (120910012)`, de salidas desde `Closed (120910012)` y de crear estados `Cancelled`/`Reopened` o desactivar `statecode` (`ADR-005`).
4. Idempotencia y seguridad:
   - Política exacta de `OperationKey` (reintento válido vs reutilización conflictiva `CF_ERR_IDEMPOTENCY_CONFLICT`, siempre revalidando autorización del actor antes de devolver un resultado previo).
   - Bloqueo explícito de `ActorChannel = Power Pages (120910000)` mientras no exista vinculación fiable sesión->`contact` (`KB-Q07` / `DP-02`).

ENTREGA
Actualiza únicamente los apartados necesarios de `US-04.1-spec.md`, distingue `[OBSERVADO]`, `[ACORDADO]`, `[PROPUESTA]` y `[PENDIENTE DE VERIFICAR/DECIDIR]`, y formula las preguntas agrupadas para Gate humano 1. Detente antes de diseñar el plan técnico.
```

> **Gate humano 1:** Kevin y María aprueban `US-04.1-spec.md`, confirman `KB-US-04.1-R01` (`ExpectedRowVersion`/`CurrentRowVersion`) y validan la matriz de las 15 transiciones antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y descomposición de tareas (Sin escribir código aún)

```text
Actúa como Arquitecto de Dataverse Plug-ins y Desarrollador Senior C# siguiendo SDD.
NO modifiques código ni Dataverse todavía.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-04/specs/US-04.1-spec.md` y dependencia transversal `docs/sdd/epic-04/specs/US-04.6-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`, `docs/sdd/templates/ADR_TEMPLATE.md`
- Contexto de arquitectura histórica: `docs/sdd/epic-01/prompts/03_caseflow_server_side_validation.md` (Sec. 2 y Sec. 6 — solo referencia)

TAREAS
1. Elabora el Plan técnico siguiendo `PLAN_TEMPLATE.md`:
   - Identifica el repositorio destino del proyecto de plugins (`CaseFlow.Plugins` + `CaseFlow.Plugins.Tests`), manteniendo aislamiento total frente a los motores `.NET 10` (`allsetic-dataverse-engine` y `allsetic-power-automate-engine`).
   - Define módulos limpios sin estado mutable compartido:
     - `Constants/`: metadatos y enums `al_*` / `12091*` validados contra DEV.
     - `Domain/`: máquina de estados pura (`RequestTransitionMatrix`, validadores de precondiciones y fechas, sin dependencia de `IPlugin`).
     - `Services/`: autorización efectiva (rol + acceso + equipo), concurrencia optimista (`UpdateRequest` + `ConcurrencyBehavior.IfRowVersionMatches`), resolución de idempotencia por `OperationKey`, y contrato `IStatusHistoryWriter` (`US-04.6`).
     - `CustomApis/`: handler `TransitionRequestStatusPlugin` (marca de contexto transaccional seguro en `SharedVariables` para coordinar con `US-04.2`).
     - `Registration/`: manifiesto/script reproducible para ensamblado, Custom API, `CustomAPIRequestParameter` y `CustomAPIResponseProperty` en la solución `CaseFlow`.
   - Define estrategia de trazabilidad saneada en `ITracingService` y catálogo de códigos de error (`CF_ERR_*`).
   - Documenta un ADR (usando `ADR_TEMPLATE.md`) solo si existe una decisión material (p. ej. target framework Sandbox o incorporación opcional de `ExpectedRowVersion`).
2. Elabora el desglose de tareas acotadas siguiendo `TASKS_TEMPLATE.md`, conservando `US-04.1.T01`, `US-04.1.T02`, `US-04.1.T03` y separando tareas locales de registro remoto.

Detente y solicita aprobación de Gate humano 2 antes de escribir código.
```

> **Gate humano 2:** Revisar arquitectura, aislamiento de repositorios, estrategia de concurrencia/idempotencia y plan de pruebas antes de pasar a la Fase 3.

---

## Fase 3 — Implementación en bucle acotado y pruebas unitarias locales

```text
Implementa ÚNICAMENTE el alcance aprobado en Fase 2 para `US-04.1` en el repositorio de plugins autorizado.
NO despliegues ni registres en Dataverse todavía. NO incluyas secretos, URLs reales de entorno ni GUIDs privados.

REGLAS DE IMPLEMENTACIÓN
1. Implementa `RequestTransitionMatrix` (exactamente las 15 transiciones de Spec v2 Sec. 6.3), autorización efectiva, control de fechas UTC, `OperationKey` idempotente y `ConcurrencyBehavior.IfRowVersionMatches`.
2. Integra la invocación transaccional a `IStatusHistoryWriter` (`US-04.6`) de modo que cualquier error haga rollback atómico completo.
3. Bloquea explícitamente `ActorChannel = Power Pages (120910000)` si no hay identidad externa verificada (`KB-Q07`).
4. Asegúrate de que ninguna excepción filtre stack traces, secretos ni PII y de que los plugins sean 100% stateless.
5. Genera el manifiesto/script reproducible de registro para `al_TransitionRequestStatus` en la solución `CaseFlow`.
6. Implementa pruebas unitarias completas en `CaseFlow.Plugins.Tests` cubriendo:
   - Las 15 transiciones válidas (`US-04.1/CA-01`).
   - Transiciones inválidas (incluyendo `More Information Required -> Closed`, saltos desde `Draft` y salidas desde `Closed`), roles no autorizados y precondiciones incumplidas (`US-04.1/CA-02`).
   - Reintento idempotente con igual `OperationKey` incluso con `ExpectedRowVersion` antigua (`US-04.1/CA-03`), y conflicto por reutilización con otro payload/expediente (`US-04.1/T-NEG-01`).
   - Conflicto de `ExpectedRowVersion` (`US-04.1/T-NEG-02`), bloqueo canal portal (`US-04.1/T-NEG-03`) y conservación de `statecode = 0` en `Closed` (`US-04.1/T-NEG-04`).

VERIFICACIÓN LOCAL OBLIGATORIA
Ejecuta compilación y suite unitaria del proyecto de plugins en el repositorio correspondiente (verificando que no afecta a los motores `.NET 10`) y presenta resumen exacto del diff, resultados y manifiesto de registro.
Recuerda: los mocks unitarios NO demuestran concurrencia ni seguridad real en Dataverse. Detente para Gate humano 3.
```

> **Gate humano 3:** Revisar diff C#, cobertura unitaria 100% PASS, ausencia de secretos y manifiesto de registro antes de autorizar el despliegue en DEV.

---

## Fase 4 — Despliegue controlado en DEV, pruebas reales/concurrentes y sincronización

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para validar y documentar `US-04.1` en DEV.

PRERREQUISITO OBLIGATORIO
Ejecuta esta fase ÚNICAMENTE si el humano ha autorizado explícitamente en la sesión actual el registro y pruebas controladas en `{ENV_ALIAS}` (solución `CaseFlow`) con datos sintéticos.

SECUENCIA DE VALIDACIÓN EN DEV
1. Registrar/actualizar ensamblado y Custom API `al_TransitionRequestStatus` (con todos sus `RequestParameters` y `ResponseProperties`) en la solución `CaseFlow` usando el manifiesto de Fase 3, verificando pertenencia a la solución e idempotencia del despliegue.
2. Ejecutar pruebas reales con identidades sintéticas diferenciadas (`Officer`, `Technician`, `Reviewer`, `Approver`, cuenta técnica) cubriendo:
   - `US-04.1/CA-01`: transiciones permitidas reales verificando `al_request`, fechas UTC, `statecode = 0` y `al_statushistory`.
   - `US-04.1/CA-02`: transiciones prohibidas (`More Information Required -> Closed`, `Draft -> Approved`, rol incorrecto) verificando `InvalidPluginExecutionException` saneada y 0 cambios.
   - `US-04.1/CA-03` y `US-04.1/T-NEG-01`: reintento idempotente con misma `OperationKey` y rechazo de reutilización conflictiva.
   - `US-04.1/T-NEG-02`: prueba real de concurrencia con 2 clientes simultáneos (uno con `ExpectedRowVersion` antigua) verificando rechazo sin sobrescritura.
   - `US-04.1/T-NEG-03`: intento con `ActorChannel = Power Pages` sin identidad verificada -> bloqueado.
3. Registrar evidencias siguiendo `docs/sdd/templates/EVIDENCE_TEMPLATE.md` (sin credenciales, URLs reales privadas ni PII).
4. Sincronizar `docs/sdd/epic-04/specs/US-04.1-spec.md` actualizando por separado **Diseñado / Creado / Desplegado / Probado** y redactar continuidad con `docs/sdd/templates/HANDOFF_TEMPLATE.md`.

No marques ningún criterio como aprobado sin evidencia real ejecutada en DEV.
```

> **Gate humano 4:** Revisión de evidencias por Kevin y revisión cruzada por María antes de dar por aceptada `US-04.1`.
