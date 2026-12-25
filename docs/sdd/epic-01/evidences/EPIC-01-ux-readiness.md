# EPIC 01 — UX readiness y continuidad

Fecha: 2026-12-25. Estado: incremento local completado; historias de producto parciales/bloqueadas. Alcance autorizado: contrato MDA, Web Resources ES2020, pruebas Node sin paquetes y documentación local. Revisión secuencial por un único agente; no hubo revisión independiente. El estado inicial de Git estaba limpio.

## Contexto mínimo para retomar

Fuentes: [plan MDA, sección 4.1](US-01.1-mda-plan.md), [Sitemap](../../../../contracts/dataverse/caseflow-mda-sitemap.xml), [contrato UI](../../../../contracts/dataverse/caseflow-ui.yaml), [US-01.2](../specs/US-01.2-spec.md), [US-01.3](../specs/US-01.3-spec.md), [US-01.6](../specs/US-01.6-spec.md), [KB-C09](../../../../knowledge/CONFLICTS.md#kb-c09) y [KB-C11](../../../../knowledge/CONFLICTS.md#kb-c11). Las specs conservan estado de borrador; esta entrega no registra aceptación de negocio.

## Resultado y matriz de readiness

| Historia | Diseño / artefacto creado localmente | Prueba local | Despliegue / Rung 4 / bloqueo |
|---|---|---|---|
| US-01.1 | [Contrato MDA independiente](../../../../contracts/dataverse/caseflow-mda.yaml): 12 tablas propias, contact/account, 12 Main forms y 36 vistas (12 generales + 14 operativas + 10 subgrid). Nombres cotejados literalmente con UI y plan, sin duplicados; cuatro roles autorizados. | Cotejo local de inventario y Sitemap; no validación del motor externo. | Sin creación ni publicación de MDA en esta tarea. Compatibilidad con el motor, App Checker, formularios estándar de directorio y Rung 4 pendientes. |
| US-01.2 | [RequestForm](../../../../apps/mda-webresources/al_caseflow_request_form.js): estados terminales, campos estáticos, capacidades y adaptador StartReview. | [Pruebas RequestForm](../../../../apps/mda-webresources/tests/request_form.test.js): bloqueo, tabs, elegibilidad, gate por defecto, éxito, duplicado silencioso, concurrencia, errores saneados y ausencia de CRUD. | Web Resource y comando sin desplegar/registrar. `transitionApiDeployed` por defecto false; US-01.2/CA-03 bloqueado hasta Fase B de US-04.1 + US-04.6 en caseflow-plugins. Seguridad servidor y Rung 4 no ejecutados. |
| US-01.3 | Mismo recurso: validación y adaptador `al_AssignCaseWork` KB-C11 para trabajos existentes. Ocho entradas exactas; cuatro salidas `AssignmentId`, `Outcome`, `Sequence`, `SupersededCount`; `AssignmentKey` opcional. | Pruebas RequestForm: XOR, roles, WorkItemId, motivo de reasignación, metadatos y respuesta exacta. | Sin diálogo ni comando publicado. La API existente se conoce por evidencia previa, no por ejecución aquí. Alta atómica + asignación sigue pendiente de US-01.3-D01; no se cierra CA-01/CA-03 ni se prueba concurrencia servidor. |
| US-01.6 | [AdminForms](../../../../apps/mda-webresources/al_caseflow_admin_forms.js): código inmutable en actualización, vigencias, obligatoriedad, sortorder, XOR y aviso de inactivación segura. | [Pruebas AdminForms](../../../../apps/mda-webresources/tests/admin_forms.test.js): casos positivos/negativos, false válido en booleanos y limpieza de avisos. | Sin registro de eventos ni despliegue. US-04.2, selección de usuarios activos, prueba del segundo tipo y negativos multirol pendientes; ningún criterio DEV cerrado. |
| US-01.4 | [Spec de revisión](../specs/US-01.4-spec.md); sin adaptador nuevo. | No ejecutada. | **Bloqueada:** US-04.4 `al_ReviewWorkReport` no implementada; no se simula su disponibilidad. |
| US-01.5 | [Spec de resolución](../specs/US-01.5-spec.md); sin adaptador nuevo. | No ejecutada. | **Bloqueada:** US-04.5 `al_PublishResolution`, US-04.1 y decisión DP-11 / [KB-Q08](../../../../knowledge/OPEN_QUESTIONS.md). |

El contrato usa `table` con nombres lógicos completos y referencias de formulario/vista mediante `displayName`. `contact` y `account` tienen `standard: true`, `forms: []`, `views: []` según el alcance solicitado. El contrato no aprovisiona ni demuestra soporte del motor externo para `modelDrivenApps`.

## Integración pendiente

- Request Main: registrar `CaseFlow.RequestForm.onLoad` con executionContext. Suministrar `options.requestTypeCapabilities` desde el integrador o atributos disponibles; una referencia lookup estándar no incluye por sí sola las capacidades. Si son desconocidas se conserva la visibilidad existente. La habilitación del comando usa `canStartReview(primaryControl)` y la acción `startReview(primaryControl, options)`; solo activar `transitionApiDeployed: true` tras verificación autorizada del servidor. Se conserva la clave de un intento incierto dentro de la sesión; tras recargar, el integrador debe conservar `clientOpId` para reintentar la misma operación.
- Asignación: `validateAssignWorkInput` devuelve `{ valid, errors }`; `buildAssignCaseWorkRequest` y `assignCaseWork` rechazan entradas inválidas. El futuro diálogo debe pasar `isReassignment` como contexto UX, conservar `AssignmentKey` al reintentar, impedir doble clic y refrescar los subgrids. No se envía ese indicador a la API ni se crean trabajos desde JavaScript.
- Request Type Main: registrar `onRequestTypeLoad` en OnLoad, `onRequestTypeSave` en OnSave y `onRequestTypeActiveChange` en OnChange de `al_isactive`, bajo `CaseFlow.AdminForms`, pasando executionContext. Assignment Rule Main: `onAssignmentRuleLoad`, `onAssignmentRuleSave` y `onTargetChange` en ambos lookups de destino. XOR advierte y bloquea guardado sin borrar selecciones del administrador.
- Los bloqueos de controles y avisos son UX. La autorización, integridad, atomicidad, usuarios activos y segregación siguen siendo responsabilidad de APIs/plugins y roles Dataverse. No se ha conectado a entornos externos ni ejecutado pruebas .NET.

## Validación efectivamente ejecutada

Node v26.14.0; Python 3.13.17. Las pruebas usan únicamente datos sintéticos y mocks del cliente Xrm.

Salidas completas: [Node](EPIC-01-ux-node-test-output.txt) y [validador documental](EPIC-01-ux-knowledge-validation-output.txt).

```text
node --test apps/mda-webresources/tests/*.test.js
ℹ tests 63
ℹ suites 0
ℹ pass 63
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 224.0584
exit 0

python -X utf8 scripts/validate_knowledge.py
{
  "status": "PASS",
  "checks": 7,
  "errors": [],
  "legacy_link_issues": 14
}
exit 0
```

El chequeo estático lee ambos recursos y exige cero ocurrencias de métodos CRUD, incluido upsert. El cotejo del contrato verifica 12 formularios y 36 vistas únicos contra la fuente UI y el plan, más las 14 tablas del Sitemap. El validador registra cero errores nuevos; los 14 enlaces históricos se mantienen como deuda previa. Las pruebas simuladas no acreditan despliegue, seguridad real ni aceptación Rung 4.

## Próximo paso

Completar revisión del contrato y, en una sesión con alcance externo autorizado, verificar compatibilidad del motor/Maker, registrar recursos y handlers, y ejecutar las matrices DEV de las specs. Mantener el gate de transición cerrado hasta Fase B; resolver US-01.3-D01 antes de construir el alta atómica y DP-11/KB-Q08 antes del cierre final. La autorización de esta tarea se limita al incremento local.
