Object.assign(paths,{
auroraPen:'<path d="M2 16q2-12 10-9t10-4" stroke="#86ffed"/><path d="M2 18q3-11 10-8t10-3" stroke="#bfb5ff"/><path d="M2 20q4-10 10-7t10-2" stroke="#ffa7d0"/>',
lightRing:'<ellipse cx="12" cy="13.5" rx="10.3" ry="5.2" transform="rotate(-24 12 13.5)"/><path d="M8 2v6M5 5h6m6 10v6m-3-3h6"/>',
notes:'<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="5.8" cy="18.3" rx="3.2" ry="2.5"/><ellipse cx="17.8" cy="16.3" rx="3.2" ry="2.5"/>',
intro:'<rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="m10 8.5 5.5 3.5-5.5 3.5z" fill="currentColor" stroke-width="1.1"/>',
tree:'<path d="m12 2-6 8h3l-5 6h3l-4 4h18l-4-4h3l-5-6h3ZM12 20v2"/>',
gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8Q4 9 5 5T12 8Q20 9 19 5T12 8Z"/>',
mail:'<rect x="2.4" y="4.2" width="19.2" height="15.6" rx="2.4"/><path d="m3 6 9 7 9-7"/>',
film:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-4v12l-6-4Z"/>',
play:'<path d="m7 4 13 8-13 8Z" fill="currentColor"/>',pause:'<path d="M8 5v14m8-14v14" stroke-width="3.4"/>',
noise:'<path d="M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8M19 5q7 7 0 14"/>',
mute:'<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
hand:'<path d="M6 11V5a1.6 1.6 0 0 1 3.2 0v5-7a1.6 1.6 0 0 1 3.2 0v7-6a1.6 1.6 0 0 1 3.2 0v7-4a1.7 1.7 0 0 1 3.4 0v8q0 7-6 7H11q-3 0-5-3l-4-7q-.5-2.5 2-2l2 3Z"/>',
point:'<path d="M8 13V4a2 2 0 1 1 4 0v6l6 1.7a3 3 0 0 1 2 3l-2 6H9l-6-7a1.8 1.8 0 0 1 2.4-2.6L8 13Z"/>',
shine:'<path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5"/>',
box:'<path d="M4 9V4h5M15 4h5v5M4 15v5h5m6 0h5v-5"/>',
spin:'<path d="M3 19c6.5 5 22 1 16-3L6 10c-3-2 9-5 9-3 0 1-3 2-5 2M4 13c-7 8 21 4 17 0-1-1-3-1-5-1M12 1v3"/>',
plus:'<path d="M12 4v16M4 12h16"/>',
minus:'<path d="M4 12h16"/>',
back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
link:'<path d="M8 12a5 5 0 0 1 8 0m-6-4 4-4a5 5 0 1 1 7 7l-4 4m-3 1-4 4a5 5 0 1 1-7-7l4-4"/>',
stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
heart:'<path d="M12 21 3.5 12Q0 7 5 4q4-2 7 2 3-4 7-2 5 3 1.5 8Z"/>',
cut:'<path d="M4 4h2m3 0h6m3 0h2v3m0 4v3m0 4v2h-2m-4 0h-3m-4 0H4v-2m0-4v-3M4 8V5M16 8l-8 8m0-8 8 8"/>',
more:'<path d="m6 9 6 6 6-6"/>'
});
function putIcons(root=document){root.querySelectorAll('[data-ic]').forEach(el=>{if(!el.querySelector(':scope>.ic'))el.insertAdjacentHTML('afterbegin',icon(el.dataset.ic))})}
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=t=>(t=clamp(t),t*t*(3-2*t)),ease=(t,a,b)=>sm((t-a)/(b-a)),TAU=Math.PI*2;
const {sin,cos,pow,sqrt,abs,min,max,PI,exp,floor}=Math;
function random(seed){return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}}
function buf(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
function imgOf(src){return new Promise((ok,fail)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=()=>fail(Error('Try another JPG or PNG file.'));im.src=src})}
const picker=['#ffabce','#ffbe69','#4bab89','#8dd6ff','#be9bff','#ff6473','#fff6e6'];
const fonts=['Vibes','Caveat','Georgia','"Trebuchet MS"'];
const zhFaces={Marker:'LXGW Marker',Cang:'Long Cang',Happy:'ZCOOL KuaiLe',Butter:'QingKe HuangYou',Mang:'Zhi Mang Xing',Shan:'Ma Shan Zheng'};
const zhFallback='Marker,"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
function cardFace(s){
 const face=Object.hasOwn(zhFaces,s.zhFont)?s.zhFont:'Marker';
 return [fonts[s.font]||fonts[0],face==='Marker'?'':face,zhFallback].filter(Boolean).join(',')
}
const decoNames=['Bow', 'Star', 'Bauble', 'Candy cane', 'Bells', 'Moon', 'Shooting star', 'Snowflake', 'Pine', 'Present', 'Stocking', 'Heart', 'Butterfly', 'Snowman', 'Letter', 'Wreath'];
const KINDS=['Stardust','Evergreen','Satin ribbon','Fairy lights'];
const HEX=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hexCol=rgb=>'#'+rgb.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
const mix=(h,to,f)=>hexCol(HEX(h).map((v,i)=>lerp(v,HEX(to)[i],f)));
const rgba=(h,a)=>'rgba('+HEX(h).join(',')+','+clamp(a)+')';
let EDIT=!document.body.classList.contains('reader'),IM={},stick=[],seq=0;
const winterPine={kind:1,tint:picker[2],top:'none',band:'stream',beam:'#ffab44',bg:2,charmTheme:'ruby'};
// Positions are in the neutral view. The camera projects all editable anchors each frame.
function pineSet(){
 const positions=[
  [-20,311,58,3,31,0,-11], [32,333,32,0,53], [-52,409,40,1,27],
  [34,438,45,0,22], [89,473,33,2,58], [-66,492,62,3,29,0,12],
  [-6,382,32,2,19], [-104,464,29,0,57], [-16,525,39,2,39],
  [116,547,40,1,43], [-132,543,38,0,37], [62,520,33,3,61],
  [28,579,75,0,24,0,-8], [-76,581,45,0,25], [161,604,36,0,58],
  [-154,638,39,1,35,4,-7], [-22,654,42,1,40], [109,633,44,2,28],
  [-96,686,50,3,16], [47,704,49,0,45], [-199,704,40,2,48],
  [179,701,71,3,46,0,12], [-154,764,77,0,33,0,-13], [110,759,49,1,21,4,9],
  [-20,755,42,2,24], [-228,786,46,0,37], [230,783,41,2,53],
  [177,817,53,0,20], [34,820,49,3,31], [-92,817,46,1,35]
 ];
 return positions.map(([x,y,size,colorSlot,depth,id=2,angle=0],i)=>{
   return {uid:i+1,id,x,y,size,colorSlot,angle,depth,sat:96,lit:0,opacity:100,material:'enamel',type:'none',text:''}
 })
}
const siteMusic=EDIT&&$('#songs').dataset.featured==='on';
const fresh=()=>({
 song:siteMusic?'yuanYuChou':'box',volume:80,charmColor:'',...winterPine,topColor:'',topMaterial:'',silkColor:'#cf2438',particleTrack:'single',
 spin:45,amount:82,snow:48,spark:78,bandPower:74,silkWidth:100,drape:68,opening:'gift',box:'auto',introRate:1,introMagic:70,
 treeReveal:'classic',fireworks:'off',base:'auto',baseSize:100,
 title:'Merry Christmas',note:'',font:0,zhFont:'Marker',ink:'',fontSize:100,recipient:'Dear friend,',letter:'My favorite part of this year?\nAll the little moments I got\nto spend with you.',signed:'With love',music:true,autoShow:true,endLetter:true,
 items:[],spares:[],charmDensity:100,charmScale:100,starSequence:true,starDust:100
});
let S=EDIT?fresh():JSON.parse($('#design').textContent);
let canvas=$('#view'),ctrl='auto',selected=0,playing=true,track=null,soundOn=false,phase=9,opening=false,openTime=0,panel='tree',overlay=null,gesture=null,busy=false,live=null,booted=false,previewing=!EDIT;
const choose=id=>S.items.find(a=>a.uid===id);
const charmScale=s=>(s.charmScale??100)/100;
const hasGift=a=>!!a&&((a.type==='text'&&a.text.trim())||(['photo','gift'].includes(a.type)&&a.picture));
const pickMedia=(a,s=S)=>ornamentArt(a,s.tint,charmAccent(a,s));
function makeSprite(n){
 let im=IM.stickers,w=im.width/4,h=im.height/4,s=buf(312,312);
 s.getContext('2d').drawImage(im,(n%4)*w+2,floor(n/4)*h+2,w-4,h-4,0,0,312,312);return s
}
async function readyArt(){
 const faces=EDIT?['Marker']:$$('style[data-zh-face]').map(el=>el.dataset.zhFace);
 await Promise.all([
   ...Object.entries(ASSETS).map(async ([k,v])=>{IM[k]=await imgOf(v)}),
   ...['Vibes','Caveat',...faces].map(font=>document.fonts.load('50px '+font,'Noël 圣诞快乐').catch(()=>[]))
 ]);
 stick=Array.from({length:16},(_,i)=>makeSprite(i));seq=max(0,...S.items.map(a=>a.uid));
}
let toastId;
function tip(t,delay=3000){
 let box=$('#toast');box.hidden=false;box.dataset.message=t;box.textContent=ui(t);
 clearTimeout(toastId);toastId=setTimeout(()=>box.hidden=true,delay);
}
function chosen(el,x){el.setAttribute('aria-pressed',!!x)}
function closeModal(d){if(d.open)d.close()}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),90000)
}
function drawFit(c,im,x,y,w,h){
 if(!im)return;
 let s=min(w/im.width,h/im.height);
 const quality=c.imageSmoothingQuality;
 c.imageSmoothingQuality='high';
 c.drawImage(im,x-im.width*s/2,y-im.height*s/2,im.width*s,im.height*s);
 c.imageSmoothingQuality=quality
}
function setFont(c,n,f){c.font=n+'px '+(typeof f==='string'?f:fonts[f]+','+zhFallback)}
function textFit(c,text,x,y,size,w,font,col,align='center',height=size*1.4){
 if(!text)return;
 c.save();c.textBaseline='alphabetic';c.textAlign=align;setFont(c,size,font);
 let m=c.measureText(text);
 const z=min(1,w/max(m.width,m.actualBoundingBoxRight+m.actualBoundingBoxLeft,1),height/max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));
 if(z<1){setFont(c,size*z,font);m=c.measureText(text)}
 c.fillStyle=col;c.fillText(text,x+(align==='center'?(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2:0),y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2,w);c.restore();
}
function multi(c,text,x,y,maxW,maxH,size,font,color,align='center'){
 if(!text)return;
 c.save();let ls=[],lh;
 const split=t=>{let out=[];for(let line of t.split('\n')){let s='';const a=Array.from(line);for(let i=0;i<a.length;i++){let next=a[i+1]||'',add=a[i]+(/^[。！？、，：,.!?]$/.test(next)?next:'');if(s&&c.measureText(s+add).width>maxW){out.push(s);s=''}s+=a[i]}out.push(s)}return out};
 let msg=text.trim().replace(/\n{3,}/g,'\n\n');if(msg.split('\n').length>14)msg=msg.replace(/\n/g,' ');
 do{setFont(c,size,font);lh=size*1.48;ls=split(msg);if(ls.length*lh<=maxH||size<=6)break;size--}while(true);
 c.fillStyle=color;c.textBaseline='middle';c.textAlign=align;
 ls.forEach((s,i)=>c.fillText(s,x,y+(i-(ls.length-1)/2)*lh,maxW));c.restore()
}
function softRect(c,x,y,w,h,r,fill,stroke){
 c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.stroke()}
}

