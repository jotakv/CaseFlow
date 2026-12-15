"""Read an XLSX without saving it; emit deterministic Markdown and an audit manifest."""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import posixpath
from datetime import date, datetime, time, timedelta
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

import openpyxl
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = ROOT / "CaseFlow_Plan_Siguientes_Pasos.xlsx"
DEFAULT_OUTPUT = ROOT / "knowledge/extracted/CaseFlow_Plan_Siguientes_Pasos.md"
NS = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
REL = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"


def escaped(value):
    """Keep table cells inert, including literal pipes, HTML, newlines and backticks."""
    text = html.escape(str(value), quote=False).replace("\r\n", "\n").replace("\r", "\n")
    for old, new in (("\\", "&#92;"), ("|", "&#124;"), ("`", "&#96;"),
                     ("*", "&#42;"), ("_", "&#95;"), ("[", "&#91;"), ( "]", "&#93;")):
        text = text.replace(old, new)
    return text.replace("\n", "<br>")


def typed(value):
    if value is None:
        return {"type": "blank", "value": None}
    if isinstance(value, (datetime, date, time)):
        return {"type": type(value).__name__, "value": value.isoformat()}
    if isinstance(value, timedelta):
        return {"type": "timedelta", "value": value.total_seconds()}
    if isinstance(value, (str, bool, int, float)):
        return {"type": type(value).__name__, "value": value}
    # Array/data-table formula descriptors have no stable string representation.
    return {"type": type(value).__name__, "value": dict(vars(value))}


def raw_sheets(source):
    with ZipFile(source) as archive:
        rels = ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
        targets = {r.attrib["Id"]: posixpath.normpath(posixpath.join("xl", r.attrib["Target"]))
                   if not r.attrib["Target"].startswith("/") else r.attrib["Target"].lstrip("/")
                   for r in rels}
        workbook = ET.fromstring(archive.read("xl/workbook.xml"))
        result = []
        for sheet in workbook.find("s:sheets", NS):
            path = targets[sheet.attrib[REL]]
            xml = ET.fromstring(archive.read(path))
            cells = {}
            for cell in xml.findall(".//s:sheetData/s:row/s:c", NS):
                formula, value = cell.find("s:f", NS), cell.find("s:v", NS)
                cells[cell.attrib["r"]] = {
                    "attributes": dict(sorted(cell.attrib.items())),
                    "formula": None if formula is None else {"text": formula.text, "attributes": dict(formula.attrib)},
                    "value_present": value is not None,
                    "value": None if value is None else value.text,
                    "inline_text": "".join(t.text or "" for t in cell.findall(".//s:is//s:t", NS)),
                }
            result.append({"name": sheet.attrib["name"], "state": sheet.attrib.get("state", "visible"),
                           "part": path, "raw_cells": cells,
                           "xml_elements": sorted({e.tag.split("}")[-1] for e in xml.iter()}),
                           "extra_xml": [ET.tostring(e, encoding="unicode") for e in xml
                                         if e.tag.split("}")[-1] not in {"sheetData", "sheetViews", "sheetFormatPr", "cols", "dimension"}]})
        return result, sorted(archive.namelist())


def color(value):
    return None if value is None else dict(value)


def extract(source=DEFAULT_SOURCE):
    source = Path(source).resolve()
    initial = hashlib.sha256(source.read_bytes()).hexdigest()
    raw, parts = raw_sheets(source)
    formulas = openpyxl.load_workbook(source, data_only=False, rich_text=True)
    cached = openpyxl.load_workbook(source, data_only=True, rich_text=True)
    try:
        source_name = source.relative_to(ROOT).as_posix()
    except ValueError:
        source_name = source.name
    result = {"format_version": 1, "source": source_name, "sha256": initial,
              "reader": "openpyxl " + openpyxl.__version__, "recalculated": False,
              "package_parts": parts, "sheets": []}
    for index, raw_sheet in enumerate(raw, 1):
        sheet = formulas[raw_sheet["name"]]
        records, styles = [], {}
        for row in sheet.iter_rows():
            for cell in row:
                if cell.__class__.__name__ == "MergedCell":
                    continue
                if cell.value is None and not cell.comment and not cell.hyperlink and not cell.has_style:
                    continue
                sid = str(cell.style_id)
                styles[sid] = {"number_format": cell.number_format, "fill": cell.fill.patternType,
                               "foreground": color(cell.fill.fgColor), "background": color(cell.fill.bgColor),
                               "font_color": color(cell.font.color), "bold": cell.font.b,
                               "italic": cell.font.i, "wrap_text": cell.alignment.wrap_text}
                val = cell.value
                if type(val).__name__ == "CellRichText":
                    value = {"type": "rich_text", "value": str(val)}
                else:
                    value = typed(val)
                record = {"coordinate": cell.coordinate, "row": cell.row, "column": cell.column,
                          "data_type": cell.data_type, "value": value, "style": sid,
                          "cached": typed(cached[sheet.title][cell.coordinate].value) if cell.data_type == "f" else None,
                          "comment": {"author": cell.comment.author, "text": cell.comment.text} if cell.comment else None,
                          "hyperlink": {"target": cell.hyperlink.target, "location": cell.hyperlink.location,
                                        "display": cell.hyperlink.display, "tooltip": cell.hyperlink.tooltip} if cell.hyperlink else None}
                records.append(record)
        populated = [c for c in records if c["value"]["value"] is not None or c["comment"] or c["hyperlink"]]
        raw_sheet.update({"index": index, "dimension": sheet.calculate_dimension(),
                          "rows_with_content": sorted({c["row"] for c in populated}),
                          "content_cells": len(populated), "formula_count": sum(c["data_type"] == "f" for c in records),
                          "missing_formula_cache": sum(c["data_type"] == "f" and c["cached"]["value"] is None for c in records),
                          "merged_ranges": sorted(str(r) for r in sheet.merged_cells.ranges),
                          "hidden_rows": sorted(i for i, d in sheet.row_dimensions.items() if d.hidden),
                          "hidden_columns": sorted(i for i, d in sheet.column_dimensions.items() if d.hidden),
                          "conditional_formatting_count": len(sheet.conditional_formatting),
                          "data_validations_count": len(sheet.data_validations.dataValidation),
                          "tables": sorted(sheet.tables), "styles": styles, "cells": records})
        result["sheets"].append(raw_sheet)
    formulas.close()
    cached.close()
    if hashlib.sha256(source.read_bytes()).hexdigest() != initial:
        raise RuntimeError("Source changed during extraction")
    return result


def cell_text(cell):
    value = cell["value"]["value"]
    if cell["data_type"] == "f":
        formula = value if isinstance(value, str) else json.dumps(value, ensure_ascii=False, sort_keys=True)
        cache = cell["cached"]
        label = "sin resultado almacenado disponible" if cache["value"] is None else str(cache["value"]) + " (" + cache["type"] + ")"
        return escaped(formula) + "<br>Caché: " + escaped(label)
    return "" if value is None else escaped(value)


def render(data, output=DEFAULT_OUTPUT):
    import os
    source_path = ROOT / data["source"]
    source_link = Path(os.path.relpath(source_path, Path(output).parent)).as_posix()
    lines = ["# CaseFlow — Plan de siguientes pasos (extracción)", "",
             "> Generado por scripts/extract_excel.py. No editar manualmente.", "",
             f"Origen: [{data['source']}]({source_link}). SHA-256: `{data['sha256']}`.", "",
             f"Lector: {data['reader']}. Sin recálculo. Orden y visibilidad del libro conservados.", "",
             "## Cobertura", "",
             "| Hoja | Visibilidad | Rango | Filas con contenido | Celdas con contenido | Fórmulas | Sin caché |",
             "|---|---|---|---:|---:|---:|---:|"]
    for s in data["sheets"]:
        lines.append(f"| [{escaped(s['name'])}](#hoja-{s['index']}) | {s['state']} | {s['dimension']} | {len(s['rows_with_content'])} | {s['content_cells']} | {s['formula_count']} | {s['missing_formula_cache']} |")
    lines += ["", "## Interpretación y límites", "",
              "- Las coordenadas y los encabezados originales se conservan. Se omiten filas totalmente vacías; los números de fila permiten localizarlas.",
              "- Las celdas vacías se representan sin contenido. Los valores tipados y el XML original por celda están en el manifiesto JSON adjunto.",
              "- Fechas/horas se expresan en ISO; los formatos numéricos originales se listan por estilo. No se simula la presentación numérica de Excel.",
              "- Las fórmulas se muestran junto a la caché guardada por el productor. Una caché ausente no vale cero; una caché existente puede estar desactualizada.",
              "- Colores, negritas y formatos se registran como observaciones, sin asignarles significado de estado. Revisar las leyendas textuales antes de interpretar colores.",
              "- Markdown no reproduce layout, fuentes completas, bordes, anchos, gráficos, imágenes, validaciones interactivas ni ejecución de formato condicional. No se renderizó Excel.",
              "- Comentarios clásicos e hipervínculos se extraen como texto, sin seguir sus destinos. Objetos, vínculos externos y comentarios modernos, si aparecen en las partes del paquete, requieren revisión específica.",
              "- El libro original conserva las características no representadas. El manifiesto enumera todas las partes OOXML y metadatos adicionales de hoja.",
              "", f"[Manifiesto de extracción]({Path(output).with_suffix('.manifest.json').name}).", ""]
    for s in data["sheets"]:
        lines += [f'<a id="hoja-{s["index"]}"></a>', "", f"## {s['index']}. {s['name']}", "",
                  f"Visibilidad: `{s['state']}`. Rango: `{s['dimension']}`. Combinadas: {', '.join(s['merged_ranges']) or 'ninguna'}.", "",
                  f"Filas ocultas: {s['hidden_rows'] or 'ninguna'}. Columnas ocultas: {s['hidden_columns'] or 'ninguna'}.", "",
                  f"Reglas de formato condicional (rangos): {s['conditional_formatting_count']}; validaciones: {s['data_validations_count']}; tablas: {', '.join(s['tables']) or 'ninguna'}.", ""]
        content = [c for c in s["cells"] if c["row"] in s["rows_with_content"]]
        max_col = max((c["column"] for c in content), default=1)
        lookup = {(c["row"], c["column"]): c for c in content}
        lines += ["| Fila | " + " | ".join(get_column_letter(c) for c in range(1, max_col + 1)) + " |",
                  "|---|" + "---|" * max_col]
        for row in s["rows_with_content"]:
            values = [cell_text(lookup[(row, col)]) if (row, col) in lookup else "" for col in range(1, max_col + 1)]
            lines.append(f"| {row} | " + " | ".join(values) + " |")
        lines += ["", "### Anotaciones y tipos", ""]
        notes = []
        for cell in s["cells"]:
            if cell["comment"]:
                notes.append(f"- {cell['coordinate']} comentario: {escaped(json.dumps(cell['comment'], ensure_ascii=False, sort_keys=True))}")
            if cell["hyperlink"]:
                notes.append(f"- {cell['coordinate']} hipervínculo: {escaped(json.dumps(cell['hyperlink'], ensure_ascii=False, sort_keys=True))}")
        lines += notes or ["Sin comentarios clásicos ni hipervínculos en las celdas extraídas."]
        lines += ["", "### Estilos observados", "", "| Estilo | Celdas | Formato y color (sin interpretación semántica) |", "|---|---|---|"]
        for sid, style in sorted(s["styles"].items(), key=lambda item: int(item[0])):
            coords = ", ".join(c["coordinate"] for c in s["cells"] if c["style"] == sid)
            lines.append(f"| {sid} | {coords} | {escaped(json.dumps(style, ensure_ascii=False, sort_keys=True))} |")
        lines += [""]
    return "\n".join(lines).rstrip() + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--check", action="store_true", help="Compare without writing")
    args = parser.parse_args()
    data = extract(args.source)
    outputs = {args.output: render(data, args.output),
               args.output.with_suffix(".manifest.json"): json.dumps(data, ensure_ascii=False, indent=2, sort_keys=True) + "\n"}
    if args.check:
        mismatches = [str(p) for p, content in outputs.items() if not p.exists() or p.read_bytes() != content.encode("utf-8")]
        if mismatches:
            raise SystemExit("STALE: " + ", ".join(mismatches))
    else:
        for path, content in outputs.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content.encode("utf-8"))
    print(json.dumps({"sheets": len(data["sheets"]), "content_cells": sum(s["content_cells"] for s in data["sheets"]),
                      "formulas": sum(s["formula_count"] for s in data["sheets"]), "check": args.check}, ensure_ascii=False))


if __name__ == "__main__":
    main()
