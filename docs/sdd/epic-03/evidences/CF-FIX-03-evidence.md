# Evidencia de Ejecución — `CF-FIX-03` Fase A + B (`caseflow3-portal` en `DEV`)

- **Fecha (UTC):** `2026-12-28`
- **Tarea Factory:** `CF-FIX-03` (`allsetic/execution/tasks/CF-FIX-03.yaml`)
- **Historias / Hallazgos:** `US-03.2`, `US-03.3` · `F-14`
- **Entorno verificado:** `DEV` (sitio Power Pages `CaseFlow 3`, visibilidad privada)
- **Privacidad (`LAW-05`):** cero URLs de entorno, GUIDs reales, correos/UPNs, tokens o rutas absolutas locales.

---

## 1. Fase A — Portado al Código Fuente y Alineación Offline

Ejecutada mediante **Claude Code CLI** en 2 carriles disjuntos (`op-01`, `op-02`) con verificación QA independiente (`op-03`):

- **`caseflow3-portal`:** 17 archivos modificados y 2 nuevos (`ProgressBar.tsx`, `loadingTracker.ts`).
  - `<html lang="en">`, spinner de arranque `.cf-boot` (estático bajo `prefers-reduced-motion`), fechas `en-GB`, `75/75` cadenas visibles en inglés (`0` textos visibles en español) y rutas en español preservadas (`/nueva-solicitud`, `/mis-solicitudes`, `/solicitudes/:id`).
  - Capa UX nativa completa en `theme.css` (cabecera sticky `.is-scrolled` con blur, animaciones, spinners en `.button:disabled` y `.panel[role=status]`, hover de filas y foco en alto contraste).
  - Barra de progreso superior accesible (`role="progressbar"`, retraso `120 ms`) con rastreador nativo sin monkey-patch de `window.fetch`.
  - `createDraft()` excluye `al_sourcechannel`; `Webapi-al_request-fields.sitesetting.yml` alineado con `portal-security-policy.yaml` (`G-06` `0` violaciones).
  - `npm run build` (`tsc -b && vite build`) → **`PASS` (`exit 0`, `1.24s`)**.
- **`CaseFlow` (`tests/e2e-portal/` y `US-03.2-03.3-test-spec.md`):**
  - `UNAVAILABLE_TEXT = "Request not available"`, `al_sourcechannel` añadido a `FORBIDDEN_WEBAPI_FIELDS`, `async function isAnonymousDenial` corregida con `await` explícito en ambos `.count()`, regex de estado vacío en inglés en `TC-09`, `0` archivos `.md` en `tests/e2e-portal/`.
  - `node --test tests/e2e-portal/tests/*.test.mjs` → **`8/8` PASS**.
  - `US-03.2-03.3-test-spec.md` actualizado a `v1.1.0` (`status: APPROVED`, `TC-01..TC-09` en `NOT_EXECUTED`).

---

## 2. Preflight Read-Only en `DEV` (Preservación de Cambios de María)

- Inspeccionados los `5/5` sitios Power Pages en `DEV` y los `127` componentes de `CaseFlow 3`: **`0` modificaciones posteriores a `2026-12-26T06:11:12Z`**.
- Comparación campo a campo frente a `caseflow3-portal`: **`100%` de las mejoras EN y UX de María preservadas**, `0` diferencias en `site-settings` no secretos ni en `table-permissions` (salvo el retiro intencional de `al_sourcechannel` de `Webapi/al_request/fields` y del cliente, ya cubierto server-side por `ValidateRequest` en `CF-FIX-04`).

---

## 3. Fase B — Despliegue Controlado en `DEV` (bajo `env_lock.py`)

| Paso | Resultado |
| --- | --- |
| Backup de rollback (`8` webfiles originales) | Guardado fuera de Git antes de subir |
| Verificación `ValidateRequest` (`Create` y `Update` PreOperation) | **Activo** (`statecode=0`, stage `20`, mode `0`) |
| `pac pages upload-code-site` (`dist/` → `CaseFlow 3`) | Completado; `Webapi/al_request/fields` actualizado en `DEV` (**`al_sourcechannel`, `al_requeststatus` y `al_submittedon` ausentes**) |
| Guardrail `LESSON-001` (`verify_portal_assets.py`) | Detectó stubs sin tipo (`powerpagecomponenttype` null-ref) en `index-BKn1KBeu.js` y `index-BuVFaywC.css`; remediado creando registros `powerpagecomponent` tipados (`type=3`) vinculados a `CaseFlow 3`, subiendo binarios y actualizando ambos `.webfile.yml` locales |
| Paridad byte a byte en Dataverse (`DEV` vs `dist/`) | **`index.html` (`1.124 B`)**, **`index-BKn1KBeu.js` (`281.231 B`)** e **`index-BuVFaywC.css` (`9.512 B`)** → **`exact=True`**; `Home` referencia los nuevos assets y `.cf-boot` (`0` refs al bundle antiguo) |
| Sellado server-side `al_sourcechannel` (`LAW-04`) | **PASS** — `# Portals-CaseFlow 3` `POST al_requests` sin `al_sourcechannel` → `201 Created`, persistido `120910000` (`Power Pages`), limpieza `0` residuales (`al_requests: 0`, `contacts: 0`) |
| Caché y verificación visual autenticada (`/_services/about` → Clear cache + Ctrl+F5) | **Confirmado OK por el usuario (`2026-12-28`)** — inglés sin textos ES, UX operativa y assets HTTP `200` |
| Bloqueo `env_lock.py` | **Liberado** (`active_count: 0`, `stale_count: 0`) |

---

## 4. Retiro de Parche y Alcance Pendiente Honesto (`LAW-09`)

- **Retirado:** `CaseFlow/apps/power-pages/` eliminado tras confirmar paridad en `DEV` con `caseflow3-portal`.
- **Pendiente separado (`P1`):** la ejecución interactiva Dual-Contact en navegador de **`TC-01..TC-09`** ([US-03.2-03.3-test-spec.md](../specs/US-03.2-03.3-test-spec.md)) sigue marcada **`NOT_EXECUTED`** hasta ejecutar la batería Playwright con cuentas ciudadanas sintéticas.
- **Pendiente Wave 2A (`KB-Q07`):** envío ciudadano `Draft → Submitted` desde el portal y vista pública de resolución (`US-03.5`).
