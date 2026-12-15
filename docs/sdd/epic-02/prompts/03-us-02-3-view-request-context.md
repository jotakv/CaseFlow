# Prompt 03 — US-02.3: Consultar contexto del expediente (SDD)

- **Historia:** Como técnico quiero consultar la información necesaria del expediente para realizar el trabajo.
- **Responsable:** María · **Prioridad:** P0 · **Estimación:** 2 h · **Sprint:** 2 ([Backlog V1.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-023--consultar-contexto-del-expediente))
- **Dependencias:** [US-02.2](../specs/US-02.2-spec.md) (listado y apertura de trabajo).
- **Spec viva:** [US-02.3-spec.md](../specs/US-02.3-spec.md) · **Guía EPIC 02:** [README.md](../README.md)
- **Subtareas del backlog:**
  - `US-02.3.T01` — Crear pantalla de detalle.
  - `US-02.3.T02` — Mostrar referencia y descripción.
  - `US-02.3.T03` — Excluir información interna innecesaria.
- **Criterios de aceptación:**
  - `US-02.3/CA-01` — El detalle corresponde al trabajo seleccionado.
  - `US-02.3/CA-02` — No se muestran notas restringidas.
  - `US-02.3/CA-03` — Se informa si faltan datos sincronizados.
- **Reglas y conflictos clave:** `RF-17`, `RN-13`, `RN-21`, `RN-24`, [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06) / `KB-Q05`, `DP-01`.

> **Control de seguridad operativa:** este archivo es una guía SDD por fases. Leer estos prompts **NO autoriza** modificar aplicaciones en DEV, cambiar permisos Dataverse ni consultar datos reales sin autorización explícita de sesión. Cero secretos, cero correos reales, cero URLs reales (`{ORG_URL}`) ni GUIDs privados.

---

## Fase 1 — Descubrimiento y refinamiento de Spec (sin modificar entorno ni app)

```text
Actúa como arquitecto senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Canvas App ni Dataverse en esta fase.

CONTEXTO A LEER (conjunto mínimo)
- AGENTS.md
- docs/sdd/WORKFLOW.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-02/specs/US-02.3-spec.md
- docs/sdd/epic-02/specs/US-02.2-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2 columnas de `al_workitem`, `al_request`, `al_requesttype`, `al_review`, `al_resolution`)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3 `CaseFlow - Technician`)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 4.3, Sec. 10.5–10.10, Sec. 14.3)
- knowledge/CONFLICTS.md (KB-C01, KB-C06)

OBJETIVO
Audita y refina `docs/sdd/epic-02/specs/US-02.3-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md`, garantizando minimización estricta de datos (`RN-24`), visibilidad del motivo de devolución (`RN-13`) y manejo claro de datos no sincronizados offline (`US-02.3/CA-03`).

REQUISITOS QUE LA SPEC DEBE CERRAR SIN AMBIGÜEDAD
1. Proyección mínima exacta de `al_request` y `al_requesttype`:
   - Mostrar únicamente `al_requestnumber`, `al_name`, `al_description`, `al_priority`, `al_requesttypeid` (`al_name`/`al_code`) y `al_requeststatus`, en estricto solo lectura.
   - Mostrar la última devolución (`al_review.al_returnreason`, `al_comments`, `al_reviewedon`) cuando `al_workitemstatus == Returned (120910004)` o exista revisión `Returned for Correction (120910001)`.
2. Exclusiones obligatorias (`US-02.3/CA-02`, `RN-24`):
   - Prohibición explícita de conectar o mostrar `al_resolution` (en especial `al_internalnotes`), `al_communicationlog`, `al_assignmentrule`, otros expedientes no vinculados y PII innecesaria del solicitante.
   - Mantener `al_licensedetails`, `al_documentrecord` y `al_workitemhistory` marcados como `[NO EXISTE EN DEV / PENDIENTE]`.
3. Indicador de datos faltantes offline (`US-02.3/CA-03`):
   - Especificar los mensajes concretos si `al_request`, `al_requesttype` o `al_review` devuelven registro vacío (`IsBlank`) por falta de sincronización local, evitando pantallas en blanco engañosas.

ENTREGA
Presenta el borrador refinado de `US-02.3-spec.md` y lista cualquier duda funcional pendiente (`DP-01` / `KB-Q06`) para aprobación humana.
```

> **Gate humano 1:** María revisa la matriz de campos permitidos vs. excluidos en `US-02.3-spec.md` y confirma con negocio/Kevin si se requiere algún dato adicional de contexto.

---

## Fase 2 — Plan técnico y tareas

```text
Actúa como arquitecto técnico de Power Apps / Dataverse siguiendo `docs/sdd/WORKFLOW.md`.
NO modifiques la aplicación ni Dataverse todavía.

ENTRADAS
- Spec revisada: `docs/sdd/epic-02/specs/US-02.3-spec.md`
- Plantillas: `docs/sdd/templates/PLAN_TEMPLATE.md`, `docs/sdd/templates/TASKS_TEMPLATE.md`

TAREAS
1. Crea el Plan técnico (`PLAN_TEMPLATE.md`) para la pantalla de detalle de trabajo (`scrWorkItemDetail` o convención en inglés en `CaseFlow`):
   - Estructura de bloques: cabecera de tarea (`al_workitem`), banner condicional de devolución (`al_review`), tarjeta de contexto mínimo del expediente (`al_request` + `al_requesttype`), banner defensivo de datos offline faltantes (`US-02.3/CA-03`) y acciones permitidas (volver, iniciar/reanudar tarea si aplica, ir a informe `US-02.4`).
   - Confirmación explícita de la lista cerrada de `DataSources` permitidos (excluyendo `al_resolution`, `al_communicationlog` y `al_assignmentrule`).
   - Estrategia de enlace por `al_workitemid` para evitar que el contexto de una tarea previa se muestre al abrir otra (`US-02.3/CA-01`).
2. Crea el archivo de tareas (`TASKS_TEMPLATE.md`) conservando `US-02.3.T01`, `US-02.3.T02`, `US-02.3.T03` y `KB-US-02.3-R01`.

REGLAS
- Solo lectura en todos los campos de `al_request`, `al_requesttype` y `al_review`.
- Cero secretos, cero correos reales ni URLs/GUIDs hardcodeados.
```

> **Gate humano 2:** María aprueba el diseño de pantalla y la lista cerrada de orígenes de datos, y autoriza el alcance en DEV para Fase 3.

---

## Fase 3 — Implementación controlada en `CaseFlow`

```text
Implementa ÚNICAMENTE el plan aprobado para `US-02.3` según `docs/sdd/epic-02/specs/US-02.3-spec.md`.

PRERREQUISITO OBLIGATORIO
Confirma que existe autorización explícita en esta sesión para editar la Canvas App de `CaseFlow` en DEV. Si no existe autorización, DETENTE sin tocar entornos remotos.

REGLAS DE IMPLEMENTACIÓN
1. Construye la pantalla de detalle de trabajo y contexto mínimo del expediente:
   - Todos los campos de `al_request`, `al_requesttype` y `al_review` en modo estrictamente solo lectura (`DisplayMode.View` / etiquetas de texto).
   - Bloque de motivo de devolución visible únicamente cuando exista revisión `Returned for Correction (120910001)` o tarea `Returned (120910004)`.
   - Banner defensivo explícito (icono + texto accesible) cuando `IsBlank(locRequest)` o cuando falta la revisión en una tarea `Returned` sin conexión (`US-02.3/CA-03`).
   - Sin referencias a `al_resolution`, `al_communicationlog`, `al_assignmentrule`, `al_licensedetails` ni `al_documentrecord`.
2. Ejecuta App Checker en Power Apps Studio (0 errores de fórmulas, 0 warnings críticos de accesibilidad/delegación) y verifica que no hay IDs ni URLs de entorno hardcodeadas.

Detente y presenta resumen técnico y lista de `DataSources` antes de pasar a Fase 4.
```

> **Gate humano 3:** María audita los `DataSources` de la app, las expresiones de fallback offline y la ausencia de campos restringidos antes de las pruebas de Fase 4.

---

## Fase 4 — Validación, evidencias y sincronización de Spec

```text
Actúa como QA y arquitecto revisor para cerrar `US-02.3` con evidencia real.

SECUENCIA DE VALIDACIÓN (datos sintéticos en DEV autorizado)
1. **US-02.3/CA-01 (Correspondencia exacta):** Abrir sucesivamente 2 tareas (`W1` de `R1` y `W2` de `R2`, una de ellas en estado `Returned 120910004`) como `Tech A` y comprobar que cada detalle muestra exactamente su referencia (`al_requestnumber`), descripción, tipo y motivo de devolución (`al_returnreason`), sin contaminación de estado de pantalla.
2. **US-02.3/CA-02 (Exclusión de notas restringidas):** Confirmar que `R1` tiene una fila de prueba en `al_resolution` con texto sintético en `al_internalnotes` y filas en `al_communicationlog`; verificar que la app NO muestra esos datos, NO declara esas tablas como `DataSources`, y que una consulta directa por Dataverse Web API con el rol `CaseFlow - Technician` devuelve acceso denegado (`403`).
3. **US-02.3/CA-03 (Aviso de datos faltantes):** Comprobar el banner de datos no sincronizados ante ausencia de `al_request` o `al_review` en caché local. *(Nota: si el perfil offline de `US-02.5` aún no está desplegado, documentar la verificación del estado `IsBlank` como parcial y dejar explícita la revalidación final en dispositivo físico durante `US-02.5`).*
4. **US-02.3/T-NEG-01:** Confirmar imposibilidad de editar `al_request` o aprobar/rechazar tanto en UI como en Dataverse (`RN-21`).

CIERRE DOCUMENTAL
1. Registra resultados en `docs/sdd/epic-02/evidences/US-02.3-evidence.md` (`docs/sdd/templates/EVIDENCE_TEMPLATE.md`).
2. Sincroniza las 4 dimensiones (`Diseñado / Creado / Desplegado / Probado`) en `docs/sdd/epic-02/specs/US-02.3-spec.md`.
3. Redacta continuidad con `docs/sdd/templates/HANDOFF_TEMPLATE.md` hacia `US-02.4`.
4. Si está autorizado localmente, ejecuta `python -X utf8 scripts/validate_knowledge.py` y adjunta el resultado.
```

> **Gate humano 4:** María y Kevin revisan evidencias de correspondencia y exclusión de notas internas y aprueban el paso a `US-02.4`.
