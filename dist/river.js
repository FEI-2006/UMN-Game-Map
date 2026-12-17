'use strict';
// Water follows the mapped shoreline. The local USGS river surface sits at
// approximately 222.7 m above sea level. Pixel ripples drift south along it.
const riverTime={value:0},riverLevel=-35.17;
function makeRiver(){
  const mat=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
  mat.onBeforeCompile=s=>{
    s.uniforms.flowTime=riverTime;
    s.vertexShader='varying vec3 riverPos;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n riverPos=position;');
    s.fragmentShader='varying vec3 riverPos; uniform float flowTime;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec2 v=riverPos.xz;
      float d=length(cameraPosition-riverPos);
      float q=clamp((cameraPosition.y-riverPos.y)/max(1.,d),0.,1.);
      vec2 group=floor(vec2(v.x*.39,(v.y-flowTime*.49)*1.97));
      float rnd=fract(52.982*fract(dot(group,vec2(.06711,.00584))));
      float pulse=.5+.5*sin(flowTime*1.5+floor(group.x)*2.14+group.y*.861);
      float swell=.52+.19*sin(v.y*.36+v.x*.087-flowTime*.45)+.12*sin(v.y*1.21-v.x*.18-flowTime*.81);
      vec3 col=mix(vec3(.084,.275,.317),vec3(.188,.385,.43),swell);
      col=mix(col,vec3(.38,.615,.717),pow(1.-q,3.)*.75);
      col*=1.+(rnd-.5)*.23*(1.-smoothstep(95.,420.,d));
      col+=vec3(.23,.32,.33)*smoothstep(.91,.983,pulse*rnd)*(1.-smoothstep(75.,335.,d));
      diffuseColor.rgb=col;
    `);
  };
  for(const rings of survey.river){
    const pts=rings.map(r=>{
      const path=[];for(let i=0;i<r.length;i+=2)path.push(new THREE.Vector2(r[i],r[i+1]));
      return path;
    });
    const geo=new THREE.BufferGeometry(),v=[];
    const triangles=THREE.ShapeUtils.triangulateShape(pts[0],pts.slice(1));
    for(const loop of pts)for(const point of loop)v.push(point.x,riverLevel,point.y);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(triangles.flat());
    const water=new THREE.Mesh(geo,mat);water.frustumCulled=false;scene.add(water);
    // Irregular, low riprap at the toe of the bluff. Leave the west lawn open.
    const bank=pts[0];
    for(let i=0;i<bank.length;i++){
      const a=bank[i],b=bank[(i+1)%bank.length],len=a.distanceTo(b);
      if(len>160)continue;
      for(let u=0;u<len;u+=1.8+random()*2.06){
        const x=a.x+(b.x-a.x)*u/len,z=a.y+(b.y-a.y)*u/len;
        if(x< -1150||x>255||z< -730||z>870)continue;
        if(x< -350&&z>0&&z<328)continue;
        if(originalHeight(x,z)>-33.8)continue;
        rotatedBox(x,riverLevel-.74,z,1.25+random()*1.1,.8+random()*.67,1.1+random(),pick([0x928d79,0x726f65,0xa19783,0x847d6b]),'stone',random()*2);
      }
    }
  }
  finishMeshes();
}
function bridgeDetails(){
  // Pre-renovation reference. Tony Webster, 2007, and Michael Hicks, 2014.
  // https://commons.wikimedia.org/wiki/File:Washington_Avenue_Bridge_University_of_Minnesota-Twin_Cities_(17628496993).jpg
  // https://commons.wikimedia.org/wiki/File:Washington_Avenue_Bridge_pedestrian_enclosure.jpg
  // https://commons.wikimedia.org/wiki/File:WashAveBridgeWestEnd.jpg
  // https://commons.wikimedia.org/wiki/File:Entrance_to_Washington_Street_Bridge,_east_side.jpg
  // UMN schedules changes to rails, lighting and signs during July–December 2026.
  // https://cpm.umn.edu/washington-ave-pedestrian-bridge-improvements
  const point=(s,v)=>[eastEnd.x-cosBridge*s+sinBridge*v,eastEnd.z+sinBridge*s+cosBridge*v];
  function element(s,v,y,w,h,d,color,kind='solid',tilt=0){
    const [x,z]=point(s,v);
    rotatedBox(x,bridgeDeck(s)+y,z,w,h,d,color,kind,bridgeYaw+tilt);
  }
  // OSM 1579871891 and 1579871892 define the widened approaches. The existing
  // slab and collision corridor set the minimum clearance along the main span.
  const north=[[0,-18.71],[1.99,-18.71],[8.51,-14.73],[15.01,-12.86],[97.79,-9.79],
    [360.65,-11.1],[376.01,-10.6],[414.1,-12.93]];
  const south=[[0,14.54],[2.75,14.54],[34.54,12.8],[373.44,11.2],
    [392.95,12.24],[395.11,12.39],[397.7,12.34],[414.17,12.82]];
  function edge(s,side){
    const pts=side<0?north:south;
    for(let k=1;k<pts.length;k++){
      const [x,a]=pts[k-1],[y,b]=pts[k];
      if(s<=y)return side*Math.max(12,Math.abs(a+(b-a)*(s-x)/(y-x)));
    }
    return pts.at(-1)[1];
  }
  // The visible roof overhang is wider than the glass enclosure. OSM roof
  // 287798023 spans about 12.2 m. Keep the historic game corridor centered.
  const step=span/96,iron6=0x798186,silver=0xb8bcb9,wine=0x71172b,trim=0x561e27;
  for(let j=0;j<96;j++){
    const s=step*(j+.5);
    element(s,0,3.49,step+.04,.22,12.22,0x999693,'metal');
    element(s,0,3.428,step+.03,.092,12.18,0xeee9dc);
    element(s,0,3.38,step+.03,.052,2.19,0x494a47,'metal');
    for(let k=0;k<3;k++)element(s+step*(k/3-.333),0,3.366,.035,.041,2.23,0x96958e);
    for(const side of sides){
      element(s,side*6.081,3.435,step+.04,.2,.082,0xd4d3cc,'metal');
      element(s,side*1.12,3.36,step+.04,.07,.045,0xbdbdb5,'metal');
      // Dark red channels and thin glazing bars. Student artwork changes each
      // year, so do not invent interior paintings or occupants.
      const v=side*2.53;
      element(s,v,.005,step+.03,.1,.22,trim,'metal');
      element(s,v,.098,step+.025,1.025,.15,0x902039,'metal');
      element(s,v,1.12,step+.024,.087,.217,trim,'metal');
      element(s,v,1.203,step-.022,1.866,.049,0x8396a2,'glazing');
      element(s,v,3.06,step+.03,.375,.252,trim,'metal');
      element(s-step*.5,v,.008,.145,3.427,.279,wine,'metal');
      for(let k=0;k<4;k++){
        const q=s+(k-1.5)*step/4;
        if(k>0)element(q-step/8,v,.08,.045,3.02,.195,trim,'metal');
        // The exterior alternates short gold stripes with the two observed
        // university marks. Spacing and bay count are visual estimates.
        const pos=point(q,side*2.616);
        if(k%2)element(q,side*2.613,.532,step*.237,.107,.012,0xeac04e);
        else words(k?'UNIVERSITY':'M',k?'OF MINNESOTA':'','bridge6',pos[0],bridgeDeck(q)+.593,pos[1],
          bridgeYaw+(side<0?Math.PI:0),k?.95:.65,k?.42:.55);
      }
      const rail=edge(s,side),d0=edge(s-step/2,side),d1=edge(s+step/2,side);
      const tilt=Math.atan2(d1-d0,step),wide=Math.hypot(step,d1-d0)+.05;
      if(Math.abs(rail)>12.04){
        for(let k=0;k<6;k++){
          const u=s+step*((k+.5)/6-.5),outer=edge(u,side);
          if(Math.abs(outer)>12.04)
            element(u,(outer+side*11.91)/2,-.68,step/6+.035,.681,Math.abs(outer)-11.75,0xc9c3b2,'paving');
        }
      }
      element(s,rail,.002,wide,.114,.321,0x858583,'stone',tilt);
      element(s,rail,.148,wide,.063,.079,iron6,'metal',tilt);
      element(s,rail,1.213,wide,.081,.124,silver,'metal',tilt);
      for(let k=0;k<30;k++){
        const u=s+step*(k/30-.5),e=edge(u,side);
        if(k%15===0){
          element(u,e,.075,.085,1.159,.093,iron6,'metal');
          element(u,e,.101,.179,.045,.196,0x5f625c,'metal');
        }else element(u,e,.19,.027,1.038,.04,0xa4a8a6,'metal');
      }
      // Retain mapped travel directions and the lower Green Line structure.
      element(s,side*4.38,-6.39,step+.05,1.07,.36,0xafa993,'stone');
      element(s,side*11.83,-6.47,step+.05,1.24,.57,0xbdb7a7,'stone');
      for(const t of sides)element(s,side*2.09+t*.7175,-6.36,step+.07,.16,.133,0x4a4e50);
      element(s,side*2.12,-1.43,step+.05,.052,.049,0x4b4741);
      if(j%4===0){
        // Preserve the previous fixture spacing. White globes use stepped
        // square cross-sections. The pole is straight with a short metal collar.
        const pole=rail-side*.127;
        element(s,pole,.017,.238,.182,.229,0x727673,'metal');
        element(s,pole,.182,.096,3.787,.096,silver,'metal');
        element(s,pole,3.925,.171,.086,.171,iron6,'metal');
        const sizes=[.216,.339,.408,.455,.455,.408,.339,.216];
        for(let h=0;h<sizes.length;h++){
          const w=sizes[h],color=[0xb1b4b2,0xcaced0,0xdcdedb,0xe8ebed,0xeef2f4,0xf5f6f7,0xfaf9f5,0xfdfcf7][h];
          element(s,pole,4+.057*h,w,.058,w*.72,color,'lit');
          element(s,pole,4+.057*h,w*.72,.058,w,color,'lit');
        }
      }
    }
    element(s,0,-1,.43,.38,24.31,0xada899);
    if(j%3===0)element(s,0,3.282,1.56,.091,.277,0xf8eedc,'lit');
    if(j%12===11)finishMeshes();
  }
  // The east approach photograph shows a maroon sign on the end fascia.
  const [x,z]=point(0,0);
  const f=fixture(x,bridgeDeck(0),z,bridgeYaw+Math.PI/2);
  f.part(0,3.19,0,12.2,.544,.169,0x413632);
  f.face('UNIVERSITY OF MINNESOTA','','bridge6',0,3.464,.096,6.28,.509);
  finishMeshes();
}
makeRiver();buildCrossings();bridgeDetails();
