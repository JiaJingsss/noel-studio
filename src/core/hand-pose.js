// MediaPipe 21-point hands. Work in palm units, without relying on handedness
// or the fingertips being above the wrist. Prefer worldLandmarks when present.
function createHandPose(){
 const settle={open:95,fist:105,point:66,pinch:55,idle:140},loss=250;
 let pose,candidate,since,lastSeen;
 function reset(){
   pose='idle';candidate=null;since=0;lastSeen=-Infinity
 }
 reset();
 function classify(p){
   if(!p||p.length!==21)return null;
   for(const v of p)if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.y)||!Number.isFinite(v.z??0))return null;
   const dist=(a,b)=>Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y,(p[a].z??0)-(p[b].z??0));
   // A hand seen edge-on can have very little visible knuckle width.
   const palm=dist(0,9),scale=Math.max(dist(5,17),.78*palm);
   if(scale<1e-6||palm<1e-6)return null;
   let straight=0,curled=0,index=false;
   for(let i=5;i<=17;i+=4){
     const chain=dist(i,i+1)+dist(i+1,i+2)+dist(i+2,i+3);
     if(chain<1e-6)return null;
     const reach=dist(i,i+3)/chain;
     const lift=(dist(0,i+3)-dist(0,i+1))/scale;
     if(reach>.82&&lift>.1){
       straight++;
       if(i===5)index=true
     }else if(reach<.73||lift<.02)curled++
   }
   // A thumb laid over a fist can almost touch the folded index. A genuine
   // pinch with the other three fingers curled still reaches out of the palm.
   const tipFree=straight>0||(dist(5,8)>.42*scale&&dist(0,8)>.99*palm);
   if(tipFree&&dist(4,8)/scale<(pose==='pinch'?.50:.32))return 'pinch';
   if(straight>=3)return 'open';
   if(index&&straight===1&&curled>=2)return 'point';
   if(straight===0&&curled>=3)return 'fist';
   return 'idle'
 }
 function read(points,ts){
   if(ts<lastSeen)reset();
   const before=pose,raw=classify(points);
   if(!raw){
     candidate=null;
     if(ts-lastSeen>=loss)pose='idle'
   }else{
     // Two good detections can be far apart on a slow CPU. An explicit
     // missing detection, above, always interrupts a pending gesture.
     if(ts-lastSeen>1000)candidate=null;
     lastSeen=ts;
     if(raw===pose)candidate=null;
     else if(raw!==candidate){candidate=raw;since=ts}
     else if(ts-since>=settle[raw]){
       pose=raw;candidate=null
     }
   }
   return {pose,changed:pose!==before}
 }
 return {read,reset}
}

