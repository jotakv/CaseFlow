# Estado observado y reportado

Fecha de inspección local: 15-12-2026. Alcance: archivos de este repositorio. Sin acceso a Dataverse, Power Platform, GitHub ni otros servicios. [Baseline de los 64 archivos iniciales](audit/source-baseline.json).

## Observación local

Al inicio existían 56 Markdown, seis plantillas JSON, un Excel y LICENSE. Git seguía README, ProductBacklog y LICENSE; Excel, docs y templates estaban sin seguimiento. No se encontraron proyectos .NET, código C#, YAML, tests ejecutables del producto ni exportaciones de aplicaciones. Las utilidades Python y comprobaciones de conocimiento se incorporan en esta preparación.

| Capacidad | Especificado / reportado | Artefacto local observado | Despliegue / prueba |
|---|---|---|---|
| Modelo Dataverse | [Informe modelo](../docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md), sección B: 12 tablas, 145 columnas | Informe, no esquema ni solución exportada | Reportado en DEV; no demostrado por ejecución en esta sesión |
| Seguridad | [Informe roles](../docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md), secciones 2–5: seis roles | Matriz documental | Reportado; pruebas de aislamiento pendientes |
| UI administrativa | [Informe UI](../docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md), sección 1: 12 formularios, 36 vistas, 10 subgrids, cero MDA | Informe y prompts | Despliegue reportado; pruebas visuales y múltiples identidades pendientes |
| Variables | [Informe variables](../docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md), secciones 3–5: 12 definiciones | Informe; no YAML | Reportado; valores por entorno pendientes |
| EPIC 04 backend | [Discovery](../docs/sdd/epic-05/specs/00-discovery-baseline.md), secciones 3 y 6: contratos acordados | Contratos dentro del Markdown | La fuente indica APIs pendientes de despliegue; sin assembly local |
| EPIC 05 motor base | [Foundation](../docs/sdd/epic-05/specs/01-engine-foundation-spec.md), sección 6: 82/82 tests reportados | Spec, guías, plantillas | No código ni resultados TRX locales; no se ejecutó xUnit |
| US-05.2 | [Spec](../docs/sdd/epic-05/specs/US-05.2-spec.md), sección 1; [evidencia](../docs/sdd/epic-05/evidences/US-05.2-evidence.md), secciones 1–3 | JSON y documento de evidencia | Activación y prueba OK reportadas; faltan Run IDs concretos CA-01–03 en el registro |
| Resto de flujos EPIC 05 | Specs individuales y plantillas | Cuatro JSON adicionales US-05.1/3/4/5 | Presencia no equivale a despliegue; no hay registros de evidencia individuales equivalentes aquí |
| Canvas, portal y offline | [Excel](extracted/CaseFlow_Plan_Siguientes_Pasos.md#hoja-2), filas 18–20: Canvas parcial, portal/offline faltan | Descripción de Canvas, sin fuente de app | Estado reportado, sin inspección actual |

## Evidencia producida en esta tarea

La extracción y las comprobaciones locales se registran en [VALIDATION_REPORT](audit/VALIDATION_REPORT.md). Acreditan integridad de fuentes, cobertura del Excel, enlaces y estructura documental dentro de sus límites. No acreditan funcionalidad, seguridad, envío de notificaciones, despliegue ni comportamiento offline de CaseFlow.

Las aprobaciones nombradas en fuentes existentes se conservan como declaraciones históricas. Ninguna propuesta nueva de esta tarea se presenta como aprobada por Kevin, María o el usuario.
