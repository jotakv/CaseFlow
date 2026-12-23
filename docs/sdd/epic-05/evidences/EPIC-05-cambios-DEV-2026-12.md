# EPIC 05 — Cambios en DEV y estado de evidencias (diciembre 2026)

> **Regla de privacidad:** sin credenciales, tokens, URLs o IDs privados del entorno ni correos personales reales.

## 1. Estado por historia

| Historia | Flujo | CA-01 | CA-02 | CA-03 | Estado en DEV | Evidencia |
|---|---|---|---|---|---|---|
| US-05.1 Asignación automática | `AL Request Submitted Auto Assign` | ✅ 2026-12-23 | ✅ 2026-12-23 | ✅ 2026-12-23 | Disabled | [US-05.1](US-05.1-evidence.md) |
| US-05.2 Notificar asignación técnica | `AL Tech Assignment Notify` | ✅ | ✅ | ✅ | Enabled | [US-05.2](US-05.2-evidence.md) |
| US-05.3 Notificar informe listo | `AL Work Report Submitted Notify Reviewer` | ✅ | ✅ | ✅ | Enabled | [US-05.3](US-05.3-evidence.md) |
| US-05.4 Notificar resolución | `AL Resolution Published Notify Applicant` | ✅ | ✅ | ✅ | Disabled | [US-05.4](US-05.4-evidence.md) |
| US-05.5 Errores e idempotencia | Los 8 + `AL Automation Failure Alert Support` | ✅ con observación | ✅ | 🟡 parcial | Alerta Enabled | [US-05.5](US-05.5-evidence.md) |
| Opcionales (fuera del backlog) | Officer, acuse y requerimiento | ✅ | ✅ (Officer sin probar) | ✅ | Disabled | [Opcionales](OPTIONAL-flows-evidence.md) |

**Desbloqueo de US-05.1:** hasta el 2026-12-18, US-05.1 no se podía activar porque la Custom API `al_AssignCaseWork` (US-04.3) no existía (`InvalidOpenApiFlow`). El 2026-12-23 se desarrolló y registró la Custom API ([evidencia EPIC 04](../../epic-04/evidences/US-04.3-evidence.md)). US-05.1 se activó, pasó CA-01 a CA-03 y se completaron las partes pendientes de US-05.5 (CA-01 y CA-02).

## 2. Versiones de la solución `CaseFlow`

| Versión | Fecha | Cambio |
|---|---|---|
| `1.0.0.5` | 2026-12-18 | Importación de US-05.4 y US-05.1, apagados |
| `1.0.0.6` | 2026-12-18 | Tres flujos opcionales nuevos, apagados |
| `1.0.0.7` | 2026-12-18 | Estándar de resiliencia US-05.5 en los cinco flujos nuevos: conflicto 409/412, código HTTP en el detalle, reintentos de lectura, reclamo que respeta `al_NotificationsEnabled`, actualización en lugar de duplicado |
| (directo) | 2026-12-18 | Disparador de los opcionales: `message 5 → 4` |
| `1.0.0.8` | 2026-12-23 | El mismo estándar en US-05.2, US-05.3 y la alerta. Clasificación de errores anidados en los 8 flujos |
| `1.0.0.9` | 2026-12-23 | US-05.3: registro de fallo cuando no había registro reclamado (en `1.0.0.8` no se podía activar: `al_requestid` es obligatorio) |
| `1.0.0.10` | 2026-12-23 | Los 8: código de error en el detalle cuando no hay llamada HTTP y mapeo a Contract |
| `1.0.0.11` | 2026-12-23 | **Custom API `al_AssignCaseWork` + ensamblado `CaseFlow.Plugins`** dentro de la solución. Los 8 flujos: mensaje del cuerpo HTTP y clasificación de los errores `CASEFLOW_*` |

Las importaciones se hicieron con `pac solution import --publish-changes`. Antes de cada cambio se exportó la solución publicada y se confirmó que los flujos coincidían con la copia local.

## 3. Pendientes

1. **Versionar en este repositorio:** JSON finales de los 8 flujos (`templates/` y `schemas/caseflow-epic05.yaml`), el generador de los opcionales y los scripts de parcheo. Hoy un `diff` del motor contra DEV mostraría diferencias, y un `apply` desde el repo pisaría estas correcciones.
2. **Actualizar las specs:**
   - US-05.1: contrato real de la API y transición de estado.
   - US-05.3: condición `al_summary` y registro de fallo.
   - US-05.5: claves §4.1, mapeo de categorías y aclaración sobre `message 4`.
   - Además, actualizar el runbook.
3. **Decisiones:**
   - Si se activan US-05.1, US-05.4 y los opcionales.
   - Si un fallo funcional debe terminar la ejecución en Failed.
   - Si los opcionales entran al backlog.
4. **Pruebas pendientes:**
   - US-05.5 CA-03 con un ciudadano autenticado (US-03.x).
   - Candidatos equipo con roles de seguridad.
   - Flujo real del portal (US-03.2), de informes (US-04.4) y de resolución (US-04.5).
   - Flow Checker de los 8 flujos.
5. **Revisión de Kevin** de la Custom API (US-04.3) y revisión cruzada que pide la Definition of Done.
