// SPDX-License-Identifier: MIT
// Pure functions. No I/O, clocks, storage or network dependencies.
(function (root, build) {
  const kit = build()
  if (typeof module === 'object' && module.exports) module.exports = kit
  else root.SalesEvidence = kit
})(globalThis, function () {
  'use strict'
  const version = '1.0.0'
  const str = x => typeof x === 'string' ? x.trim() : ''
  const text = x => str(x).replace(/\s+/gu, ' ')
  const date = x => /^\d{4}-\d\d-\d\d$/.test(x) && Number.isFinite(Date.parse(x)) &&
    new Date(x).toISOString().slice(0, 10) === x
  const section = (...xs) => xs.filter(Boolean).join('\n')
  const unknown = 'Por confirmar'
  const questions = {
    problem: '¿Qué ocurrió la última vez y qué consecuencia tuvo?',
    access: '¿Quién autorizó la última compra parecida y cómo podemos consultarle?',
    step: '¿Qué acción acordaron las dos partes, quién la asume y para cuándo?',
    funding: '¿Cómo se financió la compra anterior?',
    deadline: '¿Cuándo necesitan tomar la decisión?',
    fit: '¿Qué resultado mínimo necesitan y qué podemos demostrar?',
    scope: '¿Qué incluye la evaluación y quién valida el resultado?'
  }
  const fields = {
    topic: 'Hipótesis', source: 'Fuente', event: 'Episodio', impact: 'Consecuencia',
    alternative: 'Alternativa', objection: 'Objeción', decision: 'Decisión',
    action: 'Acción', owner: 'Responsable', due: 'Fecha del paso', status: 'Compromiso',
    role: 'Rol', signal: 'Señal', notes: 'Notas', evidence: 'Respaldo'
  }
  const prepare = x => {
    const ref = x.role === 'Referente'
    return section('Preparar la reunión · '+(text(x.segment)||'Sin segmento'),
      'Punto de partida · '+(text(x.trigger)||unknown),
      'Hipótesis a contrastar · '+(text(x.topic)||unknown),
      ref ? 'Apertura · Quisiera distinguir qué conocés de primera mano y a quién convendría escuchar.'
          : 'Apertura · Quisiera entender cómo resolvieron una situación reciente antes de hablar de opciones.',
      '1. '+(ref?'¿Qué caso viste personalmente?':'¿Cómo resolvieron la última vez '+(text(x.decision)||'una situación de este tipo')+'?'),
      '   ¿Qué pasó después?',
      '2. '+(text(x.alternative)?'¿En qué casos les alcanza usar '+text(x.alternative)+'?':'¿Qué método usaron y qué funcionó bien?'),
      '   ¿Qué esfuerzo implicó, si lo hubo?',
      '3. '+(ref?'¿Quién participó de esa decisión?':'¿Cómo decidieron la última compra comparable?'),
      '   '+(ref?'¿Podrías presentarnos?':'¿Qué justificó el gasto y quién lo aprobó?'),
      'Contraste · '+(text(x.counter)||'Si el método actual alcanza, documentar por qué y evitar proponer un cambio.'),
      'Cierre · Acordar una acción, un responsable y una fecha solo si hay una decisión pendiente.')
  }

  function assess(x) {
    const firstHand = ['Comprador','Usuario'].includes(x.role)
    const checks = {
      problem: firstHand && x.signal==='A favor' && !!text(x.event) && !!text(x.impact) &&
        !!text(x.source) && date(x.date),
      access: x.access === 'Sí',
      step: ['Acordado','Cumplido'].includes(x.status) && !!text(x.action) &&
        !!text(x.owner) && date(x.due),
      funding: x.funding === 'Sí',
      deadline: date(x.deadline), fit: x.fit === 'Sí', scope: !!text(x.scope)
    }
    const paused = x.signal === 'En contra' || x.fit === 'No' || x.funding === 'No'
    const qualified = !!(checks.problem && checks.access && checks.step)
    const missing = Object.keys(checks).filter(k=>!checks[k])
    const ready = qualified && !paused && !missing.length
    const next = paused ? 'Documentar el impedimento y la condición para reconsiderarlo.'
      : x.signal==='Mixta' ? 'Resolver la contradicción con un caso de primera mano.'
      : missing.length ? questions[missing[0]] : 'Revisar alcance, prueba y condiciones con quien aprueba.'
    return {checks, qualified, ready, missing, paused, next, report:section(
      'Calificación para seguimiento · '+(qualified?'Cumple':'Falta evidencia'),
      'Preparación de oferta · '+(paused?'Pausar':ready?'Preparar borrador':'Completar información'),
      ...Object.keys(checks).map(k=>(checks[k]?'✓ ':'○ ')+questions[k]),
      'Siguiente paso · '+next)}
  }

  function review(x) {
    const lines = str(x.notes).split(/\r?\n/).map(text).filter(Boolean)
    const flags = []
    if (!date(x.date) || !text(x.source)) flags.push('Falta fecha válida o fuente.')
    if (x.role==='Referente') flags.push('La referencia no cuenta como experiencia directa de compra.')
    if (x.signal==='A favor' && !assess(x).checks.problem) flags.push('La señal favorable aún no documenta un problema confirmado.')
    if (['Acordado','Cumplido'].includes(x.status) && !assess(x).checks.step) flags.push('Revisar el compromiso incompleto.')
    const values = Object.entries(fields).filter(([k])=>text(x[k]) && x[k]!==unknown)
    const summary = ['[SEK/1]', ...values.map(([k,label])=>label+' · '+text(x[k]))].join('\n')
    const valid = date(x.date) && !!text(x.source) && !!(text(x.notes)||text(x.event))
    return {summary,valid,flags,report:section('Resumen para revisar · '+(text(x.date)||unknown),
      ...values.filter(([k])=>k!=='notes').map(([k,label])=>label+' · '+text(x[k])),
      ...lines.map((s,i)=>'Nota '+(i+1)+' · '+s),...flags.map(s=>'Atención · '+s),
      'Pregunta pendiente · '+assess(x).next,
      'Seguimiento sugerido · Gracias por la charla. '+(text(x.event)?'Entendí lo siguiente. '+text(x.event)+' ¿Es correcto? ':'')+
      (assess(x).checks.step && x.status==='Acordado'?'Quedamos en '+text(x.action)+' ('+text(x.owner)+', '+x.due+').':'¿Qué conviene aclarar antes de seguir?'))}
  }

  // Record boundaries and account IDs are supplied by the host, never by free text.
  function parse(summary) {
    const [head,...rows] = str(summary).split(/\r?\n/)
    const out = {}
    if (head !== '[SEK/1]') return out
    for (const [key,label] of Object.entries(fields)) {
      const prefix = label+' · '
      const matches = rows.filter(s=>s.startsWith(prefix))
      if (matches.length===1) out[key]=text(matches[0].slice(prefix.length))
    }
    return out
  }

  function pitch(x) {
    if (!text(x.alternative)||!text(x.decision)) return section('Antes de presentar',
      !text(x.decision)&&'¿Qué decisión tienen que tomar?',
      !text(x.alternative)&&'¿Qué harían si siguieran con el proceso actual?')
    const a = assess(x)
    if (a.paused) return 'Pausar · '+a.next
    const verified = text(x.evidence) && text(x.source) && date(x.date)
    return section('Borrador para conversar · '+(a.ready?'Revisar con el comprador':'Exploratorio'),
      '1. La decisión que queremos entender es '+text(x.decision)+'.',
      '2. Hoy usan '+text(x.alternative)+'. ¿En qué casos les alcanza?',
      '3. ¿El criterio para elegir es '+(text(x.criterion)||'algo que ya miden')+'? ¿Qué falta?',
      '4. '+(text(x.scope)?'Podríamos evaluar '+text(x.scope)+'.':'Definamos el alcance más chico que les permita decidir.'),
      '5. '+(text(x.difference)?'Habría que comprobar si '+text(x.difference)+'.':'¿Qué mejora frente al método actual justificaría cambiar?'),
      '6. '+(verified?'Respaldo declarado · '+text(x.evidence)+' ('+text(x.source)+', '+x.date+'). Confirmar aplicabilidad y permiso antes de citarlo.':'Todavía falta evidencia aplicable. Acordemos una referencia y un umbral antes de probar.'),
      '7. '+(text(x.objection)?'Mencionaron «'+text(x.objection)+'». ¿Qué riesgo quieren evitar?':'¿Qué podría impedir la evaluación?'),
      '8. '+(a.ready?'¿Revisamos juntos el alcance y quién decide al terminar?':a.next),
      'Límite · Si el método actual resuelve la decisión, conservarlo.')
  }

  function compare(rows, filter={}) {
    if (!Array.isArray(rows)) throw TypeError('Se requiere una lista de observaciones.')
    const {start,end}=filter
    if ((start&&!date(start))||(end&&!date(end))||(start&&end&&start>end)) throw Error('Revisá el período.')
    const groups = new Map()
    let excluded=0, references=0
    for (const r of rows) {
      if (!r || !text(r.account) || !date(r.date) || r.simulated || !text(r.topic)) {excluded++;continue}
      if ((start&&r.date<start)||(end&&r.date>end)) continue
      if (['segment','topic'].some(k=>text(filter[k]) && text(r[k]).toLowerCase()!==text(filter[k]).toLowerCase())) continue
      if (r.role==='Referente') {references++;continue}
      const label=[text(r.segment)||'Sin segmento',text(r.topic)]
      const key=JSON.stringify(label).toLowerCase()
      if (!groups.has(key)) groups.set(key,{label,accounts:new Map()})
      const accounts=groups.get(key).accounts, id=text(r.account)
      if (!accounts.has(id)) accounts.set(id,{signals:new Set(),steps:new Set(),refs:new Set(),objections:new Set()})
      const entry=accounts.get(id)
      entry.refs.add([id,r.date,text(r.reference)].filter(Boolean).join(' · '))
      if (!['Comprador','Usuario'].includes(r.role) || !text(r.source) || !text(r.event)) continue
      if (['A favor','En contra','Mixta'].includes(r.signal)) entry.signals.add(r.signal)
      if (assess(r).checks.step) entry.steps.add(r.status)
      if (text(r.objection)) entry.objections.add(text(r.objection))
    }
    const results=Array.from(groups.values(),({label,accounts})=>{
      const counts={support:0,against:0,mixed:0,unknown:0,agreed:0,completed:0}
      const traces=[], objections=new Map()
      for (const a of accounts.values()) {
        const k=a.signals.size>1||a.signals.has('Mixta')?'mixed':a.signals.has('A favor')?'support':a.signals.has('En contra')?'against':'unknown'
        counts[k]++
        if (a.steps.size) counts.agreed++
        if (a.steps.has('Cumplido')) counts.completed++
        for(const reason of a.objections) objections.set(reason,(objections.get(reason)||0)+1)
        traces.push({result:k,refs:[...a.refs]})
      }
      const next=counts.mixed?'Aclarar versiones contradictorias.':counts.against?'Revisar en qué casos alcanza la alternativa.':counts.support?'Contrastar la hipótesis con otra empresa independiente.':'Reconstruir un episodio directo.'
      return {label,total:accounts.size,...counts,traces,objections:[...objections].sort((a,b)=>b[1]-a[1]),next}
    })
    const labels={support:'A favor',against:'En contra',mixed:'Mixta',unknown:'Sin evidencia'}
    return {results,excluded,references,report:section('Revisión por empresa y por hipótesis',
      ...results.map(g=>section('','\n'+g.label.join(' · ')+' · '+g.total+' empresas',
        Object.entries(labels).map(([k,l])=>l+' '+g[k]).join(' / '),
        'Empresas con paso acordado (incluye cumplidos) '+g.agreed+'/'+g.total+' · Cumplido '+g.completed+'/'+g.total,
        ...g.objections.slice(0,3).map(([v,t])=>'Objeción · '+v+' ('+t+')'),
        'Acción · '+g.next,...g.traces.map(t=>labels[t.result]+' · '+t.refs.join(' / ')))),
      !results.length&&'Falta medición para esta selección.',
      'Referencias indirectas aparte · '+references+' · Registros sin clasificar o excluidos · '+excluded)}
  }
  return Object.freeze({version,prepare,review,parse,assess,pitch,compare})
})
