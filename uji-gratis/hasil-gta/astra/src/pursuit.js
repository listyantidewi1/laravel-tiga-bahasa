import {car} from './models.js';
import {STEP,EDGE} from './city.js';
import {place,blocked} from './driving.js';
import {bumpPlayer,carsTouch} from './traffic.js';
import {distance,clamp,angleDiff} from './geometry.js';

const roundStreet=n=>Math.round(n/STEP)*STEP;
function spawn(unit,p,i) {
  const sx=roundStreet(p.x),sz=roundStreet(p.z);
  const ns=Math.abs(sx-p.x)<Math.abs(sz-p.z);
  const along=ns?p.z:p.x;
  let offset=(i===1?-1:1)*(28+i*9);
  if(Math.abs(along+offset)>EDGE) offset*=-1;
  unit.x=ns?sx:along+offset; unit.z=ns?along+offset:sz;
  unit.heading=Math.atan2(p.x-unit.x,unit.z-p.z);
  unit.speed=7; unit.goal=null; unit.stuck=0; unit.touch=false;
}

// Use the street grid as a graph. Return to the nearest road first, then choose
// one of the next connected intersections by Manhattan distance to the target.
function nextCorner(a,p) {
  const x=roundStreet(a.x),z=roundStreet(a.z),tx=roundStreet(p.x),tz=roundStreet(p.z);
  const onX=Math.abs(a.x-x)<3.8, onZ=Math.abs(a.z-z)<3.8;
  if(onX && Math.abs(p.x-x)<9) return {x,z:p.z};
  if(onZ && Math.abs(p.z-z)<9) return {x:p.x,z};
  if(onX && onZ) {
    if(Math.abs(tx-x)>Math.abs(tz-z)) return {x:x+Math.sign(tx-x)*STEP,z};
    return {x,z:z+Math.sign(tz-z)*STEP};
  }
  if(onX) return {x,z:clamp(tz,Math.floor(a.z/STEP)*STEP,Math.ceil(a.z/STEP)*STEP)};
  if(onZ) return {z,x:clamp(tx,Math.floor(a.x/STEP)*STEP,Math.ceil(a.x/STEP)*STEP)};
  return Math.abs(x-a.x)<Math.abs(z-a.z) ? {x,z:a.z}:{x:a.x,z};
}
function chase(a,player,units,level,dt) {
  const p=player.active, gap=distance(a,p);
  const before={x:a.x,z:a.z,heading:a.heading};
  if(!a.goal || distance(a,a.goal)<3.5 || a.stuck>.54) a.goal=nextCorner(a,p);
  const goal=gap<16 ? p : a.goal;
  const aim=Math.atan2(goal.x-a.x,a.z-goal.z);
  const turn=angleDiff(a.heading,aim);
  const want=gap>63 ? 0 : clamp((gap-7.4)*1.88,-4,14+level*2.2)/(1+Math.abs(turn)*1.75);
  a.speed+=clamp(want-a.speed,-dt*22,dt*8);
  const h=a.heading+clamp(turn,-dt*3.6,dt*3.6);
  const x=a.x+Math.sin(h)*a.speed*dt,z=a.z-Math.cos(h)*a.speed*dt;
  if(!blocked(x,z,h)) {Object.assign(a,{x,z,heading:h}); a.stuck=0;}
  else {
    a.speed=0; a.stuck+=dt;
    if(!blocked(a.x,a.z,h)) a.heading=h;
    if(a.stuck>.5) {
      const x=a.x-Math.sin(a.heading)*dt*4,z=a.z+Math.cos(a.heading)*dt*4;
      if(!blocked(x,z,a.heading)) Object.assign(a,{x,z});
    }
  }
  for(let i=-1;i<level;i++) {
    const other=i<0 ? player.vehicle : units[i];
    if(a===other || distance(a,other)>5.5 || !carsTouch(a,other)) continue;
    Object.assign(a,before); a.speed=-1.6;
    break;
  }
}

export function pursuit(scene,player) {
  const units=Array.from({length:3},()=>({model:car(scene,0xe9ecf1,'police')}));
  let cooldown=0;
  const police={units,level:0,escaped:0,nearest:Infinity,
    crime(time) {
      if(time<cooldown) return;
      cooldown=time+.74; police.escaped=0;
      if(police.level<3) {
        spawn(units[police.level],player.active,police.level);
        police.level++;
      }
      player.message('Buron! Jauhi patroli selama 30 detik',time,3);
    },
    step(dt,time) {
      police.nearest=Infinity;
      for(let i=0;i<police.level;i++) {
        const a=units[i];
        if(player.driving && bumpPlayer(player.vehicle,a)) police.crime(time);
        chase(a,player,units,police.level,dt);
        police.nearest=Math.min(police.nearest,distance(a,player.active));
      }
      if(!police.level) return;
      police.escaped=police.nearest>36 ? police.escaped+dt : 0;
      if(police.escaped>=30) {
        police.level=police.escaped=0;
        player.message('Lolos dari pengejaran',time,3);
      }
    },
    draw(night,time) {
      units.forEach((a,i)=>{
        a.model.group.visible=i<police.level;
        if(i<police.level) {place(a); a.model.update(a.speed<1,night,time);}
      });
    }
  };
  return police;
}
