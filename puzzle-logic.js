/* Luli Studio Alpha 3 — núcleo experimental de lógica. Sem dependências do Canvas. */
(function(root){'use strict';
const types=['plate','lever','button','rune'],modes=['all','any','count'];
const idOK=id=>typeof id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(id);
function compile(config){
 if(!config||!Array.isArray(config.sources)||!Array.isArray(config.rules))throw Error('Configuração de lógica inválida.');
 const sources=new Map(),rules=new Map();
 for(const s of config.sources){
  if(!idOK(s.id)||sources.has(s.id)||!types.includes(s.kind))throw Error('Fonte inválida ou duplicada: '+s.id);
  if(s.kind==='button'&&(!Number.isFinite(s.duration)||s.duration<=0||s.duration>600))throw Error('Duração inválida: '+s.id);
  sources.set(s.id,Object.freeze({id:s.id,kind:s.kind,initial:s.kind!=='button'&&s.initial===true,duration:s.kind==='button'?s.duration:0}));
 }
 for(const r of config.rules){
  if(!idOK(r.id)||rules.has(r.id)||sources.has(r.id)||!modes.includes(r.mode)||!Array.isArray(r.inputs)||!r.inputs.length||new Set(r.inputs).size!==r.inputs.length||r.inputs.some(id=>!sources.has(id)))throw Error('Regra inválida: '+r.id);
  if(r.mode==='count'&&(!Number.isInteger(r.minimum)||r.minimum<1||r.minimum>r.inputs.length))throw Error('Quantidade inválida: '+r.id);
  rules.set(r.id,Object.freeze({id:r.id,inputs:Object.freeze([...r.inputs]),mode:r.mode,minimum:r.minimum,latch:r.latch===true}));
 }
 return {sources,rules};
}
function create(config){
 const {sources,rules}=compile(config);let values,timers,outputs,events,time;
 const log=(kind,id,value)=>{events.push({time,kind,id,value});if(events.length>100)events.shift();};
 function evaluate(record=true){
  for(const [id,r] of rules){const count=r.inputs.filter(x=>values.get(x)).length;const ok=r.mode==='all'?count===r.inputs.length:r.mode==='any'?count>0:count>=r.minimum;const previous=outputs.get(id)||false;const next=ok||(r.latch&&previous);outputs.set(id,next);if(record&&next!==previous)log('output',id,next);}
 }
 function setValue(id,value){if(values.get(id)!==value){values.set(id,value);log('source',id,value);}}
 function reset(){values=new Map([...sources].map(([id,s])=>[id,s.initial]));timers=new Map([...sources].filter(([,s])=>s.kind==='button').map(([id])=>[id,0]));outputs=new Map();events=[];time=0;evaluate(false);}
 function set(id,value){const s=sources.get(id);if(!s||s.kind!=='plate'||typeof value!=='boolean')throw Error('Apenas placas aceitam set(boolean).');setValue(id,value);evaluate();}
 function activate(id){const s=sources.get(id);if(!s||s.kind==='plate')throw Error('Fonte não acionável: '+id);if(s.kind==='button'){timers.set(id,s.duration);setValue(id,true);}else setValue(id,!values.get(id));evaluate();}
 function tick(dt){if(!Number.isFinite(dt)||dt<0)throw Error('Tempo inválido.');time+=dt;for(const [id,t] of timers){const next=Math.max(0,t-dt);timers.set(id,next);if(t>0&&next<=1e-9){timers.set(id,0);setValue(id,false);}}evaluate();}
 function snapshot(){return {version:1,time,values:Object.fromEntries(values),timers:Object.fromEntries(timers),outputs:Object.fromEntries(outputs)};}
 function restore(s){
  if(!s||s.version!==1||!Number.isFinite(s.time)||s.time<0)throw Error('Snapshot inválido.');
  const v=new Map(),t=new Map(),o=new Map();
  for(const [id,source] of sources){if(typeof s.values?.[id]!=='boolean')throw Error('Fonte ausente: '+id);v.set(id,s.values[id]);if(source.kind==='button'){const left=s.timers?.[id];if(!Number.isFinite(left)||left<0||left>source.duration||v.get(id)!==(left>0))throw Error('Timer inválido: '+id);t.set(id,left);}}
  for(const [id] of rules){if(typeof s.outputs?.[id]!=='boolean')throw Error('Saída ausente: '+id);o.set(id,s.outputs[id]);}
  values=v;timers=t;outputs=o;time=s.time;events=[];evaluate(false);
 }
 function inspect(){return {...snapshot(),events:events.map(e=>({...e})),rules:[...rules].map(([id,r])=>({id,mode:r.mode,inputs:r.inputs.map(id=>({id,active:values.get(id)})),active:outputs.get(id)}))};}
 reset();return Object.freeze({set,activate,tick,reset,snapshot,restore,inspect,output:id=>outputs.get(id)??false});
}
const api=Object.freeze({create,validate:config=>{compile(config);return true;}});
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LuliLogic=api;
})(globalThis);
