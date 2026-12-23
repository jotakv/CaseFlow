# Registro de evidencias SDD — Flujos opcionales de EPIC 05

> Basado en el **Anexo D** de `CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md`.
> **Regla de privacidad:** sin credenciales, `ClientSecret`, tokens, URLs o IDs privados del entorno ni correos personales reales.
>
> **Alcance:** tres flujos **opcionales**, que no son historias del backlog V1.1. Se construyeron e importaron **apagados**, a pedido, siguiendo el estándar de US-05.5. Queda pendiente decidir si se agregan al backlog como historias o se dejan apagados.

## 1. Resumen de verificación

| Flujo | GUID estable | Disparador | Destinatario | Clave de idempotencia | `al_eventtype` | Plantilla |
|---|---|---|---|---|---|---|
| `AL Officer Assignment Notify` | `3c1fdd67-2d19-4b75-81bc-5a5af03a5b0d` | `al_assignment`: rol Officer (`120910000`) y estado Active (`120910000`) | Usuario asignado o miembros activos del equipo asignado | `NOTIFY_OFFICER\|<requestid>\|<assignmentid>\|EMAIL` | `120910001` Assigned | `OFFICER_ASSIGNMENT_EMAIL_V1` |
| `AL Request Submitted Confirm Applicant` | `26811cb9-db2d-4f21-b5ba-851d3085f16d` | `al_request`: `al_requeststatus = 120910001` (Submitted) | Contacto solicitante | `SUBMITTED_ACK\|<requestid>\|EMAIL` | `120910000` Submitted | `REQUEST_SUBMITTED_ACK_EMAIL_V1` |
| `AL Info Request Notify Applicant` | `9365042a-47ba-4590-8a74-d871039c679e` | `al_informationrequest`: `al_informationstatus = 120910000` (Open) | Contacto solicitante del expediente | `INFO_REQUESTED\|<informationrequestid>\|EMAIL` | `120910002` InformationRequested | `INFO_REQUEST_EMAIL_V1` |

| Campo | Valor |
|---|---|
| Entorno | `DEV` (identificadores de tenant y organización redactados) |
| Solución y versión | `CaseFlow` · creados en `1.0.0.6`; resiliencia en `1.0.0.7`; clasificación de errores en `1.0.0.8`, `1.0.0.10` y `1.0.0.11` |
| Commit / Rama Git | Pendiente: JSON y generador sin versionar |
| Ejecutado por / Revisado por | Claude Code, en sesión asistida por María / Kevin (pendiente) |
| Fecha de prueba | `2026-12-18` (en `1.0.0.7`) |

### Corrección aplicada durante la prueba

Los tres flujos tenían el disparador con `subscriptionRequest/message = 5`. En el conector de Dataverse ese valor significa **alta o baja**, así que el disparador ni siquiera se registraba (no aparecía en `callbackregistrations`). Se cambió a **`4` (alta o modificación)**. Primero se cambió directamente en DEV y después quedó incluido en las exportaciones siguientes.

---

## 2. Casos de prueba ejecutados

Datos sintéticos `TEST-CLAUDE`, todos borrados al terminar:
- El contacto ciudadano usó el buzón de pruebas del equipo (redactado).
- Funcionario: la cuenta administradora de DEV (redactada).
- Durante la prueba `al_NotificationsEnabled = true` y los flujos estuvieron encendidos; al terminar se restauró todo.

### Officer Assignment Notify

```text
Test ID: T-OPT-OFFICER-01 / 03
Environment: DEV (CaseFlow) · Solution version: 1.0.0.7 · Date: 2026-12-18 05:36-05:44 UTC
CA-01: asignación Officer activa a un usuario -> NOTIFY_OFFICER|<solicitud>|<asignación>|EMAIL en Sent al funcionario. Pass
CA-03: volver a disparar la asignación y reenviar la ejecución -> 1 solo registro. Pass
No probado: CA-02 (revisión del contenido) y la variante de asignación a un equipo
Evidence reference: Runs 08584040346685785519291939953CU20, 08584040345584305115004105097CU31,
  08584040341991191949445960937CU02 (Succeeded)
```

### Request Submitted Confirm Applicant

```text
Test ID: T-OPT-ACK-01..03
Environment: DEV (CaseFlow) · Solution version: 1.0.0.7 · Date: 2026-12-18 05:35-05:44 UTC
CA-01: solicitud que pasa de Draft a Submitted y solicitud creada directamente en Submitted -> ambas dejaron el acuse
  en Sent al contacto solicitante. Pass
CA-02: el cuerpo solo incluye referencia, tipo, fecha y enlace. Pass
CA-03: volver a pasar la solicitud a Submitted y reenviar la ejecución -> 1 solo acuse. Pass
Evidence reference: Runs 08584040347668289641753183444CU29, 08584040347642103036677160044CU11,
  08584040346741535394728891916CU18, 08584040342013216418317215511CU11 (Succeeded)
```

### Info Request Notify Applicant

```text
Test ID: T-OPT-INFO-01..03
Environment: DEV (CaseFlow) · Solution version: 1.0.0.7 · Date: 2026-12-18 05:36-05:44 UTC
CA-01: requerimiento Open con instrucción pública -> Sent al solicitante. Pass
CA-02: con al_question = PREGUNTA-INTERNA-XYZ y al_reason = MOTIVO-INTERNO-XYZ, el cuerpo contiene solo la instrucción
  pública, la fecha límite y el enlace. Pass
CA-03: un requerimiento sin instrucción pública no envía nada; editar la instrucción y reenviar la ejecución -> 1 solo
  aviso. Pass
Evidence reference: Runs 08584040346687832782381199467CU27, 08584040346685710108893249117CU19,
  08584040345584723694852803278CU12, 08584040341970220249767181332CU26 (Succeeded)
```

La asociación exacta caso↔ejecución se reconstruye por hora. Lo que se verificó caso por caso es el resultado en `al_communicationlog` y en los datos de entrada de `SendEmailV2`.

---

## 3. Sincronización y deuda técnica

- **Estado final en DEV:** los tres en **Disabled** (`statecode = 0`).
- **Pendientes:**
  - Decidir si se agregan al backlog.
  - Agregar sus claves a la tabla §4.1 de US-05.5.
  - Versionar los JSON y el generador (`gen_flows.py`).
  - El acuse y el aviso al funcionario conviven con US-05.1 sobre el mismo evento, sin conflicto, porque cada uno usa su propia clave.
  - Dependencias para la prueba real: US-03.2 (envío desde el portal), US-04.7 (crear el requerimiento) y US-03.4 (página del portal del enlace).
