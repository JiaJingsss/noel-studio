// A single twisted sheet. Work in tree coordinates with positive z facing the viewer.
const silkTree=(()=>{
 const turns=5.68, start=-1.35, span=TAU*turns;
 const left=-344,top=144,w=688,h=792;
 const count=582;
 // Closely spaced samples at each selvage keep the fine metallic piping continuous.
 const cross=[-1,-.986,-.965,-.932,-.89,-.85,-.8,-.72,-.64,-.56,-.48,-.4,-.32,-.24,-.16,-.08,0,.08,.16,.24,.32,.4,.48,.56,.64,.72,.8,.85,.89,.932,.965,.986,1];
 const row=cross.length,mesh=new Float32Array((count+1)*row*4);
 const neutral={spin:0,drape:68,silkWidth:100};
 const wave=(t,s)=>t*s.spin*.0049+(s.lensYaw||0);
 function center(u,time,drape=68){
   const fall=.32+drape*.01;
   const a=start+span*u+.32*sin(time)+.051*sin(13*u-time*1.6);
   const r=(8+264*pow(clamp(u),.91))*(1+.036*sin(a*2.4+time*.81)+.021*cos(a*3.4-1.6));
   const x=cos(a)*r,z=sin(a)*r;
   const y=202+u*(473+94*u)+.112*z-.048*x+
     fall*((12+u*24)*sin(a)**2+(5+u*8)*sin(1.73*a+time*.65+.5)+(3+u*7)*sin(11.3*u-time*1.4));
   const free=ease(u,.969,1);
   const tail=lerp(y,830+9*cos(time)+12*sin(PI*free),free);
   const drift=x+9*sin(u*12+time*.96)*sin(u*PI);
   return {x:lerp(drift,-291+10*sin(time)+(1-u)*4480,free),y:lerp(196,tail,ease(u,0,.034)),z,a}
 }
 // Use the same rolled surface for the mesh and the hanging points.
 function clothFrame(u,time,s){
   const p=center(u,time,s.drape),p0=center(u-.0001,time,s.drape),p1=center(u+.0001,time,s.drape);
   const dx=p1.x-p0.x,dy=p1.y-p0.y,dz=p1.z-p0.z,d=Math.hypot(dx,dz),len=Math.hypot(d,dy);
   // R points radially away from the axis and V is the vertical normal to the tangent.
   const rx=dz/d,rz=-dx/d,vx=-dx*dy/(d*len),vy=d/len,vz=-dz*dy/(d*len);
   const {x,y,z,a}=p;
   const sw=sin(a*1.73+time*1.08),fold=sin(a*2.42-time*.85);
   const tilt=.91*cos(a+.25)+(.14+.004*s.drape)*sw+.24*sin(14*u+time*1.21);
   const cs=cos(tilt),sn=sin(tilt);
   const half=(8+26*sqrt(u))*(.70+.31*sin(a)**2+.12*sw+.105*fold)*
     (.28+.72*ease(u,0,.047))*(1-.997*ease(u,.966,1))*(s.silkWidth*.01);
   const roll=.13+.43*cos(a)**6;
   const phase=.85*sin(a*1.66+time*1.22)+.66*sin(a*.81-time*.65);
   return {x,y,z,rx,rz,vx,vy,vz,sw,fold,cs,sn,half,roll,phase,front:.5+.5*sin(a)}
 }
 function vertex(f,v,out){
   const bow=f.roll*(1-v*v)+.038*sin(4.83*v+f.phase)+.009*sin(9*v+f.sw);
   const vertical=f.half*(v*f.cs-bow*f.sn),radial=f.half*(v*f.sn+bow*f.cs);
   out.x=f.x+f.vx*vertical+f.rx*radial;
   out.y=f.y+f.vy*vertical;
   out.z=f.z+f.vz*vertical+f.rz*radial;
   return out
 }
 function pointAt(u,t,s=neutral){
   // Between rows, interpolate along the same centre edge as the triangles.
   const time=wave(t,s),r=clamp(u)*count,i=floor(r),v=r-i;
   const f=clothFrame(i/count,time,s),p=vertex(f,0,{});
   if(v>0){
     const q=vertex(clothFrame((i+1)/count,time,s),0,{});
     p.x=lerp(p.x,q.x,v);p.y=lerp(p.y,q.y,v);p.z=lerp(p.z,q.z,v)
   }
   return p
 }
 function position(a,t,s){
   const p=pointAt(a.ribbon,t,s),base=pointAt(a.ribbon,0);
   const f=clothFrame(a.ribbon,wave(t,s),s);
   return {x:a.x+(p.x-base.x),y:a.y+(p.y-base.y),z:p.z,k:1+(p.z-base.z)*.0007,
     yaw:.34*Math.atan2(f.rx,max(.2,f.rz))}
 }
 function nearest(x,y,t,s){
   const time=wave(t,s),p={};
   let best=Infinity,ribbon;
   for(let i=20;i<=count;i++){
     const u=i/count;
     vertex(clothFrame(u,time,s),0,p);
     if(p.z<0)continue;
     const d=(p.x-x)**2+(p.y-y)**2;
     if(d<best){best=d;ribbon=u}
   }
   const base=pointAt(ribbon,0);
   return {x:base.x,y:base.y,ribbon}
 }
 function set(){
   // Each decoration travels with its point on the cloth.
   const coords=[
    [0,.49,31,3,2],[1,.29,35,1,2],[1,.7,44,2,0],
    [2,.22,36,3,2],[2,.53,32,0,2],[2,.79,39,1,4],
    [3,.18,56,0,0],[3,.42,38,3,2],[3,.73,44,2,2],
    [4,.21,44,3,2],[4,.45,47,1,4],[4,.71,54,2,0],
    [5,.24,47,2,2],[5,.48,42,3,2],[5,.645,40,1,2]
   ];
   return coords.map(([n,f,size,colorSlot,id],i)=>{
    const ribbon=(n*TAU+f*PI-start)/span,p=pointAt(ribbon,0);
    return {uid:i+1,id,ribbon,x:p.x,y:p.y+(id===0?0:size*(i%2?.49:.28)),size,colorSlot,angle:id===0?(i===6?9:-10):0,sat:63,lit:0,opacity:100,material:'enamel',type:'none',text:''}
   })
 }
 let surface,shadeKey,table;
 function buffer(scale){
   if(surface?.scale===scale)return surface;
   const width=Math.round(w*scale),height=Math.round(h*scale);
   const img=buf(width,height),ctx=img.getContext('2d'),pixels=ctx.createImageData(width,height);
   surface={scale,img,width,height,ctx,pixels,words:new Uint32Array(pixels.data.buffer),z:new Float32Array(width*height),bloom:buf(102,117)};
   return surface
 }
 function palette(tint){
   if(tint===shadeKey)return table;
   const base=HEX(tint),shadow=HEX('#1b0927'),ivory=HEX('#fffaef');
   table=new Uint32Array(2048);shadeKey=tint;
   for(let i=0;i<2048;i++){
    const v=i/1024;
    const rgb=base.map((x,j)=>{
      let low=(.11+.21*(1-j*.26))*x+shadow[j]*.5;
      return Math.round(v<1?lerp(low,x,pow(v,1.13)):lerp(x,ivory[j],1-(2-v)**1.6))
    });
    table[i]=(255<<24)|(rgb[2]<<16)|(rgb[1]<<8)|rgb[0]
   }
   return table
 }
 function weave(time,s){
  const p={};
  for(let i=0;i<=count;i++){
   const f=clothFrame(i/count,time,s);
   if(s.unspool!=null)f.half*=ease(i/count+s.unspool,1,1.034);
   const {rx,rz,vx,vy,vz,sw,fold,cs,sn,roll,phase,front}=f;
   for(let j=0;j<row;j++){
    const v=cross[j],p4=4*(i*row+j);
    const ridge=4.83*v+phase;
    vertex(f,v,p);
    mesh[p4]=p.x;mesh[p4+1]=p.y;mesh[p4+2]=p.z;
    const slope=-2*roll*v+.1835*cos(ridge)+.081*cos(9*v+sw);
    const k1=(cs-slope*sn),k2=(sn+slope*cs),unit=1/sqrt(1+slope*slope);
    const nx=(rx*k1-vx*k2)*unit,ny=-vy*k2*unit,nz=(rz*k1-vz*k2)*unit;
    // The warm key and the cool silk sheen move across the twisting fibre direction.
    const diffuse=clamp(.46-.38*nx-.49*ny+.19*nz);
    const highlight=.5+.5*cos(6.2*v+1.76*phase+1.6*ny-.8);
    const spec=clamp(1-abs(.77*nx+.48*ny+.4*nz+.2*sw));
    const rim=abs(v);
    let light=.12+.29*front+.33*diffuse+
     (.14+.18*front)*highlight**2+.46*spec**5*(.54+.46*front)+.096*fold+.046*sin(11*v-phase);
    light-=.114*rim**4+.084*(1-front)**2;
    if(rim>=.965)light=.91+.57*front+.23*spec;
    if(rim===.932)light*=.72;
    if(rim===.89)light+=.11+.1*front;
    mesh[p4+3]=clamp(light*1024,0,2047)
   }
  }
 }
 // Rasterize depth and luminance together, including the reverse side of every fold.
 // There are no overlapping vertical bars or gaps between adjacent strips.
 function triangle(f,ia,ib,ic){
   if(mesh[ia+1]>mesh[ib+1]){const k=ia;ia=ib;ib=k}
   if(mesh[ib+1]>mesh[ic+1]){const k=ib;ib=ic;ic=k}
   if(mesh[ia+1]>mesh[ib+1]){const k=ia;ia=ib;ib=k}
   const {scale,width,height,z,words}=f;
   const x0=(mesh[ia]-left)*scale,y0=(mesh[ia+1]-top)*scale,z0=mesh[ia+2],v0=mesh[ia+3];
   const y1=(mesh[ib+1]-top)*scale,y2=(mesh[ic+1]-top)*scale;
   const sy=max(0,Math.ceil(y0)),ey=min(height,Math.ceil(y2));if(sy>=ey)return;
   const dx=(mesh[ib]-mesh[ia])*scale,dy=y1-y0,ex=(mesh[ic]-mesh[ia])*scale,ey0=y2-y0;
   const det=dx*ey0-ex*dy;
   if(abs(det)<1e-7)return;
   const dz=mesh[ib+2]-z0,ez=mesh[ic+2]-z0,dv=mesh[ib+3]-v0,ev=mesh[ic+3]-v0;
   const zx=(dz*ey0-ez*dy)/det,vx=(dv*ey0-ev*dy)/det;
   const ax=ex/ey0,az=ez/ey0,av=ev/ey0,bx=dx/dy,cx=(ex-dx)/(y2-y1);
   for(let y=sy;y<ey;y++){
    const r=y-y0,l=x0+ax*r,right=y<y1?x0+bx*r:x0+dx+cx*(y-y1);
    let lo=max(0,Math.ceil(min(l,right))),hi=min(width,Math.ceil(max(l,right)));
    let depth=z0+az*r+zx*(lo-l),lum=v0+av*r+vx*(lo-l);
    for(let j=y*width+lo,end=y*width+hi;j<end;j++,depth+=zx,lum+=vx){
     if(depth>z[j]){z[j]=depth;words[j]=table[clamp(lum|0,0,2047)]}
    }
   }
 }
 function render(c,t,s,small,high){
   const time=wave(t,s);
   const f=buffer(small?.64:high?2:1.5);
   const {img,ctx,pixels,words,z,bloom}=f;
   palette(s.tint);weave(time,s);words.fill(0);z.fill(-1e4);
   const begin=s.unspool==null?0:floor(count*clamp(1-s.unspool));
   for(let i=begin;i<count;i++)for(let j=0;j<row-1;j++){
    let a=(i*row+j)*4,b=a+row*4;
    triangle(f,a,b,a+4);triangle(f,b,b+4,a+4)
   }
   ctx.putImageData(pixels,0,0);
   const g=bloom.getContext('2d');
   g.clearRect(0,0,bloom.width,bloom.height);
   g.imageSmoothingQuality='high';g.drawImage(img,0,0,bloom.width,bloom.height);
   c.save();
   c.imageSmoothingQuality='high';
   c.drawImage(img,left,top,w,h);
   c.globalCompositeOperation='lighter';
   const fade=c.globalAlpha;
   c.globalAlpha=fade*.072;c.drawImage(bloom,left,top,w,h);
   c.globalAlpha=fade*.036;c.drawImage(bloom,left-8,top-10,w+16,h+20);
   c.globalAlpha=fade;
   const edge=mix(s.tint,'#fff8ed',.61);
   for(let j=0;j<890;j++){
    const p=starSet[j],i=floor(p.x*count),k=4*(i*row+(j%4?1:row-2));
    const x=mesh[k],y=mesh[k+1],z0=mesh[k+2];
    if(i<begin||z0<0||z[(floor((y-top)*f.scale)*f.width+floor((x-left)*f.scale))]>z0+8)continue;
    const flash=(.5+.5*cos(t*(1.7+p.y)+p.a))**6;
    const v=(.25+flash*.71)*s.spark/100;
    c.globalAlpha=fade*v;
    c.fillStyle=edge;
    const size=.54+p.k*1.42;
    c.fillRect(x+(p.v-.5)*9,y+(p.s-.5)*14,size,size);
    if(j%14===0)flare(c,x,y,5+p.k*7,edge,flash)
   }
   c.restore()
 }
 function attachment(turn,fraction){
   const ribbon=(turn*TAU+fraction*PI-start)/span,p=pointAt(ribbon,0);
   return {x:p.x,y:p.y,ribbon}
 }
 function depthAt(x,y){
   if(!surface)return -1e4;
   const i=floor((x-left)*surface.scale),j=floor((y-top)*surface.scale);
   return i<0||j<0||i>=surface.width||j>=surface.height?-1e4:surface.z[j*surface.width+i]
 }
 return {render,position,set,attachment,nearest,pointAt,depthAt}
})();
function satinSet(){return silkTree.set()}
function charmHang(a,s){
 return s.kind===2&&a.ribbon!=null&&a.id!==0?.32:s.kind===3&&a.wireZ!=null?.59:0
}
function charmPosition(a,t,s=S){
 const draped=s.kind===2&&a.ribbon!=null;
 const pos=draped?silkTree.position(a,t,s):pinePosition(a,t,s);
 // Scale the ornament about its attachment, including the perspective change.
 pos.k*=charmScale(s);
 pos.y+=charmHang(a,s)*a.size*(pos.k-1);
 return pos
}

