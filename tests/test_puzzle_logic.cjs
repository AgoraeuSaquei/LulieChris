const assert=require('node:assert/strict');
const Logic=require('../puzzle-logic.js');
const config={sources:[{id:'p',kind:'plate'},{id:'l',kind:'lever'},{id:'b',kind:'button',duration:3},{id:'r',kind:'rune'}],rules:[{id:'all',mode:'all',inputs:['p','l']},{id:'any',mode:'any',inputs:['b','r']},{id:'count',mode:'count',minimum:2,inputs:['p','l','b']},{id:'latched',mode:'all',inputs:['p','l'],latch:true}]};
const m=Logic.create(config);let n=0;
function test(name,fn){fn();n++;console.log('PASS '+name);}
test('initial',()=>assert.equal(m.output('all'),false));
test('AND',()=>{m.set('p',true);assert.equal(m.output('all'),false);m.activate('l');assert.equal(m.output('all'),true)});
test('count',()=>assert.equal(m.output('count'),true));
test('release and latch',()=>{m.set('p',false);assert.equal(m.output('all'),false);assert.equal(m.output('latched'),true)});
test('timer and OR',()=>{m.activate('b');m.tick(2.9);assert.equal(m.output('any'),true);m.tick(.1);assert.equal(m.output('any'),false)});
test('rune toggle',()=>{m.activate('r');assert.equal(m.output('any'),true);m.activate('r');assert.equal(m.output('any'),false)});
test('timer retrigger',()=>{m.activate('b');m.tick(2);m.activate('b');m.tick(2);assert.equal(m.output('any'),true)});
test('snapshot restores',()=>{const s=m.snapshot();m.tick(9);assert.equal(m.output('any'),false);m.restore(s);assert.equal(m.output('any'),true);assert.equal(m.inspect().timers.b,1)});
test('reset',()=>{m.reset();assert.equal(m.output('latched'),false);assert.equal(m.inspect().events.length,0)});
test('invalid reference',()=>assert.throws(()=>Logic.create({...config,rules:[{id:'bad',mode:'all',inputs:['missing']}]})));
test('invalid duplicates',()=>assert.throws(()=>Logic.create({...config,sources:[...config.sources,config.sources[0]]})));
test('invalid time',()=>assert.throws(()=>m.tick(-1)));
test('events',()=>{m.set('p',true);m.activate('l');assert(m.inspect().events.some(e=>e.kind==='output'&&e.id==='all'&&e.value))});
console.log(n+' testes concluídos');
