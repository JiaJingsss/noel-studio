// A trusted tap on an existing link works even where a synthetic click is ignored.
const filmSave=(()=>{
 const apple=/iP(hone|ad|od)/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const mobile=apple||/Android|Mobile/i.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches;
 const embedded=/MicroMessenger|Weixin|\bQQ\/|Weibo|; wv\)/i.test(navigator.userAgent);
 const t=(cn,en)=>uiLang==='zh-CN'?cn:en;
 let current=null;
 function message(cn,en,feedback=false){
   const el=$('#saveStatus');
   el.textContent=t(cn,en);
   el.classList.toggle('updated',feedback);
   if(feedback&&!$('#result').hidden)el.scrollIntoView({block:'nearest'});
 }
 function browserHint(){
   const note=$('#browserHint');
   note.hidden=!embedded;
   const start=$('#welcomeBrowser');
   start.hidden=!embedded;
   if(embedded)start.textContent=t('想保存视频？请先用右上角菜单在'+(apple?' Safari ':'系统浏览器')+'打开。','To save video, open this page in '+(apple?'Safari':'your browser')+' before editing.');
   if(embedded)note.textContent=t('应用内可能无法下载。建议先用右上角菜单在'+(apple?' Safari ':'系统浏览器')+'打开，再制作视频。作品不会随链接转移。',
     'In-app downloads may be blocked. Open the page in '+(apple?'Safari':'your browser')+' before editing. Your edits stay in this tab.');
 }
 function prepare(blob){
   const player=$('#player'),link=$('#saveFilm'),open=$('#openMovie'),share=$('#shareMovie');
   const ext=blob.type.includes('mp4')?'MP4':'WebM';
   const name='Noel.'+ext.toLowerCase();
   const source=player.src;
   const entry={blob,source,name};
   current=entry;
   player.pause();
   // Reuse the preview's URL. It remains valid while the result is available.
   link.href=source;link.download=name;open.href=source;
   $('#resumeFilm').hidden=false;
   share.onclick=null;share.hidden=true;share.disabled=false;
   let file;
   if(typeof navigator.canShare==='function'&&typeof navigator.share==='function'){
     try{
       const candidate=new File([blob],name,{type:blob.type});
       if(navigator.canShare({files:[candidate]}))file=candidate;
     }catch{}
   }
   const primaryShare=mobile&&!!file;
   share.classList.toggle('primary',primaryShare);
   link.classList.toggle('primary',!primaryShare);
   $('#filmActions').classList.toggle('nativeFirst',primaryShare);
   link.innerHTML=icon('download')+'<span></span>';
   link.lastElementChild.textContent=(mobile?t('下载 ','Download '):t('保存 ','Save '))+ext;
   open.textContent=t('打开视频','Open video');
   link.onclick=()=>{
     player.pause();
     if(embedded)message('已请求下载。若没有弹窗，试试「打开视频」。仍无反应时，可全屏播放并用手机录屏。','Download requested. If nothing happens, try Open video or use screen recording during full-screen playback.',true);
     else if(apple)message('已请求下载。请在「文件」的「下载项」中查看。想存入相册，可打开视频再点系统分享。','Download requested. Check Downloads in Files. To save to Photos, open the video and use Share.',true);
     else message('已请求下载。请到浏览器的下载记录里找 '+name+'。找不到时可试「打开视频」。','Download requested. Look for '+name+' in your browser downloads, or try Open video.',true);
   };
   open.onclick=()=>{
     player.pause();
     if(apple)message('在新页面轻点分享，选择「存储视频」或「存储到文件」。若未打开，请保留当前预览。','In the new tab, tap Share and choose Save Video or Save to Files. Keep this preview if no tab opens.',true);
     else message('在新页面试试播放器菜单里的下载选项。若没有新页面，请保留当前预览。','Try Download in the video menu in the new tab. Keep this preview if no tab opens.',true);
   };
   if(file){
     share.textContent=primaryShare?t('保存或分享 ','Save or share ')+ext:t('分享视频','Share video');
     share.hidden=false;
     share.onclick=async()=>{
       if(share.disabled)return;
       player.pause();share.disabled=true;
       try{
         // Invoke the system sheet in the original tap. Do not await a fetch first.
         const task=navigator.share({files:[file]});
         message('正在打开系统分享菜单…','Opening the share menu…',true);
         await task;
         if(current!==entry)return;
         message('已交给系统处理，请在所选的应用中确认。','Sent to the system. Check the app you chose.',true);
       }catch(e){
         if(current!==entry)return;
         if(e?.name==='AbortError')message('已取消分享。视频还在，可以重试或直接下载。','Sharing cancelled. Your video is still here. Try again or download it.',true);
         else message('未能打开系统分享。请点「下载 '+ext+'」或「打开视频」。','Sharing is unavailable. Choose Download '+ext+' or Open video.',true);
       }finally{if(current===entry)share.disabled=false}
     };
   }
   if(embedded&&!file)message('应用内可能拦截下载。请保留此页，也可以全屏播放并用手机录屏。','In-app downloads may be blocked. Keep this tab open. You can also record the full-screen preview.');
   else if(apple&&file)message('点「保存或分享」，在系统菜单中选择「存储视频」或「存储到文件」。','Choose Save or share, then Save Video or Save to Files.');
   else if(mobile&&file)message('想保存到手机，可直接下载到「下载」文件夹，也可用系统分享。','Download to your Downloads folder or use the system share menu.');
   else if(mobile)message('下载后请在「文件」的下载目录中查看。也可打开视频后使用播放器菜单。','Check Downloads in Files, or open the video and use the player menu.');
   else message('视频已生成。下载后可在浏览器的下载记录中找到。','Video ready. Check your browser downloads after saving.');
 }
 function init(){
   browserHint();
   uiBindings.push(browserHint);
   $('#resumeFilm').onclick=()=>{
     if(!current)return;
     outState('result');
     prepare(current.blob);
   };
 }
 return {init,prepare};
})();

