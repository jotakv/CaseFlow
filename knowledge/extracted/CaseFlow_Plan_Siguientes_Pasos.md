# CaseFlow — Plan de siguientes pasos (extracción)

> Generado por scripts/extract_excel.py. No editar manualmente.

Origen: [CaseFlow_Plan_Siguientes_Pasos.xlsx](../../CaseFlow_Plan_Siguientes_Pasos.xlsx). SHA-256: `079c0d9813ba7d72be2ea43b584647d1e32b698521e220fd58254dcb7ef2bc53`.

Lector: openpyxl 3.1.5. Sin recálculo. Orden y visibilidad del libro conservados.

## Cobertura

| Hoja | Visibilidad | Rango | Filas con contenido | Celdas con contenido | Fórmulas | Sin caché |
|---|---|---|---:|---:|---:|---:|
| [Resumen](#hoja-1) | visible | A1:F35 | 22 | 90 | 52 | 0 |
| [Estado actual vs spec](#hoja-2) | visible | A1:C23 | 22 | 64 | 0 | 0 |
| [Plan de actividades](#hoja-3) | visible | A1:E35 | 33 | 158 | 1 | 0 |

## Interpretación y límites

- Las coordenadas y los encabezados originales se conservan. Se omiten filas totalmente vacías; los números de fila permiten localizarlas.
- Las celdas vacías se representan sin contenido. Los valores tipados y el XML original por celda están en el manifiesto JSON adjunto.
- Fechas/horas se expresan en ISO; los formatos numéricos originales se listan por estilo. No se simula la presentación numérica de Excel.
- Las fórmulas se muestran junto a la caché guardada por el productor. Una caché ausente no vale cero; una caché existente puede estar desactualizada.
- Colores, negritas y formatos se registran como observaciones, sin asignarles significado de estado. Revisar las leyendas textuales antes de interpretar colores.
- Markdown no reproduce layout, fuentes completas, bordes, anchos, gráficos, imágenes, validaciones interactivas ni ejecución de formato condicional. No se renderizó Excel.
- Comentarios clásicos e hipervínculos se extraen como texto, sin seguir sus destinos. Objetos, vínculos externos y comentarios modernos, si aparecen en las partes del paquete, requieren revisión específica.
- El libro original conserva las características no representadas. El manifiesto enumera todas las partes OOXML y metadatos adicionales de hoja.

[Manifiesto de extracción](CaseFlow_Plan_Siguientes_Pasos.manifest.json).

<a id="hoja-1"></a>

## 1. Resumen

Visibilidad: `visible`. Rango: `A1:F35`. Combinadas: A30:F30, A31:F31, A32:F32, A33:F33, A34:F34, A35:F35.

Filas ocultas: ninguna. Columnas ocultas: ninguna.

Reglas de formato condicional (rangos): 0; validaciones: 0; tablas: ninguna.

| Fila | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| 1 | CaseFlow — Siguientes pasos: resumen y calendario |  |  |  |  |  |
| 4 | Parámetros (editables) |  |  |  |  |  |
| 5 | Personas en el equipo de construcción (FTE) | 2 | Power Platform Senior Developers |  |  |  |
| 6 | Horas productivas por persona y día | 6 |  |  |  |  |
| 7 | Contingencia / gestión de proyecto (%) | 0.15 | Supuesto: riesgos de plataforma y retrabajo. |  |  |  |
| 8 | Días laborables por semana | 5 |  |  |  |  |
| 10 | Esfuerzo por incremento |  |  |  |  |  |
| 11 | Incremento | Alcance núcleo (h) | Condicional (h) | Total (h) | Con contingencia (h) | Semanas calendario |
| 12 | 0 - Preparación | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A12,'Plan de actividades'!$B$5:$B$34,"Núcleo")<br>Caché: 6 (int) | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A12,'Plan de actividades'!$B$5:$B$34,"Condicional")<br>Caché: 0 (int) | =B12+C12<br>Caché: 6 (int) | =D12&#42;(1+$B$7)<br>Caché: 6.9 (float) | =E12/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 0.115 (float) |
| 13 | A - Núcleo | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A13,'Plan de actividades'!$B$5:$B$34,"Núcleo")<br>Caché: 37 (int) | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A13,'Plan de actividades'!$B$5:$B$34,"Condicional")<br>Caché: 0 (int) | =B13+C13<br>Caché: 37 (int) | =D13&#42;(1+$B$7)<br>Caché: 42.55 (float) | =E13/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 0.709166666666667 (float) |
| 14 | B - Automatización | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A14,'Plan de actividades'!$B$5:$B$34,"Núcleo")<br>Caché: 12 (int) | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A14,'Plan de actividades'!$B$5:$B$34,"Condicional")<br>Caché: 0 (int) | =B14+C14<br>Caché: 12 (int) | =D14&#42;(1+$B$7)<br>Caché: 13.8 (float) | =E14/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 0.23 (float) |
| 15 | C - Portal | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A15,'Plan de actividades'!$B$5:$B$34,"Núcleo")<br>Caché: 28 (int) | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A15,'Plan de actividades'!$B$5:$B$34,"Condicional")<br>Caché: 12 (int) | =B15+C15<br>Caché: 40 (int) | =D15&#42;(1+$B$7)<br>Caché: 46 (int) | =E15/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 0.766666666666667 (float) |
| 16 | D - Tramitación técnica | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A16,'Plan de actividades'!$B$5:$B$34,"Núcleo")<br>Caché: 48 (int) | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A16,'Plan de actividades'!$B$5:$B$34,"Condicional")<br>Caché: 0 (int) | =B16+C16<br>Caché: 48 (int) | =D16&#42;(1+$B$7)<br>Caché: 55.2 (float) | =E16/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 0.92 (float) |
| 17 | E - Resolución | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A17,'Plan de actividades'!$B$5:$B$34,"Núcleo")<br>Caché: 28 (int) | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A17,'Plan de actividades'!$B$5:$B$34,"Condicional")<br>Caché: 0 (int) | =B17+C17<br>Caché: 28 (int) | =D17&#42;(1+$B$7)<br>Caché: 32.2 (float) | =E17/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 0.536666666666667 (float) |
| 18 | F - Móvil/offline | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A18,'Plan de actividades'!$B$5:$B$34,"Núcleo")<br>Caché: 0 (int) | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A18,'Plan de actividades'!$B$5:$B$34,"Condicional")<br>Caché: 47 (int) | =B18+C18<br>Caché: 47 (int) | =D18&#42;(1+$B$7)<br>Caché: 54.05 (float) | =E18/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 0.900833333333333 (float) |
| 19 | G - Extensibilidad | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A19,'Plan de actividades'!$B$5:$B$34,"Núcleo")<br>Caché: 0 (int) | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A19,'Plan de actividades'!$B$5:$B$34,"Condicional")<br>Caché: 14 (int) | =B19+C19<br>Caché: 14 (int) | =D19&#42;(1+$B$7)<br>Caché: 16.1 (float) | =E19/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 0.268333333333333 (float) |
| 20 | T - Transversal | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A20,'Plan de actividades'!$B$5:$B$34,"Núcleo")<br>Caché: 16 (int) | =SUMIFS('Plan de actividades'!$E$5:$E$34,'Plan de actividades'!$A$5:$A$34,$A20,'Plan de actividades'!$B$5:$B$34,"Condicional")<br>Caché: 0 (int) | =B20+C20<br>Caché: 16 (int) | =D20&#42;(1+$B$7)<br>Caché: 18.4 (float) | =E20/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 0.306666666666667 (float) |
| 21 | TOTAL |  |  | =SUM(D12:D20)<br>Caché: 248 (int) | =SUM(E12:E20)<br>Caché: 285.2 (float) | =SUM(F12:F20)<br>Caché: 4.75333333333333 (float) |
| 23 | Escenarios |  |  |  |  |  |
| 24 | Escenario | Horas con contingencia | Semanas calendario | Qué incluye |  |  |
| 25 | MVP: 0 + A + B + C + D + E + T (solo núcleo) | =(SUM(B12:B17)+B20)&#42;(1+$B$7)<br>Caché: 201.25 (float) | =B25/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 3.35416666666667 (float) | Flujo completo solicitante → técnico → resolución sin offline ni extensiones. |  |  |
| 26 | Completo: todo el plan (incluye condicionales F, G, adjuntos) | =E21<br>Caché: 285.2 (float) | =B26/($B$5&#42;$B$6&#42;$B$8)<br>Caché: 4.75333333333333 (float) | Añade Canvas App/offline, tipos adicionales y adjuntos. |  |  |

### Anotaciones y tipos

Sin comentarios clásicos ni hipervínculos en las celdas extraídas.

### Estilos observados

| Estilo | Celdas | Formato y color (sin interpretación semántica) |
|---|---|---|
| 24 | A1 | {"background": {"rgb": "00000000"}, "bold": true, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": false} |
| 25 | A2, C5, C6, C7, C8 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": {"rgb": "FF595959"}, "foreground": {"rgb": "00000000"}, "italic": true, "number&#95;format": "General", "wrap&#95;text": false} |
| 26 | A4, A10, A23, A29 | {"background": {"rgb": "00000000"}, "bold": true, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": false} |
| 27 | A5, A6, A7, A8 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": false} |
| 28 | B5, B6, B8 | {"background": {"rgb": "FFFFFF00"}, "bold": false, "fill": "solid", "font&#95;color": {"rgb": "FF0000FF"}, "foreground": {"rgb": "FFFFFF00"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": false} |
| 29 | B7 | {"background": {"rgb": "FFFFFF00"}, "bold": false, "fill": "solid", "font&#95;color": {"rgb": "FF0000FF"}, "foreground": {"rgb": "FFFFFF00"}, "italic": false, "number&#95;format": "0%", "wrap&#95;text": false} |
| 30 | A11, B11, C11, D11, E11, F11, A24, B24, C24, D24 | {"background": {"rgb": "FF333333"}, "bold": true, "fill": "solid", "font&#95;color": {"rgb": "FFFFFFFF"}, "foreground": {"rgb": "FF1F3864"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 31 | A12, A13, A14, A15, A16, A17, A18, A19, A20 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": false} |
| 32 | B12, C12, D12, E12, F12, B13, C13, D13, E13, F13, B14, C14, D14, E14, F14, B15, C15, D15, E15, F15, B16, C16, D16, E16, F16, B17, C17, D17, E17, F17, B18, C18, D18, E18, F18, B19, C19, D19, E19, F19, B20, C20, D20, E20, F20 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "#,##0.0", "wrap&#95;text": false} |
| 33 | A21 | {"background": {"rgb": "FFC6EFCE"}, "bold": true, "fill": "solid", "font&#95;color": null, "foreground": {"rgb": "FFD9E2F3"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": false} |
| 34 | B21, C21, E21 | {"background": {"rgb": "FFC6EFCE"}, "bold": true, "fill": "solid", "font&#95;color": null, "foreground": {"rgb": "FFD9E2F3"}, "italic": false, "number&#95;format": "#,##0.0", "wrap&#95;text": false} |
| 35 | D21, F21 | {"background": {"rgb": "FF969696"}, "bold": true, "fill": "solid", "font&#95;color": null, "foreground": {"rgb": "FF81D41A"}, "italic": false, "number&#95;format": "#,##0.0", "wrap&#95;text": false} |
| 36 | A25, D25, A26, D26 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 37 | B25 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "#,##0", "wrap&#95;text": true} |
| 38 | C25, C26 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "0.0", "wrap&#95;text": true} |
| 39 | B26 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "#,##0.0", "wrap&#95;text": true} |
| 40 | A30, A31, A32, A33, A34, A35 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |

<a id="hoja-2"></a>

## 2. Estado actual vs spec

Visibilidad: `visible`. Rango: `A1:C23`. Combinadas: ninguna.

Filas ocultas: ninguna. Columnas ocultas: ninguna.

Reglas de formato condicional (rangos): 0; validaciones: 0; tablas: ninguna.

| Fila | A | B | C |
|---|---|---|---|
| 1 | Lo que se tiene y lo que nos falta |  |  |
| 3 | Componente | Requerido por la spec | Estado |
| 4 | Tablas núcleo | Request, Request Type, Assignment, Work Item, Work Report, Review, Resolution, Info Request/Response, Comm Log, Status History, Assignment Rule | Hecho |
| 5 | Choices | Estados, prioridades, canales, decisiones, etc. | Hecho |
| 6 | Relaciones | Request como agregado | Hecho |
| 7 | Referencia de solicitud | RF-05 referencia única legible | Hecho |
| 8 | Claves alternativas / idempotencia | RN-19 | Parcial |
| 9 | Auditoría | Historial reconstruible (RN-17) | Falta |
| 10 | Formularios | Formularios de gestión | Parcial |
| 11 | Vistas | Bandejas por estado | Hecho |
| 12 | Roles de seguridad | Solicitante, funcionario, técnico, aprobador, admin | Parcial |
| 13 | Seguridad por columna | Ocultar notas internas al portal | Falta |
| 14 | Model-driven App + sitemap | ADR-002 back-office | Falta |
| 15 | Validación de transiciones en servidor | Invariantes críticas en servidor | Falta |
| 16 | Flujos Power Automate | Asignación, notificación, vencimiento | Falta |
| 17 | Variables de entorno / conexiones | ALM | Falta |
| 18 | Power Pages | Canal externo | Falta |
| 19 | Canvas App técnico | App 'CaseFlow' creada con primera galería de datos, conectada a Dataverse y primer formulario | Parcial |
| 20 | Offline | Perfil offline | Falta |
| 21 | Adjuntos | RF-35 | Falta |
| 22 | Datos específicos de licencia | al&#95;licensedetails | Pendiente de negocio |
| 23 | Datos semilla | Request Type, reglas, equipos | Falta |

### Anotaciones y tipos

Sin comentarios clásicos ni hipervínculos en las celdas extraídas.

### Estilos observados

| Estilo | Celdas | Formato y color (sin interpretación semántica) |
|---|---|---|
| 24 | A1 | {"background": {"rgb": "00000000"}, "bold": true, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": false} |
| 30 | A3, B3, C3 | {"background": {"rgb": "FF333333"}, "bold": true, "fill": "solid", "font&#95;color": {"rgb": "FFFFFFFF"}, "foreground": {"rgb": "FF1F3864"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 36 | A4, B4, A5, B5, A6, B6, A7, B7, A8, B8, A9, B9, A10, B10, A11, B11, A12, B12, A13, B13, A14, B14, A15, B15, A16, B16, A17, B17, A18, B18, A19, A20, B20, A21, B21, A22, B22, A23, B23 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 41 | C4, C5, C6, C7, C11 | {"background": {"rgb": "FFD9E2F3"}, "bold": false, "fill": "solid", "font&#95;color": null, "foreground": {"rgb": "FFC6EFCE"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 42 | C8, C10, C12, C19, C22 | {"background": {"rgb": "FFFFFFCC"}, "bold": false, "fill": "solid", "font&#95;color": null, "foreground": {"rgb": "FFFFEB9C"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 43 | C9, C13, C14, C15, C16, C17, C18, C20, C21, C23 | {"background": {"rgb": "FFD9E2F3"}, "bold": false, "fill": "solid", "font&#95;color": null, "foreground": {"rgb": "FFFFC7CE"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 44 | B19 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |

<a id="hoja-3"></a>

## 3. Plan de actividades

Visibilidad: `visible`. Rango: `A1:E35`. Combinadas: ninguna.

Filas ocultas: ninguna. Columnas ocultas: ninguna.

Reglas de formato condicional (rangos): 0; validaciones: 0; tablas: ninguna.

| Fila | A | B | C | D | E |
|---|---|---|---|---|---|
| 2 | Total Horas por ACTIVIDAD |  |  |  |  |
| 4 | Incremento | Alcance | Actividad | Entregable | Esperado (h) |
| 5 | 0 - Preparación | Núcleo | Revisión de seguridad del modelo: tablas OrgOwned (assignment, resolution, review, statushistory, communicationlog, rule, type) vs. necesidad de acceso por propietario/equipo | Decisión de propiedad por tabla | 4 |
| 6 | 0 - Preparación | Núcleo | Scripts de datos semilla: tipo 'Licencia', reglas de asignación, equipos, usuarios y contactos de prueba | Scripts reejecutables por entorno | 2 |
| 7 | A - Núcleo | Núcleo | Ajustes al modelo según 0.4: recrear/ajustar tablas, claves alternativas faltantes (al&#95;assignmentkey, al&#95;operationkey), activar auditoría de tabla si falta | Modelo v1.1 | 2 |
| 8 | A - Núcleo | Núcleo | Crear Model-driven App 'CaseFlow Back Office' y sitemap (Solicitudes, Tramitación técnica, Resolución y comunicación, Configuración) | App publicada en la solución | 2 |
| 9 | A - Núcleo | Núcleo | Ajustar formularios Main (12 ya existen, 10 subgrids, sin lógica): pestañas por rol, campos de solo lectura por estado, timeline, header | Formularios revisados | 6 |
| 10 | A - Núcleo | Núcleo | Business rules / JS ligero (visibilidad, obligatoriedad por tipo). Solo UX, nunca como control de seguridad | Reglas de formulario | 5 |
| 11 | A - Núcleo | Núcleo | Plugin / Custom API server-side: matriz de transiciones de estado (spec 6.3), invariantes (RN-05, RN-10, RN-11, RN-15), bloqueo de edición post-resolución | Assembly de plugin + pasos registrados | 6 |
| 12 | A - Núcleo | Núcleo | Historial automático de estado y responsable (al&#95;statushistory) desde el plugin | Registros de historial en cada transición | 8 |
| 13 | A - Núcleo | Núcleo | Acciones de proceso para el funcionario (Iniciar revisión, Solicitar información, Pasar a decisión) como botones de barra de comandos  | Botones + Custom APIs | 4 |
| 14 | A - Núcleo | Núcleo | Ajuste de roles: Technician lee solicitudes/work items a nivel BU (Local) y todas las asignaciones/revisiones (Global); acotar a usuario/equipo; ocultar al&#95;internalnotes | Roles v1.1 (+ field security profile) | 4 |
| 15 | B - Automatización | Núcleo | Flujo de asignación inicial (trigger: Submitted; lee al&#95;assignmentrule; crea al&#95;assignment; bandeja manual + incidencia si no hay regla) | Flujo en la solución | 12 |
| 16 | C - Portal | Núcleo | Modelo de acceso portal: web roles, table permissions (Contact → Request → tablas hijas), columnas permitidas | Permisos que aíslan por contacto | 8 |
| 17 | C - Portal | Núcleo | Páginas: mis solicitudes, alta/edición, detalle con estados, responder información | Páginas y formularios | 8 |
| 18 | C - Portal | Núcleo | Validación cliente + servidor de campos obligatorios (RN-04) y paso Draft→Submitted con referencia | Envío validado | 6 |
| 19 | C - Portal | Condicional | Adjuntos (RF-35): modelo de archivos, límites, extensiones, antivirus | Adjuntos seguros | 12 |
| 20 | C - Portal | Núcleo | Seguridad del portal: no exponer notas internas, probar con 2 contactos | Evidencia de aislamiento | 6 |
| 21 | D - Tramitación técnica | Núcleo | Vista de asignaciones del técnico | Operación atómica | 12 |
| 22 | D - Tramitación técnica | Núcleo | Crear Work Item y asignar técnico desde la solicitud | Formulario com creación completa | 12 |
| 23 | D - Tramitación técnica | Núcleo | Revisión: aceptar / devolver con motivo; conserva informe previo | Flujo de revisión | 12 |
| 24 | D - Tramitación técnica | Núcleo | Reasignación con historial (RF-15) | Historial de asignación | 12 |
| 25 | E - Resolución | Núcleo | Custom API 'Registrar resolución' (valida aprobador, justificación, bloquea edición, crea al&#95;resolution) o Power Automate | Custom API | 16 |
| 26 | E - Resolución | Núcleo | Resolución pública en portal (solo al&#95;publicmessage) | Página + permiso por columna | 12 |
| 27 | F - Móvil/offline | Condicional | Activar Offline Canvas App (dispositivos, tablas, volumen) | Decisión ADR-009 | 16 |
| 28 | F - Móvil/offline | Condicional | Canvas App del técnico, detalles diseño y datos entre pantallas | App funcional online | 12 |
| 29 | F - Móvil/offline | Condicional | Perfil offline (tablas, filtros, datos mínimos) | Perfil offline | 8 |
| 30 | F - Móvil/offline | Condicional | Sincronización: estados pendientes, conflictos, idempotencia (al&#95;clientoperationid) | Manejo de conflictos | 8 |
| 31 | F - Móvil/offline | Condicional | Pruebas en dispositivos reales (sin red, red intermitente) | Evidencias | 3 |
| 32 | G - Extensibilidad | Condicional | Tabla de extensión de licencias (al&#95;licensedetails) + formulario de portal | Datos específicos de licencia | 14 |
| 33 | T - Transversal | Núcleo | Documentación técnica | Docs | 4 |
| 34 | T - Transversal | Núcleo | Despliegue para muestra a cliente, migración de datos semilla y test finales | Go-live | 12 |
| 35 |  |  | TOTAL |  | =SUM(E5:E34)<br>Caché: 248 (int) |

### Anotaciones y tipos

Sin comentarios clásicos ni hipervínculos en las celdas extraídas.

### Estilos observados

| Estilo | Celdas | Formato y color (sin interpretación semántica) |
|---|---|---|
| 26 | C35 | {"background": {"rgb": "00000000"}, "bold": true, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": false} |
| 30 | A4, B4, C4, D4, E4 | {"background": {"rgb": "FF333333"}, "bold": true, "fill": "solid", "font&#95;color": {"rgb": "FFFFFFFF"}, "foreground": {"rgb": "FF1F3864"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 36 | A5, B5, C5, D5, A6, B6, C6, D6, A7, B7, C7, D7, A8, B8, C8, D8, A9, B9, C9, D9, A10, B10, C10, D10, A11, B11, C11, D11, A12, B12, C12, D12, A13, B13, C13, D13, A14, B14, C14, D14, A15, B15, C15, D15, A16, B16, C16, D16, A17, B17, C17, D17, A18, B18, C18, D18, A19, B19, C19, D19, A20, B20, C20, D20, A21, B21, C21, D21, A22, B22, D22, A23, B23, C23, D23, A24, B24, C24, D24, A25, B25, C25, D25, A26, B26, C26, D26, A27, B27, C27, D27, A28, B28, C28, D28, A29, B29, C29, D29, A30, B30, C30, D30, A31, B31, C31, D31, A32, B32, C32, D32, A33, B33, C33, D33, A34, B34, C34, D34 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 38 | E5, E6, E7, E8, E9, E10, E11, E12, E13, E14, E15, E16, E17, E18, E19, E20, E21, E22, E23, E24, E25, E26, E27, E28, E29, E30, E31, E32, E33, E34 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "0.0", "wrap&#95;text": true} |
| 44 | C22 | {"background": {"rgb": "00000000"}, "bold": false, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": true} |
| 45 | A2 | {"background": {"rgb": "00000000"}, "bold": true, "fill": null, "font&#95;color": {"theme": "1"}, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "General", "wrap&#95;text": false} |
| 46 | E35 | {"background": {"rgb": "00000000"}, "bold": true, "fill": null, "font&#95;color": null, "foreground": {"rgb": "00000000"}, "italic": false, "number&#95;format": "#,##0.0", "wrap&#95;text": false} |
