const assert=require('node:assert/strict');const Logic=require('../puzzle-logic.js'),M=require('../puzzle-mechanisms.js');require('../puzzles.js');const P=globalThis.LuliPuzzles;
const make=(id,kind,channel,x=0,y=0,w=32,h=32,extra={})=>({id,kind,channel,x,y,w,h,open:false,...extra});let n=0;
function test(name,fn){fn();n++;console.log('PASS '+name);}
const setup=()=>{const p=make('p','plate','A',0,20,30,12),l=make('l','lever','A'),d=make('d','door','A',50,0,20,50,{logicMode:'all'}),b=make('b','button','B',0,0,20,20,{logicDuration:2}),s=make('s','spike','B',80,0,40,20),o=[p,l,d,b,s],r=M.create(o,P,Logic),body={x:1,y:0,w:10,h:20,onGround:true};return {p,l,d,b,s,o,r,body};};
test('AND',()=>{const {r,d,body}=setup();r.update(0,[body]);assert.equal(d.open,false);r.activate('l',[body]);assert.equal(d.open,true)});
test('safe door',()=>{const {r,d,body}=setup();r.update(0,[body]);r.activate('l',[body]);r.update(0,[],[{x:55,y:2,w:10,h:20}]);assert.equal(d.open,true);r.update(0,[]);assert.equal(d.open,false)});
test('timer spikes',()=>{const {r,s}=setup();assert.equal(s.logicOn,true);r.activate('b',[]);assert.equal(s.logicOn,false);r.update(2.1,[]);assert.equal(s.logicOn,true)});
test('snapshot',()=>{const {r,s,b}=setup();r.activate('b',[]);r.update(.5,[]);const state=r.snapshot();r.update(3,[]);r.restore(state,[]);assert.equal(s.logicOn,false);assert.equal(b.logicRemaining,1.5)});
test('OR rune',()=>{const a=make('r','rune','C'),b=make('l','lever','C'),d=make('d','door','C',100,0,32,100,{logicMode:'any'}),r=M.create([a,b,d],P,Logic);r.activate('r',[]);assert.equal(d.open,true);r.activate('r',[]);assert.equal(d.open,false);r.activate('l',[]);assert.equal(d.open,true)});
test('minimum',()=>{const a=make('r','rune','C'),b=make('l','lever','C'),c=make('b','button','C'),d=make('d','door','C',100,0,32,100,{logicMode:'count',logicMinimum:2}),r=M.create([a,b,c,d],P,Logic);r.activate('r',[]);assert.equal(d.open,false);r.activate('l',[]);assert.equal(d.open,true)});
test('latch',()=>{const a=make('l','lever','C'),d=make('d','door','C',100,0,32,100,{logicLatch:true}),r=M.create([a,d],P,Logic);r.activate('l',[]);r.activate('l',[]);assert.equal(d.open,true)});
test('legacy',()=>{const {p,d,body}=setup();delete d.logicMode;const r=M.create([p,d],P,Logic);assert.equal(r.managed('d'),false);r.update(0,[body]);assert.equal(d.open,true);r.update(0,[]);assert.equal(d.open,false)});
test('dialogue',()=>{const {p,d}=setup();delete d.logicMode;d.dialogue=[{speaker:'luli',text:'Abriu!'}];assert.equal(M.create([p,d],P,Logic).managed('d'),true)});
test('spike inversion',()=>{const a=make('l','lever','C'),d=make('s','spike','C',100,0,64,32,{logicInvert:true}),u=make('u','spike','D'),r=M.create([a,d,u],P,Logic);assert.equal(d.logicOn,false);assert.equal(u.logicOn,true);r.activate('l',[]);assert.equal(d.logicOn,true)});
console.log(n+' testes');
