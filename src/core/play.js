let holding,lastRAF=0,resumeAt=0,tuneCtx,playerSource,animationID,modeRequest=0;
const now=()=>performance.now()/1000;
function introLength(){return S.opening==='none'?0:8.4/S.introRate}
function repaintSize(){
 const el=$('#screen'),a=el.getBoundingClientRect();
 if(!a.height||!a.width)return;
 const px=min(devicePixelRatio||1,1.85,1470/a.width,1160/a.height);
 let width=Math.round(a.width*px),height=Math.round(a.height*px);
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
}
function world(u,v){
 const w=canvas.width/canvas.height*1000,{dx,dy,scale}=layout(w);return {x:((u-.5)*w-dx)/scale,y:(v*1000-dy)/scale}
}
function canvasPoint(e){let r=canvas.getBoundingClientRect();return world((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)}
let viewTime=phase;
function itemAt(p,loose=false){
 let best=null,dist=Infinity,front=-Infinity;
 for(let a of S.items){
  if(charmOpacity(a)===0)continue;
  if((previewing||live||loose)&&!hasGift(a))continue;
  const pos=charmPosition(a,viewTime);
  let d=Math.hypot(pos.x-p.x,pos.y-p.y);
  if(a.art&&!loose){
    if(!IM[a.art]||!hangingPhoto.hit(a,pos,S,p.x,p.y))continue
  }else if(d>=max(loose?78:25,a.size*pos.k*(loose?.95:.54)))continue;
  const depth=charmPass(a,S)*2000+charmDepth(a,pos,S);
  const overlap=!loose&&(a.art||best?.art);
  if(overlap?depth>=front:d<=dist){front=depth;dist=d;best=a}
 }return best
}
function statusText(text){
 const e=$('#interaction');e.hidden=!text;
 if(text!==e.dataset.message){e.dataset.message=text;e.textContent=ui(text)}
}
function setPlayLabels(){
 $('#pause').title=ui(playing?'Pause':'Play');$('#pause').ariaLabel=$('#pause').title;
 $('#music').title=ui(soundOn?'Mute':'Play music');$('#music').ariaLabel=$('#music').title
}
function setControls(){
 $$('[data-mode]').forEach(el=>chosen(el,!starTour.active&&el.dataset.mode===ctrl));
 $('#pause').innerHTML=icon(playing?'pause':'play');
 $('#music').innerHTML=icon(soundOn?'noise':'mute');setPlayLabels();
 $('#music').hidden=!EDIT&&!S.music;
 if(EDIT)syncMusicButtons();
 $('#read').hidden=!S.endLetter;$('#replay').hidden=!introLength();
 $('#back').hidden=!(EDIT&&previewing);
 if(EDIT&&panel==='intro')updateIntroTransport();
 const gifts=previewing&&S.items.some(a=>hasGift(a)&&charmOpacity(a)>0);
 statusText(gifts&&!opening?'Tap a glowing charm to open it':'');
 starControl.controls();starTour.controls()
}
async function switchMode(name,recording=false){
 starTour.stop();
 const id=++modeRequest;holding=null;
 if(name==='hand'){
  if(!await startCamera()){if(id!==modeRequest)return false;name='stars'}
 }else stopCamera();
 if(id!==modeRequest)return false;
 starControl.reset();resetHand();ctrl=name;
 if(starControl.active()){
   overlay=null;opening=false;playing=true;phase=max(phase,9);
   if(ctrl==='stars'&&!recording)starControl.setOpen(true)
 }
 setControls();return true
}
function replay(){playIntroFrom(0)}
function playIntroFrom(offset){
 starTour.stop();
 if(!introLength()){tip('Choose an opening first.');return}
 overlay=null;starControl.reset();resetHand();opening=true;phase=offset;playing=true;
 setControls();if(soundOn)playTune(true,offset)
}
function setPopup(a){
 overlay=a?{a,at:now()}:null;
 if(live?.started)live.events.push({time:performance.now()/1000-live.start,id:a?.uid??(a?.type==='letter'?'mail':0)})
}
function actOn(p,remote=false){
 if(overlay){setPopup(null);return}
 const a=opening?null:itemAt(p,remote);
 if(!a)return;
 if(EDIT&&!previewing&&!live&&!remote&&!starControl.active())selectCharm(a.uid);
 if(hasGift(a))setPopup(a)
}
function screenPoint(e){
 const b=canvas.getBoundingClientRect();
 return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height}
}
function pointerEvents(){
 canvas.onpointerdown=e=>{
  if(starTour.active){starTour.stop();return}
  if(!e.isPrimary||e.button!==0||live&&!live.started||opening)return;
  const p=canvasPoint(e);canvas.setPointerCapture(e.pointerId);
  const stars=starControl.active(),a=stars&&starControl.scattered?null:itemAt(p);
  holding={p,id:e.pointerId,a,orig:a?charmPosition(a,viewTime):null,moved:false,
    covered:!!overlay,stars,last:screenPoint(e)}
 };
 canvas.onpointermove=e=>{
  if(!e.isPrimary)return;
  const p=canvasPoint(e),it=opening||starControl.active()?null:itemAt(p);
  canvas.style.cursor=starControl.active()?holding?'grabbing':'grab':overlay?'pointer':it?(previewing||live?'pointer':'grab'):'default';
  if(!holding||holding.id!==e.pointerId||holding.covered)return;
  const d=holding,{a,orig}=d,x=p.x-d.p.x,y=p.y-d.p.y;
  const drag=!!(a&&EDIT&&!previewing&&!live&&!d.stars);
  if(!d.moved&&Math.hypot(x,y)>6){d.moved=true;if(drag){selectCharm(a.uid);mark()}}
  if(d.stars&&d.moved){
    const at=screenPoint(e);
    starControl.rotate(at.x-d.last.x,at.y-d.last.y);d.last=at
  }else if(d.moved&&drag){
    placeOnPine(a,orig.x+x,orig.y+y,viewTime);confine(a);canvas.style.cursor='grabbing'
  }
 };
 canvas.onpointerup=e=>{
  if(!holding||e.pointerId!==holding.id)return;
  const d=holding;holding=null;
  if(d.moved)return;
  if(d.stars&&(!hasGift(d.a)||starControl.scattered)){
    const p=screenPoint(e);starControl.tap(p.x,p.y)
  }else actOn(canvasPoint(e))
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(holding?.id===e.pointerId)holding=null}
}
function frame(ts){
 animationID=requestAnimationFrame(frame);
 // Keep the current composition on screen while image work owns the editor.
 // Discard elapsed wall time so that closing the dialog never skips ahead.
 if(EDIT&&cutSuspended){lastRAF=0;return}
 const tracking=starTour.active||opening&&playing&&S.treeReveal==='follow';
 if(!booted||busy||ts-lastRAF<(tracking?15:30))return;
 let dt=lastRAF?min(.1,(ts-lastRAF)/1000):0;lastRAF=ts;
 if(starTour.step(ts))return;
 if(playing&&!(holding?.a&&EDIT&&!previewing&&!live))phase+=dt;
 if(opening&&playing&&phase>=introLength()){opening=false;setControls()}
 if(EDIT&&panel==='intro'&&opening&&!previewing)updateIntroTransport();
 if(ctrl==='hand')seeHand(ts);
 if(live?.started){if(!tickRecording())return}
 const time=now();
 const stars=starControl.tick(time);
 viewTime=live?.started?introLength()+time-live.start:phase;
 scene(canvas,viewTime,{edit:EDIT&&!previewing&&!opening&&!live&&!stars,intro:opening,stars,popup:overlay?.a,reveal:overlay?ease(time-overlay.at,0,.32):0,prompt:!!overlay&&!live});
}
function showCard(){starTour.stop();if(!S.endLetter)return;if(overlay?.a.type==='letter')setPopup(null);else setPopup({type:'letter'})}
// Original music-box phrases, shared by playback and the rendered soundtrack.
function bellTrack(duration,rate=48000){
 const size=Math.ceil(duration*rate),pcm=new Float32Array(size);
 const groups=[[50,57,62,66],[47,54,59,62],[43,50,59,62],[45,52,57,61],[50,57,62,69],[42,49,57,61],[43,50,59,62],[45,52,61,64]];
 const melody=[[78,null,81,85,83,null],[81,78,74,null,73,null],[71,null,74,78,81,78],[76,null,73,76,78,null],[81,null,85,90,88,85],[81,78,76,null,73,69],[74,null,78,83,81,79],[76,null,73,76,74,null]];
 function tone(at,note,v,low){
   if(at>=duration)return;
   const f=440*pow(2,(note-69)/12),j0=Math.round(at*rate),N=min(size-j0,Math.floor(rate*(low?3.5:2.4)));
   for(let k=0;k<N;k++){
    let u=k/rate,w=TAU*u*f;
    let body=sin(w)+.32*sin(w*2.009)*exp(-u*2.2)+.17*sin(w*3.997)*exp(-u*5.8);
    pcm[j0+k]+=v*body*min(1,u*(low?18:254))*exp(-u*(low?1.52:2.55))
   }
 }
 let beat=.325;
 for(let j=0;j*beat<duration;j++){
  let row=floor(j/6)%8,i=j%6,t=j*beat,lower=groups[row];
  if(melody[row][i])tone(t,melody[row][i],i===0?.118:.078,false);
  if(i===0){tone(t,lower[0],.072,true);tone(t+.04,lower[2],.032,true)}
  if(i===2||i===4)tone(t,lower[i===2?1:3],.042,true)
 }
 let delay=Math.round(rate*.247);
 for(let i=0;i<size;i++){if(i>delay)pcm[i]+=pcm[i-delay]*.18;pcm[i]*=clamp((size-i)/(.82*rate))}
 return pcm
}
function preview(on){
 previewing=on;selected=0;setPopup(null);document.body.classList.toggle('viewer',on);
 if(!on){switchMode('auto');opening=false;phase=max(phase,9);syncUI()}
 else if(S.opening!=='none')replay();
 setControls();repaintSize()
}
async function init(){
 try{
  initLanguage();putIcons();repaintSize();
  await readyArt();
  if(EDIT&&document.readyState==='loading')await new Promise(done=>document.addEventListener('DOMContentLoaded',done,{once:true}));
  if(EDIT)startEditor();
  else {opening=!!introLength();phase=opening?0:9;playing=true}
  $$('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
  $('#read').onclick=showCard;$('#back').onclick=()=>preview(false);
  $('#starDemo').onclick=()=>starTour.active?starTour.stop():starTour.start();
  $('#pause').onclick=()=>{if(starTour.active)return starTour.pause();playing=!playing;setControls()};
  $('#music').onclick=()=>playTune(!soundOn,starTour.active?phase:0);
  $('#replay').onclick=replay;
  $('#stopCam').onclick=()=>switchMode(live?'stars':'auto',!!live);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]')){
    if(starTour.active)starTour.stop();else if(overlay)setPopup(null);else if(live)cancelCapture();else if(starControl.active())switchMode('auto');else if(previewing&&EDIT)preview(false)
  }});
  starControl.init();pointerEvents();setControls();new ResizeObserver(repaintSize).observe($('#screen'));repaintSize();
  $('#loading').hidden=true;booted=true;
  if(!EDIT){
    if(document.body.hasAttribute('data-tour'))starTour.start(false);
    requestAnimationFrame(frame)
  }
 }catch(e){($('#welcomeLoading')||$('#loading')).textContent=ui('Please open this file in a recent version of Chrome.');console.error(e.stack)}
}

