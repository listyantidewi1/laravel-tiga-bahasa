import * as T from 'three';
import {Batch,random,clamp,unlit,decal} from './geometry.js';
import {lightCars} from './models.js';

export function environment(scene,renderer) {
  scene.fog=new T.Fog(0xffebcc,55,214);
  const hemi=new T.HemisphereLight(0xfff9ed,0xb9bccf,1.94);
  const sun=new T.DirectionalLight(0xffebc5,2.14);
  scene.add(hemi,sun,sun.target);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-58,right:58,top:58,bottom:-58,near:1,far:250});
  sun.shadow.mapSize.set(2048,2048); sun.shadow.normalBias=.041; sun.shadow.bias=-.00017;
  // Only static scenery casts into the cached sun map. Movers have contact shadows.
  sun.shadow.autoUpdate=false;
  sun.target.position.x=Infinity;
  const skyMat=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{top:{value:new T.Color()},horizon:{value:scene.fog.color},night:{value:0}},
    vertexShader:`varying vec3 ray;
      void main(){ ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform vec3 top,horizon; uniform float night; varying vec3 ray;
      void main(){ vec3 d=normalize(ray);
        vec3 color=mix(horizon,top,pow(smoothstep(0.,.59,d.y),.44));
        float glow=max(dot(d,normalize(vec3(.38,.26,-1.))),0.);
        color+=vec3(1.,.78,.43)*(pow(glow,32.)*.49+step(.9987,glow)*1.6)*(1.-night);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`
  });
  const sky=new T.Mesh(new T.SphereGeometry(349,32,16),skyMat);
  sky.renderOrder=-2; scene.add(sky);
  const rng=random(957);
  const hills=new Batch();
  for(let i=0;i<49;i++) {
    const a=i*2.4,h=rng()*47+13;
    hills.tube(0x5a95a0,206*Math.sin(a),h/2-4,206*Math.cos(a),7,45,h,7);
  }
  hills.mesh(scene,undefined,false);
  const water=new T.MeshLambertMaterial({color:0x219dab});
  decal(scene,water,0,-.51,0,650,650);
  const day=new T.Color(0x47b6ee), dusk=new T.Color(0xcd80ad), dark=new T.Color(0x0b133b);
  const blue=new T.Color(0xbde6f3), pink=new T.Color(0xffae7c), nightFog=new T.Color(0x273765);
  const shade=new T.Color(0x889bea),white=new T.Color(0xfff9ef),gold=new T.Color(0xffc78d);
  return (time,p,camera)=>{
    const elevation=Math.cos((time-4)*Math.PI/30);
    const night=1-T.MathUtils.smoothstep(elevation,-.49,.19);
    const sunset=Math.max(0,1-Math.abs(elevation-.15)*2.43);
    scene.fog.color.copy(blue).lerp(pink,sunset).lerp(nightFog,night);
    skyMat.uniforms.top.value.copy(day).lerp(dusk,sunset).lerp(dark,night);
    skyMat.uniforms.night.value=night;
    sky.position.copy(camera.position);
    hemi.color.copy(white).lerp(shade,night); hemi.intensity=1.753-night*.96;
    sun.color.copy(white).lerp(gold,.24+sunset*.76).lerp(shade,night);
    sun.intensity=2.18-1.82*night;
    if(Math.hypot(sun.target.position.x-p.x,sun.target.position.z-p.z)>21) {
      sun.target.position.set(p.x,0,p.z);
      sun.position.set(p.x+52,93,p.z+34);
      sun.shadow.needsUpdate=true;
    }
    lightCars(night);
    return night;
  };
}
