const example = {
  segment:'Distribución', topic:'La conciliación manual retrasa los pedidos', role:'Usuario',
  trigger:'Cambio del sistema de inventario', date:'2025-04-03', source:'Entrevista directa',
  event:'Se cotejaron dos listados de stock', impact:'Un pedido se demoró un día',
  signal:'A favor', alternative:'dos planillas', decision:'el despacho de pedidos con faltantes',
  notes:'El último pedido se demoró por una diferencia entre dos listados.',
  criterion:'tiempo de conciliación', difference:'baja el tiempo sin aumentar errores',
  scope:'una muestra de pedidos', access:'Sí', status:'Acordado', owner:'Operaciones',
  action:'Revisar la muestra', due:'2025-04-10'
}
function start(sample) {
  const rows = [{...example,account:'A'},{...example,account:'B',signal:'En contra',
    status:'',impact:'Sin demoras',event:'Se revisó el último pedido a tiempo',notes:''}]
  SalesEvidencePanel.mount(document.querySelector('main'),{
    initial:sample?{...example,rows:JSON.stringify(rows,null,2)}:{},
    changed:()=>{dirty=true}
  })
}
let dirty=false
function reset(sample) {
  if(dirty && !confirm('¿Descartar los datos ingresados?')) return
  dirty=false
  start(sample)
}
document.getElementById('example').onclick=()=>reset(true)
document.getElementById('reset').onclick=()=>reset(false)
start(false)
