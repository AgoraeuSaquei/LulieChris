/* Alpha 3 — integração de mecanismos por canal, compatível com placas/portas antigas. */
(function(root){'use strict';
const inputs=['plate','lever','button','rune'], switches=inputs.slice(1), targets=['door','spike'];
const channel=o=>String(o.channel||'A').trim().slice(0,40)||'A';
function linked(objects,o){return objects.filter(s=>inputs.includes(s.kind)&&channel(s)===channel(o));}
function configuration(objects){
 const sources=objects.filter(o=>inputs.includes(o.kind)).map(o=>({id:o.id,kind:o.kind,initial:switches.includes(o.kind)&&o.logicInitial===true,duration:o.kind==='button'?Math.max(.1,Math.min(600,Number(o.logicDuration)||5)):0}));
 const rules=[];for(const o of objects.filter(o=>targets.includes(o.kind))){const a=linked(objects,o);if(!a.length)continue;if(o.kind==='door'&&!o.logicMode&&!o.logicLatch&&!a.some(s=>switches.includes(s.kind)))continue;
 const mode=['all','any','count'].includes(o.logicMode)?o.logicMode:'all';rules.push({id:o.id,inputs:a.map(s=>s.id),mode,minimum:Math.max(1,Math.min(a.length,Math.floor(Number(o.logicMinimum)||1))),latch:o.logicLatch===true});}
 return {sources,rules};
}
function create(objects,P,Logic){const config=configuration(objects),logic=Logic.create(config),managed=new Set(config.rules.map(r=>r.id));let last=logic.snapshot();
 function apply(bodies){const state=logic.snapshot();for(const o of objects){if(switches.includes(o.kind)){o.logicOn=!!state.values[o.id];o.logicRemaining=state.timers[o.id]||0;}else if(o.kind==='door'&&managed.has(o.id)){o.open=logic.output(o.id)||(o.open&&bodies.some(b=>P.overlap(b,o)));}else if(o.kind==='spike'){o.logicOn=managed.has(o.id)?(o.logicInvert===true?logic.output(o.id):!logic.output(o.id)):true;}}last=state;}
 function update(dt,pressBodies,safetyBodies=pressBodies){P.signal(objects.filter(o=>o.kind==='plate'),objects.filter(o=>o.kind==='door'&&!managed.has(o.id)),pressBodies);logic.tick(dt);const plates=objects.filter(o=>o.kind==='plate');for(const o of plates.filter(o=>!o.pressed))logic.set(o.id,false);for(const o of plates.filter(o=>o.pressed))logic.set(o.id,true);apply(safetyBodies);}
 function activate(id,bodies){logic.activate(id);apply(bodies);}
 function restore(s,bodies){logic.restore(s);apply(bodies);}
 apply([]);return {update,activate,restore,snapshot:()=>logic.snapshot(),inspect:()=>logic.inspect(),managed:id=>managed.has(id)};
}
function paint(ctx,o,editor=false){const x=o.x,y=o.y,w=o.w??o.width,h=o.h??o.height,on=editor?(o.kind==='spike'||o.logicInitial===true):o.logicOn;ctx.save();ctx.fillStyle='#433449';ctx.fillRect(x,y+h-8,w,8);ctx.fillStyle='#b89a70';ctx.fillRect(x+2,y+h-7,w-4,4);
 if(o.kind==='spike'){if(on){for(let i=0;i<Math.ceil(w/16);i++){const a=x+i*16,b=Math.min(x+w,a+16);ctx.fillStyle='#c5c6dc';ctx.beginPath();ctx.moveTo(a,y+h-8);ctx.lineTo((a+b)/2,y);ctx.lineTo(b,y+h-8);ctx.closePath();ctx.fill();}}}
 else if(o.kind==='lever'){ctx.strokeStyle='#e6c58c';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+w/2,y+h-8);ctx.lineTo(x+w*(on?.78:.22),y+5);ctx.stroke();ctx.fillStyle=on?'#89efae':'#eaa676';ctx.fillRect(x+w*(on?.78:.22)-5,y,10,10);}
 else{ctx.fillStyle=on?'#89efae':'#b28be9';ctx.fillRect(x+4,y+(on?6:1),w-8,Math.max(4,h-13));ctx.fillStyle='#f9e9c8';ctx.fillRect(x+8,y+(on?8:3),Math.max(2,w-16),3);}
 ctx.fillStyle='#fff0ce';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText(channel(o)+(o.kind==='button'&&o.logicRemaining>0?' '+Math.ceil(o.logicRemaining)+'s':''),x+w/2,y-5);ctx.restore();}
const api={inputs,switches,targets,channel,linked,configuration,create,paint};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LuliMechanisms=api;
})(globalThis);
