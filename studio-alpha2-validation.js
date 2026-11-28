/* Luli Studio V7 — validação não destrutiva. */
(function(root){'use strict';
const overlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
const rect=o=>Number.isFinite(o.x)&&Number.isFinite(o.y)&&o.width>0&&o.height>0;
function validate(project){const issues=[]; const add=(severity,stage,message,id)=>issues.push({severity,stage,message,id});
 for(const [i,l] of project.levels.entries()){
  const es=l.entities, floor=l.height-78, by=k=>es.filter(o=>o.kind===k), ids=new Set();
  for(const k of ['spawn','gate'])if(by(k).length!==1)add('error',i,`A fase precisa de exatamente um ${k==='spawn'?'início':'portal'}.`);
  for(const o of es){if(ids.has(o.id))add('error',i,'ID duplicado.',o.id);ids.add(o.id);if(o.x<0||o.x>=l.width||o.y<0||o.y>l.height||(o.width&&o.x+o.width>l.width)||(o.height&&o.y+o.height>l.height))add('error',i,'Objeto fora dos limites.',o.id);}
  const plates=by('plate'),doors=by('door'),blocks=[...by('solid'),...doors],crates=by('crate');
  const sources=es.filter(o=>['plate','lever','button','rune'].includes(o.kind)),targets=es.filter(o=>['door','spike'].includes(o.kind));for(const d of doors)if(!sources.some(p=>(p.channel||'A')===(d.channel||'A')))add('error',i,`Porta do canal ${d.channel} sem mecanismo.`,d.id);
  for(const p of sources)if(!targets.some(d=>(d.channel||'A')===(p.channel||'A')))add('warn',i,`Placa do canal ${p.channel} sem porta.`,p.id);
  for(const d of targets){const n=sources.filter(p=>(p.channel||'A')===(d.channel||'A')).length;if(d.logicMode==='count'&&(!Number.isInteger(d.logicMinimum)||d.logicMinimum<1||d.logicMinimum>n))add('error',i,'Quantidade mínima inválida para os mecanismos conectados.',d.id);}for(const s of sources)if(s.kind==='button'&&s.logicDuration!==undefined&&(!Number.isFinite(s.logicDuration)||s.logicDuration<.1||s.logicDuration>600))add('error',i,'Duração inválida do botão.',s.id);
  for(const c of crates)for(const b of [...blocks,...crates])if(c!==b&&rect(c)&&rect(b)&&overlap(c,b)&& (b.kind!=='crate'||c.id<b.id))add('warn',i,`Caixa sobreposta a ${b.kind==='door'?'porta':b.kind==='crate'?'outra caixa':'bloco sólido'}.`,c.id);
  if(by('gate').some(g=>g.requiresBoss)&&!by('enemy').some(e=>e.type==='pumpkin'))add('error',i,'Portal exige chefe, mas não há Abóbora Casca-Dura.',by('gate')[0].id);
  const supports=[...by('ground').map(o=>({...o,y:floor})),...by('platform'),...by('solid'),...plates];
  for(const cp of by('checkpoint')){const body={x:cp.x,y:cp.y-65,width:39,height:65};if(body.y<0||body.x+39>l.width||blocks.some(b=>rect(b)&&overlap(body,b))||!supports.some(b=>Math.abs(b.y-cp.y)<=38&&b.x<cp.x+39&&b.x+b.width>cp.x))add('warn',i,'Checkpoint possivelmente sem espaço ou apoio seguro.',cp.id);}
  for(const o of es.filter(o=>['npc','event'].includes(o.kind)))if(o.kind==='event'&&o.action==='dialog'&&!(o.dialogue||[]).some(a=>a.text?.trim()))add('warn',i,'Evento de diálogo sem texto.',o.id);
 }
 return issues;
}
function inspectAlpha(data,w,h){if(w!==384||h!==320)return {ok:false,error:`Dimensões ${w}×${h}; esperado 384×320.`};let transparent=0,partial=0,opaque=0;const occupied=Array.from({length:5},()=>Array(6).fill(false));for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=data[(y*w+x)*4+3];if(a===0)transparent++;else{occupied[y>>6][x>>6]=true;if(a===255)opaque++;else partial++;}}return {ok:transparent>0&&opaque+partial>0,transparent,opaque,partial,occupied,error:!transparent?'PNG sem pixels totalmente transparentes.':!opaque&&!partial?'PNG completamente vazio.':''};}
root.LuliStudioValidation={validate,inspectAlpha};
})(globalThis);
