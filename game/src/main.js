import {Input} from './input.js';
import {AudioEngine} from './audio.js';
import {createWorld,updateWorld,score} from './world.js';
import {renderChart} from './render.js';
import {drawHUD,drawOverlay} from './hud.js';
import {stage,simulate} from './shots.js';
const canvas=document.getElementById('game'),c=canvas.getContext('2d',{alpha:false}),audio=new AudioEngine();
const input=new Input(canvas,()=>audio.start()),params=new URLSearchParams(location.search),seed=Number(params.get('seed'))||1;
let world=createWorld(seed),mode='title';const shot=params.get('shot');
if(shot){const scene=stage(shot,seed);world=scene.world;mode=scene.mode;input.zoom=scene.zoom;}
if(params.has('selftest')){
 world=simulate(seed,300,14);mode='playing';const result=document.createElement('pre');result.id='selftest';result.textContent=`${world.charted>=5&&score(world)>0?'PASS':'FAIL'} charted=${world.charted}/14 DATA=${world.data} cargo=${Math.floor(world.cargo)} fuel=${world.fuel.toFixed(1)} score=${score(world)} ending=${world.ending||'active'}`;document.body.append(result);window.__shotReady=true;
}
function resize(){canvas.width=innerWidth;canvas.height=innerHeight;}resize();addEventListener('resize',resize);
let previous=performance.now(),accumulator=0;
function frame(now){
 const elapsed=Math.min(.1,(now-previous)/1000);previous=now;
 for(const action of input.actions.splice(0)){
  if(action==='KeyM'||action==='Click'&&input.pointer.y<96&&input.pointer.x>innerWidth-110)audio.toggle();
  else if(action==='KeyR'){world=createWorld(seed);mode='playing';input.waypoint=null;}
  else if((action==='Enter'||action==='Click')&&mode==='title')mode='playing';
  else if(action==='KeyP'||action==='Escape'){if(mode==='playing')mode='paused';else if(mode==='paused')mode='playing';}
  else if(action==='Blur'&&mode==='playing')mode='paused';
  else if(action==='Click'&&mode==='playing'){input.waypoint={x:world.ship.x+(input.pointer.x-innerWidth*.43)/input.zoom,y:world.ship.y+(input.pointer.y-innerHeight*.52)/input.zoom};}
 }
 if(mode==='playing'&&!shot&&!params.has('selftest')){accumulator+=elapsed;while(accumulator>=1/60){updateWorld(world,input.controls(),1/60);accumulator-=1/60;}if(world.ending)mode='ending';}
 for(const event of world.events.splice(0))audio.event(event);audio.update(mode==='playing'&&!shot?world.thrust:0,world.elapsed);
 const view={width:canvas.width,height:canvas.height,zoom:input.zoom,waypoint:input.waypoint};
 renderChart(c,world,view);drawHUD(c,world,view,audio,mode);drawOverlay(c,world,view,mode);window.__shotReady=true;
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
