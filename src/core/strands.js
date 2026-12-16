// A light canopy hung from a different set of tie points at each height.
// The wires and bulbs share arc-length coordinates, even as the canopy turns.
const fairyStrands=(()=>{
 const rnd=random(931784),wires=[],bulbs=[];
 const vertex=(a,r,y)=>({a,r,y,x:r*sin(a),z:r*cos(a)});
 function cable(style,at,spacing){
   const path=[],lengths=[0];
   for(let i=0;i<=48;i++){
     const p=at(i/48),prev=path[i-1];
     if(i)lengths.push(lengths[i-1]+Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z));
     path.push(p)
   }
   const len=lengths[48],n=max(2,Math.round(len/spacing)),points=[];
   let index=1;
   for(let j=0;j<=n*2;j++){
     const lightPoint=j%2===1;
     const dist=len*(j+(lightPoint?(rnd()-.5)*.38:0))/(n*2);
     while(index<48&&lengths[index]<dist)index++;
     const p=path[index-1],q=path[index],f=(dist-lengths[index-1])/(lengths[index]-lengths[index-1]);
     const x=lerp(p.x,q.x,f),z=lerp(p.z,q.z,f),y=lerp(p.y,q.y,f);
     const pt={x,y,z,inv:1/max(9,Math.hypot(x,z)),style};
     points.push(pt);
     if(lightPoint){
       const hero=style===0&&rnd()<.10;
       const size=(hero?3.48:1.42+1.24*rnd())*(style===0?1:style===1?.82:.65);
       const drop=style===0&&y>320&&rnd()<.096;
       bulbs.push(Object.assign(pt,{size:size*(.74+.26*clamp((y-227)/415)),
         rank:rnd(),phase:rnd()*TAU,rate:1.32+rnd()*1.71,
         warm:rnd()<(hero?.29:.067),hero,drop:drop?6+14*rnd():0}))
     }
   }
   wires.push({style,points})
 }
 let previous=[vertex(0,0,211)];
 for(let layer=0;layer<=8;layer++){
   const f=layer/8,r=12+252*f**1.28,y=233+537*f**1.32,count=4+floor(f*5);
   const ring=[],offset=.31+layer*.36+.21*sin(2.4*layer);
   for(let j=0;j<count;j++){
     const a=offset+TAU*(j+(rnd()-.5)*.2)/count;
     ring.push(vertex(a,r*(.958+.074*rnd()),y+(5+12*f)*(rnd()-.5+sin(a+layer)*.61)))
   }
   for(let j=0;j<count;j++){
     const end=ring[j],next=ring[(j+1)%count];
     // A slender winding lead descends to each junction. Its tip flares
     // outward so the silhouette has small ledges instead of straight sides.
     const start=previous.reduce((p,q)=>cos(end.a-p.a)>cos(end.a-q.a)?p:q);
     const twist=start.r?Math.atan2(sin(end.a-start.a),cos(end.a-start.a)):0;
     const curve=(.06+.12*rnd())*(layer%2?-1:1);
     cable(1,u=>{
       const sweep=sin(PI*u),a=end.a-twist*(1-u)+sweep*curve;
       const r=lerp(start.r,end.r,u**1.78);
       return vertex(a,r,lerp(start.y,end.y,u)+sweep*(4+6*f))
     },12.7+2*rnd());
     // Each span hangs under its own weight. Vary both the sag and how far
     // the supporting bough holds the wire away from the central axis.
     const sag=(9+38*f)*(.77+.47*rnd()),span=next.a-end.a+(j===count-1?TAU:0);
     const reach=2+f*(5+7*rnd()),skew=(rnd()-.5)*.41;
     function festoon(fall,offset){
       return u=>{
         const d=4*u*(1-u),a=end.a+span*u;
         const x=lerp(end.x,next.x,u)+sin(a)*d*(reach+offset);
         const z=lerp(end.z,next.z,u)+cos(a)*d*(reach+offset);
         const y=lerp(end.y,next.y,u)+fall*d*(1+skew*(.5-u));
         return {x,y,z}
       }
     }
     if(layer>0)cable(0,festoon(sag,0),9.3+2.2*rnd());
     if(layer>2&&rnd()<.42)cable(2,festoon(sag*.52,-7),8.8+1.8*rnd())
   }
   previous=ring
 }
 wires.sort((a,b)=>a.style-b.style);
 // A bulb and every object tied to it sample the exact same 3D point.
 function projector(t,s){
   const turn=s?luminousTurn(t,s):0,sn=sin(turn),cs=cos(turn),clock=s?t*s.spin*.011:0;
   const flutter=sin(clock)*2.6,drift=s?cos(clock*.76)*1.25:0;
   function project(p){
     const z=p.z*cs-p.x*sn;
     p.px=p.x*cs+p.z*sn+flutter*(p.y-210)*.0017;
     p.py=p.y+z*.13+drift*p.x*.004;
     p.pz=z;p.depth=z*(p.inv??1)
   }
   return {turn,clock,project}
 }
 // Each bulb is also a vertex of its wire. Project once for both halves,
 // hit testing and all the photo cutouts in this frame.
 let lastPhase,lastYaw,projection;
 function projectWires(t,s){
   const phase=s?t*s.spin:null;
   if(phase!==lastPhase||s?.lensYaw!==lastYaw){
     projection=projector(t,s);
     for(const w of wires)for(const p of w.points)projection.project(p);
     lastPhase=phase;lastYaw=s?.lensYaw
   }
   return projection.clock
 }
 // Signed distance to a tilted photo varies linearly along a wire segment.
 // Clip at the crossing, then ease the light in as the wire clears the paper.
 function frontWire(c,box,x0,y0,z0,x1,y1,z1,width,alpha,wire,pearl){
   if(max(x0,x1)<box.left-1||min(x0,x1)>box.right+1||max(y0,y1)<box.top-1||min(y0,y1)>box.bottom+1)return;
   const d=z0-box.depthAt(x0,y0),e=z1-box.depthAt(x1,y1);
   if(d<=0&&e<=0)return;
   if(d<=0||e<=0){
     const k=d/(d-e),ix=lerp(x0,x1,k),iy=lerp(y0,y1,k);
     if(d<=0){x0=ix;y0=iy}else{x1=ix;y1=iy}
   }
   const gap=(max(0,d)+max(0,e))*.5;
   c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);
   c.strokeStyle=wire;c.lineWidth=width;c.globalAlpha=alpha*.36*ease(gap,0,7);c.stroke();
   if(gap>4){
     c.strokeStyle=pearl;c.lineWidth=width*.54;c.globalAlpha=alpha*.25*ease(gap,4,14);c.stroke()
   }
 }
 function render(c,t,s,backHalf,small,box){
   const h=s.tint,pearl=mix(h,'#ffffff',.76),wire=mix(h,'#fff6e8',.28);
   const clock=projectWires(t,s);
   const flash=s.spark/100,density=clamp(s.amount/100),alpha=c.globalAlpha;
   c.save();c.globalCompositeOperation=box?'source-over':'lighter';
   c.strokeStyle=wire;c.lineCap=box?'butt':'round';c.lineJoin='round';
   // Split wires at the view plane so a charm can hang between both halves.
   for(let style=0;style<3;style++){
     const width=(style===0?1.16:.87)*(small?1.3:1),strength=alpha*(style===0?1:.65);
     c.beginPath();
     for(const w of wires){
       if(w.style!==style)continue;
       let prev;
       for(const p of w.points){
         if(s.riseLine!=null&&p.py<s.riseLine-10){prev=null;continue}
         if(box){
           if(prev)frontWire(c,box,prev.px,prev.py,prev.pz,p.px,p.py,p.pz,width,strength,wire,pearl);
           prev=p;continue
         }
         const visible=(p.depth<0)===backHalf;
         if(!prev){if(visible)c.moveTo(p.px,p.py)}
         else if((prev.depth<0)!==(p.depth<0)){
           const f=prev.depth/(prev.depth-p.depth);
           const x=lerp(prev.px,p.px,f),y=lerp(prev.py,p.py,f);
           if(visible)c.moveTo(x,y);else c.lineTo(x,y)
         }
         if(visible&&prev)c.lineTo(p.px,p.py);
         prev=p
       }
     }
     if(box)continue;
     c.lineWidth=width;
     c.globalAlpha=strength*(backHalf?.125:.37);
     c.stroke()
   }
   for(const b of bulbs){
     const x=b.px,y=b.py;
     if(box){
       const margin=b.hero?40:18;
       if(x<box.left-margin||x>box.right+margin||y<box.top-margin-b.drop||y>box.bottom+margin)continue
     }else if((b.depth<0)!==backHalf)continue;
     const front=box ? .78*ease(b.pz-box.depthAt(x,y),0,8) : 1;
     if(!front&&!b.drop)continue;
     const lit=s.riseLine==null?1:ease(y-s.riseLine+14*cos(b.phase),-53,38);
     const seen=lit*(b.hero?1:ease(.37+.73*density-b.rank,0,.11));
     if(!seen)continue;
     const flicker=.5+.5*cos(t*b.rate+b.phase);
     const v=clamp(.54+.45*b.depth,.16,1);
     const power=alpha*seen*(.22+.78*v)*(1-flash*.48*(1-flicker))*(b.style===0?1:b.style===1?.71:.64);
     const color=b.warm?'#ffbb69':h;
     const core=b.warm?'#fff4dc':pearl;
     const r=b.size*(.72+.37*v)*(small?1.25:1);
     if(front){
       c.globalAlpha=power*front;
       light(c,x,y,r*5.9,color,.73);
       if(b.hero)light(c,x,y,r*10.4,color,.26);
       point(c,x,y,r,b.hero?core:color);
       if(!small)point(c,x,y,r*.58,core)
     }
     if(b.drop){
       const x1=x+sin(clock+b.phase)*b.drop*.085,y1=y+b.drop;
       if(box)frontWire(c,box,x,y,b.pz,x1,y1,b.pz,.87,power,wire,pearl);
       else{c.globalAlpha=power*.65;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()}
       const tip=box ? .78*ease(b.pz-box.depthAt(x1,y1),0,8) : 1;
       if(tip){c.globalAlpha=power*tip;light(c,x1,y1,11,color,.64);point(c,x1,y1,1.65,core)}
       c.globalAlpha=power*front
     }
     if(front&&b.hero&&!small)flare(c,x,y,5+10*flicker,color,flash*flicker**4)
   }
   c.restore()
 }
 render.foreground=(c,t,s,box)=>render(c,t,s,false,false,box);
 // Presets use neutral coordinates. For a live placement, compare projected
 // bulbs with the pointer but return the same neutral anchor format.
 render.anchor=(x,y,size,t,s)=>{
   projectWires(t,s);
   let hit,best=Infinity;
   for(const p of bulbs){
     if(p.z<0||p.style!==0||p.rank>.84)continue;
     if(p.pz<0)continue;
     const py=p.py+size*.59*(s?charmScale(s):1);
     const d=(p.px-x)**2+(py-y)**2;
     if(d<best){best=d;hit={x:p.x,y:p.y+.13*p.z+size*.59,wireX:p.x,wireY:p.y,wireZ:p.z}}
   }
   return hit
 };
 render.position=(a,t,s)=>{
   const {project,turn}=projector(t,s);
   const p={x:a.wireX??a.x,y:a.wireY??(a.y-.13*a.wireZ-.59*a.size),z:a.wireZ};
   project(p);
   // Preserve the user's offset when a photo has been dragged off the wire.
   return {x:a.x+p.px-p.x,y:a.y+p.py-p.y-.13*p.z,z:p.pz,
     k:1+(p.pz-p.z)*.0007-.0009*(a.depth??0),yaw:turn+.5*Math.atan2(p.x,p.y-151)}
 };
 return render
})();

