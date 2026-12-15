# EPIC 06 — Dashboards · Kit SDD (Spec-Driven Development)

> **Estado:** BORRADOR (pendiente de revisión y aprobación humana).
> **Propósito:** Guía operativa y catálogo versionado de especificaciones y prompts SDD AI-first para diseñar, construir y validar **EPIC 06 — Dashboards** de **CaseFlow** mediante dashboards y gráficos nativos de **Microsoft Dataverse** dentro de la Model-driven App (`US-01.1`/`US-01.2`), **sin Power BI** conforme al alcance acordado.
>
> **Fuentes canónicas de referencia:**
> - [CaseFlow — Especificación funcional y arquitectura v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) (Sec. 2.3, 3.3 `ADR-002`/`ADR-005`, 6.1, 14.2, 15.2–15.3, 15.6)
> - [CaseFlow — Product Backlog V1.1](../../CaseFlow_Product_Backlog_V1.1.md) (EPIC 06: `US-06.1`, `US-06.2`; Sec. 6–7 DoR/DoD; Sec. 10 exclusión de Power BI)
> - [Plan consolidado y siguientes pasos](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (Sec. 4.1, 5 — sin actividad dedicada de dashboards; correspondencia de referencia sujeta a [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))
> - [Flujo de trabajo SDD](../WORKFLOW.md) · [Discovery Baseline EPIC 05](../epic-05/specs/00-discovery-baseline.md)
> - Informes base: [UI Forms & Views](../epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md) · [Security Roles](../epic-01/reports/CaseFlow_Security_Implementation_Report.md)
> - Gobierno de conocimiento: [CONFLICTS.md](../../../knowledge/CONFLICTS.md) · [OPEN_QUESTIONS.md](../../../knowledge/OPEN_QUESTIONS.md)

---

## 1. Alcance, frontera tecnológica y estado real

- **Prioridad y sprint (Backlog V1.1):** `P1` · Sprint `4` · Responsable: `María` · Estimación total del backlog: `4 h` (`2 h` + `2 h`).
- **Nota sobre `P1` (Backlog V1.1, Sec. 10):** `P1` no significa descartado; los dashboards forman parte del alcance ampliado acordado para la gestión operativa.
- **Frontera tecnológica explícita (Backlog V1.1, Sec. 10 y Spec v2, Sec. 2.3 / `ADR-002`):**
  - **Dentro del alcance:** dashboards del sistema nativos de Dataverse (`systemform` de tipo Dashboard) y gráficos nativos (`savedqueryvisualization`) integrados en la Model-driven App de back-office dentro de la solución `CaseFlow`, reutilizando las vistas operativas verificadas y respetando automáticamente los **Security Roles** y el **ownership** de Dataverse (`RN-08`).
  - **Fuera del alcance:** **Power BI** (informes embebidos, datasets, licencias Pro/Premium), cuadros de mando analíticos avanzados, KPIs históricos de SLA/tiempos de ciclo no modelados y gráficos basados en `al_workitem.al_workitemtype` mientras la columna `[NO EXISTE EN DEV / PENDIENTE]` (`US-04.8`).
- **Prefijo real y solución (`[OBSERVADO]`, véase [KB-C01](../../../knowledge/CONFLICTS.md#kb-c01) y [KB-C08](../../../knowledge/CONFLICTS.md#kb-c08)):** todos los componentes se construyen sobre el prefijo real `al_*` (Choices `12091*`) en la solución no administrada `CaseFlow` (equivalencia conceptual con `cf_*` y `CaseFlow_Core` en Spec v2).
- **Dependencia bloqueante observada (`[OBSERVADO]`):** según el [Informe de UI](../epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md) (Sec. 1–2), las 36 vistas base ya están reportadas en DEV (`FetchOK`), pero existen **`0` Model-driven Apps (`componenttype=80`)** en `CaseFlow`. La ejecución visual y pruebas multi-identidad de EPIC 06 dependen de completar previamente `US-01.1`, `US-01.2`, `US-02.2`, `US-04.4` y `US-04.5`.

---

## 2. Arquitectura operativa de los dashboards nativos

```mermaid
flowchart LR
    MDA["Model-driven App (US-01.1)<br/>Área: Dashboards / Solicitudes"] --> D1["US-06.1<br/>Dashboard de expedientes"]
    MDA --> D2["US-06.2<br/>Dashboard de carga técnica"]
    D1 --> V1["Vistas al_request<br/>Open · Pending Assignment · My · Team · Pending Final Decision · Closed"]
    D1 --> C1["Gráficos nativos al_request<br/>Por al_requeststatus · al_priority · al_requesttypeid"]
    D2 --> V2["Vistas al_workitem y al_workreport<br/>Active · Awaiting Review · Returned · All Work Items · All Work Reports"]
    D2 --> C2["Gráficos nativos al_workitem / al_workreport<br/>Carga activa por ownerid · Activos vs Terminados"]
    V1 --> SEC["Seguridad Dataverse (RN-08 / KB-C06)<br/>Security Roles + Ownership + BU"]
    V2 --> SEC
```

> **Principio no negociable (Spec v2, Sec. 3.1 y 11.4):** un filtro visual en un gráfico o vista **nunca** sustituye a los Security Roles ni al ownership de Dataverse. Toda validación de EPIC 06 exige comprobar recuentos con **identidades diferenciadas** y contrastar los hallazgos de [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06) y [KB-Q05](../../../knowledge/OPEN_QUESTIONS.md).

---

## 3. Mapa de artefactos y secuencia SDD

### Plantillas transversales reutilizadas

| Plantilla | Uso en EPIC 06 |
|---|---|
| [SPEC_TEMPLATE.md](../templates/SPEC_TEMPLATE.md) | Estructura normativa de especificación SDD |
| [PLAN_TEMPLATE.md](../templates/PLAN_TEMPLATE.md) | Plan técnico previo a crear gráficos/dashboards en `CaseFlow` |
| [TASKS_TEMPLATE.md](../templates/TASKS_TEMPLATE.md) | Desglose de tareas de implementación y revisión documental (`KB-US-06.X-R01`) |
| [EVIDENCE_TEMPLATE.md](../templates/EVIDENCE_TEMPLATE.md) | Registro reproducible de recuentos, drill-through y pruebas negativas multi-identidad |
| [HANDOFF_TEMPLATE.md](../templates/HANDOFF_TEMPLATE.md) | Continuidad entre sesiones y traspaso a QA (`EPIC 07`) |

### Catálogo de especificaciones y prompts

| Orden | Historia | Spec SDD (BORRADOR) | Prompt AI-first (4 fases) | Prioridad / Sprint / Est. | Dependencias (Backlog V1.1) | Correspondencia de referencia con Plan Consolidado *(no 1:1, [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))* |
|---:|---|---|---|---|---|---|
| 1 | [US-06.1](../../CaseFlow_Product_Backlog_V1.1.md#us-061--dashboard-de-expedientes) — Dashboard de expedientes | [specs/US-06.1-spec.md](specs/US-06.1-spec.md) | [prompts/01-us-06-1-requests-dashboard.md](prompts/01-us-06-1-requests-dashboard.md) | `P1` · S4 · `2 h` | `US-01.2`, `US-04.5` *(+ host MDA `US-01.1`)* | Sin actividad independiente en Excel; se apoya en vistas creadas (Sec. 4.1) y `A.02` (**Núcleo (MVP)**) |
| 2 | [US-06.2](../../CaseFlow_Product_Backlog_V1.1.md#us-062--dashboard-de-carga-técnica) — Dashboard de carga técnica | [specs/US-06.2-spec.md](specs/US-06.2-spec.md) | [prompts/02-us-06-2-technical-workload-dashboard.md](prompts/02-us-06-2-technical-workload-dashboard.md) | `P1` · S4 · `2 h` | `US-02.2`, `US-04.4` *(+ host MDA `US-01.1`, `US-04.3`)* | Sin actividad independiente en Excel; se apoya en vistas de `al_workitem` (Sec. 4.1) y evaluación de seguridad `A.08` (**Núcleo (MVP)**) |

---

## 4. Controles de seguridad, calidad y conflictos aplicables

1. **Cero secretos y datos sintéticos únicamente:** ningún gráfico, captura o evidencia incluirá correos reales, PII real, credenciales, URLs reales de entorno ni GUIDs privados.
2. **Aislamiento efectivo (`RN-08`, [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06), [KB-Q05](../../../knowledge/OPEN_QUESTIONS.md)):** en el [Informe de Seguridad](../epic-01/reports/CaseFlow_Security_Implementation_Report.md) (Sec. 3), `CaseFlow - Officer` y `CaseFlow - Reviewer` disponen de `Read: Deep` (`R:D`) en `al_request`, `al_workitem` y `al_workreport`, y `CaseFlow - Technician` dispone de `Read: Local` (`R:L`). Antes de cerrar `US-06.1/CA-03` y `US-06.2/CA-03`, confirmar la decisión `KB-Q05` y probar con identidades en ámbitos/BUs distintos.
3. **Prohibición de columnas sensibles:** ninguna vista, leyenda, tooltip o columna de bandeja en los dashboards puede mostrar `al_resolution.al_internalnotes`, `al_communicationlog.al_errordetail` ni `al_communicationlog.al_recipientemail`.
4. **Accesibilidad y semántica (Spec v2, Sec. 15.6):** no depender exclusivamente del color para distinguir estados; incluir etiquetas textuales/numéricas claras en todos los gráficos.
5. **Separación estricta de estado:** nunca dar por aprobado, desplegado ni probado un dashboard por el mero hecho de existir la Spec o los XML de vista; exigir evidencia visual y numérica en la Model-driven App en DEV con datos sintéticos controlados.

---

## 5. Checklist maestro de seguimiento de EPIC 06

> **Regla:** todas las casillas permanecen sin marcar hasta registrar aprobación humana de cada Spec y evidencias reales de creación, despliegue y prueba en DEV.

- [ ] **US-06.1 — Dashboard de expedientes:** Spec aprobada · Gráficos nativos (`T01`) y bandejas (`T02`) en `CaseFlow` · Integrado en MDA (`US-01.1`) · Recuentos validados con datos sintéticos (`T03`) · `US-06.1/CA-01`, `CA-02`, `CA-03` y negativos con evidencia real.
- [ ] **US-06.2 — Dashboard de carga técnica:** Spec aprobada · Gráfico de trabajos activos (`T01`), pendientes de revisión y devueltos (`T02`) en `CaseFlow` · Integrado en MDA (`US-01.1`) · Filtros y permisos validados con identidades diferenciadas (`T03`) · `US-06.2/CA-01`, `CA-02`, `CA-03` y negativos con evidencia real.
- [ ] **Revisión cruzada y sincronización:** Revisión por Kevin · Sin defectos críticos · Evidencias enlazadas · Handoff a [EPIC 07](../epic-07/README.md) y [EPIC 08](../epic-08/README.md).
