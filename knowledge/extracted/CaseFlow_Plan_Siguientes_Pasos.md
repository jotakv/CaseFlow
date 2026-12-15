# CaseFlow — Plan consolidado y siguientes pasos

> Plan de trabajo adaptado del Excel original. Las estimaciones se expresan en horas-persona y se conserva la distinción entre alcance núcleo y condicional.

## 1. Resumen ejecutivo

El plan contempla dos escenarios: un MVP que cubre el ciclo completo de la solicitud y una versión completa que incorpora las funcionalidades condicionales.

| Indicador | MVP | Plan completo |
| --- | ---: | ---: |
| Esfuerzo base | 175 h | 248 h |
| Contingencia y gestión (15 %) | 26,25 h | 37,2 h |
| **Esfuerzo total** | **201,25 h** | **285,2 h** |
| **Duración estimada** | **3,35 semanas** | **4,75 semanas** |
| Días laborables equivalentes del equipo | 16,77 | 23,77 |

**MVP (0, A, B, C núcleo, D, E y T).** Flujo completo solicitante → técnico → resolución sin offline ni extensiones. Excluye también los adjuntos condicionales del portal.

**Plan completo.** Añade Canvas App/offline, tipos adicionales y adjuntos. Incluye los adjuntos del portal y los incrementos F y G.

La duración equivale al esfuerzo dividido entre la capacidad del equipo; no constituye un calendario fechado ni incorpora dependencias o esperas adicionales explícitas.

## 2. Parámetros de planificación

- **Equipo:** 2 Power Platform Senior Developers (2 FTE).
- **Productividad:** 6 horas por persona y día.
- **Jornada semanal:** 5 días laborables.
- **Capacidad conjunta:** 12 h/día y 60 h/semana.
- **Contingencia y gestión de proyecto:** 15 % (riesgos de plataforma y retrabajo).

## 3. Esfuerzo por incremento

| Incremento | Núcleo (h) | Cond. (h) | Base (h) | +15 % (h) | Semanas |
| --- | ---: | ---: | ---: | ---: | ---: |
| 0 — Preparación | 6 | 0 | 6 | 6,9 | 0,12 |
| A — Núcleo | 37 | 0 | 37 | 42,55 | 0,71 |
| B — Automatización | 12 | 0 | 12 | 13,8 | 0,23 |
| C — Portal | 28 | 12 | 40 | 46 | 0,77 |
| D — Tramitación técnica | 48 | 0 | 48 | 55,2 | 0,92 |
| E — Resolución | 28 | 0 | 28 | 32,2 | 0,54 |
| F — Móvil/offline | 0 | 47 | 47 | 54,05 | 0,9 |
| G — Extensibilidad | 0 | 14 | 14 | 16,1 | 0,27 |
| T — Transversal | 16 | 0 | 16 | 18,4 | 0,31 |
| **Total** | **175** | **73** | **248** | **285,2** | **4,75** |

Los valores semanales se redondean a dos decimales; el total se calcula antes del redondeo.

## 4. Estado actual frente a la especificación

| Estado | Componentes |
| --- | ---: |
| Hecho | 5 |
| Parcial | 4 |
| Falta | 10 |
| Pendiente de negocio | 1 |

Los estados siguientes corresponden al diagnóstico del Excel y no a una nueva revisión del entorno.

### 4.1. Completado

- **Tablas núcleo:** Request, Request Type, Assignment, Work Item, Work Report, Review, Resolution, Info Request/Response, Comm Log, Status History, Assignment Rule.
- **Choices:** Estados, prioridades, canales, decisiones, etc..
- **Relaciones:** Request como agregado.
- **Referencia de solicitud:** RF-05 referencia única legible.
- **Vistas:** Bandejas por estado.

### 4.2. Parcialmente implementado

- **Claves alternativas / idempotencia:** RN-19.
- **Formularios:** Formularios de gestión.
- **Roles de seguridad:** Solicitante, funcionario, técnico, aprobador, admin.
- **Canvas App técnico:** App 'CaseFlow' creada con primera galería de datos, conectada a Dataverse y primer formulario.

### 4.3. Pendiente de implementación

- **Auditoría:** Historial reconstruible (RN-17).
- **Seguridad por columna:** Ocultar notas internas al portal.
- **Model-driven App + sitemap:** ADR-002 back-office.
- **Validación de transiciones en servidor:** Invariantes críticas en servidor.
- **Flujos Power Automate:** Asignación, notificación, vencimiento.
- **Variables de entorno / conexiones:** ALM.
- **Power Pages:** Canal externo.
- **Offline:** Perfil offline.
- **Adjuntos:** RF-35.
- **Datos semilla:** Request Type, reglas, equipos.

### 4.4. Pendiente de decisión de negocio

- **Datos específicos de licencia:** `al_licensedetails`.

## 5. Plan de actividades por incremento

Las casillas son una lista de seguimiento del trabajo planificado, no una confirmación de su estado actual. Las horas por tarea no incluyen la contingencia.

### 0 — Preparación

**Alcance:** Núcleo (MVP) · **Esfuerzo base:** 6 h · **Con contingencia:** 6,9 h · **Duración:** 0,12 semanas.

- [ ] **0.01 · 4 h** — Revisión de seguridad del modelo: tablas OrgOwned (assignment, resolution, review, statushistory, communicationlog, rule, type) vs. necesidad de acceso por propietario/equipo.
  - **Entregable:** Decisión de propiedad por tabla.
- [ ] **0.02 · 2 h** — Scripts de datos semilla: tipo 'Licencia', reglas de asignación, equipos, usuarios y contactos de prueba.
  - **Entregable:** Scripts reejecutables por entorno.

### A — Núcleo

**Alcance:** Núcleo (MVP) · **Esfuerzo base:** 37 h · **Con contingencia:** 42,55 h · **Duración:** 0,71 semanas.

- [ ] **A.01 · 2 h** — Ajustes al modelo según 0.4: recrear/ajustar tablas, claves alternativas faltantes (`al_assignmentkey`, `al_operationkey`), activar auditoría de tabla si falta.
  - **Entregable:** Modelo v1.1.
- [ ] **A.02 · 2 h** — Crear Model-driven App 'CaseFlow Back Office' y sitemap (Solicitudes, Tramitación técnica, Resolución y comunicación, Configuración).
  - **Entregable:** App publicada en la solución.
- [ ] **A.03 · 6 h** — Ajustar formularios Main (12 ya existen, 10 subgrids, sin lógica): pestañas por rol, campos de solo lectura por estado, timeline, header.
  - **Entregable:** Formularios revisados.
- [ ] **A.04 · 5 h** — Business rules / JS ligero (visibilidad, obligatoriedad por tipo). Solo UX, nunca como control de seguridad.
  - **Entregable:** Reglas de formulario.
- [ ] **A.05 · 6 h** — Plugin / Custom API server-side: matriz de transiciones de estado (spec 6.3), invariantes (RN-05, RN-10, RN-11, RN-15), bloqueo de edición post-resolución.
  - **Entregable:** Assembly de plugin + pasos registrados.
- [ ] **A.06 · 8 h** — Historial automático de estado y responsable (`al_statushistory`) desde el plugin.
  - **Entregable:** Registros de historial en cada transición.
- [ ] **A.07 · 4 h** — Acciones de proceso para el funcionario (Iniciar revisión, Solicitar información, Pasar a decisión) como botones de barra de comandos.
  - **Entregable:** Botones + Custom APIs.
- [ ] **A.08 · 4 h** — Ajuste de roles: Technician lee solicitudes/work items a nivel BU (Local) y todas las asignaciones/revisiones (Global); acotar a usuario/equipo; ocultar `al_internalnotes`.
  - **Entregable:** Roles v1.1 (+ field security profile).

### B — Automatización

**Alcance:** Núcleo (MVP) · **Esfuerzo base:** 12 h · **Con contingencia:** 13,8 h · **Duración:** 0,23 semanas.

- [ ] **B.01 · 12 h** — Flujo de asignación inicial (trigger: Submitted; lee `al_assignmentrule`; crea `al_assignment`; bandeja manual + incidencia si no hay regla).
  - **Entregable:** Flujo en la solución.

### C — Portal

**Alcance:** Mixto (MVP + condicional) · **Esfuerzo base:** 40 h · **Con contingencia:** 46 h · **Duración:** 0,77 semanas.

- [ ] **C.01 · 8 h** — Modelo de acceso portal: web roles, table permissions (Contact → Request → tablas hijas), columnas permitidas.
  - **Entregable:** Permisos que aíslan por contacto.
- [ ] **C.02 · 8 h** — Páginas: mis solicitudes, alta/edición, detalle con estados, responder información.
  - **Entregable:** Páginas y formularios.
- [ ] **C.03 · 6 h** — Validación cliente + servidor de campos obligatorios (RN-04) y paso `Draft` → `Submitted` con referencia.
  - **Entregable:** Envío validado.
- [ ] **C.04 · 12 h — Condicional** — Adjuntos (RF-35): modelo de archivos, límites, extensiones, antivirus.
  - **Entregable:** Adjuntos seguros.
- [ ] **C.05 · 6 h** — Seguridad del portal: no exponer notas internas, probar con 2 contactos.
  - **Entregable:** Evidencia de aislamiento.

### D — Tramitación técnica

**Alcance:** Núcleo (MVP) · **Esfuerzo base:** 48 h · **Con contingencia:** 55,2 h · **Duración:** 0,92 semanas.

- [ ] **D.01 · 12 h** — Vista de asignaciones del técnico.
  - **Entregable:** Operación atómica.
- [ ] **D.02 · 12 h** — Crear Work Item y asignar técnico desde la solicitud.
  - **Entregable:** Formulario con creación completa.
- [ ] **D.03 · 12 h** — Revisión: aceptar / devolver con motivo; conserva informe previo.
  - **Entregable:** Flujo de revisión.
- [ ] **D.04 · 12 h** — Reasignación con historial (RF-15).
  - **Entregable:** Historial de asignación.

### E — Resolución

**Alcance:** Núcleo (MVP) · **Esfuerzo base:** 28 h · **Con contingencia:** 32,2 h · **Duración:** 0,54 semanas.

- [ ] **E.01 · 16 h** — Custom API 'Registrar resolución' (valida aprobador, justificación, bloquea edición, crea `al_resolution`) o Power Automate.
  - **Entregable:** Custom API.
- [ ] **E.02 · 12 h** — Resolución pública en portal (solo `al_publicmessage`).
  - **Entregable:** Página + permiso por columna.

### F — Móvil/offline

**Alcance:** Condicional (plan completo) · **Esfuerzo base:** 47 h · **Con contingencia:** 54,05 h · **Duración:** 0,9 semanas.

- [ ] **F.01 · 16 h** — Activar Offline Canvas App (dispositivos, tablas, volumen).
  - **Entregable:** Decisión ADR-009.
- [ ] **F.02 · 12 h** — Canvas App del técnico, detalles diseño y datos entre pantallas.
  - **Entregable:** App funcional online.
- [ ] **F.03 · 8 h** — Perfil offline (tablas, filtros, datos mínimos).
  - **Entregable:** Perfil offline.
- [ ] **F.04 · 8 h** — Sincronización: estados pendientes, conflictos, idempotencia (`al_clientoperationid`).
  - **Entregable:** Manejo de conflictos.
- [ ] **F.05 · 3 h** — Pruebas en dispositivos reales (sin red, red intermitente).
  - **Entregable:** Evidencias.

### G — Extensibilidad

**Alcance:** Condicional (plan completo) · **Esfuerzo base:** 14 h · **Con contingencia:** 16,1 h · **Duración:** 0,27 semanas.

- [ ] **G.01 · 14 h** — Tabla de extensión de licencias (`al_licensedetails`) + formulario de portal.
  - **Entregable:** Datos específicos de licencia.

### T — Transversal

**Alcance:** Núcleo (MVP) · **Esfuerzo base:** 16 h · **Con contingencia:** 18,4 h · **Duración:** 0,31 semanas.

- [ ] **T.01 · 4 h** — Documentación técnica.
  - **Entregable:** Docs.
- [ ] **T.02 · 12 h** — Despliegue para muestra a cliente, migración de datos semilla y test finales.
  - **Entregable:** Go-live.

## 6. Puntos de alcance que conviene confirmar

Estas observaciones se derivan de contrastar el inventario de estado con las actividades del Excel; no modifican el alcance ni las estimaciones originales.

- **Power Automate:** el inventario menciona asignación, notificación y vencimiento, pero el incremento B únicamente detalla y estima la asignación inicial. No hay tareas independientes para los otros dos flujos.
- **ALM:** las variables de entorno y las conexiones aparecen como pendientes, sin una actividad independiente ni estimación explícita.
- **Tramitación técnica:** el entregable de la vista de asignaciones del técnico figura como «Operación atómica». Se conserva literalmente; conviene confirmar su correspondencia con la actividad.
- **Licencias:** la tabla `al_licensedetails` está pendiente de negocio y se mantiene como alcance condicional.

## 7. Validación de cifras y fuente

- Núcleo: 175 h; condicional: 73 h; total: 248 h.
- Se han comprobado las 30 actividades y sus subtotales por incremento frente al consolidado.
- MVP: 175 × 1,15 = 201,25 h; plan completo: 248 × 1,15 = 285,20 h.
- El total de 4,8 semanas del Excel es el redondeo a una decimal de 4,753333; aquí se muestran 4,75 semanas.
- Fuente: `CaseFlow_Plan_Siguientes_Pasos (1).xlsx`, hoja `Consolidado`.
- Adaptación editorial: agrupación por estado e incremento, identificadores de tarea añadidos para seguimiento, redondeo de presentación y corrección tipográfica menor. No se han añadido horas ni modificado estimaciones.
