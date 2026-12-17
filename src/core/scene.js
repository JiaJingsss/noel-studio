// All 3D points have a fixed place in the crown and a second position in the opening cloud.
const glowMaps=new Map();
function sprite(color){
 if(!glowMaps.has(color)){
  const a=buf(128,128),c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  for(let [v,f] of [[0,1],[.12,.77],[.27,.42],[.6,.1],[1,0]])g.addColorStop(v,rgba(color,f));
  c.fillStyle=g;c.fillRect(0,0,128,128);if(glowMaps.size>64)glowMaps.clear();glowMaps.set(color,a)
 }return glowMaps.get(color)
}
function light(c,x,y,r,col,a=1,ry=r){
 if(a<=0||r<=0)return;let before=c.globalAlpha;c.globalAlpha=clamp(before*a);c.drawImage(sprite(col),x-r,y-ry,2*r,2*ry);c.globalAlpha=before
}
function point(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function flare(c,x,y,r,h='#fff7ef',a=1){
 if(a<=.005)return;const q=c.globalAlpha;c.globalAlpha=q*clamp(a);
 light(c,x,y,r*1.72,h,.42);c.fillStyle='#fffdf7';c.beginPath();c.moveTo(x-r,y);
 c.bezierCurveTo(x-r*.09,y-r*.08,x-r*.09,y-r*.08,x,y-r*1.34);
 c.bezierCurveTo(x+r*.08,y-r*.08,x+r*.08,y-r*.08,x+r,y);
 c.bezierCurveTo(x+r*.08,y+r*.08,x+r*.08,y+r*.08,x,y+r*1.34);
 c.bezierCurveTo(x-r*.08,y+r*.08,x-r*.08,y+r*.08,x-r,y);c.fill();c.globalAlpha=q
}
const starSet=(()=>{
 let r=random(20917);return Array.from({length:1600},(_,i)=>({x:r(),y:r(),a:r()*TAU,v:r(),s:r(),k:r()}))
})();
function back(c,w,s,t,small){
 const col=s.tint,night=s.bg===0?'#090810':'#061522';
 c.save();c.fillStyle=night;c.fillRect(-w/2,0,w,1000);
 if(s.bg===2)northernSky(c,w,t);
 else if(s.bg===1&&IM.winter){
   const wide=max(1120,w);c.drawImage(IM.winter,-wide/2,0,wide,1000);
   const shade=c.createLinearGradient(0,0,0,1000);
   shade.addColorStop(0,'#04082030');shade.addColorStop(.67,'#03072142');shade.addColorStop(1,'#070b20a3');c.fillStyle=shade;c.fillRect(-w/2,0,w,1000);
 }else{
   let g=c.createLinearGradient(0,0,0,1000);
   if(s.bg===0){g.addColorStop(0,'#0c0a15');g.addColorStop(.52,'#090811');g.addColorStop(.9,'#100b16');g.addColorStop(1,'#080710')}
   else{g.addColorStop(0,'#04091b');g.addColorStop(.62,'#0d243f');g.addColorStop(.92,'#13152d');g.addColorStop(1,'#060b1a')}
   c.fillStyle=g;c.fillRect(-w/2,0,w,1000);
   c.globalCompositeOperation='lighter';
   light(c,0,544,650,col,.073,660);light(c,-w*.35,300,520,'#5943b3',.05,490);
 }
 c.globalCompositeOperation='lighter';
 let count=small?85:Math.round(w*.43);
 for(let i=0;i<min(count,1400);i++){
  const v=starSet[i],x=(v.x-.5)*w,y=v.y*1000;
  let a=.5+.5*cos(v.a+t*(.3+v.s));
  c.globalAlpha=.16+.5*a;let d=.58+v.v*v.v*1.45;
  c.fillStyle=i%5===0?col:'#eee4ff';c.fillRect(x,y,d,d);
  if(i%24===2)flare(c,x,y,d*3,col,a*.9)
 }
 c.globalAlpha=1;c.restore()
}
function falling(c,w,s,t){
 if(!s.snow)return;
 let r=max(0,Math.round(s.snow*w*.0027));c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<min(r,690);i++){
  let a=starSet[i+57],z=a.s**3,x=(a.x-.5)*(w+40)+sin(t*.66+a.a)*14,y=(a.y*1050+(10+z*54)*t)%1050-26;
  let rad=.72+z*2.85;c.globalAlpha=(.25+.48*a.v)*(.82+.16*sin(t*1.6+a.a));
  if(z>.81){light(c,x,y,rad*(2.8+a.k*3.1),'#dde4ff',.4);light(c,x,y,rad*1.54,'#fff9ff',.58)}
  else point(c,x,y,rad,'#faf6ff');
 }
 c.restore()
}
function floorLights(c,t,h,alpha=1){
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=alpha;
 light(c,0,875,485,h,.25,95);light(c,0,876,310,h,.43,44);light(c,0,879,205,'#ffe3ec',.62,16);
 let n=starSet.length;c.fillStyle=mix(h,'#ffffff',.52);
 for(let i=0;i<n;i++){
  let p=starSet[i],r=(.13+p.x*p.x)*438,a=p.y*TAU+t*.044;
  let x=cos(a)*r,y=878+sin(a)*r*.11-17*p.s**4;
  c.globalAlpha=alpha*(.17+.55*p.v)*(.5+.5*cos(t*1.88+p.a))*(1-r/610);
  let w=1+p.k*p.k*2.4;c.fillRect(x,y,w,w*.72);
  if(i%94===0)flare(c,x,y,7,h,.95)
 }c.restore()
}
const cloud=(()=>{
 const N=86500,xyz=new Float32Array(N*9);let r=random(1604),g=()=>r()+r()+r()-1.5;
 for(let i=0,j=0;i<N;i++,j+=9){
  let a=r()*TAU,depth=.64+.36*r(),u=r()**.64,k=floor(u*8),end=(k+1)/8,feather=cos(a*(10+k*2)+k*3.1);
  let q=r()**.68;
  let height=(k+1-(1-q)*1.55)/8;
  let radius=(12+268*end)*(.43+.57*q**.76)*(.86+.14*depth+.034*feather+.035*cos(3*a+k));
  let y=218+height*617+sin(a*4+k)*8+feather*6+g()*15-16*pow(q,7);
  if(k===0){y=max(223,y+18);radius*=clamp((y-207)/77,.07,1)}
  let l=r();
  if(l<.37){
    height=(.8*r()+.2*r())**.83;radius=(3+267*height)*(.12+.9*sqrt(r()));y=222+height*603;
  }
  if(l>.93) {radius+=g()*38;y+=g()*27}
  radius=max(1,radius+g()*11);
  const glow=(.31+1.45*pow(r(),5))*(l>.945?.56:1)*(q>.8?1.22:1);
  xyz[j]=cos(a)*radius;xyz[j+1]=y;xyz[j+2]=sin(a)*radius;
  xyz[j+3]=glow;xyz[j+4]=r()*TAU;
  let angle=r()*TAU,rad=sqrt(r())*398;
  xyz[j+5]=cos(angle)*rad;xyz[j+6]=sin(angle)*rad;xyz[j+7]=g()*68;
  xyz[j+8]=(840-y)/640+g()*.072;
 }
 return {N,xyz}
})();
let cloudSurface,lutHex,lutGain,lut;
function dotSurface(res){
 const n=Math.round(820*res/4)*4;
 if(!cloudSurface||cloudSurface.n!==n){
  const cn=buf(n,n),gl=buf(Math.round(n/6),Math.round(n/6)),ctx=cn.getContext('2d',{alpha:false});
  cloudSurface={cn,gl,ctx,n,arr:new Float32Array(n*n),pic:ctx.createImageData(n,n)};
  cloudSurface.words=new Uint32Array(cloudSurface.pic.data.buffer)
 }return cloudSurface
}
function lightTable(color,gain){
 if(lutHex===color&&gain===lutGain)return lut;
 const rgb=HEX(color);lut=new Uint32Array(4096);
 const b=rgb.map(v=>pow(v/255,1.8));
 for(let i=0;i<4096;i++){
   let v=i/135*gain;let comp=k=>min(255,Math.round(255*(1-exp(-v*(b[k]*1.65+.105+v*.32)))));
   lut[i]=0xff000000|(comp(2)<<16)|(comp(1)<<8)|comp(0);
 }
 lutHex=color;lutGain=gain;return lut
}
function dust(c,t,s,unfold,flow,alpha,detail=1,motif=null){
 if(alpha<.003)return;
 const {cn,gl,ctx,n,arr,pic,words}=dotSurface(detail);
 const layered=s.kind===0,shape=layered?stardustCrown:cloud;
 const col=s.tint,pts=shape.xyz,twinkle=layered?s.spark/100:1;
 const turn=layered?-luminousTurn(t,s):t*(s.spin*.0039),cs=cos(turn),sn=sin(turn),cs2=cos(t*1.13),sn2=sin(t*1.13);
 const count=floor(shape.N*(.25+.75*s.amount/100)*(detail<.73?.52:1));
 const scale=n/820,look=lightTable(col,scale*scale*(detail<.73?1.7:1)*(layered?.72:1.04));
 let px0=410,py0=118;arr.fill(0);
 const wave=sin(t*2.7),rhythm=cos(t*2.7);let sparkles=[];
 for(let j=0;j<count*9;j+=9){
  let x=pts[j],z=pts[j+2],p=pts[j+4],ax=x*cs-z*sn,az=x*sn+z*cs;
  let u=starScreenX(ax,az),y=pts[j+1]+(layered?az*starPitch:az*.157+sin(t*1.35+p)*1.6);
  let weight=1;
  if(s.riseLine!=null){
   // Each spray starts as a loose knot of motes and fans out from its own branch.
   const f=sm((y-s.riseLine+pts[j+7]*.48+55-abs(u)*.121)/116);
   if(!f)continue;
   if(f<1){
     const loose=1-f;
     u+=loose*(pts[j+5]*.38-u*.43);
     y+=loose*(pts[j+6]*.24+27)-58*loose*f;
     weight=f*(1+3.4*loose)
   }
  }else if(motif&&unfold<1){
   const {id,drop}=motif,k=pts[j+5],m=pts[j+6],jitter=pts[j+7];
   const delay=motif.reverse?1-pts[j+8]:pts[j+8],v=sm(unfold*1.62-clamp(delay)*.61),sweep=4*v*(1-v);
   const scatter=.074+.37*drop;
   let sx=0,sy=0;
   if(id===1){
    const r=1-.47*drop;
    sx=207*sin(p)**3*r+k*scatter;
    sy=468-12.8*(13*cos(p)-5*cos(2*p)-2*cos(3*p)-cos(4*p))*r-116*drop+m*scatter;
    sx+=sweep*(k*.33+134*sin(p))
   }else if(id===2){
    const a=(j%7===0?p:floor(p*6/TAU)*PI/3)+motif.angle,r=abs(k)*.61+drop*abs(m)*.68;
    sx=sin(a)*r+m*scatter;sy=490-cos(a)*r+jitter*(.27+drop)+drop*60;
    sx+=sweep*137*cos(a)
   }else if(id===3){
    let a=1.68+p*.51,r=165+k*.119,fall=(m+395)*.47;
    sx=-35+cos(a)*r+drop*(k*.55+96)+jitter*.4;
    sy=422+sin(a)*r+drop*(fall+27);
    sx+=sweep*(jitter+42)
   }else if(id===4){
    const f=.22+drop*.32;
    sx=u*f+k*scatter*.88;sy=419+(y-505)*f-12*drop+m*scatter*.63;
    sx+=sweep*z*.39
   }else if(id===6){
    // The falling star leaves a spiral of sparks. The outer ones rise
    // first and the entire stream settles into the actual tree positions.
    const h=p/TAU,r=(.18+.82*drop)*(32+240*h),a=19.4*h-5*drop;
    sx=r*cos(a)+k*scatter*.64+sweep*78*sin(p);
    sy=758-508*drop*(1-h)+sin(a)*r*.126+m*scatter*.43;
   }else{
    const seg=motif.silk[floor(p*800/TAU)%800];
    sx=seg[0]+k*scatter;sy=seg[1]+m*scatter;
    sx+=sweep*91*seg[2]
   }
   u=lerp(sx,u,v);
   y=lerp(sy,y,v)+sweep*(id===3?62:id===4?-66:-41);
   weight=lerp(.02+.51*drop*drop,1,v);
   if(v<1)weight*=ease(y,121,196)*(1-ease(y,866,936))*(1-ease(abs(u),338,407));
  }else if(unfold<1){
   let v=sm(unfold*2.21-pts[j+8]*1.08),k=pts[j+5],m=pts[j+6];
   const a=(k*cs2-m*sn2)*flow,b=(k*sn2+m*cs2)*flow;
   u=lerp(a,u,v)+(1-v)*v*z; y=lerp(lerp(730,748,flow)+b*.205+pts[j+7]*flow,y,v)-sin(v*PI)*58
   if(unfold<.99)weight=lerp((.1+.9*flow*flow)*(1-.94*ease(k*k+m*m,74000,160000)),1,ease(unfold,.05,.46))
  }
  let X=(px0+u)*scale,Y=(y-py0)*scale;
  if(X<=1||Y<=1||X>=n-2||Y>=n-2)continue;
  let ix=X|0,iy=Y|0,dx=X-ix,dy=Y-iy,f=iy*n+ix;
  let bright=pts[j+3]*(.72+az*.00185)*(.91+.38*twinkle*cos(p*7+t*(1.4+p*.7)));
  if(!(j%81))bright+=pow(.5+.5*sin(p+t*2.2),10)*twinkle*(layered?1.72:2.8);
  let val=bright*142*weight;
  arr[f]+=val*(1-dx)*(1-dy);arr[f+1]+=val*dx*(1-dy);arr[f+n]+=val*(1-dx)*dy;arr[f+n+1]+=val*dx*dy;
  if(!(j%1017)&&az>-10){
    let str=pow(.5+.5*(sin(p*5)*rhythm+cos(p*5)*wave),9);
    if(str>.08)sparkles.push([u,y,str*(motif?.id||s.riseLine!=null?sqrt(weight):1),p])
  }
 }
 for(let i=0;i<arr.length;i++){let v=arr[i]|0;words[i]=look[v>4095?4095:v]}
 ctx.putImageData(pic,0,0);
 let g=gl.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(cn,0,0,gl.width,gl.height);
 c.save();c.globalCompositeOperation='lighter';
 c.globalAlpha*=alpha;c.drawImage(cn,-410,py0,820,820);
 c.save();c.globalAlpha*=layered?.61:.88;c.drawImage(gl,-410,py0,820,820);c.restore();
 c.save();c.globalAlpha*=layered?.23:.32;c.drawImage(gl,-423,py0-10,846,840);c.restore();
 for(let [x,y,a,p] of sparkles){
   let r=(5+p)*s.spark/80;
   if(layered){
     light(c,x,y,1.65+.31*r,'#ffeedb',a*.72);
     if(p>5.45)flare(c,x,y,r*.74,col,a*.83)
   }else{
     light(c,x,y,1.7+r*.55,'#ffffff',a);if(p>3.8)flare(c,x,y,r,col,a)
   }
 }
 c.restore()
}
function shooting(c,x,y,h,r=1){
 c.save();c.globalCompositeOperation='lighter';
 light(c,x,y,79*r,h,.59);light(c,x,y,41*r,h,.8);light(c,x,y,18*r,'#fff7fa',.98);
 light(c,x,y,109*r,h,.57,3*r);flare(c,x,y,15*r,h);point(c,x,y,4*r,'#fff7f8');c.restore()
}
function trail(c,points,color,power=1,width=1,t=0,head=true){
 if(points.length<2)return;
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
 let p=points[0];c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);
 for(const [w,a,k] of [[21,.061,color],[11,.1,color],[5,.22,color],[1.65,.8,mix(color,'#ffffff',.57)]]){
  c.lineWidth=w*width;c.strokeStyle=rgba(k,a*power);c.stroke()
 }
 const q=c.globalAlpha,pearl=mix(color,'#fffcf7',.75);
 for(let i=0;i<points.length;i++){
  const p=points[i],v=starSet[i%1599];
  c.globalAlpha=q*(.14+v.s*.73)*clamp(power);
  let speed=(t*.84+v.k)%1;
  let x=p[0]+sin(v.a)*speed*20,y=p[1]+speed**2*28;
  if((i%3)===0)light(c,x,y,4,color,.7);c.fillStyle=pearl;c.fillRect(x,y,1.6,1.6)
 }
 let last=points[points.length-1];c.globalAlpha=q;
 if(head)shooting(c,last[0],last[1],color,.9);c.restore()
}
function ribbonLight(c,t,s,progress,backHalf){
 if(progress<=0||s.band==='none'||s.bandPower<=0)return;
 if(s.band==='silk')return silkTrail(c,t,{...s,beam:s.silkColor||s.tint},progress,backHalf);
 if(lightTree(s))return lightOrbit(c,t,s,progress,backHalf);
 let h=s.beam||s.tint,gain=s.bandPower/75;
 const steps=780,route=bandPath(t,s);
 let dots=s.band==='pearl';const layer=backHalf?.2:1;
 c.save();c.globalCompositeOperation='lighter';let a0=c.globalAlpha;
 let count=s.band==='double'?2:1,pale=mix(h,'#ffffff',.46);
 for(let side=0;side<count;side++){
  let path=[],p0;
  function stroke(){
    if(path.length<2){path=[];return}
    c.globalAlpha=a0*layer;
    c.beginPath();c.moveTo(path[0][0],path[0][1]);
    for(let p of path)c.lineTo(p[0],p[1]);
    for(let [w,a] of (dots?[[2,.43]]:[[37,.042],[25,.064],[13,.125],[6,.19],[2,.65]])){
     c.strokeStyle=rgba(w<=2?mix(h,'#ffffff',.46):h,a*gain);c.lineWidth=w;c.stroke()
    }
    path=[]
  }
  for(let i=0;i<=steps;i++){
   let u=i/steps;if(u<1-progress)continue;
   let p=route.at(u,side);
   if((p[2]<-.05)!==backHalf){stroke();continue}
   path.push(p);let v=starSet[i];
   if(dots&&i%8!==0)continue;
   let xx=p[0]+(v.a-3.14)*(dots?0:2.6),yy=p[1]+(v.v-.5)*(dots?0:17);
   c.globalAlpha=a0*clamp(gain*layer);
   if(i%(dots?8:4)===0)light(c,p[0],p[1],dots?20:17,h,(dots?.84:.36)*gain);
   c.globalAlpha*=.45+.55*(.5+.5*sin(v.a+t*3));
   if(dots)point(c,xx,yy,3.1,'#fff7eb');else{
    c.fillStyle=i%3?pale:'#fff5ef';let d=1+v.s*1.7;c.fillRect(xx,yy,d,d);
    for(let j=1;j<=4;j++){let k=starSet[(i*4+j)%1600];c.fillRect(p[0]+(k.y-.5)*16,p[1]+(k.x-.5)*21,1.36,1.36)}
   }
   if(i%52===2)flare(c,xx,yy,10,h,.6+.4*cos(v.a+t*3));
  }stroke()
 }
 c.globalAlpha=a0;
 if(!backHalf&&!dots){
  let q0=1-progress;if(progress===1)q0=(1-(t*.117)%1);
  let p=route.at(q0);
  if(p[2]>-.12||progress<1)shooting(c,p[0],p[1],h,progress<1?.93:.7)
 }
 c.restore()
}

function topPieceColor(s){
 if(s.topColor)return s.topColor;
 const h=s.beam||s.tint;
 if(s.top==='star')return mix(h||'#ffc872','#ffcb75',.68);
 if(s.top==='bow'&&s.kind===2)return s.tint;
 if(s.top==='bow'&&s.kind===1)return charmAccent({id:0,colorSlot:3},s)||h;
 return h
}
function topPiece(c,t,s,sz=1){
 if(s.top==='none'||sz<.002)return;
 const h=topPieceColor(s),material=s.topMaterial;
 c.save();c.translate(0,196);c.scale(sz,sz);
 if(s.top==='heart'){
  const pulse=1+.035*sin(t*3.14);c.scale(pulse,pulse)
 }
 if(material){
  const id=s.top==='heart'?11:s.top==='star'?1:0;
  const size=id===1?93:id===11?100:s.kind===2?117:s.kind===1?106:104;
  const topper={id,uid:0,top:true,color:h,material,size,sat:100,opacity:100,x:0,y:196,angle:0};
  // Keep both the coating and the reflected light independent of the charm palette.
  drawCharm(c,t,{...s,tint:h,spin:s.spin??0},topper,{x:0,y:0,k:1},1);
  if(material==='line'||material==='enamel')flare(c,id===0?-8:0,id===0?-7:0,id===1?11:7,h,.35+.28*sin(t*2))
 }else if(s.top==='heart'){
  c.globalCompositeOperation='lighter';
  light(c,0,0,93,h,.22);
  for(let i=0;i<1350;i++){
   let v=starSet[i],a=v.a,r=2.43+(v.x+v.y-1)*.49-(i%4===0?v.k*1.9:0);
   let x=16*pow(sin(a),3)*r,y=-r*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))-7;
   c.globalAlpha=clamp(.52+.35*cos(t*4+v.s*14));c.fillStyle=i%4?h:'#fff8f4';let d=.75+v.k*1.44;c.fillRect(x,y,d,d);
   if(i%29===0)light(c,x,y,9,h,.47)
  }c.globalAlpha=1;flare(c,21,-26,9,h,.78);
 }else if(s.top==='star')northernStar(c,t,h,!!s.topColor);
 else if(s.kind===2){
   light(c,0,0,77,h,.32);
   drawFit(c,enamelSprite('bow',h),0,0,117,117);
   flare(c,-8,-7,9,'#fff5e8',.55+.32*sin(t*1.7))
 }else if(s.kind===1)drawFit(c,enamelSprite('bow',h),0,0,106,106);
 else{
   light(c,0,0,93,h,.76);
   drawFit(c,glass(0,h,'glass',s.topColor||''),0,0,104,104);
   flare(c,14,-19,18,'#fff7eb',.65+.3*sin(t*3))
 }c.restore()
}
function giftPose(t){
 const rise=ease(t,.84,1.74),y=lerp(516-5*sin(t*4),858,rise);
 const k=lerp(1.27+.18*ease(t,0,.51),.65,rise);
 return {y,k,mouth:y-30*k}
}
function giftReveal(c,t,s){
 if(t>=3.86)return;
 const paper=s.box==='pink'?'#eea6be':s.box==='red'?'#bd2843':s.box==='gold'?'#dea556':s.tint;
 const {y,k}=giftPose(t);
 c.save();c.translate(0,y);c.scale(k,k);c.globalAlpha*=1-ease(t,2.7,3.86);
 drawTreeBase.openGift(c,t,paper,s.tint,(s.introMagic??70)/100);
 c.restore()
}
function openingFX(c,t,s){
 const h=s.tint;
 if(s.opening==='gift')giftReveal(c,t,s);
 if(t<.68||t>3.85)return;
 const gift=s.opening==='gift'?giftPose(t):null;
 const sweep=TAU*2.83,join=(PI/2+.2)/sweep;
 let v=clamp((t-.68)/1.95),track=[];
 for(let i=0;i<=v*295;i++){
  let u=i/295;
  let q=(1-u)*1.01,r=q*316,a=u*sweep-.2;
  let x=cos(a)*r,y=182+660*q+sin(a)*r*.31;
  if(gift&&u<join){
    // Start inside the moving box, then meet the spiral at its frontmost point.
    const f=u/join,b=1-f,end=182+1.01*(1-join)*(660+316*.31);
    x=3*f*b*(194*b+231*f);
    y=gift.mouth*b*b*b+3*f*b*((gift.mouth-114)*b+(end+34)*f)+end*f*f*f
  }else if(!gift&&u<.22){let k=sm(u/.22);x*=k;y=lerp(824,y,k)}
  track.push([x,y])
 }
 c.save();c.globalAlpha=1-ease(t,2.85,3.8);trail(c,track,h,1.19,1.15,t,v<=.985);
 if(v>.985){
   let q=ease(t,2.59,3.42);shooting(c,0,lerp(181,751,q),h,1.15+q);
   light(c,0,768,500,h,ease(t,2.99,3.33)*.66,85)
 }c.restore()
}
function drawCharm(c,t,s,a,pos,fac){
   if(s.riseLine!=null&&!a.top){
     const f=s.kind===2&&a.ribbon!=null?ease(a.ribbon+s.unspool,1,1.071):ease(pos.y-s.riseLine,-4,77);
     fac*=f*(1+.14*sin(f*PI));if(fac<.01)return
   }
   let im=pickMedia(a,s);if(!im)return;
   if(a.art)return hangingPhoto.draw(c,t,s,a,pos,fac,im);
   const r=a.size;
   c.save();c.translate(pos.x,pos.y);c.rotate(a.angle*PI/180);c.scale(fac*pos.k,fac*pos.k);
   c.globalAlpha*=charmOpacity(a)/100;
   ornamentSurface.draw(c,im,a,t,s,r,pos.yaw);
   c.restore()
}
function charmFrame(c,a,pos,fac,s){
 if(a.art)return hangingPhoto.outline(c,a,pos,fac,s);
 const r=a.size;
 c.save();c.translate(pos.x,pos.y);c.rotate(a.angle*PI/180);c.scale(fac*pos.k,fac*pos.k);
 c.lineWidth=2;c.setLineDash([7,4]);softRect(c,-r*.54,-r*.54,r*1.08,r*1.08,9,null,'#ffe1ea');
 c.restore()
}
// Deep prints still need the full set of projected lights, so layer them
// after the bulbs, before the outer garland. The print masks its own lights.
function charmPass(a,s){
 if(s.kind!==1&&a.depth>=36){
   if(a.art)return 1;
   if(lightTree(s))return 0
 }
 return 2
}
function charmDepth(a,pos,s){
 if(a.art)return hangingPhoto.centerDepth(a,pos,s);
 return !a.depth&&s.kind!==2?480:pos.z
}
function drawDecos(c,t,s,fac,forEdit,pass){
 if(fac<.005)return;
 const batch=[];
 for(const a of s.items){
   if(pass!==undefined&&pass!==charmPass(a,s))continue;
   const pos=charmPosition(a,t,s);
   batch.push({a,pos,z:charmDepth(a,pos,s)})
 }
 if(batch.some(q=>q.a.art))batch.sort((p,q)=>p.z-q.z);
 for(const q of batch)drawCharm(c,t,s,q.a,q.pos,fac);
 if(forEdit){
   const a=choose(selected);if(a)charmFrame(c,a,charmPosition(a,t,s),fac,s)
 }
}

// Portrait compositions use the same 1000-high coordinate system as scene().
// Cache the line breaks, not the canvas or an image of the message.
const storyType=(()=>{
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
 const glyphs=t=>segmenter?Array.from(segmenter.segment(t),q=>q.segment):Array.from(t);
 const cache=new Map();
 document.fonts?.addEventListener?.('loadingdone',()=>cache.clear());
 function memo(id,values,calc){
   const key=JSON.stringify(values),saved=cache.get(id);
   if(saved?.key===key)return saved.value;
   const value=calc();cache.set(id,{key,value});return value
 }
 function words(text){
   const parts=[];
   for(const ch of glyphs(text)){
     const prev=parts.at(-1)||'';
     if(prev&&(/^[，、。！？：；）】》」』”’…,.!?:;%)\]]/u.test(ch)||
       /[（【《「『“‘(\[]$/u.test(prev)||(/[\p{Script=Latin}\p{Number}'’-]$/u.test(prev)&&/^[\p{Script=Latin}\p{Number}'’-]/u.test(ch)))){
       parts[parts.length-1]+=ch
     }else parts.push(ch)
   }
   return parts
 }
 function applyFont(c,face,size,tracking){
   setFont(c,size,face);
   c.textAlign='left';c.textBaseline='alphabetic';
   if('letterSpacing' in c)c.letterSpacing=(size*tracking)+'px'
 }
 function fit(c,face,text,w,h,ideal,oneLineMin=0,tracking=0){
   const msg=(text||'').replace(/\r\n?/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
   if(!msg)return {height:0,width:0,rows:[]};
   const paras=msg.split('\n').map(words),width=w-3;
   function at(size,lines){
     applyFont(c,face,size,tracking);
     const metrics=new Map();
     function measure(t){
       if(!metrics.has(t)){
         const m=c.measureText(t);
         const left=min(-m.actualBoundingBoxLeft,0),right=max(m.width,m.actualBoundingBoxRight);
         metrics.set(t,{text:t,width:right-left,left,right,up:m.actualBoundingBoxAscent,down:m.actualBoundingBoxDescent})
       }
       return metrics.get(t)
     }
     const rows=[];let orphans=0;
     const commit=t=>rows.push(measure(t.trimEnd()));
     for(const parts of paras){
       const line=parts.join('');
       if(measure(line).width<=width){commit(line);continue}
       if(lines===1)return null;
       if(lines===2){
         // Prefer complete words and a natural pause near the visual midpoint.
         let best=Infinity,split;
         function consider(tokens){
           for(let i=1;i<tokens.length;i++){
             const a=tokens.slice(0,i).join('').trimEnd(),b=tokens.slice(i).join('').trimStart();
             if(!a||!b)continue;
             const left=measure(a).width,right=measure(b).width;
             if(max(left,right)>width)continue;
             const cost=abs(left-right)-(/[，、。！？：；,.!?:;]$/.test(a)?width*.15:0);
             if(cost<best){split=[a,b];best=cost}
           }
         }
         consider(parts);
         if(!split&&parts.some(t=>measure(t).width>width))consider(glyphs(line));
         if(!split)return null;
         split.forEach(commit);continue
       }
       const firstRow=rows.length;
       let row='';
       for(const part of parts){
         const chunks=measure(part).width>width?glyphs(part):[part];
         for(const word of chunks){
           if(!row&&!word.trim())continue;
           if(row&&measure(row+word).width>width){commit(row);row=''}
           if(row||word.trim())row+=word
         }
       }
       if(row||!parts.length)commit(row);
       if(rows.length>firstRow+1&&rows.at(-1).width<width*.29)orphans++
     }
     if(!rows.length||rows.length>lines)return null;
     const up=max(...rows.map(r=>r.up)),down=max(...rows.map(r=>r.down));
     const step=max(size*(oneLineMin?1.24:1.43),up+down+size*(oneLineMin?.12:.2));
     const height=up+down+step*(rows.length-1),span=max(...rows.map(r=>r.width));
     if(height>h||span>width)return null;
     return {face,size,tracking,rows,width:span,height,up,step,orphans}
   }
   function largest(lines){
     let lo=1,hi=ideal,ok=at(hi,lines);
     if(ok)return ok;
     while(hi-lo>.25){
       const n=(lo+hi)/2,layout=at(n,lines);
       if(layout){ok=layout;lo=n}else hi=n
     }
     return ok||at(lo,lines)
   }
   if(oneLineMin){
     const one=largest(1);
     if(one&&one.size>=oneLineMin)return one;
     const two=largest(2);
     return two&&(!one||two.size>one.size*1.12)?two:one||two||largest(Infinity)
   }
   let block=largest(Infinity);
   // A small size adjustment can keep a short tail with its sentence.
   if(block?.orphans)for(const factor of [.97,.94,.91,.88]){
     const trial=at(block.size*factor,Infinity);
     if(trial&&trial.orphans<block.orphans&&trial.rows.length<block.rows.length){block=trial;break}
   }
   return block
 }
 function write(c,b,x,y,align='center'){
   if(!b.rows.length)return;
   applyFont(c,b.face,b.size,b.tracking);
   b.rows.forEach((r,i)=>{
     const offset=align==='left'?r.left:align==='right'?r.right:(r.left+r.right)/2;
     if(r.text)c.fillText(r.text,x-offset,y+b.up+i*b.step)
   })
 }
 function heading(c,w,s,fade,color,face){
   const head=s.title.trim(),sub=s.note.trim();
   if(!head&&!sub)return;
   c.save();
   const q=memo('head',[w,face,head,sub,s.fontSize,s.font],()=>{
     const scale=s.fontSize/100,han=/[\u3400-\u9fff]/u.test(head);
     // Keep every glyph inside the safe area and above the tree topper.
     const bottom=clamp(136+(1-layout(w).scale)*320,138,185),top=62;
     const room=bottom-top,W=w*.838;
     const note=fit(c,face,sub,W*.95,head?room*.335:room*.65,25*scale,17,.048);
     const gap=head&&sub?min(15,room*.135):0;
     const title=fit(c,face,head,W,room-note.height-gap,(han?77:s.font===0?102:72)*scale,han?33:41,han?.036:0);
     const y=top+(room-title.height-gap-note.height)/2;
     return {title,note,y,subY:y+title.height+gap}
   });
   c.globalAlpha*=fade;c.fillStyle=color;
   c.shadowColor=rgba(s.tint,.53);c.shadowBlur=14;
   write(c,q.title,0,q.y);
   c.shadowBlur=0;
   if(sub){
     const cap=q.note.width/2+19;
     if(q.note.rows.length===1&&cap<w*.41)for(const dir of [-1,1])flare(c,dir*cap,q.subY+q.note.height/2,6,s.tint,.92);
     write(c,q.note,0,q.subY)
   }
   c.restore()
 }
 function revealCard(c,w,s,a,k,prompt,face,img){
   const letter=a.type==='letter',hue=s.tint,ink=s.ink||mix(hue,'#fffcf5',.85);
   const iw=w*.84,pad=iw*.086,inside=iw-2*pad,limit=630,cy=515;
   const first=letter?(s.recipient.trim()||s.title):img?(a.type==='gift'?'A little gift':'Us, together'):'';
   const msg=letter?s.letter:a.text,last=letter?s.signed:'';
   c.save();
   const box=memo('panel',[w,face,first,msg,last,letter,!!img],()=>{
     const head=fit(c,face,first,inside,66,letter?34:30,22);
     const sign=fit(c,face,last,inside,64,30,21);
     const gap=22,art=img?0:letter?0:73;
     const fixed=pad*2+head.height+sign.height+(head.height?gap:0)+(sign.height?gap:0)+(art?art+gap:0);
     const caption=fit(c,face,msg,inside,limit-fixed-(img?220:0),letter?28:img?25:31);
     const imageH=img?min(caption.height?362:430,limit-fixed-caption.height-(caption.height?gap:0)):0;
     const height=max(letter?369:300,fixed+caption.height+imageH+(img&&caption.height?gap:0));
     return {head,sign,caption,art,imageH,height,gap}
   });
   const {head,sign,caption,art,imageH,height:ih,gap}=box,x=-iw/2,y=-ih/2;
   // Keep the heading bright when the rest of the stage dims.
   const veil=c.createLinearGradient(0,171,0,270);
   veil.addColorStop(0,'rgba(4,3,11,0)');veil.addColorStop(1,'rgba(4,3,11,'+(.68*k)+')');
   c.fillStyle=veil;c.fillRect(-w/2,0,w,1000);
   c.translate(0,cy);c.scale(.91+.09*k,.91+.09*k);c.globalAlpha*=k;
   const g=c.createLinearGradient(0,y,0,-y);
   g.addColorStop(0,mix('#171424',hue,.14));g.addColorStop(1,'#12101f');
   c.shadowColor=rgba(hue,.28);c.shadowBlur=38;c.lineWidth=1.6;
   softRect(c,x,y,iw,ih,22,g,rgba(hue,.82));c.shadowBlur=0;
   c.lineWidth=.8;softRect(c,x+9,y+9,iw-18,ih-18,16,null,rgba(hue,.36));
   for(const dir of [-1,1])for(const sy of [-1,1])flare(c,dir*(iw/2-21),sy*(ih/2-21),6,s.ink||'#ffe1ef');
   c.fillStyle=ink;
   let top=y+pad,bottom=-y-pad;
   if(head.height){write(c,head,letter?x+pad:0,top,letter?'left':'center');top+=head.height+gap}
   if(sign.height){write(c,sign,-x-pad,bottom-sign.height,'right');bottom-=sign.height+gap}
   if(img){drawFit(c,img,0,top+imageH/2,inside,imageH);top+=imageH+gap}
   if(art){drawFit(c,pickMedia(a,s),0,top+art/2,art,art);top+=art+gap}
   write(c,caption,letter?x+pad:0,top+(bottom-top-caption.height)/2,letter?'left':'center');
   if(prompt)textFit(c,ui('Tap to return'),0,-y+32,22,min(330,iw),3,'#fff2f5');
   c.restore()
 }
 function dedication(c,w,s,k){
   const face=cardFace(s),width=min(w*.88,650),inner=width*.875;
   c.save();c.globalAlpha*=k;
   const {to,body,from}=memo('dedication',[w,s.recipient,s.letter,s.signed,face],()=>({
     to:fit(c,face,s.recipient,inner,45,27,22),
     body:fit(c,face,s.letter,inner,119,25),
     from:fit(c,face,s.signed,inner,44,26,21)
   }));
   const height=clamp(to.height+body.height+from.height+81,183,267);
   const x=-width/2,y=-height/2,ink=s.ink||'#fff6ed';
   c.translate(0,765+(1-k)*26);
   const wash=c.createLinearGradient(0,y,0,-y);
   wash.addColorStop(0,mix('#100e21',s.tint,.15));wash.addColorStop(1,'#110d1c');
   c.shadowColor=rgba(s.tint,.42);c.shadowBlur=22;
   softRect(c,x,y,width,height,18,wash,rgba(s.tint,.76));c.shadowBlur=0;
   softRect(c,x+7,y+7,width-14,height-14,14,null,rgba(s.tint,.28));
   for(const side of [-1,1])flare(c,side*(width/2-21),y+22,6.4,'#ffe4b8');
   c.fillStyle=ink;
   write(c,to,-inner*.5+9,y+24,'left');
   write(c,body,0,(to.height-from.height-body.height)*.5);
   write(c,from,inner*.5-9,-y-24-from.height,'right');
   c.restore()
 }
 return {heading,revealCard,dedication}
})();

function typography(c,t,s,wide,w,fade,cardShown){
 if(fade<.002)return;
 const face=cardFace(s);
 let color=s.ink||(s.kind===1?'#fff1d7':mix(s.tint,'#fff5f1',.69)),head=s.title.trim(),note=s.note.trim();
 c.save();c.globalAlpha*=fade;
 if(!wide&&w<=640){c.restore();return storyType.heading(c,w,s,fade,color,face)}
 const centerTitle=wide&&(s.kind===1||s.kind===2)&&!s.endLetter;
 let sx=wide?w*.221:0,y=wide?(centerTitle?(note?411:450):337):(note?64:83),mw=wide?w*.43:min(771,w*.93);
 c.fillStyle=color;c.shadowColor=rgba(s.tint,.53);c.shadowBlur=15;
 if(head){
  let scale=s.fontSize/100;
  let width=min(mw,(wide?805:692)*scale);
  c.save();
  c.beginPath();c.rect(sx-width*.57,y-97,width*1.14*clamp(fade*1.06),210);c.clip();
  const han=/[\u3400-\u9fff]/u.test(head);
  if(han)c.letterSpacing=(3.2*scale)+'px';
  textFit(c,head,sx,y,(han?88:s.font===0?113:77)*scale,width,face,color,'center',wide?145:(note?(han?78:82):100));
  c.restore()
 }
 c.shadowBlur=0;
 const subY=wide?y+100:128;
 if(note){
  let txt=note;let scale=s.fontSize/100;
  let n=wide?34:25;setFont(c,n*scale,face);c.letterSpacing='3px';
  let cap=clamp(c.measureText(txt).width/2+31,68,mw*.415);
  if(cap+22<mw/2){
    for(let dir of [-1,1])flare(c,sx+dir*cap,subY,7,s.tint,.96)
  }
  textFit(c,txt,sx,subY,n*scale,min(mw-8,cap*2-32),face,color,'center',wide?52:35);
  c.letterSpacing='0px'
 }
 if(wide&&s.endLetter&&!cardShown){
  let ink=s.ink||'#fff3f8',f=clamp((fade-.1)*1.15);c.globalAlpha*=f;
  textFit(c,s.recipient,sx-mw*.39,518,35,mw*.83,face,ink,'left');
  multi(c,s.letter,sx-mw*.39,654,mw*.8,197,30,face,ink,'left');
  textFit(c,s.signed,sx+mw*.39,796,31,mw*.8,face,ink,'right')
 }
 c.restore()
}
function layout(width,forced=false){
 let wide=width>=1505||forced;let scale=wide?1.12:min(1,(width-10)/632);
 if(!wide&&width<640)scale=max(.76,scale);
 return {wide,scale,dx:wide?-width*.208:0,dy:wide?-107:(1-scale)*490}
}
function reveal(c,w,s,popup,k,safe=false){
 let a=popup;if(!a||!k)return;
 const face=cardFace(s);
 const wide=w>=1505,r=min(1,w/777),h=s.ink||'#ffe1ef',img=['photo','gift'].includes(a.type)?uploadedImage(a,'picture'):null,full=a.type==='letter';
 if(w<=640)return storyType.revealCard(c,w,s,a,k,safe,face,img);
 const iw=img?640:590,ih=img?805:full?537:420,x=-iw/2,y=-ih/2;
 c.save();c.fillStyle='rgba(4,3,11,'+((wide?.10:.69)*k)+')';c.fillRect(-w/2,0,w,1000);
 c.translate(wide?w*.216:0,wide?468:490);c.scale(r*(.86+.14*k),r*(.86+.14*k));c.globalAlpha=k;
 let hue=s.tint;
 let g=c.createLinearGradient(0,y,0,-y);g.addColorStop(0,mix('#171424',hue,.14));g.addColorStop(1,'#12101f');
 c.shadowColor=rgba(hue,.26);c.shadowBlur=45;c.lineWidth=2;softRect(c,x,y,iw,ih,28,g,rgba(hue,.77));c.shadowBlur=0;
 c.lineWidth=1;softRect(c,x+12,y+12,iw-24,ih-24,21,null,rgba(hue,.32));
 for(let dir of [-1,1]){
  flare(c,dir*(iw/2-27),y+27,8,h);flare(c,dir*(iw/2-27),-y-27,8,h)
 }
 const ink=s.ink||mix(hue,'#fffcf5',.85);
 if(full){
   textFit(c,s.recipient||s.title,x+59,y+97,45,iw-116,face,ink,'left');
   multi(c,s.letter,x+59,0,iw-118,219,36,face,ink,'left');
   textFit(c,s.signed,-x-59,-y-93,40,iw-118,face,ink,'right')
 }else if(img){
   let hi=a.text?507:608;
   textFit(c,a.type==='gift'?'A little gift':'Us, together',0,y+76,39,iw-100,face,ink);
   drawFit(c,img,0,y+137+hi/2,iw-96,hi);
   if(a.text)multi(c,a.text,0,-y-83,iw-100,117,32,face,ink)
 }else{
   drawFit(c,pickMedia(a,s),0,y+93,101,101);
   multi(c,a.text,0,42,iw-118,214,40,face,ink)
 }
 c.restore();
 if(safe){
   c.save();c.translate(wide?w*.216:0,(wide?468:490)+ih/2*r+37);textFit(c,ui('Tap to return'),0,0,25,330,3,'#fff2f5');c.restore()
 }
}
function presence(c,t,s,p){
 if(!p||!p.trace?.length)return;
 let h=s.beam||s.tint,q=p.trace.at(-1),path=p.trace.map(m=>[m.x,m.y]);
 let fade=clamp(p.fade??1);
 c.save();c.globalAlpha*=fade;c.globalCompositeOperation='lighter';
 light(c,q.x,q.y,157,h,.32);
 if(path.length>1)trail(c,path,h,1.4,1.5,t);
 else shooting(c,q.x,q.y,h,1.12);
 if(p.pulse!=null&&p.pulse>=0&&p.pulse<1){
   let k=p.pulse;
   for(let i=0;i<92;i++){
     let v=starSet[i],r=(48+180*v.x)*(1-(1-k)**3);
     let x=p.bx+r*cos(v.a),y=p.by+r*sin(v.a)+88*k*k;
     flare(c,x,y,3+v.k*7,h,(1-k)**1.6)
   }
 }c.restore()
}
function scene(target,t,o={}){
 const c=target.getContext('2d',{alpha:false}),w=target.width*1000/target.height;
 let s=o.s||S;const focus=o.motion?.trace?.at(-1);
 if(focus)s={...s,guide:clamp(focus.x*.005+(focus.y-522)*.002,-3,3)*(o.motion.fade??1)};
 c.setTransform(target.height/1000,0,0,target.height/1000,target.width*.5,0);
 const {wide,scale,dx,dy}=layout(w);
 const invitation=wide?0:o.invitation||0;
 const small=!!o.thumb;
 const intro=o.intro&&s.opening!=='none',a=intro?t*s.introRate:10;
 const stars=!intro&&o.stars?.spread>0?o.stars:null;
 const spread=stars?.spread??0,crown=1-ease(spread,.02,.81),original=s;
 const lens=stars?starField.camera(w,spread):null,span=stars?w/lens.scale:0;
 const bodies=stars?starField.populate(t,s,stars,span):null;
 if(stars)s={...s,items:[],guide:stars.turn*.83*spread,snow:s.snow*(1-.84*spread)};
 const shot=intro?ascent.pose(a,t,s):null;
 if(shot)s=shot.s;
 const direct=intro&&s.opening==='direct';
 const globe=intro&&s.opening==='globe',motif=intro&&!!motifId[s.opening];
 const flight=intro&&s.opening==='sleigh';
 const form=shot||globe?1:direct?ease(a,.7,6.16):flight?ease(a,4.28,6.84):motif?ease(a,2.4,6.32):ease(a,3.42,6.48);
 const show=shot?shot.reveal:globe?1:direct?ease(a,0,1.08):flight?ease(a,4.16,4.93):motif?ease(a,2.34,3.49):ease(a,3.05,3.58);
 const transition=stars?crown:shot?shot.reveal:globe?1:flight?ease(a,5.91,7.17):ease(a,5.34,6.85);
 const head=intro?ease(a,6.55,8.29):1-ease(spread,0,.64);
 back(c,w,s,t,small);
 if(intro){
   winterFlight.sky(c,shot&&flight?shot.clock:a,s,w,flight);
   festiveSky(c,a,s,w)
 }
 c.save();
 if(stars){
    c.translate(lens.dx,lens.dy);c.scale(lens.scale,lens.scale)
 }else if(o.showcase){
    c.translate(0,-125);c.scale(1.15,1.15)
 }else if(small){
    c.translate(0,-148);c.scale(1.18,1.18)
 }else{
   const pan=shot?.follow?shot.release:wide&&intro?ease(a,5.68,7.95):1;
   const mini=min(scale,.565);
   const k=lerp(scale,mini,invitation);
   c.translate(dx*pan,lerp(dy,424-500*mini,invitation));c.scale(k,k)
 }
 const insideGlobe=globe&&!shot&&a<5.42;
 if(insideGlobe){
   globeLayer(c,a,s,false);
   const {push,cy}=globePose(a),z=lerp(.393,1,push);
   c.save();c.translate(0,lerp(cy+4,514,push));c.scale(z,z);c.translate(0,-514)
 }
 const floorFade=stars?1-ease(spread,0,s.base==='gifts'?.24:.77):shot?shot.ground:globe?1:direct?ease(a,.1,2.12):flight?ease(a,4.25,6.67):s.base&&s.base!=='auto'?ease(a,3.47,6.21):ease(a,.51,3.45);
 const groundWidth=small||o.showcase?Infinity:w/scale;
 const clock=shot?shot.clock:a;
 if(shot){
   if(globe)globeLayer(c,clock,s,false);
   if(flight)winterFlight.ride(c,clock,s,small);
   else if(motif)drawMotif(c,clock,s);
   else if(s.opening==='gift')giftReveal(c,clock,s);
   else if(s.opening==='light')openingFX(c,clock,s);
   c.save();ascent.camera(c,shot,scale,dy,w)
 }
 treeGround(c,t,s,false,small,floorFade,groundWidth);
 if(stars)starField.layer(c,t,original,stars,span,bodies,false);
 if(!shot){
   if(flight)winterFlight.ride(c,a,s,small);
   else if(motif)drawMotif(c,a,s);
   else if(intro&&!globe&&!direct)openingFX(c,a,s)
 }
 const alpha=s.kind===0?show*crown:shot||stars?0:show*(1-transition);
 if(alpha>.002||transition>.002||stars&&spread<.99){
   c.save();c.globalCompositeOperation='lighter';
   light(c,0,611,370,s.tint,crown*show*.14*(shot?ease(shot.p,0,.72):1),440);c.restore();
   const band=stars?1-ease(spread,.07,.85):shot?shot.p:globe?1:ease(a,flight?5.76:5.3,7.12),appear=shot||globe?1:ease(a,6.1,7.15);
   const trailVisible=s.kind!==1||s.band==='silk';
   if(trailVisible)ribbonLight(c,t,s,band,true);
   if(alpha>.002){
     const source=form>=1?null:flight?{id:6,drop:ease(a,4.24,5.78)}:motif?motifCloud(s.opening,a):null;
     dust(c,t,s,form,direct?ease(a,0,1.15):ease(a,3.14,3.88),alpha,small?.54:(o.high?1.28:.955),source)
   }
   if(s.kind!==0&&transition>0){
     c.save();c.globalAlpha=transition;
     if(s.kind===1)spruce(c,t,s,transition,appear,band,!!o.edit,small);
     if(s.kind===2)silkTree.render(c,t,s,small,!!o.high);
     if(s.kind===3)fairyStrands(c,t,s,true,small);
     c.restore()
   }
   if(!small&&lightTree(s))drawDecos(c,t,s,appear,false,0);
   if(s.kind===3&&transition>0){
     c.save();c.globalAlpha=transition;fairyStrands(c,t,s,false,small);c.restore()
   }
   if(!small&&s.kind!==1)drawDecos(c,t,s,appear,false,1);
   if(trailVisible)ribbonLight(c,t,s,band,false);
   topPiece(c,t,s,stars?1-ease(spread,.15,.92):shot?shot.size:globe?1:ease(a,6.03,6.8));
   if(!small&&s.kind!==1)drawDecos(c,t,s,appear,!!o.edit,2);
 }
 treeGround(c,t,s,true,small,floorFade,groundWidth);
 if(stars)starField.layer(c,t,original,stars,span,bodies,true);
 if(shot){
   ascent.sparks(c,shot);c.restore();
   if(globe)globeLayer(c,clock,s,true)
 }
 if(insideGlobe){c.restore();globeLayer(c,a,s,true)}
 if(!small&&!o.showcase)presence(c,t,s,o.motion);
 c.restore();
 if(shot)ascent.air(c,w,shot);
 if(!small){falling(c,w,s,t);if(!o.showcase)typography(c,t,s,wide,w,head*(wide&&o.popup?1-(o.reveal??1):1),false)}
 if(bodies?.held){
   c.save();c.translate(lens.dx,lens.dy);c.scale(lens.scale,lens.scale);
   starField.foreground(c,t,original,span,bodies.held);c.restore()
 }
 if(invitation>.001)storyType.dedication(c,w,s,invitation);
 if(o.popup)reveal(c,w,s,o.popup,o.reveal??1,o.prompt);
 c.setTransform(1,0,0,1,0,0)
}

