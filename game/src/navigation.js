import {FIELDS,STORMS,WORLD} from './config.js';
// A coarse survey-grid route keeps the demonstration pilot out of known hazards.
// Flight between its waypoints still uses acceleration, fuel and inertia.
export function planRoute(start,end){
 const step=160,n=WORLD/step,cell=p=>Math.max(0,Math.min(n-1,Math.round(p/step))),key=(x,y)=>y*n+x;
 const sx=cell(start.x),sy=cell(start.y),ex=cell(end.x),ey=cell(end.y),goal=key(ex,ey);
 const open=[{x:sx,y:sy,g:0,f:0}],cost=new Map([[key(sx,sy),0]]),parent=new Map();
 const blocked=(x,y)=>[...FIELDS,...STORMS].some(h=>Math.hypot(x*step-h.x,y*step-h.y)<h.r+110);
 while(open.length){open.sort((a,b)=>a.f-b.f);const p=open.shift(),id=key(p.x,p.y);if(id===goal){const path=[{x:end.x,y:end.y}];let cur=id;while(parent.has(cur)){const q=parent.get(cur);path.push({x:(cur%n)*step,y:Math.floor(cur/n)*step});cur=q;}return path.reverse();}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const x=p.x+dx,y=p.y+dy,k=key(x,y),g=p.g+Math.hypot(dx,dy);if(x<0||y<0||x>=n||y>=n||(k!==goal&&blocked(x,y)))continue;if(g>=(cost.get(k)??Infinity))continue;cost.set(k,g);parent.set(k,id);open.push({x,y,g,f:g+Math.hypot(x-ex,y-ey)});}
 }
 return [{x:end.x,y:end.y}];
}
