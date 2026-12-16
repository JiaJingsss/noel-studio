// Aurora and its reflection use a shared sky map. Only the curtains and sparks move.
const northernScene=(()=>{
 let lake,curtains,rings;
 function atmosphere(){
  const r=random(54853),w=1536,W=1664;
  lake=buf(w,1000);
  const c=lake.getContext('2d',{alpha:false});
  const g=c.createLinearGradient(0,0,0,1000);
  for(const [p,col] of [[0,'#101026'],[.25,'#0b162b'],[.52,'#10273b'],[.704,'#264758'],[.705,'#16263c'],[.78,'#101c32'],[1,'#080b19']])g.addColorStop(p,col);
  c.fillStyle=g;c.fillRect(0,0,w,1000);
  light(c,780,111,826,'#58449a',.2,444);
  light(c,680,614,770,'#48949f',.21,226);
  // Three silhouettes break up the foot of the curtains. The longest ridge is farthest away.
  for(let i=0;i<3;i++){
   const top=520+61*i,haze=['#112039','#0a1a30','#071326'][i];
   const face=c.createLinearGradient(0,top-60,0,714);
   face.addColorStop(0,haze);face.addColorStop(1,['#273d54','#1a3344','#0b192c'][i]);
   c.fillStyle=face;c.beginPath();c.moveTo(0,706);
   let f=0;
   for(let x=0;x<=w;x+=2){
    f=.85*f+(r()-.5)*3.1;
    const a=x/w*TAU+i*2.18;
    let y=top+37*sin(a*1.24+1.64)+19*sin(a*4.35)+7*cos(a*9.8)+4*sin(a*21)+f;
    c.lineTo(x,min(y,704))
   }
   c.lineTo(w,706);c.closePath();c.fill()
  }
  c.globalCompositeOperation='lighter';
  light(c,780,704,1024,'#6cacc3',.07,40);
  for(const [x,h] of [[271,'#29ffdd'],[771,'#997bff'],[1385,'#37c9fe']])light(c,x,754,252,h,.046,132);
  for(let j=0;j<1180;j++){
   let u=r()**2,d=3+r()*(27+64*u),y=707+u*191;
   c.globalAlpha=(1-u)*r()*.09;c.fillStyle=j%3?'#89cde9':'#f9e6f4';
   c.fillRect(w*r(),y,d,.38+u*.68)
  }
  // Generate both soft emission maps once. Slanted rays are interpolated at subpixel positions.
  curtains=[0,1].map(i=>{
   const out=buf(W,594),ctx=out.getContext('2d',{alpha:false});
   const pic=ctx.createImageData(W,out.height),data=pic.data;
   const columns=W+350,foot=new Float32Array(columns),rays=new Float32Array(columns);
   let a=0,b=0;
   for(let x=0;x<columns;x++){
    const u=(x-175)/W;
    a=.96*a+.074*(r()-.5);b=.64*b+.052*(r()-.5);
    foot[x]=i?255+107*sin(9*u+1.24)+26*cos(23*u)+12*sin(44*u):
        368+118*cos(10.6*u-.15)+41*sin(23*u-2.25)+17*cos(56*u);
    const bands=.09*cos(39*u)+.043*cos(114*u)+.037*sin(275*u)+.024*cos(558*u);
    rays[x]=clamp(.58+bands+a+b,.17,1.08)*(.79+.20*cos(14.3*u+2.14))
   }
   for(let y=0,p=0;y<out.height;y++){
    const angle=(410-y)*.44/W,drift=12*sin(y*.007);
    for(let x=0;x<W;x++,p+=4){
     const sx=x+175+(x-W*.5)*angle+drift,k=floor(sx),f=sx-k;
     const dy=lerp(foot[k],foot[k+1],f)-y,brightness=lerp(rays[k],rays[k+1],f);
     const lower=ease(dy,-52,42)*(1-ease(dy,24,219));
     const upper=ease(dy,-42,134)*(1-ease(dy,163,490));
     const haze=ease(dy,-97,26)*(1-ease(dy,91,335));
     const mint=(i?.12:1)*(brightness*lower+.26*haze);
     const lilac=(i?.85:.48)*(upper*brightness+.12*haze);
     const d=r()-.5;
     data[p]=9*mint+37*lilac+d;
     data[p+1]=73*mint+20*lilac+d;
     data[p+2]=58*mint+58*lilac+d;
     data[p+3]=255
    }
   }
   ctx.putImageData(pic,0,0);return out
  })
 }
 function sky(c,w,t){
  if(!lake)atmosphere();
  c.save();const alpha=c.globalAlpha;
  c.globalCompositeOperation='source-over';c.drawImage(lake,-w/2,0,w,1000);
  c.globalCompositeOperation='lighter';
  for(let i=0;i<2;i++){
   const a=t*(i?-.124:.156)+i*2;
   c.globalAlpha=alpha*(.88+.11*sin(a));
   c.drawImage(curtains[i],w*(-.56+.047*sin(a)), -24+19*cos(a*1.37),w*1.12,609)
  }
  c.restore()
 }

 const radii=[207,319,422,518];
 function constellation(){
  rings=buf(1728,384);
  const c=rings.getContext('2d'),r=random(85683);
  c.translate(864,192);c.scale(1.55,1.55);
  c.globalCompositeOperation='lighter';
  for(let j=0;j<radii.length;j++){
   const R=radii[j],tint=j%2?'#dbd4ff':'#fff0df';
   c.strokeStyle=tint;c.beginPath();c.ellipse(0,0,R,.155*R,0,0,TAU);
   for(const [d,a] of [[16,.017],[7,.032],[2.2,.063],[.65,.21]]){
    c.lineWidth=d;c.globalAlpha=a;c.stroke()
   }
   for(let m=0;m<R*10;m++){
    const a=r()*TAU,z=sin(a),spread=(3+14*r()**3);
    const v=R+(r()+r()-1)*spread;
    const x=v*cos(a),y=v*z*.155+(r()+r()-1)*spread*.76;
    const s=.52+1.96*r()**2;
    c.globalAlpha=(.21+.72*r())*(.75+.25*z)*(.84+.16*cos(a*7+j));
    c.fillStyle=m%3?tint:'#ffefc7';c.fillRect(x,y,s,s*.78)
   }
  }
 }
 function floorGlow(c,t,s,alpha){
  if(alpha<.002)return;
  if(!rings)constellation();
  c.save();c.translate(0,866);c.globalCompositeOperation='lighter';
  const base=c.globalAlpha*alpha;
  c.globalAlpha=base;
  light(c,0,1,422,'#f28c54',.155,69);light(c,0,0,233,'#ffc480',.32,38);
  light(c,0,-2,153,'#ffdfad',.42,12);
  c.drawImage(rings,-864/1.55,-192/1.55,1728/1.55,384/1.55);
  const spin=(s.spin??45)*.00185*t,twinkle=(s.spark??78)/100;
  c.fillStyle='#fff8ee';
  for(let i=0;i<1360;i++){
   const v=starSet[i],j=i%4,a=v.a+spin*(1.49-j*.16+.15*v.x),z=sin(a);
   const R=radii[j]+(v.k-.5)*(11+39*v.s**6);
   const x=cos(a)*R,y=z*R*.155+(v.v-.5)*9-v.s**8*16;
   const k=.58+.42*twinkle*sin(3.1*t+33*v.y);
   c.globalAlpha=base*k*(.78+.21*z);
   let d=.94+v.x*1.85;
   c.fillRect(x,y,d,d*.8);
   if(i%16===0)light(c,x,y,8,'#fff0ce',.62);
   if(i%54===0)flare(c,x,y,3+v.k*5,'#ffddaf',k)
  }
  c.restore()
 }

 // A folded, five-pointed lantern with a shallow turn and a moving rim highlight.
 function star(c,t,gold,custom=false){
  c.save();c.globalCompositeOperation='lighter';
  const ivory=custom?mix(gold,'#fffbef',.55):'#fff4da',turn=.34*sin(t*.84);
  light(c,0,1,121,gold,.18);light(c,0,1,63,gold,.21);
  light(c,0,0,98,ivory,.11,2.4);
  c.globalCompositeOperation='source-over';
  const verts=[],cx=15*sin(turn);
  for(let i=0;i<10;i++){
   const a=i*PI/5,R=i%2?18:42;
   verts.push([sin(a)*R*cos(turn),-cos(a)*R])
  }
  c.lineJoin='round';
  for(let i=0;i<10;i++){
   const [x,y]=verts[i],[x2,y2]=verts[(i+1)%10];
   const k=.5+.5*cos(i*PI/5+turn*3+(i%2?.25:2.55));
   c.beginPath();c.moveTo(cx,0);c.lineTo(x,y);c.lineTo(x2,y2);c.closePath();
   c.fillStyle=rgba(i%2?ivory:gold,.03+.52*k*k);c.fill();
   c.strokeStyle=rgba(ivory,.17+.27*k);c.lineWidth=.85;c.stroke()
  }
  c.beginPath();c.moveTo(...verts[0]);
  for(let i=1;i<10;i++)c.lineTo(...verts[i]);c.closePath();
  for(const [d,color] of [[10,rgba(gold,.075)],[5,rgba(gold,.16)],[1.68,rgba(ivory,.94)]]){
   c.strokeStyle=color;c.lineWidth=d;c.stroke()
  }
  const alpha=c.globalAlpha;
  for(let i=0;i<350;i++){
   const v=starSet[i+233],[x,y]=verts[i%10],[x2,y2]=verts[(i+1)%10];
   const size=.55+v.k*1.43,wide=i%5?6:14;
   c.globalAlpha=alpha*(.5+.49*sin(t*3+v.a));
   c.fillStyle=i%4?ivory:gold;
   c.fillRect(lerp(x,x2,v.s)+(v.x-.5)*wide,lerp(y,y2,v.s)+(v.y-.5)*wide,size,size)
  }
  c.globalAlpha=alpha;
  c.globalCompositeOperation='lighter';
  light(c,cx,0,24,ivory,.23);
  for(let i=0;i<10;i+=2)flare(c,...verts[i],7,gold,(.5+.5*sin(t*1.73+i))**6);
  flare(c,cx,0,13,ivory,.76+.19*cos(t*2.5));c.restore()
 }
 return {sky,floorGlow,star}
})();
const northernSky=northernScene.sky,northernFloor=northernScene.floorGlow,northernStar=northernScene.star;


