# Prompts iterativos — Power Pages MVP mínimo con el plugin de Claude Code

> **Estado:** BORRADOR operativo. Fecha: 2026-12-16. Aprobación: no registrada.
> **Aviso de control:** estos prompts **no** autorizan por sí mismos crear tablas, Web Roles, Table Permissions ni site settings, ni desplegar o publicar el sitio. Cada uno se detiene antes de cualquier operación remota y pide confirmación explícita en la sesión (`AGENTS.md`; [Spec v2](../../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), Sec. 18.9).

## Propósito y uso

Cuatro prompts cortos y encadenados para que Claude Code, con el plugin **Power Pages** (skills `power-pages:*`), construya una **primera versión mínima** del portal ciudadano y se itere sobre ella. Cada prompt deja un resultado verificable y prepara el siguiente.

| # | Iteración                                        | Skills previstas del plugin                                                               | Historias / criterios cubiertos                    | Resultado verificable                                                              |
| -: | ------------------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 1 | Esqueleto del sitio con datos simulados           | `create-site`                                                                           | `US-03.1`–`US-03.3` (solo UI)                 | Sitio local con 4 páginas navegables y sin conexión a Dataverse.                 |
| 2 | Autenticación y Web Role                         | `setup-auth`, `create-webroles`                                                       | `US-03.1/CA-01`…`CA-03`                       | Rutas privadas protegidas; Web Role `CF External Applicant`; anónimo sin datos. |
| 3 | Lectura real: catálogo y "Mis solicitudes"       | `integrate-webapi` (con `table-permissions-architect`, `webapi-settings-architect`) | `US-03.3/CA-01`…`CA-03`, `RN-07`, `RN-22` | Listado y detalle propios leídos de Dataverse con permisos por `contact`.       |
| 4 | Alta de borrador, despliegue en DEV y pruebas A/B | `integrate-webapi`, `deploy-site`, `test-site`                                      | `US-03.2` (solo borrador), `CA-23`             | Contact A crea su borrador y no ve nada de Contact B.                              |

**Fuera de este MVP:** envío `Draft → Submitted` y número de referencia (bloqueado por [KB-Q07](../../../../knowledge/OPEN_QUESTIONS.md) y `US-04.1`/`US-04.2`), información adicional (`US-03.4`), resolución pública (`US-03.5`, bloqueada por `G0-03`), adjuntos (`DP-08`) y `al_licensedetails` (`DP-01`). Se abordan con los prompts 01–05 de esta carpeta cuando sus decisiones estén cerradas.

**Fuentes:** [EPIC 03 README](../README.md) (Sec. 2: tablas, columnas y permisos permitidos/prohibidos), specs [US-03.1](../specs/US-03.1-spec.md), [US-03.2](../specs/US-03.2-spec.md), [US-03.3](../specs/US-03.3-spec.md); Spec v2 Sec. 4.1, 6.1, 10.4–10.5, 11.2, 11.5, 14.1.

**Cómo usarlos:** ejecutar en orden, en sesiones separadas o seguidas. Al final de cada uno, revisar el resultado en local y registrar evidencia con [EVIDENCE_TEMPLATE](../../templates/EVIDENCE_TEMPLATE.md) y [HANDOFF_TEMPLATE](../../templates/HANDOFF_TEMPLATE.md). Sustituir los marcadores `{...}`; no pegar URLs reales, GUIDs ni secretos en el repositorio.

---

## Prompt 1 — Esqueleto del sitio con datos simulados

```text
Usa el plugin de Power Pages (skill create-site) para crear localmente una versión mínima del portal ciudadano de CaseFlow. Sitio SPA (code site) en español, accesible y responsive, con nombre "CaseFlow". Todavía NO conectes con Dataverse, NO configures autenticación y NO despliegues ni publiques nada.

Contexto: lee docs/sdd/epic-03/README.md (Sec. 1 y 2) y Spec v2 Sec. 14.1. Ruta del proyecto: {RUTA_LOCAL_DEL_SITIO} (fuera de este repositorio de conocimiento salvo indicación expresa).

Páginas (solo estas cuatro):
1. Inicio: qué es el servicio y botón "Iniciar sesión" (sin funcionalidad aún).
2. Nueva solicitud: selector "Tipo de solicitud", "Asunto" (obligatorio, máx. 150) y "Descripción" (obligatoria); validación en cliente con mensajes claros junto al campo; botón "Guardar borrador".
3. Mis solicitudes: tabla con Referencia, Asunto, Tipo, Estado, Fecha de envío y Última actualización; enlace a detalle.
4. Detalle de solicitud: los mismos datos más la descripción.

Tablas de Dataverse (publisher Allsetic, prefijo al_, NO cf_; ver docs/sdd/epic-03/README.md Sec. 2). En esta iteración no te conectas a ellas: úsalas como forma de los datos simulados y de los tipos/interfaces, para que la iteración 3 solo cambie la implementación del servicio.
- al_requesttype (entity set al_requesttypes) — tipo de solicitud. Columnas que usa el portal: al_requesttypeid, al_name, al_description, al_isactive, al_portalenabled, al_validfrom, al_validto. El selector solo muestra tipos con al_isactive = true y al_portalenabled = true.
- al_request (entity set al_requests) — solicitud. Columnas que usa el portal: al_requestid, al_requestnumber (referencia, p. ej. "CF-000123"), al_name (asunto), al_requesttypeid (lookup a al_requesttype; mostrar solo su nombre), al_description, al_requeststatus (choice), al_submittedon, al_laststatuschangedon.
- contact — persona solicitante, enlazada desde al_request.al_applicantcontactid (relación al_contact_request_applicant). En esta iteración no se muestra ni se edita.
- Valores de al_requeststatus: solo Draft = 120910000 está confirmado; para los demás usa constantes con nombre en un único archivo, marcadas "// TODO: verificar en Dataverse", sin dispersar números por el código.
- No uses ni simules en el portal: ownerid, al_routingkey, al_priority, al_sourcechannel, al_defaultofficerteamid, al_defaultapproverteamid, ni tablas internas (al_workitem, al_workreport, al_review, al_assignment, al_statushistory, al_communicationlog, al_assignmentrule).

Datos: un único módulo de datos simulados (3 tipos de solicitud, uno de ellos inactivo o no habilitado para el portal, y 4 solicitudes en estados distintos) con esos nombres lógicos, detrás de una interfaz de servicio que después sustituiremos por Power Pages Web API. En la UI muestra etiquetas en español, nunca nombres lógicos.
Estados: crea un mapa único estado interno -> texto público para los 13 estados de Spec v2 Sec. 6.1 (Draft="Borrador", Submitted="Enviada", In Review="En revisión", More Information Required="Pendiente de tu información", Approved="Aprobada", Rejected="Rechazada", Closed="Cerrada"; agrupa los estados técnicos internos como "En tramitación"). No dependas solo del color.

Entrega: árbol de archivos, cómo arrancarlo en local y capturas o descripción de cada página. No añadas tablas ni columnas distintas de las indicadas.
```

## Prompt 2 — Autenticación y Web Role del solicitante

```text
Continúa con el sitio local de CaseFlow ({RUTA_LOCAL_DEL_SITIO}). Usa el plugin de Power Pages (skills setup-auth y create-webroles).

Objetivo: solo una persona autenticada vinculada a un contact puede acceder a "Nueva solicitud", "Mis solicitudes" y "Detalle"; "Inicio" es pública.
1. Añade inicio/cierre de sesión y protección de rutas privadas (un anónimo es redirigido a iniciar sesión y no recibe datos).
2. Proveedor de identidad: DP-02 está pendiente. Propón la opción para DEV, explica sus límites y ESPERA mi elección antes de configurarla.
3. Web Role "CF External Applicant" para usuarios autenticados. Por ahora SIN Table Permissions. El rol "Anonymous Users" no tendrá permisos sobre tablas de expediente.
4. Muestra el nombre del usuario autenticado en la cabecera.

Recuerda: ocultar rutas o botones en cliente no es seguridad; la autorización real llega con Table Permissions en la iteración 3.
Antes de crear el Web Role o cualquier configuración remota, enumera exactamente qué se creará y pide confirmación. No despliegues ni publiques.
Criterios: US-03.1/CA-01, CA-02 y CA-03 (docs/sdd/epic-03/specs/US-03.1-spec.md). Entrega los cambios y qué queda pendiente de probar en DEV.
```

## Prompt 3 — Lectura real: catálogo y "Mis solicitudes"

```text
Sustituye los datos simulados de lectura del sitio CaseFlow por Power Pages Web API. Usa el plugin de Power Pages (integrate-webapi; para permisos y settings, table-permissions-architect y webapi-settings-architect). No crees ni modifiques tablas ni columnas.

Metadatos: el entorno usa prefijo al_ (no cf_; ver KB-C01). Antes de escribir código, consulta en Dataverse los nombres lógicos reales y los valores de al_requeststatus y muéstrame lo encontrado. Si algo difiere de docs/sdd/epic-03/README.md Sec. 2, detente y repórtalo.

Alcance:
1. Catálogo en "Nueva solicitud": al_requesttype con al_isactive = true y al_portalenabled = true (y vigencia al_validfrom/al_validto si están informadas). Columnas: al_requesttypeid, al_name, al_description.
2. "Mis solicitudes" y "Detalle": al_request con al_requestid, al_requestnumber, al_name, al_requesttypeid (solo nombre), al_description, al_requeststatus (mostrado con el mapa público), al_submittedon, al_laststatuschangedon. Orden por al_laststatuschangedon descendente, paginado.

Seguridad (propón primero, crea solo tras mi confirmación):
- Table Permission al_request: Access Type Contact por la relación al_contact_request_applicant, privilegio Read, asociado a "CF External Applicant". PROHIBIDO Global.
- Table Permission al_requesttype: Global, solo Read.
- Webapi/<tabla>/fields con lista blanca exacta de las columnas anteriores; PROHIBIDO "*". Nunca exponer ownerid, al_routingkey, al_priority, al_sourcechannel, al_defaultofficerteamid, al_defaultapproverteamid.
- Ninguna tabla de docs/sdd/epic-03/README.md Sec. 2.2 obtiene permisos.

Errores: mensajes comprensibles sin detalles técnicos ni confirmar si existe un registro ajeno. Criterios: US-03.3/CA-01…CA-03. No despliegues todavía.
```

## Prompt 4 — Alta de borrador, despliegue en DEV y pruebas A/B

```text
Completa la primera versión mínima del portal CaseFlow.

1. "Nueva solicitud" crea un al_request en estado Draft con al_name, al_description, al_requesttypeid (solo tipos del catálogo filtrado) y al_applicantcontactid = contact autenticado. Usa integrate-webapi. Amplía la Table Permission Contact de al_request con Create y Append, y al_requesttype con AppendTo; Webapi/al_request/fields solo con las columnas de alta y lectura ya aprobadas. Sin Write, sin Delete.
   Riesgo conocido: un cliente podría enviar otro al_applicantcontactid; el forzado en servidor es US-04.2 (pendiente). Documéntalo como límite de este MVP; no lo des por resuelto.
   El envío Draft -> Submitted y el número de referencia NO se implementan: dependen de KB-Q07 y de US-04.1/US-04.2. Muestra "Guardado como borrador".
2. Antes de desplegar: ejecuta las revisiones locales disponibles (scan-code, analyze-performance) y resume hallazgos.
3. Despliegue: con mi confirmación explícita y solo al entorno DEV {ENTORNO_DEV}, usa deploy-site. No actives el sitio ni cambies su visibilidad sin preguntarme.
4. Pruebas en DEV con test-site y dos contactos sintéticos (Contact A y Contact B, cada uno con una solicitud) y un visitante anónimo:
   - A ve solo su solicitud; B no aparece en el listado.
   - A abre el detalle con el GUID de B en la URL: denegado, sin datos.
   - A consulta /_api/al_requests({REQUEST_B_GUID}): denegado o vacío.
   - A crea un borrador indicando el contact de B: registra el resultado real (riesgo pendiente de US-04.2).
   - Anónimo: sin acceso a páginas ni API de expedientes.
5. Registra la evidencia con docs/sdd/templates/EVIDENCE_TEMPLATE.md (sin URLs reales, GUIDs ni datos personales) y el traspaso con HANDOFF_TEMPLATE.md. Distingue diseñado, creado, desplegado y probado; no marques nada como probado sin evidencia.
```

---

## Siguientes iteraciones sugeridas

1. Envío `Draft → Submitted` con referencia y `al_submittedon` en servidor, cuando se cierre `KB-Q07` y esté disponible `US-04.1`/`US-04.2` ([prompt 02](02-us-03-2-create-submit-request.md)).
2. Respuesta a información adicional ([prompt 04](04-us-03-4-provide-additional-info.md)), tras `DP-06` y `US-04.7`.
3. Resolución pública ([prompt 05](05-us-03-5-view-resolution.md)), tras `G0-03` y `US-04.5`.
