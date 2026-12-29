# CaseFlow Back Office — comandos de la Model-driven App

La app `al_caseflowbackoffice` (solución `CaseFlow`) ya tenía formularios, vistas y mapa del sitio, con todos los campos en solo lectura. Este documento describe lo que se le añadió el 25, 26 y 29-12-2026 (script de los botones, cinta, íconos y diálogo de decisión). Los scripts de formulario `al_caseflow_*.js` de esta misma carpeta son de otro trabajo y no se modificaron. **Todo texto que ve el usuario está en inglés:** etiquetas, descripciones, diálogos, confirmaciones y alertas. Evidencias: [comandos de la app (EPIC 01)](../../docs/sdd/epic-01/evidences/US-01.2-01.3-01.5-mda-commands-evidence.md) · [US-04.1](../../docs/sdd/epic-04/evidences/US-04.1-evidence.md) · [US-04.4/US-04.5 revisión y resolución](../../docs/sdd/epic-04/evidences/US-04.4-04.5-review-resolution-evidence.md).

**Regla de diseño:** la app nunca escribe `al_requeststatus` ni `ownerid`. Cada botón llama a una Custom API del servidor:

| Formulario | Botón | Visible cuando | Llama a |
|---|---|---|---|
| Solicitud | Submit | Draft | `al_TransitionRequestStatus` · `Submit` |
| Solicitud | Start Review | Assigned to Officer | `al_TransitionRequestStatus` · `StartReview` |
| Solicitud | Assign Officer | Submitted, Assigned to Officer, In Review, More Info Required | `al_AssignCaseWork` · Officer |
| Solicitud | Move to Final Decision | In Review | `al_TransitionRequestStatus` · `MoveToFinalDecision` |
| Solicitud | Approve | Pending Final Decision | `al_PublishResolution` · Approved (diálogo) |
| Solicitud | Reject | Pending Final Decision | `al_PublishResolution` · Rejected (diálogo) |
| Solicitud | Close Request | Approved, Rejected | `al_TransitionRequestStatus` · `Close` |
| Trabajo técnico | Assign Technician | trabajo Pending, Assigned o Returned | `al_AssignCaseWork` · Technician |
| Trabajo técnico | Assign Reviewer | trabajo guardado | `al_AssignCaseWork` · Reviewer |
| Informe técnico | Accept Report | informe Submitted y el usuario no es su autor | `al_ReviewWorkReport` · Accepted (diálogo) |
| Informe técnico | Return for Correction | informe Submitted y el usuario no es su autor | `al_ReviewWorkReport` · Returned (diálogo) |

Cada llamada envía `ActorChannel` = Model-driven App, lee el `RowVersion` de la solicitud justo antes y lo usa en la clave idempotente (`MDA|<acción>|<id>|<rowversion>`): un doble clic repite la misma clave y no duplica nada. Los errores `CASEFLOW_*` se muestran en una alerta con título legible.

**Diálogo de decisión** (29-12-2026): los cuatro botones nuevos abren `al_/dialogs/caseflow_decision.html` con `Xrm.Navigation.navigateTo` (`pageType: webresource`). Un diálogo HTML no puede devolver valores, así que el propio diálogo pide los textos, los valida y llama a la Custom API. En revisión pide Comments (y Return Reason al devolver). En resolución pide Reason, Public Message, Internal Notes y vigencia (Effective From/To). Claves idempotentes: `MDA|REVIEW|<informe>|<decisión>` y `MDA|RESOLVE|<solicitud>|<decisión>|<rowversion>`. Los errores se muestran dentro del diálogo; al terminar, el formulario se refresca. La segregación de funciones la aplica el servidor: el autor del informe no puede revisarlo ni aprobar la solicitud.

El formulario principal de **Trabajo técnico** tiene un `OnLoad` (`CaseFlow.Commands.onWorkItemLoad`). Al crear un trabajo, habilita nombre, solicitud, descripción, prioridad, requiere revisión, fecha límite y offline, y pone el estado en Pending, porque la columna no tiene valor por defecto. En registros existentes todo sigue en solo lectura.

## Archivos

| Archivo | Qué es |
|---|---|
| [`al_/scripts/caseflow_commands.js`](al_/scripts/caseflow_commands.js) | Web resource `al_/scripts/caseflow_commands.js` (JScript) |
| [`al_/dialogs/caseflow_decision.html`](al_/dialogs/caseflow_decision.html) | Web resource `al_/dialogs/caseflow_decision.html` (HTML): diálogo de revisión y resolución |
| [`tools/build_ribbon.py`](tools/build_ribbon.py) | Escribe los botones en el `RibbonDiffXml` de `al_request`, `al_workitem` y `al_workreport` de un `customizations.xml` exportado |
| [`tools/harness.js`](tools/harness.js), [`tools/run_commands_test.js`](tools/run_commands_test.js) | Prueba del script en Node con `Xrm` simulado y la Web API real (solo DEV) |

## Cómo se aplicó

1. Web resource creado o actualizado por Web API con la cabecera `MSCRM.SolutionUniqueName: CaseFlow`.
2. Cinta: una solución temporal con solo `al_request`, `al_workitem` y (desde el 29-12) `al_workreport` (sin subcomponentes) → exportar → `python3 tools/build_ribbon.py customizations.xml` → volver a comprimir → importar → `PublishXml`. Después se borró la solución temporal; los cambios quedan en las tablas, que pertenecen a `CaseFlow`.
3. Formulario de trabajo técnico: biblioteca y evento `OnLoad` añadidos al `formxml`, y publicado.
4. Subcuadrículas (26-12-2026): en los formularios principales de Request, Work Item, Work Report e Information Request, las 10 subcuadrículas repetían como etiqueta el título de su sección. Se ocultó la etiqueta de la celda (`showlabel="false"`) y se dejó el título de la sección, que es más descriptivo.

Una vez en DEV, todo viaja dentro de la solución `CaseFlow` (1.0.0.18 o posterior). No hace falta repetirlo en TEST/PROD.

## Probar el script (solo DEV)

Requiere datos sintéticos: una solicitud Draft con contacto, un trabajo Pending y US-05.1 encendido con una regla Officer para su tipo. `ids.json` lleva `me`, `R`, `W` y `contact`.

```bash
ORG="https://<org>.crm<N>.dynamics.com" TOKEN="$(az account get-access-token --resource "https://<org>.crm<N>.dynamics.com" --query accessToken -o tsv)" node apps/mda-webresources/tools/run_commands_test.js apps/mda-webresources/al_/scripts/caseflow_commands.js apps/mda-webresources/tools/ids.json
```

No sustituye la prueba manual en la app: no comprueba cómo se ven los botones.

## Nota de despliegue

Después de publicar cambios de cinta, la app puede seguir mostrando la versión anterior: el Command checker (`&ribbondebug=true`) no lista los botones nuevos, ni siquiera como ocultos. Se resuelve cerrando la app y recargando sin caché, o con **Regenerate ribbon metadata** del Command checker.

## Íconos

Cada botón usa un SVG propio publicado como web resource (`al_/icons/<nombre>.svg`, en [`al_/icons/`](al_/icons/)) y referenciado en `ModernImage`. Un nombre de ícono interno que la app no conoce (por ejemplo `Send`) se muestra como una pieza de rompecabezas, y una URL que no existe, como imagen rota.

**Tablas:** las 12 tablas `al_` del menú lateral tienen su ícono (`IconVectorName` = `al_/icons/table_<nombre>.svg`), que se ve en el menú, las vistas y los lookups. El mapa del sitio no fija íconos propios, así que hereda los de las tablas. Script: [`tools/set_table_icons.py`](tools/set_table_icons.py).

**Caché:** al cambiar los íconos, el navegador puede seguir mostrando los de la versión anterior de la cinta durante una recarga más, aunque las etiquetas ya se vean actualizadas. Hay que publicar los SVG **antes** de la cinta que los referencia y no borrar web resources de íconos que una versión anterior todavía usa.
