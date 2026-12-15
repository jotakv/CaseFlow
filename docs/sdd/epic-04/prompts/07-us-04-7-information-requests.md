# Prompt 07 — US-04.7: Gestionar requerimientos de información (`al_RequestAdditionalInfo` y `al_SubmitInformationResponse`)

> **Estado:** BORRADOR SDD (`2026-12-15`) · **Aviso de gobernanza:** este prompt es una guía operativa reutilizable; leerlo **no** autoriza cambios remotos ni despliegues en Dataverse, ni habilita la ruta externa de Power Pages mientras permanezca abierto `KB-Q07` ([OPEN_QUESTIONS](../../../../knowledge/OPEN_QUESTIONS.md), [WORKFLOW](../../WORKFLOW.md), [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) Sec. 18.9).

- **Historia:** Como funcionario quiero solicitar información y reanudar el expediente al recibir respuesta ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-047--gestionar-requerimientos-de-información)).
- **Spec viva:** [US-04.7-spec.md](../specs/US-04.7-spec.md) · **Guía EPIC 04:** [README](../README.md)
- **Responsable:** Kevin (revisión cruzada propuesta: María) · **Prioridad:** `P1` · **Estimación:** `4 h` · **Sprint:** `3`
- **Dependencias:** `US-04.1`, `US-04.2`, `US-04.6` (+ **`KB-Q07` / `DP-02` / `DP-06` y `US-03.1`/`US-03.4` bloqueantes exclusivamente para la ruta portal**).
- **Subtareas:** `US-04.7.T01` (operación de requerimiento), `US-04.7.T02` (validar contacto y respuesta), `US-04.7.T03` (transición de reanudación), más `KB-US-04.7-R01` (cerrar contrato de entrada portal `KB-Q07` y política multi-petición).
- **Criterios de aceptación:** `US-04.7/CA-01`, `US-04.7/CA-02`, `US-04.7/CA-03` y negativos `US-04.7/T-NEG-01..03`.
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE](../../templates/SPEC_TEMPLATE.md) · [PLAN_TEMPLATE](../../templates/PLAN_TEMPLATE.md) · [TASKS_TEMPLATE](../../templates/TASKS_TEMPLATE.md) · [EVIDENCE_TEMPLATE](../../templates/EVIDENCE_TEMPLATE.md) · [HANDOFF_TEMPLATE](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery, cierre de contratos propuestos y control de bloqueo `KB-Q07` (`US-04.7-spec.md`)

```text
Actúa como Arquitecto Senior de Dataverse Plug-ins y Seguridad de Portales siguiendo Spec-Driven Development (SDD).
NO escribas código ni modifiques Dataverse todavía.
NO copies secretos, correos reales, URLs reales de entorno ni GUIDs privados.

CONTEXTO MÍNIMO A LEER
- docs/sdd/epic-04/README.md
- docs/sdd/epic-04/specs/US-04.7-spec.md
- docs/sdd/epic-04/specs/US-04.1-spec.md
- docs/sdd/epic-04/specs/US-04.2-spec.md
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (Sec. C.9, C.10, E)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 5.5, 6.3, 7.2 RF-12/13, 10.4, 10.12–10.13, 10.26, 11.2, 21.1 DP-02/DP-06)
- docs/sdd/templates/SPEC_TEMPLATE.md
- knowledge/OPEN_QUESTIONS.md (KB-Q07)

OBJETIVO
Audita y refina `docs/sdd/epic-04/specs/US-04.7-spec.md` (manteniendo `Estado: BORRADOR` hasta aprobación humana) para cerrar:
1. Contratos propuestos (`[PROPUESTA]`): confirmar con Kevin y María los parámetros de `al_RequestAdditionalInfo` y `al_SubmitInformationResponse` (o el patrón alternativo de plugin síncrono sobre `Create` de `al_informationresponse` si Power Pages escribe mediante Table Permissions por Contact).
2. Validaciones obligatorias:
   - `al_requesttype.al_allowsadditionalinfo == true` para abrir requerimiento.
   - Valores reales de `al_informationstatus`: `Open (120910000)`, `Responded (120910001)`, `Cancelled (120910002)`, `Expired (120910003)`.
   - Prohibición de respuestas duplicadas, respuestas sobre peticiones no `Open` (`Responded`/`Cancelled`/`Expired`) y respuestas cruzadas de otro `Contact`.
   - Política explícita multi-petición: responder 1 petición solo cierra esa petición (`Responded` + `al_closedon` UTC), jamás cierra implícitamente otras abiertas; `al_request` retorna de `More Information Required (120910004)` a `In Review (120910003)` únicamente cuando quedan `0` peticiones `Open`.
   - Prohibición total de `More Information Required (120910004) -> Closed (120910012)` y de rechazo automático por vencimiento sin regla aprobada.
3. Separación estricta de bloqueo portal (`KB-Q07` / `DP-02` / `DP-06`):
   - Verificar si ya existe acuerdo de mecanismo fiable de vinculación sesión Power Pages -> `contact`.
   - Si sigue abierto, mantener bloqueada la ruta `SubmissionChannel = Power Pages (120910000)` (`CF_ERR_PORTAL_AUTH_NOT_CONFIGURED`) sin inventar autenticación por `ContactId` pasado como parámetro libre.

Detente y presenta la revisión para Gate humano 1.
```

> **Gate humano 1:** Kevin, María y arquitectura confirman los contratos de `US-04.7`, la política multi-petición y el estado de `KB-Q07` antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y descomposición de tareas

```text
Actúa como Arquitecto de Dataverse Plug-ins siguiendo SDD.
NO modifiques código ni Dataverse todavía.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-04/specs/US-04.7-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`, `docs/sdd/templates/ADR_TEMPLATE.md`

TAREAS
1. Redacta el Plan técnico siguiendo `PLAN_TEMPLATE.md`:
   - `Domain/InformationRequestPolicy.cs`: elegibilidad por `al_allowsadditionalinfo`, validación de estado `Open`, validación de coincidencia `Contact` titular, prohibición de duplicados y regla de retorno multi-petición.
   - `Services/InformationRequestService.cs`: apertura atómica (`al_informationrequest` + transición `In Review -> More Information Required` + `al_statushistory`) y procesamiento de respuesta (`al_informationresponse` inmutable + `al_informationrequest = Responded` + retorno condicional a `In Review` + `al_statushistory`).
   - `CustomApis/RequestAdditionalInfoPlugin.cs` y `CustomApis/SubmitInformationResponsePlugin.cs` (o plugin de `Create` sobre `al_informationresponse` si `KB-Q07` aprueba entrada directa por Table Permissions), manteniendo bloqueada la ruta portal no verificada mientras `KB-Q07` siga abierto.
   - Manifiesto de registro en `CaseFlow`.
2. Descompone tareas siguiendo `TASKS_TEMPLATE.md` conservando `US-04.7.T01`, `US-04.7.T02`, `US-04.7.T03` y `KB-US-04.7-R01`, separando claramente el trabajo backend independiente del trabajo dependiente de Power Pages (`US-03.1`/`US-03.4`).

Detente para Gate humano 2.
```

> **Gate humano 2:** Aprobar arquitectura, política de seguridad anti-suplantación y separación frente a `KB-Q07` antes de implementar.

---

## Fase 3 — Implementación en bucle acotado y pruebas unitarias

```text
Implementa ÚNICAMENTE el plan aprobado de `US-04.7` en `CaseFlow.Plugins` y `CaseFlow.Plugins.Tests`.
NO despliegues en DEV todavía. NO construyas Power Pages aquí. Cero secretos ni GUIDs privados.

REGLAS DE IMPLEMENTACIÓN
1. Implementa `al_RequestAdditionalInfo` validando rol `Officer`, `al_allowsadditionalinfo = true`, `Question` y `Reason` no vacíos, `DueOn > utcNow()` si se informa, creación de `al_informationrequest` `Open` y transición atómica + `al_statushistory`.
2. Implementa `al_SubmitInformationResponse` (y validaciones en `US-04.2` sobre `al_informationrequest`/`al_informationresponse`) garantizando:
   - Rechazo de respuestas sobre peticiones `Responded`/`Cancelled`/`Expired` o duplicadas.
   - Rechazo de respuestas de un `Contact` distinto al `al_applicantcontactid` del expediente.
   - Rechazo explícito de canal portal sin identidad verificada si `KB-Q07` no está resuelto.
   - Política multi-petición: solo retorna `al_request` a `In Review` cuando quedan `0` peticiones `Open`, sin cerrar las demás implícitamente.
3. Escribe pruebas unitarias cubriendo `US-04.7/CA-01`, `CA-02`, `CA-03` y `T-NEG-01..03`.

Ejecuta build y tests unitarios y presenta resultados para Gate humano 3.
```

> **Gate humano 3:** Revisar diff, pruebas anti-suplantación y multi-petición 100% PASS antes de autorizar despliegue en DEV.

---

## Fase 4 — Despliegue controlado en DEV, pruebas reales y sincronización

```text
Actúa como Ingeniero de QA y Seguridad para validar `US-04.7` en DEV.

PRERREQUISITO OBLIGATORIO
Ejecuta esta fase SOLO con autorización explícita de sesión en `{ENV_ALIAS}` (solución `CaseFlow`) y datos sintéticos.

SECUENCIA DE VALIDACIÓN EN DEV
1. Registrar las operaciones y pasos de `US-04.7` en `CaseFlow` según el manifiesto de Fase 3.
2. Ejecutar pruebas reales en DEV:
   - `US-04.7/CA-01`: apertura de requerimiento como `Officer` sintético -> `al_informationrequest = Open`, `al_request = More Information Required`, `al_statushistory` creado.
   - `US-04.7/T-NEG-01`: intento sobre tipo con `al_allowsadditionalinfo = false` -> rechazado.
   - `US-04.7/T-NEG-02`: 2 peticiones abiertas -> responder 1 mantiene `More Information Required` y deja la 2ª en `Open`.
   - `US-04.7/T-NEG-03`: intento `More Information Required -> Closed` -> rechazado.
   - `US-04.7/CA-02` y `US-04.7/CA-03`: si `KB-Q07` + `US-03.1` + `US-03.4` están disponibles en DEV, ejecutar pruebas reales con `Contact A` (permitida -> `Responded` + retorno `In Review` + historial) y `Contact B` (rechazada) + intento sobre petición ya respondida (rechazado). Si `KB-Q07` / Power Pages siguen pendientes, probar el bloqueo de seguridad (`CF_ERR_PORTAL_AUTH_NOT_CONFIGURED`) y marcar explícitamente la prueba E2E de portal como `Bloqueado (KB-Q07 / US-03.4)` — jamás como aprobado.
3. Registrar evidencias en `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, sincronizar `docs/sdd/epic-04/specs/US-04.7-spec.md` (4 dimensiones) y redactar `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate humano 4:** Revisión de evidencias y confirmación de límites/bloqueos pendientes por Kevin y María.
