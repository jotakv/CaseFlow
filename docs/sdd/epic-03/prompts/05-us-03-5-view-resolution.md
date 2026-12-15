# Prompt 05 — US-03.5: Consultar resolución (SDD AI-first)

> **Estado:** BORRADOR operativo. **Aviso de control:** la lectura de este prompt **NO** autoriza cambios en Dataverse, modificación de Column Security Profiles, cambios de Table Permissions ni publicación en Power Pages sin confirmación explícita de alcance en la sesión (`AGENTS.md` y [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 18.9).

- **Historia:** Como ciudadano quiero consultar la decisión final de mi licencia ([Backlog V1.1 — US-03.5](../../../CaseFlow_Product_Backlog_V1.1.md#us-035--consultar-resolución)).
- **Responsable / Revisor propuesto:** María / Kevin · **Prioridad:** `P0` · **Estimación Backlog:** `3 h` · **Sprint:** `3`
- **Dependencias:** [US-03.3](../specs/US-03.3-spec.md) (consulta propia), [US-04.5](../../epic-04/specs/US-04.5-spec.md) (`al_PublishResolution` + cambio aditivo Gate 0 `G0-03`: `al_resolution.al_ispublished` y `al_publishedon`).
- **Integración paralela:** [US-05.4](../../epic-05/specs/US-05.4-spec.md) (notificación ciudadana de resolución con enlace desde `al_PortalBaseUrl`).
- **Especificación viva:** [US-03.5-spec.md](../specs/US-03.5-spec.md) · **Guía de épica:** [EPIC 03 README](../README.md) · **Workflow:** [WORKFLOW.md](../../WORKFLOW.md)
- **Subtareas del backlog:**
  - `US-03.5.T01` — Mostrar resolución pública vigente.
  - `US-03.5.T02` — Configurar acceso relacional restringido.
  - `US-03.5.T03` — Excluir notas internas de formularios y endpoints.
- **Criterios de aceptación:**
  - `US-03.5/CA-01` — La resolución publicada es visible al solicitante.
  - `US-03.5/CA-02` — Las notas internas (`al_internalnotes`) no son accesibles.
  - `US-03.5/CA-03` — No se exponen decisiones preliminares (`al_ispublished = false`).
- **Reglas y decisiones clave:** `RF-07`, `RF-08`, `RF-24`, `RF-27`, `RN-07`, `RN-14`, `RN-15`, `RN-16`, `RN-18`, `RN-20`, `G0-03`, `DP-11`, [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01), [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06), [KB-Q05 / KB-Q08](../../../../knowledge/OPEN_QUESTIONS.md).
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE.md](../../templates/SPEC_TEMPLATE.md), [PLAN_TEMPLATE.md](../../templates/PLAN_TEMPLATE.md), [TASKS_TEMPLATE.md](../../templates/TASKS_TEMPLATE.md), [EVIDENCE_TEMPLATE.md](../../templates/EVIDENCE_TEMPLATE.md), [HANDOFF_TEMPLATE.md](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery de contrato `G0-03`/`US-04.5` y refinamiento de Spec (Solo lectura / documental)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO modifiques Dataverse, Column Security Profiles ni Power Pages todavía.

CONTEXTO MÍNIMO A LEER
- AGENTS.md y docs/sdd/WORKFLOW.md
- docs/sdd/epic-03/README.md
- docs/sdd/epic-03/specs/US-03.5-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-04/specs/US-04.5-spec.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 2.1–2.4 punto 3, Sec. 3 `al_PublishResolution` y Sec. 6.1 `G0-03`)
- docs/sdd/epic-05/specs/US-05.4-spec.md (barrera anti-fuga y contrato `al_PortalBaseUrl`)
- docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md (Sec. C.7 y D: `al_resolution`, relación `al_request_resolution`)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3, 6.2 y 6.3 sobre Column Security Profiles)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 4.1, 7.4, 8, 10.10, 11.2, 11.5–11.6, 14.1, 15.1, 19.2, 21)
- docs/CaseFlow_Product_Backlog_V1.1.md (US-03.5, US-04.5, Sec. 9 y 10)
- knowledge/CONFLICTS.md (KB-C01, KB-C06, KB-C09) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05, KB-Q08)

OBJETIVO
Revisar y refinar `docs/sdd/epic-03/specs/US-03.5-spec.md` para dejarla lista para Gate 1:
1. Verificar el contrato exacto acordado en Gate 0 (`G0-03`): el portal solo expone filas de `al_resolution` que cumplan `al_iscurrent eq true and al_ispublished eq true and statecode eq 0`, vinculadas al expediente del contacto autenticado en estado `Approved (120910010)`, `Rejected (120910011)` o `Closed (120910012)`. Confirmar que `al_ispublished` y `al_publishedon` permanecen marcadas como `[PENDIENTE DE DESPLEGAR EN DEV]` hasta verificación remota.
2. Confirmar la lista blanca estricta de columnas públicas (`al_decision`, `al_publicmessage`, `al_decidedon`, `al_publishedon`, `al_effectivefrom`, `al_effectiveto`) y la exclusión absoluta de `al_internalnotes`, `al_reason`, `al_decidedbyuserid` y `al_supersedesresolutionid`.
3. Analizar el vector de ataque sobre resoluciones preliminares (`al_ispublished = false`): justificar la recomendación de mantener **`Webapi/al_resolution/enabled = false`** y renderizar exclusivamente desde servidor vía FetchXML/Liquid o vista con filtro fijo, impidiendo que un ciudadano consulte filas preliminares por Portal Web API.
4. Documentar la evaluación de **Column Security Profile (Field-Level Security)** sobre `al_resolution.al_internalnotes` (`KB-US-03.5-R01`, `KB-C06`, actividad `E.02` del plan) para defensa en profundidad sin romper `CaseFlow - Approver` / `Officer`.
5. Confirmar alineación con `US-05.4` (`al_PortalBaseUrl` aterrizando en consulta autenticada; resolución disponible aunque falle el correo, `RN-18`).

REGLAS ESTRICTAS
- Cero secretos, cero correos reales, cero URLs reales de entornos Dataverse ni GUIDs privados.
- No inventes columnas ni omitas la dependencia real con `G0-03` y `US-04.5`.
- Conserva `Estado: BORRADOR` hasta aprobación humana.
```

> **Gate humano 1:** María y Kevin aprueban `US-03.5-spec.md`, confirman la estrategia anti-preliminares (`Webapi/al_resolution/enabled = false` o control server-side equivalente) y deciden la activación de Column Security Profile sobre `al_internalnotes` antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y descomposición de tareas (Sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform.
NO modifiques Dataverse, Column Security Profiles ni Power Pages todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-03/specs/US-03.5-spec.md
- Contrato `G0-03` y `US-04.5` (`al_PublishResolution`)
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md y docs/sdd/templates/TASKS_TEMPLATE.md

OBJETIVO
Elaborar el Plan técnico y la descomposición de tareas para `US-03.5`:
1. Visualización de resolución pública vigente (`US-03.5.T01`):
   - Diseñar vista Dataverse pública dedicada sobre `al_resolution` (filtro fijo `al_iscurrent = 1 AND al_ispublished = 1 AND statecode = 0`, solo columnas de lista blanca) y/o Web Template Liquid con FetchXML explícito (jamás `<all-attributes />`) integrado en "Detalle de solicitud" (`US-03.3`).
   - Presentar `al_decision` (`120910000` Aprobada / `120910001` Rechazada) con etiqueta textual e icono accesible (no solo color, Sec. 15.6), `al_publicmessage`, `al_publishedon`/`al_decidedon` y vigencias (`al_effectivefrom`/`al_effectiveto`) si existen.
2. Acceso relacional restringido (`US-03.5.T02`):
   - Configurar Table Permission `CF - Applicant - Resolution (Parent)` sobre `al_resolution`, `Access Type = Parent`, padre `CF - Applicant - Request (Contact)`, relación `al_request_resolution`, privilegios **`Read` únicamente** (`Create/Write/Delete/Append/AppendTo = No`), Web Role `CF External Applicant`.
3. Exclusión estricta de notas internas y preliminares (`US-03.5.T03`):
   - Confirmar que ningún formulario/vista/Liquid del portal referencia `al_internalnotes`, `al_reason` ni `al_decidedbyuserid`.
   - Confirmar **`Webapi/al_resolution/enabled = false`** (o si se aprueba excepción, control server-side probado que bloquee `al_ispublished = false` y lista blanca exacta sin `al_internalnotes`).
   - Planificar paso opcional/recomendado de Column Security Profile sobre `al_resolution.al_internalnotes` (`KB-US-03.5-R01`), detallando impacto en `CaseFlow - Approver`, `Officer`, `Administrator` y `Portal & Integration`.
4. Tareas y pruebas:
   - Conservar `US-03.5.T01`..`T03` y prefijo `KB-US-03.5-R01` para evaluación/preparación.
   - Definir matriz de pruebas completa: `CA-01`, `CA-02` (con marcador `'INTERNAL-MARKER-DO-NOT-EXPOSE'`), `CA-03` (resolución preliminar `al_ispublished = false`), `T-SEC-01` (IDOR `Contact A` vs `Contact B`), `T-NEG-01` (anónimo con enlace de correo) y `T-POS-01` (rectificación `v1` → `v2`, `RN-16`).

Detente y solicita aprobación del Plan antes de iniciar la Fase 3.
```

> **Gate humano 2:** María y Kevin revisan el diseño anti-fuga (`al_internalnotes` + preliminares), la Table Permission `Parent` de solo lectura y el impacto del Column Security Profile antes de autorizar cambios en DEV.

---

## Fase 3 — Implementación controlada en bucle acotado (Requiere autorización explícita en DEV)

```text
Implementa ÚNICAMENTE el plan aprobado para `US-03.5` en el entorno DEV autorizado `{ENV_ALIAS}`.

PRERREQUISITO OBLIGATORIO
- Confirmar autorización explícita en esta sesión para modificar `CaseFlow` y Power Pages (Spec v2, Sec. 18.9).
- Verificar previamente en DEV que existen físicamente las columnas aditivas de `G0-03` (`al_resolution.al_ispublished` y `al_publishedon`) y la operación `al_PublishResolution` (`US-04.5`). Si todavía no están desplegadas, DETENER la implementación del filtro `al_ispublished` y registrar el bloqueo exacto sin improvisar filtros alternativos inseguros.

SECUENCIA CONTROLADA
1. `US-03.5.T01`: Crear en `CaseFlow` la vista/formulario público dedicado de `al_resolution` (lista blanca estricta; sin tocar `CaseFlow Resolution Main` de back-office) e implementar el bloque de resolución pública en "Detalle de solicitud" con FetchXML/vista filtrada por `al_iscurrent = true AND al_ispublished = true`.
2. `US-03.5.T02`: Crear y vincular Table Permission `CF - Applicant - Resolution (Parent)` sobre `al_request_resolution` (solo `Read`, `Delete = No`, Web Role `CF External Applicant`).
3. `US-03.5.T03`: Verificar que `Webapi/al_resolution/enabled` está en `false` (o ausente) y que `al_internalnotes`, `al_reason` y `al_decidedbyuserid` no aparecen en ningún artefacto del portal; aplicar Column Security Profile si fue aprobado en Gate 2 y verificar que `CaseFlow - Approver` sigue operando sin regresiones.
4. Revisión pre-publicación (Gate 3): realizar búsqueda automatizada de literales prohibidos (`al_internalnotes`, `al_reason`, `al_decidedbyuserid`, `<all-attributes`) sobre los artefactos del portal y presentar el resultado saneado antes de publicar.
```

> **Gate humano 3:** Confirmar 0 referencias a `al_internalnotes`/`al_reason`/`al_decidedbyuserid`, `Webapi/al_resolution/enabled = false`, Table Permission `Parent` solo lectura y filtro `al_iscurrent & al_ispublished` antes de autorizar la publicación en DEV.

---

## Fase 4 — Validación anti-fuga, multi-identidad A/B, evidencias y handoff

```text
Actúa como ingeniero de QA y arquitecto revisor para cerrar `US-03.5` con evidencia verificable.

SECUENCIA DE VALIDACIÓN EN DEV (Contact A, Contact B y Anónimo sintéticos)
1. **US-03.5/CA-01 (Resolución publicada visible al titular + `RN-18`):** publicar resolución vía `US-04.5` para `Request A` (`Contact A`) con `al_iscurrent = true`, `al_ispublished = true`, `al_publicmessage = 'Resolución pública aprobada'` (probando tanto `Approved` como `Rejected`, y al menos un caso donde el aviso de `US-05.4` quede `Suppressed`/`Failed`) → confirmar visualización correcta para `Contact A` desde "Detalle de solicitud" y desde el enlace de `al_PortalBaseUrl`.
2. **US-03.5/CA-02 (Exclusión total de notas internas):** con `al_internalnotes = 'INTERNAL-MARKER-DO-NOT-EXPOSE'` y `al_reason = 'INTERNAL-REASON-DO-NOT-EXPOSE'` poblados en la resolución de `Request A`:
   - Inspeccionar HTML renderizado y todas las respuestas de red del navegador en sesión `Contact A` → confirmar `0` apariciones de ambos marcadores.
   - Ejecutar peticiones autenticadas a `/_api/al_resolutions` y `/_api/al_resolutions({RESOLUTION_GUID})?$select=al_internalnotes,al_reason` → confirmar rechazo (`403 Forbidden`).
3. **US-03.5/CA-03 (Cero exposición de decisiones preliminares):** crear una resolución preliminar sintética sobre una solicitud de `Contact A` en `Pending Final Decision (120910009)` con `al_ispublished = false` → confirmar `0` visualización en UI, en URL directa con `{RESOLUTION_GUID}` y en Portal Web API.
4. **US-03.5/T-SEC-01 (IDOR A vs B):** desde sesión `Contact A`, intentar acceder a `Request B` / `{RESOLUTION_B_GUID}` (resolución publicada de `Contact B`) por URL directa y Web API → confirmar denegación total.
5. **US-03.5/T-NEG-01 y T-POS-01:** verificar redirección obligatoria a inicio de sesión para visitante anónimo que abre el enlace de `al_PortalBaseUrl`, y verificar en una rectificación (`RN-16`: `v1` `al_iscurrent = false`, `v2` `al_iscurrent = true & al_ispublished = true`) que solo se muestra `v2`.

REGISTRO Y SINCRONIZACIÓN
- Registrar todas las evidencias saneadas en `docs/sdd/epic-03/evidences/US-03.5-evidence.md` siguiendo `docs/sdd/templates/EVIDENCE_TEMPLATE.md` (Anexo D; sin secretos, sin correos reales ni URLs reales de entorno).
- Actualizar `docs/sdd/epic-03/specs/US-03.5-spec.md` (4 dimensiones reales), crear `HANDOFF_TEMPLATE.md` y ejecutar en local `python -X utf8 scripts/validate_knowledge.py`.
```

> **Gate humano 4:** Revisión cruzada independiente por Kevin certificando `0` fuga de `al_internalnotes`, `0` exposición de resoluciones preliminares y aislamiento A/B verificado, antes de cerrar `US-03.5` y preparar las pruebas transversales de `US-07.1` y `US-07.2`.
