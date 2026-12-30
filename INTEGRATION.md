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
