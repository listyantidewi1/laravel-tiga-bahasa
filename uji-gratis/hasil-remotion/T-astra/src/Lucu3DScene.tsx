import {useEffect, useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {interpolate, spring} from 'remotion';
import {CanvasTexture, ExtrudeGeometry, Quaternion, Shape, SRGBColorSpace, Vector3} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type V = [number, number, number];
const ink = '#203b41', teal = '#178a86', ivory = '#fff0cd', mango = '#ffc04e', coral = '#f26b50';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const key = (f: number, t: number[], v: number[]) => interpolate(f, t, v, clamp);
const wave = (f: number, period: number) => Math.sin(interpolate(f, [0, period], [0, Math.PI * 2]));
const pop = (f: number, start: number, duration: number) => spring({frame: f-start, fps: 30, durationInFrames: duration, config: {damping: 13, stiffness: 155}});

// Shared geometries keep the toy's rounded edges consistent without rebuilding them on each frame.
const boxes = new Map<string, RoundedBoxGeometry>();
function Box({p, size, color, r = .06, rot}: {p: V; size: V; color: string; r?: number; rot?: V}) {
  const id = `${size}:${r}`;
  if (!boxes.has(id)) boxes.set(id, new RoundedBoxGeometry(...size, 2, r));
  return <mesh position={p} rotation={rot} geometry={boxes.get(id)} dispose={null}><meshStandardMaterial color={color} roughness={.48}/></mesh>;
}
function Ball({p, size, color, luminous = false}: {p: V; size: V; color: string; luminous?: boolean}) {
  return <mesh position={p} scale={size}><sphereGeometry args={[1, 24, 16]}/>{luminous ? <meshBasicMaterial color={color}/> : <meshStandardMaterial color={color} roughness={.38}/>}</mesh>;
}
function Rod({a,b,r,color}: {a: V;b: V;r: number;color: string}) {
  const d = new Vector3(...b).sub(new Vector3(...a));
  const q = new Quaternion().setFromUnitVectors(new Vector3(0,1,0),d.clone().normalize());
  return <mesh position={[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]} quaternion={q} scale={[r,d.length(),r]}><cylinderGeometry args={[1,1,1,16]}/><meshStandardMaterial color={color}/></mesh>;
}
const tail = new Shape();
tail.moveTo(-.115,.02); tail.bezierCurveTo(-.125,.17,.12,.18,.138,.036); tail.bezierCurveTo(.159,-.11,.035,-.245,-.12,-.27); tail.lineTo(-.145,-.203); tail.quadraticCurveTo(-.015,-.12,-.035,-.07); tail.quadraticCurveTo(-.11,-.09,-.115,.02);
const comma = new ExtrudeGeometry(tail,{depth:.085, bevelEnabled:true, bevelSegments:2, steps:1, bevelSize:.015, bevelThickness:.016});
function Semicolon() {
  return <>{[true,false].map(edge=><group key={String(edge)} scale={edge?1.16:1} position={[0,0,edge?-.042:0]}><Ball p={[0,.32,.045]} size={[.142,.142,.058]} color={edge?ink:mango}/><mesh geometry={comma} dispose={null}><meshStandardMaterial color={edge?ink:mango} roughness={.40}/></mesh></group>)}</>;
}

const laptopX=1.13, laptopY=.89, laptopZ=.55, yaw=-.82;
function laptopPoint(x:number,y:number,z:number): V {
  return [laptopX+x*Math.cos(yaw)+z*Math.sin(yaw), laptopY+y, laptopZ-x*Math.sin(yaw)+z*Math.cos(yaw)];
}
const destination = laptopPoint(.10,.66,-.37);
function tokenPath(f:number): V {
  const t = key(f,[165,169,177,185],[0,.10,.59,1]);
  return [interpolate(t,[0,1],[.12,destination[0]]), interpolate(t,[0,.55,1],[1.64,2.12,destination[1]]),interpolate(t,[0,1],[.75,destination[2]])];
}
// A tiny, locally drawn editor. The large 3D token lands just after the actual C++ call.
function Editor({f}: {f:number}) {
  const fault=f>=90 && f<185, ok=f>=185;
  const count=Math.floor(key(f,[12,70],[0,6]));
  const texture=useMemo(()=>{
    const canvas=document.createElement('canvas'); canvas.width=768; canvas.height=464;
    const g=canvas.getContext('2d')!;
    g.fillStyle=ok?'#087047':fault?'#702f3c':'#1d4148';g.fillRect(0,0,768,464);
    g.fillStyle=ok?'#105c42':fault?'#562b39':'#18363c';g.fillRect(0,0,768,92);
    g.font='bold 46px Consolas, monospace';g.fillStyle='#f5efd9';g.fillText('PIKO.CPP',40,65);
    [coral,mango,'#94ddbd'].forEach((col,i)=>{g.beginPath();g.fillStyle=col;g.arc(600+i*46,49,11,0,Math.PI*2);g.fill()});
    g.font='bold 92px Consolas, monospace';g.fillStyle='#f8f0d7';const code='maju()'.slice(0,count);g.fillText(code,48,286);
    if(!ok && !fault){g.fillStyle=mango;g.fillRect(54+g.measureText(code).width,213,9,77)}
    g.fillStyle=ok?'#a6ecc2':fault?'#ff9b88':'#79bfb5';g.fillRect(43,369,113,14);g.fillRect(180,369,63,14);
    const tex=new CanvasTexture(canvas);tex.colorSpace=SRGBColorSpace;return tex;
  },[count,fault,ok]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh position={[0,.60,.103]}><planeGeometry args={[1.60,.96]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>;
}
function Laptop({f}: {f:number}) {
  const fault = f>=90 && f<185;
  return <group position={[laptopX,laptopY,laptopZ]} rotation={[0,yaw,0]}>
    <Box p={[0,-.48,.12]} size={[1.58,.79,1.07]} r={.14} color="#e3ad69"/>
    <Box p={[0,-.12,.12]} size={[1.91,.19,1.33]} r={.09} color={ivory}/>
    <Box p={[0,.015,.10]} size={[1.85,.13,1.27]} color={ink}/>
    <Box p={[0,.084,.08]} size={[1.73,.045,1.15]} color="#759c99" r={.02}/>
    {[0,1,2].map(row=>Array.from({length:8},(_,i)=><Box key={`${row}:${i}`} p={[(i-3.5)*.185,.12,-.12+row*.148]} size={[.148,.056,.104]} r={.018} color={i===7 && row===1?mango:ivory}/>))}
    <Box p={[0,.112,.42]} size={[.55,.025,.22]} r={.012} color="#41666b"/>
    <group position={[0,.09,-.46]} rotation={[-.11,0,0]}>
      <Box p={[0,.59,0]} size={[1.85,1.21,.14]} color={ink} r={.09}/>
      <Editor f={f}/>
      {fault && <><Box p={[.42,.65,.13]} size={[.12,.30,.06]} color={coral}/><Ball p={[.42,.40,.13]} size={[.065,.065,.04]} color={mango}/></>}
    </group>
  </group>;
}
function Robot({f}: {f:number}) {
  const typing=key(f,[87,91],[1,0]);
  const fright=key(f,[89,94,150,165],[0,1,1,0]);
  const dancing=key(f,[185,192],[0,1]);
  const reach=key(f,[152,165,177,185,198],[0,.18,.93,1,0]);
  const beat=wave(f-187,17), groove=wave(f-187,32);
  const jump=key(f,[88,92,99,104,114,119,124],[0,-.12,.67,.72,0,.095,0]);
  const rx=-.68+typing*.17+reach*.47+dancing*.14*groove;
  const ry=.035+jump+dancing*(.07+.075*beat)+typing*.023*wave(f,21);
  const twirl=key(f,[94,102,115,127],[0,.39,5.83,Math.PI*2]);
  const blink=key(f,[37,40,43,138,141,144,212,215,218],[1,.1,1,1,.13,1,1,.12,1]);
  const tilt=typing*.035*wave(f,17)+fright*(.16+.028*wave(f,9))+dancing*.16*groove;
  const hands: V[] = [laptopPoint(.08,.31,.16),laptopPoint(-.48,.31,-.04)];
  const token=tokenPath(f);
  return <group position={[rx,ry,0]}>
    <Ball p={[0,.027-ry,.12]} size={[.74-jump*.13,.009,.47-jump*.08]} color="#ccaa75"/>
    {[-1,1].map((s,i)=>{
      const step=dancing*Math.max(0,s*beat)*.19;
      return <group key={s} position={[s*.29,step,0]} rotation={[0,s*.13,s*dancing*.09*groove]}>
        <Rod a={[0,.18,0]} b={[0,.62,0]} r={.112} color={ink}/><Ball p={[0,.43,.03]} size={[.15,.13,.14]} color={mango}/>
        <Box p={[0,.155,.15]} size={[.49,.29,.68]} color={teal} r={.14}/><Box p={[0,.065,.17]} size={[.50,.10,.67]} color={ink} r={.049}/>
        <Box p={[0,.19,.475]} size={[.22,.055,.022]} color={i===0?ivory:mango} r={.01}/>
      </group>;
    })}
    <group rotation={[0,.33+.28*typing,tilt*.47]}>
      <Box p={[0,1.01,0]} size={[1.07,.98,.72]} color={teal} r={.20}/>
      <Box p={[0,1.06,.35]} size={[.68,.52,.095]} color={ivory} r={.046}/>
      <Box p={[-.075,1.1,.41]} size={[.32,.12,.024]} color={ink} r={.012}/>
      <Box p={[-.105,1.10,.425]} size={[.18,.045,.013]} color={mango} r={.006}/>
      <Ball p={[.18,1.1,.41]} size={[.06,.06,.032]} color={coral}/>
      <Rod a={[0,1.42,0]} b={[0,1.70,0]} r={.22} color={ink}/>
    </group>
    <group position={[0,2.07,0]} rotation={[typing*.19-fright*.11,.40+typing*.25+twirl+dancing*.16*beat,tilt]}>
      <Box p={[0,0,0]} size={[1.62,1.16,1.0]} color={ivory} r={.24}/>
      <Box p={[0,-.014,.445]} size={[1.44,.86,.217]} color={teal} r={.107}/>
      <Box p={[0,-.014,.516]} size={[1.35,.78,.151]} color="#152f3c" r={.075}/>
      {[-1,1].map(s=><group key={s}>
        <Ball p={[s*.805,-.02,-.015]} size={[.15,.285,.26]} color={teal}/><Ball p={[s*.90,-.02,-.015]} size={[.08,.165,.15]} color={mango}/>
        <group position={[s*.31,.06,.591]} scale={[1,(.92+.30*fright)*blink,1]}>
          <Ball p={[0,0,0]} size={[.174,.184,.061]} color="#e1ffea" luminous/>
          <Ball p={[.043-.031*fright,-.018+.057*fright,.052]} size={[.089-.022*fright,.11-.032*fright,.031]} color={ink}/>
          <Ball p={[.074,.044+.035*fright,.08]} size={[.03,.03,.014]} color="#ffffff" luminous/>
        </group>
        <Box p={[s*.49,-.15,.586]} size={[.118,.041,.023]} color={coral} r={.01} rot={[0,0,s*.13]}/>
      </group>)}
      {fright>.4 ? <Ball p={[0,-.20,.59]} size={[.085,.106,.034]} color={mango}/> : <mesh position={[0,-.107,.594]} rotation={[0,0,Math.PI]}><torusGeometry args={[.112,.027,9,20,Math.PI]}/><meshStandardMaterial color={mango}/></mesh>}
      <Rod a={[.38,.50,-.09]} b={[.48,.84,-.09]} r={.042} color={ink}/><Ball p={[.49,.865,-.09]} size={[.13,.13,.13]} color={coral}/>
    </group>
    {[-1,1].map((s,i)=>{
      const tap=.065*wave(f+i*5,11)*typing;
      const shoulder: V=[s*.46,1.28,s<0?.27+.03*typing:-.10];
      const home: V=[hands[i][0]-rx,hands[i][1]-ry+tap,hands[i][2]];
      const lift: V=[s*(.83+.17*fright),1.51+.36*fright,.42];
      const mixer=(a:V,b:V,t:number):V=>a.map((v,j)=>v+(b[j]-v)*t) as V;
      let hand=mixer(home,lift,fright);
      const stick=key(f,[153,165,185,194],[0,1,1,0]);
      if(s===1) hand=mixer(hand,[token[0]-rx-.16,token[1]-ry-.10,token[2]+.12],stick);
      hand=mixer(hand,[s*(.87+.13*s*groove),1.43+s*.44*beat,.47],dancing);
      const elbow: V=[shoulder[0]*.62+hand[0]*.38+s*.29,(shoulder[1]+hand[1])/2-.20,(shoulder[2]+hand[2])/2+.18];
      // Bend around the shell and over the keys, not through the chest or keyboard.
      const atKeys=(1-fright)*(1-dancing)*(s===1?1-stick:1);
      elbow[0]-=s<0?.18*atKeys:0;
      elbow[1]+=(s<0?.12:.31)*atKeys;
      elbow[2]+=(s<0?.36:.06)*atKeys;
      return <group key={s}>
        <Ball p={shoulder} size={[.20,.20,.20]} color={mango}/><Rod a={shoulder} b={elbow} r={.103} color={teal}/><Ball p={elbow} size={[.135,.135,.135]} color={ink}/><Rod a={elbow} b={hand} r={.10} color={ivory}/>
        <Box p={hand} size={[.31,.24,.31]} color={teal} r={.115} rot={[.12,0,s*.18]}/><Ball p={[hand[0]-s*.13,hand[1]+.02,hand[2]+.061]} size={[.08,.08,.10]} color={teal}/>
      </group>;
    })}
  </group>;
}
// Each puff uses the same procedurally painted cluster, not an image asset.
function Smoke({f}: {f:number}) {
  const map=useMemo(()=>{
    const canvas=document.createElement('canvas'); canvas.width=128; canvas.height=128;
    const ctx=canvas.getContext('2d')!;
    for(const [x,y,r] of [[60,78,37],[44,60,32],[75,53,38],[76,33,22]]) {
      const g=ctx.createRadialGradient(x-4,y-4,0,x,y,r);
      g.addColorStop(0,'rgba(137,154,149,.90)');g.addColorStop(.70,'rgba(148,161,155,.82)');g.addColorStop(1,'rgba(170,178,169,0)');
      ctx.fillStyle=g; ctx.fillRect(0,0,128,128);
    }
    const tex=new CanvasTexture(canvas);tex.colorSpace=SRGBColorSpace;return tex;
  },[]);
  useEffect(()=>()=>map.dispose(),[map]);
  const origin=laptopPoint(.64,.37,-.53);
  return <>{Array.from({length:7},(_,i)=>{
    const age=f-90-i*6;if(age<0) return null;
    const t=(age%42)/42;
    const size=interpolate(t,[0,.28,1],[.15,.54,.92]);
    return <sprite key={i} scale={[size,size,1]} position={[origin[0]+.55*t+.14*wave(age+i,38),origin[1]+t*2.33,origin[2]]}>
      <spriteMaterial map={map} transparent depthWrite={false} rotation={.24*wave(age,40)} opacity={key(t,[0,.13,.55,1],[0,.9,.85,0])*key(f,[164,179],[1,0])}/>
    </sprite>;
  })}</>;
}
function Camera({f}: {f:number}) {
  const camera=useThree(state=>state.camera);
  useLayoutEffect(()=>{
    const drift=key(f,[0,89,110,165,239],[0,.48,.68,.56,.22]);
    const zoom=key(f,[0,89,104,164,190,239],[153,160,166,159,155,158]);
    const cx=-1.73, cy=1.32;
    camera.position.set(cx+1.35+drift,cy+3.65,12.4);
    camera.lookAt(cx,cy,0); camera.zoom=zoom; camera.updateProjectionMatrix();
  },[camera,f]);
  return null;
}
export function Scene({f}: {f:number}) {
  const token=tokenPath(f);
  return <>
    <Camera f={f}/><ambientLight intensity={.77}/><hemisphereLight args={['#fff5dd','#c1c8be',1.05]}/>
    <directionalLight position={[-3,7,5]} intensity={2.6} color="#fff3de"/><directionalLight position={[4,3,-4]} intensity={2.0} color="#a9f5e1"/>
    <group position={[.33,-.16,.19]} rotation={[0,-.12,0]}>
      <Box p={[0,-.15,0]} size={[4.62,.25,2.69]} color={ink} r={.12}/>
      <Box p={[0,-.015,0]} size={[4.72,.25,2.79]} color={teal} r={.12}/>
      <Box p={[0,.104,0]} size={[4.73,.14,2.80]} color="#ffde9a" r={.069}/>
      {[-1,0,1].map(i=><Box key={i} p={[1.5+i*.14,-.02,1.39]} size={[.08,.06,.022]} r={.01} color={mango}/>)}
    </group>
    <Robot f={f}/><Laptop f={f}/>
    {f>=165 && <group position={token} rotation={[0,key(f,[165,185],[.15,yaw]),key(f,[165,174,185],[-.28,.15,0])]} scale={pop(f,164,13)*1.12}><Semicolon/></group>}
    {f>=90 && f<179 && <Smoke f={f}/>}
    {f>=185 && f<201 && <group position={laptopPoint(.17,.70,-.33)} rotation={[0,yaw,0]}>{[.15,1.05,2.10].map(a=>{
      const t=key(f,[185,200],[0,1]), d=.40+.50*t, len=key(t,[0,.22,1],[.02,.22,0]);
      return <Box key={a} p={[Math.cos(a)*d,Math.sin(a)*d,.09]} size={[len+.005,.035,.035]} color={ivory} r={.01} rot={[0,0,a]}/>;
    })}</group>}
  </>;
}
