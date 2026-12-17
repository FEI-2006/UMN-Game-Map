function wilson6(){
  // UMN 01-204. Dimensions follow the campus polygon. The plaza elevation
  // has six groups of seven narrow upper lights over two rows of four.
  const x=-648.6,z=615.4,y=ground(-648.55,586.4);
  const brickwork=0xb06d54,mortar=0x995c49,cap=0xe2d5bd;
  const bronze=0xb4966c,shadow=0x422f2b,metal=0x302f2a;
  const core=fixture(x,y,z,0);
  core.part(0,-1.1,0,59.6,23.36,51.8,mortar,'brick');
  core.part(0,22.26,0,59.68,.23,51.86,0x898684,'concrete');
  // Glass links are recessed into either side of each brick stair tower.
  for(const east of sides)for(const south of sides){
    const a=x+east*29.05,b=z+south*25.2;
    const tower=fixture(a,y,b,0);
    tower.part(0,-.94,0,5.8,23.52,5.79,brickwork,'brick');
    tower.part(0,22.58,0,5.86,.12,5.85,cap,'metal');
    tower.part(0,-.45,0,5.84,.72,5.83,0x978476,'concrete');
  }
  function link(f,u){
    f.part(u,-.6,-1.96,2.26,22.68,.26,0x233039,'glass');
    for(let k=0;k<=5;k++){
      f.part(u,k*4.32,-1.81,2.24,.12,.15,metal,'metal');
      if(k<5)f.part(u,k*4.32+2.86,-1.81,2.22,.36,.12,0x6f7675,'metal');
    }
    f.part(u,-.1,-1.77,.085,21.91,.11,metal,'metal');
    f.part(u,22.08,-1.96,2.25,.12,.41,cap,'metal');
  }
  // Pier letters sit directly on the brick with no rectangular name board.
  function letters(f,u,v,h,w){
    const glyphs={
      W:[17,17,17,21,21,21,10],I:[14,4,4,4,4,4,14],
      L:[16,16,16,16,16,16,31],S:[15,16,16,14,1,1,30],
      O:[14,17,17,17,17,17,14],N:[17,25,25,21,19,19,17],
      B:[30,17,17,30,17,17,30],R:[30,17,17,30,20,18,17],
      A:[14,17,17,31,17,17,17],Y:[17,17,10,4,4,4,4]
    };
    const step=w/83;
    Array.from('WILSON LIBRARY').forEach((c,j)=>{
      if(c===' ')return;
      glyphs[c].forEach((bits,k)=>{
        for(let i=0;i<5;i++)if(bits&(16>>i))
          f.part(u+(j*6+i-41)*step,h+(6-k)*step,v,step*1.01,step,.055,0xe3d9c9,'metal');
      });
    });
  }
  function frontage(px,pz,turn,w,aspect){
    const f=fixture(px,y,pz,turn),p=f.part;
    const north=aspect==='north',south=aspect==='south',wide=north||south;
    const bay=w/6;
    const wing=wide?29.05:25.2;
    for(const s of sides)link(f,s*(w/2+1.075));
    // The topmost brick ribbon is set back behind a dark horizontal reveal.
    p(0,18.74,-.64,w,.13,1.47,cap,'concrete');
    p(0,18.87,-1.44,w,.89,.53,shadow,'brick');
    p(0,19.76,-1.03,w-.34,.16,1.54,cap,'concrete');
    p(0,19.92,-1.09,w-.36,2.58,1.43,brickwork,'brick');
    p(0,22.5,-1.09,w-.28,.17,1.54,cap,'metal');
    for(let j=0;j<7;j++)p(-w/2+j*bay,18.87,-.89,.23,.89,.89,mortar,'brick');
    // Horizontal spandrels and the three deep rows of bronze box windows.
    const masonry=(u,width,bottom,height)=>p(u,bottom,-1.53,width,height,3.06,brickwork,'brick');
    p(0,3.99,-1.47,w+.12,.16,3.16,cap,'concrete');
    masonry(0,w,4.15,1.18);
    for(let row=0;row<3;row++){
      const bottom=5.33+4.49*row;
      const count=row===2&&!south?7:4;
      const step=bay/(count===7?8:4),opening=count===7?.686:.738;
      let edge=-w/2;
      function fillTo(stop){
        if(stop>edge+.01)masonry((edge+stop)/2,stop-edge,bottom,3.06);
      }
      for(let group=0;group<6;group++){
        if(south&&group===3)continue;
        if(south&&group===2){
          const half=4.42;
          fillTo(-half);
          p(0,bottom,-1.87,2*half,3.06,.23,0x364b52,'glass');
          for(let i=-4;i<=4;i++)p(i*1.06,bottom,-1.72,.058,3.06,.09,metal,'metal');
          p(0,bottom+2.31,-1.63,8.82,.08,.13,0xe8d6aa,'lit');
          for(const s of sides)p(half*s,bottom,-.9,.09,3.06,1.81,cap,'concrete');
          p(0,bottom,-.9,8.86,.12,1.83,cap,'concrete');
          edge=half;
          continue;
        }
        for(let k=0;k<count;k++){
          const u=-w/2+group*bay+(k+(count===7?1:.5))*step;
          fillTo(u-opening/2);
          edge=u+opening/2;
          const reflection=[0x303d42,0x243239,0x37484e,0x283339][(group+k+row)%4];
          p(u,bottom,-.29,opening,3.06,.13,reflection,'glass');
          p(u,bottom+.015,.04,opening,.68,.23,bronze,'metal');
          for(const s of sides)p(u+s*(opening/2-.029),bottom,-.035,.063,3.06,.49,bronze,'metal');
          p(u,bottom+3.005,-.035,opening,.055,.49,bronze,'metal');
          p(u,bottom,.025,opening+.04,.079,.47,0xd8c4a0,'metal');
        }
      }
      fillTo(w/2);
      masonry(0,w,bottom+3.06,row===2?1.37:1.43);
    }
    // Glass lobby behind the cantilever. A clerestory crosses the two
    // flanking masonry walls, with slim bronze mullions visible in the recess.
    const entry=north?13.2:south?4.35:0;
    const depth=wide?-1.44:-1.11;
    for(const s of sides){
      const width=w/2-entry;
      p(s*(entry+width/2),-.97,depth-.73,width,3.9,1.46,mortar,'brick');
      p(s*(entry+width/2),2.93,depth-.64,width,.11,1.38,cap,'concrete');
    }
    p(0,3.04,depth-.23,w,.95,.28,0x202c31,'glass');
    for(let j=0;j<=30;j++)p((j-15)*w/30,3.04,depth-.052,.069,.95,.12,metal,'metal');
    if(wide){
      const n=north?4:1,span=entry*2/n;
      for(let i=0;i<n;i++){
        const a=(i-(n-1)/2)*span;
        p(a,-.16,depth-.29,span,3.2,.22,0x27373e,'glass');
        for(let j=-2;j<=2;j++){
          p(a+j*span/5,.04,depth-.061,.068,2.99,.12,metal,'metal');
          p(a+j*span/5,2.76,depth-.15,span/6,.052,.08,0xe8d99d,'lit');
        }
        p(a,2.45,depth-.01,span,.12,.13,metal,'metal');
        p(a,.05,depth-.01,span,.16,.12,metal,'metal');
        for(const s of sides){
          const u=a+.584*s;
          p(u,.08,depth+.02,1.157,2.39,.13,metal,'metal');
          p(u,.28,depth+.097,1.01,2.04,.04,0x40565e,'glass');
          p(a+.108*s,.91,depth+.17,.049,.65,.07,0xddd1b1,'metal');
        }
        if(i<n-1)p(a+span/2,-.27,depth+.02,.57,4.26,.92,mortar,'brick');
      }
      p(0,-.21,depth/2,entry*2,.31,-depth+.46,0xb9b4ab,'concrete');
      if(north)letters(f,-wing,-.846,4.18,3.96);
      else letters(f,0,.04,4.49,6.26);
    }else if(aspect==='east')letters(f,wing,-.915,4.18,3.98);
    finishMeshes();
  }
  frontage(x,586.4,Math.PI,48.1,'north');
  frontage(x,644.4,0,48.1,'south');
  frontage(-615.62,z,Math.PI/2,40.32,'east');
  frontage(-681.58,z,-Math.PI/2,40.32,'west');
}
