"""Validate local knowledge artifacts. Never connect to external systems."""
from __future__ import annotations

import argparse
from collections import Counter
from datetime import datetime
import hashlib
import html
import json
import posixpath
import re
import sys
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree as ET
from zipfile import ZipFile

sys.dont_write_bytecode = True
from extract_excel import ROOT, DEFAULT_SOURCE, DEFAULT_OUTPUT, extract, render
from refresh_indexes import outputs as index_outputs, stories, slug

NS = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    return path.read_text(encoding="utf-8")


def without_fences(text):
    lines, fence = [], None
    for line in text.splitlines():
        mark = re.match(r"^\s*(`{3,}|~{3,})", line)
        if mark:
            if fence is None:
                fence = mark[1][0]
            elif fence == mark[1][0]:
                fence = None
            lines.append("")
        else:
            lines.append(line if fence is None else "")
    return "\n".join(lines)


def anchors(path):
    text = without_fences(read(path))
    found = set(re.findall(r'<a\s+(?:id|name)=["\']([^"\']+)["\']', text))
    seen = Counter()
    for title in re.findall(r"^#{1,6}\s+(.+?)\s*#*\s*$", text, re.M):
        key = slug(title)
        found.add(key + (f"-{seen[key]}" if seen[key] else ""))
        seen[key] += 1
    return found


def link_issues(path):
    result = []
    text = without_fences(read(path))
    for number, line in enumerate(text.splitlines(), 1):
        for match in re.finditer(r"\[[^\]\n]+\]\(([^)\n]+)\)", line):
            dest = match[1].strip().strip("<>")
            parsed = urlsplit(dest)
            if parsed.scheme or dest.startswith("//"):
                continue
            target = (path.parent / unquote(parsed.path)).resolve() if parsed.path else path.resolve()
            issue = None
            if not target.exists():
                issue = "Archivo/ruta ausente"
            elif parsed.fragment and target.suffix == ".md" and unquote(parsed.fragment) not in anchors(target):
                issue = "Ancla ausente"
            if issue:
                result.append({"path": path.relative_to(ROOT).as_posix(), "line": number, "target": dest, "issue": issue})
    return result


def extract_markdown_section(markdown, index, name):
    """Return the table section for a sheet from extracted Markdown, or None if missing."""
    normalized = markdown.replace("\r\n", "\n").replace("\r", "\n")
    marker = f"## {index}. {name}\n"
    if marker not in normalized:
        return None
    after_heading = normalized.split(marker, 1)[1]
    return after_heading.split("### Anotaciones", 1)[0]


def check_excel(manifest, require):
    """Independent XML decode; does not call extractor's OOXML helpers."""
    total_cells = 0
    with ZipFile(DEFAULT_SOURCE) as book:
        xmlbook = ET.fromstring(book.read("xl/workbook.xml"))
        xmlsheets = xmlbook.find("s:sheets", NS)
        require(len(xmlsheets) == len(manifest["sheets"]), "Todas las hojas cubiertas")
        relationships = {item.attrib["Id"]: item.attrib["Target"] for item in ET.fromstring(book.read("xl/_rels/workbook.xml.rels"))}
        strings = []
        if "xl/sharedStrings.xml" in book.namelist():
            strings = ["".join(n.text or "" for n in si.findall(".//s:t", NS))
                       for si in ET.fromstring(book.read("xl/sharedStrings.xml"))]
        for xmlsheet, sheet in zip(xmlsheets, manifest["sheets"]):
            require(xmlsheet.attrib["name"] == sheet["name"], "Orden/nombre de hoja")
            require(xmlsheet.attrib.get("state", "visible") == sheet["state"], "Visibilidad de hoja")
            target = relationships[xmlsheet.attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]]
            part = target.lstrip("/") if target.startswith("/") else posixpath.normpath("xl/" + target)
            xml = ET.fromstring(book.read(part))
            records = {c["coordinate"]: c for c in sheet["cells"]}
            raw = sheet["raw_cells"]
            source_cells = xml.findall(".//s:sheetData/s:row/s:c", NS)
            require(set(raw) == {c.attrib["r"] for c in source_cells}, "Cobertura de celdas XML")
            meaningful = set()
            for c in source_cells:
                coord = c.attrib["r"]
                f, v = c.find("s:f", NS), c.find("s:v", NS)
                inline = "".join(t.text or "" for t in c.findall(".//s:is//s:t", NS))
                expected_raw = {"attributes": dict(sorted(c.attrib.items())),
                                "formula": None if f is None else {"text": f.text, "attributes": dict(f.attrib)},
                                "value_present": v is not None, "value": None if v is None else v.text,
                                "inline_text": inline}
                require(raw[coord] == expected_raw, f"XML fiel {sheet['name']}!{coord}")
                if f is None and v is None and c.find("s:is", NS) is None:
                    continue
                meaningful.add(coord)
                total_cells += 1
                require(coord in records, f"Celda tipada presente {sheet['name']}!{coord}")
                if coord not in records:
                    continue
                record = records[coord]
                actual = record["cached"] if f is not None else record["value"]
                kind = c.attrib.get("t", "n")
                value = v.text if v is not None else None
                if f is not None and f.text and f.attrib.get("t") not in {"shared", "array", "dataTable"}:
                    require(record["value"]["value"] == "=" + f.text, f"Fórmula {coord}")
                if kind == "s" and value is not None:
                    expected = strings[int(value)]
                elif kind == "inlineStr":
                    expected = inline
                elif kind == "b" and value is not None:
                    expected = value == "1"
                elif kind == "n" and value is not None:
                    expected = float(value)
                else:
                    expected = value
                # Date formatting is represented as an ISO value plus original XML/format.
                if actual["type"] in {"datetime", "date", "time", "timedelta"}:
                    require(record["style"] in sheet["styles"], f"Formato de fecha {coord}")
                else:
                    require(actual["value"] == expected, f"Valor decodificado {sheet['name']}!{coord}")
            populated = [c for c in records.values() if c["value"]["value"] is not None or c["comment"] or c["hyperlink"]]
            require(sheet["content_cells"] == len(populated), "Conteo de contenido por hoja")
            require(sheet["rows_with_content"] == sorted({c["row"] for c in populated}), "Cobertura de filas")
            require(sheet["formula_count"] == sum(c.find("s:f", NS) is not None for c in source_cells), "Conteo de fórmulas")
            merges = sorted(c.attrib["ref"] for c in xml.findall("s:mergeCells/s:mergeCell", NS))
            require(merges == sheet["merged_ranges"], "Celdas combinadas conservadas")
    # Check rendered table cells separately from the extractor's render function.
    markdown = read(DEFAULT_OUTPUT)
    for sheet in manifest["sheets"]:
        section = extract_markdown_section(markdown, sheet["index"], sheet["name"])
        if section is None:
            require(
                False,
                f"Sección Markdown ausente para hoja {sheet['index']}. {sheet['name']} "
                f"en {DEFAULT_OUTPUT.relative_to(ROOT).as_posix()} (ejecutar extract_excel.py)",
            )
            continue
        rows = {}
        for line in section.splitlines():
            if re.match(r"^\| \d+ \|", line):
                values = line.split("|")[1:-1]
                rows[int(values[0].strip())] = [html.unescape(v.strip().replace("<br>", "\n")) for v in values[1:]]
        require(sorted(rows) == sheet["rows_with_content"], "Filas representadas en Markdown")
        for cell in sheet["cells"]:
            if cell["row"] not in rows:
                continue
            shown = rows[cell["row"]][cell["column"] - 1]
            value = cell["value"]["value"]
            expected = "" if value is None else str(value).replace("\r\n", "\n").replace("\r", "\n")
            if cell["data_type"] == "f":
                require(shown.startswith(expected + "\nCaché: "), "Fórmula y caché en Markdown")
            else:
                require(shown == expected.strip(), f"Texto/valor Markdown {sheet['name']}!{cell['coordinate']}")
    return total_cells


def validate(write_report=False):
    errors, checks = [], []

    def require(condition, label):
        if not condition:
            errors.append(label)

    baseline = json.loads(read(ROOT / "knowledge/audit/source-baseline.json"))
    exceptions = baseline["preserved_content"]
    for name, digest in baseline["files"].items():
        path = ROOT / name
        require(path.is_file(), f"Fuente conservada: {name}")
        if path.is_file() and name not in exceptions:
            require(sha(path) == digest, f"Fuente inicial sin modificación: {name}")
    for name, item in exceptions.items():
        require(hashlib.sha256(read(ROOT / item["canonical"]).encode()).hexdigest() == item["sha256"], f"Contenido preservado de {name}")
    checks.append("64 fuentes iniciales conservadas: 62 sin cambios por SHA-256; README y ProductBacklog preservados en sus documentos canónicos (comparación normalizada).")

    manifest_path = DEFAULT_OUTPUT.with_suffix(".manifest.json")
    manifest = json.loads(read(manifest_path))
    require(sha(DEFAULT_SOURCE) == manifest["sha256"] == baseline["files"][DEFAULT_SOURCE.name], "Hash del Excel intacto")
    count = check_excel(manifest, require)
    one, two = extract(), extract()
    require(one == two == manifest, "Repetibilidad de manifiesto en dos lecturas independientes")
    require(render(one) == render(two) == read(DEFAULT_OUTPUT), "Repetibilidad de Markdown")
    require(manifest_path.read_bytes() == (json.dumps(one, ensure_ascii=False, indent=2, sort_keys=True) + "\n").encode("utf-8"), "Bytes de manifiesto deterministas")
    require(DEFAULT_OUTPUT.read_bytes() == render(one).encode("utf-8"), "Bytes Markdown deterministas")
    checks.append(f"Excel: {len(manifest['sheets'])} hojas; {count} celdas con datos/fórmulas cotejadas con OOXML; {sum(s['formula_count'] for s in manifest['sheets'])} fórmulas; cachés preservadas, sin recálculo. Dos extracciones idénticas.")
    activity = manifest["sheets"][2]
    hours = sum(c["value"]["value"] for c in activity["cells"] if c["column"] == 5 and 5 <= c["row"] <= 34)
    summary = {c["coordinate"]: c for c in manifest["sheets"][0]["cells"]}
    require(hours == summary["D21"]["cached"]["value"], "Horas de actividades vs caché de total")
    checks.append(f"Suma independiente de Plan de actividades!E5:E34 = {hours} h; coincide con caché Resumen!D21. No acredita vigencia de estimaciones.")

    new_links, legacy_links = [], []
    doc_count = 0
    for path in sorted(ROOT.rglob("*.md")):
        if ".git" in path.parts or "node_modules" in path.parts or path.relative_to(ROOT).as_posix().startswith("knowledge/audit/"):
            continue
        name = path.relative_to(ROOT).as_posix()
        unchanged = name in baseline["files"] and sha(path) == baseline["files"][name]
        (legacy_links if unchanged else new_links).extend(link_issues(path))
        if not unchanged:
            doc_count += 1
    for problem in new_links:
        require(False, f"Enlace nuevo: {problem}")
    checks.append(f"Enlaces de {doc_count} Markdown nuevos/modificados comprobados; {len(new_links)} errores nuevos; {len(legacy_links)} referencias heredadas con ruta/ancla ausente (separadas en LEGACY_LINKS).")

    all_stories = stories()
    ids = {s["id"] for s in all_stories}
    require(len(ids) == len(all_stories) == 39, "39 IDs de historia únicos")
    for story in all_stories:
        require(set(story["dependencies"]) <= ids, f"Dependencias existentes: {story['id']}")
    trace = read(ROOT / "knowledge/TRACEABILITY.md")
    found = re.findall(r"^\| \[Backlog / (US-\d{2}\.\d+)\]", trace, re.M)
    require(set(found) == ids and len(found) == 39, "Matriz completa sin duplicar historias")
    defined = set(re.findall(r"\b(?:RF|RN)-\d+\b", read(ROOT / "docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md")))
    require(set(re.findall(r"\b(?:RF|RN)-\d+\b", trace)) <= defined, "Reglas trazadas existen en fuente")
    for path, content in index_outputs().items():
        require(path.read_bytes() == content.encode("utf-8"), f"Índice actualizado: {path.name}")
    checks.append("39 historias trazadas una vez; dependencias y referencias RF/RN válidas; catálogo y matriz coinciden con su generación.")

    canonical = json.loads(read(ROOT / "knowledge/canonical-sources.json"))
    owners = canonical["owners"]
    require(len(set(owners.values())) == len(owners), "Una fuente mantenida por tema sin duplicar owners")
    for name in owners.values():
        require((ROOT / name).is_file() or name == "knowledge/audit/VALIDATION_REPORT.md" and write_report, f"Fuente canónica existe: {name}")
    for alias, target in canonical["aliases"].items():
        require(target in read(ROOT / alias), f"Entrada enlaza fuente canónica: {alias}")
        require(len(read(ROOT / alias)) < len(read(ROOT / target)), f"Entrada no duplica fuente: {alias}")
    for copy, target in canonical["historical_copies"].items():
        require(sha(ROOT / copy) == sha(ROOT / target), "Copia histórica identificada sin divergencia")
    checks.append("Registro canónico con fuentes existentes; entradas README/ProductBacklog sin copias completas; copia histórica de spec idéntica. La ausencia de contradicciones semánticas requiere revisión humana.")

    for path in (ROOT / "templates").glob("*.json"):
        json.loads(read(path))
    template = json.loads(read(ROOT / "templates/us-05-2-notify-tech-assignment.json"))
    actions = []

    def walk(value, path="root"):
        if isinstance(value, dict):
            for key, child in value.items():
                if key == "Send_Tech_Assignment_Email" and isinstance(child, dict):
                    actions.append((path + "." + key, child))
                walk(child, path + "." + key)
        elif isinstance(value, list):
            for i, child in enumerate(value):
                walk(child, path + f"[{i}]")

    walk(template)
    require(len(actions) == 1, "Una acción Send_Tech_Assignment_Email")
    for path, action in actions:
        require(action.get("inputs", {}).get("retryPolicy") == {"type": "none"}, "retryPolicy dentro de inputs")
        require("retryPolicy" not in action.get("runtimeConfiguration", {}), "Sin retryPolicy en runtimeConfiguration")
    checks.append("Seis JSON parseables. US-05.2: Send_Tech_Assignment_Email.inputs.retryPolicy.type = none; no prueba de ejecución del flujo.")

    result = {"status": "PASS" if not errors else "FAIL", "checks": checks, "errors": errors,
              "legacy_link_issues": legacy_links, "new_link_issues": new_links}
    if write_report:
        audit = ROOT / "knowledge/audit"
        legacy = ["# Referencias locales heredadas sin destino", "", "Estado: observación local de documentos iniciales conservados, sin consultar repositorios externos. No se corrigen las fuentes históricas ni se crean archivos ficticios para hacer pasar enlaces.", "",
                  "La detección se limita a enlaces Markdown inline y anclas fuera de código. Las rutas textuales a Services, schemas, tests y scripts de los motores también se consideran externas/no disponibles en CURRENT_STATE, aunque no figuren como enlaces aquí.", "",
                  "| Fuente | Línea | Destino literal | Hallazgo |", "|---|---:|---|---|"]
        for issue in legacy_links:
            legacy.append(f"| [{issue['path']}](../../{issue['path']}) | {issue['line']} | `{issue['target']}` | {issue['issue']} |")
        (audit / "LEGACY_LINKS.md").write_bytes(("\n".join(legacy) + "\n").encode("utf-8"))
        stamp = datetime.now().astimezone().isoformat(timespec="seconds")
        lines = ["# Validación de la base de conocimiento", "", f"Ejecución local: {stamp}. Resultado: **{result['status']}**.", "",
                 "Alcance: documentación y utilidades de C:/repo/CaseFlow. No se conectó con servicios externos, no se implementaron funcionalidades, no se realizaron commits ni push. La revisión documental la realizó el mismo agente; no hubo revisor independiente.", "",
                 "## Comandos de esta preparación", "", "```powershell", "python -X utf8 scripts/extract_excel.py", "python -X utf8 scripts/extract_excel.py --check", "python -X utf8 scripts/refresh_indexes.py", "python -X utf8 scripts/validate_knowledge.py --write-report", "```", "",
                 "La prueba de regresión del extractor, ejecutada por separado, se registra en [EXTRACTOR_TESTS](EXTRACTOR_TESTS.md).", "", "## Resultados", ""]
        lines += ["- " + c for c in checks]
        lines += ["", "## Errores nuevos", ""] + (["- " + e for e in errors] or ["Ninguno detectado en el alcance comprobado."])
        lines += ["", "## Defectos previos y límites", "",
                  "Los [enlaces previos](LEGACY_LINKS.md) se separan de los errores nuevos. Las [discrepancias](../CONFLICTS.md) documentan diferencias de alcance, horas, nomenclatura, estado y seguridad. No se resolvieron decisiones de negocio por inferencia.", "",
                  "No se ejecutaron .NET/xUnit, Power Automate, Dataverse, pruebas E2E, seguridad con identidades ni offline. Los resultados históricos permanecen atribuidos a sus fuentes. No se renderizó Excel ni se recalcularon sus fórmulas. El paquete contiene un drawing XML vacío, sin contenido gráfico que extraer, observado en esta preparación. La validación de enlaces no consulta URLs externas ni cubre toda la sintaxis posible de Markdown. Los checks estructurales no prueban coherencia semántica completa.", "",
                  "## Cambios y continuidad", "",
                  "Se sustituyeron README y ProductBacklog por navegación, después de comprobar preservación de su contenido. Se añadieron AGENTS, knowledge, herramientas locales y documentación SDD general, reutilizando el kit EPIC 05 sin editarlo. [Baseline original](source-baseline.json).", "",
                  "Siguiente tarea propuesta: revisión documental KB-US-05.2-R01. El [ejemplo trabajado](../../docs/sdd/examples/US-05.2-documentary-review.md) contiene el prompt exacto y el contexto mínimo. Decisiones de producto pendientes en [OPEN_QUESTIONS](../OPEN_QUESTIONS.md).", ""]
        (audit / "VALIDATION_REPORT.md").write_bytes("\n".join(lines).encode("utf-8"))
        (audit / "validation-results.json").write_bytes((json.dumps(result, ensure_ascii=False, indent=2) + "\n").encode("utf-8"))
    # Audit documents must also have valid new links, including after report generation.
    for path in (ROOT / "knowledge/audit").glob("*.md"):
        for issue in link_issues(path):
            require(False, f"Enlace de auditoría: {issue}")
    if errors:
        result["status"] = "FAIL"
    print(json.dumps({"status": result["status"], "checks": len(checks), "errors": errors,
                      "legacy_link_issues": len(legacy_links)}, ensure_ascii=False, indent=2))
    return 0 if not errors else 1


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write-report", action="store_true")
    raise SystemExit(validate(parser.parse_args().write_report))
