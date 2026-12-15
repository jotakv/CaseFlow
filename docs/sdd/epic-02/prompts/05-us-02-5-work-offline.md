# Prompt 05 — US-02.5: Trabajar offline (SDD)

- **Historia:** Como técnico quiero registrar trabajo sin cobertura para continuar una visita.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 6 h · **Sprint:** 3 ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-025--trabajar-offline))
- **Dependencias:** [US-02.1](../specs/US-02.1-spec.md) (ADR tecnológico aprobado), [US-02.4](../specs/US-02.4-spec.md) (formulario y borrador de informe), decisión de alcance `KB-Q01` ([KB-C02](../../../../knowledge/CONFLICTS.md#kb-c02)), ajuste de seguridad `A.08` ([KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06)).
- **Spec viva:** [US-02.5-spec.md](../specs/US-02.5-spec.md) · **Guía EPIC 02:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-02.5.T01` — Configurar perfil offline y relaciones necesarias.
  - `US-02.5.T02` — Preparar sincronización inicial.
  - `US-02.5.T03` — Probar lectura y edición en Power Apps Mobile.
- **Criterios de aceptación:**
  - `US-02.5/CA-01` — Tras sincronización inicial se consultan trabajos sin red.
  - `US-02.5/CA-02` — Se guarda un borrador offline.
  - `US-02.5/CA-03` — No se promete ejecución de Custom APIs sin conexión.
- **Reglas y conflictos clave:** `RF-29`, `RF-30`, `RN-24`, `ADR-009`, `DP-10`, `CA-26`, [KB-C02](../../../../knowledge/CONFLICTS.md#kb-c02) / `KB-Q01`, [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06) / `KB-Q05`.

> **Control de seguridad operativa:** este archivo es una guía SDD por fases. Leer estos prompts **NO autoriza** activar Mobile Offline en tablas de Dataverse, crear/publicar Mobile Offline Profiles ni modificar entornos DEV sin autorización explícita de sesión y confirmación previa de `KB-Q01`. Cero secretos, cero correos reales, cero URLs reales (`{ORG_URL}`) ni GUIDs privados.

---

## Fase 1 — Descubrimiento y refinamiento de Spec (sin tocar Dataverse ni perfiles offline)

```text
Actúa como arquitecto senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques tablas, perfiles offline ni aplicaciones en DEV en esta fase.

CONTEXTO A LEER (conjunto mínimo)
- AGENTS.md
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-02/specs/US-02.5-spec.md
- docs/sdd/epic-02/specs/US-02.1-spec.md (y ADR aprobado si existe)
- docs/sdd/epic-02/specs/US-02.4-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 tablas `al_workitem`, `al_workreport`, `al_request`, `al_requesttype`, `al_assignment`, `al_review`)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3 `CaseFlow - Technician`)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 3.3 ADR-009, Sec. 8 RN-24, Sec. 13, Sec. 19.2 CA-26, Sec. 21 DP-10)
- knowledge/CONFLICTS.md (KB-C02, KB-C06) y knowledge/OPEN_QUESTIONS.md (KB-Q01, KB-Q05)

OBJETIVO
Audita y refina `docs/sdd/epic-02/specs/US-02.5-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md`, verificando alcance mínimo de datos (`RN-24`), frontera estricta de operaciones offline (`US-02.5/CA-03`) y requisitos de dispositivo físico real (`CA-26`).

REQUISITOS QUE LA SPEC DEBE CERRAR SIN AMBIGÜEDAD
1. Decisión de alcance `KB-C02` / `KB-Q01`:
   - Confirmar si el Product Owner ya aprobó incluir offline en esta entrega o si sigue abierto/condicional (`ADR-009`). Nunca ocultar el conflicto.
2. Mobile Offline Profile de alcance mínimo (`RN-24`):
   - Incluir únicamente `al_workitem` (raíz filtrada por propietario/equipo + `al_offlineeligible eq true` + estados activos), `al_workreport` (relacionados), `al_request` (solo relacionados vía `al_request_workitem`), `al_requesttype` (catálogo mínimo relacionado), `al_assignment` (solo relacionados `Technician`/`Active`) y `al_review` (solo relacionados para `al_returnreason`).
   - Prohibir explícitamente descargar toda la BU/organización y excluir `al_resolution`, `al_communicationlog`, `al_assignmentrule`, `al_statushistory`, `al_informationrequest`, `al_informationresponse`, `contact`/`account` completos y tablas `[NO EXISTE EN DEV / PENDIENTE]` (`al_documentrecord`, `al_licensedetails`, `al_automationoperation`, `al_workitemhistory`).
3. Prohibición de falsas promesas (`US-02.5/CA-03`):
   - Dejar explícito que ninguna Custom API (`al_SubmitWorkReport`, `al_TransitionRequestStatus`, `al_AssignCaseWork`, `al_PublishResolution`) se ejecuta sin conexión.
4. Estándar de prueba obligatoria:
   - Exigir Power Apps Mobile en dispositivo físico real (modo avión + cierre y reapertura completa de app). Rechazar evidencia de navegador o Power Apps Studio (`US-02.5/T-NEG-01`).

ENTREGA
Presenta el borrador refinado de `US-02.5-spec.md` y lista los prerequisitos (`KB-Q01`, `DP-10`, `A.08`, licencias/dispositivo físico) antes de pasar a Fase 2.
```

> **Gate humano 1:** Product Owner confirma `KB-Q01`, y María + Kevin aprueban las reglas de minimización (`RN-24`) y exclusión de tablas del perfil offline en `US-02.5-spec.md`.

---

## Fase 2 — Plan técnico y tareas del Mobile Offline Profile

```text
Actúa como arquitecto técnico de Power Apps / Dataverse siguiendo `docs/sdd/WORKFLOW.md`.
NO modifiques tablas ni perfiles offline en DEV todavía.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-02/specs/US-02.5-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Redacta el Plan técnico (`PLAN_TEMPLATE.md`) para habilitar Mobile Offline en `CaseFlow`:
   - Comprobación en solo lectura (`KB-US-02.5-R01`) de `IsOfflineInMobileClient` en las 6 tablas permitidas y permisos del entorno DEV (`{ORG_URL}`).
   - Diseño exacto de cada regla de filtro y relación del Mobile Offline Profile (`CaseFlow - Technician Offline Profile` en `CaseFlow`) respetando `RN-24`.
   - Configuración offline-first en Canvas App (habilitar uso offline, asociar perfil `{OFFLINE_PROFILE_ID}`, ajustes de fórmulas para no invocar Custom APIs cuando `!Connection.Connected`, aviso de última sincronización).
   - Protocolo de sincronización inicial y datos sintéticos para 2 técnicos (`Tech A` con tareas `al_offlineeligible = true` y `false`, y `Tech B` con tareas propias + expediente con `al_resolution.al_internalnotes` para probar `US-02.5/T-SEC-01`).
2. Redacta el desglose de tareas (`TASKS_TEMPLATE.md`) conservando `US-02.5.T01`, `US-02.5.T02`, `US-02.5.T03` y `KB-US-02.5-R01`.

REGLAS
- Todo cambio de metadatos en tablas (`IsOfflineInMobileClient`) requiere aprobación explícita (Spec v2 Sec. 18.9).
- Cero secretos, cero correos reales ni URLs/GUIDs privados.
```

> **Gate humano 2:** María y Kevin aprueban el cambio en propiedades offline de las 6 tablas, las reglas del perfil offline y autorizan explícitamente la sesión de despliegue en DEV (`CaseFlow`).

---

## Fase 3 — Configuración controlada en DEV (`CaseFlow`)

```text
Implementa ÚNICAMENTE el plan aprobado para `US-02.5` según `docs/sdd/epic-02/specs/US-02.5-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma que existe autorización explícita en esta sesión (y decisión positiva en `KB-Q01`) para modificar propiedades offline de tablas, crear/publicar el Mobile Offline Profile y actualizar la Canvas App en `CaseFlow` (DEV). Si no existe autorización, DETENTE sin tocar entornos remotos.

REGLAS DE IMPLEMENTACIÓN
1. Habilitar offline únicamente en las 6 tablas autorizadas (`al_workitem`, `al_workreport`, `al_request`, `al_requesttype`, `al_assignment`, `al_review`) dentro de `CaseFlow` — nunca en `al_resolution`, `al_communicationlog` ni `al_assignmentrule`.
2. Crear y publicar el Mobile Offline Profile con los filtros mínimos por propietario y relación aprobados en `US-02.5-spec.md`, y asignar los usuarios técnicos sintéticos de prueba (`Tech A`, `Tech B`).
3. Habilitar modo offline-first en la Canvas App técnica vinculada al perfil publicado:
   - Confirmar que ninguna fórmula intenta invocar `al_SubmitWorkReport`, `al_TransitionRequestStatus` ni otras Custom APIs cuando `!Connection.Connected`.
   - Mostrar banner claro de modo sin conexión y diferenciar visual + textualmente guardado local vs. confirmado en servidor.
4. Ejecutar App Checker y verificar que el perfil offline y la app forman parte de la solución `CaseFlow` sin valores de entorno hardcodeados.

Detente tras la publicación en DEV y prepara el dispositivo físico para la Fase 4.
```

> **Gate humano 3:** María revisa las reglas publicadas del Mobile Offline Profile (confirmando ausencia de tablas excluidas y de filtros "All records") antes de ejecutar las pruebas físicas de Fase 4.

---

## Fase 4 — Pruebas en dispositivo físico real (Power Apps Mobile), evidencias y Handoff

```text
Actúa como ingeniero de QA móvil y arquitecto revisor para validar `US-02.5` con evidencia real.

REGLA INQUEBRANTABLE (`CA-26` / `US-02.5/T-NEG-01`)
Todas las pruebas de esta fase DEBEN ejecutarse en **Power Apps Mobile sobre un dispositivo físico real (iOS/Android)** usando usuarios sintéticos. Cualquier intento de validar en navegador web o emulador debe rechazarse y dejar los criterios como `No ejecutado`.

SECUENCIA DE VALIDACIÓN EN DISPOSITIVO FÍSICO
1. **Preparación y sincronización inicial (`US-02.5.T02`):** Iniciar sesión como `Tech A` con red estable, esperar finalización completa de descarga del perfil offline y confirmar presencia de sus tareas `al_offlineeligible = true`.
2. **US-02.5/T-SEC-01 (Minimización `RN-24`):** Verificar que en el dispositivo de `Tech A` NO aparecen tareas de `Tech B`, ni tareas con `al_offlineeligible = false`, ni datos de `al_resolution`/`al_communicationlog`.
3. **US-02.5/CA-01 (Consulta sin red):** Activar **modo avión** en el dispositivo físico, navegar por "Mis tareas" y abrir el detalle y contexto mínimo (`US-02.3`) de una tarea descargada.
4. **US-02.5/CA-02 (Borrador persistente tras reinicio):** Todavía en **modo avión**, crear/editar un borrador de `al_workreport` (`Draft 120910000`), pulsar "Guardar borrador", **cerrar completamente Power Apps Mobile (force close)** y volver a abrirla todavía en modo avión → confirmar que el borrador persiste completo marcado como pendiente de sincronización.
5. **US-02.5/CA-03 (Sin promesas de Custom API offline):** Todavía en **modo avión**, intentar acciones que requieren servidor (envío definitivo / inicio de tarea online) → verificar que la app NO intenta invocar Custom APIs offline, informa claramente que se validará al reconectar y no marca el informe como `Submitted` confirmado.

CIERRE DOCUMENTAL
1. Registra toda la evidencia saneada (modelo de dispositivo, versión OS, versión Power Apps Mobile, capturas con modo avión visible, sin secretos/PII) en `docs/sdd/epic-02/evidences/US-02.5-evidence.md` usando `docs/sdd/templates/EVIDENCE_TEMPLATE.md`.
2. Sincroniza las 4 dimensiones (`Diseñado / Creado / Desplegado / Probado`) en `docs/sdd/epic-02/specs/US-02.5-spec.md`.
3. Genera entrega de continuidad con `docs/sdd/templates/HANDOFF_TEMPLATE.md` hacia `US-02.6`.
4. Si está autorizado localmente, ejecuta `python -X utf8 scripts/validate_knowledge.py` y adjunta el resultado.
```

> **Gate humano 4:** María y Kevin revisan las evidencias del dispositivo físico real y confirman el paso a `US-02.6`.
