# Prompt 10 — US-01.6: Administrar tipos y reglas (SDD AI-first)

> **Estado del prompt:** BORRADOR operativo SDD (2026-12-15). Este archivo es una guía estructurada; **no autoriza por sí mismo operaciones externas** sobre Dataverse, publicaciones ni cambios de configuración remota sin confirmación explícita en la sesión activa.
> **Navegación:** [Kit EPIC 01](../README.md) · [Spec US-01.6](../specs/US-01.6-spec.md) · [Backlog US-01.6](../../../CaseFlow_Product_Backlog_V1.1.md#us-016--administrar-tipos-y-reglas) · [WORKFLOW](../../WORKFLOW.md)

- **Historia:** Como administrador quiero configurar tipos y reglas sin modificar código.
- **Responsable:** María · **Prioridad:** P1 · **Estimación:** 2 h · **Sprint:** 3
- **Dependencias:** [US-01.1](../specs/US-01.1-spec.md) (MDA y área `Administration`), [US-04.2](../../epic-04/specs/US-04.2-spec.md) (plugins de validación server-side).
- **Subtareas del backlog:**
  - `US-01.6.T01` — Incluir vistas de configuración.
  - `US-01.6.T02` — Validar vigencia y campos obligatorios.
  - `US-01.6.T03` — Probar un segundo tipo de solicitud.
- **Criterios de aceptación:** `US-01.6/CA-01`, `US-01.6/CA-02`, `US-01.6/CA-03` (+ `US-01.6/T-NEG-01`, `T-POS-01`, `T-SEC-01`).
- **RF / RN / ADR:** `RF-33`, `RF-34`, `RN-03`, `RN-22`, `RN-26`, `RN-28`, `ADR-002`, `ADR-008`.
- **Conflictos / Preguntas:** [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01), [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04), [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06), [OPEN_QUESTIONS](../../../../knowledge/OPEN_QUESTIONS.md) (`KB-Q04`, `KB-Q05`, `KB-Q06`).
- **Correspondencia de referencia en Plan Consolidado (propuesta, no 1:1, [KB-C04](../../../../knowledge/CONFLICTS.md#kb-c04)):** [Plan Consolidado](../../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md), Sec. 5 — `A.02`, `A.03`, `A.04`, `0.02` (**Núcleo MVP**).

---

## Fase 1 — Especificar y aclarar (`US-01.6-spec.md`, solo lectura, sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse ni crees Business Rules, scripts o registros de prueba todavía. Este prompt NO autoriza operaciones externas.

CONTEXTO A LEER (solo lo necesario)
- docs/sdd/epic-01/README.md
- docs/sdd/epic-01/specs/US-01.6-spec.md
- docs/sdd/epic-01/specs/US-01.1-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/CaseFlow_Product_Backlog_V1.1.md (secciones US-01.6, US-04.2)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 4.5, 7.5, 8, 10.4, 10.15, 10.22–10.23, 10.26, 14.4, 16.1–16.4, 19.2 CA-28)
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (tablas `al_requesttype` y `al_assignmentrule`, AK `al_requesttype_code_key`, `DeleteBehavior = Restrict`)
- docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md (vistas `Active/All Request Types`, `Active/All Assignment Rules` y formularios `Main`)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (privilegios exclusivos de `CaseFlow - Administrator`)
- docs/sdd/epic-04/specs/US-04.2-spec.md
- knowledge/CONFLICTS.md (KB-C01, KB-C06) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05, KB-Q06)

OBJETIVO
Revisa y refina `docs/sdd/epic-01/specs/US-01.6-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md`:
1. Confirma la reutilización sin duplicar de las 4 vistas (`CaseFlow - Active Request Types`, `CaseFlow - All Request Types`, `CaseFlow - Active Assignment Rules`, `CaseFlow - All Assignment Rules`) y los 2 formularios (`CaseFlow Request Type Main`, `CaseFlow Assignment Rule Main`) en el área `Administration`.
2. Confirma el hallazgo `[OBSERVADO]` en el esquema actual de `al_assignmentrule` (`al_assignmentrole`, `al_sortorder` y `al_isactive` tienen `Required: None` en metadatos) y verifica que la obligatoriedad, la vigencia `al_validfrom <= al_validto` y la regla XOR (`al_targetuserid` vs `al_targetteamid` con usuario activo) se cubren en UX **y** en el plugin server-side de `US-04.2` (`US-01.6/CA-02`).
3. Confirma las reglas de inactivación segura (`al_isactive = false`, `DeleteBehavior = Restrict`, `RN-22`, `RN-28`) y la segregación estricta: usuarios operativos sin escritura (`US-01.6/CA-03`) y `CaseFlow - Administrator` sin autoridad implícita de aprobación (Spec v2 Sec. 4.5).
4. Revisa el protocolo de prueba del segundo tipo de solicitud sintético (`US-01.6.T03`, `RF-33`, `RF-34`, `CA-28`) sin crear tablas nuevas ni modificar código.

REGLAS ESTRICTAS
- CERO secretos, CERO correos reales, CERO URLs reales ni GUIDs privados.
- No incluyas `al_licensedetails` (`[NO EXISTE EN DEV / PENDIENTE]`) ni propongas un motor BPM dinámico (`ADR-008`, `RN-26`).
- Conserva `Estado: BORRADOR` y `Aprobación: no registrada`, con las 4 dimensiones separadas.
```

> **Gate Humano 1:** María y Kevin aprueban `US-01.6-spec.md` y concilian las reglas de `al_requesttype`/`al_assignmentrule` con `US-04.2-spec.md` (`KB-US-01.6-R01`).

---

## Fase 2 — Plan técnico y tareas (`PLAN_TEMPLATE.md` y `TASKS_TEMPLATE.md`)

```text
Actúa como Ingeniero Senior de Microsoft Power Platform (Model-driven Apps, Business Rules / JS Client API y Seguridad) siguiendo SDD.
NO modifiques Dataverse todavía. Este prompt NO autoriza operaciones externas.

ENTRADAS
- Spec aprobada: `docs/sdd/epic-01/specs/US-01.6-spec.md`
- Plantillas obligatorias: `docs/sdd/templates/PLAN_TEMPLATE.md` y `docs/sdd/templates/TASKS_TEMPLATE.md`
- Contrato backend: `docs/sdd/epic-04/specs/US-04.2-spec.md`

OBJETIVO
Elabora el Plan técnico (`PLAN_TEMPLATE.md`) y el desglose de tareas (`TASKS_TEMPLATE.md`) para `US-01.6`:
1. `KB-US-01.6-R01`: conciliación de las reglas de validación de `al_requesttype` y `al_assignmentrule` con `US-04.2`.
2. `US-01.6.T01`: verificación de la visibilidad del área `Administration` en `CaseFlow Back Office` (4 vistas + 2 formularios sin duplicar) y restricción exclusiva a `CaseFlow - Administrator`.
3. `US-01.6.T02`: diseño de Business Rules / JS ligero (solo UX) en `CaseFlow Request Type Main` (bloquear `al_code` en registros existentes, validar `al_validfrom <= al_validto`, guía de inactivación `al_isactive = false`) y en `CaseFlow Assignment Rule Main` (obligatoriedad UX de `al_assignmentrole`/`al_sortorder`/`al_isactive`, validación XOR `al_targetuserid`/`al_targetteamid`, filtro de lookup a usuarios activos `isdisabled eq false`, validación `al_validfrom <= al_validto`).
4. `US-01.6.T03`: guion detallado de datos sintéticos para probar el segundo tipo de solicitud (`CERT_DEMO`, regla `al_assignmentrule`, expediente sintético, inactivación segura y conservación histórica `RN-22`/`RN-28`).
5. Plan de pruebas completo (`CA-01..CA-03`, `T-NEG-01`, `T-POS-01`, `T-SEC-01`), separando validación UX de validación efectiva en servidor (`US-04.2`).

REGLAS ESTRICTAS
- Conserva IDs `US-01.6.T01..T03` y prefijo `KB-US-01.6-R01`.
- Sin cambios destructivos de esquema en `al_requesttype` ni `al_assignmentrule`.
- Espera aprobación humana (Gate 2) antes de pasar a la Fase 3.
```

> **Gate Humano 2:** Revisa las reglas UX, la dependencia con `US-04.2` y el protocolo del segundo tipo sintético antes de autorizar Fase 3.

---

## Fase 3 — Implementación en bucle acotado (requiere autorización explícita de sesión)

```text
Implementa ÚNICAMENTE el plan aprobado en Gate 2 para `US-01.6` según `docs/sdd/epic-01/specs/US-01.6-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma autorización explícita del humano en esta sesión para modificar la solución `CaseFlow` en DEV `{ENV_ALIAS}`. Si no existe autorización remota, entrega únicamente el código/especificación de Business Rules y WebResources versionables en local.

REGLAS DE IMPLEMENTACIÓN
1. NO dupliques ninguno de los 2 formularios ni ninguna de las 4 vistas de `al_requesttype` / `al_assignmentrule`; aplica únicamente ajustes UX in-place dentro de la solución `CaseFlow`.
2. Implementa las Business Rules / WebResource JS ligero (nomenclatura técnica en inglés, prefijo `al_`, cero GUIDs ni `{ORG_URL}` hardcodeados) cubriendo:
   - `CaseFlow Request Type Main`: `al_code` solo lectura tras creación; validación `al_validfrom <= al_validto`; aviso no destructivo al cambiar `al_isactive`.
   - `CaseFlow Assignment Rule Main`: campos funcionales requeridos (`al_assignmentrole`, `al_sortorder >= 1`, `al_isactive`); validación estricta XOR `al_targetuserid` vs `al_targetteamid` (con filtro de usuario activo); validación `al_validfrom <= al_validto`.
3. Recuerda que estas reglas son SOLO UX; no elimines ni relajes ningún privilegio de seguridad ni Alternate Key (`al_requesttype_code_key`).
4. Verifica que ningún rol operativo (`Officer`, `Technician`, `Reviewer`, `Approver`) obtiene acceso de escritura sobre `al_requesttype` o `al_assignmentrule`.
5. Detente antes de publicar/ejecutar pruebas y presenta el inventario exacto de cambios para revisión humana (Gate 3).
```

> **Gate Humano 3:** Revisa Business Rules/WebResources y ausencia de duplicados antes de autorizar publicación y Fase 4.

---

## Fase 4 — Validación, evidencias y sincronización (`EVIDENCE_TEMPLATE.md` y `HANDOFF_TEMPLATE.md`)

```text
Actúa como Ingeniero de QA y Arquitecto Revisor para validar `US-01.6` con datos sintéticos e identidades diferenciadas en DEV.

PRERREQUISITO
El humano ha autorizado la publicación y pruebas en DEV. Comprueba si `US-04.2` (plugins de validación) está desplegada en DEV; si no lo está, las pruebas UX pueden ejecutarse pero `US-01.6/CA-02` (rechazo server-side) deberá registrarse como `bloqueado` hasta desplegar `US-04.2`.

SECUENCIA DE VALIDACIÓN OBLIGATORIA
1. **US-01.6/CA-01 (Configurar tipo activo y segundo tipo `CA-28`):** con usuario sintético `CaseFlow - Administrator`, crea el segundo tipo de solicitud sintético (`CERT_DEMO`) y una regla `al_assignmentrule` válida sin tocar código; verifica presencia en `CaseFlow - Active Request Types` y `CaseFlow - Active Assignment Rules` y alta de una solicitud sintética usando el núcleo.
2. **US-01.6/CA-02 (Rechazo de regla inválida):** intenta guardar reglas con ambos `al_targetuserid` y `al_targetteamid` vacíos, ambos informados, `al_validfrom > al_validto`, usuario deshabilitado y sin `al_assignmentrole`/`al_sortorder`, tanto en UI como por llamada CRUD/API directa contra `US-04.2`; verifica rechazo limpio sin persistencia.
3. **US-01.6/CA-03 (Restricción a operativos):** con identidades sintéticas `CaseFlow - Officer` y `CaseFlow - Approver`, confirma que `Administration` no aparece en el Sitemap y que Dataverse rechaza (`403`) cualquier intento directo de crear/editar `al_requesttype` o `al_assignmentrule`.
4. **Integridad histórica y segregación:** ejecuta `US-01.6/T-NEG-01` (intento de borrado físico bloqueado por `Restrict` y `al_code` duplicado bloqueado por `al_requesttype_code_key`), `T-POS-01` (inactivación `al_isactive = false`: bloquea nuevas solicitudes y conserva legible el expediente histórico `RN-22`/`RN-28`) y `T-SEC-01` (`Administrator` sin rol aprobador no resuelve expedientes).
5. Registra evidencias saneadas con `docs/sdd/templates/EVIDENCE_TEMPLATE.md`, sincroniza `docs/sdd/epic-01/specs/US-01.6-spec.md` (`Diseñado / Creado / Desplegado / Probado`) y entrega `docs/sdd/templates/HANDOFF_TEMPLATE.md`.
```

> **Gate Humano 4:** Revisión de evidencias y aceptación formal por María con revisión cruzada de Kevin.
