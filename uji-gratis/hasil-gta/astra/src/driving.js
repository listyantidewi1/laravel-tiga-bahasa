import {clamp,angleDiff,distance} from './geometry.js';
import {car,person} from './models.js';
import {buildings,LIMIT,isWalk} from './city.js';

// Separating axes of the vehicle and the lot. The long axis follows the heading.
export function blocked(x,z,heading,w=1.2,d=2.37) {
  const c=Math.cos(heading),s=Math.sin(heading), ac=Math.abs(c),as=Math.abs(s);
  const halfX=ac*w+as*d, halfZ=as*w+ac*d;
  if(Math.abs(x)+halfX>LIMIT-.39 || Math.abs(z)+halfZ>LIMIT-.39) return true;
  for(const b of buildings) {
    const dx=x-b.x,dz=z-b.z;
    if(Math.abs(dx)>=b.w+halfX || Math.abs(dz)>=b.d+halfZ) continue;
    if(Math.abs(dx*c+dz*s)<w+b.w*ac+b.d*as && Math.abs(dz*c-dx*s)<d+b.w*as+b.d*ac) return true;
  }
  return false;
}
export function touchesCar(p,v,r=.36) {
  const c=Math.cos(v.heading),s=Math.sin(v.heading),dx=p.x-v.x,dz=p.z-v.z;
  return Math.abs(dx*c+dz*s)<1.18+r && Math.abs(dz*c-dx*s)<2.37+r;
}
export function place(a) {
  a.model.group.position.set(a.x,isWalk(a.x,a.z)?.155:0,a.z);
  a.model.group.rotation.y=-a.heading;
}
export function createPlayer(scene) {
  const foot={model:person(scene,2,true),x:-9.76,z:54.3,heading:0,speed:0};
  const vehicle={model:car(scene,0xffad12,'sport'),x:-5.11,z:48.29,heading:0,speed:0,steer:0};
  const player={foot,vehicle,driving:false,brake:false,notice:'',until:0,
    get active(){return player.driving?vehicle:foot;},
    get near(){return distance(foot,vehicle)<5.5;},
    message(text,time,seconds=2){player.notice=text; player.until=time+seconds;},
    toggle(time) {
      if(!player.driving) {
        if(!player.near) { player.message('Dekati mobil kuning',time); return; }
        player.driving=true;
      } else {
        if(Math.abs(vehicle.speed)>2.5) { player.message('Rem dulu untuk keluar',time); return; }
        for(const turn of [Math.PI/2,-Math.PI/2,Math.PI,0]) {
          const a=vehicle.heading+turn, offset=Math.abs(turn)===Math.PI/2 ? 2.06 : 3.18;
          const x=vehicle.x+Math.sin(a)*offset, z=vehicle.z-Math.cos(a)*offset;
          if(blocked(x,z,0,.34,.34)) continue;
          Object.assign(foot,{x,z,heading:vehicle.heading,speed:0});
          vehicle.speed=vehicle.steer=0;
          player.driving=false; break;
        }
      }
    },
    step(keys,yaw,dt) {
      const forward=+keys.has('KeyW')-keys.has('KeyS');
      const side=+keys.has('KeyD')-keys.has('KeyA');
      if(!player.driving) {
        const a=yaw+Math.atan2(side,forward);
        foot.speed=(side||forward) ? (keys.has('ShiftLeft')?6.6:4.22) : 0;
        if(foot.speed) foot.heading+=angleDiff(foot.heading,a)*(1-Math.exp(-18*dt));
        const free=(x,z)=>!blocked(x,z,0,.34,.34) && !touchesCar({x,z},vehicle);
        const x=foot.x+Math.sin(a)*foot.speed*dt, z=foot.z-Math.cos(a)*foot.speed*dt;
        if(free(x,foot.z)) foot.x=x;
        if(free(foot.x,z)) foot.z=z;
        return;
      }
      const v=vehicle;
      v.prevX=v.x; v.prevZ=v.z; v.prevHeading=v.heading;
      player.brake = forward*v.speed<0 || keys.has('Space');
      const decel = player.brake ? 15.8 : 2.25;
      if(!forward || player.brake) v.speed-=Math.sign(v.speed)*Math.min(Math.abs(v.speed),decel*dt);
      else v.speed=clamp(v.speed+forward*dt*(forward>0?8.3:5.8),-9,32);
      v.steer+=(side-v.steer)*(1-Math.exp(-9*dt));
      const rate=clamp(v.speed*.212,-1.74,1.74)/(1+.022*Math.abs(v.speed));
      const heading=v.heading+v.steer*rate*dt;
      const x=v.x+Math.sin(heading)*v.speed*dt, z=v.z-Math.cos(heading)*v.speed*dt;
      if(!blocked(x,z,heading)) Object.assign(v,{heading,x,z});
      else {
        // Allow backing out without turning the nose farther into the wall.
        const bx=v.x+Math.sin(v.heading)*v.speed*dt,bz=v.z-Math.cos(v.heading)*v.speed*dt;
        if(!blocked(bx,bz,v.heading)) { v.x=bx; v.z=bz; }
        else { v.speed*=-.12; v.steer=0; }
      }
    },
    draw(dt,t,night) {
      foot.model.group.visible=!player.driving;
      foot.model.animate(foot.speed,dt,t);
      vehicle.model.update(player.driving&&player.brake,night,t);
      place(foot); place(vehicle);
    }
  };
  return player;
}

export function follow(camera,player) {
  let yaw=.167, orbit=0, drag=false, last=0, oldMode=false;
  addEventListener('pointerdown',()=>drag=true);
  addEventListener('pointerup',()=>drag=false);
  addEventListener('pointermove',e=>{
    if(!drag) return;
    orbit+=e.movementX*.005; last=performance.now();
  });
  return (dt,keys)=>{
    const {driving,active:p}=player;
    if(oldMode!==driving) { orbit=0; oldMode=driving; }
    const turn=+keys.has('ArrowRight')-keys.has('ArrowLeft');
    if(turn) { orbit+=turn*dt*2; last=performance.now(); }
    if(driving && !drag && performance.now()-last>950) orbit*=Math.exp(-dt*4);
    yaw+=angleDiff(yaw,(driving?p.heading:.167)+orbit)*(1-Math.exp(-dt*8));
    const c=Math.cos(yaw),s=Math.sin(yaw), back=driving ? 7.95+Math.abs(p.speed)*.062 : 5.44;
    const side=driving ? 0 : .975;
    let x=p.x-s*back+c*side, z=p.z+c*back+s*side;
    const y=driving?3.85:2.43;
    const smooth=dt ? 1-Math.exp(-dt*11):1;
    x=camera.position.x+(x-camera.position.x)*smooth;
    z=camera.position.z+(z-camera.position.z)*smooth;
    // Shorten the boom if a corner or wall occludes the character.
    let fraction=1;
    for(let i=1;i<=30;i++) {
      if(blocked(p.x+(x-p.x)*i/30,p.z+(z-p.z)*i/30,0,.28,.28)) {fraction=(i-1)/30; break;}
    }
    camera.position.x=p.x+(x-p.x)*fraction;
    camera.position.z=p.z+(z-p.z)*fraction;
    camera.position.y+=(y+(1-fraction)*2-camera.position.y)*smooth;
    const pitch=driving?.227:.155;
    const targetPitch=pitch+(1-fraction)*.87;
    camera.rotation.order='YXZ';
    camera.rotation.x+=(-targetPitch-camera.rotation.x)*smooth;
    camera.rotation.y=-yaw;
    return yaw;
  };
}
