'use strict';
// UMN public feature services and OSM exterior nodes. Coordinates are exact
// projections onto the model or mapped point positions. The fixture shapes,
// unmeasured widths, finish and orientation to the nearest walk are schematic.
const doorRender7=Object.create(null);
for(const [key,rows] of Object.entries(doors7)){
  const [id,,height,style]=survey.buildings[key];
  if(height<2.75||['01-204','01-002','01-196','01-158A','01-212'].includes(id))continue;
  const kept=[];
  for(const p of rows){
    const [x,z,nx,nz,type,access,source,oid,dist,power,clear,span]=p;
    // Never draw a second threshold inside an existing custom portico.
    if(entrances.some(([X,Z,,n])=>Math.abs(x-X)<3.7&&Math.abs(z-Z)<(n===4?7.8:11.4)))continue;
    if((id==='01-064'&&Math.abs(x-2.65)<28&&z<381)||
       (id==='02-322'&&x<3946)||(id==='01-172'&&x< -155)||
       (id==='01-053'&&z>30&&Math.abs(x)<21))continue;
    let width=Math.min(type==='main'?1.65:access==='yes'?1.25:1.08,2*clear-.035,span-.03);
    for(const other of rows)if(other!==p)width=Math.min(width,Math.hypot(other[0]-x,other[1]-z)-.035);
    if(width<.72)continue; // A corner cannot safely carry a full door.
    kept.push([x,z,nx,nz,width,type,power,access]);
  }
  if(kept.length)doorRender7[key]=kept;
}
function doorAt7(b,x,z,width){
  return doorRender7[b.index]?.some(([X,Z,,,w])=>(x-X)**2+(z-Z)**2<((width+w)*.5+.25)**2);
}
for(const row of props7){
  const [kind,x,z]=row;
  const t=tileFor(x,z);
  (t.facilities7??=[]).push(row);
  const w=kind==='locker'?.82:kind==='rack'?.47:.19;
  barrier(x,z,w,w);
}
function renderFacilities7(tile,group){
  const batch=new BlockBatch();
  const metal=0x30393c,silver=0xb6bcb9,ebony=0x1d282e;
  function at(x,z,nx,nz,y){
    const a=Math.atan2(nx,nz);
    return (u,h,v,w,H,d,c,k='metal')=>batch.add(x+u*nz+v*nx,y+h,z-u*nx+v*nz,w,H,d,c,k,a);
  }
  for(const b of tile.buildings){
    const rows=doorRender7[b.index];
    if(!rows||isHarvardTower(b))continue;
    for(const [x,z,nx,nz,w,type,power,access] of rows){
      const y=ground(x+.27*nx,z+.27*nz);
      if(y+2.42>baseOf(b)+b.h)continue;
      const f=at(x,z,nx,nz,y),classic=b.style==='classic';
      const rim=classic?0xc7ae8c:b.style==='glass'?0x8da2ad:0x777875;
      const frame=classic?0x554435:0x303a3e,handle=classic?0xd2ad70:silver;
      const solid=type==='emergency'||type==='service';
      f(0,-.11,.122,w,2.42,.259,ebony);
      f(0,-.14,.26,w,.2,.31,0xada89e,'stone');
      for(const s of [-1,1])f(s*(w*.5-.043),.045,.199,.086,2.27,.19,rim);
      f(0,2.27,.18,w,.123,.235,rim);
      f(0,.067,.254,w-.163,2.2,.052,solid?0x626b6d:frame);
      if(!solid){
        f(0,.289,.283,w-.265,1.847,.046,classic?0x394b50:0x334f61,'glass');
        f(0,1.39,.309,w-.265,.735,.018,classic?0x506064:0x537183,'glass');
        f(0,1.335,.325,w-.18,.056,.044,frame);
        f(0,.089,.301,w-.208,.129,.042,0x8d9291);
      }
      const u=w*.5-.218;
      f(u,.82,.372,.046,.399,.054,handle);
      for(const h of [.84,1.166])f(u,h,.334,.052,.049,.104,handle);
      if(power==='yes'){
        f(0,2.174,.313,w*.52,.079,.107,silver);
        f(-w*.5+.043,.917,.31,.101,.151,.045,0xb9c3c5);
        f(-w*.5+.043,.944,.337,.074,.092,.02,0x275c87);
      }
    }
  }
  for(const [kind,x,z,a,n,tag] of tile.facilities7||[]){
    const nx=Math.sin(a),nz=Math.cos(a),y=ground(x,z);
    const f=at(x,z,nx,nz,y);
    if(kind==='lamp'&&Math.abs(x-4023.3)<.05&&Math.abs(z+1225.98)<.05){
      f(0,-.19,0,.32,.49,.32,metal);
      f(0,.28,0,.117,5.15,.117,metal);
      f(.39,5.27,0,.89,.067,.074,metal);
      f(.803,4.994,0,.067,.317,.067,metal);
      f(.803,4.881,0,.344,.169,.344,metal);
      f(.803,4.802,0,.293,.084,.293,0xeadbb9,'glass');
    }else if(kind==='lamp'){
      f(0,-.23,0,.31,.65,.31,metal);
      f(0,.41,0,.219,.141,.219,metal);
      f(0,.54,0,.121,3.58,.121,metal);
      f(0,4.07,0,.328,.132,.328,metal);
      f(0,4.184,0,.377,.426,.377,0xfff1cc,'glass');
      f(0,4.609,0,.466,.096,.466,metal);
      f(0,4.698,0,.231,.079,.231,metal);
    }else if(kind==='rack'){
      // Space capacity is not a count of hoops. Draw a bounded section at
      // the inventory pin, without expanding a large site's footprint.
      const num=tag.includes('Single Hoop')?1:Math.min(4,Math.max(1,Math.floor(n/2)));
      for(let j=0;j<num;j++){
        const u=(j-(num-1)*.5)*.77;
        const h=ground(x+u*nz,z-u*nx)-y;
        for(const s of [-1,1]){
          f(u,h-.135,.334*s,.066,.847,.066,metal);
          f(u,h+.693,.293*s,.067,.078,.151,metal);
          f(u,h-.025,.334*s,.16,.067,.154,metal);
        }
        f(u,h+.748,0,.068,.067,.528,metal);
      }
    }else if(kind==='phone'){
      f(0,-.13,0,.337,2.21,.307,0x245584);
      f(0,2.07,0,.259,.173,.244,0x71c4fa,'glass');
      f(0,2.23,0,.306,.057,.295,metal);
      f(0,.888,.16,.23,.45,.049,silver);
      f(0,1.031,.193,.092,.083,.038,0xba392e);
      for(let j=0;j<3;j++)f(0,1.181+.033*j,.19,.105,.012,.016,ebony);
    }else if(kind==='marker'){
      f(0,-.11,0,.099,1.65,.11,metal);
      f(0,1.05,0,.745,.63,.105,0x51443b);
      f(0,1.083,.058,.684,.564,.026,0xae976b);
      f(0,1.11,.079,.628,.514,.024,0x393a35);
    }else if(kind==='flagpole'){
      f(0,-.21,0,.438,.38,.438,0xaba59b,'stone');
      f(0,.14,0,.168,7.63,.168,silver);
      f(0,7.75,0,.181,.158,.181,0xcfb583);
    }else if(kind==='locker'){
      f(0,-.15,0,.9,1.37,1.73,0x596966);
      f(0,.043,.88,.81,1.09,.043,0x92a198);
      f(.27,.48,.925,.054,.18,.077,ebony);
      f(0,1.212,0,.97,.077,1.8,silver);
    }else if(kind==='zap'){
      f(0,-.11,0,.09,2.53,.09,silver);
      f(0,1.88,.07,.259,.348,.11,metal);
    }else if(kind==='fix'||kind==='air'){
      const fix=kind==='fix';
      f(0,-.11,0,.398,.18,.45,metal);
      f(0,.06,0,.199,fix?1.207:.85,.22,0x923d36);
      f(0,fix?1.23:.866,0,.499,.09,.168,metal);
      if(fix)for(const s of [-1,1])f(s*.163,1.246,.18,.062,.078,.474,metal);
    }
  }
  batch.finish(group);
}
