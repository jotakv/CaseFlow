# Herramientas de conocimiento

Python 3.10+ y openpyxl 3.1.5. Solo lectura del XLSX; no Excel, LibreOffice, credenciales ni red para ejecutar las comprobaciones. La instalación de dependencias puede requerir un índice de paquetes; en esta preparación openpyxl ya estaba disponible.

Desde la raíz del repositorio:

```powershell
python -m pip install -r scripts/requirements.txt
python -X utf8 scripts/extract_excel.py
python -X utf8 scripts/extract_excel.py --check
python -X utf8 scripts/refresh_indexes.py
python -X utf8 scripts/validate_knowledge.py
python -X utf8 -m unittest discover -s scripts -p "test_*.py" -v
```

## Extracción

[extract_excel.py](extract_excel.py) produce Markdown y un manifiesto JSON con tipos, cachés, XML por celda, estilos y partes del paquete. `--check` compara sin escribir. Acepta `--source` y `--output`; para este proyecto se mantienen los valores predeterminados. La reproducibilidad se define con la versión de lector fijada en [requirements](requirements.txt).

No recalcula. Ausencia de caché no significa cero. Las filas vacías se omiten de la tabla, con coordenadas preservadas; combinaciones, ocultación, anotaciones y colores se describen. No reproduce visualmente Excel ni evalúa fórmulas, vínculos o formato condicional. Conserva el libro original.

## Índices y validación

[refresh_indexes.py](refresh_indexes.py) reconstruye catálogo de fuentes iniciales, matriz de las 39 historias y referencias explícitas del Excel. No inventa mapeos actividad/historia ni decide conflictos. Su universo inicial está en la baseline; nuevas fuentes deben incorporarse mediante una actualización deliberada del catálogo/script, sin reescribir la evidencia de conservación original.

[validate_knowledge.py](validate_knowledge.py) compara el manifiesto con OOXML por una ruta de lectura independiente, revisa representación Markdown, cobertura y repetibilidad, comprueba preservación de fuentes iniciales y enlaces locales nuevos/modificados, IDs y dependencias de backlog, reglas canónicas y una observación puntual del JSON US-05.2. Con `--write-report` guarda el resultado y el inventario de enlaces previos. Sin esa opción solo valida y muestra el resumen.

La inspección de enlaces cubre enlaces Markdown inline y anclas de encabezado/HTML fuera de bloques de código. No sigue URLs externas ni interpreta rutas escritas como texto plano o código, enlaces de referencia ni HTML general. Los defectos iniciales se reportan aparte; un enlace nuevo roto hace fallar la validación.

Las pruebas usan copias temporales OOXML para casos de caché ausente, hojas ocultas y texto escapado, sin guardar cambios en el libro original. No son pruebas funcionales de CaseFlow ni del motor .NET.

## Después de una iteración

Actualiza primero fuentes y resúmenes afectados. Si cambia el Excel, regenera su extracción; si cambia backlog o correspondencias explícitas, regenera índices y revisa el diff. Ejecuta validación y registra el resultado en el handoff. La baseline de esta preparación es histórica: si una tarea posterior modifica legítimamente una fuente inicial, explica la diferencia en una evidencia nueva y actualiza el control de preservación de manera revisable; no reemplaces hashes para ocultar el cambio.
