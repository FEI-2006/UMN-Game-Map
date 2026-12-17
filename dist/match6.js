'use strict';
// Reference views share the world's AEQD origin. The panorama stays inside
// Google's own frame, never becomes a texture and is never part of an export.
(()=>{
  const panel=$('matchPanel'),stage=$('lockedStage'),slot=$('compareSpace'),output=$('lockedFrame');
  const under=$('panoUnderlay'),list=$('angleList'),slider=$('mix'),sheet=$('evidence');
  const ctx=output.getContext('2d',{alpha:false});
  const D=Math.PI/180;
  let selected=null,returnPose=null,changed=false,ticket=0;
  function fit(){
    if(!referenceMode)return;
    const ratio=output.width/output.height;
    const wide=Math.min(slot.clientWidth,slot.clientHeight*ratio);
    stage.style.width=wide+'px';stage.style.height=wide/ratio+'px';
  }
  function alpha(v){
    slider.value=v;
    const a=+v/100;
    output.style.opacity=a;
    output.setAttribute('aria-hidden',String(a===0));
    stage.toggleAttribute('data-mixing',v>0&&v<100&&!selected.local);
    $('purePhoto').setAttribute('aria-pressed',v==0);
    $('pureModel').setAttribute('aria-pressed',v==100);
    $('half').setAttribute('aria-pressed',v==50);
    $('half').textContent=v==100||v==0?'Overlay 50%':v+'% voxel';
    slider.setAttribute('aria-valuetext',v+' percent voxel');
    if(v<100&&!under.firstChild)loadSource(selected);
    under.hidden=v==100;
    $('externalPlaceholder').hidden=v==100;
    $('frameState').textContent=selected.local?'Loading photograph…':navigator.onLine?'Loading Street View…':'Street View needs an internet connection.';
  }
  function loadSource(place){
    if(place.local){
      const pic=document.createElement('img');
      pic.style.cssText='width:100%;height:100%;display:block';
      pic.src=place.src;pic.alt=place.name+' original photograph';under.append(pic);return;
    }
    const frame=document.createElement('iframe');
    frame.title=place.name+' on Google Street View';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.google.com/maps/embed?pb='+place.pb;
    frame.tabIndex=-1;
    frame.addEventListener('error',()=>{if(selected===place)$('frameState').textContent='Street View could not load.'});
    under.append(frame);
  }
  function photoURL(q){
    return 'https://www.google.com/maps/@?api=1&map_action=pano&pano='+encodeURIComponent(q.pano)+'&viewpoint='+q.lat+','+q.lon+'&heading='+q.heading+'&pitch='+q.pitch+'&fov='+q.fov;
  }
  function renderPose(q){
    const y=q.key==='bridge'?bridgeDeck(bridgeAlong(q.x,q.z)):floorHeight(q.x,q.z);
    const position=new THREE.Vector3(q.x,y+q.eye,q.z);
    // No follow-camera, cursor, player model, NPCs, or example vehicles.
    camera.position.copy(position);
    camera.rotation.set(q.pitch*D,-(q.modelYaw??q.heading)*D,0,'YXZ');
    camera.aspect=16/9;
    // Embed uses panoramic zoom, whereas Maps URLs expose a different FOV
    // parameter. Convert the former to a vertical perspective angle.
    const zoom=Number(q.pb.split('!5f').pop());
    camera.fov=2*Math.atan(Math.pow(2,1-zoom)/camera.aspect)/D;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(1);renderer.setSize(output.width,output.height,false);
    updateTiles(q.x,q.z,false,0);
    student.model.visible=false;clouds.visible=false;showExamples(false);
    const gray=['bridge','steps','west-walk','wilson','pillsbury','water-tower'].includes(q.key);
    sky.material.uniforms.greyDay.value=gray?.92:0;
    sun.intensity=gray?.82:2.37;hemi6.intensity=gray?2.13:1.64;
    sky.position.copy(position);scene.fog.density=q.key==='bridge'?.0022:.0035;
    sun.target.position.set(q.x,y,q.z);sun.position.set(q.x-53,y+90,q.z+46);
    renderer.shadowMap.needsUpdate=true;
    renderer.render(scene,camera);
    ctx.drawImage(view,0,0);
  }
  function linkState(q){
    if(location.protocol==='file:')return;
    const url=new URL(location.href);
    if(q){url.searchParams.delete('visit');url.searchParams.set('match',q.key)}
    else{url.searchParams.delete('match');url.searchParams.set('visit',slugOf(activeStop))}
    history.replaceState(null,'',url);
  }
  function showPose(q,swap=false){
    if(!referenceMode){
      clearInput();returnPose={stop:activeStop,examples:!!exampleMeshes[0]?.visible};changed=false;
      referenceMode=true;
      panel.hidden=false;document.body.classList.add('match');
    }
    changed=changed||swap;selected=q;list.value=q.key;
    const n=++ticket;
    const opacity=swap?Number(slider.value):100;
    under.replaceChildren();$('frameState').textContent='Loading Street View…';
    output.width=q.local?q.width:1920;output.height=q.local?q.height:1080;
    const url=q.local?q.url:photoURL(q);
    for(const id of ['originalLink','fallbackLink','googleLink'])$(id).href=url;
    $('matchArea').textContent=q.area+' · '+q.date;
    $('originalLink').textContent=q.local?q.author+' · '+q.license:'Google Street View';
    $('fallbackLink').textContent=q.local?'Open photograph':'Open in Google Maps';
    $('purePhoto').textContent=q.local?'Photo':'Street View';
    $('viewID').textContent=q.name+' · '+q.date;
    $('angles').textContent=q.local?q.info:q.lat.toFixed(7)+'°, '+q.lon.toFixed(7)+'°\nHeading '+q.heading+'°  ·  Pitch '+q.pitch+'°  ·  Maps FOV '+q.fov+'°\nEstimated eye height '+q.eye.toFixed(2)+' m  ·  16∶9';
    $('known').textContent=q.known;$('missing').textContent=q.note;
    $('limits').hidden=!!q.local;
    $('photoCredit').hidden=!q.local;
    if(q.local){
      const p=document.createElement('p');
      const a=document.createElement('a');a.href=q.licenseUrl;a.target='_blank';a.rel='noopener';a.textContent=q.license;
      p.append('Photo by '+q.author+'. Projected into a voxel relief with estimated depth, reduced pixel colors and the original crop. The photo and adaptation are available under ',a,'.');
      $('photoCredit').replaceChildren(p);
    }
    $('googleLink').textContent=q.local?'Source and license':'View original panorama';
    fit();alpha(opacity);linkState(q);
    $('takePhoto').disabled=!!q.local;
    if(q.local){
      q.draw(output,()=>n===ticket&&referenceMode).then(()=>{if(n===ticket)$('takePhoto').disabled=false}).catch(()=>{
        if(n===ticket){alpha(0);$('frameState').textContent='3D preview unavailable.'}
      });
      return;
    }
    renderPose(q);
  }
  function nearest(){
    if(activeStop.name==='Northrop Plaza'||activeStop.name==='Northrop Mall')return photoViews[0];
    return photoViews.filter(q=>!q.local).reduce((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)<Math.hypot(a.x-player.x,a.z-player.z)?b:a);
  }
  const stopNames={northrop:'Northrop Plaza',steps:'Northrop Plaza','west-walk':'Northrop Plaza',station:'East Bank Station',pillsbury:'Pillsbury Hall',bridge:'Washington Avenue Bridge',wilson:'Wilson Library',coffey:'St. Paul Lawn',harvard:'Washington & Harvard',archive:'Northrop Plaza',walkway:'Washington Avenue Bridge','green-line':'Coffman Bus Stop'};
  function closeMatch(){
    if(!referenceMode)return;
    ticket++;referenceMode=false;
    sky.material.uniforms.greyDay.value=0;sun.intensity=2.37;hemi6.intensity=1.64;
    panel.hidden=true;document.body.classList.remove('match');
    under.replaceChildren();clearInput();resize();
    if(changed||entry){
      const localId=({'water-tower':'02-377',bell:'02-489',bailey:'02-383'})[selected.key];
      const dest=localId?arrival(seenSites.get(localId)):stops.find(s=>s.name===stopNames[selected.key]);
      teleport(dest||returnPose.stop);
      if(!selected.local){
        const q=selected;
        const level=q.key==='bridge'?bridgeDeck(bridgeAlong(q.x,q.z)):floorHeight(q.x,q.z);
        const saved={...player};
        Object.assign(player,{x:q.x,y:level,z:q.z,yaw:-q.heading*D,facing:-q.heading*D,pitch:q.pitch*D});
        if(canWalk(q.x,q.z)&&!(q.key==='bridge'&&!onBridge(q.x,q.z))){firstPerson=true;cameraUI()}
        else Object.assign(player,saved);
      }
    }else showExamples(returnPose.examples);
    entry=null;updateTiles(player.x,player.z,false,0);updateShadows(true);update(.001,previous/1000);renderer.render(scene,camera);
    linkState(null);document.activeElement?.blur();
  }
  if(typeof archiveView6!=='undefined')photoViews.push(archiveView6,corridorView6,trainView6);
  const sections=new Map();
  for(const q of photoViews){
    const row=document.createElement('option');row.value=q.key;row.textContent=q.name;
    if(!sections.has(q.area)){
      const group=document.createElement('optgroup');group.label=q.area;list.append(group);sections.set(q.area,group);
    }
    sections.get(q.area).append(row);
  }
  for(const data of surveyNotes){
    const block=document.createElement('details');
    const summary=document.createElement('summary');summary.textContent=data.label;block.append(summary);
    for(const [label,value] of [['Recorded',data.observed],['Estimated',data.estimated],['Unknown',data.unknown],['Date',data.date]]){
      const line=document.createElement('p'),strong=document.createElement('b');strong.textContent=label+' · ';line.append(strong,value);block.append(line);
    }
    const source=document.createElement('a');source.href=data.url;source.rel='noopener';source.target='_blank';source.textContent=data.source;
    block.append(source);$('dataLayers').append(block);
  }
  list.onchange=()=>showPose(photoViews.find(q=>q.key===list.value),true);
  slider.oninput=()=>alpha(+slider.value);
  $('purePhoto').onclick=()=>alpha(0);$('pureModel').onclick=()=>alpha(100);$('half').onclick=()=>alpha(50);
  $('openMatch').onclick=()=>showPose(nearest());
  $('sourceNotes').onclick=()=>{sheet.showModal();sheet.scrollTop=0};
  $('closeNotes').onclick=()=>sheet.close();
  $('returnGame').onclick=closeMatch;
  $('takePhoto').onclick=()=>{
    const download=document.createElement('a');download.download='UMN-Game-Map-'+selected.key+(selected.local?'-'+selected.author+'-'+selected.license.replaceAll(' ','-'):'')+'.png';
    output.toBlob(blob=>{if(!blob)return;const u=URL.createObjectURL(blob);download.href=u;download.click();setTimeout(()=>URL.revokeObjectURL(u),30000)},'image/png');
  };
  addEventListener('resize',fit);
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||picker.open||campusMap.open||sheet.open)return;
    if(e.code==='KeyB'){e.preventDefault();referenceMode?closeMatch():showPose(nearest());return}
    if(referenceMode&&e.code==='Escape')closeMatch();
  });
  let entry=photoViews.find(q=>q.key===new URLSearchParams(location.search).get('match'));
  if(entry)showPose(entry);
})();

