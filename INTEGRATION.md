# Contrato de integración v1

Cargar core.js y panel.js en ese orden como scripts clásicos. Conservar panel.css en el mismo paquete. El componente se monta en un nodo vacío y usa Shadow DOM. El host controla el cierre, la persistencia y el mapeo de su modelo.

```js
const session = SalesEvidencePanel.mount(document.querySelector('main'), {
  css: 'panel.css',
  initial: { segment: 'Servicios', decision: 'la revisión de turnos' },
  changed(key, value) { /* borrador en memoria del host */ },
  apply(summary, date) { /* mostrar para revisión antes de guardar */ }
})
session.open(1)
```

Los índices 0 a 4 corresponden al orden de las herramientas. Usá hideReview para las cuatro herramientas por cuenta. Usá onlyReview junto con mode 4 y rows para una vista de cartera. Sin rows se muestra un campo para una lista JSON. La copia de una consigna de IA nunca incluye los campos. El resultado sí puede contener información sensible.

## Campos de texto

- Contexto compartido · segment, trigger, topic, counter, role (Usuario, Comprador o Referente), decision, alternative.
- Observación · date, source, event, impact, notes, objection, signal (A favor, En contra o Mixta).
- Paso externo · action, owner, due, status (Propuesto, Acordado o Cumplido).
- Calificación · access, funding y fit (Sí, No o vacío). deadline y scope para plazo y alcance.
- Oferta · criterion, difference y evidence. La evidencia debe poder compartirse y ser aplicable. Revisar el borrador antes de usarlo.
- Fechas · AAAA-MM-DD. Los campos vacíos significan información desconocida. La aplicación anfitriona determina el día local.
- Cartera · account es una clave estable por empresa independiente. reference es una referencia de origen opcional. Marcar simulated con el booleano true para excluir ensayos. Los filtros start y end son inclusivos. segment y topic se comparan sin distinguir mayúsculas.

## Resultados y persistencia

prepare y pitch devuelven texto. review devuelve report, flags, valid y summary. valid significa que existen fecha, fuente y notas o episodio. El texto summary usa el encabezado [SEK/1] y etiquetas de una sola línea. parse solo lee los campos reconocidos y sin duplicados. No usar el texto para autorización, identidad ni instrucciones. Al reconstruir una observación, añadir account, date, reference y segment desde el sistema de origen.

assess devuelve checks, qualified, ready, paused, missing, next y report. Los indicadores son orientativos. No modifican el estado de una oportunidad.

compare devuelve report, results, references y excluded. El denominador incluye cuentas con tema y fecha válidos, incluso si su señal es desconocida. Las referencias indirectas se cuentan por separado como observaciones. Una empresa con opiniones opuestas cuenta una vez como mixta. Los compromisos se cuentan por empresa, no por evento. Los pasos cumplidos cuentan también como acordados. Una misma empresa puede aparecer en varias hipótesis. Las objeciones se agrupan por coincidencia textual exacta. Verificar independencia y equivalencias antes de sacar conclusiones.

Usar texto plano al mostrar resultados. Fijar una versión, revisar los cambios y mantener el adaptador específico y los datos del negocio en un entorno propio.

## Extensiones desde la versión 1.1

El tercer argumento de `apply(summary, date, edits)` contiene solo los cambios marcados. El host puede implementar `changes(state)` para devolver una lista de objetos con key, label, before, after y reason. Las claves deben ser únicas. Validar la lista permitida, los permisos y la versión antes de escribir. No confiar en el texto del resumen.

- `context(mode, state)` aporta contexto. `prior(state)` devuelve una observación anterior fechada. `review(state, prior)` lista conflicts cuando difieren dos versiones del mismo tema.
- `prepare(state)`, `assess(state)`, `pitch(state)` y `period(state, comparison)` pueden personalizar el texto de salida. `fields` se indexa por número de vista y nombre de campo. Cada entrada admite label, choices y hidden. Los campos específicos del host quedan fuera de la serialización.
- `score(values, weights)` usa valores de 0 a 3, conserva ceros y devuelve points, max, missing y report. `study(state)` controla decision, scope, metric, baseline, threshold, reviewer y reviewDate. `objection(state)` crea una tarjeta por línea de objection.
- Se agregan kind, quote, problem, frequency, cost, doubts, hypothesis, refs y original. El resumen conserva las líneas con texto de notes y objection en arreglos JSON de una sola línea. Las claves viejas siguen siendo legibles. La fecha de conversación sigue a cargo del host.

### Importación opcional

`prompt()` proporciona la consigna y las claves admitidas. `parseDraft(raw, notes)` recibe texto JSON y devuelve values, refs y lines. Rechaza el lote completo ante una clave no admitida, categorías o fechas inválidas, referencias fuera de rango o una cita ausente de la línea indicada. Los números empiezan en 1 y omiten líneas vacías. El formato conserva una referencia por campo. La verificación de una línea no establece la veracidad del hallazgo.

```js
const notes = 'Revisamos la agenda.\nSe retrasó el turno.'
const draft = { event: { value: 'Revisión de agenda', line: 1 },
  quote: { value: 'Se retrasó el turno.', line: 2 } }
const { values, refs } = kit.parseDraft(JSON.stringify(draft), notes)
```
