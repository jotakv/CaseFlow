# Prompt 03 — US-08.3: Guía de reutilización (SDD)

- **Historia:** [US-08.3 — Guía de reutilización](../../../CaseFlow_Product_Backlog_V1.1.md#us-083--guía-de-reutilización) — *"Como ALLSETIC queremos adaptar CaseFlow a otros procesos sin duplicar el núcleo."*
- **Responsables:** Kevin + María · **Prioridad:** `P1` · **Estimación:** `3 h` · **Sprint:** `4`
- **Dependencias:** `US-08.1`, `US-07.2`.
- **Spec viva (BORRADOR):** [US-08.3-spec.md](../specs/US-08.3-spec.md) · **Kit EPIC 08:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-08.3.T01` — Separar configuración y lógica genérica.
  - `US-08.3.T02` — Documentar extensión de tipos y reglas.
  - `US-08.3.T03` — Probar un segundo tipo de solicitud.
- **Criterios:** `US-08.3/CA-01`, `US-08.3/CA-02`, `US-08.3/CA-03`, `US-08.3/T-NEG-01`..`T-NEG-03`.

> **Aviso de gobernanza:** este prompt NO autoriza cambios remotos en Dataverse ni creación de tablas de extensión sin aprobación explícita en la sesión activa. Cero secretos, cero URLs reales de entorno ni activos confidenciales de terceros.

---

## Fase 1 — Auditoría de desacoplamiento y validación de Spec (`US-08.3-spec.md`, solo lectura)

```text
Actúa como arquitecto principal de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse ni crees tablas todavía.

CONTEXTO A LEER
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-08/README.md
- docs/sdd/epic-08/specs/US-08.3-spec.md
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 2.2, 3.4, 7.5 RF-33/RF-34, 8 RN-22/RN-26/RN-28, Sec. 16.1–16.5, Sec. 19.2 CA-28 y Sec. 21.4)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 — columnas configurables de al_requesttype y al_assignmentrule)
- knowledge/CONFLICTS.md (KB-C01, KB-C07, KB-C08) y knowledge/OPEN_QUESTIONS.md (KB-Q06)
- knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md (Sec. 5 — actividades de referencia T.01 y G.01 Condicional)

OBJETIVO
Revisa `docs/sdd/epic-08/specs/US-08.3-spec.md` (manteniendo `Estado: BORRADOR`) verificando:
1. Separación clara entre **CaseFlow Core** (12 tablas `al_*`, Global Choices `12091*`, roles, APIs y flujos genéricos) y **especializaciones de dominio** (`al_licensedetails` `[NO EXISTE EN DEV / PENDIENTE]`, `al_purchaseline` `[PROPUESTA]`).
2. Prohibición explícita de hardcodear reglas de licencias en lógica genérica (`US-08.3/CA-03`), de codificar campos estructurados en `al_request.al_description` (Sec. 16.3) y de convertir `al_requesttype` en un motor BPM genérico (`RN-26`, `ADR-008`).
3. Inclusión del criterio objetivo para crear nuevas tablas/módulos (Sec. 16.4), del procedimiento para configurar y probar un segundo tipo (`PURCHASE_STD`) y de las notas de propiedad intelectual/independencia de tenant (Sec. 16.5).

SALIDA ESPERADA
- Propuesta de ajustes a `US-08.3-spec.md` y lista de componentes a auditar en `US-08.3.T01` (Custom APIs, Plugins, Cloud Flows, vistas, formularios y portal).
```

> **Gate humano 1:** Kevin y María aprueban `US-08.3-spec.md` y confirman el segundo tipo de solicitud piloto (`PURCHASE_STD` u otro acordado) para la prueba de `US-08.3.T03`.

---

## Fase 2 — Plan de auditoría, redacción de guía y prueba del segundo tipo (Sin tocar DEV aún)

```text
Actúa como arquitecto técnico senior aplicando `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`.
NO modifiques Dataverse todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-08/specs/US-08.3-spec.md
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md, docs/sdd/templates/TASKS_TEMPLATE.md

TAREAS
1. Elabora el Plan técnico cubriendo:
   - **Auditoría de separación Core vs Configuración (`US-08.3.T01`):** checklist de inspección sobre los repositorios/componentes de EPIC 01–05 comprobando 0 literales `"LICENSE"`, 0 GUIDs hardcodeados de `al_requesttype` y 0 dependencias hacia `al_licensedetails` en lógica genérica.
   - **Estructura de la Guía técnica de reutilización (`US-08.3.T02`):**
     a) Arquitectura CaseFlow Core (`al_*` en solución `CaseFlow`) y puntos de extensión soportados (`al_requesttype`, `al_assignmentrule`, tablas 1:1 / 1:N, soluciones satélite futuras).
     b) Matriz de adaptabilidad y límites (`RN-26`, `RN-28`, `ADR-008`, árbol de decisión Sec. 21.4).
     c) Criterio para añadir tabla/módulo (Sec. 16.4) con ejemplos concretos: `al_licensedetails` (`G.01`/`DP-01`, pendiente) y solicitud de compra (`al_purchaseline`, Sec. 16.3).
     d) Paso a paso completo para dar de alta un nuevo proceso sobre el núcleo (configuración, reglas de asignación, seguridad, portal y pruebas mínimas).
     e) Gobierno de propiedad intelectual, confidencialidad e independencia de tenant (Sec. 16.5).
   - **Prueba del segundo tipo de solicitud (`US-08.3.T03`):** configuración sintética de `PURCHASE_STD` (`al_requirestechnicalwork = false`, `al_requiresfinaldecision = true`, `al_portalenabled = true`), su `al_assignmentrule` y guion de ejecución E2E + desactivación segura (`RN-22`, `RN-28`).
2. Conserva las tareas `US-08.3.T01`, `US-08.3.T02`, `US-08.3.T03` y usa prefijo `KB-US-08.3-R01` para trabajo documental.

Espera aprobación humana antes de redactar la guía final y configurar el segundo tipo en DEV.
```

> **Gate humano 2:** Kevin y María aprueban el Plan y autorizan explícitamente en sesión la prueba del segundo tipo de solicitud en DEV.

---

## Fase 3 — Auditoría, redacción de guía y configuración del segundo tipo (Autorización explícita requerida)

```text
Ejecuta ÚNICAMENTE el plan aprobado para `US-08.3`.

SECUENCIA CONTROLADA
1. Ejecutar auditoría de desacoplamiento (`US-08.3.T01`) sobre código/flujos/formularios de EPIC 01–05: si aparece cualquier lógica hardcodeada al tipo `LICENSE`, documentar hallazgo y corregir antes de continuar (`US-08.3/CA-03`).
2. Redactar y versionar la Guía técnica de reutilización (`US-08.3.T02`) libre de URLs reales, GUIDs de tenant/entorno, correos reales o datos de terceros (`US-08.3/T-NEG-03`).
3. Configurar en DEV (con datos sintéticos) el segundo `al_requesttype` (`PURCHASE_STD`) y su `al_assignmentrule` sin duplicar ninguna tabla, Custom API ni Cloud Flow del núcleo (`US-08.3.T03`).
```

> **Gate humano 3:** Kevin y María revisan la guía de reutilización y autorizan la prueba E2E del segundo tipo en DEV.

---

## Fase 4 — Prueba E2E del segundo tipo, pruebas negativas y sincronización SDD

```text
Actúa como arquitecto revisor y QA Lead para cerrar `US-08.3` con evidencia real.

PLANTILLAS DE SALIDA
- Evidencias: docs/sdd/templates/EVIDENCE_TEMPLATE.md (crear `docs/sdd/epic-08/evidences/US-08.3-evidence.md`)
- Continuidad: docs/sdd/templates/HANDOFF_TEMPLATE.md

SECUENCIA DE VALIDACIÓN
1. Ejecutar un expediente completo del segundo tipo (`PURCHASE_STD`) desde Power Pages hasta resolución pública y consulta ciudadana, verificando reutilización íntegra de CaseFlow Core (`US-08.3/CA-02`, `CA-28`) y visualización en dashboard (`US-06.1`).
2. Probar `US-08.3/T-NEG-01`: desactivar `PURCHASE_STD` (`al_isactive = false`) y comprobar que no se ofrece para nuevas solicitudes mientras el expediente histórico permanece intacto (`RN-22`, `RN-28`).
3. Probar `US-08.3/T-NEG-02`: intentar `DELETE` sobre `PURCHASE_STD` con expediente asociado y comprobar rechazo por relación `Restrict`.
4. Confirmar `US-08.3/CA-01`, `CA-03` y `T-NEG-03` (guía completa, 0 hardcoding de licencias, independencia de tenant) en `US-08.3-evidence.md`.
5. Sincronizar `docs/sdd/epic-08/specs/US-08.3-spec.md`, `docs/sdd/epic-08/README.md` y entregar Handoff final de EPIC 08 (`HANDOFF_TEMPLATE.md`).
```
