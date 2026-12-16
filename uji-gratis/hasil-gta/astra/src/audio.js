// The browser permits starting an AudioContext only after a user gesture.
export function sounds() {
  let ctx,motor,rumble,horns,siren,master,muted=false;
  function voice(wave,frequency,cutoff) {
    const osc=ctx.createOscillator(), gain=ctx.createGain(),filter=ctx.createBiquadFilter();
    osc.type=wave;osc.frequency.value=frequency;
    gain.gain.value=0;filter.type='lowpass';filter.frequency.value=cutoff;
    osc.connect(filter).connect(gain).connect(master);osc.start();
    return (vol,hz)=>{
      const t=ctx.currentTime;
      gain.gain.setTargetAtTime(vol,t,.035);
      if(hz) osc.frequency.setTargetAtTime(hz,t,.064);
    };
  }
  function unlock() {
    if(!window.AudioContext) return;
    if(!ctx) {
      ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);
      motor=voice('sawtooth',50,341);rumble=voice('triangle',22,154);
      horns=[voice('square',349,923),voice('square',440,976)];
      siren=voice('triangle',640,1650);
    }
    if(ctx.state==='suspended') ctx.resume();
  }
  addEventListener('pointerdown',unlock);
  addEventListener('keydown',e=>{
    if(e.repeat) return;
    unlock();
    if(e.code==='KeyM' && ctx) {
      muted=!muted;master.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.04);
    }
  });
  return (player,police,keys)=>{
    if(!ctx) return;
    const v=Math.abs(player.vehicle.speed), rev=42+(v%10)*6.8+v*1.86;
    motor(player.driving?.055+v*.001:0,rev);
    rumble(player.driving?.106:0,rev*.49);
    for(const horn of horns) horn(player.driving && keys.has('KeyH')?.083:0);
    siren(police.level ? .16*clampVolume(police.nearest) : 0,724+231*Math.sin(ctx.currentTime*6.4));
  };
}
function clampVolume(metres) {return Math.max(0,1-metres/77);}
