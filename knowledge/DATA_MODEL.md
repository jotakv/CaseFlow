# Modelo de datos

Estado: diseño y metadatos reportados, sin lectura remota en esta tarea. Fuentes: [especificación v2](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), sección 10; [informe de modelo](../docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md), secciones B–C; [discovery](../docs/sdd/epic-05/specs/00-discovery-baseline.md), sección 2.

## Nombres y propiedad

La especificación propone `cf_*`. El informe del 14-12 y discovery del 15-12 reportan publisher Allsetic, prefijo `al_` y OptionValuePrefix `12091`. Esto documenta una diferencia de diseño frente a metadatos históricos, no autoriza a sustituir prefijos mecánicamente. Véase [KB-C01](CONFLICTS.md#kb-c01).

| Tabla reportada | Propiedad reportada | Propósito |
|---|---|---|
| al_requesttype | OrganizationOwned | Catálogo de tipos |
| al_request | UserOwned | Solicitud y referencia |
| al_assignment | OrganizationOwned | Historial de asignación |
| al_workitem | UserOwned | Trabajo técnico |
| al_workreport | UserOwned | Informe versionado |
| al_review | OrganizationOwned | Revisión de informe |
| al_resolution | OrganizationOwned | Decisión administrativa |
| al_statushistory | OrganizationOwned | Historial funcional |
| al_informationrequest | UserOwned | Petición adicional |
| al_informationresponse | UserOwned | Respuesta del solicitante |
| al_communicationlog | OrganizationOwned | Intentos, resultados e idempotencia |
| al_assignmentrule | OrganizationOwned | Reglas de asignación |

El informe declara 12 tablas y 145 columnas personalizadas. Los campos, tipos, relaciones y claves completos se mantienen en el informe y la especificación, no se replican aquí. Contact, Account, System User y Team son referencias estándar del modelo. `al_licensedetails` sigue pendiente de negocio y no figura en esas 12 tablas reportadas.

## Integridad que debe conservarse

La referencia legible y el GUID de Request son distintos. La asignación mantiene historia; el cambio de responsable y el registro de asignación deben protegerse conjuntamente. Un informe enviado se versiona, y la comunicación necesita deduplicación y registro de intentos.

Discovery sección 6 reporta como cambios pendientes la clave `al_assign_key_unique`, dos opciones de evento y las columnas de publicación de Resolution. La spec US-05.2 depende de una clave activa de Communication Log. No debe inferirse que todos los cambios fueron aplicados porque exista una plantilla JSON.

El [informe de variables](../docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md), secciones 2–5, reporta `al_NotificationsEnabled` de tipo String con valores textuales `true`/`false`; no convertirla a Boolean por conveniencia. Valores específicos de entorno quedan fuera del conocimiento canónico.
