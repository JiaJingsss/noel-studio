// A print is attached in the same coordinate system as the tree. Its centre
// stays exactly on the existing tie; the pose has no independent animation.
const hangingPhoto=(()=>{
 function centerDepth(a,pos,s){
   if(!a.depth)return 480;
   // Particle and pine anchors already move with depth. A wire or
   // cloth tie is on its surface, so move the print relative to that surface.
   if(s.kind===2)return pos.z+(.38-a.depth*.01)*(50+.39*a.size);
   if(s.kind===3)return pos.z+(.47-a.depth*.01)*(53+.38*a.size);
   return pos.z
 }
 function plane(a,pos,fac,s){
   const r=a.size*pos.k*fac,amount=(a.photo3D??70)/70;
   const turn=(pos.yaw||0)*amount;
   const yaw=s.kind===2?.98*Math.tanh(turn*4.4):clamp(turn*1.63,-.96,.96);
   const pitch=(s.kind===1?.145:.11)*amount;
   const ca=cos(a.angle*PI/180),sa=sin(a.angle*PI/180),cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
   const z=centerDepth(a,pos,s),f=max(370,4.1*r);
   const zx=-sy/(cy*cp),zy=sp/cp;
   const dx=zx*ca-zy*sa,dy=zx*sa+zy*ca;
   const ux=ca/cy,uy=sa/cy,vx=(-sa-ca*sy*sp/cy)/cp,vy=(ca-sa*sy*sp/cy)/cp;
   const img=IM[a.art],k=r/max(img.width,img.height),w=k*img.width,h=k*img.height;
   function point(u,v){
     const x=cy*u,y=sy*sp*u+cp*v,d=1-(-sy*cp*u+sp*v)/f;
     return {x:pos.x+(ca*x-sa*y)/d,y:pos.y+(sa*x+ca*y)/d}
   }
   function corners(gap){
     const x=w*.5+gap,y=h*.5+gap;
     return [point(-x,-y),point(x,-y),point(x,y),point(-x,y)]
   }
   function depthAt(x,y){
     const d=dx*(x-pos.x)+dy*(y-pos.y);
     return z+d/(1+d/f)
   }
   return {r,w,h,z,dx,dy,ux,uy,vx,vy,f,ca,sa,sy,sp,cp,cy,amount,point,corners,depthAt}
 }
 // Keep the crop and transparent holes in the source. A one-texel transparent
 // apron lets the sampler antialias the outside in exactly the same way.
 const textures=new WeakMap();
 let finish;
 function texture(im,a,t,s,pos,plain){
   if(!plain){
     if(!finish)finish=buf(460,460).getContext('2d',{willReadFrequently:true});
     const g=finish;
     g.clearRect(0,0,460,460);g.save();g.translate(230,230);
     ornamentSurface.draw(g,im,a,t,s,224,pos.yaw,true);g.restore();
     return {data:g.getImageData(0,0,460,460).data,n:460,k:224}
   }
   const prev=textures.get(im);
   if(prev&&prev.sat===a.sat&&prev.size===a.size)return prev;
   const k=clamp(Math.ceil(a.size*2.4),96,600),n=k+2,g=buf(n,n).getContext('2d');
   g.imageSmoothingQuality='high';drawFit(g,im,n/2,n/2,k,k);
   const frame={data:g.getImageData(0,0,n,n).data,n,k,sat:a.sat,size:a.size};
   textures.set(im,frame);return frame
 }
 // Inverse projection avoids triangle seams on fine cutouts. Interpolate
 // premultiplied samples, then unpremultiply once for Canvas ImageData.
 function raster(frame,tex,p,scale,w,h,cloth,x0,y0){
   const {dx,dy,ux,uy,vx,vy,r,f,z}=p,{n,k,data}=tex,dst=frame.data;
   const inc=1/scale,span=k/r,center=(n-1)/2;
   for(let j=0;j<h;j++){
     const y=(j+.5-h/2)*inc;
     let x=(.5-w/2)*inc,d=dx*x+dy*y,u=ux*x+uy*y,v=vx*x+vy*y;
     for(let i=0,b=j*4*frame.width;i<w;i++,b+=4,x+=inc,d+=dx*inc,u+=ux*inc,v+=vx*inc){
       dst[b+3]=0;
       const q=1/(1+d/f),a=center+span*q*u,l=center+span*q*v;
       if(a<0||l<0||a>=n-1||l>=n-1)continue;
       const ix=floor(a),iy=floor(l),fx=a-ix,fy=l-iy,m=(ix+iy*n)*4,o=m+4*n;
       const a0=data[m+3]*(1-fx)*(1-fy),a1=data[m+7]*fx*(1-fy),
             a2=data[o+3]*(1-fx)*fy,a3=data[o+7]*fx*fy;
       const alpha=a0+a1+a2+a3;
       if(alpha<.5)continue;
       const visible=cloth?ease(z+d*q-silkTree.depthAt(x0+x,y0+y),-2.4,2.4):1;
       if(visible<=0)continue;
       for(let c=0;c<3;c++)dst[b+c]=(data[m+c]*a0+data[m+4+c]*a1+data[o+c]*a2+data[o+4+c]*a3)/alpha;
       dst[b+3]=alpha*visible
     }
   }
 }
 let scratch;
 function trays(w,h){
   if(!scratch||w>scratch.frame.width||h>scratch.frame.height){
     const width=Math.ceil(max(w,scratch?.frame.width||0)/64)*64;
     const height=Math.ceil(max(h,scratch?.frame.height||0)/64)*64;
     const layer=buf(width,height).getContext('2d'),mask=buf(width,height).getContext('2d');
     scratch={layer,mask,frame:layer.createImageData(width,height),side:mask.createImageData(width,height)}
   }
   return scratch
 }
 // Build the side only where an opaque part of the silhouette extends
 // beyond the face. Repeated alpha blending would darken translucent PNGs.
 function edge(layer,mask,frame,side,p,scale,w,h){
   const thick=scale*clamp(p.r*.026,1,5);
   const ex=thick*(-p.ca*p.sy-p.sa*p.cy*p.sp),ey=thick*(-p.sa*p.sy+p.ca*p.cy*p.sp);
   const light=ease(-ex/thick,-.47,.47);
   const red=145+88*light,green=137+85*light,blue=128+82*light;
   const data=frame.data,rim=side.data;
   for(let j=0;j<h;j++)for(let i=0,b=j*4*frame.width;i<w;i++,b+=4){
     rim[b]=red;rim[b+1]=green;rim[b+2]=blue;rim[b+3]=255*ease(data[b+3],222,252)
   }
   mask.putImageData(side,0,0,0,0,w,h);
   layer.save();layer.globalCompositeOperation='destination-over';
   const steps=Math.ceil(Math.hypot(ex,ey));
   for(let i=1;i<=steps;i++)layer.drawImage(mask.canvas,0,0,w,h,ex*i/steps,ey*i/steps,w,h);
   layer.restore()
 }
 // A small folded metal clasp follows the top edge, including its foreshortening.
 // It is offered only for an intact print. Never bridge an erased area.
 function clasp(g,p,s,a,x,y,scale){
   const v=-p.h*.5,b=p.point(0,v),u=p.point(1,v),d=p.point(0,v+1);
   const k=min(p.w*.012,p.r*.009,1.8);
   g.save();
   g.globalAlpha=ease(p.amount,0,.5)*(s.kind===2&&a.depth?
     ease(p.depthAt(b.x,b.y)-silkTree.depthAt(b.x,b.y),-1,4):1);
   g.setTransform((u.x-b.x)*scale,(u.y-b.y)*scale,(d.x-b.x)*scale,(d.y-b.y)*scale,
     (b.x-x)*scale,(b.y-y)*scale);
   g.scale(k,k);
   const metal=g.createLinearGradient(-9,0,9,0);
   metal.addColorStop(0,'#765135');metal.addColorStop(.14,'#f7d395');
   metal.addColorStop(.42+.26*p.sy,'#fffee2');metal.addColorStop(.81,'#c6975d');metal.addColorStop(1,'#785637');
   g.shadowColor='#21100d80';g.shadowBlur=2*k*scale;g.shadowOffsetY=k*scale;
   g.lineWidth=1.45;g.strokeStyle=metal;g.beginPath();g.arc(0,-5.5,3.8,0,TAU);g.stroke();
   softRect(g,-7.9,-2,15.8,7.4,1.2,metal);
   g.shadowBlur=g.shadowOffsetY=0;
   softRect(g,-8.7,-2.6,17.4,2.7,1,metal,'#54321f');
   g.fillStyle='#fff3c9';g.fillRect(-7,-2.2,14,.74);
   g.restore()
 }
 function draw(c,t,s,a,pos,fac,im){
   const p=plane(a,pos,fac,s),plain=!a.material||a.material==='original';
   if(p.r<.5||!charmOpacity(a))return;
   c.save();c.globalAlpha*=charmOpacity(a)/100;c.imageSmoothingQuality='high';
   if(!p.amount&&plain&&(!a.depth||s.kind===1)){
     c.translate(pos.x,pos.y);c.rotate(a.angle*PI/180);drawFit(c,im,0,0,p.r,p.r);
     c.restore();return
   }
   const scale=min(2,420/p.r),pad=4+(a.photoClip?.12:.032)*p.r;
   const corners=p.corners(0);
   const hw=plain?max(...corners.map(q=>abs(q.x-pos.x))):p.r*1.16;
   const hh=plain?max(...corners.map(q=>abs(q.y-pos.y))):p.r*1.16;
   const w=2*Math.ceil((hw+pad)*scale),h=2*Math.ceil((hh+pad)*scale);
   const x=pos.x-w/(2*scale),y=pos.y-h/(2*scale);
   const {layer,mask,frame,side}=trays(w,h);
   raster(frame,texture(im,a,t,s,pos,plain),p,scale,w,h,s.kind===2&&a.depth,pos.x,pos.y);
   layer.putImageData(frame,0,0,0,0,w,h);
   // Extrude only the image's own alpha silhouette, including erased contours.
   if(plain&&p.amount){
     edge(layer,mask,frame,side,p,scale,w,h);
     if(a.photoClip)clasp(layer,p,s,a,x,y,scale)
   }
   if(a.depth&&lightTree(s)){
     const box={left:x,top:y,right:x+w/scale,bottom:y+h/scale,depthAt:p.depthAt};
     mask.clearRect(0,0,w,h);mask.save();mask.setTransform(scale,0,0,scale,-x*scale,-y*scale);
     if(s.kind===0)stardustForeground(mask,t,s,box);
     else fairyStrands.foreground(mask,t,s,box);
     // Keep shallow strings from washing out the centre of a portrait.
     if(s.kind===3&&a.depth<56){
       mask.translate(pos.x,pos.y);mask.rotate(a.angle*PI/180);
       mask.scale(p.w*p.cy*.58,p.h*.55);
       const fade=mask.createRadialGradient(0,0,.24,0,0,1);
       fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
       mask.globalCompositeOperation='destination-out';mask.globalAlpha=.88*(1-ease(a.depth,20,56));
       mask.fillStyle=fade;mask.fillRect(-1,-1,2,2)
     }
     mask.restore();
     layer.save();layer.globalCompositeOperation='source-atop';
     layer.drawImage(mask.canvas,0,0,w,h,0,0,w,h);layer.restore()
   }
   if(plain&&p.amount){
     const m=c.getTransform(),px=Math.hypot(m.a,m.b);
     c.shadowColor='rgba(10,7,15,.44)';c.shadowBlur=px*min(7,p.r*.044)*p.amount;
     c.shadowOffsetX=px*(1-p.sy)*p.amount;c.shadowOffsetY=px*min(3,p.r*.023)*p.amount
   }
   c.drawImage(layer.canvas,0,0,w,h,x,y,w/scale,h/scale);c.restore()
 }
 function outline(c,a,pos,fac,s){
   const points=plane(a,pos,fac,s).corners(5);
   c.save();c.beginPath();
   for(const q of points)c.lineTo(q.x,q.y);
   c.closePath();c.lineWidth=2;c.lineJoin='round';c.strokeStyle='#ffe1ea';c.setLineDash([7,4]);c.stroke();c.restore()
 }
 function hit(a,pos,s,x,y){
   const p=plane(a,pos,1,s),rx=x-pos.x,ry=y-pos.y,q=1/(1+(p.dx*rx+p.dy*ry)/p.f);
   const u=q*(rx*p.ux+ry*p.uy),v=q*(rx*p.vx+ry*p.vy);
   if(a.depth&&s.kind===2&&silkTree.depthAt(x,y)>p.depthAt(x,y)+2)return false;
   if(a.photoClip&&p.amount&&a.material==='original'&&abs(u)<.075*p.r&&abs(v+p.h*.5)<.1*p.r)return true;
   if(abs(u)>p.w/2||abs(v)>p.h/2)return false;
   const {data,n,k}=texture(IM[a.art],a,0,s,pos,true);
   return data[(floor(n*.5+u*k/p.r)+floor(n*.5+v*k/p.r)*n)*4+3]>20
 }
 return {draw,outline,hit,plane,centerDepth}
})();

