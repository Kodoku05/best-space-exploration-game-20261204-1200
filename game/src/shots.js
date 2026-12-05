import {createWorld,updateWorld,autopilot,distance} from './world.js';
// These scenes are expedition checkpoints, reached using the live simulation.
export function simulate(seed=1,limit=300,stopCount=14){
 const w=createWorld(seed),bot={};
 for(let t=0;t<limit&&!w.ending;t+=1/30){updateWorld(w,autopilot(w,bot,1/30),1/30);w.events.length=0;if(w.charted>=stopCount)break;}
 return w;
}
export function stage(name,seed){
 if(name==='title')return {world:createWorld(seed),mode:'title',zoom:.62};
 const w=createWorld(seed),bot={route:name==='cover'?[4,8,7,6,0,3,1]:name==='far'?[4,8,7,0,1,6,2,3,13,12,11,10,5,9]:undefined};
 for(let t=0;t<700&&!w.ending;t+=1/30){
  updateWorld(w,autopilot(w,bot,1/30),1/30);w.events.length=0;
  if(name==='cover'&&w.charted===6)break;
  if(name==='far'&&w.charted===11)break;
 }
 if(name==='cover'){
  const pilot={destination:{x:3420,y:2910},dockAt:-1};
  for(let t=0;t<40&&!w.ending;t+=1/30){const control=autopilot(w,pilot,1/30);control.scan=false;control.harvest=false;updateWorld(w,control,1/30);if(distance(w.ship,pilot.destination)<24&&Math.hypot(w.ship.vx,w.ship.vy)<20)break;}
  for(let t=0;t<.7;t+=1/30)updateWorld(w,{scan:true},1/30);
  updateWorld(w,{scan:true,x:.5,y:-1},1/30);
 }
 if(name==='far'){
  // Counterthrust arrests the arrival drift, then tests the remaining reserve.
  for(let t=0;t<100&&!w.ending;t+=1/30){const s=w.ship,speed=Math.hypot(s.vx,s.vy);if(w.fuel<19&&speed<15)break;const phase=Math.floor(t*2)%2;updateWorld(w,{x:speed>12?-s.vx/speed:(phase?1:-1),y:speed>12?-s.vy/speed:0},1/30);}
 }
 w.events.length=0;
 return {world:w,mode:w.ending?'ending':'playing',zoom:name==='cover'?.6:.8};
}
