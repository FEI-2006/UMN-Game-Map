'use strict';
// A 4 m tile has 64 texels on each edge. Materials are painted in connected
// clusters, on a repeatable grid. Faces never consume the world-generation RNG.
function fieldRandom(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}
const surfaceCache=new Map();
function surface(kind){
  if(surfaceCache.has(kind))return surfaceCache.get(kind);
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),next=fieldRandom(32471+kind.charCodeAt(0)*109+kind.length*317);
  const I=n=>Math.floor(next()*n),choose=a=>a[I(a.length)];
  function p(x,y,w,h,v){
    g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(x,y,w,h);
  }
  function fleck(n,values,s=3,t=2){
    for(let i=0;i<n;i++){
      const x=I(64),y=I(64),v=choose(values),w=1+I(s),h=1+I(t);
      p(x,y,w,h,v);if(i%3===1)p(x+1,y-1,1+I(w),1,v);
    }
  }
  p(0,0,64,64,235);
  if(kind==='brick'||kind==='sandstone'||kind==='slate'){
    const slate=kind==='slate',sand=kind==='sandstone';
    const w=sand?16:8,h=slate?8:sand?8:4;
    p(0,0,64,64,sand?159:slate?174:188);
    for(let row=0;row<64/h;row++)for(let x=-w+row%2*w/2;x<64;x+=w){
      const v=choose([214,220,226,229,235,239,246,250]),y=row*h;
      p(x,y,w-1,h-1,v);p(x+1,y,w-2,1,Math.min(255,v+10));
      p(x+I(w-2),y+1,2,1,v-13);
      if(sand||slate)p(x+2,y+h-2,w-3,1,v-20);
      if(sand){p(x+2,y+4,4,1,v-33);p(x+4,y+5,6,1,v-18)}
    }
  }else if(kind==='leaf'||kind==='grass'){
    const grass=kind==='grass';
    p(0,0,64,64,grass?225:192);
    fleck(grass?230:222,grass?[201,219,214,236,239,248]:[143,164,178,207,222,238],4,3);
    for(let i=0;i<(grass?231:314);i++){
      const x=I(64),y=I(64),v=choose(grass?[196,216,236,249]:[166,187,207,224,247,253]);
      p(x,y,2,1,v);p(x+1,y-1,1,1,v);if(!grass)p(x-1,y+1,2,1,v-30);
    }
    if(!grass)for(let i=0;i<104;i++){const x=I(64),y=I(64);g.clearRect(x,y,1+I(2),1+I(2));if(i%4===0)g.clearRect(x+1,y+1,2,1)}
  }else if(kind==='bark'||kind==='wood'){
    p(0,0,64,64,204);
    for(let i=0;i<108;i++){
      const x=I(64),y=I(64);p(x,y,1+I(3),3+I(19),choose([137,160,185,208,230,243]));
      if(i%4===0)p(x-1,y+1,1,4,247);
    }
    if(kind==='wood')for(let i=0;i<64;i+=8){p(i,0,1,64,144);p(i+1,0,1,64,237)}
  }else if(kind==='stone'||kind==='paving'||kind==='concrete'){
    p(0,0,64,64,235);fleck(132,[209,218,226,233,238,247,251],4,2);fleck(161,[196,225,247],1,1);
    const q=kind==='stone'?16:32;
    for(let y=0;y<64;y+=q){
      p(0,y,64,1,kind==='stone'?208:191);p(0,y+1,64,1,247);
      for(let x=(y/q%2)*(kind==='stone'?16:0);x<64;x+=32){
        p(x,y,1,q,kind==='stone'?207:189);p(x+1,y+1,1,q-1,247);
      }
    }
  }else if(kind==='metal'||kind==='rubber'){
    const v=kind==='metal'?232:195;p(0,0,64,64,v);
    if(kind==='metal'){
      fleck(46,[224,233,237,245],5,1);
      for(let x=0;x<64;x+=32){
        p(x,0,1,64,190);p(x+1,0,1,64,252);
        for(let y=0;y<64;y+=16){p(x+3,y+2,1,2,167);p(x+3,y+2,1,1,248)}
      }
    }else for(let y=0;y<64;y+=4)for(let x=0;x<64;x+=4){p(x,y,3,1,145);p(x+1,y+1,2,1,235)}
  }else if(kind==='glass'||kind==='glazing'){
    p(0,0,64,64,218);
    for(let i=0;i<64;i++){
      p(i,(67-i)%64,1,3,245);p(i,(73-i)%64,1,1,251);
      if((i+3)%32>14)p(i,(96-i)%64,1,6,231);
    }
  }else if(kind==='asphalt'){
    p(0,0,64,64,224);fleck(490,[196,212,219,231,245],2,1);
    for(let j=0;j<7;j++)p(18+j*2,10+Math.floor(j*.6),3,1,189);
  }else fleck(111,[219,229,238,246],3,2);
  const tile=new THREE.CanvasTexture(c);
  tile.wrapS=tile.wrapT=THREE.RepeatWrapping;
  tile.magFilter=THREE.NearestFilter;tile.minFilter=THREE.NearestMipmapLinearFilter;
  tile.anisotropy=2;surfaceCache.set(kind,tile);return tile;
}
// Keep the same texel scale on every face even when a cuboid is instanced
// nonuniformly. Axes are local, so window frames can follow an oblique wall.
const detailedMaterials=new Map(),unitBlock5=new THREE.BoxGeometry();
function blockMaterial(kind){
  if(detailedMaterials.has(kind))return detailedMaterials.get(kind);
  const m=new THREE.MeshLambertMaterial({map:surface(kind),alphaTest:kind==='leaf'?.56:0});
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      vec3 voxP=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vec3 offset=instanceMatrix[3].xyz;
      vec3 a=voxP+floor(offset*16.)*.0625;
      vMapUv=(abs(normal.y)>.5?a.xz:abs(normal.x)>.5?a.zy:a.xy)*.25;
    `);
  };
  detailedMaterials.set(kind,m);return m;
}
class BlockBatch{
  constructor(){this.lists={}}
  add(x,y,z,w,h,d,col,kind='stone',yaw=0){
    const list=this.lists[kind]??=[];
    list.push(x,y+h/2,z,w,h,d,col,yaw);
  }
  finish(group){
    const mat=new THREE.Matrix4(),color=new THREE.Color(),scale=new THREE.Vector3();
    for(const [kind,list] of Object.entries(this.lists)){
      const mesh=new THREE.InstancedMesh(unitBlock5,blockMaterial(kind),list.length/8);
      for(let j=0;j<list.length;j+=8){
        mat.makeRotationY(list[j+7]);mat.scale(scale.set(list[j+3],list[j+4],list[j+5]));
        mat.setPosition(list[j],list[j+1],list[j+2]);mesh.setMatrixAt(j/8,mat);
        mesh.setColorAt(j/8,color.set(list[j+6]));
      }
      mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
    }
    this.lists={};
  }
}

