function parkedCar5(x,z,yaw,color,isSUV){
  // Player yaw: nose toward (-sin(yaw), -cos(yaw)). Local -u is forward.
  const base=ground(x,z);
  const f=fixture(x,base,z,yaw-Math.PI/2);
  const put=(u,y,v,w,h,d,c,m='metal')=>f.part(u/100,y/100,v/100,w/100,h/100,d/100,c,m);
  const dark=0x20272d,rim=0xc2c9cb,seal=0x111a22,seat=0x344450;
  const pane=isSUV?0x315570:0x476d83;
  const half=isSUV?94:90,hip=isSUV?103:93,bottom=isSUV?23:16;
  const nose=-228,tail=isSUV?225:232;
  const axles=[-139,133];
  // The shallow pan narrows between the wheel wells. Fenders are assembled
  // from horizontal slices, leaving both the axle and the air gap exposed.
  put(0,bottom,0,431,15,110,dark);
  const endPanels=[[nose,-184],[-94,88],[178,tail]];
  for(const [a,b] of endPanels){
    put((a+b)/2,bottom,0,b-a,19,2*half-9,dark,'rubber');
    for(const s of sides)put((a+b)/2,bottom+9,s*(half-5),b-a,hip-bottom-9,10,color);
  }
  for(const u of axles){
    put(u,30,0,14,13,150,dark);
    put(u,84,0,90,hip-84,2*half-12,color);
    for(const s of sides){
      const [wx,wz]=f.at(u/100,s*(half-12)/100);
      const radius=isSUV?36:33;
      const road=(ground(wx,wz)-base)*100;
      const step=2*radius/15;
      for(let j=-7;j<=7;j++){
        const rise=j*step;
        const y=road+radius+rise-step/2;
        const outer=Math.round(Math.sqrt(radius*radius-rise*rise)/3)*3;
        const inner=Math.abs(rise)<21?Math.round(Math.sqrt(441-rise*rise)/3)*3:0;
        for(const k of sides){
          put(u+k*(outer+inner)/2,y,s*(half-12),outer-inner,step,23,0x1d2126,'rubber');
          if(inner)put(u+k*(inner-1.5),y,s*(half-.5),3,step,3,rim);
        }
        if(inner)put(u,y,s*(half-13),2*inner,step,20,0x454c52);
      }
      const middle=road+radius;
      put(u,middle-6,s*half,12,12,4,rim);
      for(const k of sides){
        put(u+11*k,middle-2,s*(half-1),15,4,3,rim);
        put(u,middle+11*k-7,s*(half-1),4,14,3,rim);
        for(const h of sides)for(let j=1;j<=3;j++){
          put(u+4*j*k,middle+4*j*h-2,s*(half-1),5,5,3,0x969fa7);
        }
      }
      put(u,middle-3,s*(half+2),6,6,2,0x66747e);
      const arch=[[bottom,48,45],[48,59,43],[59,68,39],[68,75,33],[75,81,25],[81,84,15]];
      for(const [y,t,a] of arch)for(const k of sides){
        if(a<45)put(u+k*(45+a)/2,y,s*(half-5),45-a,t-y,10,color);
        put(u+k*(a+2),y,s*half,5,t-y,3,isSUV?dark:color,'rubber');
      }
      put(u,84,s*(half-4),90,hip-84,8,color);
      put(u,84,s*half,34,4,3,isSUV?dark:color,'rubber');
    }
  }
  // Hood, front and rear valances, splitter, stepped grille and tailgate.
  put(-162,hip-13,0,126,13,2*half-16,color);
  for(let i=0;i<3;i++)put(-155+i*4,hip+i*2,0,126-i*8,2,2*half-22-6*i,color);
  put((tail+130)/2,hip-13,0,tail-130,13,2*half-14,color);
  for(const [u,k] of [[nose,-1],[tail,1]]){
    put(u-k*6,bottom+8,0,14,hip-bottom-9,2*half-12,color);
    put(u,bottom,0,7,11,2*half-18,dark,'rubber');
    put(u+k*2,bottom+10,0,6,7,2*half-9,color);
    for(const s of sides){
      put(u-k*6,hip-26,s*(half-8),18,13,11,k<0?0xffad37:0xbc2934,'lit');
      for(let j=0;j<3;j++){
        const v=s*(half-15-11*j);
        put(u+k*3,hip-25-j*2,v,5,13-j*2,12,k<0?0xc8d3d7:0x961527);
        put(u+k*6,hip-22-j*2,v,2,7-j,10,k<0?0xffefc6:0xff493e,'lit');
      }
      put(u+k*4,bottom+22,s*(half-19),5,7,15,k<0?0xd1d4d1:0xc33233);
    }
  }
  put(nose-2,bottom+21,0,6,hip-bottom-35,93,seal,'rubber');
  for(let j=0;j<6;j++)put(nose-6,bottom+23+j*6,0,3,2,80+j*2,0x737c84);
  put(nose-7,hip-27,0,3,10,15,rim);
  put(tail+2,hip-40,0,4,20,54,0x41474c);
  put(tail+4,hip-16,0,3,3,112,rim);
  for(const s of sides){
    put(tail-3,bottom-3,s*52,18,7,12,0x727c82);
    put(tail+7,bottom-2,s*52,3,5,9,seal);
    put(-3,bottom+5,s*half,183,9,5,dark,'rubber');
    put(-3,bottom+14,s*half,179,3,3,rim);
    for(const a of [-86,9,85])put(a,bottom+17,s*(half+.4),1.5,hip-bottom-18,1,0x48515b);
    for(const a of [-11,68]){
      put(a,hip-16,s*half,17,5,3,dark);
      put(a,hip-14,s*(half+2),15,3,4,rim);
    }
  }
  // Individual seat backs, head rests, dash and a darkened rear parcel shelf.
  put(-88,hip-32,0,31,31,2*half-19,dark);
  put(-61,hip-14,41,12,4,32,seal);
  put(-68,hip-25,41,14,14,5,seal);
  for(const u of [-30,69])for(const s of sides){
    put(u,bottom+15,s*44,47,19,46,seat);
    put(u+21,bottom+34,s*44,11,54,47,seat);
    put(u+21,bottom+88,s*44,6,6,20,rim);
    put(u+22,bottom+94,s*44,13,17,29,dark);
  }
  const layers=isSUV?10:9;
  const roof=hip+layers*5;
  // Each five-centimetre tier joins the windscreen, side glazing and rear
  // glass with a solid A or C pillar. The two body styles taper differently.
  for(let j=0;j<layers;j++){
    const a=-103+j*5,b=isSUV?216-j*3:174-j*7;
    const v=half-6-j;
    const y=hip+5*j;
    put(a,y,0,6,5,v*2-8,pane,'glazing');
    put(b,y,0,isSUV?4:8,5,v*2-8,pane,'glazing');
    for(const s of sides){
      put(a+2,y,s*(v-2),10,5,8,color);
      put(b-5,y,s*(v-2),15,5,9,color);
      put((a+b-5)/2,y,s*v,b-a-16,5,3,pane,'glazing');
      put(10,y,s*(v+1),9,5,5,seal);
      if(isSUV)put(112,y,s*(v+1),8,5,5,seal);
    }
  }
  const left=-107+layers*5,right=isSUV?196:122;
  put((left+right)/2,roof,0,right-left,6,2*half-26,color);
  put((left+right)/2,roof+6,0,right-left-20,3,2*half-42,color);
  if(isSUV)put(183,roof+2,0,40,6,152,color);
  else put(197,hip,0,63,5,2*half-20,color);
  for(const s of sides){
    put(18,hip-1,s*(half-2),231,3,6,seal);
    put(-79,hip+4,s*half,11,5,21,dark);
    put(-81,hip+7,s*(half+10),16,10,17,color);
    put(-72,hip+8,s*(half+10),3,8,14,0x83a0ad,'glass');
    if(isSUV){
      for(const u of [-20,134])put(u,roof+8,s*60,8,5,5,dark);
      put(56,roof+13,s*60,181,4,5,rim);
    }
  }
  for(let j=-3;j<=3;j++)f.block(j*.64,0,.62,half*.019);
  finishMeshes();
}
