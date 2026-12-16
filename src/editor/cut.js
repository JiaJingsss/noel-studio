let cutMode='keep',cutUndo=[],cutBase,brushDrag,cutCtx,cutView,activeAsset=0;
let cutSuspended=false;
function encodeLocal(canvas,type='image/png'){
 return new Promise((resolve,reject)=>{
   const fail=()=>reject(Error('Try another JPG or PNG file.'));
   canvas.toBlob(blob=>{
     if(!blob){fail();return}
     const r=new FileReader();
     r.onload=()=>resolve(r.result);r.onerror=fail;r.readAsDataURL(blob)
   },type,.94)
 })
}
async function loadLocal(file,maxSide){
 if(!file)return;
 if(!file.type.match(/^image\/(jpeg|jpg|png|webp|gif|avif|heic|heif|bmp)$/i)&&!/\.(jpe?g|png|webp|avif|gif|heic|heif|bmp)$/i.test(file.name))throw Error('Select a JPG, PNG or WebP image.');
 let url=URL.createObjectURL(file);
 try{
  const src=await imgOf(url),r=min(1,maxSide/max(src.width,src.height));
  const out=buf(max(1,Math.round(src.width*r)),max(1,Math.round(src.height*r))),c=out.getContext('2d');
  let bitmap;
  if(r<1&&typeof createImageBitmap==='function'){
    try{bitmap=await createImageBitmap(file,{resizeWidth:out.width,resizeHeight:out.height,resizeQuality:'high'})}catch{}
  }
  try{
    if(!bitmap&&src.decode)await src.decode().catch(()=>{});
    c.imageSmoothingQuality='high';c.drawImage(bitmap||src,0,0,out.width,out.height);return out
  }finally{bitmap?.close()}
 }finally{URL.revokeObjectURL(url)}
}
async function attach(file,uid){
 if(!file)return;
 try{
  let c=await loadLocal(file,1800);let name='picture'+(++activeAsset);
  ASSETS[name]=await encodeLocal(c,file.type==='image/jpeg'?'image/jpeg':'image/png');IM[name]=await imgOf(ASSETS[name]);
  const it=choose(uid);if(!it)return;
  mark();it.picture=name;it.pictureSat=100;refreshCharm();if(it===choose(selected))setPopup(it)
 }catch(e){tip(e.message)}
}
function snapshotCut(){return cutCtx.getImageData(0,0,cutView.width,cutView.height)}
let cutOriginal,cutTransparent,cutEdited=false,cutBusy=false,cutJob=0,cutPointer,cutStroke;
const brushValues={flood:25,erase:25,restore:25,keep:15,drop:15};
function rememberCut(pic=snapshotCut()){
 const alpha=new Uint8Array(pic.width*pic.height);
 for(let i=0;i<alpha.length;i++)alpha[i]=pic.data[i*4+3];
 rememberAlpha(alpha)
}
function rememberAlpha(alpha){
 cutUndo.push({alpha,edited:cutEdited});if(cutUndo.length>16)cutUndo.shift();
 cutEdited=true;cutButtons()
}
function cutButtons(){
 $('#cutUndo').disabled=cutBusy||!cutUndo.length;
 $('#cutCompare').disabled=$('#cutReset').disabled=cutBusy||!cutEdited;
 $('#cutAuto').disabled=$('#cutSave').disabled=$('#brushSize').disabled=cutBusy;
 for(const b of $$('#cut [data-brush]'))b.disabled=cutBusy;
 $('#cutStatus').hidden=!cutBusy;
 $('#crop').setAttribute('aria-busy',String(cutBusy))
}
function cutHint(){
 const keep=cutEdited?'Tap Original to see missing parts. Tap or brush to add them back.':
  cutTransparent?'Tap the subject to keep it. Transparent images can be added directly.':
  'Tap or brush inside the subject to keep it. Auto cutout starts at the center.';
 const tips={keep,drop:'Tap or brush over an unwanted object. Use Erase for small details.',
  flood:'Tap the background to remove connected areas of similar color. Transparent PNGs can be added as they are.',
  erase:'Paint over the parts you want to erase.',restore:'Paint to bring back parts of your original image.'};
 $('#brushTip').textContent=ui(tips[cutMode])
}
function compareCut(original=false){
 chosen($('#cutCompare'),original);
 cutView.style.opacity=original?'0':'1';
 const g=$('#cutOverlay').getContext('2d');
 g.clearRect(0,0,cutView.width,cutView.height);
 if(original)g.drawImage(cutBase,0,0)
}
function chooseBrush(mode){
 cutMode=mode;$$('#cut [data-brush]').forEach(b=>chosen(b,b.dataset.brush===mode));
 $('#tolerance').textContent=ui(mode==='flood'?'Tolerance':'Brush size');
 setSlider($('#brushSize'),brushValues[mode],'');cutHint();
 $('#cutCursor').hidden=true
}
function fitCut(){
 if(!cutBase||!$('#cut').open)return;
 const frame=$('#cut .checker'),stage=$('#cutStage');
 const scale=min(frame.clientWidth/cutBase.width,frame.clientHeight/cutBase.height);
 stage.style.width=cutBase.width*scale+'px';stage.style.height=cutBase.height*scale+'px'
}
async function showCut(file){
 if(!file)return;
 const job=++cutJob;
 cutSuspended=true;
 $('#newArt').disabled=true;
 $('#newArt').setAttribute('aria-busy','true');
 try{
  const base=await loadLocal(file,1080);
  if(job!==cutJob)return;
  cutBase=base;cutView=$('#crop');
  for(const canvas of [cutView,$('#cutOverlay')]){canvas.width=base.width;canvas.height=base.height}
  cutCtx=cutView.getContext('2d',{willReadFrequently:true});cutCtx.drawImage(cutBase,0,0);
  cutOriginal=snapshotCut();
  const d=cutOriginal.data;
  let clear=0;
  for(let i=3;i<d.length;i+=4)if(d[i]<6)clear++;
  cutTransparent=clear>base.width*base.height*.04;
  cutUndo=[];cutEdited=cutBusy=false;brushDrag=cutStroke=null;
  compareCut();chooseBrush('keep');cutButtons();$('#cut').showModal();fitCut();
  // Give the image a chance to paint. Skip this work for transparent stickers.
  if(!cutTransparent)setTimeout(()=>{
    if(cutBase===base&&$('#cut').open&&!cutBusy)cutEngine.warm().catch(()=>{})
  },650)
 }catch(e){
   if(job===cutJob){cutSuspended=false;tip(e.message)}
 }finally{
   if(job===cutJob){$('#newArt').disabled=false;$('#newArt').removeAttribute('aria-busy')}
 }
}
function cutPt(e){
 const r=cutView.getBoundingClientRect();
 return [clamp(floor((e.clientX-r.left)/r.width*cutView.width),0,cutView.width-1),clamp(floor((e.clientY-r.top)/r.height*cutView.height),0,cutView.height-1)]
}
function flood(x,y){
 const pic=snapshotCut(),region=colorRegion(pic,x,y,+$('#brushSize').value*2.35*Math.SQRT2);
 if(!region.count)return;
 rememberCut(pic);
 for(let i=0;i<region.mask.length;i++)if(region.mask[i])pic.data[4*i+3]=0;
 cutCtx.putImageData(pic,0,0)
}
function cutWidth(){return +$('#brushSize').value*cutView.width/max(1,cutView.getBoundingClientRect().width)}
function dab(x,y){
 const r=cutWidth()*.5;
 const [u,v]=brushDrag,dx=x-u,dy=y-v,steps=max(1,Math.ceil(Math.hypot(dx,dy)/max(.7,r*.43)));
 const g=cutStroke?$('#cutOverlay').getContext('2d'):cutCtx;
 g.save();g.beginPath();
 for(let j=1;j<=steps;j++){
   const x0=u+dx*j/steps,y0=v+dy*j/steps;
   g.moveTo(x0+r,y0);g.arc(x0,y0,r,0,TAU);
   if(cutStroke&&Math.hypot(x0-cutStroke.at(-1)[0],y0-cutStroke.at(-1)[1])>=max(2,r*.5))cutStroke.push([Math.round(x0),Math.round(y0)])
 }
 if(cutStroke){
   g.fillStyle=cutMode==='keep'?'#65f2bcaa':'#ff659baa';g.fill()
 }else{
   g.clip();g.clearRect(0,0,cutView.width,cutView.height);
   if(cutMode==='restore')g.drawImage(cutBase,0,0)
 }
 g.restore();brushDrag=[x,y]
}
// A drawn stroke is an explicit correction. Keep it even if recognition
// misses a small detail. A single click only supplies an object seed.
function addCutStroke(mask,path,w,h){
 const g=buf(w,h).getContext('2d',{willReadFrequently:true});
 g.lineWidth=cutWidth();g.lineCap=g.lineJoin='round';
 g.beginPath();g.moveTo(...path[0]);
 for(const p of path)g.lineTo(...p);
 g.stroke();
 const ink=g.getImageData(0,0,w,h).data;
 for(let i=0;i<mask.length;i++)mask[i]=max(mask[i],ink[4*i+3])
}
async function smartSelect(mode,path){
 if(cutBusy)return;
 if(mode==='auto'&&cutTransparent){
   $('#brushTip').textContent=ui('The background is already transparent. Add it directly or select a subject.');return
 }
 const job=++cutJob,base=cutOriginal;
 const n=base.width*base.height;
 const add=cutEdited&&mode==='keep',remove=mode==='drop';
 const pts=path.length<=72?path:Array.from({length:72},(_,i)=>path[Math.round(i*(path.length-1)/71)]);
 cutBusy=true;$('#cutStatus').textContent=ui('Selecting subject…');cutButtons();$('#cutCursor').hidden=true;
 try{
   await wait(0);
   if(job!==cutJob)return;
   const pic=snapshotCut();
   let selected=await subjectMask(cutBase,base,pts,mode,cutTransparent);
   if(job!==cutJob)return;
   compareCut();
   if(path.length>1){
     if(!selected)selected={mask:new Uint8Array(n)};
     addCutStroke(selected.mask,path,base.width,base.height)
   }
   if(!selected)throw Error('No selection');
   const next=await cutPixels.run({op:'merge',pic,mask:selected.mask,remove,add},base);
   if(job!==cutJob)return;
   if(!next.valid)throw Error('Empty selection');
   rememberAlpha(next.alpha);cutCtx.putImageData(next.pic,0,0);
   if(mode==='auto')chooseBrush('keep');else cutHint();
   if(selected.fallback)$('#brushTip').textContent=ui('Used color selection. Use Erase or Restore to refine the edge.')
 }catch(err){
   if(job===cutJob){compareCut();$('#brushTip').textContent=ui('No clear subject here. Try a stroke inside it, or use Remove color.')}
 }finally{if(job===cutJob){cutBusy=false;cutButtons()}}
}
function startCut(){
 $('#newArt').onclick=()=>$('#artFile').click();
 $('#pictureFile').onchange=e=>{attach(e.target.files[0],selected);e.target.value=''};
 $('#artFile').onchange=e=>{showCut(e.target.files[0]);e.target.value=''};
 new ResizeObserver(fitCut).observe($('#cut .checker'));
 $('#cut').addEventListener('close',()=>{
   if($('#cut').open)return;
   cutJob++;if(cutBusy)cutEngine.clear();
   $('#newArt').disabled=false;$('#newArt').removeAttribute('aria-busy');
   cutSuspended=false;cutBusy=false;cutUndo=[];cutOriginal=cutBase=cutStroke=brushDrag=null;
   cutPixels.clear();
   for(const c of [cutView,$('#cutOverlay')])c.width=c.height=1
 });
 $('#cutCompare').onclick=e=>compareCut(e.currentTarget.getAttribute('aria-pressed')!=='true');
 $('#cutAuto').onclick=()=>{
   compareCut();smartSelect('auto',[[floor(cutBase.width/2),floor(cutBase.height/2)]])
 };
 for(const b of $$('#cut [data-brush]')){
   const select=()=>{if(!cutBusy&&!brushDrag&&cutMode!==b.dataset.brush)chooseBrush(b.dataset.brush)};
   b.onclick=select;
   b.onpointerup=e=>{
     if(e.isPrimary&&e.pointerType==='touch'&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))select()
   }
 }
 const view=$('#crop'),cursor=$('#cutCursor');
 view.onpointerdown=e=>{
   if(cutBusy||brushDrag||!e.isPrimary||e.button!==0)return;
   const pos=cutPt(e);const smart=cutMode==='keep'||cutMode==='drop';
   if(!smart)compareCut();
   if(cutMode==='flood'){flood(...pos);return}
   if(!smart)rememberCut();
   cutPointer=e.pointerId;view.setPointerCapture(cutPointer);
   brushDrag=pos;cutStroke=smart?[pos]:null;dab(...pos)
 };
 view.onpointermove=e=>{
   if(cutBusy)return;
   if(brushDrag&&e.pointerId===cutPointer)dab(...cutPt(e));
   if(e.pointerType==='mouse'&&cutMode!=='flood'){
     const r=view.getBoundingClientRect();
     cursor.hidden=false;cursor.style.width=cursor.style.height=$('#brushSize').value+'px';
     cursor.style.transform='translate('+(e.clientX-r.left)+'px,'+(e.clientY-r.top)+'px) translate(-50%,-50%)'
   }
 };
 view.onpointerleave=()=>cursor.hidden=true;
 view.onpointerup=e=>{
   if(!brushDrag||e.pointerId!==cutPointer)return;
   const [x,y]=cutPt(e);
   if(x!==brushDrag[0]||y!==brushDrag[1])dab(x,y);
   brushDrag=null;
   if(cutStroke){
     const path=cutStroke;cutStroke=null;
     if(path.length>1)path.push([x,y]);
     smartSelect(cutMode,path)
   }
 };
 view.onpointercancel=view.onlostpointercapture=e=>{
   if(brushDrag&&e.pointerId===cutPointer){brushDrag=cutStroke=null;compareCut()}
 };
 $('#brushSize').oninput=e=>{brushValues[cutMode]=+e.target.value;setSlider(e.target,+e.target.value,'')};
 $('#cutUndo').onclick=()=>{
   if(!cutUndo.length)return;
   const {alpha,edited}=cutUndo.pop(),img=snapshotCut();
   img.data.set(cutOriginal.data);
   for(let i=0;i<alpha.length;i++)img.data[i*4+3]=alpha[i];
   cutCtx.putImageData(img,0,0);cutEdited=edited;compareCut();cutButtons();cutHint()
 };
 $('#cut').onkeydown=e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('#cutUndo').click()}
 };
 $('#cutReset').onclick=()=>{
   rememberCut();cutCtx.putImageData(cutOriginal,0,0);cutEdited=false;
   compareCut();cutButtons();cutHint()
 };
 $('#cutSave').onclick=async()=>{
  if(cutBusy||brushDrag)return;
  const {data:d,width:w,height:h}=snapshotCut();let x0=w,y0=h,x1=-1,y1=-1;
  let print=true;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const alpha=d[(x+y*w)*4+3];
    if(alpha<254)print=false;
    if(alpha<=5)continue;
    x0=min(x0,x);y0=min(y0,y);x1=max(x1,x);y1=max(y1,y)
  }
  if(x1<x0){$('#brushTip').textContent=ui('No pixels left. Undo your last edit.');return}
  const cw=x1-x0+1,ch=y1-y0+1,c=buf(cw,ch);c.getContext('2d').drawImage(cutView,x0,y0,cw,ch,0,0,cw,ch);
  const job=++cutJob;
  cutBusy=true;$('#cutStatus').textContent=ui('Preparing charm…');cutButtons();
  try{
    const data=await encodeLocal(c),im=await imgOf(data);
    if(im.decode)await im.decode().catch(()=>{});
    if(job!==cutJob||!$('#cut').open)return;
    const name='cut'+(++activeAsset);ASSETS[name]=data;IM[name]=im;
    cutBusy=false;closeModal($('#cut'));cutUndo=[];addCharm(0,name,null,print)
  }catch(e){
    if(job===cutJob){cutBusy=false;cutButtons();$('#brushTip').textContent=ui(e.message)}
  }
 };
 document.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});
 document.addEventListener('drop',e=>{
  e.preventDefault();if($('dialog[open]')||previewing||live)return;
  let it=choose(selected),file=e.dataTransfer.files[0];if(it&&['gift','photo'].includes(it.type)&&e.target.closest('#photoDrop'))attach(file,it.uid);else showCut(file)
 })
}

