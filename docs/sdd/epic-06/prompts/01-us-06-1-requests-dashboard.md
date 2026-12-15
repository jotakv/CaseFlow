# Prompt 01 — US-06.1: Dashboard de expedientes (SDD)

- **Historia:** [US-06.1 — Dashboard de expedientes](../../../CaseFlow_Product_Backlog_V1.1.md#us-061--dashboard-de-expedientes) — *"Como funcionario quiero visualizar expedientes por estado."*
- **Responsable:** María · **Prioridad:** `P1` · **Estimación:** `2 h` · **Sprint:** `4`
- **Dependencias:** `US-01.2`, `US-04.5` *(+ host Model-driven App `US-01.1`)*.
- **Spec viva (BORRADOR):** [US-06.1-spec.md](../specs/US-06.1-spec.md) · **Kit EPIC 06:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-06.1.T01` — Crear gráficos nativos.
  - `US-06.1.T02` — Añadir bandejas pendientes.
  - `US-06.1.T03` — Validar recuentos con datos sintéticos.
- **Criterios:** `US-06.1/CA-01`, `US-06.1/CA-02`, `US-06.1/CA-03`, `US-06.1/T-NEG-01`, `US-06.1/T-NEG-02`, `US-06.1/T-SEC-01`.

> **Aviso de gobernanza:** este prompt es una guía estructurada de trabajo por fases. **Leer este archivo NO autoriza** operaciones externas en Dataverse ni cambios sobre entornos sin confirmación explícita en la sesión activa. Cero secretos, cero correos reales, cero URLs o GUIDs privados.

---

## Fase 1 — Descubrimiento y validación de Spec (`US-06.1-spec.md`, solo lectura)

```text
Actúa como arquitecto senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse, NO crees dashboards todavía y NO asumas autorización para operaciones externas.

CONTEXTO A LEER
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-06/README.md
- docs/sdd/epic-06/specs/US-06.1-spec.md
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md (Sec. 1, 4, 5)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 2, 3, 6)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 1 y 2 — prefijo al_* y Choices 12091*)
- knowledge/CONFLICTS.md (KB-C01, KB-C06, KB-C08) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05, KB-Q08)

OBJETIVO
Revisa y refina el borrador `docs/sdd/epic-06/specs/US-06.1-spec.md` (sin marcarlo como aprobado) verificando:
1. Que el alcance usa exclusivamente dashboards y gráficos nativos de Dataverse en la Model-driven App (CERO Power BI).
2. Que los nombres lógicos reales (`al_request`, `al_requeststatus`, `al_priority`, `al_requesttypeid`, `ownerid`), valores enteros `120910000`–`120910012` y nombres exactos de vistas (`CaseFlow - Open Requests`, `CaseFlow - Requests Pending Assignment`, `CaseFlow - My Requests`, `CaseFlow - My Team Requests`, `CaseFlow - Requests Pending Final Decision`, `CaseFlow - Closed Requests`) coinciden con el baseline.
3. Que ninguna vista ni gráfico expone `al_resolution.al_internalnotes`, `al_communicationlog.al_errordetail` ni `al_recipientemail`, ni referencia tablas inexistentes en DEV (`al_licensedetails`, `al_documentrecord`, `al_automationoperation`, `al_workitemhistory`).
4. Que los criterios `US-06.1/CA-01`, `US-06.1/CA-02`, `US-06.1/CA-03` y negativos (`T-NEG-01`, `T-NEG-02`, `T-SEC-01`) son verificables y contemplan explícitamente la evaluación de ámbito/BUs por `KB-C06`.

SALIDA ESPERADA
- Propuesta de ajustes a `US-06.1-spec.md` (si procede) y lista de prerrequisitos reales pendientes (`US-01.1`, `US-01.2`, `US-04.5`, `KB-Q05`).
- Cero secretos, cero URLs reales de entorno ni GUIDs privados.
```

> **Gate humano 1:** María revisa y aprueba `US-06.1-spec.md` (y confirma disponibilidad de la MDA `US-01.1` y criterio de ámbito de `KB-Q05`) antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y desglose de tareas (Sin modificar Dataverse aún)

```text
Actúa como arquitecto senior de Power Platform aplicando `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`.
NO modifiques el entorno DEV todavía; prepara el plan revisable para `US-06.1`.

ENTRADAS
- Spec aprobada: docs/sdd/epic-06/specs/US-06.1-spec.md
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md, docs/sdd/templates/TASKS_TEMPLATE.md

TAREAS
1. Diseña el Plan técnico de `US-06.1` detallando:
   - Definición exacta de gráficos nativos (`savedqueryvisualization`) sobre `al_request`:
     a) `CaseFlow - Open Requests by Status` (vista `CaseFlow - Open Requests`, categoría `al_requeststatus`, medida `Count(al_requestid)`).
     b) `CaseFlow - Open Requests by Priority` (vista `CaseFlow - Open Requests`, categoría `al_priority`).
     c) `CaseFlow - Open Requests by Type` (vista `CaseFlow - Open Requests`, categoría `al_requesttypeid`).
   - Definición del dashboard del sistema `CaseFlow - Requests Overview` (layout, orden de widgets, vistas embebidas `Requests Pending Assignment`, `My Requests` con selector a `My Team Requests`/`In Review`/`Awaiting Information`, `Requests Pending Final Decision` con selector a `Closed Requests`).
   - Inclusión en la solución `CaseFlow` y en el Sitemap de la Model-driven App (`US-01.1`), restringido por Security Roles (`CaseFlow - Officer`, `Reviewer`, `Approver`, `Administrator`).
   - Estrategia de control de accesibilidad (etiquetas numéricas + texto, no depender solo del color).
2. Genera el listado de tareas conservando literalmente `US-06.1.T01`, `US-06.1.T02`, `US-06.1.T03` y diferenciando cualquier tarea de revisión documental con `KB-US-06.1-R01`.
3. Define el dataset sintético exacto (100 % ficticio) necesario para probar `CA-01`, `CA-02`, `CA-03`, `T-NEG-01`, `T-NEG-02` y `T-SEC-01`, incluyendo dos ámbitos/BUs diferenciados.

Detente y espera aprobación humana del Plan y de autorización de sesión antes de tocar DEV.
```

> **Gate humano 2:** María aprueba el Plan técnico y autoriza explícitamente en sesión los cambios en el entorno DEV (`CaseFlow` no administrada).

---

## Fase 3 — Construcción controlada en solución `CaseFlow` (Autorización explícita requerida)

```text
Implementa ÚNICAMENTE el plan aprobado para `US-06.1` dentro de la solución no administrada `CaseFlow` en el entorno DEV autorizado (`{ORG_URL}`).

REGLAS DE IMPLEMENTACIÓN
- Crea únicamente los gráficos nativos sobre `al_request` (`US-06.1.T01`) y el dashboard `CaseFlow - Requests Overview` con las bandejas pendientes acordadas (`US-06.1.T02`).
- NO modifiques vistas existentes de `al_request` salvo defecto demostrado y aprobado en plan; NO crees ni modifiques tablas ni columnas; NO incluyas Power BI.
- Asocia el dashboard al Sitemap/componentes de la Model-driven App (`US-01.1`) y configura Enable Security Roles solo para los perfiles autorizados.
- Publica los cambios dentro de `CaseFlow` y verifica que todos los componentes pertenecen a `CaseFlow` con nomenclatura técnica en inglés.
- Mantén cero secretos, cero URLs hardcodeadas y cero datos personales reales.

SALIDA ESPERADA
- Resumen de componentes creados/publicados en `CaseFlow` (usando nombres lógicos y marcadores sin exponer GUIDs/URLs privados en documentación pública).
- Estado actualizado separando explícitamente Diseñado / Creado / Desplegado / Probado (`Probado` sigue pendiente hasta Fase 4).
```

> **Gate humano 3:** María confirma que los componentes están creados y publicados en `CaseFlow` y autoriza la ejecución de pruebas con identidades sintéticas en DEV.

---

## Fase 4 — Validación con datos sintéticos, seguridad y sincronización SDD

```text
Actúa como ingeniero de QA y arquitecto revisor para validar `US-06.1` en DEV con evidencia real.

PLANTILLAS DE SALIDA
- Evidencias: docs/sdd/templates/EVIDENCE_TEMPLATE.md (registrar en `docs/sdd/epic-06/evidences/US-06.1-evidence.md`)
- Continuidad: docs/sdd/templates/HANDOFF_TEMPLATE.md

SECUENCIA DE VALIDACIÓN (`US-06.1.T03`)
1. Cargar o verificar el dataset sintético (100 % ficticio) cubriendo:
   - `Draft (120910000)` (debe excluirse de gráficos abiertos),
   - `Submitted (120910001)` sin asignar (debe aparecer en `Requests Pending Assignment`),
   - `Assigned to Officer (120910002)` y `In Review (120910003)` asignados a usuario y a equipo,
   - `Pending Final Decision (120910009)`, `Approved (120910010)` y `Closed (120910012)` (aun con `statecode = 0`),
   - Expedientes en Ámbito/BU A y Ámbito/BU B.
2. Ejecutar y registrar resultado real (`aprobado / fallido / bloqueado`) para:
   - `US-06.1/CA-01`: comparar cada número mostrado en los gráficos y listas del dashboard contra las vistas de `al_request` y una consulta de verificación.
   - `US-06.1/CA-02`: probar drill-through desde cada bandeja y desde la vista expandida del gráfico hasta `CaseFlow Request Main`.
   - `US-06.1/CA-03`: iniciar sesión con Funcionario A (Ámbito A) y Funcionario B (Ámbito B) y comprobar que ni totales agregados ni listas muestran expedientes ajenos.
   - `US-06.1/T-NEG-01`, `US-06.1/T-NEG-02` y `US-06.1/T-SEC-01`.
3. Sincronizar `docs/sdd/epic-06/specs/US-06.1-spec.md`, `docs/sdd/epic-06/README.md` y generar el Handoff siguiendo `HANDOFF_TEMPLATE.md`.

REGLA DE RIGOR
- Nunca marques un criterio como `aprobado` con recuentos en vacío (`rows = 0`) ni sin identidades diferenciadas. Si `US-01.1` o la separación de ámbitos de `KB-Q05` no están listos en DEV, marca los criterios afectados como `bloqueado` explicando el bloqueo exacto.
```
