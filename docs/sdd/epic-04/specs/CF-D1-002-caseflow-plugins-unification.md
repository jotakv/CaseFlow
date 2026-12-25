# SDD — `CF-D1-002`: Unificación de `C:\repo\CaseFlow.Plugins` (DEV real `US-04.3`) + `C:\repo\caseflow-plugins` (`US-04.1`/`04.2`/`04.6`)

- **Task ID:** `CF-D1-002`
- **Stories / Gaps:** `US-04.1`, `US-04.2`, `US-04.3`, `US-04.6` (`D-1`, `G-01`, `G-02`, `G-15`)
- **Prioridad:** `P0` (Ruta crítica hacia EPIC 01, 02, 03 y 07)
- **Rol asignado:** `dataverse-engineer` → verificación `qa-engineer`
- **Repositorios en alcance:** `caseflow-plugins` (repositorio Git canónico registrado como `plugins` en `allsetic`), lectura desde `CaseFlow.Plugins` (origen real de DEV, sin borrar), `CaseFlow` (índices/evidencias), `allsetic` (`state.py`, `gate_runner.py`)
- **Prerrequisito humano para Fase B (DEV):** localizar la clave privada original **`CaseFlow.Plugins.snk`** correspondiente a `PublicKeyToken=7721c60528b681d1` (almacenada fuera de Git; jamás commitear `.snk`).

---

## 1. Objetivo y Diagnóstico

Coexisten dos carpetas locales:
1. **`CaseFlow.Plugins` (sin Git):** código **real subido y probado en DEV** para `US-04.3` (`AssignCaseWork.cs`, `PluginBase.cs`, `CaseFlow.Plugins.csproj` en `net462`, ensamblado clásico único sin DLLs dependientes, firmado con `CaseFlow.Plugins.snk` → `PublicKeyToken=7721c60528b681d1`).
2. **`caseflow-plugins` (repo Git `3a14773`, registrado en `allsetic`):** núcleo de dominio puro `net10.0` + **127/127 tests xUnit** para `US-04.1` (`al_TransitionRequestStatus`), `US-04.2` (validaciones create/update) y `US-04.6` (`al_statushistory` atómico).

El objetivo es **unificar ambos en `caseflow-plugins`** conservando intacto `AssignCaseWork.cs` (`US-04.3`), compilando una única DLL clásica `net462` para Dataverse Sandbox y manteniendo el núcleo multi-target `net462;net10.0` probado 100% offline.

---

## 2. Arquitectura Objetivo (`caseflow-plugins`)

- `src/CaseFlow.Plugins.Domain/` (`TargetFrameworks`: `net462;net10.0`, lógica pura sin `IPlugin`, incluye `ErrorCategoryMapper.ToDataversePrefix` → `CASEFLOW_CONTRACT` / `CASEFLOW_FUNCTIONAL` / `CASEFLOW_CONFLICT`).
- `src/CaseFlow.Plugins/` (`TargetFramework`: `net462`, ensamblado clásico único que compila `..\CaseFlow.Plugins.Domain\**\*.cs` directamente para evitar dependencias externas / ILMerge):
  - `PluginBase.cs` *(verbatim desde `CaseFlow.Plugins`)*
  - `AssignCaseWork.cs` *(verbatim desde `CaseFlow.Plugins`, cero regresión DEV `US-04.3`)*
  - `TransitionRequestStatus.cs` *(nuevo `IPlugin` para `al_TransitionRequestStatus`, `US-04.1` + `US-04.6`)*
  - `ValidateRequest.cs` *(nuevo `IPlugin` PreOperation `Create`/`Update` en `al_request`, `US-04.2`)*
- `scripts/register_plugins.py` *(stdlib-only, `--check-token`, `--dry-run`, soporte para `ExecutePrivilegeName` en `al_AssignCaseWork`)*
- `tests/CaseFlow.Plugins.Tests/` (`net10.0`, xUnit, `127+` tests)

---

## 3. Fases de Ejecución

### Fase A — Unificación Local y Verificación Offline (Autorizada)
1. Asegurar `*.snk` y `test_ids_*.json` en `.gitignore`.
2. Multi-target `CaseFlow.Plugins.Domain` a `net462;net10.0` (`IsExternalInit` polyfill `#if NETFRAMEWORK` si aplica).
3. Añadir `ErrorCategoryMapper.ToDataversePrefix(string code)` en `DomainErrors.cs` alineando `CF_ERR_*` con los prefijos `CASEFLOW_*` que consumen `AssignCaseWork.cs` y los flujos EPIC 05.
4. Crear `src/CaseFlow.Plugins/CaseFlow.Plugins.csproj` (`net462`, `SignAssembly` condicionado a `Exists('CaseFlow.Plugins.snk')`, `PublicKeyToken=7721c60528b681d1` obligatorio antes de DEV).
5. Copiar `PluginBase.cs` y `AssignCaseWork.cs` verbatim desde `CaseFlow.Plugins`.
6. Implementar `TransitionRequestStatus.cs` (`US-04.1` + `US-04.6`) y `ValidateRequest.cs` (`US-04.2`).
7. Crear `scripts/register_plugins.py` y actualizar `CaseFlow.Plugins.slnx`, `README.md` y tests xUnit.
8. Actualizar `CaseFlow/knowledge/CONFLICTS.md` / `CURRENT_STATE.md` / `TRACEABILITY.md` documentando que el contrato real DEV de `al_AssignCaseWork` prevalece sobre el borrador histórico de Gate 0.

### Fase B — Despliegue en DEV (Pendiente de `CaseFlow.Plugins.snk` y autorización DEV)
1. Verificar `PublicKeyToken=7721c60528b681d1` con `CaseFlow.Plugins.snk` privado (**fail-closed** si falta o no coincide).
2. Adquirir `env_lock.py --env dev` y confirmar `pac org who` == `DEV`.
3. Actualizar `CaseFlow.Plugins.dll` preservando `PluginTypeId` de `AssignCaseWork`, asignar `ExecutePrivilegeName` en `al_AssignCaseWork` (`G-15`), registrar `al_TransitionRequestStatus` y steps `ValidateRequest`.
4. Ejecutar pruebas Rung 4 (regresión `US-04.3`, `US-04.1`+`US-04.6`, bloqueo `US-04.2`), liberar lock, y retirar la copia no-Git `CaseFlow.Plugins` una vez confirmada paridad.

---

## 4. Comandos de Verificación (Fase A)

```powershell
dotnet build CaseFlow.Plugins.slnx -c Release
dotnet test tests/CaseFlow.Plugins.Tests/CaseFlow.Plugins.Tests.csproj -c Release
python factory/orchestrator/workspace.py check
python factory/orchestrator/gate_runner.py --project caseflow --offline --gate G-01,G-02,G-03,G-04,G-05,G-06,G-07
```

---

## 5. Criterios de Aceptación (Fase A)

- [ ] `PluginBase.cs` y `AssignCaseWork.cs` están preservados verbatim dentro de `caseflow-plugins/src/CaseFlow.Plugins/`.
- [ ] `CaseFlow.Plugins.csproj` (`net462`, ensamblado único) y `CaseFlow.Plugins.Domain` (`net462;net10.0`) compilan con `0` errores.
- [ ] `127+` tests xUnit pasan offline (`0` fallos).
- [ ] `G-01`..`G-07` pasan con `exit 0` y `0` fugas de `.snk` o secretos (`G-07`).
- [ ] `register_plugins.py --check-token` falla en cerrado si falta el token esperado `7721c60528b681d1`.
