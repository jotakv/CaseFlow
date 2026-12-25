# SDD — `CF-US011-E2E-001`: Pruebas Interactivas Multi-Rol en Navegador de `CaseFlow Back Office` (Playwright)

- **Task ID:** `CF-US011-E2E-001`
- **Historia / Criterios:** `US-01.1` (`CA-01`, `CA-02` 10/10 subgrids, `T-SEC-01`, `T-SEC-02`, `T-NEG-01`)
- **Prioridad:** `P0`
- **Roles asignados:** `qa-engineer` + `application-engineer`
- **Entorno objetivo:** **`DEV` únicamente** (`LAW-11`, verificado por `pac org who` + `OrganizationId`; Producción permanentemente prohibida)
- **Repositorios en alcance:** `CaseFlow` (harness Playwright, evidencia e índices), `allsetic` (estado `state.py`, lock `env_lock.py` y gates `G-01..G-07`)
- **Autorización requerida (`LAW-10`):** `DEV_READ_AUTHORIZED: true` + inicio de sesión interactivo humano Entra ID/MFA para las cuentas sintéticas (cero contraseñas ni tokens en prompts, scripts o Git). La única escritura intentada es la prueba negativa `T-SEC-02`, que **debe** ser rechazada con HTTP `403` por Dataverse.

---

## 1. Objetivo y Línea Base Actual

Esta especificación cierra la brecha pendiente tras el despliegue automatizado de `US-01.1`:

- **Ya verificado en DEV (Rungs 0–4 CLI/API):** según [US-01.1-evidence.md](../evidences/US-01.1-evidence.md), `al_caseflowbackoffice` está creada y publicada en la solución no administrada `CaseFlow` con `1` `appmodule`, `1` `sitemap`, `12` formularios `CaseFlow * Main`, `36` vistas `CaseFlow - *` (incluidas las `10` de subgrid), `2` entidades estándar (`contact`, `account`), `0` duplicados `(Copy)`, `4` roles `CaseFlow - *` (`Officer`, `Reviewer`, `Approver`, `Administrator`; `Technician` y `Portal & Integration` excluidos), `verify` `exit 0` (`56/56`), re-`plan` idempotente `0/0/0` y `al_InternalAppBaseUrl` actualizada fuera de `CaseFlow` (`in_caseflow_solution=false`).
- **Pendiente (objeto de esta SDD):** verificación interactiva real en navegador multi-identidad contra la interfaz Unified Interface de `CaseFlow Back Office`, siguiendo el diseño de [US-01.1-spec.md](US-01.1-spec.md), [US-01.1-mda-plan.md](../evidences/US-01.1-mda-plan.md) y [caseflow-mda.yaml](../../../../contracts/dataverse/caseflow-mda.yaml).

---

## 2. Decisión de Herramienta Playwright (Capacidades Locales Observadas)

| Opción | Disponibilidad local observada | Fortalezas | Limitaciones | Rol recomendado |
| --- | --- | --- | --- | --- |
| **`@playwright/test` / Node con `browser.newContext()` + `storageState` efímero** (escrito/ejecutado por **Claude Code CLI** o **OpenAI Codex CLI**) | Node.js disponible localmente; suite `CaseFlow` ya usa `node --test` | Aislamiento real entre **6 sesiones sintéticas** (cero contaminación de cookies/localStorage), aserciones deterministas de DOM/consola/red, reporte JSON reproducible y capturas recortadas/saneadas | Requiere instalación de dependencias dev aisladas en `tests/e2e-mda/` (o `npx`) y bootstrap interactivo `headed` para Entra ID/MFA | **Runner principal recomendado** para `CA-01`, `CA-02` (10/10 subgrids), `T-SEC-01` y `T-SEC-02` |
| **GitHub Copilot CLI + MCP `playwright`** (`power-platform-skills/model-apps`) | Preinstalado localmente (`launch-playwright-mcp.js` + `playwright-mcp-fullscreen.config.json`) | Integración inmediata con Maker Portal / App Designer y exploración visual guiada | Perfil de sesión único; menos determinista y más lento/propenso a fuga de cookies al rotar entre 6 roles en una misma pasada | **Carril complementario recomendado** para `T-NEG-01` (App Checker / Solution Checker) y spot-check visual |
| **Antigravity `browser` subagent** | Disponible de serie | Ideal para pausas interactivas de login/MFA humano en ventana visible sin compartir credenciales con prompts | No pensado para ejecución masiva determinista de 6 contextos aislados con reporte JSON estructurado | **Fallback interactivo** para login/MFA o inspección puntual si el runner automatizado queda bloqueado por CAE/MFA |

---

## 3. Personas Sintéticas y Gobierno de Autenticación (`LAW-05`)

> **Regla absoluta:** nunca usar cuentas de clientes reales, nunca pasar contraseñas, tokens, cookies ni UPNs en prompts, variables de entorno versionadas, logs o reportes.

| Alias sintético | Roles en DEV | Propósito | Acceso esperado a `al_caseflowbackoffice` |
| --- | --- | --- | --- |
| `SYN_OFFICER` | `CaseFlow - Officer` + `Basic User` | `CA-01`, `CA-02`, `T-SEC-02` | **Permitido** (`Requests`, `Technical Work`; **sin** `Administration`) |
| `SYN_REVIEWER` | `CaseFlow - Reviewer` + `Basic User` | `CA-01`, `CA-02` | **Permitido** (`Requests` en ámbito, `Technical Work`; **sin** `Administration`) |
| `SYN_APPROVER` | `CaseFlow - Approver` + `Basic User` | `CA-01`, `CA-02` | **Permitido** (`Requests`, `Technical Work` lectura; **sin** `Administration`) |
| `SYN_ADMIN` | `CaseFlow - Administrator` + `Basic User` | `CA-01`, `CA-02` | **Permitido** (`Requests`, `Technical Work`, **`Administration`**) |
| `SYN_TECH` | `CaseFlow - Technician` + `Basic User` | `T-SEC-01` | **Denegado** (excluido por `US-01.1-D01` / `ADR-004`) |
| `SYN_BASIC_ONLY` | `Basic User` (sin roles `CaseFlow - *`) | `T-SEC-01` | **Denegado** (invisible en launcher y rechazo por URL directa) |

### Protocolo de `storageState` efímero

1. Un script `auth-bootstrap.mjs` abre Chromium en modo `headed` por alias (`--persona SYN_OFFICER`, etc.) contra la URL de DEV obtenida en runtime (nunca impresa ni commiteada).
2. El operador humano completa el inicio de sesión Entra ID / MFA directamente en la ventana visible; **ningún CLI ni LLM ve credenciales**.
3. Cada sesión se guarda en un directorio efímero **fuera de todos los repositorios Git** (`<scratch>/playwright-auth/<ALIAS>.json`).
4. Al finalizar la ejecución (también en caso de fallo, bloque `finally`), el harness elimina por completo `<scratch>/playwright-auth/` y comprueba que no quedan archivos de sesión persistidos.

---

## 4. Alcance y Archivos Afectados (en ejecución futura)

- **`CaseFlow/tests/e2e-mda/` *(nuevo harness reutilizable, sin `.md` para no afectar `validate_knowledge.py`)*:**
  - `package.json` (`@playwright/test` como única dependencia dev; `.auth/`, `test-results/`, `playwright-report/` en `.gitignore`).
  - `playwright.config.mjs` (timeouts deterministas para Unified Interface, `trace: "off"` por defecto para evitar volcar cookies/tokens, capturas controladas).
  - `auth-bootstrap.mjs` (bootstrap interactivo `headed` hacia `<scratch>/playwright-auth/`).
  - `mda-multirole.spec.mjs` (pruebas `CA-01`, `CA-02`, `T-SEC-01`, `T-SEC-02`, un `browser.newContext()` aislado por alias).
  - `sanitize-report.mjs` (elimina URLs `dynamics.com`, GUIDs, emails/UPNs y rutas locales absolutas del reporte JSON/resumen antes de persistir evidencia).
- **`CaseFlow/docs/sdd/epic-01/evidences/US-01.1-evidence.md`:** anexar la sección *"Rung 4 — Verificación Interactiva Multi-Rol en Navegador"* con resultados reales (`PASS`/`FAIL`/`BLOCKED`) y resumen saneado.
- **`CaseFlow/scripts/refresh_indexes.py`, `CaseFlow/knowledge/CURRENT_STATE.md`, `CaseFlow/knowledge/TRACEABILITY.md`:** actualizar solo tras resultados reales y regenerar `TRACEABILITY.md` mediante script.
- **`allsetic/execution/tasks/CF-US011-E2E-001.yaml` y `CF-US011-001.yaml`:** registrar transiciones `in_progress` → `awaiting_validation` → `completed` únicamente si todos los criterios requeridos pasan.
- **Intocables:** los 62 archivos congelados por SHA-256 en [source-baseline.json](../../../../knowledge/audit/source-baseline.json), `CaseFlow/templates/*.json` y cualquier entorno distinto de `DEV`.

---

## 5. Matriz Detallada de Pruebas Paso a Paso

### Pre-check (antes de abrir el navegador, bajo `env_lock.py`)
1. Adquirir lock: `python factory/orchestrator/env_lock.py acquire --env dev --task-id CF-US011-E2E-001 --provider antigravity --ttl 3600 --reason "Interactive multi-role Playwright E2E for US-01.1"`.
2. Confirmar con `pac org who` que el entorno activo es **`DEV`** (`LAW-11`).
3. Verificar en solo lectura (sin imprimir GUIDs ni UPNs) que:
   - Existen las 6 cuentas sintéticas con sus roles asignados; **si falta alguna**, marcar el criterio dependiente como **`BLOCKED`** de forma honesta (no simular ni reutilizar la cuenta admin como sustituto de un rol operativo).
   - Existe al menos 1 registro sintético guardado en `al_request`, `al_workitem`, `al_workreport` y `al_informationrequest` para poder abrir sus formularios padre y verificar los **10/10 subgrids**.
4. Leer la URL de la MDA desde `al_InternalAppBaseUrl` en memoria (sin imprimirla en consola ni escribirla en archivos del repo).

### Casos de prueba

| Test ID | Persona(s) | Pasos en Playwright | Aserciones obligatorias | Evidencia saneada |
| --- | --- | --- | --- | --- |
| **`US-01.1/CA-01`** | `SYN_OFFICER`, `SYN_REVIEWER`, `SYN_APPROVER`, `SYN_ADMIN` | Abrir `{APP_URL}` en 4 `browser.newContext()` independientes y esperar carga de Unified Interface (`[role="main"]` + selector de áreas). | `0` errores `pageerror` no capturados; `0` diálogos de error de permisos/metadatos sobre `contact`, `account`, `systemuser` o `team`; `0` respuestas HTTP `>= 500` ni `403` del shell de la app. | Tabla PASS/FAIL por rol + resumen de consola/red sin URLs ni GUIDs. |
| **`US-01.1/CA-02`** | `SYN_OFFICER`, `SYN_REVIEWER`, `SYN_APPROVER`, `SYN_ADMIN` | Verificar áreas visibles en el selector de Sitemap; recorrer vistas representativas de las `36` vinculadas (incl. bandejas de `al_request`, `al_workitem`, `al_resolution` y config para admin); abrir registros guardados de `CaseFlow Request Main`, `CaseFlow Work Item Main`, `CaseFlow Work Report Main` y `CaseFlow Information Request Main`. | `Requests` y `Technical Work` presentes; **`Administration`** (`Request Types`, `Assignment Rules`) visible **solo** para `SYN_ADMIN`. **10/10 subgrids** montados sin errores FetchXML ni *"missing view"*: `sg_request_assignments`, `sg_request_workitems`, `sg_request_inforequests`, `sg_request_resolutions`, `sg_request_statushistory`, `sg_request_communications`, `sg_workitem_assignments`, `sg_workitem_reports`, `sg_workreport_reviews`, `sg_inforequest_responses`. | Matriz 10/10 subgrids + áreas por rol + capturas recortadas (sin barra de URL ni perfil/email). |
| **`US-01.1/T-SEC-01`** | `SYN_BASIC_ONLY`, `SYN_TECH` | Abrir el selector de aplicaciones de Power Apps (no debe listar `CaseFlow Back Office`) y navegar directamente a `{APP_URL}`. | App **ausente** en el launcher; acceso directo denegado por Dataverse (`0` registros de `al_request` / `CaseFlow` expuestos en DOM o respuestas `200` de API). | Estado de denegación + conteo `0` de registros expuestos por alias. |
| **`US-01.1/T-SEC-02`** | `SYN_OFFICER` | (a) Comprobar ausencia de `Administration` en el Sitemap; (b) intentar navegación directa a listas `al_requesttype` y `al_assignmentrule`; (c) ejecutar un `POST` negativo controlado desde el propio contexto autenticado (`/api/data/v9.2/al_requesttypes` con payload sintético). | `Administration` **no visible**; el `POST` devuelve **HTTP `403`** (`prvCreateal_requesttype` denegado en servidor) y el conteo de registros `al_requesttype` no varía (`0` registros creados). | Estado de navegación + código HTTP `403` + verificación `delta=0`. |
| **`US-01.1/T-NEG-01`** | Maker / CLI | Ejecutar App Checker sobre `CaseFlow Back Office` (vía **Copilot CLI + MCP `playwright`** en Maker Portal) y/o validación read-only de dependencias (`ValidateApp`). | `0` errores de referencias rotas o dependencias faltantes hacia tablas no provisionadas (`al_licensedetails`, `al_documentrecord`, `al_automationoperation`, `al_workitemhistory`, `al_workitemtype`). | Resumen saneado de App Checker (`errors=0`, `brokenRefs=0`). |

### Limpieza y sanitización obligatorias (`finally`)
1. Ejecutar `sanitize-report.mjs` y comprobar con regex `0` URLs `dynamics.com`, `0` GUIDs, `0` emails/UPNs y `0` rutas absolutas locales en el JSON/Markdown final.
2. Borrar `<scratch>/playwright-auth/` y cualquier captura sin recortar.
3. Liberar lock: `python factory/orchestrator/env_lock.py release --env dev --task-id CF-US011-E2E-001`.

---

## 6. Comandos de Verificación y Criterios de Aceptación

```powershell
# CaseFlow
python -X utf8 scripts/refresh_indexes.py --check
python -X utf8 scripts/validate_knowledge.py
python -X utf8 scripts/extract_excel.py --check
node --test apps/mda-webresources/tests/*.test.js

# allsetic
python factory/orchestrator/workspace.py check
python factory/orchestrator/gate_runner.py --project caseflow --offline --gate G-01,G-02,G-03,G-04,G-05,G-06,G-07
python factory/orchestrator/env_lock.py status --json
```

### Criterios de aceptación (`CF-US011-E2E-001`)
- [ ] **`US-01.1/CA-01`:** 4/4 roles autorizados (`Officer`, `Reviewer`, `Approver`, `Administrator`) abren `CaseFlow Back Office` con `0` errores de script/permisos/metadatos.
- [ ] **`US-01.1/CA-02`:** áreas y vistas coinciden con el Sitemap (`Administration` solo admin) y **10/10 subgrids** renderizan sin errores FetchXML.
- [ ] **`US-01.1/T-SEC-01`:** `SYN_BASIC_ONLY` y `SYN_TECH` no ven la app ni acceden por URL directa.
- [ ] **`US-01.1/T-SEC-02`:** `SYN_OFFICER` no ve `Administration` y su `POST` negativo a `al_requesttypes` devuelve HTTP `403` (`delta=0`).
- [ ] **`US-01.1/T-NEG-01`:** App Checker / validación de dependencias reporta `0` errores y `0` referencias a tablas no provisionadas.
- [ ] **Higiene (`LAW-05` / `G-07`):** `0` secretos, correos, UPNs, URLs de entorno, GUIDs privados ni rutas absolutas en archivos versionados; `<scratch>/playwright-auth/` eliminado y `env_lock.py status --json` con `active_count: 0`.
- [ ] **Honestidad (`LAW-09`):** si alguna cuenta sintética no existe o falla MFA, el criterio queda explícitamente en **`BLOCKED`**, nunca marcado `PASS`.

---

## 7. Fuera de Alcance

- No ejecutar `git commit` ni `git push` sin autorización explícita en la sesión de ejecución.
- No probar comandos de Command Bar ni lógica de negocio de `US-01.2`–`US-01.6` (dependen de `caseflow-plugins` Fase B).
- No crear ni modificar datos reales de negocio ni tocar entornos `TEST`, `UAT` o `PROD`.
- No persistir credenciales, cookies, archivos `.auth` ni trazas crudas de Playwright en ningún repositorio Git.
