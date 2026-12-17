// Pillsbury Hall, UMN 01-002. The origin is the northwest corner of the
// original west wing. Local X follows the 22.79 degree building axis.
function buildPillsbury(){
  const anchorX=43.1,anchorZ=-67.8,turn=-.39776;
  const base=ground(74.3,-47.45)-.16;
  const frame=fixture(anchorX,base,anchorZ,turn);
  const put=frame.part;
  const red=0x945441,rose=0xb57356,ochre=0xcc946d,light=0xdeaf81;
  const shadow=0x372628,wood=0x492c25,copper=0x384e4c,terracotta=0xbe5534;
  const north=Math.PI,south=0,west=-Math.PI/2,east=Math.PI/2;
  function front(u,v,direction){
    const [x,z]=frame.at(u,v);
    return fixture(x,base,z,turn+direction);
  }
  function body(u,v,w,d,h){
    put(u,-1.67,v,w,h+1.67,d,ochre,'sandstone');
    put(u,-1.71,v,w+.1,5.41,d+.1,red,'sandstone');
    put(u,3.68,v,w+.21,.2,d+.21,rose,'sandstone');
    put(u,h-.87,v,w+.12,.79,d+.12,red,'sandstone');
    put(u,h-.13,v,w+.48,.2,d+.48,wood,'wood');
    put(u,h+.07,v,w+.72,.22,d+.72,copper,'metal');
  }
  // Thin staggered blocks trace the irregular ashlar courses. A subset of
  // blocks stands proud to give the sandstone relief in raking light.
  function ashlar(face,width,y0,y1){
    const colors=[0xad7255,0xbc8461,0xd4a47a,0xb27c60,0xb87f58];
    for(let row=0;row<(y1-y0)/.38;row++){
      const step=1.38+((row*7)%5)*.13;
      for(let col=0;col<width/step;col++){
        const u=-width/2+step*(col+.5)+((row*11)%7)*.14;
        if(u+.66>width/2 || (col+row*7)%3!==0)continue;
        face.part(u,y0+row*.38,.034,step*.77,.34,.083,colors[(row*3+col)%5],'sandstone');
      }
    }
  }
  function windowPair(f,u,y,w,h,ornate=false){
    const p=f.part;
    p(u,y,.082,w+.16,h+.1,.15,shadow,'wood');
    for(const side of [-1,1]){
      const x=u+side*w*.248;
      p(x,y+.08,.17,w*.442,h-.15,.07,0x334652,'glass');
      p(x,y+h*.68,.195,w*.44,h*.26,.053,0x597580,'glazing');
    }
    p(u,y-.04,.233,.22,h+.14,.18,ornate?light:rose,'sandstone');
    p(u,y+h*.65,.227,w+.22,.126,.17,ochre,'sandstone');
    p(u,y-.13,.132,w+.38,.19,.44,rose,'sandstone');
    p(u,y+h,.111,w+.39,.23,.41,ornate?red:ochre,'sandstone');
    if(ornate)for(const side of [-1,1]){
      p(u+side*(w/2+.12),y+.04,.2,.2,h-.05,.24,light,'sandstone');
      p(u+side*(w/2+.12),y+h-.19,.22,.32,.24,.32,ochre,'sandstone');
    }
  }
  function patternedBand(f,width,y,count,flowers){
    const p=f.part,size=width/count;
    p(0,y,.055,width,4*size,.133,red,'sandstone');
    for(let j=0;j<count;j++){
      const u=(j+.5)*size-width/2;
      for(let k=0;k<4;k++){
        if((j+k)%2===0)p(u,y+k*size,.137,size-.015,size-.014,.09,light,'sandstone');
      }
    }
    for(let i=0;i<flowers;i++){
      const x=width*((i+.5)/flowers-.5);
      const r=size*.89;
      p(x,y+size,.201,2*size,2*size,.076,0x786f5b,'sandstone');
      for(const s of [-1,1]){
        p(x+s*r*.58,y+1.78*size,.25,r*.81,size*.44,.108,0xd6a478,'sandstone');
        p(x,y+1.74*size+s*r*.61,.25,size*.44,r*.74,.106,0xd6a478,'sandstone');
      }
      p(x,y+1.76*size,.313,.48*size,.48*size,.08,red,'sandstone');
    }
  }
  // Nested, stepped voussoirs: each short horizontal band has a recessed
  // center, concentric sandstone molds and a darker raised outer lip.
  function arch(f,u,bottom,spring,r,trim,steps,depth){
    const p=f.part;
    p(u,bottom,.15,2*r,spring-bottom+.02,.17,shadow,'wood');
    for(const side of [-1,1]){
      p(u+side*(r+trim/2),bottom,.19,trim,spring-bottom,.43,rose,'sandstone');
      p(u+side*(r+trim/2),spring-.17,.24,trim+.17,.23,.61,light,'sandstone');
      p(u+side*(r+trim/2),bottom,.21,trim+.16,.32,.57,ochre,'sandstone');
    }
    const dy=(r+trim)/steps;
    for(let i=0;i<steps;i++){
      const h=(i+.5)*dy,y=spring+i*dy;
      const inside=Math.sqrt(Math.max(0,r*r-h*h));
      const outside=Math.sqrt(Math.max(0,(r+trim)**2-h*h));
      if(inside>.01)p(u,y,.143,inside*2,dy+.006,.18,shadow,'wood');
      for(const side of [-1,1]){
        const w=outside-inside;
        p(u+side*(inside+w/2),y,depth*.45,w+.012,dy+.004,depth,i%3===0?rose:ochre,'sandstone');
        p(u+side*(outside-.065),y,depth*.93,.174,dy+.01,.17,red,'sandstone');
        if(inside>.02)p(u+side*(inside+.066),y,depth*.85,.122,dy+.008,.14,0xa56850,'sandstone');
      }
    }
  }
  function entry(u){
    const f=front(u,-5.14,north),p=f.part;
    put(u,-1.46,-2.37,7.43,11.56,5.5,rose,'sandstone');
    put(u,9.88,-2.37,7.62,.3,5.69,ochre,'sandstone');
    put(u,10.18,-2.37,7.77,.19,5.78,copper,'metal');
    arch(f,0,.06,4.61,2.58,1.01,15,.53);
    // The two deep entry portals have fan-shaped returns around smaller doors.
    for(let i=0;i<8;i++){
      const y=4.62+i*.285;
      const w=Math.sqrt(Math.max(.05,2.56*2.56-(y-4.6)**2));
      const inner=Math.sqrt(Math.max(0,1.72*1.72-(y-4.51)**2));
      for(const s of [-1,1]){
        const width=w-inner;
        p(s*(w+inner)/2,y,.262,width,.287,.096,i%2?0x754435:0x81503d,'sandstone');
      }
    }
    for(const s of [-1,1]){
      p(s*2.14,1,.26,.88,3.56,.12,0x7f4e3d,'sandstone');
      p(s*.66,1.46,.257,1.22,2.92,.084,wood,'wood');
      p(s*.66,2.07,.314,.98,1.83,.049,0x293e49,'glass');
      p(s*.18,2.18,.365,.05,.61,.07,0xe8b779,'metal');
      for(let k=0;k<4;k++)p(s*(1.82+.194*k),2.17,.36,.089,2.38,.152,0xa9765a,'sandstone');
    }
    for(let i=0;i<10;i++){
      const y=1.44-i*.158,d=.31+i*.348;
      p(0,-1.11,d,5.17,y+1.11,.351,0xcda47d,'stone');
      for(const s of [-1,1]){
        p(s*2.47,y+.81,d,.075,.087,.365,0x392e2c,'metal');
        if(i%3===0)p(s*2.47,y,d,.067,.88,.067,0x392e2c,'metal');
      }
    }
    for(const s of [-1,1])p(s*3.23,-.44,1.48,.89,1.09,2.94,red,'sandstone');
  }
  function hip(u,v,w,d,eave,rise,rows,shrink){
    for(let k=0;k<rows;k++){
      const t=k/rows;
      put(u,eave+k*rise/rows,v,w-shrink*t,rise/rows+.014,d*(1-t),
        k%4===1?0xc65c36:terracotta,'slate');
    }
    put(u,eave+rise-.015,v,w-shrink+.24,.215,.38,0x9b452c,'slate');
  }

  // Three connected ranges, a projecting central block and a clipped east bay.
  body(35.25,7.64,70.5,15.25,10.88);
  body(35.65,7.51,28.62,21.03,14.39);
  for(const u of [24.78,46.06])body(u,-4.22,u<30?5.04:7.82,3.01,14.37);
  hip(35.25,7.64,71.45,16.12,11.17,4.6,15,8);
  hip(35.65,7.51,29.56,21.99,14.69,6.81,22,20.8);
  for(const u of [24.78,46.06]){
    const width=u<30?5.37:8.13;
    for(let i=0;i<8;i++)put(u,14.66+i*.215,-4.12+i*.43,width,.244,4.02,terracotta,'slate');
  }
  for(const u of [18.45,53.01])entry(u);
  const main=front(34.75,-3.025,north);
  ashlar(main,14.62,4.13,11.51);
  for(let i=0;i<4;i++){
    const u=(i-1.5)*3.63;
    arch(main,u,-.29,1.82,1.43,.39,8,.42);
    for(const s of [-1,1]){
      main.part(u+s*.56,.01,.222,1.08,2.27,.082,wood,'wood');
      main.part(u+s*.56,.54,.284,.9,1.55,.061,0x263945,'glass');
    }
    windowPair(main,u,4.31,2.33,3.22);
    windowPair(main,u,9.17,2.68,2.31,true);
  }
  for(let i=-2;i<=2;i++)main.part(i*3.63,.01,.37,.64,1.22,.5,0xd4ac82,'sandstone');
  main.part(0,7.78,.151,10.94,1.07,.33,red,'sandstone');

  for(const s of [-1,1])for(let i=0;i<4;i++)
    main.part(s*5.46,8.74-.29*i,.366,.91-i*.178,.29,.156,0x864433,'sandstone');
  patternedBand(main,14.57,12.29,32,3);
  main.part(0,14.177,.17,14.8,.225,.667,copper,'metal');
  const narrow=front(24.78,-5.725,north);
  for(const u of [-1.1,1.1]){
    windowPair(narrow,u,4.35,1.52,3.14);
    windowPair(narrow,u,9.17,1.53,2.3,true);
  }
  patternedBand(narrow,4.92,12.29,11,1);

  // Eight-sided east termination, with a roof that steps in on the chamfers.
  for(let i=0;i<8;i++){
    const u=70.49+(i+.5)*.468;
    const d=15.3-2*(i+.5)*.46;
    put(u,-1.26,7.66,.472,12.48,d,ochre,'sandstone');
    put(u,-1.34,7.66,.472,5.11,d+.136,red,'sandstone');
    put(u,10.95,7.66,.55,.27,d+.62,copper,'metal');
  }
  for(let j=0;j<14;j++){
    const d=15.91-j*1.086;
    put(69.22,11.22+j*.309,7.66,6.02-j*.289,.32,d,terracotta,'slate');
    put(71.78-j*.186,11.217+j*.309,7.66,5.88-j*.341,.323,d*.679,0xb74e33,'slate');
  }
  for(const side of [-1,1]){
    const bevel=front(72.45,7.66+side*5.84,east-side*Math.PI/4);
    for(const y of [1,5.62])windowPair(bevel,0,y,2.72,3.05);
  }
  const end=front(74.245,7.66,east);
  for(const u of [-1.82,1.82])for(const y of [1,5.6])windowPair(end,u,y,2.48,3.14);

  // The stair turret has a rose-sandstone drum, slits, fluted collar and
  // a terracotta cap. Horizontal strips preserve its stepped circular profile.
  const towerX=46.65,towerZ=-5.61;
  function drum(y,r,h,color,kind='sandstone'){
    const count=Math.max(2,Math.ceil(2*r/.47)),step=2*r/count;
    for(let i=0;i<count;i++){
      const z=(i+.5)*step-r;
      const w=Math.round(2*Math.sqrt(r*r-z*z)*5)/5;
      put(towerX,y,towerZ+z,w,h,step+.004,color,kind);
    }
  }
  drum(-1.43,3.4,12.06,rose);
  drum(10.62,3.46,.97,red);
  drum(11.58,3.39,2.54,ochre);
  drum(14.1,3.49,1.86,rose);
  drum(15.91,3.61,.32,red);
  drum(16.23,3.9,.25,copper,'metal');
  for(let i=0;i<36;i++){
    const angle=i*Math.PI/18;
    const at=front(towerX+3.42*Math.sin(angle),towerZ+3.42*Math.cos(angle),angle);
    if(Math.cos(angle)<.58 && Math.abs(i-18)>1)
      at.part(0,11.64,.04,.26,1.97,.33,light,'sandstone');
  }
  const slit=front(towerX,towerZ-3.42,north);
  for(const [y,h] of [[3.03,5.55],[8.95,.64],[10.05,.66],[11.72,1.86]]){
    slit.part(0,y,.06,1.03,h,.28,wood,'wood');
    slit.part(0,y+.081,.21,.8,h-.16,.08,0x385469,'glass');
    slit.part(0,y-.076,.14,1.25,.16,.5,red,'sandstone');
  }
  for(let i=1;i<=3;i++)slit.part(0,3.03+i*1.37,.237,.97,.079,.099,wood,'wood');
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)
    slit.part((k-1)*.51,.31+j*.59,.153,.35,.32,.159,0x4b3028,'wood');
  arch(slit,0,13.36,13.6,.46,.38,5,.33);
  for(let j=0;j<15;j++){
    const t=j/15;
    drum(16.46+j*.282,3.57*Math.sqrt(1-t*t)*(1-t*.27),.29,j%3===1?0xd6683a:terracotta,'slate');
  }
  put(towerX,20.66,towerZ,.53,.54,.53,copper,'metal');

  // Side wings and the Knoll facade carry the same paired windows and courses.
  for(const [u,v,width,n,angle] of [[7.3,0,14.6,4,north],[63.6,0,13.6,4,north],
      [10.61,15.27,21.22,6,south],[60.22,15.27,20.34,6,south],[0,7.64,15.27,4,west]]){
    const f=front(u,v,angle);
    ashlar(f,width,.74,9.54);
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*width;
      windowPair(f,x,.98,2.23,2.39);
      windowPair(f,x,5.45,2.21,3.19,true);
    }
    f.part(0,9.33,.08,width,.29,.37,rose,'sandstone');
  }
  const back=front(35.65,18.03,south);
  for(let i=-3;i<=3;i++){
    if(i===0)arch(back,0,-.09,2.11,1.48,.44,9,.56);
    else windowPair(back,i*3.95,.73,2.23,2.49);
    windowPair(back,i*3.95,4.69,2.42,3.02);
    windowPair(back,i*3.95,9.21,2.67,2.29,true);
  }
  patternedBand(back,28.41,12.31,64,6);
  back.part(0,3.64,.29,6.13,1.03,.47,wood,'wood');

  // A broad masonry chimney breaks the west shoulder of the main roof.
  put(23.38,14.32,1.78,2.43,5.14,1.69,rose,'sandstone');
  for(let row=0;row<9;row++){
    for(let i=0;i<5;i++){
      if((row+i)%2===0)put(22.44+i*.467,15.91+row*.378,.92,.452,.365,.15,light,'sandstone');
    }
  }
  put(23.38,19.38,1.78,2.71,.35,1.97,red,'sandstone');
  for(let i=0;i<4;i++)put(22.43+i*.627,19.73,1.78,.48,.23,1.57,0x794234,'sandstone');
  return finishMeshes();
}
