'use strict';
// A separate, licensed, single-frame study. No Google imagery is accessed.
// The camera-space grid starts at the top left of the cropped original.
// A visible surface has a finite voxel skin. No reverse side is reconstructed.
const archiveView6={
  key:'archive',name:'Northrop · 2010 photograph',area:'Photo study',local:true,date:'Mar 2010',
  url:'https://commons.wikimedia.org/wiki/File:Northrop_Auditorium_Minneapolis_1.jpg',
  author:'AlexiusHoratius',license:'CC BY-SA 3.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/3.0/',
  src:'northrop-2010.jpg',width:2979,height:2364,
  known:'The original 2,979 × 2,364 crop sets the frame. Visible colors, openings, foliage, the fence and figures come from this photograph alone. No missing letters or faces are reconstructed.',
  note:'This is a fixed-view 3D relief. Distances between planes, camera focal length and the depth of each recess are estimates. The reverse side and hidden areas are unknown. The original crop and aspect ratio are retained.',
  info:'AlexiusHoratius · March 17, 2010\nNorthrop Auditorium Minneapolis 1\nCC BY-SA 3.0 · Original and voxel adaptation',
  async draw(out,alive){
    const img=new Image();img.src=this.src;
    const W=this.width,H=this.height;
    const g=out.getContext('2d');
    g.fillStyle='#1c2a38';g.fillRect(0,0,out.width,out.height);
    g.textAlign='center';g.fillStyle='#e0e5e6';g.font='56px system-ui';g.fillText('Building visible surfaces…',W/2,H/2);
    try{await img.decode()}catch(e){if(alive()){g.fillStyle='#fff';g.fillText('Photograph unavailable',W/2,H/2)}return}
    if(!alive())return;
    const step=this.step||6,cols=Math.ceil(W/step),rows=Math.ceil(H/step);
    const raw=document.createElement('canvas');raw.width=W;raw.height=H;
    const read=raw.getContext('2d',{willReadFrequently:true});
    if(img.naturalWidth*H!==img.naturalHeight*W)throw new Error('Reference aspect mismatch');
    read.imageSmoothingQuality='high';
    read.drawImage(img,0,0,img.naturalWidth,img.naturalHeight,0,0,W,H);
    const rgb=read.getImageData(0,0,W,H).data;
    // Surveyed portico spacing determines scale only. Image boundaries
    // remain in source pixels, including the slight keystone of each column.
    const focus=this.focus||4320,grid=this.grid||1/64,quant=n=>Math.round(n/grid)*grid;
    const group=new THREE.Scene(),lens=new THREE.PerspectiveCamera(2*Math.atan(.5*H/focus)*180/Math.PI,W/H,.5,230);
    const boxGeo=new THREE.BoxGeometry(),m=new THREE.MeshBasicMaterial({vertexColors:true});
    const N=boxGeo.attributes.normal,shade=[];
    for(let k=0;k<N.count;k++){
      const light=N.getZ(k)>.5?1:N.getY(k)>.5?.89:N.getY(k)<-.5?.47:N.getX(k)<-.5?.82:.66;
      shade.push(light,light,light);
    }
    boxGeo.setAttribute('color',new THREE.Float32BufferAttribute(shade,3));
    const blocks=new THREE.InstancedMesh(boxGeo,m,cols*rows);
    const M=new THREE.Matrix4(),ink=new THREE.Color(),clamp8=x=>Math.min(255,Math.max(0,x));
    let count=0;
    const bases=[755,935,1103,1275,1437,1606,1772,1938,2104,2270];
    const caps=[772,936,1100,1268,1434,1598,1762,1928,2095,2262];
    const rowsY=[889,935,958,1074,1091,1119,1137,1153,1186,1208,1224];
    const profile=this.profile;
    function cell(x,y,R,G,B,range){
      const lum=(R*3+G*6+B)*.1;
      let d=107.7,t=.164,kind=0;
      const skyPixel=y<1450&&B>R*1.48&&B>G*1.16&&B>85;
      if(profile){
        [d,t,kind]=profile(x/W,y/H,R,G,B);
      }else if(skyPixel){d=186;t=.12;kind=1}
      else if(y>2115){d=58.5-(y-2115)*.056;t=.34;kind=2}
      else if(y>1824){
        const slat=y>1913&&y<2148&&R>G*1.06&&G>=B&&R>82;
        d=slat?59.86:y>1930?66.5:y>1900?72.35:73.1;
        t=slat?.07:.21;kind=slat?3:0;
      }else if(y>1747){
        d=75.2+Math.max(0,1815-y)*.344;t=.26;
      }else if((x<688||x>2390)&&y>1120&&lum<95&&Math.abs(R-G)<40){
        d=89.6;t=.31;kind=2;
      }else if(y<890){
        d=109.4;
        const seam=Math.abs(x-1505)*.368;
        if(Math.abs(y-460-seam)<16||Math.abs(y-356-seam)<8)d-=.34;
        if(x>1440&&x<1575&&y>826&&lum<92)d+=.39;
        if(y<796&&(Math.abs(x-719)<94||Math.abs(x-2299)<50))d=106.6;
      }else if(y<1224&&x>708&&x<2316){
        d=101.3;
        for(let k=0;k<rowsY.length;k++)if(y>rowsY[k])d=101.3-[.12,.37,.06,.38,.61,.33,.55,.4,.56,.47,.62][k];
        if(y>1106&&y<1157&&lum>156)d-=.29;
        t=.195;
      }else if(y>=1224&&x>700&&x<2330){
        const r=Math.max(0,Math.min(1,(y-1224)/523));
        let a=500;
        for(let i=0;i<10;i++)a=Math.min(a,Math.abs(x-(caps[i]*(1-r)+bases[i]*r)));
        const half=y<1251?39:y>1719?41:25+9*r;
        if(a<half&&lum>65){
          d=102.6-.74*Math.sqrt(Math.max(0,1-(a/half)**2));
          if(y<1251||y>1719)d-=.13;
          t=.17;kind=4;
        }else{
          d=106.38;
          if(y<1527&&lum<96){d+=.37;kind=5}
          if(y>1607&&R>G*1.2){d+=.32;kind=3}
          if(y>1530&&y<1605)d-=.22;
        }
      }else{
        d=108.54;
        if(lum<83&&y>1220)d+=.35;
        if(lum>170)d-=.35;
      }
      // Only visible points are back-projected. The depth of occluding
      // figures is deliberately coarse and their faces stay indistinct.
      if(!profile&&y>1670&&y<2055&&lum<95&&((x>1394&&x<1475&&y>1823)||(x>996&&x<1092&&y>1905)||(x>2200&&x<2400&&y>1875)))d=61.1;
      if(!profile&&y>1630&&y<1829&&(x<708||x>2358)&&G>B*1.16&&lum<109){d=85;t=.28;kind=2}
      const level=kind===1?12:kind===2?23:kind===3?17:kind===5?14:kind===4?13:16;
      const snap=q=>clamp8(Math.round(q/level)*level);
      const L=snap(lum);
      const shade=Math.round((L-lum)*.78);
      ink.setRGB(clamp8(R+shade)/255,clamp8(G+shade)/255,clamp8(B+shade)/255,THREE.SRGBColorSpace);
      if(kind!==1&&range>40)d+=Math.round((lum-112)/65)*grid;
      d=quant(d);t=quant(t);
      const w=grid*Math.ceil(step*d/focus/grid)+grid*.74;
      const u=quant((x-W/2)*d/focus),v=quant((H/2-y)*d/focus);
      M.makeScale(w,w,t);M.setPosition(u,v,-d-t*.5);
      blocks.setMatrixAt(count,M);blocks.setColorAt(count,ink);count++;
    }
    // On high contrast boundaries retain the local colour group instead of
    // blending it with whatever lies behind the object.
    for(let y=step/2;y<H+step/2;y+=step)for(let x=step/2;x<W+step/2;x+=step){
      const idx=(Math.min(H-1,y)*W+Math.min(W-1,x))*4;
      const r=rgb[idx],g=rgb[idx+1],b=rgb[idx+2];
      let R=0,G=0,B=0,n=0,lo=255,hi=0;
      for(let v=-3;v<=3;v+=2)for(let u=-3;u<=3;u+=2){
        const ix=(Math.min(H-1,y+v)*W+Math.min(W-1,x+u))*4;
        const dr=rgb[ix],dg=rgb[ix+1],db=rgb[ix+2];
        if(dg<lo)lo=dg;if(dg>hi)hi=dg;
        if(Math.abs(dr-r)+Math.abs(dg-g)+Math.abs(db-b)>132)continue;
        R+=dr;G+=dg;B+=db;n++;
      }
      cell(x,y,(R+r*2)/(n+2),(G+g*2)/(n+2),(B+b*2)/(n+2),hi-lo);
    }
    blocks.count=count;blocks.frustumCulled=false;group.add(blocks);
    renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.render(group,lens);
    g.drawImage(view,0,0,W,H);blocks.dispose();boxGeo.dispose();m.dispose();raw.width=raw.height=1;
  }
};


// Ray distances to the enclosure's floor, paired side walls and ceiling
// are independent. Centre supports occlude the floor and far wall.
const corridorView6={
  key:'walkway',name:'Bridge interior · 2014',area:'Photo study',local:true,date:'May 2014',
  url:'https://commons.wikimedia.org/wiki/File:Washington_Avenue_Bridge_pedestrian_enclosure.jpg',
  author:'Michael Hicks',license:'CC BY 2.0',licenseUrl:'https://creativecommons.org/licenses/by/2.0/',
  src:'bridge-2014.jpg',width:2592,height:1728,step:6,focus:1976,grid:1/1024,
  info:'Michael Hicks · May 4, 2014\nWashington Avenue Bridge pedestrian enclosure\nCC BY 2.0 · Original and voxel adaptation',
  known:'The original 3∶2 composition preserves the vanishing point, support columns, windows, painted panels and shadow pattern on the floor.',
  note:'The four visible planes are set at estimated distances. Lettering stays image-derived. No artwork is extended beyond a visible panel or behind a post.',
  profile(u,v,r,g,b){
    const x=u*627,y=v*418;
    const side=x<306?311:313;
    const dx=Math.abs(x-306),dy=y-202;
    const floor=dy>0?810/dy:217,roof=dy<0?803/(-dy):217;
    const wall=side*3.75/Math.max(dx,1);
    let d=Math.min(169,wall,floor,roof);
    let kind=0;
    if(wall<floor&&wall<roof){
      const transparent=y<202+dx*.079&&y>202-dx*(x<306?.23:.187)&&r+g+b>320;
      if(transparent){d=Math.min(176,d+22);kind=5}
      else if(r+g+b<160)d-=.048;
    }
    if(x>350&&x<384&&y>128&&y<312&&Math.abs(x-366)<(y>302?16:10.7))d=7.21;
    if(x>331&&x<342&&y>165&&y<254)d=14.6;
    if(x>319&&x<325&&y>184&&y<235)d=23.2;
    if(x>325&&x<356&&y>235&&y<283&&r+g+b<205)d=Math.min(d,10.2);
    return [d,Math.max(.009,d*.0018),kind];
  },draw:archiveView6.draw
};
const trainView6={
  key:'green-line',name:'Green Line · 2019',area:'Photo study',local:true,date:'Jul 2019',
  url:'https://commons.wikimedia.org/wiki/File:METRO_Green_Line_Leaving_East_Bank_Station.jpeg',
  author:'petermgrund',license:'CC BY-SA 2.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/2.0/',
  src:'green-line-2019.jpg',width:2688,height:2016,step:6,focus:2091,grid:1/512,
  info:'petermgrund · July 3, 2019\n44.973591°, −93.235992° · 290.63° true\n28 mm equivalent · GPS accuracy about 10 m',
  known:'This photograph looks toward the bridge from near Weisman Art Museum. It records a westbound Green Line train, overhead wires, the track curve and a partly hidden skyline.',
  note:'Optical depth, wire thickness and canopy depth are estimated. This is a past train position, not live transit. No obscured vehicle is completed behind the trees.',
  profile(u,v,r,g,b){
    const x=u*627,y=v*470;
    const turf=g>r*.99&&g>b*1.11&&x<244;
    const floor=3700/Math.max(3,y-81);
    let d=Math.min(170,floor),kind=0;
    if(y<108)d=176;
    if(y<93&&b>r*1.01&&b>154){d=198;kind=1}
    if(y<120&&x>381&&x<509&&r+g+b<530){d=82;kind=5}
    if(x>518&&y<168)d=66;
    if(turf&&y<336){d=Math.min(d,15.2+(x*.026)+Math.max(0,164-y)*.075);kind=2}
    if(y>121&&y<150&&x>179&&x<517)d=54;
    const roof=153+Math.max(0,x-306)*.42;
    if(x>=305&&y>roof-4&&y<160+(x-300)*1.255){
      d=2260/Math.max(31,y-103);
      if(b>r*1.24){d+=.13;kind=5}
      if(r>177&&r>b*1.45&&g>b*1.29)kind=3;
    }
    if(y>106&&y<375&&Math.abs(x-(520-y*.082))<7&&Math.abs(r-b)<32)d=5.5;
    if(y>340&&x>430&&x<475+(y-340)*.97&&x>455+(y-360)*.24&&Math.abs(r-b)<36)d=3.7;
    return [d,Math.max(.015,d*.0019),kind];
  },draw:archiveView6.draw
};
