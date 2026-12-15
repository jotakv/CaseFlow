# Arquitectura del producto y herramientas

Estado: resumen del diseño y de contratos documentados. No certifica capacidades de plataforma vigentes ni despliegues. Fuentes: [especificación v2](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), secciones 3, 9, 12, 17 y 18; [backlog V1.1](../docs/CaseFlow_Product_Backlog_V1.1.md), sección 8.

| Capa | Responsabilidad y frontera |
|---|---|
| Power Pages | Identidad externa y acceso a expedientes propios; permisos por relación con Contact |
| Model-driven App | Gestión administrativa basada en registros, vistas y acciones autorizadas |
| Canvas App | Trabajo técnico y experiencia móvil; tecnología y offline requieren decisión registrada |
| Dataverse | Persistencia común, relaciones, privilegios e historial |
| Plugins / Custom APIs | Autorización e invariantes transaccionales: estados, asignaciones, versiones y resolución |
| Power Automate | Efectos asíncronos, notificaciones, orquestación y recuperación |

ADR-007 y el backlog exigen que los flujos invoquen operaciones controladas cuando corresponda. Power Fx, JavaScript o filtros visuales no sustituyen la seguridad del servidor. La entrada desde portal y offline debe acordarse; no se presupone invocación directa de Custom API ni ejecución offline de APIs.

## Herramientas de ingeniería separadas

| Ámbito | Fuente presente | Lo que falta aquí |
|---|---|---|
| Motor Dataverse `allsetic-dataverse-engine` | [Informe de modelo](../docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md), informes de seguridad, UI y variables | Código .NET, YAML y tests del motor |
| Motor Power Automate `allsetic-power-automate-engine` | [Arquitectura del motor](../docs/ARCHITECTURE.md), [esquema documentado](../docs/FLOW_SCHEMA_SPECIFICATION.md), kit EPIC 05 y plantillas JSON | CLI, proyectos, perfiles C#, contratos embebidos, YAML y xUnit |
| Este repositorio | Conocimiento, especificaciones y seis plantillas JSON | No constituye una solución exportada ni una aplicación ejecutable |

La guía `docs/ARCHITECTURE.md` describe el motor de flujos, no toda la arquitectura de CaseFlow. Sus límites de confianza, ETags, planificación y validación se mantienen como documentación de la herramienta externa.

## ALM y contratos

La especificación propone `CaseFlow_Core` y posible modularización posterior; los informes describen una solución `CaseFlow`. No se renombra nada: [KB-C08](CONFLICTS.md#kb-c08). La identidad del entorno y las autorizaciones deben verificarse en una tarea externa expresamente autorizada.

Los contratos detallados de EPIC 04 consumidos por EPIC 05 están en [discovery](../docs/sdd/epic-05/specs/00-discovery-baseline.md), sección 3. Su estado reportado es acordado y pendiente de despliegue en esa fuente. Mantener el contrato no demuestra que la operación exista en DEV.
