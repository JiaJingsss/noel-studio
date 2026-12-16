// The model is bundled only with the editor. Unpack and infer off the UI thread.
const cutEngine=(()=>{
 function run(){
   let segmenter;
   async function create(libs,model){
     async function unpack(b64){
       let bytes;
       if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(b64);
       else{
         const raw=atob(b64);bytes=new Uint8Array(raw.length);
         for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
       }
       const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
       return new Uint8Array(await new Response(stream).arrayBuffer())
     }
     const bits=JSON.parse(libs);
     const [module,loader,wasm,weights]=await Promise.all([bits['vision.mjs'],bits['vision.js'],bits['vision.wasm'],model].map(unpack));
     const url=(bytes,type='text/javascript')=>URL.createObjectURL(new Blob([bytes],{type}));
     const files=[url(module),url(loader),url(wasm,'application/wasm')];
     try{
       const {InteractiveSegmenter}=await import(files[0]);
       return await InteractiveSegmenter.createFromOptions({wasmLoaderPath:files[1],wasmBinaryPath:files[2]},
         {baseOptions:{modelAssetBuffer:weights,delegate:'CPU'},outputConfidenceMasks:true,outputCategoryMask:false})
     }finally{files.forEach(x=>URL.revokeObjectURL(x))}
   }
   self.onmessage=async({data})=>{
     const {picture,roi}=data;
     try{
       if(!segmenter)segmenter=create(data.libs,data.model);
       const engine=await segmenter;
       if(!picture)return;
       engine.segment(picture,roi,result=>{
         const mask=result.confidenceMasks[1]||result.confidenceMasks[0];
         const scores=mask.getAsFloat32Array().slice();
         self.postMessage({width:mask.width,height:mask.height,scores},[scores.buffer])
       })
     }catch(err){self.postMessage({error:String(err)})}
     finally{picture?.close()}
   }
 }
 let worker,pending,expiry,generation=0;
 function clear(reason='Cancelled'){
   generation++;
   clearTimeout(expiry);
   if(worker)worker.terminate();
   worker=null;
   if(pending){pending.reject(new Error(reason));pending=null}
 }
 async function warm(){
   if(worker)return;
   const stamp=generation;
   await studioResources.models('cutModel');
   if(stamp!==generation)throw Error('Cancelled');
   if(worker)return;
   const url=URL.createObjectURL(new Blob(['('+run.toString()+')()'],{type:'text/javascript'}));
   try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
   const active=worker;
   worker.onmessage=({data})=>{
     if(worker!==active)return;
     if(data.error){clear(data.error);return}
     if(!pending)return;
     pending.resolve(data);pending=null;clearTimeout(expiry);
     expiry=setTimeout(clear,90000)
   };
   worker.onerror=e=>{e.preventDefault();if(worker===active)clear(e.message||'Worker unavailable')};
   try{
     worker.postMessage({libs:$('#libraries').textContent,model:$('#cutModel').textContent});
     expiry=setTimeout(clear,90000)
   }catch(e){clear();throw e}
 }
 async function segment(source,points){
   await warm();
   const id=generation,picture=await createImageBitmap(source);
   if(id!==generation){picture.close();throw Error('Cancelled')}
   const path=points.map(([x,y])=>({x:(x+.5)/picture.width,y:(y+.5)/picture.height}));
   const roi=path.length===1?{keypoint:path[0]}:{scribble:path};
   return new Promise((resolve,reject)=>{
     clearTimeout(expiry);
     pending={resolve,reject};
     expiry=setTimeout(()=>clear('Timed out'),18000);
     try{worker.postMessage({picture,roi},[picture])}catch(e){picture.close();clear(e.message)}
   })
 }
 return {segment,clear,warm}
})();

// A very common case is artwork on a sheet of plain paper. Find the paper
// colour, then trace the connected silhouette at the *original* resolution.
// This keeps fine fur, stems and other parts the model may treat separately.
function paperMask(image,points,mode,transparent){
 const {data:d,width:w,height:h}=image,n=w*h;
 const mask=new Uint8Array(n),hist=new Int32Array(32768),edge=new Int32Array(32768);
 const key=i=>(d[i]>>3)*1024+(d[i+1]>>3)*32+(d[i+2]>>3);
 let [x0,y0]=points[0];
 let l=0,r=w-1,t=0,b=h-1,bgKey=0;
 if(transparent){
   for(let i=0;i<n;i++)mask[i]=d[4*i+3]>5?255:0
 }else{
   const sx=max(1,w*.06),sy=max(1,h*.06);
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
     const k=key(i);
     hist[k]++;
     if(x<sx||x>=w-sx||y<sy||y>=h-sy)edge[k]++
   }
   let bg=0,best=0;
   for(let k=0;k<hist.length;k++){
     const score=hist[k]+min(hist[k]*4,edge[k]*3.5);
     if(score>best){best=score;bg=k}
   }
   if(hist[bg]<n*.13)return;
   bgKey=bg;
   const rgb=[0,0,0];
   for(let i=0;i<d.length;i+=4)if(key(i)===bg){
     rgb[0]+=d[i];rgb[1]+=d[i+1];rgb[2]+=d[i+2]
   }
   const [red,green,blue]=rgb.map(v=>v/hist[bg]);
   const rows=new Int32Array(h),cols=new Int32Array(w);
   for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
     const i=k*4,dist=max(abs(d[i]-red),abs(d[i+1]-green),abs(d[i+2]-blue));
     if(dist<15){rows[y]++;cols[x]++}
     mask[k]=Math.round(255*ease(dist,9,65))
   }
   // If the centre is empty (a wreath, or an off-centre product), move the
   // automatic seed onto nearby solid artwork. Never move a user's click.
   if(mode==='auto'&&mask[y0*w+x0]<100&&edge[bg]>.1*n){
     const step=max(1,floor(min(w,h)/68));
     let best=Infinity;
     for(let y=step;y<h-step;y+=step)for(let x=step;x<w-step;x+=step){
       const k=y*w+x;
       if(mask[k]<170||min(mask[k-step],mask[k+step],mask[k-w*step],mask[k+w*step])<100)continue;
       const score=(x/w-.5)**2+(y/h-.5)**2;
       if(score<best){best=score;x0=x;y0=y}
     }
     points[0]=[x0,y0]
   }
   if(mask[y0*w+x0]<100){
     if(mode!=='drop')return;
     for(let k=0;k<n;k++)mask[k]=255-mask[k]
   }else{
     // A printed border or caption can touch a product at the bottom.
     // Limit a fill to the paper around the seed, leaving detached logos out.
     function bound(count,at,step,minCount){
       let i=at;
       while(i>=0&&i<count.length&&count[i]>=minCount)i+=step;
       return abs(i-at)>count.length*.19?i-step:step<0?0:count.length-1
     }
     l=bound(cols,x0,-1,h*.045);r=bound(cols,x0,1,h*.045);
     t=bound(rows,y0,-1,w*.045);b=bound(rows,y0,1,w*.045)
   }
 }
 const q=new Int32Array(n),seen=new Uint8Array(n);
 let head=0,end=0;
 function visit(k){
   if(seen[k]||mask[k]<12)return;
   seen[k]=1;
   if(mask[k]>100)q[end++]=k
 }
 for(const [x,y] of points)if(x>=l&&x<=r&&y>=t&&y<=b)visit(y*w+x);
 while(head<end){
   const k=q[head++],x=k%w;
   if(x>l)visit(k-1);if(x<r)visit(k+1);
   if(k>=w*(t+1))visit(k-w);if(k<w*b)visit(k+w)
 }
 if(!end||end>n*.975)return;
 for(let i=0;i<n;i++)if(!seen[i])mask[i]=0;
 return {mask,count:end,plain:!transparent&&mode==='auto'&&hist[bgKey]>=n*.2&&end>=n*.035&&end<n*.84&&mask[y0*w+x0]>200}
}
// Also usable when WebGL or WASM is disabled. Limit a colour fill to the
// connected region at the seed so a similar colour elsewhere stays intact.
function colorRegion(pic,x,y,tol){
 const {data:d,width:w,height:h}=pic,n=w*h,i=4*(x+y*w);
 const q=new Int32Array(n),seen=new Uint8Array(n);
 let head=0,end=0;
 function visit(k){
   if(seen[k])return;
   const j=4*k;
   if(d[j+3]<=5||(d[i]-d[j])**2+(d[i+1]-d[j+1])**2+(d[i+2]-d[j+2])**2>tol*tol)return;
   seen[k]=255;q[end++]=k
 }
 visit(x+y*w);
 while(head<end){
   const k=q[head++];
   if(k%w)visit(k-1);if(k%w<w-1)visit(k+1);
   if(k>=w)visit(k-w);if(k+w<n)visit(k+w)
 }
 return {mask:seen,count:end}
}
function finishSelection(image,points,mode,paper,scores){
 const {width:w,height:h}=image,n=w*h;
 const [x,y]=points[0],seed=y*w+x;
 let count=0,overlap=0;
 if(scores){
   for(let i=0;i<n;i++)if(scores[i]>.45){
     count++;if(paper&&paper.mask[i]>100)overlap++
   }
 }
 const good=scores&&scores[seed]>.32&&count>0&&count<n*.971;
 if(paper&&(!good||overlap>count*.72&&overlap>paper.count*(mode==='auto'?.28:.55)))return paper;
 if(!good){
   const region=colorRegion(image,x,y,55);
   return region.count&&region.count<n*.97?{...region,fallback:true}:null
 }
 const mask=new Uint8Array(n);
 for(let i=0;i<n;i++)mask[i]=Math.round(255*ease(scores[i],.16,.8));
 return {mask,count}
}

// A tiny, separate worker can finish a clear paper silhouette without even
// opening the vision runtime. Only one source and one prior selection survive.
function pixelTasks(){
 let source,paper,cache;
 return ({op,image,points,mode,transparent,scores,pic,mask,add,remove})=>{
   if(image){source=image;paper=cache=null}
   if(op==='paper'){
     // Reversing a previous click on the exact same subject can reuse both masks.
     const same=cache&&cache.key===JSON.stringify(points);
     if(same&&mode!=='auto'&&cache.mode!=='auto'&&cache.paper&&cache.paper.mask[points[0][1]*source.width+points[0][0]]>100){
       return {done:true,selection:finishSelection(source,points,mode,cache.paper,cache.scores),points}
     }
     paper=paperMask(source,points,mode,transparent);
     if(transparent||paper?.plain)return {done:true,selection:paper,points};
     if(cache&&cache.key===JSON.stringify(points))return {done:true,selection:finishSelection(source,points,mode,paper,cache.scores),points};
     return {points}
   }
   if(op==='finish'){
     if(scores)cache={key:JSON.stringify(points),scores,paper,mode};
     return {selection:finishSelection(source,points,mode,paper,scores)}
   }
   const data=source.data,n=source.width*source.height;
   const alpha=new Uint8Array(n);
   let remaining=0,changed=false;
   for(let i=0;i<n;i++){
     const k=i*4+3,before=pic.data[k],v=mask[i]/255;
     const match=Math.round(data[k]*v);
     const a=remove?Math.round(before*(1-v)):add?max(before,match):match;
     if(a>5)remaining++;
     if(a!==before)changed=true;
     alpha[i]=before;
     pic.data[k-3]=data[k-3];pic.data[k-2]=data[k-2];pic.data[k-1]=data[k-1];pic.data[k]=a
   }
   return {pic,alpha,valid:remaining&&changed}
 }
}
const cutPixels=(()=>{
 let worker,local,original,pending;
 function clear(){
   worker?.terminate();worker=local=original=null;
   if(pending){pending.reject(Error('Cancelled'));pending=null}
 }
 function init(){
   try{
     const source=[
       'const {min,max,abs,floor}=Math;',
       'const clamp='+clamp+',sm='+sm+',ease='+ease+';',
       paperMask,colorRegion,finishSelection,pixelTasks,
       'const run=pixelTasks();self.onmessage=({data})=>{const result=run(data);self.postMessage(result,result.pic?[result.pic.data.buffer,result.alpha.buffer]:[])}'
     ].join('\n');
     const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
     try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
     worker.onmessage=({data})=>{const task=pending;pending=null;task?.resolve(data)};
     worker.onerror=e=>{e.preventDefault();const task=pending;pending=null;clear();local=pixelTasks();task?.reject(Error('Pixel worker unavailable'))}
   }catch{local=pixelTasks()}
 }
 async function run(data,image){
   if(!worker&&!local)init();
   if(original!==image){data.image=image;original=image}
   if(local)return local(data);
   return new Promise((resolve,reject)=>{
     pending={resolve,reject};
     worker.postMessage(data,data.pic?[data.pic.data.buffer,data.mask.buffer]:[])
   })
 }
 return {run,clear}
})();
async function subjectMask(source,image,points,mode,transparent){
 const first=await cutPixels.run({op:'paper',points,mode,transparent},image);
 if(first.done)return first.selection;
 let scores;
 try{
   const result=await cutEngine.segment(source,first.points);
   if(result.width===image.width&&result.height===image.height)scores=result.scores
 }catch(err){
   if(err.message==='Cancelled')return;
   console.warn('Cutout:',err.message)
 }
 if(image!==cutOriginal)return;
 const result=await cutPixels.run({op:'finish',points:first.points,mode,scores},image);
 return result.selection
}

