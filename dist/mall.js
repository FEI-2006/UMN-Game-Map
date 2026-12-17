'use strict';
function northropRelief(){
  const mid=1.08;
  baseY=1.2;
  const frame=0xe3d6bf,bronze=0x45392e,glass=0x283d48;
  // Nine paired oak doors. The dark transom is separate from the leaves.
  for(let bay=-4;bay<=4;bay++){
    const x=mid+bay*3.98;
    stone(x,3.36,35.02,3.969,13.99,.36,0xc6b99f);
    box(x,3.37,35.244,2.22,3.65,.1,0x442d24,'wood');
    box(x,6.28,35.306,1.99,.65,.076,0x222829,'glass');
    for(const s of sides){
      const cx=x+s*.499;
      box(cx,3.4,35.337,.978,2.84,.146,0x774428,'wood');
      for(let j=0;j<6;j++)for(const k of sides){
        const xx=cx+k*.209,h=3.566+j*.425;
        box(xx,h,35.427,.374,.355,.045,0xc18a50,'wood');
        box(xx,h+.036,35.453,.315,.29,.026,0x744023,'wood');
        box(xx,h+.067,35.476,.248,.212,.031,0xa56a39,'wood');
      }
      box(x+s*.078,4.28,35.533,.04,.53,.047,0xc29855,'metal');
      for(const h of [4.28,4.76])box(x+s*.078,h,35.462,.041,.05,.15,0xc29855,'metal');
      stone(x+s*1.205,3.36,35.345,.19,3.83,.38,frame);
      stone(x+s*1.422,8.55,35.246,.165,7.816,.416,frame);
    }
    stone(x,7.025,35.32,2.65,.265,.485,frame);
    for(let k=-2;k<=2;k++)stone(x+k*.445,7.11,35.59,.179,.132,.103,0xbdac94);
    stone(x,7.29,35.329,3.75,.18,.714,cream);
    stone(x,7.47,35.266,3.83,.94,.469,frame);
    stone(x,8.41,35.32,3.78,.161,.62,cream);
    box(x,8.57,35.233,2.694,7.813,.063,glass,'glass');
    for(let i=-3;i<=3;i++)box(x+i*.438,8.58,35.319,.055,7.8,.168,0x384748,'metal');
    for(let i=0;i<5;i++)box(x,8.599+i*1.927,35.354,2.71,.063,.145,0x354245,'metal');
    stone(x,16.409,35.26,2.872,.183,.373,frame);
  }
  // Eight open stone wreaths, leaving the inner face of the parapet visible.
  for(let i=0;i<8;i++){
    const x=mid+(i-3.5)*4.185;
    for(let k=0;k<20;k++){
      const a=k*Math.PI/10;
      const dx=Math.round(Math.cos(a)*9)*.046,dz=Math.round(Math.sin(a)*9)*.046;
      stone(x+dx,23.074+dz,39.915,.155,.164,.169,k%2?0xc4b7a3:0xd5c8b1);
      stone(x+dx,23.108+dz,40.008,.087,.098,.041,cream);
    }
  }
  // Three little divided lights and a round vent high up in the gable.
  for(let i=-1;i<=1;i++){
    const x=mid+1.22*i;
    wall(x,25.04,33.564,.96,1.89,.161,0x674233);
    box(x,25.129,33.667,.729,1.62,.104,0x18272c,'glass');
    for(const k of [-1,0,1])box(x+k*.351,25.11,33.76,k?.092:.042,1.72,.099,frame,'metal');
    for(const [h,t] of [[25.09,.09],[25.53,.129],[25.92,.041],[26.3,.041],[26.71,.081]])
      box(x,h,33.776,.745,t,.102,frame,'metal');
    stone(x,25.007,33.725,.87,.105,.39,frame);
  }
  for(let j=-3;j<=3;j++){
    const w=[.481,.451,.364,.228][Math.abs(j)];
    wall(mid,28.335+j*.069,33.56,w+.09,.069,.152,0x704638);
    box(mid,28.335+j*.069,33.665,w,.069,.078,0x322820);
  }
  for(let j=0;j<16;j++){
    const z=51.303-.73*j,y=(j+1)*.21;
    box(mid,y-.064,z,38.42,.061,.078,0xc0ab92,'stone');
    for(let k=-5;k<6;k++)box(mid+k*3.255+(j%2)*1.627,y+.001,z-.356,.023,.009,.701,0xb3a38c);
  }
  // Cast-metal torchères with clustered opal globes on stone pedestals.
  for(const s of sides){
    const x=mid+s*19.66,z=42.63,brass=0x393637;
    stone(x,0,z,2.01,3.37,2.17,0xcabda7);
    stone(x,3.37,z,2.23,.23,2.33,frame);
    for(const [h,w,t] of [[3.6,1.33,.16],[3.76,1.12,.26],[4.02,.94,.48],[4.5,1.21,.13],
      [4.63,.51,.34],[4.97,.87,.16],[5.13,.61,.15],[5.28,.372,.78],[6.06,.75,.13],[6.19,.42,.22]])
      box(x,h,z,w,t,w,brass,'metal');
    for(let i=0;i<5;i++){
      const dx=[0,-.29,.29,0,0][i],dz=[0,0,0,-.29,.29][i];
      const width=i?.304:.425,bottom=i?6.39:6.795;
      box(x+dx,6.325,z+dz,.138,bottom-6.31,.138,brass,'metal');
      for(let j=-2;j<=2;j++){
        const w=width*[1,.869,.571][Math.abs(j)];
        box(x+dx,bottom+(j+2)*width/5,z+dz,w,width/5,w,0xfff4dc,'lit');
      }
    }
  }
  baseY=0;
  finishMeshes();
}
function plazaGardens(){

  for(const side of sides){
    const xs=side<0?-24.35:24.77,ys=1.2;
    for(const [x,z,w,d] of [[xs,58.48,2.53,9.12],[side*20.01,54.09,6.88,1.91]]){
      box(x,ys-.12,z,w,.471,d,0xcac2b5,'stone');
      box(x,ys+.35,z,w-.24,.045,d-.24,0x715238,'bark');

    }
    const x=side*19.2;
    for(let j=0;j<4;j++){
      const top=ys+.12+j*.12;
      box(x,top,62.35,.84-j*.04,.124,.84-j*.04,0x998f85,'stone');
    }
    box(x,ys+.51,62.35,.81,.314,.81,0xb9aea3,'stone');
    box(x,ys+.82,62.35,.851,.079,.84,0x6a1e2e,'metal');
    box(x,ys+.907,62.35,.5,.021,.323,0x312e2c);
    barrier(x,62.35,.79,.79);
    for(const [X,Z] of [[xs+side*3.55,66.7],[xs+side*4.84,52.2]]){
      const h=ground(X,Z);
      box(X,h-.14,Z,.46,.89,.46,0x393c3a,'metal');
      box(X,h+.74,Z,.193,2.64,.193,0x343d3b,'metal');
      box(X,h+3.29,Z,.58,.193,.575,iron,'metal');
      for(let j=0;j<5;j++){
        const w=[.339,.486,.529,.433,.263][j];
        box(X,h+3.46+j*.143,Z,w,.151,w,0xffe9b5,'lit');
      }
      box(X,h+4.164,Z,.447,.083,.447,iron,'metal');
      box(X,h+4.225,Z,.173,.141,.173,iron,'metal');
      barrier(X,Z,.25,.25);
    }
  }
  finishMeshes();
}
northropRelief();plazaGardens();

