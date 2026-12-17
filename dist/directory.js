'use strict';
const searchBox=$('searchCampus'),destinationList=$('destinations');
const lookupText=s=>String(s).toLowerCase().replace(/\bctr\b/g,'center').replace(/\bbldg\b/g,'building')
  .replace(/\bst[.]?\s+paul/g,'saint paul').replace(/[^a-z0-9]+/g,' ').trim();
const directory=[],seenSites=new Map();
const structures=new Map(survey.buildings.filter(b=>b[0]).map(b=>[b[0],b[1]]));
const catalogData7=typeof catalog7==='undefined'?{}:catalog7;
const recordedDoors7=typeof doorRender7==='undefined'?{}:doorRender7;
function listLocation(name,info,kind,coords,ref,more=''){
  const record={name,info,kind,coords,ref,match:lookupText(name+' '+info+' '+more)};
  directory.push(record);return record;
}
for(const s of stops)listLocation(s.name,zones[s.zone],'place',[],s);
const addressBook7=new Map(survey.signs.map(([id,,,,,address])=>[id,address]));
for(const [id,name] of structures){
  const meta=catalogData7[id]||{},address=meta.address||addressBook7.get(id)||'';
  const rec=listLocation(name,[id,address].filter(Boolean).join(' · '),'building',[],id,
    [meta.abbr,meta.type,meta.year,id.replace('-','')].filter(Boolean).join(' '));
  rec.height=0;rec.meta=meta;rec.address=address;seenSites.set(id,rec);
}
for(let i=0;i<survey.buildings.length;i++){
  const [id,,h]=survey.buildings[i],record=seenSites.get(id);
  if(!record)continue;
  record.height=Math.max(record.height,id==='02-377'?42:skins7[i][0],...(terraces7[i]||[]).map(a=>a[0]));
  for(const [x,z,nx,nz,w,type] of recordedDoors7[i]||[]){
    const rank=type==='main'?0:['service','emergency','exit'].includes(type)?3:1;
    record.coords.push([x,z,Math.atan2(nx,nz),rank]);
  }
}
for(const [id,x,z,angle] of survey.signs)seenSites.get(id)?.coords.push([x,z,angle,2]);
for(const rec of seenSites.values())rec.coords.sort((a,b)=>a[3]-b[3]);
for(const [id,feature] of Object.entries(facilitiesGIS7)){
 const m={abbr:feature.abbr,year:feature.year,type:feature.kind,parts:[],facility:true};
 const row=listLocation(feature.name,[id,feature.kind,feature.addr].filter(Boolean).join(' · '),'building',[],id,feature.abbr);
 Object.assign(row,{meta:m,address:feature.addr,facility:feature});
 seenSites.set(id,row);
}
const sortedSites7=[...seenSites.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.ref.localeCompare(b.ref));
for(const [x,z,name,line,shelter,angle,id] of survey.transit)
  listLocation(name,'Bus '+line.split(' / ').slice(0,3).join(' · ')+'  /  Stop '+id,'transit',[[x,z,angle-Math.PI/2]],id,line);
// Exact name matches with a single ID can retain the original scenic pose.
for(const s of stops){
  const matches=sortedSites7.filter(r=>r.name===s.name);
  if(matches.length===1)s.buildingId=matches[0].ref;
}
const mallVisits={
  '02-369':[4319.6,-1235.95,1.005,.106],'02-383':[3860.985,-986.368,-1.57,.14],
  '01-002':[86.45,-83.22,2.72,.235],
  '01-053':[1.05,80.2,0,.18],'01-042':[-15,134.4,1.571,.295],
  '01-035':[-15,219.4,1.571,.23],'01-049':[15.3,133.8,-1.571,.235],
  '01-060':[15,219.2,-1.571,.203],'01-073':[-15.5,68.9,1.571,.205],
  '01-046':[18.9,68.5,-1.571,.2],'01-064':[2.6,341,Math.PI,.129],
  '02-322':[3917,-823.4,-1.571,.12],'01-196':[843,140,0,.161],
  '01-172':[-83,373,1.571,.101]
};
function arrival(record){
  if(record.kind==='place')return record.ref;
  if(record.facility){
    const location=record.facility.host?arrival(seenSites.get(record.facility.host)):stops.find(p=>p.name==='Washington Avenue Bridge');
    if(location)return {...location,name:record.name,buildingId:record.ref,search:true};
  }
  const bus=record.kind==='transit',special=!bus&&mallVisits[record.ref];
  function possible(x,z,yaw,pitch){
    if(!onCampus(x,z)||inRiver(x,z)||obstructed(x,z,.49))return;
    const zone=x>2900?2:x< -540&&z>110?1:0;
    return {name:record.name,x,z,zone,yaw,pitch,search:true,buildingId:bus?null:record.ref};
  }
  if(special){const s=possible(...special);if(s)return s}
  // Try a sight line to an actual entrance at a distance suited to the
  // building. A second pass uses surveyed walls when doors face a tight court.
  const h=record.height||8,ideal=bus?10.5:bound(h*1.03+2.8,9.5,39);
  let fallback=null;
  const distances=bus?[10.5,8,6,4.5,3,2,1.3,14,18,24]:[ideal,ideal*.8,ideal*.61,ideal*.43,6.5,4.5,3.1,2,1.25];
  const angles=bus?[.37,-.37,0,.7,-.7]:[0,.22,-.22,.48,-.48,.79,-.79,1.1,-1.1];
  for(const d of distances){
    for(const [X,Z,angle] of record.coords)for(const n of angles){
      const yaw=angle+n,s=Math.sin(yaw),c=Math.cos(yaw),x=X+d*s,z=Z+d*c;
      const dest=possible(x,z,yaw,bus?-.043:bound(Math.atan2(h*.42-1.65,d+5),.075,.44));
      if(!dest)continue;
      let blocked=false;
      for(let r=bus?2.1:.68;r<d;r+=.65){
        if(obstructed(X+s*r,Z+c*r,.17,true)){blocked=true;break}
      }
      if(blocked)continue;
      // Reserve shoulder-camera space behind the player where possible.
      if(!fallback)fallback=dest;
      let clear=true;
      for(let r=.55;r<5.2;r+=.62)if(obstructed(x+s*r,z+c*r,.23,true)){clear=false;break}
      if(clear)return dest;
    }
    if(fallback&&d<ideal*.61)return fallback;
  }
  if(fallback)return fallback;
  // A recessed/occluded frontage can leave no clear ray from its center.
  // Use alternate points on the real perimeter without inventing a door.
  if(!bus){
    const edges=[];
    for(const i of record.meta.parts||[]){
      const ring=survey.buildings[i][4][0];
      let area=0;
      for(let a=0,b=ring.length-2;a<ring.length;b=a,a+=2)area+=ring[b]*ring[a+1]-ring[b+1]*ring[a];
      for(let a=0,b=ring.length-2;a<ring.length;b=a,a+=2){
        const dx=ring[a]-ring[b],dz=ring[a+1]-ring[b+1],len=Math.hypot(dx,dz);
        if(len<1.2)continue;
        edges.push([len,(ring[a]+ring[b])/2,(ring[a+1]+ring[b+1])/2,Math.atan2(dz*Math.sign(area),-dx*Math.sign(area))]);
      }
    }
    for(const [,X,Z,yaw] of edges.sort((a,b)=>b[0]-a[0])){
      for(const d of [11,6,3,1.5]){
        const s=Math.sin(yaw),c=Math.cos(yaw),p=possible(X+d*s,Z+d*c,yaw,.23);
        if(!p)continue;
        let open=true;
        for(let r=.58;r<d;r+=.61)if(obstructed(X+r*s,Z+r*c,.16,true)){open=false;break}
        if(open)return p;
      }
    }
  }
  // Also keep a walkable fallback for a transit shelter enclosed on three sides.
  for(const [X,Z,angle] of record.coords)for(const d of [2,4,8,12,16,24])for(const n of angles){
    const a=angle+n,p=possible(X+d*Math.sin(a),Z+d*Math.cos(a),a,bus?-.04:.19);
    if(p)return p;
  }
}
function listResults7(rows){
  destinationList.replaceChildren();destinationList.scrollTop=picker.scrollTop=0;
  for(const entry of rows){
    const b=document.createElement('button'),box=document.createElement('span'),more=document.createElement('small');
    box.textContent=entry.name;more.textContent=entry.info;box.appendChild(more);b.appendChild(box);
    b.dataset.type=entry.kind;
    if(entry.kind==='building'){
      b.dataset.building=entry.ref;
      if(activeStop.buildingId===entry.ref)b.setAttribute('aria-current','location');
    }
    b.onclick=()=>{const dest=arrival(entry);if(dest)teleport(dest);else more.textContent='No clear approach found'};
    destinationList.appendChild(b);
  }
  if(!rows.length){
    const msg=document.createElement('p');msg.textContent='No match. Try a name, building ID, street or bus route.';
    destinationList.appendChild(msg);
  }
}
const allBuildings7=document.createElement('button');
allBuildings7.id='allBuildings7';allBuildings7.textContent='All sites · '+sortedSites7.length;
allBuildings7.setAttribute('aria-pressed','false');$('zones').appendChild(allBuildings7);
function allSites7(){
  searchBox.value='';$('zones').hidden=false;
  for(const b of $('zones').children)b.setAttribute('aria-pressed',String(b===allBuildings7));
  listResults7(sortedSites7);
}
allBuildings7.onclick=allSites7;
searchBox.placeholder='Search by name, ID, abbreviation, type, address or route';
function searchDirectory(){
  const q=lookupText(searchBox.value),tabs=[...$('zones').children];
  const current=tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true');
  const buildingsOnly=current===zones.length;
  if(!q){if(buildingsOnly)allSites7();else showZone(current<0?zone:current);return}
  const code=q.replace(/^(\d{2}) ?(\d{3}[a-z]?)$/,'$1-$2').toUpperCase();
  if(seenSites.has(code)){listResults7([seenSites.get(code)]);return}
  const terms=q.split(' '),matches=(buildingsOnly?sortedSites7:directory).filter(d=>terms.every(t=>d.match.includes(t)));
  const score=d=>(lookupText(d.name)===q?12:lookupText(d.name).startsWith(q)?6:0)+
    (d.kind==='building'?(q===lookupText(d.ref)||q===lookupText(d.meta.abbr)?20:2):d.kind==='place'?1:0);
  matches.sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name)||String(a.ref).localeCompare(String(b.ref)));
  listResults7(matches);
}
searchBox.oninput=searchDirectory;
searchBox.onkeydown=e=>{
  if(e.key==='Enter'){e.preventDefault();destinationList.querySelector('button')?.click()}
};
let displayedSite7;
const buildingCard7=$('buildingCard7');
buildingInfo7=(id,pose)=>{
  const record=seenSites.get(id);
  if(!buildingCard7||displayedSite7===record)return;
  buildingCard7.open=false;displayedSite7=record;buildingCard7.hidden=!record;
  if(!record)return;
  const m=record.meta;
  $('address7').textContent=[id,record.address,m.year?'Built '+m.year:''].filter(Boolean).join(' · ');
  $('identity7').textContent=[m.abbr,m.type,m.year?'':'Year unlisted'].filter(Boolean).join(' · ');
  const count=(m.parts||[]).reduce((n,i)=>n+(recordedDoors7[i]?.length||0),0);
  $('evidence7').textContent=m.facility?
    (record.facility.host?'UMN mapped extent. You are at the associated surface building. The interior is not modeled.':'UMN pedestrian crossing. The upper deck is walkable.'):[
    m.outlier?'UMN footprint · Separate local map':'UMN footprint',m.lidar?'roof height from 2022 LiDAR':'modeled roof height',
    m.photo?'photo reference':'',count?count+' mapped entrance'+(count===1?'':'s'):'',m.group?'housing complex reference':''
  ].filter(Boolean).join(' · ')+'. '+(m.photo||m.group?'Window spacing and hidden elevations are approximate.':'Exterior details are unverified.');
  const links=$('links7');links.replaceChildren();
  function link(text,url){
    if(!url||!url.startsWith('?match=')&&!/^https:\/\//.test(url))return;
    const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text;links.appendChild(a);
  }
  link('UMN building page',m.url);
  link('Reference photo',m.photo);
  link('Housing sample',m.group);
  if(m.facility)link('Campus map','https://campusmaps.umn.edu/');
  if(['02-383','02-489','02-377'].includes(id))link('Compare model','?match='+({'02-383':'bailey','02-489':'bell','02-377':'water-tower'})[id]);
  const lat=44.9764852-pose.z/111131-pose.x**2/1.42e12;
  const lon=-93.2353733+pose.x/(111506*Math.cos(lat*Math.PI/180));
  const heading=((360-pose.yaw*180/Math.PI)%360+360)%360;
  link('Street View nearby','https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat.toFixed(7)+','+lon.toFixed(7)+'&heading='+heading.toFixed(1)+'&pitch=5&fov=85');
};
if(typeof location!=='undefined'){
  const params=new URLSearchParams(location.search);
  if(!params.has('match')){
    const id=(params.get('building')||'').trim().toUpperCase();
    if(id&&seenSites.has(id)){
      const dest=arrival(seenSites.get(id));if(dest)teleport(dest);
    }else if(params.get('buildings')==='all'||id){
      toggleTravel();allSites7();
      if(id){searchBox.value=id;searchDirectory()}
    }else if(activeStop.buildingId)updateLocation();
  }
}
