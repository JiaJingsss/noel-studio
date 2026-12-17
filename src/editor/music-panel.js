const featuredSongs=siteMusic?{
 yuanYuChou:['愿与愁','Default soundtrack','letter','#e4bcff',2.12,650,485],
 brokenHeart:['broken heart','Default soundtrack','heart','#ff97b9',2.12,650,488],
}:{};
const originalSongs={
 box:['First Snow','Music box','gift','#ffb7db',.46,320,519],
 window:['Window Light','Felt piano','moon','#ffb069',2.1,643,487],
 waltz:['Winter Waltz','Strings & celesta','silk','#ff9bc7',2.21,708,505],
 cafe:['Café Noël','Jazz trio','letter','#f9ba74',2.2,626,484],
 tides:['Starlit Tide','Harp & glass bells','snow','#a6dfff',2.1,615,488],
 sleigh:['Sleigh Parade','Flute & sleigh bells','globe','#85deb7',1.8,691,485]
};
const songBook={...featuredSongs,...originalSongs};
const userSongs=new Map();
function songTitle(id){return userSongs.has(id)?userSongs.get(id):ui(songBook[id][0])}
function syncMusicButtons(){
 for(const b of $$('#songList button')){
  const id=b.dataset.song,now=id===S.song&&soundOn;
  chosen(b,S.song===id);
  b.title=b.ariaLabel=ui(now?'Stop listening':'Listen')+' · '+songTitle(id);
  if(b.dataset.sounding!==String(now)){
   b.dataset.sounding=String(now);b.querySelector('.playMark').innerHTML=icon(now?'stop':'play')
  }
 }
}
function syncMusicSettings(){
 const custom=userSongs.has(S.song)||Object.hasOwn(featuredSongs,S.song);
 $('#musicEnabled').checked=$('#includeMusic').checked=S.music;
 $('#exportSongRow').hidden=!S.music;
 $('#exportAudioNotice').hidden=$('#audioNotice').hidden=!(S.music&&custom);
 setSlider($('#volume'),S.volume);
 $('#exportSong').value=S.song;
 syncMusicButtons()
}
function chooseSong(id,listen){
 if(S.song!==id){
  mark();S.song=id;
  syncMusicSettings();historyBtns()
 }
 if(listen)playTune(true)
}
function makeScoreRow(id){
 const custom=userSongs.has(id),b=makeBtn('#songList','','','<div class="sleeve"></div><span class="songInfo"><strong></strong><small></small></span><i class="playingBars"><b></b><b></b><b></b><b></b></i><i class="playMark"></i>');
 b.dataset.song=id;b.onclick=()=>{if(soundOn&&id===S.song)playTune(false);else chooseSong(id,true)};
 b.querySelector('strong').textContent=custom?userSongs.get(id):songBook[id][0];
 b.querySelector('small').textContent=custom?'Imported audio':songBook[id][1];
 const o=document.createElement('option');o.value=id;o.textContent=b.querySelector('strong').textContent;$('#exportSong').appendChild(o);
 if(custom){
  b.querySelector('.sleeve').innerHTML=icon('notes');
  bindLabels(b.querySelector('small'));
  return b
 }
 const [, ,opening,tint,t,r,y]=songBook[id],canvas=buf(150,150);
 const cover=Object.hasOwn(featuredSongs,id)?id:'song'+Object.keys(originalSongs).indexOf(id);
 stillTile(cover,canvas,()=>{
   const poster=buf(520,520);
   scene(poster,t,{intro:true,s:{...fresh(),tint,opening}});
   const c=canvas.getContext('2d');
   c.imageSmoothingQuality='high';const width=r*.52;
   c.drawImage(poster,260-width/2,y*.52-width/2,width,width,0,0,150,150)
 });
 b.querySelector('.sleeve').appendChild(canvas);return b
}
function setMusicExport(on){
 if(on!==S.music){mark();S.music=on;historyBtns()}
 syncMusicSettings()
}
function startMusicPanel(){
 Object.keys(songBook).forEach(makeScoreRow);
 bindLabels($('#songList'));bindLabels($('#exportSong'));
 $('#musicEnabled').onchange=e=>setMusicExport(e.target.checked);
 $('#exportSong').onchange=e=>{chooseSong(e.target.value,false);updatePlan()};
 $('#volume').oninput=e=>{mark('volume');S.volume=+e.target.value;setSlider(e.target,S.volume);updateVolume();historyBtns()};
 $('#volume').onchange=()=>group=null;
 $('#addSong').onclick=()=>$('#songFile').click();
 $('#songFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value='';
  $('#addSong').disabled=true;
  try{
   const id='local'+(userSongs.size+1),data=await new Promise((ok,fail)=>{
    const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=()=>fail(r.error);r.readAsDataURL(file)
   });
   audioFiles[id]=data;
   try{await scoreBuffer(id)}catch(err){delete audioFiles[id];throw err}
   userSongs.set(id,file.name);const b=makeScoreRow(id);
   if(!busy&&!live&&!$('dialog[open]')&&!previewing&&panel==='songs'){
    chooseSong(id,true);b.scrollIntoView({block:'nearest'})
   }else syncMusicSettings()
  }catch{tip('Cannot read this audio file. Try an MP3 or WAV.')}
  finally{$('#addSong').disabled=false}
 }
}

