# KB-ADR-001 — Conocimiento en el mismo repositorio

Estado: PROPUESTO como convención futura. La preparación local está autorizada por la solicitud del usuario; eso no aprueba requisitos del producto. Fecha: 15-12-2026.

## Contexto

La [baseline](../../../knowledge/audit/source-baseline.json) incluye documentación de producto y motores distintos, duplicados y un Excel. El usuario solicita una base mantenible en este repositorio, con herramientas locales y continuidad de agentes.

## Alternativas y propuesta

| Alternativa | Consecuencia |
|---|---|
| Mantener copias completas independientes | Riesgo de requisitos y estados divergentes |
| Sustituir todo por resúmenes | Pérdida de detalle, procedencia y contratos |
| Fuentes conservadas + índice y resúmenes trazables | Permite lectura acotada y conserva evidencia histórica |

Se propone la tercera opción. [canonical-sources.json](../../../knowledge/canonical-sources.json) identifica el dueño de cada tema. README y ProductBacklog son entradas, el Excel genera Markdown y manifiesto, y knowledge contiene síntesis con enlaces. La spec de EPIC 01 duplicada queda como copia histórica.

## Consecuencias y revisión

Los agentes deben distinguir requisito, reporte y observación local, sincronizar documentos afectados y ejecutar comprobaciones. No se introduce buscador vectorial ni servicio externo. Revisar esta convención si aparecen repositorios de implementación autorizados o nuevas fuentes canónicas. Aceptación de convención futura: pendiente; no se atribuye a responsables del producto.
