# Catálogo de fuentes y autoridad

Estado: inventario de las 64 fuentes iniciales, inspeccionadas localmente el 15-12-2026. Generado por scripts/refresh_indexes.py; metadatos documentales son declaraciones de las fuentes, no validación externa.

## Responsabilidad por tema

| Tema | Fuente mantenida | Cómo interpretar autoridad |
|---|---|---|
| Requisitos y reglas | [Spec v2](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), secciones 1–23 | Comportamiento objetivo; conserva estado de borrador |
| Plan y prioridades | [Backlog V1.1](../docs/CaseFlow_Product_Backlog_V1.1.md), secciones 3–7 | Propuesta de 39 historias; estados no se actualizan por inferencia |
| Contratos EPIC 04 consumidos por EPIC 05 | [Discovery](../docs/sdd/epic-05/specs/00-discovery-baseline.md), sección 3 | Acuerdos reportados; despliegue separado |
| Diseño por historia EPIC 05 | [Specs](../docs/sdd/epic-05/README.md), sección 3 | Cada spec mantiene criterios y contrato de su historia |
| Evidencias históricas | Informes EPIC 01 y [evidencia US-05.2](../docs/sdd/epic-05/evidences/US-05.2-evidence.md) | Resultados atribuidos a autores/fecha; no ejecuciones de esta sesión |
| Observación local | [CURRENT_STATE](CURRENT_STATE.md), [validación](audit/VALIDATION_REPORT.md) | Solo alcance comprobado en este repositorio |
| Actividades originales del Excel | [Libro](../CaseFlow_Plan_Siguientes_Pasos.xlsx), [extracción](extracted/CaseFlow_Plan_Siguientes_Pasos.md) | Fuente original y vista generada; no reemplaza prioridades del backlog |

[Registro canónico legible por scripts](canonical-sources.json). La fecha más reciente no da prioridad normativa. Una evidencia no cambia por sí sola el requisito; un requisito no demuestra implementación. Ante discrepancia, enlazar ambas fuentes y registrar el impacto en [CONFLICTS](CONFLICTS.md).

## Inventario por archivo

Los hashes originales están en [source-baseline.json](audit/source-baseline.json). Los derivados nuevos se navegan desde [INDEX](INDEX.md), [WORKFLOW](../docs/sdd/WORKFLOW.md) y [scripts](../scripts/README.md).

| Fuente | Ámbito | Naturaleza / propósito | Versión o fecha declarada | Relación con derivados |
|---|---|---|---|---|
| [CaseFlow_Plan_Siguientes_Pasos.xlsx](../CaseFlow_Plan_Siguientes_Pasos.xlsx) | CaseFlow | Plan por incrementos; datos y fórmulas | Sin versión funcional declarada; metadatos de creación 2026-12-15 | Extracción, backlog y conflictos |
| [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/AUTHENTICATION.md](../docs/AUTHENTICATION.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/BASE_REPOSITORY_AUDIT.md](../docs/BASE_REPOSITORY_AUDIT.md) | Motor Power Automate | Informe histórico del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) | CaseFlow | Diseño objetivo; fuente canónica de requisitos | v2.0; 2026-12-12; borrador | Visión, dominio, modelo, reglas, seguridad |
| [docs/CaseFlow_Product_Backlog_V1.1.md](../docs/CaseFlow_Product_Backlog_V1.1.md) | CaseFlow | Planificación canónica de historias | V1.1; 2026-12-14; propuesta | Backlog y trazabilidad |
| [docs/CONNECTION_AUTHENTICATION.md](../docs/CONNECTION_AUTHENTICATION.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/CONNECTION_DEPENDENCY_GRAPH.md](../docs/CONNECTION_DEPENDENCY_GRAPH.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/CONNECTION_PROVISIONING.md](../docs/CONNECTION_PROVISIONING.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/CONNECTION_PROVISIONING_AUDIT.md](../docs/CONNECTION_PROVISIONING_AUDIT.md) | Motor Power Automate | Informe histórico del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/CONNECTION_PROVISIONING_IMPLEMENTATION_REPORT.md](../docs/CONNECTION_PROVISIONING_IMPLEMENTATION_REPORT.md) | Motor Power Automate | Informe histórico del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/CONNECTION_REFERENCE_PROVISIONING.md](../docs/CONNECTION_REFERENCE_PROVISIONING.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/CONNECTION_REFERENCES.md](../docs/CONNECTION_REFERENCES.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/CONNECTION_SANDBOX_TESTING.md](../docs/CONNECTION_SANDBOX_TESTING.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/CONNECTOR_CAPABILITY_MATRIX.md](../docs/CONNECTOR_CAPABILITY_MATRIX.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/FLOW_SCHEMA_SPECIFICATION.md](../docs/FLOW_SCHEMA_SPECIFICATION.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/IMPLEMENTATION_REPORT.md](../docs/IMPLEMENTATION_REPORT.md) | Motor Power Automate | Informe histórico del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/INTEGRATION_TESTING.md](../docs/INTEGRATION_TESTING.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/PULL_REQUEST.md](../docs/PULL_REQUEST.md) | Motor Power Automate | Informe histórico del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/REPOSITORY_RECOVERY_REPORT.md](../docs/REPOSITORY_RECOVERY_REPORT.md) | Motor Power Automate | Informe histórico del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/ROADMAP.md](../docs/ROADMAP.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/ROUND_1_IMPLEMENTATION_REPORT.md](../docs/ROUND_1_IMPLEMENTATION_REPORT.md) | Motor Power Automate | Informe histórico del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/ROUND_1_TECHNICAL_AUDIT.md](../docs/ROUND_1_TECHNICAL_AUDIT.md) | Motor Power Automate | Informe histórico del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/SANDBOX_SETUP.md](../docs/SANDBOX_SETUP.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/sdd/epic-01/prompts/01_caseflow_security_roles.md](../docs/sdd/epic-01/prompts/01_caseflow_security_roles.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-01/prompts/02_caseflow_forms_views.md](../docs/sdd/epic-01/prompts/02_caseflow_forms_views.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-01/prompts/03_caseflow_server_side_validation.md](../docs/sdd/epic-01/prompts/03_caseflow_server_side_validation.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-01/prompts/04_caseflow_workitemtype_incremental.md](../docs/sdd/epic-01/prompts/04_caseflow_workitemtype_incremental.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md](../docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md) | CaseFlow / motor Dataverse | Informe de implementación y comprobaciones reportadas | 2026-12-14 | Estado, modelo y seguridad |
| [docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md](../docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md) | CaseFlow / motor Dataverse | Informe de implementación y comprobaciones reportadas | 2026-12-15 | Estado, modelo y seguridad |
| [docs/sdd/epic-01/reports/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md](../docs/sdd/epic-01/reports/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) | CaseFlow | Diseño objetivo; copia histórica no canónica | v2.0; 2026-12-12; borrador | Visión, dominio, modelo, reglas, seguridad |
| [docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md](../docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md) | CaseFlow / motor Dataverse | Informe de implementación y comprobaciones reportadas | 2026-12-14 | Estado, modelo y seguridad |
| [docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md](../docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md) | CaseFlow / motor Dataverse | Informe de implementación y comprobaciones reportadas | 2026-12-14 | Estado, modelo y seguridad |
| [docs/sdd/epic-05/evidences/US-05.2-evidence.md](../docs/sdd/epic-05/evidences/US-05.2-evidence.md) | US-05.2 / motor | Evidencia narrativa reportada | 2026-12-15; revisión c7b9de4 declarada con cambios locales | Estado, trazabilidad, conflictos |
| [docs/sdd/epic-05/prompts/00-discovery-baseline.md](../docs/sdd/epic-05/prompts/00-discovery-baseline.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-05/prompts/01-engine-foundation-sdd.md](../docs/sdd/epic-05/prompts/01-engine-foundation-sdd.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-05/prompts/02-us-05-1-auto-assignment.md](../docs/sdd/epic-05/prompts/02-us-05-1-auto-assignment.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-05/prompts/03-us-05-2-notify-tech-assignment.md](../docs/sdd/epic-05/prompts/03-us-05-2-notify-tech-assignment.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-05/prompts/04-us-05-3-notify-report-ready.md](../docs/sdd/epic-05/prompts/04-us-05-3-notify-report-ready.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-05/prompts/05-us-05-4-notify-resolution.md](../docs/sdd/epic-05/prompts/05-us-05-4-notify-resolution.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-05/prompts/06-us-05-5-errors-idempotency.md](../docs/sdd/epic-05/prompts/06-us-05-5-errors-idempotency.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-05/prompts/07-epic-05-independent-review.md](../docs/sdd/epic-05/prompts/07-epic-05-independent-review.md) | CaseFlow / herramientas | Prompt histórico; no instrucción activa | Sin versión uniforme; consultar fuente | Workflow y descubrimiento de alcance |
| [docs/sdd/epic-05/README.md](../docs/sdd/epic-05/README.md) | EPIC 05 | Guía y controles de operación | Sin versión uniforme; consultar fuente | Workflow y controles específicos |
| [docs/sdd/epic-05/RUNBOOK_RECOVERY.md](../docs/sdd/epic-05/RUNBOOK_RECOVERY.md) | EPIC 05 | Guía y controles de operación | Sin versión uniforme; consultar fuente | Workflow y controles específicos |
| [docs/sdd/epic-05/specs/00-discovery-baseline.md](../docs/sdd/epic-05/specs/00-discovery-baseline.md) | EPIC 05 / motor | Spec o discovery; contiene estados y acuerdos reportados | 2026-12-15; foundation v1.1 cuando aplica | Contratos, trazabilidad, estado |
| [docs/sdd/epic-05/specs/01-engine-foundation-spec.md](../docs/sdd/epic-05/specs/01-engine-foundation-spec.md) | EPIC 05 / motor | Spec o discovery; contiene estados y acuerdos reportados | 2026-12-15; foundation v1.1 cuando aplica | Contratos, trazabilidad, estado |
| [docs/sdd/epic-05/specs/US-05.1-spec.md](../docs/sdd/epic-05/specs/US-05.1-spec.md) | EPIC 05 / motor | Spec o discovery; contiene estados y acuerdos reportados | 2026-12-15; foundation v1.1 cuando aplica | Contratos, trazabilidad, estado |
| [docs/sdd/epic-05/specs/US-05.2-spec.md](../docs/sdd/epic-05/specs/US-05.2-spec.md) | EPIC 05 / motor | Spec o discovery; contiene estados y acuerdos reportados | 2026-12-15; foundation v1.1 cuando aplica | Contratos, trazabilidad, estado |
| [docs/sdd/epic-05/specs/US-05.3-spec.md](../docs/sdd/epic-05/specs/US-05.3-spec.md) | EPIC 05 / motor | Spec o discovery; contiene estados y acuerdos reportados | 2026-12-15; foundation v1.1 cuando aplica | Contratos, trazabilidad, estado |
| [docs/sdd/epic-05/specs/US-05.4-spec.md](../docs/sdd/epic-05/specs/US-05.4-spec.md) | EPIC 05 / motor | Spec o discovery; contiene estados y acuerdos reportados | 2026-12-15; foundation v1.1 cuando aplica | Contratos, trazabilidad, estado |
| [docs/sdd/epic-05/specs/US-05.5-spec.md](../docs/sdd/epic-05/specs/US-05.5-spec.md) | EPIC 05 / motor | Spec o discovery; contiene estados y acuerdos reportados | 2026-12-15; foundation v1.1 cuando aplica | Contratos, trazabilidad, estado |
| [docs/sdd/epic-05/templates/EVIDENCE_TEMPLATE.md](../docs/sdd/epic-05/templates/EVIDENCE_TEMPLATE.md) | EPIC 05 | Plantilla documental SDD existente | Sin versión declarada | Workflow; conservar especialización |
| [docs/sdd/epic-05/templates/SPEC_TEMPLATE.md](../docs/sdd/epic-05/templates/SPEC_TEMPLATE.md) | EPIC 05 | Plantilla documental SDD existente | Sin versión declarada | Workflow; conservar especialización |
| [docs/TEMPLATE_DEVELOPMENT_GUIDE.md](../docs/TEMPLATE_DEVELOPMENT_GUIDE.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [docs/TROUBLESHOOTING.md](../docs/TROUBLESHOOTING.md) | Motor Power Automate | Guía técnica del motor | Round 1 / v1 o v2 según fuente; no versión global | Arquitectura de herramientas, límites y enlaces heredados |
| [LICENSE](../LICENSE) | Repositorio | Licencia original | Sin versión documental | Gobierno del repositorio |
| [ProductBacklog.md](../ProductBacklog.md) | CaseFlow | Entrada de navegación; contenido original preservado en fuente canónica | Antes: spec v2 / backlog V1.1; ahora índice | Índice y fuentes canónicas |
| [README.md](../README.md) | CaseFlow | Entrada de navegación; contenido original preservado en fuente canónica | Antes: spec v2 / backlog V1.1; ahora índice | Índice y fuentes canónicas |
| [templates/list-rows.json](../templates/list-rows.json) | Motor Power Automate / CaseFlow | Plantilla JSON local; no flujo certificado | schemaVersion del propio JSON | Arquitectura, trazabilidad y ejemplo |
| [templates/us-05-1-request-submitted-auto-assign.json](../templates/us-05-1-request-submitted-auto-assign.json) | Motor Power Automate / CaseFlow | Plantilla JSON local; no flujo certificado | schemaVersion del propio JSON | Arquitectura, trazabilidad y ejemplo |
| [templates/us-05-2-notify-tech-assignment.json](../templates/us-05-2-notify-tech-assignment.json) | Motor Power Automate / CaseFlow | Plantilla JSON local; no flujo certificado | schemaVersion del propio JSON | Arquitectura, trazabilidad y ejemplo |
| [templates/us-05-3-notify-report-ready.json](../templates/us-05-3-notify-report-ready.json) | Motor Power Automate / CaseFlow | Plantilla JSON local; no flujo certificado | schemaVersion del propio JSON | Arquitectura, trazabilidad y ejemplo |
| [templates/us-05-4-notify-resolution.json](../templates/us-05-4-notify-resolution.json) | Motor Power Automate / CaseFlow | Plantilla JSON local; no flujo certificado | schemaVersion del propio JSON | Arquitectura, trazabilidad y ejemplo |
| [templates/us-05-5-automation-failure-alert.json](../templates/us-05-5-automation-failure-alert.json) | Motor Power Automate / CaseFlow | Plantilla JSON local; no flujo certificado | schemaVersion del propio JSON | Arquitectura, trazabilidad y ejemplo |

## Copias y referencias externas

El README inicial contenía la spec v2 y ProductBacklog era equivalente al backlog de docs normalizando finales de línea. Ambos ahora enlazan a la fuente canónica; sus hashes originales y comprobaciones de contenido están en la baseline. La copia de spec bajo EPIC 01 permanece histórica e idéntica por hash.

Los informes referencian jotakv/allsetic-power-automate-engine y jotakv/allsetic-dataverse-engine. No se consultaron ni clonaron. Rutas Services, schemas, tests y scripts de PowerShell citadas corresponden a esos contextos y no deben asumirse disponibles aquí. Véase [enlaces previos](audit/LEGACY_LINKS.md).
