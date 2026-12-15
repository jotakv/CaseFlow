# Prompt 06 — US-01.2: Consultar y revisar expedientes (SDD AI-first)

> **Estado del prompt:** BORRADOR operativo SDD (2026-12-15). Este archivo es una guía estructurada; **no autoriza por sí mismo operaciones externas** sobre Dataverse, publicaciones ni ejecuciones remotas sin confirmación explícita en la sesión activa.
> **Navegación:** [Kit EPIC 01](../README.md) · [Spec US-01.2](../specs/US-01.2-spec.md) · [Backlog US-01.2](../../../CaseFlow_Product_Backlog_V1.1.md#us-012--consultar-y-revisar-expedientes) · [WORKFLOW](../../WORKFLOW.md)

- **Historia:** Como funcionario quiero consultar mis expedientes para identificar qué actuaciones requieren atención.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 3 h · **Sprint:** 1
- **Dependencias:** [US-01.1](../specs/US-01.1-spec.md) (MDA y Sitemap) · Para comando controlado (`US-01.2/CA-03`): [US-04.1](../../epic-04/specs/US-04.1-spec.md) (`al_TransitionRequestStatus`) y [US-04.6](../../epic-04/specs/US-04.6-spec.md) (`al_statushistory`) · Punto de extensión P1: [US-04.7](../../epic-04/specs/US-04.7-spec.md).
- **Subtareas del backlog:**
  - `US-01.2.T01` — Configurar bandejas personales y de equipo.
  - `US-01.2.T02` — Revisar formulario `Request` y subgrids.
  - `US-01.2.T03` — Preparar comando de inicio de revisión.
- **Criterios de aceptación:** `US-01.2/CA-01`, `US-01.2/CA-02`, `US-01.2/CA-03` (+ negativos/seguridad/concurrencia `US-01.2/T-NEG-01`, `US-01.2/T-SEC-01`, `US-01.2/T-NEG-02`, `US-01.2/T-CONC-01`).
- **RF / RN / ADR:** `RF-10`, `RF-11`, `RF-12` *(extensión)*, `RN-05`, `RN-08`, `RN-15`, `RN-17`, `RN-19`, `RN-20`, `RN-23`, `ADR-002`, `ADR-005`, `ADR-006`, `ADR-007`.
- **Conflictos / Preguntas:** [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01), [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04), [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06), [KB-C09](../../../../knowledge/CONFLICTS.md#kb-c09), [OPEN_QUESTIONS](../../../../knowledge/OPEN_QUESTIONS.md) (`KB-Q04`, `KB-Q05`).
- **Correspondencia de referencia en Plan Consolidado (propuesta, no 1:1, [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04)):** [Plan Consolidado](../../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md), Sec. 5 — `A.03`, `A.04`, `A.07`, `0.02` (**Núcleo MVP**).

---

## Fase 1 — Especificar y aclarar (`US-01.2-spec.md`, solo lectura, sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse, NO escribas JavaScript/Business Rules ni comandos todavía. Este prompt NO autoriza operaciones externas.

CONTEXTO A LEER (solo lo necesario)
- docs/sdd/epic-01/README.md
- docs/sdd/epic-01/specs/US-01.2-spec.md
- docs/sdd/epic-01/specs/US-01.1-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/CaseFlow_Product_Backlog_V1.1.md (secciones US-01.2, US-04.1, US-04.6, US-04.7)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 4.2, 6.1–6.5, 7.2, 8, 10.5, 10.11, 11.4, 14.2)
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 y 3 — contrato `al_TransitionRequestStatus`)
- docs/sdd/epic-04/specs/US-04.1-spec.md y docs/sdd/epic-04/specs/US-04.6-spec.md
- knowledge/CONFLICTS.md (KB-C01, KB-C06, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05)

OBJETIVO
Revisa y refina `docs/sdd/epic-01/specs/US-01.2-spec.md` conforme a `docs/sdd/templates/SPEC_TEMPLATE.md`:
1. Confirma el catálogo exacto de las 8 bandejas de `al_request` reutilizadas sin duplicar (`My Requests`, `My Team Requests`, `Requests Pending Assignment`, `Requests In Review`, `Requests Awaiting Information`, `Requests Pending Final Decision`, `Open Requests`, `Closed Requests`) y sus filtros reales (`12091*`).
2. Confirma el diseño de `CaseFlow Request Main` (6 pestañas, 6 subgrids `sg_request_*`, campos bloqueados en solo lectura y reglas UX por estado `RN-15` y por capacidades de `al_requesttype`).
3. Cierra sin ambigüedad el contrato del comando de Command Bar **"Iniciar revisión"** invocando `al_TransitionRequestStatus` (`Assigned to Officer 120910002` → `In Review 120910003`, `ActorChannel = 120910001`, `OperationKey` idempotente, refresco de formulario y `sg_request_statushistory`), más los puntos de extensión **"Solicitar información"** (`US-04.7`) y **"Pasar a decisión"** (`US-04.1`).
4. Deja explícito que nunca se implementará edición directa de `al_requeststatus` ni escritura manual en `al_statushistory` como parche (`KB-C09`), y marca el estado `Blocked` esperado para `US-01.2/CA-03` si `US-04.1` aún no está desplegada en DEV.

REGLAS ESTRICTAS
- CERO secretos, CERO correos reales, CERO URLs reales de Dataverse (`https://org...`) ni GUIDs privados.
- Conserva `Estado: BORRADOR` y `Aprobación: no registrada`, con las 4 dimensiones separadas.
```

> **Gate Humano 1:** María aprueba `US-01.2-spec.md`, decide `US-01.2-D01` (patrón de invocación de Command Bar) y valida con Kevin la firma final de `al_TransitionRequestStatus` (`US-04.1`).

---

## Fase 2 — Plan técnico y tareas (`PLAN_TEMPLATE.md` y `TASKS_TEMPLATE.md`)

```text
Actúa como Ingeniero Senior de Microsoft Power Platform (Model-driven Apps, Command Designer y TypeScript/JS Client API) siguiendo SDD.
NO modifiques componentes en Dataverse todavía. Este prompt NO autoriza operaciones externas.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-01/specs/US-01.2-spec.md`
- Plantillas obligatorias: `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`
- Contrato backend: `docs/sdd/epic-04/specs/US-04.1-spec.md` y `docs/sdd/epic-05/specs/00-discovery-baseline.md`

OBJETIVO
Elabora el Plan técnico (`PLAN_TEMPLATE.md`) y el desglose de tareas (`TASKS_TEMPLATE.md`) para `US-01.2`:
1. `KB-US-01.2-R01`: checklist de datos sintéticos mínimos (usuarios `Officer`, equipos, solicitudes en los distintos estados `al_requeststatus` y registros hijos de ejemplo) para verificar las 8 bandejas y los 6 subgrids.
2. `US-01.2.T01`: verificación/ajuste in-place (0 duplicación) de vistas de bandeja y vista por defecto en `CaseFlow Back Office`.
3. `US-01.2.T02`: ajustes in-place de `CaseFlow Request Main` (header, pestañas, 6 subgrids, ocultamiento UX de `+ New` en subgrids históricos/asignaciones) + Business Rules / WebResource JS ligero solo UX (`RN-15` en `Approved`/`Rejected`/`Closed` y visibilidad condicional por capacidades de `al_requesttype`).
4. `US-01.2.T03`: diseño técnico del comando **"Iniciar revisión"** en Command Bar (regla de visibilidad/habilitación, invocación `Xrm.WebApi.online.execute` a `al_TransitionRequestStatus`, anti-doble clic, manejo saneado de errores, refresco de formulario/subgrid) y preparación de stubs documentados para **"Solicitar información"** y **"Pasar a decisión"**.
5. Matriz de pruebas (`US-01.2/CA-01`, `CA-02`, `CA-03`, `T-NEG-01`, `T-SEC-01`, `T-NEG-02`, `T-CONC-01`), diferenciando claramente lo ejecutable sin `US-04.1` de lo bloqueado hasta el despliegue de `US-04.1`.

REGLAS ESTRICTAS
- Conserva IDs `US-01.2.T01..T03` y usa `KB-US-01.2-R01` para tareas documentales.
- Cero secretos, cero URLs reales y cero GUIDs hardcodeados; todas las constantes Choice `12091*` documentadas y centralizadas.
- Espera aprobación humana (Gate 2) antes de pasar a la Fase 3.
```

> **Gate Humano 2:** Revisa el plan UX y el diseño del comando (confirmando 0 bypass CRUD), y autoriza expresamente el alcance de Fase 3.

---

## Fase 3 — Implementación en bucle acotado (requiere autorización explícita de sesión)

```text
Implementa ÚNICAMENTE el plan aprobado en Gate 2 para `US-01.2` según `docs/sdd/epic-01/specs/US-01.2-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma autorización explícita del humano en esta sesión antes de modificar formularios, WebResources o Command Bar en la solución `CaseFlow` de DEV `{ENV_ALIAS}`. Si no hay autorización remota, entrega únicamente el código/artefactos locales versionables y lista los pasos pendientes.

REGLAS DE IMPLEMENTACIÓN
1. NO dupliques `CaseFlow Request Main` ni ninguna de las 8 bandejas de `al_request`; aplica únicamente mejoras in-place verificadas en `CaseFlow`.
2. Mantén bloqueados (`disabled="true"`) `al_requeststatus`, `al_requestnumber`, `ownerid`, `al_sourcechannel` y todas las fechas automáticas.
3. Implementa Business Rules / WebResource JS ligero (nomenclatura técnica en inglés con prefijo `al_`, sin hardcodear GUIDs de entorno) estrictamente para UX: bloqueo visual en `120910010`/`120910011`/`120910012` y visibilidad condicional de pestañas según `al_requesttype`.
4. Implementa el comando **"Iniciar revisión"** en la Command Bar de `al_request` invocando exclusivamente `al_TransitionRequestStatus` con `TargetStatus = 120910003`, `Action = "StartReview"`, `ActorChannel = 120910001` y `OperationKey` estable, deshabilitando el botón durante la llamada y refrescando el formulario y `sg_request_statushistory` al completar.
5. PROHIBIDO implementar cualquier fallback que haga `PATCH` directo sobre `al_requeststatus` o `POST` directo sobre `al_statushistory` (`KB-C09`).
6. No publiques ni pruebes contra datos reales; detente y presenta el diff/inventario de componentes para revisión humana (Gate 3).
```

> **Gate Humano 3:** Revisa WebResource/Business Rules, definición de Command Bar y ausencia de duplicados o bypass CRUD antes de autorizar publicación y validación en Fase 4.

---

## Fase 4 — Validación, evidencias y sincronización (`EVIDENCE_TEMPLATE.md` y `HANDOFF_TEMPLATE.md`)

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para validar `US-01.2` con datos sintéticos en DEV.

PRERREQUISITO
El humano ha autorizado la publicación y la ejecución de pruebas en DEV. Comprueba previamente si `al_TransitionRequestStatus` (`US-04.1` + `US-04.6`) está desplegada en DEV; si no lo está, ejecuta `CA-01` y `CA-02` y marca `CA-03` y sus negativos dependientes como `bloqueado` (nunca `aprobado`).

SECUENCIA DE VALIDACIÓN OBLIGATORIA
1. **US-01.2/CA-01 (Bandejas):** con usuario sintético `CaseFlow - Officer` perteneciente a un equipo de prueba y solicitudes sintéticas en todos los estados relevantes, verifica fila por fila las 8 bandejas de `al_request` (distinguiendo `My Requests` vs `My Team Requests` y `Requests Pending Assignment` sin duplicados).
2. **US-01.2/CA-02 (Formulario y subgrids):** abre `CaseFlow Request Main`, verifica las 6 pestañas, los 6 subgrids filtrados por relación, la navegación hasta informes/revisiones/respuestas y la imposibilidad de editar campos protegidos o registros históricos.
3. **US-01.2/CA-03 (Inicio de revisión controlado):** sobre expediente en `Assigned to Officer (120910002)`, pulsa **"Iniciar revisión"** y demuestra invocación exitosa de `al_TransitionRequestStatus`, paso a `In Review (120910003)`, refresco automático y fila nueva atómica en `sg_request_statushistory`.
4. **Pruebas negativas, seguridad y concurrencia:** ejecuta `US-01.2/T-NEG-01` (estado no elegible), `T-SEC-01` (identidad no autorizada), `T-NEG-02` (bloqueo UX y servidor en `Approved`/`Rejected`/`Closed`) y `T-CONC-01` (doble ejecución/dos pestañas sin duplicar `al_statushistory`).
5. Registra todos los resultados con `docs/sdd/templates/EVIDENCE_TEMPLATE.md` (sin secretos, correos reales ni URLs/GUIDs privados).
6. Sincroniza `docs/sdd/epic-01/specs/US-01.2-spec.md` (estado por dimensión `Diseñado / Creado / Desplegado / Probado`) y entrega el relevo con `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate Humano 4:** Revisión de evidencias por criterio y aceptación formal por María con revisión cruzada de Kevin.
