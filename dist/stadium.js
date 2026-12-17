function stadiumDetails(){
  // AEQD metres. Each section pairs a point on the inner and outer edges
  // of UMN footprint 01-196, starting at the open north-west entrance.
  const sections=[
    [782.80,-38.16,726.88,-68.65], [786.24,-42.32,740.19,-83.64],
    [790.20,-45.56,754.74,-95.43], [794.94,-48.14,770.83,-104.73],
    [798.99,-49.47,788.07,-111.37], [804.50,-50.24,806.18,-115.27],
    [840.00,-50.39,838.65,-115.17], [878.00,-50.20,872.01,-115.03],
    [899.72,-49.76,886.62,-114.32], [905.72,-49.30,909.12,-110.23],
    [910.67,-47.36,927.29,-104.09], [914.90,-44.14,943.75,-96.00],
    [917.15,-41.40,959.24,-85.29], [918.86,-38.30,972.63,-72.05],
    [919.96,-34.93,983.58,-56.70], [920.41,-31.42,991.68,-39.88],
    [920.31,-21.50,996.81,-21.91], [920.27,-3.09,998.67,-3.09],
    [920.23,14.78,997.01,14.78], [920.22,21.93,992.25,32.30],
    [919.08,26.51,984.51,48.76], [917.10,30.80,973.98,63.69],
    [914.34,34.64,961.23,76.51], [910.90,37.90,946.71,87.44],
    [905.56,41.09,931.10,95.99], [899.59,42.88,913.74,102.44],
    [887,42.86,900.62,105.48], [874,42.85,879.65,107.34],
    [817,42.79,817.33,107.01], [800.38,42.77,805.64,106.08],
    [795.91,41.91,783.05,101.30], [791.69,40.23,761.61,92.74]
  ];
  function sectionPoint([x,z,outerX,outerZ],depth){
    return [x+(outerX-x)*depth,z+(outerZ-z)*depth];
  }
  function beam([x1,z1],[x2,z2],y,h,thickness,color,kind='solid',offset=0,extra=.12){
    const dx=x2-x1,dz=z2-z1;
    const length=Math.hypot(dx,dz);
    const x=(x1+x2)/2+offset*dz/length;
    const z=(z1+z2)/2-offset*dx/length;
    rotatedBox(x,y,z,length+extra,h,thickness,color,kind,-Math.atan2(dz,dx));
  }

  // Broad steps compress groups of real rows into two continuous tiers.
  const tiers=[
    {start:.015,end:.425,rows:15,base:2.08,rise:.74},
    {start:.49,end:.86,rows:14,base:15.2,rise:1.04}
  ];
  const outerLengths=[];
  const pale=0xe4d1b4;
  for(let i=0;i<sections.length-1;i++){
    const left=sections[i],right=sections[i+1];
    const at=(fraction,y,h,d,color,kind,offset,extra)=>{
      beam(sectionPoint(left,fraction),sectionPoint(right,fraction),y,h,d,color,kind,offset,extra);
    };
    const outerA=sectionPoint(left,1),outerB=sectionPoint(right,1);
    const length=Math.hypot(outerA[0]-outerB[0],outerA[1]-outerB[1]);
    outerLengths.push(length);
    at(.006,2.06,1.12,.84,0x823042);
    for(const tier of tiers){
      const step=(tier.end-tier.start)/tier.rows;
      for(let row=0;row<tier.rows;row++){
        const fraction=tier.start+step*(row+.5);
        const top=tier.base+tier.rise*(row+1);
        const color=row%3===0?0xa01b40:row%3===1?0x7b1835:0x8d1739;
        at(fraction,2.04,top-2.04,2.44,color,'solid',0,.52);
      }
    }
    at(.455,2.06,11.35,5.4,pale,'stone',0,.72);
    at(.485,13.4,1.87,1.5,maroon,'solid',0,.52);
    at(.484,14.63,.25,1.8,gold,'solid',0,.52);
    at(.914,2.09,27.82,9.15,0xbead94,'stone',0,.94);
    at(.976,0,23.7,3.4,0xa04d37,'brick',0,.72);
    at(.97,2.75,1.22,4.95,pale,'stone',0,.8);
    at(.975,23.4,1.4,4.72,pale,'stone',0,.8);
    at(.962,24.8,4.43,3.15,0x3d5159,'solid',0,.8);
    at(.96,29.23,1.17,5.14,cream,'stone',0,.8);
    at(.857,29.78,1.23,.47,0x86402d,'solid',0,.37);
    // Radial stairs at seating section breaks, plus aisles in the longer runs.
    const breaks=Math.max(1,Math.ceil(length/22));
    for(let b=0;b<breaks;b++){
      if(b===0 && i%2===1 && length<20)continue;
      const across=b/breaks;
      const radial=left.map((v,k)=>v+(right[k]-v)*across);
      for(const tier of tiers){
        const step=(tier.end-tier.start)/tier.rows;
        for(let j=0;j<tier.rows;j++){
          const a=sectionPoint(radial,tier.start+j*step);
          const c=sectionPoint(radial,tier.start+(j+1)*step);
          beam(a,c,tier.base+(j+1)*tier.rise,.075,1.4,0xd1c6b3,'stone');
        }
      }
    }
  }

  // Place the 87 county-panel bays by arclength along the curved outer wall.
  const perimeter=outerLengths.reduce((a,b)=>a+b,0);
  const spacing=perimeter/87;
  let index=0,segmentStart=0;
  for(let i=0;i<87;i++){
    const distance=(i+.5)*spacing;
    while(distance>segmentStart+outerLengths[index])segmentStart+=outerLengths[index++];
    const a=sectionPoint(sections[index],1),b=sectionPoint(sections[index+1],1);
    const dx=(b[0]-a[0])/outerLengths[index],dz=(b[1]-a[1])/outerLengths[index];
    const length=distance-segmentStart;
    const x=a[0]+length*dx,z=a[1]+length*dz;
    const yaw=-Math.atan2(dz,dx);
    const bay=(u,depth,y,w,h,d,color,kind='stone')=>{
      rotatedBox(x+u*dx+depth*dz,y,z+u*dz-depth*dx,w,h,d,color,kind,yaw);
    };
    bay(0,.26,4.08,spacing-1.36,10.83,.82,0x513d37,'solid');
    bay(0,.73,15.64,4.88,1.626,.36,pale);
    bay(-spacing/2,.28,0,1.48,23.55,2.24,0xb26045,'brick');
    bay(-spacing/2,.31,18.9,1.88,.85,2.48,cream);
    bay(-spacing/2,.31,.05,1.94,3.69,2.49,pale);
  }
  // Southern premium suites and press box, with the tallest roof at 38.4 m.
  box(848,28.9,93.2,108,7.95,17,0x994531,'brick');
  for(const y of [29.8,33.4]){
    box(848,y,84.58,105,2.75,.62,0x365569);
    box(848,y,101.82,105,2.75,.62,0x456578);
    stone(848,y+2.63,93.2,110,.66,18.9,pale);
  }
  for(let x=797;x<=900;x+=5.1)box(x,29.8,84.19,.24,6.84,.28,iron);
  stone(848,36.9,93,113,1.5,20.8,cream);
  for(const x of [795,822,849,876,903]){
    box(x,30.3,-106,.55,5.45,.55,iron);
    box(x,35.75,-106,9.7,1.82,1.1,iron);
    for(let i=-3;i<=3;i++)box(x+i*1.32,36.02,-105.38,1.11,1.2,.22,0xfff7cc,'lit');
  }

  // OSM pitch in m21.osm. NCAA field dimensions and 5-yard stripes.
  const cx=851.53,cz=-5.71;
  const yard=.9144,halfWidth=24.384;
  const angle=.00228,cos=Math.cos(angle),sin=Math.sin(angle);
  function field(u,y,v,w,h,d,color,kind='solid'){
    rotatedBox(cx+u*cos-v*sin,y,cz+u*sin+v*cos,w,h,d,color,kind,-angle);
  }
  field(0,-.07,0,116,.115,57,0x39733a,'grass');
  for(let i=0;i<20;i++){
    field((i*5-47.5)*yard,.043,0,5*yard,.024,halfWidth*2,i%2?0x4c9d47:0x469541,'grass');
  }
  for(const sign of [-1,1]){
    field(sign*55*yard,.043,0,10*yard,.026,halfWidth*2,maroon);
    field(sign*60*yard,.067,0,.27,.021,halfWidth*2,0xfffdf0);
    field(0,.067,sign*halfWidth,120*yard+.27,.021,.3,0xfffdf0);
    for(const offset of [-2.82,2.82])field(sign*60*yard,3.03,offset,.15,9.15,.15,gold);
    field(sign*60*yard,3.03,0,.18,.17,5.79,gold);
    field(sign*61.6*yard,0,0,.29,3.16,.29,gold);
    field(sign*60.8*yard,3.03,0,1.6*yard,.17,.19,gold);
  }
  for(let i=-50;i<=50;i++){
    if(i%5===0)field(i*yard,.067,0,.16,.02,halfWidth*2,0xf9f7e8);
    else for(const side of [-1,1])field(i*yard,.067,side*6.1,.12,.016,.61,0xf9f7e8);
  }

  const glyphs={
    M:['10001','11011','10101','10001','10001'],
    I:['111','010','010','010','111'],
    N:['1001','1101','1011','1001','1001'],
    E:['111','100','111','100','111'],
    S:['111','100','111','001','111'],
    O:['111','101','101','101','111'],
    T:['111','010','010','010','010'],
    A:['010','101','111','101','101'],
    G:['1111','1000','1011','1001','1111'],
    P:['111','101','111','100','100'],
    H:['101','101','111','101','101'],
    R:['1110','1001','1110','1010','1001']
  };
  for(const side of [-1,1]){
    const word=side<0?'MINNESOTA':'GOPHERS';
    const width=[...word].reduce((n,c)=>n+glyphs[c][0].length+1,-1);
    const unit=40/width;
    let offset=(1-width)*unit/2;
    for(const c of word){
      glyphs[c].forEach((row,j)=>{
        for(const run of row.matchAll(/1+/g)){
          const mid=offset+(run.index+(run[0].length-1)/2)*unit;
          field(side*(55*yard+2-j),.069,side*mid,1,.025,run[0].length*unit,gold);
        }
      });
      offset+=(glyphs[c][0].length+1)*unit;
    }
  }
  // Paired pixel marks on the turf and the 108 x 48 foot west video board.
  const emblem=['1111000001111','0111100011110','0111110111110','0110111110110','0110011100110','0110001000110','0110000000110','1111000001111'];
  box(766,12.2,cz,2.54,16.42,35.09,iron);
  box(767.39,13.1,cz,.36,14.63,32.92,maroon);
  for(const side of [-1,1]){
    box(766,0,cz+side*13.7,2.34,12.3,2.34,0x974635,'brick');
    box(766,28.55,cz+side*8.68,2.7,.66,17.42,cream);
  }
  emblem.forEach((row,j)=>{
    for(const run of row.matchAll(/1+/g)){
      const mid=run.index+(run[0].length-1)/2-6;
      for(const outline of [true,false]){
        const pad=outline ? .48 : 0;
        field(mid*1.1,outline ? .09 : .101,(j-3.5)*1.1,run[0].length*1.1+pad,.016,1.1+pad,outline?gold:maroon);
      }
      box(767.65,24.9-j*1.29,cz-mid*1.42,.19,1.3,run[0].length*1.42,gold,'lit');
    }
  });
}
