import * as T from 'three';
import {streets,STEP,LIMIT} from './city.js';
import {clamp,distance,angleDiff} from './geometry.js';

const white='#fffcf2', gold='#ffd13c', dark='#101928', panel='rgba(12,22,39,.91)';
const blue='#338ced',orange='#e76624',green='#00a888';
const tau=Math.PI*2;
const money=new Intl.NumberFormat('id-ID');
const pad=n=>String(n).padStart(2,'0');
const timer=n=>pad(Math.floor(n/60))+':'+pad(n%60);

export function hud(player,mission,police,camera) {
  const el=document.createElement('canvas');
  el.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
  el.setAttribute('aria-label','Misi, peta Teluk Sora, uang, waktu dan buronan');
  document.body.appendChild(el);
  const c=el.getContext('2d'), point=new T.Vector3();
  let w,h,scale;
  function size() {
    const dpi=Math.min(devicePixelRatio,2);
    el.width=innerWidth*dpi; el.height=innerHeight*dpi;
    scale=Math.min(el.width/1050,el.height/720);
    w=el.width/scale; h=el.height/scale;
  }
  size(); addEventListener('resize',size);
  function path(color,line=0) {
    if(line) {c.strokeStyle=color; c.lineWidth=line; c.stroke();}
    else {c.fillStyle=color; c.fill();}
  }
  function rect(x,y,w,h,r,color,line) {
    c.beginPath(); c.roundRect(x,y,w,h,r); path(color,line);
  }
  function circle(x,y,r,color,line) {
    c.beginPath(); c.arc(x,y,r,0,tau); path(color,line);
  }
  function poly(points,color,line=0,close=true) {
    c.beginPath();
    for(let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    if(close)c.closePath(); path(color,line);
  }
  function text(str,x,y,size,color=white,align='left',weight=700,shadow=false) {
    c.font=`${weight} ${size}px Arial, sans-serif`;
    c.textBaseline='middle'; c.textAlign=align;
    if(shadow) {c.lineWidth=3.5;c.strokeStyle='rgba(4,12,23,.72)';c.strokeText(str,x,y);}
    c.fillStyle=color; c.fillText(str,x,y);
  }
  function shade(size=8) {c.shadowColor='rgba(2,8,20,.43)'; c.shadowBlur=size*scale; c.shadowOffsetY=size*.28*scale;}
  function flat() {c.shadowBlur=c.shadowOffsetY=0;c.shadowColor='transparent';}
  function iconBox(x,y) {
    c.save();c.translate(x,y);
    const points=[0,-14,13,-7,13,7,0,14,-13,7,-13,-7];
    poly(points,dark,2.4);
    poly([-13,-7,0,.3,13,-7],dark,2.4,false);
    poly([0,.3,0,14],dark,2.4,false);
    poly([-6.5,-10.5,6.5,-3.6,6.5,1.5],dark,2.4,false);
    c.restore();
  }
  function clock(x,y,r,color) {
    circle(x,y,r,color,1.9);poly([x,y-r*.58,x,y,x+r*.44,y+r*.16],color,1.9,false);
  }
  function objective() {
    c.save(); c.translate(27,26); shade();
    rect(0,0,327,72,12,panel);flat();
    rect(0,0,327,72,12,'#ffffff30',1.3);
    rect(12,12,48,48,9,gold); iconBox(36,36);
    c.letterSpacing='1.7px';text('MISI KURIR',74,22,11.5,gold,'left',900); c.letterSpacing='0px';
    text(mission.carrying?'Antar paket':'Ambil paket',73,47,21,white,'left',800);
    c.translate(13,0);
    rect(209,15,1,42,0,'#ffffff47');
    const remain=mission.remaining, ink=remain<12?'#ff7457':white;
    clock(229,36,8.3,mission.carrying?gold:'#bdcad9');
    text(timer(Math.ceil(remain)),246,37,20,ink);
    c.restore();
  }
  function status(time,night) {
    c.save(); c.translate(w-27,26);
    const minutes=Math.floor(((time/60+10.4/24)%1)*1440);
    const cash=money.format(mission.cash);
    c.font='900 23px Arial'; const width=c.measureText(cash).width+156;
    shade(); rect(-width,0,width,46,11,panel);flat();rect(-width,0,width,46,11,'#ffffff30',1.3);
    const sx=-width+23;
    if(night>.5) {circle(sx,23,8,white);circle(sx+4,20,7,dark);}
    else {
      circle(sx,23,5,gold);
      for(let i=0;i<8;i++) {
        const a=i*tau/8;poly([sx+Math.cos(a)*8,23+Math.sin(a)*8,sx+Math.cos(a)*10,23+Math.sin(a)*10],gold,2.2);
      }
    }
    text(timer(minutes),sx+18,24,16);
    rect(sx+74,11,1,24,0,'#ffffff50');
    text('Rp',sx+87,24,17,'#65e6ba','left',900);
    text(cash,-14,24,23,white,'right',900);
    for(let i=0;i<3;i++) {
      const points=[],x=-86+35*i;
      for(let j=0;j<10;j++) {
        const a=j*tau/10,r=j%2?7.13:14.1;
        points.push(x+Math.sin(a)*r,70-Math.cos(a)*r);
      }
      const on=i<police.level;
      shade(5);poly(points,on?gold:'rgba(11,21,37,.68)');flat();
      poly(points,on?'#ffed91':'#fffdf1',2);
    }
    if(police.level) {
      const label=police.escaped>0?'LOLOS  '+Math.ceil(30-police.escaped)+' dtk':'BURON';
      text(label,-115,72,15,white,'right',900,true);
    }
    c.restore();
  }
  function compass(yaw) {
    c.save(); c.translate(w/2,46);
    const dirs=['U','TL','T','TG','S','BD','B','BL'];
    const fade=c.createLinearGradient(-170,0,170,0);
    fade.addColorStop(0,'#0c152600');fade.addColorStop(.31,'#0c1526aa');fade.addColorStop(.69,'#0c1526aa');fade.addColorStop(1,'#0c152600');
    rect(-170,-17,340,36,0,fade);
    for(let i=0;i<40;i++) {
      const x=angleDiff(yaw,i*tau/40)*136;
      if(Math.abs(x)>154) continue;
      c.globalAlpha=clamp((156-Math.abs(x))/44,0,1);
      if(i%5===0) text(dirs[i/5],x,1,14,white,'center',900,true);
      else rect(x-1,-3,2,8,1,'#f5f9ffdb');
    }
    c.globalAlpha=1;shade(4);poly([-6,-21,6,-21,0,-11],gold);flat();
    c.restore();
  }
  function map(p,yaw) {
    c.save(); c.translate(120,h-126);
    const r=88,zoom=1.117;
    shade(11); circle(0,0,r+5,dark);flat();
    circle(0,0,r+2,'#f5faf4',2.4);circle(0,0,r,'#246689');
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    c.rotate(-yaw);c.scale(zoom,zoom);c.translate(-p.x,-p.z);
    rect(-LIMIT,-LIMIT,2*LIMIT,2*LIMIT,0,'#6a8299');
    for(const x of streets.slice(0,-1)) for(const z of streets.slice(0,-1)) {
      if(Math.abs(x+34-p.x)>125 || Math.abs(z+34-p.z)>125) continue;
      rect(x+7,z+7,STEP-14,STEP-14,4,'#25344c');
      for(const u of [10,35]) for(const v of [10,35]) rect(x+u,z+v,23,23,2,'#354967');
      rect(x+8,z+18,3.5,19,1,'#398879');rect(x+39,z+56,13,3.5,1,'#398879');
    }
    for(const x of streets) {
      rect(x-.6,-LIMIT,1.2,2*LIMIT,0,'#adbdc9');rect(-LIMIT,x-.6,2*LIMIT,1.2,0,'#adbdc9');
    }
    const target=mission.target;
    c.setLineDash([4,5]);poly([p.x,p.z,target.x,target.z],gold,2.7,false);c.setLineDash([]);
    if(!player.driving) {
      const v=player.vehicle;
      c.save();c.translate(v.x,v.z);c.rotate(v.heading);
      rect(-4,-7,8,14,2,green);rect(-4,-7,8,14,2,white,1.3);c.restore();
    }
    for(let i=0;i<police.level;i++) {
      const a=police.units[i];
      circle(a.x,a.z,5,dark,3);circle(a.x,a.z,5,blue);circle(a.x,a.z,2,white);
    }
    c.restore();
    const a=Math.atan2(target.x-p.x,p.z-target.z)-yaw, len=clamp(distance(p,target)*zoom,22,74);
    const mx=Math.sin(a)*len,mz=-Math.cos(a)*len;
    circle(mx,mz,11,dark,4);circle(mx,mz,11,gold);
    text(mission.carrying?'B':'A',mx,mz+1,14,dark,'center',900);
    c.save();c.rotate((player.driving?p.heading:yaw)-yaw);
    const cursor=[0,-14,9,10,0,6,-9,10];
    poly(cursor,dark,5);poly(cursor,white); c.restore();
    const nx=-Math.sin(yaw)*r,nz=-Math.cos(yaw)*r;
    circle(nx,nz,11,dark);text('U',nx,nz+1,13,white,'center',900);
    shade(4);poly([-72,77,79,77,69,105,-82,105],panel);flat();
    for(let i=0;i<3;i++)poly([-72+7*i,99,-66+7*i,83,-62+7*i,83,-68+7*i,99],gold);
    text('TELUK SORA',12,92,16,white,'center','italic 900');
    c.restore();
  }
  function waypoint(p,yaw) {
    const target=mission.target, metres=Math.ceil(distance(target,p));
    const a=angleDiff(yaw,Math.atan2(target.x-p.x,p.z-target.z));
    point.set(target.x,4.91,target.z).project(camera);
    const off=point.z>1 || Math.abs(point.x)>.855 || Math.abs(a)>Math.PI/2;
    const x=off ? (a<0?57:w-57) : (1+point.x)*w/2;
    const y=off ? h*.48 : clamp((1-point.y)*h/2-39,137,h*.499);
    c.save();c.translate(x,y);shade();
    rect(-35,-52,70,25,7,panel);flat(); text(metres+' m',0,-39,15,white,'center',800);
    const pin=[-19,-19,19,-19,19,9,0,23,-19,9];
    shade(6);poly(pin,dark,4);poly(pin,gold);flat();
    text(mission.carrying?'B':'A',0,-2,24,dark,'center',900);
    if(off) {
      c.rotate(a); const arrow=[-8,-26,0,-37,8,-26];poly(arrow,dark,8,false);poly(arrow,gold,4,false);
    } else {poly([-10,28,0,35,10,28],dark,7,false);poly([-10,28,0,35,10,28],gold,4,false);}
    c.restore();
  }
  function keysRow(items,y) {
    let end=w-28;
    for(const [label,keys] of items) {
      c.font='700 15px Arial'; const len=c.measureText(label).width;
      text(label,end,y,15,white,'right',700,true);end-=len+8;
      for(const k of keys.slice().reverse()) {
        const width=k.length>1?50:25;
        rect(end-width,y-13,width,26,5,panel);rect(end-width,y-13,width,26,5,'#ffffffb0',1.4);
        text(k,end-width/2,y+1,14,white,'center',800);end-=width+4;
      }
      end-=14;
    }
  }
  function controls() {
    if(player.driving) {
      const v=player.vehicle,speed=Math.round(Math.abs(v.speed)*3.6);
      shade();text(String(speed).padStart(3,'0'),w-108,h-112,61,white,'right','italic 900');
      text('KM/J',w-33,h-100,19,gold,'right','italic 900');flat();
      for(let i=0;i<18;i++) {
        const x=w-227+i*11;
        poly([x,h-72,x+4,h-82,x+12,h-82,x+8,h-72],i<=speed/6.8?gold:'#ffffff66');
      }
      keysRow([['Keluar',['E']],['Klakson',['H']],['Rem',['S']]],h-36);
    } else {
      keysRow([['Lari',['Shift']],['Jalan',['W','A','S','D']]],h-37);
      keysRow([['Kamera',['←','→']]],h-76);
    }
  }
  return (time,yaw,night)=>{
    c.setTransform(scale,0,0,scale,0,0); c.clearRect(0,0,w,h);c.lineJoin=c.lineCap='round';
    const bottom=c.createLinearGradient(0,h-177,0,h);
    bottom.addColorStop(0,'#09122300');bottom.addColorStop(1,'#08122199');
    rect(0,h-177,w,177,0,bottom);
    const p=player.active;
    objective();status(time,night);compass(yaw);map(p,yaw);waypoint(p,yaw);controls();
    if(time<player.until) {
      c.font='bold 17px Arial'; const width=c.measureText(player.notice).width+44;
      rect((w-width)/2,h-101,width,43,12,panel);text(player.notice,w/2,h-79,17,white,'center');
    } else if(!player.driving) {
      const near=player.near, width=near?183:222;
      const left=(w-width)/2;
      shade();rect(left,h-89,width,48,11,panel);flat();
      if(near) {
        rect(left+10,h-80,31,30,6,gold);text('E',left+25,h-64,19,dark,'center',900);
        text('Masuk mobil',left+54,h-64,17);
      } else {
        const v=player.vehicle;
        c.save();c.translate(left+25,h-65);c.rotate(Math.atan2(v.x-p.x,p.z-v.z)-yaw);
        poly([0,-11,9,8,0,4,-9,8],gold);c.restore();
        text('Dekati mobil kuning',left+47,h-64,16);
      }
    }
  };
}
