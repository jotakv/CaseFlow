# Pruebas de regresión del extractor

Fecha: 15-12-2026. Ejecución local con Python 3.13.17 y openpyxl 3.1.5. Resultado observado: **5 pruebas correctas**, 0 fallos, 0 errores. Suite en [test_excel_extraction.py](../../scripts/test_excel_extraction.py).

```powershell
python -B -X utf8 -m unittest discover -s scripts -p 'test_*.py' -v
```

| Caso | Resultado observado |
|---|---|
| Comentarios, hipervínculos y celdas combinadas | Conservados y representados |
| Fórmula sin caché frente a resultado cero | Diferenciados; no recálculo |
| Hoja hidden y veryHidden | Incluidas en orden con los mismos valores |
| Texto español, barras, corchetes, HTML, backticks y saltos de línea | Escape Markdown comprobado |
| Repetibilidad de lectura y representación | Igual contenido en dos lecturas; render no modifica datos |

Las pruebas modificaron copias ZIP/OOXML temporales, no el Excel original. Su SHA-256 se comprobó antes y después. Los datos de comentario e hipervínculo son sintéticos y no se siguieron sus destinos. La ejecución terminó con código 0.

Límites: no prueba de interfaz de Excel ni de recálculo; no incluye todas las variantes de archivos OOXML, comentarios modernos, gráficos o fórmulas compartidas. Las tres hojas del libro real son visibles, tienen 53 cachés disponibles y no contienen comentarios clásicos ni hipervínculos de celda. Los casos ocultos/anotaciones se ejercitan en copias sintéticas.
