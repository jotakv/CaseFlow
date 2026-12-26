# Power Pages "CaseFlow 3" — cambios sobre el sitio compilado

El portal de solicitantes es un **sitio de código** (SPA en React + react-router, solución `CaseFlowPowerPage`). Su código fuente vive en el repo hermano `caseflow3-portal` (según la [evidencia de Demo 1](../../docs/sdd/epic-03/evidences/US-03.2-03.3-demo-evidence.md)), al que no se tuvo acceso en esta sesión. Por eso los cambios del 25 y 26-12-2026 se aplicaron sobre los archivos compilados publicados en DEV, con un script que se puede repetir.

Evidencia: [US-03.2 / US-03.3 — actualización del portal](../../docs/sdd/epic-03/evidences/US-03.2-03.3-portal-update-evidence.md).

> **Importante:** si alguien vuelve a publicar el sitio desde `caseflow3-portal` (`pac pages upload-code-site`), estos cambios se pierden. Hay que llevarlos a ese código (ver la tabla) y dejar de usar el script.

## Qué cambia

| Cambio | Dónde, en el código fuente | Por qué |
|---|---|---|
| Canal de origen: al crear una solicitud se envía `al_sourcechannel = 120910000` (Power Pages) | Llamada que crea `al_requests` (función de alta del formulario "New request") | `al_TransitionRequestStatus` · `Submit` exige `al_sourcechannel`; las solicitudes del portal quedaban sin canal |
| Site setting `Webapi/al_request/fields` incluye `al_sourcechannel` | Configuración del sitio (no es código) | Sin ese campo en la lista, la Web API del portal rechaza el alta |
| Todos los textos visibles en inglés (74), fechas `en-GB`, `<html lang="en">` | Textos de los componentes | Regla del proyecto: todo lo que ve el usuario va en inglés. Las rutas (`/mis-solicitudes`, `/nueva-solicitud`, `/solicitudes/:id`) **siguen en español** para no romper enlaces |
| Spinner de arranque dentro de `#root` (`index.html`) | `index.html` | Antes se veía la página en blanco mientras bajaba la app |
| Barra de progreso superior mientras hay llamadas `fetch` en curso (aparece a los 120 ms) | Capa al final del bundle (`/* CaseFlow UX layer */`) | Indicador de carga en todas las pantallas |
| Spinner en los mensajes de carga (`.panel[role=status]`) y en botones ocupados (`.button:disabled`: "Saving…", "Opening…") | CSS añadido al final de `index-*.css` | Antes eran textos fijos |
| Transición de entrada de cada página, cabecera fija con sombra al hacer scroll, estados hover/active/focus, `scrollbar-gutter: stable` | CSS añadido | Navegación más fluida |
| `prefers-reduced-motion`: sin animaciones salvo el giro de los spinners | CSS añadido | Accesibilidad |

## Cómo aplicarlo

Requisitos: Python 3.10+, Azure CLI con sesión en el tenant, `CASEFLOW_DATAVERSE_URL` apuntando al entorno. `<site_id>` es el `powerpagesiteid` del sitio y los nombres de archivo son los del build actual (cambian con cada compilación).

```bash
python3 -I apps/power-pages/tools/portal_webfiles.py download <site_id> portal_original index.html index-XXXX.js index-XXXX.css
python3 -I apps/power-pages/tools/patch_portal_bundle.py portal_original portal_patched
node apps/power-pages/tools/ux_smoke_test.js portal_patched shots
python3 -I apps/power-pages/tools/portal_webfiles.py upload <site_id> portal_patched index.html index-XXXX.js index-XXXX.css
```

1. **Guardar** `portal_original` fuera del repositorio: es la copia para volver atrás (se sube igual con `upload`).
2. El script se niega a trabajar sobre archivos ya modificados y falla si el bundle no tiene la forma esperada (sitio recompilado).
3. La prueba local abre el sitio en Chromium con un usuario simulado y respuestas de la Web API con demora, recorre inicio → lista → formulario → guardado → detalle, guarda capturas y falla si hay errores de página o textos visibles en español. Requiere Playwright.
4. Después de subir: entrar como administrador a `<url del portal>/_services/about` → **Clear cache**, y recargar con Ctrl+F5 (los archivos mantienen el nombre y el navegador puede servir la versión anterior).

## Archivos

| Archivo | Qué es |
|---|---|
| [`tools/patch_portal_bundle.py`](tools/patch_portal_bundle.py) | Aplica los cambios (canal, inglés, capa UX) a una copia del build original |
| [`tools/portal_webfiles.py`](tools/portal_webfiles.py) | Descarga o sube archivos web del sitio (`powerpagecomponent.filecontent`) y verifica lo subido |
| [`tools/ux_smoke_test.js`](tools/ux_smoke_test.js) | Prueba local con Playwright y datos simulados |
| [`tools/dv.py`](tools/dv.py) | Cliente mínimo de la Web API (mismo que el de los plugins) |
