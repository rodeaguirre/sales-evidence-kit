const test=require('node:test')
const assert=require('node:assert/strict')
const k=require('../core')
const notes='Hubo demora.\n\nUsamos la agenda.'
const parse=input=>k.parseDraft(JSON.stringify(input),notes)
test('numbers nonempty lines, tolerates JSON fences and verifies literal quotes',()=>{
  const r=k.parseDraft('\x60\x60\x60json\n{"quote":{"value":"la agenda","line":2}}\n\x60\x60\x60',notes)
  assert.deepEqual(r.refs,{quote:2})
  assert.equal(r.lines[1],'Usamos la agenda.')
  assert.throws(()=>parse({quote:{value:'la agenda',line:1}}))
  assert.match(k.review({quote:'otra cosa',notes}).report,/no aparece/)
})
test('rejects protected or malformed suggestions as a unit',()=>{
  for (const key of ['source','fit','notes','amount','account','original','refs','__proto__','reviewDate'])
    assert.throws(()=>parse({[key]:{value:'dato',line:1}}))
  for(const [key,value,line] of [['event','a',0],['event','a',3],['due','2025-02-29',1],['access','Quizás',1],['role','Comprador',1.5]])
    assert.throws(()=>parse({[key]:{value,line}}))
  assert.deepEqual(parse({}).values,{})
})
test('reviews prior observations only within the same topic',()=>{
  const x={topic:'Turnos',alternative:'Agenda',signal:'En contra'}
  const previous={topic:'turnos',alternative:'Papel',signal:'A favor'}
  assert.deepEqual(k.review(x,previous).conflicts,['signal','alternative'])
  assert.deepEqual(k.review(x,{...previous,topic:'Permisos'}).conflicts,[])
})
test('unknown scores do not become zero scores',()=>{
  const score=k.score({a:0,b:'',c:'3',d:null},{a:3,b:3,c:2,d:2})
  assert.deepEqual([score.points,score.max,score.missing],[6,30,['b','d']])
  assert.throws(()=>k.score({}, {a:-1}))
})
test('indirect statements and opinions cannot establish direct experience',()=>{
  const r={account:'A',topic:'Agenda',role:'Usuario',source:'Acta',date:'2025-04-02',
    event:'Retraso',impact:'Espera',signal:'A favor'}
  for (const kind of ['Relato de terceros','Opinión','Interpretación'])
    assert.equal(k.assess({...r,kind}).checks.problem,false)
  assert.equal(k.compare([{...r,kind:'Relato de terceros'}]).references,1)
})
test('a study calls out missing agreements including an invalid date',()=>{
  const x={decision:'Renovar',scope:'Una sede',metric:'Horas',threshold:'Menos de dos',
    reviewer:'Equipo',baseline:'Tres',reviewDate:'2025-06-31'}
  assert.deepEqual(k.study(x).missing,['reviewDate'])
  assert.deepEqual(k.study({...x,reviewDate:'2025-06-30'}).missing,[])
  assert.deepEqual(k.parse(k.review(x).summary),x)
})
test('separate objection cards survive export, repeated objections count once per company',()=>{
  const objection='Precio alto\nPlazo corto'
  const r={account:'A',topic:'Turnos',role:'Usuario',source:'Acta',date:'2025-04-02',event:'Demora',objection}
  assert.equal(k.parse(k.review(r).summary).objection,objection)
  assert.equal(k.objection(r).match(/Causa posible/g).length,2)
  assert.deepEqual(k.compare([r,r]).results[0].objections,[['Precio alto',1],['Plazo corto',1]])
})
