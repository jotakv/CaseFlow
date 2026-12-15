# Dominio y ciclo de vida

Estado: síntesis normativa del diseño, no estado remoto observado. Fuente: [especificación v2](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), secciones 4–6 y 10.

| Concepto | Responsabilidad |
|---|---|
| Request | Agregado principal: solicitante, tipo, referencia y estado de negocio |
| Request Type | Configura capacidades y condiciones del tipo de proceso |
| Assignment | Conserva responsable, rol, vigencia e historial de reasignaciones |
| Work Item | Trabajo técnico relacionado con el expediente, con ciclo propio |
| Work Report / Review | Informe versionado y decisión de revisión con motivo cuando se devuelve |
| Resolution | Decisión administrativa, justificación y separación entre mensaje público y notas internas |
| Information Request / Response | Petición de información y respuesta vinculada |
| Communication Log / Status History | Trazabilidad de intentos de comunicación y cambios relevantes |

## Secuencia de referencia

```mermaid
flowchart LR
  B[Borrador] --> S[Envío validado]
  S --> A[Asignación y revisión administrativa]
  A --> T[Trabajo técnico si aplica]
  T --> R[Informe y revisión]
  R --> D[Decisión autorizada]
  D --> P[Resultado público y comunicación]
  P --> C[Cierre según el tipo]
```

Es una vista resumida, no una matriz de transiciones ejecutable. La sección 6.3 de la especificación contiene los actores y precondiciones; también contempla información adicional, devolución y caminos sin trabajo técnico. No se infieren transiciones nuevas del diagrama.

El estado funcional se separa de `statecode/statuscode` (ADR-005). Request, Work Item, Work Report y Assignment tienen estados distintos; `Submitted` no significa lo mismo en todos ellos. Los valores numéricos reportados para DEV están en [discovery EPIC 05](../docs/sdd/epic-05/specs/00-discovery-baseline.md), sección 2.3; no se han consultado en esta sesión.

Pendientes: campos específicos de licencia, autoridad final, reglas de asignación y política de conflictos offline. Véase [preguntas abiertas](OPEN_QUESTIONS.md).
