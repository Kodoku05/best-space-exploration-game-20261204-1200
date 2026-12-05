export class Input {
  constructor(canvas, gesture) {
    this.keys=new Set(); this.zoom=1; this.waypoint=null; this.actions=[]; this.pointer=null;
    addEventListener('keydown', e => {
      if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)) e.preventDefault();
      gesture(); if (!e.repeat) this.actions.push(e.code); this.keys.add(e.code);
    });
    addEventListener('keyup',e=>this.keys.delete(e.code));
    addEventListener('blur',()=>{this.keys.clear();this.actions.push('Blur');});
    canvas.addEventListener('pointerdown', e=>{gesture();this.pointer={x:e.clientX,y:e.clientY};this.actions.push('Click');});
    canvas.addEventListener('wheel', e=>{e.preventDefault();this.zoom=Math.max(.6,Math.min(1.4,this.zoom-e.deltaY*.001));},{passive:false});
  }
  controls() {
    const k=this.keys;
    return { x:Number(k.has('KeyD')||k.has('ArrowRight'))-Number(k.has('KeyA')||k.has('ArrowLeft')), y:Number(k.has('KeyS')||k.has('ArrowDown'))-Number(k.has('KeyW')||k.has('ArrowUp')), boost:k.has('ShiftLeft')||k.has('ShiftRight'),scan:k.has('Space'),harvest:k.has('KeyE'),brake:k.has('KeyX') };
  }
}
