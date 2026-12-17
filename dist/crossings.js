'use strict';
// South-west to north-east centerlines in the Northrop AEQD frame. Widths
// follow the OSM bridge outlines, including sidewalks and shoulders.
const riverCrossings=[
  {id:'tenth',half:10.45,crown:1.23,points:[
    [-820.44,128.10],[-815.28,103.10],[-813.41,96.85],[-806.78,81.45],
    [-799.43,67.12],[-728.58,-61.30],[-715.46,-86.60],[-706.15,-108.53],
    [-693.87,-154.08],[-655.34,-341.73],[-648.57,-367.87],[-639.69,-391.90],
    [-633.76,-404.56],[-584.46,-490.48]
  ]},
  {id:'interstate',half:28.8,crown:2.62,points:[
    [-808.37,-97.08],[-792.39,-146.67],[-735.65,-352.05],[-712.10,-432.10],[-683.80,-535.22]
  ]},
  {id:'greenway',half:3.79,crown:.54,points:[
    [-552.94,-8.15],[-539.92,-18.20],[-524.96,-32.43],[-504.03,-59.38],[-388.27,-244.76]
  ]}
];
for(const route of riverCrossings){
  route.segments=[];
  route.length=0;
  for(let i=1;i<route.points.length;i++){
    const [x,z]=route.points[i-1],[bx,bz]=route.points[i];
    const length=Math.hypot(bx-x,bz-z);
    const dx=(bx-x)/length,dz=(bz-z)/length;
    route.segments.push({x,z,dx,dz,yaw:-Math.atan2(dz,dx),start:route.length,length});
    route.length+=length;
  }
}
function crossingHeight(route,along){
  // Match the DEM at each abutment. The bare-earth DEM drops to the river
  // between them, so only the two banks control the deck grade.
  if(route.a===undefined){
    route.a=ground(...route.points[0])+.06;
    route.b=ground(...route.points.at(-1))+.06;
  }
  const t=along/route.length;
  return route.a+(route.b-route.a)*t+4*route.crown*t*(1-t);
}
function crossingAt(x,z){
  if(x< -847||x> -378||z>141||z< -569)return null;
  for(const route of riverCrossings){
    const {half,length,segments}=route;
    let nearest=half*half,hit=null;
    for(const segment of segments){
      const {x:sx,z:sz,dx,dz,start,length:span}=segment;
      const u=(x-sx)*dx+(z-sz)*dz;
      if(u< -half||u>span+half)continue;
      if((start===0&&u<0)||(segment===segments.at(-1)&&u>span))continue;
      const offset=(z-sz)*dx-(x-sx)*dz;
      const clipped=Math.max(0,Math.min(span,u));
      const distance=offset*offset+(u-clipped)**2;
      if(distance>nearest)continue;
      nearest=distance;
      const along=start+clipped;
      hit={y:crossingHeight(route,along),along,length,offset,half};
    }
    if(hit)return hit;
  }
  return null;
}
function buildCrossings(){
  const rock=0xb7ac96,light=0xe6dfc7,rail=0x354047,steel=0x4a4543;
  for(const route of riverCrossings){
    const {id,half,length,segments}=route;
    const motorway=id==='interstate',greenway=id==='greenway';
    const position=(s,o=0)=>{
      const seg=segments.find(item=>s<=item.start+item.length)||segments.at(-1);
      const d=s-seg.start;
      return {x:seg.x+d*seg.dx-o*seg.dz,z:seg.z+d*seg.dz+o*seg.dx,
        y:crossingHeight(route,s),yaw:seg.yaw};
    };
    function part(s,o,bottom,w,h,d,color,kind='solid'){
      const p=position(s,o);
      rotatedBox(p.x,p.y+bottom,p.z,w,h,d,color,kind,p.yaw);
    }
    function pier(s,o,w,d,cap,color){
      const p=position(s,o);
      const bottom=ground(p.x,p.z)-2.5;
      const height=p.y-cap-bottom;
      if(height<=0)return;
      rotatedBox(p.x,bottom,p.z,w,height,d,color,'stone',p.yaw);
      part(s,o,-cap-.76,w+1.1,.79,d+.95,light,'stone');
    }

    // Split at every change in bearing so the surface and walkable path
    // follow the same curve. Short overlapping treads hide small grade changes.
    for(const segment of segments){
      const steps=Math.ceil(segment.length/(motorway?10:7.6));
      const width=segment.length/steps;
      const index=segments.indexOf(segment);
      const startAngle=segments[index-1]?.yaw??segment.yaw;
      const endAngle=segments[index+1]?.yaw??segment.yaw;
      for(let j=0;j<steps;j++){
        const s=segment.start+(j+.5)*width;
        const turn=Math.max(j===0?Math.abs(startAngle-segment.yaw):0,
          j===steps-1?Math.abs(endAngle-segment.yaw):0);
        const w=width+.08+half*Math.tan(turn*.5)*2;
        const slab=motorway?1.6:greenway?.66:1.05;
        part(s,0,-slab,w,slab,half*2,motorway?0x94989b:greenway?0xbfb49f:0x696e72,'stone');
        for(const side of [-1,1]){
          const outer=side*(half-.17);
          part(s,outer,-.2,w,.56,.32,light,'stone');
          if(motorway){
            part(s,outer,.36,w,.79,.31,0xa7b1b8);
            part(s,side*.48,0,w,1.09,.52,0xbab9af,'stone');
            part(s,side*24.6,.004,w,.02,.21,0xfffce8);
            part(s,side*4.4,.004,w,.02,.19,0xfbd157);
          }else{
            part(s,outer,1.18,w,.12,.13,rail);
            part(s,outer,.74,w,.075,.09,rail);
            for(const shift of [-.25,.25])part(s+shift*width,outer,.33,.13,.94,.13,rail);
          }
        }
        if(greenway){
          part(s,-1.33,.002,w,.017,4.21,0x70787b);
          part(s,.82,.027,w,.012,.14,0xf9f9ec);
          part(s,-1.22,.026,2,.012,.13,0xffcf48);
          for(const side of [-1,1])part(s,side*2.85,-1.53,w,.94,.55,steel);
        }else if(!motorway){
          for(const side of [-1,1]){
            part(s,side*.14,.005,w,.013,.11,0xfed252);
            part(s,side*4.23,.005,w,.015,.17,0xfffbe9);
            part(s,side*7.5,0,w,.067,5.7,0xcec5b4,'stone');
            part(s,side*4.72,.01,w,.24,.35,light,'stone');
          }
          part(s,6.43,.071,w,.016,2.77,0x617778);
          part(s,6.43,.09,2,.017,.11,0xfce8aa);
        }
      }
    }

    if(motorway){
      // Twin concrete box girders. Main channel span 504 ft.
      const piers=[101,254.62,330.21];
      for(const s of piers)for(const side of [-1,1]){
        const o=side*14.45;
        pier(s,o,4.77,12.5,5.4,0xbfc4c4);
        for(let k=0;k<4;k++)part(s,o,-8.65+k,5.8+k*1.2,1.1,14.5+k*1.93,0xbfc4c4,'stone');
      }
      for(let s=5;s<length;s+=10){
        const depth=3.65+5.65*Math.pow(Math.max(0,1-Math.min(...piers.map(p=>Math.abs(s-p)))/67),2);
        for(const side of [-1,1]){
          part(s,side*14.45,-depth,10.95,depth-1.48,20.5,0xc3c7c7,'stone');
          for(let lane=1;lane<=4;lane++)part(s,side*(4.4+lane*4.04),.013,3.12,.02,.13,0xfffdf6);
        }
      }
    }else if(greenway){
      // Bridge No. 9. Pier stations follow the projections of the masonry
      // cutwaters on OSM way 1547279976.
      const breaks=[0,27.5,52.3,85.7,160.2,234.9,260.6,length];
      for(const s of breaks.slice(1,-1))pier(s,0,4.3,9.25,2.16,0x938579);
      for(let j=1;j<breaks.length;j++){
        const run=breaks[j]-breaks[j-1],large=run>50;
        const bays=large?10:4,unit=run/bays,depth=large?8.8:3.85;
        for(const side of [-1,1])for(let i=0;i<bays;i++){
          const s=breaks[j-1]+i*unit,o=side*2.96;
          part(s+unit/2,o,-depth,unit+.36,.56,.46,steel);
          part(s,o,-depth,.47,depth-.82,.5,steel);
          for(let k=0;k<6;k++){
            const f=(k+.5)/6;
            const y=-depth+.38+(depth-1.72)*(i%2?f:1-f);
            part(s+unit*f,o,y-.24,unit/6+.13,(depth-1.72)/6+.42,.36,0x674b3f);
          }
        }
      }
    }else{
      // Tenth Avenue: two 265.5 ft main arches with three 93 ft spans to the
      // southwest and two to the northeast. Approach spans are beam-supported.
      const arches=[234.0,262.35,290.70,319.05,399.98,480.91,509.26,537.61];
      for(const s of arches) pier(s,0,4.8,15.2,1.59,rock);
      for(let j=1;j<arches.length;j++){
        const start=arches[j-1],run=arches[j]-start;
        const count=run>50?32:14;
        const rise=run>50?18.4:6.2;
        for(let i=0;i<count;i++){
          const t=(i+.5)/count,s=start+t*run;
          const crown=-3.37-rise*(2*t-1)**2;
          const thickness=1.66+4*rise*Math.abs(2*t-1)/count;
          for(const side of [-1,1]){
            part(s,side*5.54,crown-thickness,run/count+.24,thickness,2.24,rock,'stone');
            if(i%2===0)part(s,side*5.54,crown-.4,.83,-crown-.54,1.07,light,'stone');
          }
        }
      }
      for(const [start,end,bays] of [[0,arches[0],9],[arches.at(-1),length,5]]){
        for(let i=0;i<bays;i++){
          const run=(end-start)/bays,s=start+i*run;
          if(i)for(const side of [-1,1])pier(s,side*5.4,1.61,1.69,1.45,rock);
          for(const side of [-1,1])part(s+run/2,side*5.4,-1.83,run+.58,.86,1.31,rock,'stone');
        }
      }
    }
    const interval=motorway?52:greenway?32:26;
    for(let s=interval*.5;s<length;s+=interval){
      for(const side of greenway?[-1]:[-1,1]){
        const o=side*(half-.47),h=motorway?11:greenway?4.5:7;
        part(s,o,0,.19,h,.19,rail);
        part(s,o,.06,.37,.84,.37,rail);
        if(!motorway&&!greenway){
          part(s,o,h-.05,.52,.72,.52,0xffecb0,'lit');
          part(s,o,h+.67,.7,.19,.7,rail);
          part(s,o,h+.85,.39,.2,.39,rail);
        }else{
          part(s,o-side*.73,h-.1,.2,.18,1.6,rail);
          part(s,o-side*1.53,h-.26,.69,.21,.63,0xfff2c8,'lit');
        }
      }
    }
  }
  return finishMeshes();
}
