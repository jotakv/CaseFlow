# Análisis de brechas EPIC 01–05 y preparación de EPIC 06–08

> **Fecha:** 2026-12-23 · **Autor:** Claude Code (sesión asistida) · **Estado:** propuesta, sin aprobación registrada.
> **Tarea Factory:** `CASEFLOW-GAP-001`. **Privacidad:** sin URLs, GUIDs, correos ni datos de negocio.

## 1. Alcance y método

- **Fuentes:** [Backlog V1.1](../CaseFlow_Product_Backlog_V1.1.md), [Spec v2](../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), README y evidencias de `epic-01`…`epic-08`, [CONFLICTS](../../knowledge/CONFLICTS.md), [OPEN_QUESTIONS](../../knowledge/OPEN_QUESTIONS.md).
- **Informe de mejoras revisado:** [ROUND_1_TECHNICAL_AUDIT.md](../ROUND_1_TECHNICAL_AUDIT.md) y su [ROADMAP Round 2](../ROADMAP.md). Ambos tratan sobre `allsetic-power-automate-engine`, no sobre historias de CaseFlow.
- **Repositorios inspeccionados:** `CaseFlow` `c671760`, `allsetic-power-automate-engine` `df8d5c0`, `allsetic-dataverse-engine` `60f9ed7`, `caseflow-portal` `ec7ac1b` y `caseflow3-portal` `53c27c9`. Este último es el portal desplegado y no figura en el registro Factory. Ningún repositorio tenía cambios locales.
- **Entorno:** DEV, con la identidad administradora confirmada mediante `pac org who`. Solo se hicieron lecturas por Web API (GET). No se creó, modificó ni activó nada.
- **Clasificación:** `Done-verified` significa evidencia de prueba más objeto observado en DEV. `Done-unverified` significa que el objeto existe pero sin evidencia por criterio de aceptación. Además: `Partial`, `Missing`, `Drift` (el repositorio y DEV no coinciden) y `Blocked` (falta una decisión).

## 2. Observación en DEV (2026-12-23)

| Elemento | Observado |
|---|---|
| Solución `CaseFlow` | No administrada, **`1.0.0.12`**. La última evidencia registrada es la `1.0.0.11`, por lo que hay un cambio sin documentar |
| Model-driven Apps de CaseFlow | **0**. Solo existen apps del sistema y `TEST AGENT` |
| Canvas App | `CaseFlow`, dentro de la solución y publicada el 23-12. Su fuente no está en ningún repositorio |
| Custom APIs `al_*` | **1** (`al_AssignCaseWork`), sin `ExecutePrivilegeName` |
| Plugin steps de validación | **0** |
| Ensamblado `CaseFlow.Plugins` | Registrado en DEV. **Código fuente ausente en los 9 repositorios** |
| Cloud flows de CaseFlow | 8 del backlog/US-05.5 y 3 opcionales. Activos: alerta de fallo, Tech Assignment Notify y Work Report Notify |
| Variables de entorno | 12 definidas. Sin valor ni default: `al_NotificationSenderEmail`, `al_DefaultFallbackOfficerTeamId` y `al_TestNotificationOverrideEmail` |
| Connection References | 2, ambas vinculadas |
| Roles / equipos | 6 roles `CaseFlow - *`. **Ningún equipo tiene roles** |
| Column Security Profiles | **Ninguno propio**: `al_internalnotes` no está protegido |
| Gate 0 | `G0-02` y `G0-03` presentes. Clave `al_assign_key_unique` activa (`G0-05`) |
| `al_workitem.al_workitemtype` / tablas condicionales | Ausentes, como se esperaba (`KB-Q06`) |
| Mobile Offline Profile | 0 |
| Sitios Power Pages | 4: `CaseFlow 3` y otros tres de prueba o anteriores |
| Recuentos | 13 solicitudes · 10 asignaciones · 10 trabajos · 6 informes · **0 revisiones · 0 resoluciones · 0 historiales de estado · 0 reglas de asignación** |

## 3. Estado por historia (EPIC 01–05)

| Historia | Estado | Evidencia principal | Brecha |
|---|---|---|---|
| US-01.1 MDA y Sitemap | **Missing** | 0 MDA en DEV | Faltan la app, el sitemap y la vinculación de los 12 formularios y 36 vistas. **Bloquea EPIC 06** |
| US-01.2 Revisar expedientes | Missing | Sin MDA ni `al_TransitionRequestStatus` | Comando Iniciar revisión |
| US-01.3 Asignar trabajos | Partial | La API US-04.3 existe | Falta el diálogo en la MDA |
| US-01.4 Revisar informes | Missing | 0 `al_review`, sin API US-04.4 | — |
| US-01.5 Resolver | Missing | 0 `al_resolution`, sin API US-04.5 | Decisión `DP-11`/`KB-Q08` |
| US-01.6 Tipos y reglas | Missing | 0 `al_assignmentrule` | Área Administration |
| US-02.1 Spike Code Apps/Canvas | Missing | Sin ADR | Decisión `KB-Q01` |
| US-02.2 Mis tareas | Partial | [Informe Canvas 16-12](../../canvas-app/Informe_CanvasApp_CaseFlow_1612.md) | Sin pruebas Tech A/B. Seguridad `KB-C06` |
| US-02.3 Contexto | Partial | Canvas | Exclusión de notas internas sin certificar |
| US-02.4 Informe técnico | Partial / **riesgo** | Canvas usa `Patch`/`SubmitForm` directos | Debería pasar por `al_SubmitWorkReport` (no existe). Contradice ADR-007/`KB-C09` |
| US-02.5 / 02.6 Offline | Blocked | 0 perfiles offline | `KB-Q01`, `KB-Q07` |
| US-02.7 Acceso de otros perfiles | Missing | — | Decisión Kevin + María |
| US-03.1 Autenticación | Partial | [Informe portal](epic-03/CaseFlow_PowerPages_Implementation_Report.md) | El usuario B recibe 403. Pruebas A/B y `DP-02` pendientes |
| US-03.2 Crear y enviar | Partial / **fallo de seguridad** | Se aceptó `Submitted` vía API (`CF-001018`). `Webapi/al_request/fields` expone `al_requeststatus`, `al_submittedon` y `al_applicantcontactid` | Sin validación en servidor (US-04.1/04.2). El envío no está implementado |
| US-03.3 Consultar | Partial | Páginas desplegadas | Pruebas IDOR A/B |
| US-03.4 / 03.5 | Missing | — | Dependen de US-04.7/04.5 y `DP-06` |
| US-04.1 Transición | **Missing** | 0 Custom API | Contrato congelado en [discovery](epic-05/specs/00-discovery-baseline.md) §3 |
| US-04.2 Validación | **Missing** | 0 plugin steps | — |
| US-04.3 Asignación | Done-verified (DEV) | [Evidencia](epic-04/evidences/US-04.3-evidence.md), 14/14 | Fuente sin versionar, revisión de Kevin, `ExecutePrivilegeName`, pruebas con usuario sin privilegios y con equipo con roles |
| US-04.4 Informes | Missing | — | Bloquea US-01.4, US-02.4, US-06.2 y el E2E de US-05.3 |
| US-04.5 Resolución | Missing | — | Bloquea US-01.5, US-03.5, US-05.4 y US-06.1 |
| US-04.6 Historial | **Missing** | 0 `al_statushistory` | Debe escribirse dentro de US-04.1 |
| US-04.7 Requerimientos | Missing | — | `DP-06`, `KB-Q07` |
| US-04.8 Tipo de trabajo | Blocked | Columna ausente | `KB-Q06` |
| US-05.1 Auto-asignación | Done-verified, apagado | [Evidencia](epic-05/evidences/US-05.1-evidence.md) | 0 reglas y equipo de respaldo vacío: en uso real no asigna. Decisión de activación |
| US-05.2 Notificar técnico | Done-verified, activo | [Evidencia](epic-05/evidences/US-05.2-evidence.md) | Faltan Run IDs (`KB-C03`) |
| US-05.3 Informe listo | Done-verified, activo | [Evidencia](epic-05/evidences/US-05.3-evidence.md) | El E2E real depende de US-04.4 |
| US-05.4 Resolución | Done-verified, apagado | [Evidencia](epic-05/evidences/US-05.4-evidence.md) | El E2E real depende de US-04.5 |
| US-05.5 Errores | Partial | [Evidencia](epic-05/evidences/US-05.5-evidence.md) | CA-03 con ciudadano autenticado y Flow Checker |
| Flujos EPIC 05 en el repo | **Drift** | `templates/` sin cambios desde 15-12; DEV va por la `1.0.0.11`/`1.0.0.12` | Un `apply` desde el repositorio revertiría las correcciones |

## 4. Mejoras del informe Round 1 (motor Power Automate)

| ID | Estado en el informe | Estado actual | Comentario |
|---|---|---|---|
| P1-5 / Round 2 P0-01 | Pendiente | **Pendiente** | No hay evidencia de ListAccounts en sandbox. Los flujos de EPIC 05 se desplegaron con `pac solution import` y scripts de parcheo, no con el motor |
| Round 2 P0-02 (PATCH y ETag) | — | Pendiente | Depende de P0-01 |
| P2-4 Registro de perfiles | Parcial | Parcial | Ya hay perfiles de EPIC 05 (tests `Epic05FlowsTests`). Sigue faltando el modelo genérico |
| P2-5 / Round 2 P1-04 (snapshot → plantilla saneada) | Parcial | **Pendiente, ahora relevante** | Es la herramienta que resolvería el drift de los flujos |
| P3-2 / Round 2 P2-05 | Pendiente | Pendiente | Baja prioridad |
| Round 2 P1-03 (trigger Work Item) | — | Superado en la práctica | Los flujos de EPIC 05 ya usan triggers Dataverse |
| P0-1, P1-1…P1-4, P2-1…P2-3, P3-1 | Resueltos offline | Fusionados (PR 1/2). 141 tests reportados en `df8d5c0` | No se volvió a ejecutar la suite en esta sesión |

## 5. Brechas priorizadas

| ID | Prio | Brecha | Repo propietario | Desbloquea | Esf. | Delegable |
|---|---|---|---|---|---|---|
| G-01 | **P0** | Faltan las invariantes en servidor: `al_TransitionRequestStatus` (US-04.1) con escritura atómica de `al_statushistory` (US-04.6), y los plugins de validación (US-04.2). Hoy el portal y la Canvas App escriben los estados directamente | Por decidir (ver D-1) | US-01.2, US-03.2, US-07.1, US-07.2 | L | **Sí, en local**: los contratos están congelados. El despliegue requiere autorización |
| G-02 | **P0** | El código fuente de `CaseFlow.Plugins` y los scripts `register.py` y `test_api.py` no están en ningún repositorio | Por decidir (D-1) | Toda EPIC 04 y US-08.1 | S–M | Parcial: localizar o recuperar la fuente. El destino lo decides tú |
| G-03 | **P0** | Drift entre el repositorio y DEV en los 8 flujos, más la `1.0.0.12` sin documentar | power-automate engine y CaseFlow `templates/` | US-08.1 y cualquier `apply` | M | **Sí**: exportación de solo lectura y saneado local |
| G-04 | **P0** | El portal expone en escritura el estado, la fecha de envío y el solicitante. B recibe 403. Faltan pruebas A/B | caseflow3-portal (+ G-01) | US-03.x, US-07.1 | S | **Sí, en local** (site settings y pruebas). Publicar requiere autorización |
| G-05 | **P0** | No hay Column Security Profile para `al_internalnotes` ni para otras columnas sensibles | dataverse engine | US-03.5, US-07.1 | S–M | Sí, como definición local. Aplicar en DEV requiere autorización |
| G-06 | **P0** | No existe la MDA `CaseFlow Back Office` (US-01.1) | DEV y dataverse engine | **EPIC 06**, US-01.2–01.6 | M | Sí, pero la creación es en DEV: requiere autorización de escritura |
| G-07 | P0 (S) | El registro Factory apunta a `caseflow-portal` (prototipo) y no a `caseflow3-portal` | allsetic | Trazabilidad | S | **Sí** |
| G-08 | P1 | US-04.4 `al_SubmitWorkReport` / `al_ReviewWorkReport` | D-1 | US-01.4, US-02.4, US-06.2, E2E de US-05.3 | L | Sí, en local, después de G-01 |
| G-09 | P1 | US-04.5 `al_PublishResolution` y política de cierre | D-1 | US-01.5, US-03.5, US-05.4, US-06.1 | L | Parcial: `DP-11`/`KB-Q08` |
| G-10 | P1 | US-04.7 requerimientos de información | D-1 | US-03.4 | M | Parcial: `DP-06`/`KB-Q07` |
| G-11 | P1 | 0 reglas de asignación, equipo de respaldo vacío y equipos sin roles | Configuración DEV | US-05.1 real, US-07.2 | S | No: son datos de negocio |
| G-12 | P1 | Valores de variables por entorno (remitente, equipo de respaldo, código de entorno) | DEV / US-08.1 | Notificaciones reales | S | No: faltan los valores |
| G-13 | P1 | La fuente de la Canvas App no está versionada y la app escribe estados sin pasar por una API | CaseFlow `canvas-app/` | US-02.x, US-07.x | S | **Sí**: descarga de solo lectura |
| G-14 | P1 | Envío desde el portal (US-03.2) y US-03.4/03.5 | caseflow3-portal | US-07.2 | M | Después de G-01/G-09/G-10 |
| G-15 | P1 | `al_AssignCaseWork`: revisión de Kevin, `ExecutePrivilegeName` y pruebas con usuario sin privilegios | D-1 | US-07.1 | S | Parcial: la revisión es humana |
| G-16 | P1 | Profundidad de lectura de Technician, rol base y propiedad (`KB-C06`/`KB-Q05`) | dataverse engine | US-07.1 | M | No: decisión de arquitectura |
| G-17 | P2 | Base de conocimiento desactualizada (TRACEABILITY, CURRENT_STATE, checklists), specs US-05.1/05.3/05.5, runbook, Run IDs de US-05.2 y Append/AppendTo | CaseFlow | Visibilidad | M | **Sí** |
| G-18 | P2 | Pendientes del motor (P1-5/P0-01, P0-02, P2-4, P2-5) | power-automate engine | ALM | M | P2-5 sí (offline). P0-01 requiere un sandbox autorizado |
| G-19 | P2 | Flow Checker de los 8 flujos y US-05.5 CA-03 | DEV | US-07.2 | S | Lectura sí. CA-03 requiere US-03.x |
| G-20 | P3 | Limpieza de 3 sitios de portal y datos de prueba; decisión sobre los flujos opcionales | DEV | Demo | S | No: decisión |

## 6. Preparación de EPIC 06–08

| Historia | Depende de | Situación |
|---|---|---|
| US-06.1 Dashboard expedientes | US-01.1, US-01.2, US-04.5 | **Bloqueada** por G-06 y G-09. Sin resoluciones no hay datos que medir |
| US-06.2 Dashboard carga técnica | US-01.1, US-02.2, US-04.4 | **Bloqueada** por G-06 y G-08 |
| US-07.1 Seguridad efectiva | US-01.1, US-03.1, US-04.2 | Se puede empezar **el plan y las identidades sintéticas**. La ejecución depende de G-01, G-04 y G-05 |
| US-07.2 E2E | US-01.5, US-02.4, US-03.5, US-05.1, US-05.4 | **Bloqueada** por G-01, G-08, G-09 y G-14 |
| US-07.3 Offline | US-02.6 | **Bloqueada** por `KB-Q01` |
| US-08.1 ALM | Ninguna | **Puede empezar ya**. Absorbe G-02, G-03, G-12 y G-13 |
| US-08.2 Demo | US-07.2, US-07.3 | Bloqueada |
| US-08.3 Reutilización | US-08.1, US-07.2 | Bloqueada |

**Conclusión:** EPIC 01–05 no están completas. EPIC 05 sí lo está en DEV. EPIC 04 tiene 1 de 8 historias. EPIC 01 no tiene MDA. EPIC 02 y 03 son parciales. La ruta crítica hacia EPIC 06–08 es **G-02 → G-01 → G-08/G-09 → G-06**, con US-08.1 y US-07.1 (plan) en paralelo.

## 7. Decisiones necesarias

- **D-1:** repositorio propietario del código de plugins y Custom APIs. Opciones: nuevo `caseflow-dataverse-plugins` registrado en Factory, o una carpeta dentro de `allsetic-dataverse-engine`.
- **D-2:** autorización de escritura en DEV para cada objetivo: MDA, Column Security Profile, importación de los plugins y publicación del portal.
- **D-3:** `DP-11`/`KB-Q08` (cierre automático), `DP-06`/`KB-Q07`, `KB-Q01` (offline) y `KB-Q05` (seguridad).
- **D-4:** valores de variables de entorno, reglas de asignación y equipos con roles en DEV.

## 8. Lotes de delegación propuestos (pendientes de aprobación)

| Lote | Trabajo | Paralelo | Condición |
|---|---|---|---|
| **A1** | G-07 y G-17: registro Factory, actualización de knowledge y specs de EPIC 05 | Sí | Solo local |
| **A2** | G-03 y G-18 (P2-5): exportar la solución DEV en solo lectura, sanear los 8 flujos hacia `templates/` y el YAML del motor, y probar el `diff` | Sí | Exportación de lectura autorizada; sin `apply` |
| **A3** | G-04: restringir `Webapi/al_request/fields`, investigar el 403 de B y preparar el plan de pruebas A/B | Sí | Local en `caseflow3-portal`; sin publicar |
| **A4** | G-13: descargar y desempaquetar la fuente de la Canvas App | Sí | Descarga de lectura |
| **B1** | G-02: localizar o recuperar `CaseFlow.Plugins` y versionarlo | Después de D-1 | Solo local |
| **B2** | G-01: US-04.1, US-04.6 y US-04.2 con tests unitarios | Después de B1 | Local; el despliegue requiere D-2 |
| **B3** | G-08 (US-04.4) y G-09 (US-04.5, sin la política de cierre hasta D-3) | En secuencia, después de B2 | Local |
| **C** | G-05, G-06 y el despliegue de B en DEV | — | Requiere D-2 explícito |
