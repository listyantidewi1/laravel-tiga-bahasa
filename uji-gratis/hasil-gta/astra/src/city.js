import * as T from 'three';
import {Batch, random, canvasTexture, gradient, decal, unlit, clamp} from './geometry.js';

export const STEP=68, EDGE=STEP*2, LIMIT=EDGE+11, HALF=8;
export const streets=[-EDGE,-STEP,0,STEP,EDGE];
export const buildings=[];
export function isWalk(x,z) {
  return Math.abs(x-Math.round(x/STEP)*STEP)>HALF && Math.abs(z-Math.round(z/STEP)*STEP)>HALF;
}
const asphalt=0x545965, curb=0xeee1c9, sidewalk=0xcdbfb1, pole=0x293446;
const rng=random(9317);
const any=a=>a[Math.floor(rng()*a.length)];
const walls=[0xf3a074,0xe7ca96,0xeaceb4,0xffe2bd,0x79c5bd,0xcf8176,0xe4e3d3,0xa0bcd4];
const panes=[0x366783,0x315678,0x2e7885,0x526580,0x43839a];
const signs=[['KOPI SORE','#ed612b'],['LAUT BIRU','#168888'],['ROTI PAGI','#e74653'],['PASAR 24','#345fa2'],['SARI JUS','#e68319'],['NUSA FOTO','#70467c'],['MIE LIDI','#eb4341'],['SORA BANK','#007e94']];
const signPlane = new T.PlaneGeometry(1,1);
function shopSign([name,base]) {
  const map=canvasTexture(512,80,c=>{
    c.fillStyle=base; c.fillRect(0,0,512,80);
    c.fillStyle='#fff4ce'; c.textAlign='center'; c.font='italic 900 52px Arial, sans-serif';
    c.fillText(name,256,59);
    for(const x of [15,456]) for(let i=0;i<3;i++) c.fillRect(x+i*14,25,8,30);
  });
  return new T.MeshBasicMaterial({map});
}

function architecture(scene,b,lit,x,z,w,d,h,sideX,sideZ,sign) {
  const facade=any(walls), glass=any(panes), steel=0x354557, trim=0xffefd1;
  const style=Math.floor(rng()*4);
  buildings.push({x,z,w:w/2,d:d/2,h});
  b.box(steel,x,2.25,z,w,4.5,d);
  b.box(facade,x,h/2+2,z,w,h-4,d);
  b.box(trim,x,4.38,z,w+.75,.44,d+.75);
  b.box(trim,x,h,z,w+.6,.52,d+.6);
  b.box(steel,x,h+.27,z,w-.63,.18,d-.63);
  b.box(facade,x+1,h+.77,z-1,w*.51,1.38,d*.53);
  if(h>31) {
    b.box(steel,x,h+2,z,3,2,5);
    b.tube(0xe4dfd2,x,h+4,z,.086,.16,6,6);
    lit.box(0xff5555,x,h+7,z,.24,.32,.24);
  }
  for(let i=0;i<4;i++) {
    // Local +Z is the outward normal of this facade.
    const a=i*Math.PI/2, width=i%2?d:w, depth=i%2?w:d;
    const px=x+Math.sin(a)*depth/2,pz=z+Math.cos(a)*depth/2;
    const front=(i%2?sideX:sideZ)===(i<2?1:-1);
    b.at(px,0,pz,a); lit.at(px,0,pz,a);
    const cols=6, spacing=(width-1)/cols, floors=Math.round((h-4.6)/3.2), height=(h-4.6)/floors;
    if(style===1 || style===3) {
      b.box(glass,0,(h+4.5)/2,.035,width-.32,h-4.5,.09);
      for(let k=0;k<=cols;k++) b.box(style===3?steel:trim,(k-3)*spacing,(h+4.6)/2,.18,.27,h-4.6,.34);
    }
    for(let j=0;j<floors;j++) {
      const y=4.6+(j+.5)*height;
      if(style===0 || style===2) {
        b.box(glass,0,y,.058,width-1,height*.626,.139);
        for(let k=1;k<cols;k++) b.box(facade,(k-3)*spacing,y,.147,style===0?.4:.157,height*.64,.139);
        if(style===2) b.box(trim,0,y-height*.372,.33,width+.31,.178,.81);
      } else {
        b.box(style===1?facade:steel,0,y-height*.45,.164,width-.21,style===1?.87:.23,.25);
      }
      for(let k=0;k<cols;k++) if(rng()<.24) lit.box(any([0xffdf83,0xfff6c2,0x96ddff]),(k-2.5)*spacing,y,.147,spacing-.52,height*.56,.055);
    }
    if(front) {
      b.box(0x276078,0,2.125,.07,width-.59,3.86,.212);
      for(let k=0;k<=8;k++) b.box(trim,(k-4)*(width-.63)/8,2.03,.258,.138,4.06,.278);
      b.box(steel,.1,1.48,.254,2.343,2.964,.166);
      b.box(trim,0,1.48,.353,.092,2.96,.066);
      b.box(facade,0,.31,.239,width,.347,.448);
      const sx=px+Math.sin(a)*.46, sz=pz+Math.cos(a)*.46;
      const plaque=new T.Mesh(signPlane,sign);
      plaque.scale.set(8.32,1.3,1); plaque.position.set(sx,3.766,sz); plaque.rotation.y=a;
      scene.add(plaque);
      for(const side of [-1,1]) {
        const accent=any([0x009686,0xd94b32,0xebb52b,0x16799c]);
        for(let k=0;k<6;k++) {
          const off=side*(4.5+k*.834);
          b.box(k%2?trim:accent,off,3.11,.97,.842,.16,1.802,.206);
          b.box(k%2?trim:accent,off,2.826,1.83,.842,.312,.13);
        }
      }
    }
  }
  b.at(); lit.at();
}

function palm(b,x,z,h) {
  b.tube(0x96643f,x,h/2,z,.135,.318,h,8);
  b.tube(0x594634,x,.39,z,.38,.435,.62,8);
  for(let k=0;k<6;k++) b.tube(0x604a30,x,h*(.43+k*.095),z,.197,.239,.115,8);
  for(let i=0;i<11;i++) {
    const angle=i*2.4, length=2.53+rng()*1.26, rise=i<5?.86:.046;
    b.at(x,h,z,angle);
    const leaf=any([0x26925a,0x65b33d,0x10835c,0x97bd38,0x248344]);
    // Rotate a tapered blade from vertical to point out from the crown.
    const cy=.386+rise*.72, cz=length*.218;
    const frame=b.frame.clone();
    b.frame.multiply(new T.Matrix4().makeRotationX(Math.atan2(cz*2,cy)));
    const l=Math.hypot(cy,cz*2);
    b.bevel(leaf,0,l/2,0,.195,l,.15,.862,.163);
    b.frame.copy(frame).multiply(new T.Matrix4().makeTranslation(0,cy,cz*2))
      .multiply(new T.Matrix4().makeRotationX(1.91+(i%3)*.173));
    b.bevel(leaf,0,length*.316,0,.889,length*.64,.178,.048,.05);
  }
  b.at();
}

export function makeCity(scene) {
  const road=new Batch(), yellow=0xffc344, chalk=0xf7f0da;
  const surf=canvasTexture(256,256,c=>{
    c.fillStyle='#ffffff'; c.fillRect(0,0,256,256);
    for(let j=0;j<37000;j++) {
      c.fillStyle=`rgba(20,25,44,${rng()*.148})`; c.fillRect(rng()*256,rng()*256,1,1);
    }
  });
  surf.wrapS=surf.wrapT=T.RepeatWrapping; surf.repeat.set(60,60); surf.anisotropy=4;
  decal(scene,new T.MeshLambertMaterial({map:surf,color:asphalt}),0,0,0,LIMIT*2,LIMIT*2);
  for(let dir=0;dir<2;dir++) {
    road.at(0,0,0,dir*Math.PI/2);
    for(const x of streets) {
      for(const lower of streets.slice(0,-1)) {
        const mid=lower+STEP/2;
        for(const s of [-1,1]) {
          road.box(yellow,x+s*.139,.016,mid,.121,.02,STEP-24);
          road.box(chalk,x+s*7.45,.015,mid,.126,.018,STEP-16);
          for(let i=-3;i<=3;i++) road.box(chalk,x+s*3.927,.017,mid+i*6,.136,.019,2.859);
          road.box(chalk,x+s*3.83,.016,mid+s*21.795,7.352,.02,.38);
          for(let j=-8;j<=8;j++) road.box(chalk,x+j*.888,.016,mid+s*24.071,.486,.022,2.481);
        }
      }
      road.box(curb,x, .081, LIMIT-1.5,16,.161,3);
      road.box(curb,x, .081,-LIMIT+1.5,16,.161,3);
    }
    for(const s of [-1,1]) {
      road.box(curb,s*(LIMIT-1.5),.081,0,3,.161,LIMIT*2);
      road.box(pole,s*(LIMIT-.15),.512,0,.3,.994,LIMIT*2);
      road.box(chalk,s*(LIMIT-.15),1.041,0,.43,.102,LIMIT*2);
    }
  }
  road.mesh(scene,undefined,false);
  const shopMats=signs.map(shopSign);
  const glow=new T.MeshBasicMaterial({vertexColors:true}), lampMat=new T.MeshBasicMaterial();
  const pools=new T.MeshBasicMaterial({map:gradient([[0,'#ffdf8ed4'],[.54,'#ffcb7576'],[1,'#ffe19300']]),transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  const lamps = new Batch(), spots=[];
  for(const west of streets.slice(0,-1)) for(const north of streets.slice(0,-1)) {
    const x=west+STEP/2,z=north+STEP/2, size=STEP-2*HALF;
    const b=new Batch(), lit=new Batch();
    b.box(sidewalk,x,.065,z,size,.13,size);
    for(let k=0;k<4;k++) {
      const a=k*Math.PI/2;
      b.at(x,0,z,a); lamps.at(x,0,z,a);
      b.box(curb,0,.094,25.823,size,.188,.36);
      b.box(0xa89e9b,0,.132,23,size,.012,.045);
      for(let i=-12;i<13;i++) b.box(0xa89e9b,i*2,.131,23.25,.027,.012,5.31);
      for(const u of [-6.7,12.5]) {
        b.box(pole,u,.656,25.1,.329,1.197,.329);
        b.tube(pole,u,3.822,25.1,.078,.124,7.626,8);
        b.box(pole,u,7.675,26.475,.174,.164,2.941,-.105);
        b.box(pole,u,7.804,28.065,.59,.178,1.465);
        lamps.box(0xffffff,u,7.698,28.065,.51,.091,1.324);
        const loc=new T.Vector3(u,0,28.065).applyMatrix4(b.frame);
        spots.push(decal(scene,pools,loc.x,.061,loc.z,13,13));
      }
      for(const u of [-10,17]) {
        const p=new T.Vector3(u,0,24.61).applyMatrix4(b.frame);
        palm(b,p.x,p.z,5.4+rng()*2.4); b.at(x,0,z,a);
      }
      for(const u of [-3,4]) {
        b.box(0xeae2d2,u,.428,24.736,3.86,.578,1.27);
        b.box(0x317850,u,.932,24.736,3.723,.639,1.164);
        b.box(0x61a43d,u,1.282,24.736,3.518,.197,.989);
      }
    }
    b.at();
    for(const s of [-1,1]) for(const t of [-1,1]) {
      const h=any([11,14.5,17.5,21,24,30,37,41,52]);
      architecture(scene,b,lit,x+s*10.59,z+t*10.59,20.92,20.92,h,s,t,any(shopMats));
    }
    b.mesh(scene); lit.mesh(scene,glow,false);
  }
  lamps.mesh(scene,lampMat,false);
  const windowGroups=scene.children.filter(o=>o.material===glow);
  return (night,pos)=>{
    lampMat.color.set(night>.16?0xfff1ae:0xdce4e8);
    glow.color.setScalar(.082+night*.914);
    for(const obj of windowGroups) obj.visible=night>.12;
    pools.opacity=night*.83;
    for(const spot of spots) spot.visible=night>.025 && Math.abs(pos.x-spot.position.x)<77 && Math.abs(pos.z-spot.position.z)<77;
  };
}
