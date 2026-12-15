# Prompt 02 — US-08.2: Datos y guion de demo (SDD)

- **Historia:** [US-08.2 — Datos y guion de demo](../../../CaseFlow_Product_Backlog_V1.1.md#us-082--datos-y-guion-de-demo) — *"Como equipo comercial queremos mostrar un escenario reproducible."*
- **Responsables:** Kevin + María · **Prioridad:** `P0` · **Estimación:** `3 h` · **Sprint:** `4`
- **Dependencias:** `US-07.2`, `US-07.3` *(y confirmación de alcance `KB-Q01`/`KB-C02`)*.
- **Spec viva (BORRADOR):** [US-08.2-spec.md](../specs/US-08.2-spec.md) · **Kit EPIC 08:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-08.2.T01` — Crear datos ficticios y perfiles.
  - `US-08.2.T02` — Documentar pasos y reset de demo.
  - `US-08.2.T03` — Preparar guion y evidencias.
- **Criterios:** `US-08.2/CA-01`, `US-08.2/CA-02`, `US-08.2/CA-03`, `US-08.2/T-NEG-01`..`T-NEG-03`.

> **Aviso de gobernanza:** este prompt NO autoriza ejecutar cargas ni resets en entornos remotos sin confirmación explícita en la sesión activa. Prohibido usar datos personales reales, correos reales o secretos. Prohibido simular offline o capacidades no desplegadas como si estuvieran construidas.

---

## Fase 1 — Alineación de alcance real y validación de Spec (`US-08.2-spec.md`, solo lectura)

```text
Actúa como arquitecto de soluciones y responsable técnico de demo siguiendo Spec-Driven Development (SDD).
NO modifiques entornos ni ejecutes scripts todavía.

CONTEXTO A LEER
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-08/README.md
- docs/sdd/epic-08/specs/US-08.2-spec.md
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 15.7, 22.3 y Anexo B)
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (Sec. C y D — Alternate Keys y DeleteBehavior Restrict)
- knowledge/CONFLICTS.md (KB-C01, KB-C02, KB-C04) y knowledge/OPEN_QUESTIONS.md (KB-Q01, KB-Q08)
- knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md (Sec. 5 — actividades de referencia 0.02 y T.02)

OBJETIVO
Revisa `docs/sdd/epic-08/specs/US-08.2-spec.md` (manteniendo `Estado: BORRADOR`) verificando:
1. Que los datos semilla sintéticos (`al_requesttype` `LICENSE`, `al_assignmentrule`, equipos, usuarios y contactos sintéticos) son 100 % ficticios e idempotentes aprovechando `al_requesttype_code_key`.
2. Que el procedimiento de reset respeta las relaciones `Restrict` de Dataverse, protege contra ejecución en `PROD` (`al_EnvironmentCode`) y no viola `RN-23` en entornos productivos.
3. Que el guion de demo (Anexo B 3 min + Sec. 22.3 completo) refleja honestamente el estado real verificado en `US-07.1`, `US-07.2` y `US-07.3`, incluyendo el tratamiento explícito de `KB-Q01` (`KB-C02`) para offline.

SALIDA ESPERADA
- Propuesta de ajustes a `US-08.2-spec.md` y verificación de dependencias cerradas/abiertas en EPIC 07.
```

> **Gate humano 1:** Kevin y María aprueban `US-08.2-spec.md` y confirman la decisión vigente de `KB-Q01` (offline en demo física vs extensión futura) y `KB-Q08` (cierre automático vs manual).

---

## Fase 2 — Plan de scripts semilla, reset y guion de demo (Sin ejecutar en DEV aún)

```text
Actúa como ingeniero de Power Platform aplicando `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`.
NO modifiques el entorno de demo todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-08/specs/US-08.2-spec.md
- Evidencias reales de EPIC 07 (cuando existan)
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md, docs/sdd/templates/TASKS_TEMPLATE.md

TAREAS
1. Diseña el Plan técnico detallando:
   - Script/paquete idempotente de datos semilla (`US-08.2.T01`, ref. `0.02`): parámetros externos (`{ORG_URL}`, `{ENV_ALIAS}`, mapeo de equipos/usuarios en archivo privado excluido de Git), creación/upsert de `al_requesttype` (`LICENSE`), `al_assignmentrule` (regla específica `NORTH` + genérica, cumpliendo XOR), equipos sintéticos y 2 contactos ficticios (`Contact A` y `Contact B` con `Request B` precargado para prueba de aislamiento).
   - Script/runbook de reset reproducible (`US-08.2.T02`): guard clause contra `al_EnvironmentCode == "PROD"`, filtro exclusivo por etiqueta `DEMO-` y orden seguro de limpieza respetando `Restrict` (o alternativa de lote incremental sin borrado).
   - Guion estructurado (`US-08.2.T03`): versión ejecutiva de 3 min (Anexo B), versión completa (Sec. 22.3), plan B de contingencia si falla la red/correo durante la presentación y matriz transparente *Implementado y Probado vs Diseñado / Condicional*.
2. Conserva las tareas `US-08.2.T01`, `US-08.2.T02`, `US-08.2.T03` y usa prefijo `KB-US-08.2-R01` para tareas documentales.

Detente y espera aprobación humana antes de crear/ejecutar scripts en el entorno de demo.
```

> **Gate humano 2:** Kevin y María aprueban el Plan y autorizan explícitamente en sesión la carga de datos sintéticos en el entorno no productivo de demo.

---

## Fase 3 — Creación de scripts, carga sintética y redacción del guion (Autorización explícita requerida)

```text
Implementa ÚNICAMENTE el plan aprobado para `US-08.2` en el repositorio autorizado y el entorno no productivo de demo (`{ORG_URL}`).

REGLAS DE IMPLEMENTACIÓN
- Crea los scripts reejecutables de datos semilla (`US-08.2.T01`) y el procedimiento/script de reset protegido contra `PROD` (`US-08.2.T02`).
- Redacta el guion de demo (3 min + recorrido completo) diferenciando rigurosamente lo implementado/probado de lo diseñado/condicional (`US-08.2.T03`).
- Ejecuta la carga inicial sintética y verifica que `0` correos reales, `0` datos personales reales, `0` credenciales y `0` URLs/GUIDs privados aparecen en el repositorio o en el guion.
- Verifica que `al_TestNotificationOverrideEmail` apunta exclusivamente a un buzón sintético de demo.
```

> **Gate humano 3:** Kevin y María revisan los artefactos, confirman 0 PII real y autorizan el ensayo general completo de la demo y su reset.

---

## Fase 4 — Ensayo de repetibilidad, auditoría PII y sincronización SDD

```text
Actúa como QA Lead y revisor para validar y cerrar `US-08.2` con evidencia real.

PLANTILLAS DE SALIDA
- Evidencias: docs/sdd/templates/EVIDENCE_TEMPLATE.md (crear `docs/sdd/epic-08/evidences/US-08.2-evidence.md`)
- Continuidad: docs/sdd/templates/HANDOFF_TEMPLATE.md

SECUENCIA DE VALIDACIÓN
1. Ejecutar `seed` por segunda vez consecutiva y comprobar 0 duplicados en `al_requesttype`, `al_assignmentrule` y `contact` (`US-08.2/T-NEG-01`).
2. Probar la protección contra entorno `PROD` del procedimiento de reset (`US-08.2/T-NEG-02`).
3. Ejecutar un ensayo completo de la demo (desde `Contact A` en portal hasta resolución pública, prueba negativa `Contact A` vs `Request B`, y offline físico solo si está aprobado en `KB-Q01`), ejecutar reset y comprobar que el entorno queda listo para repetir (`US-08.2/CA-01`, `CA-02`).
4. Auditar `0` datos personales reales (`US-08.2/CA-03`) y comprobar consistencia honesta con las evidencias de EPIC 07 (`US-08.2/T-NEG-03`).
5. Sincronizar `docs/sdd/epic-08/specs/US-08.2-spec.md`, `docs/sdd/epic-08/README.md` y generar el Handoff (`HANDOFF_TEMPLATE.md`).
```
