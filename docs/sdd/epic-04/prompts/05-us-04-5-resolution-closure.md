# Prompt 05 — US-04.5: Aprobación, rechazo y cierre (`al_PublishResolution`)

> **Estado:** BORRADOR SDD (`2026-12-15`) · **Aviso de gobernanza:** este prompt es una guía operativa reutilizable; leerlo **no** autoriza cambios de esquema ni despliegues en Dataverse. Toda escritura remota exige confirmación explícita del alcance en la sesión activa ([WORKFLOW](../../WORKFLOW.md), [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) Sec. 18.9).

- **Historia:** Como aprobador quiero registrar una resolución válida y trazable ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-045--aprobación-rechazo-y-cierre)).
- **Spec viva:** [US-04.5-spec.md](../specs/US-04.5-spec.md) · **Guía EPIC 04:** [README](../README.md)
- **Responsable:** Kevin (revisión cruzada propuesta: María) · **Prioridad:** `P0` · **Estimación:** `5 h` · **Sprint:** `2`
- **Dependencias:** `US-04.1`, `US-04.4`, `US-04.6`, prerrequisito aditivo `G0-03` (`al_resolution.al_ispublished` y `al_publishedon`) y definiciones `DP-05` / `DP-11` (`KB-Q08`). **Desbloquea E2E de [`US-05.4`](../../epic-05/specs/US-05.4-spec.md) y `US-03.5`.**
- **Subtareas:** `US-04.5.T01` (operación de resolución `al_PublishResolution`), `US-04.5.T02` (validar trabajos requeridos y autoridad), `US-04.5.T03` (resolución vigente única y cierre), más `KB-US-04.5-R01` (desplegar `G0-03` y confirmar `DP-05` / `DP-11`).
- **Criterios de aceptación:** `US-04.5/CA-01`, `US-04.5/CA-02`, `US-04.5/CA-03` y negativos `US-04.5/T-NEG-01..03`.
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE](../../templates/SPEC_TEMPLATE.md) · [PLAN_TEMPLATE](../../templates/PLAN_TEMPLATE.md) · [TASKS_TEMPLATE](../../templates/TASKS_TEMPLATE.md) · [EVIDENCE_TEMPLATE](../../templates/EVIDENCE_TEMPLATE.md) · [HANDOFF_TEMPLATE](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery y cierre de Spec (`US-04.5-spec.md` + `G0-03` + `KB-Q08`)

```text
Actúa como Arquitecto Senior de Dataverse Plug-ins siguiendo Spec-Driven Development (SDD).
NO modifiques código, YAML ni Dataverse en esta fase.
NO copies secretos, correos reales, URLs reales de entorno ni GUIDs privados.

CONTEXTO MÍNIMO A LEER
- docs/sdd/epic-04/README.md
- docs/sdd/epic-04/specs/US-04.5-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.4 G0-03, Sec. 3 G0-04)
- docs/sdd/epic-05/specs/US-05.4-spec.md (Sec. 3 y Sec. 4 — trigger al_ispublished eq true and al_iscurrent eq true, prohibición de al_internalnotes)
- docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md (Sec. 3 y 5 — al_AutoCloseOnResolutionNotification)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 6.3, 7.4, 8, 10.10, 10.22, 10.26, 12.4, 21.1 DP-05/DP-11)
- docs/sdd/templates/SPEC_TEMPLATE.md
- knowledge/CONFLICTS.md (KB-C06, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q08)

OBJETIVO
Audita y refina `docs/sdd/epic-04/specs/US-04.5-spec.md` (manteniendo `Estado: BORRADOR` hasta aprobación humana) para cerrar:
1. Prerrequisito aditivo `G0-03`: verificar en solo lectura (si tienes acceso autorizado a `{ENV_ALIAS}`) si `al_resolution.al_ispublished` (`Boolean`, default `false`) y `al_resolution.al_publishedon` (`DateTime` UTC) ya existen en `CaseFlow` (`KB-Q04`).
2. Contrato congelado `al_PublishResolution` (`G0-04`): `RequestId`, `Decision` (`120910000`/`120910001`), `Reason`, `PublicMessage`, `InternalNotes`, `EffectiveFrom`, `EffectiveTo`, `OperationKey`, `CorrelationId` -> `Success`, `ResolutionId`, `VersionNumber`, `WasDuplicate`.
3. Validaciones innegociables:
   - Autoridad estricta: rol efectivo `CaseFlow - Approver` (`RN-14`, `RN-21`, `DP-05`); jamás aceptar aprobación solo por ser `ownerid`, `Officer`, `Technician` o `Administrator`.
   - Evidencia técnica completa: todos los `al_workitem` obligatorios en `Accepted (120910005)` cuando `al_requesttype.al_requirestechnicalwork == true`, y 0 `al_informationrequest` en `Open (120910000)`.
   - `Reason` y `PublicMessage` obligatorios no vacíos; separación estricta de `InternalNotes`; fechas `EffectiveFrom <= EffectiveTo`.
   - Unicidad atómica de resolución vigente (`al_iscurrent = true`), cadena `al_supersedesresolutionid` sin ciclos (`RN-16`) y bloqueo de rectificación si no existe política aprobada.
   - Bloqueo post-resolución (`RN-15`) y prohibición de enviar correos dentro de la transacción (`RN-18`).
4. Política de cierre (`Approved`/`Rejected` -> `Closed 120910012`):
   - Verificar `DP-11` / `KB-Q08` y el uso conservador de `al_AutoCloseOnResolutionNotification` (default `no` -> cierre manual autorizado, exigiendo resolución publicada + registro de comunicación en `al_communicationlog`, sin desactivar `statecode` según `ADR-005`).

Detente y presenta las preguntas de `DP-05` / `DP-11` para Gate humano 1.
```

> **Gate humano 1:** Kevin, María y responsable de producto aprueban `US-04.5-spec.md` y registran el criterio vigente de `DP-05` y `DP-11`/`KB-Q08` antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico (cambio aditivo `G0-03` + `al_PublishResolution` + cierre)

```text
Actúa como Arquitecto de Dataverse Plug-ins y especialista ALM siguiendo SDD.
NO modifiques código, YAML ni Dataverse todavía.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-04/specs/US-04.5-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`, `docs/sdd/templates/ADR_TEMPLATE.md`

TAREAS
1. Redacta el Plan técnico siguiendo `PLAN_TEMPLATE.md`:
   - **Bloque A (Cambio aditivo `G0-03` en `allsetic-dataverse-engine`):** añadir `al_ispublished` (`Boolean`, default `false`) y `al_publishedon` (`DateTime`, `DateAndTime`, UTC) en `al_resolution` dentro de `schemas/caseflow.yaml`, actualizar formulario `CaseFlow Resolution Main` en `schemas/caseflow-ui.yaml` si aplica (solo lectura) y añadir tests en `CaseFlowEngineTests`.
   - **Bloque B (Backend C# en `CaseFlow.Plugins`):**
     - `Domain/ResolutionPolicy.cs`: validaciones de decisión, `Reason`, `PublicMessage`, vigencias, trabajos obligatorios `Accepted`, segregación `CaseFlow - Approver` y política de cierre `DP-11`.
     - `Services/ResolutionService.cs`: arbitraje optimista por `RowVersion` de `al_request`, idempotencia por `OperationKey`, unicidad de `al_iscurrent = true`, alta atómica de `al_resolution` (`al_ispublished = true`, `al_publishedon = utcNow()`), transición a `Approved`/`Rejected` (`al_resolvedon = utcNow()`) y escritura de `al_statushistory` (`US-04.6`).
     - `CustomApis/PublishResolutionPlugin.cs` + integración de la transición `Close` en `US-04.1` respetando `al_AutoCloseOnResolutionNotification`.
     - Manifiesto reproducible de registro de `al_PublishResolution` en `CaseFlow`.
2. Descompone tareas siguiendo `TASKS_TEMPLATE.md` conservando `US-04.5.T01`, `US-04.5.T02`, `US-04.5.T03` y `KB-US-04.5-R01`.

Detente para Gate humano 2.
```

> **Gate humano 2:** Aprobar cambio aditivo `G0-03`, arquitectura atómica de `al_PublishResolution` y política de cierre antes de implementar.

---

## Fase 3 — Implementación en bucle acotado y pruebas unitarias

```text
Implementa ÚNICAMENTE el plan aprobado de `US-04.5` en los repositorios locales autorizados (`allsetic-dataverse-engine` para `G0-03` y `CaseFlow.Plugins` para `al_PublishResolution`).
NO ejecutes `apply` ni registres componentes en DEV todavía. Cero secretos ni GUIDs privados.

REGLAS DE IMPLEMENTACIÓN
1. En `schemas/caseflow.yaml`, añade únicamente `al_ispublished` y `al_publishedon` a `al_resolution` (cero cambios destructivos) y valida con `dotnet test` + `validate`.
2. En `CaseFlow.Plugins`, implementa `al_PublishResolution` con todos los parámetros/salidas congelados en `G0-04`, garantizando:
   - Comprobación estricta de rol `CaseFlow - Approver`.
   - Verificación de todos los `al_workitem` obligatorios `Accepted (120910005)` y 0 `al_informationrequest` `Open`.
   - Validación de `Reason` y `PublicMessage` no vacíos; cero exposición de `InternalNotes` en errores/trazas.
   - Idempotencia por `OperationKey` y unicidad atómica de `al_iscurrent = true`.
   - Cero envíos de correo dentro de la transacción (`RN-18`).
   - Transición `Close` condicionada a resolución publicada + comunicación registrada + política `DP-11`, manteniendo `statecode = 0`.
3. Implementa pruebas unitarias completas en `CaseFlow.Plugins.Tests` cubriendo `US-04.5/CA-01`, `CA-02`, `CA-03` y `T-NEG-01..03`.

Presenta diff, resultados de tests y `plan` de solo lectura (si autorizado) para Gate humano 3.
```

> **Gate humano 3:** Revisar diff, `plan` aditivo de `G0-03` y tests unitarios 100% PASS antes de autorizar despliegue en DEV.

---

## Fase 4 — Despliegue en DEV (`G0-03` + API), pruebas concurrentes y sincronización

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para validar `US-04.5` en DEV.

PRERREQUISITO OBLIGATORIO
Ejecuta esta fase SOLO con autorización explícita de sesión en `{ENV_ALIAS}` (solución `CaseFlow`) y datos sintéticos.

SECUENCIA DE VALIDACIÓN EN DEV
1. Aplicar y verificar en `CaseFlow` las columnas aditivas `al_resolution.al_ispublished` y `al_publishedon` (`G0-03`) confirmando idempotencia (`plan` -> `[NO CHANGE]`).
2. Registrar/actualizar `al_PublishResolution` en `CaseFlow` según el manifiesto de Fase 3.
3. Ejecutar pruebas reales con identidades sintéticas (`Approver`, `Officer`, `Technician`, `Administrator`):
   - `US-04.5/CA-01`: aprobar un expediente y rechazar otro como `Approver` -> verificar `al_resolution` (`v1`, `al_iscurrent = true`, `al_ispublished = true`, `al_publishedon` UTC), `al_request` (`Approved`/`Rejected`, `al_resolvedon` UTC) y `al_statushistory`.
   - `US-04.5/CA-02`: intentos desde `Officer`/`Technician`/`Administrator` sin rol `Approver`, intentos con `al_workitem` pendiente, sin `Reason` o sin `PublicMessage`, o `Close` sin comunicación registrada -> todos rechazados limpiamente.
   - `US-04.5/CA-03`: reintento secuencial y 2 llamadas concurrentes paralelas con misma `OperationKey` -> exactamente 1 `al_resolution` vigente y `WasDuplicate = true`.
   - `US-04.5/T-NEG-01..03`: edición post-resolución bloqueada (`RN-15`), `EffectiveFrom > EffectiveTo` rechazado, y coordinación con María para prueba E2E con `US-05.4` verificando que `al_internalnotes` nunca se expone y que un fallo de notificación no revierte la resolución (`RN-18`).
4. Registrar evidencias con `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, sincronizar `docs/sdd/epic-04/specs/US-04.5-spec.md` (4 dimensiones) y redactar `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate humano 4:** Revisión de evidencias por Kevin y validación cruzada con María (`US-05.4`).
