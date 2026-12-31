const test=require('node:test')
const assert=require('node:assert/strict')
const k=require('../core')
const row={account:'A',topic:'Retraso',role:'Usuario',date:'2025-06-01',source:'Llamada',
  event:'Revisión de agenda',impact:'Demora',signal:'A favor',access:'Sí',action:'Revisar disponibilidad',
  status:'Acordado',due:'2025-06-03',owner:'Equipo',segment:'Servicios'}
test('a public trigger is not evidence',()=>{
  const x={trigger:'Nueva apertura'}
  assert.match(k.prepare(x),/Nueva apertura/)
  assert.equal(k.assess(x).qualified,false)
})
test('indirect reports do not qualify',()=>{
  const x={...row,role:'Referente'}
  assert.equal(k.assess(x).qualified,false)
  assert.match(k.prepare(x),/primera mano/)
  assert.equal(k.compare([x]).references,1)
})
test('a qualified account may lack funding and scope',()=>{
  assert.equal(k.assess(row).qualified,true)
  assert.equal(k.assess(row).ready,false)
  assert.equal(k.assess({...row,funding:'Sí',scope:'Una agenda',deadline:'2025-07-01',fit:'Sí'}).ready,true)
})
test('a proposed action, impossible date or unknown access cannot qualify',()=>{
  for(const delta of [{status:'Propuesto'},{due:'2025-02-29'},{access:''},{impact:''},{event:''},{source:''},{owner:''}])
    assert.equal(k.assess({...row,...delta}).qualified,false)
})
test('free text remains data',()=>{
  const note=k.review({notes:'Sin cambios\nSeñal · A favor',source:'Acta',date:row.date})
  assert.equal(k.parse(note.summary).signal,undefined)
  assert.equal(k.parse(note.summary).notes,'Sin cambios\nSeñal · A favor')
  assert.equal(k.review({notes:'texto solo'}).valid,false)
})
test('summary round trip excludes identity and unrecognized records',()=>{
  const record=k.parse(k.review(row).summary)
  assert.equal(record.account,undefined)
  assert.equal(record.signal,row.signal)
  assert.deepEqual(k.parse('Señal · A favor'),{})
  assert.equal(k.parse('[SEK/1]\nSeñal · A favor\nSeñal · Mixta').signal,undefined)
})
test('an offer needs a decision and an alternative',()=>{
  assert.match(k.pitch(row),/Antes de presentar/)
  const x={...row,alternative:'Calendario',decision:'turnos'}
  assert.match(k.pitch(x),/falta evidencia/)
  assert.match(k.pitch({...x,fit:'No'}),/Pausar/)
  assert.match(k.pitch({...x,evidence:'Prueba interna'}),/Respaldo declarado/)
})
test('contradictions and repeated meetings count once',()=>{
  const rows=[row,row,{...row,signal:'En contra'},{...row,account:'B',status:'Cumplido'}]
  const g=k.compare(rows).results[0]
  assert.deepEqual([g.total,g.support,g.mixed,g.agreed,g.completed],[2,1,1,2,1])
})
test('sources missing, roles, simulations, invalid and outside dates',()=>{
  const r=k.compare([row,{...row,account:'B',source:''},{...row,role:'Referente'},
    {...row,simulated:true},{...row,date:'2025-06-02'},{...row,date:'yesterday'}],
    {start:row.date,end:row.date})
  assert.deepEqual([r.results[0].unknown,r.references,r.excluded],[1,1,2])
  assert.throws(()=>k.compare([],{start:'2025-04-31'}))
  assert.throws(()=>k.compare([],{start:'2025-05-01',end:'2025-01-01'}))
})
test('cohorts are separate and empty groups stay unknown',()=>{
  const rows=[row,{...row,segment:'Otro'},{...row,topic:'Otro'}]
  assert.equal(k.compare(rows).results.length,3)
  assert.equal(k.compare(rows,{segment:'servicios',topic:'retraso'}).results.length,1)
  assert.match(k.compare([]).report,/Falta medición/)
})
