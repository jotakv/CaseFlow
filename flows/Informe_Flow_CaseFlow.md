# CaseFlow EPIC 05: cambios y pruebas en DEV

**Fecha:** 18/12/2026 · **Entorno:** DEV (`https://org63c8a319.crm4.dynamics.com`) · **Solución:** `CaseFlow` (no administrada)
**Versión de la solución:** de `1.0.0.4` a **`1.0.0.7`**
**Herramientas:** Power Platform CLI (`pac` 2.17.1) para exportar e importar la solución, Dataverse Web API, y el plugin de Power Automate para el historial de ejecuciones.

> ## ⚠️ Custom API `al_AssignCaseWork`: NO EXISTE en DEV
> La Custom API `al_AssignCaseWork` (US-04.3, Kevin) **todavía no existe** en DEV. Por eso:
> - **US-05.1 `AL Request Submitted Auto Assign`** está importado en CaseFlow, pero **no se puede activar**. Al guardar, Power Automate valida la acción y rechaza la activación con el error `InvalidOpenApiFlow` (`GetMetadataForUnboundAction`).
> - **Ninguno de sus criterios de aceptación (CA-01, CA-02 y CA-03) se pudo probar.** Esto incluye CA-02 ("sin regla queda pendiente"), aunque esa rama no llame a la API.
> - Ya existen la clave alternativa `al_al_assign_key_unique` sobre `al_assignment.al_assignmentkey` (activa) y el valor `120910006` (AutomationFailed) de `al_eventtype`.
>
> **Esta parte queda en espera** hasta que se despliegue `al_AssignCaseWork`. Después hay que activar el flujo y ejecutar CA-01, CA-02 y CA-03 de US-05.1, más su parte de US-05.5 CA-02.

---

## 1. Estado final de los flujos de CaseFlow en DEV

| Flujo | GUID | Origen | Estado |
|---|---|---|---|
| AL Tech Assignment Notify (US-05.2) | `2bf144e9-1696-479d-823a-ced4a70fd681` | Ya existía, sin cambios | Activo |
| AL Work Report Submitted Notify Reviewer (US-05.3) | `44493c1e-9391-4dcf-a10e-8fd2e758e1d6` | Ya existía, sin cambios | Activo |
| AL Automation Failure Alert Support (US-05.5) | `a1f5f1f6-a799-46bf-9098-4c460f4c3c2a` | Ya existía, sin cambios | Activo |
| AL Resolution Published Notify Applicant (US-05.4) | `790ac04b-3453-45ee-a670-e1012df85b7d` | Nuevo (JSON del equipo) | Apagado |
| AL Request Submitted Auto Assign (US-05.1) | `f41ac86f-0dfb-4070-8583-8ba02f43fbc4` | Nuevo (JSON del equipo) | Apagado: **no se puede activar sin `al_AssignCaseWork`** |
| AL Officer Assignment Notify (opcional) | `3c1fdd67-2d19-4b75-81bc-5a5af03a5b0d` | Nuevo (desarrollado) | Apagado |
| AL Request Submitted Confirm Applicant (opcional) | `26811cb9-db2d-4f21-b5ba-851d3085f16d` | Nuevo (desarrollado) | Apagado |
| AL Info Request Notify Applicant (opcional, US-03.4) | `9365042a-47ba-4590-8a74-d871039c679e` | Nuevo (desarrollado) | Apagado |

Nota: US-05.3 y US-05.5 **ya estaban activos** antes de estos cambios, aunque el estado anterior decía "borrador". Las importaciones no cambiaron su estado.

Las variables de entorno quedaron con sus valores originales:
- `al_NotificationsEnabled = false`
- `al_SupportNotificationEmail = kevinjoel1995@gmail.com`
- `al_PortalBaseUrl = https://caseflow-dev.powerappsportals.com/`
- `al_InternalAppBaseUrl = https://make.powerapps.com`

---

## 2. Cambios realizados

### 2.1 CaseFlow 1.0.0.5: importación de US-05.4 y US-05.1
- Se exportó CaseFlow 1.0.0.4 y se agregaron los dos flujos a partir del JSON del equipo, en formato de solución.
- Las referencias de conexión quedaron ligadas a las de la solución:
  - `shared_commondataserviceforapps` → `al_sharedcommondataserviceforapps`
  - `shared_office365` → `al_sharedoffice365_notifications`
- US-05.4 usa las variables de entorno `al_PortalBaseUrl` y `al_NotificationsEnabled` por `metadata.schemaName`.
- Antes de importar se comprobó que todas las tablas, campos, disparadores, `$select` y `$filter` existen en DEV.
- Se importaron apagados. La importación terminó sin errores y los tres flujos activos siguieron activos.

### 2.2 CaseFlow 1.0.0.6: tres flujos opcionales nuevos
Siguen la estructura de `AL Tech Assignment Notify`. Fueron generados por script y quedaron apagados.

| Flujo | Disparador | Destinatario | Clave de idempotencia | `al_eventtype` | Plantilla |
|---|---|---|---|---|---|
| AL Officer Assignment Notify | `al_assignment`: rol Officer (`120910000`) y estado Active (`120910000`) | Usuario asignado o miembros activos del equipo asignado | `NOTIFY_OFFICER\|<requestid>\|<assignmentid>\|EMAIL` | `120910001` Assigned | `OFFICER_ASSIGNMENT_EMAIL_V1` |
| AL Request Submitted Confirm Applicant | `al_request`: `al_requeststatus = 120910001` (Submitted) | Contacto solicitante | `SUBMITTED_ACK\|<requestid>\|EMAIL` | `120910000` Submitted | `REQUEST_SUBMITTED_ACK_EMAIL_V1` |
| AL Info Request Notify Applicant | `al_informationrequest`: `al_informationstatus = 120910000` (Open) | Contacto solicitante del expediente | `INFO_REQUESTED\|<informationrequestid>\|EMAIL` | `120910002` InformationRequested | `INFO_REQUEST_EMAIL_V1` |

Decisiones de diseño:
- **Acuse de recibo:** se envía aunque la solicitud ya haya avanzado de estado (por ejemplo, por la auto-asignación). Solo se excluye Draft.
- **Requerimiento de información:** envía únicamente `al_publicinstruction`, `al_dueon` y el enlace al portal. **Nunca lee** `al_question` ni `al_reason`, y si no hay instrucción pública no envía nada.
- **Aviso al funcionario:** el enlace usa `al_InternalAppBaseUrl`, que hoy apunta a `make.powerapps.com` porque la Model-driven App (US-01.1) todavía no existe.

### 2.3 CaseFlow 1.0.0.7: correcciones de resiliencia (estándar US-05.5)
Se aplicaron a los cinco flujos nuevos: US-05.1, US-05.4 y los tres opcionales.

| # | Corrección | Referencia en la spec |
|---|---|---|
| 1 | **Conflicto 409/412** al crear el registro en `al_communicationlog`: si choca con la clave alternativa `al_comm_idempotency_key`, la ejecución termina en Succeeded sin hacer nada (`Terminate_Duplicate_*`). Cualquier otro error se relanza (`Rethrow_*`) para que lo tome `Scope_Catch`. | §4.1 |
| 2 | `al_errordetail` = acción fallida + `[HTTP código]` + mensaje, recortado a 500 caracteres. | §5.2 |
| 3 | `retryPolicy` exponencial con 3 reintentos y primer intervalo de 10 s en todas las lecturas (`GetItem` y `ListRecords`). Exponencial con 2 reintentos y primer intervalo de 15 s en `al_AssignCaseWork`. | §4.2 |
| 4 | El reintento de un registro respeta `al_NotificationsEnabled`: queda en Suppressed en vez de quedar trabado en Processing. | §4.1 |
| 5 | Si en un reintento el destinatario ya no tiene correo, se **actualiza** el registro existente en vez de crear otro con la misma clave. | §4.1 |

Lo que ya cumplían y se mantuvo:
- `Scope_Try`, `Scope_Catch` y `Scope_Finally` con el `runAfter` exacto de la spec.
- `Terminate` con estado Failed en `Scope_Finally`.
- `SendEmailV2` con `inputs.retryPolicy.type = none`.
- Registro antes del envío, reintentando solo errores transitorios.
- Ningún flujo lee `al_internalnotes`, `al_reason`, `al_findings`, `al_comments` ni `al_returnreason`.

### 2.4 Corrección directa en DEV, después de 1.0.0.7
- En los **tres flujos opcionales**, `subscriptionRequest/message` se cambió de `5` a **`4`**.
- En el conector de Dataverse: `1` = alta, `2` = baja, `3` = modificación, **`4` = alta o modificación**, `5` = alta o baja. Con `5` el disparador ni siquiera se registraba.
- El cambio se aplicó dentro de CaseFlow en DEV, editando el flujo. La versión de la solución sigue siendo 1.0.0.7 y la próxima exportación lo incluye.
- **Corrección de lo informado antes:** `message = 4` **ya se dispara al crear un registro**. US-05.1 y la alerta de US-05.5 **no** tenían el problema de "solo se disparan al actualizar". La prueba lo confirmó: la alerta saltó con registros creados directamente en Failed.

### 2.5 Sin cambios
- US-05.2, US-05.3 y US-05.5 (alerta): no se modificaron. Solo se apagaron y volvieron a prender durante la prueba, para que leyeran los valores temporales de las variables de entorno, y quedaron activos.
- No se crearon tablas, columnas, opciones ni variables de entorno.

---

## 3. Pruebas ejecutadas en DEV

**Configuración temporal durante la prueba:**
- `al_NotificationsEnabled = true`.
- `al_SupportNotificationEmail` desviado a `marirangel24@gmail.com`.
- Los flujos apagados se prendieron mientras duró la prueba.
- Datos sintéticos con prefijo `TEST-CLAUDE`.

**Destinatarios:**
- Ciudadano: `marirangel24@gmail.com`.
- Funcionario, técnico y revisor: `admin@732n9k2d.onmicrosoft.com`.

**Al terminar:** variables y estado de los flujos restaurados, y verificados uno por uno. Se borraron 25 registros de prueba: 9 registros de comunicación, 3 resoluciones, 2 requerimientos, 2 informes, 2 asignaciones, 1 trabajo técnico, 5 solicitudes, 1 tipo de solicitud y 2 contactos. Quedan 0 registros `TEST-CLAUDE`.

### 3.1 Resultados

| Flujo | CA-01 | CA-02 | CA-03 |
|---|---|---|---|
| **US-05.1** Auto Assign | ⏸️ **En espera: falta `al_AssignCaseWork`** | ⏸️ **En espera** | ⏸️ **En espera** |
| **US-05.3** Report Ready | ✅ | ✅ | ✅ |
| **US-05.4** Resolución | ✅ | ✅ | ✅ |
| **US-05.5** Errores e idempotencia | ✅ con observaciones | ✅ (a) y (b), sin la parte de US-05.1 | ✅ parcial |
| Officer Assignment Notify | ✅ | no verificado | ✅ |
| Request Submitted Confirm Applicant | ✅ | ✅ | ✅ |
| Info Request Notify Applicant | ✅ | ✅ | ✅ |

### 3.2 Detalle por flujo

**US-05.3: Notificar informe listo**
- **CA-01:** el informe pasa a Submitted y queda `REPORT_READY|<informe>|v1|EMAIL` en Sent al revisor.
- **CA-02:** el informe en Draft ejecuta el flujo, pero la condición lo descarta: no hay registro ni correo.
- **CA-03:** el registro guarda estado, intentos, `al_correlationid` y `al_senton`. La v2 del mismo trabajo genera una clave nueva y notifica. Reenviar la ejecución de v1 no duplica.

**US-05.4: Notificar resolución**
- **CA-01:** con la resolución publicada y vigente y la solicitud aprobada, el envío fue al contacto solicitante y el registro tiene `al_recipientcontactid` correcto.
- **CA-02:** la resolución tenía `al_internalnotes` y `al_reason` con marcadores. El cuerpo enviado contiene **solo** el mensaje público, la referencia, el tipo, la decisión y el enlace al portal.
- **CA-03:** la resolución sin publicar no notifica. Reenviar la ejecución publicada no genera un segundo envío.

**US-05.5: Errores e idempotencia**
- **CA-01, fallo funcional (contacto sin correo):** registro Failed con categoría Functional (`120910001`). La ejecución termina en **Succeeded**, porque el fallo se registra dentro de `Scope_Try`.
- **CA-01, fallo técnico (solicitud sin tipo):** se ejecutan `Scope_Catch` y `Scope_Finally`, la ejecución termina **Failed** (`CaseFlowResolutionNotifyFailed`) y queda el registro `RESOLVED_ERR|<solicitud>|<RunId>` en Failed. La categoría quedó **Unknown** y el detalle con `[HTTP 0]` (ver §4).
- **Alerta a soporte:** `AutomationFailureAlertSupport` se disparó con los dos registros Failed y envió el correo.
- **CA-02 (a):** se reenviaron 6 ejecuciones ya completadas: **0** registros o correos nuevos. **Excepción:** la parte de US-05.1 queda en espera por la Custom API.
- **CA-02 (b), runbook:** se corrigió el correo del contacto, se pasó el registro a Transient y se reenvió la ejecución original. La **misma fila** pasó a Sent con 2 intentos.
- **CA-03:** Power Pages tiene un solo permiso de tabla (`cr272_employee`) y ninguno sobre `al_communicationlog`, `al_assignment`, `al_workitem`, `al_workreport` ni `al_review`. Los correos al ciudadano no traen códigos de error ni RunId. **Pendiente:** la prueba con un ciudadano autenticado en el portal, porque US-03.x todavía no está configurado.

**Officer Assignment Notify**
- **CA-01:** asignación Officer activa a usuario: Sent a `admin@…`.
- **CA-03:** volver a disparar la asignación y reenviar la ejecución: 1 solo registro.
- **No probado:** el contenido del correo (CA-02) y la variante de asignación a un equipo.

**Request Submitted Confirm Applicant**
- **CA-01:** se probó la solicitud que pasa de Draft a Submitted y la creada directamente en Submitted. Ambas dejaron el acuse en Sent.
- **CA-02:** el cuerpo solo incluye referencia, tipo, fecha y enlace.
- **CA-03:** volver a pasar la solicitud a Submitted y reenviar la ejecución: 1 solo acuse.

**Info Request Notify Applicant**
- **CA-01:** requerimiento Open con instrucción pública: Sent al solicitante.
- **CA-02:** el cuerpo contiene solo la instrucción pública, la fecha límite y el enlace. No aparecen `al_question` ni `al_reason`, que estaban cargados.
- **CA-03:** el requerimiento sin instrucción pública no envía nada. Editar la instrucción y reenviar la ejecución: 1 solo aviso.

---

## 4. Pendientes

| # | Pendiente | Responsable sugerido | Bloquea |
|---|---|---|---|
| 1 | **Desplegar la Custom API `al_AssignCaseWork` (US-04.3).** Hoy **no existe**. | Kevin | Activación y CA-01, CA-02 y CA-03 de US-05.1, y su parte de US-05.5 CA-02 |
| 2 | Que `Scope_Catch` busque el error en las acciones de adentro. Hoy `result('Scope_Try')` solo ve el primer nivel, así que casi todos los fallos quedan como Unknown con `[HTTP 0]` y el reintento de errores transitorios casi nunca se activa. Afecta a los ocho flujos. | María / Kevin | Calidad de US-05.5 CA-01 y CA-02 |
| 3 | Que US-05.3 guarde `al_requestid` en `al_communicationlog`. | María | §5.2 de US-05.5 |
| 4 | Decidir si "falta correo" (fallo funcional) debe terminar la ejecución en Failed, como sugiere el ejemplo de CA-01 en la spec, o si se ajusta la spec. | Equipo | Redacción de US-05.5 CA-01 |
| 5 | Documentar en la spec que US-05.3 necesita `al_summary` para notificar. | María | — |
| 6 | Agregar a la tabla §4.1 de US-05.5 las claves de los tres flujos opcionales (§2.2). | María | — |
| 7 | Probar el aviso al funcionario con asignación a un equipo y revisar su contenido (CA-02). | María | — |
| 8 | Probar US-05.5 CA-03 con un ciudadano autenticado cuando el portal (US-03.x) esté configurado. | María | — |
| 9 | Pasar a `jotakv/allsetic-power-automate-engine` (manifiesto y tests) los JSON finales y los scripts usados. Hoy están solo en el espacio temporal de la sesión y se pierden cuando termine. | Equipo | Trazabilidad |

---

## 5. Artefactos de la sesión

Están en el espacio temporal de la sesión y conviene versionarlos en el repo:
- JSON finales de los flujos: `/tmp/claude-0/s/923442975161/scratchpad/caseflow3/src/Workflows/`
- Generador de los flujos opcionales: `/tmp/claude-0/s/923442975161/scratchpad/gen/gen_flows.py`
- Script de correcciones de resiliencia: `/tmp/claude-0/s/923442975161/scratchpad/gen/patch_resilience.py`
- Respaldos de la solución exportada antes de cada cambio: `caseflow/CaseFlow.zip` (1.0.0.4), `caseflow2/CaseFlow.zip` (1.0.0.5) y `caseflow3/CaseFlow.zip` (1.0.0.6), dentro del mismo directorio temporal.
- Evidencias detalladas de las pruebas: `/home/user/evidencias-pruebas-epic05-DEV-2026-12-18.md`
