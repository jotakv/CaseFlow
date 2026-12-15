# Prompt 02 — US-06.2: Dashboard de carga técnica (SDD)

- **Historia:** [US-06.2 — Dashboard de carga técnica](../../../CaseFlow_Product_Backlog_V1.1.md#us-062--dashboard-de-carga-técnica) — *"Como responsable quiero conocer la carga de trabajo por técnico."*
- **Responsable:** María · **Prioridad:** `P1` · **Estimación:** `2 h` · **Sprint:** `4`
- **Dependencias:** `US-02.2`, `US-04.4` *(+ host MDA `US-01.1` y sincronización de `ownerid` en `US-04.3`)*.
- **Spec viva (BORRADOR):** [US-06.2-spec.md](../specs/US-06.2-spec.md) · **Kit EPIC 06:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-06.2.T01` — Crear gráfico de trabajos activos.
  - `US-06.2.T02` — Añadir pendientes de revisión y devueltos.
  - `US-06.2.T03` — Validar filtros y permisos.
- **Criterios:** `US-06.2/CA-01`, `US-06.2/CA-02`, `US-06.2/CA-03`, `US-06.2/T-NEG-01`, `US-06.2/T-NEG-02`, `US-06.2/T-SEC-01`.

> **Aviso de gobernanza:** este prompt NO autoriza operaciones externas en Dataverse. Toda escritura en DEV requiere aprobación explícita en sesión activa. Cero secretos, cero correos reales, cero URLs o GUIDs privados.

---

## Fase 1 — Descubrimiento y validación de Spec (`US-06.2-spec.md`, solo lectura)

```text
Actúa como arquitecto senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse ni crees componentes todavía.

CONTEXTO A LEER
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-06/README.md
- docs/sdd/epic-06/specs/US-06.2-spec.md
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md (Sec. 4 y 5 — vistas de al_workitem y al_workreport)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3 — privilegios de Officer, Reviewer, Technician sobre al_workitem y al_workreport)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 — Choices al_workitemstatus y al_reportstatus)
- knowledge/CONFLICTS.md (KB-C01, KB-C06) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05, KB-Q06)

OBJETIVO
Audita y afina `docs/sdd/epic-06/specs/US-06.2-spec.md` (conservando `Estado: BORRADOR`) comprobando:
1. Distinción exacta entre estados activos de `al_workitem.al_workitemstatus` (`Pending 120910000`, `Assigned 120910001`, `In Progress 120910002`, `Submitted 120910003`, `Returned 120910004`) y terminados (`Accepted 120910005`, `Cancelled 120910006`).
2. Que NO se referencia `al_workitem.al_workitemtype` ni `al_workitemhistory` (`[NO EXISTE EN DEV / PENDIENTE]`).
3. Que se diferencia claramente la vista existente `CaseFlow - My Active Work Items` (filtrada a `eq-useroruserteams`, útil solo para el usuario actual) de la vista propuesta `CaseFlow - Active Work Items` (necesaria para que un responsable agregue carga por técnico `ownerid` dentro de su ámbito de seguridad).
4. Que los riesgos de permisos documentados en `KB-C06` (`Read: Local` en `Technician` y `Read: Deep` en `Officer`/`Reviewer`) quedan cubiertos por el plan de pruebas negativas multi-identidad de `US-06.2/CA-03` y `US-06.2/T-SEC-01`.

SALIDA ESPERADA
- Lista de ajustes a `US-06.2-spec.md` y prerrequisitos bloqueantes o independientes.
- Cero secretos ni datos reales.
```

> **Gate humano 1:** María revisa y aprueba `US-06.2-spec.md` (incluyendo la creación de la vista auxiliar `CaseFlow - Active Work Items` en `CaseFlow`) antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y desglose de tareas (Sin modificar Dataverse aún)

```text
Actúa como arquitecto senior de Power Platform aplicando `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`.
NO realices escrituras en Dataverse todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-06/specs/US-06.2-spec.md
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md, docs/sdd/templates/TASKS_TEMPLATE.md

TAREAS
1. Elabora el Plan técnico detallando:
   - Vista aditiva propuesta `CaseFlow - Active Work Items` sobre `al_workitem` (`al_workitemstatus in [120910000..120910004]`, columnas: `al_name`, `al_requestid`, `al_workitemstatus`, `al_priority`, `ownerid`, `al_dueon`, `al_assignedon`, sin columnas sensibles).
   - Gráfico 1 (`US-06.2.T01`): `CaseFlow - Active Work Items by Technician` (barras horizontales apiladas por `ownerid` y serie `al_workitemstatus` sobre `CaseFlow - Active Work Items`).
   - Gráfico 2 (`US-06.2/CA-01`): `CaseFlow - Work Items Active vs Completed` (columnas por `al_workitemstatus` sobre `CaseFlow - All Work Items` distinguiendo visual y textualmente activos vs `Accepted`/`Cancelled`).
   - Gráfico 3 (complementario): `CaseFlow - Work Reports by Status` (columnas por `al_reportstatus` sobre `CaseFlow - All Work Reports`).
   - Widgets de lista (`US-06.2.T02`): `CaseFlow - Work Items Awaiting Review` y `CaseFlow - Returned Work Items` con drill-through a `CaseFlow Work Item Main`.
   - Dashboard del sistema `CaseFlow - Technical Workload` en `CaseFlow`, añadido a la MDA (`US-01.1`) y habilitado por Security Roles para `Officer`, `Reviewer`, `Approver` y `Administrator`.
2. Enumera las tareas conservando `US-06.2.T01`, `US-06.2.T02`, `US-06.2.T03` y prefijo `KB-US-06.2-R01` para revisiones documentales.
3. Diseña el juego de datos sintético (2 técnicos en Ámbito A, 1 técnico en Ámbito B, tareas en los 7 estados posibles y 1 tarea devuelta con 2 versiones de `al_workreport`: v1 `Superseded` y v2 `Submitted`).

Detente y solicita aprobación humana antes de pasar a Fase 3.
```

> **Gate humano 2:** María aprueba el Plan técnico y autoriza explícitamente en sesión la creación de componentes en DEV (`CaseFlow`).

---

## Fase 3 — Construcción controlada en solución `CaseFlow` (Autorización explícita requerida)

```text
Implementa ÚNICAMENTE el plan aprobado para `US-06.2` en la solución no administrada `CaseFlow` en el entorno DEV autorizado (`{ORG_URL}`).

REGLAS DE IMPLEMENTACIÓN
- Crea la vista `CaseFlow - Active Work Items` (respetando la convención de vistas existente; si se mantiene sincronizado el YAML declarativo del repositorio externo, registra la tarea de sincronización).
- Crea los gráficos nativos (`US-06.2.T01`) y el dashboard `CaseFlow - Technical Workload` incorporando `CaseFlow - Work Items Awaiting Review` y `CaseFlow - Returned Work Items` (`US-06.2.T02`).
- NO referencies `al_workitemtype` ni `al_workitemhistory`; NO añadas Power BI; NO alteres formularios ni vistas existentes sin aprobación explícita.
- Vincula el dashboard en la Model-driven App (`US-01.1`), restringe Enable Security Roles a los perfiles responsables y publica la solución `CaseFlow`.

SALIDA ESPERADA
- Inventario saneado de artefactos creados y publicados en `CaseFlow` (sin GUIDs/URLs privados).
- Separación explícita de estado: Diseñado / Creado / Desplegado / Probado (`Probado` pendiente de Fase 4).
```

> **Gate humano 3:** María verifica la publicación en `CaseFlow` y autoriza las pruebas con identidades sintéticas en DEV.

---

## Fase 4 — Validación de filtros, permisos y sincronización SDD

```text
Actúa como ingeniero de QA y arquitecto revisor para cerrar `US-06.2` con evidencia real en DEV.

PLANTILLAS DE SALIDA
- Evidencias: docs/sdd/templates/EVIDENCE_TEMPLATE.md (registrar en `docs/sdd/epic-06/evidences/US-06.2-evidence.md`)
- Continuidad: docs/sdd/templates/HANDOFF_TEMPLATE.md

SECUENCIA DE VALIDACIÓN (`US-06.2.T03`)
1. Ejecutar con el dataset sintético de los 7 estados de `al_workitem` y múltiples versiones de `al_workreport`:
   - `US-06.2/CA-01`: comprobar que el gráfico de carga activa excluye `Accepted (120910005)` y `Cancelled (120910006)` y que la comparativa distingue claramente activos frente a terminados.
   - `US-06.2/CA-02`: conciliar al 100 % los totales de gráficos y widgets frente a `CaseFlow - Active Work Items`, `CaseFlow - Work Items Awaiting Review`, `CaseFlow - Returned Work Items`, `CaseFlow - All Work Items` y `CaseFlow - All Work Reports`; verificar drill-through a `CaseFlow Work Item Main`.
   - `US-06.2/CA-03`: probar con `Officer A` (Ámbito/BU A) y `Officer B` (Ámbito/BU B) confirmando que cada responsable ve únicamente su ámbito autorizado en gráficos y listas.
   - `US-06.2/T-NEG-01`: confirmar que una tarea con v1 `Superseded` y v2 `Submitted` aparece solo una vez en `Work Items Awaiting Review`.
   - `US-06.2/T-NEG-02`: pasar una tarea a `Accepted` y otra a `Cancelled` y confirmar su salida inmediata de la carga activa.
   - `US-06.2/T-SEC-01`: comprobar comportamiento con usuario `CaseFlow - Technician` sintético y documentar cualquier hallazgo frente a `KB-C06` para `US-07.1`.
2. Sincronizar `docs/sdd/epic-06/specs/US-06.2-spec.md`, `docs/sdd/epic-06/README.md` y emitir el Handoff hacia `EPIC 07` (`HANDOFF_TEMPLATE.md`).

REGLA DE RIGOR
- No declarar `aprobado` ningún criterio sin evidencia reproducible en DEV con identidades distintas. Si la separación de ámbitos de `KB-Q05` no está configurada, registrar `US-06.2/CA-03` como `bloqueado` y escalar al cierre de `US-07.1`.
```
