// The first frame of each fixed preview can be baked by build_tiles.py.
// Everything after that frame (hover, editing and export) is still live.
const tileArt={"yuanYuChou":"./assets/thumb-yuanYuChou.webp","brokenHeart":"./assets/thumb-brokenHeart.webp","cover0":"./assets/thumb-cover0.webp","cover1":"./assets/thumb-cover1.webp","cover2":"./assets/thumb-cover2.webp","cover3":"./assets/thumb-cover3.webp","kind0":"./assets/thumb-kind0.webp","kind1":"./assets/thumb-kind1.webp","kind2":"./assets/thumb-kind2.webp","kind3":"./assets/thumb-kind3.webp","bg0":"./assets/thumb-bg0.webp","bg1":"./assets/thumb-bg1.webp","bg2":"./assets/thumb-bg2.webp","song0":"./assets/thumb-song0.webp","song1":"./assets/thumb-song1.webp","song2":"./assets/thumb-song2.webp","song3":"./assets/thumb-song3.webp","song4":"./assets/thumb-song4.webp","song5":"./assets/thumb-song5.webp","0classic":"./assets/thumb-0classic.webp","0blush":"./assets/thumb-0blush.webp","0frost":"./assets/thumb-0frost.webp","0moon":"./assets/thumb-0moon.webp","0jade":"./assets/thumb-0jade.webp","0candy":"./assets/thumb-0candy.webp","1classic":"./assets/thumb-1classic.webp","1blush":"./assets/thumb-1blush.webp","1frost":"./assets/thumb-1frost.webp","1moon":"./assets/thumb-1moon.webp","1jade":"./assets/thumb-1jade.webp","1candy":"./assets/thumb-1candy.webp","2classic":"./assets/thumb-2classic.webp","2blush":"./assets/thumb-2blush.webp","2frost":"./assets/thumb-2frost.webp","2moon":"./assets/thumb-2moon.webp","2jade":"./assets/thumb-2jade.webp","2candy":"./assets/thumb-2candy.webp","3classic":"./assets/thumb-3classic.webp","3blush":"./assets/thumb-3blush.webp","3frost":"./assets/thumb-3frost.webp","3moon":"./assets/thumb-3moon.webp","3jade":"./assets/thumb-3jade.webp","3candy":"./assets/thumb-3candy.webp"};
function stillTile(id,cv,draw){
 const src=tileArt[id];
 cv.dataset.still=id;
 if(!src){draw();return}
 const image=new Image();
 image.onload=()=>{
   if(cv.dataset.live||cv.dataset.still!==id)return;
   const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);
   g.drawImage(image,0,0,cv.width,cv.height)
 };
 image.onerror=()=>{if(!cv.dataset.live&&cv.dataset.still===id)draw()};
 image.src=src
}
// Coalesce edits and paint nearby previews in small batches after input.
const previewTile=(()=>{
 const jobs=new Map(),visible=new Set();
 let scheduled=false;
 function schedule(){
   if(scheduled||!visible.size)return;
   scheduled=true;
   if(window.requestIdleCallback)requestIdleCallback(paint,{timeout:95});
   else setTimeout(paint,16)
 }
 function paint(){
   scheduled=false;
   if(cutSuspended){if(!$('#cut').open)setTimeout(schedule,180);return}
   const start=performance.now();
   for(const el of visible){
     const render=jobs.get(el);
     visible.delete(el);jobs.delete(el);observer.unobserve(el);
     if(render&&el.isConnected)render();
     if(performance.now()-start>6)break
   }
   schedule()
 }
 const observer=window.IntersectionObserver&&new IntersectionObserver(entries=>{
   for(const e of entries){
     if(e.isIntersecting&&jobs.has(e.target))visible.add(e.target);
     else visible.delete(e.target)
   }
   schedule()
 },{root:$('#scroll'),rootMargin:'120px 0px'});
 $('#cut').addEventListener('close',schedule);
 return (el,draw)=>{
   if(!observer){draw();return}
   jobs.set(el,draw);observer.observe(el);schedule()
 }
})();
// The chooser is editor-only. Only the selected tree goes into the live canvas.
// A saved card is data, never executable input. Read only its JSON blocks,
// and decode only embedded raster images and audio referenced by that design.
function setupSavedCard(){
 const button=$('#openSaved'),picker=$('#savedFile');
 button.onclick=()=>picker.click();
 picker.onchange=async()=>{
   const file=picker.files[0];picker.value='';
   if(!file||!document.body.classList.contains('choosing'))return;
   button.disabled=true;$('#treeChoices').inert=true;
   tip('Opening your card…',8000);
   try{
     const text=await file.text();
     function data(id){
       const tag='<script id="'+id+'" type="application/json">';
       const start=text.indexOf(tag);
       if(start<0)throw Error('No card data');
       const at=start+tag.length,end=text.indexOf('</scr'+'ipt>',at);
       if(end<0)throw Error('Incomplete file');
       return JSON.parse(text.slice(at,end),(k,v)=>{
         if(k==='__proto__'||k==='constructor'||k==='prototype'||typeof v==='number'&&!Number.isFinite(v))throw Error('Invalid field');
         return v
       })
     }
     const saved=data('design'),base=fresh();
     if(!saved||!Number.isInteger(saved.kind)||!styles[saved.kind]||!Array.isArray(saved.items)||
       saved.items.length>2500||!Object.hasOwn(zhFaces,saved.zhFont)||!Number.isInteger(saved.font)||!fonts[saved.font])throw Error('Invalid design');
     for(const k of Object.keys(base)){
       if(k==='spares'||k==='items')continue;
       if(typeof saved[k]!==typeof base[k]&&saved[k]!==undefined)throw Error('Invalid setting')
     }
     for(const key of ['title','note','recipient','letter','signed']){
       if(typeof saved[key]!=='string'||saved[key].length>2048)throw Error('Invalid text')
     }
     const next={...base,...saved,spares:[]},files=data('media'),pictures=new Map();
     let serial=0,largestId=0;
     for(const item of next.items){
       if(!Number.isSafeInteger(item.uid)||!Number.isInteger(item.id)||item.id<0||item.id>=decoNames.length||
          !Number.isFinite(item.x)||!Number.isFinite(item.y)||!Number.isFinite(item.size)||
          !['photo','gift','text','none'].includes(item.type)||typeof item.text!=='string'||item.text.length>2048)throw Error('Invalid item');
       largestId=max(largestId,item.uid);
       for(const name of [item.art,item.picture]){
         if(!name||pictures.has(name))continue;
         const match=typeof name==='string'&&/^(?:cut|picture)(\d{1,9})$/.exec(name);
         if(!match||typeof files[name]!=='string'||!/^data:image\/(?:png|jpeg|webp);base64,/i.test(files[name]))throw Error('Invalid photo');
         serial=max(serial,Number(match[1]));
         pictures.set(name,await imgOf(files[name]))
       }
     }
     let custom;
     if(!Object.hasOwn(songBook,next.song)){
       // The open-source edition can play soundtracks embedded by the hosted editor.
       if(!/^local\d+$/.test(next.song)&&!['yuanYuChou','brokenHeart'].includes(next.song))throw Error('Unknown score');
       custom=data('songs')[next.song];
       if(typeof custom!=='string'||!/^[A-Za-z0-9+/=]+$/.test(custom))throw Error('Invalid audio')
     }
     if(!document.body.classList.contains('choosing'))return;
     for(const [name,image] of pictures){ASSETS[name]=files[name];IM[name]=image}
     if(custom){
       next.song='local1';audioFiles[next.song]=custom;
       userSongs.set(next.song,ui('Imported soundtrack'));makeScoreRow(next.song)
     }
     activeAsset=serial;seq=largestId;
     S=next;selected=0;panel='card';opening=false;phase=10;ratio='tall';syncUI();
     clearTimeout(toastId);$('#toast').hidden=true;
     document.body.classList.remove('choosing');repaintSize();frame(performance.now())
   }catch{
     tip('Choose an interactive HTML card saved in Noël Studio.',5000)
   }finally{
     button.disabled=false;$('#treeChoices').inert=false
   }
 }
}

function startChooser(){
 const sky=$('#welcomeSky'),c=sky.getContext('2d');
 for(const [i,p] of starSet.slice(0,640).entries()){
   const x=p.x*sky.width,y=p.y*sky.height;
   c.globalAlpha=.11+.5*p.v;
   if(i%23===0)flare(c,x,y,2+4*p.s,'#ffbddd');
   else point(c,x,y,.46+1.05*p.s**3,i%5?'#e1deff':'#ffadc7')
 }
 const motion=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
 let active=null,anim=0;
 function stop(){cancelAnimationFrame(anim);active=null}
 function enter(i,e){
   if(!document.body.classList.contains('choosing'))return;
   stop();switchTree(i);syncUI();
   document.body.classList.remove('choosing');
   repaintSize();frame(performance.now());
   if(e.detail===0)$('#kinds').children[i].focus({preventScroll:true})
 }
 for(const [i,title] of KINDS.entries()){
   const b=makeBtn('#treeChoices',title,e=>enter(i,e),
     `<canvas width="564" height="680" aria-hidden="true"></canvas><span>${title}</span>`);
   b.style.setProperty('--petal',['#ffc0dc','#83e6c6','#ffaacf','#9acfff'][i]);
   const s={...S,...styles[i],items:[],top:'none'};
   let time=10.15,last=0;
   const draw=()=>scene(b.firstChild,time,{showcase:true,s});
   stillTile('cover'+i,b.firstChild,draw);
   function tick(ts){
     if(active!==b)return;
     if(ts-last>=50){b.firstChild.dataset.live='1';time+=min(.1,(ts-last)*.001);last=ts;draw()}
     anim=requestAnimationFrame(tick)
   }
   b.onpointerenter=()=>{
     if(!motion.matches)return;
     stop();active=b;last=performance.now();anim=requestAnimationFrame(tick)
   };
   b.onpointerleave=()=>{if(active===b)stop()}
 }
 bindLabels($('#treeChoices'));
 $('#welcomeLoading').hidden=true
 $('#openSaved').hidden=false;
}

