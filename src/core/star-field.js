// Tree-local position, screen position and hit testing share the same camera.
const starField=(()=>{
 function camera(w,q){
   const view=layout(w),k=ease(q,0,.91);
   return {dx:view.dx*(1-k),dy:lerp(view.dy,(1-min(1,view.scale))*490,k),scale:lerp(view.scale,min(view.scale,1),k)}
 }
 function memories(s){
   const list=s.items.filter(a=>charmOpacity(a)>0&&(hasGift(a)||a.art));
   if(list.length)return list;
   const text=(s.endLetter?s.letter:'')||s.note||s.title;
   return text.trim()?[{uid:-1,type:'letter',text}]:[]
 }
 function framePos(a,i,n,t,s,g,w){
   const q=g.spread,focus=g.uid===a.uid?g.focus:0;
   const seed=starSet[i%1600],theta=i*TAU/n+.83+t*.125+g.turn;
   const z=cos(theta),r=min(w*.348,535),scale=clamp(w/960,.72,1.14);
   const origin=a.uid===-1?{x:0,y:591}:charmPosition(a,t,s);
   const ox=sin(theta)*r,oy=506+z*(236+g.tilt*64)+21*sin(seed.a+t*.82);
   const size=(94+z*11)*scale;
   const x=lerp(origin.x,ox,q),y=lerp(origin.y,oy,q);
   const zoom=min(542,w*.76);
   const yaw=.46*sin(theta+.8)+.094*cos(t*1.46+i);
   return {x:lerp(x,0,focus)+sin(PI*focus)*34*sin(theta),
     y:lerp(y,487,focus)-sin(PI*focus)*49,
     size:lerp(lerp(44,size,q),zoom,focus),
     yaw:lerp(yaw,TAU+.047*sin(t*.81),focus),pitch:lerp(.11*cos(theta),.028,focus),
     roll:lerp(.12*sin(theta+t*.42),-.028,focus),
     focus,alpha:ease(q,.08,.51)*lerp(.91+.09*z,1,focus)*(a.uid===-1?1:charmOpacity(a)/100),z:z*180}
 }
 function populate(t,s,g,w){
   const q=g.spread,bodies=[],cards=memories(s),base=s.base==='gifts'?drawTreeBase.boxes:[];
   const reach=min(715,w*.428);
   for(let j=0;j<s.items.length+base.length;j++){
     const box=j-s.items.length,a=s.items[j],gift=box>=0;
     if(!gift&&(!charmOpacity(a)||(a.art&&q>.55)))continue;
     const b=starSet[(407+j*31)%1600];
     const from=gift?{x:base[box][0],y:base[box][1]-base[box][4]*.5,z:60,k:1}:charmPosition(a,t,s);
     const angle=j*2.39996+.36*b.a+g.turn+t*(.127+b.s*.046);
     const y0=522+(b.y-.5)*525,rad=(.69+.31*b.x)*sqrt(1-((y0-510)/421)**2);
     const depth=cos(angle)*rad,z=depth*min(430,reach),turn=sin(angle);
     const x0=turn*rad*reach*(1+.106*depth);
     const yy=max(278-abs(x0)*.53,y0+z*(.11+g.tilt*.24)+14*sin(t+b.a));
     const arc=sin(q*PI);
     const x=lerp(from.x,x0,q)+turn*arc*47,y=lerp(from.y,yy,q)-arc*(41+68*b.v);
     const k=lerp(from.k,(.84+.28*depth)*clamp(w/950,.7,1.16),q);
     const alpha=gift?ease(q,0,.26):a.art?1-ease(q,.03,.51):1;
     const pos={x,y,k,z:lerp(from.z??0,z,q),yaw:lerp(from.yaw||0,.54*turn,q)};
     bodies.push({a,box,pos,alpha:alpha*(1-.24*q*(1-depth)),roll:q*.39*sin(angle*1.26+b.a),j})
   }
   bodies.sort((a,b)=>a.pos.z-b.pos.z);
   const frames=cards.map((a,i)=>({a,pose:framePos(a,i,cards.length,t,s,g,w)}));
   frames.sort((a,b)=>a.pose.z-b.pose.z);
   return {bodies,frames}
 }
 function layer(c,t,s,g,w,batch,near){
   c.save();
   constellation(c,t,s,g,w,near);
   for(const {a,box,pos,alpha,roll} of batch.bodies){
     if((pos.z>=0)!==near||alpha<.002)continue;
     c.save();c.globalAlpha=alpha;
     if(box>=0){
       c.translate(pos.x,pos.y);c.rotate(roll);c.scale(pos.k,pos.k);
       drawTreeBase.fly(c,s,box,g.spread*.84*sin(box+g.turn+.64*t))
     }else{
       c.translate(pos.x,pos.y);c.rotate(roll);c.translate(-pos.x,-pos.y);
       drawCharm(c,t,s,a,pos,1)
     }
     c.restore()
   }
   if(near){
     let held;
     for(const f of batch.frames){
       if(f.pose.focus>0){held=f;continue}
       memoryFrame(c,s,f.a,f.pose)
     }
     if(held){
       c.fillStyle=rgba('#070617',held.pose.focus*.41);c.fillRect(-w/2,-210,w,1480);
       memoryFrame(c,s,held.a,held.pose)
     }
   }
   c.restore()
 }
 // x and y are relative to the view, even when the editor is letterboxed.
 function nearest(s,g,t,w,x,y,loose){
   const cam=camera(w,g.spread);
   const px=((x-.5)*w-cam.dx)/cam.scale,py=(y*1000-cam.dy)/cam.scale;
   let minDist=Infinity,id=null;
   const cards=memories(s);
   cards.forEach((a,i)=>{
     const p=framePos(a,i,cards.length,t,s,g,w/cam.scale);
     const d=Math.hypot(px-p.x,py-p.y);
     if(d<minDist&&d<(loose?max(p.size,145):p.size*.72)){id=a.uid;minDist=d}
   });
   return id
 }
 return {camera,memories,populate,layer,nearest}
})();

