# CaseFlow – Canvas App
## Resumen de implementación – 16 de diciembre de 2026

### 1. Objetivo de la sesión

Se trabajó en la funcionalidad operativa de la Canvas App, principalmente en el flujo de trabajo del técnico:

- Visualización de tareas asignadas.
- Inicio y continuación de Work Items.
- Navegación entre `scrMyTasks` y `frmWorkReport`.
- Creación y almacenamiento de Work Reports en estado Draft.
- Envío de reportes mediante Submit Record.
- Actualización automática del Gallery después de enviar un reporte.

---

### 2. Navegación entre pantallas

Se estableció el siguiente flujo:

**scrMyTasks → frmWorkReport → scrMyTasks**

La pantalla `scrMyTasks` funciona como punto de entrada para que el técnico consulte sus actividades asignadas.

La pantalla `frmWorkReport` funciona como espacio de trabajo para gestionar el reporte asociado al Work Item seleccionado.

Se utilizan las siguientes variables globales:

| Variable | Propósito |
|---|---|
| `varSelectedAssignment` | Conserva el Assignment seleccionado en el Gallery. |
| `varSelectedWorkItem` | Conserva el Work Item asociado al Assignment. |
| `varCurrentReport` | Conserva el registro Work Report creado o actualizado. |
| `varNextVersion` | Almacena el número de versión calculado para un nuevo reporte. |

Estas variables permiten compartir el contexto entre pantallas sin tener que volver a consultar manualmente los registros seleccionados.

---

### 3. Funcionalidad del botón Start

Se implementó la funcionalidad del botón Start dentro del Gallery de `scrMyTasks`.

Su responsabilidad es iniciar el trabajo sobre el Work Item seleccionado.

#### Comportamiento

1. Guarda el Assignment seleccionado en `varSelectedAssignment`.
2. Comprueba el estado actual del Work Item.
3. Si está en `Assigned` o `Returned`, actualiza su estado a `In Progress`.
4. Si ya está en `In Progress`, conserva el registro sin realizar otro Patch.
5. Si ocurre un error, muestra una notificación.
6. Si la operación es correcta, muestra una confirmación y navega a `frmWorkReport`.

#### Actualización del estado

```powerfx
Patch(
    'Work Items';
    ThisItem.'Work Item';
    {
        'Work Item Status':
            'Work Item Status'.'In Progress'
    }
)
```

#### Estados contemplados

| Estado actual | Acción |
|---|---|
| Assigned | Iniciar trabajo |
| In Progress | Continuar trabajo |
| Returned | Reanudar trabajo |

La transición de estado permite distinguir las tareas pendientes de inicio de aquellas en las que el técnico ya está trabajando.

---

### 4. Visualización del estado en el Gallery

Se agregó la posibilidad de mostrar el estado del Work Item directamente en cada elemento del Gallery.

Como el Gallery está basado en la tabla `Assignments`, el estado se obtiene mediante la relación con `Work Items`.

**Propiedad Text del Label:**

```powerfx
Text(ThisItem.'Work Item'.'Work Item Status')
```

También se configuraron propiedades visuales para representar los estados mediante badges de diferentes colores.

La intención es proporcionar una identificación visual rápida del progreso de cada actividad.

Se decidió mostrar el estado del Work Item y no el estado del Assignment, porque el primero representa el progreso real de la actividad.

---

### 5. Funcionalidad Save Draft

Se implementó la creación de Work Reports en estado `Draft`.

El botón Save Draft utiliza `Patch()` para crear un registro nuevo en Dataverse.

#### Campos almacenados

| Campo | Valor |
|---|---|
| Name | `txtReportName.Text` |
| Summary | `txtSummary.Text` |
| Findings | `txtFindings.Text` |
| Recommendation | `txtRecommendation.Text` |
| Result | `cmbWorkResult.Selected.Value` |
| Report Status | `Draft` |
| Work Item | `varSelectedWorkItem` |
| Author User | `varCurrentUser` |
| Version Number | `varNextVersion` |

#### Implementación

```powerfx
IfError(
    Patch(
        'Work Reports';
        Defaults('Work Reports');
        {
            Name: txtReportName.Text;
            Summary: txtSummary.Text;
            Findings: txtFindings.Text;
            Recommendation: txtRecommendation.Text;
            Result: cmbWorkResult.Selected.Value;
            'Report Status': 'Report Status'.Draft;
            'Work Item': varSelectedWorkItem;
            'Author User': varCurrentUser;
            'Version Number (al_versionnumber)': varNextVersion
        }
    );
    Notify(
        "Unable to save draft: " & FirstError.Message;
        NotificationType.Error;
        5000
    );
    Notify(
        "Draft saved successfully!";
        NotificationType.Success;
        3000
    )
)
```

La operación utiliza `IfError()` para controlar los errores de Dataverse y mostrar una notificación adecuada.

El campo `Version Number (al_versionnumber)` permite identificar la versión del reporte asociada al Work Item.

---

### 6. Funcionalidad Submit Record

Se implementó el envío del Work Report mediante el botón Submit Record.

A diferencia de Save Draft, esta operación no crea un registro nuevo: actualiza el reporte existente.

Para ello se utiliza `varCurrentReport`, que conserva el registro devuelto por el Patch de creación.

#### Campos actualizados

| Campo | Valor |
|---|---|
| Report Status | `Submitted` |
| Submitted On | `Now()` |

#### Implementación

```powerfx
Set(
    varCurrentReport;
    IfError(
        Patch(
            'Work Reports';
            varCurrentReport;
            {
                'Report Status': 'Report Status'.Submitted;
                'Submitted On': Now()
            }
        );
        Notify(
            "Unable to submit report: " & FirstError.Message;
            NotificationType.Error;
            5000
        );
        Blank()
    )
);;

If(
    !IsBlank(varCurrentReport);

    Notify(
        "Report submitted successfully!";
        NotificationType.Success;
        3000
    );;

    Refresh('Work Items');;
    Refresh(Assignments);;

    Navigate(
        scrMyTasks;
        ScreenTransition.Fade
    )
)
```

#### Comportamiento

1. Actualiza el Work Report existente.
2. Cambia el estado del reporte a `Submitted`.
3. Registra la fecha y hora del envío.
4. Muestra una notificación de éxito.
5. Actualiza las fuentes de datos.
6. Regresa a `scrMyTasks`.

Si el envío falla, se muestra el error y no se ejecuta la navegación.

---

### 7. Actualización automática del Gallery

Se definió que las actividades en estado `Submitted` no deben aparecer en el Gallery principal de `scrMyTasks`.

La pantalla debe mostrar únicamente las tareas que todavía requieren intervención del técnico.

#### Estados incluidos

```powerfx
'Work Item'.'Work Item Status' = 'Work Item Status'.Assigned ||
'Work Item'.'Work Item Status' = 'Work Item Status'.'In Progress' ||
'Work Item'.'Work Item Status' = 'Work Item Status'.Returned
```

#### Estados excluidos

- Submitted
- Accepted

Después de un envío exitoso, se ejecutan:

```powerfx
Refresh('Work Items');;
Refresh(Assignments)
```

Esto permite que el Gallery vuelva a consultar los datos actualizados y excluya las tareas que ya fueron enviadas a revisión.

Se conserva el Assignment, ya que la asignación sigue existiendo aunque el técnico haya terminado su intervención.

---

### 8. Flujo funcional de estados

Se estableció el siguiente comportamiento general:

| Work Item Status | Significado | Visible en My Tasks |
|---|---|---|
| Assigned | Tarea asignada, pendiente de inicio. | Sí |
| In Progress | El técnico está trabajando. | Sí |
| Returned | El reviewer solicitó correcciones. | Sí |
| Submitted | El técnico envió el reporte para revisión. | No |
| Accepted | El reporte fue aceptado. | No |

El flujo principal es:

```text
Assigned
    |
    v
In Progress
    |
    v
Submitted
    |
    v
Accepted
```

Si el reviewer solicita correcciones:

```text
Submitted
    |
    v
Returned
    |
    v
In Progress
    |
    v
Submitted
```

La gestión de nuevas versiones debe preservar los reportes anteriores y utilizar la relación `Supersedes Report` cuando corresponda.

---

### 9. Consideraciones técnicas y próximos pasos

Los siguientes puntos quedan identificados para futuras iteraciones:

1. **Continuar Drafts:** cuando el técnico regrese a un Work Item, se debe comprobar si existe un reporte Draft para cargarlo en lugar de crear otro.
2. **Actualizar Draft existente:** modificar el registro existente mediante `Patch('Work Reports'; varCurrentReport; {...})`, evitando crear duplicados.
3. **Versionado:** implementar la creación de una nueva versión cuando un reporte enviado sea devuelto para correcciones.
4. **Revisión:** desarrollar el flujo del supervisor para aceptar o devolver reportes.
5. **Submitted Work:** considerar una vista independiente para que el técnico pueda consultar sus reportes enviados y su estado de revisión.
6. **Validaciones:** incorporar validaciones de campos obligatorios antes de permitir guardar o enviar un reporte.

---

### 10. Resultado de la sesión

Se estableció la base funcional del flujo operativo del técnico en CaseFlow:

- El técnico consulta sus tareas desde `scrMyTasks`.
- Puede iniciar o reanudar un Work Item mediante Start.
- El estado del trabajo se actualiza en Dataverse.
- Accede a `frmWorkReport` para gestionar el reporte.
- Puede guardar un reporte como Draft.
- Puede enviar el reporte mediante Submit Record.
- Después de un envío exitoso, regresa automáticamente a `scrMyTasks`.
- Las actividades enviadas dejan de aparecer en el Gallery principal.

**Resultado:** la Canvas App ya cuenta con un flujo funcional de ejecución y reporte de actividades, con navegación entre pantallas, persistencia de información y transiciones de estado controladas desde Power Fx.
