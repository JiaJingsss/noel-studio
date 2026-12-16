const baseOptions={auto:'Tree default',gifts:'Gift boxes',rings:'Star rings',village:'Snow village',lotus:'Crystal bloom',none:'None'};
function initTreeBases(){
 for(const [id,label] of Object.entries(baseOptions)){
   const b=makeBtn('#baseChoices',label,()=>{
     if(S.base!==id){mark();S.base=id}
     opening=false;overlay=null;syncUI()
   },tile(label),'tile');
   b.dataset.base=id
 }
 bindLabels($('#baseChoices'))
}
function syncTreeBases(){
 $('#baseSizeRow').hidden=S.base==='none';
 for(const b of $$('#baseChoices button')){
   const id=b.dataset.base;
   chosen(b,id===(S.base||'auto'));
   const key=[S.kind,S.tint,S.beam].join('/');
   if(b.dataset.sample===key)continue;
   b.dataset.sample=key;
   previewTile(b,()=>{
   const view=b.firstChild,g=view.getContext('2d'),w=view.width=336,h=view.height=167;
   g.fillStyle='#0c0a15';g.fillRect(0,0,w,h);
   if(id==='none'){
     g.strokeStyle='#c7bfd4';g.lineWidth=4;g.beginPath();g.arc(w/2,h/2,34,0,TAU);
     g.moveTo(w/2-24,h/2+24);g.lineTo(w/2+24,h/2-24);g.stroke();return
   }
   g.save();g.translate(w/2,h/2);g.scale(.5,.5);
   g.translate(0,id==='gifts'||id==='village'?-830:id==='lotus'?-846:-861);
   const s={...S,base:id,baseSize:id==='auto'&&S.kind===1?67:id==='rings'?93:100};
   treeGround(g,2.55,s,false,false);treeGround(g,2.55,s,true,false);g.restore()
   })
 }
}

