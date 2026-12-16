// Each entry describes a charm (artwork, palette slot, surface, size factor).
// Drape and branch depth come from the tree, not from the catalogue pictures.
const setsByName={
 classic:{name:'Classic Noël',theme:'ruby',sat:96,parts:[
   [4,1,'enamel',1.16],[0,3,'enamel',1.35],[2,0,'enamel',1],
   [2,2,'enamel',.9],[2,1,'enamel',1],[2,0,'enamel',.88]
 ],order:[2,1,3,4,2,0,5,3,1,2,4,3,0,2,5]},
 blush:{name:'Blush bows',theme:'rose',sat:72,parts:[
   [11,2,'glass',1.1],[0,0,'enamel',1.44],[2,3,'glass',.95],
   [12,1,'dust',1.23],[2,1,'enamel',.85]
 ],order:[1,2,0,4,3,1,0,2,4,1,2,3,4,0,2]},
 frost:{name:'First frost',theme:'ice',sat:64,parts:[
   [2,0,'glass',.96],[7,3,'line',1.4],[1,1,'dust',1.1],
   [7,1,'glass',1.3],[2,3,'glass',.82]
 ],order:[3,0,2,4,1,0,3,4,2,0,1,4,2,0,3]},
 moon:{name:'Moonlight',theme:'champagne',sat:81,parts:[
   [1,1,'dust',1.03],[5,0,'line',1.22],[6,3,'dust',1.34],
   [1,2,'enamel',.94],[2,1,'glass',.75]
 ],order:[0,3,1,4,2,0,1,3,4,2,0,1,3,4,0]},
 jade:{name:'Jade bells',theme:'sage',sat:90,parts:[
   [2,2,'glass',1],[4,1,'enamel',1.24],[15,0,'enamel',1.3],
   [0,0,'enamel',1.28],[2,3,'enamel',.91]
 ],order:[1,0,3,2,4,1,3,1,0,4,2,0,0,1,4]},
 candy:{name:'Candy shop',theme:'holly',sat:95,parts:[
   [10,0,'enamel',1.2],[9,1,'enamel',1.23],[3,0,'enamel',1.23],
   [2,2,'glass',.83],[13,1,'glass',1.2],[2,0,'enamel',.91]
 ],order:[3,2,0,3,1,5,0,4,2,5,3,0,1,3,2]}
};
function setPart(set,slot,kind){
 const [id,colorSlot,material,factor]=set.parts[slot];
 if(kind===0||kind===3){
   const sphere=id===2,airy=[1,6,7,12].includes(id);
   const finish=airy?(kind===0?'dust':'line'):sphere?material:material==='enamel'&&id!==4?'glass':material;
   const sat=Math.round(set.sat*(sphere?.93:.83));
   return {id,colorSlot,material:finish,factor,sat,lit:finish==='line'?23:airy?18:12,opacity:sphere?96:89}
 }
 return {id,colorSlot,material,factor,sat:set.sat,lit:material==='line'?38:material==='dust'?12:0,opacity:100}
}
function setLayout(key,kind){
 const set=setsByName[key];
 // Pockets of negative space lie under the brighter boughs of the light tree.
 const luminous=[
  [-21,306,27],[27,365,32],[-54,419,26],[76,469,29],[-14,495,32],[-109,535,34],
  [116,583,29],[32,619,37],[-61,638,36],[-148,682,29],[166,707,28],[72,750,30],
  [-91,769,39],[4,812,34],[208,799,34]
 ];
 const anchors=kind===1?pineSet():kind===2?satinSet():luminous.map(([x,y,size])=>({x,y,size,depth:0}));
 if(kind===1&&key==='classic')return anchors;
 const out=[];
 for(const [i,a] of anchors.entries()){
   if(kind===1&&[1,6,7,11,16,19,24,26].includes(i))continue;
   if((key==='moon'||key==='frost')&&[3,8,13,17,20].includes(i))continue;
   const j=out.length,slot=set.order[j%set.order.length];
   const {factor,...part}=setPart(set,slot,kind);
   const size=Math.round(factor*(kind===1?clamp(a.size,36,49):kind===2?min(a.size,45):a.size));
   const angle=part.id===0||part.id===12||part.id===3?(j%2?10:-11):0;
   // Anchor the top of each ornament to the ribbon as the mesh moves.
   const y=kind===2?a.y-(a.id===0?0:a.size*(i%2?.49:.28))+(part.id===0?0:size*.32):a.y;
   const anchor=kind===3?fairyStrands.anchor(a.x,y,size):null;
   const depth=kind===0||kind===3?12+(i*19)%47:a.depth;
   out.push({...a,...part,y,size,angle,depth,...anchor,type:'none',text:''})
 }
 return out
}
const allCharms=()=>S.items.concat(S.spares);
const personal=a=>!a.preset||a.art||a.picture||a.text||a.type!=='none';
function activeSet(){return S.items.find(a=>a.preset)?.preset||S.spares[0]?.preset}
// A fixed reveal order makes thinning reversible. Keep points spread across
// the whole crown, and pick the largest remaining gap at each step.
function spacing(p,used){
 let gap=Infinity;
 for(const a of used)gap=min(gap,Math.hypot(p.x-a.x,p.y-a.y)-.48*(a.size+p.size));
 return gap
}
function takeGap(pool,used,keepFeatures=false){
 let pick=-1,best=-Infinity;
 for(let i=0;i<pool.length;i++){
   const p=pool[i];
   const bonus=keepFeatures?(p.size*.62+(used.some(q=>q.id===p.id)?0:24)):0;
   const gap=spacing(p,used)+bonus;
   if(gap>best){best=gap;pick=i}
 }
 return pick<0?null:pool.splice(pick,1)[0]
}
function extraSlots(kind){
 const slots=[];
 if(kind===2){
   for(let turn=1;turn<6;turn++){
     for(let f=.1;f<=(turn===5?.65:.91);f+=.045)slots.push(silkTree.attachment(turn,f))
   }
 }else{
   for(let y=329;y<=825;y+=26){
     const r=(y-198)*(kind===1?.398:.382);
     for(let x=-r;x<=r;x+=31)slots.push({x,y})
   }
 }
 return slots
}
function prepareSet(key,kept){
 const set=setsByName[key],kind=S.kind;
 const pieces=setLayout(key,kind).filter(p=>spacing(p,kept)>=0);
 const n=pieces.length;
 if(!n)return [];
 const pool=pieces.slice(),used=kept.slice();
 // Keep the signature bow, bell or crystal near the centre even at low density.
 const main=set.parts[1][0];
 const score=p=>Math.hypot(p.x,p.y-535)+(p.id===main?0:140);
 const middle=pool.reduce((a,p)=>score(p)<score(a)?p:a);
 for(let i=0;i<n;i++){
   const p=i===0?pool.splice(pool.indexOf(middle),1)[0]:takeGap(pool,used,true);
   p.densityAt=Math.round(100*(i+.5)/n);used.push(p)
 }
 // Fill gaps above 100% with smaller ornaments on the same branches,
 // ribbon or wires. These are ordinary editable charms once revealed.
 const slots=extraSlots(kind);
 for(let j=0;j<Math.round(.6*n);j++){
   const {factor,...part}=setPart(set,set.order[(j+2)%set.order.length],kind);
   const size=Math.round((kind===1?29:kind===2?27:23)*factor);
   const options=slots.map(p=>{
     const point=kind===3?fairyStrands.anchor(p.x,p.y,size):p;
     return {...point,size,y:point.y+(kind===2&&part.id!==0?size*.32:0)}
   });
   const at=takeGap(options,used);
   if(!at||spacing(at,used)<-2)break;
   const depth=kind===2?0:17+(j*17)%37;
   const extra={...at,...part,depth,angle:part.id===0?(j%2?9:-8):0,type:'none',text:'',
     densityAt:100+Math.round(100*(j+.5)/n)};
   pieces.push(extra);used.push(extra)
 }
 return pieces.map(a=>({...a,uid:++seq,preset:key}))
}
function applyDensity(){
 const set=allCharms().filter(a=>a.preset).sort((a,b)=>a.uid-b.uid);
 const manual=S.items.filter(a=>!a.preset);
 const on=[],off=[];
 for(const a of set)(personal(a)||a.densityAt<=S.charmDensity?on:off).push(a);
 S.items=on.concat(manual);S.spares=off
}
function syncCharmSliders(){
 const enabled=!!activeSet();
 $('#charmDensity').disabled=!enabled;
 for(const key of ['charmDensity','charmScale'])setSlider($('#'+key),S[key]);
 $('#resetCharmControls').disabled=S.charmDensity===100&&S.charmScale===100;
 $('#charmCount').textContent=ui('On your tree')+' · '+S.items.length;
 $('#densityHelp').textContent=ui(enabled?'Density keeps your added charms and surprises in place. Tap any charm to edit it.':'Choose a set to adjust density. Overall size scales every charm.')
}
function changeSet(key){
 if(key===activeSet())return;
 mark();
 const set=setsByName[key];
 const kept=S.items.filter(personal);
 for(const a of kept){
   delete a.preset;delete a.densityAt;
   if(set&&!a.art&&!a.color)a.color=charmAccent(a)||S.tint
 }
 S.items=kept;S.spares=[];
 if(set){
   S.charmTheme=set.theme;S.charmColor='';
   S.items=prepareSet(key,kept).concat(kept);
   applyDensity()
 }else S.charmDensity=100;
 syncUI()
}
function syncSets(){
 const gallery=$('#charmSets');
 if(!gallery.children.length){
   for(const [key,set] of Object.entries(setsByName)){
     const b=makeBtn('#charmSets',set.name,()=>changeSet(key),
       `<canvas width="288" height="156" aria-hidden="true"></canvas>${tick}<span>${set.name}</span>`);
     b.dataset.set=key;
     const colors=charmPalettes[set.theme][1];
     b.style.setProperty('--haze',rgba(colors[0],.17));
   }
   bindLabels(gallery)
 }
 if(gallery.dataset.style!==String(S.kind)){
   gallery.dataset.style=S.kind;
   for(const b of gallery.children){
     stillTile(S.kind+b.dataset.set,b.firstChild,()=>{
     const set=setsByName[b.dataset.set],colors=charmPalettes[set.theme][1];
     const c=b.firstChild.getContext('2d');c.clearRect(0,0,288,156);
     const layout=[[54,79,92],[144,91,125],[234,73,94]];
     for(const [idx,[x,y,d]] of layout.entries()){
       const a=setPart(set,idx,S.kind);
       c.fillStyle='#ffe7b766';c.fillRect(x,0,1.8,y-d*.27);
       drawFit(c,ornamentArt(a,S.tint,colors[a.colorSlot]),x,y,d,d)
     }
     })
   }
 }
 const id=activeSet();
 syncCharmSliders();
 $('#removeSet').disabled=!id;
 for(const b of $$('#charmSets button'))chosen(b,b.dataset.set===id);
 $('#removeSet').onclick=()=>changeSet()
}

