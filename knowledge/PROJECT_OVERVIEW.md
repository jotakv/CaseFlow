# Visión de CaseFlow

Estado: resumen del comportamiento objetivo, no verificación de una solución desplegada. Fuente: [especificación v2](../docs/CaseFlow_Especificacion_Funcional_y_Arquitectura_Final_v2.md), secciones 1–3, 5 y 18. El documento fuente sigue siendo un borrador consolidado.

CaseFlow centraliza solicitudes, asignaciones, trabajo técnico y resolución. El primer escenario es la solicitud y aprobación de licencias. Un ciudadano registra y consulta su solicitud; un funcionario la revisa y coordina; un técnico entrega un informe cuando procede; un aprobador registra la decisión y el ciudadano consulta su resultado público.

El núcleo se reutiliza por tipo de solicitud, manteniendo un expediente común. Dataverse concentra datos y reglas; Power Pages atiende al ciudadano; Model-driven App cubre la gestión administrativa; Canvas App está prevista para trabajo técnico móvil. El alcance offline discrepa entre fuentes y debe resolverse en [KB-C02](CONFLICTS.md#kb-c02).

## Límites del producto

La especificación excluye inicialmente motor BPM genérico, pagos, firma avanzada, integraciones no identificadas y una aplicación móvil nativa independiente. Los datos específicos de licencias permanecen pendientes de negocio. No se debe fabricar un formulario normativo de licencias a partir del nombre del caso de uso.

AI-first se refiere al proceso de ingeniería: los agentes trabajan con especificaciones, tareas y evidencias. ADR-010 mantiene esos agentes fuera del runtime funcional. La base actual es Git + Markdown + utilidades locales, sin servicios adicionales.

## Qué existe aquí

Las fuentes iniciales contienen documentación, un Excel y seis plantillas JSON. Los motores de aprovisionamiento y sus suites de pruebas pertenecen a repositorios distintos. Véase [estado actual](CURRENT_STATE.md) antes de planificar implementación.
