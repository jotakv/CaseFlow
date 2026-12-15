# Prompt 01 — US-03.1: Autenticación ciudadana (SDD AI-first)

> **Estado:** BORRADOR operativo. **Aviso de control:** la lectura de este prompt **NO** autoriza por sí sola crear sitios Power Pages, modificar proveedores de identidad, cambiar Web Roles/Table Permissions ni publicar en Dataverse/DEV. Toda operación externa exige autorización explícita en la sesión (`AGENTS.md` y [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 18.9).

- **Historia:** Como ciudadano quiero iniciar sesión para acceder a mis expedientes ([Backlog V1.1 — US-03.1](../../../CaseFlow_Product_Backlog_V1.1.md#us-031--autenticación-ciudadana)).
- **Responsable / Revisor propuesto:** María / Kevin · **Prioridad:** `P0` · **Estimación Backlog:** `4 h` · **Sprint:** `1`
- **Dependencias:** Ninguna interna; acceso al entorno DEV autorizado + verificación `EmailTrial`/Developer (Sec. 17.7) + decisión `DP-02`.
- **Especificación viva:** [US-03.1-spec.md](../specs/US-03.1-spec.md) · **Guía de épica:** [EPIC 03 README](../README.md) · **Workflow:** [WORKFLOW.md](../../WORKFLOW.md)
- **Subtareas del backlog:**
  - `US-03.1.T01` — Crear sitio en entorno autorizado.
  - `US-03.1.T02` — Configurar proveedor de identidad y `Contact`.
  - `US-03.1.T03` — Definir Web Role y permisos iniciales.
- **Criterios de aceptación:**
  - `US-03.1/CA-01` — Dos ciudadanos pueden autenticarse con contactos distintos.
  - `US-03.1/CA-02` — Un visitante anónimo no accede a expedientes.
  - `US-03.1/CA-03` — No se permite suplantar otro contacto.
- **Reglas y decisiones clave:** `RF-07`, `RF-08`, `RN-02`, `RN-07`, `RN-20`, `ADR-003`, `DP-02`, [KB-C01](../../../../knowledge/CONFLICTS.md#kb-c01), [KB-C05](../../../../knowledge/CONFLICTS.md#kb-c05), [KB-C06](../../../../knowledge/CONFLICTS.md#kb-c06), [KB-Q04 / KB-Q05](../../../../knowledge/OPEN_QUESTIONS.md).
- **Plantillas SDD aplicables:** [SPEC_TEMPLATE.md](../../templates/SPEC_TEMPLATE.md), [PLAN_TEMPLATE.md](../../templates/PLAN_TEMPLATE.md), [TASKS_TEMPLATE.md](../../templates/TASKS_TEMPLATE.md), [EVIDENCE_TEMPLATE.md](../../templates/EVIDENCE_TEMPLATE.md), [HANDOFF_TEMPLATE.md](../../templates/HANDOFF_TEMPLATE.md).

---

## Fase 1 — Discovery de entorno y refinamiento de Spec (Solo lectura / documental)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform siguiendo Spec-Driven Development (SDD).
NO crees sitios Power Pages, NO escribas en Dataverse, NO publiques cambios ni modifiques Web Roles o permisos todavía.
Este prompt NO autoriza operaciones externas; si necesitas inspección remota de solo lectura en {ENV_ALIAS}, confirma primero la autorización explícita de la sesión.

CONTEXTO MÍNIMO A LEER
- AGENTS.md y docs/sdd/WORKFLOW.md
- docs/sdd/epic-03/README.md
- docs/sdd/epic-03/specs/US-03.1-spec.md
- docs/sdd/templates/SPEC_TEMPLATE.md
- docs/sdd/epic-05/specs/00-discovery-baseline.md (Sec. 1.1, 1.2, 2.1, 4.3)
- docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md (Sec. 3 y 6.2)
- docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md (Sec. 3 y 5)
- docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md (Sec. 4.1, 11.1–11.2, 11.5–11.6, 17.4, 17.7, 18.9, 21)
- docs/CaseFlow_Product_Backlog_V1.1.md (US-03.1)
- knowledge/CONFLICTS.md (KB-C01, KB-C05, KB-C06, KB-C08) y knowledge/OPEN_QUESTIONS.md (KB-Q04, KB-Q05)

OBJETIVO
Revisar y refinar el borrador `docs/sdd/epic-03/specs/US-03.1-spec.md` siguiendo `docs/sdd/templates/SPEC_TEMPLATE.md` para dejarlo listo para aprobación humana (Gate 1):
1. Comprobar prerrequisitos operativos de entorno (Sec. 17.7): vigencia y estado `Managed` del entorno DEV (`EmailTrial` reportado en baseline), disponibilidad de cuota Power Pages y soporte de Enhanced Data Model.
2. Documentar las opciones cerradas o pendientes de `DP-02` (Entra External ID / Azure AD B2C / local temporal solo en DEV si negocio lo autoriza explícitamente, con bloqueo antes de TEST/PROD) y la política de vinculación sesión ↔ `contact`.
3. Verificar sobre metadatos reales (`al_request`, `contact`, relación `al_contact_request_applicant`) el diseño del Web Role `CF External Applicant`, la restricción absoluta de `Anonymous Users` y la separación respecto al Security Role interno `CaseFlow - Portal & Integration`.
4. Confirmar que `al_workitem`, `al_workreport`, `al_review`, `al_assignment`, `al_statushistory`, `al_communicationlog` y `al_assignmentrule` quedan explícitamente excluidas del portal.
5. Verificar que los criterios `US-03.1/CA-01`, `CA-02`, `CA-03` y negativos (`T-NEG-01`, `T-NEG-02`) cubren pruebas con `Contact A`, `Contact B` y visitante anónimo.

REGLAS ESTRICTAS
- Cero secretos, cero correos reales, cero credenciales IdP, cero URLs reales de entornos Dataverse ni GUIDs privados de entorno/tenant (usa `{ORG_URL}`, `{PORTAL_BASE_URL}`, `{CONTACT_A_GUID}`, `{CONTACT_B_GUID}`).
- Mantén `Estado: BORRADOR` y `Aprobación: no registrada` hasta aprobación explícita del humano; no marques checkboxes `[x]` sin evidencia.
- Etiqueta cada dato como `[OBSERVADO]`, `[ACORDADO]`, `[PROPUESTA]` o `[PENDIENTE DE VERIFICAR/DECIDIR]`.
```

> **Gate humano 1:** María revisa y aprueba `US-03.1-spec.md`, confirma el estado del entorno DEV (Sec. 17.7) y registra la decisión de proveedor de identidad `DP-02` antes de pasar a la Fase 2.

---

## Fase 2 — Plan técnico y descomposición de tareas (Sin cambios remotos)

```text
Actúa como Arquitecto Senior de Microsoft Power Platform.
NO crees el sitio ni modifiques configuración remota en DEV todavía.

ENTRADAS
- Spec aprobada: docs/sdd/epic-03/specs/US-03.1-spec.md
- Plantillas: docs/sdd/templates/PLAN_TEMPLATE.md y docs/sdd/templates/TASKS_TEMPLATE.md
- docs/sdd/WORKFLOW.md

OBJETIVO
Elaborar el Plan técnico (`PLAN_TEMPLATE.md`) y la lista de tareas acotadas (`TASKS_TEMPLATE.md`) para `US-03.1`:
1. Arquitectura de provisión y ALM (`US-03.1.T01`):
   - Definir plantilla mínima del sitio Power Pages, modelo de datos (Enhanced Data Model), empaquetado en solución `CaseFlow` y actualización de `al_PortalBaseUrl` solo como valor de entorno fuera de Git (`includeValueInSolution: false`).
   - Indicar estrategia de versionado local si se utiliza `pac pages download` (sin secretos ni valores de entorno).
2. Configuración de identidad y `Contact` (`US-03.1.T02`):
   - Pasos exactos para el proveedor aprobado en `DP-02`, política de correo verificado/registro controlado y creación de `Contact A` y `Contact B` sintéticos independientes.
3. Configuración Zero-Trust de Web Roles, Page Access Control y Table Permissions iniciales (`US-03.1.T03`):
   - Web Role `CF External Applicant` (`Authenticated Users Role` según política `DP-02`, `Anonymous Users Role = No`).
   - Page Access Control Rules restringiendo páginas privadas únicamente a `CF External Applicant`.
   - Table Permission `CF - Applicant - Request (Contact)` sobre `al_request` con `Access Type = Contact`, relación `al_contact_request_applicant`, `Read = Sí`, `Delete = No` (**prohibido `Global`**).
   - Verificación explícita de `0` permisos para `Anonymous Users` y `0` permisos sobre las 7 tablas internas prohibidas.
4. Descomposición de tareas:
   - Conservar exactamente `US-03.1.T01`, `US-03.1.T02`, `US-03.1.T03` y separar cualquier verificación previa documental bajo prefijo `KB-US-03.1-R01`.
   - Definir matriz de pruebas (CA-01..CA-03 + T-NEG-01/02 + T-ALM-01) y criterio de parada/replanificación.

Detente y solicita aprobación del Plan antes de iniciar la Fase 3.
```

> **Gate humano 2:** María (y Kevin en revisión cruzada de seguridad) revisan el plan de Table Permissions, el aislamiento de `Anonymous Users` y la estrategia ALM antes de autorizar cualquier escritura en DEV.

---

## Fase 3 — Implementación controlada en bucle acotado (Requiere autorización explícita en DEV)

```text
Implementa ÚNICAMENTE el plan aprobado para `US-03.1` en el entorno DEV autorizado `{ENV_ALIAS}`.

PRERREQUISITO OBLIGATORIO (NO SALTAR)
- Confirma explícitamente que el usuario ha autorizado en esta sesión las operaciones remotas en DEV (`Spec v2`, Sec. 18.9: provisión del sitio, configuración de identidad, Web Roles, Table Permissions y publicación). Si falta autorización o `DP-02` no está cerrado, DETENTE y registra el bloqueo.

SECUENCIA CONTROLADA
1. `US-03.1.T01` — Provisión del sitio Power Pages en `{ENV_ALIAS}`:
   - Crear el sitio en el entorno autorizado y vincularlo a la solución `CaseFlow`.
   - Configurar el valor de entorno de `al_PortalBaseUrl` en `{ENV_ALIAS}` (fuera de solución y fuera de Git).
2. `US-03.1.T02` — Proveedor de identidad y `Contact`:
   - Configurar el proveedor aprobado en `DP-02` sin almacenar secretos ni `ClientSecret` en el repositorio.
   - Crear dos contactos sintéticos (`Contact A` y `Contact B`) y dos expedientes sintéticos mínimos de prueba (`Request A` vinculado a `Contact A`, `Request B` vinculado a `Contact B`) para validación de aislamiento.
3. `US-03.1.T03` — Web Role, Page Access Control y Table Permissions iniciales:
   - Crear `CF External Applicant` y aplicar Page Access Control a las páginas privadas base.
   - Configurar `CF - Applicant - Request (Contact)` con alcance `Contact` sobre `al_contact_request_applicant` (`Delete = No`).
   - Confirmar que Portal Web API no tiene habilitadas tablas prohibidas ni `fields = *`.
4. Pre-publicación (Gate 3):
   - Exportar/inspeccionar resumen saneado de Web Roles, Table Permissions y Site Settings (0 secretos, 0 correos reales, 0 GUIDs privados).
   - NO publicar cambios visibles externamente hasta recibir confirmación humana del Gate 3.
```

> **Gate humano 3:** Verificar revisión de Web Roles, Table Permissions (`Contact`, sin `Global`, sin tablas prohibidas) y ausencia de secretos antes de aprobar la publicación del sitio en DEV (Spec v2, Sec. 18.9).

---

## Fase 4 — Validación multi-identidad, evidencias y handoff

```text
Actúa como ingeniero de QA y arquitecto revisor para cerrar `US-03.1` con evidencia verificable.

SECUENCIA DE VALIDACIÓN EN DEV (solo con cuentas sintéticas)
1. **US-03.1/CA-01 (Dos contactos distintos):** iniciar sesión como `Contact A` y como `Contact B` en sesiones aisladas; confirmar que cada uno resuelve su propio `contactid` y accede al espacio autenticado sin cruce de sesión.
2. **US-03.1/CA-02 (Visitante anónimo):** en navegador incógnito sin sesión, intentar abrir página privada, URL directa con `{REQUEST_A_GUID}` y `/_api/al_requests` → confirmar redirección a login o `401/403` con `0` datos devueltos.
3. **US-03.1/CA-03 (Anti-suplantación A vs B):** desde la sesión de `Contact A`, intentar suplantar `{CONTACT_B_GUID}` o abrir `{REQUEST_B_GUID}` por URL directa y Portal Web API → confirmar denegación total.
4. **US-03.1/T-NEG-01 y T-NEG-02:** verificar rechazo `403` en las 7 tablas internas prohibidas (`al_workitem`, `al_workreport`, `al_review`, `al_assignment`, `al_statushistory`, `al_communicationlog`, `al_assignmentrule`) y denegación para contacto inactivo o sin Web Role.
5. **US-03.1/T-ALM-01:** verificar pertenencia en `CaseFlow`, valor de `al_PortalBaseUrl` fuera de Git y cero secretos/URLs reales en el repositorio.

REGISTRO Y SINCRONIZACIÓN
- Registrar cada criterio en `docs/sdd/epic-03/evidences/US-03.1-evidence.md` usando `docs/sdd/templates/EVIDENCE_TEMPLATE.md` (Anexo D; sin secretos, sin correos reales, sin URLs reales de org ni tokens).
- Actualizar las 4 dimensiones (`Diseñado / Creado / Desplegado / Probado`) en `docs/sdd/epic-03/specs/US-03.1-spec.md` reflejando exclusivamente lo demostrado con evidencia real.
- Preparar continuidad con `docs/sdd/templates/HANDOFF_TEMPLATE.md` y ejecutar en local `python -X utf8 scripts/validate_knowledge.py`.
```

> **Gate humano 4:** Revisión cruzada por Kevin, comprobación de evidencias saneadas A/B + anónimo y decisión formal de cierre o registro de bloqueos antes de pasar a `US-03.2`.
