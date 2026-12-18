let method='auto',ratio='wide',inputMode='stars',movie=null,abortRender=false,finishedClip=null;
// Keep the original control labels so the recipient can switch languages independently.
const playerTemplate=$('#studio').outerHTML;
const dimensions={wide:[1920,1080],tall:[1080,1920],square:[1440,1440]};
const compactDimensions={wide:[1280,720],tall:[720,1280],square:[960,960]};
function videoRate(plan){
 return plan.width*plan.height>=1920*1080?16000000:7400000
}
function qualityOptions(){
 const [full,compact]=$('#quality').options;
 const px=table=>min(...table[ratio])+(ratio==='square'?' px':'p');
 full.textContent=ui('Full HD')+' · '+px(dimensions);
 compact.textContent=ui('Compact')+' · '+px(compactDimensions)
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function storySeconds(minimum){
 const letters=Array.from(S.letter.trim()).reduce((n,t)=>n+(/\s/u.test(t)?0:/[\x00-\x7f]/.test(t)?.4:1),0);
 return max(minimum,min(22,Math.ceil(1.4+letters/9)))
}
// Sample the actual output renderer at full resolution. A recorded take has
// no gestures yet, so only its opening composition and final card can be shown.
function openStoryPreview(){
 const manual=method==='draw',p=filmPlan(manual?{length:+$('#limit').value,events:[],stars:[]}:null);
 const scenes=[{time:p.intro+1.05,label:ui('Greeting')}];
 if(p.tour){
   if(p.tour.letter)scenes.push({time:p.tour.showAt+1,label:ui('Your letter')});
   scenes.push({time:p.tour.driftAt+1.1,label:ui('Starfield')})
 }
 if(!manual||S.endLetter){
   for(const item of p.slides)scenes.push({
     time:item.at+item.duration/2,
     label:item.a.type==='letter'?ui('Final letter'):ui('Surprise')
   })
 }
 if(p.tour)scenes.push({time:p.tour.gatherAt+1.42,label:ui('Gather the tree')});
 const modal=$('#filmProof'),frame=$('#proofFrame'),prev=$('#proofPrevious'),next=$('#proofNext');
 frame.width=p.width;frame.height=p.height;
 let pos=0;
 const show=delta=>{
   pos=(pos+delta+scenes.length)%scenes.length;
   const {time,label}=scenes[pos];
   filmFrame(frame,Math.round(time*p.fps)/p.fps,p);
   $('#proofName').textContent=label+(scenes.length>1?'   ·   '+(pos+1)+' / '+scenes.length:'   ·   9:16')
 };
 prev.disabled=next.disabled=scenes.length===1;
 prev.onclick=()=>show(-1);next.onclick=()=>show(1);
 modal.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(e.key==='ArrowLeft'?-1:1)}
 };
 show(0);modal.showModal()
}
function refreshCounts(){
 for(const field of $$('#cardPanel [maxlength],#itemText')){
   const count=field.parentNode.querySelector('.fieldCount');
   if(count){
     count.textContent=field.value.length+' / '+field.maxLength;
     count.classList.toggle('atLimit',field.value.length>=field.maxLength)
   }
 }
}
function setupCounts(){
 for(const field of $$('#cardPanel [maxlength],#itemText')){
   const count=document.createElement('small');count.className='fieldCount';count.ariaHidden='true';
   field.parentNode.prepend(count);
   field.addEventListener('input',refreshCounts);
   field.addEventListener('paste',e=>{
     const pasted=e.clipboardData?.getData('text/plain').replace(/\r\n?/g,'\n')||'';
     if(field.value.length-field.selectionEnd+field.selectionStart+pasted.length>field.maxLength)
       tip('Some pasted text exceeds the character limit. Check the last line.',5000)
   })
 }
 refreshCounts()
}

function filmPlan(clip=null){
 const sizes=$('#quality').value==='compact'?compactDimensions:dimensions;
 let intro=introLength(),[width,height]=sizes[ratio],duration=+$('#hold').value,wide=ratio==='wide';
 const story=ratio==='tall',autoTime=max(duration,4.25);
 const cardTime=story?(Number($('#letterTime').value)||storySeconds(method==='draw'||clip?4.25:autoTime)):autoTime;
 if(!clip&&method==='auto'&&$('#autoShow').checked&&$('#starSequence').checked){
   const tour=starTour.plan(intro,duration,story?cardTime:storySeconds(autoTime));
   const fps=30;
   return {intro,width,height,tour,slides:tour.slides,clip:null,fps,length:Math.ceil(tour.length*fps)/fps,
     sound:$('#includeMusic').checked&&S.volume>0,song:S.song,volume:S.volume}
 }
 let surprises=$('#autoShow').checked?S.items.filter(hasGift):[];
 let slides=surprises.map((a,i)=>({a,at:intro+2.6+i*(duration+.65),duration}));
 if(S.endLetter&&!wide)slides.push({a:{type:'letter'},at:intro+2.6+slides.length*(duration+.65),duration:cardTime});
 let length=clip?intro+clip.length:method==='draw'?intro+Number($('#limit').value):max(intro+7.5,slides.length?slides.at(-1).at+slides.at(-1).duration+2.55:0);
 if(clip&&S.endLetter&&!wide){
   const duration=story?cardTime:4;
   slides=[{a:{type:'letter'},at:length+.25,duration}];length+=duration+1.6
 }else if(story&&method==='draw'&&!clip&&S.endLetter)length+=cardTime+1.6;
 const fps=intro&&S.treeReveal==='follow'?30:24;
 return {intro,width,height,slides,clip,fps,length:Math.ceil(length*fps)/fps,sound:$('#includeMusic').checked&&S.volume>0,song:S.song,volume:S.volume}
}
function filmFrame(out,t,plan){
 if(plan.tour)return starTour.render(out,t,plan.tour,true);
 const {clip,slides,intro}=plan;
 let motion,stars,visible,alpha=1,u=t-intro;
 if(clip&&u>=0&&u<clip.length){
  stars=recordedStars(clip.stars,u);
  let press=clip.events.findLast(e=>e.time<=u);
  if(press&&press.id){visible=press.id==='mail'?{type:'letter'}:choose(press.id);alpha=ease(u-press.time,0,.32)}
 }else if(!clip||u>=clip.length){
  for(let a of slides){
    let dt=t-a.at;
    if(dt>=0&&dt<=a.duration){visible=a.a;alpha=ease(dt,0,.4)*(1-ease(dt,a.duration-.38,a.duration))}
    if(dt>-.78&&dt<.25&&a.a.uid){
      let e=charmPosition(a.a,t),v=sm((dt+.78)/.78);
      let trace=Array.from({length:38},(_,j)=>{
       let z=clamp(v-.38*(1-j/37));return {x:e.x*z+sin(z*PI)*94,y:200+(e.y-200)*z}
      });
      motion={trace,fade:1-ease(dt,0,.24)}
    }
  }
 }
 scene(out,t,{intro:t<intro,high:true,popup:visible,reveal:alpha,motion,stars})
}
function outState(step){
 for(let k of ['settings','progress','result'])$('#'+k).hidden=k!==step;
 $('#outTitle').textContent=ui(step==='result'?'Your Christmas film':step==='progress'?'Making your film':'Create video');
 $('#output .close').hidden=step==='progress';$('#err').hidden=true;$('#output').scrollTop=0;
}
function updatePlan(){
 qualityOptions();
 for(let [key,val] of [['ratio',ratio],['record',method],['control',inputMode]])$$('[data-'+key+']').forEach(b=>chosen(b,b.dataset[key]===val));
 $('#autoSetup').hidden=method!=='auto';$('#drawSetup').hidden=method==='auto';
 $('#starSequenceRow').hidden=!$('#autoShow').checked;
 $('#storyControls').hidden=ratio!=='tall';
 $('#letterTimeRow').hidden=!S.endLetter;
 const seconds=storySeconds(method==='draw'?4.25:max(4.25,+$('#hold').value));
 $('#letterTime').options[0].textContent=ui('By length')+' · '+seconds+' '+ui('sec');
 const p=filmPlan();
 $('#summary').textContent=`${p.width} × ${p.height}   ·   ${Math.round(p.length*10)/10} ${ui('sec')}   ·   ${ui(introLength()?'With intro':'No intro')}`;
 $('#render span').textContent=ui(method==='auto'?'Create video':'Start recording')
}
function cardFile(){
 // Only current, visible assets are serialized. No camera frames or undo history.
 let s=JSON.parse(JSON.stringify(S)),files={winter:ASSETS.winter,stickers:ASSETS.stickers};
 delete s.spares;
 for(let a of s.items){
   if(a.art)files[a.art]=ASSETS[a.art];
   if(a.picture&&['photo','gift'].includes(a.type))files[a.picture]=ASSETS[a.picture];else delete a.picture;
   if(a.type==='none')a.text=''
 }
 if(!s.endLetter){s.recipient='';s.signed='';s.letter=''}
 const tracks={};
 if(!s.music||!s.volume){s.song='box';s.music=false}
 else if(s.song!=='box')tracks[s.song]=audioFiles[s.song];
 const json=d=>JSON.stringify(d).replaceAll('<','\\u003c');
 let open='<scr'+'ipt',close='</scr'+'ipt>';
 // Carry only the chosen Chinese typeface and a backup for uncommon characters.
 const faceStyles=$$('style[data-zh-face]').filter(el=>['Marker',s.zhFont].includes(el.dataset.zhFace)).map(studioResources.inlineStyle).join('');
 let text=`<!doctype html><html lang="${uiLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>A Christmas wish</title><style>${$('#css').textContent}</style>${faceStyles}</head><body class="reader"><main>${playerTemplate}</main><div id="toast" role="status" hidden></div>
 ${open} id="libraries" type="application/json">${$('#libraries').textContent}${close}
 ${open} id="handModel" type="application/octet-stream">${$('#handModel').textContent}${close}
 ${open} id="design" type="application/json">${json(s)}${close}
 ${open} id="media" type="application/json">${json(files)}${close}
 ${open} id="songs" type="application/json">${json(tracks)}${close}
 <template>${$('#guide details').outerHTML}</template>
 ${open}>${$('#core').textContent}
 init();${close}</body></html>`;
 return new Blob([text],{type:'text/html;charset=utf-8'})
}
function showIssue(msg){
 $('#err').textContent=ui(msg);$('#err').hidden=false
}
function openOutput(){
 $('#starSequence').checked=S.starSequence!==false;
 syncMusicSettings();
 method='auto';inputMode=ctrl==='hand'?'hand':'stars';$('#includeMusic').checked=S.music;$('#autoShow').checked=S.autoShow;
 overlay=null;playTune(false);switchMode('auto');outState('settings');updatePlan();$('#output').showModal()
}
async function beginCapture(){
 let hand=inputMode==='hand';
 closeModal($('#output'));await switchMode(inputMode,true);
 if(hand&&!camera){tip('Hand tracking is unavailable. Choose Pointer to record.',4600);$('#output').showModal();return}
 live={length:+$('#limit').value,events:[],stars:[],started:false,start:0};
 let thisTake=live;starControl.controls();
 document.body.style.setProperty('--film',dimensions[ratio][0]/dimensions[ratio][1]);
 document.body.classList.add('capturing');$('#liveUI').hidden=false;$('#finish').disabled=true;
 $('#elapsed').textContent='0:00';$('#count').hidden=false;repaintSize();
 selected=0;overlay=null;opening=false;phase=introLength();playing=true;
 for(let n=3;n>=1;n--){
  if(live!==thisTake)return;
  $('#count').textContent=n;await wait(850)
 }
 if(live!==thisTake)return;
 $('#count').hidden=true;$('#finish').disabled=false;starControl.reset();resetHand();starControl.controls();
 live.start=now();live.started=true;phase=introLength()
}
function tickRecording(){
 let u=now()-live.start;
 if(u>=live.length){finishCapture();return false}
 $('#elapsed').textContent='0:'+String(Math.floor(u)).padStart(2,'0')+' / '+live.length+(uiLang==='en'?'s':' 秒');
 return true
}
function exitCapture(){
 live=null;overlay=null;switchMode('auto');$('#count').hidden=true;$('#liveUI').hidden=true;
 document.body.classList.remove('capturing');repaintSize();$('#output').showModal()
}
function cancelCapture(){exitCapture();outState('settings')}
function finishCapture(){
 if(!live?.started)return;
 const clip=live;clip.length=clamp(now()-live.start,.5,clip.length);
 exitCapture();renderMovie(clip)
}
function percent(out,t){
 const p=$('#progressView'),c=p.getContext('2d');
 c.drawImage(out,0,0,p.width,p.height);$('#progress progress').value=t;$('#percent').textContent=Math.floor(t*100)+'%'
}
function checkAbort(){if(abortRender)throw new Error('cancel')}
async function renderScore(plan){
 const length=Math.ceil(plan.length*48000),mixdown=new OfflineAudioContext(2,length,48000);
 const src=mixdown.createBufferSource(),volume=mixdown.createGain(),level=(plan.volume??S.volume)/100;
 src.buffer=await scoreBuffer(plan.song??S.song);src.loop=true;
 src.connect(volume);volume.connect(mixdown.destination);
 volume.gain.setValueAtTime(0,0);
 volume.gain.linearRampToValueAtTime(level,.022);
 volume.gain.setValueAtTime(level,Math.max(.025,plan.length-1.1));
 volume.gain.linearRampToValueAtTime(0,plan.length);
 src.start(0);
 return mixdown.startRendering()
}
async function nativeMp4(plan,frame){
 if(!window.VideoEncoder||!window.VideoFrame||!window.Mp4Muxer)return null;
 // Offline frames must never be dropped to keep up with a wall clock.
 const cfg={width:plan.width,height:plan.height,codec:'avc1.420028',latencyMode:'quality',framerate:plan.fps,bitrate:videoRate(plan),avc:{format:'avc'}};
 const acfg={codec:'mp4a.40.2',numberOfChannels:2,sampleRate:48000,bitrate:160000};
 if(plan.sound&&(!window.AudioEncoder||!(await AudioEncoder.isConfigSupported(acfg)).supported))return null;
 // Prefer a consistent software pipeline for large offline renders.
 const order=plan.width*plan.height>=1920*1080?['prefer-software','no-preference']:['no-preference','prefer-software'];
 for(const hardwareAcceleration of order){
   checkAbort();
   const video={...cfg,hardwareAcceleration};
   try{
     if((await VideoEncoder.isConfigSupported(video)).supported)return await encodeFilm(plan,frame,video,acfg)
   }catch(error){
     checkAbort();console.warn('MP4 encoding failed',hardwareAcceleration,error);
     if(error.audioFailure)break
   }
 }
 return null
}
async function encodeFilm(plan,frame,cfg,acfg){
 const {fps}=plan;
 let muxer=new Mp4Muxer.Muxer({
    target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:cfg.width,height:cfg.height,frameRate:fps},
    ...(plan.sound?{audio:{codec:'aac',numberOfChannels:2,sampleRate:48000}}:{}),fastStart:'in-memory',firstTimestampBehavior:'offset'
 });
 let failed=null,voice,framesWritten=0,audioStart;
 const v=new VideoEncoder({output:(chunk,meta)=>{
   if(failed)return;
   try{muxer.addVideoChunk(chunk,meta);framesWritten++}catch(e){failed=e}
 },error:e=>failed=e});
 try{
   // Check AAC before spending time rendering the whole scene. Some encoders
   // include a negative priming timestamp, which the MP4 writer rejects.
   if(plan.sound)try{
     $('#progressText').textContent=ui('Adding music…');await wait(1);
     voice=new AudioEncoder({output:(chunk,meta)=>{
       audioStart??=chunk.timestamp;
       try{muxer.addAudioChunk(chunk,meta,chunk.timestamp-audioStart)}catch(e){failed=e}
     },error:e=>failed=e});
     voice.configure(acfg);const samples=await renderScore(plan),left=samples.getChannelData(0),right=samples.getChannelData(1);
     for(let i=0;i<samples.length;i+=1024){
        checkAbort();if(failed)throw failed;
        const frames=min(1024,samples.length-i),data=new Float32Array(frames*2);
        data.set(left.subarray(i,i+frames));data.set(right.subarray(i,i+frames),frames);
        let ad=new AudioData({format:'f32-planar',timestamp:Math.round(i*1e6/48000),numberOfChannels:2,numberOfFrames:frames,sampleRate:48000,data});
        try{voice.encode(ad)}finally{ad.close()}
        while(voice.encodeQueueSize>32&&!failed){checkAbort();await wait(4)}
     }
     await voice.flush();if(failed)throw failed;
     if(audioStart==null)throw Error('Missing audio');
     voice.close()
   }catch(e){throw Object.assign(new Error(e.message),{audioFailure:true})}
   checkAbort();$('#progressText').textContent=ui('Rendering…');
   v.configure(cfg);
   // An accelerated canvas can change backing formats mid-animation. Give
   // the software encoder a fixed RGBA layout throughout the entire film.
   const cpu=cfg.hardwareAcceleration==='prefer-software'
      ?frame.getContext('2d',{alpha:false,willReadFrequently:true}):null;
   let N=Math.round(plan.length*fps),prev=0;
   for(let i=0;i<N;i++){
     checkAbort();if(failed)throw failed;
     filmFrame(frame,i/fps,plan);
     const timestamp=Math.round(i*1e6/fps),timing={timestamp,duration:Math.round((i+1)*1e6/fps)-timestamp};
     const f=cpu?new VideoFrame(cpu.getImageData(0,0,cfg.width,cfg.height).data,
       {...timing,format:'RGBA',codedWidth:cfg.width,codedHeight:cfg.height}):new VideoFrame(frame,timing);
     try{v.encode(f,{keyFrame:i%(fps*2)===0})}finally{f.close()}
     if(performance.now()-prev>=95||i===N-1){prev=performance.now();percent(frame,(i+1)/N*.99);await wait(0)}
     if(v.encodeQueueSize>5){
       const since=performance.now();
       while(v.encodeQueueSize>5&&!failed){
         checkAbort();
         if(performance.now()-since>15000)throw Error('Video encoder stalled');
         await wait(4)
       }
     }
   }
   await v.flush();checkAbort();if(failed)throw failed;
   if(framesWritten!==N)throw Error('Incomplete video frames');
   muxer.finalize();return new Blob([muxer.target.buffer],{type:'video/mp4'})
 }finally{if(v.state!=='closed')v.close();if(voice&&voice.state!=='closed')voice.close()}
}
const recordingInterrupted='Recording was interrupted. Keep this window visible and try again.';
const incompleteVideo='Video frames are missing. Please export again in desktop Chrome.';
// A playable MediaRecorder file can contain a full soundtrack but only one
// video sample. Inspect the decoded pictures, not the combined duration alone.
async function verifyRecording(blob,plan){
 const probe=document.createElement('video'),url=URL.createObjectURL(blob);
 const small=buf(128,72),g=small.getContext('2d',{willReadFrequently:true});
 probe.muted=true;probe.playsInline=true;probe.preload='auto';
 function until(event,action){
   return new Promise((resolve,reject)=>{
     function finish(e){
       clearTimeout(timer);probe.removeEventListener(event,finish);probe.removeEventListener('error',finish);
       if(e?.type===event)resolve();else reject(Error(incompleteVideo))
     }
     const timer=setTimeout(finish,8000);
     probe.addEventListener(event,finish);probe.addEventListener('error',finish);
     action()
   })
 }
 function sample(){
   g.drawImage(probe,0,0,small.width,small.height);
   return g.getImageData(0,0,small.width,small.height).data
 }
 try{
   await until('loadeddata',()=>probe.src=url);checkAbort();
   if(!probe.videoWidth||probe.duration<plan.length-.8)throw Error(incompleteVideo);
   const first=sample();
   for(const t of [plan.length-.45,plan.length*.52]){
     await until('seeked',()=>probe.currentTime=t);checkAbort();
     if(Math.abs(probe.currentTime-t)>.6||probe.readyState<2)throw Error(incompleteVideo);
     const later=sample();
     if(later.some((v,i)=>v!==first[i]))return
   }
   throw Error(incompleteVideo)
 }finally{
   probe.removeAttribute('src');probe.load();URL.revokeObjectURL(url)
 }
}
async function captureFallback(plan,frame){
 const {fps}=plan;
 if(!window.MediaRecorder)throw Error('This browser cannot render video. Try desktop Chrome.');
 const types=plan.sound?['video/mp4;codecs=avc1.420028,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/mp4','video/webm']:['video/mp4;codecs=avc1.420028','video/webm;codecs=vp9','video/webm'];
 let mimeType=types.find(q=>MediaRecorder.isTypeSupported(q));
 if(!mimeType)throw Error('Try creating your video in desktop Chrome.')
 $('#progressText').textContent=ui('Recording… Keep this window visible.');
 // Feed the recorder directly, bypassing compositor-driven canvas capture.
 // On older browsers request frames explicitly from the visible preview.
 let stream,writer;
 if(window.MediaStreamTrackGenerator&&window.VideoFrame){
   try{
     const generator=new MediaStreamTrackGenerator({kind:'video'});
     stream=new MediaStream([generator]);writer=generator.writable.getWriter()
   }catch{
     stream?.getTracks().forEach(track=>track.stop());stream=null
   }
 }
 if(!stream)stream=$('#progressView').captureStream?.(fps);
 if(!stream?.getVideoTracks().length)throw Error('This browser cannot render video. Try desktop Chrome.');
 const track=stream.getVideoTracks()[0];
 let audio,source,rec,interrupted=document.hidden,problem;
 const onVisibility=()=>{if(document.hidden)interrupted=true};
 document.addEventListener('visibilitychange',onVisibility);
 function checkRecording(){
   checkAbort();
   if(problem)throw problem;
   if(interrupted||document.hidden||track.readyState!=='live')throw Error(recordingInterrupted)
 }
 async function submit(t){
   if(!writer){track.requestFrame?.();return}
   const picture=new VideoFrame(frame,{timestamp:Math.round(t*1e6)});
   try{await writer.write(picture)}finally{picture.close()}
 }
 try{
  if(plan.sound){
    audio=new AudioContext();await audio.resume();let dest=audio.createMediaStreamDestination(),music=await renderScore(plan);
    source=audio.createBufferSource();source.buffer=music;source.connect(dest);stream.addTrack(dest.stream.getAudioTracks()[0])
  }
  let chunks=[];rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:videoRate(plan)});
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onerror=e=>{problem=e.error||Error(incompleteVideo)};
  const done=new Promise(res=>rec.onstop=res);
  checkRecording();filmFrame(frame,0,plan);percent(frame,0);rec.start(500);
  if(source)source.start();
  const start=now();let last=0;
  await submit(0);
  for(;;){
    await wait(Math.max(1,(start+last+1/fps-now())*1000));
    checkRecording();
    const t=now()-start;
    if(t-last>1.5)throw Error(recordingInterrupted);
    if(t>=plan.length)break;
    filmFrame(frame,t,plan);percent(frame,t/plan.length);await submit(t);last=t
  }
  rec.stop();await done;checkAbort();if(problem)throw problem;
  if(interrupted)throw Error(recordingInterrupted);
  return new Blob(chunks,{type:mimeType.split(';')[0]})
 }finally{
   document.removeEventListener('visibilitychange',onVisibility);
   if(rec?.state==='recording')rec.stop();
   if(writer)writer.close().catch(()=>{});
   stream.getTracks().forEach(a=>a.stop());if(audio)audio.close()
 }
}
