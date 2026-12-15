# Índice de conocimiento

Estado: consolidación documental local del 15-12-2026. Las propuestas de trabajo SDD son borradores; no certifican el producto ni renuevan aprobaciones históricas. Alcance: las fuentes del [catálogo](SOURCE_CATALOG.md), sin consulta a servicios externos.

| Necesidad | Leer | Continuar con |
|---|---|---|
| Entender el proyecto | [Visión](PROJECT_OVERVIEW.md), [dominio](DOMAIN.md) | Especificación v2, secciones 1–8 |
| Diseñar un cambio | [Arquitectura](ARCHITECTURE.md), [modelo](DATA_MODEL.md), [reglas](BUSINESS_RULES.md) | Contratos detallados enlazados en cada tema |
| Evaluar acceso | [Seguridad](SECURITY.md) | Informes EPIC 01 y pruebas pendientes |
| Elegir siguiente historia | [Estado](CURRENT_STATE.md), [backlog](BACKLOG.md), [trazabilidad](TRACEABILITY.md) | [Conflictos](CONFLICTS.md), [preguntas](OPEN_QUESTIONS.md) |
| Leer el plan original | [Excel extraído](extracted/CaseFlow_Plan_Siguientes_Pasos.md) | Hoja y fila originales; no editar la extracción |
| Trabajar con agentes | [AGENTS](../AGENTS.md), [flujo SDD](../docs/sdd/WORKFLOW.md) | [Prompts](../docs/sdd/prompts/README.md), [ejemplo US-05.2](../docs/sdd/examples/US-05.2-documentary-review.md) |
| Auditar esta preparación | [Validación](audit/VALIDATION_REPORT.md) | [Baseline](audit/source-baseline.json), [enlaces previos](audit/LEGACY_LINKS.md) |

## Cómo mantenerlo

Modifica primero el documento dueño del dato según [fuentes canónicas](canonical-sources.json). Actualiza después los resúmenes afectados y la trazabilidad. No conviertas una copia histórica en una segunda fuente normativa. Reejecuta extracción solo si cambia el Excel o el extractor, y ejecuta el validador antes del handoff.

Una tarea acotada necesita la fuente y el contexto de su historia, no todo el repositorio. Los registros de auditoría conservan el estado de esta preparación; no deben reescribirse para ocultar diferencias futuras.
