// All four finishes share a relief in object coordinates. Units for height
// and lateral displacement are texels, independent of a charm's canvas size.
const ornamentSurface=(()=>{
 const n=224,count=n*n,models=new Map(),images=new Map(),customModels=new WeakMap();
 const details=new WeakMap();
 const shapeName={0:'bow',2:'ball',4:'bell'};
 // A treetop uses the same relief without a suspension ring or hanging wire.
 const formKey=a=>a.top?'top-'+a.id:a.id;
 const solid=(a,h)=>shapeName[a.id]?enamelSprite(shapeName[a.id],h):reliefSprite(a.id,h,a.top);
 function read(im){
  const can=buf(n,n),c=can.getContext('2d',{willReadFrequently:true});
  c.imageSmoothingQuality='high';drawFit(c,im,n/2,n/2,n,n);
  return c.getImageData(0,0,n,n)
 }
 function geometry(id,source){
  const d=read(source).data,dist=new Float32Array(count),z=new Float32Array(count);
  const form=new Uint8ClampedArray(count*4);
  const high=[],rnd=random(7119+id*71);
  // Two passes give the distance to the silhouette, including all inner holes.
  // Retain narrow bevels around small details such as crystal arms and cap rings.
  for(let i=0;i<count;i++){
   if(d[4*i+3]<45)continue;
   if(i<n||i%n===0){dist[i]=1;continue}
   dist[i]=min(1+dist[i-1],1+dist[i-n],1.414+dist[i-n-1],1.414+dist[i-n+1])
  }
  for(let i=count-1;i>=0;i--){
   if(!dist[i])continue;
   if(i>=count-n||i%n===n-1)dist[i]=1;
   else dist[i]=min(dist[i],dist[i+1]+1,dist[i+n]+1,dist[i+n+1]+1.414,dist[i+n-1]+1.414);
   const j=i*4,x=i%n-n*.5,y=floor(i/n)-n*.55,l=(d[j]*.26+d[j+1]*.58+d[j+2]*.16)/255;
   const radius=id===2?87:id===3?18:id===11?41:id===0?20:12;
   const u=min(dist[i],radius),bev=sqrt(u*(2*radius-u));
   let height=bev*.69;
   if(id===2&&x*x+y*y<=radius*radius)height=sqrt(radius*radius-x*x-y*y);
   else if(id===4&&y>-87&&y<51){
    let r=57+24*ease(y,-17,54);
    height+=.64*sqrt(max(0,r*r-x*x))*ease(dist[i],0,16)
   }else if(id===13)height=1.15*bev;
   else if(id===9||id===14)height+=max(0,28-x*x*.002-y*y*.002)*.22;
   z[i]=height+(id===2?0:(id<0?2.7:5.8)*l*ease(u,0,6))
  }
  for(let i=0;i<count;i++){
   const j=4*i;if(d[j+3]<3)continue;
   let gx=((z[i-2]||0)-(z[i+2]||0))*.25,gy=((z[i-2*n]||0)-(z[i+2*n]||0))*.25;
   const norm=1/sqrt(1+gx*gx+gy*gy);
   const x=i%n,y=floor(i/n);
   const value=(d[j]*.26+d[j+1]*.58+d[j+2]*.16)/255;
   const face=clamp((-.52*gx-.66*gy+.66)*norm);
   const rim=1-ease(dist[i],0,6);
   const edge=clamp(rim*.85+(1-norm)*.42);
   const illumination=clamp(.45*face+.50*value+.05*(1-y/n));
   form[j]=255*illumination;form[j+1]=255*edge;form[j+2]=255*(.5+.5*gx*norm);
   form[j+3]=d[j+3];
   if(d[j+3]>188&&rnd()<.012)high.push({x:x/n-.5,y:y/n-.5,z:z[i]/n,lum:illumination,edge,p:rnd()*TAU})
  }
  high.sort((a,b)=>b.lum+b.edge*.29-a.lum-a.edge*.29);
  // A small number of evenly distributed catchlights is enough at tree scale.
  const sparks=high.filter((_,i)=>i%max(1,floor(high.length/42))===0).slice(0,42);
  return {id,form,z,sparks}
 }
 function model(a){
  if(a.art){
   const source=IM[a.art];if(!customModels.has(source))customModels.set(source,geometry(-1,source));
   return customModels.get(source)
  }
  const key=formKey(a);
  if(!models.has(key))models.set(key,geometry(a.id,solid(a,'#9da7b8')));
  return models.get(key)
 }
 function pigment(a,tint,accent){
  const rgb=HEX(accent||tint),gray=rgb[0]*.213+rgb[1]*.715+rgb[2]*.072;
  const sat=(a.sat??38)/100;
  return hexCol(rgb.map(v=>lerp(gray,v,sat)))
 }
 function coat(m,finish,col,photo){
  const {form,id}=m,rgb=HEX(col);
  const can=buf(n,n),c=can.getContext('2d'),im=c.createImageData(n,n),data=im.data;
  const rnd=random(57291+id*241),frost=finish==='glass',glow=finish==='line',dust=finish==='dust';
  const base=photo?read(photo).data:null;
  const pearl=[244,249,255],ivory=[255,249,237];
  for(let j=0;j<data.length;j+=4){
   if(!form[j+3])continue;
   const l=form[j]/255,edge=form[j+1]/255,side=form[j+2]/127.5-1;
   const grain=rnd()-.5;
   const v=clamp(.05+1.23*l-.112*side);
   const ridge=edge*(.54+.46*v);
   if(frost){
     const scatter=.18+.29*v,body=.46+.59*v,light=46*ridge+24*v**5;
     for(let k=0;k<3;k++)data[j+k]=lerp(base?base[j+k]:rgb[k],pearl[k],scatter)*body+light+grain*23;
     data[j+3]=form[j+3]*(.91+.09*ridge)
   }else if(glow){
     // Bright transmitted rims and a lit centre, with the folds left in shadow.
     const power=clamp((l-.19)*1.55),key=power**3;
     const core=.5+.83*power+.44*edge;
     const light=clamp(.19*power+.51*key+.92*edge);
     for(let k=0;k<3;k++){
       const pigment=base?base[j+k]:rgb[k];
       data[j+k]=lerp(pigment*core,ivory[k],light)+29*key+23*edge
     }
     data[j+3]=form[j+3]*clamp(.82+light*.36)
   }else if(dust){
     // Stable grain on the volume. More light catches the raised faces and edges.
     const intensity=.18+.82*v+.24*edge;
     for(let k=0;k<3;k++)data[j+k]=(base?base[j+k]:rgb[k])*intensity;
     data[j+3]=form[j+3]*(.09+.37*v+.33*edge)
   }else if(base){
     const light=.08+.66*ridge+.19*v**6;
     for(let k=0;k<3;k++)data[j+k]=lerp(base[j+k]*(.82+.26*v),ivory[k],light);
     data[j+3]=form[j+3]
   }
  }
  c.putImageData(im,0,0);
  if(glow){
    const blur=buf(n,n),g=blur.getContext('2d');
    g.drawImage(can,0,0);
    g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,n,n);
    c.save();c.globalCompositeOperation='destination-over';
    c.filter='blur(5px)';c.globalAlpha=.83;c.drawImage(blur,0,0);
    c.filter='blur(11px)';c.globalAlpha=.65;c.drawImage(blur,0,0);c.restore()
  }
  if(dust){
   const tones=Array.from({length:64},(_,k)=>mix(col,'#fffdf3',k/63));
   // The point sizes are chosen for both thumbnail and full-size playback.
   for(let pass=0;pass<2;pass++){
    for(let i=0;i<count;i++){
     const j=4*i;
     if(form[j+3]<130)continue;
     const l=form[j]/255,edge=form[j+1]/255;
     if(rnd()>(pass?.029:.092)*(.21+1.51*l*l+1.28*edge))continue;
     const shine=rnd(),x=i%n,y=floor(i/n);
     c.globalAlpha=clamp(.18+.83*l+.28*edge+.16*shine);
     const bright=pass?shine*.74+.26:shine**5*(.74*l+.2);
     const r=pass?.52+1.87*shine**4:.32+1.02*rnd();
     const tone=base?hexCol([0,1,2].map(k=>lerp(base[j+k],ivory[k],bright))):tones[floor(63*bright)];
     point(c,x,y,r,tone);
     if(pass&&shine>.963)flare(c,x,y,4+4*rnd(),tone,.9)
    }
   }
   c.globalAlpha=1
  }
  return can
 }
 function get(a,tint,accent,finish=a.material||(a.art?'original':'glass')){
  if(a.art&&finish==='original')return uploadedImage(a,'art');
  const hue=a.art?'#f3e6cf':pigment(a,tint,accent);
  if(finish==='enamel'&&!a.art)return solid(a,hue);
  const key=[a.art||formKey(a),finish,a.art?a.sat:hue].join(':');
  let cached=images.get(key);if(cached)return cached;
  const m=model(a),im=coat(m,finish,hue,a.art?uploadedImage(a,'art'):null);
  if(images.size>=80)images.delete(images.keys().next().value);
  images.set(key,im);return im
 }
 // Project the bevel and the raised features across each horizontal scanline.
 // The sphere keeps its round silhouette as the key light moves over it.
 function project(im,m,angle){
   if(m.id===2||abs(angle)<.008)return im;
   let p=details.get(im);
   if(!p){
     const out=buf(n,n),ctx=out.getContext('2d');
     p={out,ctx,src:read(im).data,frame:ctx.createImageData(n,n)};
     details.set(im,p)
   }
   const yaw=Math.round(angle*160)/160;
   if(p.yaw===yaw)return p.out;
   const {src,frame}=p,dst=frame.data,{z,form}=m;
   for(let i=0,j=0;i<count;i++,j+=4){
     if(!src[j+3]){dst[j+3]=0;continue}
     const shift=yaw*z[i]/(1+z[i]/29);
     const u=clamp(i-shift,0,count-1),a=floor(u),weight=u-a;
     const left=4*a,right=min(left+4,dst.length-4);
     const back=src[left+3]<24||abs(i%n-a%n)>n/2;
     const lit=back?.62:1+(form[j+2]-128)*yaw*.0044;
     const edge=clamp((form[j+1]-166)*.013);
     for(let k=0;k<3;k++){
       const front=lerp(src[left+k],src[right+k],weight);
       dst[j+k]=lit*lerp(front,src[j+k],back?1:edge)
     }
     dst[j+3]=src[j+3]
   }
   p.ctx.putImageData(frame,0,0);p.yaw=yaw;return p.out
 }
 function draw(c,im,a,t,s,r,poseYaw,onPrint=false){
   const m=model(a);
   const airy=lightTree(s)&&!a.art;
   // A finish changes shading only. All ornaments turn with their support.
   const yaw=onPrint?(poseYaw||0)*(a.photo3D??70)/70:
     poseYaw??(s.kind===1?pineAngle(t,s):lightTree(s)?luminousTurn(t,s):.25*sin(t*s.spin*.0049));
   const style=a.material||'glass',dust=style==='dust',glow=style==='line';
   const h=a.art?'#fff2d9':pigment(a,s.tint,charmAccent(a,s));
   const shine=(a.lit??(glow?58:0))/100;
   const canOpen=hasGift(a);
   c.save();
   if(m.id!==2&&!onPrint)c.scale(cos(yaw),1);
   light(c,r*.064,r*.12,r*.71,'#03090f',airy?.38:dust?.42:.77);
   if(!a.top&&!a.art&&a.id!==0){
    c.lineWidth=airy?.71:.9;c.strokeStyle=airy?'#ffecd787':'#e0b570aa';c.beginPath();c.moveTo(0,-r*.46);c.lineTo(1,-r*.65);c.stroke()
   }
   if(shine>0){
    const beat=glow?.9+.1*cos(2.3*t+a.uid):1;
    light(c,0,0,r*(glow?1.21:.88),h,shine*beat*(glow?.97:.53));
    c.shadowColor=rgba(h,shine*beat);c.shadowBlur=max(1,r*shine*.35)
   }
   drawFit(c,project(im,m,yaw),0,0,r,r);c.shadowBlur=0;
   if(airy){
     c.save();c.globalCompositeOperation='lighter';
     light(c,-r*.15,-r*.17,r*.57,s.tint,.16);
     light(c,r*.16,r*.24,r*.36,h,.13);
     if(!dust&&s.spark>0)flare(c,-r*.19,-r*.22,r*.18,h,(.5+.5*sin(2.1*t+a.uid*17))**6*s.spark*.006);
     c.restore()
   }
   if(dust){
    const alpha=c.globalAlpha;
    c.globalCompositeOperation='lighter';c.fillStyle='#fff9e7';
    for(const p of m.sparks){
     const blink=(.5+.5*cos(p.p+t*(2.2+p.lum*1.9)+a.uid))**5;
     const x=r*(p.x+yaw*p.z/(1+8*p.z)),y=r*p.y;
     const size=max(.77,r*(.009+.018*blink));
     c.globalAlpha=alpha*(.3+.68*blink);
     c.fillRect(x-size*.5,y-size*.5,size,size);
     if(blink>.91&&p.lum>.5)flare(c,x,y,r*(.032+p.edge*.034),h,.87)
    }
   }else if(m.id===2&&style!=='glass'){
    const glint=(.5+.5*sin(t*1.91+a.uid*33))**8;
    flare(c,r*(-.122+.048*sin(yaw+a.uid)),-r*.138,r*.16,'#fff6d4',glint*.86)
   }
   c.restore();
   if(canOpen)flare(c,r*.36,-r*.28,8+4*sin(t*3+a.y),'#ffe6cf',.87)
 }
 return {get,draw}
})();

