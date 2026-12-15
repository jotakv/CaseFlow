# Prompt 07 — US-02.7: Decidir acceso Canvas de otros perfiles (SDD)

- **Historia:** Como Product Owner quiero definir si ciudadano y funcionario necesitan acceso móvil adicional.
- **Responsable:** María (decisión conjunta obligatoria: Kevin + María) · **Prioridad:** P0 · **Estimación:** 2 h · **Sprint:** 1 ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-027--decidir-acceso-canvas-de-otros-perfiles))
- **Dependencias:** [US-02.1](../specs/US-02.1-spec.md) (evaluación tecnológica y licencias).
- **Spec viva:** [US-02.7-spec.md](../specs/US-02.7-spec.md) · **Guía EPIC 02:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-02.7.T01` — Validar identidad y licencias.
  - `US-02.7.T02` — Acordar operaciones por perfil.
  - `US-02.7.T03` — Registrar decisión y estimar ampliación.
- **Criterios de aceptación:**
  - `US-02.7/CA-01` — Existe decisión explícita de ambos responsables (Kevin + María).
  - `US-02.7/CA-02` — No se presupone que una identidad de portal permite usar Canvas.
  - `US-02.7/CA-03` — Si se aprueba se crean historias adicionales (NO implementar dentro de esta historia).
- **Reglas y decisiones clave:** `ADR-002`, `ADR-003`, `ADR-004`, `RN-07`, `RN-08`, `RN-20`, `RN-21`, `DP-02`.

> **Control de seguridad operativa:** esta historia es **exclusivamente una decisión de producto, identidad, licenciamiento y arquitectura**. Leer estos prompts **NO autoriza** crear pantallas, otorgar accesos, configurar B2B Guest ni modificar licencias o roles en DEV. Cero secretos, cero correos reales, cero URLs reales (`{ORG_URL}`) ni GUIDs privados.

---

## Fase 1 — Descubrimiento y refinamiento de Spec (análisis de identidad, licencias y canales)

```text
Actúa como arquitecto senior de Microsoft Power Platform y analista de producto siguiendo Spec-Driven Development (SDD).
NO modifiques entornos, roles, aplicaciones ni el backlog comprometido en esta fase.

CONTEXTO A LEER (conjunto mínimo)
- AGENTS.md
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-02/specs/US-02.7-spec.md
- docs/sdd/epic-02/specs/US-02.1-spec.md (y su evidencia de licencias si ya existe)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 3.2–3.3 ADR-002/003/004, Sec. 4.1–4.3, Sec. 11.1–11.3, Sec. 14.1–14.3, Sec. 21 DP-02)
- docs/CaseFlow_Product_Backlog_V1.1.md (US-02.7 y Sec. 10)
- knowledge/CONFLICTS.md (KB-C04, KB-C06) y knowledge/OPEN_QUESTIONS.md (KB-Q02, KB-Q05)

OBJETIVO
Audita y refina `docs/sdd/epic-02/specs/US-02.7-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md` para preparar un paquete de decisión claro, objetivo y riguroso para la reunión Kevin + María + Product Owner.

REQUISITOS QUE LA SPEC DEBE CERRAR SIN AMBIGÜEDAD
1. Separación estricta de identidad y licenciamiento (`US-02.7/CA-02`):
   - Explicitar que una identidad externa de Power Pages (`contact` + Web Role `CF External Applicant`) **NO** da licencia ni acceso a una Canvas App interna, y detallar qué exigiría realmente (Entra ID / B2B Guest + licencia Power Apps + Security Role Dataverse + mapeo seguro).
2. Contraste con arquitectura aprobada (`ADR-002`, `ADR-003`, `ADR-004`):
   - Evaluar qué necesidades reales del funcionario cubre ya la Model-driven App en móvil (sin duplicar pantallas) y qué necesidades del ciudadano cubre ya Power Pages responsive.
3. Alcance estricto (`US-02.7/CA-03`):
   - Dejar taxativamente prohibido implementar pantallas o permisos nuevos dentro de `US-02.7`; cualquier ampliación aprobada genera historias nuevas estimadas aparte.
4. Condición de cierre (`US-02.7/CA-01`):
   - Exigir registro explícito de aceptación conjunta de **Kevin y María**; un borrador redactado por un agente IA nunca cuenta como decisión tomada.

ENTREGA
Presenta el borrador refinado de `US-02.7-spec.md` listo para revisión antes de preparar el dossier de decisión de Fase 2.
```

> **Gate humano 1:** María revisa `US-02.7-spec.md` y confirma que recoge todas las dudas de negocio sobre funcionario y ciudadano.

---

## Fase 2 — Plan de evaluación, tareas y borrador de ADR de decisión

```text
Actúa como arquitecto de soluciones Power Platform siguiendo `docs/sdd/WORKFLOW.md`.
NO implementes pantallas ni modifiques entornos remotos.

ENTRADAS
- Spec revisada: `docs/sdd/epic-02/specs/US-02.7-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`, `docs/sdd/templates/ADR_TEMPLATE.md`
- `docs/sdd/decisions/README.md` (evitar colisiones con ADR-001..010 y ADRs existentes)

TAREAS
1. Prepara el Plan de evaluación (`PLAN_TEMPLATE.md`) para la sesión de decisión Kevin + María:
   - Agenda estructurada: (a) validación de licencias/identidad (`US-02.7.T01`), (b) matriz de operaciones por perfil funcionario/ciudadano frente a MDA y Power Pages (`US-02.7.T02`), (c) votación/decisión explícita y, solo si procede, estimación de historias nuevas (`US-02.7.T03`).
2. Prepara el desglose de tareas (`TASKS_TEMPLATE.md`) conservando `US-02.7.T01`, `US-02.7.T02`, `US-02.7.T03` y `KB-US-02.7-R01`.
3. Redacta el borrador de ADR (`ADR_TEMPLATE.md`, estado `PROPUESTO`, ID libre sin colisión) con la tabla completa de alternativas:
   - Opción 1: Mantener Canvas App solo para Técnicos (`ADR-002`/`003`/`004` intactos).
   - Opción 2: Ampliar Canvas App a Funcionarios (operaciones acotadas, nuevas historias estimadas aparte).
   - Opción 3: Ampliar Canvas App a Ciudadanos externos (documentando explícitamente coste/licencia/B2B Guest y riesgos `RN-07`/`RN-20`).

REGLAS
- NO presumas aprobada ninguna opción ni escribas firmas ficticias.
- Cero secretos, cero correos reales ni precios contractuales inventados sin fuente verificada.
```

> **Gate humano 2:** María revisa el dossier y el borrador de ADR antes de la sesión formal de decisión conjunta con Kevin (y Product Owner si aplica).

---

## Fase 3 — Facilitación de decisión y redacción de historias adicionales (solo si se aprueba ampliación)

```text
Ejecuta ÚNICAMENTE el registro documental del resultado de la sesión de decisión conjunta Kevin + María para `US-02.7`.

PRERREQUISITO OBLIGATORIO
Confirma que Kevin y María han comunicado explícitamente su decisión real en esta sesión. Si solo ha opinado una persona o no hay decisión formal todavía, DETENTE y mantén el estado en `PROPUESTO / Pendiente de decisión` (`US-02.7/T-NEG-01`).

REGLAS DE EJECUCIÓN
1. Actualiza el ADR en `docs/sdd/decisions/` con la decisión exacta tomada por Kevin y María, fecha real, justificación, consecuencias de licenciamiento/seguridad y vínculo explícito con `ADR-002`, `ADR-003` y `ADR-004` (sin renumerar ADRs históricos).
2. Verifica `US-02.7/CA-02`: confirma que el acta final declara explícitamente que una identidad externa de portal no implica licencia ni acceso Canvas.
3. Aplica `US-02.7/CA-03`:
   - Si la decisión es **NO ampliar** (solo técnicos): documenta explícitamente *"0 historias adicionales creadas; EPIC 02 permanece acotado al perfil Technician"*.
   - Si la decisión es **SÍ ampliar** (funcionario y/o ciudadano): redacta una propuesta separada de **nuevas historias de usuario** con actor, subtareas, criterios de aceptación positivos/negativos, impacto en seguridad (`US-07.1`) y estimación en horas-persona aparte — **SIN implementar ninguna pantalla ni permiso nuevo en esta tarea** y **SIN alterar archivos históricos protegidos por `knowledge/audit/source-baseline.json`**.

PROHIBICIONES
- NO escribir código, NO crear pantallas en Canvas App, NO modificar roles Dataverse.
- NO incluir secretos, correos reales ni datos privados.
```

> **Gate humano 3:** Kevin y María verifican que el texto del ADR (y el borrador de historias nuevas, si aplica) refleja fielmente su decisión conjunta.

---

## Fase 4 — Evidencias de gobernanza, sincronización de Spec y Handoff

```text
Actúa como revisor documental para cerrar `US-02.7` con rigor SDD.

TAREAS
1. Registra la evidencia formal en `docs/sdd/epic-02/evidences/US-02.7-evidence.md` siguiendo `docs/sdd/templates/EVIDENCE_TEMPLATE.md`:
   - Evaluar `US-02.7/CA-01`, `CA-02`, `CA-03` y `T-NEG-01` enlazando el ADR firmado/aceptado y, si corresponde, la lista de historias adicionales propuestas.
   - Indicar explícitamente `Desplegado: No aplica (decisión de arquitectura/producto sin cambios de código)`.
2. Sincroniza `docs/sdd/epic-02/specs/US-02.7-spec.md` reflejando únicamente lo realmente aprobado por Kevin y María.
3. Genera documento de continuidad con `docs/sdd/templates/HANDOFF_TEMPLATE.md` confirmando el alcance congelado de perfiles para `US-02.2`–`02.6`.
4. Si está autorizado localmente, ejecuta `python -X utf8 scripts/validate_knowledge.py` y adjunta su salida exacta.
```

> **Gate humano 4:** Aceptación final de `US-02.7` por Kevin y María; cierre del alcance de perfiles móviles para EPIC 02.
