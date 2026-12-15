# CaseFlow — Base de conocimiento y desarrollo SDD

CaseFlow gestiona solicitudes, asignaciones, trabajo técnico y resolución sobre Power Platform. Este repositorio reúne sus fuentes, especificaciones y plantillas; los motores de implementación se mantienen en repositorios externos.

## Empezar

1. Lee [AGENTS.md](AGENTS.md) y el [índice de conocimiento](knowledge/INDEX.md).
2. Consulta el [estado observado](knowledge/CURRENT_STATE.md), las [fuentes canónicas](knowledge/SOURCE_CATALOG.md) y las [discrepancias](knowledge/CONFLICTS.md).
3. Selecciona una historia en [trazabilidad](knowledge/TRACEABILITY.md) y sigue el [flujo SDD](docs/sdd/WORKFLOW.md).

## Fuentes principales

- [Especificación funcional y arquitectura v2](docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md): comportamiento objetivo, todavía borrador consolidado.
- [Product Backlog V1.1](docs/CaseFlow_Product_Backlog_V1.1.md): 39 historias y planificación propuesta.
- [Plan de siguientes pasos extraído del Excel](knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md): todas las hojas, fórmulas y valores almacenados, sin recálculo.
- [Kit EPIC 05](docs/sdd/epic-05/README.md): specs y controles existentes de automatización.

## Iterar y verificar

Usa los [prompts](docs/sdd/prompts/README.md) y el [ejemplo US-05.2](docs/sdd/examples/US-05.2-documentary-review.md). Los comandos de extracción y comprobación están en [scripts](scripts/README.md). Resultado de esta preparación: [validación y continuidad](knowledge/audit/VALIDATION_REPORT.md).

El contenido funcional del README anterior está preservado en la especificación v2 enlazada arriba. Los informes de despliegue y pruebas son resultados históricos reportados, no ejecuciones realizadas durante esta consolidación.
