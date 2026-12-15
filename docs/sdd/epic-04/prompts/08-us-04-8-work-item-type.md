# Prompt 08 — US-04.8: Incorporar tipo de trabajo (`al_workitem.al_workitemtype`)

> **Estado:** BORRADOR SDD (`2026-12-15`) · **BLOQUEO DE NEGOCIO ACTIVO (`KB-Q06`):** el análisis de solo lectura y la preparación pueden ejecutarse ahora, pero **la modificación de YAML, creación del Choice/columna y cualquier despliegue o backfill en DEV están ESTRICTAMENTE BLOQUEADOS hasta contar con aprobación registrada del catálogo funcional (`KB-Q06`)**. Leer este prompt **no** autoriza cambios remotos ([WORKFLOW](../../WORKFLOW.md), [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) Sec. 18.9).

- **Historia:** Como administrador quiero categorizar trabajos cuando se apruebe el catálogo ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-048--incorporar-tipo-de-trabajo)).
- **Spec viva:** [US-04.8-spec.md](../specs/US-04.8-spec.md) · **Guía EPIC 04:** [README](../README.md)
- **Responsable:** Kevin (revisión cruzada propuesta: María) · **Prioridad:** `P1` · **Estimación:** `2 h` · **Sprint:** `2`
- **Dependencias:** Ninguna interna en backlog; **bloqueo funcional de negocio `KB-Q06`** (aprobación del catálogo de categorías).
- **Subtareas:** `US-04.8.T01` (acordar categorías), `US-04.8.T02` (actualizar YAML y metadatos de `al_workitemtype`), `US-04.8.T03` (actualizar formulario y vistas), más `KB-US-04.8-R01` (preparación independiente de solo lectura).
- **Criterios de aceptación:** `US-04.8/CA-01`, `US-04.8/CA-02`, `US-04.8/CA-03` y negativos `US-04.8/T-NEG-01..02`.
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE](../../templates/SPEC_TEMPLATE.md) · [PLAN_TEMPLATE](../../templates/PLAN_TEMPLATE.md) · [TASKS_TEMPLATE](../../templates/TASKS_TEMPLATE.md) · [EVIDENCE_TEMPLATE](../../templates/EVIDENCE_TEMPLATE.md) · [HANDOFF_TEMPLATE](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Preparación independiente (solo lectura) y cierre de decisión `KB-Q06`

```text
Actúa como Arquitecto de Dataverse y Desarrollador Senior C# siguiendo Spec-Driven Development (SDD).
NO edites `schemas/caseflow.yaml`, NO crees el Choice ni modifiques Dataverse en esta fase.
NO inventes categorías ni sugieras ejemplos como si fueran opciones oficiales.
NO copies secretos, URLs reales de entorno ni GUIDs privados.

CONTEXTO MÍNIMO A LEER
- docs/sdd/epic-04/README.md
- docs/sdd/epic-04/specs/US-04.8-spec.md
- docs/sdd/epic-01/prompts/04_caseflow_workitemtype_incremental.md (referencia histórica de rigor técnico; NO autoriza ejecución)
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (Sec. C.4 y Sec. G.1)
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md (Sec. 4 — CaseFlow Work Item Main)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 10.7, 10.21, 10.22, 17.4–17.5, 18.9, RN-26, RN-28)
- docs/sdd/templates/SPEC_TEMPLATE.md
- knowledge/OPEN_QUESTIONS.md (KB-Q06)

TAREAS INDEPENDIENTES (EJECUTABLES INCLUSO CON KB-Q06 ABIERTO)
1. Comprueba primero en la documentación aprobada y en `OPEN_QUESTIONS.md` si `KB-Q06` ya tiene decisión registrada sobre:
   - Catálogo oficial de etiquetas y significados (`languageCode` coherente con el esquema, actualmente `1033`).
   - Alcance: `Global Choice` (solo si hay necesidad aprobada de reutilización entre columnas) vs `Local Choice`.
   - Obligatoriedad (`required: true` objetivo según Sec. 10.7; eventual fase transitoria opcional si existen registros previos).
   - Valor por defecto (sin default salvo aprobación explícita; nunca como sustituto de clasificación histórica).
   - Estrategia de datos existentes (regla por caso, exclusión de expedientes cerrados `RN-28`).
2. Si tienes acceso autorizado de solo lectura a `{ENV_ALIAS}` y al repositorio `allsetic-dataverse-engine`:
   - Inspecciona metadatos reales de `al_workitem` (verificando si `al_workitemtype` sigue ausente o existe con algún conflicto).
   - Obtén únicamente recuentos agregados de `al_workitem` (activos vs cerrados/completados, sin extraer PII).
   - Revisa `allsetic-dataverse-engine` (`SchemaDefinition`, servicio de Choices/columnas, `SchemaValidator`) para confirmar: (a) que omitir `value` en opciones nuevas delega la asignación a Dataverse sin poner `0`, y (b) si el motor soporta actualizar `RequiredLevel`/`defaultOption` tras la creación.
   - Analiza impacto en `schemas/caseflow-ui.yaml` (`CaseFlow Work Item Main` y vistas de `al_workitem`) y en `CaseFlow.Plugins` (`US-04.2`).
3. Si `KB-Q06` sigue SIN aprobación registrada:
   - Actualiza `US-04.8-spec.md` con los hallazgos de solo lectura (`[OBSERVADO]`), prepara una única lista agrupada de preguntas para negocio y **DETENTE AQUÍ**. PROHIBIDO avanzar a Fase 2/3 con opciones ficticias o tipo `Text`.
```

> **Gate humano 1 (BLOQUEANTE — `KB-Q06` / `US-04.8/CA-01`):** Negocio y responsables técnicos deben aprobar y registrar formalmente el catálogo oficial, alcance Global/Local, obligatoriedad, default y política de registros existentes antes de desbloquear la Fase 2.

---

## Fase 2 — Plan técnico incremental, UI, validación y estrategia de datos (Solo tras aprobar `KB-Q06`)

```text
Actúa como Arquitecto de Dataverse y especialista ALM siguiendo SDD.
PRERREQUISITO: `KB-Q06` está formalmente aprobado y registrado en la Spec.
NO modifiques YAML, código ni Dataverse todavía.

ENTRADAS
- Spec actualizada con catálogo aprobado: `docs/sdd/epic-04/specs/US-04.8-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Redacta el Plan técnico siguiendo `PLAN_TEMPLATE.md`:
   - **Cambio mínimo en `schemas/caseflow.yaml`:**
     - Variante Global aprobada: `choices:` (`workitemtype`, `displayName: Work Item Type`, `global: true`, opciones con `label` sin `value` manual) + columna en `workitem` (`name: workitemtype`, `type: Choice`, `globalChoice: workitemtype`, `required` según fase acordada).
     - Variante Local aprobada: columna en `workitem` (`name: workitemtype`, `type: Choice`, `options:` con `label` sin `value` manual, sin crear Global Choice redundante).
     - `defaultOption` solo si fue aprobado expresamente.
     - Delta exacto esperado sobre el inventario real: `+1` columna (`al_workitem.al_workitemtype`) y, solo si es Global nuevo, `+1` Global Choice; 0 cambios en otras tablas, relaciones o claves.
   - **Cambio en `schemas/caseflow-ui.yaml`:** incorporación de `al_workitemtype` en `CaseFlow Work Item Main` y vistas operativas de `al_workitem`, conservando todos los GUID/IDs existentes.
   - **Coordinación con `US-04.2` (`CaseFlow.Plugins`):** validación server-side de obligatoriedad y valor válido en `Create`/`Update` de nuevos `al_workitem` (sin romper consultas de trabajos cerrados, `RN-28`).
   - **Estrategia de datos existentes (solo si el conteo de Fase 1 > 0):** secuencia por fases (opcional -> backfill idempotente acotado solo sobre alcance autorizado excluyendo expedientes cerrados -> verificación -> obligatoriedad) y plan de recuperación sin borrado destructivo de la columna.
2. Descompone tareas siguiendo `TASKS_TEMPLATE.md` conservando `US-04.8.T01`, `US-04.8.T02`, `US-04.8.T03` y `KB-US-04.8-R01`.

Detente para Gate humano 2.
```

> **Gate humano 2:** Revisar delta mínimo YAML/UI/Plugins y plan de compatibilidad de datos existentes antes de editar archivos.

---

## Fase 3 — Implementación local, pruebas unitarias y `plan` de solo lectura

```text
Implementa ÚNICAMENTE el plan aprobado de `US-04.8` en `allsetic-dataverse-engine` (YAML + tests) y, si ya existe, en `CaseFlow.Plugins` (`US-04.2`).
NO ejecutes `apply` ni backfill en DEV todavía. Cero secretos ni GUIDs privados.

REGLAS DE IMPLEMENTACIÓN
1. Edita `schemas/caseflow.yaml` y `schemas/caseflow-ui.yaml` exactamente con el catálogo aprobado en `KB-Q06` (nunca `Text`, nunca valores numéricos hardcodeados para opciones nuevas).
2. Actualiza los tests existentes que excluían `al_workitemtype` sin debilitar ninguna otra aserción; añade tests que verifiquen: catálogo exacto, alcance Global/Local, ausencia de `value` forzado, detección de conflictos y compatibilidad de `caseflow-ui.yaml`.
3. Si `CaseFlow.Plugins` (`US-04.2`) ya está implementado, añade validación server-side de `al_workitemtype` y sus tests unitarios (`US-04.8/T-NEG-02`).
4. Ejecuta validaciones locales (y `plan` de solo lectura si autorizado en `{ENV_ALIAS}`):
   - Suite de tests del motor (`dotnet test`)
   - `dotnet run -- validate schemas/caseflow.yaml` y `validate schemas/caseflow-ui.yaml`
   - `dotnet run -- plan schemas/caseflow.yaml --env {ENV_ALIAS}` y `plan schemas/caseflow-ui.yaml --env {ENV_ALIAS}`
   - Confirmar que el delta contiene exclusivamente la columna/Choice previstos y las actualizaciones de UI aprobadas, con `0` conflictos (`CONFLICT`/`UNSUPPORTED UPDATE`).

Detente y presenta el delta exacto del `plan` para Gate humano 3.
```

> **Gate humano 3:** Verificar que el `plan` muestra exclusivamente el delta aditivo aprobado antes de autorizar `apply` en DEV.

---

## Fase 4 — Despliegue incremental en DEV, verificación de idempotencia y sincronización

```text
Actúa como Ingeniero ALM y QA para completar `US-04.8` en DEV.

PRERREQUISITO OBLIGATORIO
Ejecuta esta fase SOLO con autorización explícita de sesión en `{ENV_ALIAS}` (solución `CaseFlow`). Una autorización para crear la columna NO autoriza automáticamente un backfill sobre registros existentes.

SECUENCIA DE VALIDACIÓN EN DEV
1. Despliegue idempotente del modelo:
   - `dotnet run -- apply schemas/caseflow.yaml --env {ENV_ALIAS}`
   - `dotnet run -- plan schemas/caseflow.yaml --env {ENV_ALIAS}` (esperado: `100 % [NO CHANGE]`, `US-04.8/CA-02`)
   - `dotnet run -- verify schemas/caseflow.yaml --env {ENV_ALIAS}` (verificar pertenencia a `CaseFlow` y recuperar los valores enteros reales `12091xxxx` asignados por Dataverse).
2. Despliegue idempotente de UI (si autorizado en la sesión):
   - `dotnet run -- apply schemas/caseflow-ui.yaml --env {ENV_ALIAS}` (con `--approve-updates` solo si está explícitamente aprobado)
   - `dotnet run -- plan schemas/caseflow-ui.yaml --env {ENV_ALIAS}` (`[NO CHANGE]`) y `verify` (FetchXML smoke tests OK).
3. Verificación funcional y de compatibilidad (`US-04.8/CA-03`, `T-NEG-02`):
   - Comprobar recuentos de `al_workitem` antes/después y confirmar que ningún trabajo histórico/cerrado fue corrompido ni modificado retroactivamente (`RN-28`).
   - Comprobar creación de nuevo `al_workitem` con categoría válida y rechazo de categoría nula/inválida si `US-04.2` está desplegado.
4. Registrar evidencias en `docs/sdd/templates/EVIDENCE_TEMPLATE.md` (incluyendo los valores enteros reales recuperados de Dataverse, sin secretos ni URLs/GUIDs privados), sincronizar `docs/sdd/epic-04/specs/US-04.8-spec.md` (4 dimensiones) y redactar `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate humano 4:** Revisión final por Kevin y María; validar que las 4 dimensiones y cualquier backfill pendiente queden documentados con honestidad.
