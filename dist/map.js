'use strict';
const chart={x:0,z:0,scale:1.14,drag:null};
function drawChart(canvas,x,z,pixels,large){
  const ctx=canvas.getContext('2d');
  const w=canvas.width,h=canvas.height;
  const l=x-w/(pixels*2),t=z-h/(pixels*2),r=x+w/(pixels*2),b=z+h/(pixels*2);
  ctx.save();
  ctx.setTransform(1,0,0,1,-l*pixels,-t*pixels);
  const textLabels=[];
  eachTile([l,t,r,b],tile=>{
    ctx.save();
    ctx.beginPath();ctx.rect(tile.x*pixels-.35,tile.z*pixels-.35,tileSize*pixels+.7,tileSize*pixels+.7);ctx.clip();
    ctx.translate(tile.x*pixels,tile.z*pixels);
    paintPlan(ctx,tile,pixels,true);
    ctx.restore();
    if(large)for(const q of tile.buildings){
      if(q.id&&q.name&&q.x>l&&q.z>t&&q.x<r&&q.z<b)textLabels.push(q);
    }
  });
  ctx.scale(pixels,pixels);
  ctx.beginPath();ctx.moveTo(eastEnd.x,eastEnd.z);ctx.lineTo(westEnd.x,westEnd.z);
  ctx.strokeStyle='#8b918b';ctx.lineWidth=23;ctx.stroke();
  ctx.lineWidth=6;ctx.strokeStyle='#ede2cf';ctx.stroke();
  for(const route of riverCrossings){
    ctx.beginPath();
    for(const q of route.points)ctx.lineTo(...q);
    ctx.lineWidth=route.half*2;ctx.strokeStyle='#7b7f7b';ctx.stroke();
    ctx.lineWidth=route.half*.31;ctx.strokeStyle='#eee0c1';ctx.stroke();
  }
  for(const route of mallSpans){
    ctx.beginPath();
    for(const seg of route.segments){
      ctx.lineTo(seg.x,seg.z);
      ctx.lineTo(seg.x+seg.dx*seg.span,seg.z+seg.dz*seg.span);
    }
    ctx.lineWidth=route.half*2;ctx.strokeStyle='#897959';ctx.stroke();
    ctx.lineWidth=route.half*1.63;ctx.strokeStyle='#f8e7cb';ctx.stroke();
  }
  if(large&&pixels>1.36){
    ctx.fillStyle='#47713891';
    eachTile([l,t,r,b],tile=>{for(const [x,z,d] of tile.trees){
      const size=bound(d*.121,.65,2.7);
      ctx.fillRect(x-size,z-size,size*2,size*2);
    }});
  }
  ctx.restore();
  if(large){
    const placed=[];
    for(const [id,entry] of Object.entries(facilitiesGIS7)){
     if(id==='01-123'||pixels<1.15)continue;
     ctx.save();ctx.lineWidth=2.6;ctx.strokeStyle='#622247';ctx.setLineDash([8,6]);
     for(const rings of entry.bounds){
      for(const path of rings){
       ctx.beginPath();for(let i=0;i<path.length;i+=2)ctx.lineTo((path[i]-l)*pixels,(path[i+1]-t)*pixels);ctx.closePath();ctx.stroke();
      }
     }
     ctx.restore();
    }
    if(pixels>2.25){
     eachTile([l,t,r,b],tile=>{for(const shell of tile.buildings){
      for(const [x,z,,,,,,access] of doorRender7[shell.index]||[]){
       const px=(x-l)*pixels,py=(z-t)*pixels;
       ctx.fillStyle='#fff';ctx.fillRect(px-5,py-5,10,10);
       ctx.fillStyle=access==='yes'?'#125e9e':'#522336';ctx.fillRect(px-3.25,py-3.25,6.5,6.5);
      }
     }});
    }
    ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.lineWidth=5;ctx.strokeStyle='#fff9eae6';ctx.fillStyle='#32283a';ctx.lineJoin='round';
    const markers=[
      ['Mississippi River',-308,179,-1.49,'#22567a'],
      ['Mississippi River',-265,653,1.11,'#22567a'],
      ['Washington Avenue Bridge',-363,381,-bridgeYaw,'#684533'],
      ['Bridge No. 9',-456,-137,-1.01,'#684533'],
      ['10th Avenue Bridge',-677,-243,-1.35,'#684533']
    ];
    for(const [name,x,z,rot,color] of markers){
      const px=(x-l)*pixels,py=(z-t)*pixels;
      if(px<16||px>w-16||py<16||py>h-16||pixels<.61&&rot< -1)continue;
      ctx.save();ctx.translate(px,py);ctx.rotate(rot);
      ctx.fillStyle=color;ctx.font=name==='Mississippi River'?'italic bold 25px Georgia':'bold 19px system-ui';
      ctx.strokeText(name,0,0);ctx.fillText(name,0,0);ctx.restore();
      placed.push({x:px,y:py,half:Math.abs(Math.cos(rot))*108+8});
    }
    for(const row of [...survey.rail,...survey.transit]){
      const [x,z,name,line]=row,rail=line==='Green Line';
      const px=(x-l)*pixels,py=(z-t)*pixels;
      if(px<0||py<0||px>w||py>h||pixels<.77&&!rail)continue;
      const r=rail?15:pixels>1.1?12:7;
      ctx.fillStyle='#fff';ctx.fillRect(px-r-2,py-r-2,2*r+4,2*r+4);
      ctx.fillStyle=rail?'#207143':'#1b598a';ctx.fillRect(px-r,py-r,r*2,r*2);
      ctx.save();ctx.fillStyle='#fff';ctx.font='bold '+(r*1.35)+'px Arial';ctx.fillText(rail?'T':'B',px,py+1);ctx.restore();
      placed.push({x:px,y:py,half:r});
      const label=rail?name:name+' · '+line.split(' / ').slice(0,2).join(' / ');
      if(pixels>(rail?1.05:3.35)){
        const half=ctx.measureText(label).width/2;
        if(px>half&&px<w-half&&!placed.some(o=>Math.abs(o.x-px)<o.half+half&&Math.abs(o.y-py-30)<26)){
          ctx.strokeText(label,px,py+31);ctx.fillText(label,px,py+31);
          placed.push({x:px,y:py+31,half});
        }
      }
    }
    ctx.fillStyle='#32283a';
    textLabels.sort((a,b)=>(b.r-b.l)*(b.t-b.b)-(a.r-a.l)*(a.t-a.b));
    const mapped=new Set();
    for(const o of textLabels){
      if(mapped.has(o.id))continue;
      const x=(o.x-l)*pixels,y=(o.z-t)*pixels;
      const label=/^(08|09|10)-/.test(o.id)?o.id:(pixels>3.6?o.id+' · ':'')+o.name.replace('Northrop Memorial Auditorium','Northrop').replace('Coffman Memorial Union','Coffman Union');
      const half=ctx.measureText(label).width/2;
      if(x<half||x>w-half||placed.some(p=>Math.abs(x-p.x)<half+p.half+14&&Math.abs(y-p.y)<31))continue;
      mapped.add(o.id);placed.push({x,y,half});
      ctx.strokeText(label,x,y);ctx.fillText(label,x,y);
    }
    ctx.fillStyle='#14263ae3';
    const meters=[10,25,50,100,200,500].find(a=>a*pixels>100)||500;
    ctx.fillRect(20,h-33,meters*pixels,5);
    ctx.font='bold 21px system-ui';ctx.strokeText(meters+' m',20+meters*pixels/2,h-49);ctx.fillText(meters+' m',20+meters*pixels/2,h-49);
    ctx.strokeText('N',w-28,27);ctx.fillText('N',w-28,27);
  }
  ctx.save();
  if(!large){
    for(const [x,z,,line] of [...survey.transit,...survey.rail]){
      if(x<l||x>r||z<t||z>b)continue;
      const px=(x-l)*pixels,py=(z-t)*pixels;
      ctx.fillStyle='#fff';ctx.fillRect(px-7,py-7,14,14);
      ctx.fillStyle=line==='Green Line'?'#167245':'#18568c';ctx.fillRect(px-5,py-5,10,10);
    }
  }
  ctx.translate((player.x-l)*pixels,(player.z-t)*pixels);
  ctx.rotate(-player.yaw);
  ctx.beginPath();ctx.moveTo(0,-24);ctx.lineTo(16,14);ctx.lineTo(0,8);ctx.lineTo(-16,14);ctx.closePath();
  ctx.fillStyle='#8c1435';ctx.lineWidth=6;ctx.strokeStyle='#ffffff';ctx.stroke();ctx.fill();
  ctx.restore();
}
let miniKey='';
function updateMini(){
  const k=[Math.round(player.x),Math.round(player.z),Math.round(player.yaw*32)].join('/');
  if(k===miniKey)return;
  miniKey=k;
  drawChart($('mini'),player.x,player.z,1.44,false);
}
const plan=$('plan');
function renderMap(){
  plan.width=Math.round(plan.clientWidth*2);
  plan.height=Math.round(plan.clientHeight*2);
  drawChart(plan,chart.x,chart.z,chart.scale*2,true);
  const lat=44.9764852-chart.z/111131-chart.x**2/1.42e12;
  const lon=-93.2353733+chart.x/(111506*Math.cos(lat*Math.PI/180));
  const heading=((360-player.yaw*180/Math.PI)%360+360)%360;
  $('streetView').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat.toFixed(7)+','+lon.toFixed(7)+'&heading='+heading.toFixed(1)+'&pitch=2&fov=85';
  $('compare').href='https://www.google.com/maps/@?api=1&map_action=map&center='+lat.toFixed(6)+','+lon.toFixed(6)+'&zoom=17&basemap=satellite';
}
function locate(){
  mapPick7(activeStop.buildingId);chart.x=player.x;chart.z=player.z;chart.scale=1.1;
  renderMap();
}
function toggleMap(){
  clearInput();
  if(campusMap.open)campusMap.close();
  else{campusMap.showModal();locate()}
}
function zoomMap(factor){chart.scale=bound(chart.scale*factor,.23,5);renderMap()}
$('mapButton').onclick=toggleMap;
$('mapClose').onclick=toggleMap;
$('centerMap').onclick=locate;
$('zoomOut').onclick=()=>zoomMap(1/1.6);
$('zoomIn').onclick=()=>zoomMap(1.6);
plan.onwheel=e=>{e.preventDefault();zoomMap(e.deltaY>0?.83:1.2)};
plan.onpointerdown=e=>{
  plan.setPointerCapture(e.pointerId);chart.pick7=[e.clientX,e.clientY];chart.drag={x:e.clientX,z:e.clientY};
};
plan.onpointermove=e=>{
  if(!chart.drag)return;
  chart.x=bound(chart.x+(chart.drag.x-e.clientX)/chart.scale,-2420,5480);
  chart.z=bound(chart.z+(chart.drag.z-e.clientY)/chart.scale,-3690,2960);
  chart.drag={x:e.clientX,z:e.clientY};renderMap();
};
plan.onlostpointercapture=()=>chart.drag=null;


function mapPick7(id){
 const row=id&&seenSites.get(id),btn=$('goHere7');
 $('mapName7').textContent=row?[id,row.name,row.address].filter(Boolean).join(' · '):'Select a building to visit. Dashed outlines mark garages and tunnels.';
 btn.hidden=!row;
 btn.onclick=()=>{if(!row)return;const dest=arrival(row);if(dest){campusMap.close();teleport(dest)}};
}
plan.onpointerup=e=>{
 if(!chart.pick7||Math.hypot(e.clientX-chart.pick7[0],e.clientY-chart.pick7[1])>5)return;
 const rect=plan.getBoundingClientRect(),x=chart.x+(e.clientX-rect.left-rect.width/2)/chart.scale,z=chart.z+(e.clientY-rect.top-rect.height/2)/chart.scale;
 const site=tileFor(x,z).objects.find(shell=>shell.id&&inArea(shell.rings,x,z));
 const below=Object.entries(facilitiesGIS7).find(([,f])=>f.bounds.some(r=>inArea(r,x,z)));
 mapPick7(site?.id||below?.[0]);
};
