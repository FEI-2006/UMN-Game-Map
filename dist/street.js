'use strict';
// Painted lettering is batched into small atlases. A sign is fixed to its wall,
// with a readable front and no billboard rotation or through-wall overlay.
const letteringPages=[],letteringIndex=new Map();
function labelTile(name,sub,style){
  const key=JSON.stringify([name,sub,style]);
  if(letteringIndex.has(key))return letteringIndex.get(key);
  let page=letteringPages.at(-1);
  if(!page||page.count===160){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
    page={canvas,count:0,verts:[],uv:[],index:[]};letteringPages.push(page);
  }
  const slot=page.count++,x=(slot%5)*408,y=Math.floor(slot/5)*64;
  const g=page.canvas.getContext('2d');
  const [bg,fg,accent]=({
    campus:['#4a1826','#fffaf0','#ffca53'],rail:['#143567','#ffffff','#77bd4e'],
    bus:['#125287','#ffffff','#f5c743'],shuttle:['#6d1c34','#fffdf5','#f9c344'],
    sign:['#36312f','#f7f2dd','#f5bf47'],stone:['#dbc9ab','#403125','#795940'],
    led:['#151c20','#ffbb3d','#9f752e'],bridge:['#245344','#fff','#e3f0dc'],
    bridge6:['#902039','#ffcc4c','#902039'],hall:['#262e32','#ffffff','#ffbe44']
  })[style];
  g.save();g.translate(x,y);g.fillStyle=bg;g.fillRect(0,0,408,64);
  if(style==='bridge6'){
    g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
    if(name==='M'){g.scale(6,1);g.font='bold 60px Georgia';g.fillText('M',34,34,62)}
    else if(sub){
      g.scale(1.81,1);g.font='bold 27px Georgia';
      g.fillText(name,113,17,210);g.fillText(sub,113,46,213);
    }else{g.font='30px Georgia';g.fillText(name,204,33,380)}
  }else{
  g.fillStyle=accent;g.fillRect(0,0,408,4);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;
  g.font=(style==='stone'?'bold 36px Georgia':sub?'bold 30px Arial':'bold 38px Arial');
  g.fillText(name,204,sub?24:34,382);
  if(sub){g.font='bold 17px Arial';g.fillStyle=style==='rail'?'#bcf6a8':'#ffdf9b';g.fillText(sub,204,49,380)}
  }
  g.restore();
  const tile={page,l:(x+2)/2048,r:(x+406)/2048,b:1-(y+63)/2048,t:1-(y+1)/2048};
  letteringIndex.set(key,tile);return tile;
}
function words(name,sub,style,x,y,z,yaw,w,h){
  const {page,l,r,b,t}=labelTile(name,sub,style),i=page.verts.length/3;
  const a=w*.5*Math.cos(yaw),c=w*.5*Math.sin(yaw);
  page.verts.push(x-a,y-h/2,z+c,x+a,y-h/2,z-c,x+a,y+h/2,z-c,x-a,y+h/2,z+c);
  page.uv.push(l,b,r,b,r,t,l,t);page.index.push(i,i+1,i+2,i,i+2,i+3);
}
function mountSigns(){
  for(const p of letteringPages){
    const geo=new THREE.BufferGeometry();geo.setIndex(p.index);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p.verts,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(p.uv,2));
    const map=new THREE.CanvasTexture(p.canvas);
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map}));
    scene.add(mesh);delete p.uv;delete p.index;delete p.verts;
  }
}
// Local u points right and v points out of a façade toward the street.
function fixture(x,y,z,a){
  const c=Math.cos(a),s=Math.sin(a);
  const at=(u,v)=>[x+u*c+v*s,z-u*s+v*c];
  function part(u,h,v,w,t,d,color,kind='solid'){
    const [px,pz]=at(u,v);rotatedBox(px,y+h,pz,w,t,d,color,kind,a);
  }
  function face(name,sub,style,u,h,v,w,t,turn=0){
    const [px,pz]=at(u,v);words(name,sub,style,px,y+h,pz,a+turn,w,t);
  }
  function block(u,v,w,d){
    const [px,pz]=at(u,v);barrier(px,pz,Math.abs(c*w)+Math.abs(s*d),Math.abs(s*w)+Math.abs(c*d));
  }
  return {part,face,block,at};
}
function campusLetters(){
  // Directory search uses the surveyed building names. Remove generic
  // fabricated doors and plaques extruded on arbitrary polygon edges.
  // Names directly on the Mall entablatures and over the entry doors.

  entrances.forEach(([x,z,h,n],i)=>{
    const s=Math.sign(x),y=ground(x-s*6,z);
    const {part,face}=fixture(x,y,z,-s*Math.PI/2);
    // Two stone plinths with spherical lamps flank each flight of stairs.
    for(const u of sides){
      for(let j=0;j<10;j++){
        const d=6.35-.4*j;
        part(u*2.83,1.02+j*.19,d,.061,.065,.49,iron);
        if(j%3===0)part(u*2.83,.15+j*.19,d,.065,.94,.065,iron);
      }
    }
  });
  const stadiumFace=fixture(848.5,-5.9,108.12,-.0053);
  stadiumFace.part(0,12.98,0,33.6,2.5,1.02,0x6c1b2b);
  stadiumFace.face('HUNTINGTON BANK STADIUM','','shuttle',0,14.22,.521,33.37,2.42);
  const coff=ground(2,380);
  carvedName('COFFMAN MEMORIAL UNION',2.65,coff+15.37,376.451,28.4,Math.PI);

  // Large architectural lettering and the smaller pedestrian-scale names.
  for(const [name,x,y,z,yaw,w] of [


    ['WEISMAN ART MUSEUM',-97.19,ground(-130,370)+5.53,373.2,Math.PI/2,10.75],
    ['ST. PAUL STUDENT CENTER',3957.4,ground(3957,-924)+7.8,-924.22,0,13.95]
  ]){
    const f=fixture(x,y,z,yaw);
    f.part(0,-.548,0,w+.05,1.1,.17,0x3a312e);
    f.face(name,'','sign',0,0,.1,w,1.025);
  }
}
function plaza(){
  for(const side of sides){
    for(const [v,k] of [[7.1,55.2],[13.6,56.8],[9.4,60.5],[16.4,61.3],[20.7,58.4],[6.4,67.1],[13.2,68.8],[18.8,66.8]]){
      const x=1+side*v,z=k;
      const {part,block}=fixture(x,ground(x,z),z,v*3.24);
      part(0,0,0,.53,.08,.53,iron);part(0,.08,0,.095,.72,.095,iron);
      part(0,.77,0,1.07,.075,1.06,iron);block(0,0,.86,.86);
      for(const s of sides){
        for(const u of sides)for(const c of sides)part(s*.96+c*.183,0,u*.18,.045,.45,.045,iron);
        part(s*.96,.432,0,.49,.063,.47,iron);
        for(const t of sides)part(s*1.176,.46,t*.192,.043,.44,.044,iron);
        for(let j=0;j<3;j++)part(s*1.18,.67+.083*j,0,.048,.059,.435,iron);
      }
    }
    for(const z of [54.1,71.8]){
      const x=1+side*10.45,y=ground(x,z);
      box(x,y-.04,z,17.4,.054,.16,0x625f59);
      for(let j=-30;j<=30;j++)box(x+.284*j,y+.014,z,.026,.012,.16,0xcabda6);
    }
  }
  finishMeshes();
}


// Directions use the heading of the roadway. The shelter opening faces the curb.
function busStop(row,index){
  const [x,z,name,routes,shelter,yaw,id]=row;
  const campus=index<57,blegen=campus&&id==='42',coff=campus&&(id==='44'||id==='27');
  const color=coff?0xe2ded9:campus?0x625e59:0x253e50;
  const style=campus?'shuttle':'bus',line=routes.split(' / ').slice(0,3).join('  ·  ');
  const A=yaw-Math.PI/2,W=coff?9.6:5.2;
  const {part,face,block,at}=fixture(x,ground(x,z),z,A);
  const u=blegen?0:shelter?-W/2-.37:0;
  const [sx,sz]=at(u,.26);
  const p=fixture(sx,ground(sx,sz),sz,A);
  p.part(0,-.24,0,.095,3.48,.095,0x87949b);
  p.part(0,2.21,0,.84,1.05,.09,0xe1e0db);
  for(const s of sides){
    p.face(campus?'CAMPUS BUS':'BUS STOP','',style,0,3.081,.053*s,.803,.316,s>0?0:Math.PI);
    p.face(line,'','sign',0,2.74,.052*s,.803,.35,s>0?0:Math.PI);
    p.face('Stop '+id,'','hall',0,2.388,.052*s,.803,.306,s>0?0:Math.PI);
  }
  p.part(0,1.12,0,.37,.76,.12,0x303538);p.part(0,1.16,.067,.311,.659,.024,0xf6efd9);
  for(let i=0;i<6;i++)p.part(0,1.24+.088*i,.085,.228,.014,.012,0x758695);
  p.block(0,0,.14,.14);
  if(!shelter||blegen){
    p.part(0,1.87,0,1.61,.32,.1,color);
    for(const s of sides)p.face(name,'',style,0,2.03,.055*s,1.57,.29,s>0?0:Math.PI);
    return;
  }
  const bays=coff?8:4;
  part(0,-.39,0,W+.23,.48,2.28,0xbcb8ae,'paving');
  part(0,2.81,0,W+.29,.17,2.32,color);
  part(0,3,0,W+.37,.084,2.43,coff?0xefebe1:0x484e52);
  part(0,2.71,.12,W-.6,.092,.18,0xfff0ce,'lit');
  for(let j=0;j<=bays;j++){
    const dx=(j/bays-.5)*W;
    part(dx,.07,-.91,.079,2.77,.111,color);
    if(j%2===0)part(dx,.07,.971,.079,2.77,.104,color);
    if(j===bays)break;
    const mid=dx+W/bays/2;
    part(mid,.16,-.91,W/bays-.08,2.57,.043,0x99bac4,'glazing');
    part(mid,1.05,-.89,W/bays,.057,.056,color);
    if(coff)for(const height of [1.27,1.73,2.19]){
      for(const du of [-.375,0,.375]){
        part(mid+du,height,-.867,.31,.036,.029,0xcfcfc4);
        part(mid+du-.14,height,-.867,.033,.297,.03,0xcfcfc4);
        part(mid+du,height+.28,-.867,.31,.034,.03,0xcfcfc4);
        part(mid+du+.14,height+.13,-.867,.03,.176,.03,0xcfcfc4);
        part(mid+du+.07,height+.13,-.867,.142,.03,.03,0xcfcfc4);
      }
    }
  }
  for(const side of sides){
    part(side*W/2,.1,-.24,.048,2.61,1.32,0x91b5c0,'glazing');
    part(side*W/2,.1,.41,.092,2.81,.09,color);
    block(side*W/2,-.19,.11,1.36);
    part(side*.29*W,.09,-.45,.13,.44,.51,iron);
  }
  part(0,.48,-.47,.69*W,.122,.54,0x5c5951);
  part(0,.77,-.728,.69*W,.39,.068,0x534f49);
  block(0,-.65,W,.63);
  part(0,2.52,1.17,Math.min(W,5.8),.6,.115,color);
  for(const s of sides)face(name,line,style,0,2.81,s>0?1.239:-1.184,Math.min(W-.08,5.72),.59,s>0?0:Math.PI);
}
function metroStation([x,z,name,line,,yaw]){
  const Y=ground(x,z),a=yaw-Math.PI/2;
  const {part,face,block}=fixture(x,Y,z,a);
  part(0,-1.46,0,83,1.68,7.55,0xb5ad9e,'paving');
  for(const s of sides){
    part(0,.215,s*3.47,82.98,.038,.46,0xedbd31);
    part(0,-1.46,s*5.47,92,1.4,3.29,0x827c78,'paving');
    for(const t of sides)part(0,-.055,s*5.47+t*.74,92,.09,.105,0x505960);
    for(let j=-5;j<=5;j++){
      const pos=j*7;
      part(pos,.21,s*1.65,.24,4.05,.24,0x735d51);
      if(j%2)continue;
      part(pos,.24,s*1.26,5.3,.49,.73,0xbfb4a3,'stone');
      part(pos,.69,s*.869,5.2,2.65,.079,0x8aaeba,'glazing');
      for(const dx of [-2.56,0,2.56])part(pos+dx,.69,s*.87,.09,2.74,.115,iron);
      part(pos,3.41,s*2.84,5.3,.59,.144,0x26344b);
      face(name.replace(' Station',''),'Green Line','rail',pos,3.702,s*2.92,5.22,.56,s>0?0:Math.PI);
      block(pos,s*1.25,5.1,.76);
    }
    part(0,4.03,s*3.16,72,.32,.18,0x453f3e);
    part(0,4.32,s*3.16,72,.077,.21,0xa5aaa4);
    part(0,5.68,s*5.47,96,.047,.049,0x444441);
    for(const u of [-34,0,34]){
      part(u,.19,s*3.03,.14,5.96,.16,0x615f57);
      part(u,5.72,s*4.57,.12,.1,3.22,0x585a54);
    }
  }
  for(let i=-20;i<=20;i++)part(i*1.75,4.08,0,.121,.16,6.42,0x4c4948);
  part(0,4.21,0,71.9,.078,6.3,0x91b5c4,'glazing');
  for(const u of [-26,26]){
    part(u,.21,0,1.23,2.32,.83,0x6e777d);
    for(const s of sides){
      part(u,1.44,s*.425,.89,.67,.034,0x1d364d);
      face('TICKETS','','rail',u,2.32,s*.45,1.12,.24,s>0?0:Math.PI);
    }
    block(u,0,1.26,.91);
  }
  finishMeshes();
}
function campusBus(row){
  const [x,z,,,,yaw,id]=row;
  const angle=yaw-Math.PI/2;
  const [bx,bz]=fixture(x,0,z,angle).at(-11.49,id==='44'?5.44:4.79);
  const base=ground(bx,bz);
  const f=fixture(bx,base,bz,angle);
  const wine=0x901832,oxblood=0x621129,cream=0xf8f6e9,amber=0xffbf2f;
  const charcoal=0x1b2227,tyre=0x202129,steel=0x7e8c90,alloy=0xd6d9d2;
  const pane=0x27516a,rail=0xf4b832,seat=0x345263,trim=0x404e54;
  // Local centimetres, nose at -u, boarding side at -v. Y is always the bottom.
  const put=(u,y,v,w,h,d,c,m='solid')=>f.part(u/100,y/100,v/100,w/100,h/100,d/100,c,m);
  const panel=(l,r,y,h,v,d,c,m)=>put((l+r)/2,y,v,r-l,h,d,c,m);
  const front=-Math.PI/2,rear=Math.PI/2;
  const axles=[-376,301],doors=[-506,150];
  const fleet=id==='44'?'8041':'8043';
  // Central low floor, boxed frame rails and exposed drive gear. The low
  // floor narrows to a gangway at the axles so the wheel openings stay clear.
  put(0,32,0,1172,11,124,trim,'metal');
  for(const s of sides){
    put(0,23,s*44,1158,10,11,charcoal,'metal');
    for(const [lo,hi] of [[-586,-444],[-308,233],[369,586]]){
      panel(lo,hi,32,11,s*92,60,trim,'metal');
      panel(lo,hi,43,3,s*92,60,0x858783,'rubber');
    }
    for(const u of axles){
      put(u,123,s*93,136,9,62,trim,'metal');
      put(u,132,s*92,135,5,61,0x777875,'rubber');
      for(const k of sides)put(u+k*69,43,s*91,4,81,60,trim,'metal');
    }
  }
  for(const u of [-548,-283,-91,63,206,397,526])put(u,26,0,7,6,228,0x34383c,'metal');
  put(457,17,0,180,16,122,0x393f43,'metal');
  for(let k=0;k<7;k++)put(385+23*k,14,0,9,3,109,charcoal,'metal');
  put(0,43,0,1172,3,124,0x888986,'rubber');
  // The axle is visible through each arch. Draw rubber only outside the
  // stepped rim profile, with alternating raised blocks across the tread.
  for(const u of axles){
    put(u,45,0,19,16,208,0x343839,'metal');
    put(u,38,0,36,29,38,0x46494a,'metal');
    for(const s of sides){
      const [tx,tz]=f.at(u/100,s*1.091);
      const road=(ground(tx,tz)-base)*100;
      const hub=road+52.5;
      const inner=u>0?69:89;
      const outer=126;
      const middle=(inner+outer)/2,depth=outer-inner;
      for(let j=-10;j<=10;j++){
        const offset=j*5;
        const w=Math.round(Math.sqrt(53*53-offset*offset)/4)*4;
        const rim=Math.abs(offset)<31?Math.round(Math.sqrt(31*31-offset*offset)/4)*4:0;
        const y=hub+offset-2.5;
        for(const k of sides){
          const t=u+k*(w+rim)/2;
          put(t,y,s*middle,w-rim,5,depth,tyre,'rubber');
          put(t,y,s*(outer+1),w-rim,5,2,j%3===0?0x282b2c:0x2e3033,'rubber');
          if(j%2===0&&Math.abs(j)<10)put(u+k*(w+1),y,s*middle,2,4,depth-4,0x35373a,'rubber');
        }
        if(rim){
          put(u,y,s*(middle-1),2*rim,5,depth-2,0x798084,'metal');
          for(const k of sides)put(u+k*(rim-2),y,s*125,4,5,3,alloy,'metal');
        }
      }
      put(u,hub-11,s*125,24,22,6,alloy,'metal');
      put(u,hub-8,s*129,17,16,4,steel,'metal');
      for(const [du,dy] of [[-18,0],[18,0],[0,18],[0,-18],[-13,-13],[13,-13],[-13,13],[13,13]]){
        put(u+du,hub+dy-3,s*124,6,6,2,0x252b30);
        put(u+du*.69,hub+dy*.69-1.5,s*128,3,3,3,0xf1eee0,'metal');
      }
      put(u+69,14,s*105,3,29,36,charcoal,'rubber');
    }
  }
  // Maroon low-floor side skirts. Each pair of tapered fenders is made
  // from adjoining strips, with no rectangle covering the wheel recess.
  for(const s of sides){
    const sections=s<0?[[-591,-568],[-308,88],[212,233],[369,591]]:
      [[-591,-444],[-308,233],[369,591]];
    for(const [l,r] of sections){
      panel(l,r,31,9,s*124,9,oxblood,'metal');
      panel(l,r,40,96,s*124,9,wine,'metal');
      panel(l,r,136,5,s*124,9,oxblood);
      panel(l,r,30,3,s*128,3,0x434140,'rubber');
    }
    for(const u of axles){
      const profile=[[31,74,68],[74,84,65],[84,94,60],[94,103,54],[103,111,46],[111,117,36],[117,121,28],[121,124,18]];
      for(const [y,top,half] of profile){
        for(const k of sides){
          if(half<68)put(u+k*(68+half)/2,y,s*124,68-half,top-y,9,wine,'metal');
          put(u+k*(half+2),y,s*129,5,top-y,3,charcoal,'rubber');
        }
      }
      put(u,124,s*124,136,17,9,wine,'metal');
      put(u,124,s*129,42,4,3,charcoal,'rubber');
      for(const k of sides)put(u+k*74,53,s*129,9,4,2,0xffb33c,'lit');
    }
    // Glass sits inside each opening. Horizontal transoms, recessed sliding
    // vents and cabin grab rails are visible through the transparent panes.
    const bays=s<0?[-444,-308,-176,-44,88,212,342,472]:[-585,-444,-308,-176,-44,88,212,342,472];
    for(let j=1;j<bays.length;j++){
      const l=bays[j-1],r=bays[j];
      if(s<0&&l===88)continue;
      const mid=(l+r)/2;
      panel(l,r,141,8,s*124,10,charcoal);
      panel(l,r,149,106,s*124,3,pane,'glazing');
      panel(l,r,255,9,s*124,10,charcoal);
      put(l+3,149,s*124,6,106,10,charcoal);
      put(r-2,149,s*124,4,106,10,charcoal);
      if(j%2===1){
        put(mid,225,s*126,r-l-9,4,5,0x273138);
        put(mid,229,s*126,4,26,5,0x273138);
        put(mid+12,226,s*129,14,2,2,0x829094,'metal');
      }
      put(mid,250,s*126,r-l-12,4,2,0x678894,'glazing');
    }
    panel(472,590,141,123,s*124,10,cream,'metal');
    panel(490,566,155,95,s*130,3,0x485257,'metal');
    for(let k=0;k<12;k++)panel(492,564,158+7.5*k,3,s*132,2,0xbbc0b9,'metal');
    panel(382,584,37,66,s*129,3,oxblood,'metal');
    for(let k=0;k<8;k++)panel(406,561,45+6.5*k,3,s*131,3,0x484647,'metal');
    panel(473,584,109,3,s*129,2,0xc85557);
    put(577,39,s*131,10,7,3,0xdf3d33,'lit');
    panel(-581,584,264,31,s*124,10,cream,'metal');
    panel(-583,586,262,3,s*129,3,0x22262b,'rubber');
    for(const u of [-552,554])put(u,275,s*130,14,6,3,u<0?amber:0xdc482e,'lit');
    f.face('UNIVERSITY OF MINNESOTA','','stone',-3.85,2.802,s*1.298,2.99,.216,s<0?Math.PI:0);
  }
  // Two split, full-height curbside doors with real interior steps.
  for(const u of doors){
    put(u,31,-119,124,11,21,charcoal,'rubber');
    put(u,42,-119,124,4,21,amber);
    put(u,254,-124,124,10,12,charcoal);
    for(const k of sides){
      const c=u+k*31;
      put(c,46,-125,62,14,7,0x2c363b,'metal');
      put(c,60,-125,52,185,4,0x335663,'glazing');
      put(c,245,-125,62,9,7,charcoal);
      put(c,119,-126,55,6,7,charcoal);
      for(const r of sides)put(c+r*28,60,-125,6,185,8,charcoal);
      put(c+k*16,97,-117,4,79,4,rail,'metal');
      for(const y of [97,172])put(c+k*16,y,-120,4,4,7,rail,'metal');
      put(c,53,-129,42,3,2,amber);
    }
    put(u,264,-132,129,6,10,0xc1c4c0,'metal');
    put(u,261,-133,87,3,5,0xffefbf,'lit');
  }
  // Raised, two-colour pixel wordmark follows the paint on the hybrid fleet.
  const font={
    G:['01110','10001','10000','10111','10001','10001','01110'],
    o:['00000','00000','01110','10001','10001','10001','01110'],
    p:['00000','00000','11110','10001','10001','11110','10000','10000'],
    h:['10000','10000','11110','10001','10001','10001','10001'],
    e:['00000','00000','01110','10001','11111','10000','01111'],
    r:['00000','00000','10110','11001','10000','10000','10000'],
    T:['11111','00100','00100','00100','00100','00100','00100'],
    i:['1','0','1','1','1','1','1'],
    M:['1100011','1110111','1011101','1001001','1000001','1000001','1100011']
  };
  function lettering(text,mid,bottom,side,pixel){
    const chars=Array.from(text);
    const width=chars.reduce((sum,c)=>sum+font[c][0].length+1,-1);
    let cursor=-width/2;
    chars.forEach((c,index)=>{
      font[c].forEach((line,k)=>{
        for(const match of line.matchAll(/1+/g)){
          const run=match[0].length;
          const du=(cursor+match.index+run/2+(6-k)*.17)*pixel;
          put(mid+du*side,bottom+(6-k)*pixel,side*129.6,run*pixel,pixel,2,index<6?amber:cream);
        }
      });
      cursor+=font[c][0].length+1;
    });
  }
  lettering('GopherTrip',-42,59,1,8.5);
  lettering('GopherTrip',-110,61,-1,6.5);
  lettering('M',-516,61,1,8.1);
  // Seat pairs and a clear centre aisle. Raised rear seats sit above the
  // drive axle while the forward wheelchair bay remains open by the door.
  for(const s of sides){
    put(-4,241,s*58,1018,4,4,rail,'metal');
    for(const u of [-389,-237,-83,62,222,368,472]){
      const y=Math.abs(u+376)<69||Math.abs(u-301)<69?136:46;
      put(u,y,s*58,4,241-y,4,rail,'metal');
      put(u,245,s*58,4,24,4,steel,'metal');
    }
    for(const u of [-339,-253,-167,-81,5,91,177,267,351,437]){
      if(s<0&&(u===91||u===177))continue;
      const raised=u===-339||u===267||u===351;
      const y=raised?137:46;
      const level=raised?148:87;
      put(u,y,s*81,13,level-y,11,trim,'metal');
      for(const v of [59,101]){
        put(u,level,s*v,41,9,39,seat);
        put(u+20,level+6,s*v,8,46,39,seat);
        put(u+24,level+49,s*v,6,9,36,0x5c7b83);
        put(u+23,level+58,s*v,6,4,25,0xa0adb0,'metal');
      }
    }
    put(-26,261,s*72,1015,5,15,0xeee5c7,'lit');
  }
  put(-482,46,69,27,49,23,trim);
  put(-482,95,69,56,12,52,charcoal);
  put(-456,107,69,11,61,53,charcoal);
  put(-454,167,69,13,23,35,trim);
  put(-555,46,59,52,69,112,0x2a343c);
  put(-556,115,64,50,17,95,trim);
  put(-524,113,65,5,28,6,charcoal);
  put(-522,136,65,18,4,37,charcoal);
  put(-525,46,-27,32,79,27,0x283942);
  put(-527,125,-27,34,7,29,0x557a84);
  put(-530,132,-27,15,2,16,0x9bcdcf,'lit');
  // Sloped front in small setbacks. The black gasket bounds the windshield,
  // and the two parked wipers meet their pivots just above the bicycle rack.
  put(-590,32,0,13,96,243,wine,'metal');
  put(-596,126,0,12,8,245,charcoal);
  for(const s of sides){
    put(-582,126,s*119,20,138,12,charcoal);
    put(-588,32,s*120,21,95,13,wine,'metal');
    put(-589,134,s*58,4,115,112,0x345d71,'glazing');
    put(-587,249,s*59,9,7,116,charcoal);
    put(-593,134,s*111,4,115,4,0x556a74,'metal');
    for(let k=0;k<9;k++)put(-594,137+k*2.1,s*(84-k*8),3,3,9,charcoal);
    put(-595,134,s*84,5,7,5,trim);
    // Stepped triangular headlamp surround and twin reflective lamps.
    for(let k=0;k<6;k++)put(-598,67+8*k,s*(94+3.6*k),4,8,51-7.2*k,steel,'metal');
    for(const [v,y] of [[92,77],[109,91]]){
      put(-602,y-3,s*v,6,16,13,charcoal);
      put(-603,y,s*v,6,10,17,charcoal);
      put(-606,y,s*v,4,10,10,0xffedb1,'lit');
      put(-606,y+2,s*v,4,6,13,0xfff4c9,'lit');
    }
    put(-602,58,s*111,6,7,14,0xff8c25,'lit');
    // Door-side and driver's mirrors are carried on bent metal outriggers.
    put(-584,241,s*135,9,7,37,charcoal,'metal');
    put(-596,241,s*151,31,7,7,charcoal,'metal');
    put(-608,199,s*151,7,49,7,charcoal,'metal');
    put(-608,175,s*151,13,46,22,charcoal,'rubber');
    put(-601,179,s*151,3,27,18,0x87a9b9,'glass');
    put(-601,208,s*151,3,10,18,0x9ab7be,'glass');
  }
  put(-591,134,0,7,115,4,charcoal);
  put(-580,250,0,17,42,239,charcoal);
  f.face('121  CAMPUS CONNECTOR','','led',-5.902,2.704,0,2.244,.333,front);
  put(-592,32,0,32,25,252,charcoal,'rubber');
  put(-603,54,0,13,4,245,steel,'metal');
  // Rack folds upright. Both slots are voids, with the lower rails attached
  // to the bumper instead of a painted outline on a front panel.
  for(const s of sides){
    put(-617,38,s*39,25,8,6,trim,'metal');
    put(-626,42,s*39,6,68,5,charcoal,'metal');
    put(-624,62,s*74,5,41,5,charcoal,'metal');
    put(-626,79,s*38,5,3,71,steel,'metal');
  }
  for(const y of [58,101,108])put(-625,y,0,5,4,155,charcoal,'metal');
  put(-627,112,0,5,6,27,amber);
  for(let j=0;j<font.M.length;j++){
    for(const match of font.M[j].matchAll(/1+/g)){
      const n=match[0].length;
      put(-601,67+(6-j)*5,(match.index+n/2-3.5)*5,4,5,n*5,amber);
    }
  }
  // Rear cooling bank, engine door, tail lamps, plate and upper marker lamps.
  put(587,32,0,13,229,245,oxblood,'metal');
  put(589,29,0,30,24,253,charcoal,'rubber');
  put(594,57,0,5,83,192,wine,'metal');
  put(598,72,0,5,20,51,alloy,'metal');
  f.face(fleet,'','sign',6.02,.822,0,.47,.159,rear);
  put(595,144,0,8,117,219,charcoal,'metal');
  for(let k=0;k<11;k++)put(600,151+6*k,0,4,3,198,0x555e61,'metal');
  f.face('121  CAMPUS CONNECTOR','','led',6.009,2.381,0,1.93,.292,rear);
  for(const s of sides){
    put(596,66,s*111,7,72,21,charcoal);
    for(const [y,c] of [[71,0xe13a33],[94,0xffedce],[117,0xf24f2c]]){
      put(601,y,s*111,4,15,12,c,'lit');
      put(601,y+3,s*111,4,9,16,c,'lit');
    }
    put(595,55,s*84,7,7,15,0xbe2d32,'lit');
    put(594,240,s*119,7,9,9,0xd8342b,'lit');
  }
  put(585,261,0,12,33,243,cream,'metal');
  // Rounded roof edges become three visible steps. The upper green battery
  // fairing, grille slots and access hatches distinguish the hybrid vehicle.
  put(0,264,0,1154,18,240,0xc7cbc5,'metal');
  put(0,282,0,1158,14,244,cream,'metal');
  put(0,296,0,1149,5,232,0xe0e4dd,'metal');
  put(0,301,0,1131,4,214,cream,'metal');
  for(const s of sides){
    put(s*581,291,0,17,6,220,cream,'metal');
    for(const v of [-103,-17,0,17,103])put(s*591,289,v,4,5,10,s<0?0xfbaa2b:0xda3430,'lit');
  }
  put(-560,298,0,17,9,46,charcoal,'metal');
  put(-568,302,0,4,5,31,0xffb82f,'lit');
  put(-302,305,0,112,5,83,0xb2bab8,'metal');
  put(-302,310,0,103,4,76,0xd4dbd5,'metal');
  for(let j=0;j<4;j++){
    const l=7+j*15,r=558-j*9;
    panel(l,r,305+j*10,10,0,210-8*j,0xb9cd76,'metal');
  }
  put(295,345,0,451,6,168,cream,'metal');
  for(const s of sides){
    put(253,319,s*102,200,16,3,0x80984b,'metal');
    for(let i=0;i<12;i++)put(391+10*i,310,s*105,4,18,4,0x5e7147,'metal');
  }
  for(let i=0;i<5;i++)f.block((i-2)*2.36,0,2.34,2.52);
  finishMeshes();
}

function buildStreet(){
  if(typeof buildPillsbury==='function')buildPillsbury();
  campusLetters();plaza();corridorDetails();blegenEntrance();
  survey.transit.forEach((row,i)=>{busStop(row,i);if(i%12===11)finishMeshes()});
  finishMeshes();
  survey.rail.forEach(metroStation);
  wilson6();
  const surveyPages=letteringPages.splice(0);
  letteringIndex.clear();
  example(()=>{for(const i of [0,12])campusBus(survey.transit[i]);mountSigns()});
  letteringPages.length=0;letteringPages.push(...surveyPages);
  mountSigns();
}


// The paired tracks east of the bridge are separated from road traffic by a
// black picket fence. Concrete edges, narrow bulbs and street trees frame the cut.
function corridorDetails(){
  const f=fixture(1,ground(1,316),315.95,.0068);
  for(let j=-12;j<=12;j++){
    const x=j*4.08,y=.002*x;
    for(const s of sides){
      f.part(x,y-.21,s*4.18,4.102,.58,.33,0xada598,'stone');
      f.part(x,y+1.47,s*4.18,4.106,.072,.076,0x2b3031);
      f.part(x,y+.74,s*4.18,4.1,.06,.084,0x2f3334);
      for(let i=0;i<15;i++)f.part(x-1.93+i*.272,y+.36,s*4.18,.045,1.28,.051,0x24272b);
      f.part(x,y-.21,s*9.62,4.09,.37,.28,0xb9b4a9,'stone');
      f.part(x,y+.035,s*4.73,4.1,.022,.102,0xf4c844);
      for(const a of [-.74,.74])f.part(x,y-.045,s*2.94+a,4.102,.079,.094,0x50555b);
      if(j%3===0){
        f.part(x,y-.05,s*10.31,.21,.66,.21,iron);
        f.part(x,y+.6,s*10.31,.111,3.16,.111,iron);
        f.part(x,y+3.67,s*10.31,.38,.14,.38,iron);
        f.part(x,y+3.81,s*10.31,.392,.55,.392,0xfff3ce,'lit');
        f.part(x,y+4.36,s*10.31,.35,.07,.35,iron);
      }
    }
  }
  for(const [x,z] of [[-629,475],[-638,477],[-616,475],[-607,475],[-606,489],[-606,503]]){
    const y=ground(x,z);
    box(x,y-.2,z,.154,3.59,.154,0xbcbdb6);
    box(x,y+3.26,z,.47,.56,.47,0xf7f5e8,'lit');
    box(x,y+3.37,z,.59,.34,.59,0xfffdf3,'lit');
  }
  for(const [x,z,yaw,w,d] of survey.picnic){
    if(Math.abs(x+643.6)<2&&Math.abs(z-469.5)<2)continue;
    const k=fixture(x,ground(x,z),z,yaw);
    for(const s of sides)for(const t of sides){
      k.part(s*(w/2-.72),-.6,t*(d/2-.71),.23,3.67,.23,0x624738);
      k.block(s*(w/2-.72),t*(d/2-.71),.245,.245);
    }
    k.part(0,-.4,0,w-.76,.49,d-.69,0xbab3a3,'paving');
    for(let i=0;i<6;i++)k.part(0,2.78+i*.18,0,w-i*.56,.19,d*(1-i*.143),0x59665c);
    for(const s of sides){
      k.part(s*1.74,.12,0,.14,.69,.87,0x6d5440);
      k.part(s*1.74,.79,0,2.12,.14,.91,0x9a7251);
      for(const t of sides)k.part(s*1.74,.49,t*.83,2.12,.11,.38,0x835c3c);
    }
  }
  finishMeshes();
}

// Blegen has a sheltered entrance under the pedestrian level. The small
// roadside structure is a flat glazed canopy, separate from the skyway.
function blegenEntrance(){
  const f=fixture(-635.5,-10.93,464.15,Math.PI+.251);
  const {part,face,block}=f;
  part(0,-.71,-5.08,26.3,.82,11.3,0xccc0ab,'paving');
  part(0,.04,.58,26.3,.115,.185,0xded4be);
  part(-1.1,4.88,-6,25.45,.66,9.86,0xcac2b5,'stone');
  part(-1.1,5.51,-1.1,25.45,.21,.31,0xd3d0c5);
  for(const x of [-9,-3,3,9]){
    part(x,.06,-2.27,.65,4.97,.69,0xc3bfae,'stone');
    part(x,4.66,-2.27,1,.28,1,0xe8dfcd,'stone');
    block(x,-2.27,.63,.67);
    part(x,4.775,-5.17,1.8,.116,.29,0xfff4da,'lit');
  }
  for(let i=-10;i<=10;i++)part(i*1.18,5.65,-1.14,.057,1.1,.054,iron);
  for(const h of [5.86,6.7])part(0,h,-1.14,24.26,.085,.089,0x4a4842);
  for(const x of [-6,1.5]){
    part(x,.47,-1.57,3.36,.21,.74,0xb8ac9b,'stone');
    for(const t of sides)part(x+t*1.19,.11,-1.57,.24,.38,.61,0x85796a);
    block(x,-1.57,3.24,.68);
  }
  part(0,-.39,-9.97,24.3,5.35,.69,0x934831,'brick');
  block(0,-9.97,24.2,.65);
  for(let j=-3;j<=3;j++){
    const u=3.28*j;
    part(u,.19,-9.49,2.82,3.43,.38,0x392e2d);
    for(const t of sides)part(u+t*.678,.39,-9.28,1.21,3.06,.15,0x2f434a);
    part(u,2.45,-9.126,2.72,.13,.13,iron);
  }
  part(2.7,3.81,-9.21,8.18,.87,.29,0x4b3435);
  face('BLEGEN HALL','','sign',2.7,4.24,-9.04,8.07,.85);
  const canopy=fixture(-643.6,-10.93,469.45,Math.PI+.259);
  canopy.part(0,3.49,0,5.71,.26,5.43,0xbdbeb9);
  canopy.part(0,3.74,0,5.08,.21,4.99,0x68868a,'glazing');
  for(const s of sides){
    canopy.part(s*2.53,.04,-.06,.57,.56,5.02,0x954827,'brick');
    for(const t of sides){
      canopy.part(s*2.54,.61,t*2.11,.19,2.95,.23,0x672333);
      canopy.block(s*2.54,t*2.11,.22,.25);
    }
  }
  canopy.part(0,3.23,2.7,5.26,.53,.13,iron);
  canopy.face('Blegen Hall','121  ·  123','shuttle',0,3.5,2.781,5.21,.512);
  // Apply the continuous band of narrow windows seen on the enclosed skyway.
  const link=fixture(-633.12,ground(-627.25,445.6),445.6,-Math.PI/2);
  for(const y of [6.36,8.91])link.part(0,y,0,65.7,1.41,.22,0xada398,'stone');
  for(let j=-11;j<=11;j++)link.part(j*2.83,7.72,.095,.1,1.26,.1,0x5f5753);
  link.face('WEST BANK SKYWAY','','hall',0,7.05,.176,8.9,.79);
  finishMeshes();
}
