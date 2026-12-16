import * as T from 'three';
import {STEP,EDGE,streets} from './city.js';
import {Batch,clamp,distance,angleDiff,random} from './geometry.js';
import {car,person} from './models.js';
import {place,touchesCar} from './driving.js';

const green=2,amber=1,red=0;
function signal(time,axis) {
  const phase=(time+axis*9)%18;
  return phase<6.5 ? green : phase<7.8 ? amber : red;
}
function makeLights(scene) {
  const frames=new Batch(), faces=Array.from({length:6},()=>new Batch());
  const pole=0x29374b;
  for(const x of streets) for(const z of streets) for(let j=0;j<4;j++) {
    const angle=-j*Math.PI/2;
    frames.at(x,0,z,angle);
    frames.tube(pole,-8.57,3.159,8.63,.089,.144,6.317,8);
    frames.box(pole,-6.4,6.214,8.63,4.535,.163,.191);
    frames.box(0xffb92c,-4.34,5.237,8.63,1.034,2.61,.38);
    frames.box(0x151b2c,-4.34,5.237,8.819,.947,2.514,.244);
    for(let lamp=0;lamp<3;lamp++) {
      const y=6.004-lamp*.76;
      frames.box(pole,-4.34,y+.346,9.012,.857,.067,.369);
      faces[3*(j%2)+lamp].at(x,0,z,angle).tube(0xffffff,-4.34,y,8.998,.307,.307,.164,10,Math.PI/2);
    }
  }
  frames.mesh(scene);
  const mats=faces.map(batch=>batch.mesh(scene,new T.MeshBasicMaterial(),false).material);
  const colors=[0xff3020,0xffc01e,0x10ff90];
  return t=>mats.forEach((m,i)=>m.color.set(signal(t,Math.floor(i/3))===i%3 ? colors[i%3] : 0x333442));
}

// A road is a continuous circuit: two straights and a U-turn at each waterfront.
const straight=EDGE*2, lane=2.22, bend=Math.PI*lane, circuit=2*(straight+bend);
function lanePosition(a) {
  const north=a.travel<straight+bend, dir=north?1:-1;
  const u=a.travel%(straight+bend), angle=Math.max(0,u-straight)/lane;
  const lateral=a.street-dir*lane*Math.cos(angle);
  const along=dir*(EDGE-Math.min(u,straight)-Math.sin(angle)*lane);
  a.x=a.axis ? along : lateral;
  a.z=a.axis ? -lateral : along;
  a.heading=(north?0:Math.PI)+angle-a.axis*Math.PI/2;
}
function cruise(a,flow,player,time,dt) {
  const leg=a.travel%(straight+bend);
  const stopAt=STEP-Math.min(STEP,leg%STEP)-14.96;
  let room=Infinity;
  if(leg<straight && stopAt>=-.001 && signal(time,a.axis)!==green) room=Math.max(0,stopAt);
  for(const other of flow) {
    if(a===other || a.axis!==other.axis || a.street!==other.street) continue;
    room=Math.min(room,(circuit+other.travel-a.travel)%circuit-5.96);
  }
  const v=player.vehicle, d=distance(v,a);
  if(d<15) {
    const dx=v.x-a.x,dz=v.z-a.z,along=dx*Math.sin(a.heading)-dz*Math.cos(a.heading);
    if(along>0 && Math.abs(dx*Math.cos(a.heading)+dz*Math.sin(a.heading))<2.46) room=Math.min(room,along-5.37);
  }
  if(time<a.pausedUntil) room=0;
  const want=Math.min(leg>straight-3?4.6:a.cruise,Math.sqrt(Math.max(0,room)*11));
  a.brake=want<a.speed || want<.2;
  a.speed+=clamp(want-a.speed,-dt*9,dt*4.2);
  const move=Math.max(0,Math.min(room,dt*a.speed));
  a.travel=(a.travel+move)%circuit;
  lanePosition(a);
}

const side=STEP-21.5;
function walk(p,v,driving,time,dt) {
  const dx=p.x-v.x,dz=p.z-v.z;
  if(driving && Math.abs(v.speed)>.6 && Math.hypot(dx,dz)<10.7) {
    const tangent=Math.floor(p.travel/side);
    const along=[dx,dz,-dx,-dz][tangent];
    if(Math.abs(along)>.23 && time>p.panic) p.dir=Math.sign(along);
    p.panic=time+1.75;
  }
  p.speed=time<p.panic?5.92:p.pace;
  p.travel=(p.travel+4*side+p.dir*p.speed*dt)%(4*side);
  const leg=Math.floor(p.travel/side), u=p.travel%side;
  p.x=p.west+[u,side,side-u,0][leg];
  p.z=p.north+[0,u,side,side-u][leg];
  const face=(leg+1)*Math.PI/2+(p.dir<0?Math.PI:0);
  p.heading+=angleDiff(p.heading,face)*(1-Math.exp(-dt*20));
}

export function traffic(scene) {
  const updateLights=makeLights(scene),flow=[],crowd=[],rng=random(529);
  const paints=[0xec5036,0xfff1d0,0x1188bd,0x12b393,0x777188,0x8a374c,0x86b9d1];
  for(const street of streets) for(const axis of [0,1]) for(let i=0;i<3;i++) {
    const start=street===0 && !axis ? 94 : rng()*80;
    const travel=street===0 && !axis && i===2 ? 404 : (start+i*circuit/3)%circuit;
    const a={model:car(scene,paints[flow.length%paints.length]),axis,street,travel,speed:7,cruise:8.4+rng()*3.7,pausedUntil:0};
    lanePosition(a); flow.push(a);
  }
  for(const x of streets.slice(0,-1)) for(const z of streets.slice(0,-1)) for(let i=0;i<3;i++) {
    const start=x===-STEP && z===0 ? .92 : rng();
    const p={model:person(scene,crowd.length),west:x+10.75,north:z+10.75,travel:(i+start)*side*4/3,
      dir:rng()<.5?1:-1,heading:0,pace:1.04+rng()*.69,panic:0,hiddenUntil:0,x:0,z:0};
    walk(p,{},false,0,0); crowd.push(p);
  }
  return {flow,crowd,
    step(player,dt,time,crime) {
      const v=player.vehicle;
      for(const a of flow) {
        if(player.driving && bumpPlayer(v,a)) {
          crime(); a.pausedUntil=time+1.3;
        }
        const prev=a.travel;
        cruise(a,flow,player,time,dt);
        if(distance(v,a)<5.5 && carsTouch(v,a)) {
          a.travel=prev; a.speed=0; lanePosition(a);
        }
      }
      for(const p of crowd) {
        if(time<p.hiddenUntil) continue;
        walk(p,v,player.driving,time,dt);
        if(player.driving && Math.abs(v.speed)>1.15 && touchesCar(p,v)) {
          crime(); p.hiddenUntil=time+5; p.travel=(p.travel+side)%(4*side);
        }
      }
    },
    draw(dt,time,player,night) {
      updateLights(time);
      for(const a of flow) {
        a.model.group.visible=distance(a,player.active)<119;
        if(!a.model.group.visible) continue;
        place(a); a.model.update(a.brake,night,time);
      }
      for(const p of crowd) {
        p.model.group.visible=time>=p.hiddenUntil && distance(p,player.active)<70;
        if(!p.model.group.visible) continue;
        place(p); p.model.animate(p.speed,dt,time);
      }
    }
  };
}

// Substeps are short enough to roll back to the last separated pose on contact.
export function bumpPlayer(v,a) {
  if(distance(v,a)>5.5 || !carsTouch(v,a)) return false;
  const hit=Math.abs(v.speed)>1.15;
  v.x=v.prevX; v.z=v.prevZ; v.heading=v.prevHeading;
  v.speed=hit ? v.speed*-.27 : 0;
  return hit;
}

export function carsTouch(a,b) {
  const diff=b.heading-a.heading,c=Math.abs(Math.cos(diff)),s=Math.abs(Math.sin(diff));
  const hw=1.096*(1+c)+2.31*s,hd=2.31*(1+c)+1.096*s;
  const dx=b.x-a.x,dz=b.z-a.z;
  for(const h of [a.heading,b.heading]) {
    if(Math.abs(Math.cos(h)*dx+Math.sin(h)*dz)>=hw || Math.abs(Math.sin(h)*dx-Math.cos(h)*dz)>=hd) return false;
  }
  return true;
}
