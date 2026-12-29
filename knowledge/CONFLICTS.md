# Discrepancias y decisiones de reconciliación

Estado: hallazgos de lectura local del 15-12-2026. No se resuelven diferencias de negocio por fecha o intuición. Las fuentes permanecen intactas salvo las entradas README y ProductBacklog, cuyo contenido quedó preservado en sus fuentes canónicas.

<a id="kb-c01"></a>

## KB-C01 — Prefijo propuesto frente a reportado

Fuentes: [spec v2](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), introducción y sección 17.3 (`cf_*`); [informe de modelo](../docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md), sección A, y [discovery](../docs/sdd/epic-05/specs/00-discovery-baseline.md), sección 2 (`al_*`, `12091`).

Impacto: un reemplazo mecánico puede crear componentes incorrectos o duplicados. Discovery afirma que cerró la diferencia en DEV; esta tarea solo comprueba que existe esa afirmación. Pendiente: registrar el mapa de nombres y el entorno de validez en el contrato de cada incremento, con verificación remota cuando se autorice.

<a id="kb-c02"></a>

## KB-C02 — Offline condicional u obligatorio

Fuentes: [spec](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), ADR-009 y RF-29–32; [Excel](extracted/CaseFlow_Plan_Siguientes_Pasos.md#hoja-3), filas 27–31; [informe variables](../docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md), sección 6: extensión/condicional o fuera del MVP. [Backlog](../docs/CaseFlow_Product_Backlog_V1.1.md), sección 1 y US-02.5/6: offline obligatorio para demo.

Impacto: tecnología, licencias, capacidad y aceptación cambian. Pendiente: dueño de producto confirma el alcance de la siguiente entrega y se documenta la decisión sin modificar retroactivamente las fuentes históricas.

Decisión Wave 0 (2026-12-27, MVP): aprobado diferir el modo offline móvil (`US-02.5`, `US-02.6`, `US-07.3`) a Fase 2 conforme a `ADR-009`; la primera demo será 100% online. Véase [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

<a id="kb-c03"></a>

## KB-C03 — To Do, checklist y cierre reportado de US-05.2

Fuentes: [backlog](../docs/CaseFlow_Product_Backlog_V1.1.md), US-05.2: To Do; [kit EPIC 05](../docs/sdd/epic-05/README.md), sección 6: checkbox pendiente; [spec](../docs/sdd/epic-05/specs/US-05.2-spec.md), sección 1: activado/probado; [evidencia](../docs/sdd/epic-05/evidences/US-05.2-evidence.md), sección 2: prueba OK reportada y Run IDs CA-01–03 por anexar.

Impacto: cerrar una historia automáticamente ocultaría el nivel de prueba disponible. Pendiente: conciliar estados con evidencia por criterio; conservar la diferencia entre prueba funcional reportada y trazabilidad formal pendiente. La dependencia US-04.3 sigue marcada pendiente de despliegue en la propia spec.

Decisión Wave 0 (2026-12-27, MVP): `AL Tech Assignment Notify` está verificado como `Activated` en `DEV` (`2026-12-27`); el cierre formal se realizará registrando Run IDs frescos durante `US-07.2`. Véase [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

<a id="kb-c04"></a>

## KB-C04 — Dos presupuestos y unidades de trabajo

Fuentes: [Excel](extracted/CaseFlow_Plan_Siguientes_Pasos.md#hoja-1), D21/E21: 248 h / 285,2 h con 15%; [backlog](../docs/CaseFlow_Product_Backlog_V1.1.md), sección 5: 141 h / 169,2 h con 20%. El Excel tiene 30 actividades; el backlog 39 historias.

Impacto: no hay correspondencia 1:1 documentada y no se pueden sumar ambos presupuestos. Pendiente: acordar qué alcance y estimación rigen la siguiente entrega, incluyendo trabajo ya realizado y responsabilidades. La extracción no recalcula ni valida planificación.

Decisión Wave 0 (2026-12-27, MVP): el Backlog V1.1 (39 historias `US-*`) es la referencia oficial de alcance; el Excel consolidado se conserva únicamente como histórico. Véase [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

<a id="kb-c05"></a>

## KB-C05 — Variables y automatización: faltan frente a avance reportado

Fuentes: [Excel](extracted/CaseFlow_Plan_Siguientes_Pasos.md#hoja-2), filas 16–17: faltan; [informe variables](../docs/sdd/epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md), secciones 3–5: doce definiciones reportadas y valores pendientes; [evidencia US-05.2](../docs/sdd/epic-05/evidences/US-05.2-evidence.md), sección 1: un flujo reportado activo.

Impacto: repetir aprovisionamiento puede ser innecesario. Pendiente: actualizar el estado de planificación con evidencia de cada componente y entorno. No concluir que todas las conexiones y variables estén operativas por existir definiciones.

Decisión Wave 0 (2026-12-27, MVP): estado real verificado en `DEV` (`CaseFlow` `1.0.0.18`, `12` definiciones de variables, `4/5` flujos core activados y `US-05.4` en `Draft`, `al_TestNotificationOverrideEmail` pendiente de valor). Véase [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md) (`KB-Q04`).

<a id="kb-c06"></a>

## KB-C06 — Seguridad diseñada frente a privilegios reportados

Fuentes: [spec](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), RN-07/08/20/21 y sección 11; [informe de seguridad](../docs/sdd/epic-01/reports/CaseFlow_Security_Implementation_Report.md), sección 3; [Excel](extracted/CaseFlow_Plan_Siguientes_Pasos.md#hoja-3), filas 5 y 14.

Impacto: propiedad OrganizationOwned y lecturas Global/Local necesitan evaluación frente al aislamiento esperado. Pendiente: decisión de propiedad por tabla y pruebas con identidades distintas, sin recrear tablas automáticamente.

Decisión Wave 0 (2026-12-27, MVP): no recrear tablas `OrganizationOwned` en el MVP (aceptado temporalmente y documentado en `US-07.1`); evaluar ajuste de lectura `Basic (User)` para `CaseFlow - Technician` en `al_workitem`/`al_workreport`; prohibición estricta de exponer `al_resolution.al_internalnotes` en el portal (`US-03.5` + `US-07.1`). Véase [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

<a id="kb-c07"></a>

## KB-C07 — Informes del motor importados sin su código

Fuentes: [informe Round 1](../docs/ROUND_1_IMPLEMENTATION_REPORT.md), [foundation](../docs/sdd/epic-05/specs/01-engine-foundation-spec.md), [informe conexiones](../docs/CONNECTION_PROVISIONING_IMPLEMENTATION_REPORT.md); [baseline local](audit/source-baseline.json).

Impacto: 60, 82, 86 y 140 tests describen distintas revisiones del motor, no una suite local ni necesariamente un conflicto entre sí. Las rutas Services, schemas, tests y scripts de PowerShell referidas no están aquí. Pendiente: identificar repositorio y revisión antes de reproducir esos resultados. [Enlaces previos](audit/LEGACY_LINKS.md) separa faltantes de los enlaces nuevos válidos.

<a id="kb-c08"></a>

## KB-C08 — CaseFlow_Core frente a CaseFlow

Fuentes: [spec](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), sección 17.2: primera solución CaseFlow_Core; [informe modelo](../docs/sdd/epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md), sección A: CaseFlow no administrada.

Impacto: comandos y promoción ALM dependen del nombre real. Pendiente: documentar la adopción o evolución de la nomenclatura, sin renombrar solución ni asumir modularización ya realizada.

Decisión Wave 0 (2026-12-27, MVP): se confirma la solución no administrada real `CaseFlow` (`1.0.0.18` en `DEV`, prefijo `al_*`) como unidad de entrega actual; sin renombrar a `CaseFlow_Core`. Véase [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md) (`KB-Q04`).

<a id="kb-c09"></a>

## KB-C09 — Escritura directa o API transaccional

Fuentes: [Excel](extracted/CaseFlow_Plan_Siguientes_Pasos.md#hoja-3), fila 15: flujo crea Assignment; fila 25: Custom API o Power Automate para resolución. [Spec](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), ADR-007, y [backlog](../docs/CaseFlow_Product_Backlog_V1.1.md), sección 8, sitúan invariantes en servidor. [Discovery](../docs/sdd/epic-05/specs/00-discovery-baseline.md), sección 3, define APIs concretas.

Impacto: los enunciados amplios del Excel no deben convertirse en escrituras que eviten contratos. Pendiente: refinar esas actividades frente a los contratos acordados y registrar la correspondencia con historias.

<a id="kb-c10"></a>

## KB-C10 — Evidencia de retryPolicy frente al artefacto actual

Fuentes: [evidencia US-05.2](../docs/sdd/epic-05/evidences/US-05.2-evidence.md), sección 3: deuda de `runtimeConfiguration.retryPolicy`; [spec US-05.2](../docs/sdd/epic-05/specs/US-05.2-spec.md), sección 5, y [esquema del motor](../docs/FLOW_SCHEMA_SPECIFICATION.md): `inputs.retryPolicy`.

Impacto: puede tratarse de una corrección posterior no conciliada, no necesariamente de un defecto actual. La [plantilla local](../templates/us-05-2-notify-tech-assignment.json) se puede inspeccionar, pero el perfil C# está ausente. Pendiente: comparar rutas JSON y revisión del motor en la siguiente revisión documental antes de declarar cerrada la deuda.

<a id="kb-c11"></a>

## KB-C11 — Contrato `al_AssignCaseWork` (`US-04.3`): DEV real frente a borrador Gate 0

Fuentes: [discovery](../docs/sdd/epic-05/specs/00-discovery-baseline.md), sección 3 (`AssignmentKey` requerido; salidas `Success`, `WasDuplicate`, `ResultCode`); extracción DEV `CaseFlow 1.0.0.12` y código real `AssignCaseWork.cs` importado en `caseflow-plugins` (`AssignmentKey` opcional; salidas `AssignmentId`, `Outcome`, `Sequence`, `SupersededCount`; `ExecutePrivilegeName` aún sin definir).

Resolución técnica (`CF-D1-002`): **prevalece el contrato real desplegado en DEV**, porque `ALRequestSubmittedAutoAssign` (`US-05.1`) y la evidencia de `US-04.3` ya dependen de esas firmas. Pendiente: definir `ExecutePrivilegeName` (`G-15`) y validar regresión en Fase B una vez localizada `CaseFlow.Plugins.snk`.

Aplicación local (2026-12-25): [UX EPIC 01](../docs/sdd/epic-01/evidences/EPIC-01-ux-readiness.md) y [US-01.3](../docs/sdd/epic-01/specs/US-01.3-spec.md) consumen ocho entradas y cuatro salidas reales; `Technician` requiere trabajo existente. La creación atómica de trabajo + asignación descrita como propuesta en la spec no queda implementada por este adaptador; permanece pendiente `US-01.3-D01` en [decisiones abiertas](OPEN_QUESTIONS.md).

## KB-C12 — Código de Custom APIs en DEV (`apps/plugins/`) frente a `caseflow-plugins` (`CF-D1-002`)

Fuentes: [CF-D1-002](../docs/sdd/epic-04/specs/CF-D1-002-caseflow-plugins-unification.md) (repo hermano canónico `caseflow-plugins`, Fase A offline con `TransitionRequestStatus.cs` y `ValidateRequest.cs` propios, Fase B pendiente de `.snk`) y `apps/plugins/CaseFlow.Plugins` (retirado en `CF-FIX-04` Fase B tras unificación).

Diferencias: coexistieron dos implementaciones de `TransitionRequestStatus`; la de DEV agregó la entrada opcional `WorkItemId` al contrato `G0-04` (cambio aditivo) y cambió el bloqueo y `ActorChannel` de `AssignCaseWork` (ver [US-04.3 §5](../docs/sdd/epic-04/evidences/US-04.3-evidence.md)).

**Resuelto (`2026-12-27`, `CF-FIX-04` Fase B):** todo el código de DEV (`WorkItemId`, `ActorChannel` nullable, `al_SubmitWorkReport`) fue unificado en el repo hermano canónico `caseflow-plugins` junto con las correcciones `F-01`..`F-12` y el reconocimiento de `Portal Application User`, firmado con la `.snk` original (`PublicKeyToken=7721c60528b681d1`), desplegado *in-place* en `DEV` y verificado **`28/28` PASS** en modo no-admin (`TEST-LAW-07`). `apps/plugins/` fue retirado; ver [Evidencia CF-FIX-04](../docs/sdd/epic-04/evidences/CF-FIX-04-evidence.md).

<a id="kb-c13"></a>

## KB-C13 — `US-03.5` §3.3 (`Webapi/al_resolution/enabled = false`) frente a React SPA (`enabled = true`)

Fuentes: [US-03.5-spec.md](../docs/sdd/epic-03/specs/US-03.5-spec.md), sección 3.3 (recomienda `Webapi/al_resolution/enabled = false` asumiendo Liquid/FetchXML para evitar lectura de borradores `al_ispublished = false`) frente a `caseflow3-portal` (SPA React `code-site`, entrega `29-12-2026`: `Webapi/al_resolution/enabled = true` con allowlist de 12 columnas públicas, Table Permission `Parent` de solo lectura y filtro cliente `al_iscurrent eq true and al_ispublished eq true`).

**Decisión (`2026-12-29`, MVP):** **aceptado para MVP** con control mecánico obligatorio en Gate `G-06` ([portal-security-policy.yaml](../contracts/power-pages/portal-security-policy.yaml)): allowlist exacta de 12 columnas públicas, prohibición explícita de `al_internalnotes`, `al_reason`, `al_decidedbyuserid`, `al_supersedesresolutionid`, `createdby` y `modifiedby`, y validación de `scope: 756150003` (`Parent` sobre `CF-Applicant-Own-Requests`). Riesgo actual acotado porque `al_PublishResolution` solo crea resoluciones `al_ispublished = true, al_iscurrent = true` y `ValidateResolution` bloquea escrituras directas. **Fase 2 obligatoria:** implementar guardia server-side `RetrieveMultiple` y Column Security Profile sobre `al_internalnotes` antes de habilitar borradores o rectificaciones.

<a id="kb-c14"></a>

## KB-C14 — `US-04.2` / `RN-23` frente a exención de `Delete` y `Approve`/`Review` para `System Administrator`

Fuentes: [US-04.2-spec.md](../docs/sdd/epic-04/specs/US-04.2-spec.md) (`RN-23`: prohibición de borrado físico en registros históricos) y [US-04.5-spec.md](../docs/sdd/epic-04/specs/US-04.5-spec.md) (solo `CaseFlow - Approver`) frente a los plugins de `caseflow-plugins` (entrega `29-12-2026`: permiten `Delete` al rol `System Administrator` en las 6 tablas validadas para limpieza de datos sintéticos, manteniendo `Restrict`, y le permiten invocar `al_ReviewWorkReport`/`al_PublishResolution` respetando siempre `RN-21`/`DP-05`).

**Decisión (`2026-12-29`):** **aceptado únicamente para higiene de datos de prueba y operación en `DEV`**. Debe revisarse y restringirse antes de promoción a `PROD` (junto con la inmutabilidad pendiente de `al_statushistory`, `US-04.2`/`US-04.6`, en `US-07.1`).

<a id="kb-c15"></a>

## KB-C15 — `G-06`: `al_requeststatus` y `al_submittedon` en `Webapi/al_request/fields`

Fuentes: [portal-security-policy.yaml](../contracts/power-pages/portal-security-policy.yaml) (prohíbe `al_requeststatus` y `al_submittedon` hasta que `US-04.1`/`US-04.2` bloqueen falsificación, `CF-001018`) frente al estado real de `DEV` (`ValidateRequest` activo y bloqueando escrituras directas desde `2026-12-27`, mientras el portal sigue mostrando `"In progress"` para solicitudes en curso).

**Decisión (`2026-12-29`):** **mantener la prohibición en `G-06` durante esta integración** para evitar un re-upload adicional del portal en `DEV`. Programar su habilitación en solo lectura junto con `KB-Q07` (envío ciudadano desde portal) en el siguiente release de `caseflow3-portal`, acompañada de prueba negativa de regresión `CF-001018` contra `ValidateRequest`. Véase `KB-Q10` en [OPEN_QUESTIONS.md](OPEN_QUESTIONS.md).

## Duplicación resuelta en navegación

El cuerpo del README inicial coincidía con la especificación v2; ProductBacklog coincidía con el backlog de docs normalizando finales de línea. Ahora son entradas de navegación a esas fuentes. La copia de spec en [informes EPIC 01](../docs/sdd/epic-01/reports/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) es idéntica por SHA-256 y se conserva como copia histórica, fuera de la autoridad canónica. La [baseline](audit/source-baseline.json) permite comprobar la conservación.
