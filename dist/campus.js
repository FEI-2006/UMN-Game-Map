'use strict';
const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(54,1,.105,2100);
const renderer = new THREE.WebGLRenderer({canvas:$('view'),antialias:true,alpha:false});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
scene.fog = new THREE.FogExp2(0xc1e3f6,.0055);
scene.background = new THREE.Color(0x8ecff9);
const sky = new THREE.Mesh(new THREE.SphereGeometry(1880,32,24), new THREE.ShaderMaterial({
  side:THREE.BackSide,depthWrite:false,uniforms:{greyDay:{value:0}},
  vertexShader:`varying vec3 dir;
    void main(){ dir=position; gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader:`varying vec3 dir; uniform float greyDay;
    void main(){
      vec3 d=normalize(dir);
      float h=pow(max(0.,d.y),.65);
      vec3 c=mix(vec3(.82,.932,1.),vec3(.125,.51,.94),min(1.,h*1.35));
      float glow=max(0.,dot(d,normalize(vec3(-.75,.68,.52))));
      c+=vec3(.22,.15,.06)*pow(glow,12.);
      c=mix(c,mix(vec3(.84,.85,.865),vec3(.642,.646,.663),h),greyDay);
      gl_FragColor=vec4(c,1.);
    }`
}));
sky.renderOrder=-2;
scene.add(sky);
const sun=new THREE.DirectionalLight(0xffefd3,2.37);
sun.position.set(-53,90,85);
sun.target.position.set(0,0,39);
sun.castShadow=true;
const extent=98;
Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.5,far:243});
sun.shadow.mapSize.set(3072,3072);
sun.shadow.normalBias=.045;
sun.shadow.bias=-.00022;
const hemi6=new THREE.HemisphereLight(0xe4efff,0xe8c7b0,1.64);
scene.add(sun,sun.target,hemi6);
let seed=1862;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick = values => values[Math.floor(random()*values.length)];
const sides=[-1,1];
const solids=[];
function barrier(x,z,width,depth){solids.push([x-width/2,x+width/2,z-depth/2,z+depth/2])}

const buckets={};
const materials=new Map();

const cubeGeo=new THREE.BoxGeometry();
const points=cubeGeo.attributes.position.array;
const normals=cubeGeo.attributes.normal.array;
const tint=new THREE.Color();
let baseY=0;
// Cuboids use the center in plan and the bottom edge vertically.
function box(x,y,z,w,h,d,color,kind='solid'){
  rotatedBox(x,y,z,w,h,d,color,kind,0);
}
function rotatedBox(x,y,z,w,h,d,color,kind='solid',yaw=0){
  const cs=Math.cos(yaw),sn=Math.sin(yaw);
  y+=baseY;
  const b=buckets[kind]??={p:[],c:[],n:[],uv:[],index:[]};
  const first=b.p.length/3;
  const tileSize=4;
  tint.set(color);
  for(let i=0;i<points.length;i+=3){
    const px=x+w*points[i]*cs+d*points[i+2]*sn,py=y+h*(points[i+1]+.5),pz=z+d*points[i+2]*cs-w*points[i]*sn;
    b.p.push(px,py,pz);
    b.c.push(tint.r,tint.g,tint.b);
    b.n.push(normals[i]*cs+normals[i+2]*sn,normals[i+1],normals[i+2]*cs-normals[i]*sn);
    const u=x*cs-z*sn+w*points[i],v=z*cs+x*sn+d*points[i+2];
    b.uv.push((normals[i]?v:u)/tileSize,(normals[i+1]?v:py)/tileSize);
  }
  for(const index of cubeGeo.index.array)b.index.push(first+index);
}
function finishMeshes(){
  const group=new THREE.Group();
  for(const [kind,b] of Object.entries(buckets)){
    const geo=new THREE.BufferGeometry();
    for(const [name,arr] of [['position',b.p],['normal',b.n],['color',b.c],['uv',b.uv]])
      geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,name==='uv'?2:3));
    geo.setIndex(b.index);
    const bright=kind==='cloud'||kind==='lit';
    if(!materials.has(kind)){
      const options={vertexColors:true};
      if(kind==='glazing')Object.assign(options,{map:surface('glazing'),transparent:true,opacity:.33,depthWrite:false});
      if(kind==='leaf')options.alphaTest=.54;
      if(!['solid','cloud','lit','glazing'].includes(kind))options.map=surface(kind);
      const material=bright ? new THREE.MeshBasicMaterial({...options,fog:false}) : new THREE.MeshLambertMaterial(options);
      materials.set(kind,material);
    }
    const mesh=new THREE.Mesh(geo,materials.get(kind));
    mesh.castShadow=mesh.receiveShadow=!bright&&kind!=='glazing';
    group.add(mesh);
    delete buckets[kind];
  }
  scene.add(group);

  return group;
}
const limestone=0xead9b5,cream=0xffefcf,ledge=0xcabb9e,foot=0xb7aa98;
const brick=0xb25238,red=0x8c3c2c,maroon=0x841432,gold=0xffc52f,iron=0x293437;
const stone=(x,y,z,w,h,d,color=limestone)=>box(x,y,z,w,h,d,color,'stone');
const wall=(x,y,z,w,h,d,color=brick)=>box(x,y,z,w,h,d,color,'brick');
function windowBay(x,y,z,w,h,door=false){
  stone(x,y-.14,z,w+.44,.22,.43);
  stone(x,y+h,z,w+.45,.25,.43);
  box(x,y,z,w,h,.3,door?0x442725:0x303d46);
  const glass=door?0x355062:pick([0x446479,0x58798b,0x3a5869,0x36546a]);
  for(const side of sides){
    box(x+side*(w/4-.04),y+(door?.56:.15),z+.16,w*.43,h-(door?.73:.3),.065,glass);
    box(x+side*(w/2+.05),y,z,.14,h,.33,ledge);
    if(door)box(x+side*.13,y+1.1,z+.24,.055,.36,.07,gold);
  }
  for(let i=1;i<3;i++)box(x,y+i*h/3,z+.21,w,.085,.075,0x2a363e);
}
function column(x,y,z,h,w){
  // A square plinth supports stepped drums and raised flutes on all four sides.
  // Two nested octagonal scrolls form each capital.
  stone(x,y,z,w*1.52,.285,w*1.52,0xb9a486);
  stone(x,y+.285,z,w*1.389,.195,w*1.389,cream);
  const drum=(bottom,H,W,tint)=>{
    stone(x,y+bottom,z,W,H,W*.5625,tint);
    stone(x,y+bottom+.006,z,W*.5625,H-.012,W,tint);
    stone(x,y+bottom+.013,z,W*.8125,H-.026,W*.8125,tint);
  };
  drum(.48,.145,1.29*w,ledge);drum(.625,.106,1.27*w,cream);
  drum(.731,.151,1.086*w,limestone);
  drum(.882,h-1.918,w,0xcdbd9f);
  for(const side of sides){
    for(let j=-2;j<=2;j++){
      const d=w*j*.168,off=side*w*(Math.abs(j)===2?.419:.51);
      stone(x+d,y+.91,z+off,w*.103,h-2.02,w*.122,cream);
      stone(x+off,y+.91,z+d,w*.122,h-2.02,w*.103,cream);
    }
    for(const end of sides){
      const a=w*.308*side,b=w*.337*end;
      stone(x+a,y+.92,z+b,w*.142,h-2.03,w*.142,0xe4d5bb);
    }
  }
  drum(h-1.09,.174,w*1.152,cream);drum(h-.916,.163,w*1.196,ledge);
  stone(x,y+h-.754,z,w*1.36,.378,w*1.35,0xe9d7b3);
  for(let a=0;a<4;a++){
    const s=Math.sin(a*Math.PI/2),c=Math.cos(a*Math.PI/2);
    for(const dir of sides){
      const X=x+dir*c*w*.529,Z=z-dir*s*w*.529;
      const volute=(u,v,width,height,d,tint)=>rotatedBox(X+u*c+s*d,y+h+v,Z-u*s+c*d,width,height,.099,tint,'stone',a*Math.PI/2);
      volute(0,-.892,.496,.533,.684*w,0xad977d);
      volute(0,-.833,.62,.41,.688*w,0xe8d8bd);
      volute(0,-.937,.365,.618,.69*w,0xe8d8bd);
      volute(0,-.796,.32,.328,.713*w,0xb5a183);
      volute(0,-.724,.162,.173,.731*w,cream);
    }
  }
  stone(x,y+h-.376,z,w*1.45,.178,w*1.45,ledge);
  stone(x,y+h-.198,z,w*1.535,.198,w*1.535,cream);
}

const clouds=new THREE.Group();
