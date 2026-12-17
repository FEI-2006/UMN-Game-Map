'use strict';
// Each tree grows around its inventoried trunk. Branches and crowns quantize
// to a local grid, while the actual planting coordinates remain unrounded.
function plantTrees(tile,group,detail){
  const batch=new BlockBatch(),add=batch.add.bind(batch);
  const snap=n=>Math.round(n*8)/8;
  for(const [x,z,dbh,pine,treeH,treeR,genus] of tile.trees){
    const y=ground(x,z)-.19;
    const rnd=fieldRandom(Math.imul(Math.round(x*10),3459)^Math.imul(Math.round(z*10),16319));
    const tall=pine&&z>53&&z<62.5&&Math.abs(x)<25.2;
    const h=treeH?treeH/10:tall?Math.max(3.85,dbh*.998):bound((pine?3.33:3.8)+dbh*(pine?.46:.475),3.44,20.5);
    const crownScale=genus==='Quercus'?1.09:genus==='Ulmus'?1.07:genus==='Ginkgo'?.86:genus==='Malus'?.89:1;
    const r=treeR?treeR/10:crownScale*snap(tall?Math.max(.81,h*.205):h*(pine?.188:.284+.058*rnd()));
    const d=tall?.1875:bound(snap(.1+dbh*.026),.1875,.97),color=rnd();
    const bark=genus==='Betula'?0xbfb49d:dbh<6?0x876650:color<.4?0x654630:0x73523b;
    const palette=tall?[0x244132,0x2f593a,0x38714a,0x558954,0x719450]:
      pine?[0x1d452e,0x245938,0x357453,0x478450,0x6a9854]:
      color<.46?[0x27532a,0x376631,0x448135,0x6c9f42,0x8fb941]:
      color<.83?[0x365327,0x4b7129,0x64942c,0x84ac3e,0x9ec450]:
      [0x2d5533,0x3a6830,0x568237,0x679939,0x89aa42];
    const green=(u,v,level,w,t,dep,c)=>{
      add(x+snap(u),y+snap(level),z+snap(v),Math.max(.125,snap(w)),Math.max(.125,snap(t)),Math.max(.125,snap(dep)),palette[c],'leaf');
    };
    add(x,y,z,d,h*.744,d,bark,'bark');
    if(!detail){
      green(0,0,.39*h,r*1.81,h*.38,r*1.57,2);
      green(0,0,.65*h,r*1.27,h*.323,r*1.42,3);
      green(0,0,.48*h,r*1.46,h*.24,r*1.89,2);
      continue;
    }
    if(d>.29){
      add(x,y,z,d*1.36,.56,d*1.21,bark,'bark');
      for(const sign of sides){
        add(x+sign*d*.59,y,z,.66*d,.34,.51*d,bark,'bark');
        add(x,y,z+sign*d*.61,.6*d,.39,.69*d,bark,'bark');
      }
    }
    if(pine){
      const start=tall?.24:h*.154,steps=tall?7:8,unit=(h-start)/steps;
      for(let j=0;j<steps;j++){
        const width=r*(2.14-1.71*Math.pow((j+.56)/steps,1.41))*(j===0?.86:1);
        const a=start+j*unit,c=Math.min(4,Math.floor(j*.5)+1);
        green(0,0,a,width,unit+.14,width*.66,c);
        green(0,0,a+.069,width*.64,unit+.12,width,c);
        for(let i=0;i<3;i++){
          const angle=(i*2.094+j*1.5),lip=width*(.19+.15*rnd());
          green(width*.342*Math.cos(angle),width*.342*Math.sin(angle),a-unit*.14,lip,unit*.9,lip,Math.max(0,c-(i%2)));
        }
      }
      continue;
    }
    // Low crotches and off-axis crown lobes distinguish mature deciduous trees.
    const phase=rnd()*Math.PI*2,base=h*(.32+.12*rnd());
    const limbs=dbh<8?4:6;
    green(0,0,h*.502,r*.99,h*.366,r*1.08,1);
    for(let k=0;k<limbs;k++){
      const angle=phase+6.283*k/limbs;
      const u=Math.cos(angle),v=Math.sin(angle),extent=r*(.43+.236*rnd());
      const crownBottom=base+rnd()*h*.191,limbBase=Math.max(1.93,crownBottom-h*.141),g=.47*d+.053;
      const ox=u*extent,oz=v*extent;
      const wing=(a,b,c,e,H)=>{
        add(x+(a+c)/2,y+H,z+(b+e)/2,Math.abs(a-c)+g,g*1.27,Math.abs(b-e)+g,bark,'bark');
      };
      wing(0,0,ox*.48,0,limbBase);wing(ox*.48,0,ox*.48,oz*.73,limbBase+.25*g);
      add(x+ox*.48,y+limbBase,z+oz*.73,g,crownBottom-limbBase+.47,g,bark,'bark');
      wing(ox*.48,oz*.73,ox,oz*.73,crownBottom-.23);
      const w=r*(.78+.36*rnd()),thick=h*(.16+.095*rnd());
      green(ox,oz,crownBottom,w,thick,w*.87,1+k%2);
      green(ox*.89,oz*.94,crownBottom+thick*.48,w*.84,thick*1.23,w*1.01,2+k%2);
      green(ox*.74,oz*.81,crownBottom+thick*1.32,w*.75,thick*.61,w*.72,3+k%2);
      green(ox*1.45,oz*1.45,crownBottom+thick*.26,.46*w,thick*.51,.47*w,2+k%2);
      if(k%2===0)green(ox*.95,oz,crownBottom-.27*thick,w*.47,thick*.48,w*.49,0);
    }
    green(0,0,h*.673,r*1.31,h*.226,r*1.19,3);
    green(r*.07,-r*.08,h*.848,r*.91,h*.143,r*.86,4);
  }
  batch.finish(group);
}
// Read the already-rasterized plan to keep small ground plants out of walks,
// streets, tree pits and structures. The thin stalks meet the terrain at grade.
function plantGroundCover(tile,group,bitmap){
  if(!bitmap||typeof bitmap.data?.length!=='number')return;
  const rng=fieldRandom(tile.key+905),batch=new BlockBatch(),size=bitmap.width;
  const pix=bitmap.data;
  for(let j=0;j<1450;j++){
    const dx=rng()*192,dz=rng()*192,x=tile.x+dx,z=tile.z+dz;
    const p=4*(Math.floor(dz*size/192)*size+Math.floor(dx*size/192));
    const r=pix[p],g=pix[p+1],b=pix[p+2];
    if(!(g>r*1.24&&b<g*.69&&g>=111))continue;
    const y=ground(x,z);
    if(y< -34.5||onBridge(x,z)||crossingAt(x,z))continue;
    const h=.087+.145*rng(),a=rng()*2;
    const c=g<136?0x406b2d:rng()<.55?0x6fa13a:0x89b541;
    batch.add(x,y-.132,z,.11,h+.121,.086,c,'grass',a);
    batch.add(x+.091,y-.12,z+.031,.061,h*.653+.12,.071,0x7ba237,'grass',a);
    if(rng()>.8)batch.add(x-.114,y-.1,z-.08,.061,h*.71+.1,.09,0x63912a,'grass',a);
  }
  batch.finish(group);
}
