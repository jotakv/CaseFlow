# Prompt 05 — US-01.1: Crear Model-driven App y Sitemap (SDD AI-first)

> **Estado del prompt:** BORRADOR operativo SDD (2026-12-15). Este archivo es una guía estructurada; **no autoriza por sí mismo operaciones externas** sobre Dataverse, publicaciones ni cambios de seguridad sin confirmación explícita en la sesión activa.
> **Navegación:** [Kit EPIC 01](../README.md) · [Spec US-01.1](../specs/US-01.1-spec.md) · [Backlog US-01.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-011--crear-model-driven-app-y-sitemap) · [WORKFLOW](../../WORKFLOW.md)

- **Historia:** Como funcionario quiero navegar por las áreas de gestión desde una aplicación interna.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 3 h · **Sprint:** 1
- **Dependencias:** Ninguna interna; acceso autorizado al entorno DEV y verificación de habilitadores previos ([Informe UI](../reports/CaseFlow_UI_Forms_Views_Implementation_Report.md), [Informe Seguridad](../reports/CaseFlow_Security_Implementation_Report.md)).
- **Subtareas del backlog:**
  - `US-01.1.T01` — Crear app en `CaseFlow`.
  - `US-01.1.T02` — Organizar áreas `Requests`, `Technical Work` y `Administration`.
  - `US-01.1.T03` — Incluir formularios y vistas existentes.
- **Criterios de aceptación:** `US-01.1/CA-01`, `US-01.1/CA-02`, `US-01.1/CA-03` (+ negativos/seguridad `US-01.1/T-SEC-01`, `US-01.1/T-SEC-02`, `US-01.1/T-NEG-01`).
- **RF / RN / ADR:** `RF-10`, `RF-11`, `RF-33`, `RN-08`, `RN-20`, `RN-21`, `ADR-001`, `ADR-002`, `ADR-005`, `ADR-007`, `ADR-010`.
- **Conflictos / Preguntas:** [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01), [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04), [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06), [KB-C08](../../../../knowledge/CONFLICTS.md#kb-c08), [OPEN_QUESTIONS](../../../../knowledge/OPEN_QUESTIONS.md) (`KB-Q04`, `KB-Q05`).
- **Correspondencia de referencia en Plan Consolidado (propuesta, no 1:1, [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04)):** [Plan Consolidado](../../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md), Sec. 5 — `A.02`, `0.01`, `A.08` (**Núcleo MVP**).

---

## Fase 1 — Especificar y aclarar (`US-01.1-spec.md`, solo lectura, sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse, NO crees componentes ni publiques nada en esta fase. Este prompt NO autoriza operaciones externas.

CONTEXTO A LEER (solo lo necesario)
- docs/sdd/epic-01/README.md
- docs/sdd/epic-01/specs/US-01.1-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/CaseFlow_Product_Backlog_V1.1.md (sección US-01.1)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 3.3, 4.2, 4.4–4.5, 11.3–11.4, 14.2, 14.4, 17.2–17.5)
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 1 y 2)
- knowledge/CONFLICTS.md (KB-C01, KB-C04, KB-C06, KB-C08) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05)

OBJETIVO
Revisa y refina `docs/sdd/epic-01/specs/US-01.1-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md` para dejar completamente cerrado el contrato de la Model-driven App `CaseFlow Back Office` y su Sitemap antes de planificar la construcción:
1. Verifica que se respetan literalmente las 3 áreas del backlog (`Requests`, `Technical Work`, `Administration`) y que queda documentada la correspondencia con las 4 agrupaciones referenciales de `A.02` del Plan Consolidado sin contradecir el backlog.
2. Verifica el mapeo exacto de las 12 tablas `al_*`, los 12 formularios `CaseFlow * Main`, las 36 vistas (12 generales, 14 bandejas y 10 vistas de subgrid) y los 10 subgrids existentes para garantizar 0 duplicación (`US-01.1/CA-03`).
3. Confirma las reglas de acceso por Security Roles (`CaseFlow - Officer`, `Reviewer`, `Approver`, `Administrator`, rol base acompañante para `contact`/`account`/`systemuser`/`team`, exclusión por defecto de `Technician` y `Portal & Integration`) y deja explícito que ocultar `Administration` en el Sitemap es solo UX.
4. Marca explícitamente las decisiones abiertas (`US-01.1-D01`, `US-01.1-D02`, `KB-Q04`, `KB-Q05`) y etiqueta todo dato como `[OBSERVADO]`, `[ACORDADO]`, `[PROPUESTA]` o `[PENDIENTE DE VERIFICAR/DECIDIR]`.

REGLAS ESTRICTAS
- CERO secretos, CERO correos reales, CERO URLs reales de Dataverse (`https://org...`) ni GUIDs privados (usa `{ORG_URL}`, `{APP_ID}`, `{TEAM_GUID}`).
- No inventes metadatos ni incluyas tablas no existentes (`al_licensedetails`, `al_documentrecord`, `al_automationoperation`, `al_workitemhistory`) ni `al_workitem.al_workitemtype`.
- Conserva `Estado: BORRADOR` y `Aprobación: no registrada`, con las 4 dimensiones (`Diseñado / Creado / Desplegado / Probado`) separadas.
```

> **Gate Humano 1:** María revisa y aprueba `US-01.1-spec.md`, decide `US-01.1-D01` (acceso de `Technician`) y `US-01.1-D02` (`uniquename`), y confirma con Kevin el rol base acompañante (`KB-Q05`) antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y tareas (`PLAN_TEMPLATE.md` y `TASKS_TEMPLATE.md`)

```text
Actúa como Ingeniero Senior de Microsoft Power Platform (ALM y Model-driven Apps) siguiendo SDD.
NO ejecutes escrituras ni publicaciones en Dataverse todavía. Este prompt NO autoriza operaciones externas.

ENTRADAS
- Spec aprobada en Gate 1: `docs/sdd/epic-01/specs/US-01.1-spec.md`
- Plantillas obligatorias: `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`
- Referencia de contexto: `docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md` y `docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md`

OBJETIVO
Redacta un Plan técnico (`PLAN_TEMPLATE.md`) y un desglose de tareas (`TASKS_TEMPLATE.md`) para `US-01.1` cubriendo:
1. Pre-check de solo lectura (`KB-US-01.1-R01`): cómo verificar en DEV que `appmodule = 0`, `systemform = 12` (`CaseFlow * Main`), `savedquery = 36` (`CaseFlow - *`) y los 6 roles `CaseFlow - *` coinciden con lo reportado.
2. Secuencia exacta para `US-01.1.T01` (crear `CaseFlow Back Office` en solución `CaseFlow`), `US-01.1.T02` (Sitemap en 3 áreas + grupos + *Sitemap Privileges* en `Administration`), y `US-01.1.T03` (vinculación explícita de los 12 formularios y 36 vistas existentes sin seleccionar *"Include all"* ni duplicar activos).
3. Configuración de roles habilitados en la MDA + comprobación de rol base acompañante (`Basic User` o mínimo corporativo) para usuarios sintéticos de prueba.
4. Plan de validación positiva y negativa (`US-01.1/CA-01`, `CA-02`, `CA-03`, `T-SEC-01`, `T-SEC-02`, `T-NEG-01`), criterios de parada si aparece algún duplicado o conflicto, y actualización posterior (solo autorizada) del valor de entorno `al_InternalAppBaseUrl` fuera de la solución.

REGLAS ESTRICTAS
- Conserva los IDs `US-01.1.T01..T03` y usa `KB-US-01.1-R01` para tareas documentales/de verificación.
- Cero secretos, cero URLs reales y cero GUIDs privados en el plan.
- Espera aprobación explícita humana (Gate 2) antes de pasar a la Fase 3.
```

> **Gate Humano 2:** Revisa el plan y las tareas, y otorga autorización expresa de sesión si se va a construir la Model-driven App en DEV en la Fase 3.

---

## Fase 3 — Implementación en bucle acotado (requiere autorización explícita de sesión)

```text
Implementa ÚNICAMENTE el plan aprobado en Gate 2 para `US-01.1` según `docs/sdd/epic-01/specs/US-01.1-spec.md`.

PRERREQUISITO OBLIGATORIO
Verifica que el humano haya autorizado explícitamente en esta sesión las operaciones sobre el entorno DEV `{ENV_ALIAS}` y la solución no administrada `CaseFlow`. Si no existe autorización remota explícita, detente y entrega únicamente artefactos locales verificables.

REGLAS DE IMPLEMENTACIÓN
1. Ejecuta primero el pre-check de solo lectura (`KB-US-01.1-R01`): confirma conteo inicial de `appmodule`, `systemform` (`CaseFlow * Main`), `savedquery` (`CaseFlow - *`) y roles `CaseFlow - *` en `CaseFlow`. Si hay divergencias no documentadas, DETENTE y repórtalas.
2. Crea la Model-driven App `CaseFlow Back Office` y su Sitemap (`Requests`, `Technical Work`, `Administration`) exclusivamente dentro de la solución `CaseFlow`.
3. Vincula explícitamente los 12 formularios `CaseFlow * Main` y las 36 vistas `CaseFlow - *` existentes (incluidas las 10 vistas auxiliares de subgrid) y vistas mínimas de `contact`/`account`. Comprueba que NO se haya creado ningún formulario ni vista duplicada.
4. Asigna a la App únicamente los Security Roles aprobados en Gate 1 (`Officer`, `Reviewer`, `Approver`, `Administrator`) y configura *Sitemap Privileges* en `Administration` (como UX; nunca como único control de seguridad).
5. Ejecuta App Checker / comprobación de dependencias y confirma 0 errores antes de solicitar autorización para publicar.
6. NO incluyas tablas condicionales (`al_licensedetails`, `al_documentrecord`, `al_automationoperation`, `al_workitemhistory`), NO añadas `al_workitemtype`, NO modifiques formularios ni vistas administradas ajenas y NO hardcodees `{ORG_URL}` ni `{APP_ID}` en el repositorio.

Detente aquí y presenta el inventario exacto de componentes creados/vinculados y el conteo anti-duplicación para aprobación humana (Gate 3).
```

> **Gate Humano 3:** Verifica que `systemform = 12`, `savedquery = 36`, `appmodule = 1` en `CaseFlow` y 0 errores de App Checker antes de pasar a la validación multi-identidad de Fase 4.

---

## Fase 4 — Validación, evidencias y sincronización (`EVIDENCE_TEMPLATE.md` y `HANDOFF_TEMPLATE.md`)

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para validar `US-01.1` con evidencia observable real.

PRERREQUISITO
El humano ha autorizado la publicación en DEV y las pruebas con usuarios sintéticos de prueba (sin datos reales ni credenciales en documentación).

SECUENCIA DE VALIDACIÓN OBLIGATORIA
1. **US-01.1/CA-01 (Acceso autorizado):** abre `{ORG_URL}/main.aspx?appid={APP_ID}` con usuarios sintéticos para `CaseFlow - Officer`, `Reviewer`, `Approver` y `Administrator` (+ rol base acompañante) y confirma carga limpia sin errores de permisos sobre `contact`/`account`/`team`/`systemuser`.
2. **US-01.1/CA-02 (Áreas, tablas, vistas y formularios):** recorre `Requests`, `Technical Work` y `Administration` (solo admin), verifica las vistas previstas y abre al menos un formulario por área comprobando que los 10 subgrids cargan sin error FetchXML.
3. **US-01.1/CA-03 (0 duplicación):** consulta `systemform`, `savedquery` y `solutioncomponent` en `CaseFlow` y demuestra `12` formularios `CaseFlow * Main`, `36` vistas `CaseFlow - *` y `1` única MDA (`componenttype=80`).
4. **US-01.1/T-SEC-01 y T-SEC-02 (Seguridad negativa):** comprueba que un usuario sin rol `CaseFlow - *` (y `Technician` si quedó excluido) recibe acceso denegado por URL directa, y que un `Officer` no ve `Administration` ni puede escribir en `al_requesttype`/`al_assignmentrule`.
5. **US-01.1/T-NEG-01 (Integridad):** comprueba 0 referencias rotas hacia tablas condicionales o `al_workitemtype`.
6. Registra las evidencias saneadas (sin secretos, correos reales, URLs reales ni GUIDs privados) siguiendo `docs/sdd/templates/EVIDENCE_TEMPLATE.md`.
7. Sincroniza `docs/sdd/epic-01/specs/US-01.1-spec.md` (separando `Diseñado / Creado / Desplegado / Probado`, sin marcar ningún criterio sin evidencia) y redacta el relevo con `docs/sdd/templates/HANDOFF_TEMPLATE.md` indicando si se actualizó `al_InternalAppBaseUrl` fuera de la solución.
```

> **Gate Humano 4:** Revisión de evidencias por criterio (`aprobado / fallido / bloqueado`) y aceptación formal por María con revisión cruzada de Kevin.
