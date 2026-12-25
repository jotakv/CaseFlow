# Decisiones pendientes

Estado: registro de preparación documental, sin decisiones humanas nuevas. Fuentes: [conflictos](CONFLICTS.md), [spec v2](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), sección 21, y [backlog](../docs/CaseFlow_Product_Backlog_V1.1.md), sección 10. Los responsables de esta tabla son roles propuestos, no asignaciones aceptadas.

| ID de seguimiento | Pregunta / decisión | Quién debe decidir | Trabajo dependiente | Trabajo que puede continuar |
|---|---|---|---|---|
| KB-Q01 | ¿Offline es obligatorio en la siguiente demo? KB-C02 / ADR-009 / DP-10 | Responsable de producto con equipo móvil | Alcance de EPIC 02 y US-07.3 | Comparar fuentes y preparar spike US-02.1 |
| KB-Q02 | ¿Qué plan y presupuesto son la referencia de la entrega? KB-C04 | Producto y responsables del backlog | Compromisos de sprint y fechas | Mapear actividades a historias como propuesta explícita |
| KB-Q03 | ¿Qué revisión de motores y evidencia por criterio respaldan el estado de US-05.2? KB-C03/07/10 | Responsables técnicos y revisor | Cierre formal de historia | Revisión local spec/JSON/evidencia |
| KB-Q04 | ¿Qué metadatos/contratos están desplegados hoy? KB-C01/05/08 | Responsable del entorno en una tarea autorizada | Integración y apply | Especificar dependencias sin darles estado verificado |
| KB-Q05 | ¿Qué propiedad y ámbito de lectura garantizan el aislamiento? KB-C06 | Arquitectura y seguridad | Cambios de propiedad/permisos | Plan de pruebas con datos sintéticos |
| KB-Q06 | ¿Cuáles son los campos, tipos de trabajo y reglas del caso licencia? Spec 2.2 y backlog US-04.8 | Negocio | Extensión de licencia y categorías definitivas | Documentar puntos de extensión existentes |
| KB-Q07 | ¿Cuál es la política de conflictos offline y entrada de operaciones desde portal? Backlog sección 8 | Arquitectura con negocio | Implementación portal/offline | Preparar alternativas sin inventar contrato |
| KB-Q08 | ¿Se mantiene el cierre automático y cómo se publica la resolución? DP-11 y contrato US-04.5 | Producto/backend | Cierre y notificación final | Conservar contrato documentado y escenarios negativos |
| US-01.3-D01 | ¿Qué contrato aprobado permitirá crear trabajo y asignarlo atómicamente? La API real KB-C11 requiere WorkItemId para Technician; ver [spec](../docs/sdd/epic-01/specs/US-01.3-spec.md). | Producto/backend | Diálogo de alta + asignación y aceptación de US-01.3/CA-01 y CA-03 | Adaptador local de asignación/reasignación de trabajos existentes y pruebas simuladas |

No se reabren decisiones históricas como DP-09 por defecto: discovery las describe como acordadas. Se solicita corroboración solo cuando falte evidencia necesaria para la tarea autorizada. Las afirmaciones temporales sobre licencias, vigencia de entornos o política de plataforma en los documentos requieren verificación en una futura tarea operativa; no se han revalidado aquí.
