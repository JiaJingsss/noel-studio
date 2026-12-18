async function renderMovie(clip=null){
 if(busy)return;
 let plan=filmPlan(clip),frame=buf(plan.width,plan.height);
 busy=true;abortRender=false;outState('progress');$('#progressText').textContent=ui('Rendering…');
 let proof=$('#progressView');proof.width=plan.width;proof.height=plan.height;
 percent(frame,0);await wait(40);
 try{
  await studioResources.typeReady();checkAbort();
  let blob=null;
  try{blob=await nativeMp4(plan,frame)}catch(error){checkAbort();console.warn('Using capture fallback',error)}
  if(!blob){
    blob=await captureFallback(plan,frame);checkAbort();
    $('#progressText').textContent=ui('Checking video…');
    await verifyRecording(blob,plan)
  }
  checkAbort();if(!blob.size)throw Error('Empty video. Try a shorter recording.');
  percent(frame,1);
  finishedClip=clip;movie=blob;
  const player=$('#player');if(player.src)URL.revokeObjectURL(player.src);
  player.src=URL.createObjectURL(blob);player.load();outState('result');
  let ext=blob.type.includes('mp4')?'MP4':'WebM';filmSave.prepare(blob);
  $('#outDetails').textContent=`${ext} · ${plan.width} × ${plan.height} · ${plan.length.toFixed(1)} ${ui('sec')} · ${(blob.size/1e6).toFixed(1)} MB`
 }catch(e){outState('settings');if(!abortRender){console.error(e);showIssue(e.message||'Please try desktop Chrome.')}}
 finally{busy=false}
}
function startExport(){
 $('#quality').onchange=updatePlan;
 $('#starSequence').onchange=()=>{S.starSequence=$('#starSequence').checked;updatePlan()};
 $('#checkStory').onclick=async()=>{await studioResources.typeReady();if($('#output').open&&!busy)openStoryPreview()};
 $('#letterTime').onchange=updatePlan;
 setupSavedCard();setupCounts();
 $('#export').onclick=openOutput;
 for(let key of ['record','ratio','control'])$$('[data-'+key+']').forEach(b=>b.onclick=()=>{
   if(key==='record')method=b.dataset.record;
   else if(key==='ratio')ratio=b.dataset.ratio;else inputMode=b.dataset.control;
   updatePlan()
 });
 for(let id of ['autoShow','hold','limit','includeMusic'])$('#'+id).onchange=()=>{S.autoShow=$('#autoShow').checked;setMusicExport($('#includeMusic').checked);updatePlan()};
 $('#render').onclick=()=>method==='auto'?renderMovie():beginCapture();
 $('#finish').onclick=finishCapture;$('#discard').onclick=cancelCapture;
 $('#sendCard').onclick=studioResources.pack;
 $('#cancelRender').onclick=()=>abortRender=true;
 $('#output').addEventListener('cancel',e=>{if(busy){e.preventDefault();abortRender=true}});
 $('#output').onclose=()=>$('#player').pause();
 $('#again').onclick=()=>{$('#player').pause();outState('settings');updatePlan()};
 filmSave.init()
}

