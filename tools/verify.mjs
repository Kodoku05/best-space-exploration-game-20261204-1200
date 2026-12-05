import assert from 'node:assert/strict';
import {createWorld,updateWorld,score} from '../game/src/world.js';
import {simulate,stage} from '../game/src/shots.js';

const step=(w,input,seconds)=>{for(let t=0;t<seconds;t+=1/60)updateWorld(w,input,1/60);};
const flight=createWorld();
step(flight,{x:1},1);assert(flight.ship.vx>80);assert(flight.fuel<99);
const reserve=flight.fuel,position=flight.ship.x;
step(flight,{},2);assert.equal(flight.fuel,reserve);assert(flight.ship.x>position+100);
step(flight,{brake:true},1);assert(Math.hypot(flight.ship.vx,flight.ship.vy)<4);
for(const id of [7,8]){
 const p=flight.sites[id];Object.assign(flight.ship,{x:p.x,y:p.y,vx:0,vy:0});step(flight,{scan:true},1.3);assert(p.charted);
 step(flight,{harvest:true},1);
}
assert(flight.scanner&&flight.sails);assert.equal(flight.scanRange,384);assert(flight.cargo>0);
Object.assign(flight.ship,{x:3200,y:3200,vx:0,vy:0});flight.fuel=20;flight.hull=60;
step(flight,{},2.6);assert.equal(flight.fuel,100);assert.equal(flight.hull,90);
const hit=createWorld();Object.assign(hit.ship,{x:hit.rocks[0].x,y:hit.rocks[0].y});step(hit,{},.01);assert.equal(hit.hull,88);assert(Math.hypot(hit.ship.vx,hit.ship.vy)>100);
for(const reason of ['SHIP LOST','RECALLED','STRANDED']){
 const w=createWorld();w.ship.x=1000;w.ship.y=1000;
 if(reason==='SHIP LOST')w.hull=0;
 if(reason==='RECALLED')w.elapsed=720;
 if(reason==='STRANDED')w.fuel=0;
 step(w,{},.02);assert.equal(w.ending,reason);
}
const mission=simulate(1,300);assert(mission.charted>=5&&score(mission)>0);assert.equal(mission.ending,'CHART COMPLETE');
for(const name of ['cover','far','end']){
 const w=stage(name,1).world;
 if(name==='cover'){assert.equal(w.charted,6);assert(w.scan);assert(w.log.length>=4);}
 if(name==='far'){assert.equal(w.charted,11);assert(w.fuel<20);assert(w.log.some(e=>e.text.includes('Cinder')));}
 if(name==='end')assert.equal(w.ending,'CHART COMPLETE');
}
console.log(`PASS charted=${mission.charted}/14 DATA=${mission.data} cargo=${Math.floor(mission.cargo)} fuel=${mission.fuel.toFixed(1)} score=${score(mission)} ending=${mission.ending}`);
console.log('PASS simulation: drift, braking, scans, upgrades, harvest, docks, hazards, four endings, staged scenes');

// An optional live Chromium target verifies actual keyboard handling and WebAudio startup.
if(process.argv.includes('--browser')){
 const targets=await (await fetch('http://127.0.0.1:9223/json')).json();
 const target=targets.find(t=>t.type==='page');assert(target);
 const socket=new WebSocket(target.webSocketDebuggerUrl),pending=new Map(),errors=[];let serial=0;
 socket.onmessage=({data})=>{const m=JSON.parse(data);if(m.id){pending.get(m.id)?.(m);pending.delete(m.id);}if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);};
 await new Promise((resolve,reject)=>{socket.onopen=resolve;socket.onerror=reject;});
 const call=(method,params={})=>new Promise((resolve,reject)=>{const id=++serial;pending.set(id,m=>m.error?reject(m.error):resolve(m.result));socket.send(JSON.stringify({id,method,params}));});
 const read=async expression=>{const r=await call('Runtime.evaluate',{expression,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;};
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const key=async(code,keyText,type='keyDown')=>call('Input.dispatchKeyEvent',{type,code,key:keyText});
 const tap=async(code,keyText)=>{await key(code,keyText);await delay(70);await key(code,keyText,'keyUp');};
 await call('Runtime.enable');await tap('Enter','Enter');assert.equal(await read('window.__flight.mode'),'playing');
 await key('KeyD','d');await delay(1100);await key('KeyD','d','keyUp');
 assert(await read('window.__flight.world.ship.vx>60'));const fuel=await read('window.__flight.world.fuel');
 await delay(350);assert.equal(await read('window.__flight.world.fuel'),fuel);
 await tap('KeyP','p');assert.equal(await read('window.__flight.mode'),'paused');
 const time=await read('window.__flight.world.time');await delay(300);assert.equal(await read('window.__flight.world.time'),time);
 await tap('Escape','Escape');assert.equal(await read('window.__flight.mode'),'playing');
 await tap('KeyM','m');assert(await read('window.__flight.audio.muted'));
 await tap('Tab','Tab');assert(await read('window.__flight.chartOpen'));
 await tap('KeyR','r');assert.equal(await read('window.__flight.world.charted'),0);assert.equal(await read('window.__flight.world.fuel'),100);assert.equal(await read('window.__flight.chartOpen'),false);
 assert.equal(errors.length,0);console.log('PASS browser: launch, thrust, free drift, pause/resume, mute, route planner, instant restart; no runtime exceptions');socket.close();
}
