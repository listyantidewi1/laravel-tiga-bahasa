import * as T from 'three';
import {Batch,distance,unlit,shadow} from './geometry.js';

const stops=[{x:-5.16,z:14.7},{x:62.5,z:-70.3},{x:-70.2,z:-105},{x:93,z:73.3}];
export const payout=75000;
export const duration=65;
export function delivery(scene,player) {
  const marker=new T.Group(); scene.add(marker);
  const gold=new T.MeshBasicMaterial({color:0xffcd27,side:T.DoubleSide});
  for(const r of [2.87,3.2]) {
    const rim=new T.Mesh(new T.RingGeometry(r-.086,r,56),gold);
    rim.rotation.x=-Math.PI/2; rim.position.y=.086; marker.add(rim);
  }
  const glow=new T.Mesh(new T.CylinderGeometry(3.17,3.17,1.42,52,1,true),new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying float a; void main(){a=1.-uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float a; void main(){gl_FragColor=vec4(1.,.71,.09,a*a*.61);}`
  }));
  glow.position.y=.71; marker.add(glow);
  const crate=new Batch();
  crate.box(0xffaf27,0,0,0,1.199,1.168,1.185);
  crate.box(0xfcda8c,0,0,0,.241,1.189,1.209);
  crate.box(0xfff4d9,.601,.103,0,.025,.298,.452);
  crate.box(0x162036,.619,.126,0,.026,.063,.338);
  const box=crate.mesh(marker,undefined,false);
  shadow(marker,2.6,2.6);
  let index=0,reset=0;
  const mission={cash:25000,carrying:false,remaining:duration,target:stops[0],
    step(dt,time) {
      const close=distance(player.active,mission.target)<3.6;
      if(!mission.carrying) {
        if(close && time>=reset) {
          mission.carrying=true; mission.remaining=duration;
          mission.target=stops[(index+1)%stops.length];
          player.message('Paket diambil! Tuju titik B',time);
        }
      } else {
        mission.remaining-=dt;
        if(mission.remaining<=0 || close) {
          if(mission.remaining<=0) player.message('Waktu habis! Kembali ke titik A',time,3);
          else {
            mission.cash+=payout; index=(index+2)%stops.length;
            player.message('Paket terkirim  •  +Rp75.000',time,3);
          }
          mission.target=stops[index]; reset=time+1;
          mission.carrying=false; mission.remaining=duration;
        }
      }
    },
    draw(time) {
      marker.position.set(mission.target.x,0,mission.target.z);
      box.visible=!mission.carrying;
      box.position.y=1.36+Math.sin(time*3)*.17; box.rotation.y=time*1.72;
    }
  };
  return mission;
}
