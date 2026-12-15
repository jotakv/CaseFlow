# Prompt 03 — US-03.3: Consultar solicitudes y estado (SDD AI-first)

> **Estado:** BORRADOR operativo. **Aviso de control:** la lectura de este prompt **NO** autoriza cambios en Dataverse, creación/publicación de páginas en Power Pages ni modificaciones de Table Permissions sin confirmación explícita de alcance en la sesión (`AGENTS.md` y [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 18.9).

- **Historia:** Como ciudadano quiero conocer el progreso de mis solicitudes ([Backlog V1.1 — US-03.3](../../../CaseFlow_Product_Backlog_V1.1.md#us-033--consultar-solicitudes-y-estado)).
- **Responsable / Revisor propuesto:** María / Kevin · **Prioridad:** `P0` · **Estimación Backlog:** `3 h` · **Sprint:** `2`
- **Dependencias:** [US-03.2](../specs/US-03.2-spec.md) (y [US-03.1](../specs/US-03.1-spec.md)).
- **Especificación viva:** [US-03.3-spec.md](../specs/US-03.3-spec.md) · **Guía de épica:** [EPIC 03 README](../README.md) · **Workflow:** [WORKFLOW.md](../../WORKFLOW.md)
- **Subtareas del backlog:**
  - `US-03.3.T01` — Crear listado y detalle.
  - `US-03.3.T02` — Mapear estados internos a mensajes públicos.
  - `US-03.3.T03` — Aplicar permisos por contacto.
- **Criterios de aceptación:**
  - `US-03.3/CA-01` — Juan (`Contact A`) solo consulta sus solicitudes.
  - `US-03.3/CA-02` — Cambiar un identificador en URL no expone registros ajenos.
  - `US-03.3/CA-03` — Los estados públicos reflejan el progreso.
- **Reglas y decisiones clave:** `RF-07`, `RF-08`, `RN-01`, `RN-07`, `RN-20`, `RN-22`, `ADR-003`, `ADR-005`, `DP-14`, [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01), [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06).
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE.md](../../templates/SPEC_TEMPLATE.md), [PLAN_TEMPLATE.md](../../templates/PLAN_TEMPLATE.md), [TASKS_TEMPLATE.md](../../templates/TASKS_TEMPLATE.md), [EVIDENCE_TEMPLATE.md](../../templates/EVIDENCE_TEMPLATE.md), [HANDOFF_TEMPLATE.md](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery y refinamiento de Spec (Solo lectura / documental)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques páginas, vistas, formularios ni Table Permissions en DEV todavía.

CONTEXTO MÍNIMO A LEER
- AGENTS.md y docs/sdd/WORKFLOW.md
- docs/sdd/epic-03/README.md
- docs/sdd/epic-03/specs/US-03.3-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.1–2.3: los 13 valores reales 120910000–120910012 de al_requeststatus)
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md (Sec. 4 y 5 — confirmar por qué NO reutilizar CaseFlow Request Main)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 6.1–6.5, 7.1, 8, 11.1–11.2, 11.5–11.6, 14.1, 15.2, 15.6, 19.2)
- docs/CaseFlow_Product_Backlog_V1.1.md (US-03.3)
- knowledge/CONFLICTS.md (KB-C01, KB-C06) y knowledge/OPEN_QUESTIONS.md (KB-Q05)

OBJETIVO
Revisar y refinar `docs/sdd/epic-03/specs/US-03.3-spec.md` para dejarla lista para Gate 1:
1. Verificar el mapeo exacto de los 13 estados reales de `al_requeststatus` (`120910000`–`120910012`) a etiquetas y descripciones públicas comprensibles para el ciudadano (incluyendo que `Returned to Technician 120910008` oculta jerga/devoluciones internas y que cualquier valor inesperado degrada de forma segura).
2. Confirmar la lista blanca estricta de columnas de `al_request` y `al_requesttype` a proyectar en "Mis solicitudes" y "Detalle de solicitud", excluyendo `ownerid`, `al_routingkey` y cualquier relación con las 7 tablas prohibidas (`al_workitem`, `al_workreport`, `al_review`, `al_assignment`, `al_statushistory`, `al_communicationlog`, `al_assignmentrule`).
3. Verificar la accesibilidad (Sec. 15.6: nunca depender solo de color) y localización (`DP-14`), así como la compatibilidad con solicitudes históricas cuyo tipo se desactivó (`RN-22`).
4. Confirmar que el diseño de la página de detalle prevé contenedores limpios para `US-03.4` (requerimientos abiertos) y `US-03.5` (resolución publicada).

REGLAS ESTRICTAS
- Cero secretos, cero correos reales, cero URLs reales de entornos Dataverse ni GUIDs privados.
- No inventes estados fuera de los 13 observados (`120910000`–`120910012`).
- Conserva `Estado: BORRADOR` hasta aprobación humana.
```

> **Gate humano 1:** María (y validación funcional del texto público de los 13 estados) aprueba `US-03.3-spec.md` antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y descomposición de tareas (Sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform.
NO modifiques Dataverse ni Power Pages todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-03/specs/US-03.3-spec.md
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md y docs/sdd/templates/TASKS_TEMPLATE.md

OBJETIVO
Elaborar el Plan técnico y la descomposición de tareas para `US-03.3`:
1. Listado y detalle (`US-03.3.T01`):
   - Diseñar vista Dataverse pública dedicada para portal sobre `al_request` (solo columnas públicas, orden `al_laststatuschangedon DESC`) y formulario de solo lectura dedicado `CaseFlow Portal Request Detail` (sin pestañas ni subgrids internos de back-office).
   - Diseñar páginas `/my-requests` y `/request-detail` protegidas por Page Access Control (`CF External Applicant`), con paginación y filtro por estado público.
2. Mapeo público de estados (`US-03.3.T02`):
   - Definir Web Template Liquid reutilizable (y Content Snippets para `DP-14`) que traduzca los 13 valores `120910000`–`120910012` a etiqueta pública, mensaje explicativo, paso de progreso y badge accesible (texto + icono + `aria-label`).
3. Permisos por contacto (`US-03.3.T03`):
   - Confirmar Table Permission `CF - Applicant - Request (Contact)` (`Access Type = Contact`, relación `al_contact_request_applicant`, `Read`, `Delete = No`), Table Permission `Read` sobre `al_requesttype` para preservar nombres históricos (`RN-22`) y configuración defensiva de Portal Web API (deshabilitada o lista blanca exacta de campos públicos, nunca `*`).
4. Tareas y pruebas:
   - Conservar `US-03.3.T01`..`T03` y usar `KB-US-03.3-R01` para preparación documental.
   - Definir matriz completa de pruebas multi-identidad (`Contact A` vs `Contact B` + anónimo) cubriendo listado, URL directa `?id={REQUEST_B_GUID}` y Portal Web API (`/_api/al_requests({REQUEST_B_GUID})`).

Detente y solicita aprobación del Plan antes de pasar a la Fase 3.
```

> **Gate humano 2:** María revisa la vista/formulario dedicado (sin campos internos), el diccionario Liquid de 13 estados y la configuración de permisos antes de autorizar cambios en DEV.

---

## Fase 3 — Implementación controlada en bucle acotado (Requiere autorización explícita en DEV)

```text
Implementa ÚNICAMENTE el plan aprobado para `US-03.3` en el entorno DEV autorizado `{ENV_ALIAS}`.

PRERREQUISITO OBLIGATORIO
- Confirmar autorización explícita en esta sesión para modificar Dataverse (`CaseFlow`) y Power Pages (Spec v2, Sec. 18.9).
- Verificar que `US-03.1` y `US-03.2` están desplegadas en DEV con `Contact A` y `Contact B` sintéticos.

SECUENCIA CONTROLADA
1. `US-03.3.T01`: Crear en `CaseFlow` la vista pública de portal y el formulario de solo lectura dedicado para `al_request` (sin tocar los formularios/vistas de back-office existentes); crear las páginas "Mis solicitudes" y "Detalle de solicitud" con Page Access Control para `CF External Applicant`.
2. `US-03.3.T02`: Implementar el Web Template / Content Snippets de mapeo de los 13 estados `120910000`–`120910012` con indicador accesible (no solo color) y fallback seguro.
3. `US-03.3.T03`: Verificar que Table Permission `Contact` sobre `al_contact_request_applicant` está activa y aplicada en la lista y detalle, y que no existen permisos `Global` sobre `al_request` ni columnas prohibidas en Liquid/HTML/Web API.
4. Pre-publicación (Gate 3): presentar inventario saneado de vistas, formulario, Web Template y permisos para aprobación humana antes de publicar en Power Pages.
```

> **Gate humano 3:** Comprobar que el formulario/vista no expone `ownerid`, `al_routingkey` ni subgrids internos y que los permisos siguen estrictamente en alcance `Contact` antes de publicar en DEV.

---

## Fase 4 — Validación multi-identidad (IDOR A/B), evidencias y handoff

```text
Actúa como ingeniero de QA y arquitecto revisor para cerrar `US-03.3` con evidencia real.

SECUENCIA DE VALIDACIÓN EN DEV (Contact A, Contact B y Anónimo sintéticos)
1. **US-03.3/CA-01 (Listado aislado):** iniciar sesión como `Contact A` (titular de `Request A1`, `Request A2`) y confirmar que "Mis solicitudes" muestra solo sus expedientes y `0` filas de `Contact B` (`Request B1`); repetir a la inversa desde `Contact B`.
2. **US-03.3/CA-02 (IDOR URL directa y Portal Web API):** desde la sesión de `Contact A`:
   - Sustituir `?id={REQUEST_B_GUID}` en la URL de "Detalle de solicitud" → confirmar acceso denegado sin revelar datos ni confirmar existencia.
   - Ejecutar petición autenticada a `/_api/al_requests({REQUEST_B_GUID})` y `/_api/al_requests?$filter=al_requestnumber eq '<REF_B>'` → confirmar rechazo (`403`/`404` o `0` filas).
3. **US-03.3/CA-03 (Mapeo de progreso):** comprobar con expedientes sintéticos en estados clave (`Draft`, `Submitted`, `In Review`, `More Information Required`, `In Progress`, `Returned to Technician`, `Pending Final Decision`, `Approved`, `Rejected`, `Closed`) que se muestra la etiqueta pública correcta sin códigos `12091*` ni jerga interna.
4. **US-03.3/T-NEG-01, T-NEG-02 y T-EDGE-01:** probar bloqueo anónimo, inspeccionar DOM/red para certificar `0` fuga de `ownerid`/`al_routingkey`/tablas prohibidas, y comprobar lectura de un expediente histórico cuyo `al_requesttype` esté inactivo (`RN-22`).

REGISTRO Y SINCRONIZACIÓN
- Registrar evidencias saneadas en `docs/sdd/epic-03/evidences/US-03.3-evidence.md` usando `docs/sdd/templates/EVIDENCE_TEMPLATE.md`.
- Actualizar `docs/sdd/epic-03/specs/US-03.3-spec.md` (4 dimensiones), redactar `HANDOFF_TEMPLATE.md` y validar en local con `python -X utf8 scripts/validate_knowledge.py`.
```

> **Gate humano 4:** Revisión cruzada por Kevin de las pruebas IDOR (lista, URL directa y Web API) y aceptación formal de `US-03.3`.
