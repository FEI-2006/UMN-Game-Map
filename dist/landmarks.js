// Positions in metres, projected from the university's building footprints.
function landmarkDetails() {
  const glass = 0x334957, dark = 0x263439, trim = 0xe5d5b6;

  // 01-064 — Coffman's north portico sits between the two projecting wings.
  function coffman() {
    const cx = 2.65;
    const masonry = 0x9c513b;
    const portico = (x,y,z,w,h,d,c,kind) => box(cx+x,y,z,w,h,d,c,kind);
    portico(0,17,404.1,54.6,4.25,47.4,masonry,'brick');
    portico(0,21.24,404.1,55.2,.5,47.9,trim,'stone');
    portico(0,21.74,404,43,4.3,35.8,masonry,'brick');
    portico(0,26.04,404,43.6,.43,36.25,0xb89e89,'stone');
    portico(0,26.47,406,36,.34,29,0x66625e);
    for (const side of sides) {
      const tower = side*19.4;
      portico(tower,21.66,393.3,8.6,8.4,11.5,masonry,'brick');
      portico(tower,30.06,393.3,8.89,.44,11.9,trim,'stone');
      for (const edge of [-2.4,0,2.4]) {
        portico(tower+edge,26.2,387.47,1.2,3.33,.21,0x674f43);
      }
      portico(side*22.5,.1,379.06,9.8,20.8,.96,masonry,'brick');
      portico(side*22.5,20.87,379,10.18,.67,1.73,trim,'stone');
      portico(side*22.5,2.07,378.48,3.04,14.82,.47,trim,'stone');
      portico(side*22.5,2.34,378.18,2.43,14.18,.15,glass);
      portico(side*22.5,2.34,378,.15,14.18,.24,iron);
      for (let j=0;j<6;j++) portico(side*22.5,3+j*2.48,378,2.4,.13,.22,iron);
    }
    for (const [y,z,n] of [[17.88,380.28,6],[22.72,385.99,4]]) {
      for (let i=-n;i<=n;i++) {
        portico(i*3.78,y,z,2.16,2.35,.39,glass);
        portico(i*3.78,y-.21,z,2.55,.21,.63,trim,'stone');
        portico(i*3.78,y,z-.22,.13,2.35,.14,0xada493);
        portico(i*3.78,y+1.55,z-.22,2.16,.13,.14,0xada493);
      }
    }
    portico(0,0,379.81,35.55,16.96,.86,masonry,'brick');
    portico(0,.12,379.28,35.29,4.46,.42,trim,'stone');
    for (let i=-3;i<=3;i++) {
      const x=i*4.84;
      portico(x,.06,378.99,3.65,4.05,.24,dark);
      portico(x,5.02,379.3,3.48,8.75,.39,0x694636,'brick');
      portico(x,5.47,379.06,2.18,6.18,.23,glass);
      for (const side of sides) {
        portico(x+side*.86,.36,378.76,1.56,3.31,.24,glass);
        portico(x+side*.21,1.38,378.59,.08,.74,.15,gold);
      }
    }
    for (let i=0;i<8;i++) {
      const x=(i-3.5)*4.84;
      portico(x,0,377.98,1.11,14,1.35,limestone,'stone');
      portico(x,0,377.98,1.51,.7,1.75,trim,'stone');
      portico(x,13.56,377.98,1.49,.67,1.75,cream,'stone');
    }
    portico(0,14.1,378.56,35.9,2.54,4.15,trim,'stone');
    portico(0,16.59,378.56,36.4,.46,4.5,cream,'stone');
    portico(0,13.94,378.56,36.12,.29,4.36,0xc5b59c,'stone');
  }

  // 02-322 — Coffey Hall faces west across Eckles Avenue.
  function coffey() {
    const middle = -823.405;
    const redBrick = 0xa05239;
    const front = (u,y,x,w,h,d,c,kind) => box(x,y,middle+u,d,h,w,c,kind);
    const masonry = (u,y,x,w,h,d,c=trim) => front(u,y,x,w,h,d,c,'stone');
    const bay = (u,x,width) => {
      front(u,0,x,width,15.96,.55,redBrick,'brick');
      masonry(u,0,x-.16,width,.82,.53,0xbba990);
      masonry(u,4.2,x-.19,width,.31,.65);
      masonry(u,14.79,x-.15,width,.35,.58);
      masonry(u,15.64,x-.16,width,.47,.95);
    };
    function window(u,y,x,w,h,arch=false) {
      const edge = x-.37;
      front(u,y,edge,w,h,.22,glass);
      masonry(u,y-.17,edge,w+.36,.21,.54);
      front(u,y,edge-.15,.11,h,.14,dark);
      front(u,y+h*.61,edge-.15,w,.12,.14,dark);
      if (arch) {
        for (const [i,scale] of [1,.87,.63,.36].entries()) {
          front(u,y+h+i*.26,edge,w*scale,.27,.22,dark);
        }
        masonry(u,y+h+1.05,edge,.44,.39,.31);
      }
    }
    for (const side of sides) {
      const offset = side<0 ? .06 : -.05;
      bay(side*21.03,3944.88+offset,19.45);
      bay(side*33.38,3943.67+offset,5.35);
      bay(side*7.92,3943.66,6.42);
      for (const pos of [8,12.95,16.96,20.96,24.96,28.96,33.4]) {
        const x=pos===8 ? 3943.66 : pos>31 ? 3943.67+offset : 3944.88+offset;
        window(side*pos,1.04,x,2.14,2.78);
        window(side*pos,5.03,x,2.52,3.54,true);
        for (const du of [-.83,.83]) window(side*pos+du,11.25,x,1.24,2.71);
      }
      for (const pos of [14.95,18.96,22.96,26.96]) {
        masonry(side*pos,8.64,3944.44+offset,.63,.63,.25);
      }
      for (const pos of [10,28]) {
        front(side*pos,16,3952.3,2.08,5.4,2.22,redBrick,'brick');
        masonry(side*pos,21.35,3952.3,2.46,.39,2.56);
      }
    }
    bay(0,3942.64,9.44);
    for (const u of [-3.06,0,3.06]) {
      front(u,.05,3942.28,2.34,3.97,.27,dark);
      front(u,.36,3942.08,1.92,3.22,.16,glass);
      front(u,.28,3941.96,.11,3.29,.15,0x55372b);
      window(u,5.18,3942.56,2.02,5.93);
      window(u,12.48,3942.56,1.55,1.82);
    }
    for (const u of [-4.58,-1.53,1.53,4.58]) {
      masonry(u,0,3941.93,.85,4.37,1.16);
      masonry(u,4.53,3941.93,.72,6.93,1.03,cream);
      for (const y of [4.46,11.12]) masonry(u,y,3941.93,1.08,.46,1.38);
    }
    for (const y of [4.06,11.5]) masonry(0,y,3941.99,10.66,.82,2.53);
    for (let i=0;i<8;i++) {
      const shade = i===0 ? 0x635347 : 0x6f5547;
      front(0,16+i*.47,3956.22,76.42-2.35*i,.49,23.5-2.75*i,shade);
      front(0,16+i*.47,3972.12,22.74-2.67*i,.49,35.5-2.79*i,shade);
    }
    front(0,16,3949.25,9.66,2.7,9.38,redBrick,'brick');
    for (const u of [-2.15,0,2.15]) front(u,16.47,3944.45,1.23,1.45,.27,dark);
    for(let i=0;i<6;i++) {
      front(0,18.62+i*.43,3949.25,10.11-1.76*i,.46,10.71,0x664939);
    }
  }

  // 01-172 — angled silver blocks and stepped panel seams on the river side.
  function weisman() {
    const metal = [0x8496a1,0xadc2c9,0xd8e1dd,0xbac9cf,0xe8ede6,0x91a4ad];
    box(-133,12,373.45,54.42,.44,37.1,0x747b7d);
    box(-124,12.44,376,21.2,2.2,13.1,0xb9b6ab);
    for (const x of [-151,-138,-125,-112]) {
      box(x,12.41,362,8.3,1.95,6.3,0x8c9ba2);
      box(x,14.33,362,8.95,.48,6.9,0xdee4df);
    }
    for(const [x,z,span] of [[-160.43,363,16.8],[-168.08,378.53,13.96],[-174.54,391.94,12.85]]) {
      box(x,0,z,.47,4.2,span,0x897f72,'stone');
      box(x-.07,4.18,z,.47,7.86,span,metal[0]);
    }
    const folds=[
      [-159.8,358,7.3,15.5,-.37,0],
      [-161.3,364,6.2,18.6,.28,1],
      [-160.8,369,5.2,13.6,-.24,3],
      [-166.4,373.5,5.25,18.25,.58,2],
      [-167.9,378,7.6,21.7,-.35,4],
      [-168.2,383.35,5.8,16.7,.11,1],
      [-173.4,388.7,7.3,19.4,-.44,3],
      [-173.6,394.63,7.5,16.85,.32,2]
    ];
    for (const [x,z,width,top,yaw,shade] of folds) {
      const steps = Math.ceil((top-4.2)/1.65);
      const rise = (top-4.2)/steps;
      for (let j=0;j<steps;j++) {
        const t = j/(steps-1);
        const bulge = Math.sin(t*Math.PI)*1.15;
        const twist = yaw*(1.23-t*.46);
        const center = x-bulge+.51*(1-t);
        const y = 4.2+j*rise;
        const w = width*(.91+.09*bulge);
        const c=metal[(shade+(j<2?2:0))%metal.length];
        rotatedBox(center,y,z,5.53,rise+.02,w,c,'solid',twist);
        rotatedBox(center,y,z,5.63,.066,w+.08,0x8798a1,'solid',twist);
      }
    }
    for(const [x,z,y] of [[-165.79,365.1,9.15],[-172.45,380.1,10.75],[-177.87,392,8.3]]) {
      box(x,y,z,.39,3.87,3.6,glass);
      for(const offset of [-1.8,0,1.8]) box(x-.24,y,z+offset,.16,3.87,.11,metal[2]);
      for(const offset of [0,3.8]) box(x-.19,y+offset,z,.4,.21,3.9,metal[2]);
    }
    // Rectangular glazed entrances face the campus, away from the river.
    for(const z of [369.4,373.2,377]) {
      box(-99.9,0,z,.46,5.23,3.68,glass);
      box(-99.55,0,z,.21,5.3,.15,trim);
    }
    box(-99,5.3,373.2,3.6,.42,12.6,metal[2]);
  }
  baseY=ground(2,380);
  coffman();
  baseY=ground(3944,-823);
  coffey();
  baseY=ground(-130,370);
  weisman();
}
