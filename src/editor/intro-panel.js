const introGallery={
 direct:['Tree only','Skip the prelude and give the whole opening to the tree.',4.22,801,526],
 sleigh:['Sleigh by moonlight','A reindeer pulls Santa across the moonlit sky. A star falls from the sleigh and lights the tree.',2.06,332,465],
 heart:['Twin stars','Two stars trace a heart that opens into a tree of light.',2.12,650,488],
 snow:['Snow crystal','A snow crystal grows one branch at a time, then scatters into the tree.',2.12,674,490],
 moon:['Moon & stars','Stars slip from a crescent moon and rain down on the branches.',2.05,703,473],
 letter:['Starlit letter','A tiny tree rises from a sealed envelope and grows in the air.',1.96,718,480],
 silk:['Ribbon dance','A shimmering ribbon winds upward, weaving the tree from base to tip.',2.28,805,494],
 globe:['Snow globe','Drift through the glass and into a snowy miniature world.',2.1,796,487],
 gift:['Gift reveal','The lid lifts and a streak of light spirals out of the gift box.',.46,324,519],
 light:['Stardust','A single spark spirals up and gathers a cloud of stardust.',2.49,886,518],
 none:['Skip intro','Start with your finished tree.']
};
let lastGallery='',finishedIntro=false;
function drawIntroGallery(){
 const key=JSON.stringify([S.kind,S.tint,S.band,S.beam,S.silkColor,S.top,S.topColor,S.topMaterial,S.box,S.bg,S.items,S.charmScale,S.charmTheme,S.charmColor,S.amount,S.spin,S.bandPower,S.spark,S.snow,S.silkWidth,S.drape,S.base,S.baseSize,S.introMagic]);
 if(key===lastGallery)return;
 const poster=buf(698,600);
 for(const b of $$('#openings button')){
  let name=b.dataset.opening;
  const [, ,at,height,middle]=introGallery[name],view=b.querySelector('canvas'),c=view.getContext('2d',{alpha:false});
  const w=view.width=name==='sleigh'?624:350,h=view.height=272;
  if(name==='none'){
   c.fillStyle='#0d0c16';c.fillRect(0,0,w,h);
   c.strokeStyle='#bdb7cb';c.lineWidth=4.2;c.beginPath();c.arc(w/2,h/2,52,0,TAU);
   c.moveTo(w/2-37,h/2+37);c.lineTo(w/2+37,h/2-37);c.stroke();continue
  }
  scene(poster,at,{intro:true,s:{...S,opening:name,introRate:1,treeReveal:name==='direct'?'rise':'classic',fireworks:'off'}});
  const sh=height*.6,sw=sh*w/h;
  c.imageSmoothingQuality='high';
  c.drawImage(poster,(poster.width-sw)/2,middle*.6-sh/2,sw,sh,0,0,w,h)
 }
 lastGallery=key
}
function updateIntroTransport(){
 const length=introLength();if(!length)return;
 const btn=$('#introPlay'),run=opening&&playing;
 if(opening)finishedIntro=true;
 const current=opening?min(phase,length):finishedIntro?length:0;
 const bar=$('#seekIntro'),fraction=current/length;
 bar.value=Math.round(1000*fraction);bar.style.setProperty('--pos',(100*fraction)+'%');
 const time=current.toFixed(1)+' / '+length.toFixed(1)+(uiLang==='en'?' s':' 秒');
 if($('#introTime').textContent!==time){$('#introTime').textContent=time;bar.setAttribute('aria-valuetext',time)}
 const k=run?'Pause':'Play';
 if(btn.title!==ui(k)){btn.innerHTML=icon(run?'pause':'play');btn.ariaLabel=btn.title=ui(k)}
}
function updateIntroUI(){
 const [title,story]=introGallery[S.opening];
 $('#toIntro span').textContent=ui(title);
 const off=S.opening==='none';
 $('#introControls').hidden=off;$('#introOff').hidden=!off;$('#tryIntro').disabled=off;
 $('#introOptions').hidden=off;
 $$('[data-reveal-mode]').forEach(b=>chosen(b,b.dataset.revealMode===S.treeReveal));
 $$('[data-fireworks]').forEach(b=>chosen(b,b.dataset.fireworks===S.fireworks));
 $('#revealStory').textContent=ui(S.treeReveal==='follow'?'Follow a spark up the spiral, then pull back to see the whole tree.':
   S.treeReveal==='rise'?'Watch each tier light up from the ground to the treetop.':
   S.opening==='globe'?'Move through the glass to reveal the tree.':'Build the tree from stardust.');
 $('#boxRow').hidden=S.opening!=='gift';$('#introStory').textContent=ui(story);
 if(panel==='intro'){drawIntroGallery();updateIntroTransport()}
}
function startIntroPanel(){
 for(const [id,[label]] of Object.entries(introGallery)){
  const b=makeBtn('#openings',label,()=>{
   if(S.opening!==id){mark();S.opening=id}
   if(id==='none'){opening=false;overlay=null;playing=true;finishedIntro=false}
   syncUI();if(id!=='none')replay()
  },tile(label),'tile');
  b.dataset.opening=id
 }
 bindLabels($('#openings'));
 function pick(key,value){
   if(S[key]!==value){mark();S[key]=value}
   syncUI();
   // Show the selected sky immediately. Replay and export still start at zero.
   if(key==='fireworks')playIntroFrom(5.22/S.introRate);
   else replay()
 }
 $$('[data-reveal-mode]').forEach(b=>b.onclick=()=>pick('treeReveal',b.dataset.revealMode));
 $$('[data-fireworks]').forEach(b=>b.onclick=()=>pick('fireworks',b.dataset.fireworks));
 $('#toIntro').onclick=()=>setPanel('intro');
 $('#introPlay').onclick=()=>{if(!opening||phase>=introLength())replay();else{playing=!playing;setControls()}};
 $('#seekIntro').oninput=e=>{
  overlay=null;playing=false;opening=true;starControl.reset();
  phase=+e.target.value/1000*introLength();
  if(soundOn)playTune(false);
  setControls()
 };
 $('#introRate').onchange=e=>{
  const pos=phase/introLength();mark();S.introRate=+e.target.value;
  if(opening)phase=pos*introLength();
  syncUI();if(!opening)replay()
 };
 $('#box').onchange=e=>{mark();S.box=e.target.value;syncUI();replay()}
}

