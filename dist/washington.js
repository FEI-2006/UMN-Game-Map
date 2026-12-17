'use strict';
function isHarvardTower(b){
  return b.h===91&&Math.abs(b.l-413)<.2&&Math.abs(b.b-325.4)<.3;
}
function isPrecast(b){
  return ['01-147','01-142','01-144'].includes(b.id);
}
function buildWashington(){
  const B=new BlockBatch(),A=B.add.bind(B);
  // Glass-fronted tower at Washington and Harvard. The upper volume is set
  // back from the dark six-storey base. Shops and framing remain at grade.
  const y0=ground(438.4,348.9);
  const graphite=0x3c434d,steel=0x72808b,frame=0xb9c0bf,gray=0x8a9198;
  const glass=[0x405b72,0x537791,0x658caa,0x48657f,0x49667f,0x7491a0];
  function body(x,z,w,d,y,h,c,kind='metal'){
    A(x,y0+y,z,w,h,d,c,kind);
  }
  body(438.4,348.9,50.52,46.76,-5,9.8,0x28343c);
  body(438.4,348.9,50.56,46.78,4.8,17.03,graphite);
  body(438.4,348.9,51.22,47.3,21.83,.54,steel);
  body(439.31,350.01,43.41,39.22,22.37,67.85,graphite);
  body(439.31,350.01,43.85,39.65,90.21,.79,gray);
  body(442.2,350.31,21.3,14,91,3.14,steel);
  body(442.2,350.31,21.7,14.5,94.14,.32,frame);
  const rand=fieldRandom(519);
  for(const [x,z,yaw,w,U,V,W] of [
    [438.4,325.5,Math.PI,50.51,439.31,330.4,43.41],[413.12,348.9,-Math.PI/2,46.76,417.605,350.01,39.22],
    [438.4,372.29,0,50.51,439.31,369.62,43.41],[463.68,348.9,Math.PI/2,46.76,461.015,350.01,39.22]
  ]){
    function bands(originX,originZ){
      return (u,y,v,L,h,d,tint,kind='metal')=>A(originX+u*Math.cos(yaw)+v*Math.sin(yaw),y0+y,originZ-u*Math.sin(yaw)+v*Math.cos(yaw),L,h,d,tint,kind,yaw);
    }
    const p=bands(x,z),q=bands(U,V);
    const bays=Math.round(w/3.17),step=w/bays;
    p(0,4.66,.51,w+.71,.73,1.29,graphite);
    p(0,5.39,.58,w+.8,.13,1.61,steel);
    for(let i=0;i<bays;i++){
      const u=(i+.5)*step-w/2;
      const flat=i%5===1||i%5===3;
      p(u,-1,.084,step-.17,5.42,.19,glass[i%3],'glass');
      p(u-step/2,-1,.25,.19,5.76,.46,graphite);
      p(u,3.04,.21,step,.153,.114,graphite);
      if(i%3===0)p(u,-1,.24,.127,4.1,.122,graphite);
      if(i%4===0)p(u-step/2,-1,.35,.5,6.26,.89,0x847c73,'stone');
      p(u-step/2,5.5,.19,flat?.43:.655,16.53,.38,flat?gray:graphite);
      for(let j=0;j<5;j++){
        const y=5.56+j*3.247;
        p(u,y+.2,.11,step-.395,2.59,.3,glass[Math.floor(rand()*6)],'glass');
        p(u,y,.27,step,.27,.34,flat?0x7e8891:0x555e66);
        p(u,y+.27,.285,.085,2.59,.078,frame);
        if(j===0)p(u,y+.11,.343,step-.46,.59,.35,0x5a534d);
      }
    }
    const n=Math.round(W/2.79),span=W/n;
    for(let i=0;i<n;i++){
      const u=(i+.5)*span-W*.5;
      const curtain=i<n*.47;
      const bump=curtain&&yaw!==0?.54:.114;
      q(u-span/2,22.37,bump,.128,67.7,.47,curtain?frame:steel);
      if(!curtain&&i%3===0)q(u,22.37,.1,span-.13,67.85,.39,0x58616c);
      for(let j=0;j<20;j++){
        const y=22.42+j*3.375;
        const corner=!curtain&&i%3===0;
        q(u,y+.21,bump+.022,span*(corner?.53:.963),corner?2.33:3.09,.419,glass[(i+j%4+Math.floor(rand()*3))%6],'glass');
        q(u,y,bump+.18,span,.18,.325,curtain?0xadb9c4:steel);
        if(curtain)q(u,y+2.18,bump+.262,span,.066,.1,0x8594a2);
      }
      if(curtain&&i<n*.32){
        q(u,27.5,.89,span,.63,2.27,0x313c43);
        q(u,39.59,.97,span,.51,2.16,graphite);
      }
    }
  }
  // Densford Hall: recessed ribbon windows between solid concrete piers.
  for(const [left,right] of [[321.8,328.9],[329.8,336.9],[340.6,344.4],[351.9,355.7],[359.4,366.5],[367.4,374.4]]){
    const base=ground(348.1,347.3),w=right-left,mid=(left+right)/2;
    A(mid,base-1.6,332.325,w,31.29,2.49,0xc5b8a4,'concrete');
    for(let j=0;j<6;j++){
      const y=base+1.08+j*4.95;
      A(mid,y,331.04,w,2.66,.223,0x344a63,'glass');
      A(mid,y-.13,330.98,w,.176,.386,0x807c75,'metal');
      A(mid,y+2.56,330.91,w,.258,.51,0xbfb8a9,'concrete');
      const n=Math.round(w/1.26);
      for(let k=1;k<n;k++)A(left+k*w/n,y,330.886,.082,2.66,.124,0x273841,'metal');
    }
  }
  // South façade of the Public Safety Building: projecting aluminum bay
  // windows above a low course of brick with a planted strip at street level.
  const base=ground(350.7,287.8);
  for(let j=0;j<12;j++){
    const x=322.79+j*5.19;
    if(Math.abs(x-351.5)<4.4)continue;
    const z=x<349?295.68-.0163*(x-320):295.27-.006*(x-354);
    A(x,base+4.8,z,4.72,6.76,.79,0x939ca1,'metal');
    for(let i=-1;i<=1;i++)for(let floor=0;floor<2;floor++){
      A(x+i*1.51,base+5.12+3.21*floor,z+.433,1.367,2.82,.086,0x496373,'glass');
      A(x+i*1.51,base+7.25+3.21*floor,z+.502,1.371,.111,.153,0xc1c8c6,'metal');
    }
    A(x,base+4.59,z+.328,4.94,.263,1.19,frame,'metal');
    A(x,base+11.559,z+.38,5.11,.2,1.38,frame,'metal');
    const Y=ground(x,z+1.03);
    A(x,Y-.18,z+1.03,5.13,.295,1.63,0x6a4d37,'bark');
    for(let j=0;j<8;j++)A(x-2.14+.61*j,Y+.08,z+.85+rand()*.39,.701,.42+rand()*.424,.76,j%3===0?0x7b993a:0x4a7136,'leaf');
  }
  const g=new THREE.Group();B.finish(g);scene.add(g);
}

