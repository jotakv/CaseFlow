# EPIC 07 — Seguridad y QA · Kit SDD (Spec-Driven Development)

> **Estado:** BORRADOR (pendiente de revisión y aprobación humana).
> **Propósito:** Guía operativa y catálogo versionado de especificaciones y prompts SDD AI-first para planificar, ejecutar y documentar con evidencia reproducible **EPIC 07 — Seguridad y QA** de **CaseFlow**: validación efectiva de seguridad multi-identidad (`US-07.1`), pruebas End-to-End del circuito completo (`US-07.2`) y pruebas reales en dispositivo móvil físico para offline y conflictos (`US-07.3`).
>
> **Fuentes canónicas de referencia:**
> - [CaseFlow — Especificación funcional y arquitectura v2](../../CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md) (Sec. 4, 5, 6.3–6.4, 8, 11, 13.5–13.6, 15.1, 19, 21, 22 y Anexo D)
> - [CaseFlow — Product Backlog V1.1](../../CaseFlow_Product_Backlog_V1.1.md) (EPIC 07: `US-07.1`, `US-07.2`, `US-07.3`; Sec. 6–7 DoR/DoD; Sec. 9 Pruebas de release; Sec. 10 Decisiones y riesgos)
> - [Plan consolidado y siguientes pasos](../../../knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md) (Sec. 4–6; actividades de referencia `0.01`, `A.08`, `C.05`, `F.05`, `T.02` — véase [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))
> - [Flujo de trabajo SDD](../WORKFLOW.md) · [Discovery Baseline EPIC 05](../epic-05/specs/00-discovery-baseline.md)
> - Informes base: [Security Roles](../epic-01/reports/CaseFlow_Security_Implementation_Report.md) · [UI Forms & Views](../epic-01/reports/CaseFlow_UI_Forms_Views_Implementation_Report.md) · [Environment Variables](../epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md)
> - Gobierno de conocimiento: [CONFLICTS.md](../../../knowledge/CONFLICTS.md) · [OPEN_QUESTIONS.md](../../../knowledge/OPEN_QUESTIONS.md)

---

## 1. Alcance, prioridad y principio de evidencia real

- **Prioridad y sprint (Backlog V1.1):** `P0` · Sprint `4` · Responsables: `Kevin + María` · Estimación total del backlog: `15 h` (`5 h` + `6 h` + `4 h`).
- **Principio rector (Spec v2, Sec. 3.1 principio 10 y Sec. 19.4):** **evidencia sobre afirmaciones**. Ningún criterio de EPIC 07 puede cerrarse mediante inspección estática, pruebas unitarias aisladas, simulaciones de navegador o declaraciones históricas de sesiones previas. Cada ejecución exige:
  1. Entorno identificado (sin filtrar URLs ni GUIDs privados en el repositorio), versión de la solución `CaseFlow` y fecha real.
  2. Identidades sintéticas diferenciadas y datos 100 % ficticios (`RN` / Spec v2 Sec. 15.7 y 18.11).
  3. Evidencia observable y correlacionable (Anexo D de Spec v2 y [EVIDENCE_TEMPLATE.md](../templates/EVIDENCE_TEMPLATE.md)): registros Dataverse verificados, respuestas HTTP/API en pruebas negativas, Flow Run IDs en Power Automate y capturas/logs en dispositivo móvil físico para `US-07.3`.

---

## 2. Mapa de dependencias y cobertura de calidad

```mermaid
flowchart TB
    P1["US-07.1 — Seguridad efectiva (P0)<br/>Matriz roles + 2 Contactos + API bypass + KB-C06"] --> GATE["Gate de Seguridad<br/>0 accesos cruzados críticos"]
    GATE --> P2["US-07.2 — Pruebas End-to-End (P0)<br/>Aprobación · Rechazo · Devolución · Bordes"]
    P3["US-07.3 — Offline y conflictos (P0 / Condicional KB-C02)<br/>Dispositivo móvil físico · Modo avión · Concurrencia"] --> RELEASE["Handoff QA → EPIC 08<br/>US-08.2 Demo · US-08.3 Reutilización"]
    P2 --> RELEASE
```

---

## 3. Catálogo de especificaciones, prompts y correspondencias

### Plantillas transversales reutilizadas

| Plantilla | Uso en EPIC 07 |
|---|---|
| [SPEC_TEMPLATE.md](../templates/SPEC_TEMPLATE.md) | Especificación SDD de estrategia, matrices de prueba y criterios por historia |
| [PLAN_TEMPLATE.md](../templates/PLAN_TEMPLATE.md) | Plan de pruebas ejecutable, matriz de identidades sintéticas y orden de escenarios |
| [TASKS_TEMPLATE.md](../templates/TASKS_TEMPLATE.md) | Desglose de tareas (`US-07.X.TNN`) y preparación documental (`KB-US-07.X-R01`) |
| [EVIDENCE_TEMPLATE.md](../templates/EVIDENCE_TEMPLATE.md) | Registro formal de resultados (`aprobado / fallido / no ejecutado / bloqueado`) compatible con Anexo D |
| [HANDOFF_TEMPLATE.md](../templates/HANDOFF_TEMPLATE.md) | Traspaso de hallazgos, defectos y estado verificado hacia [EPIC 08](../epic-08/README.md) |

### Secuencia recomendada de historias

| Orden | Historia | Spec SDD (BORRADOR) | Prompt AI-first (4 fases) | Prioridad / Sprint / Est. | Dependencias (Backlog V1.1) | Correspondencia propuesta con Plan Consolidado *(referencia, no 1:1 ni suma de horas — [KB-C04](../../../knowledge/CONFLICTS.md#kb-c04))* |
|---:|---|---|---|---|---|---|
| 1 | [US-07.1](../../CaseFlow_Product_Backlog_V1.1.md#us-071--validar-seguridad-efectiva) — Validar seguridad efectiva | [specs/US-07.1-spec.md](specs/US-07.1-spec.md) | [prompts/01-us-07-1-validate-effective-security.md](prompts/01-us-07-1-validate-effective-security.md) | `P0` · S4 · `5 h` | `US-01.1`, `US-03.1`, `US-04.2` | `0.01`, `A.08`, `C.05` — **Núcleo (MVP)** |
| 2 | [US-07.2](../../CaseFlow_Product_Backlog_V1.1.md#us-072--pruebas-end-to-end) — Pruebas end-to-end | [specs/US-07.2-spec.md](specs/US-07.2-spec.md) | [prompts/02-us-07-2-e2e-testing.md](prompts/02-us-07-2-e2e-testing.md) | `P0` · S4 · `6 h` | `US-01.5`, `US-02.4`, `US-03.5`, `US-05.1`, `US-05.4` | `T.02` *(sección de test finales)* — **Núcleo (MVP)** |
| 3 | [US-07.3](../../CaseFlow_Product_Backlog_V1.1.md#us-073--pruebas-offline-y-conflictos) — Pruebas offline y conflictos | [specs/US-07.3-spec.md](specs/US-07.3-spec.md) | [prompts/03-us-07-3-offline-conflict-testing.md](prompts/03-us-07-3-offline-conflict-testing.md) | `P0` *(condicional por [KB-C02](../../../knowledge/CONFLICTS.md#kb-c02))* · S4 · `4 h` | `US-02.6` | `F.05` — **Condicional (plan completo)** |

---

## 4. Conflictos, riesgos y reglas de oro de QA

1. **Aislamiento vs privilegios actuales (`[OBSERVADO]`, [KB-C06](../../../knowledge/CONFLICTS.md#kb-c06) / [KB-Q05](../../../knowledge/OPEN_QUESTIONS.md)):** el [Informe de Seguridad](../epic-01/reports/CaseFlow_Security_Implementation_Report.md) muestra 7 tablas `OrganizationOwned` (solo profundidad `Global`) y `Read: Local` en `CaseFlow - Technician` sobre `al_request`, `al_workitem` y `al_workreport`. `US-07.1` DEBE probar este comportamiento en vivo y documentar tanto el resultado como la decisión acordada (`0.01`/`A.08`), sin recrear tablas destructivamente sin aprobación.
2. **Offline obligatorio vs condicional ([KB-C02](../../../knowledge/CONFLICTS.md#kb-c02) / [KB-Q01](../../../knowledge/OPEN_QUESTIONS.md) / [KB-Q07](../../../knowledge/OPEN_QUESTIONS.md)):** si offline se mantiene en alcance, `US-07.3` exige pruebas reales en **dispositivo móvil físico con Power Apps Mobile** (nunca en navegador ni con mocks). Si producto decide excluir offline del MVP (`ADR-009`), `US-07.3` se registra formalmente como `Condicional diferido / No ejecutado`, sin marcar ningún CA como `aprobado`.
3. **Verificación del entorno (`EmailTrial` — Spec v2, Sec. 17.7):** antes de ejecutar suites QA en DEV, verificar vigencia y estado `Managed` del entorno (`[OBSERVADO]` como `OrgType: EmailTrial` en [Discovery Baseline](../epic-05/specs/00-discovery-baseline.md), Sec. 1.1).
4. **Seguridad de notificaciones en QA (`al_TestNotificationOverrideEmail` / `al_NotificationsEnabled`):** toda prueba E2E con flujos activos debe usar exclusivamente cuentas/buzones sintéticos autorizados (véase [Informe de Environment Variables](../epic-01/reports/CaseFlow_EnvironmentVariables_Implementation_Report.md), Sec. 5) para impedir envíos accidentales a destinatarios reales.
5. **Cero secretos ni PII real en evidencias:** todas las capturas, payloads HTTP, Run IDs saneados y tablas de resultados deben omitir tokens, cookies, contraseñas, correos reales, URLs reales de entorno y GUIDs privados.

---

## 5. Checklist maestro de seguimiento de EPIC 07

> **Regla:** todas las casillas permanecen sin marcar hasta registrar aprobación humana de cada Spec y evidencias ejecutadas en DEV / dispositivo físico.

- [ ] **US-07.1 — Validar seguridad efectiva:** Spec aprobada · Identidades sintéticas con roles base y específicos (`T01`) · Pruebas de acceso directo, URL, Portal Web API y Dataverse Web API con 2 contactos y roles internos (`T02`) · Auditoría de columnas sensibles (`al_internalnotes`, `al_errordetail`), ownership y `KB-C06` (`T03`) · `US-07.1/CA-01`, `CA-02`, `CA-03` y negativos con evidencia real.
- [ ] **US-07.2 — Pruebas end-to-end:** Spec aprobada · Casos de aprobación, rechazo, devolución y bordes preparados (`T01`) · Ejecución completa portal → resolución → consulta (`T02`) · Evidencias correlacionadas (`al_request`, `al_statushistory`, `al_assignment`, `al_workreport`, `al_review`, `al_resolution`, `al_communicationlog`, Flow Run IDs) y 0 defectos críticos abiertos (`T03`) · `US-07.2/CA-01`, `CA-02`, `CA-03` con evidencia real.
- [ ] **US-07.3 — Pruebas offline y conflictos:** Decisión `KB-Q01`/`KB-Q07` confirmada · Spec aprobada · Modo avión y reinicio en dispositivo móvil físico (`T01`) · Reasignación y edición concurrente (`T02`) · Errores de sincronización e idempotencia con `al_clientoperationid` (`T03`) · `US-07.3/CA-01`, `CA-02`, `CA-03` con evidencia física real *(o cierre condicional explícito si offline sale de la entrega)*.
- [ ] **Cierre de QA y traspaso:** Revisión cruzada Kevin + María · Registro de defectos y riesgos residuales · Handoff a [EPIC 08](../epic-08/README.md) (`US-08.2` Demo).
