# Prompt 02 — US-04.2: Plugins de validación anti-bypass CRUD

> **Estado:** BORRADOR SDD (`2026-12-15`) · **Aviso de gobernanza:** este prompt es una guía operativa reutilizable; leerlo **no** autoriza operaciones remotas sobre Dataverse ni registro de Plugin Steps. Toda escritura remota exige confirmación explícita del alcance en la sesión activa ([WORKFLOW](../../WORKFLOW.md), [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) Sec. 18.9).

- **Historia:** Como responsable técnico quiero impedir modificaciones que vulneren las reglas de negocio ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-042--plugins-de-validación)).
- **Spec viva:** [US-04.2-spec.md](../specs/US-04.2-spec.md) · **Guía EPIC 04:** [README](../README.md)
- **Responsable:** Kevin (revisión cruzada propuesta: María) · **Prioridad:** `P0` · **Estimación:** `6 h` · **Sprint:** `1`
- **Dependencias:** `US-04.1` ([US-04.1-spec.md](../specs/US-04.1-spec.md)).
- **Subtareas:** `US-04.2.T01` (registrar plugins en operaciones relevantes), `US-04.2.T02` (validar campos protegidos, reglas XOR y relaciones), `US-04.2.T03` (crear pruebas de bypass por CRUD), más `KB-US-04.2-R01` (inventariar mensajes reales habilitados en DEV).
- **Criterios de aceptación:** `US-04.2/CA-01`, `US-04.2/CA-02`, `US-04.2/CA-03` y negativos `US-04.2/T-NEG-01..04`.
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE](../../templates/SPEC_TEMPLATE.md) · [PLAN_TEMPLATE](../../templates/PLAN_TEMPLATE.md) · [TASKS_TEMPLATE](../../templates/TASKS_TEMPLATE.md) · [EVIDENCE_TEMPLATE](../../templates/EVIDENCE_TEMPLATE.md) · [HANDOFF_TEMPLATE](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery de mensajes reales y cierre de Spec (`US-04.2-spec.md`)

```text
Actúa como Arquitecto Senior de Dataverse Plug-ins y Seguridad siguiendo Spec-Driven Development (SDD).
NO escribas código ni modifiques Dataverse en esta fase.
NO copies secretos, correos reales, URLs reales de entorno ni GUIDs privados.

CONTEXTO MÍNIMO A LEER
- docs/sdd/epic-04/README.md
- docs/sdd/epic-04/specs/US-04.2-spec.md
- docs/sdd/epic-04/specs/US-04.1-spec.md
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 6.4, 8, 10.4–10.15, 10.22–10.26, 11.3–11.4, 19.3)
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (Sec. C–G)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3)
- docs/sdd/templates/SPEC_TEMPLATE.md
- knowledge/CONFLICTS.md y knowledge/OPEN_QUESTIONS.md

OBJETIVO
Audita y refina `docs/sdd/epic-04/specs/US-04.2-spec.md` (siguiendo `SPEC_TEMPLATE.md`, conservando `Estado: BORRADOR`):
1. Ejecuta `KB-US-04.2-R01` (en solo lectura sobre `{ENV_ALIAS}` si está autorizado): inventaría los mensajes SDK realmente habilitados para las 12 tablas `al_*` (`Create`, `Update`, `Delete`, `Assign`, `SetState`, `SetStateDynamicEntity`, `CreateMultiple`, `UpdateMultiple`, comportamiento de `Upsert`) para demostrar que no quedan rutas alternativas de bypass abiertas.
2. Verifica cada invariante de la matriz por entidad en Sec. 3.1 de `US-04.2-spec.md`:
   - Campos protegidos en `al_request` (`al_requeststatus`, `ownerid`, `al_submittedon`, `al_applicantcontactid`, `al_requesttypeid`, fechas automáticas) y bloqueo post-resolución (`RN-15`).
   - Exclusividad XOR en `al_assignment` (`al_assigneeuserid` XOR `al_assigneeteamid`) y `al_assignmentrule` (`al_targetuserid` XOR `al_targetteamid`).
   - Inmutabilidad de padres (`al_requestid`, `al_workitemid`, `al_workreportid`, `al_informationrequestid`), inmutabilidad de informes enviados (`RN-12`), revisiones (`RN-13`), resoluciones (`RN-16`) e historial (`RN-17`).
   - Bloqueo de `Delete` físico (`RN-23`) y protección de `al_requesttype` con expedientes históricos (`RN-22`, `RN-28`).
3. Confirma el mecanismo seguro de coordinación entre Custom APIs (`US-04.1`/`04.3`/`04.4`/`04.5`/`04.7`) y los plugins de `US-04.2` (marca interna en `SharedVariables` sin usar jamás `Depth > 1` como escape ciego).
4. Define la lista de comprobación de saneamiento de errores (`US-04.2/CA-03`): prohibición de stack traces, PII, `al_internalnotes` y credenciales en `InvalidPluginExecutionException` e `ITracingService`.

ENTREGA
Refina `US-04.2-spec.md` etiquetando `[OBSERVADO]` / `[ACORDADO]` / `[PROPUESTA]` / `[PENDIENTE DE VERIFICAR/DECIDIR]` y detente en Gate humano 1.
```

> **Gate humano 1:** Kevin y María aprueban la matriz de entidades, mensajes, etapas (`PreValidation`/`PreOperation`), imágenes y reglas anti-bypass antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico de registro de pasos, imágenes y tareas

```text
Actúa como Arquitecto de Dataverse Plug-ins siguiendo SDD.
NO escribas código ni registres pasos todavía.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-04/specs/US-04.2-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Redacta el Plan técnico siguiendo `PLAN_TEMPLATE.md`:
   - Tabla exacta de registro de pasos síncronos (`Plugin Type`, `Message`, `Primary Entity`, `Stage 10/20`, `ExecutionOrder`, `FilteringAttributes`, `PreImage Name & Attributes`, `RunInUserContext = CallingUser`).
   - Reglas de combinación `Target` + `PreImage` distinguiendo atributo ausente vs `null` explícito vs nuevo valor.
   - Estrategia de saneamiento centralizado de excepciones (`CaseFlowErrorSanitizer`) y mapeo a `InvalidPluginExecutionException`.
   - Plan de pruebas de bypass CRUD (Web API `POST`/`PATCH`/`DELETE`/`Assign` y SDK `Upsert`) y pruebas de no-regresión sobre operaciones legítimas (`US-04.2/CA-02`).
2. Descompone las tareas siguiendo `TASKS_TEMPLATE.md` preservando `US-04.2.T01`, `US-04.2.T02`, `US-04.2.T03`.

Detente y solicita aprobación en Gate humano 2.
```

> **Gate humano 2:** Revisar tabla completa de pasos, `FilteringAttributes` y `PreImages` (confirmando que cubren cambios de padre, estado, actor, XOR y contenido) antes de implementar.

---

## Fase 3 — Implementación en bucle acotado y pruebas unitarias de bypass

```text
Implementa ÚNICAMENTE el plan aprobado de `US-04.2` en el proyecto `CaseFlow.Plugins` y su suite `CaseFlow.Plugins.Tests`.
NO registres pasos en Dataverse todavía. Cero secretos, cero URLs privadas, cero GUIDs de entorno.

REGLAS DE IMPLEMENTACIÓN
1. Implementa los validadores puros en `Domain/Validators/` y los adaptadores `IPlugin` stateless en `Plugins/` para las tablas protegidas de `US-04.2-spec.md`.
2. Asegura el manejo exacto de `Target` + `PreImage` en actualizaciones parciales (incluyendo `null` explícito sobre lookups XOR o campos obligatorios).
3. No referencies tablas inexistentes en DEV (`al_licensedetails`, `al_documentrecord`, `al_automationoperation`, `al_workitemhistory`) ni la columna `al_workitem.al_workitemtype` (`US-04.8`).
4. Genera el manifiesto reproducible de registro de pasos e imágenes en `Registration/` dentro de la solución `CaseFlow`.
5. Crea pruebas unitarias exhaustivas de bypass CRUD y operaciones legítimas:
   - `US-04.2/CA-01`: `Update` directo de `al_requeststatus`/`ownerid`/`al_submittedon`, edición post-resolución `RN-15`, edición de `al_workreport` `Submitted`, `Delete` de históricos, cambio de padre.
   - `US-04.2/CA-02`: edición de borrador `Draft`, creación/edición de `al_assignmentrule` válida, invocación interna vía Custom API.
   - `US-04.2/CA-03`: aserción automática de que los mensajes de error no contienen stack traces, rutas de archivo, PII ni `al_internalnotes`.
   - `US-04.2/T-NEG-01..04`: `Update` parcial con `null` explícito rompiendo XOR, `Create` directo en `Approved`, `AssignRequest` directo y `Delete` de `al_requesttype` usado históricamente.

Ejecuta build y tests unitarios en el repositorio de plugins y entrega resultados + diff para Gate humano 3.
```

> **Gate humano 3:** Aprobar diff, cobertura de tests de bypass y manifiesto de pasos/imágenes antes de desplegar en DEV.

---

## Fase 4 — Registro en DEV, pruebas reales de bypass CRUD y sincronización

```text
Actúa como Ingeniero de QA y Seguridad para validar `US-04.2` en DEV.

PRERREQUISITO OBLIGATORIO
Ejecuta esta fase SOLO con autorización explícita de sesión sobre `{ENV_ALIAS}` y usando datos e identidades sintéticas.

SECUENCIA DE VALIDACIÓN EN DEV
1. Registrar todos los pasos síncronos y `PreImages` en la solución `CaseFlow` según el manifiesto de Fase 3 y verificar su presencia activa y sin duplicados.
2. Ejecutar pruebas reales de bypass por Web API / SDK (`POST`, `PATCH`, `DELETE`, `Assign`, `Upsert`) con distintos roles `CaseFlow - *`:
   - Verificar `US-04.2/CA-01` y `US-04.2/T-NEG-01..04` (rechazo síncrono, datos intactos en Dataverse).
   - Verificar `US-04.2/CA-02` (operaciones legítimas en MDA/SDK/Custom APIs siguen funcionando sin falsos positivos).
   - Verificar `US-04.2/CA-03` inspeccionando respuestas HTTP de error y Plugin Trace Logs (cero datos sensibles ni trazas internas expuestas).
3. Documentar evidencias con `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, sincronizar dimensiones **Diseñado / Creado / Desplegado / Probado** en `docs/sdd/epic-04/specs/US-04.2-spec.md` y generar cierre en `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate humano 4:** Revisión de evidencias de bypass CRUD y aceptación cruzada (Kevin / María).
