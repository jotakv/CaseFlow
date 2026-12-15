# Prompt 03 — US-07.3: Pruebas offline y conflictos (SDD)

- **Historia:** [US-07.3 — Pruebas offline y conflictos](../../../CaseFlow_Product_Backlog_V1.1.md#us-073--pruebas-offline-y-conflictos) — *"Como responsable de calidad quiero comprobar la recuperación ante pérdida de conexión."*
- **Responsables:** Kevin + María · **Prioridad:** `P0` *(sujeto a decisión [KB-C02](../../../../knowledge/CONFLICTS.md#kb-c02) / [KB-Q01](../../../../knowledge/OPEN_QUESTIONS.md))* · **Estimación:** `4 h` · **Sprint:** `4`
- **Dependencias:** `US-02.6` *(+ `US-02.5`, `US-04.3`, `US-04.4`, `KB-Q01`, `KB-Q07`)*.
- **Spec viva (BORRADOR):** [US-07.3-spec.md](../specs/US-07.3-spec.md) · **Kit EPIC 07:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-07.3.T01` — Probar modo avión y reinicio.
  - `US-07.3.T02` — Simular reasignación o modificación concurrente.
  - `US-07.3.T03` — Verificar errores de sincronización y reintentos.
- **Criterios:** `US-07.3/CA-01`, `US-07.3/CA-02`, `US-07.3/CA-03`, `US-07.3/T-CONC-01`, `US-07.3/T-IDEMP-01`, `US-07.3/T-SEC-01`.

> **Aviso de gobernanza y rigor físico:** este prompt NO autoriza cambios remotos sin aprobación explícita. **PROHIBIDO validar `US-07.3` con navegador, DevTools offline o mocks:** solo valen pruebas reales en dispositivo móvil físico con **Power Apps Mobile** (Spec v2 Sec. 13.6 y 19.2 `CA-26`/`CA-27`). Si producto excluye offline en `KB-Q01`, registrar estado condicional diferido sin falsear ejecución.

---

## Fase 1 — Gate de alcance (`KB-Q01`/`KB-Q07`) y revisión de Spec (`US-07.3-spec.md`)

```text
Actúa como arquitecto móvil / QA Lead de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques entornos ni ejecutes pruebas todavía.

CONTEXTO A LEER
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-07/README.md
- docs/sdd/epic-07/specs/US-07.3-spec.md
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 3.3 ADR-004/ADR-009, Sec. 7.5 RF-29..32, Sec. 8 RN-10/RN-19/RN-24/RN-25, Sec. 13 y Sec. 19.2 CA-26/CA-27)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.1–2.2 — al_workitem.al_offlineeligible, al_workreport.al_clientoperationid, al_wr_item_ver_key, IsOptimisticConcurrencyEnabled)
- knowledge/CONFLICTS.md (KB-C02) y knowledge/OPEN_QUESTIONS.md (KB-Q01, KB-Q07)
- knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md (Sec. 5 — F.05 Condicional)

OBJETIVO
1. Verifica el estado real de las decisiones `KB-Q01` (offline obligatorio vs condicional) y `KB-Q07` (política de conflictos offline).
2. Si `KB-Q01` decide excluir offline de la entrega actual: redacta la nota de cierre condicional (sin marcar ningún CA como `aprobado`) y detén el flujo informando el impacto sobre `US-08.2` (demo).
3. Si offline SÍ está en el alcance de entrega: revisa `docs/sdd/epic-07/specs/US-07.3-spec.md` verificando cobertura de modo avión, cierre forzado y reinicio, reasignación concurrente (`RN-10`), modificación concurrente (`RN-25` + `KB-Q07`), reintentos idempotentes (`al_clientoperationid` + `al_wr_item_ver_key`, `RN-19`) y minimización de datos descargados (`RN-24`).

SALIDA ESPERADA
- Diagnóstico de prerrequisitos reales (`KB-Q01`, `KB-Q07`, `US-02.5`, `US-02.6`, dispositivo físico) y propuestas de ajuste a `US-07.3-spec.md`.
```

> **Gate humano 1:** Producto y Kevin + María confirman `KB-Q01` y `KB-Q07`, y aprueban `US-07.3-spec.md`. *(Si offline sale del alcance, el proceso se detiene aquí registrando el estado condicional diferido.)*

---

## Fase 2 — Plan de pruebas en dispositivo móvil físico (Sin ejecutar aún)

```text
Actúa como QA Lead aplicando `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`.
NO realices cambios en DEV todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-07/specs/US-07.3-spec.md
- Decisiones confirmadas: `KB-Q01` (en alcance) y `KB-Q07` (política exacta de conflictos)
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md, docs/sdd/templates/TASKS_TEMPLATE.md

TAREAS
1. Diseña el guion físico paso a paso sobre **Power Apps Mobile** (iOS/Android real) cubriendo OFF-01 a OFF-06:
   - OFF-01 (`T-SEC-01`): sincronización inicial y verificación de minimización del perfil offline (`al_offlineeligible = true`, `RN-24`).
   - OFF-02 (`US-07.3.T01` / `CA-01`): modo avión real → editar/guardar `al_workreport` con `al_clientoperationid` → verificar indicador pendiente (`RF-32`) → force-close de Power Apps Mobile y reinicio del dispositivo → reabrir en modo avión y comprobar integridad local.
   - OFF-03 (`US-07.3.T01` / `CA-01`): desactivar modo avión → sincronizar → verificar persistencia en Dataverse y cambio del indicador a sincronizado.
   - OFF-04 (`US-07.3.T02` / `CA-02`, `CA-03`): mientras `Technician 1` está offline editando `WorkItem 1`, `Officer A` reasigna `WorkItem 1` a `Technician 2` en MDA vía `al_AssignCaseWork` → reconexión de `Technician 1` → comprobar rechazo server-side (`RN-10`), preservación de datos de `Technician 2` y aviso explícito sin pérdida silenciosa (`RN-25`).
   - OFF-05 (`US-07.3.T02` / `T-CONC-01`): modificación concurrente online vs offline del mismo registro → comprobar resolución conforme a `KB-Q07`.
   - OFF-06 (`US-07.3.T03` / `T-IDEMP-01`): corte de conectividad durante envío / reintento repetido → comprobar 0 duplicados en `al_workreport` por `al_clientoperationid` + `al_wr_item_ver_key` (`RN-19`).
2. Conserva las tareas `US-07.3.T01`, `US-07.3.T02`, `US-07.3.T03` y usa prefijo `KB-US-07.3-R01` para tareas documentales.

Espera aprobación humana antes de iniciar las pruebas físicas.
```

> **Gate humano 2:** Kevin y María aprueban el Plan de pruebas físicas y confirman disponibilidad de dispositivo físico, cuentas sintéticas y despliegue de `US-02.5`/`US-02.6`.

---

## Fase 3 — Ejecución física en Power Apps Mobile (Autorización explícita requerida)

```text
Ejecuta el plan aprobado para `US-07.3` en dispositivo móvil físico real con Power Apps Mobile conectado al entorno DEV autorizado (`{ORG_URL}`).

REGLAS DE EJECUCIÓN
- Ejecuta OFF-01 a OFF-06 en dispositivo físico real (NUNCA en navegador de escritorio ni DevTools).
- Usa exclusivamente identidades y expedientes 100 % sintéticos (`Technician 1`, `Technician 2`, `Officer A`).
- Recolecta evidencia reproducible por cada paso: capturas saneadas del teléfono (ocultando barra personal, correos reales o notificaciones ajenas), hora UTC, acción concurrente ejecutada en MDA y consulta resultante en Dataverse (`al_workitem`, `al_workreport`, `al_assignment`).
- Si se detecta pérdida silenciosa de datos, sobrescritura no autorizada o duplicación de `al_workreport`, registra defecto `Crítico` y detén la aprobación hasta corrección y regresión física.
```

> **Gate humano 3:** Kevin y María revisan las evidencias físicas reales (sin simulaciones) y validan resolución de defectos críticos.

---

## Fase 4 — Registro de evidencias y sincronización SDD

```text
Actúa como QA revisor para formalizar el cierre de `US-07.3`.

PLANTILLAS DE SALIDA
- Evidencias: docs/sdd/templates/EVIDENCE_TEMPLATE.md (crear `docs/sdd/epic-07/evidences/US-07.3-evidence.md` siguiendo Anexo D)
- Continuidad: docs/sdd/templates/HANDOFF_TEMPLATE.md

TAREAS DE CIERRE
1. Completa `US-07.3-evidence.md` indicando explícitamente:
   - Modelo genérico/SO de dispositivo físico y versión de Power Apps Mobile (sin datos personales),
   - Resultado real (`aprobado / fallido / no ejecutado / bloqueado`) para `US-07.3/CA-01`, `CA-02`, `CA-03`, `T-CONC-01`, `T-IDEMP-01` y `T-SEC-01`,
   - Separación honesta Diseñado / Creado / Desplegado / Probado.
   *(Si offline fue diferido por `KB-Q01`, registrar explícitamente `No ejecutado — Condicional diferido según KB-Q01`.)*
2. Sincroniza `docs/sdd/epic-07/specs/US-07.3-spec.md`, `docs/sdd/epic-07/README.md` y genera el Handoff (`HANDOFF_TEMPLATE.md`) hacia `US-08.2` (guion de demo honesto sobre capacidades offline).
```
