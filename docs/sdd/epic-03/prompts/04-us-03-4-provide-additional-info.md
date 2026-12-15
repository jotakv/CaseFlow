# Prompt 04 — US-03.4: Aportar información adicional (SDD AI-first)

> **Estado:** BORRADOR operativo. **Aviso de control:** la lectura de este prompt **NO** autoriza cambios en Dataverse, creación/publicación de formularios en Power Pages ni modificaciones de permisos sin confirmación explícita de alcance en la sesión (`AGENTS.md` y [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 18.9).

- **Historia:** Como ciudadano quiero responder a un requerimiento para continuar la tramitación ([Backlog V1.1 — US-03.4](../../../CaseFlow_Product_Backlog_V1.1.md#us-034--aportar-información-adicional)).
- **Responsable / Revisor propuesto:** María / Kevin · **Prioridad:** **`P1`** *(alcance ampliado acordado, Backlog V1.1 Sec. 10)* · **Estimación Backlog:** `4 h` · **Sprint:** `3`
- **Dependencias:** [US-03.3](../specs/US-03.3-spec.md) (consulta propia), [US-04.7](../../epic-04/specs/US-04.7-spec.md) (gestionar requerimientos de información y reanudación en backend).
- **Especificación viva:** [US-03.4-spec.md](../specs/US-03.4-spec.md) · **Guía de épica:** [EPIC 03 README](../README.md) · **Workflow:** [WORKFLOW.md](../../WORKFLOW.md)
- **Subtareas del backlog:**
  - `US-03.4.T01` — Mostrar requerimientos abiertos.
  - `US-03.4.T02` — Crear formulario de respuesta.
  - `US-03.4.T03` — Integrar reanudación controlada.
- **Criterios de aceptación:**
  - `US-03.4/CA-01` — Solo el destinatario responde.
  - `US-03.4/CA-02` — La respuesta queda asociada al requerimiento.
  - `US-03.4/CA-03` — Un requerimiento cerrado no admite respuesta duplicada.
- **Reglas y decisiones clave:** `RF-07`, `RF-12`, `RF-13`, `RN-02`, `RN-07`, `RN-15`, `RN-17`, `RN-20`, `ADR-003`, `ADR-007`, `DP-06`, [KB-Q07](../../../../knowledge/OPEN_QUESTIONS.md), `DP-08` (`RF-35` / `al_documentrecord` `[NO EXISTE EN DEV / PENDIENTE]`).
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE.md](../../templates/SPEC_TEMPLATE.md), [PLAN_TEMPLATE.md](../../templates/PLAN_TEMPLATE.md), [TASKS_TEMPLATE.md](../../templates/TASKS_TEMPLATE.md), [EVIDENCE_TEMPLATE.md](../../templates/EVIDENCE_TEMPLATE.md), [HANDOFF_TEMPLATE.md](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery de contrato `US-04.7` y refinamiento de Spec (Solo lectura / documental)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse, Power Pages ni plugins todavía.

CONTEXTO MÍNIMO A LEER
- AGENTS.md y docs/sdd/WORKFLOW.md
- docs/sdd/epic-03/README.md
- docs/sdd/epic-03/specs/US-03.4-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-04/specs/US-04.7-spec.md y docs/sdd/epic-04/specs/US-04.1-spec.md
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (Sec. C.9, C.10, D, E: al_informationrequest, al_informationresponse, al_informationstatus 120910000–120910003)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.1 y 2.3)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 5.2, 5.5, 6.2–6.3, 7.2, 8, 10.12–10.13, 10.26, 11.2, 14.1, 19.2, 21)
- docs/CaseFlow_Product_Backlog_V1.1.md (US-03.4, US-04.7, Sec. 8 y 10)
- knowledge/CONFLICTS.md (KB-C01, KB-C06, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q05, KB-Q07)

OBJETIVO
Revisar y refinar `docs/sdd/epic-03/specs/US-03.4-spec.md` para dejarla lista para Gate 1:
1. Cerrar las preguntas de `DP-06` con negocio (múltiples requerimientos abiertos simultáneos, tratamiento de `al_dueon` vencido sin rechazo automático según Sec. 5.5, y confirmación de que `al_reason` y `al_requestedbyuserid` no se exponen al portal).
2. Alinear con Kevin el contrato exacto con `US-04.7` bajo el acuerdo de `KB-Q07`: al crear una fila en `al_informationresponse` con `al_respondercontactid` vinculado en servidor y `al_submissionchannel = 120910000 (Power Pages)`, el servidor valida titularidad (`al_respondercontactid == al_request.al_applicantcontactid`) y estado `al_informationstatus == 120910000 (Open)`, bloquea duplicados/cierres (`120910001`/`120910002`/`120910003`), pobla `al_name` (`ApplicationRequired`) y `al_submittedon`, marca el requerimiento `Responded (120910001)` + `al_closedon` y transiciona `al_request` de `More Information Required (120910004)` a `In Review (120910003)` con traza en `al_statushistory`.
3. Confirmar jerarquía de Table Permissions `Parent`: `al_request` (`Contact`) → `al_informationrequest` (`Parent`, relación `al_request_informationrequest`) → `al_informationresponse` (`Parent`, relación `al_informationrequest_informationresponse`), con `Delete = No` y sin `Write` post-envío.
4. Mantener explícitamente fuera de MVP los adjuntos (`al_documentrecord`, `RF-35`, `DP-08` `[NO EXISTE EN DEV / PENDIENTE]`).

REGLAS ESTRICTAS
- Cero secretos, cero correos reales, cero URLs reales de entornos Dataverse ni GUIDs privados.
- No asumir invocación directa de Custom API desde Power Pages sin respaldo de `KB-Q07`.
- Conserva `Estado: BORRADOR` hasta aprobación humana.
```

> **Gate humano 1:** María y Kevin aprueban `US-03.4-spec.md`, confirman el contrato de `US-04.7` y registran el alcance de `DP-06` antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y descomposición de tareas (Sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform.
NO modifiques Dataverse ni Power Pages todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-03/specs/US-03.4-spec.md
- Contrato aprobado de US-04.7 y KB-Q07
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md y docs/sdd/templates/TASKS_TEMPLATE.md

OBJETIVO
Elaborar el Plan técnico y la descomposición de tareas para `US-03.4`:
1. Visualización de requerimientos abiertos (`US-03.4.T01`):
   - Diseñar vista Dataverse pública dedicada sobre `al_informationrequest` filtrada por `al_informationstatus = 120910000 (Open)` exponiendo únicamente `al_question`, `al_publicinstruction`, `al_requestedon`, `al_dueon`, `al_informationstatus` (sin `al_requestedbyuserid` ni `al_reason` interna).
   - Integrar el bloque de requerimientos abiertos dentro de la página "Detalle de solicitud" (`US-03.3`), con aviso destacado cuando `al_requeststatus == 120910004`.
2. Formulario de respuesta (`US-03.4.T02`):
   - Diseñar formulario dedicado de alta sobre `al_informationresponse` (solo `al_response` editable por ciudadano) + Basic Form protegido por `CF External Applicant` con *Associate Current Portal User on Insert* sobre `al_respondercontactid`, `Entity Form Metadata` en servidor para `al_submissionchannel = 120910000` y poblamiento server-side de `al_name` (`ApplicationRequired`).
   - Configurar Table Permissions `CF - Applicant - InfoRequest (Parent)` (`Read`, `AppendTo`) y `CF - Applicant - InfoResponse (Parent)` (`Read`, `Create`, `Append`, sin `Write` ni `Delete`).
3. Reanudación controlada (`US-03.4.T03`):
   - Integrar el flujo de respuesta con el plugin/operación síncrona de `US-04.7` (protección anti-doble clic en UX + validación de estado `Open` y transición atómica `120910004` → `120910003` en servidor) y confirmación visual redirigiendo al detalle actualizado en estado `En revisión`.
4. Tareas y pruebas:
   - Conservar `US-03.4.T01`..`T03` y prefijo `KB-US-03.4-R01` para preparación documental.
   - Incluir guion de pruebas multi-identidad (`Contact A` vs `Contact B` + anónimo) y pruebas sobre requerimientos `Responded`, `Cancelled` y `Expired`.

Detente y solicita aprobación del Plan antes de iniciar la Fase 3.
```

> **Gate humano 2:** María revisa las Table Permissions `Parent` en dos niveles, la exclusión de campos internos y el contrato de reanudación con `US-04.7` antes de autorizar cambios en DEV.

---

## Fase 3 — Implementación controlada en bucle acotado (Requiere autorización explícita en DEV)

```text
Implementa ÚNICAMENTE el plan aprobado para `US-03.4` en el entorno DEV autorizado `{ENV_ALIAS}`.

PRERREQUISITO OBLIGATORIO
- Confirmar autorización explícita en esta sesión para modificar `CaseFlow` y Power Pages (Spec v2, Sec. 18.9).
- Verificar que `US-03.3` está operativa en DEV y comprobar si `US-04.7` está desplegada en DEV (si no lo está, construir vistas/formularios/permisos locales y registrar el bloqueo para Fase 4 sin simular reanudación desde cliente).

SECUENCIA CONTROLADA
1. `US-03.4.T01`: Crear vista pública dedicada de `al_informationrequest` en `CaseFlow` (sin `al_requestedbyuserid` ni `al_reason` interna) e integrarla en "Detalle de solicitud" mostrando los requerimientos `Open (120910000)`.
2. `US-03.4.T02`: Crear formulario dedicado de respuesta sobre `al_informationresponse` (sin exponer `al_respondercontactid` ni `al_submissionchannel` editables), crear la página/modal de respuesta con `Associate Current Portal User on Insert`, y configurar las Table Permissions `Parent` (`al_request_informationrequest` y `al_informationrequest_informationresponse`) con `Delete = No` y sin `Write` en `al_informationresponse`.
3. `US-03.4.T03`: Validar que el portal **no** escribe `al_request.al_requeststatus` directamente y delega íntegramente el cierre del requerimiento y la reanudación `120910004` → `120910003` a `US-04.7`; añadir confirmación visual saneada.
4. Revisión pre-publicación (Gate 3): verificar lista blanca de columnas, ausencia de `Webapi/.../fields = *` y permisos `Parent` exactos antes de publicar el sitio.
```

> **Gate humano 3:** Verificar que las Table Permissions `Parent` cuelgan correctamente de `CF - Applicant - Request (Contact)` (sin `Global`), que no hay campos internos expuestos y que el portal no modifica `al_requeststatus` directamente antes de publicar en DEV.

---

## Fase 4 — Validación multi-identidad, anti-duplicados, evidencias y handoff

```text
Actúa como ingeniero de QA y arquitecto revisor para cerrar `US-03.4` con evidencia real.

SECUENCIA DE VALIDACIÓN EN DEV (Contact A, Contact B y Anónimo sintéticos)
1. **US-03.4/CA-01 (Solo el destinatario responde):** con `InfoReq A` abierto sobre `Request A` (`Contact A`), intentar desde sesión `Contact B` abrir la URL directa con `{INFO_REQUEST_GUID}` o enviar `POST` a `/_api/al_informationresponses` → confirmar denegación total y `0` respuestas creadas.
2. **US-03.4/CA-02 (Respuesta asociada y reanudación controlada):** desde sesión `Contact A`, responder `InfoReq A` → verificar en Dataverse:
   - Fila creada en `al_informationresponse` con `al_informationrequestid = {INFO_REQUEST_GUID}`, `al_respondercontactid = {CONTACT_A_GUID}`, `al_submissionchannel = 120910000 (Power Pages)`, `al_submittedon` poblado.
   - `al_informationrequest` actualizado a `Responded (120910001)` con `al_closedon`.
   - `al_request` reanudado de `More Information Required (120910004)` a `In Review (120910003)` + fila en `al_statushistory`.
3. **US-03.4/CA-03 (Bloqueo de requerimiento cerrado / duplicado):** intentar reenviar respuesta sobre `InfoReq A` ya `Responded (120910001)`, así como sobre requerimientos sintéticos en `Cancelled (120910002)` y `Expired (120910003)` (tanto en UI como por URL/HTTP directo) → confirmar rechazo en servidor y `0` filas duplicadas.
4. **US-03.4/T-NEG-01, T-NEG-02 y T-NEG-03:** probar respuesta vacía, intento de manipulación de `al_respondercontactid`/`al_submissionchannel`, ausencia de `al_requestedbyuserid`/`al_reason` en DOM/red y rechazo anónimo.

REGISTRO Y SINCRONIZACIÓN
- Registrar resultados en `docs/sdd/epic-03/evidences/US-03.4-evidence.md` siguiendo `docs/sdd/templates/EVIDENCE_TEMPLATE.md` (sin secretos ni PII real).
- Si `US-04.7` aún no está desplegada en DEV, marcar como `Blocked` la prueba de reanudación y bloqueo server-side (nunca aprobar con mocks).
- Actualizar `docs/sdd/epic-03/specs/US-03.4-spec.md`, crear `HANDOFF_TEMPLATE.md` y ejecutar en local `python -X utf8 scripts/validate_knowledge.py`.
```

> **Gate humano 4:** Revisión cruzada por Kevin validando la integración `US-03.4` + `US-04.7` (incluida prueba de release del Backlog Sec. 9) y cierre formal o registro de pendientes.
