import {WORLD,CENTER,TUNING,SITE_TABLE,STATIONS,FIELDS,STORMS} from './config.js';
import {seeded} from './random.js';
import {planRoute} from './navigation.js';
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function score(w){return Math.floor(w.data*10+w.cargo*4+w.charted*150+(w.ending==='CHART COMPLETE'?Math.floor(w.time)*5:0));}
export function createWorld(seed=1){
 const random=seeded(seed);
 const sites=SITE_TABLE.map((s,i)=>({id:i,name:s[0],type:s[1],x:CENTER+Math.cos(s[2])*s[3],y:CENTER+Math.sin(s[2])*s[3],data:s[4],stock:s[5],upgrade:s[6],charted:false,r:i>9?96:65+random()*16,ring:i<5?1:i<10?2:3,phase:random()*7}));
 const rocks=FIELDS.flatMap(f=>Array.from({length:17},()=>{const a=random()*Math.PI*2,r=Math.sqrt(random())*f.r;return{x:f.x+Math.cos(a)*r,y:f.y+Math.sin(a)*r,r:10+random()*17,phase:random()*7};}));
 return {ship:{x:CENTER,y:CENTER,vx:0,vy:0,angle:-Math.PI/2},sites,rocks,stations:STATIONS.map(s=>({...s})),storms:STORMS,particles:[],fuel:100,hull:100,data:0,cargo:0,charted:0,time:720,elapsed:0,log:[],scan:null,scanRange:TUNING.scanRange,sails:false,scanner:false,dockProgress:0,docked:false,thrust:0,hitCooldown:0,harvestTick:0,alarm:0,ending:null,events:[],notice:'SURVEY AUTHORIZED · THE OUTER RINGS ARE WAITING',noticeTime:7};
}
export function log(w,text){const t=Math.floor(w.elapsed);w.log.push({time:`${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`,text});}
export function burst(w,x,y,color,count=24){for(let i=0;i<count;i++){const a=i*2.39996,s=30+(i%7)*15;w.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:1.1,max:1.1,color});}}
function finish(w,text){if(w.ending)return;w.ending=text;w.thrust=0;w.events.push(text==='CHART COMPLETE'?'win':'lose');}
export function updateWorld(w,input,dt){
 if(w.ending)return;
 const s=w.ship;w.elapsed+=dt;w.time=Math.max(0,720-w.elapsed);w.hitCooldown=Math.max(0,w.hitCooldown-dt);w.noticeTime=Math.max(0,w.noticeTime-dt);
 let x=input.x||0,y=input.y||0;
 if(input.brake){const speed=Math.hypot(s.vx,s.vy);x=speed>2?-s.vx/speed:0;y=speed>2?-s.vy/speed:0;}
 const m=Math.hypot(x,y);w.thrust=m&&w.fuel>0?(input.boost?1.6:1):0;
 if(w.thrust){x/=m;y/=m;const a=input.boost?TUNING.boostAcceleration:TUNING.acceleration;s.vx+=x*a*dt;s.vy+=y*a*dt;s.angle=Math.atan2(y,x);w.fuel=Math.max(0,w.fuel-(input.boost?4.2:1.6)*(w.sails?.7:1)*dt);}
 const damping=Math.exp(-TUNING.damping*dt);s.vx*=damping;s.vy*=damping;
 const speed=Math.hypot(s.vx,s.vy),cap=!w.thrust||input.boost?TUNING.boostSpeed:TUNING.maxSpeed;if(speed>cap){s.vx*=cap/speed;s.vy*=cap/speed;}
 s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(s.x<70||s.x>WORLD-70){s.vx*=-.6;s.x=Math.max(70,Math.min(WORLD-70,s.x));}
 if(s.y<70||s.y>WORLD-70){s.vy*=-.6;s.y=Math.max(70,Math.min(WORLD-70,s.y));}
 // Scan progress survives drift inside the envelope and resets on leaving it.
 const nearest=w.sites.filter(p=>!p.charted).sort((a,b)=>distance(s,a)-distance(s,b))[0];
 if(input.scan&&nearest&&distance(s,nearest)<w.scanRange+nearest.r){
   if(!w.scan||w.scan.id!==nearest.id){w.scan={id:nearest.id,progress:0};w.events.push('scan');}
   w.scan.progress+=dt;
   if(w.scan.progress>=TUNING.scanTime){
    nearest.charted=true;w.charted++;w.data+=nearest.data;log(w,`${nearest.name} · +${nearest.data} DATA`);w.events.push('discover');burst(w,nearest.x,nearest.y,'#8bffe5',45);
    w.notice=`${nearest.name.toUpperCase()} CHARTED · +${nearest.data} DATA`;w.noticeTime=4;
    if(nearest.upgrade==='sails'){w.sails=true;log(w,'ION SAILS · fuel burn −30%');w.notice='ION SAILS ONLINE · FUEL BURN −30%';}
    if(nearest.upgrade==='scanner'){w.scanner=true;w.scanRange=TUNING.scanRange*1.6;log(w,'DEEP SCANNER · range +60%');w.notice='DEEP SCANNER ONLINE · RANGE +60%';}
    w.scan=null;if(w.charted===14)finish(w,'CHART COMPLETE');
   }
 } else w.scan=null;
 const harvest=w.sites.find(p=>p.charted&&p.stock>0&&distance(s,p)<TUNING.harvestRange+p.r);
 if(input.harvest&&harvest&&w.cargo<120){const amount=Math.min(harvest.stock,120-w.cargo,TUNING.harvestRate*dt);harvest.stock-=amount;w.cargo+=amount;w.harvestTick+=dt;if(w.harvestTick>.2){w.events.push('harvest');w.harvestTick=0;burst(w,s.x,s.y,'#f3c578',2);}}
 const station=w.stations.find(p=>distance(s,p)<125);
 if(station&&speed<38){w.dockProgress+=dt;if(w.dockProgress>=2.5&&!w.docked){w.fuel=100;w.hull=Math.min(100,w.hull+30);w.docked=true;log(w,`${station.name} · refuel / repair`);w.notice='DOCK SERVICE COMPLETE · ALL TANKS FULL';w.noticeTime=4;w.events.push('dock');}}else{w.dockProgress=0;w.docked=false;}
 for(const storm of w.storms)if(distance(s,storm)<storm.r){w.hull-=3*dt;s.vx+=35*dt;w.notice='SOLAR STORM · HULL EROSION';w.noticeTime=.2;}
 for(const rock of w.rocks)if(distance(s,rock)<rock.r+13&&w.hitCooldown===0){w.hull-=12;w.hitCooldown=1.1;const a=Math.atan2(s.y-rock.y,s.x-rock.x);s.vx=Math.cos(a)*145;s.vy=Math.sin(a)*145;w.events.push('hit');burst(w,s.x,s.y,'#ffb277',22);}
 if(speed>12&&Math.floor(w.elapsed*30)!==Math.floor((w.elapsed-dt)*30))w.particles.push({x:s.x,y:s.y,vx:-s.vx*.08,vy:-s.vy*.08,life:.7,max:.7,color:w.thrust?'#6af8f3':'#6086aa'});
 for(const p of w.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}w.particles=w.particles.filter(p=>p.life>0);
 if(w.fuel<20&&w.elapsed-w.alarm>5){w.alarm=w.elapsed;w.events.push('alarm');}
 if(w.hull<=0){w.hull=0;finish(w,'SHIP LOST');}else if(w.time<=0)finish(w,'RECALLED');else if(w.fuel<=0&&Math.hypot(s.vx,s.vy)<9&&!station)finish(w,'STRANDED');
}
// Autopilot applies the same thrust, braking, scan and harvest controls as a player.
export function autopilot(w,bot,dt){
 const s=w.ship;
 let target;
 if(w.fuel<(bot.dockAt??35)||w.hull<45||bot.docking){bot.docking=true;target=w.stations.reduce((a,b)=>distance(s,a)<distance(s,b)?a:b);if(w.docked&&w.fuel>95){bot.docking=false;target=null;}}
 if(!target&&bot.destination)target=bot.destination;
 if(!target){
   if(bot.harvesting>0){bot.harvesting-=dt;target=w.sites[bot.last];}
   else target=bot.route?w.sites[bot.route.find(id=>!w.sites[id].charted)]:w.sites.filter(p=>!p.charted).sort((a,b)=>distance(s,a)-distance(s,b))[0];
 }
 if(!target)return{};
 const d=distance(s,target),dock=bot.docking;
 if(bot.target!==target){bot.target=target;bot.path=planRoute(s,target);}
 while(bot.path.length>1&&distance(s,bot.path[0])<150)bot.path.shift();
 const steer=bot.path.length>1?bot.path[0]:target,dx=steer.x-s.x,dy=steer.y-s.y,sd=Math.hypot(dx,dy);
 const desired=Math.min(dock?170:220,Math.max(0,(sd-(bot.path.length>1||bot.destination?0:dock?12:100))*1.1));
 let ax=dx/(sd||1)*desired-s.vx,ay=dy/(sd||1)*desired-s.vy;
 for(const rock of w.rocks){const px=s.x+s.vx*.75,py=s.y+s.vy*.75,rd=Math.hypot(px-rock.x,py-rock.y);if(rd<rock.r+85){ax+=(px-rock.x)/(rd||1)*(rock.r+85-rd)*7;ay+=(py-rock.y)/(rd||1)*(rock.r+85-rd)*7;}}
 const mag=Math.hypot(ax,ay);let x=0,y=0;if(mag>4){x=ax/mag;y=ay/mag;}
 const scan=!dock&&d<w.scanRange+target.r-15;
 if(target.charted&&!dock&&bot.harvesting===undefined){bot.harvesting=1;bot.last=target.id;}
 if(scan&&!target.charted){bot.last=target.id;bot.harvesting=0;}
 if(bot.last!==undefined&&w.sites[bot.last].charted&&bot.harvesting===0){bot.harvesting=1.2;}
 return{x,y,scan,harvest:!dock&&d<270,boost:false};
}
