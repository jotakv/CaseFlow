# SDD — `CF-LAW05-001`: Remediación Inmediata `LAW-05` en DEV (`US-05.5` / `ALAutomationFailureAlertSupport`)

- **Task ID:** `CF-LAW05-001`
- **Story / Gap:** `US-05.5` (`G-03` — hallazgo P0 en [G-03-drift-reconciliation.md](../evidences/G-03-drift-reconciliation.md))
- **Prioridad:** `P0` (Seguridad / Higiene `LAW-05`)
- **Rol asignado:** `application-engineer` → verificación `qa-engineer`
- **Entorno objetivo:** **DEV únicamente** (`LAW-11`, verificado por `OrganizationId` + `pac org who`; Producción prohibida)
- **Repositorios en alcance:** `CaseFlow` (evidencia y JSON saneado), `allsetic-power-automate-engine` (ejecución CLI `sanitize-export`), `allsetic` (`state.py`, `env_lock.py`, `gate_runner.py`)
- **Autorización requerida (`LAW-10`):** autorización explícita de escritura acotada sobre el flujo `ALAutomationFailureAlertSupport` (`a1f5f1f6-a799-46bf-9098-4c460f4c3c2a`) en DEV.

---

## 1. Objetivo y Causa Raíz Observada

La definición de la variable de entorno `al_SupportNotificationEmail` (`environmentvariabledefinition.xml`) está limpia (sin `<defaultvalue>`), pero el `clientdata` del flujo `ALAutomationFailureAlertSupport` en DEV (`CaseFlow 1.0.0.12`) guarda un correo literal en:

```text
properties.definition.parameters["AL Support Notification Email (al_SupportNotificationEmail)"].defaultValue
```

El objetivo es limpiar ese `defaultValue` a `""`, asegurar que DEV resuelve el buzón exclusivamente desde el **Current Value** (`environmentvariablevalue`) de `al_SupportNotificationEmail` (fuera de la solución, `ValueInSolution=False`), re-exportar en modo solo lectura y cerrar **8/8 flujos** de EPIC 05 con `sanitize-export` en verde (`exit 0`).

---

## 2. Alcance y Archivos Afectados

- **En DEV (escritura acotada y reversible):**
  - Variable de entorno `al_SupportNotificationEmail`: verificar que dispone de `environmentvariablevalue` (Current Value) en DEV y que `defaultvalue` en la definición sigue vacío.
  - Flujo `ALAutomationFailureAlertSupport` (`a1f5f1f6-a799-46bf-9098-4c460f4c3c2a`): limpiar únicamente `parameters["AL Support Notification Email (al_SupportNotificationEmail)"].defaultValue` → `""` preservando `metadata.schemaName`, `type`, triggers, acciones, `retryPolicy` y estado de activación.
- **En local (`CaseFlow`):**
  - `contracts/power-automate/sanitized/ALAutomationFailureAlertSupport.json` *(nuevo, 8.º flujo saneado)*
  - `docs/sdd/epic-05/evidences/G-03-drift-reconciliation.md` *(cerrar hallazgo P0)*
  - `scripts/refresh_indexes.py`, `knowledge/TRACEABILITY.md`, `knowledge/CURRENT_STATE.md`
- **Intocables:** `templates/us-05-*.json` (SHA-256 congelados en `knowledge/audit/source-baseline.json`).

---

## 3. Diseño Paso a Paso

1. **Preflight y Lock (`LAW-09`, `LAW-11`):** inicializar `CF-LAW05-001` via `state.py init`, adquirir lock `env_lock.py acquire --env dev --task-id CF-LAW05-001`, y verificar `OrganizationId` + `Friendly Name: DEV` (`pac org who`).
2. **Verificación previa y backup en scratch (fuera de Git):** leer `workflows(a1f5f1f6-a799-46bf-9098-4c460f4c3c2a)` y `environmentvariabledefinitions` (`al_SupportNotificationEmail`). Si no existe `environmentvariablevalue` en DEV, crearlo antes de limpiar el `defaultValue` del flujo para evitar regresiones.
3. **Remediación quirúrgica en DEV:** `PATCH` de `clientdata` dejando `defaultValue = ""` en el parámetro `AL Support Notification Email (al_SupportNotificationEmail)` (preservando el binding `@trim(parameters('AL Support Notification Email (al_SupportNotificationEmail)'))` en `Send_Support_Failure_Alert_Email` y `retryPolicy: { "type": "none" }`).
4. **Re-lectura y verificación en DEV:** confirmar `defaultValue == ""`, `0` correos literales en `clientdata` y preservación de `statecode`/`statuscode`.
5. **Re-exportación y Saneado (`FAC-014`):** ejecutar `pac solution export --name CaseFlow --managed false` hacia `<scratch>/`, desempaquetar y correr `allsetic-power-automate-engine sanitize-export` generando `contracts/power-automate/sanitized/ALAutomationFailureAlertSupport.json` (`exit 0`).
6. **Cierre documental y liberación del lock:** liberar `env_lock.py`, actualizar `G-03-drift-reconciliation.md`, `refresh_indexes.py`, `CURRENT_STATE.md` y regenerar `TRACEABILITY.md`.

---

## 4. Comandos de Verificación

```powershell
python factory/orchestrator/gate_runner.py --project caseflow --offline --gate G-01,G-02,G-03,G-04,G-05,G-06,G-07
python -X utf8 scripts/refresh_indexes.py --check
python -X utf8 scripts/validate_knowledge.py
python factory/orchestrator/env_lock.py status --json
```

---

## 5. Criterios de Aceptación

- [ ] `ALAutomationFailureAlertSupport` en DEV tiene `defaultValue == ""` en `AL Support Notification Email (al_SupportNotificationEmail)`.
- [ ] `al_SupportNotificationEmail` dispone de Current Value (`environmentvariablevalue`) en DEV y `defaultvalue` vacío en la definición.
- [ ] `sanitize-export` devuelve **`exit 0`** sobre los **8/8 flujos** exportados de DEV `CaseFlow`.
- [ ] `contracts/power-automate/sanitized/ALAutomationFailureAlertSupport.json` es JSON válido con `0` correos literales, `0` URLs `dynamics.com`, `0` GUIDs y `0` secretos (`G-07 PASS`).
- [ ] `validate_knowledge.py`, `refresh_indexes.py --check` y `G-01`..`G-07` pasan con `exit 0`; `env_lock.py` tiene `0` locks activos.

---

## 6. Fuera de Alcance

- Ejecutar `allsetic-power-automate-engine apply` sobre los otros 7 flujos o editar `templates/us-05-*.json`.
