let camera=null,detector=null,starting=null,token=0,lastTime=-1,lastCheck=-200,handSeen=0,openPalm=null;
const poses=createHandPose();
function resetHand(){
 poses.reset();openPalm=null;handSeen=0;$('#dot').hidden=true
}
async function makeTracker(){
 if(detector)return detector;
 if(starting)return starting;
 starting=(async()=>{
  if(EDIT)await studioResources.models('handModel');
  let bits=JSON.parse($('#libraries').textContent);
  bits['hand.task']=$('#handModel').textContent;
  async function unpack(k){
    let ar=Uint8Array.from(atob(bits[k]),v=>v.charCodeAt(0));
    const stream=new Blob([ar]).stream().pipeThrough(new DecompressionStream('gzip'));return new Uint8Array(await new Response(stream).arrayBuffer())
  }
  const [js,loader,wasm,model]=await Promise.all(['vision.mjs','vision.js','vision.wasm','hand.task'].map(unpack));
  const uri=(v,t='text/javascript')=>URL.createObjectURL(new Blob([v],{type:t}));
  const urls=[uri(js),uri(loader),uri(wasm,'application/wasm')];
  try{
   const mod=await import(urls[0]);
   detector=await mod.HandLandmarker.createFromOptions({wasmLoaderPath:urls[1],wasmBinaryPath:urls[2]},{baseOptions:{modelAssetBuffer:model,delegate:'CPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.45,minTrackingConfidence:.43,minHandPresenceConfidence:.45});
   return detector
  }finally{urls.forEach(s=>URL.revokeObjectURL(s))}
 })();
 try{return await starting}finally{starting=null}
}
function stopCamera(){
 token++;if(camera){camera.getTracks().forEach(t=>t.stop());camera=null}
 $('#webcam').srcObject=null;$('.cam').hidden=true;resetHand();lastTime=-1
}
async function startCamera(){
 if(camera&&detector)return true;
 const t=++token;
 function failed(){if(t===token){stopCamera();tip('Camera unavailable. Drag and tap to explore.',5200)}return false}
 if(!navigator.mediaDevices?.getUserMedia)return failed();
 tip('Allow camera access for hand gestures. Video stays on your device.',4200);
 let stream;
 try{
  stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:24}}});
  if(t!==token){stream.getTracks().forEach(track=>track.stop());return false}
  camera=stream;const video=$('#webcam');video.srcObject=stream;await video.play();
  await makeTracker();
  if(token!==t)return false;
  $('.cam').hidden=false;$('#toast').hidden=true;handSeen=0;
  camera.getVideoTracks()[0].onended=()=>{if(t===token)lostCamera()};
  return true
 }catch(err){console.warn(err.message);return failed()}
}
function lostCamera(){
 stopCamera();starControl.releaseHand();
 if(ctrl==='hand'){
   ctrl='stars';setControls();
   tip('Camera unavailable. Drag and tap to explore.',5200)
 }
}
// Camera coordinates are mirrored once. Use the palm centre to rotate and
// the midpoint of the two fingertips to choose a frame.
function handleLandmarks(points,ts,metric=points){
 if(opening||live&&!live.started){resetHand();return}
 const {pose,changed}=poses.read(points?metric:null,ts);
 if(changed&&pose!=='pinch')starControl.releaseHand();
 if(!points){
   openPalm=null;
   if(ts-handSeen>250){$('#dot').hidden=true;starControl.releaseHand()}
   return
 }
 handSeen=ts;
 const a=points[8],b=points[4],palm={x:0,y:0};
 for(const j of [0,5,9,13,17]){palm.x+=points[j].x/5;palm.y+=points[j].y/5}
 const target=pose==='open'||pose==='fist'?palm:pose==='pinch'?{x:(a.x+b.x)/2,y:(a.y+b.y)/2}:a;
 const x=clamp((.85-target.x)/.7),y=clamp((target.y-.1)/.77);
 const dot=$('#dot');dot.hidden=false;dot.style.left=(1-target.x)*100+'%';dot.style.top=target.y*100+'%';dot.dataset.pose=pose;
 if(pose==='open'){
   if(changed)starControl.setOpen(true);
   if(openPalm&&ts-openPalm.ts<220){
     starControl.rotate(clamp(openPalm.x-palm.x,-.095,.095)*1.58,clamp(palm.y-openPalm.y,-.092,.092)*1.6)
   }
   openPalm={...palm,ts}
 }else openPalm=null;
 if(pose==='fist'&&changed)starControl.setOpen(false);
 if(pose==='pinch'&&changed){
   if(overlay)setPopup(null);
   else if(starControl.open)starControl.grab(x,y,'hand');
   else{
     const at=world(x,y);
     if(!itemAt(at,true))starControl.grab(x,y,'hand');
     else actOn(at,true)
   }
 }
}
function seeHand(ts){
 const video=$('#webcam');
 if(!camera||!detector)return;
 if(video.readyState<2||video.currentTime===lastTime){
   if(ts-lastCheck>350)handleLandmarks(null,ts);
   return
 }
 if(ts-lastCheck<50)return;
 lastCheck=ts;lastTime=video.currentTime;
 let result;
 try{result=detector.detectForVideo(video,ts)}
 catch{lostCamera();return}
 handleLandmarks(result.landmarks?.[0],ts,result.worldLandmarks?.[0])
}
window.addEventListener('pagehide',()=>{stopCamera();detector?.close();detector=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&camera&&!live)switchMode('auto')})

