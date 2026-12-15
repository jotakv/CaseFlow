"""Regression cases using disposable OOXML copies; never save the original workbook."""
import copy
import hashlib
from pathlib import Path
import sys
import tempfile
import unittest
from xml.etree import ElementTree as ET
from zipfile import ZipFile, ZIP_DEFLATED

sys.dont_write_bytecode = True
from extract_excel import DEFAULT_SOURCE, NS, extract, render, escaped


class ExtractionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.original_hash = hashlib.sha256(DEFAULT_SOURCE.read_bytes()).hexdigest()
        cls.temp = tempfile.TemporaryDirectory(prefix="caseflow-extraction-")
        cls.fixture = Path(cls.temp.name) / "fixture.xlsx"
        with ZipFile(DEFAULT_SOURCE) as book:
            parts = {name: book.read(name) for name in book.namelist()}
        workbook = ET.fromstring(parts["xl/workbook.xml"])
        sheets = workbook.find("s:sheets", NS)
        sheets[1].set("state", "hidden")
        sheets[2].set("state", "veryHidden")
        parts["xl/workbook.xml"] = ET.tostring(workbook)
        sheet = ET.fromstring(parts["xl/worksheets/sheet1.xml"])
        a1 = sheet.find(".//s:c[@r='A1']", NS)
        for child in list(a1):
            a1.remove(child)
        a1.set("t", "inlineStr")
        ET.SubElement(ET.SubElement(a1, "{" + NS["s"] + "}is"), "{" + NS["s"] + "}t").text = "España | [literal] <etiqueta>\nlínea `dos` & fin"
        b12 = sheet.find(".//s:c[@r='B12']", NS)
        b12.remove(b12.find("s:v", NS))
        # A cached zero is a valid result, distinct from an absent cache.
        sheet.find(".//s:c[@r='C12']/s:v", NS).text = "0"
        links = ET.SubElement(sheet, "{" + NS["s"] + "}hyperlinks")
        ET.SubElement(links, "{" + NS["s"] + "}hyperlink", {
            "ref": "B5", "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id": "rLink"})
        parts["xl/worksheets/sheet1.xml"] = ET.tostring(sheet)
        parts["xl/worksheets/_rels/sheet1.xml.rels"] = b'''<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rLink" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.invalid/reference?a=1&amp;b=2" TargetMode="External"/><Relationship Id="rComment" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="../comments/comment1.xml"/></Relationships>'''
        parts["xl/comments/comment1.xml"] = '''<comments xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><authors><author>Prueba</author></authors><commentList><comment ref="A1" authorId="0"><text><t>Nota con ñ y | separador</t></text></comment></commentList></comments>'''.encode("utf-8")
        types = ET.fromstring(parts["[Content_Types].xml"])
        ET.SubElement(types, "{http://schemas.openxmlformats.org/package/2006/content-types}Override", {
            "PartName": "/xl/comments/comment1.xml", "ContentType": "application/vnd.openxmlformats-officedocument.spreadsheetml.comments+xml"})
        parts["[Content_Types].xml"] = ET.tostring(types)
        with ZipFile(cls.fixture, "w", ZIP_DEFLATED) as book:
            for name, content in parts.items():
                book.writestr(name, content)
        cls.data = extract(cls.fixture)

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()
        if hashlib.sha256(DEFAULT_SOURCE.read_bytes()).hexdigest() != cls.original_hash:
            raise AssertionError("Original workbook changed")

    def test_hidden_and_very_hidden_sheets_preserve_values(self):
        self.assertEqual([s["state"] for s in self.data["sheets"]], ["visible", "hidden", "veryHidden"])
        original = extract()
        for i in (1, 2):
            self.assertEqual(self.data["sheets"][i]["cells"], original["sheets"][i]["cells"])

    def test_formula_missing_cache_and_cached_zero_are_distinct(self):
        records = {c["coordinate"]: c for c in self.data["sheets"][0]["cells"]}
        self.assertEqual(records["B12"]["data_type"], "f")
        self.assertIsNone(records["B12"]["cached"]["value"])
        self.assertEqual(records["C12"]["cached"]["value"], 0)
        text = render(self.data)
        self.assertIn("sin resultado almacenado disponible", text)
        self.assertIn("Caché: 0 (int)", text)

    def test_markdown_preserves_literal_text_and_newlines(self):
        text = render(self.data)
        self.assertIn("España &#124; &#91;literal&#93; &lt;etiqueta&gt;<br>línea &#96;dos&#96; &amp; fin", text)
        self.assertEqual(escaped("a\r\nb\rc"), "a<br>b<br>c")

    def test_comments_links_and_merged_cells_are_explicit(self):
        records = {c["coordinate"]: c for c in self.data["sheets"][0]["cells"]}
        self.assertEqual(records["A1"]["comment"], {"author": "Prueba", "text": "Nota con ñ y | separador"})
        self.assertEqual(records["B5"]["hyperlink"]["target"], "https://example.invalid/reference?a=1&b=2")
        text = render(self.data)
        self.assertIn("Nota con ñ y &#124; separador", text)
        self.assertIn("A30:F30", text)

    def test_repeatable_output_and_formula_descriptor_serialization(self):
        again = extract(self.fixture)
        self.assertEqual(self.data, again)
        self.assertEqual(render(self.data), render(again))
        # Rendering a missing value must not mutate the source representation.
        before = copy.deepcopy(self.data)
        render(self.data)
        self.assertEqual(before, self.data)


if __name__ == "__main__":
    unittest.main()
