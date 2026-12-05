export class AudioEngine {
  constructor(){this.muted=false;this.ctx=null;this.lastPluck=0;}
  start(){
    if(this.ctx){this.ctx.resume();return;}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    this.ctx=new A();const c=this.ctx;
    this.master=c.createGain();this.master.gain.value=.22;this.master.connect(c.destination);
    const low=c.createBiquadFilter();low.type='lowpass';low.frequency.value=430;low.connect(this.master);
    const pad=c.createGain();pad.gain.value=.10;pad.connect(low);
    for(const detune of [-7,7]){const o=c.createOscillator();o.type='triangle';o.frequency.value=73.42;o.detune.value=detune;o.connect(pad);o.start();}
    const lfo=c.createOscillator(),depth=c.createGain();lfo.frequency.value=.12;depth.gain.value=.035;lfo.connect(depth);depth.connect(pad.gain);lfo.start();
    const buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    const noise=c.createBufferSource();noise.buffer=buffer;noise.loop=true;
    const filter=c.createBiquadFilter();filter.type='lowpass';filter.frequency.value=480;
    this.engine=c.createGain();this.engine.gain.value=0;noise.connect(filter);filter.connect(this.engine);this.engine.connect(this.master);noise.start();
  }
  toggle(){this.muted=!this.muted;if(this.master)this.master.gain.setTargetAtTime(this.muted?0:.22,this.ctx.currentTime,.04);}
  tone(frequency,duration=.3,delay=0,type='sine',volume=.3,end=frequency){
    if(!this.ctx||this.muted)return;const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();
    o.type=type;o.frequency.setValueAtTime(frequency,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(volume,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+duration+.02);
  }
  event(name){
    if(name==='scan')this.tone(190,1.2,0,'sine',.18,1100);
    else if(name==='discover'||name==='dock'||name==='win'){[261.6,392,523.2,783.99].forEach((f,i)=>this.tone(f,.55,i*.12,'triangle',.24));}
    else if(name==='hit'||name==='lose')this.tone(110,.4,0,'sawtooth',.25,30);
    else if(name==='harvest')this.tone(900,.07,0,'sine',.1,1200);
    else if(name==='alarm')this.tone(440,.22,0,'square',.08,330);
  }
  update(thrust,time){if(!this.ctx)return;this.engine.gain.setTargetAtTime(thrust*.24,this.ctx.currentTime,.1);if(time-this.lastPluck>9){this.lastPluck=time;this.tone([146.8,220,293.6][Math.floor(time)%3],2,0,'sine',.045);}}
}
