'use strict';
// Washington Avenue's rail trench is smoothed away in the 8 m elevation raster.
// Feather the cut into the original DEM rather than elevating the entire Mall.
function mallRoadGrade(x,z,y){
  if(x< -146||x>165||z<288||z>345)return y;
  const across=Math.abs(z-315.96+x*.0068);
  const edge=Math.max(0,Math.min(1,(21.94-across)/3.42));
  const length=Math.max(0,Math.min(1,(x+146)/92,(165-x)/111));
  const factor=edge*length*length*(3-2*length);
  return y+factor*(Math.min(y,-7.68+.002*x)-y);
}

// OSM ways 22915331 and 129357626. Coordinates are in the same local projection
// as survey.js. UMN walkway polygons 2944393 and 2944398 give 3.8 m clear decks.
// Each vertex stores x,z,elevation. Vertical grades are estimated between landings.
const mallSpans=[];
function initMallSpans(){
  if(mallSpans.length)return;
  function route(points,half,kind){
    let length=0;
    const segments=[];
    for(let i=1;i<points.length;i++){
      const [x,z,y]=points[i-1],[bx,bz,by]=points[i];
      const span=Math.hypot(bx-x,bz-z);
      const stairs=kind==='steps'||(kind==='east'&&(i===4||i===12));
      const count=stairs?Math.max(1,Math.ceil(Math.abs(by-y)/.18)):
        Math.ceil(Math.max(span/2.3,Math.abs(by-y)/.075));
      segments.push({x,z,y,dx:(bx-x)/span,dz:(bz-z)/span,dy:by-y,
        yaw:-Math.atan2(bz-z,bx-x),start:length,span,stairs,count});
      length+=span;
    }
    mallSpans.push({length,segments,half,kind});
  }
  function land(x,z){return [x,z,ground(x,z)+.04]}
  route([land(-27.71,283.84),land(-27.7,288),[-27.68,295.06,-1.65],[-31.17,297.01,-1.59],
    [-33.42,298.84,-1.47],[-34.66,300.22,-1.37],[-36.70,302.48,-1.19],
    [-38.38,304.24,-1.08],[-39.84,306.53,-.99],[-41.06,308.69,-.91],
    [-41.86,311.22,-.85],[-42.30,313.77,-.82],[-42.38,316.45,-.81],
    [-42.12,319.02,-.82],[-41.56,321.60,-.85],[-40.69,324.08,-.91],
    [-39.50,326.16,-1.01],[-38.12,328.28,-1.12],[-36.46,330.36,-1.22],
    [-29.90,336.57,-1.54],[-27.32,337.73,-1.61],land(-27.21,346.72)],1.92,'west');
  route([land(30.57,283.75),land(30.59,288.25),[30.61,293.81,-1.69],
    [34.05,296.32,-1.64],[36.55,298.17,-.49],[42.99,306.56,-.38],
    [44.91,310.49,-.34],[45.49,315.72,-.32],[44.91,321.06,-.37],
    [42.99,324.75,-.48],[39.67,329.42,-.63],[37.53,332,-.77],
    [36.49,333.13,-1.49],[31.13,337.22,-1.6],land(31.13,346.7)],1.91,'east');

  // Stairways beside the two bus platforms. Each branch runs from the street
  // toward an open landing shared with the curved pedestrian bridge.
  route([land(-16.2,298.68),[-27.63,298.68,-1.65],[-31.17,297.01,-1.59]],1.34,'steps');
  route([land(20.12,298.18),[28.05,298.14,-1.69],[31.34,298.01,-1.66],[34.05,296.32,-1.64]],1.35,'steps');
  route([land(-16.16,333.86),[-24.3,333.92,-1.63],[-27.42,333.97,-1.62],[-27.32,337.73,-1.61]],1.34,'steps');
  route([land(21.29,333.54),[28.22,333.55,-1.62],[31.14,333.49,-1.61],[31.13,337.22,-1.6]],1.34,'steps');
}

function mallBridgeAt(x,z){
  if(x< -46||x>49||z<281||z>350)return null;
  initMallSpans();
  let hit=null,nearest=Infinity;
  for(const route of mallSpans){
    const {segments,half,length,kind}=route;
    for(const seg of segments){
      const rx=x-seg.x,rz=z-seg.z,u=rx*seg.dx+rz*seg.dz;
      if(u< -half||u>seg.span+half)continue;
      if(seg===segments[0]&&u<0||seg===segments.at(-1)&&u>seg.span)continue;
      const offset=rz*seg.dx-rx*seg.dz;
      const run=Math.max(0,Math.min(seg.span,u));
      const dist=offset*offset+(run-u)**2;
      if(dist>half*half||dist>=nearest)continue;
      const along=seg.start+run;
      const y=seg.y+seg.dy*run/seg.span;
      const rail=kind==='steps' ? along>.85&&along<segments[0].span-.53 : z>300.1&&z<331;
      hit={y,offset,along,length,half,rail};
      nearest=dist;
    }
  }
  if(hit)return hit;
  for(const side of [-1,1]){
    const face=side<0?296.53-x*.0094:335.8-x*.007;
    const run=(z-face)*side;
    const center=side<0?1.44:1.8,half=side<0?29.25:26.28;
    if(run<0||run>7||Math.abs(x-center)>half)continue;
    const end=ground(x,face+7*side);
    const top=side<0?-1.67:-1.61;
    return {y:top+(end-top)*run/7,offset:x-center,along:run,length:7,half,rail:false};
  }
  return null;
}

function buildMallBridges(){
  initMallSpans();
  const curb=0xe2d9c2,concrete=0xcac1af,black=0x313940,silver=0xb1bec0,brickFace=0x904d39;
  for(const route of mallSpans){
    const {segments,half,kind}=route;
    for(const [index,seg] of segments.entries()){
      const {span,count,dx,dz,yaw}=seg;
      const width=span/count;
      for(let i=0;i<count;i++){
        const d=(i+.5)*width;
        const x=seg.x+dx*d,z=seg.z+dz*d;
        const top=seg.y+seg.dy*d/span;
        // Mitered, overlapping voxel slabs avoid seams where OSM bearings change.
        const extension=neighbor=>neighbor?half*Math.tan(Math.abs(neighbor.yaw-yaw)/2):0;
        const before=i===0?Math.min(1.1,Math.abs(extension(segments[index-1]))):0;
        const after=i===count-1?Math.min(1.1,Math.abs(extension(segments[index+1]))):0;
        const shift=(after-before)/2,w=width+before+after+.025;
        function piece(offset,base,len,h,depth,color,kind='solid',advance=shift){
          rotatedBox(x+dx*advance-dz*offset,top+base,z+dz*advance+dx*offset,
            len,h,depth,color,kind,yaw);
        }
        const sidewalk=kind==='steps',slab=sidewalk?.38:.57;
        piece(0,-slab,w,slab,half*2,concrete,'paving');
        if(!sidewalk)piece(0,-.75,w,.21,half*1.69,0xb8ae99,'stone');
        const rail=sidewalk?index===0:z>298.2&&z<333.5;
        if(!rail)continue;
        for(const side of [-1,1]){
          const edge=side*(half-.11);
          piece(edge,-.28,w,.43,.25,curb,'stone');
          piece(edge,1.12,w,.086,.112,silver);
          piece(edge,.96,w,.067,.086,black);
          piece(edge,.29,w,.065,.083,black);
          const bars=Math.max(1,Math.ceil(width/.28));
          for(let k=0;k<bars;k++){
            const thick=k===0?.084:.043;
            piece(edge,.13,thick,1.01,thick,black,'solid',((k+.5)/bars-.5)*width);
          }
        }
      }
    }
  }
  // Retaining walls and their pavement follow OSM 186225868/186225869.
  for(const side of [-1,1]){
    const center=side<0?1.44:1.8,half=side<0?29.25:26.28,top=side<0?-1.67:-1.61;
    const panels=24,width=half*2/panels;
    for(let j=0;j<panels;j++){
      const x=center-half+(j+.5)*width;
      const face=side<0?296.53-x*.0094:335.8-x*.007;
      const bottom=mallRoadGrade(x,316,-3)-.63;
      box(x,bottom,face,width+.02,top-bottom,.41,brickFace,'brick');
      box(x,top-.11,face,width+.03,.37,.62,curb,'stone');
      box(x,top+1.13,face,width+.03,.1,.1,silver);
      box(x,top+.47,face,width+.03,.075,.09,black);
      for(let k=0;k<8;k++)box(x+width*((k+.5)/8-.5),top+.26,face,.055,.9,.056,black);
      const end=ground(x,face+7*side);
      for(let i=0;i<7;i++){
        const y=top+(end-top)*(i+.5)/7;
        box(x,y-.39,face+side*(i+.5),width+.02,.39,1.025,concrete,'paving');
      }
    }
  }
  // Mapped elms in the north apron.
  for(const [x,z] of [[-21.7,293.7],[24.9,293.4]]){
    const y=mallBridgeAt(x,z).y;
    box(x,y-.06,z,2.18,.17,2.12,0x6d5036,'bark');
    for(const side of [-1,1]){
      box(x+side*1.1,y-.04,z,.14,.25,2.32,curb,'stone');
      box(x,y-.04,z+side*1.1,2.08,.25,.14,curb,'stone');
    }
  }
  return finishMeshes();
}
