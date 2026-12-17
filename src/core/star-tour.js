// One clock for interactive playback, the proof sheets and exported frames.
const starTour=(()=>{
 let livePlan=null,lastTime=0;
 function plan(intro,hold,letterTime,s=S){
   const memories=s.items.filter(a=>hasGift(a)&&charmOpacity(a)>0);
   const letter=!!(s.endLetter&&(s.letter.trim()||s.recipient.trim()||s.signed.trim()));
   const showAt=intro+1.2,readUntil=showAt+.88+letterTime;
   const scatterAt=letter?readUntil+1.34:intro+2.65;
   const driftAt=scatterAt+2.55,first=driftAt+4.25;
   const slides=memories.map((a,i)=>({a,at:first+i*(hold+1.6),duration:hold}));
   const gatherAt=slides.length?slides.at(-1).at+hold+2.4:driftAt+5.35;
   return {intro,letter,showAt,readUntil,scatterAt,driftAt,slides,gatherAt,length:gatherAt+5.55}
 }
 function render(out,t,p,high=false){
   const intro=t<p.intro;
   const invitation=p.letter?ease(t,p.showAt,p.showAt+.88)*(1-ease(t,p.readUntil,p.readUntil+.87)):0;
   const spread=ease(t,p.scatterAt,p.driftAt)*(1-ease(t,p.gatherAt,p.gatherAt+2.72));
   let stars;
   if(spread>0){
     const first=p.slides[0],clock=t-(first?.at??p.driftAt);
     const step=TAU/max(1,starField.memories(S).length);
     const rate=first?min(.38,step/(first.duration+1.6)):.255;
     const turn=-rate*clock+2.36*ease(-clock,0,6.8)-1.55*ease(t,p.gatherAt-2,p.gatherAt+2.7);
     stars={spread,turn,tilt:.27*sin(clock*.225),uid:null,focus:0,tour:true};
     const current=p.slides.find(x=>t>=x.at-.82&&t<x.at+x.duration+.22);
     if(current){
       const u=t-current.at;
       stars.uid=current.a.uid;
       stars.direction=u<current.duration*.5?1:-1;
       stars.focus=ease(u,-.82,.03)*(1-ease(u,current.duration-.46,current.duration+.22))
     }
   }
   scene(out,t,{intro,stars,invitation,high})
 }
 function start(withSound=true){
   if(live||busy||!booted)return;
   if(EDIT&&!previewing){
     previewing=true;document.body.classList.add('viewer');repaintSize()
   }
   switchMode('auto');overlay=null;selected=0;playing=true;opening=false;phase=0;
   const count=Array.from(S.letter.trim()).length;
   const seconds=EDIT?Number($('#letterTime').value)||storySeconds(4.25):clamp(Math.ceil(1.4+count/9),4.25,22);
   livePlan=plan(introLength(),EDIT?Number($('#hold').value):3.5,seconds);
   lastTime=0;setControls();
   if(withSound&&S.music&&S.volume)playTune(true,0)
 }
 function stop(){
   if(!livePlan)return;
   livePlan=null;phase=max(phase,10);opening=false;playing=true;setControls()
 }
 function step(ts){
   if(!livePlan)return false;
   if(lastTime&&playing)phase+=min(.18,(ts-lastTime)/1000);
   lastTime=ts;
   if(phase>=livePlan.length){stop();return false}
   viewTime=phase;render(canvas,phase,livePlan);
   return true
 }
 let resumeSound=false;
 function pause(){
   if(playing){
     resumeSound=soundOn;
     if(soundOn)playTune(false)
   }else if(resumeSound)playTune(true,phase);
   lastTime=0;playing=!playing;setControls()
 }
 function controls(){
   const button=$('#starDemo');
   if(!button)return;
   const active=!!livePlan;
   chosen(button,active);
   button.title=ui(active?'Stop demo':'Starfield demo');
   button.setAttribute('aria-label',button.title);
   button.querySelector('span').textContent=ui(active?'Stop demo':'Demo');
   if(active)statusText('')
 }
 return {plan,render,start,stop,step,pause,controls,get active(){return !!livePlan}}
})();
