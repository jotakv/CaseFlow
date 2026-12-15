# Prompt 02 — US-07.2: Pruebas end-to-end (SDD)

- **Historia:** [US-07.2 — Pruebas end-to-end](../../../CaseFlow_Product_Backlog_V1.1.md#us-072--pruebas-end-to-end) — *"Como Product Owner quiero demostrar el circuito completo."*
- **Responsables:** Kevin + María · **Prioridad:** `P0` · **Estimación:** `6 h` · **Sprint:** `4`
- **Dependencias:** `US-01.5`, `US-02.4`, `US-03.5`, `US-05.1`, `US-05.4` *(circuito completo EPIC 01–05)*.
- **Spec viva (BORRADOR):** [US-07.2-spec.md](../specs/US-07.2-spec.md) · **Kit EPIC 07:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-07.2.T01` — Preparar casos de aprobación, rechazo y devolución.
  - `US-07.2.T02` — Ejecutar desde portal hasta resolución.
  - `US-07.2.T03` — Registrar evidencias y corregir defectos bloqueantes.
- **Criterios:** `US-07.2/CA-01`, `US-07.2/CA-02`, `US-07.2/CA-03`, `US-07.2/T-NEG-01`..`T-NEG-03`, `US-07.2/T-COND-01`.

> **Aviso de gobernanza:** este prompt NO autoriza activar flujos ni enviar comunicaciones reales en entornos externos sin confirmación explícita en la sesión activa. Toda prueba E2E usa exclusivamente cuentas/buzones sintéticos (`al_TestNotificationOverrideEmail`) y cero secretos.

---

## Fase 1 — Revisión de Spec E2E y chequeo de prerrequisitos (`US-07.2-spec.md`, solo lectura)

```text
Actúa como QA Lead y arquitecto senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO ejecutes pruebas en entornos externos ni modifiques Dataverse todavía.

CONTEXTO A LEER
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-07/README.md
- docs/sdd/epic-07/specs/US-07.2-spec.md
- docs/CaseFlow_Product_Backlog_V1.1.md (Sec. 9 Pruebas de release y US-07.2)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 5, 6.3, 19.2 CA-01..CA-25 y CA-30, Sec. 22.3 y Anexo D)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 y 3 — Choices 12091* y 4 Custom APIs congeladas)
- docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md (Sec. 3 y 5 — al_NotificationsEnabled, al_TestNotificationOverrideEmail, al_AutoCloseOnResolutionNotification)
- knowledge/CONFLICTS.md (KB-C03, KB-C05, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q03, KB-Q04, KB-Q08)

OBJETIVO
Audita `docs/sdd/epic-07/specs/US-07.2-spec.md` (sin marcarla como aprobada) y comprueba:
1. Cobertura completa de los 3 recorridos obligatorios (aprobación, rechazo sin `al_internalnotes`, devolución técnica conservando v1 y aceptando v2) y de los casos de borde (`US-05.1` sin regla + idempotencia, fallo de correo `RN-18`, inmutabilidad `RN-12`/`RN-15`, y requerimiento `US-03.4`/`US-04.7` si está en el hito).
2. Que la tabla de correlación de evidencias cubre `al_request`, `al_statushistory`, `al_assignment`, `al_workitem`, `al_workreport`, `al_review`, `al_resolution`, `al_communicationlog` y Flow Run IDs.
3. Qué dependencias reales de EPIC 01–05 están listas frente a pendientes en DEV (`KB-Q04`) y cómo influye `DP-11`/`KB-Q08` en el cierre automático/manual.

SALIDA ESPERADA
- Propuesta de ajustes a `US-07.2-spec.md` y lista exacta de prerrequisitos para entrar a ejecución real.
```

> **Gate humano 1:** Kevin y María aprueban `US-07.2-spec.md` y confirman la política de cierre (`KB-Q08` / `DP-11`) y el estado de despliegue de EPIC 01–05 en DEV.

---

## Fase 2 — Plan detallado de casos E2E y datos sintéticos (Sin ejecutar en DEV aún)

```text
Actúa como QA Lead aplicando `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`.
NO modifiques DEV ni actives flujos todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-07/specs/US-07.2-spec.md
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md, docs/sdd/templates/TASKS_TEMPLATE.md

TAREAS (`US-07.2.T01`)
1. Redacta el guion paso a paso de cada caso E2E (E2E-1 Aprobación, E2E-2 Rechazo, E2E-3 Devolución v1→v2, Borde 1 Sin regla/idempotencia, Borde 2 Fallo de notificación `RN-18`, Borde 3 Requerimiento de información si procede, Borde 4 Inmutabilidad `RN-12`/`RN-15`), especificando por paso:
   - Actor sintético (`Contact A`, `Officer A`, `Technician 1`, `Reviewer 1`, `Approver 1`),
   - Canal (Power Pages, MDA, Canvas técnica, Power Automate),
   - Entrada exacta sintética (incluyendo cadena centinela `INTERNAL-ONLY-SENTINEL` en `al_resolution.al_internalnotes`),
   - Estado esperado (`al_requeststatus`, `al_workitemstatus`, `al_reportstatus`, `al_deliverystatus`) y registros esperados en Dataverse.
2. Verifica controles de seguridad de prueba: `al_NotificationsEnabled` y `al_TestNotificationOverrideEmail` configurados únicamente a buzones sintéticos autorizados; verificación previa del estado del entorno `EmailTrial` (Spec v2, Sec. 17.7).
3. Conserva las tareas `US-07.2.T01`, `US-07.2.T02`, `US-07.2.T03` y usa prefijo `KB-US-07.2-R01` para tareas documentales.

Detente y solicita aprobación humana antes de ejecutar en DEV.
```

> **Gate humano 2:** Kevin y María aprueban el plan E2E y autorizan explícitamente la ejecución en DEV con datos y buzones sintéticos.

---

## Fase 3 — Ejecución controlada End-to-End y gestión de defectos (Autorización explícita requerida)

```text
Ejecuta el plan E2E aprobado para `US-07.2` en el entorno DEV autorizado (`{ORG_URL}`).

SECUENCIA DE EJECUCIÓN (`US-07.2.T02` + `US-07.2.T03`)
1. Confirmar prerrequisitos activos en DEV: datos semilla (`al_requesttype` Licencia, `al_assignmentrule`), usuarios/contactos sintéticos, MDA, Portal, Canvas, Custom APIs/Plugins de EPIC 04 y flujos de EPIC 05 habilitados con buzón sintético.
2. Ejecutar secuencialmente E2E-1, E2E-2, E2E-3 y los casos de borde (Borde 1..4), anotando en vivo:
   - `al_requestnumber` sintético,
   - Secuencia real de `al_statushistory`, `al_assignment`, `al_workitem`, `al_workreport` (v1 y v2), `al_review`, `al_resolution`, `al_communicationlog`,
   - `{FLOW_RUN_ID}` de cada flujo disparado (`US-05.1`..`US-05.5`),
   - Captura saneada de la vista pública en Power Pages confirmando `al_publicmessage` y 0 exposición de `al_internalnotes`.
3. Ante cualquier defecto bloqueante o crítico:
   - Documentar causa raíz (Spec v2 Sec. 19.5), aplicar corrección mínima en el componente afectado bajo su regla de control de cambios y re-ejecutar el recorrido completo afectado como regresión.

REGLAS
- Prohibido sustituir un flujo o Custom API no desplegada por una edición manual en Dataverse para "forzar" el paso del caso: si falta una pieza, registrar el caso como `bloqueado`.
- Cero PII real, cero secretos, cero URLs/GUIDs privados.
```

> **Gate humano 3:** Kevin y María verifican que no quedan defectos críticos/bloqueantes abiertos y aprueban el cierre documental de `US-07.2`.

---

## Fase 4 — Evidencias correlacionadas y sincronización SDD

```text
Actúa como ingeniero de QA revisor para formalizar el cierre de `US-07.2`.

PLANTILLAS DE SALIDA
- Evidencias: docs/sdd/templates/EVIDENCE_TEMPLATE.md (crear `docs/sdd/epic-07/evidences/US-07.2-evidence.md` compatible con Anexo D)
- Continuidad: docs/sdd/templates/HANDOFF_TEMPLATE.md

TAREAS DE CIERRE
1. Poblar `US-07.2-evidence.md` con:
   - Resultado real (`aprobado / fallido / no ejecutado / bloqueado`) para `US-07.2/CA-01`, `CA-02`, `CA-03`, `T-NEG-01`, `T-NEG-02`, `T-NEG-03` y `T-COND-01`,
   - Tabla de correlación extremo a extremo por cada expediente sintético (las 7 tablas + `{FLOW_RUN_ID}` saneados),
   - Tabla de defectos (confirmando 0 críticos abiertos).
2. Sincronizar `docs/sdd/epic-07/specs/US-07.2-spec.md`, `docs/sdd/epic-07/README.md` y generar el Handoff (`HANDOFF_TEMPLATE.md`) hacia `US-08.2` (Datos y guion de demo) y `US-08.3` (Guía de reutilización).
```
