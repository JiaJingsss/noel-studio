const past=[],future=[],styles=[
 {tint:picker[0],kind:0,band:'stream',top:'none',bg:0,beam:'',charmTheme:'frost'},
 winterPine,
 {tint:picker[0],kind:2,band:'none',top:'none',bg:0,beam:'',charmTheme:'rose'},
 {tint:picker[3],kind:3,band:'pearl',top:'none',bg:2,beam:'',charmTheme:'frost'}];
function switchTree(i){
 const previous=styles[S.kind],next=styles[i];
 // Carry explicit design choices and all edited charms through style changes.
 for(const key of Object.keys(next)){
   if(key==='bg'&&S.bgChosen)continue;
   if(key==='charmTheme'&&(S.items.length||S.spares.length))continue;
   if(S[key]===previous[key])S[key]=next[key]
 }
 S.kind=i;opening=false;phase=10;
 // Bind even the charms parked by the density control. Preserve neutral
 // positions and existing ties so switching back restores the original layout.
 if(i===2||i===3)for(const a of allCharms()){
   if(i===2&&a.ribbon==null){
     const hang=a.id===0?0:a.size*.32;
     a.ribbon=silkTree.nearest(a.x,a.y-hang,0,{...S,drape:68,silkWidth:100}).ribbon
   }
   if(i===3&&a.wireZ==null){
     const {wireX,wireY,wireZ}=fairyStrands.anchor(a.x,a.y,a.size);
     Object.assign(a,{wireX,wireY,wireZ})
   }
 }
}
let group=null,thumbKey='',pending=false,previousTab='',assetId=0;
function stateCopy(){return {s:JSON.parse(JSON.stringify(S)),panel,selected}}
function historyBtns(){$('#undo').disabled=!past.length;$('#redo').disabled=!future.length}
function mark(key){
 if(!key||group!==key){past.push(stateCopy());if(past.length>64)past.shift()}
 group=key;future.length=0;historyBtns()
}
function undo(back){
 const src=back?past:future;if(!src.length||live)return;
 (back?future:past).push(stateCopy());let mem=src.pop();
 S=mem.s;panel=mem.panel;selected=mem.selected;group=null;overlay=null;opening=false;syncUI();
 if(soundOn&&playingId!==S.song)playTune(true);else updateVolume()
}
function setPanel(n){
 if(n!==panel||selected)$('#scroll').scrollTop=0;
 if(panel==='intro'&&n!=='intro'&&opening){opening=false;playing=true}
 group=null;panel=n;selected=0;overlay=null;syncUI()
}
function selectCharm(uid){
 if(selected!==uid||panel!=='deco')$('#scroll').scrollTop=0;
 selected=uid;overlay=null;group=null;panel='deco';syncUI()
}
function confine(a){
 const pad=.45*a.size*charmScale(S);a.x=clamp(a.x,-306+pad,306-pad);a.y=clamp(a.y,142+pad,927-pad)
}
const catalogFinishes=['dust','enamel','enamel','line'];
const glowDefault={glass:0,line:54,enamel:0,dust:12,original:0};
function stockFinish(id){
 const colorSlot=S.charmTheme==='ruby'?({0:3,2:0,4:1,7:2}[id]??id):id;
 const material=catalogFinishes[S.kind];
 if(lightTree(S))return {material,sat:64,lit:material==='line'?27:14,opacity:93,colorSlot,depth:24};
 return {material,sat:S.kind===1?96:S.kind===2?63:75,lit:glowDefault[material],opacity:100,colorSlot,depth:S.kind===1?18:0}
}
function addCharm(id,art,original,print=false){
 mark();
 const stock=stockFinish(id);
 const finish=art?{material:'original',sat:100,lit:0,opacity:100,photo3D:70,depth:S.kind===2?22:stock.depth}:stock;
 const uid=++seq;
 let p={uid,id,size:art?125:lightTree(S)?(id===2?42:55):64,angle:0,...finish,art,type:'none',text:''};
 if(print)p.photoClip=true;
 if(original){
   const q=charmPosition(original,viewTime),dx=max(64,original.size*q.k*.88);
   p={...original,uid};delete p.preset;delete p.densityAt;
   placeOnPine(p,q.x+(q.x<0?dx:-dx),q.y-26,viewTime)
 }
 else {
   // Find an open space in the current view, including when a full set is already on the tree.
   const anchors=[[-57,407],[108,550],[-140,705],[128,788],[0,805],[48,670],[22,506],[-50,766],[155,670],[-94,548]];
   for(let y=340;y<=820;y+=60)for(let x=0;x<(y-192)*.37;x+=53){
     anchors.push([x,y]);if(x)anchors.push([-x,y])
   }
   const occupied=S.items.map(a=>{const pos=charmPosition(a,viewTime);return {...pos,r:a.size*pos.k*.48}});
   let best=-Infinity;
   for(const [x,y] of anchors){
     const candidate={...p};
     placeOnPine(candidate,x,y,viewTime,true);confine(candidate);
     const pos=charmPosition(candidate,viewTime);
     const gap=min(...occupied.map(q=>Math.hypot(pos.x-q.x,pos.y-q.y)-q.r));
     if(gap>best){best=gap;p=candidate}
     if(gap>=p.size*pos.k*.53)break
   }
 }
 if(original&&!original.art)p.colorSlot=original.colorSlot??(original.uid-1);
 confine(p);S.items.push(p);selectCharm(p.uid);
}
function makeBtn(root,label,fn,inner='',css=''){
 let b=document.createElement('button');b.ariaLabel=label;b.title=label;b.className=css;b.innerHTML=inner;b.onclick=fn;$(root).appendChild(b);return b
}
const tick='<i class="tick">'+icon('check')+'</i>';
function tile(label){return `<canvas width="300" height="208"></canvas>${tick}<span>${label}</span>`}
const beamKey=()=>S.band==='silk'?'silkColor':'beam';
function palette(root,key,picks){
 const field=()=>key==='beam'?beamKey():key;
 for(const col of picks){
  let b=makeBtn(root,col,()=>{mark();S[field()]=col;syncUI()});b.dataset.col=col;b.style.setProperty('--tone',col)
 }
 const node=document.createElement('label');node.className='custom';node.title='Custom color';node.innerHTML='<input type="color" aria-label="Custom color">';
 $(root).append(node);let picker=node.firstChild;
 picker.oninput=e=>{mark(field());S[field()]=e.target.value;syncUI()};picker.onchange=()=>group=null
}
function pickTopper(tag){
 if(S.top!==tag){mark();S.top=tag;syncUI()}
 if(tag==='none')return;
 const el=$('#topperPanel').getBoundingClientRect(),scroll=$('#scroll'),view=scroll.getBoundingClientRect();
 if(el.bottom>view.bottom)scroll.scrollTop+=max(0,min(el.top-view.top+4,el.bottom-view.bottom+12))
}
function initToppers(){
 for(const [tag,title] of Object.entries({heart:'Heart',star:'Star',bow:'Bow',none:'None'})){
   const b=makeBtn('#tops',title,()=>pickTopper(tag),`<canvas width="140" height="140"></canvas><span>${title}</span>`);
   b.dataset.top=tag;
   if(tag==='none'){
     const c=b.firstChild.getContext('2d');c.translate(70,70);
     c.lineWidth=4;c.strokeStyle='#c9c6d4';c.beginPath();c.arc(0,0,33,0,TAU);c.moveTo(-23,23);c.lineTo(23,-23);c.stroke()
   }
 }
 palette('#topColors','topColor',['#ffefd2','#ffc370','#ffabce','#de455d','#69dabe','#8dd6ff','#be9bff']);
 for(const [material,title] of Object.entries({glass:'Frosted',line:'Glow',enamel:'Enamel',dust:'Particles'})){
   const b=makeBtn('#topFinishes',title,()=>{
     if(S.topMaterial===material)return;
     mark();S.topMaterial=material;syncUI()
   },`<canvas width="140" height="140"></canvas><span>${title}</span>`);
   b.dataset.topMaterial=material
 }
 bindLabels($('#topFinishes'));
 $('#topHex').onclick=()=>$('#topColors input').click();
 $('#resetTopColor').onclick=()=>{mark();S.topColor='';syncUI()};
 $('#resetTopMaterial').onclick=()=>{mark();S.topMaterial='';syncUI()}
}
function renderTopSample(b,top,topMaterial){
 const sample={...S,top,topMaterial},c=b.firstChild.getContext('2d');
 const key=[S.kind,top,topMaterial,S.topColor,topPieceColor(sample)].join('/');
 if(b.dataset.sample===key)return;
 c.clearRect(0,0,140,140);c.save();c.translate(70,70-196);
 topPiece(c,12,sample,top==='bow'?1.03:1.18);
 c.restore();b.dataset.sample=key
}
function syncTopper(){
 const empty=S.top==='none';
 $('#topperLook').hidden=empty;
 for(const b of $$('#tops [data-top]')){
   chosen(b,b.dataset.top===S.top);
   if(b.dataset.top!=='none')previewTile(b,()=>renderTopSample(b,b.dataset.top,S.topMaterial))
 }
 if(empty)return;
 const h=topPieceColor(S);
 refreshPalette('#topColors',h);
 $('#topHex').textContent=h.toUpperCase();$('#topHex').style.setProperty('--accent',h);
 $('#resetTopColor').disabled=!S.topColor;
 $('#resetTopMaterial').disabled=!S.topMaterial;
 for(const b of $$('[data-top-material]')){
   chosen(b,b.dataset.topMaterial===S.topMaterial);
   previewTile(b,()=>renderTopSample(b,S.top,b.dataset.topMaterial))
 }
}
function syncTypeSamples(){
 const text=[S.title,S.note,S.letter].map(v=>v.match(/[\u3400-\u9fff]{2,}/u)?.[0]).find(Boolean);
 const sample=text?.slice(0,5)||'圣诞快乐';
 for(const b of $$('#zhFonts button')){
   chosen(b,b.dataset.zhFont===S.zhFont);
   if(b.firstChild.textContent!==sample)b.firstChild.textContent=sample
 }
}
function presets(){
 for(let [i,title] of KINDS.entries()){
   let b=makeBtn('#kinds',title,()=>{if(i!==S.kind){mark();switchTree(i);syncUI()}},tile(title),'tile');
   let c=b.querySelector('canvas');c.width=324;c.height=227;
   stillTile('kind'+i,c,()=>scene(c,10.15,{thumb:true,s:{...S,...styles[i],bg:0,top:'none',items:[]}}))
 }
 initToppers();initTreeBases();
 for(let [i,title] of ['Midnight','Alpine','Aurora'].entries()){
  let b=makeBtn('#bgs',title,()=>{
   if(S.bgChosen&&S.bg===i)return;
   mark();S.bg=i;S.bgChosen=true;syncUI()
  },tile(title),'tile');
  stillTile('bg'+i,b.firstChild,()=>{
   const c=b.firstChild.getContext('2d');c.setTransform(.208,0,0,.208,150,0);back(c,1443,{...S,bg:i},.93,false);
   if(i===0){for(let a=0;a<65;a++){let k=starSet[a];flare(c,1300*(k.x-.5),k.y*1000,6+k.v*15,picker[0],k.s)}}
  })
 }
 for(const [family,name] of Object.entries(zhFaces)){
   const b=makeBtn('#zhFonts',name,()=>{
     if(S.zhFont===family)return;
     mark();S.zhFont=family;syncUI()
   },`<strong lang="zh-CN"></strong><span>${name}</span>${tick}`);
   b.dataset.zhFont=family;
   b.firstChild.style.fontFamily=family+','+zhFallback
 }
 for(let [i,name] of ['Flourish','Handwritten','Classic','Modern'].entries()){
   let b=makeBtn('#fonts',name,()=>{mark();S.font=i;syncUI()},`<strong>Noël</strong>${name}`);
   b.firstChild.style.fontFamily=fonts[i]
 }
 palette('#tints','tint',picker);palette('#inks','ink',['#fff9f1','#ffcbe0','#ffdc96','#abf4d5','#bcdeff','#c8aeff']);palette('#beams','beam',[...picker,'#cf2438']);
 for(let [i,n] of decoNames.entries()){
   makeBtn('#store',n,()=>addCharm(i),'<canvas width="144" height="144"></canvas>')
 }
 $$('#kinds,#tops,#bgs,#fonts,#zhFonts,#store,.swatches').forEach(bindLabels)
}
function refreshPalette(id,col){
 $$(id+' button').forEach(b=>chosen(b,b.dataset.col===col));
 $(id+' input').value=col;chosen($(id+' label'),!$(id+' button[aria-pressed="true"]'))
}
function setSlider(el,n,suffix='%'){
 el.value=n;el.nextElementSibling.textContent=n+suffix;el.style.setProperty('--pos',(n-el.min)*100/(el.max-el.min)+'%')
}
const charmKeys=['angle','size','sat','lit','opacity','pictureSat','depth','photo3D'],def={sat:38,lit:0,pictureSat:100,depth:0,photo3D:70};
const itemLabel=a=>ui(a.art?'Custom charm':decoNames[a.id]);
function updateArt(a){
 const accent=charmAccent(a);
 for(const b of $$('[data-material]')){
   const tile=b.firstElementChild,material=b.dataset.material;
   const key=[a.art||a.id,a.sat,a.art?'':accent||S.tint].join(':');
   if(tile.dataset.preview===key)continue;
   tile.dataset.preview=key;
   previewTile(tile,()=>{
     const ctx=tile.getContext('2d');ctx.clearRect(0,0,136,136);
     drawFit(ctx,ornamentSurface.get(a,S.tint,accent,material),68,68,130,130)
   })
 }
 let c=$('#currentArt').getContext('2d');c.clearRect(0,0,156,156);c.save();
 c.globalAlpha=charmOpacity(a)/100;drawFit(c,pickMedia(a),78,78,147,147);c.restore();
 $('#resetArt').disabled=(a.sat??100)===100;
 $('#resetPic').disabled=(a.pictureSat??100)===100;
 $('#photoMini').style.filter=(a.pictureSat??100)===100?'none':'saturate('+a.pictureSat+'%)'
}
function refreshCharm(){
 let a=choose(selected);$('#shelf').hidden=!!a;$('#itemPanel').hidden=!a;
 syncCharmColors(a);
 if(!a){
   syncSets();
   $('#hungLabel').textContent=$('#charmCount').textContent;$('#clearAll').disabled=!S.items.length&&!S.spares.length;
   $('#hung').replaceChildren();
   for(let it of S.items){
     let n=itemLabel(it),type=ui(hasGift(it)?({text:'Note',photo:'Photo',gift:'Gift'})[it.type]:'Decoration');
     if(charmOpacity(it)<100)type+=' · '+charmOpacity(it)+'%';
     let b=makeBtn('#hung',n,()=>selectCharm(it.uid),`<canvas width="120" height="120"></canvas><span>${n}<small>${type}</small></span>${icon('arrow')}`);
     drawFit(b.firstChild.getContext('2d'),pickMedia(it),60,60,105,105)
   }
   return
 }
 $('#itemName').textContent=itemLabel(a);updateArt(a);
 $('#branchSettings').hidden=S.kind===2&&!a.art;
 $('#photo3DRow').hidden=!a.art;
 $('#photoClipRow').hidden=a.photoClip==null||a.material!=='original';
 $('#photoClip').checked=!!a.photoClip;
 $('#photoClip').disabled=a.photo3D===0;
 $('#itemColor').hidden=$('#libraryFinish').hidden=!!a.art;
 $('#uploadColor').hidden=!a.art;
 $('#applyAll').hidden=!!a.art;$('#originalArt').hidden=!a.art;
 chosen($('#originalArt'),a.material==='original');
 $('#litRow').hidden=a.material==='original';
 const rows=[$('#sizeRow'),$('#angleRow'),$('#satRow'),$('#opacityRow'),$('#litRow')];
 if(a.art)$('#uploadColor .row').after(...rows);else $('#libraryFinish').append(...rows);
 $('#sat').max=a.art?200:100;
 const values={...def,sat:a.art?100:def.sat,opacity:charmOpacity(a)};
 for(let k of charmKeys)setSlider($('#'+k),a[k]??values[k],k==='angle'?'°':k==='size'?'':'%');
 $$('[data-material]').forEach(b=>chosen(b,b.dataset.material===(a.material||'glass')));
 $$('[data-surprise]').forEach(b=>chosen(b,b.dataset.surprise===a.type));
 const pic=['photo','gift'].includes(a.type);
 $('#photoDrop').hidden=!pic;$('#pictureSettings').hidden=!pic||!a.picture;
 $('#photoMini').hidden=!pic||!a.picture;
 if(pic&&a.picture)$('#photoMini').src=ASSETS[a.picture];else $('#photoMini').removeAttribute('src');
 $('#photoDrop span').textContent=ui(a.picture?'Change image':a.type==='gift'?'Choose a gift image':'Choose a photo');
 $('#noneHint').hidden=a.type!=='none';
 $('#caption').hidden=a.type==='none';$('#caption span').textContent=ui(pic?'Caption (optional)':'Note');
 if($('#itemText').value!==(a.text||''))$('#itemText').value=a.text||'';
 refreshCounts();
 $('#peek').disabled=!hasGift(a);
}
function syncUI(){
 historyBtns();
 for(let b of $$('[data-tab]')){let on=b.dataset.tab===panel;chosen(b,on);$('#'+b.dataset.tab+'Panel').hidden=!on}
 for(let [id,k] of [['#kinds','kind'],['#fonts','font'],['#bgs','bg']])$$(id+' button').forEach((e,i)=>chosen(e,S[k]===i));
 syncTopper();syncTreeBases();syncTypeSamples();
 $$('[data-opening]').forEach(b=>chosen(b,b.dataset.opening===S.opening));
 const band=S.band==='double'?'stream':S.band;
 $$('[data-band]').forEach(b=>chosen(b,b.dataset.band===band));
 $('#particleTracks').hidden=band!=='stream';
 $$('[data-track]').forEach(b=>chosen(b,b.dataset.track===(S.band==='double'?'double':'single')));
 $('#hex').textContent=S.tint.toUpperCase();refreshPalette('#tints',S.tint);refreshPalette('#inks',S.ink||S.tint);refreshPalette('#beams',S[beamKey()]||S.tint);
 for(let k of ['title','note','signed','letter','recipient','introRate','box'])if($('#'+k).value!==String(S[k]))$('#'+k).value=S[k];
 refreshCounts();
 $('#satinSettings').hidden=S.kind!==2;
 for(let k of ['bandPower','spin','amount','spark','snow','fontSize','silkWidth','drape','introMagic','baseSize'])setSlider($('#'+k),S[k]);
 setSlider($('#starDust'),S.starDust??100);
 $('#endLetter').checked=S.endLetter;$('#letterPanel').hidden=!S.endLetter;
 updateIntroUI();
 $('#resetInk').disabled=!S.ink;$('#resetBeam').disabled=!S[beamKey()];
 syncMusicSettings();
 if(panel==='deco')refreshCharm();
 setControls()
}
function startEditor(){
 presets();startIntroPanel();startMusicPanel();startPalettePanel();startCut();startExport();startChooser();
 $$('[data-tab]').forEach(b=>b.onclick=()=>setPanel(b.dataset.tab));
 $('#undo').onclick=()=>undo(true);$('#redo').onclick=()=>undo(false);
 $('#info').onclick=()=>$('#guide').showModal();
 $$('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 $('#preview').onclick=()=>preview(true);
 $('#toDeco').onclick=()=>setPanel('deco');
 $('#allItems').onclick=$('#done').onclick=()=>setPanel('deco');
 $('#tryIntro').onclick=replay;$('#tryHand').onclick=()=>switchMode('hand');$('#openCard').onclick=showCard;
 $('#tryStars').onclick=()=>switchMode('stars');
 $('#hex').onclick=()=>$('#tints input').click();
 $('#random').onclick=()=>{
  mark();const idx=(S.kind+1+floor(Math.random()*3))%4;
  switchTree(idx);S.tint=picker[floor(Math.random()*picker.length)];S.beam='';syncUI()
 };
 $$('[data-band]').forEach(b=>b.onclick=()=>{
   const name=b.dataset.band==='stream'&&S.particleTrack==='double'?'double':b.dataset.band;
   if(S.band===name)return;
   mark();S.band=name;syncUI()
 });
 $$('[data-track]').forEach(b=>b.onclick=()=>{
   const track=b.dataset.track,name=track==='double'?'double':'stream';
   if(S.band===name)return;
   mark();S.particleTrack=track;S.band=name;syncUI()
 });
 $('#endLetter').onchange=e=>{mark();S.endLetter=e.target.checked;syncUI()};
 for(let key of ['title','note','signed','recipient','letter','itemText']){
  const el=$('#'+key);
  el.oninput=()=>{
   mark(key);if(key==='itemText'){let a=choose(selected);a.text=el.value;$('#peek').disabled=!hasGift(a);if(overlay&&!hasGift(a))overlay=null}
   else {S[key]=el.value;if(['title','note','letter'].includes(key))syncTypeSamples()}
  };el.onblur=()=>group=null
 }
 $$('aside input[type=range]:not(#seekIntro,#volume)').forEach(el=>{
  el.oninput=()=>{
    const id=el.id,n=+el.value;mark(id);
    let a=choose(selected);
    if(charmKeys.includes(id)){
     if(id==='depth'){
      const pos=charmPosition(a,viewTime);
      a.depth=n;
      // Keep an existing wire or ribbon tie when moving the photo in depth.
      if(!a.art||S.kind<2)placeOnPine(a,pos.x,pos.y,viewTime)
     }else{
       if(id==='size')a.y+=charmHang(a,S)*(n-a.size);
       a[id]=n
     }
     if(id==='lit')a.adjustedLight=true;
     if(id==='photo3D')$('#photoClip').disabled=!n;
     confine(a);updateArt(a)
    }else{
      S[id]=n;
      if(id==='introMagic'&&!opening&&S.opening!=='none'){
        overlay=null;opening=true;playing=false;phase=introGallery[S.opening][2]/S.introRate;setControls()
      }
      if(id==='baseSize')opening=false;
      if(id==='charmDensity'){
        const length=S.items.length;
        applyDensity();
        if(length!==S.items.length)refreshCharm();else syncCharmSliders()
      }
      if(id==='charmScale')syncCharmSliders()
    }
    setSlider(el,n,id==='angle'?'°':id==='size'?'':'%')
  };el.onchange=()=>{group=null;if(el.id==='introMagic')drawIntroGallery()}
 });
 $('#resetInk').onclick=()=>{mark();S.ink='';syncUI()};$('#resetBeam').onclick=()=>{mark();S[beamKey()]='';syncUI()};
 $('#remove').onclick=()=>{mark();S.items=S.items.filter(a=>a.uid!==selected);setPanel('deco')};
 $('#duplicate').onclick=()=>addCharm(0,null,choose(selected));
 $('#photoClip').onchange=e=>{
   const a=choose(selected);if(!a?.art)return;
   mark();a.photoClip=e.target.checked;historyBtns()
 };
 $('#clearAll').onclick=()=>{mark();S.items=[];S.spares=[];S.charmDensity=100;setPanel('deco')};
 $('#resetCharmControls').onclick=()=>{
   mark();S.charmScale=100;S.charmDensity=100;applyDensity();syncUI()
 };
 $('#applyAll').onclick=()=>{
   const a=choose(selected);if(!a||a.art)return;
   mark();for(const b of allCharms())if(!b.art)for(const k of ['material','lit','opacity','sat','adjustedLight'])b[k]=a[k];
   tip('Finish applied to built-in charms.');syncUI()
 };
 function setFinish(material){
   const a=choose(selected);if(!a||a.material===material)return;
   mark();a.material=material;
   if(material==='original'){a.lit=0;delete a.adjustedLight}
   else if(!a.adjustedLight)a.lit=glowDefault[material];
   refreshCharm();historyBtns()
 }
 $$('[data-material]').forEach(b=>b.onclick=()=>setFinish(b.dataset.material));
 $('#originalArt').onclick=()=>setFinish('original');
 $$('[data-stock]').forEach(b=>b.onclick=()=>{
   catalogFinishes[S.kind]=b.dataset.stock;syncCharmColors(null)
 });
 for(const [button,key] of [['#resetArt','sat'],['#resetPic','pictureSat']]){
  $(button).onclick=()=>{const a=choose(selected);if(!a||(key==='sat'?!a.art:!a.picture))return;
   mark();a[key]=100;setSlider($('#'+key),100);updateArt(a);historyBtns()}
 }
 $$('[data-surprise]').forEach(b=>b.onclick=()=>{
  mark();overlay=null;let a=choose(selected);a.type=b.dataset.surprise;refreshCharm();
  if(a.type!=='none')$('#itemPanel .two').scrollIntoView({block:'nearest'})
 });
 $('#photoDrop').onclick=()=>$('#pictureFile').click();
 $('#clearPic').onclick=()=>{mark();const a=choose(selected);a.picture=null;delete a.pictureSat;overlay=null;refreshCharm()};
 $('#peek').onclick=()=>{if(overlay)setPopup(null);else setPopup(choose(selected))};
 document.addEventListener('keydown',e=>{
  if($('dialog[open]')||e.target.matches('input,textarea,select')||live||previewing)return;
  if((e.ctrlKey||e.metaKey)&&['y','z'].includes(e.key.toLowerCase())){
   e.preventDefault();undo(!e.shiftKey&&e.key.toLowerCase()==='z')
  }
  if(selected&&e.key==='Delete')$('#remove').click()
 });
 syncUI()
}

