# Prompt 01 — US-02.1: Evaluar Code Apps y Canvas (SDD)

- **Historia:** Como equipo queremos elegir una tecnología móvil que satisfaga el requisito offline.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 3 h · **Sprint:** 1 ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-021--evaluar-code-apps-y-canvas))
- **Dependencias:** Ninguna interna en backlog; acceso al entorno DEV autorizado, licencias y dispositivo móvil físico real.
- **Spec viva:** [US-02.1-spec.md](../specs/US-02.1-spec.md) · **Guía EPIC 02:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-02.1.T01` — Crear spike mínimo de lectura y escritura.
  - `US-02.1.T02` — Probar desconexión y reconexión en dispositivo.
  - `US-02.1.T03` — Documentar licencias y decisión.
- **Criterios de aceptación:**
  - `US-02.1/CA-01` — Existe evidencia de la prueba (en dispositivo físico real, no solo navegador).
  - `US-02.1/CA-02` — Se documentan limitaciones y coste.
  - `US-02.1/CA-03` — Si Code Apps no cumple se selecciona Canvas con Dataverse offline.
- **Conflictos y decisiones clave:** [KB-C02](../../../../knowledge/CONFLICTS.md#kb-c02) / `KB-Q01` (offline obligatorio vs. condicional), `ADR-004`, `ADR-009`, `DP-10`.

> **Control de seguridad operativa:** este archivo es una guía SDD por fases. Leer estos prompts **NO autoriza** ejecutar operaciones externas en Dataverse/Power Platform, crear aplicaciones en DEV ni modificar licencias sin autorización explícita de sesión. Cero secretos, cero correos reales, cero URLs reales (`{ORG_URL}`) ni GUIDs privados.

---

## Fase 1 — Descubrimiento y refinamiento de Spec (sin tocar entornos ni crear código)

```text
Actúa como arquitecto senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques entornos Dataverse/Power Apps ni ejecutes comandos externos en esta fase.

CONTEXTO A LEER (solo el conjunto mínimo necesario)
- AGENTS.md
- knowledge/CURRENT_STATE.md
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-02/README.md
- docs/sdd/epic-02/specs/US-02.1-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 1.1 entorno EmailTrial y 1 Canvas App observada; Sec. 2 tablas al_workitem y al_workreport)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 3.2–3.3 ADR-004/009, Sec. 13, Sec. 17.7, Sec. 19.2 CA-26/27, Sec. 21 DP-10)
- docs/CaseFlow_Product_Backlog_V1.1.md (US-02.1)
- knowledge/CONFLICTS.md (KB-C01, KB-C02, KB-C04) y knowledge/OPEN_QUESTIONS.md (KB-Q01)

OBJETIVO
Audita y refina el borrador `docs/sdd/epic-02/specs/US-02.1-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md` para asegurar que el protocolo del spike Code Apps vs. Canvas App con Dataverse Mobile Offline-First está listo antes de ejecutar pruebas en DEV y dispositivo físico.

REQUISITOS QUE LA SPEC DEBE CERRAR SIN AMBIGÜEDAD
1. Estado real honesto:
   - Mantener `Estado: BORRADOR` y `Aprobación: no registrada`, con las 4 dimensiones (`Diseñado / Creado / Desplegado / Probado`) separadas.
   - Reflejar que existe 1 Canvas App parcial (`componenttype=300`) reportada en DEV sin código fuente en este repositorio y sin evidencia de pruebas.
2. Conflicto `KB-C02` / `KB-Q01`:
   - No resolver por intuición si offline es obligatorio (Backlog V1.1) o condicional (Spec v2 `ADR-009` / Plan Consolidado `F.01`–`F.05`). Dejar explícito el punto de decisión humana para el Product Owner.
3. Criterios de corte objetivos del spike:
   - Lectura/escritura sobre `al_workitem` y `al_workreport` (`Draft = 120910000`) con datos sintéticos.
   - Prueba obligatoria en dispositivo físico real (modo avión + cierre/reapertura de app + reconexión); rechazar pruebas simuladas en navegador (`US-02.1/T-NEG-01`).
   - Revisión de tipo/vigencia de entorno (`EmailTrial` / `Managed`, Sec. 17.7), licencias, limitaciones, gobernanza ALM en `CaseFlow` y coste.
   - Regla explícita `US-02.1/CA-03`: si Code Apps no satisface offline en dispositivo real, seleccionar Canvas App con Dataverse Mobile Offline-First.
4. Rigor documental:
   - Solo metadatos reales `al_*` / `12091*` (etiquetados `[OBSERVADO]`, `[ACORDADO]`, `[PROPUESTA]` o `[PENDIENTE DE VERIFICAR/DECIDIR]`).
   - Cero secretos, cero correos reales, cero URLs reales de organización ni GUIDs privados.

ENTREGA
Presenta los ajustes propuestos en `US-02.1-spec.md` y lista las preguntas pendientes para María, Kevin y el Product Owner. Detente para revisión humana.
```

> **Gate humano 1:** María y Kevin revisan `US-02.1-spec.md`, confirman el protocolo de prueba y solicitan confirmación de `KB-Q01` y disponibilidad de entorno/licencias/dispositivo físico antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico, tareas y borrador de ADR del spike

```text
Actúa como arquitecto senior de Microsoft Power Platform siguiendo `docs/sdd/WORKFLOW.md`.
NO modifiques entornos externos ni despliegues componentes todavía.

ENTRADAS
- Spec revisada: `docs/sdd/epic-02/specs/US-02.1-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`, `docs/sdd/templates/ADR_TEMPLATE.md`
- `docs/sdd/decisions/README.md` (verificar IDs existentes para evitar colisión con ADR-001..010 y KB-ADR-001)

TAREAS
1. Redacta un Plan técnico (`PLAN_TEMPLATE.md`) para ejecutar el spike comparativo Code Apps vs. Canvas App con Dataverse Mobile Offline-First:
   - Preparación de datos sintéticos mínimos (`1` `al_request` + `1` `al_workitem` asignado a `{TECH_TEST_USER}` + `1` `al_workreport` en `Draft 120910000`).
   - Inspección en solo lectura de la Canvas App parcial existente en `CaseFlow` (`KB-US-02.1-R01`) y verificación del estado `Type`/`Managed` del entorno DEV (`{ORG_URL}`).
   - Aislamiento del spike para no contaminar la solución `CaseFlow` con artefactos desechables (`US-02.1/T-NEG-02`).
   - Guion exacto paso a paso de prueba en dispositivo físico real (lectura online → modo avión → edición borrador → cierre/reapertura app → reconexión).
2. Redacta el desglose de tareas (`TASKS_TEMPLATE.md`) conservando `US-02.1.T01`, `US-02.1.T02`, `US-02.1.T03` y añadiendo `KB-US-02.1-R01` para inspección previa; separa explícitamente qué tareas son locales y cuáles requieren autorización de sesión en DEV.
3. Prepara la estructura vacía (en estado `PROPUESTO`) del ADR de decisión tecnológica móvil siguiendo `ADR_TEMPLATE.md`, referenciando `ADR-004`, `ADR-009`, `DP-10` y `KB-C02`, sin rellenar conclusiones antes de ejecutar el spike real.

REGLAS
- Cero secretos, cero URLs reales ni GUIDs privados (usa `{ORG_URL}`, `{APP_ID}`, `{TECH_TEST_USER}`).
- No presupongas autorización para operaciones en DEV; enumera explícitamente los permisos requeridos para la Fase 3.
```

> **Gate humano 2:** María aprueba el Plan, el desglose de tareas y autoriza explícitamente el alcance de sesión en DEV (y el uso del dispositivo físico de prueba) antes de iniciar la Fase 3.

---

## Fase 3 — Ejecución controlada del spike en DEV y dispositivo físico

```text
Ejecuta ÚNICAMENTE el plan aprobado para el spike `US-02.1` según `docs/sdd/epic-02/specs/US-02.1-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma que el usuario ha otorgado autorización explícita en esta sesión para inspeccionar `{ORG_URL}` / `CaseFlow` y ejecutar el spike con datos sintéticos. Si no existe autorización expresa, DETENTE y solicita confirmación antes de realizar cualquier acción remota.

SECUENCIA CONTROLADA
1. Verificación inicial de entorno (`KB-US-02.1-R01`):
   - Comprobar en Power Platform Admin Center / lectura de metadatos: `Type`, `Managed`, vigencia del entorno, licencias activas de Power Apps y disponibilidad de Code Apps y Mobile Offline.
   - Inspeccionar en solo lectura la Canvas App parcial existente (`componenttype=300`) en `CaseFlow` para saber si conviene evolucionarla o iniciar una nueva en Sprint 2.
2. Spike mínimo lectura/escritura (`US-02.1.T01`):
   - Construir en entorno aislado (sin contaminar `CaseFlow`) la prueba mínima de lectura de `al_workitem` y escritura de borrador `al_workreport` (`Draft 120910000`) para Code Apps (si el entorno lo soporta) y para Canvas App con Dataverse Mobile Offline-First.
3. Prueba en dispositivo físico real (`US-02.1.T02`):
   - Ejecutar en dispositivo físico compatible (Power Apps Mobile): sincronización inicial → activar modo avión → leer `al_workitem` → guardar borrador `al_workreport` → cerrar completamente la app → reabrir sin red → verificar persistencia → desactivar modo avión → verificar sincronización en Dataverse.
   - Registrar cualquier bloqueo técnico real (error de licencia, ausencia de offline nativo en Code Apps, límite de entorno trial) como hecho `[OBSERVADO]`, sin maquillarlo.
4. Limpieza de artefactos temporales (`US-02.1/T-NEG-02`):
   - Retirar o marcar fuera de `CaseFlow` cualquier artefacto temporal del spike antes del cierre.

PROHIBICIONES
- NO almacenar secretos, tokens, correos reales ni URLs/GUIDs privados en logs o archivos del repositorio.
- NO sustituir la prueba en dispositivo físico por DevTools de navegador o Power Apps Studio.
```

> **Gate humano 3:** María revisa los resultados brutos observados del spike, la limpieza de `CaseFlow` y valida los datos de licencias/costes antes de redactar el cierre y el ADR definitivo.

---

## Fase 4 — Evidencias reales, ADR de decisión, sincronización de Spec y Handoff

```text
Actúa como arquitecto revisor y responsable de calidad documental para cerrar `US-02.1`.

ENTRADAS
- Resultados observados en Fase 3 (dispositivo físico real, entorno y licencias)
- Plantillas: `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, `docs/sdd/templates/ADR_TEMPLATE.md`, `docs/sdd/templates/HANDOFF_TEMPLATE.md`
- Spec viva: `docs/sdd/epic-02/specs/US-02.1-spec.md`

TAREAS
1. Registrar evidencias reales en `docs/sdd/epic-02/evidences/US-02.1-evidence.md` usando `EVIDENCE_TEMPLATE.md`:
   - Evaluar `US-02.1/CA-01`, `CA-02`, `CA-03`, `T-NEG-01` y `T-NEG-02` como `aprobado`, `fallido`, `no ejecutado` o `bloqueado` con datos saneados (modelo/OS de dispositivo, versión de Power Apps Mobile, fecha, actor sintético, sin secretos).
2. Completar el ADR propuesto en `docs/sdd/decisions/` (`ADR_TEMPLATE.md`, sin colisión con `ADR-001..010`) aplicando estrictamente la regla `US-02.1/CA-03`:
   - Si Code Apps no cumple offline en dispositivo físico real → seleccionar **Canvas App con Dataverse Mobile Offline-First**.
   - Dejar estado `PROPUESTO` hasta firma real de Kevin y María; vincular `ADR-004`, `ADR-009`, `DP-10` y `KB-C02`/`KB-Q01`.
3. Sincronizar `docs/sdd/epic-02/specs/US-02.1-spec.md`:
   - Actualizar las 4 dimensiones (`Diseñado / Creado / Desplegado / Probado`) reflejando únicamente lo realmente demostrado.
   - No marcar checkboxes de `docs/sdd/epic-02/README.md` ni declarar aprobada la spec sin aceptación humana registrada.
4. Generar documento de continuidad usando `HANDOFF_TEMPLATE.md` indicando el siguiente paso acotado (`US-02.7` y preparación de `US-02.2`).
5. Si esta sesión autoriza validación local de conocimiento, ejecutar `python -X utf8 scripts/validate_knowledge.py` y adjuntar su salida real.
```

> **Gate humano 4:** Kevin y María revisan la evidencia y el ADR propuesto, registran su aceptación formal (o los bloqueos abiertos en `KB-Q01`) y desbloquean `US-02.2` y `US-02.7`.
