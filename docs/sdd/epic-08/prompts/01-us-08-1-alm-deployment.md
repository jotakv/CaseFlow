# Prompt 01 — US-08.1: ALM y despliegue (SDD)

- **Historia:** [US-08.1 — ALM y despliegue](../../../CaseFlow_Product_Backlog_V1.1.md#us-081--alm-y-despliegue) — *"Como desarrollador quiero reproducir el despliegue sin configuración hardcodeada."*
- **Responsables:** Kevin + María · **Prioridad:** `P0` · **Estimación:** `4 h` · **Sprint:** `1`
- **Dependencias:** ninguna interna; acceso al entorno DEV (y entorno destino si disponible).
- **Spec viva (BORRADOR):** [US-08.1-spec.md](../specs/US-08.1-spec.md) · **Kit EPIC 08:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-08.1.T01` — Definir repositorio y estrategia de solución.
  - `US-08.1.T02` — Configurar referencias de conexión y variables.
  - `US-08.1.T03` — Exportar baseline y documentar importación.
- **Criterios:** `US-08.1/CA-01`, `US-08.1/CA-02`, `US-08.1/CA-03`, `US-08.1/T-NEG-01`, `US-08.1/T-NEG-02`, `US-08.1/T-GOV-01`.

> **Aviso de gobernanza:** este prompt NO autoriza ejecutar `pac solution export/import`, crear Connection References ni promover soluciones a TEST/UAT/PROD sin confirmación explícita en la sesión activa (Spec v2, Sec. 18.9). Cero secretos, cero tokens, cero URLs reales de entorno ni GUIDs privados.

---

## Fase 1 — Auditoría documental y validación de Spec (`US-08.1-spec.md`, solo lectura)

```text
Actúa como arquitecto ALM senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO ejecutes comandos PAC CLI, NO exportes/importes soluciones y NO modifiques Dataverse todavía.

CONTEXTO A LEER
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-08/README.md
- docs/sdd/epic-08/specs/US-08.1-spec.md
- docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md (12 variables, includeValueInSolution: false, al_NotificationsEnabled tipo String)
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 1.1, 4 y 6 — solución CaseFlow, EmailTrial, Connection References congeladas)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 17.1–17.7 y 19.2 CA-29)
- knowledge/CONFLICTS.md (KB-C01, KB-C05, KB-C07, KB-C08) y knowledge/OPEN_QUESTIONS.md (KB-Q04)

OBJETIVO
Revisa `docs/sdd/epic-08/specs/US-08.1-spec.md` (manteniendo `Estado: BORRADOR`) comprobando:
1. Que se respeta el nombre real de solución `CaseFlow` (`KB-C08`) sin renombrar ni dividir prematuramente.
2. Que figuran exactamente las 12 Environment Variables definidas (con `al_NotificationsEnabled` de tipo `String` y `includeValueInSolution: false`) y las 2 Connection References congeladas (`al_sharedcommondataserviceforapps`, `al_sharedoffice365_notifications`).
3. Que se distingue explícitamente `Managed Solution` de `Managed Environment` (Sec. 17.6) y se exige comprobar la vigencia del entorno `EmailTrial`/Developer (Sec. 17.7).
4. Que se contempla explícitamente la condición de `US-08.1/CA-03` (importación probada en destino disponible O constancia formal de destino pendiente).

SALIDA ESPERADA
- Ajustes recomendados a `US-08.1-spec.md` y borrador de ADR (`docs/sdd/templates/ADR_TEMPLATE.md`) si se propone ratificar formalmente `CaseFlow` (`KB-C08`).
- Cero secretos, cero URLs reales de entorno ni GUIDs privados.
```

> **Gate humano 1:** Kevin y María aprueban `US-08.1-spec.md`, confirman el repositorio de código donde vivirá la solución desempaquetada (`pac solution unpack`) y verifican si existe un entorno destino `TEST` disponible.

---

## Fase 2 — Plan técnico ALM y lista de tareas (Sin ejecutar operaciones remotas aún)

```text
Actúa como ingeniero ALM senior aplicando `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`.
NO modifiques entornos ni ejecutes exportaciones todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-08/specs/US-08.1-spec.md
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md, docs/sdd/templates/TASKS_TEMPLATE.md

TAREAS
1. Diseña el Plan técnico cubriendo:
   - Estructura de carpetas del repositorio destino de artefactos ALM (`solutions/CaseFlow/src/` desempaquetado, `config/deployment-settings.example.json` saneado con marcadores `{ORG_URL}`, `{TEAM_GUID}`, `{CONNECTION_ID}`, `docs/alm-import-runbook.md`).
   - Checklist de verificación de `CaseFlow` en DEV: 12 Environment Variables (`componenttype=380`), `0` valores locales (`componenttype=381`), 2 Connection References vinculadas a cuentas/buzones sintéticos y `0` `<MissingDependencies>` externas.
   - Comandos exactos parametrizados (con placeholders, nunca credenciales) de `pac auth`, `pac solution export` (Unmanaged + Managed), `pac solution unpack`, escaneo de secretos/literales prohibidos y `pac solution import` con `--settings-file`.
   - Checklist de los 6 smoke tests post-despliegue (Spec v2 Sec. 17.5).
2. Conserva las tareas `US-08.1.T01`, `US-08.1.T02`, `US-08.1.T03` y usa prefijo `KB-US-08.1-R01` para revisiones documentales.

Detente y solicita aprobación humana antes de ejecutar comandos sobre DEV o destino.
```

> **Gate humano 2:** Kevin y María aprueban el Plan ALM y autorizan explícitamente en sesión el acceso a DEV (y al destino `TEST` si existe).

---

## Fase 3 — Configuración de dependencias ALM, exportación baseline y saneamiento (Autorización explícita requerida)

```text
Ejecuta ÚNICAMENTE el plan aprobado para `US-08.1` sobre el entorno DEV autorizado (`{ORG_URL}`).

SECUENCIA CONTROLADA
1. Verificación de gobierno del entorno (`US-08.1/T-GOV-01`):
   - Comprobar en Power Platform Admin Center `Type`, `Managed` y vigencia del entorno `EmailTrial`/Developer (Spec v2 Sec. 17.7).
2. Verificación de variables y Connection References (`US-08.1.T02`):
   - Confirmar que las 12 definiciones `Environment Variable` existen en `CaseFlow` con `0` registros `environmentvariablevalue` (`381`) incluidos en la solución.
   - Confirmar que `al_sharedcommondataserviceforapps` y `al_sharedoffice365_notifications` existen en `CaseFlow` vinculadas a identidades sintéticas autorizadas.
3. Exportación source-controlled (`US-08.1.T03`):
   - Publicar personalizaciones en `CaseFlow`.
   - Exportar solución `Unmanaged` y desempaquetar (`pac solution unpack`) en el repositorio autorizado + exportar artefacto `Managed`.
   - Inspeccionar `<MissingDependencies>` en `solution.xml` (`US-08.1/T-NEG-02`).
   - Ejecutar escaneo de saneamiento confirmando `0` secretos, `0` correos reales, `0` URLs reales de organización, `0` `connectionId` privados y `0` valores `381` (`US-08.1/CA-02`, `T-NEG-01`).
4. Generar `deployment-settings.example.json` saneado y el runbook de importación/smoke tests.

REGLAS
- NUNCA commitear archivos con credenciales, tokens, `environments/*.local.json` ni `deployment-settings.<env>.json` con valores reales.
- NO importar en TEST/UAT/PROD sin autorización humana explícita separada (Gate 3).
```

> **Gate humano 3:** Kevin y María revisan el árbol desempaquetado (0 secretos, 0 valores `381`, 0 dependencias rotas) y deciden si autorizan la importación en destino disponible o registran el destino como pendiente.

---

## Fase 4 — Prueba de importación / constancia de destino y sincronización SDD

```text
Actúa como revisor ALM para cerrar `US-08.1` con evidencia verificable.

PLANTILLAS DE SALIDA
- Evidencias: docs/sdd/templates/EVIDENCE_TEMPLATE.md (crear `docs/sdd/epic-08/evidences/US-08.1-evidence.md`)
- Continuidad: docs/sdd/templates/HANDOFF_TEMPLATE.md

TAREAS DE CIERRE
1. Si existe entorno destino autorizado (p. ej. `TEST`):
   - Importar `CaseFlow` (`Managed`) con el archivo de Deployment Settings del destino.
   - Ejecutar y registrar los 6 smoke tests post-despliegue de Spec v2 Sec. 17.5 (`CA-29`).
2. Si NO existe entorno destino disponible:
   - Dejar constancia formal y explícita en `US-08.1-evidence.md` del bloqueo de entorno destino (cumpliendo la condición explícita de `US-08.1/CA-03` y manteniendo `CA-29` como `no ejecutado / bloqueado`).
3. Completar resultados reales (`aprobado / fallido / no ejecutado / bloqueado`) para `US-08.1/CA-01`, `CA-02`, `CA-03`, `T-NEG-01`, `T-NEG-02` y `T-GOV-01`, separando Diseñado / Creado / Desplegado / Probado.
4. Sincronizar `docs/sdd/epic-08/specs/US-08.1-spec.md`, `docs/sdd/epic-08/README.md` y entregar Handoff (`HANDOFF_TEMPLATE.md`).
```
