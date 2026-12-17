'use strict';
// WGS84 azimuthal equidistant projection centered on Northrop. +X east, +Z south.
// The USGS elevation grid is spaced at 8 m and encoded in decimeters above 258 m.
// The seven outlying survey areas are distinct extracts in the same projection.
for(const field of ['buildings','trees','signs','features'])survey[field].push(...districts7[field]);
survey.features.sort((a,b)=>a[0]-b[0]);
for(const area of Object.values(facilitiesGIS7))for(const shape of area.bounds)unpack(shape);
for(const p of districtDEM7)p[5]=new Int16Array(Uint8Array.from(atob(p[5]),c=>c.charCodeAt(0)).buffer);
function district7(x,z,pad=0){
 return districts7.regions.findIndex(([a,b,r])=>Math.max(Math.abs(x-a),Math.abs(z-b))<r+pad);
}
const elevationGrid=new Int16Array(Uint8Array.from(atob(survey.dem),c=>c.charCodeAt(0)).buffer);
delete survey.dem;
const bound=(v,a,b)=>Math.max(a,Math.min(b,v));
function originalHeight(x,z){
 if(x< -1510||z>1270||z< -3030){
  const patch=districtDEM7[district7(x,z,108)];
  if(patch){
   const [x0,z0,w,h,delta,grid]=patch;
   const a=bound((x-x0)/delta,0,w-1.001),b=bound((z-z0)/delta,0,h-1.001);
   const i=Math.floor(a),j=Math.floor(b),k=j*w+i,u=a-i,v=b-j;
   return ((grid[k]*(1-u)+grid[k+1]*u)*(1-v)+(grid[k+w]*(1-u)+grid[k+1+w]*u)*v)*.1;
  }
 }
  const a=bound((x+1664)/8,0,911.999),b=bound((z+3328)/8,0,607.999);
  const i=Math.floor(a),j=Math.floor(b),p=i+j*913;
  const u=a-i,v=b-j;
  return ((elevationGrid[p]*(1-u)+elevationGrid[p+1]*u)*(1-v)+
    (elevationGrid[p+913]*(1-u)+elevationGrid[p+914]*u)*v)*.1;
}
const eastEnd={x:-159.488,z:329.187},westEnd={x:-561.39,z:430.343};
const span=Math.hypot(eastEnd.x-westEnd.x,westEnd.z-eastEnd.z);
const cosBridge=(eastEnd.x-westEnd.x)/span,sinBridge=(westEnd.z-eastEnd.z)/span;
const bridgeYaw=Math.atan2(sinBridge,cosBridge);
function bridgeAlong(x,z){return (eastEnd.x-x)*cosBridge+(z-eastEnd.z)*sinBridge}
function bridgeAcross(x,z){return (x-eastEnd.x)*sinBridge+(z-eastEnd.z)*cosBridge}
function onBridge(x,z){
  if(x> -151||x< -570)return false;
  const s=bridgeAlong(x,z);
  return s>=-1&&s<=span+1&&Math.abs(bridgeAcross(x,z))<12.15;
}
const bridgeDeck=s=>-2.65-4.15*s/span;
function ground(x,z){
  let y=originalHeight(x,z);
  // Keep graded plazas, the stadium pitch and deck abutments continuous.
  function level(cx,cz,w,d,target,fade){
    const f=bound(Math.max(Math.abs(x-cx)-w,Math.abs(z-cz)-d)/fade,0,1);
    y=target+(y-target)*f;
  }
  if(Math.abs(x)<80&&z<120&&z>-90)level(1,16,34,61,1.2,16);
  if(x>685&&x<1040&&z>-147&&z<155)level(859,-5,145,114,-5.9,24);
  if(z>255&&z<495&&x> -635&&x< -88){
    const s=bridgeAlong(x,z);
    const dist=Math.max(Math.abs(bridgeAcross(x,z))-14,Math.min(Math.abs(s),Math.abs(s-span))-6);
    const fade=bound(dist/26,0,1);
    y=bridgeDeck(bound(s,0,span))*(1-fade)+y*fade;
  }
  if(x< -570&&x> -986&&z>370&&z<560){
    // The West Bank transitway runs under a glazed skyway and past the station.
    const offset=Math.abs(z-(444.4-(x+616)*.245));
    const k=bound((23-offset)/8,0,1)*bound(Math.min(-570-x,986+x)/32,0,1);
    const center=originalHeight(x,444.4-(x+616)*.245);
    const station=bound((67-Math.abs(x+851.46))/21,0,1);
    y+=(center+(originalHeight(-851.46,502.17)-center)*station-y)*k;
  }
  if(x> -673&&x< -590&&z>445&&z<490){
    level(-635,466,14.7,7.1,-10.93,6);
  }
  if(x>218&&x<442&&Math.abs(z-311.38)<25){
    const f=bound((22-Math.abs(z-311.38))/10,0,1)*bound(Math.min(x-218,442-x)/52,0,1);
    y+=(originalHeight(339,311)-y)*f;
  }
  return mallRoadGrade(x,z,y);
}
function floorHeight(x,z,ref=Infinity){
  const over=crossingAt(x,z);
  if(over&&ref>over.y-1.4)return over.y;
  const mall=mallBridgeAt(x,z);
  if(mall&&ref>mall.y-.7)return mall.y;
  for(const [cx,cz,,,_,a] of survey.rail){
    if(Math.abs(x-cx)>45||Math.abs(z-cz)>20)continue;
    const u=(x-cx)*Math.sin(a)+(z-cz)*Math.cos(a),v=(z-cz)*Math.sin(a)-(x-cx)*Math.cos(a);
    if(Math.abs(u)<41.5&&Math.abs(v)<3.78)return Math.max(ground(x,z),ground(cx,cz)+.24);
  }
  if(x>35&&x<115&&z> -90&&z< -15){
    const u=.92193*(x-43.1)+.38735*(z+67.8),v=-.38735*(x-43.1)+.92193*(z+67.8);
    if(Math.min(Math.abs(u-18.45),Math.abs(u-53.01))<2.58&&v> -8.76&&v< -3.72)
      return Math.max(ground(x,z),ground(74.3,-47.45)-.16+1.44-.158*bound(Math.round((-v-5.45)/.348),0,9));
  }
  if(onBridge(x,z))return bridgeDeck(bridgeAlong(x,z));
  if(z>=34&&z<51.3&&Math.abs(x-1)<19)
    return 1.2+Math.min(3.36,Math.ceil((51.3-z)/.73)*.21);
  if(Math.abs(x)>31&&Math.abs(x)<43&&z>55&&z<234){
    for(const [edge,center,,columns] of entrances){
      const d=(edge-x)*Math.sign(edge);
      if(d>.01&&d<6.58&&Math.abs(z-center)<(columns===4?6.9:10.4))
        return ground(edge-Math.sign(edge)*6,center)+Math.min(10,Math.ceil((6.58-d)/.4))*.19;
    }
  }
  return ground(x,z);
}
function contains(ring,x,z){
  let inside=false;
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
    const ax=ring[i],az=ring[i+1],bx=ring[j],bz=ring[j+1];
    if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
  }
  return inside;
}
function inArea(rings,x,z){
  if(!contains(rings[0],x,z))return false;
  for(let i=1;i<rings.length;i++)if(contains(rings[i],x,z))return false;
  return true;
}
function inRiver(x,z){
  return x<700&&x>-1550&&survey.river.some(r=>inArea(r,x,z));
}
function boundsOf(path){
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for(let i=0;i<path.length;i+=2){
    x0=Math.min(x0,path[i]);x1=Math.max(x1,path[i]);
    z0=Math.min(z0,path[i+1]);z1=Math.max(z1,path[i+1]);
  }
  return [x0,z0,x1,z1];
}
function unpack(rings){for(const path of rings)for(let i=0;i<path.length;i++)path[i]/=10}
for(const r of survey.river)unpack(r);
const tiles=new Map(),tileSize=192;
function tileAt(i,j){
  const key=i*1000+j;
  if(!tiles.has(key))tiles.set(key,{x:i*tileSize,z:j*tileSize,roads:[],buildings:[],trees:[],objects:[],key});
  return tiles.get(key);
}
function tileFor(x,z){return tileAt(Math.floor(x/tileSize),Math.floor(z/tileSize))}
function eachTile([l,b,r,t],fn){
  for(let i=Math.floor(l/tileSize);i<=Math.floor(r/tileSize);i++)
    for(let j=Math.floor(b/tileSize);j<=Math.floor(t/tileSize);j++)fn(tileAt(i,j));
}
for(const entry of survey.features){
  const [kind,rings,width]=entry;
  unpack(rings);
  const [l,b,r,t]=boundsOf(rings[0]),margin=width||.4;
  eachTile([l-margin,b-margin,r+margin,t+margin],tile=>tile.roads.push(entry));
}
for(const [index,[id,name,h,style,rings]] of survey.buildings.entries()){
  unpack(rings);
  const bounds=boundsOf(rings[0]);
  const [l,b,r,t]=bounds;
  const obj={index,id,name,h,style,rings,l,b,r,t,x:(l+r)/2,z:(b+t)/2};
  attachSurvey7(obj);
  tileFor(obj.x,obj.z).buildings.push(obj);
  eachTile([l-1,b-1,r+1,t+1],tile=>tile.objects.push(obj));
}
for(const [treeIndex,[a,b,dbh,pine]] of survey.trees.entries()){
  const x=a/10,z=b/10;
  tileFor(x,z).trees.push([x,z,dbh,pine,...(treeData7[treeIndex]||[0,0,''])]);
  barrier(x,z,Math.max(.18,dbh*.0254),Math.max(.18,dbh*.0254));
}

const palette=['#8eb65b','#c5b56c','#829f51','#86b953','#45753c','#64aa4d','#80b948','#999b96','#aa926e','#528739','#cfb28b','#bdb5a4','#797a7c','#4b5558','#d9ceba','#dfceb0','#c5b495','#428fa7'];
function paintPlan(ctx,tile,scale,overview=false){
  ctx.save();
  ctx.scale(scale,scale);ctx.translate(-tile.x,-tile.z);
  ctx.fillStyle='#92b963';
  ctx.fillRect(tile.x,tile.z,tileSize,tileSize);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const item of tile.roads){
    const [type,rings,width]=item;
    const color=palette[type];
    if(!item.path){
      const p=new Path2D();
      for(const ring of rings){
        p.moveTo(ring[0],ring[1]);
        for(let i=2;i<ring.length;i+=2)p.lineTo(ring[i],ring[i+1]);
        if(!width)p.closePath();
      }
      item.path=p;
    }
    if(width){
      ctx.lineWidth=width;ctx.strokeStyle=color;
      ctx.stroke(item.path);
      if(type===13){ctx.strokeStyle='#a79c87';ctx.lineWidth=.9;ctx.stroke(item.path)}
    }else{
      ctx.fillStyle=color;ctx.fill(item.path,'evenodd');
    }
  }
  paintRoadFurniture(ctx,tile,overview);
  if(overview){
    for(const b of tile.objects){
      ctx.fillStyle=b.id===activeStop?.buildingId?'#efb445':b.id==='01-136'?'#78a566':b.id?'#ab6950':'#b3ada2';
      ctx.strokeStyle=b.id?'#7f4b39':'#938e87';
      ctx.lineWidth=.65;
      ctx.beginPath();
      for(const r of b.rings){
        ctx.moveTo(r[0],r[1]);
        for(let i=2;i<r.length;i+=2)ctx.lineTo(r[i],r[i+1]);
        ctx.closePath();
      }
      ctx.fill('evenodd');ctx.stroke();
    }
  }
  ctx.restore();
}
function landMesh(tile,quality){
  const image=document.createElement('canvas');
  image.width=image.height=tileSize*quality;
  const ctx=image.getContext('2d',{alpha:false});
  paintPlan(ctx,tile,quality);
  const tex=new THREE.CanvasTexture(image);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestMipmapLinearFilter;tex.anisotropy=2;
  const n=quality===3?96:48;
  const geometry=new THREE.PlaneGeometry(tileSize,tileSize,n,n);
  geometry.rotateX(-Math.PI/2);
  geometry.translate(tile.x+tileSize/2,0,tile.z+tileSize/2);
  const pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),y=ground(x,z);
    pos.setY(i,y< -31&&inRiver(x,z)?Math.min(-35.61,y-.25):y-.04);
  }
  geometry.computeVertexNormals();
  const mat=new THREE.MeshLambertMaterial({map:tex});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.lawnTile={value:surface('grass')};
    shader.uniforms.walkTile={value:surface('paving')};
    shader.uniforms.streetTile={value:surface('asphalt')};
    shader.fragmentShader='uniform sampler2D lawnTile, walkTile, streetTile;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 uv4=vMapUv*48.;
      vec3 src=diffuseColor.rgb;
      float turf=step(src.r*1.37,src.g)*step(src.b*1.43,src.g);
      float paving=step(src.b*1.08,src.r)*step(.37,src.g)*(1.-turf);
      float asphalt=(1.-turf)*(1.-paving)*step(max(src.g,src.b),.42);
      float lawn=texture2D(lawnTile,uv4).r;
      float joint=texture2D(walkTile,uv4).r;
      float grain=texture2D(streetTile,uv4).r;
      vec2 plot=floor(vMapUv*96.);
      float tileLight=fract(52.982*fract(dot(plot,vec2(.06711,.00584))));
      float group=texture2D(lawnTile,uv4*.25).r;
      vec3 cGrass=src*vec3(.916,1.018,.862)*(.84+.47*(lawn-.56)+.23*(group-.57));
      vec3 cPave=src*vec3(.992,1.,1.025)*(.948+.73*(joint-.78)+.105*(tileLight-.5));
      vec3 cRoad=src*(.886+.49*(grain-.75));
      diffuseColor.rgb=mix(mix(mix(src,cGrass,turf),cPave,paving),cRoad,asphalt);
    `);
  };
  const mesh=new THREE.Mesh(geometry,mat);mesh.receiveShadow=true;
  return mesh;
}

