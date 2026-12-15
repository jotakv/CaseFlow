# Planificación y siguiente incremento

Estado: índice interpretativo; no cambia prioridades, horas ni estados de las fuentes. Fuente principal de historias: [backlog V1.1](../docs/CaseFlow_Product_Backlog_V1.1.md), secciones 2–7. Sigue siendo propuesta para refinamiento del 14-12-2026.

El backlog contiene 39 elementos, ocho épicas y 141 horas-persona; su reserva del 20% lleva el total propuesto a 169,2 h. Todas las historias parten de To Do en ese documento. Kevin lidera backend y María aplicaciones/automatizaciones; los elementos compartidos no se cuentan dos veces.

| Épica | Alcance del backlog | Dónde continuar |
|---|---|---|
| EPIC 01 | Model-driven App | Informes previos y prompts en docs/sdd/epic-01 |
| EPIC 02 | Canvas y evaluación Code Apps; offline | Resolver KB-C02 y US-02.1 antes de afirmar soporte |
| EPIC 03 | Portal ciudadano | Identidad, permisos y mecanismo de entrada del backend |
| EPIC 04 | Custom APIs y plugins | Contratos documentados en discovery EPIC 05; código externo |
| EPIC 05 | Asignación y notificaciones | Kit existente de especificaciones y evidencia US-05.2 |
| EPIC 06 | Dashboards | Historias P1 y dependencias del backlog |
| EPIC 07 | Seguridad, E2E y offline | Evidencias por criterio e identidad |
| EPIC 08 | ALM, demo y reutilización | Entornos, datos sintéticos y guion verificable |

## El Excel es otro plan, no otro estado canónico

El [Excel extraído](extracted/CaseFlow_Plan_Siguientes_Pasos.md#hoja-3) contiene 30 actividades en filas 5–34, organizadas por incrementos 0, A–G y T, sin IDs US. Sus horas suman 248; coincide con la caché Resumen!D21. El total almacenado con contingencia del 15% es 285,2 h (Resumen!E21). No es comparable sin reconciliar alcance con las 141 h del backlog. No se mezclan ni se suman ambos planes.

La equivalencia actividad ↔ historia está pendiente. Las coincidencias de palabras no demuestran una relación contractual. Los vínculos explícitos a reglas de las actividades se mantienen en [trazabilidad](TRACEABILITY.md).

## Próxima iteración propuesta

Revisar documentalmente US-05.2 usando el [ejemplo trabajado](../docs/sdd/examples/US-05.2-documentary-review.md): verificar las diferencias spec/plantilla/evidencia, preparar tareas y precisar qué prueba falta. Es una propuesta acotada que puede empezar localmente; no implica elegir la prioridad definitiva del producto ni repetir un despliegue reportado.

Antes de comprometer un sprint, resolver alcance offline, plan de capacidad y estado efectivo de las dependencias: [preguntas](OPEN_QUESTIONS.md). Los vínculos por historia están en [TRACEABILITY](TRACEABILITY.md).
