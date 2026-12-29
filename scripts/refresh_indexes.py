"""Regenerate source inventory and explicit trace links without inventing relationships."""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from extract_excel import ROOT, escaped

BACKLOG = ROOT / "docs/CaseFlow_Product_Backlog_V1.1.md"
BASELINE = ROOT / "knowledge/audit/source-baseline.json"
SPEC = "docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md"


def slug(text):
    text = re.sub(r"[`*_]", "", text).lower()
    return re.sub(r"[^\w\- ]", "", text, flags=re.UNICODE).replace(" ", "-")


def stories():
    content = BACKLOG.read_text(encoding="utf-8")
    matches = list(re.finditer(r"^#### (US-\d{2}\.\d+) — (.+)$", content, re.M))
    result = []
    for i, match in enumerate(matches):
        block = content[match.end():matches[i + 1].start() if i + 1 < len(matches) else content.index("## 5. Plan de capacidad")]
        deps = re.search(r"\*\*Dependencias:\*\* (.+)", block).group(1)
        result.append({"id": match[1], "title": match[2], "anchor": slug(match[1] + " — " + match[2]),
                       "dependencies": re.findall(r"US-\d{2}\.\d+", deps),
                       "criteria": sorted(set(re.findall(r"CA-\d+", block))), "block": block})
    return result


def source_info(path):
    if path == "LICENSE":
        return "Repositorio", "Licencia original", "Sin versión documental", "Gobierno del repositorio"
    if path.endswith(".xlsx"):
        return "CaseFlow", "Plan por incrementos; datos y fórmulas", "Sin versión funcional declarada; metadatos de creación 2026-12-15", "Extracción, backlog y conflictos"
    if path.startswith("templates/"):
        return "Motor Power Automate / CaseFlow", "Plantilla JSON local; no flujo certificado", "schemaVersion del propio JSON", "Arquitectura, trazabilidad y ejemplo"
    if path in {"README.md", "ProductBacklog.md"}:
        return "CaseFlow", "Entrada de navegación; contenido original preservado en fuente canónica", "Antes: spec v2 / backlog V1.1; ahora índice", "Índice y fuentes canónicas"
    if "CaseFlow_Especificacion" in path:
        return "CaseFlow", "Diseño objetivo" + ("; copia histórica no canónica" if "reports/" in path else "; fuente canónica de requisitos"), "v2.0; 2026-12-12; borrador", "Visión, dominio, modelo, reglas, seguridad"
    if "Product_Backlog" in path:
        return "CaseFlow", "Planificación canónica de historias", "V1.1; 2026-12-14; propuesta", "Backlog y trazabilidad"
    if "/prompts/" in path:
        return "CaseFlow / herramientas", "Prompt histórico; no instrucción activa", "Sin versión uniforme; consultar fuente", "Workflow y descubrimiento de alcance"
    if "/templates/" in path:
        return "EPIC 05", "Plantilla documental SDD existente", "Sin versión declarada", "Workflow; conservar especialización"
    if "/evidences/" in path:
        return "US-05.2 / motor", "Evidencia narrativa reportada", "2026-12-15; revisión c7b9de4 declarada con cambios locales", "Estado, trazabilidad, conflictos"
    if "/reports/" in path:
        day = "15" if "EnvironmentVariables" in path else "14"
        return "CaseFlow / motor Dataverse", "Informe de implementación y comprobaciones reportadas", f"2026-12-{day}", "Estado, modelo y seguridad"
    if "/specs/" in path:
        return "EPIC 05 / motor", "Spec o discovery; contiene estados y acuerdos reportados", "2026-12-15; foundation v1.1 cuando aplica", "Contratos, trazabilidad, estado"
    if "/epic-05/" in path:
        return "EPIC 05", "Guía y controles de operación", "Sin versión uniforme; consultar fuente", "Workflow y controles específicos"
    kind = "Informe histórico del motor" if any(w in path for w in ("REPORT", "AUDIT", "PULL_REQUEST")) else "Guía técnica del motor"
    return "Motor Power Automate", kind, "Round 1 / v1 o v2 según fuente; no versión global", "Arquitectura de herramientas, límites y enlaces heredados"


def catalog():
    original = json.loads(BASELINE.read_text(encoding="utf-8"))["files"]
    lines = ["# Catálogo de fuentes y autoridad", "", "Estado: inventario de las 64 fuentes iniciales, inspeccionadas localmente el 15-12-2026. Generado por scripts/refresh_indexes.py; metadatos documentales son declaraciones de las fuentes, no validación externa.", "",
             "## Responsabilidad por tema", "",
             "| Tema | Fuente mantenida | Cómo interpretar autoridad |", "|---|---|---|",
             f"| Requisitos y reglas | [Spec v2](../{SPEC}), secciones 1–23 | Comportamiento objetivo; conserva estado de borrador |",
             "| Plan y prioridades | [Backlog V1.1](../docs/CaseFlow_Product_Backlog_V1.1.md), secciones 3–7 | Propuesta de 39 historias; estados no se actualizan por inferencia |",
             "| Contratos EPIC 04 consumidos por EPIC 05 | [Discovery](../docs/sdd/epic-05/specs/00-discovery-baseline.md), sección 3 | Acuerdos reportados; despliegue separado |",
             "| Diseño por historia EPIC 05 | [Specs](../docs/sdd/epic-05/README.md), sección 3 | Cada spec mantiene criterios y contrato de su historia |",
             "| Evidencias históricas | Informes EPIC 01 y [evidencia US-05.2](../docs/sdd/epic-05/evidences/US-05.2-evidence.md) | Resultados atribuidos a autores/fecha; no ejecuciones de esta sesión |",
             "| Observación local | [CURRENT_STATE](CURRENT_STATE.md), [validación](audit/VALIDATION_REPORT.md) | Solo alcance comprobado en este repositorio |",
             "| Actividades originales del Excel | [Libro](../CaseFlow_Plan_Siguientes_Pasos.xlsx), [extracción](extracted/CaseFlow_Plan_Siguientes_Pasos.md) | Fuente original y vista generada; no reemplaza prioridades del backlog |", "",
             "[Registro canónico legible por scripts](canonical-sources.json). La fecha más reciente no da prioridad normativa. Una evidencia no cambia por sí sola el requisito; un requisito no demuestra implementación. Ante discrepancia, enlazar ambas fuentes y registrar el impacto en [CONFLICTS](CONFLICTS.md).", "",
             "## Inventario por archivo", "", "Los hashes originales están en [source-baseline.json](audit/source-baseline.json). Los derivados nuevos se navegan desde [INDEX](INDEX.md), [WORKFLOW](../docs/sdd/WORKFLOW.md) y [scripts](../scripts/README.md).", "",
             "| Fuente | Ámbito | Naturaleza / propósito | Versión o fecha declarada | Relación con derivados |", "|---|---|---|---|---|"]
    for path in original:
        info = source_info(path)
        lines.append(f"| [{path}](../{path}) | " + " | ".join(escaped(x) for x in info) + " |")
    lines += ["", "## Copias y referencias externas", "",
              "El README inicial contenía la spec v2 y ProductBacklog era equivalente al backlog de docs normalizando finales de línea. Ambos ahora enlazan a la fuente canónica; sus hashes originales y comprobaciones de contenido están en la baseline. La copia de spec bajo EPIC 01 permanece histórica e idéntica por hash.", "",
              "Los informes referencian jotakv/allsetic-power-automate-engine y jotakv/allsetic-dataverse-engine. No se consultaron ni clonaron. Rutas Services, schemas, tests y scripts de PowerShell citadas corresponden a esos contextos y no deben asumirse disponibles aquí. Véase [enlaces previos](audit/LEGACY_LINKS.md).", ""]
    return "\n".join(lines)


def traceability():
    lines = ["# Matriz de trazabilidad", "", "Estado: vínculos explícitos de fuentes locales. Generado por scripts/refresh_indexes.py. No infiere implementación ni aprueba criterios. Conserva los 39 IDs del [backlog](../docs/CaseFlow_Product_Backlog_V1.1.md), sección 4.", "",
             "Cada fila relaciona fuente → requisito/regla explícitos → historia → spec → artefacto → evidencia → estado. `Pendiente` significa que no se ha establecido el vínculo en las fuentes inspeccionadas, no que la regla no aplique. Los CA se identifican junto con su historia. Dependencias se conservan según el backlog; no se presume que estén resueltas.", "",
             "| Fuente / sección | Requisito o regla explícitos | Historia | Especificación | Artefacto local | Prueba / evidencia | Estado y dependencias |", "|---|---|---|---|---|---|---|"]
    for story in stories():
        sid = story["id"]
        epic_num = sid.split("-")[1].split(".")[0]
        path = ROOT / f"docs/sdd/epic-{epic_num}/specs/{sid}-spec.md"
        spec_link, artifact, evidence = "Pendiente", "Pendiente", "Pendiente"
        text = story["block"]
        if path.exists():
            spec_link = f"[Spec {sid}](../{path.relative_to(ROOT).as_posix()})"
            text += "\n" + path.read_text(encoding="utf-8")
            candidates = list((ROOT / "templates").glob(sid.lower().replace(".", "-") + "-*.json"))
            artifact = " · ".join(f"[{p.name}](../{p.relative_to(ROOT).as_posix()})" for p in candidates) or "Pendiente"
        rules = sorted(set(re.findall(r"\b(?:RN|RF)-\d+\b", text)))
        rule_links = ", ".join(f"[{rule}](../{SPEC})" for rule in rules) or "Pendiente de mapeo RF/RN"
        state = "To Do en backlog; sin prueba de producto ejecutada aquí"
        if sid == "US-01.1":
            artifact = "[caseflow-mda.yaml](../contracts/dataverse/caseflow-mda.yaml) · [Sitemap](../contracts/dataverse/caseflow-mda-sitemap.xml) · `tests/e2e-mda/`"
            evidence = "[Evidencia US-01.1](../docs/sdd/epic-01/evidences/US-01.1-evidence.md) · [SDD E2E](../docs/sdd/epic-01/specs/CF-US011-E2E-001-mda-multirole-playwright.md)"
            state = "COMPLETADA y VERIFICADA en DEV (6/6 criterios PASS: Rungs 0–4 CLI/API 56/56 + E2E Playwright 6/6 cuentas sintéticas no-admin; CA-01 4/4, CA-02 10/10 subgrids, CA-03 0 duplicados, T-SEC-01 2/2+control, T-SEC-02 403 delta=0, T-NEG-01 ValidateApp 0 errores)"
        elif sid in {"US-01.2", "US-01.3", "US-01.6"}:
            resource = "al_caseflow_admin_forms.js" if sid == "US-01.6" else "al_caseflow_request_form.js"
            artifact = f"[{resource}](../apps/mda-webresources/{resource})"
            evidence = "[Readiness UX y pruebas Node](../docs/sdd/epic-01/evidences/EPIC-01-ux-readiness.md)"
            state = "UX/adaptadores locales con pruebas simuladas PASS; sin despliegue ni Rung 4; no cierra criterios de producto"
            if sid != "US-01.6":
                artifact += " · [caseflow_commands.js](../apps/mda-webresources/al_/scripts/caseflow_commands.js)"
                evidence += " · [Comandos MDA en DEV](../docs/sdd/epic-01/evidences/US-01.2-01.3-01.5-mda-commands-evidence.md)"
                state += "; comandos `caseflow_commands.js` desplegados en DEV (1.0.0.13–1.0.0.18) y probados E2E manual CF-001054"
        elif sid == "US-01.4":
            artifact = "[caseflow_commands.js](../apps/mda-webresources/al_/scripts/caseflow_commands.js) · [caseflow_decision.html](../apps/mda-webresources/al_/dialogs/caseflow_decision.html)"
            evidence = "[Evidencia US-04.4/04.5](../docs/sdd/epic-04/evidences/US-04.4-04.5-review-resolution-evidence.md)"
            state = "Botones Accept Report / Return for Correction y diálogo modal publicados en DEV (`dfef99c`); prueba simulada PASS; falta prueba manual en app real con segundo usuario"
        elif sid == "US-01.5":
            artifact = "[caseflow_commands.js](../apps/mda-webresources/al_/scripts/caseflow_commands.js) · [caseflow_decision.html](../apps/mda-webresources/al_/dialogs/caseflow_decision.html)"
            evidence = "[Comandos MDA en DEV](../docs/sdd/epic-01/evidences/US-01.2-01.3-01.5-mda-commands-evidence.md) · [Evidencia US-04.4/04.5](../docs/sdd/epic-04/evidences/US-04.4-04.5-review-resolution-evidence.md)"
            state = "Botones Approve / Reject / Move to Final Decision / Close Request y diálogo modal publicados en DEV (`dfef99c`); prueba simulada PASS; falta prueba manual en app real con segundo usuario"
        elif sid == "US-02.2":
            artifact = "apps/canvas/ (unpack `al_caseflow_e9295`, `scrMyTasks`)"
            evidence = "[Evidencia US-02.2](../docs/sdd/epic-02/evidences/US-02.2-evidence.md)"
            state = "Parcial: filtro de prioridad/estado corregido y Start vía `al_TransitionRequestStatus` publicados en DEV (26-12-2026); filtros no delegables"
        elif sid == "US-02.4":
            artifact = "apps/canvas/ (unpack `al_caseflow_e9295`)"
            evidence = "[Auditoría G-13](../docs/sdd/epic-02/evidences/G-13-canvas-audit.md) · [Evidencia US-02.4](../docs/sdd/epic-02/evidences/US-02.4-evidence.md)"
            state = "Envío online vía `al_SubmitWorkReport` y Start vía `al_TransitionRequestStatus` publicados en DEV y probados E2E (CF-001054); offline y bloqueo servidor (US-04.2) pendientes"
        elif sid in {"US-03.2", "US-03.3"}:
            artifact = "[portal-security-policy.yaml](../contracts/power-pages/portal-security-policy.yaml) · repo hermano `caseflow3-portal` · `tests/e2e-portal/`"
            evidence = "[Evidencia Demo 1](../docs/sdd/epic-03/evidences/US-03.2-03.3-demo-evidence.md) · [Evidencia CF-FIX-03](../docs/sdd/epic-03/evidences/CF-FIX-03-evidence.md)"
            state = "`CF-FIX-03` Fase A+B completadas en DEV (`2026-12-28`): EN/UX nativos en `caseflow3-portal` (100% paridad María), `al_sourcechannel` retirado de `Webapi/al_request/fields` y sellado server-side (`ValidateRequest`), `apps/power-pages/` retirado; `TC-01..TC-09` live (`NOT_EXECUTED`), `al_requeststatus`/`al_submittedon` (`KB-C15`/`KB-Q10`) y envío ciudadano (`KB-Q07`, Wave 2A) pendientes"
        elif sid == "US-03.5":
            artifact = "[portal-security-policy.yaml](../contracts/power-pages/portal-security-policy.yaml) · repo hermano `caseflow3-portal` (`MyDecisions.tsx`, `ResolutionDetails.tsx`, `resolutionService.ts`)"
            evidence = "[Evidencia US-03.5](../docs/sdd/epic-03/evidences/US-03.5-evidence.md) · [Evidencia US-04.4/04.5](../docs/sdd/epic-04/evidences/US-04.4-04.5-review-resolution-evidence.md)"
            state = "Verificado read-only en DEV (`2026-12-29`): paridad binaria Dataverse `exact_sha256=True`, `Webapi/al_resolution/*` + `CF - Applicant - Own Resolutions` (`Parent` solo lectura) activos, `T-NEG-01` `PASS` (`KB-C13`/`KB-Q09`); pendientes huérfanos en Power Pages Management (`9` desde `29-12-2026`, `545` totales) y pruebas interactivas autenticadas `CA-02`/`T-SEC-01`/assets HTTP `200`"
        elif sid == "US-04.1":
            artifact = "repo hermano `caseflow-plugins` (`TransitionRequestStatus.cs`, `net462`)"
            evidence = "[Evidencia US-04.1](../docs/sdd/epic-04/evidences/US-04.1-evidence.md) · [Evidencia CF-FIX-04](../docs/sdd/epic-04/evidences/CF-FIX-04-evidence.md)"
            state = "Desplegado y verificado en DEV (`CF-FIX-04` Fase B: 28/28 PASS no-admin `TEST-LAW-07`, `F-02`/`F-04`/`F-11`, `KB-C12` resuelto); transiciones compuestas pendientes"
        elif sid == "US-04.4":
            artifact = "repo hermano `caseflow-plugins` (`SubmitWorkReport.cs`, `ReviewWorkReport.cs`, `net462`)"
            evidence = "[Evidencia US-04.4](../docs/sdd/epic-04/evidences/US-04.4-evidence.md) · [Evidencia CF-FIX-04](../docs/sdd/epic-04/evidences/CF-FIX-04-evidence.md) · [Evidencia US-04.4/04.5](../docs/sdd/epic-04/evidences/US-04.4-04.5-review-resolution-evidence.md)"
            state = "`al_SubmitWorkReport` y `al_ReviewWorkReport` (Gate 1 aprobado `2026-12-29`, `US-04.4-G1`) integrados (327/327 Domain + 76/76 Adapter PASS offline) y verificados read-only en DEV (`0 DRIFT`); regresión funcional multi-rol Rung 4 pendiente"
        elif sid == "US-04.5":
            artifact = "repo hermano `caseflow-plugins` (`PublishResolution.cs`, `ResolutionRules.cs`, `net462`) · [caseflow.yaml](../contracts/dataverse/caseflow.yaml) (`G0-03`)"
            evidence = "[Evidencia US-04.4/04.5](../docs/sdd/epic-04/evidences/US-04.4-04.5-review-resolution-evidence.md)"
            state = "`al_PublishResolution` integrado (327/327 Domain + 76/76 Adapter PASS offline) y verificado read-only en DEV (`0 DRIFT`, `G0-03` sincronizado en `caseflow.yaml`); rectificación no habilitada; cierre manual confirmado (`KB-Q08`); regresión multi-rol pendiente"
        elif sid in {"US-04.2", "US-04.6"}:
            artifact = "repo hermano `caseflow-plugins` (`net462;net10.0` + DLL clásica `net462`, `ValidateRequest.cs`, `TableValidations.cs`)"
            evidence = "[Evidencia CF-FIX-04](../docs/sdd/epic-04/evidences/CF-FIX-04-evidence.md) · [Evidencia US-04.4/04.5](../docs/sdd/epic-04/evidences/US-04.4-04.5-review-resolution-evidence.md)"
            state = "6 validadores integrados (327/327 Domain + 76/76 Adapter PASS offline) y **`18/18` pasos Fase 1+2 verificados read-only `ACTIVE OK (0 DRIFT)` en DEV (`2026-12-29`)** (`KB-C14` exención `System Administrator` solo DEV); pendiente inmutabilidad de `al_statushistory`"
        elif sid == "US-04.3":
            artifact = "repo hermano `caseflow-plugins` (`AssignCaseWork.cs`, `net462`)"
            evidence = "[Evidencia US-04.3](../docs/sdd/epic-04/evidences/US-04.3-evidence.md) · [Evidencia CF-FIX-04](../docs/sdd/epic-04/evidences/CF-FIX-04-evidence.md)"
            state = "Desplegado y verificado en DEV (`CF-FIX-04` Fase B: `F-05`/`F-06`/`F-07` PASS no-admin; `ExecutePrivilegeName` `G-15` abierto)"
        elif epic_num == "05" and path.exists():
            contract = "[caseflow-epic05.yaml](../contracts/power-automate/caseflow-epic05.yaml)"
            drift = "[Reconciliación G-03](../docs/sdd/epic-05/evidences/G-03-drift-reconciliation.md)"
            artifact = contract if artifact == "Pendiente" else f"{artifact} · {contract}"
            if sid == "US-05.2":
                evidence = f"[Evidencia reportada](../docs/sdd/epic-05/evidences/US-05.2-evidence.md) · {drift}"
                state = "To Do vs activado/probado reportado; drift DEV 1.0.0.12 exportado y saneado; KB-C03"
            elif sid == "US-05.4":
                evidence = f"{drift} · [Evidencia US-04.4/04.5](../docs/sdd/epic-04/evidences/US-04.4-04.5-review-resolution-evidence.md)"
                state = "Reportado activado en DEV (`2026-12-29`) con `al_PortalBaseUrl` actualizado (`CF-001065` registro `RESOLVED` creado, fallo esperado sin correo); conciliación de drift pendiente antes de apply"
            elif sid == "US-05.5":
                evidence = drift
                state = "LAW-05 remediado en DEV (CF-LAW05-001): defaultValue vacío, 8/8 flujos saneados (exit 0); conciliación global pendiente antes de apply"
            else:
                evidence = drift
                state = "Spec, JSON congelado, contrato y snapshot saneado DEV 1.0.0.12 observados; conciliación pendiente antes de apply"
        elif path.exists():
            state = "Spec borrador SDD observada; artefacto/despliegue/pruebas pendientes"
        deps = ", ".join(story["dependencies"]) or "Sin dependencia interna en backlog"
        lines.append(f"| [Backlog / {sid}](../docs/CaseFlow_Product_Backlog_V1.1.md#{story['anchor']}) | {rule_links} | {sid} — {story['title']} | {spec_link} | {artifact} | {evidence} | {state}. Dependencias: {deps} |")
    lines += ["", "## Referencias explícitas del Excel", "",
              "Las actividades no tienen IDs US. Esta tabla conserva referencias literales a RF/RN/ADR sin asignarles historias por similitud. Fuente: [extracción](extracted/CaseFlow_Plan_Siguientes_Pasos.md), hoja Plan de actividades.", "",
              "| Fuente / fila | RF/RN/ADR citados | Historia / spec / artefacto / evidencia | Estado |", "|---|---|---|---|"]
    data = json.loads((ROOT / "knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.manifest.json").read_text(encoding="utf-8"))
    for sheet in data["sheets"]:
        for row in sheet["rows_with_content"]:
            content = " ".join(str(c["value"]["value"]) for c in sheet["cells"] if c["row"] == row)
            ids = sorted(set(re.findall(r"\b(?:RF|RN|ADR)-\d+\b", content)))
            if ids:
                lines.append(f"| [{sheet['name']} / fila {row}](extracted/CaseFlow_Plan_Siguientes_Pasos.md#hoja-{sheet['index']}) | {', '.join(ids)} | Pendiente de correspondencia | Referencia literal, sin prueba |")
    lines += ["", "## Evidencia local y rutas no disponibles", "",
              "Los informes de EPIC 01 describen componentes habilitadores, pero no demuestran por sí mismos la aceptación de una historia del backlog posterior. No se asignan a historias sin un vínculo expreso. El código y los tests de los motores no están aquí; véase [CURRENT_STATE](CURRENT_STATE.md).", "",
              "[Validación de esta preparación](audit/VALIDATION_REPORT.md) acredita herramientas documentales locales. [Ejemplo US-05.2](../docs/sdd/examples/US-05.2-documentary-review.md) mantiene una observación puntual y tareas de revisión sin sustituir la spec.", ""]
    return "\n".join(lines)


def outputs():
    return {ROOT / "knowledge/SOURCE_CATALOG.md": catalog(), ROOT / "knowledge/TRACEABILITY.md": traceability()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    for path, content in outputs().items():
        if args.check:
            if not path.exists() or path.read_bytes() != content.encode("utf-8"):
                raise SystemExit("STALE: " + str(path))
        else:
            path.write_bytes(content.encode("utf-8"))
    print("Source catalog and 39-story traceability: " + ("current" if args.check else "written"))


if __name__ == "__main__":
    main()
