import type {CSSProperties} from 'react';
import {AbsoluteFill, spring, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {key, Scene} from './Lucu3DScene';

const navy='#173839', green='#006c64', red='#b93c33';
const mono: CSSProperties={fontFamily:'Consolas, "Courier New", monospace',fontWeight:700,letterSpacing:2.2};
const at=(left:number,top:number):CSSProperties=>({position:'absolute',left,top});
function Spark({x,y,size,color,angle=0}:{x:number;y:number;size:number;color:string;angle?:number}) {
  return <svg width={size} height={size} viewBox="0 0 60 60" style={{...at(x,y),transform:`rotate(${angle}deg)`}}><path fill={color} d="M30 0Q32 26 60 30Q34 33 30 60Q26 34 0 30Q26 27 30 0Z"/></svg>;
}
const chapters=[
  {start:0,end:90,kicker:'MULAI MENGETIK',caption:'Piko lagi asyik ngoding.',foot:'Ketik kode',accent:green},
  {start:90,end:165,kicker:'GAGAL KOMPILASI',caption:'Lho, kok laptopnya berasap?',foot:'Cari galat',accent:red},
  {start:165,end:240,kicker:'KETEMU SOLUSINYA',caption:'Nah, itu yang kurang!',foot:'Pasang solusi',accent:green},
];
function Lettering({f,idx}:{f:number;idx:number}) {
  const item=chapters[idx];
  const p=spring({frame:f-item.start,fps:30,config:{damping:17,stiffness:170},durationInFrames:15});
  const opacity=key(f-item.start,[0,5],[.35,1]);
  const italic:CSSProperties={fontFamily:'Georgia, "Times New Roman", serif',fontWeight:700,fontStyle:'italic',color:item.accent,letterSpacing:-5};
  return <div style={{...at(102,idx===0?184:239),transform:`translateY(${(1-p)*28}px)`,opacity}}>
    <div style={{display:'flex',alignItems:'center',gap:16,...mono,color:item.accent,fontSize:21}}><span style={{background:item.accent,color:'#fff8e7',borderRadius:7,padding:'7px 12px',letterSpacing:1}}>0{idx+1}</span>{item.kicker}</div>
    <div style={{marginTop:35,fontSize:idx===1?157:105,lineHeight:1.01,letterSpacing:-6.5,fontWeight:800}}>
      {idx===0 ? <>Robot kecil<br/>dan titik koma<br/><span style={italic}>yang hilang.</span></> : idx===1 ? <><span style={{color:red}}>Error!</span><div style={{fontSize:63,letterSpacing:-2.8,marginTop:19,...italic}}>Di mana salahnya?</div></> : <>Satu titik koma<br/>bisa mengubah<br/><span style={{...italic,opacity:key(f,[181,188],[0,1])}}>segalanya.</span></>}
    </div>
    <div style={{display:'flex',gap:14,alignItems:'center',marginTop:37,fontSize:31,color:'#405652',opacity:idx===2?key(f,[185,194],[0,1]):1}}><span style={{width:36,height:3,background:item.accent}}/>{item.caption}</div>
  </div>;
}
export function Lucu3D() {
  const f=useCurrentFrame(), idx=f<90?0:f<165?1:2, active=chapters[idx];
  const solved=f>=185;
  const disc=idx===1?'#f4c5a5':solved?'#b9ddc0':'#f4d891';
  return <AbsoluteFill style={{backgroundColor:'#faf4e4',color:navy,fontFamily:'Arial, Helvetica, sans-serif',overflow:'hidden'}}>
    <div style={{...at(1311,150),width:479,height:510,opacity:.42,backgroundImage:'radial-gradient(#bba77f 1.8px,transparent 2px)',backgroundSize:'17px 17px',borderRadius:'50%'}}/>
    <div style={{...at(979,163),width:675,height:675,borderRadius:'50%',backgroundColor:disc}}/>
    <div style={{...at(995,150),width:683,height:683,border:'1.8px solid #a49f7e',borderRadius:'50%'}}/>
    <div style={{...at(840,794),width:902,height:147,background:'radial-gradient(ellipse closest-side, rgba(100,84,54,.29), rgba(100,84,54,.13) 58%, transparent 99%)'}}/>
    <Spark x={997} y={229} size={48} color={green} angle={12}/><Spark x={1636} y={335} size={54} color={idx===1?red:green} angle={8}/><Spark x={1693} y={318} size={23} color={idx===1?red:green}/>
    <AbsoluteFill><ThreeCanvas width={1920} height={1080} orthographic dpr={1} frameloop="demand" gl={{antialias:true,alpha:true}} camera={{position:[0,5,12.4],zoom:153,near:.1,far:80}}><Scene f={f}/></ThreeCanvas></AbsoluteFill>
    <AbsoluteFill style={{pointerEvents:'none'}}>
      <div style={{position:'absolute',top:51,left:102,right:102,display:'flex',alignItems:'center',justifyContent:'space-between',paddingBottom:24,borderBottom:'2px solid #b4b5a0'}}>
        <div style={{display:'flex',alignItems:'center',gap:17}}><div style={{background:navy,color:'#ffe3a2',width:57,height:57,borderRadius:15,display:'grid',placeItems:'center',font:'bold 53px/45px Georgia',paddingBottom:5,boxSizing:'border-box'}}>;</div><b style={{fontSize:31,letterSpacing:-1.1}}>Bengkel Kode</b><span style={{marginLeft:8,paddingLeft:22,borderLeft:'2px solid #b4b5a0',...mono,fontSize:18,color:'#53665f'}}>CERITA LAB SMK</span></div>
        <span style={{...mono,fontSize:19}}>SERI ROBOT <span style={{color:'#849389'}}> / </span> EP. 001</span>
      </div>
      <Lettering f={f} idx={idx}/>
      <div style={{...at(1089,936),display:'flex',alignItems:'center',gap:13,...mono,fontSize:18,color:'#526963'}}><span style={{height:2,width:45,background:'#809088'}}/>FIG. 01 &nbsp;·&nbsp; PIKO / UNIT MINI</div>
      <footer style={{position:'absolute',left:102,right:102,bottom:51,display:'flex',alignItems:'center',justifyContent:'space-between',borderTop:'2px solid #b4b5a0',paddingTop:25}}>
        <div style={{display:'flex',alignItems:'center',gap:20,...mono,fontSize:19}}><span style={{color:'#586a60'}}>ALUR</span>{chapters.map((c,i)=><div key={c.start} style={{display:'flex',alignItems:'center',gap:11,color:i===idx?c.accent:'#66746c'}}><div style={{width:52,height:7,background:'#c9caba',borderRadius:9,overflow:'hidden'}}><div style={{height:'100%',width:`${key(f,[c.start,c.end-1],[0,100])}%`,background:c.accent}}/></div><span style={{letterSpacing:0}}>{c.foot}</span></div>)}</div>
        <div style={{...mono,fontSize:19,color:active.accent}}>PIKO<span style={{color:'#86978b'}}>://</span>{idx===0?'MENGETIK':idx===1?'DEBUG':solved?'BERHASIL':'MEMPERBAIKI'}</div>
      </footer>
    </AbsoluteFill>
  </AbsoluteFill>;
}
