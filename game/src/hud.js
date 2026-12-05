import {PALETTE,WORLD} from './config.js';
import {score,distance} from './world.js';
import {text,circle} from './render.js';
export const clock=t=>`${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function panel(c,x,y,w,h){c.fillStyle='#061221e8';c.fillRect(x,y,w,h);c.strokeStyle='#5a98aa40';c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,h-1);c.fillStyle='#8cebdd';c.fillRect(x,y,3,12);}
function meter(c,x,y,w,label,value,color){text(c,label,x,y,10,PALETTE.muted);text(c,Math.ceil(value).toString().padStart(3,'0'),x+w,y,20,color,'monospace','right');c.fillStyle='#1c2f40';c.fillRect(x,y+10,w,4);c.fillStyle=color;c.fillRect(x,y+10,w*Math.max(0,value)/100,4);}
export function drawHUD(c,w,v,audio,mode){
 const W=v.width,H=v.height,right=W-278;
 panel(c,24,20,W-48,76);text(c,'F A R L A N T E R N',42,44,14,PALETTE.white);text(c,'SURVEY VESSEL / FL–014',42,68,9,PALETTE.muted);
 meter(c,247,45,116,'FUEL',w.fuel,w.fuel<20?'#ffb075':PALETTE.cyan);meter(c,389,45,116,'HULL',w.hull,PALETTE.green);
 const info=[['DATA',w.data],['CARGO',`${Math.floor(w.cargo)}/120`],['CLOCK',clock(w.time)],['CHARTED',`${w.charted}/14`],['SCORE',score(w)]];
 info.forEach(([label,value],i)=>{const x=539+i*116;text(c,label,x,42,10,PALETTE.muted);text(c,String(value),x,68,22,i===3?PALETTE.cyan:PALETTE.white);});
 text(c,audio.muted?'[ M ] OFF':'[ M ] ♪',W-46,83,10,PALETTE.cyan,'monospace','right');
 panel(c,right,118,254,259);text(c,'SURVEY LOG',right+18,145,12,PALETTE.cyan);text(c,'AUTOMATIC / LAST 6 RECORDS',right+18,163,9,PALETTE.muted);
 w.log.slice(-6).forEach((entry,i)=>{const y=191+i*30;text(c,entry.time,right+18,y,9,PALETTE.amber);text(c,entry.text,right+58,y,10,PALETTE.white);c.fillStyle='#38556933';c.fillRect(right+18,y+10,216,1);});
 if(!w.log.length)text(c,'No signals charted. Seek the amber.',right+18,200,9,PALETTE.muted);
 panel(c,right,390,254,62);text(c,'FLIGHT SYSTEMS',right+16,410,9,PALETTE.muted);text(c,w.sails?'ION SAILS  −30% BURN':'ION SAILS  /  UNDISCOVERED',right+16,428,10,w.sails?PALETTE.green:'#647985');text(c,w.scanner?'DEEP SCANNER  +60% RANGE':'DEEP SCANNER  /  UNDISCOVERED',right+16,443,10,w.scanner?PALETTE.cyan:'#647985');
 const mx=right,my=465,mw=254,mh=H-489;panel(c,mx,my,mw,mh);text(c,'SECTOR 07 / THE PALE REACH',mx+14,my+21,10,PALETTE.muted);
 const scale=Math.min((mw-30)/WORLD,(mh-45)/WORLD),cx=mx+mw/2,cy=my+31+(mh-40)/2;
 const map=p=>({x:cx+(p.x-3200)*scale,y:cy+(p.y-3200)*scale});
 for(const r of [720,1480,2550])circle(c,cx,cy,r*scale,'#4b71853f',true);
 for(const p of w.storms){const q=map(p);circle(c,q.x,q.y,p.r*scale,'#d587c333');}
 for(const p of w.sites){const q=map(p);circle(c,q.x,q.y,p.charted?3:2,p.charted?PALETTE.cyan:PALETTE.amber);}
 for(const p of w.stations){const q=map(p);c.fillStyle=PALETTE.green;c.fillRect(q.x-2,q.y-2,4,4);}
 const ship=map(w.ship);circle(c,ship.x,ship.y,4,'#ffffff');circle(c,ship.x,ship.y,7,'#ffffff55',true);
 text(c,'WASD / ARROWS  thrust    SHIFT  boost    SPACE  scan',26,H-53,11,'#c1dce0');text(c,'E harvest   X brake   TAB chart   CLICK course   P pause',26,H-33,10,PALETTE.muted);
 text(c,`V ${Math.round(Math.hypot(w.ship.vx,w.ship.vy))} m/s  /  X ${Math.round(w.ship.x)}  Y ${Math.round(w.ship.y)}`,26,H-80,10,PALETTE.cyan);
 if(w.fuel<20){c.fillStyle='#8f432726';c.fillRect(239,100,340,25);c.globalAlpha=.85+Math.sin(w.elapsed*7)*.15;text(c,'▲ LOW FUEL · COAST TO A GREEN DOCK',247,116,12,'#ffba79');c.globalAlpha=1;}
 if(w.noticeTime>0){text(c,w.notice,43,143,12,PALETTE.cyan);}
 if(w.scan){panel(c,330,H-125,330,34);text(c,`SCANNING  ${Math.min(100,Math.floor(w.scan.progress/1.2*100))}%`,348,H-103,12,PALETTE.cyan);c.fillStyle=PALETTE.cyan;c.fillRect(480,H-114,160*w.scan.progress/1.2,3);}
 const near=w.sites.find(p=>distance(w.ship,p)<w.scanRange+p.r);
 if(near&&!w.scan&&mode==='playing')text(c,near.charted?`HOLD E · HARVEST ${Math.ceil(near.stock)} MINERALS`:'HOLD SPACE · RESOLVE SIGNAL',W*.43,H-111,11,PALETTE.amber,'monospace','center');
 if(w.dockProgress>0&&w.dockProgress<2.5)text(c,`DOCKING · HOLD STILL ${Math.round(w.dockProgress/2.5*100)}%`,W*.43,H-145,13,PALETTE.green,'monospace','center');
}
export function drawOverlay(c,w,v,mode){
 if(mode==='playing')return;const W=v.width,H=v.height;
 c.fillStyle=mode==='title'?'#030b18b8':'#030b18da';c.fillRect(0,96,W,H-96);
 const x=W*.43;
 if(mode==='title'){
  text(c,'A  S U R V E Y  O F  T H E  U N K N O W N',x,197,12,PALETTE.cyan,'monospace','center');
  text(c,'FARLANTERN',x,280,76,PALETTE.white,'sans-serif','center');
  text(c,'Chart 14 sites. Mind your fuel.',x,324,21,PALETTE.amber,'monospace','center');
  text(c,'Three rings of distant worlds. One ship. Twelve minutes.',x,366,12,PALETTE.muted,'monospace','center');
  const lines=['WASD / ARROWS  Thrust   SHIFT  Boost   X  Brake','SPACE  Scan   E  Harvest   TAB  Plan your route','Coast into green docks to refuel and repair.','CLICK  Set course    WHEEL  Zoom    M  Mute'];
  lines.forEach((line,i)=>text(c,line,x,418+i*25,12,'#c5d8df','monospace','center'));
  c.strokeStyle='#7af3dc';c.strokeRect(x-210,545,420,52);text(c,'PRESS ENTER OR CLICK TO LAUNCH',x,577,14,PALETTE.cyan,'monospace','center');
 }else if(mode==='paused'){
  text(c,'FLIGHT SUSPENDED',x,310,36,PALETTE.white,'sans-serif','center');text(c,'P / ESC TO RESUME',x,361,14,PALETTE.cyan,'monospace','center');
 }else{
  text(c,w.ending==='CHART COMPLETE'?'ALL FOURTEEN SIGNALS RESOLVED':'MISSION TRANSMISSION CLOSED',x,202,12,PALETTE.amber,'monospace','center');
  text(c,w.ending,x,276,48,PALETTE.white,'sans-serif','center');
  text(c,w.ending==='CHART COMPLETE'?'The silence has names now. You brought them home.':'Every expedition leaves a brighter chart.',x,320,13,PALETTE.cyan,'monospace','center');
  const stats=[['CHARTED',`${w.charted} / 14`],['SURVEY DATA',w.data],['MINERAL CARGO',`${Math.floor(w.cargo)} / 120`],['TIME USED',clock(w.elapsed)],['FINAL SCORE',score(w)]];
  stats.forEach(([label,value],i)=>{const y=378+i*36;text(c,label,x-180,y,12,PALETTE.muted);text(c,String(value),x+180,y,18,i===4?PALETTE.amber:PALETTE.white,'monospace','right');});
  text(c,'PRESS R TO FLY AGAIN',x,613,15,PALETTE.cyan,'monospace','center');
 }
}
