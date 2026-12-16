
// Static website. Only built-in fonts, sounds and vision models are requested.
// The user's local images, audio and cards never leave the editor.
const studioResources=(()=>{
  const cache=new Map(),fontData=new Map();
  function once(key,task){
    if(!cache.has(key))cache.set(key,task().catch(e=>{cache.delete(key);throw e}));
    return cache.get(key)
  }
  async function read(name,asText=false){
    const r=await fetch('./assets/'+name,{credentials:'same-origin'});
    if(!r.ok)throw Error('Resource unavailable');
    if(asText)return r.text();
    const blob=await r.blob();
    return new Promise((ok,fail)=>{
      const reader=new FileReader();
      reader.onload=()=>ok(reader.result.split(',')[1]);
      reader.onerror=()=>fail(reader.error);
      reader.readAsDataURL(blob)
    })
  }
  const models=async name=>{
    await Promise.all(['libraries',name].map(id=>once(id,async()=>{
      const data=id==='libraries'?await read('vision.json',true):await read(id+'.bin');
      if(id==='libraries')JSON.parse(data);
      document.getElementById(id).textContent=data
    })))
  };
  async function audio(id){
    if(audioFiles[id])return audioFiles[id];
    if(!Object.hasOwn(songBook,id)||id==='box')throw Error('Missing music');
    return once('song:'+id,async()=>audioFiles[id]=await read('music-'+id+'.mp3'))
  }
  async function embedFont(family){
    if(!Object.hasOwn(zhFaces,family))return;
    await once('woff:'+family,async()=>fontData.set(family,await read('type-'+family+'.woff2')))
  }
  function inlineStyle(el){
    const bits=fontData.get(el.dataset.zhFace);
    if(!bits)throw Error('Missing font');
    return el.outerHTML.replace(/url\([^)]*\)/,'url(data:font/woff2;base64,'+bits+')')
  }
  async function typeReady(){
    const family=Object.hasOwn(zhFaces,S.zhFont)?S.zhFont:'Marker';
    const names=['Marker',family,fonts[S.font]].filter(n=>!n.includes(' '));
    await Promise.all([...new Set(names)].map(n=>document.fonts.load('42px '+n,'Noël 圣诞快乐').catch(()=>[])))
  }
  async function pack(){
    const button=$('#sendCard'),info=$('#summary'),panel=$('#output');
    if(button.disabled)return;
    button.disabled=true;$('#render').disabled=true;
    info.textContent=ui('Preparing your offline card…');
    try{
      await Promise.all([models('handModel'),embedFont('Marker'),embedFont(S.zhFont)]);
      while(S.music&&S.volume&&S.song!=='box'&&!audioFiles[S.song])await audio(S.song);
      await embedFont(S.zhFont);
      if(!panel.open)return;
      const blob=cardFile();
      download(blob,'Noel-Interactive-Card.html');
      info.textContent=ui('Card ready. You can also import it on the Studio start screen.');
      if(matchMedia('(pointer:coarse)').matches){
        const url=URL.createObjectURL(blob),a=document.createElement('a');
        a.href=url;a.download='Noel-Interactive-Card.html';a.className='button stretch';
        a.textContent=ui('Download again');info.appendChild(a);
        setTimeout(()=>{URL.revokeObjectURL(url);a.remove()},120000)
      }
    }catch(e){
      updatePlan();showIssue(ui('Could not load card resources. Check your connection and try again.'))
    }finally{button.disabled=false;$('#render').disabled=false}
  }
  return {models,audio,inlineStyle,pack,typeReady}
})();


