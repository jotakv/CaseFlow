# Prompt 01 — US-07.1: Validar seguridad efectiva (SDD)

- **Historia:** [US-07.1 — Validar seguridad efectiva](../../../CaseFlow_Product_Backlog_V1.1.md#us-071--validar-seguridad-efectiva) — *"Como responsable de seguridad quiero comprobar el aislamiento entre perfiles."*
- **Responsables:** Kevin + María · **Prioridad:** `P0` · **Estimación:** `5 h` · **Sprint:** `4`
- **Dependencias:** `US-01.1`, `US-03.1`, `US-04.2` *(y evaluación de `KB-C06`/`KB-Q05`)*.
- **Spec viva (BORRADOR):** [US-07.1-spec.md](../specs/US-07.1-spec.md) · **Kit EPIC 07:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-07.1.T01` — Asignar roles base y específicos a usuarios de prueba.
  - `US-07.1.T02` — Probar acceso directo y portal con dos contactos.
  - `US-07.1.T03` — Revisar columnas sensibles y ownership.
- **Criterios:** `US-07.1/CA-01`, `US-07.1/CA-02`, `US-07.1/CA-03`, `US-07.1/T-SEC-01`..`T-SEC-04`.

> **Aviso de gobernanza:** este prompt NO autoriza ejecutar pruebas activas ni modificar roles/permisos en entornos remotos sin confirmación explícita en la sesión activa. Cero credenciales, cero tokens, cero correos reales, cero URLs o GUIDs privados en specs, prompts o evidencias.

---

## Fase 1 — Auditoría documental y refinamiento de Spec (`US-07.1-spec.md`, solo lectura)

```text
Actúa como arquitecto de seguridad senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse, NO alteres Security Roles ni Web Roles y NO ejecutes peticiones contra entornos remotos todavía.

CONTEXTO A LEER
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-07/README.md
- docs/sdd/epic-07/specs/US-07.1-spec.md
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (matriz completa Sec. 2, 3 y 6)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 1.2 y 2.1 — tablas al_*, ownership y roles)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 4, 8 RN-07..RN-23, Sec. 11 y 19.3)
- knowledge/CONFLICTS.md (KB-C01, KB-C06) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05)
- knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md (Sec. 5 — actividades de referencia 0.01, A.08, C.05)

OBJETIVO
Revisa `docs/sdd/epic-07/specs/US-07.1-spec.md` (sin marcarla como aprobada) comprobando:
1. Que están cubiertas todas las identidades sintéticas: `Contact A`, `Contact B`, `Anónimo`, `Officer`, `Technician 1`, `Technician 2`, `Reviewer`, `Approver`, `Administrator`, `Portal & Integration` (+ `Basic User`).
2. Que se incluyen pruebas de bypass de UI mediante Portal Web API y Dataverse Web API directo (`US-07.1/CA-03`).
3. Que se evalúa explícitamente `KB-C06`: las 7 tablas `OrganizationOwned`, las profundidades `Read: Local` de `Technician` y `Write: Local` temporal de `Reviewer`, la ausencia de `Delete` en tablas históricas y la protección de `al_resolution.al_internalnotes` y `al_communicationlog.al_errordetail`.
4. Que NO se propone recrear tablas destructivamente sin aprobación explícita.

SALIDA ESPERADA
- Propuesta de ajustes a `US-07.1-spec.md` y lista de decisiones abiertas para Kevin y María (`KB-Q05` / `0.01` / `A.08`).
- Cero secretos ni datos reales.
```

> **Gate humano 1:** Kevin y María aprueban `US-07.1-spec.md` y confirman qué ajustes de `0.01`/`A.08` (si proceden) se aplicarán antes o después de la ronda base de pruebas.

---

## Fase 2 — Plan de pruebas de seguridad y matriz ejecutable (Sin tocar DEV aún)

```text
Actúa como ingeniero senior de seguridad y QA aplicando `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`.
NO modifiques el entorno DEV todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-07/specs/US-07.1-spec.md
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md, docs/sdd/templates/TASKS_TEMPLATE.md

TAREAS
1. Elabora el Plan de pruebas de seguridad con una matriz detallada `Identidad × Recurso/Operación × Vector (Lista / URL GUID / Portal API / Dataverse Web API) × Resultado Esperado`:
   - Portal: `Contact A` vs `Request A` (permitido) y `Request B` (denegado), `Contact B` vs `Request A` (denegado), `Anónimo` (denegado), intento de leer `al_internalnotes` y `al_communicationlog`, intento de `PATCH` de `ownerid` y `al_requeststatus`.
   - Back-office / API directa: `Officer` intentando `al_PublishResolution` o `PATCH al_requeststatus=120910010` (denegado); `Technician 1` intentando leer/editar `WorkItem 2` de `Technician 2`, aprobar solicitud o sobrescribir `al_workreport` `Submitted` (denegado); `Reviewer` intentando aprobar o leer `al_communicationlog` (denegado); `Administrator` intentando aprobar sin rol `Approver` o borrar tablas históricas (denegado); `Portal & Integration` verificando mínimos privilegios y `DELETE` denegado.
2. Conserva las tareas `US-07.1.T01`, `US-07.1.T02`, `US-07.1.T03` y añade prefijo `KB-US-07.1-R01` para trabajo documental.
3. Define explícitamente el checklist de saneamiento para capturar respuestas HTTP/JSON sin tokens, cookies, credenciales, correos reales ni URLs/GUIDs privados.

Espera aprobación humana del Plan y autorización explícita de sesión antes de pasar a la Fase 3.
```

> **Gate humano 2:** Kevin y María aprueban la matriz de pruebas y autorizan el aprovisionamiento de identidades sintéticas y la ejecución en DEV.

---

## Fase 3 — Preparación controlada en DEV y ejecución de pruebas (Autorización explícita requerida)

```text
Ejecuta ÚNICAMENTE el plan aprobado para `US-07.1` en el entorno DEV autorizado (`{ORG_URL}`).

SECUENCIA CONTROLADA
1. Aprovisionamiento sintético (`US-07.1.T01`):
   - Verificar/asignar `Basic User` + el rol específico `CaseFlow - *` a cada usuario sintético de prueba (y Web Role externo a `Contact A` y `Contact B`), con datos 100 % ficticios.
   - Si existe aprobación explícita para `A.08` (ajuste de roles / Column Security Profile para `al_internalnotes`), aplicar y publicar dentro de `CaseFlow` antes de la ronda final; NO recrear tablas destructivamente sin aprobación separada.
2. Ejecución de pruebas de acceso directo y portal (`US-07.1.T02`):
   - Ejecutar cada caso de la matriz positiva y negativa para `Contact A`, `Contact B`, `Anónimo` y todos los perfiles internos en UI, URL con GUID manipulado, Portal Web API y Dataverse Web API directo.
3. Auditoría de columnas sensibles y ownership (`US-07.1.T03`):
   - Confirmar ausencia total de `al_internalnotes`, `al_errordetail` y `al_recipientemail` en perfiles no autorizados.
   - Registrar los hallazgos reales de `KB-C06` (`OrganizationOwned` y `Read: Local`/`Deep`) con evidencia observable.

REGLAS
- NUNCA copies tokens Bearer, ClientSecrets, cookies, correos reales ni URLs/GUIDs reales de la organización en el log o evidencia.
- Si una dependencia (`US-01.1`, `US-03.1`, `US-04.2`) aún no está desplegada en DEV, marca los casos dependientes como `bloqueado` en lugar de simularlos.
```

> **Gate humano 3:** Revisión conjunta Kevin + María de hallazgos de seguridad y remediación de cualquier brecha crítica antes del cierre formal.

---

## Fase 4 — Registro de evidencias, dictamen `KB-C06` y sincronización SDD

```text
Actúa como auditor de seguridad independiente para cerrar documentalmente `US-07.1`.

PLANTILLAS DE SALIDA
- Evidencias: docs/sdd/templates/EVIDENCE_TEMPLATE.md (crear `docs/sdd/epic-07/evidences/US-07.1-evidence.md` siguiendo Anexo D de Spec v2)
- Continuidad: docs/sdd/templates/HANDOFF_TEMPLATE.md

TAREAS DE CIERRE
1. Completa `US-07.1-evidence.md` con el resultado exacto (`aprobado / fallido / no ejecutado / bloqueado`) para `US-07.1/CA-01`, `CA-02`, `CA-03` y `T-SEC-01`..`T-SEC-04`, separando claramente Diseñado / Creado / Desplegado / Probado.
2. Adjunta el dictamen técnico sobre `KB-C06` (tablas `OrganizationOwned`, `Read: Local` en `Technician`, `Write: Local` en `Reviewer`, `al_internalnotes`) indicando qué se corrigió y qué queda como riesgo/decisión para `KB-Q05`.
3. Sincroniza `docs/sdd/epic-07/specs/US-07.1-spec.md`, `docs/sdd/epic-07/README.md` y entrega un Handoff limpio (`HANDOFF_TEMPLATE.md`) desbloqueando o condicionando `US-07.2`.

REGLA DE RIGOR
- No cerrar `US-07.1` como aprobada mientras exista acceso cruzado no autorizado (`CA-02`) o bypass efectivo por Web API (`CA-03`).
```
