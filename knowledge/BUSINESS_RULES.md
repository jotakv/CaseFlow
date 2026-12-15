# Reglas de negocio

Estado: guía de navegación del comportamiento requerido. Fuente canónica: [especificación v2](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), secciones 6–8, con 35 RF y 28 RN. No se añaden reglas ni se certifica su implementación.

| Grupo | IDs originales | Consecuencia para una especificación de historia |
|---|---|---|
| Identidad y envío | RN-01 a RN-05; RF-01 a RF-05 | Referencia única, solicitante, tipo válido y fecha efectiva de envío |
| Asignación y ámbitos | RN-06 a RN-10 | Asignación válida o bandeja manual; actor autorizado y tarea activa |
| Informes y revisión | RN-11 a RN-13 | Resultado mínimo antes de envío, nueva versión al corregir y motivo de devolución |
| Resolución | RN-14 a RN-16 | Aprobador autorizado, justificación, bloqueo de edición ordinaria y conservación del histórico |
| Trazabilidad y efectos | RN-17 a RN-19 | Historial, fallos de notificación sin reversión del negocio e idempotencia |
| Acceso y gobierno | RN-20 a RN-23 | Ciudadano sin escritura interna, técnico sin aprobación por defecto, tipos inactivos y conservación de expedientes |
| Offline, extensibilidad y documentos | RN-24 a RN-28 | Datos mínimos, conflictos visibles, configuración acotada y acceso documental restrictivo |

Los rangos son agrupaciones de lectura; no asignan automáticamente cada regla a una historia. La [trazabilidad](TRACEABILITY.md) solo vincula IDs cuando una fuente lo hace explícitamente y deja pendientes los demás.

## Ejemplo de criterio comprobable

La [spec US-05.2](../docs/sdd/epic-05/specs/US-05.2-spec.md), secciones 4 y 6, aplica RN-18 y RN-19: el fallo de envío debe registrarse sin alterar la asignación y un resubmit no debe duplicar el aviso. La existencia de `retryPolicy` o una clave textual no prueba el comportamiento concurrente. Se necesitan ejecuciones y registros correlacionados según los criterios de esa spec.
