'use strict';
buildMallBridges();
const exampleMeshes=[];
function showExamples(visible){for(const part of exampleMeshes)part.visible=visible}
function example(draw){
  const idx=scene.children.length,idxS=solids.length;
  draw();
  exampleMeshes.push(...scene.children.slice(idx));
  for(let i=idxS;i<solids.length;i++)solids[i].displayOnly=true;
}
buildStreet();
buildWashington();
example(()=>{
parkedCar5(70.05,-77.52,-1.88677,0x203852,true);
parkedCar5(60.45,-81.18,-1.91338,0xb9c1cb,false);
});
buildRoadFurniture();
const view=$('view');
const icon=$('cube').getContext('2d');
for(let y=0;y<26;y++)for(let x=0;x<26;x++){
  const dx=Math.abs(x-12.5);
  const edge=Math.floor(dx/2);
  if(dx>11||y<1+edge||y>24-edge)continue;
  const top=y<=11-edge;
  const grass=y<=14-edge+(x*7%3);
  const colors=top?['#a1e34b','#96d339','#b5eb59']:grass?(x<13?['#70ae34','#629a28']:['#487d28','#589127']):
    x<13?['#b87842','#b1703e','#d29254']:['#794326','#85502b','#62371f'];
  icon.fillStyle=colors[Math.floor(random()*colors.length)];
  icon.fillRect(x,y,1,1);
}

const clamp=THREE.MathUtils.clamp;

const zones=['East Bank','West Bank','St. Paul'];
const stops=survey.stops.map(([name,zone,x,z,yaw])=>({name,zone,x,z,yaw}));
const player={x:0,z:40,y:0,speedY:0,yaw:0,facing:0,pitch:.084};
const student=createStudent();
scene.add(student.model);
const classmates=[];
const keys=new Set();
const move={x:0,z:0};
let aerial=false,firstPerson=false,orbit=.5,elevation=.8,distance=109;
let dragging=null,stickPointer=null,grounded=true;
let activeStop=stops[0],zone=0,buildingInfo7;
const picker=$('picker'),campusMap=$('campusMap');
function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2700000/(w*h))));
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.fov=clamp(THREE.MathUtils.radToDeg(2*Math.atan(.81/camera.aspect)),55,79);
  camera.updateProjectionMatrix();
}
function hint(text){
  $('message').textContent=text;
  $('message').hidden=false;
  clearTimeout(hint.timer);
  hint.timer=setTimeout(()=>$('message').hidden=true,2100);
}
function clearInput(){
  keys.clear();move.x=move.z=0;
  dragging=stickPointer=null;
  $('nub').style.transform='';
}
function cameraUI(){
  $('aerial').setAttribute('aria-pressed',String(aerial));
  $('perspective').setAttribute('aria-pressed',String(firstPerson&&!aerial));
  $('aim').hidden=aerial||!firstPerson;
  $('touch').hidden=$('guide').hidden=aerial;
  scene.fog.density=aerial?.00094:.0039;
}
function toggleAerial(){
  aerial=!aerial;
  orbit=player.yaw+.38;elevation=.97;distance=230;
  if(aerial)hint('Drag to orbit · Scroll to zoom · V to return');
  else $('message').hidden=true;
  cameraUI();clearInput();
}
function toggleCamera(){
  if(aerial)aerial=false;
  else firstPerson=!firstPerson;
  player.pitch=firstPerson?.14:.08;
  hint(firstPerson?'First person':'Third person');
  cameraUI();clearInput();
}
function updateLocation(){
  const p=player;
  const newZone=p.x>2900?2:p.x< -540&&p.z>110?1:0;
  const dist=s=>Math.hypot(s.x-p.x,s.z-p.z);
  const nearest=stops.reduce((a,b)=>b.zone===newZone&&(!a||dist(b)<dist(a))?b:a,null);
  const visiting=activeStop.buildingId&&dist(activeStop)<15;
  if(!visiting&&(newZone!==zone||dist(nearest)+4<dist(activeStop)))activeStop=nearest;
  zone=newZone;
  let name=dist(activeStop)<120?activeStop.name:district7(p.x,p.z)!==-1?'University of Minnesota':zones[zone];
  let score=dist(activeStop)<15?0:17,closeId,closeName;
  for(const b of tileFor(p.x,p.z).objects){
    if(!b.name)continue;
    const d=Math.hypot(Math.max(b.l-p.x,p.x-b.r,0),Math.max(b.b-p.z,p.z-b.t,0));
    if(d<score){name=b.name;score=d;closeId=b.id;closeName=b.name}
  }
  if(onBridge(p.x,p.z))name=bridgeAcross(p.x,p.z)<-8&&Math.abs(bridgeAlong(p.x,p.z)-196)<32?'Mississippi River':'Washington Avenue Bridge';
  const crossing=crossingAt(p.x,p.z);
  if(crossing&&p.y>=crossing.y-1.1)name=crossing.half<5?'Bridge No. 9':crossing.half<12?'10th Avenue Bridge':'I-35W Bridge';
  if(p.x>725&&p.x<1000&&p.z>-117&&p.z<109)name='Huntington Bank Stadium';
  if(Math.abs(p.x)<34&&p.z>=52&&p.z<298)name='Northrop Mall';
  if(Math.abs(p.x)<30&&p.z<=52&&p.z>=34)name='Northrop';
  if(dist(activeStop)<12&&/Bus Stop|Station|Buford Avenue/.test(activeStop.name))name=activeStop.name;
  if((activeStop.search||/Northrop Plaza|Campus Connector/.test(activeStop.name))&&dist(activeStop)<13)name=activeStop.name;
  if(visiting)name=activeStop.name;
  const selected=visiting?activeStop.buildingId:score<10&&closeId&&name===closeName?closeId:null;
  if($('location').textContent!==name)$('location').textContent=name;
  const nearby=!visiting&&survey.transit.find(([x,z])=>(x-p.x)**2+(z-p.z)**2<68&&Math.abs(ground(x,z)-p.y)<2.2);
  const area=nearby?'BUS  ·  '+nearby[3].split(' / ').slice(0,4).join('  /  '):'UMN · '+zones[zone].toUpperCase();
  if(nearby) $('location').textContent=nearby[2];
  const outer=district7(p.x,p.z);
  const areaText=outer<0?area:'UMN · '+['EAST RIVER PARKWAY','MIDWAY','BLOOMINGTON AVENUE','EAST 28TH STREET','ROSEVILLE','3RD AVENUE SOUTH','HENNEPIN AVENUE'][outer];
  if($('area').textContent!==areaText)$('area').textContent=areaText;
  buildingInfo7?.(nearby?null:selected,visiting?activeStop:p);
}
function teleport(stop){
  clearInput();
  aerial=false;firstPerson=false;
  activeStop=stop;zone=stop.zone;
  Object.assign(player,{x:stop.x,z:stop.z,y:floorHeight(stop.x,stop.z,stop.name==='Campus Connector'?-Infinity:Infinity),speedY:0,yaw:stop.yaw,facing:stop.yaw,pitch:.076});
  if(stop===stops[0])player.pitch=.167;
  if(stop.name==='Pillsbury Hall')player.pitch=.235;
  if(stop.name==='Wilson Library')player.pitch=.295;
  showExamples(stop.name==='Campus Connector'||stop.name==='Pillsbury Drive');
  if(stop.name==='Northrop Plaza')player.pitch=.278;
  if(stop.name==='Campus Connector'||stop.name==='Washington & Harvard')player.pitch=-.058;
  if(stop.name==='Washington Avenue Bridge'||stop.name==='Gophers Field')player.pitch=-.043;
  if(stop.name==='Mississippi River')player.pitch=-.291;
  if(stop.name==='10th Avenue Bridge'||stop.name==='Bridge No. 9')player.pitch=-.198;
  if(stop.name.includes('Bus Stop')||stop.name.includes('Station')||stop.name==='Buford Avenue')player.pitch=-.065;
  if(stop.pitch!==undefined)player.pitch=stop.pitch;
  if(stop.name==='Campus Connector'){firstPerson=true;player.pitch=-.026}
  if(stop.name==='Pillsbury Drive'){firstPerson=true;player.pitch=-.13}
  grounded=true;
  if(picker.open)picker.close();
  updateTiles(player.x,player.z,false,0);
  $('message').hidden=true;
  $('guide').style.opacity=(stop===stops[0]||stop.name==='Northrop Plaza')?'1':'0';
  cameraUI();updateLocation();updateShadows(true);
}
function showZone(index){
  $('destinations').scrollTop=0;
  $('searchCampus').value='';
  $('zones').hidden=false;
  for(const [i,tab] of [...$('zones').children].entries())tab.setAttribute('aria-pressed',String(index===i));
  $('destinations').replaceChildren();
  for(const stop of stops.filter(s=>s.zone===index)){
    const b=document.createElement('button');
    b.textContent=stop.name;
    if(/River|Bridge/.test(stop.name))b.dataset.type='water';
    if(/Station|Bus Stop|Buford/.test(stop.name))b.dataset.type='transit';
    if(stop===activeStop)b.setAttribute('aria-current','location');
    b.onclick=()=>teleport(stop);
    $('destinations').appendChild(b);
  }
}
zones.forEach((name,i)=>{
  const b=document.createElement('button');
  b.textContent=name;b.onclick=()=>showZone(i);$('zones').appendChild(b);
});
function toggleTravel(){
  clearInput();
  if(picker.open)picker.close();
  else{$('searchCampus').value='';$('zones').hidden=false;showZone(zone);picker.showModal();picker.scrollTop=0}
}
$('travel').onclick=toggleTravel;
$('close').onclick=()=>picker.close();
picker.addEventListener('click',e=>{
  if(e.target!==picker)return;
  const b=picker.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)picker.close();
});
picker.onclose=()=>document.activeElement?.blur();
$('home').onclick=()=>teleport(stops[0]);
$('perspective').onclick=toggleCamera;
$('aerial').onclick=toggleAerial;
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{hint('Full screen unavailable')}
}
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=fullscreen;
function jump(){
  if(!aerial&&grounded){player.speedY=6.6;grounded=false}
}
$('jump').onpointerdown=e=>{e.preventDefault();jump()};
addEventListener('keydown',e=>{
  if(referenceMode)return;
  if(e.altKey||e.ctrlKey||e.metaKey||e.target===$('searchCampus'))return;
  if(e.code==='KeyG'&&!picker.open&&!e.repeat){toggleMap();return}
  if(campusMap.open)return;
  if(e.code==='KeyM'&&!e.repeat){toggleTravel();return}
  if(picker.open)return;
  if(e.code==='Space'&&document.activeElement.matches('button:focus-visible,summary:focus-visible'))return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  keys.add(e.code);
  if(e.repeat)return;
  if(e.code==='KeyV')toggleAerial();
  if(e.code==='KeyC')toggleCamera();
  if(e.code==='KeyR')teleport(stops[0]);
  if(e.code==='KeyF')fullscreen();
  if(e.code==='Space')jump();
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',clearInput);
view.onpointerdown=e=>{
  if(dragging)return;
  document.activeElement?.blur();
  dragging={id:e.pointerId,x:e.clientX,y:e.clientY};
  view.setPointerCapture(e.pointerId);
};
view.onpointermove=e=>{
  if(dragging?.id!==e.pointerId)return;
  const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y;
  dragging.x=e.clientX;dragging.y=e.clientY;
  if(aerial){
    orbit-=dx*.006;
    elevation=clamp(elevation+dy*.004,.22,1.54);
  }else{
    const speed=e.pointerType==='touch'?.0055:.0041;
    player.yaw-=dx*speed;
    player.pitch=clamp(player.pitch-dy*speed,-1.11,firstPerson?1.47:.95);
  }
};
view.onlostpointercapture=e=>{if(e.pointerId===dragging?.id)dragging=null};
view.onwheel=e=>{if(aerial)distance=clamp(distance+e.deltaY*.32,40,690)};
const stick=$('stick');
function steer(e){
  if(stickPointer!==e.pointerId)return;
  const rect=stick.getBoundingClientRect();
  const x=e.clientX-rect.left-rect.width/2,z=e.clientY-rect.top-rect.height/2;
  const scale=Math.max(35,Math.hypot(x,z));
  move.x=x/scale;move.z=z/scale;
  $('nub').style.transform='translate('+move.x*35+'px,'+move.z*35+'px)';
}
stick.onpointerdown=e=>{stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e)};
stick.onpointermove=steer;
stick.onlostpointercapture=e=>{
  if(e.pointerId===stickPointer){stickPointer=null;move.x=move.z=0;$('nub').style.transform=''}
};

// Bucket nearby walls so camera and walking collisions stay local to the player.
const grid=new Map();
const gridKey=(x,z)=>Math.floor(x/16)*1000+Math.floor(z/16);
for(const wall of solids){
  const [l,r,b,t]=wall;
  for(let x=Math.floor((l-1)/16);x<=Math.floor((r+1)/16);x++){
    for(let z=Math.floor((b-1)/16);z<=Math.floor((t+1)/16);z++){
      const k=x*1000+z;
      if(!grid.has(k))grid.set(k,[]);
      grid.get(k).push(wall);
    }
  }
}
function obstructed(x,z,r,cameraOnly=false){
  const near=grid.get(gridKey(x,z));
  const bridge=crossingAt(x,z),mall=mallBridgeAt(x,z);
  if((bridge&&player.y>bridge.y-1.3)||(mall&&player.y>=mall.y-.7))return false;
  if(!onBridge(x,z)){
    for(const building of tileFor(x,z).objects){
      if(building.id==='01-136'&&building.h<1)continue;
      if(building.id==='36-004'){
        if(sides.some(a=>sides.some(d=>Math.hypot(x-2031.05-a*3.45,z-1963.44-d*3.45)<.2+r)))return true;
        continue;
      }
      if(building.id==='02-377'){
        if(Math.hypot(x-4013.05,z+1211.96)<3.84+r)return true;
        continue;
      }
      if(building.id==='01-212'||building.id==='01-158A')continue;
      if(x<building.l-r||x>building.r+r||z<building.b-r||z>building.t+r)continue;
      if(inArea(building.rings,x,z))return true;
      for(const path of building.rings){
        for(let i=0,j=path.length-2;i<path.length;j=i,i+=2){
          const a=path[j],b=path[j+1],dx=path[i]-a,dz=path[i+1]-b;
          const t=bound(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
          if((x-a-dx*t)**2+(z-b-dz*t)**2<r*r)return true;
        }
      }
    }
  }
  if(!near)return false;
  return near.some(item=>{
    if(item.displayOnly&&!exampleMeshes[0]?.visible)return false;
    const [l,h,b,t]=item;
    if(cameraOnly&&h-l<.6&&t-b<.6)return false;
    return x>l-r&&x<h+r&&z>b-r&&z<t+r;
  });
}
function onCampus(x,z){
  return (x>-1600&&x<5480&&z<1320&&z>(x<2930?-2100:-3040))||district7(x,z,-23)>=0;
}
function canWalk(x,z){
  if(!onCampus(x,z))return false;
  const over=crossingAt(x,z),was=crossingAt(player.x,player.z);
  if(over&&player.y>over.y-1.35)return Math.abs(over.offset)<over.half-.42;
  if(was&&player.y>was.y-1.35&&was.along>1&&was.along<was.length-1)return false;
  const deck=mallBridgeAt(x,z),oldDeck=mallBridgeAt(player.x,player.z);
  if(deck&&player.y>=deck.y-.7){
    return (!deck.rail||Math.abs(deck.offset)<deck.half-.23)&&deck.y<=player.y+.43;
  }
  if(oldDeck&&player.y>oldDeck.y-.69&&(oldDeck.rail||oldDeck.y-ground(x,z)>1))return false;
  if(onBridge(x,z)){
    if(!onBridge(player.x,player.z)&&Math.abs(floorHeight(x,z)-player.y)>1.6)return false;
    const offset=Math.abs(bridgeAcross(x,z));
    return offset<11.64&&Math.abs(offset-2.53)>.34;
  }
  if(onBridge(player.x,player.z)&&bridgeAlong(x,z)>0&&bridgeAlong(x,z)<span)return false;
  if(floorHeight(x,z,player.y)>player.y+.36||inRiver(x,z))return false;
  return !obstructed(x,z,.35);
}
function updateShadows(force=false){
  const p=player;
  if(!force&&Math.hypot(p.x-sun.target.position.x,p.z-sun.target.position.z)<32)return;
  sun.target.position.set(p.x,p.y,p.z);
  sun.position.set(p.x-53,p.y+90,p.z+46);
  renderer.shadowMap.needsUpdate=true;
}
let speed=0;
function walk(dt){
  const p=player;
  const held=(a,b)=>Number(keys.has(a)||keys.has(b));
  const across=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+move.x;
  const forward=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')-move.z;
  const length=Math.hypot(across,forward);
  speed=0;
  if(length>.04){
    $('guide').style.opacity='0';
    const amt=dt*(held('ShiftLeft','ShiftRight')?11.2:6.4)/Math.max(1,length);
    const dx=(across*Math.cos(p.yaw)-forward*Math.sin(p.yaw))*amt;
    const dz=-(forward*Math.cos(p.yaw)+across*Math.sin(p.yaw))*amt;
    const oldX=p.x,oldZ=p.z;
    if(canWalk(p.x+dx,p.z))p.x+=dx;
    if(canWalk(p.x,p.z+dz))p.z+=dz;
    speed=Math.hypot(p.x-oldX,p.z-oldZ)/dt;
    const diff=Math.atan2(-dx,-dz)-p.facing;
    p.facing+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*18));
  }
  const ground=floorHeight(p.x,p.z,p.y);
  if(grounded&&Math.abs(ground-p.y)<.4)p.y=ground;
  p.speedY-=18*dt;
  p.y+=p.speedY*dt;
  grounded=p.y<=ground;
  if(grounded){p.y=ground;p.speedY=0}
  if(onBridge(p.x,p.z)&&Math.abs(bridgeAcross(p.x,p.z))<2.21&&p.y>ground+.98){
    p.y=ground+.98;p.speedY=Math.min(p.speedY,0);
  }
}
function follow(){
  const p=player;
  const scale=Math.tan(camera.fov*Math.PI/360);
  const angle=Math.atan(.39*scale)-p.pitch;
  const idealDistance=4.06/scale;
  const dx=Math.sin(p.yaw)*Math.cos(angle),dz=Math.cos(p.yaw)*Math.cos(angle);
  let radius=idealDistance;
  if(!firstPerson)for(let r=.38;r<=idealDistance;r+=.18){
    const x=p.x+r*dx,z=p.z+r*dz;
    if(obstructed(x,z,.19,true)||floorHeight(x,z,p.y)>p.y+1+r*Math.sin(angle)){
      radius=Math.max(0,r-.29);break;
    }
  }
  const near=firstPerson||radius<1.92;
  student.model.visible=!near;
  if(near){
    camera.position.set(p.x,p.y+1.84,p.z);
    camera.rotation.set(p.pitch,p.yaw,0,'YXZ');
  }else{
    const x=p.x+dx*radius,z=p.z+dz*radius;
    let y=Math.max(floorHeight(x,z,p.y)+.45,p.y+1.14+Math.sin(angle)*radius);
    if(onBridge(x,z)&&Math.abs(bridgeAcross(x,z))<2.81)y=Math.min(y,floorHeight(x,z)+3.04);
    camera.position.set(x,y,z);
    const pitch=Math.atan(.39*scale)-Math.atan2(y-p.y-1.14,Math.cos(angle)*radius);
    camera.rotation.set(pitch,p.yaw,0,'YXZ');
  }
}
function update(dt,time){
  const p=player;
  if(aerial){
    orbit+=dt*(Number(keys.has('KeyD'))-Number(keys.has('KeyA')));
    distance=clamp(distance+dt*120*(Number(keys.has('KeyS'))-Number(keys.has('KeyW'))),40,690);
    const r=distance*Math.cos(elevation);
    camera.position.set(p.x+r*Math.sin(orbit),p.y+distance*Math.sin(elevation),p.z+r*Math.cos(orbit));
    camera.lookAt(p.x,p.y+1,p.z);
    student.model.visible=true;
    speed=0;
  }else{
    const steps=Math.ceil(dt/.018);
    for(let i=0;i<steps;i++)walk(dt/steps);
    follow();
  }
  riverTime.value=time;
  const riverView=p.x< -130&&p.x> -940&&p.z<680&&p.z> -620;
  scene.fog.density=aerial?.00094:riverView?.00215:.00385;
  student.model.position.set(p.x,p.y+.047,p.z);
  student.model.rotation.y=p.facing;
  student.animate(time,speed,!grounded);

  updateLocation();
  updateShadows();
  updateTiles(p.x,p.z,aerial,distance);
  updateMini();
  clouds.visible=false;
  clouds.position.set(p.x,p.y+9,p.z-40);
  sky.position.copy(camera.position);
}
let referenceMode=false;
let previous=0;
function frame(now){
  requestAnimationFrame(frame);
  if(referenceMode||picker.open||campusMap.open||document.hidden)return;
  const busy=keys.size||dragging||stickPointer!==null||!grounded||speed;
  if(now-previous<(busy?12:40))return;
  const dt=Math.min((now-previous)/1000,.098);
  previous=now;
  update(dt,now/1000);
  renderer.render(scene,camera);
}
addEventListener('resize',()=>{resize();if(campusMap.open)renderMap()});
resize();
const slugOf=s=>s.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
const initialView=typeof location!=='undefined'?new URLSearchParams(location.search).get('visit'):'';
teleport(stops.find(s=>slugOf(s)===initialView)||stops.find(s=>s.name==='Northrop Plaza')||stops[0]);
addEventListener('load',()=>requestAnimationFrame(frame),{once:true});
