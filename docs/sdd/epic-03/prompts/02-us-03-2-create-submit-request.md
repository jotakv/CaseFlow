# Prompt 02 — US-03.2: Crear y enviar solicitud (SDD AI-first)

> **Estado:** BORRADOR operativo. **Aviso de control:** la lectura de este prompt **NO** autoriza cambios en Dataverse, formularios de Power Pages, publicación del sitio ni pruebas remotas sin confirmación explícita de alcance en la sesión (`AGENTS.md` y [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 18.9).

- **Historia:** Como ciudadano quiero presentar una solicitud de licencia y obtener referencia ([Backlog V1.1 — US-03.2](../../../CaseFlow_Product_Backlog_V1.1.md#us-032--crear-y-enviar-solicitud)).
- **Responsable / Revisor propuesto:** María / Kevin · **Prioridad:** `P0` · **Estimación Backlog:** `5 h` · **Sprint:** `1`
- **Dependencias:** [US-03.1](../specs/US-03.1-spec.md) (autenticación ciudadana), [US-04.1](../../epic-04/specs/US-04.1-spec.md) (y [US-04.2](../../epic-04/specs/US-04.2-spec.md) validación server-side).
- **Especificación viva:** [US-03.2-spec.md](../specs/US-03.2-spec.md) · **Guía de épica:** [EPIC 03 README](../README.md) · **Workflow:** [WORKFLOW.md](../../WORKFLOW.md)
- **Subtareas del backlog:**
  - `US-03.2.T01` — Crear formulario y catálogo de tipos.
  - `US-03.2.T02` — Vincular solicitante autenticado en servidor.
  - `US-03.2.T03` — Integrar envío controlado y confirmación.
- **Criterios de aceptación:**
  - `US-03.2/CA-01` — Una solicitud válida queda en Dataverse como `Submitted`.
  - `US-03.2/CA-02` — Se muestra referencia (`al_requestnumber`, `CF-XXXXXX`).
  - `US-03.2/CA-03` — Datos inválidos o identidad manipulada se rechazan.
- **Reglas y decisiones clave:** `RF-01`–`RF-06`, `RN-01`–`RN-07`, `RN-15`, `RN-17`, `RN-20`, `RN-22`, `ADR-003`, `ADR-007`, [KB-Q07](../../../../knowledge/OPEN_QUESTIONS.md) (no asumir invocación directa de Custom API desde portal), `DP-01` (`al_licensedetails` `[NO EXISTE EN DEV / PENDIENTE]`), `DP-08` (`RF-35` / `al_documentrecord` `[NO EXISTE EN DEV / PENDIENTE]`).
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE.md](../../templates/SPEC_TEMPLATE.md), [PLAN_TEMPLATE.md](../../templates/PLAN_TEMPLATE.md), [TASKS_TEMPLATE.md](../../templates/TASKS_TEMPLATE.md), [EVIDENCE_TEMPLATE.md](../../templates/EVIDENCE_TEMPLATE.md), [HANDOFF_TEMPLATE.md](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery de contrato backend y refinamiento de Spec (Solo lectura / documental)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse, formularios, plugins ni el sitio Power Pages todavía.

CONTEXTO MÍNIMO A LEER
- AGENTS.md y docs/sdd/WORKFLOW.md
- docs/sdd/epic-03/README.md
- docs/sdd/epic-03/specs/US-03.2-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-04/specs/US-04.1-spec.md y docs/sdd/epic-04/specs/US-04.2-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.1–2.3 y 3) y docs/sdd/epic-05/specs/US-05.1-spec.md
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (Sec. C.1, C.2, D, E, F)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 5.1–5.4, 6.1–6.4, 7.1, 8, 10.4–10.5, 11.2, 14.1, 21)
- docs/CaseFlow_Product_Backlog_V1.1.md (US-03.2 y Sec. 8)
- knowledge/CONFLICTS.md (KB-C01, KB-C04, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q06, KB-Q07)

OBJETIVO
Refinar y validar `docs/sdd/epic-03/specs/US-03.2-spec.md` para cerrar el Gate 1:
1. Alinear con Kevin el mecanismo exacto de entrada desde Power Pages hacia el backend (`KB-Q07`, Backlog Sec. 8): confirmar Opción A (Basic/Multistep Form con asociación server-side de `contact` + Plugin síncrono de `US-04.2`/`US-04.1` en PreOperation/PostOperation) sin asumir invocación directa no soportada de Custom API desde navegador.
2. Confirmar el filtrado de `al_requesttype` (`al_isactive = true`, `al_portalenabled = true`, vigencia `al_validfrom`/`al_validto`) en cliente y servidor (`RN-03`, `RN-22`).
3. Confirmar los campos núcleo obligatorios de `al_request` (`al_requesttypeid`, `al_name`, `al_description`), asignación server-side de `al_sourcechannel = 120910000 (Power Pages)`, `al_applicantcontactid`, `al_submittedon` (`RN-05`) y lectura de `al_requestnumber` (`CF-{SEQNUM:6}`, `RN-01`).
4. Confirmar el comportamiento de borrador `Draft (120910000)` → `Submitted (120910001)` (`RF-02`) y compatibilidad directa con el trigger `al_requeststatus eq 120910001` de `US-05.1`.
5. Mantener explícitamente excluidas las extensiones condicionales `[NO EXISTE EN DEV / PENDIENTE]`: `al_licensedetails` (`DP-01` / `G.01`) y adjuntos `RF-35` / `al_documentrecord` (`DP-08` / `C.04`).

REGLAS ESTRICTAS
- Cero secretos, cero URLs reales de organización ni GUIDs privados.
- No inventes columnas ni valores de Choice; usa únicamente metadatos `al_*` / `12091*` verificados.
- Conserva `Estado: BORRADOR` hasta aprobación humana registrada.
```

> **Gate humano 1:** María y Kevin aprueban `US-03.2-spec.md` y cierran el patrón de entrada server-side de `KB-Q07` antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y descomposición de tareas (Sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform.
NO modifiques Dataverse ni publiques cambios en Power Pages todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-03/specs/US-03.2-spec.md
- Acuerdo cerrado de KB-Q07 con EPIC 04 (US-04.1 / US-04.2)
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md y docs/sdd/templates/TASKS_TEMPLATE.md

OBJETIVO
Generar el Plan técnico y el desglose de tareas para `US-03.2`:
1. Formulario y catálogo de tipos (`US-03.2.T01`):
   - Diseñar vista Dataverse dedicada para selector de portal en `al_requesttype` (`al_isactive = true`, `al_portalenabled = true`, vigente, sin columnas internas de equipos).
   - Diseñar formulario Dataverse específico para alta en portal sobre `al_request` (solo columnas públicas de entrada; sin `ownerid`, sin `al_applicantcontactid`, sin `al_routingkey`, sin `al_requeststatus` editable libremente).
   - Diseñar Basic Form / Multistep Form en Power Pages con validación UX cliente clara y accesible (Sec. 15.2, 15.6).
2. Vinculación server-side del solicitante (`US-03.2.T02`):
   - Configurar *Associate Current Portal User on Insert* hacia `al_applicantcontactid` y `Entity Form Metadata` en servidor para `al_sourcechannel = 120910000`.
   - Configurar Table Permissions: `CF - Applicant - RequestType Catalog` (`Global`, `Read`, `AppendTo`) y ampliar `CF - Applicant - Request (Contact)` (`Contact` sobre `al_contact_request_applicant`, `Read`/`Create`/`Write`/`Append`/`AppendTo`, **`Delete = No`**).
3. Envío controlado y confirmación (`US-03.2.T03`):
   - Definir paso de envío `Draft (120910000)` → `Submitted (120910001)` validado en servidor por `US-04.1`/`US-04.2` + `US-04.6` (`al_statushistory`), protección anti-doble clic y página de confirmación mostrando `al_requestnumber` (`CF-XXXXXX`) y `al_submittedon`.
4. Tareas y pruebas:
   - Mantener `US-03.2.T01`..`T03` y prefijo `KB-US-03.2-R01` para preparación documental.
   - Incluir guion exacto de pruebas para `CA-01`, `CA-02`, `CA-03` (campos vacíos, tipo inactivo/no-portal, inyección de `{CONTACT_B_GUID}`, `ownerid` y `Approved`), `T-POS-01` (borrador), `T-NEG-01` (edición bloqueada post-envío) y `T-NEG-02` (anónimo).

Detente y solicita aprobación del Plan antes de iniciar la Fase 3.
```

> **Gate humano 2:** María revisa el diseño del formulario, los permisos y el acoplamiento con `US-04.1`/`US-04.2` antes de autorizar cambios en DEV.

---

## Fase 3 — Implementación controlada en bucle acotado (Requiere autorización explícita en DEV)

```text
Implementa ÚNICAMENTE el plan aprobado para `US-03.2` en el entorno DEV autorizado `{ENV_ALIAS}`.

PRERREQUISITO OBLIGATORIO
- Confirmar autorización explícita en esta sesión para modificar componentes en `CaseFlow` y Power Pages (Spec v2, Sec. 18.9).
- Verificar que `US-03.1` está operativa en DEV y comprobar si `US-04.1` y `US-04.2` están desplegados en DEV; si el backend aún no está desplegado, completar únicamente la creación de vistas/formularios/permisos locales y registrar el bloqueo para las pruebas de rechazo server-side de Fase 4.

SECUENCIA CONTROLADA
1. `US-03.2.T01`: Crear vista filtrada de `al_requesttype` y formulario dedicado de alta en `al_request` dentro de `CaseFlow` (sin alterar `CaseFlow Request Main` de back-office); crear página autenticada "Nueva solicitud" protegida por `CF External Applicant`.
2. `US-03.2.T02`: Configurar asociación server-side de `al_applicantcontactid`, metadato server-side `al_sourcechannel = 120910000` y Table Permissions acordadas (confirmando `Delete = No` y cero acceso `Global` en `al_request`).
3. `US-03.2.T03`: Integrar el paso de envío controlado conforme al acuerdo de `KB-Q07`, deshabilitar doble envío en UX y configurar pantalla de confirmación con `al_requestnumber` y `al_submittedon`.
4. Revisión pre-publicación (Gate 3): verificar que no hay columnas prohibidas en el formulario ni `Webapi/al_request/fields = *`, que no se referencian `al_licensedetails` ni `al_documentrecord`, y presentar diff saneado antes de publicar el sitio.
```

> **Gate humano 3:** Validar configuración de formulario, asociación server-side de Contact y Table Permissions antes de autorizar la publicación en Power Pages DEV.

---

## Fase 4 — Validación funcional, anti-suplantación, evidencias y handoff

```text
Actúa como ingeniero de QA y arquitecto revisor para cerrar `US-03.2` con evidencia real.

SECUENCIA DE VALIDACIÓN EN DEV (solo datos y contactos sintéticos)
1. **US-03.2/CA-01 (Envío válido):** con `Contact A` sintético y tipo activo/portal-habilitado, enviar solicitud → verificar en Dataverse `al_requeststatus = 120910001 (Submitted)`, `al_sourcechannel = 120910000`, `al_applicantcontactid = {CONTACT_A_GUID}`, `al_submittedon` poblado en servidor y fila en `al_statushistory`.
2. **US-03.2/CA-02 (Confirmación y referencia):** verificar que la pantalla de confirmación muestra `al_requestnumber` (`CF-XXXXXX`) y `al_submittedon` exactos.
3. **US-03.2/CA-03 (Datos inválidos e identidad manipulada):**
   - (a) Enviar con campos obligatorios vacíos → bloqueo cliente y servidor.
   - (b) Forzar un `al_requesttype` inactivo (`al_isactive = false`) o `al_portalenabled = false` → rechazo en servidor (`RN-03`, `RN-22`).
   - (c) Manipular payload HTTP intentando inyectar `al_applicantcontactid = {CONTACT_B_GUID}`, `ownerid` o `al_requeststatus = 120910010 (Approved)` → rechazo en servidor y `0` registros creados a nombre de `Contact B`.
4. **US-03.2/T-POS-01, T-NEG-01 y T-NEG-02:** probar guardado en `Draft` vs envío posterior (`al_submittedon != createdon`), bloqueo de edición tras `Submitted` y bloqueo a visitante anónimo.

REGISTRO Y SINCRONIZACIÓN
- Documentar resultados en `docs/sdd/epic-03/evidences/US-03.2-evidence.md` siguiendo `docs/sdd/templates/EVIDENCE_TEMPLATE.md` (sin secretos, sin URLs reales ni PII).
- Si `US-04.1`/`US-04.2` no están desplegados en DEV, marcar explícitamente como `Blocked` la verificación server-side de `CA-03` y `al_statushistory` (nunca marcar `Pass` con mocks).
- Actualizar estado real en `docs/sdd/epic-03/specs/US-03.2-spec.md`, redactar `HANDOFF_TEMPLATE.md` y ejecutar en local `python -X utf8 scripts/validate_knowledge.py`.
```

> **Gate humano 4:** Revisión cruzada por Kevin verificando integración con `US-04.1`/`US-04.2` y compatibilidad de disparo con `US-05.1`, antes de dar por cerrada `US-03.2`.
