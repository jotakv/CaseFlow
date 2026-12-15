# Flujo de trabajo AI-first SDD

Estado: propuesta operativa para las próximas iteraciones; no aprobación de requisitos ni de cambios remotos. Se apoya en [spec v2](../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), secciones 18, 19 y 22; [backlog](../CaseFlow_Product_Backlog_V1.1.md), secciones 6–7; y [kit EPIC 05](epic-05/README.md).

La especificación se mantiene junto con implementación y evidencias. El repositorio conserva contexto durable: cada sesión puede retomar una historia sin depender del chat anterior. Los documentos generados por agentes quedan como borradores hasta que exista aceptación registrada del alcance que la requiera.

## Fases y condiciones de avance

| Fase | Entradas mínimas y condición de entrada | Entregable y evidencia de salida | Bloqueos / decisión humana |
|---|---|---|---|
| Descubrimiento | AGENTS, estado local, historia elegida, fuentes canónicas aplicables | Fuentes/rutas leídas, artefactos realmente presentes, conflictos y límites; pregunta de trabajo delimitada | Falta de repositorio de implementación o entorno impide verificarlos, no impide análisis documental |
| Especificación | Historia, reglas y contratos citados; incertidumbres identificadas | Spec con alcance, exclusiones, criterios positivos/negativos, dependencias y estado; cada criterio trazable | Cambios de negocio o conflictos materiales requieren decisión del responsable; no inventar aprobación |
| Plan técnico | Spec suficientemente definida y alcance de tarea autorizado | Componentes/rutas, decisiones, riesgos, pruebas y recuperación si procede; revisión contra criterios | Una tecnología o contrato no decidido bloquea implementación dependiente, no preparación de alternativas |
| Tareas | Plan coherente y dependencias explícitas | Lista acotada con IDs, repositorio, archivos, dependencias y definición de terminado | Dividir una tarea que mezcle investigación, cambios incompatibles o distintos permisos |
| Implementación | Tarea autorizada, spec acordada según su ámbito y dependencias resueltas | Diff acotado y artefactos producidos; pruebas apropiadas durante el cambio | Detener trabajo dependiente si aparece deriva de contrato; volver a spec/plan. Operaciones externas requieren autorización de sesión y controles aplicables |
| Validación | Artefactos y criterios verificables | Resultado por criterio: aprobado, fallido, no ejecutado o bloqueado; comandos, actor, entorno, fecha y artefactos | Sin evidencia no cerrar criterios. Tests simulados no sustituyen E2E; criterio de seguridad exige negativos |
| Sincronización | Resultado de revisión y diferencias identificadas | Spec, plan, tareas, trazabilidad, decisiones y handoff alineados; discrepancias pendientes enlazadas | No marcar Done si fallan criterios obligatorios; conservar pendientes sin ocultarlos |

Un cambio puramente documental o de scripts locales autorizado puede completar estas fases en una sesión. No exige reuniones ni gates adicionales por el mero uso de SDD. Un cambio de producto sí debe satisfacer los acuerdos y controles de su historia antes de implementarse o desplegarse.

## Especialización de EPIC 05

La [guía existente](epic-05/README.md), secciones 3–5, mantiene Gate 0 discovery y sus gates de spec, plan/saneo, escritura/activación y cierre. Este flujo general los referencia, no los sustituye ni los da por superados.

- Usa sus specs y plantillas cuando la historia sea US-05.1–US-05.5.
- Un `apply` y un `enable` son acciones distintas con controles propios.
- La lectura de un informe que diga “aprobado” no autoriza a ejecutar comandos históricos en otra sesión o entorno.
- Mantén Diseñado / Creado / Desplegado / Probado separados y atribuye estados reportados a su fuente.
- El motor .NET y sus esquemas están fuera de este repositorio. Antes de planificar cambios en ellos, identifica el checkout y la revisión autorizados.

## Responsabilidades

| Responsabilidad | Trabajo | Entrega al siguiente rol |
|---|---|---|
| Análisis | Contrastar requisitos, fuentes y criterios; localizar decisiones abiertas | Spec y dudas delimitadas |
| Arquitectura | Resolver diseño dentro del alcance autorizado; contratos, seguridad e impacto | Plan y ADR propuesto cuando haya decisión material |
| Implementación | Cambiar solo el alcance de la tarea; conservar cambios ajenos | Diff, validaciones y limitaciones |
| Revisión | Comparar resultados con criterios y comprobar la evidencia | Hallazgos con archivo/criterio y recomendación de cierre o bloqueo |

Puede hacerlo un mismo agente en pasos separados. Si no hubo revisión independiente, registrarlo; no inventar un segundo revisor.

## Artefactos y convención

- [SPEC_TEMPLATE](templates/SPEC_TEMPLATE.md), [PLAN_TEMPLATE](templates/PLAN_TEMPLATE.md), [TASKS_TEMPLATE](templates/TASKS_TEMPLATE.md).
- [EVIDENCE_TEMPLATE](templates/EVIDENCE_TEMPLATE.md), [ADR_TEMPLATE](templates/ADR_TEMPLATE.md), [HANDOFF_TEMPLATE](templates/HANDOFF_TEMPLATE.md).
- [Prompts operativos](prompts/README.md) y [ejemplo US-05.2](examples/US-05.2-documentary-review.md).
- [Registro de decisiones](decisions/README.md): preservar ADR-001–010 y DP existentes. Usar prefijo KB para decisiones de organización documental, evitando colisiones.

CA-01 se identifica junto con la historia (`US-05.2/CA-01`). Conserva tareas originales `US-05.2.T01`; añade tareas de revisión documental con prefijo `KB-US-05.2-R01` para no simular subtareas de implementación del backlog.

## Gestión del contexto y definición de terminado

Al iniciar: lee índice, estado y solo la fila de trazabilidad y fuentes de la historia. Al terminar: registra qué se leyó, qué cambió y dónde está la evidencia. No vuelques todo el repositorio en cada prompt.

Para cerrar una tarea documental: archivos poblados y enlazados, fuentes atribuidas, comprobaciones locales correctas y pendientes registrados. Para cerrar una historia de producto: además, todos los criterios obligatorios demostrados en el ámbito requerido y autorización/aceptación registrada cuando corresponda. Nunca convertir `no ejecutado` en `aprobado` para completar un checklist.
