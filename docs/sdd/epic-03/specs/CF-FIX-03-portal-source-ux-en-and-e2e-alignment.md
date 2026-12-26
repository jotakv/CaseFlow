# SDD Fix — `CF-FIX-03`: Portado UX/EN a `caseflow3-portal`, Alineación `G-06` y `tests/e2e-portal/`

- **Task ID:** `CF-FIX-03`
- **Historias / Hallazgos:** `US-03.2`, `US-03.3` · `F-14` ([AUDIT-8004ce4-reconciliation.md](../../epic-04/evidences/AUDIT-8004ce4-reconciliation.md))
- **Prioridad:** `P0` (evita pérdida de cambios UX/EN en el próximo despliegue y habilita ejecución P1 live de `TC-01..TC-09`)
- **Dependencia crítica para Fase B (DEV):** [CF-FIX-04](../../epic-04/specs/CF-FIX-04-plugins-unification-and-security.md) Fase B (`ValidateRequest` activo en DEV sellando `al_sourcechannel = 120910000` server-side **antes** de retirar `al_sourcechannel` de `Webapi/al_request/fields` en DEV).
- **Rol asignado:** `application-engineer` → verificación independiente `qa-engineer`
- **Repositorios en alcance:** `caseflow3-portal` (`portal`), `CaseFlow` (`tests/e2e-portal/`, `docs/sdd/epic-03/specs/US-03.2-03.3-test-spec.md`, retiro final de `apps/power-pages/`), `allsetic` (`state.py`, `gate_runner.py`, `verify_portal_assets.py`)

---

## 1. Objetivo

Eliminar el drift entre el bundle compilado parcheado en DEV ([patch_portal_bundle.py](../../../../apps/power-pages/tools/patch_portal_bundle.py)) y el repositorio fuente `caseflow3-portal`, portando las 74 traducciones al inglés, el formato de fechas `en-GB`, `<html lang="en">` y la capa UX (manteniendo las rutas en español por compatibilidad); mantener estricto el contrato [portal-security-policy.yaml](../../../../contracts/power-pages/portal-security-policy.yaml) (`G-06`) moviendo la asignación de `al_sourcechannel` al plugin server-side de `US-04.2` ([CF-FIX-04](../../epic-04/specs/CF-FIX-04-plugins-unification-and-security.md)); actualizar `tests/e2e-portal/` y [US-03.2-03.3-test-spec.md](US-03.2-03.3-test-spec.md) al inglés incluyendo la corrección de `isAnonymousDenial` async; y retirar `CaseFlow/apps/power-pages/` una vez confirmada paridad en DEV.

---

## 2. Diseño Archivo por Archivo

### 2.1 `caseflow3-portal` (Fuente React/Vite + `.powerpages-site/`)

| Archivo | Cambio requerido |
| --- | --- |
| `index.html` | Cambiar `<html lang="es-ES">` → `<html lang="en">` y añadir spinner de arranque `.cf-boot` dentro de `#root` (respetando `prefers-reduced-motion`). |
| `src/main.tsx` | Alinear título/idioma inicial en inglés (`en`). |
| `src/components/DateTime.tsx` | Cambiar `Intl.DateTimeFormat("es-ES", ...)` → `Intl.DateTimeFormat("en-GB", ...)`. |
| `src/services/requestStatus.ts` | Traducir etiquetas públicas de estado (`"Borrador"` → `"Draft"`, `"Enviada"` → `"Submitted"`, `"En revisión"` → `"In review"`, `"Pendiente de tu información"` → `"Waiting for your information"`, `"En tramitación"` → `"In progress"`, `"Aprobada"` → `"Approved"`, `"Rechazada"` → `"Rejected"`, `"Cerrada"` → `"Closed"`). |
| `src/pages/{Home,NewRequest,MyRequests,RequestDetail,NotFound}.tsx` | Portar todas las traducciones inglesas exactas de [patch_portal_bundle.py](../../../../apps/power-pages/tools/patch_portal_bundle.py) (`"Solicitud no disponible"` → `"Request not available"`, `"Todavía no tienes solicitudes."` → `"You don't have any requests yet."`, `"Guardado como borrador"` → `"Saved as draft"`, etc.). **Mantener rutas en español** en `src/App.tsx` (`/nueva-solicitud`, `/mis-solicitudes`, `/solicitudes/:id`). |
| `src/components/{Layout,RequireAuth,LoadError,LoginButton,SavedNotice,PageTitle}.tsx` | Portar traducciones EN, clase `.is-scrolled` en cabecera sticky al hacer scroll, y barra de progreso superior accesible durante llamadas Web API / envío de `/Account/Login/`. |
| `src/theme.css` | Portar animaciones `cf-enter`, `cf-fade`, `cf-spin`, `cf-progress`, estados hover/focus, spinners en botones deshabilitados (conservando texto accesible) y bloque `@media (prefers-reduced-motion: reduce)`. |
| `src/services/webApi.ts` + `src/services/authService.ts` | Integrar notificación de carga activa para la barra de progreso (evitando monkey-patch global de `window.fetch`). |
| `src/services/requestService.ts` | **NO enviar `al_sourcechannel`** desde el cliente (`createDraft()` envía solo campos allowlisted: `al_name`, `al_description`, `al_requesttypeid@odata.bind` y `al_applicantcontactid@odata.bind` con permiso `Self`). |
| `.powerpages-site/site-settings/Webapi-al_request-fields.sitesetting.yml` | Mantener **sin** `al_sourcechannel`, `al_requeststatus` ni `al_submittedon` (100% alineado con `portal-security-policy.yaml` / `G-06`). |

### 2.2 `CaseFlow/tests/e2e-portal/` (`0` archivos `.md`) y `US-03.2-03.3-test-spec.md`

| Archivo | Cambio requerido |
| --- | --- |
| `tests/e2e-portal/sanitize-report.mjs` | Actualizar `UNAVAILABLE_TEXT` de `"Solicitud no disponible"` → `"Request not available"`. Confirmar que `FORBIDDEN_WEBAPI_FIELDS` incluye `al_requeststatus` y `al_submittedon` (añadir `al_sourcechannel` tras desplegar `US-04.2`). |
| `tests/e2e-portal/portal-isolation.spec.mjs` | 1) Corregir **`async function isAnonymousDenial(response, page)`** haciendo `await` explícito sobre ambos `.count()` (elimina falso positivo por Promise truthy en `TC-01`). 2) Actualizar regex de estado vacío en `TC-09` a `/you don['’]t have any requests yet|there are no requests|no requests/i`. 3) Mantener rutas en español (`/nueva-solicitud`, `/mis-solicitudes`, `/solicitudes/<id>`). 4) Ajustar `TC-03` para verificar que el cliente no envía `al_sourcechannel`. |
| `tests/e2e-portal/tests/portal-isolation.test.mjs` | Añadir tests unitarios offline para: `isAnonymousDenial` async (`true` solo cuando se cumple una condición real, `false` en página autenticada normal), `UNAVAILABLE_TEXT === "Request not available"`, cero `.md` y cero literales sensibles. |
| [US-03.2-03.3-test-spec.md](US-03.2-03.3-test-spec.md) | Actualizar textos esperados al inglés (`"Request not available"`, `"You don't have any requests yet."`), mantener rutas españolas como contrato y conservar `status: APPROVED` (`NOT_EXECUTED` en `TC-01..TC-09`) hasta la ejecución P1 live en DEV. |

### 2.3 Secuencia Segura de Transición para `al_sourcechannel` (`LAW-04`)

1. **Nunca** quitar `al_sourcechannel` de DEV `Webapi/al_request/fields` antes de que `ValidateRequest` (`CF-FIX-04` Fase B) esté activo y verificado en DEV (evita solicitudes nuevas con `al_sourcechannel = null`).
2. Una vez activo `ValidateRequest` en DEV:
   - Subir el nuevo build de `caseflow3-portal` (que ya no envía `al_sourcechannel` desde cliente).
   - Retirar `al_sourcechannel` de DEV `Webapi/al_request/fields` y limpiar caché (`/_services/about` → Clear cache).
   - Confirmar que una solicitud nueva desde el portal guarda `al_sourcechannel = 120910000` (stamp server-side) y que un `POST` negativo con `al_sourcechannel` forjado es rechazado o sobrescrito por servidor.

---

## 3. Fases de Ejecución

### Fase A — Portado Local y Verificación Offline (Sin DEV)
1. Portar cambios EN + UX en `caseflow3-portal` y verificar `npm run build` (`tsc -b && vite build`, `0` errores).
2. Actualizar `CaseFlow/tests/e2e-portal/` (`isAnonymousDenial` async + textos EN + tests unitarios) y `US-03.2-03.3-test-spec.md`.
3. Ejecutar verificaciones offline: `node --test`, `validate_knowledge.py`, `validate_test_spec.py` y `G-01..G-11` (`G-06` `0` violaciones).

### Fase B — Despliegue en DEV y Retiro del Parche (Stop Gate: `CF-FIX-04` Fase B + `DEV_WRITE_AUTHORIZED`)
1. Confirmar `pac org who` == `DEV` y `env_lock.py acquire --env dev`.
2. Desplegar `caseflow3-portal` (`pac pages upload-code-site`), verificar HTTP `200` en `/assets/*` mediante `factory/orchestrator/verify_portal_assets.py` (previene el incidente `LESSON-001` de `pac` 2.17.1).
3. Retirar `al_sourcechannel` de `Webapi/al_request/fields` en DEV y limpiar caché `/_services/about`.
4. Verificar `ux_smoke_test` / Playwright en vivo y retirar `CaseFlow/apps/power-pages/` cuando DEV == `caseflow3-portal`.
5. *(Opcional en el mismo ciclo o P1 separado)* Ejecutar `TC-01..TC-09` con `CITIZEN_A` y `CITIZEN_B` headed bootstrap + cleanup (`0` borradores residuales, `auth_exists=False`) para promover `US-03.2-03.3-test-spec.md` a `VERIFIED` con `US-03.2-03.3-e2e.evidence.json`.

---

## 4. Comandos de Verificación (Fase A)

```powershell
# caseflow3-portal
npm run build

# CaseFlow
node --test tests/e2e-portal/tests/*.test.mjs
python -X utf8 scripts/refresh_indexes.py --check
python -X utf8 scripts/validate_knowledge.py

# allsetic
python factory/orchestrator/validate_test_spec.py ../CaseFlow/docs/sdd/epic-03/specs/US-03.2-03.3-test-spec.md --json
python factory/orchestrator/gate_runner.py --project caseflow --offline --gate G-01,G-02,G-03,G-04,G-05,G-06,G-07,G-08,G-09,G-10,G-11
```

---

## 5. Criterios de Aceptación

- [ ] `caseflow3-portal` compila limpio (`npm run build` exit `0`), con `<html lang="en">`, `en-GB`, 0 cadenas visibles en español, rutas en español intactas, capa UX nativa con `prefers-reduced-motion` y `requestService.ts` sin enviar `al_sourcechannel`.
- [ ] `Webapi-al_request-fields.sitesetting.yml` alineado con `portal-security-policy.yaml` (`G-06` PASS, `0` violaciones).
- [ ] `tests/e2e-portal/` tiene `isAnonymousDenial` corregido (`async`/`await`), `UNAVAILABLE_TEXT = "Request not available"`, regex de vacío EN, `0` archivos `.md` y tests unitarios en verde.
- [ ] `US-03.2-03.3-test-spec.md` pasa `validate_test_spec.py` y `G-09`/`G-10` manteniendo estado honesto (`APPROVED` hasta ejecución live).
- [ ] En Fase B (solo tras `CF-FIX-04` Fase B + autorización DEV): `/assets/*` HTTP `200`, `al_sourcechannel = 120910000` estampado server-side, y `CaseFlow/apps/power-pages/` retirado.

---

## 6. Fuera de Alcance

- Traducción de rutas (`/nueva-solicitud`, `/mis-solicitudes`, `/solicitudes/:id`) — decisión de producto pendiente.
- Envío autónomo `Draft → Submitted` desde el portal (`KB-Q07`).
- Modificaciones a `caseflow-plugins` (cubiertas en [CF-FIX-04](../../epic-04/specs/CF-FIX-04-plugins-unification-and-security.md)).
