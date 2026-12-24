"""Regression tests for validate_knowledge.py section parsing."""
from __future__ import annotations

import sys
from pathlib import Path
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))
from validate_knowledge import extract_markdown_section


class ValidateKnowledgeSectionTests(unittest.TestCase):
    def test_extracts_section_with_lf(self):
        md = "# Title\n\n## 1. Resumen\n\n| 1 | A |\n### Anotaciones\nNotes\n"
        section = extract_markdown_section(md, 1, "Resumen")
        self.assertIsNotNone(section)
        self.assertIn("| 1 | A |", section)
        self.assertNotIn("Notes", section)

    def test_extracts_section_with_crlf(self):
        md = "# Title\r\n\r\n## 2. Estado actual vs spec\r\n\r\n| 5 | B |\r\n### Anotaciones\r\nNotes\r\n"
        section = extract_markdown_section(md, 2, "Estado actual vs spec")
        self.assertIsNotNone(section)
        self.assertIn("| 5 | B |", section)
        self.assertNotIn("Notes", section)

    def test_returns_none_when_heading_missing_without_index_error(self):
        md = "# CaseFlow — Plan consolidado y siguientes pasos\n\n## 1. Resumen ejecutivo\n"
        section = extract_markdown_section(md, 1, "Resumen")
        self.assertIsNone(section)

    def test_handles_missing_annotations_heading(self):
        md = "## 3. Plan de actividades\n\n| 5 | Task |\n"
        section = extract_markdown_section(md, 3, "Plan de actividades")
        self.assertIsNotNone(section)
        self.assertIn("| 5 | Task |", section)


if __name__ == "__main__":
    unittest.main()
