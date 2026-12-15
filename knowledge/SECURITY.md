# Seguridad y límites de evidencia

Estado: requisitos y riesgos documentados; seguridad efectiva pendiente de verificación por identidad. Fuentes: [especificación v2](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), secciones 11, 15 y 19; [informe de roles](../docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md), secciones 2, 3 y 5; [informe UI](../docs/sdd/epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md), sección 1.

## Requisitos

- El ciudadano consulta únicamente expedientes propios y campos públicos. La URL directa debe respetar el mismo aislamiento.
- Roles Dataverse, Web Roles y Table Permissions son controles diferentes; ocultar un campo o filtrar una galería no impone autorización en servidor.
- Las notas internas, credenciales y trazas técnicas no se exponen en portal o correos ciudadanos.
- El técnico actúa sobre trabajos autorizados y no resuelve por defecto. El aprobador debe estar autorizado para la decisión.
- Los datos offline y los documentos mantienen el alcance mínimo y los permisos definidos.

## Estado reportado y brechas

El informe de roles declara seis roles, 181 privilegios y ausencia de Delete en tablas históricas. También documenta lectura Local del técnico en Request y Global en varias tablas OrganizationOwned. El [Excel extraído](extracted/CaseFlow_Plan_Siguientes_Pasos.md#hoja-3), filas 5 y 14, pide revisar propiedad y reducir accesos. Es una brecha por evaluar, no evidencia de explotación ni de aislamiento efectivo: [KB-C06](CONFLICTS.md#kb-c06).

Las pruebas con varias identidades siguen pendientes en el informe UI. Las consultas FetchXML con cero filas no demuestran que un usuario no pueda leer datos ajenos cuando existan registros.

## Evidencia necesaria para cerrar

US-07.1 debe cubrir accesos permitidos y denegados, dos contactos, roles internos distintos y acceso por API/URL además de interfaz. Cada resultado requiere actor sintético, operación, dato de prueba, esperado, observado y artefacto saneado. En esta tarea no se ejecutó esa validación.

No copies valores de configuraciones privadas en futuros handoffs. Los informes históricos se conservan; nuevos resúmenes usan nombres lógicos y referencias, sin reproducir IDs privados de entorno.
