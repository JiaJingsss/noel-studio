// A branch is a fan of shoots rooted at fixed 3D coordinates. The camera
// swings along a short arc so the gifts stay on the accessible side of the tree.
const pinePitch=.147;
function pineAngle(t,s){return .36*sin(t*s.spin*.0056)+(s.lensYaw||0)}
// Continue the profile with a tangent near the edge for a stable inverse
// when dragging an ornament through the silhouette.
function crownEdge(x,r){
 const off=abs(x)/r;
 return off<.866?sqrt(1-off*off):max(.02,.5-1.72*(off-.866))
}
function pinePosition(a,t,s=S){
 if(lightTree(s))return luminousPosition(a,t,s);
 if(s.kind!==1)return {x:a.x,y:a.y,z:480,k:1};
 const theta=pineAngle(t,s),cs=cos(theta),sn=sin(theta);
 const r=clamp(12+.424*(a.y-216),20,276);
 // Recover the near surface of the inclined cone from a neutral-view anchor.
 const z=r*(crownEdge(a.x,r)-.059)+(.30-(a.depth??0)/100)*(53+.27*r);
 const nz=z*cs-a.x*sn;
 return {x:a.x*cs+z*sn,y:a.y+(nz-z)*pinePitch,z:nz,k:1+(nz-z)*.00062,
   yaw:clamp(theta+.85*Math.atan2(a.x,a.y-170),-.84,.84)}
}
function placeOnPine(a,x,y,t,snap=false){
 delete a.ribbon;delete a.wireX;delete a.wireY;delete a.wireZ;
 if(S.kind===2){
   const hang=a.id===0?0:a.size*.32;
   const tie=silkTree.nearest(x,y-hang*charmScale(S),t,S);
   a.ribbon=tie.ribbon;
   if(snap){a.x=tie.x;a.y=tie.y+hang;return}
 }else if(S.kind===3){
   const tie=fairyStrands.anchor(x,y,a.size,t,S);
   a.wireX=tie.wireX;a.wireY=tie.wireY;a.wireZ=tie.wireZ;
   if(snap){a.x=tie.x;a.y=tie.y;return}
 }
 // Keep the user's drop point while inheriting the movement of that tie.
 a.x=x;a.y=y;
 for(let n=0;n<18;n++){
   const p=charmPosition(a,t);a.x+=x-p.x;a.y+=y-p.y;
   if(abs(x-p.x)+abs(y-p.y)<.02)break
 }
}
const pineBoughs=(()=>{
 const rand=random(431212),result=[];
 for(let i=0;i<13;i++){
  const f=i/12,ends=9+floor(f*11),height=270+f*526;
  const scale=26+f*244,offset=i*2.87+rand();
  for(let j=0;j<ends;j++){
   const angle=offset+TAU*(j+(rand()-.5)*.56)/ends;
   const reach=scale*(.925+rand()*.179);
   const yEnd=height+(rand()-.5)*(23+25*f);
   const width=42+f*59, num=3+floor(f*4),slope=rand()-.23;
   for(let m=0;m<num;m++){
    const u=(m+.74)/(num-.15),out=m===num-1;
    const a=angle+(rand()-.5)*.19;
    const r=reach*u,side=m%2?1:-1;
    const y=yEnd-(1-u)*(43+61*f)+sin(u*PI)*(19+26*f)-(out?5+15*slope:0);
    const dir=angle+(out?.08:side*(.32+.72*rand())),L=width*(out?.76:.75+rand()*.29);
    const droop=(out?-.31-slope*.19:rand()*.92-.24);
    const strength=clamp(.24+u*.47+rand()*.33-.14*abs(sin(dir)));
    result.push({x:cos(a)*r,z:sin(a)*r,y,dx:cos(dir)*L,dz:sin(dir)*L,dy:droop*L,
     L,id:floor(rand()*4),v:strength,phase:rand()*TAU,light:rand()<.28&&u>.47});
    if(out){
     const a2=angle+side*.16,w=width*.73,len=reach*(.875+.125*rand());
     result.push({x:cos(a2)*len,z:sin(a2)*len,y:y+16+rand()*18,dx:cos(angle)*w,dz:sin(angle)*w,dy:w*(.15-rand()*.39),
      L:w,id:floor(rand()*4),v:.53+.31*rand(),phase:rand()*TAU,light:rand()<.24})
    }
   }
  }
 }
 // A tapered leader and two short whorls finish the crown even without a topper.
 result.push({x:0,z:0,y:199,dx:.8,dz:0,dy:-48,L:48,id:0,v:.95,phase:0,light:false});
 for(let i=0;i<15;i++){
   const layer=i<6?0:1,a=i*2.4,r=layer?17:8,dy=layer?-24:-21;
   const x=r*cos(a),z=r*sin(a);
   result.push({x,z,y:215+layer*15+3*cos(i),dx:x,dz:z,dy,L:Math.hypot(r,dy),
     id:i%4,v:.64+.28*rand(),phase:a%TAU,light:i%7===2})
 }
 return result
})();
let needleAtlas;
function pineNeedles(h){
 if(needleAtlas?.h===h)return needleAtlas;
 const colors=[];
 const black=mix('#020f19',h,.047),frost=mix(h,'#fffbee',.76);
 for(let i=0;i<64;i++)colors.push(i<40?mix(black,h,i/40):mix(h,frost,(i-40)/24));
 const shoots=[];
 for(let shade=0;shade<6;shade++)for(let variant=0;variant<4;variant++){
  const r=random(23432+variant*33),cn=buf(240,196),c=cn.getContext('2d');
  c.scale(2,2);c.translate(6,49);c.lineCap='round';
  const base=2+shade*4.45;
  function stroke(x,y,x2,y2,d,lightness){
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=d;
   c.strokeStyle=colors[clamp(floor(lightness),0,63)];c.stroke()
  }
  function frond(x,y,a,l,b){
   const ux=cos(a),uy=sin(a);
   stroke(x,y,x+ux*l,y+uy*l,1.32,b);
   for(let j=0;j<26;j++){
     const f=(j+r())/26,side=j%2===0?1:-1;
     let dir=a+side*(.21+r()*.93)*(1.2-.61*f),d=(6+r()*7)*(1-.33*f);
     let bx=x+ux*f*l,by=y+uy*f*l,tx=bx+cos(dir)*d,ty=by+sin(dir)*d;
     let lum=b+f*8+r()*14-(side>0?6:1);
     stroke(bx,by,tx,ty,.72+r()*.72,lum);
     if(r()<.23)stroke(lerp(bx,tx,.72),lerp(by,ty,.72),tx,ty,.85,lum+8+r()*11)
   }
  }
  stroke(0,0,94,0,2.5,base);
  for(let n=0;n<23;n++){
   const u=n/23,side=n%2?1:-1;
   const dir=side*(.51+r()*.69)*(1.08-.39*u);
   const length=(21+r()*19)*(1-.62*u);
   frond(69*u,1.7*sin(u*PI),dir,length,base+u*4+r()*5)
  }
  frond(45,0,-.08,50,base+6);
  for(let j=0;j<80;j++){
   let u=r(),x=12+u*85,y=(r()+r()-1)*(34-16*u);
   point(c,x,y,r()**4*1.07+.34,colors[clamp(floor(base+r()*35+7),0,63)])
  }
  shoots.push(cn)
 }
 const inside=buf(1240,1416),d=inside.getContext('2d'),rng=random(75133);
 d.scale(2,2);d.translate(310,-190);
 // Dense interior spruce fans, visible through gaps between the outer boughs.
 for(let i=0;i<1900;i++){
  const f=sqrt(rng()),side=i%2?1:-1,x=side*rng()*(23+219*f),y=243+f*558;
  const k=(.4+.65*f)*(.71+rng()*.52);
  d.save();d.translate(x,y);d.scale(side*k,k);d.rotate(rng()*.87-.38);
  d.drawImage(shoots[floor(rng()*12)],-88,-41,102,82);
  d.restore()
 }
 const frostDust=[];
 for(let i=0;i<4;i++){
   const plate=buf(240,196),v=plate.getContext('2d');
   v.fillStyle='#fffdf1';
   for(let j=0;j<415;j++){
    let f=rng(),x=24+f*190,y=99+(rng()+rng()-1)*(88-54*f);
    v.globalAlpha=.34+rng()*.64;
    let size=1.15+2.26*rng()**3;
    v.fillRect(x,y,size,size)
   }
   frostDust.push(plate)
 }
 needleAtlas={h,shoots,inside,frostDust};return needleAtlas
}
function deckLights(queue,s,t,progress){
 if(s.band==='none'||s.band==='silk'||progress<=0||s.bandPower<=0)return;
 const strand=s.band==='double'?2:1,pearl=s.band==='pearl';
 const path=bandPath(t,s),count=Math.ceil(path.sweep/TAU*279);
 const start=1-progress;
 for(let n=0;n<strand;n++){
  for(let i=floor(start*count);i<=count;i++){
    const f=i/count;
    const [x,y,sn,rad,a]=path.at(f,n),z=sn*rad;
    const p=starSet[i%1600],bulb=i%6===0;
    if(pearl&&!bulb)continue;
    const density=(.28+.72*f)*(.5+.5*abs(sin(a)));
    queue.push({kind:1,x,y,z,i,bulb,p,pearl,density,near:.7+.23*sin(a),head:!pearl&&abs(f-(progress<1?start:1-t*.099%1))<.00044})
  }
 }
}
function pineGarland(c,m,t,h,a,gain){
 const {x,y,i,p,near,bulb,pearl}=m;
 c.globalAlpha=clamp(a*near*gain);
 if(!pearl){
   c.globalAlpha*=m.density*.58;
   if(i%2===0)light(c,x,y,11+p.x*6,h,.28);
   const r=1.2+1.47*p.k;
   c.fillStyle=h;c.fillRect(x-r*.5,y-r*.5,r,r);
   for(let j=0;j<3;j++){
    const v=starSet[(i*3+j)%1600],d=1+v.k*1.38;
    c.fillStyle=j?h:'#fff0c7';
    c.fillRect(x+(v.y-.5)*14,y+(v.x-.5)*16,d,d)
   }
 }
 if(bulb){
   c.globalAlpha=clamp(a*near*gain)*(.23+.63*m.density);
   let v=.71+.26*sin(p.a+t*2.35);
   light(c,x,y,pearl?23:19,h,v);light(c,x,y,pearl?11:8,h,v);
   point(c,x,y,(pearl?3.6:2.84)*(.7+.39*v),'#ffe3a4');
   if(i%91===0)flare(c,x,y,8,h,v)
 }
 if(m.head){light(c,x,y,33,h,.45);flare(c,x,y,13,h,.83)}
}
function pineShoot(c,q,atlas,t,s,small){
 const {b,x,y,z,dx,dz,dy}=q;
 let radius=b.L,side=dz/radius,front=z/280;
 const detail=clamp(floor(5*b.v+.67*b.z/280-1.16-.66*b.dx/radius),0,5);
 const u=Math.hypot(dx,dy),L=max(radius*.39,u),k=radius*(.86+.18*abs(side));
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
 c.globalAlpha*=ease(u/radius,0,.28);
 c.drawImage(atlas.shoots[detail*4+b.id],-L*1.02,-k*.49,L*1.2,k*.98);
 if(!small&&front>-.13&&b.v>.52&&s.amount){
   c.globalAlpha*=ease(front,-.13,.035)*s.amount*.009*(.78+.22*cos(t*1.62+b.phase));
   c.drawImage(atlas.frostDust[b.id],-L*1.02,-k*.49,L*1.2,k*.98)
 }
 c.restore();
 if(b.light&&front>-.41){
   let x0=x-dx*.33,y0=y-dy*.33;
   let v=.44+.34*sin(t*1.74+b.phase);
   if(!small)light(c,x0,y0,18,'#ffb44a',v);
   point(c,x0,y0,1.56+v,'#fff1bf')
 }
 if(front>-.13&&b.v>.61&&s.spark>0){
   let gain=(.5+.5*sin(b.phase*4+t*2.3))**9*s.spark/100;
   if(gain>.35)flare(c,x,y,5+b.phase*.43,'#ffefcf',gain)
 }
}
// Merge the crown, each bulb and each hanging object before projection to the canvas.
// A forward branch can mask part of an ornament and an entire stretch of wire.
function spruce(c,t,s,fade,fac,band,edit,small){
 const atlas=pineNeedles(s.tint),queue=[],theta=pineAngle(t,s),cs=cos(theta),sn=sin(theta);
 const warm=s.beam||s.tint;
 queue.push({kind:3,z:-2});
 for(let b of pineBoughs){
  const x=b.x*cs+b.z*sn,z=b.z*cs-b.x*sn;
  const dx=b.dx*cs+b.dz*sn,dz=b.dz*cs-b.dx*sn;
  if(s.riseLine!=null){
    const grow=ease(b.y+z*pinePitch-s.riseLine+9*sin(b.phase),-72,47);
    if(grow>.002)queue.push({kind:0,b,x:x-(1-grow)*dx*.77,y:b.y+z*pinePitch+19*(1-grow),
      z:z-.22*dz,dx,dz,dy:b.dy+dz*pinePitch,grow});
    continue
  }
  queue.push({kind:0,b,x,y:b.y+z*pinePitch,z:z-.22*dz,dx,dz,dy:b.dy+dz*pinePitch})
 }
 deckLights(queue,s,t,band);
 let active;
 for(const a of s.items){
   const pos=charmPosition(a,t,s);
   if(edit&&a.uid===selected)active={a,pos};
   if(fac>.004&&charmOpacity(a)>0)queue.push({kind:2,a,pos,z:a.depth?pos.z:480})
 }
 queue.sort((a,b)=>a.z-b.z);
 c.save();c.globalAlpha=fade;
 const foot=s.riseLine==null?724:clamp(s.riseLine,724,861);
 c.fillStyle='#3a2720';c.fillRect(-13,foot,26,861-foot);
 let mode=0;
 for(const q of queue){
   if(q.kind===1){
    if(!mode){c.globalCompositeOperation='lighter';mode=1}
    pineGarland(c,q,t,warm,fade,s.bandPower/108);continue
   }
   if(mode){c.globalCompositeOperation='source-over';c.globalAlpha=fade;mode=0}
   if(q.kind===0){
     if(q.grow<1){
       c.save();c.globalAlpha*=q.grow;c.translate(q.x,q.y);
       c.scale(.5+q.grow*.5,.5+q.grow*.5);c.translate(-q.x,-q.y);
       pineShoot(c,q,atlas,t,s,small);c.restore()
     }else pineShoot(c,q,atlas,t,s,small)
   }
   else if(q.kind===2)drawCharm(c,t,s,q.a,q.pos,fac);
   else{
     const y=s.riseLine==null?190:clamp(s.riseLine+20,190,898);
     if(y<898)c.drawImage(atlas.inside,0,(y-190)*atlas.inside.height/708,atlas.inside.width,
       (898-y)*atlas.inside.height/708,-310,y,620,898-y)
   }
 }
 c.restore();
 if(active)charmFrame(c,active.a,active.pos,fac,s)
}

