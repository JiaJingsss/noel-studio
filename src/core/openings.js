// The motifs and their particles use the same 1000-unit stage as the tree.
// All samples are functions of time. Seeking and video capture need no history.
function introTone(s){
 // The tree supplies the body colour. Each material adds its own reflections.
 return s.tint
}
function strokeLight(c,h,size=1,glow=1){
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';c.lineJoin='round';
 for(const [w,a,color] of [[14,.046,h],[6,.12,h],[2.45,.27,h],[1,.79,mix(h,'#ffffff',.61)]]){
  c.strokeStyle=rgba(color,a*glow);c.lineWidth=size*w;c.stroke()
 }
 c.restore()
}
function introArc(c,x,y,r,ry,h,a=1,start=0,end=TAU,w=1){
 c.save();c.globalAlpha*=a;c.beginPath();c.ellipse(x,y,r,ry,0,start,end);strokeLight(c,h,w);c.restore()
}
function introJewel(c,x,y,r,h,t){
 c.save();c.translate(x,y);c.rotate(.05*sin(t));
 light(c,0,0,r*2.8,h,.54);
 for(let k=0;k<8;k++){
  const a=PI*k/4,b=a+PI/8,d=k%2?.42:k%4===2?.75:1;
  c.beginPath();c.moveTo(0,-r*d);c.lineTo(r*.22*sin(PI/8),-r*.22*cos(PI/8));c.lineTo(0,0);
  c.lineTo(-r*.22*sin(PI/8),-r*.22*cos(PI/8));c.closePath();
  c.fillStyle=k%2===0?'#fffdf8':h;c.fill();c.rotate(PI/4)
 }
 light(c,0,0,r*.59,'#ffffff',1);c.restore()
}
function introAtmosphere(c,t,h){
 c.save();c.globalCompositeOperation='lighter';
 const alpha=c.globalAlpha,pearl=mix(h,'#fffcf4',.68);
 for(let i=0;i<248;i++){
  let p=starSet[154+i],r=48+324*sqrt(p.x),a=p.a+t*(.04+.14*p.k);
  let x=cos(a)*r,y=480+sin(a)*r*.92+12*cos(t*1.4+p.a);
  let z=pow(.5+.5*sin(p.a*32+t*(1+p.s*2)),4),b=1+1.6*p.v;
  c.globalAlpha=alpha*(.19+.66*z)*(.38+.62*p.s)*(1-ease(r,285,370));
  if(i%23===0)flare(c,x,y,6+z*6,h);
  else if(i%7===0)light(c,x,y,b*5,h,.86);
  else{c.fillStyle=i%3?h:pearl;c.fillRect(x,y,b,b)}
 }
 c.restore()
}
// A pair of comets share a single path, meeting at the point of the heart.
function heartXY(a){
 return [207*sin(a)**3,456-12.8*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]
}
function heartIntro(c,t,h){
 let progress=clamp((t-.27)/1.69),unlace=ease(t,2.32,3.78);
 let pulse=1+.067*exp(-(((t-2.1)*8)**2))+.019*sin(4*t);
 c.save();c.globalCompositeOperation='lighter';c.translate(0,-155*unlace);
 c.translate(0,476);c.scale(pulse-.49*unlace,pulse-.49*unlace);c.translate(0,-476);
 for(let side of [-1,1]){
  let col=side===1?h:mix(h,'#ffdfb4',.24);
  let k=ease(t,0,.29);
  let arc=[];
  for(let i=0;i<=46;i++){
   let u=i*k/46;
   arc.push([side*336*(1-u),lerp(215,392,u)-77*sin(u*PI)])
  }
  if(t<.94){
   c.save();c.globalAlpha*=1-ease(t,.25,.94);
   trail(c,arc,col,.78,1,t,k<1);c.restore()
  }
  if(!progress)continue;
  const start=PI*(1-(1-progress)**1.22);
  for(let strand=-2;strand<=2;strand++){
   c.beginPath();
   for(let j=0;j<=185;j++){
    let u=start*j/185,[x,y]=heartXY(u);
    const f=sin(u)*strand;
    x+=f*(5+5*sin(4*u+strand*.8+t*2.7));
    y+=f*(6+7*cos(5*u+t*3.3)); if(j)c.lineTo(x*side,y);else c.moveTo(x*side,y)
   }
   strokeLight(c,col,strand===0?2:.85,strand===0?.87:.44)
  }
  const a0=c.globalAlpha;
  for(let i=0;i<1350;i++){
   let p=starSet[i],a=p.x*PI;if(a>start)continue;
   let [x,y]=heartXY(a),r=(2+p.s**4*43)*(.44+sin(a))*(1+unlace*3);
   x=side*(x+sin(p.a+t*.86)*r);y+=cos(p.a+t*.86)*r-10*unlace;
   c.globalAlpha=a0*(.38+.61*cos(p.a*5+t*2.3)**2);
   if(i%48===1)flare(c,x,y,4+8*p.k,col);
   else{let sz=1+2*p.k;c.fillStyle=i%4?col:'#fffbf1';c.fillRect(x,y,sz,sz);if(i%6===0)light(c,x,y,10,col,.58)}
  }
  c.globalAlpha=a0;
  let [x,y]=heartXY(start);shooting(c,x*side,y,col,1.26-.87*ease(t,1.93,2.4))
 }
 if(t>1.93){
  let u=ease(t,1.93,2.83);
  light(c,0,540,256,h,.48*sin(u*PI));
  c.save();c.globalAlpha*=(1-u)*.52;
  c.translate(0,480);c.scale(1+u*.43,1+u*.43);c.translate(0,-480);
  c.beginPath();for(let i=0;i<=180;i++){const [x,y]=heartXY(TAU*i/180);c.lineTo(x,y)}
  strokeLight(c,h,1.1);c.restore();
  flare(c,0,671,32,h,1-u)
 }
 c.restore()
}
// Sixfold branching. The growing tips and loose foreground crystals turn at different rates.
function crystalBranch(c,r,u,h,full){
 for(let i=0;i<6;i++){
  c.rotate(PI/3);
  c.beginPath();
  c.moveTo(0,0);c.lineTo(0,-r*u);
  for(let sign of [-1,1]){
   for(const [p,len] of [[.24,.31],[.44,.13],[.60,.23],[.79,.13]]){
    const f=clamp((u-p)/(len*.96));if(!f)continue;
    let dx=sign*r*.79*len,dy=r*.7*len;
    c.moveTo(0,-p*r);c.lineTo(dx*f,-p*r-dy*f);
    if(full&&f>.44){
     for(let j of [.46,.69]){
      let h1=min(1,max(0,(f-j)*4))*len*r*.25,x=j*dx,y=-p*r-dy*j;
      c.moveTo(x,y-h1);c.lineTo(x,y);c.lineTo(x+sign*h1*.95,y+.12*h1)
     }
    }
   }
   if(full){
    let k=min(u,.91);c.moveTo(0,-r*k);c.lineTo(r*.033*sign,-r*k*.86);c.lineTo(0,-r*k*.62);
    if(u>.28){c.moveTo(0,-r*.28);c.lineTo(r*.152*sign,-r*.257)}
   }
  }
  if(full)strokeLight(c,h,1.6);else{c.lineWidth=max(1,r*.052);c.strokeStyle=h;c.stroke()}
  if(full){
   for(let v of [.24,.59,.79,1]){
    if(u>=v){let d=v===1?10:6;light(c,0,-r*v,d*1.7,h,.97);point(c,0,-r*v,3.5,'#ffffff')}
   }
   introJewel(c,0,-r*u,14,h,i*.8);
   if(u>.91){flare(c,39,-r*.75,7,h);flare(c,-39,-r*.75,7,h)}
  }
 }
}
function snowIntro(c,t,h){
 const u=.12+.88*ease(t,-.09,1.48),v=ease(t,2.21,3.54),r=219*(.76+.24*ease(t,0,1.15)+v*.36);
 const frost=mix(h,'#e1f6ff',.54);
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<16;i++){
  c.save();let p=starSet[i+62],a=i*TAU/16+t*(.1+.18*p.s),d=260+61*p.s-83*v;
  c.globalAlpha*=.35+.6*p.v;
  c.translate(d*cos(a),490+d*sin(a));c.rotate(t*p.v+p.a);crystalBranch(c,9+p.k**3*26,1,h,false);c.restore()
 }
 c.translate(0,490);c.rotate(t*.24+.33+v*.95);
 light(c,0,0,261,h,.24);
 for(let ring=0;ring<3;ring++){
  let d=r*(1.13+ring*.052),a=t*(ring-1)*.42;
  introArc(c,0,0,d,d,h,.43*u,a,a+TAU*u*(ring===1?1:.78),.87)
 }
 for(let i=0;i<260*u;i++){
  let a=TAU*i/260,r0=r*1.18,x=r0*cos(a),y=r0*sin(a);
  if(i%26===0)introJewel(c,x,y,8,h,t);
  else point(c,x,y,i%5?.9:2.3,frost)
 }
 crystalBranch(c,r,u,h,true);
 introJewel(c,0,0,56,h,t);shooting(c,0,0,h,.7+v*1.5);c.restore()
}

// The crescent is the region between two intersecting circles.
function moonIntro(c,t,h){
 const v=ease(t,2.27,3.95),u=ease(t,0,1.22),glint=mix(h,'#fff8ed',.78);
 const cx=-35,cy=422+11*sin(t*1.6)-82*v;
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<25;i++){
  const p=starSet[i+12],q=(t*.39+p.x)%1;
  let x=920*(p.v-.5)-q*510+232,y=80+740*q;
  c.save();c.globalAlpha*=(.34+.46*p.s)*sin(PI*q);
  c.beginPath();c.moveTo(x,y);c.lineTo(x+70*p.k,y-101*p.k);strokeLight(c,h,1);
  flare(c,x,y,3+8*p.v,h);c.restore()
 }
 c.translate(cx,cy);
 const tilt=-.59+(1-u)*.74-.2*v,sz=.65+.35*u;
 c.rotate(tilt);c.scale(sz,sz);light(c,-101,0,262,h,.33);
 // Equal vertical tips at the shared chord.
 const R=201,d=64,ri=178,A=Math.acos((R*R+d*d-ri*ri)/(2*d*R)),B=Math.acos((R*cos(A)-d)/ri);
 const shape=()=>{
   c.beginPath();c.arc(0,0,R,A,TAU-A);c.arc(d,0,ri,-B,B,true);c.closePath()
 };
 shape();
 let g=c.createLinearGradient(-201,0,80,0);
 for(let [f,a] of [[0,.98],[.043,.53],[.24,.1],[.53,.22],[.84,.16],[1,.87]])g.addColorStop(f,rgba(f===0?glint:h,a));
 c.fillStyle=g;c.fill();strokeLight(c,h,2);
 c.save();c.clip();
 for(let j=0;j<7;j++)introArc(c,d,0,ri+5+j*j*2,ri+5+j*j*2,h,.52-j*.05,0,TAU,.69);
 for(let i=0;i<1200;i++){
  let p=starSet[i],r=R*sqrt(p.x),x=r*cos(p.a),y=r*sin(p.a),z=.4+.6*cos(p.a+t)**2;
  c.fillStyle=glint;c.fillRect(x,y,.8+p.s*2,.8+p.s*2);
  if(i%18===0)flare(c,x,y,8+p.s*5,h,z)
 }
 c.restore();
 for(let k=0;k<4;k++)introArc(c,0,0,212+k*7,212+k*7,h,.47-k*.07,A+.4*k,TAU-A-.19*k,1.1);
 for(let i=0;i<76;i++){
  let a=lerp(A,TAU-A,i/75);
  const x=218*cos(a),y=218*sin(a);
  if(i%9===0)introJewel(c,x,y,8,h,t);else point(c,x,y,1.25,h)
 }
 flare(c,R*cos(A),-R*sin(A),25,glint);flare(c,R*cos(A),R*sin(A),16,h);
 c.restore();
 c.save();c.globalCompositeOperation='lighter';c.translate(cx,cy);
 for(const [j,x,y,len,size] of [[0,-120,161,115,13],[1,-24,200,154,21],[2,93,175,102,12],[3,165,-95,201,27],[4,82,-146,145,52]]){
  let s=ease(t,.28+j*.13,.95+j*.16);if(!s)continue;
  c.save();
  c.translate(x,y);c.rotate(.05*sin(t*2.3+j));
  let l=len*s;
  if(j<3){
   c.beginPath();c.moveTo(0,0);c.lineTo(0,l);strokeLight(c,h,1.1,.78);
   for(let i=1;i<l/14;i++)point(c,0,i*14,i%3?1.4:2.7,glint)
  }
  c.translate(0,l+v*v*(453-j*44));
  introJewel(c,0,0,size*(.78+.21*sin(t*2+j)),h,t);
  if(j===4){introArc(c,0,0,35,35,h,.65);shooting(c,0,0,h,.57)}
  c.restore()
 }
 c.restore()
}
// A continuous strip with a changing normal, a satin highlight and two fine selvages.
function silkPoint(u,t){
 let v=ease(t,2.23,5.21);
 let radius=lerp(113+109*sin(u*PI)+37*cos(u*PI),16+(1-u)*273,v);
 let a=u*TAU*(2.32+1.53*v)+t*1.06-1.05,z=sin(a);
 let x=radius*cos(a),y=lerp(750,231,u)+radius*.239*z+(1-u)*75*v;
 let tilt=sin(a*1.58+t*.77)*.57;
 let w=(37+17*cos(a*1.45+t))*(.58+.42*cos(a-.45)**2)*(1-.52*v)*(.04+.96*ease(u,0,.062));
 return [x,y,z,w*sin(tilt),w*cos(tilt)]
}
function silkIntro(c,t,h){
 const u=clamp(.15+t*.435),count=460,edge=mix(h,'#fff9e9',.51);
 let segments=[],tip=silkPoint(0,t);
 for(let i=1;i<=Math.ceil(count*u);i++){
  let a=tip,b=silkPoint(min(i/count,u),t);segments.push([a,b,i]);tip=b
 }
 segments.sort((l,r)=>l[0][2]-r[0][2]);
 c.save();c.lineCap='round';
 for(const [p,q,i] of segments){
  let [x,y,z,dx,dy]=p,[X,Y,,DX,DY]=q,near=.52+.47*z;
  let shift=(X-x>=0?.61:-.61),l=.16+.76*near;
  let v=cos(i*.044-t*1.8)**4;
  let g=c.createLinearGradient(x-dx,y-dy,x+dx,y+dy);
  g.addColorStop(0,rgba(edge,l));g.addColorStop(.05,rgba(h,l*.76));
  g.addColorStop(.23,rgba(h,l*(.29+.32*v)));g.addColorStop(.57,rgba(h,l*.29));
  g.addColorStop(.82,rgba(edge,l*(.43+.45*v)));g.addColorStop(1,rgba(h,l*.47));
  c.beginPath();c.moveTo(x-dx-shift,y-dy);c.lineTo(X-DX+shift,Y-DY);c.lineTo(X+DX+shift,Y+DY);c.lineTo(x+dx-shift,y+dy);c.closePath();
  c.fillStyle=g;c.fill();
  c.beginPath();
  for(let off of [-1,-.86,.82,1]){c.moveTo(x+dx*off,y+dy*off);c.lineTo(X+DX*off,Y+DY*off)}
  c.strokeStyle=rgba(edge,.18+.62*near);c.lineWidth=1.2;c.stroke()
 }
 c.globalCompositeOperation='lighter';
 for(let lane of [-1,1]){
  c.beginPath();
  for(let i=0;i<=195;i++){
   let p=silkPoint(i/195*u,t),off=lane*(1.26+.41*sin(i*.083+t*2));
   const x=p[0]+off*p[3],y=p[1]+off*p[4];
   if(i)c.lineTo(x,y);else c.moveTo(x,y)
  }
  strokeLight(c,h,1.6,.84)
 }
 for(let i=0;i<1100;i++){
  let v=starSet[i],k=v.x;if(k>u)continue;
  let [x,y,z,dx,dy]=silkPoint(k,t),f=2*v.v-1;
  x+=f*dx+v.s**2*48*cos(v.a+t);y+=f*dy+v.s**2*47*sin(v.a+t);
  if(i%33===0)flare(c,x,y,6+v.k*7,h);
  else{c.fillStyle=i%4?edge:'#ffffff';c.fillRect(x,y,1+v.k,1+v.k);if(i%7===0)light(c,x,y,15,h,.39)}
 }
 shooting(c,tip[0],tip[1],h,1.05);c.restore()
}

// The envelope flap is hinged at y=-108. The insert moves behind the folds.
function letterIntro(c,t,h){
 const lift=ease(t,1.2,2.43),v=ease(t,2.37,3.83),open=ease(t,.55,1.49);
 const ivory=mix(h,'#fffcf1',.8),ink=mix(h,'#090d19',.84);
 c.save();c.translate(0,511+lift*66+v*149+sin(t*2)*7);
 c.rotate(.055*(1-lift)*cos(t*2));const size=.82+.18*ease(t,0,1.18);c.scale(size,size);
 light(c,0,48,364,h,.29,202);light(c,0,115,230,h,.48,30);
 const panel=(pts,colors,stroke=ivory)=>{
  const g=c.createLinearGradient(-116,-137,91,135);
  colors.forEach((q,i)=>g.addColorStop(i/(colors.length-1),q));
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.closePath();
  c.fillStyle=g;c.fill();c.lineJoin='round';c.lineWidth=1.8;c.strokeStyle=stroke;c.stroke();strokeLight(c,h,.9,.34)
 };
 const brass=mix(h,'#ffdfa6',.33),pale=mix(h,'#fffbf7',.32);
 let depth=mix(h,ink,.62),face=mix(h,ink,.37);
 const tip=-108+152*cos(open*PI);
 function flap(){
  panel([[-210,-108],[210,-108],[0,tip]],open<.5?[pale,face,depth]:[brass,ink,face]);
  if(open<.48){
   c.save();c.translate(0,tip-14);c.scale(1,abs(cos(open*PI)));
   light(c,0,0,62,h,.8);point(c,0,0,33,brass);point(c,0,0,29,depth);point(c,0,0,27,face);
   c.beginPath();c.moveTo(0,14);c.bezierCurveTo(-37,-10,-8,-22,0,-9);c.bezierCurveTo(8,-22,37,-10,0,14);c.fillStyle=ivory;c.fill();c.restore()
  }
 }
 softRect(c,-210,-108,420,239,7,ink,pale);
 if(open>.5)flap();
 if(open>.49){
  c.save();c.translate(0,1-159*lift-v*270);c.rotate(-.061*lift);
  c.globalAlpha*=1-ease(t,2.48,3.41);
  const paper=c.createLinearGradient(-144,-92,122,117);
  paper.addColorStop(0,mix(ink,h,.52));paper.addColorStop(.38,ink);paper.addColorStop(1,mix(ink,h,.36));
  softRect(c,-177,-106,354,218,8,paper,ivory);
  softRect(c,-168,-97,336,200,6,null,brass);
  for(let m of [-1,1])for(let n of [-1,1])introJewel(c,m*161,n*90,8,ivory,t);
  c.save();c.globalCompositeOperation='lighter';c.beginPath();
  let track=[];
  for(let i=0;i<=93;i++){
   let u=i/93;track.push([cos(3.7*u*TAU)*69*u,-58+u*136+8*u*sin(3.7*u*TAU)])
  }
  trail(c,track,brass,.84,.75,t,false);
  for(let i=0;i<140;i++){
   let p=starSet[i],q=.74*p.x+.26*p.v;
   point(c,138*(p.s-.5)*q,-57+q*134,p.k*1.72,ivory)
  }
  for(let i=0;i<14;i++){
   let p=starSet[92+i];
   flare(c,(72+68*p.k)*(i%2?1:-1),122*(p.x-.5),3+6*p.v,brass)
  }
  introJewel(c,0,-64,24,brass,t);c.restore();c.restore()
 }
 panel([[-210,-108],[0,45],[210,-108],[210,128],[-210,128]],[face,pale,depth]);
 panel([[-210,128],[-17,-1],[17,-1],[210,128]],[depth,pale,face]);
 c.beginPath();c.moveTo(-193,111);c.lineTo(-9,-10);c.lineTo(9,-10);c.lineTo(193,111);
 c.strokeStyle=ivory;c.lineWidth=1;c.stroke();
 if(open<=.5)flap();
 else{introJewel(c,0,24,17,h,t);introArc(c,0,24,22,22,h,.88,0,TAU,.8)}
 flare(c,-209,-105,13,h);flare(c,209,126,11,h);
 c.restore();
 if(t>1){
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<234;i++){
   let p=starSet[i+125],u=((t-1)*.47-p.x*.56);if(u<=0||u>=1)continue;
   let x=cos(p.a+u*2)*(110+u*186),y=523-u*(157+261*p.s)+25*sin(p.a+t);
   let z=sin(PI*u);if(i%13===0)introJewel(c,x,y,12*z,ivory,t);else{light(c,x,y,10,h,.67*z);point(c,x,y,z*1.8,ivory)}
  }c.restore()
 }
}
// A glass shell and foot surround the actual animated tree. The virtual camera
// moves inside the sphere while the tree grows to its full stage coordinates.
function globePose(t){
 const push=ease(t,2.39,5.42),zoom=.91+.09*ease(t,0,2)+3.34*push**2;
 return {push,zoom,cy:443+7*sin(t*1.54)-35*push}
}
function globeLayer(c,t,s,front){
 if(t>5.48)return;
 const h=introTone(s),gold=mix(h,'#ffeac3',.4),cold=mix(h,'#daf4ff',.42);
 const ink=mix(h,'#070a15',.88),pearl=mix(h,'#fffcf7',.76);
 let {push,zoom,cy}=globePose(t);
 c.save();c.translate(0,cy);c.scale(zoom,zoom);c.globalAlpha*=1-ease(t,3.44,5.37);
 const R=256;
 function disk(){c.beginPath();c.arc(0,0,R,0,TAU)}
 if(!front){
  // Keep the selected landscape visible through the glass, even on the push in.
  light(c,0,7,334,h,.14*(1-push));
  disk();
  const g=c.createRadialGradient(-19,-10,80,0,0,R);
  g.addColorStop(0,rgba(h,0));g.addColorStop(.66,rgba(h,.055));
  g.addColorStop(.91,rgba(ink,.28));g.addColorStop(1,rgba(cold,.56));
  c.fillStyle=g;c.fill();c.save();c.clip();
  light(c,0,136,283,h,.26,92);
  c.beginPath();c.moveTo(-245,126);c.bezierCurveTo(-127,79,-91,141,39,125);c.quadraticCurveTo(137,94,239,104);c.lineTo(251,262);c.lineTo(-251,262);c.closePath();
  const snow=c.createLinearGradient(0,107,0,219);
  snow.addColorStop(0,pearl);snow.addColorStop(.4,cold);snow.addColorStop(1,mix(ink,h,.28));
  c.fillStyle=snow;c.fill();
  if(s.riseLine!=null&&t<4.3){
    // A suspended star drops onto the snow as we enter the globe.
    c.globalCompositeOperation='lighter';c.globalAlpha*=1-ease(t,3.56,4.3);
    const q=ease(t,2.38,4.03),x=32*sin(q*TAU)*sin(q*PI),y=-39+9*cos(t*2.6)+154*q;
    light(c,x,118,98,gold,.43,12);introJewel(c,x,y,39-26*q,gold,t);
    introArc(c,x,y,55-35*q,15-9*q,gold,.69,t,t+PI*1.64)
  }
  c.restore()
 }else{
  c.save();disk();c.clip();
  const g=c.createRadialGradient(0,0,156,0,0,R);
  g.addColorStop(0,rgba(h,0));g.addColorStop(.68,rgba(h,.06));
  g.addColorStop(.86,rgba(cold,.15));g.addColorStop(1,rgba(pearl,.62));
  c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R);c.globalCompositeOperation='lighter';
  for(let i=0;i<468;i++){
   let p=starSet[i],z=p.s**3,a=t*(.35+.55*p.v)+p.a;
   let x=488*(p.x-.5)+19*cos(a*3),y=((p.y*520+t*(21+z*64))%520)-260;
   if(y>162)continue;
   if(z>.88)light(c,x,y,7,cold,.75);else point(c,x,y,.64+z*1.3,pearl)
  }
  for(let [ang,r,span,size] of [[3.98,233,.56,10],[3.51,243,.29,4],[5.66,244,.39,5],[.48,239,.24,8]]){
   c.save();c.rotate(ang+.04*sin(t));c.fillStyle=rgba(pearl,.37);c.beginPath();
   c.moveTo(r*cos(span),-r*sin(span));c.quadraticCurveTo(r*(2-cos(span))+size,0,r*cos(span),r*sin(span));c.quadraticCurveTo(r*(2-cos(span))-size*2,0,r*cos(span),-r*sin(span));c.fill();c.restore()
  }
  c.restore();introArc(c,0,0,R,R,cold,.84,0,TAU,2.2);introArc(c,0,0,R-8,R-8,cold,.49);
  for(const [x,y] of [[-172,-190],[-246,-72],[233,-99],[213,144]])flare(c,x,y,18,h);
  const foot=c.createLinearGradient(-185,0,183,0);
  for(const [f,tone] of [[0,ink],[.08,gold],[.18,mix(h,ink,.43)],[.41,ink],[.68,mix(h,ink,.23)],[.85,mix(h,ink,.65)],[.96,gold],[1,ink]])foot.addColorStop(f,tone);
  light(c,0,317,258,h,.46,26);
  softRect(c,-158,204,316,88,18,foot,gold);
  for(let [y,w] of [[206,168],[219,156],[273,160],[285,173],[297,186]]){
   softRect(c,-w,y,w*2,12,6,foot,gold);light(c,0,y+1,w*.87,gold,.57,3)
  }
  for(let i=-7;i<=7;i++)introJewel(c,i*20,252,i%2===0?10:4,gold,t);
  light(c,-103,224,47,gold,.47)
 }
 c.restore()
}

const motifPainters={heart:heartIntro,snow:snowIntro,moon:moonIntro,silk:silkIntro,letter:letterIntro};
function drawMotif(c,t,s){
 const h=introTone(s);
 let fade=s.opening==='silk'?1-ease(t,3.22,5.71):1-ease(t,2.56,3.71);
 if(fade<=0)return;
 c.save();
 c.globalAlpha=fade*(.35+.65*ease(t,0,.46));
 c.save();introAtmosphere(c,t,h);c.restore();
 motifPainters[s.opening](c,t,h);
 c.restore()
}
// Source positions for the tree's 3D dust. The random seed of each particle
// stays fixed, including when dragging the timeline in the reverse direction.
const motifId={heart:1,snow:2,moon:3,letter:4,silk:5};
function motifCloud(key,t){
 const id=motifId[key],angle=.33+t*.24+ease(t,2.21,3.54)*.95;
 let silk;
 if(id===5) silk=Array.from({length:800},(_,i)=>silkPoint(i/800,t));
 return {id,t,silk,angle,drop:ease(t,2.42,4.38),reverse:id===2||id===3}
}

