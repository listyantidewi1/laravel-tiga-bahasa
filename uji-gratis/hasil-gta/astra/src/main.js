import * as T from 'three';
import {makeCity} from './city.js';
import {environment} from './sky.js';
import {createPlayer,follow} from './driving.js';
import {traffic} from './traffic.js';
import {pursuit} from './pursuit.js';
import {delivery} from './mission.js';
import {hud} from './hud.js';
import {sounds} from './audio.js';

document.title='Teluk Sora • Kurir Kota';
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const camera=new T.PerspectiveCamera(55,1,.08,412);
const scene=new T.Scene();
document.body.appendChild(renderer.domElement);
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setSize(innerWidth,innerHeight);
  camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize',resize); resize();
const sky=environment(scene,renderer);
const lights=makeCity(scene);
const player=createPlayer(scene);
const cameraStep=follow(camera,player);
const city=traffic(scene);
const police=pursuit(scene,player);
const mission=delivery(scene,player);
const drawHUD=hud(player,mission,police,camera);
const audio=sounds();
const report=()=>police.crime(time);
const keys=new Set();
let time=0,yaw=cameraStep(0,keys),prev=0;
addEventListener('keydown',e=>{
  keys.add(e.code);
  if(!e.repeat && e.code==='KeyE') player.toggle(time);
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>keys.clear());
document.addEventListener('visibilitychange',()=>{prev=0; keys.clear();});
renderer.setAnimationLoop(now=>{
  if(document.hidden) return;
  const elapsed=prev?Math.min((now-prev)*.001,.35):0;
  prev=now;
  const steps=Math.max(1,Math.ceil(elapsed*90)), dt=elapsed/steps;
  for(let i=0;i<steps;i++) {
    time+=dt;
    player.step(keys,yaw,dt);
    city.step(player,dt,time,report);
    police.step(dt,time);
    mission.step(dt,time);
    yaw=cameraStep(dt,keys);
  }
  const night=sky(time,player.active,camera);
  lights(night,player.active);
  player.draw(elapsed,time,night);
  city.draw(elapsed,time,player,night);
  police.draw(night,time);
  mission.draw(time);
  audio(player,police,keys);
  renderer.render(scene,camera);
  drawHUD(time,yaw,night);
});
