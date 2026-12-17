'use strict';
// OSM crossing ways, lane counts, and mapped objects in the Northrop AEQD frame.
// A traffic control node describes an intersection. Its heads sit at the curb,
// offset from the node using the bearings and widths of the approach roads.
const roadLabels=new Map();
let roadLabelMaterial;
function buildRoadFurniture(){
  const {props,draw}=survey.road5;
  const atlas=document.createElement('canvas');
  atlas.width=2048;atlas.height=1024;
  const g=atlas.getContext('2d');
  function addLabel(name){
    if(roadLabels.has(name))return;
    const n=roadLabels.size,x=(n%8)*256,y=Math.floor(n/8)*64;
    roadLabels.set(name,[(x+2)/2048,(x+254)/2048,1-(y+62)/1024,1-(y+2)/1024]);
    g.fillStyle=name==='STOP'?'#bd2924':'#11644f';
    g.fillRect(x,y,256,64);
    g.fillStyle='#f5f3de';g.textAlign='center';g.textBaseline='middle';
    g.font=name==='STOP'?'bold 55px Arial':'bold 32px Arial';
    g.fillText(name,x+128,y+34,240);
  }
  addLabel('STOP');
  for(const p of props){
    const [kind,x,z,yaw,n,label]=p;
    const tile=tileFor(x,z);
    (tile.fittings??=[]).push(p);
    if(label&&kind==='signal')addLabel(label);
    const size=kind==='hydrant'?.43:kind==='waste_basket'?.51:kind==='bench'?.54:.16;
    barrier(x,z,size,size);
  }
  const map=new THREE.CanvasTexture(atlas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  roadLabelMaterial=new THREE.MeshBasicMaterial({map});
  for(const row of draw){
    const path=row.at(-1);
    for(let i=0;i<path.length;i++)path[i]*=.1;
    const [l,b,r,t]=boundsOf(path);
    const margin=row[0]===0?row[3]*.5+.8:row[2]*.5+.8;
    eachTile([l-margin,b-margin,r+margin,t+margin],tile=>(tile.markings??=[]).push(row));
  }
  delete survey.road5;
}

function paintRoadFurniture(ctx,tile,overview){
  if(overview||!tile.markings)return;
  ctx.save();
  ctx.lineCap='butt';ctx.lineJoin='round';
  const white='#fffcdf',yellow='#fac742';
  for(const row of tile.markings){
    const p=row.at(-1);
    // Construct perpendicular offsets at each vertex, keeping dashes continuous
    // around bends and across terrain tile boundaries.
    function stroke(side,width,color,dash=[]){
      ctx.beginPath();
      for(let i=0;i<p.length;i+=2){
        const a=Math.max(0,i-2),b=Math.min(p.length-2,i+2);
        const dx=p[b]-p[a],dz=p[b+1]-p[a+1],k=side/(Math.hypot(dx,dz)||1);
        const x=p[i]-k*dz,z=p[i+1]+k*dx;
        if(i===0)ctx.moveTo(x,z);else ctx.lineTo(x,z);
      }
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();
    }
    if(row[0]===0){
      const [,lanes,forward,w]=row;
      for(let i=1;i<lanes;i++){
        const offset=w*(.5-i/lanes);
        if(i===forward){
          stroke(offset-.133,.155,yellow);
          stroke(offset+.133,.155,yellow);
        }else stroke(offset,.19,white,[3.05,8.9]);
      }
      if(!forward){
        stroke(-w*.5+.21,.16,yellow);
        stroke(w*.5-.21,.17,white);
      }
    }else{
      const [,mode,w]=row;
      stroke(0,w+.14,'#77797b');
      if(mode===0||mode===2){
        for(const side of [-1,1])stroke(side*(w/2-.12),.22,white);
      }
      if(mode===1||mode===2)stroke(0,w-.04,white,[.52,.57]);
    }
  }
  ctx.restore();
}

function renderRoadFurniture(tile,group){
  if(!tile.fittings)return;
  const labels={positions:[],uv:[],faces:[]};
  const silver=0xacb5b5,dark=0x303b40,black=0x20282a,yellow=0xe6aa26;
  for(const [kind,x,z,a,n,name] of tile.fittings){
    const y=ground(x,z),{part,at}=fixture(x,y,z,a);
    const metal=(u,h,v,w,t,d,c=dark)=>part(u,h,v,w,t,d,c,'metal');
    function panel(label,u,h,v,w,t){
      const [px,pz]=at(u,v),dx=w*.5*Math.cos(a),dz=-w*.5*Math.sin(a);
      const [l,r,b,top]=roadLabels.get(label),k=labels.positions.length/3;
      labels.positions.push(px-dx,y+h,pz-dz,px+dx,y+h,pz+dz,px+dx,y+h+t,pz+dz,px-dx,y+h+t,pz-dz);
      labels.uv.push(l,b,r,b,r,top,l,top);labels.faces.push(k,k+1,k+2,k,k+2,k+3);
    }
    if(kind==='lamp'){
      const tall=n>5.4;
      metal(0,-.28,0,.31,.82,.31);
      metal(0,.5,0,.221,.22,.221);
      metal(0,.69,0,.129,n-.7,.129);
      if(tall){
        for(let i=0;i<3;i++)metal(0,n-.42+.15*i,.23+.35*i,.123,.19,.54);
        metal(0,n-.06,1.43,.37,.15,1.15);
        part(0,n-.139,1.62,.34,.089,.73,0xfff2c8,'lit');
      }else{
        metal(0,n-.08,0,.44,.14,.44);
        part(0,n+.06,0,.35,.48,.35,0xfff5d9,'lit');
        metal(0,n+.54,0,.47,.1,.47);
        metal(0,n+.64,0,.25,.12,.25);
      }
    }else if(kind==='signal'){
      const arm=n+.77;
      part(0,-.31,0,.49,.57,.49,0xaea698,'stone');
      metal(0,.22,0,.282,.61,.282);
      metal(0,.825,0,.171,5.73,.171);
      metal(-arm/2,6.23,0,arm+.18,.165,.15);
      for(let i=0;i<4;i++)metal(-.17-.211*i,5.68+.147*i,0,.27,.183,.118);
      const head=-n+.81;
      metal(head,5.08,0,.56,1.42,.325,yellow);
      metal(head,5.13,.172,.445,1.32,.11,black);
      for(let j=0;j<3;j++){
        const h=5.225+.405*j;
        const active=Math.abs(Math.sin(a))>.65?j===0:j===2;
        const c=active?(j===0?0x32ed9c:0xff4033):[0x184039,0x574023,0x532a25][j];
        part(head,h,.242,.262,.26,.082,c,active?'lit':'glass');
        metal(head,h+.26,.325,.35,.045,.265,black);
        for(const s of [-1,1])metal(head+s*.154,h+.135,.303,.04,.13,.19,black);
      }
      // Pedestrian head, push-button housing and a small inset white walking figure.
      metal(0,2.49,.145,.55,.61,.25,yellow);
      metal(0,2.53,.283,.47,.52,.075,black);
      for(const [u,h,w,t] of [[0,.34,.071,.071],[0,.192,.071,.139],[-.066,.235,.091,.05],
        [.061,.192,.072,.046],[-.051,.119,.058,.092],[.052,.114,.066,.095],[-.085,.068,.055,.056],[.093,.066,.065,.05]]){
        part(u,2.54+h,.329,w,t,.029,0xfffaeb,'lit');
      }
      metal(0,.87,.118,.211,.39,.15,yellow);
      metal(0,.96,.218,.112,.112,.064,black);
      if(name){
        const w=Math.min(3.65,Math.max(1.76,name.length*.153));
        metal(-w/2-.12,4.02,0,w+.085,.605,.115,silver);
        panel(name,-w/2-.12,4.065,.065,w,.518);
      }
    }else if(kind==='stop'){
      metal(0,-.151,0,.085,2.63,.085,silver);
      for(let i=-2;i<=2;i++){
        const w=.794-.123*Math.max(0,Math.abs(i)-.5);
        metal(0,2.203+i*.154,.064,w,.155,.07,0xf2f0df);
        metal(0,2.224+i*.144,.114,w-.066,.145,.045,0xbf2b29);
      }
      panel('STOP',0,2.181,.145,.648,.213);
    }else if(kind==='hydrant'){
      const red=0xc13925;
      metal(0,-.143,0,.358,.34,.358,red);
      metal(0,.172,0,.267,.61,.267,red);
      metal(0,.726,0,.374,.074,.374,red);
      metal(0,.8,0,.284,.104,.284,red);
      metal(0,.904,0,.111,.057,.111,silver);
      for(const s of [-1,1]){
        metal(s*.171,.45,0,.137,.155,.155,red);
        metal(s*.244,.447,0,.042,.165,.165,silver);
        metal(s*.28,.492,0,.052,.073,.073,red);
      }
      metal(0,.35,.164,.184,.18,.123,silver);
      metal(0,.33,.229,.22,.22,.066,red);
      metal(0,.398,.278,.081,.081,.053,silver);
    }else if(kind==='rack'||kind==='bollard'||kind==='locker'){
      for(let j=0;j<n;j++){
        const u=(j-(n-1)*.5)*.9;
        if(kind==='locker'){
          metal(u,-.06,0,.84,1.19,1.85,0x67777a);
          metal(u,.03,.931,.74,1,.038,0xa2b0b0);
          metal(u+.27,.46,.972,.067,.17,.055,black);
        }else if(kind==='bollard'){
          metal(u,-.14,0,.122,1.06,.122);
          metal(u,.411,0,.071,.064,.643);
          metal(u,.752,0,.071,.064,.643);
          for(const s of [-1,1])metal(u,.411,s*.3,.071,.401,.063);
        }else{
          for(const s of [-1,1]){
            metal(u,-.11,s*.361,.074,.823,.074);
            metal(u,.68,s*.298,.074,.116,.156);
            metal(u,.01,s*.36,.168,.046,.158);
          }
          metal(u,.746,0,.074,.077,.494);
        }
      }
    }else if(kind==='bench'&&Math.abs(x)<47&&z>35&&z<330){
      // Bench nodes on the Mall specify gray stone, three places and no back.
      for(const side of [-1,1]){
        part(side*.652,-.057,0,.408,.143,.6,0x8f8b84,'stone');
        part(side*.652,.073,0,.302,.272,.412,0x908e88,'stone');
      }
      part(0,.323,0,1.986,.166,.593,0xb8b7b3,'stone');
      part(0,.486,0,1.968,.024,.574,0xd4d1cb,'stone');
    }else if(kind==='bench'){
      for(const s of [-1,1]){
        metal(s*.64,-.13,0,.104,.56,.476);
        metal(s*.64,.38,-.26,.083,.517,.089);
      }
      for(let j=-1;j<=1;j++)part(0,.405,.159*j,1.83,.08,.142,0x956444,'wood');
      for(let j=0;j<2;j++)part(0,.588+.155*j,-.209,1.83,.132,.079,0x996847,'wood');
    }else if(kind==='waste_basket'){
      metal(0,-.087,0,.544,.83,.544);
      metal(0,.74,0,.59,.083,.59,black);
      for(const s of [-1,1])metal(s*.245,.822,0,.072,.175,.51);
      metal(0,.987,0,.592,.087,.594);
      metal(0,1.074,0,.462,.057,.463);
    }
  }
  group.add(finishMeshes());
  if(labels.positions.length){
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(labels.positions,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(labels.uv,2));
    geometry.setIndex(labels.faces);
    group.add(new THREE.Mesh(geometry,roadLabelMaterial));
  }
}
