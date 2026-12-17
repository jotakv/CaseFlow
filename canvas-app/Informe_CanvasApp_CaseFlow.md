# CaseFlow: informe de avance de la Canvas App técnica

**Fecha:** 17 de diciembre de 2026
**App:** `al_caseflow_e9295` (solución CaseFlow 1.0.0.3)
**Entorno:** `6c009fef-028f-e06d-a1c2-04c2ff749441`
**Método:** edición en coautoría con Power Apps Studio a través de Canvas Authoring MCP. Después de cada cambio, la app compiló sin errores.

---

## 1. Resumen

Al empezar la sesión, la app tenía dos pantallas: la lista de tareas y el formulario de informe. Tenía defectos de navegación, un diseño básico y cubría solo en parte los requisitos de la especificación para el técnico (§7.3 y §14.3).

Al terminar la sesión:
- La app tiene **3 pantallas y un componente de navegación reutilizable**, con un diseño profesional coherente.
- Cumple **todos los requisitos Must de la especificación que corresponden a la Canvas App** (RF-16 a RF-21).
- Incorpora los Should de §14.3, §13.3 y §15.6: versiones visibles, idempotencia y localización.
- Pasa el **App Checker** y el **Accessibility Checker sin incidencias**.

Lo que queda pendiente está fuera de la app o necesita una decisión o acción tuya (sección 6).

---

## 2. Estructura actual de la app

| Elemento | Tipo | Función |
|---|---|---|
| `cmpNavBar` | Componente local | Barra superior: título, pestañas Assignments y User, Log Out. Resalta la pestaña activa. |
| `scrMyTasks` | Pantalla de inicio | «Mis tareas»: saludo, filtros, tabla de tareas y aviso de lista vacía. |
| `frmWorkReport` | Pantalla | Detalle de la tarea, contexto de la solicitud, informe, aviso de devolución e historial de versiones. |
| `scrUserProfile` | Pantalla nueva | Perfil del técnico: datos, contadores y cierre de sesión. |
| `App.Formulas` | Fórmulas con nombre | `nfCurrentUser` (usuario actual), `nfLang` (idioma) y `nfTxt` (tabla de textos en inglés y español). |

**Orígenes de datos:** Assignments, Work Items, Work Reports, Requests, Request Types, Reviews, Users y Business Units.

---

## 3. Cambios realizados, por fase

### 3.1 Correcciones y rediseño inicial
- Se corrigieron los defectos encontrados en el análisis. La navegación de «Assignments» lleva siempre al inicio.
- Se añadieron botones **← Back** en el formulario y en el perfil.
- Se extrajo la barra de navegación a un **componente reutilizable** (`cmpNavBar`), con eventos para Assignments, User y Log Out.
- Se creó la **pantalla de perfil**:
  - foto, nombre, cargo y email;
  - teléfonos, ciudad, responsable y nombre de usuario;
  - contadores de tareas activas, en curso y devueltas, y de informes enviados.
- Se definió un estilo común:
  - paleta azul marino `RGBA(0,18,107)` con verde de acento;
  - tarjetas con borde suave y esquinas redondeadas;
  - fuente Open Sans;
  - diseño adaptable (cambia por debajo de 900 px).

### 3.2 Tabla de tareas
- La galería se rediseñó como **tabla limpia**:
  - cabecera fija arriba (TASK, STATUS, PRIORITY, DUE DATE, ACTIONS);
  - etiquetas de color para estado y prioridad;
  - botones Detail y Start/Continue.
- Los botones verdes (Start y Submit) tienen el **texto en blanco**.
- Se recuperó el **nombre del usuario** en el saludo y en el perfil mediante `nfCurrentUser`. Busca al usuario por Entra Object ID, luego por email y luego por nombre de usuario; si no lo encuentra, usa los datos de `User()`.

### 3.3 Requisitos Must de la especificación

| Requisito | Implementación |
|---|---|
| **RF-17**, contexto de la solicitud | Bloque «REQUEST» en la tarjeta de la tarea: número, tipo, asunto, prioridad, fecha de recepción y descripción. |
| **RF-18 / CA-13**, iniciar tarea | Start pone la tarea *In Progress* y rellena `Started On`, sin sobrescribirlo si ya tenía valor. Funciona desde la lista y desde el formulario. |
| **RF-19 / RF-21**, campos mínimos | Para enviar son obligatorios Name, Summary, Findings y Result, con un mensaje de error en cada campo. «Save Draft» solo exige Name. |
| **CA-16**, devolución | Aviso rojo «Returned for correction» con motivo, comentarios, revisor y fecha de la última revisión. Sigue visible mientras se corrige la tarea. |
| **RF-20 / CA-17**, versiones | Una corrección crea la versión N+1, enlazada con `Supersedes Report`. Al enviarla, la versión anterior pasa a *Superseded*. |
| **§19.3**, informe enviado inmutable | La app nunca modifica un informe ya enviado. Si falla la actualización de la tarea, el botón cambia a «Retry task update» y el reintento solo actualiza la tarea. |

### 3.4 Lista de tareas: correcciones y filtros
- **La lista aparecía vacía:** el filtro dependía de una variable que en Studio no siempre se rellenaba. Ahora toda la app lee el usuario de `nfCurrentUser` (fórmula que se recalcula sola) y compara por el ID del usuario, no por su email.
- **Filtros de estado y prioridad** sobre la tabla, con «Clear filters» y un contador de tareas. El filtrado se hace en Dataverse, sin advertencias de delegación.
- **Bucle de visibilidad:** el aviso de lista vacía ocultaba la galería, y una galería oculta no carga filas, así que la lista nunca aparecía. Ahora la tabla no se oculta; se reduce a altura 0 cuando no hay filas.

### 3.5 Puntos pendientes que se cerraron al final de la sesión

| Punto | Implementación |
|---|---|
| **Client Operation ID** (§13.3, §13.5) | Cada informe nuevo lleva un GUID en `Client Operation ID`. Antes de crear un informe, la app busca uno con ese GUID y, si existe, lo reutiliza. Así, si se reintenta tras un error de red, no se duplica el informe. Esto también deja preparado el modo offline. |
| **Historial de versiones** (§14.3, CA-30) | Tarjeta «Report history» en el formulario, con una fila por versión: número, nombre, estado, fecha de envío, resultado y decisión de revisión con su motivo. |
| **Localización** (§15.6) | Todos los textos visibles, avisos y etiquetas de accesibilidad salen de `nfTxt`, en **inglés y español**, según el idioma del usuario (`Language()`). Las fechas siguen la configuración regional. Los valores de estado y prioridad de Dataverse se muestran con la traducción que tenga el entorno. |
| **Calidad** | Se usa `AllItemsCount` en lugar de `CountRows(AllItems)`, se añadió TabIndex a la galería del historial y se eliminó la variable `varSelectedAssignment`, que ya no se usaba. |
| **Pruebas** (§19) | Plan de Test Engine `tests/caseflow-technician.te.yaml` con CA-12, CA-13, CA-14, CA-16, CA-17 y pruebas negativas. Está escrito pero **no se ha ejecutado**. |

---

## 4. Validación del modelo de datos (solución 1.0.0.3)

**Correcto:**
- Las 12 tablas principales con prefijo `al_`.
- Columnas según §10.4 a §10.15.
- Tipo de propietario de cada tabla.
- Claves alternativas: número de solicitud, código de tipo, versión por Work Item e idempotencia de comunicaciones.
- Relaciones con Restrict o RemoveLink.
- Los 6 roles.

**Falta o hay que revisar:**
1. La columna **Work Item Type** en Work Item (§10.7).
2. La tabla **`al_licensedetails`** (§10.17), pendiente de los campos del formulario de licencia.
3. Una **clave única** para la versión de resolución por solicitud (§10.22).
4. El **rol Technician** lee Work Items y Work Reports a nivel *Local*, y Assignments y Reviews a nivel *Global*. Debería ser *Basic* o por equipo (§11.5).
5. Tablas condicionales que no existen: documentrecord, automationoperation y workitemhistory. Es correcto mientras no se decida usarlas.

---

## 5. Cobertura de la especificación (§7.3, §14.3)

| ID | Estado |
|---|---|
| RF-16 Consultar tareas | ✅ Solo tareas asignadas directamente al usuario (las de equipo están pendientes, ver 6.1) |
| RF-17 Contexto | ✅ |
| RF-18 Iniciar trabajo | ✅ en la app (la regla de servidor está pendiente, ver 6.3) |
| RF-19 Registrar resultado | ✅ |
| RF-20 Versionar informe | ✅ |
| RF-21 Completar trabajo | ✅ |
| §14.3 Guardar borrador, bloquear envío, conservar versiones | ✅ |
| §15.6 Localización y estado sin depender solo del color | ✅ |
| RF-29 a RF-32 Offline | ⏸ Condicional, excluido del MVP según §13.6 |
| RF-35 Adjuntos | ⏸ Condicional |

---

## 6. Pendiente: necesita tu decisión o tu acción

### 6.1 Tareas asignadas a equipos (en la app)
`Assignments` admite asignar a un equipo (`Assignee Team`). Para mostrar las tareas de los equipos del técnico, **añade la tabla Teams como origen de datos en Studio**. Después solo hay que ampliar el filtro de la galería: unos minutos de trabajo.

### 6.2 Avance del estado de la solicitud y Status History (fuera de la app)
Al iniciar, enviar o reanudar una tarea, la **Request** debe pasar a *In Progress* o *Work Completed* y registrarse en **Status History** (§6, CA-30). Ninguno de los 3 flujos actuales lo hace. El técnico solo puede **leer** Request (§10.24), así que esto debe hacerlo un **flujo de Power Automate o un plugin** cuando cambia `Work Item Status`. Hace falta tu decisión sobre cuál de los dos usar y su despliegue en la solución.

### 6.3 Reglas en el servidor (fuera de la app)
Un plugin o Custom API (§10.26) debe garantizar:
- iniciar solo con asignación activa (RN-10);
- informe mínimo antes de enviar (RN-11);
- informes enviados inmutables;
- paso a *Superseded* atómico;
- unicidad de `Client Operation ID`, idealmente con una clave alternativa.

La app ya aplica estas reglas, pero eso no sustituye la protección en el servidor.

### 6.4 Seguridad y modelo de datos (fuera de la app)
- Reducir el rol **Technician** a nivel *Basic* o por equipo.
- Añadir **Work Item Type** y, cuando se conozca el formulario de licencia, **`al_licensedetails`**.
- Añadir la clave de versión de resolución.

### 6.5 Ejecutar las pruebas
- Preparar un **entorno de prueba con datos semilla** (en la cabecera del plan está el detalle).
- Ejecutar `pac test run` desde tu equipo o desde un pipeline, porque necesita un inicio de sesión interactivo.
- Revisar los índices de fila según tus datos.

Las pruebas con dos identidades (§11.5) se hacen fuera de la app.

### 6.6 Offline (condicional)
Necesita que definas dispositivos, perfil de datos y política de seguridad (§13.5). Hasta entonces sigue excluido del MVP (§13.6).

### 6.7 Publicar
Los cambios están en la sesión de Studio. **Guarda y publica** la app desde Studio, y exporta la solución para incluir esta versión.

---

## 7. Verificación

| Comprobación | Resultado |
|---|---|
| Compilación (`compile_canvas`) | ✅ Sin errores ni advertencias |
| App Checker | ✅ Sin incidencias |
| Accessibility Checker | ✅ Sin errores |
| Pruebas funcionales manuales | Visualización de tareas y filtros confirmada por ti en Studio. El flujo completo de informe (devolución, versión y *Superseded*) **todavía no se ha probado** con datos reales. |
| Plan de Test Engine | Escrito, **no ejecutado** |
