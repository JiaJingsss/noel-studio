// A horizontal revolving gallery. Objects travel with their own support
// on the ring and are depth-sorted together before the selected one lifts.
const starField=(()=>{
 // An undecorated tree still has a ring to explore. These ornaments never
 // enter the saved design and disappear when the user adds their own.
 const sample=pineSet().slice(0,8).map((a,i)=>({...a,uid:-2-i,
   id:[0,2,7,11,2,12,0,2][i],colorSlot:i%4,size:48+6*(i%3),
   material:i%3===1?'glass':'enamel',opacity:92}));
 function camera(w,q){
   const view=layout(w),k=ease(q,0,.97);
   return {dx:view.dx*(1-k),dy:lerp(view.dy,(1-min(1,view.scale))*490,k),scale:lerp(view.scale,min(view.scale,1),k)}
 }
 function memories(s){
   const list=s.items.filter(a=>charmOpacity(a)>0&&(hasGift(a)||a.art));
   if(list.length)return list;
   const text=(s.endLetter?s.letter:'')||s.note||s.title;
   return text.trim()?[{uid:-1,type:'letter',text}]:[]
 }
 function populate(t,s,g,w){
   const q=clamp(g.spread),focus=g.focus||0,cam=orbitCamera(w,t,g);
   const bodies=[],frames=[],cards=memories(s);
   const base=s.base==='gifts'?drawTreeBase.boxes:[];
   const n=max(1,cards.length),step=TAU/n,swirl=sin(q*PI);
   const slots=g.tour?g.turn:g.turn-.164*t;
   const size=clamp(cam.radius*.389,75,169)*clamp(sqrt(13/n),.54,1.1);
   const anchors=new Map();
   for(const [i,a] of cards.entries()){
     const seed=starSet[(i*53+113)%1600];
     const chosen=g.uid===a.uid?focus:0;
     const origin=a.uid===-1?{x:0,y:591,k:1}:charmPosition(a,t,s);
     const phi=slots+i*step+min(step*.06,.045)*sin(3.3*i)+swirl*.48;
     const r=1+.042*sin(i*3.75+t*.15);
     const bob=(seed.v-.47)*14+5*sin(.89*t+seed.a);
     const p=cam.project(phi,r,bob);
     const x=lerp(origin.x,p.x,q),y=lerp(origin.y,p.y,q)-swirl*(31+17*seed.s);
     const px=size*p.k*(.95+.09*seed.v);
     const note=a.type==='text'&&!a.art,photo=IM[a.picture]||IM[a.art];
     anchors.set(a.uid,{phi,p,note,chosen,r,px,origin,bob});
     // A bauble containing a wish stays a bauble until it comes forward.
     if(note&&!chosen)continue;
     const aspect=photo?clamp(photo.width/photo.height,.49,2.24):1.19;
     const zoom=aspect>=1?min(w*(photo ? .90 : .79),photo?960:805,659*aspect):min(w*.955,670);
     const arc=sin(PI*chosen);
     const direction=g.tour?g.direction||1:1;
     const lateral=arc*direction*min(w*.197,184)*(photo?1-.55*chosen*cam.portrait:1);
     const front=cos(phi);
     const f=clamp((front+1)*.5);
     const yaw=.85*sin(phi)*(.94+.06*cos(seed.a+t*.68));
     const dim=1-(focus-chosen)*.67;
     const opacity=(a.art?charmOpacity(a)/100:1)*(.92+.08*f);
     const z=p.z;
     const alpha=ease(q,.12,.67)*lerp(opacity,1,chosen)*dim*(note?ease(chosen,.03,.37):1);
     const pose={
       x:lerp(x,0,chosen)+lateral,
       y:lerp(y,507,chosen)+arc*(g.tour?13:-22),
       size:lerp(lerp(30,note?px*.62:px,q),zoom,chosen),
       yaw:yaw*(1-chosen)+(g.tour?direction*.44*arc:TAU*chosen),
       pitch:lerp(.07-.18*front,0,chosen),roll:lerp(.044*sin(t*.53+seed.a),.011*sin(t*.67),chosen),
       focus:chosen,alpha,z
     };
     frames.push({a,pose,z})
   }
   const empty=!s.items.length,items=empty?sample:s.items;
   for(let j=0;j<items.length+base.length;j++){
     const box=j-items.length,gift=box>=0,a=gift?null:items[j];
     if(!gift&&(!charmOpacity(a)||(a.art&&q>.55)))continue;
     const anchor=a&&anchors.get(a.uid),note=anchor?.note;
     const raw=starSet[(357+j*71)%1600];
     const from=gift?{x:base[box][0],y:base[box][1]-base[box][4]*.5,z:60,k:1}:
       empty?{x:a.x,y:a.y,k:.1}:anchor?.origin||charmPosition(a,t,s);
     const phi=anchor?anchor.phi:slots+(j+(empty?.5:0))*TAU/(items.length+base.length);
     const front=cos(phi);
     const along=anchor&&!note;
     // The ornaments travel on a separate ring at varying elevations.
     // Near ones hang below the pictures, far ones rise above the far edge.
     const h=along?size*(1.23*front+.18*sin(j*2.36+t*.56)):(gift?73:0);
     const d=gift?.84:note?size*.56/a.size:
       clamp(a.size*charmScale(s),size*.31,size*.5)/a.size;
     const p=note?anchor.p:cam.project(phi+(along?.06*sin(j*3.7):0),along?1.145:gift?.72:1,h,along?d*a.size*.66:0);
     const k=lerp(from.k,d*p.k,q);
     const pos={x:lerp(from.x,p.x,q),y:lerp(from.y,p.y,q)-swirl*(note?34:48+38*raw.v),
       k,z:lerp(from.z??0,p.z,q),yaw:lerp(from.yaw||0,.45*sin(phi),q)};
     const alpha=(gift?ease(q,0,.4):empty?ease(q,.18,.78):a.art?1-ease(q,.04,.5):1)*
       (1-.24*q*(1-front)*.5)*(anchor?.chosen?1-ease(anchor.chosen,.03,.5):1-.18*focus);
     // Keep the decorative satellites behind their photographs as paths cross.
     const z=along?pos.z-3*q*cam.radius:pos.z;
     bodies.push({a,box,pos,alpha,roll:q*.195*sin(phi+t*.55+raw.a),j,extra:gift||empty,z})
   }
   const held=frames.find(f=>f.pose.focus>0);
   const stack=[...frames.filter(x=>x!==held),...bodies].sort((a,b)=>a.z-b.z);
   return {bodies,frames,held,stack,cam}
 }
 function paintCharm(c,t,s,g,body){
   const {a,box,pos,alpha,roll}=body;
   c.save();c.globalAlpha*=alpha;
   c.translate(pos.x,pos.y);c.rotate(roll);
   if(box>=0){
     c.scale(pos.k,pos.k);
     drawTreeBase.fly(c,s,box,g.spread*.84*sin(box+g.turn+.64*t))
   }else{
     const d=a.size*pos.k;
     if(!a.art&&g.spread>.015){
       light(c,0,0,d*.99,charmAccent(a,s)||s.tint,.22*g.spread);
       const blink=(.5+.5*sin(t*2.27+body.j*4.67))**7;
       if(blink>.7)flare(c,-d*.24,-d*.29,d*.205,'#fff6da',blink*g.spread)
     }
     c.translate(-pos.x,-pos.y);drawCharm(c,t,s,g.spread>.3?{...a,type:'none'}:a,pos,1)
   }
   c.restore()
 }
 function foreground(c,t,s,w,held){
   const a=held.a,p=held.pose,k=p.focus;
   const {x,y,size}=p;
   c.save();
   // A local pool of midnight behind the print keeps the stars and the
   // outside ring of ornaments visible at full magnification.
   light(c,x,y,size*1.01,'#0c061a',.61*k);
   light(c,x,y,size*.93,s.tint,.18*k);
   memoryFrame(c,s,a,p);
   if(a.uid!==-1&&!a.art&&k>.06){
     const img=IM[a.picture];
     const ratio=img?clamp(img.width/img.height,.49,2.24):1.19;
     const extra=img&&a.text?clamp(.13+a.text.length*.004+.06*(a.text.split('\n').length-1),.22,.74)*sqrt(ratio):0;
     const h=size*min(1,(1+extra)/ratio);
     const d=clamp(size*.168,52,106);
     const pos={x:x+sin(p.roll)*h*.5,y:y-h*.5-.33*d,k:d/a.size,yaw:.27*sin(t*1.37)};
     c.globalAlpha*=ease(k,.06,.68);
     light(c,pos.x,pos.y,d,'#ffda94',.45);
     drawCharm(c,t,s,{...a,type:'none'},pos,1);
     flare(c,pos.x-d*.28,pos.y-d*.17,7+4*sin(t*3),'#fff6d7',.95)
   }
   c.restore()
 }
 function layer(c,t,s,g,w,batch,near){
   c.save();
   constellation(c,t,s,g,w,near,batch.cam);
   for(const entry of batch.stack){
     if((entry.z>=0)!==near)continue;
     if(entry.pose)memoryFrame(c,s,entry.a,entry.pose);
     else if(entry.alpha>.002)paintCharm(c,t,s,g,entry)
   }
   c.restore()
 }
 function nearest(s,g,t,w,x,y,loose){
   const cam=camera(w,g.spread);
   const px=((x-.5)*w-cam.dx)/cam.scale,py=(y*1000-cam.dy)/cam.scale;
   let best=Infinity,id=null;
   const batch=populate(t,s,g,w/cam.scale);
   for(let i=batch.stack.length-1;i>=0;i--){
     const entry=batch.stack[i],a=entry.a,p=entry.pose||entry.pos;
     if(!entry.pose&&(entry.extra||!hasGift(a)))continue;
     const d=Math.hypot(px-p.x,py-p.y),r=entry.pose?entry.pose.size*.61:max(22,a.size*p.k*.56);
     if(d<=r&&(!loose||d<r*.65))return a.uid;
     if(loose&&d<best&&d<max(r,115)){id=a.uid;best=d}
   }
   return id
 }
 return {camera,memories,populate,layer,foreground,nearest}
})();

