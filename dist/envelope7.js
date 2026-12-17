'use strict';
// Each code pairs a photo-derived finish with a fenestration family.
// The measured outline remains continuous. Bays are a graphic approximation.
const cladding7={
 d:0x884539,r:0xa65c44,k:0x895543,o:0xb77854,b:0xc6a17d,
 s:0xc8b9a0,c:0xb9b4a8,a:0xa5afb0,w:0xe0dfd5,g:0x597886,
 p:0xcbb696,j:0xb4a28f,t:0xc7b79e,l:0xc6c5b8,m:0x774331,bell:0x694837,
 z:0x56565a
};
// Bay spacing, width in a 96-pixel repeat, top offset, opening height, lights.
const bays7={
 x:[4,0,0,0,0],t:[3.19,38,17,59,2],p:[4.15,59,16,56,3],
 q:[3.66,46,24,43,2],n:[2.28,27,19,57,1],h:[4.43,96,24,39,4],
 e:[6.3,91,15,48,0],v:[3.42,52,4,84,2],f:[2.71,93,2,92,2],
 i:[6.9,34,24,25,2],g:[2.05,94,1,93,2],u:[5.61,38,19,44,2]
};
const custom7=new Set(['01-053','01-196','01-172','01-002','01-064','02-322','01-204','01-158A','01-212']);
function finish7(code){
 const name='@'+code;
 if(skins.has(name))return skins.get(name);
 const [m,f]=code, [,w,top,h,lights]=bays7[f],tone=cladding7[m];
 const c=document.createElement('canvas');c.width=c.height=96;
 const p=c.getContext('2d'),rand=fieldRandom(432+m.charCodeAt(0)*75);
 function ink(value,delta=0){
  const a=[16,8,0].map(k=>Math.max(0,Math.min(255,Math.floor((value>>k&255)+delta))));
  return 'rgb('+a.join(',')+')';
 }
 function rect(x,y,width,height,color){p.fillStyle=color;p.fillRect(Math.round(x),Math.round(y),Math.round(width),Math.round(height))}
 const brick='drkob'.includes(m),base=ink(tone);
 rect(0,0,96,96,base);
 if(brick){
  rect(0,0,96,96,ink(tone,24));
  for(let j=0;j<24;j++)for(let i=-1;i<12;i++){
   const x=i*8+4*(j%2),y=j*4;
   rect(x,y,8,3,ink(tone,rand()*22-13));
   rect(x,y,1,3,'#edd5bb3b');rect(x+1,y,6,1,'#ffffff0d');
   rect(x+Math.floor(rand()*7),y+2,2,1,'#40262320');
  }
 }else if('awzm'.includes(m)){
  for(let x=0;x<96;x+=m==='m'?6:4){
   rect(x,0,1,96,ink(tone,-17));rect(x+1,0,1,96,ink(tone,11));
  }
  if(m==='m')for(let j of [12,55,88])rect(0,j,96,2,'#20181a55');
 }else if('lptj'.includes(m)){
  for(let y=0;y<96;y+=m==='t'?48:6){
   rect(0,y,96,1,ink(tone,-24));rect(0,y+1,96,1,ink(tone,9));
  }
  for(let x=0;x<96;x+=m==='t'?24:96)rect(x,0,1,96,ink(tone,-23));
 }else{
  const unit=m==='s'?12:48;
  for(let y=0;y<96;y+=unit){
   rect(0,y,96,1,ink(tone,-18));
   for(let j=0;j<96;j+=unit*2)rect(j+(y/unit%2)*unit,y,1,unit,ink(tone,-16));
  }
  for(let i=0;i<140;i++)rect(rand()*96,rand()*96,2,1,ink(tone,rand()*18-10));
 }
 if(f==='v'){rect(0,0,4,96,ink(tone,14));rect(4,0,2,96,ink(tone,-24))}
 if(w){
  const x=(96-w)/2,ext=f==='g',ribbon=f==='h',steel=ext?'#e1e5dc':f==='f'?'#506271':'#353738';
  const win=ext?'#aac0c2':m==='g'?'#466d80':f==='u'?'#393b3d':'#324653';
  rect(x-2,top-2,w+4,h+4,ink(tone,-42));
  const arch=f==='t',stone='pt'.includes(f);
  if(stone){
   rect(x-4,top-3,w+8,4,'#c8b795');rect(x-3,top+h,w+6,3,'#c6b99f');
  }
  rect(x,top,w,h,f==='e'?'#272c30':win);
  if(f!=='e'){
   rect(x+2,top+2,w-4,h*.42,ext?'#c5d3d2':f==='f'?'#7799a7':f==='u'?'#535553':'#546873');
   rect(x+2,top+3,w-4,3,'#1522363c');
   for(let v=0;v<lights;v++){
    const u=x+v*w/lights;
    rect(u,top,ext||ribbon?1:2,h,steel);
    rect(u+3,top+5,Math.max(2,w/lights*.27),h-9,'#e8f3fa15');
   }
   if(!ribbon&&f!=='i')rect(x,top+Math.round(h*(f==='v'?.65:.46)),w,2,steel);
   if(f==='v'||ext)rect(x,top+Math.round(h*.23),w,2,steel);
   if(arch)rect(x,top+h*.22,w,2,steel);
   if(f==='u')rect(x-1,top+h,w+2,2,'#57493c');
  }else{rect(x,top,w,12,'#1b2020');rect(x,top+h-7,w,5,'#686862')}
 }
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
 texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
 texture.magFilter=THREE.NearestFilter;texture.anisotropy=4;
 const mat=new THREE.MeshLambertMaterial({map:texture,vertexColors:true,side:THREE.DoubleSide});
 skins.set(name,mat);return mat;
}
function attachSurvey7(b){
 const [h,code,levels]=skins7[b.index];
 b.skin7=code;b.levels7=levels;
 if(!custom7.has(b.id)&&!(b.h===91&&Math.abs(b.l-413)<.2&&Math.abs(b.b-325.4)<.3))b.h=h;
 b.stories7=terraces7[b.index]||[];
 for(const [,r] of b.stories7)unpack(r);
}
function onWall7(ring,visit){
 let area=0;
 for(let j=ring.length-2,i=0;i<ring.length;j=i,i+=2)area+=ring[j]*ring[i+1]-ring[j+1]*ring[i];
 for(let j=ring.length-2,i=0;i<ring.length;j=i,i+=2){
  const x=ring[j],z=ring[j+1],dx=ring[i]-x,dz=ring[i+1]-z,L=Math.hypot(dx,dz);
  if(L<.035)continue;
  visit(x,z,dx,dz,L,dz/L*Math.sign(area),-dx/L*Math.sign(area));
 }
}
function floors7(b,h,repeat=false){
 const f=b.skin7[1];
 const interval=f==='u'?2.85:f==='e'?3.19:!b.id?3.15:'tpv'.includes(f)?4.19:3.82;
 const count=repeat?0:b.levels7;
 return count&&h/count>=2.19&&h/count<=6.98?count:Math.max(1,Math.round(h/interval));
}
function edgeCode7(b,w,dx,dz,code){
 if(b.id==='02-489'&&code[0]!=='z'){
  if(w>15&&Math.abs(dz)<.4*Math.abs(dx))return 'ax';
  return 'mx';
 }
 const [m,f]=code;
 if(b.id==='01-234'&&Math.abs(w-13.47)<.21)return 'rx';
 if(b.id==='02-347'&&Math.abs(dx)<8)return 'mx';
 if(b.id==='02-439'&&w>19)return 'bh';
 if(w<1.68&&!'fg'.includes(f))return m+'x';
 if(f==='u'&&w<7.6)return m+'x';
 if(f==='i'&&w<4.25)return m+'x';
 return code;
}
function drawShell7(b,batch){
 if(custom7.has(b.id)||isHarvardTower(b))return false;
 const y0=baseOf(b),roof=batch('roof'),main=b.skin7,hide=b.id==='01-136'&&b.h<1;
 if(hide)return true;
 if(b.id==='02-377'){tower7(y0);return true}
 if(b.id==='36-004'){
  const x=2031.05,z=1963.44;
  rotatedBox(x,y0-.26,z,7.72,.4,7.79,0xc5bda7,'stone');
  for(const a of sides)for(const d of sides)rotatedBox(x+3.45*a,y0+.11,z+3.45*d,.28,2.92,.28,0x6d5945,'wood');
  rotatedBox(x,y0+2.88,z,7.77,.3,7.78,0x584c40,'wood');
  for(const [hi,[path]] of b.stories7){
    const [l,t,r,u]=boundsOf(path);
    rotatedBox((r+l)/2,y0+hi-.414,(u+t)/2,r-l,.42,u-t,0x625951,'wood');
  }
  return true;
 }
 function shell(rings,start,top,code,sloped=false){
  const height=top-start;
  if(height<.015)return;
  const loops=[],levels=floors7(b,height,start>0),step=height/levels;
  const base=start===0,glass=main[1]==='g';
  const tint=new THREE.Color(glass?0xb9ced1:sloped?0x646361:main[1]==='u'?0x655d55:code[0]==='w'?0xc6c3bc:0x979792);
  for(const path of rings){
   const p=[];
   for(let i=0;i<path.length;i+=2)p.push(new THREE.Vector2(path[i],path[i+1]));
   loops.push(p);
   onWall7(path,(x,z,dx,dz,w)=>{
    const key=edgeCode7(b,w,dx,dz,code),cols=Math.max(1,Math.round(w/bays7[key[1]][0]));
    function panel(tag,yA,yB,n){
     if(yB-yA<.001)return;
     const set=batch('@'+tag),k=set.v.length/3;
     set.v.push(x,y0+yA,z,x+dx,y0+yA,z+dz,x+dx,y0+yB,z+dz,x,y0+yB,z);
     set.uv.push(0,0,cols,0,cols,n,0,n);
     set.tri.push(k,k+1,k+2,k,k+2,k+3);
     for(let j=0;j<4;j++)set.c.push(1,1,1);
    }
    if(base)panel(key[0]+'x',-10,0,3);
    if(base&&b.id==='01-126'&&levels===5){
      const q=key[1]==='x'?'x':'q';
      panel('s'+q,0,step,1);panel('r'+q,step,step*4,3);panel('w'+q,step*4,top,1);
    }else if(base&&code==='pu'&&levels===2){
      panel(key[1]==='u'?'ou':'ox',0,step,1);panel(key,step,top,1);
    }else panel(key,start,top,key[1]==='x'?height/3.8:levels);
   });
  }
  const idx=roof.v.length/3;
  const faces=THREE.ShapeUtils.triangulateShape(loops[0],loops.slice(1));
  for(const ring of loops)for(const p of ring){
   roof.v.push(p.x,y0+top,p.y);roof.uv.push(p.x/5,p.y/5);roof.c.push(tint.r,tint.g,tint.b);
  }
  for(const [a,c,d] of faces)roof.tri.push(idx+a,idx+d,idx+c);
 }
 shell(b.rings,0,b.h,main);
 for(const [h,r,low] of b.stories7){
  const slope=low!==undefined,step=low??b.h;
  // Upper volumes from 2022 first returns. Small roof plants use solid
  // cladding, taller setbacks carry the structure's observed wall finish.
  const skin=slope?(main[1]==='g'?'ag':'zx'):b.id==='02-489'?'ax':h-step<5.15?main[0]+'x':main;
  shell(r,step,h,skin,slope);
 }
 return true;
}
function tower7(y0){
 const tone=0xf0ece1;
 for(const [x,z,lo,hi,w] of reservoir7){
  const r=w/2,n=Math.max(6,Math.round(w/.36)),d=w/n;
  for(let i=0;i<n;i++){
   const v=(i+.5)*d-r,half=Math.max(.16,Math.round(Math.sqrt(r*r-v*v)/.18)*.18);
   rotatedBox(x,y0+lo,z+v,half*2,hi-lo+.001,d+.002,tone,'metal');
  }
 }
 // Block lettering follows the curve of the reservoir on its northeast face.
 const m=['111100001111','011100001110','011110011110','011110011110','011011110110','011001100110','111100001111'];
 const [x,z]=reservoir7[0];
 for(let row=0;row<m.length;row++)for(let col=0;col<12;col++)if(m[row][col]==='1'){
  const dy=(3-row)*.45+.36,r=reservoir7.find(a=>a[2]<=36.94+dy&&a[3]>36.94+dy)[4]/2;
  const a=2.617-(col-5.5)*.102;
  rotatedBox(x+Math.sin(a)*(r+.035),y0+36.72+dy,z+Math.cos(a)*(r+.035),.56,.48,.255,0x771e39,'metal',a);
 }
}

// Close-up trim shares the same bay calculation as the distant material.
function relief7(b,add){
 if(custom7.has(b.id))return false;
 if(!b.id||b.id==='02-377'||b.id==='36-004'||b.h<1)return true;
 const base=baseOf(b),h=b.h,skin=b.skin7,m=skin[0],f=skin[1];
 const floorCount=floors7(b,h),pitch=h/floorCount;
 const sash='tuq'.includes(f)?0x443c37:f==='g'?0xdbdfda:0x404c50;
 const lintel='pt'.includes(f)?0xd0c1a4:'u'.includes(f)?0x5c4f43:0xaaa8a0;
 const edge='pt'.includes(f)?0xe2d3ba:f==='u'?0x554c44:f==='g'?0xd2d9d7:0x918980;
 onWall7(b.rings[0],(x,z,dx,dz,len,nx,nz)=>{
  if(len<.8)return;
  const yaw=Math.atan2(nx,nz);
  function strip(u,y,v,w,H,d,t,k='metal'){
    add(x+dx*u/len+v*nx,base+y,z+dz*u/len+v*nz,w,H,d,t,k,yaw);
  }
  const code=edgeCode7(b,len,dx,dz,skin),mode=code[1],house=f==='u';
  // The old Station 19 front is a pair of large apparatus bays, with two
  // round-headed windows directly above. Keep the four openings on this wall.
  if(b.id==='01-234'&&Math.abs(x+dx/2-670.05)<.3&&Math.abs(z+dz/2-65.85)<.3){
    const put=(u,y,v,w,h,d,col,k)=>strip(len/2+u,y,v,w,h,d,col,k);
    for(const s of sides){
      const c=s*2.46;
      put(c,-.09,.06,3.62,3.46,.24,0x543932);
      put(c,.11,.19,3.18,3.08,.07,0x253944,'glass');
      for(const j of [-1,0,1])put(c+j*.91,.13,.256,.12,3.12,.14,0x6b5141);
      for(const y of [1.12,2.35,3.14])put(c,y,.251,3.32,.12,.15,0x694939);
      put(c,3.42,.27,4.26,.27,.71,0xad9279,'stone');
      put(c,3.73,.085,3.14,1.67,.22,0x394b55,'glass');
      for(let j=0;j<9;j++){
        const w=Math.sqrt(Math.max(0,1-((j+.4)/9)**2))*3.14;
        put(c,5.38+j*.15,.095,w,.159,.235,0x465964,'glass');
        for(const d of sides)put(c+d*(w*.5+.1),5.38+j*.15,.114,.24,.16,.26,0xb47a62,'brick');
      }
      for(const v of [-1,1])put(c+v*.51,3.76,.23,.108,2.78,.16,0x453930);
      put(c,5.36,.25,3.13,.12,.16,0x453930);
    }
    for(const u of [-5.42,5.42])put(u,0,.092,.64,h,.29,0x985039,'brick');
    return;
  }
  const [spacing,width,top,ht,lights]=bays7[mode],count=Math.max(1,Math.round(len/spacing)),step=len/count;
  strip(len/2,h-.16,.045,len+.045,.17,house?.48:.205,edge);
  if('pt'.includes(mode)){
   strip(len/2,h-.48,.035,len,.235,.21,0xb5a28e,'stone');
   strip(len/2,h-.245,.102,len,.135,.36,0xe5d6ba,'stone');
  }
  if(mode==='x'||len<1.5)return;
  const w=step*width/96,H=pitch*ht/96;
  for(let c=0;c<count;c++){
   const u=step*(c+.5),px=x+dx*u/len,pz=z+dz*u/len;
   const entry=doorAt7(b,px,pz,w);
   if('vfge'.includes(mode))strip(u-step*.5+.06,0,.053,.114,h-.08,.24,mode==='v'?cladding7[m]:sash,mode==='v'?'brick':'metal');
   if(house&&c)strip(u-step*.5,.11,.071,.115,h-.18,.219,m==='p'?0x86543e:0x6b6055);
   for(let j=0;j<floorCount;j++){
    if(!j&&entry)continue;
    const y=(j+1)*pitch-pitch*top/96-H;
    if(H<.25||w<.23)continue;
    if('efgh'.includes(mode)){
     strip(u,y-.075,.06,step,.123,.216,mode==='e'?0xb3ad9d:sash);
     if(mode==='h'||mode==='g')for(let i=1;i<lights;i++)strip(u-w/2+w*i/lights,y,.046,.054,H,.115,sash);
     continue;
    }
    strip(u,y-.123,.055,w+.22,.124,.298,lintel,'stone');
    if(mode==='p'||mode==='t')strip(u,y+H,.067,w+.28,.15,.23,lintel,'stone');
    if(j>=7)continue;
    for(const s of sides)strip(u+s*(w/2+.026),y-.032,.04,.078,H+.064,.145,sash);
    for(let i=1;i<lights;i++)strip(u-w/2+w*i/lights,y,.052,.064,H,.091,sash);
    if(mode!=='i')strip(u,y+H*(mode==='v'?.35:.54),.057,w,.064,.125,sash);
   }
  }
 });
 return true;
}
