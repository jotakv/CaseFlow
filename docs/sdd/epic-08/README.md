# EPIC 08 — ALM y reutilización · Kit SDD (Spec-Driven Development)

> **Estado:** BORRADOR (pendiente de revisión y aprobación humana).
> **Propósito:** Guía operativa y catálogo versionado de especificaciones y prompts SDD AI-first para diseñar, ejecutar y auditar **EPIC 08 — ALM y reutilización** de **CaseFlow**: despliegue portable sin configuración hardcodeada (`US-08.1`), datos semilla sintéticos y guion honesto de demo (`US-08.2`), y guía técnica de reutilización de CaseFlow Core para nuevos procesos (`US-08.3`).
>
> **Fuentes canónicas de referencia:**
> - [CaseFlow — Especificación funcional y arquitectura v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) (Sec. 2.2, 3.4, 7.5 `RF-33`–`RF-34`, 8 `RN-22`/`RN-23`/`RN-26`/`RN-28`, 15.5, 15.7, 16, 17, 19.2 `CA-28`–`CA-29`, 22.2–22.3 y Anexo B)
> - [CaseFlow — Product Backlog V1.1](../../CaseFlow_Product_Backlog_V1.1.md) (EPIC 08: `US-08.1`, `US-08.2`, `US-08.3`; Sec. 6–7 DoR/DoD; Sec. 10 Decisiones y riesgos)
> - [Plan consolidado y siguientes pasos](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (Sec. 4–6; actividades de referencia `0.02`, `G.01`, `T.01`, `T.02` — véase [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))
> - [Flujo de trabajo SDD](../WORKFLOW.md) · [Discovery Baseline EPIC 05](../epic-05/specs/00-discovery-baseline.md)
> - Informes base: [Environment Variables](../epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md) · [Dataverse Data Model](../epic-01/reports/CaseFlow_Dataverse_DataModel_Implementation_Report.md) · [Security Roles](../epic-01/reports/CaseFlow_Security_Implementation_Report.md)
> - Gobierno de conocimiento: [CONFLICTS.md](../../../knowledge/CONFLICTS.md) · [OPEN_QUESTIONS.md](../../../knowledge/OPEN_QUESTIONS.md)

---

## 1. Alcance, cadencia en sprints y arquitectura ALM

- **Responsables (Backlog V1.1):** `Kevin + María` · Estimación total del backlog: `10 h`:
  - **`US-08.1` (`P0`, Sprint `1`, `4 h`):** habilitador temprano sin dependencias internas (solo acceso al entorno); establece la disciplina de solución, Environment Variables, Connection References y exportación source-controlled desde el inicio.
  - **`US-08.2` (`P0`, Sprint `4`, `3 h`):** depende de `US-07.2` y `US-07.3`; prepara datos 100 % sintéticos, reset reproducible y guion técnico honesto para demostración.
  - **`US-08.3` (`P1`, Sprint `4`, `3 h`):** depende de `US-08.1` y `US-07.2`; consolida la reutilización de CaseFlow Core y demuestra un segundo tipo de solicitud sin duplicar el núcleo.

```mermaid
flowchart LR
    U81["US-08.1 — ALM y despliegue (S1 · P0)<br/>Solución CaseFlow · 12 Env Vars · Conn Refs · pac unpack"] --> PROMO["Exportación portable sin secretos<br/>Managed Solution → destino disponible"]
    QA["EPIC 07 — QA (US-07.2 / US-07.3)"] --> U82["US-08.2 — Datos y guion de demo (S4 · P0)<br/>Seed idempotente · Reset · Guion honesto"]
    PROMO --> U83["US-08.3 — Guía de reutilización (S4 · P1)<br/>Core vs Especialización · 2.º Request Type"]
    QA --> U83
```

---

## 2. Catálogo de especificaciones, prompts y correspondencias

### Plantillas transversales reutilizadas

| Plantilla | Uso en EPIC 08 |
|---|---|
| [SPEC_TEMPLATE.md](../templates/SPEC_TEMPLATE.md) | Especificación SDD de contratos ALM, demo y reutilización |
| [PLAN_TEMPLATE.md](../templates/PLAN_TEMPLATE.md) | Plan técnico de exportación/importación, scripts seed y prueba del segundo tipo |
| [TASKS_TEMPLATE.md](../templates/TASKS_TEMPLATE.md) | Desglose de subtareas (`US-08.X.TNN`) y revisiones documentales (`KB-US-08.X-R01`) |
| [EVIDENCE_TEMPLATE.md](../templates/EVIDENCE_TEMPLATE.md) | Registro auditable de exportaciones, auditoría de 0 secretos, demo y segundo tipo |
| [ADR_TEMPLATE.md](../templates/ADR_TEMPLATE.md) | Registro formal de decisiones ALM (p. ej. adopción `CaseFlow` vs `CaseFlow_Core` en `KB-C08`) |
| [HANDOFF_TEMPLATE.md](../templates/HANDOFF_TEMPLATE.md) | Continuidad y cierre de release |

### Secuencia recomendada de historias

| Orden | Historia | Spec SDD (BORRADOR) | Prompt AI-first (4 fases) | Prioridad / Sprint / Est. | Dependencias (Backlog V1.1) | Correspondencia propuesta con Plan Consolidado *(referencia, no 1:1 ni suma de horas — [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))* |
|---:|---|---|---|---|---|---|
| 1 | [US-08.1](../../CaseFlow_Product_Backlog_V1.1.md#us-081--alm-y-despliegue) — ALM y despliegue | [specs/US-08.1-spec.md](specs/US-08.1-spec.md) | [prompts/01-us-08-1-alm-deployment.md](prompts/01-us-08-1-alm-deployment.md) | `P0` · S1 · `4 h` | Ninguna interna *(acceso al entorno requerido)* | Plan Sec. 6 señala ALM sin actividad dedicada; referencia parcial a `T.01` y `T.02` — **Núcleo (MVP)** |
| 2 | [US-08.2](../../CaseFlow_Product_Backlog_V1.1.md#us-082--datos-y-guion-de-demo) — Datos y guion de demo | [specs/US-08.2-spec.md](specs/US-08.2-spec.md) | [prompts/02-us-08-2-demo-data-script.md](prompts/02-us-08-2-demo-data-script.md) | `P0` · S4 · `3 h` | `US-07.2`, `US-07.3` | `0.02` y `T.02` — **Núcleo (MVP)** |
| 3 | [US-08.3](../../CaseFlow_Product_Backlog_V1.1.md#us-083--guía-de-reutilización) — Guía de reutilización | [specs/US-08.3-spec.md](specs/US-08.3-spec.md) | [prompts/03-us-08-3-reuse-guide.md](prompts/03-us-08-3-reuse-guide.md) | `P1` · S4 · `3 h` | `US-08.1`, `US-07.2` | `T.01` (**Núcleo (MVP)**) y patrón de extensión `G.01` (**Condicional (plan completo)**) |

---

## 3. Decisiones clave y controles de gobierno ALM

1. **Nomenclatura de solución ([KB-C08](../../../knowledge/CONFLICTS.md#kb-c08)):** se conserva la solución real **`CaseFlow`** (`Unmanaged` en DEV, Publisher `Allsetic`, prefijo `al`, `12091*`), registrando su equivalencia con `CaseFlow_Core` de Spec v2 Sec. 17.2 **sin renombrar ni fragmentar prematuramente**.
2. **Environment Variables sin valores empaquetados (`includeValueInSolution: false`):** las 12 definiciones reportadas en [Environment Variables Report](../epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md) (incluyendo `al_NotificationsEnabled` de tipo real `String`) viajan como definiciones (`componenttype=380`), con **`0` valores (`componenttype=381`)** dentro del paquete exportado.
3. **Diferencia `Managed Solution` vs `Managed Environment` (Spec v2, Sec. 17.6):** nunca confundir el empaquetado administrado de una solución en TEST/UAT/PROD con las capacidades de gobierno de un entorno administrado en Power Platform Admin Center.
4. **Alerta de vigencia del entorno (`EmailTrial` / Developer — Spec v2, Sec. 17.7):** `[OBSERVADO]` DEV figura como `OrgType: EmailTrial` en [Discovery Baseline](../epic-05/specs/00-discovery-baseline.md). Verificar fecha de expiración, `Type` y `Managed` en Power Platform Admin Center antes de comprometer demos o despliegues; exportar baseline a Git de forma temprana.
5. **Cero secretos, cero PII real y honestidad en demo:** ningún artefacto versionado, script de datos semilla, guía o captura puede contener credenciales, tokens, correos reales, datos personales reales, URLs reales de entorno ni GUIDs privados. La demo diferencia rigurosamente lo implementado/probado de lo diseñado/condicional (en especial offline según [KB-C02](../../../knowledge/CONFLICTS.md#kb-c02) / [KB-Q01](../../../knowledge/OPEN_QUESTIONS.md)).

---

## 4. Checklist maestro de seguimiento de EPIC 08

> **Regla:** todas las casillas permanecen sin marcar hasta registrar aprobación humana de cada Spec y evidencias ejecutadas en entorno real.

- [ ] **US-08.1 — ALM y despliegue:** Spec aprobada · Estrategia de repositorio y solución `CaseFlow` documentada (`T01`, `KB-C08`) · 12 Environment Variables (`includeValueInSolution: false`) y Connection References verificadas (`T02`) · Baseline exportado y desempaquetado sin secretos + guía/prueba de importación en destino disponible o constancia de pendiente (`T03`) · `US-08.1/CA-01`, `CA-02`, `CA-03` y controles negativos con evidencia real.
- [ ] **US-08.2 — Datos y guion de demo:** Spec aprobada · Scripts idempotentes de datos ficticios y perfiles creados (`T01`, `0.02`) · Procedimiento de pasos y reset reproducible documentado (`T02`) · Guion técnico honesto y evidencias preparados (`T03`, Anexo B / Sec. 22.3) · `US-08.2/CA-01`, `CA-02`, `CA-03` con evidencia real (y estado condicional explícito si offline sale por `KB-Q01`).
- [ ] **US-08.3 — Guía de reutilización:** Spec aprobada · Separación núcleo genérico vs especializaciones auditada (`T01`, sin hardcoding de licencias) · Guía de extensión de tipos, tablas, reglas y propiedad intelectual publicada (`T02`, Sec. 16) · Segundo tipo de solicitud probado E2E reutilizando el núcleo (`T03`, `CA-28`) · `US-08.3/CA-01`, `CA-02`, `CA-03` con evidencia real.
- [ ] **Cierre de EPIC 08:** Revisión cruzada Kevin + María · Handoff final de release completado.
