// Runtime state never enters the user's design. A recording only keeps the
// animation parameters, not camera frames or hand landmarks.
const starControl=(()=>{
 let opened,selectedId,previous,pending,zoom,expand,wantTurn,wantTilt,turn,tilt,last,grip;
 function reset(){
   opened=false;selectedId=previous=pending=grip=null;
   zoom=expand=wantTurn=wantTilt=turn=tilt=last=0
 }
 reset();
 const active=()=>ctrl==='hand'||ctrl==='stars';
 const state=()=>({spread:sm(expand),turn,tilt,uid:selectedId,focus:sm(zoom)});
 function controls(){
   const on=active()&&!opening;
   $('#starTools').hidden=!on;
   $('#playTools').hidden=on;
   if(!on)return;
   const cards=starField.memories(S);
   const watching=selectedId!==null&&grip!==null;
   const prompt=ctrl==='hand'?
     (watching?'Release to return · Fist to gather':opened?'Move to rotate · Pinch to view · Fist to gather':'Open your palm to scatter the tree'):
     (watching?'Tap to return':opened?'Drag to rotate · Tap a frame to view':'Tap Scatter to explore the tree');
   statusText(overlay?'Tap to return':prompt);
   const label=(id,key)=>{const el=$(id);el.textContent=ui(key);el.dataset.message=key};
   label('#spreadLabel',opened?'Gather':'Scatter');
   label('#focusLabel',watching?'Return':'View');
   chosen($('#spreadStars'),opened);chosen($('#pickMemory'),watching);
   $('#pickMemory').hidden=!cards.length;
   $('#nextMemory').hidden=cards.length<2;
   $('#finishStars').hidden=!!live
 }
 function release(){
   pending=grip=null;controls()
 }
 function setOpen(flag){
   if(overlay)setPopup(null);
   if(opened===flag)return;
   opened=flag;
   if(!flag){wantTurn=wantTilt=0;pending=grip=null}
   controls()
 }
 function pick(id,source){
   const cards=starField.memories(S);
   if(!cards.length)return;
   setOpen(true);
   if(id==null){
     const at=cards.findIndex(a=>a.uid===previous);
     id=cards[(at+1)%cards.length].uid
   }
   previous=id;grip=source;
   if(selectedId!==id&&zoom>0)pending=id;
   else{selectedId=id;pending=null}
   controls()
 }
 function grab(x,y,source){
   const id=starField.nearest(S,state(),viewTime,1000*canvas.width/canvas.height,x,y,source==='hand');
   pick(id,source)
 }
 function tick(time){
   if(!active()||opening||live&&!live.started)return;
   const dt=last?clamp(time-last,0,.12):0;last=time;
   expand=clamp(expand+(opened?dt/.92:-dt/.85));
   turn=lerp(turn,wantTurn,1-exp(-dt*8.1));
   tilt=lerp(tilt,wantTilt,1-exp(-dt*8.1));
   if(!expand&&!opened)turn=tilt=0;
   if(selectedId!=null&&!starField.memories(S).some(a=>a.uid===selectedId)){
     selectedId=null;zoom=0;release()
   }
   if(grip&&!pending&&expand>.48)zoom=clamp(zoom+dt/.81);
   else zoom=clamp(zoom-dt/.52);
   if(!zoom&&pending!=null){selectedId=pending;pending=null}
   if(!zoom&&!grip)selectedId=null;
   const p=state();
   if(live?.started)live.stars.push({t:time-live.start,...p});
   return p
 }
 function rotate(dx,dy){
   if(!opened||grip)return;
   wantTurn+=dx*4.9;wantTilt=clamp(wantTilt+dy*2.6,-1,1)
 }
 function tap(x,y){
   if(overlay){setPopup(null);return}
   if(grip)release();
   else if(opened)grab(x,y,'touch');
   else setOpen(true)
 }
 function init(){
   $('#spreadStars').onclick=()=>setOpen(!opened);
   $('#pickMemory').onclick=()=>grip?release():pick(null,'touch');
   $('#nextMemory').onclick=()=>pick(null,'touch');
   $('#finishStars').onclick=()=>switchMode('auto')
 }
 return {active,controls,reset,setOpen,grab,rotate,tap,tick,init,
   get open(){return opened},get scattered(){return opened||expand>0},
   releaseHand(){if(grip==='hand')release()}
 }
})();

function recordedStars(samples,time){
 if(!samples?.length||time<0)return;
 const i=samples.findLastIndex(s=>s.t<=time);
 if(i<0)return;
 const a=samples[i],b=samples[i+1];
 if(!b)return a;
 const k=clamp((time-a.t)/(b.t-a.t||1)),p={uid:a.uid??b.uid};
 for(const key of ['spread','turn','tilt','focus'])p[key]=lerp(a[key],b[key],k);
 return p
}

