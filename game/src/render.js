import {CENTER,WORLD,PALETTE} from './config.js';
import {seeded} from './random.js';
import {distance} from './world.js';
const rng=seeded(71);
const stars=Array.from({length:900},()=>({x:rng()*WORLD,y:rng()*WORLD,r:.4+rng()*1.6,a:.2+rng()*.65,layer:1+Math.floor(rng()*3)}));
const colors={ice:['#b8f4ee','#39899d'],ocean:['#4adac9','#124979'],desert:['#efbf73','#9f5744'],verdant:['#8edb9a','#235b64'],dark:['#767ea2','#292942'],volcanic:['#fb9a61','#432e3d'],crystal:['#be9cfd','#4c4b93'],ruins:['#d5c7a1','#626878'],derelict:['#a4c0cb','#49566b']};
export function text(c,value,x,y,size=12,color=PALETTE.white,font='monospace',align='left'){c.font=`${size}px ${font}`;c.fillStyle=color;c.textAlign=align;c.fillText(value,x,y);c.textAlign='left';}
export function circle(c,x,y,r,color,stroke=false){c.beginPath();c.arc(x,y,Math.max(.1,r),0,Math.PI*2);if(stroke){c.strokeStyle=color;c.stroke();}else{c.fillStyle=color;c.fill();}}
export function viewPoint(w,x,y,v){return{x:v.width*.43+(x-w.ship.x)*v.zoom,y:v.height*.52+(y-w.ship.y)*v.zoom};}
export function planet(c,p,t){
 const r=p.r,[light,dark]=colors[p.type];
 if(p.type==='derelict'){
  const glow=c.createRadialGradient(0,0,0,0,0,r*1.5);glow.addColorStop(0,'#64dec22b');glow.addColorStop(1,'#64dec200');circle(c,0,0,r*1.5,glow);
  c.save();c.rotate(-.55);c.fillStyle='#344d61';c.strokeStyle='#9ab3bc';c.lineWidth=2;c.beginPath();c.moveTo(r,0);c.lineTo(r*.25,-r*.24);c.lineTo(-r*.6,-r*.2);c.lineTo(-r*.83,0);c.lineTo(-r*.5,r*.2);c.lineTo(r*.2,r*.2);c.closePath();c.fill();c.stroke();
  c.fillStyle='#1c3449';c.fillRect(-r*.3,-r*.7,r*.45,r*.4);c.strokeRect(-r*.3,-r*.7,r*.45,r*.4);c.fillRect(-r*.2,r*.35,r*.5,r*.35);c.strokeRect(-r*.2,r*.35,r*.5,r*.35);
  c.strokeStyle='#66ead8';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-r*.3+i*10,-r*.7);c.lineTo(-r*.3+i*10,-r*.3);c.stroke();}c.fillStyle='#d6b46e';c.fillRect(r*.3,-4,12,8);
  for(let i=0;i<7;i++){c.fillStyle=i%2?'#4d6275':'#819097';c.fillRect(-r+i*13,r*.5+Math.sin(i*6)*25,5,7);}c.restore();return;
 }
 if(p.name==='Crystal Shoals'){
  const glow=c.createRadialGradient(0,0,0,0,0,r*1.7);glow.addColorStop(0,'#9b89d54a');glow.addColorStop(1,'#9b89d500');circle(c,0,0,r*1.7,glow);
  const random=seeded(95);for(let i=0;i<19;i++){const a=random()*7,rr=random()*r,x=Math.cos(a)*rr,y=Math.sin(a)*rr,h=10+random()*30;c.beginPath();c.moveTo(x,y-h);c.lineTo(x+h*.4,y);c.lineTo(x,y+h*.5);c.lineTo(x-h*.3,y);c.closePath();c.fillStyle=i%2?'#8c8dc999':'#c8b7f5cc';c.fill();c.strokeStyle='#e9e1ff';c.lineWidth=.8;c.stroke();c.beginPath();c.moveTo(x,y-h);c.lineTo(x,y+h*.5);c.stroke();}return;
 }
 // Atmospheric halo, then a clipped surface built from geographic bands and features.
 const halo=c.createRadialGradient(0,0,r*.85,0,0,r*1.45);halo.addColorStop(0,light+'45');halo.addColorStop(1,light+'00');circle(c,0,0,r*1.45,halo);
 if(p.ring===3||p.type==='ruins'){c.save();c.rotate(-.38);c.scale(1,.34);c.lineWidth=8;circle(c,0,0,r*1.5,light+'66',true);c.lineWidth=2;circle(c,0,0,r*1.68,light+'55',true);c.restore();}
 c.save();c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();
 const sphere=c.createRadialGradient(-r*.4,-r*.4,1,r*.35,r*.35,r*1.5);sphere.addColorStop(0,light);sphere.addColorStop(.48,dark);sphere.addColorStop(1,'#071421');c.fillStyle=sphere;c.fillRect(-r,-r,r*2,r*2);
 const pr=seeded(p.id*57+9);
 if(p.type==='ice'){
   c.strokeStyle='#dcfff2a0';c.lineWidth=1.5;
   for(let j=0;j<12;j++){let x=(pr()*2-1)*r,y=-r;c.beginPath();c.moveTo(x,y);for(let k=0;k<8;k++){x+=(pr()-.5)*r*.6;y+=r*.3;c.lineTo(x,y);}c.stroke();}
 }else if(p.type==='desert'){
   for(let j=0;j<12;j++){c.strokeStyle=j%2?'#ffdf9b33':'#66334355';c.lineWidth=3+pr()*8;c.beginPath();for(let k=0;k<24;k++){const x=-r+k*r/11;c.lineTo(x,-r+j*r/5+Math.sin(k*.4+j)*8);}c.stroke();}
 }else if(p.type==='ocean'||p.type==='verdant'){
   for(let j=0;j<11;j++){const x=(pr()*2-1)*r,y=(pr()*2-1)*r;c.beginPath();for(let k=0;k<12;k++){const a=k/12*Math.PI*2,rr=(.2+pr()*.2)*r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.7);}c.closePath();c.fillStyle=j%2?'#8dbf7cbb':'#247d6cbb';c.fill();}
   for(let j=0;j<5;j++){c.strokeStyle='#e5fff03b';c.lineWidth=5;c.beginPath();c.ellipse(-r*.2, -r*.7+j*r*.33,r*.9,r*.1,-.2,0,Math.PI*1.5);c.stroke();}
 }else if(p.type==='volcanic'){
   for(let j=0;j<18;j++){let x=(pr()*2-1)*r,y=(pr()*2-1)*r;c.beginPath();c.moveTo(x,y);for(let k=0;k<5;k++){x+=(pr()-.5)*40;y+=(pr()-.5)*50;c.lineTo(x,y);}c.shadowBlur=9;c.shadowColor='#ff643a';c.strokeStyle='#ff9a54';c.lineWidth=1.7;c.stroke();}c.shadowBlur=0;
 }else if(p.type==='crystal'){
   for(let j=0;j<18;j++){const x=(pr()*2-1)*r,y=(pr()*2-1)*r;c.beginPath();c.moveTo(x,y-30);c.lineTo(x+20,y+15);c.lineTo(x-15,y+22);c.closePath();c.fillStyle=['#d3c3ff88','#98c9ec66','#7371af88'][j%3];c.fill();c.strokeStyle='#dcdaff88';c.stroke();}
 }else{
   for(let j=0;j<22;j++){const x=(pr()*2-1)*r,y=(pr()*2-1)*r;c.strokeStyle=light+'66';c.lineWidth=2;c.strokeRect(x,y,8+pr()*22,6+pr()*15);}
 }
 const shade=c.createLinearGradient(-r,-r,r,r);shade.addColorStop(0,'#00000000');shade.addColorStop(.5,'#00000000');shade.addColorStop(1,'#010818cc');c.fillStyle=shade;c.fillRect(-r,-r,r*2,r*2);c.restore();c.lineWidth=1;circle(c,0,0,r,light+'77',true);
}
export function renderChart(c,w,v){
 const {width:W,height:H,zoom:z}=v,time=v.time??w.elapsed;c.fillStyle=PALETTE.navy;c.fillRect(0,0,W,H);
 // Large luminous dust clouds drift at a fraction of the ship's motion.
 for(const [x,y,r,color] of [[1800,1700,1700,'#234575'],[4500,2200,1300,'#45365f'],[3300,4900,1900,'#15494e']]){
  const p=viewPoint(w,x,y,v),g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r*z);g.addColorStop(0,color+'48');g.addColorStop(1,color+'00');c.fillStyle=g;c.fillRect(0,0,W,H);
 }
 for(const s of stars){const factor=.35+s.layer*.2;const x=((s.x-w.ship.x*factor)*z%W+W)%W,y=((s.y-w.ship.y*factor)*z%H+H)%H;c.globalAlpha=s.a*(.8+.2*Math.sin(time*.4+s.x));circle(c,x,y,s.r*(s.layer===3?1:.6),'#cee8f4');}c.globalAlpha=1;
 c.save();const origin=viewPoint(w,0,0,v);c.translate(origin.x,origin.y);c.scale(z,z);
 c.lineWidth=1/z;c.strokeStyle='#75bed30d';c.beginPath();for(let x=0;x<=WORLD;x+=200){c.moveTo(x,0);c.lineTo(x,WORLD);c.moveTo(0,x);c.lineTo(WORLD,x);}c.stroke();
 c.setLineDash([7,12]);for(const r of [720,1480,2550])circle(c,CENTER,CENTER,r,'#80bec91b',true);c.setLineDash([]);
 // The completed route becomes part of the chart rather than disappearing into a score.
 const visited=w.sites.filter(p=>p.charted);c.strokeStyle='#64d7cd22';c.setLineDash([3,9]);c.beginPath();for(const p of visited)c.lineTo(p.x,p.y);c.stroke();c.setLineDash([]);
 for(const storm of w.storms){const g=c.createRadialGradient(storm.x,storm.y,0,storm.x,storm.y,storm.r);g.addColorStop(0,'#b978b42b');g.addColorStop(1,'#b978b400');circle(c,storm.x,storm.y,storm.r,g);c.strokeStyle='#c18bc74d';c.setLineDash([8,12]);circle(c,storm.x,storm.y,storm.r,'#c18bc74d',true);c.setLineDash([]);for(let i=0;i<8;i++){c.beginPath();c.moveTo(storm.x-storm.r*.6+i*40,storm.y-120);c.lineTo(storm.x-70+i*30,storm.y);c.lineTo(storm.x-120+i*40,storm.y+100);c.stroke();}}
 for(const rock of w.rocks){c.save();c.translate(rock.x,rock.y);c.rotate(rock.phase);c.beginPath();for(let i=0;i<7;i++){const a=i/7*Math.PI*2,rr=rock.r*(.8+Math.sin(i*4+rock.phase)*.2);c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.closePath();c.fillStyle='#344353';c.fill();c.strokeStyle='#6d7d8766';c.stroke();c.restore();}
 for(const p of w.sites){const point=viewPoint(w,p.x,p.y,v);if(point.x<-200||point.x>W+200||point.y<-200||point.y>H+200)continue;c.save();c.translate(p.x,p.y);planet(c,p,w.elapsed);c.restore();}
 for(const d of w.stations){c.save();c.translate(d.x,d.y);c.lineWidth=1;circle(c,0,0,125,'#9ce6b84d',true);c.rotate(w.elapsed*.05);c.strokeStyle='#a4efc5';c.fillStyle='#152c39';c.lineWidth=3;c.strokeRect(-28,-28,56,56);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillRect(32,-11,38,22);c.strokeRect(32,-11,38,22);}circle(c,0,0,14,'#8debbd');c.restore();}
 if(w.scan){const p=w.sites[w.scan.id];c.lineWidth=2/z;circle(c,p.x,p.y,p.r+18+w.scan.progress*90,'#a0fff0',true);c.setLineDash([6,6]);circle(c,w.ship.x,w.ship.y,w.scanRange,'#79ffe543',true);c.setLineDash([]);}
 for(const p of w.particles){c.globalAlpha=p.life/p.max;circle(c,p.x,p.y,2.1/z,p.color);}c.globalAlpha=1;
 const s=w.ship;c.save();c.translate(s.x,s.y);c.rotate(s.angle);c.scale(1/Math.sqrt(z),1/Math.sqrt(z));
 if(w.thrust){const flame=25+w.thrust*12+Math.sin(w.elapsed*55)*7;c.shadowColor='#55e9ff';c.shadowBlur=17;c.fillStyle='#65edfc';c.beginPath();c.moveTo(-13,-5);c.lineTo(-13-flame,0);c.lineTo(-13,5);c.fill();c.shadowBlur=0;}
 c.fillStyle='#e3ffff';c.strokeStyle='#7edbdc';c.lineWidth=1.5;c.beginPath();c.moveTo(24,0);c.lineTo(-19,-14);c.lineTo(-12,-3);c.lineTo(-15,0);c.lineTo(-12,3);c.lineTo(-19,14);c.closePath();c.fill();c.stroke();c.fillStyle='#196881';c.beginPath();c.moveTo(13,0);c.lineTo(-6,-4);c.lineTo(-6,4);c.fill();c.restore();
 c.restore();
 const sp=viewPoint(w,s.x,s.y,v);c.strokeStyle='#7af3e34d';c.lineWidth=1;c.beginPath();c.moveTo(sp.x+20,sp.y-16);c.lineTo(sp.x+39,sp.y-35);c.lineTo(sp.x+100,sp.y-35);c.stroke();text(c,'FL–014',sp.x+43,sp.y-41,9,'#a1d0d3');
 for(const p of w.sites){const q=viewPoint(w,p.x,p.y,v);if(q.x<-100||q.x>W+100||q.y<-100||q.y>H+100)continue;const bottom=q.y+p.r*z+24;text(c,p.charted?p.name.toUpperCase():'?  UNKNOWN SIGNAL',q.x,bottom,p.charted?12:10,p.charted?PALETTE.cyan:PALETTE.amber,'monospace','center');if(p.charted)text(c,`SURVEY ${String(p.id+1).padStart(2,'0')}  /  ${Math.ceil(p.stock)} MINERALS`,q.x,bottom+16,9,'#829da9','monospace','center');}
 for(const d of w.stations){const q=viewPoint(w,d.x,d.y,v);text(c,d.name.toUpperCase(),q.x,q.y+90*z,11,PALETTE.green,'monospace','center');}
 if(w.scan){const p=w.sites[w.scan.id],q=viewPoint(w,p.x,p.y,v);c.strokeStyle='#95fff75c';c.setLineDash([2,5]);c.beginPath();c.moveTo(sp.x,sp.y);c.lineTo(q.x,q.y);c.stroke();c.setLineDash([]);text(c,`RESOLVING / ${Math.floor(w.scan.progress/1.2*100)}%`,q.x,q.y-p.r*z-28,10,PALETTE.cyan,'monospace','center');}
 const target=v.waypoint||w.sites.filter(p=>!p.charted).sort((a,b)=>distance(s,a)-distance(s,b))[0];
 if(target){const q=viewPoint(w,target.x,target.y,v);if(q.x<45||q.x>W-320||q.y<140||q.y>H-90){const angle=Math.atan2(q.y-H*.52,q.x-W*.43),r=Math.min((W*.43-52)/Math.max(.01,Math.abs(Math.cos(angle))),(H*.5-115)/Math.max(.01,Math.abs(Math.sin(angle))));const x=W*.43+Math.cos(angle)*r,y=H*.52+Math.sin(angle)*r;c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=PALETTE.amber;c.beginPath();c.moveTo(12,0);c.lineTo(-6,-7);c.lineTo(-6,7);c.fill();c.restore();text(c,`${v.waypoint?'WAYPOINT':'SIGNAL'} ${Math.round(distance(s,target))} m`,x,y+23,10,PALETTE.amber,'monospace','center');}else if(v.waypoint){circle(c,q.x,q.y,15,PALETTE.amber,true);text(c,'WAYPOINT',q.x,q.y-24,10,PALETTE.amber,'monospace','center');}}
}
export function drawRouteChart(c,w,v){
 const W=v.width,H=v.height;c.fillStyle='#020b18ed';c.fillRect(24,115,W-326,H-218);c.strokeStyle='#6da5b74d';c.strokeRect(24,115,W-326,H-218);
 text(c,'THE PALE REACH / ROUTE PLANNER',48,145,17,PALETTE.cyan);text(c,'CLICK A SIGNAL TO SET COURSE · TAB TO RETURN TO FLIGHT',48,168,10,PALETTE.muted);
 const scale=Math.min((W-430)/6400,(H-300)/6400),cx=(W-278)/2,cy=H*.56;
 const map=p=>({x:cx+(p.x-3200)*scale,y:cy+(p.y-3200)*scale});
 for(const r of [720,1480,2550])circle(c,cx,cy,r*scale,'#69a9bc44',true);
 for(const h of w.storms){const q=map(h);circle(c,q.x,q.y,h.r*scale,'#dba2cf44');}
 for(const h of w.rocks){const q=map(h);circle(c,q.x,q.y,1.5,'#a5a7a5');}
 for(const p of w.sites){const q=map(p);circle(c,q.x,q.y,5,p.charted?PALETTE.cyan:PALETTE.amber);text(c,p.charted?p.name.toUpperCase():`SIGNAL ${String(p.id+1).padStart(2,'0')} / R${p.ring}`,q.x+11,q.y+3,9,p.charted?PALETTE.cyan:PALETTE.amber);}
 for(const p of w.stations){const q=map(p);c.fillStyle=PALETTE.green;c.fillRect(q.x-4,q.y-4,8,8);text(c,p.name.toUpperCase(),q.x+11,q.y+3,9,PALETTE.green);}
 const q=map(w.ship);circle(c,q.x,q.y,4,'#ffffff');circle(c,q.x,q.y,9,'#ffffff',true);
 text(c,'NEAR 10–16 DATA  /  MID 20–30  /  FAR 40–60',48,H-126,11,PALETTE.amber);
 text(c,'Time continues. Drift is free. Green docks refill fuel.',48,H-107,10,PALETTE.muted);
 return {scale,cx,cy};
}
