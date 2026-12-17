'use strict';

const skins=new Map();
function facade(style){
  if(skins.has(style))return skins.get(style);
  const c=document.createElement('canvas');
  c.width=c.height=64;
  const brush=c.getContext('2d');
  function rect(x,y,w,h,color){brush.fillStyle=color;brush.fillRect(x,y,w,h)}
  const classic=style==='classic',glass=style==='glass',ramp=style==='ramp';
  const concrete=style==='concrete';
  rect(0,0,64,64,concrete?'#c5b9a2':glass?'#8faebd':ramp?'#abab9c':classic?'#aa5740':'#ae6651');
  const rand=fieldRandom(style.charCodeAt(1)*873);
  if(!(glass||ramp||concrete)){
    rect(0,0,64,64,classic?'#ba8b70':'#b68978');
    const shades=classic?['#985039','#9b4b32','#a4553a','#a55339','#ae5f41','#96442e']:['#b76449','#ab5940','#b2644e','#b96b50','#a95943'];
    for(let y=0;y<64;y+=4)for(let x=-8+(y/4%2)*4;x<64;x+=8){
      rect(x,y,7,3,shades[Math.floor(rand()*shades.length)]);
      rect(x+1,y,5,1,'#ffe6cb1b');rect(x+Math.floor(rand()*5),y+2,2,1,'#28151922');
    }
  }else for(let y=0;y<64;y+=16)rect(0,y,64,1,'#29222139');
  if(style!=='plain'){
    const w=glass?60:ramp?59:concrete?36:classic?27:33,x=(64-w)/2;
    const y=glass?4:ramp?16:classic?12:10,h=glass?56:ramp?25:40;
    rect(x-2,y-2,w+4,h+4,'#3729266b');
    if(classic){rect(x-3,y-4,w+6,5,'#e6d5b3');rect(x-4,y+h,w+8,4,'#ccb997')}
    rect(x,y,w,h,ramp?'#38414a':glass?'#608ba1':'#334a5b');
    if(!ramp){
      rect(x+2,y+2,w-4,h*.45,glass?'#84b0c3':'#58748a');
      rect(x+w*.5-1,y,2,h,'#253441');
      rect(x,y+h*.45,w,2,'#28374c');rect(x,y,w,3,'#20253353');
      rect(x+2,y+4,w*.25,h-6,'#e4f8ff15');
      for(let i=0;i<Math.floor(w*.38);i++){
        rect(Math.ceil(x)+3+i,y+Math.floor(w*.38)-i+5,1,2,'#c2ecff31');
        rect(Math.ceil(x)+4+i,y+Math.floor(w*.38)-i+8,1,1,'#c2ecff4e');
      }
    }
    if(concrete)rect(0,0,64,6,'#dfd1b5');
  }
  if(style==='precast'){
    rect(0,0,64,64,'#c4baa6');rect(0,0,64,1,'#a29886');
    rect(0,12,64,33,'#293741');rect(0,14,64,27,'#435978');
    rect(0,14,64,9,'#596e90');rect(0,45,64,2,'#a99e8a');
    for(let i=0;i<64;i+=16)rect(i,12,1,33,'#29323c');
  }
  if(style==='piers'){
    rect(0,0,64,64,'#c4baa6');rect(0,0,64,1,'#b9ad96');
    for(let j=0;j<64;j+=13)rect(j,0,1,64,'#bcaf99');
  }
  const tile=new THREE.CanvasTexture(c);
  tile.colorSpace=THREE.SRGBColorSpace;
  tile.wrapS=tile.wrapT=THREE.RepeatWrapping;
  tile.magFilter=THREE.NearestFilter;tile.anisotropy=4;
  const mat=new THREE.MeshLambertMaterial({map:tile,vertexColors:true,side:THREE.DoubleSide});
  skins.set(style,mat);return mat;
}
const roofMaterial=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,map:surface('concrete')});
function masonry(tile,group){
  const sets=new Map();
  function batch(name){
    if(!sets.has(name))sets.set(name,{v:[],uv:[],tri:[],c:[]});
    return sets.get(name);
  }
  for(const b of tile.buildings){
    if(isHarvardTower(b)||b.id==='01-204'||b.id==='01-002')continue;
    if(drawShell7(b,batch))continue;
    const height=b.h;
    const y0=baseOf(b),y=y0+height;
    const link=b.id==='01-212'||b.id==='01-158A';
    const sill=link?y0+6.35:y0-10;
    const walls=batch(link?'glass':isPrecast(b)?'precast':b.style);
    const roof=batch('roof');
    const scale=b.style==='classic'?4.65:b.style==='city'?3.3:4;
    const floors=b.id==='01-147'?6:Math.max(1,Math.round(height/scale));
    const hue=new THREE.Color(0xfffefa);
    const roofTint=new THREE.Color(b.style==='classic'?0x716661:0x9f9d98);
    const loops=[];
    for(const r of b.rings){
      const polygon=[];
      for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
        const ax=r[j],az=r[j+1],bx=r[i],bz=r[i+1];
        polygon.push(new THREE.Vector2(bx,bz));
        const w=Math.hypot(bx-ax,bz-az),side=isPrecast(b)&&w<5.6?batch('piers'):walls,n=side.v.length/3;
        if(w<.02)continue;
        const columns=Math.max(1,Math.round(w/3.65));
        side.v.push(ax,sill,az,bx,sill,bz,bx,y,bz,ax,y,az);
        if(link){
          side.uv.push(0,0,columns,0,columns,1,0,1);
          rotatedBox((ax+bx)/2,sill-.43,(az+bz)/2,w+.1,.76,.5,0xafa089,'stone',-Math.atan2(bz-az,bx-ax));
        }else side.uv.push(0,-10*floors/height,columns,-10*floors/height,columns,floors,0,floors);
        side.tri.push(n,n+1,n+2,n,n+2,n+3);
        for(let k=0;k<4;k++)side.c.push(hue.r,hue.g,hue.b);
      }
      loops.push(polygon);
    }
    if(link){
      const underside=THREE.ShapeUtils.triangulateShape(loops[0],loops.slice(1)),offset=roof.v.length/3;
      for(const ring of loops)for(const p of ring){
        roof.v.push(p.x,sill-.27,p.y);roof.uv.push(p.x/6,p.y/6);roof.c.push(.34,.33,.31);
      }
      for(const [a,c,d] of underside)roof.tri.push(offset+a,offset+c,offset+d);
    }
    const index=roof.v.length/3;
    const faces=THREE.ShapeUtils.triangulateShape(loops[0],loops.slice(1));
    for(const ring of loops)for(const p of ring){
      roof.v.push(p.x,y,p.y);roof.uv.push(p.x/6,p.y/6);roof.c.push(roofTint.r,roofTint.g,roofTint.b);
    }
    for(const [a,c,d] of faces)roof.tri.push(index+a,index+d,index+c);
    if(b.id&&b.style!=='plain'&&height>8){
      const trim=b.style==='classic'?0xead6b6:0xc8c4b7;
      const loop=b.rings[0];
      for(let i=0,j=loop.length-2;i<loop.length;j=i,i+=2){
        const x=loop[i],z=loop[i+1],dx=loop[j]-x,dz=loop[j+1]-z;
        const w=Math.hypot(dx,dz);
        if(w<3)continue;
        const a=-Math.atan2(dz,dx);
        rotatedBox(x+dx/2,y-.52,z+dz/2,w+.1,.64,.58,trim,'stone',a);
        if(b.style==='classic')rotatedBox(x+dx/2,y0+.24,z+dz/2,w+.08,.97,.39,0xc8b291,'stone',a);
      }
    }
  }
  if(Object.keys(buckets).length)group.add(finishMeshes());
  for(const [type,b] of sets){
    const geo=new THREE.BufferGeometry();
    for(const [name,data] of [['position',b.v],['uv',b.uv],['color',b.c]]){
      if(data.length)geo.setAttribute(name,new THREE.Float32BufferAttribute(data,name==='uv'?2:3));
    }
    geo.setIndex(b.tri);geo.computeVertexNormals();
    const mesh=new THREE.Mesh(geo,type==='roof'?roofMaterial:type.startsWith('@')?finish7(type.slice(1)):facade(type));
    mesh.receiveShadow=mesh.castShadow=true;
    group.add(mesh);
  }
}
function baseOf(b){
  if(b.id==='01-053')return 1.2;
  if(b.id==='01-196')return -5.9;
  if(b.id==='01-064')return ground(2,380);
  if(b.id==='02-322')return ground(3944,-823);
  if(b.id==='01-172')return ground(-130,370);
  return ground(b.x,b.z);
}
const drawn=new Set();
let lastTile='';
function updateTiles(x,z,overhead,zoom){
  const i=Math.floor(x/tileSize),j=Math.floor(z/tileSize);
  const radius=overhead?Math.min(6,Math.ceil(zoom/180)+2):(x< -155&&x> -900&&z<700&&z> -580?3:2);
  const key=[i,j,radius,overhead].join(',');
  if(key===lastTile)return;
  lastTile=key;
  const visible=new Set();
  for(let di=-radius;di<=radius;di++)for(let dj=-radius;dj<=radius;dj++){
    const tile=tileAt(i+di,j+dj);
    visible.add(tile);
    const quality=Math.abs(di)<=1&&Math.abs(dj)<=1?3:1;
    if(!tile.group){
      tile.group=new THREE.Group();scene.add(tile.group);
      masonry(tile,tile.group);renderRoadFurniture(tile,tile.group);
      drawn.add(tile);
    }
    const detail=quality>=3;
    if(!tile.grove||detail!==tile.detailed){
      if(tile.grove){
        tile.grove.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
        tile.group.remove(tile.grove);
      }
      tile.grove=new THREE.Group();tile.group.add(tile.grove);tile.detailed=detail;
      plantTrees(tile,tile.grove,detail);
      if(detail){raisedFacades(tile,tile.grove);renderFacilities7(tile,tile.grove)}
    }
    if(!tile.terrain||tile.quality<quality){
      if(tile.terrain){
        tile.terrain.geometry.dispose();tile.terrain.material.map.dispose();tile.terrain.material.dispose();
        tile.group.remove(tile.terrain);
      }
      tile.terrain=landMesh(tile,quality);tile.quality=quality;tile.group.add(tile.terrain);

    }
  }
  for(const tile of drawn){
    if(visible.has(tile))continue;
    tile.terrain.material.map.dispose();tile.terrain.material.dispose();
    tile.group.traverse(o=>{
      if(o.isInstancedMesh)o.dispose();
      else if(o.geometry)o.geometry.dispose();
    });
    scene.remove(tile.group);
    tile.group=tile.terrain=tile.grove=null;drawn.delete(tile);
  }
  renderer.shadowMap.needsUpdate=true;
}

