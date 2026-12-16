import * as T from 'three';

// A batch bakes transforms and paint into one indexed mesh. Keep moving parts separate.
const cube = new T.BoxGeometry();
const ball = new T.SphereGeometry(.5, 10, 7);
const tubes = new Map();
const paint = new T.MeshLambertMaterial({vertexColors:true});
export const unlit = new T.MeshBasicMaterial({vertexColors:true});
const v = new T.Vector3(), mat = new T.Matrix4(), nmat = new T.Matrix3();
const q = new T.Quaternion(), rot = new T.Euler(), color = new T.Color();

export class Batch {
  positions = []; normals = []; colors = []; indices = [];
  frame = new T.Matrix4();
  at(x=0,y=0,z=0,ry=0) {
    this.frame.makeRotationY(ry).setPosition(x,y,z);
    return this;
  }
  add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0) {
    const {position,normal} = g.attributes;
    const offset = this.positions.length / 3;
    mat.makeRotationFromQuaternion(q.setFromEuler(rot.set(rx,ry,rz,'YXZ')))
      .scale(v.set(w,h,d)).setPosition(x,y,z).premultiply(this.frame);
    nmat.getNormalMatrix(mat);
    color.set(c);
    for(let i=0;i<position.count;i++) {
      v.fromBufferAttribute(position,i).applyMatrix4(mat);
      this.positions.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,i).applyNormalMatrix(nmat);
      this.normals.push(v.x,v.y,v.z);
      this.colors.push(color.r,color.g,color.b);
    }
    for(const i of g.index.array) this.indices.push(offset+i);
  }
  box(...args) { this.add(cube,...args); }
  oval(...args) { this.add(ball,...args); }
  tube(c,x,y,z,top,bottom,h,sides=10,rx=0,rz=0) {
    const key = `${top/bottom}:${sides}`;
    if(!tubes.has(key)) tubes.set(key,new T.CylinderGeometry(top/bottom,1,1,sides));
    this.add(tubes.get(key),c,x,y,z,bottom,h,bottom,rx,0,rz);
  }
  // Tapered cabin, jacket, or bumper with independent roof offsets.
  bevel(c,x,y,z,w,h,d,tw,td,shift=0) {
    const geo = cube.clone(), p = geo.attributes.position;
    for(let i=0;i<p.count;i++) if(p.getY(i)>0) {
      p.setX(i,p.getX(i)*tw/w);
      p.setZ(i,(p.getZ(i)*td+shift)/d);
    }
    geo.computeVertexNormals();
    this.add(geo,c,x,y,z,w,h,d);
  }
  mesh(parent,material=paint,cast=true) {
    const g = new T.BufferGeometry();
    for(const [key,data] of [['position',this.positions],['normal',this.normals],['color',this.colors]])
      g.setAttribute(key,new T.Float32BufferAttribute(data,3));
    g.setIndex(this.indices);
    const mesh = new T.Mesh(g,material);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
}

export function canvasTexture(w,h,draw) {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d'),w,h);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export function gradient(stops) {
  return canvasTexture(128,128,c=>{
    const g = c.createRadialGradient(64,64,0,64,64,64);
    for(const [p,color] of stops) g.addColorStop(p,color);
    c.fillStyle=g; c.fillRect(0,0,128,128);
  });
}
const shade = new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:gradient([[0,'#0b1024db'],[.63,'#0b102493'],[1,'#0b102400']])});
const plane = new T.PlaneGeometry();
export function decal(parent,material,x,y,z,width,length) {
  const mesh = new T.Mesh(plane,material);
  mesh.rotation.x = -Math.PI/2;
  mesh.scale.set(width,length,1);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}
export function shadow(parent,w,d) { return decal(parent,shade,0,.045,0,w,d); }
export const clamp = T.MathUtils.clamp;
export const mix = T.MathUtils.lerp;
export const angleDiff = (from,to) => Math.atan2(Math.sin(to-from),Math.cos(to-from));
export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
export function random(seed) {
  return () => ((seed = Math.imul(1664525,seed)+1013904223 >>> 0) / 4294967296);
}
