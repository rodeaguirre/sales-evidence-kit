# Sales Evidence Kit

Cinco herramientas de venta B2B en español para pasar de conversaciones a decisiones verificables. Funciona en el navegador o como biblioteca JavaScript. Sin instalación, dependencias, claves, cuentas ni llamadas de red.

## Probar en dos minutos

Descargá el repositorio, descomprimilo y abrí **index.html**. Elegí **Probar con datos ficticios** y recorré las cinco pestañas. Cambiá el compromiso de Acordado a Propuesto y revisá qué cambia en Evaluar oportunidad. La última pestaña usa su propia lista de observaciones.

| Herramienta | Qué hace |
| --- | --- |
| Preparar reunión | Propone una apertura, preguntas sobre hechos y un criterio para descartar una hipótesis. |
| Analizar notas | Ordena notas y campos completados por la persona usuaria, marca faltantes y redacta un seguimiento. |
| Evaluar oportunidad | Distingue seguimiento calificado de preparación para una oferta. |
| Armar argumento | Compara con la alternativa real, pide respaldo y propone un paso verificable. |
| Revisar período | Agrupa por segmento e hipótesis, cuenta cada empresa una vez y conserva versiones contradictorias. |

## Alcance

El análisis es determinista. La clasificación de hechos, el rol y el respaldo se revisan manualmente. Una señal favorable no demuestra intención de pago. La calificación requiere una experiencia directa fechada con fuente y consecuencia, acceso a quien decide y una acción acordada o cumplida con responsable y fecha. Una oferta requiere además vía de pago, plazo, factibilidad y alcance.

El botón **Copiar consigna para IA** copia solo instrucciones genéricas. Si ya usás un asistente, podés agregar material anonimizado a mano. El botón **Copiar resultado** sí copia tu texto. La aplicación de ejemplo mantiene datos en memoria. No almacena archivos, cambia fichas, contacta clientes ni envía información a proveedores. La aplicación que incorpore la biblioteca decide qué conservar y cómo controlar accesos.

## Revisar una transcripción

1. En **Analizar notas**, escribí una intervención por línea. Copiá la consigna y trabajá con un extracto anonimizado en tu sesión habitual, respetando la numeración de las líneas con texto.
2. Abrí **Importar un análisis de notas**, pegá el JSON y elegí **Validar sugerencias**. Contrastá cada valor con el fragmento que se muestra. Se verifican las líneas, citas literales, fechas y categorías admitidas. El sentido de las paráfrasis requiere revisión humana.
3. Marcá solo lo que quieras incorporar y elegí **Aplicar al borrador**. Si editás las notas, las referencias caducan. Volvé a comprobar los datos antes de usarlos. También podés completar todo a mano.
4. En **Armar argumento**, escribí una objeción por línea. Para evaluar un estudio, completá la referencia inicial, el umbral y quién revisará el resultado.

## API de la biblioteca

```js
const kit = require('./core')
const x = {
  account: 'A', segment: 'Servicios', topic: 'Demoras', role: 'Usuario',
  source: 'Acta', date: '2025-03-07', event: 'Cambio de turno',
  impact: 'Espera de una hora', signal: 'A favor'
}
console.log(kit.prepare(x))
console.log(kit.review(x).report)
console.log(kit.assess(x).missing)
console.log(kit.pitch(x))
console.log(kit.compare([x], {start: '2025-03-01', end: '2025-03-31'}).report)
```

Ver [contrato de integración](INTEGRATION.md) y [ejemplo completo](example.js).

## Desarrollo

Con Node.js 22 o posterior, ejecutar `node --test`. No hay paso de compilación. Los aportes deben incluir pruebas, ejemplos inventados y cambios documentados en el contrato cuando corresponda. Evitá incluir datos reales, transcripciones, identificadores de cuentas, rutas de equipos o credenciales en ejemplos, incidencias y commits.

Licencia [MIT](LICENSE).
