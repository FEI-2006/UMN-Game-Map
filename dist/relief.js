'use strict';
// Build real reveals, jambs and lintels around the same bays used by the far
// wall texture. This keeps window axes aligned when changing detail levels.
function raisedFacades(tile,group){
  const batch=new BlockBatch(),add=batch.add.bind(batch);
  for(const b of tile.buildings){
    if(relief7(b,add))continue;
    if(!b.id||isPrecast(b)||b.h<4.3||['01-204','01-002','01-053','01-196','01-172','01-158A','01-212'].includes(b.id)||b.style==='plain')continue;
    const classic=b.style==='classic',glass=b.style==='glass',ramp=b.style==='ramp',stoneWall=b.style==='concrete';
    const y0=baseOf(b),floors=Math.max(1,Math.round(b.h/(classic?4.65:4))),pitch=b.h/floors;
    const crown=classic?0xe6ceb0:stoneWall?0xb4a999:0xafa69a;
    const trim=classic?0xcdbb9f:glass?0x547184:0x897d71;

    const ring=b.rings[0];
    let area=0;
    for(let j=ring.length-2,i=0;i<ring.length;j=i,i+=2)area+=ring[j]*ring[i+1]-ring[j+1]*ring[i];
    for(let j=ring.length-2,i=0;i<ring.length;j=i,i+=2){
      const x=ring[j],z=ring[j+1],dx=ring[i]-x,dz=ring[i+1]-z,len=Math.hypot(dx,dz);
      if(len<2.91)continue;
      const nx=dz/len*Math.sign(area),nz=-dx/len*Math.sign(area),yaw=Math.atan2(nx,nz);
      const cols=Math.max(1,Math.round(len/3.65)),step=len/cols;
      const bayWidth=step*(glass?60:ramp?59:stoneWall?36:classic?27:33)/64;
      const height=pitch*(glass?56:ramp?25:classic?40:40)/64;
      const top=pitch*(1-(glass?4:ramp?16:classic?12:10)/64);
      function strip(u,y,v,w,h,d,c,k='stone'){
        add(x+dx*u/len+nx*v,y0+y,z+dz*u/len+nz*v,w,h,d,c,k,yaw);
      }
      if(b.h>8){
        strip(len/2,b.h-.92,.133,len,.179,.297,trim);
        strip(len/2,b.h-.57,.223,len,.23,.36,crown);
        if(classic){
          strip(len/2,b.h-1.17,.049,len,.23,.15,0x99533b,'brick');
          strip(len/2,pitch-.27,.069,len,.205,.22,crown);
        }
      }
      for(let k=0;k<cols;k++){
        const u=(k+.5)*step,px=x+dx*u/len,pz=z+dz*u/len;
        if(Math.abs(px)<46&&entrances.some(e=>Math.abs(px-e[0])<4&&Math.abs(pz-e[1])<12))continue;
        if(b.id==='01-064'&&Math.abs(px-2.65)<28&&pz<381)continue;
        if(b.id==='02-322'&&px<3946)continue;
        if(glass||ramp)strip(u-step/2+.05,0,.09,.153,b.h-.41,.2,trim,'metal');
        for(let f=0;f<floors;f++){
          const y=f*pitch+top-height,w=bayWidth;
          if(y+height>b.h-.23)continue;
          if(f===0&&doorAt7(b,px,pz,bayWidth))continue;
          if(f===0&&survey.signs.some(([id,X,Z])=>id===b.id&&(px-X)**2+(pz-Z)**2<4.1))continue;
          if(glass||ramp){
            strip(u,y-.08,.102,step-.01,.155,.253,ramp?crown:0x527184,'metal');
            continue;
          }
          // An inset pane with a dark reveal, slightly projecting mullions and
          // a limestone sill. Window divisions stay linear, including side walls.
          const sash=classic?0x675d52:0x45515a;
          strip(u,y-.18,.102,w+.42,.165,.367,crown);
          strip(u,y+height-.026,.095,w+.37,.179,.273,classic?0xd7c6ad:trim);
          if(f<5||classic){
            for(const side of sides)strip(u+side*(w/2+.045),y-.046,.053,.102,height+.09,.145,classic?0x97604d:trim,classic?'brick':'metal');
            strip(u,y,.064,.072,height,.078,sash,'metal');
            strip(u,y+height*.517,.071,w,.081,.091,sash,'metal');
            if(classic&&f<3){
              strip(u,y+height+.147,.128,.33,.217,.259,0xdfcbb0);
              strip(u,y+height*.817,.048,w,.069,.063,0x847564,'metal');
            }
          }
        }
      }
    }
  }
  batch.finish(group);
}
