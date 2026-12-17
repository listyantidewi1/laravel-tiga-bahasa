import * as T from 'three';
import {Batch, shadow, unlit, gradient, decal} from './geometry.js';

const ink = 0x141c2e, rubber = 0x181b25, glass = 0x233952, white = 0xfff6df;
const skins = [0xc17b52,0x8d4f39,0xe9a677,0xa66344,0xf4bd8b];
const clothes = [0xe65841,0x326ec3,0xffbe34,0x00a888,0x924ca7,0xf9ecd6];

export function person(scene,i,hero=false) {
  const group = new T.Group(), body = new T.Group();
  scene.add(group); group.add(body);
  shadow(group,1.36,.94);
  const b = new Batch();
  const skin = skins[i%5], jacket = hero ? 0x0ba598 : clothes[i%6], pants = hero ? ink : [ink,0x395675,0x60443d][i%3];
  b.bevel(jacket,0,1.12,0,.48,.61,.32,.584,.37);
  b.box(pants,0,.84,0,.455,.15,.3);
  b.box(skin,0,1.48,0,.205,.15,.19);
  b.bevel(skin,0,1.665,-.012,.326,.367,.322,.404,.377);
  if(!hero) b.box(0x30212a,0,1.839,0,.424,.172,.394);
  b.box(0x30212a,0,1.733,.136,.401,hero?.132:.18,.137);
  for(const s of [-1,1]) {
    b.box(ink,s*.089,1.686,-.192,.039,.043,.016);
    b.box(skin,s*.195,1.644,0,.048,.095,.077);
  }
  if(hero) {
    // Courier's cap, padded collar, cross-body harness and insulated pack.
    b.tube(0xff5022,0,1.884,0,.212,.288,.196,12);
    b.box(0xfc4214,0,1.8,-.206,.449,.045,.342,.08);
    b.tube(0x9e2e22,0,1.986,0,.032,.045,.023,8);
    b.box(ink,0,1.828,.265,.186,.068,.022);
    b.box(white,0,1.829,.282,.074,.028,.014);
    b.tube(0x086661,0,1.405,0,.264,.28,.152,10);
    b.box(white,0,1.12,-.178,.042,.56,.03);
    b.box(0x07535d,0,.872,0,.514,.108,.354);
    for(const s of [-1,1]) {
      b.box(ink,s*.192,1.253,.018,.077,.384,.397);
      b.box(0x394155,s*.223,1.13,.233,.065,.47,.2);
    }
    b.box(ink,0,1.143,.268,.488,.532,.224);
    b.bevel(0xff8b19,0,1.139,.295,.45,.474,.24,.451,.212);
    b.box(0xffbc27,0,1.302,.357,.485,.152,.15);
    b.box(ink,0,1.224,.425,.467,.036,.02);
    b.box(ink,0,1.222,.439,.079,.085,.021);
    b.box(0xffbb2d,0,1.048,.41,.39,.191,.047);
    for(const x of [-.07,.005,.08]) b.box(ink,x,1.05,.436,.047,.096,.01,0,0,-.43);
  } else if(i%3===1) b.box(0x422b28,0,1.62,.154,.42,.458,.18);
  b.mesh(body,undefined,false);
  const legs=[], arms=[];
  for(const s of [-1,1]) {
    const leg=new Batch();
    leg.bevel(pants,0,-.361,0,.167,.72,.188,.216,.254);
    leg.box(white,0,-.741,0,.155,.089,.174);
    leg.box(hero ? 0xee5426 : ink,0,-.796,-.044,.187,.11,.299);
    leg.box(white,0,-.85,-.046,.199,.049,.312);
    const l=leg.mesh(body,undefined,false);
    l.position.set(s*.126,.876,0); legs.push(l);
    const arm=new Batch();
    arm.bevel(jacket,s*.012,-.137,0,.167,.39,.211,.191,.233);
    if(hero) {
      arm.box(white,s*.011,-.138,0,.194,.063,.249);
      arm.box(0x07535d,s*.011,-.317,0,.173,.083,.223);
    }
    arm.box(skin,s*.015,-.432,-.043,.14,.248,.154,.32);
    arm.box(hero ? ink : skin,s*.015,-.568,-.086,.146,.152,.172,.22);
    const a=arm.mesh(body,undefined,false);
    a.position.set(s*.348,1.363,0); arms.push(a);
  }
  if(!hero) group.scale.setScalar(.87+(i%5)*.031);
  let phase=0;
  return {group,animate(speed,dt,time) {
    phase += dt*speed*3.45;
    const step = Math.sin(phase)*Math.min(.81,speed*.33);
    body.position.y = Math.abs(step)*.1 + .008*Math.sin(time*2.5+i);
    for(let i=0;i<2;i++) {
      legs[i].rotation.x = i ? step : -step;
      arms[i].rotation.x = .135 + (i ? -step : step)*.86;
    }
  }};
}

const beamTex = gradient([[0,'#fff8cabc'],[.52,'#ffed9a68'],[1,'#ffed9a00']]);
const beams = new T.MeshBasicMaterial({map:beamTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
const headMat = new T.MeshBasicMaterial();
export function lightCars(night) {
  beams.opacity=night*.88;
  headMat.color.set(0xc1dcea).lerp(new T.Color(0xfffac5),night);
}

export function car(scene,paint,kind='civil') {
  const group=new T.Group(); scene.add(group);
  const police = kind==='police', sport=kind==='sport';
  const b=new Batch(), headlights=new Batch(), stop=new Batch();
  const stripe=0x242837, trim=0x394051;
  shadow(group,3.68,6.42);
  b.box(rubber,0,.376,0,1.878,.285,4.222);
  b.bevel(paint,0,.59,0,2.076,.48,4.458,2.133,4.548);
  b.bevel(paint,0,.866,0,2.133,.148,4.548,2.027,4.269);
  const h=sport?.632:.78;
  b.bevel(glass,0,.938+h/2,.15,1.957,h,3.017,1.589,1.526,.158);
  b.bevel(police?ink:paint,0,.94+h,.31,1.69,.075,1.653,1.547,1.513);
  for(const s of [-1,1]) {
    b.box(ink,s*1.052,.388,0,.089,.14,2.065);
    b.box(paint,s*.885, .94+h/2,.29,.068,h,.129,0,0,s*.27);
    b.box(paint,s*.883, .94+h/2,-.9,.082,h+.394,.086,.94,0,s*.267);
    b.box(paint,s*.892,.94+h/2,1.368,.133,h+.237,.161,-.752,0,s*.26);
    b.box(0x527493,s*.904,1.18,.315,.027,.085,2.12,0,0,s*.258);
    b.box(ink,s*1.077,.774,.452,.02,.055,.306);
    b.box(ink,s*1.072,1.021,-.804,.258,.072,.121);
    b.box(paint,s*1.183,1.088,-.835,.234,.139,.225);
    b.box(glass,s*1.193,1.091,-.72,.181,.089,.012);
    if(police) b.box(ink,s*1.059,.674,0,.024,.387,1.987);
    if(sport) {
      b.box(stripe,s*.155,.949,-1.743,.201,.014,.787);
      b.box(stripe,s*.155,1.653,.31,.201,.013,1.514);
      b.box(stripe,s*.155,.95,1.883,.201,.012,.487);
      b.box(ink,s*.732,.993,2.011,.077,.207,.14);
    }
    b.box(ink,s*.737,.746,-2.273,.613,.176,.048);
    headlights.box(white,s*.737,.748,-2.302,.561,.111,.034);
    b.box(ink,s*.709,.397,2.235,.296,.126,.063);
    b.tube(0x92939c,s*.733,.37,2.288,.083,.083,.174,10,Math.PI/2);
    b.tube(rubber,s*.733,.37,2.38,.063,.063,.012,10,Math.PI/2);
    for(let k=0;k<3;k++) stop.box(white,s*(.602+.15*k),.745,2.313,.106,.168,.043);
    for(const z of [-1.454,1.427]) {
      b.tube(rubber,s*.972,.39,z,.398,.398,.345,16,0,Math.PI/2);
      b.tube(0xadb9c5,s*1.151,.39,z,.267,.267,.029,16,0,Math.PI/2);
      b.tube(trim,s*1.168,.39,z,.227,.227,.036,12,0,Math.PI/2);
      for(let k=0;k<3;k++) b.box(0xd2d9df,s*1.19,.39,z,.018,.472,.051,k*Math.PI/3);
      b.tube(ink,s*1.205,.39,z,.091,.091,.036,8,0,Math.PI/2);
    }
  }
  if(sport) b.box(stripe,0,1.109,2.022,2.15,.09,.261);
  b.box(ink,0,.545,-2.264,1.162,.232,.073);
  b.box(ink,0,.737,2.276,2.025,.271,.064);
  b.box(trim,0,.352,2.235,1.957,.139,.083);
  b.box(ink,0,.533,2.277,.51,.195,.048);
  b.box(white,0,.534,2.307,.444,.146,.018);
  for(let j=0;j<6;j++) b.box(ink,(j-2.5)*.059,.533,2.32,j%3?.041:.022,.076,.009);
  b.box(0xf2f2e1,0,.754,2.312,.186,.069,.01);
  const flash = [];
  if(police) {
    b.box(ink,0,1.849,.31,1.367,.119,.363);
    for(const s of [-1,1]) {
      const light = new T.Mesh(new T.BoxGeometry(.58,.187,.342),new T.MeshBasicMaterial());
      light.position.set(s*.336,1.987,.31); group.add(light); flash.push(light);
    }
  }
  b.mesh(group,undefined,false);
  headlights.mesh(group,headMat,false);
  const tail = new T.MeshBasicMaterial({color:0xff3633});
  stop.mesh(group,tail,false);
  const beam = decal(group,beams,0,.078,-5.316,5.189,9.5);
  return {group, update(brake,night,t) {
    beam.visible=night>.02;
    tail.color.set(brake ? 0xff8870 : (night>.34 ? 0xff3021 : 0xdc1725));
    if(police) {
      const on = Math.sin(t*17)>0;
      flash[0].material.color.set(on?0xff2617:0x6f1424);
      flash[1].material.color.set(on?0x14387c:0x479bff);
    }
  }};
}
