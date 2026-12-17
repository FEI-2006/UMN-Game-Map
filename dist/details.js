'use strict';
function northrop(){
  baseY=1.2;
  // Main entry faces the Mall. The rear stage house rises above the side wings.
  const mid=1.08;
  stone(mid,0,36.95,39.5,3.36,5.84,ledge);
  for(let j=0;j<16;j++){
    const z=50.935-j*.73;
    stone(mid,0,z,38.5,(j+1)*.21,.74,j%2?0xe5d2b0:0xeadbbd);
    for(const s of sides)stone(mid+s*19.3,0,z,.72,(j+1)*.21+.36,.76);
  }
  for(let i=0;i<10;i++){
    const x=mid+(i-4.5)*3.98;
    column(x,3.36,38.52,14.14,1.53);
    barrier(x,38.52,1.56,1.56);
  }

  // The outer wings have a single vertical window axis each. Recessed
  // brickwork between the limestone quoins continues into the upper parapet.
  const russet=0x995d49,ochre=0xaa7359,trim=0xe2d7c3;
  for(const s of sides){
    const pier=mid+s*21.27,wing=mid+s*27.68;
    wall(pier,0,34.66,4.15,22.59,5.32,russet);
    wall(wing,.06,33.73,9.38,22.52,.94,ochre);
    for(const u of [19.47,22.86,26.68,31.33]){
      const cap=u<24?37.45:34.37;
      const w=u<24?1.19:u<29?1.34:2.03;
      const count=u<24?26:20;
      for(let i=0;i<count;i++)
        stone(mid+s*u,.25+i*.84,cap,w,.803,.5,i%3===0?0xdccfbd:trim);
    }
    const wx=mid+s*25.06;
    for(let i=0;i<3;i++){
      const y=4.18+i*4.01;
      box(wx,y,34.26,1.44,2.39,.14,0x352c2b,'metal');
      box(wx,y+.14,34.347,1.18,2.12,.06,0x303e43,'glass');
      for(const d of sides)stone(wx+d*.682,y,34.38,.105,2.39,.32,0xd0b99b);
      box(wx,y+.14,34.411,.058,2.12,.056,0xb2a58a,'metal');
      box(wx,y+1.15,34.419,1.22,.066,.081,0xe0cfac,'metal');
      stone(wx,y-.13,34.4,1.57,.16,.44,trim);
      stone(wx,y+2.38,34.31,i===0?1.97:.25,i===0?.22:.37,.32,trim);
      if(!i)stone(wx,y+2.59,34.4,2.1,.093,.46,cream);
    }
    for(const [y,h,w,z] of [[16.43,.83,9.7,34.27],[17.29,.18,10.12,34.5],
      [18.02,.17,10.26,34.65],[18.19,.18,10.39,34.71],[19.27,.18,9.45,34.23],
      [20.54,.28,9.41,34.21],[22.21,.18,9.54,34.23]])
      stone(wing,y,z,w,h,.65,trim);
    for(let j=0;j<16;j++)stone(wing+(j-7.5)*.62,17.55,34.68,.29,.48,.62,cream);
    stone(pier,17.23,36.57,4.82,.47,2.45,trim);
    stone(pier,18.04,36.61,4.88,.38,2.58,cream);
    stone(pier,21.99,36.64,4.7,.45,2.31,trim);
    for(let j=-3;j<=3;j++)stone(pier+j*.608,17.62,37.85,.31,.42,.46,cream);
    stone(mid+s*23.57,22.5,-1.43,18.29,.17,70.14,trim);
  }
  // The two inscription planes are separate from the wreath parapet.
  stone(mid,17.42,36.54,40.45,.55,6.92,trim);
  stone(mid,17.97,36.54,40.82,.19,7.12,cream);
  stone(mid,18.16,36.54,40.18,.47,6.76,0x9a8a75);
  for(let k=-30;k<=30;k++){
    const x=mid+k*.663;
    stone(x,18.13,40.024,.34,.43,.56,cream);
    for(const s of sides)stone(x+.1*s,18.014,40.04,.092,.126,.27,trim);
  }
  stone(mid,18.56,36.59,41.04,.3,7.3,cream);
  stone(mid,18.86,36.43,40.42,3.15,6.82,trim);
  stone(mid,22.01,36.54,40.8,.3,7.01,cream);
  stone(mid,22.31,36.54,39.54,.32,6.73,trim);
  stone(mid,22.63,36.59,31.49,1.07,6.56,0xe1d4c1);
  // Red-brown fly wall with stepped shoulders. Sixty-two half courses
  // meet at a single ridge. The rake cap and the inset band follow the pitch.
  wall(mid,22.6,-1.12,46.6,6.15,69.26,russet);
  wall(mid,28.75,-1.12,43.1,1.23,69.26,russet);
  wall(mid,29.98,-1.12,35.4,.48,69.26,russet);
  for(const s of sides){
    stone(mid+s*20.43,28.04,33.625,5.86,.44,.49,trim);
    stone(mid+s*22.61,28.75,33.53,1.6,.13,.49,trim);
    stone(mid+s*19.62,29.98,33.53,3.89,.13,.49,trim);
    stone(mid+s*17.38,30.46,33.53,1.0,.13,.49,trim);
    for(let j=0;j<13;j++)wall(mid+s*(17.68+j*.442),27.83,33.576,.21,.22,.27,0x744738);
  }
  const n=31,dx=17.08/n,dy=6.19/n;
  for(let j=0;j<n;j++){
    const w=(2*(n-j)-1)*dx;
    wall(mid,30.46+j*dy,-1.12,w,dy,69.26,russet);
    for(const s of j===n-1?[1]:sides){
      const x=mid+s*(n-j-1)*dx;
      stone(x,30.46+(j+1)*dy,33.51,dx+.006,.125,.37,0xc8b9a4);
      wall(x,30.46+j*dy,33.555,dx,.095,.17,0x744536);
      stone(x,28.04+(j+1)*dy,33.66,dx+.005,.425,.54,trim);
      wall(x,27.91+(j+1)*dy,33.649,dx,.13,.33,0x573b30);
      for(const k of sides)wall(x+k*dx*.25,27.76+(j+1)*dy,33.735,.12,.16,.25,ochre);
      if(j<10||j>=13&&j<22||j>25)
        wall(x,27.24+(j+1)*dy,33.53,dx,.109,.155,0x613f34);
    }
  }
  for(const s of sides){
    const x=mid+s*19.51;
    stone(x,26.37,33.69,1.05,.33,.69,trim);
    box(x,26.18,34.14,.157,.83,.249,iron,'metal');
    box(x,26.95,34.14,.09,14.61,.09,0xc5c8c3,'metal');
    box(x,41.56,34.14,.16,.21,.16,0xd5c28d,'metal');
  }
  wall(mid,24,-21,37.9,15.4,33,0x9d4c32);
  stone(mid,39.4,-21,38.7,.67,33.7);
  box(mid,40.065,-21,37.95,.19,33,0x84786b,'slate');
  for(let i=-3;i<=3;i++){
    const x=mid+i*4.62;
    wall(x,24,-37.68,.69,15.32,.53,0x89402e);
    for(let k=0;k<8;k++)box(x,27.98+k*.263,-37.87,2.84,.124,.22,0x65443a,'metal');
    box(x,40.23,-21,.122,.096,32.97,0xb7aa97,'metal');
  }
  for(const sign of sides)for(let i=0;i<4;i++){
    const z=-32.6+i*7.54;
    wall(mid+sign*19.12,24,z,.49,15.35,1.09,0x8a4234);
  }

  // Eight handrail runs align with the eight inner columns.
  for(let i=0;i<8;i++){
    const x=mid+(i-3.5)*3.98;
    for(let j=0;j<16;j++){
      const z=50.935-j*.73,h=(j+1)*.21;
      box(x,h+.94,z,.061,.074,.74,iron,'metal');
      if(j<15)box(x,h+.94,z-.365,.061,.28,.066,iron,'metal');
      if(j%5===0)box(x,h,z,.072,.94,.072,iron,'metal');
    }
  }
  baseY=0;
  finishMeshes();
}
function washingtonBridge(){
  function piece(s,v,y,w,h,d,color,kind='solid'){
    const x=eastEnd.x-cosBridge*s+sinBridge*v,z=eastEnd.z+sinBridge*s+cosBridge*v;
    rotatedBox(x,bridgeDeck(s)+y,z,w,h,d,color,kind,bridgeYaw);
  }
  const step=span/96;
  for(let j=0;j<96;j++){
    const s=step*(j+.5);
    piece(s,0,-.69,step+.03,.695,24.34,0xc9c3b2,'paving');
    piece(s,0,-7.45,step+.03,1.09,24.65,0x706e68);
    for(const sign of sides){
      piece(s,sign*11.5,-6.64,.62,6.56,.69,0x802838);
      piece(s,sign*12,-7.35,step+.03,.76,1.32,0x873730);
    }
  }
  for(let j=1;j<8;j++){
    const s=j*span/8;
    piece(s,0,-34,3.3,26.93,18.65,0xa19683,'stone');
    piece(s,0,-10.7,4.72,3.47,23.4,0xb5ad9c,'stone');
  }
  finishMeshes();
}
northrop();
washingtonBridge();
baseY=-5.9;
stadiumDetails();
baseY=0;
finishMeshes();
landmarkDetails();
baseY=0;
finishMeshes();


// The Mall entrances face each other. Distances below are in the same projected
// frame as the wall rings. A shallow raised landing leads up to each portico.
const entrances=[
  [-38.5,68.9,16.7,4,'JOHNSTON HALL'],[40.8,68.5,16.7,4,'MORRILL HALL'],
  [-39.9,134.3,26.8,6,'WALTER LIBRARY'],[41.4,133.8,21,6,'PHYSICS'],
  [-40.4,219.5,21,6,'SCHOOL OF CHEMISTRY'],[40.2,219.2,18,6,'VINCENT HALL']
];
function carvedName(label,x,y,z,width,yaw,height=1.29,tint='#4c3b2c'){
  const c=document.createElement('canvas');c.width=1024;c.height=96;
  const pen=c.getContext('2d');
  pen.fillStyle=tint;pen.font='bold 68px Georgia,serif';pen.textAlign='center';
  pen.fillText(label.split('').join(' '),512,67,980);
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(width,height),
    new THREE.MeshBasicMaterial({map,alphaTest:.42,transparent:true}));
  mesh.position.set(x,y,z);mesh.rotation.y=yaw;scene.add(mesh);
}
function mallEntrance([x,z,h,count,label]){
  const side=Math.sign(x),width=count===4?14:21;
  const doorPlane=x-side*.51;
  const entryY=ground(x-side*6,z);
  const b=tileFor(x+side*2,z).objects.find(o=>o.l<=x+side*2&&o.r>=x+side*2&&o.b<z&&o.t>z);
  const roof=(b?baseOf(b):entryY)+h;
  const top=roof-entryY-2.08;
  baseY=entryY;
  function block(u,y,depth,w,hh,d,c,kind='stone'){
    box(x-depth*side,y,z+u,d,hh,w,c,kind);
  }
  block(0,.03,-.34,width,h-1,2.58,0xa75b42,'brick');
  for(let i=0;i<10;i++)block(0,-.45,6.38-.4*i,width-.2,.45+(i+1)*.19,.42,limestone);
  block(0,-.62,1.3,width,2.52,2.96,ledge);
  for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*3.53;
    const cx=x-side*2.01;
    column(cx,1.9,z+u,top-1.9,1.12);
    barrier(cx,z+u,1.1,1.1);
    if(i===0)continue;
    const a=u-1.765;
    for(let j=0;j<3;j++){
      const lower=1.9+j*(top-2)/3,height=(top-2)/3-.78;
      block(a,lower,1,2.47,height,.18,0x2c383e,'solid');
      for(const s of sides)block(a+s*.55,lower+.13,1.11,1.01,height-.28,.09,j?0x507183:0x3e322c,'solid');
      block(a,lower+height*.63,1.19,2.33,.14,.08,iron,'metal');
      for(const s of sides){
        block(a+s*1.168,lower,1.152,.125,height,.175,0x695644,'wood');
        if(j===0){
          block(a+s*.56,lower+.41,1.175,.915,Math.min(1.92,height*.56),.079,0x40514f,'glass');
          block(a+s*.562,lower+.126,1.187,1.056,.26,.132,0xbe9452,'metal');
          block(a+s*.174,lower+.86,1.295,.069,.578,.067,0xedbf65,'metal');
          for(const y of [.892,1.385])block(a+s*.174,lower+y,1.226,.071,.055,.172,0xd8aa63,'metal');
        }else{
          block(a+s*.567,lower+.12,1.181,.056,height-.23,.075,0x817259,'metal');
        }
      }
      block(a,lower+height,1.16,2.65,.22,.26,cream);
    }
  }
  block(0,top,1.41,width+.46,1.55,3.65,limestone);
  block(0,top+1.55,1.4,width+.71,.55,3.98,cream);
  block(0,top+2.08,.46,width-1,.69,3.11,ledge);
  for(let j=0;j<width*1.6;j++)block(j*.62-width/2+.22,top-.08,3.16,.28,.31,.43,cream);
  carvedName(label,x-side*3.26,entryY+top+.76,z,width-.9,-side*Math.PI/2);
  for(const s of sides){
    block(s*width*.52,-.4,2.5,1.23,3.32,4.29,foot);
    block(s*width*.52,2.91,4.2,.15,1.12,.15,iron);
    block(s*width*.52,4.03,4.2,.5,.59,.5,0xfff1c5,'lit');
  }
  baseY=0;
}
for(const portal of entrances)mallEntrance(portal);
// Stone lettering is low contrast. The inscription is independently
// documented by Northrop and is visible in the 2010 façade photograph.
for(const [name,y,w] of [
  ['THE UNIVERSITY OF MINNESOTA',22.73,15.4],
  ['FOUNDED IN THE FAITH THAT MEN ARE ENNOBLED BY UNDERSTANDING',22.04,26.6],
  ['DEDICATED TO THE ADVANCEMENT OF LEARNING AND THE SEARCH FOR TRUTH',21.42,26.6],
  ['DEVOTED TO THE INSTRUCTION OF YOUTH AND THE WELFARE OF THE STATE',20.8,26.6]
])carvedName(name,1.08,y,39.875,w,0,.64,'#9e917e');
carvedName('CYRUS NORTHROP MEMORIAL AUDITORIUM',1.08,18.87,40.084,23,0,.606,'#91846e');
// Stepped barrel roof on the oblique footprint of Williams Arena.
const arenaBase=ground(559,-57);
for(let i=-19;i<=19;i++){
  const offset=i*1.69;
  const lift=8.1*Math.sqrt(1-(i/20)**2);
  rotatedBox(560-offset*.484,arenaBase+15.26,-56+offset*.875,126,lift,1.73,0x826352,'stone',-.505);
}
finishMeshes();

