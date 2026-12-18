# EPIC 03 — Reporte breve de Power Pages

**Corte:** 2026-12-18, 18:28. **Entorno:** DEV, sitio privado, datos de prueba. **Código:** repositorio local `caseflow3-portal`, revisión `53c27c9`, sin push.
**Fuentes:** código y commits del sitio, consulta de solo lectura a DEV y resultados registrados en la sesión de implementación. Las pruebas no se han repetido para este reporte.

## Resumen

El portal **CaseFlow 3** está publicado en DEV y conectado a Dataverse. Una persona con el rol asignado puede iniciar sesión, guardar una solicitud como borrador y consultar sus solicitudes. **Aún no está listo para usuarios reales:** falta terminar las pruebas entre dos solicitantes y validar los datos en el servidor.

## Estado por historia

| Historia | Creado y desplegado en DEV | Probado | Falta |
|---|---|---|---|
| `US-03.1` Autenticación | Login con Microsoft Entra ID, páginas protegidas y rol `CF External Applicant` | Parcial | Proveedor definitivo (`DP-02`) y pruebas A/B |
| `US-03.2` Crear y enviar | Solo el borrador: tipo, asunto y descripción | Parcial | Envío y validación en servidor |
| `US-03.3` Consultar | "Mis solicitudes" y "Detalle" | Parcial | Pruebas A/B |
| `US-03.4` Información adicional | No iniciado | No | Todo |
| `US-03.5` Resolución | No iniciado | No | Todo |

Las especificaciones siguen en borrador, sin aprobación registrada.

## Trabajo realizado

- **Sitio:** SPA en React, en español y adaptada a móvil. Un primer prototipo con datos simulados (`caseflow-portal`) queda como referencia.
- **Datos:** lee el catálogo `al_requesttype` y lee y crea `al_request` mediante la Web API del portal, con lista exacta de columnas.
- **Permisos:** solo para `CF External Applicant`, sin `Write` ni `Delete`.

| Tabla | Alcance | Privilegios |
|---|---|---|
| `al_request` | Contact | Read, Create, AppendTo |
| `al_requesttype` | Global | Read, Append |
| `contact` | Self | Append |

## Resultados de las pruebas

| Prueba | Resultado |
|---|---|
| A crea un borrador vinculado a su contacto | Aprobado (`CF-001017`) |
| Anónimo sin acceso a páginas ni datos | Aprobado |
| Usuario con sesión pero sin rol, sin acceso a solicitudes | Aprobado |
| A no accede a las 10 solicitudes anteriores, que no tienen solicitante | Aprobado |
| A y B no ven las solicitudes del otro, ambos con rol | Pendiente |
| Crear una solicitud a nombre de otra persona | Pendiente |
| Impedir crear una solicitud en un estado distinto de `Draft` | **Fallido:** la API aceptó `Submitted` (`CF-001018`) |

## Tareas pendientes

**Antes de abrir el portal a usuarios reales**

1. [ ] Resolver el acceso de B: ya tiene el rol, pero la API aún le responde 403.
2. [ ] Completar las pruebas A/B: listado, URL directa, Web API y suplantación.
3. [ ] Validar en el servidor el estado inicial y el solicitante (`US-04.2`). Hacerlo también antes de activar los flujos de confirmación y asignación.
4. [ ] Elegir el proveedor de identidad definitivo (`DP-02`) y cómo se asignará el rol, que hoy es manual.
5. [ ] Ejecutar el análisis de seguridad `scan-code`. No se pudo por falta de herramientas; solo hubo una revisión manual.

**Funcionalidad**

6. [ ] Enviar la solicitud (`Draft → Submitted`) con fecha de envío. Depende de `KB-Q07`, `US-04.1` y `US-04.2`.
7. [ ] Responder a peticiones de información (`US-03.4`). Depende de `DP-06` y `US-04.7`.
8. [ ] Consultar la resolución publicada (`US-03.5`). Depende de `G0-03` y `US-04.5`.

**Cierre y mantenimiento**

9. [ ] Corregir `Append`/`AppendTo` en el [README](README.md) (Sec. 2.1) y en el [prompt iterativo](prompts/00-power-pages-mvp-iterativo.md): en Power Pages funcionan al revés de como figuran. Añadir también el permiso sobre `contact`.
10. [ ] Registrar la evidencia formal con la [plantilla](../templates/EVIDENCE_TEMPLATE.md) y actualizar el checklist del README.
11. [ ] Decidir qué hacer con las solicitudes de prueba y con los otros sitios CaseFlow de DEV.

Los adjuntos (`DP-08`) y los datos de licencia (`DP-01`) quedan fuera del MVP.
