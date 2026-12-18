// A solid keepsake frame. The front is an opaque print in a metal bezel.
// Only the frame catches light. All colours in the user's print stay intact.
const memoryFrame=(()=>{
 const prints=[],layers=[];
 let work;
 function lettering(g,text,x,y,w,h,limit,face){
   const lines=text.trim().replace(/\n{3,}/g,'\n\n').split('\n');
   const words=lines.map(line=>line.match(/(?:[\p{Script=Latin}0-9'’\-]+|\S)[，。！？、,.!?]*|\s+/gu)||[]);
   let rows,lh;
   // Preserve the sender's short lines, including their final punctuation.
   setFont(g,64,face);
   const short=lines.filter(l=>Array.from(l).length<=17);
   const span=max(1,...short.map(l=>g.measureText(l).width));
   const initial=min(limit,floor(64*w/span),floor(h/(1.43*lines.length)));
   for(let size=max(2,initial);size>=2;size--){
     setFont(g,size,face);rows=[];lh=1.43*size;let fits=true;
     for(const parts of words){
       let row='';const start=rows.length;
       for(const part of parts){
         if(!row&&!part.trim())continue;
         if(g.measureText(row+part).width>w){
           if(row)rows.push(row.trim());
           row=part.trim();
           if(g.measureText(row).width>w)fits=false
         }else row+=part
       }
       // A short line written by the sender should stay on one line.
       if(start<rows.length&&parts.length<=17&&size>initial*.94)fits=false;
       rows.push(row.trim())
     }
     if(fits&&rows.length*lh<=h)break
   }
   g.textBaseline='middle';g.textAlign='center';g.fillStyle='#2b2133';
   rows.forEach((row,i)=>g.fillText(row,x,y+(i-(rows.length-1)/2)*lh,w))
 }
 function print(s,sat,image,text,w,h,caption,px){
   const face=cardFace(s);
   // Match the projected size without generating a new texture on every frame.
   const n=px<=190?224:px<=410?512:px<=820?1024:1536;
   const key=[face,sat,text,w,h,caption,n].join('|');
   const j=prints.findIndex(p=>p.source===image&&p.key===key);
   if(j>=0){const hit=prints.splice(j,1)[0];prints.unshift(hit);return hit}
   const W=Math.ceil(w*n),H=Math.ceil(h*n);
   const g=buf(W,H).getContext('2d',{alpha:false});
   const margin=min(W,H)*.022,captionH=caption*H;
   g.fillStyle=image?'#fffefa':'#fff7e5';g.fillRect(0,0,W,H);
   if(image){
     g.imageSmoothingQuality='high';
     drawFit(g,image,W*.5,(H-captionH)*.5,W-2*margin,H-captionH-2*margin);
     if(text)lettering(g,text,W*.5,H-captionH*.53,W*.91,captionH*.88,
       floor(min(W*.092,captionH*.54,sqrt(W*captionH/max(2,text.length)))),face)
   }else{
     const u=min(W,H);
     g.lineWidth=u*.002;g.strokeStyle='#c49757';
     g.strokeRect(.036*u,.036*u,W-.072*u,H-.072*u);
     g.translate(W*.5,H*.5);
     for(const sign of [-1,1]){
       const y=sign*H*.36;
       g.fillStyle='#ab7946';g.beginPath();
       for(let i=0;i<16;i++){
         const r=u*(i%2?.008:i%4===0?.044:.022);
         g.lineTo(r*cos(i*PI/8),y+r*sin(i*PI/8))
       }
       g.fill();
       for(const d of [-1,1]){
         point(g,d*u*.062,y,u*.004,'#b58e50');
         g.fillRect(d*u*.08,y,d*u*.18,u*.0018)
       }
     }
     lettering(g,text,0,0,W*.82,H*.55,floor(min(u*.132,sqrt(.42*W*H/max(3,text.length)))),face)
   }
   const p={key,source:image,W,H,canvas:g.canvas};
   // Bound the high-resolution print cache even on cards with many photos.
   prints.unshift(p);
   let full=0;
   for(let i=0;i<prints.length;i++)if(max(prints[i].W,prints[i].H)>512&&++full>2){prints.splice(i,1);break}
   if(prints.length>36)prints.pop();
   return p
 }
 // Invert the perspective of the actual front plane. Bilinear samples are
 // contiguous across the print even when it turns nearly edge-on.
 function photograph(c,tex,corners,w,h,d,px,F,cy,sy,cp,sp){
   if(abs(sy)<.00001&&abs(sp)<.00001){
     const [x,y]=corners[0];
     c.drawImage(tex.canvas,x,y,corners[1][0]-x,corners[3][1]-y);return
   }
   tex.data??=tex.canvas.getContext('2d').getImageData(0,0,tex.W,tex.H).data;
   const x0=min(...corners.map(p=>p[0])),x1=max(...corners.map(p=>p[0]));
   const y0=min(...corners.map(p=>p[1])),y1=max(...corners.map(p=>p[1]));
   const W=Math.ceil(px*(x1-x0)),H=Math.ceil(px*(y1-y0));
   if(W<1||H<1)return;
   if(!work||work.width<W||work.height<H){
     const width=max(work?.width||0,Math.ceil(W/96)*96),height=max(work?.height||0,Math.ceil(H/96)*96);
     const g=buf(width,height).getContext('2d');
     work={width,height,g,img:g.createImageData(width,height)}
   }
   const {img,g}=work,src=tex.data,dst=img.data;
   const nx=sy,ny=-cy*sp,nz=cy*cp,K=F*nz-d;
   const ax=cy,ay=sy*sp,az=-sy*cp;
   const sw=tex.W,sh=tex.H,ux=sw/w,vy=sh/h,step=1/px;
   for(let j=0;j<H;j++){
     const y=y0+(j+.5)*step;
     let x=x0+.5*step;
     for(let i=0,b=4*j*img.width;i<W;i++,b+=4,x+=step){
       const k=K/(F*nz-nx*x-ny*y),z=F*(1-k);
       const u=sw*.5+ux*(k*(ax*x+ay*y)+az*z),v=sh*.5+vy*(k*cp*y+sp*z);
       if(u<0||u>=sw||v<0||v>=sh){dst[b+3]=0;continue}
       const a=max(0,u-.5),l=max(0,v-.5),ix=min(floor(a),sw-2),iy=min(floor(l),sh-2);
       const fx=min(1,a-ix),fy=min(1,l-iy),p=(ix+iy*sw)*4,q=p+sw*4;
       for(let ch=0;ch<3;ch++){
         dst[b+ch]=(src[p+ch]*(1-fx)+src[p+4+ch]*fx)*(1-fy)+(src[q+ch]*(1-fx)+src[q+4+ch]*fx)*fy
       }
       dst[b+3]=255
     }
   }
   g.clearRect(W,0,2,H+2);g.clearRect(0,H,W,2);
   g.putImageData(img,0,0,0,0,W,H);
   c.drawImage(g.canvas,0,0,W,H,x0,y0,W/px,H/px)
 }
 return function memoryFrame(c,s,a,pose){
   const {x,y,size,yaw=0,pitch=0,roll=0,alpha=1,focus=0}=pose;
   if(!a||size<1||alpha<.002)return;
   const photo=(a.type==='photo'||a.type==='gift')&&a.picture;
   const image=(photo&&uploadedImage(a,'picture'))||(a.art&&uploadedImage(a,'art'))||null;
   const active=a.type==='text'||a.type==='letter'||photo;
   const text=(active?a.text||'':'').trim();
   if(!image&&!text)return;
   const ratio=image?clamp(image.width/image.height,.49,2.24):1.19;
   const add=image&&text?clamp(.13+text.length*.004+.06*(text.split('\n').length-1),.22,.74)*sqrt(ratio):0;
   const aspect=ratio/(1+add),w=min(1,aspect),h=min(1,1/aspect),d=.018;
   const cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
   const F=3.7+80/size,vx=-sy*cp*F,vy=sp*F,vz=cy*cp*F;
   const m=c.getTransform(),px=clamp(Math.hypot(m.a,m.b)*size,12,1536);
   // Fixed bezel dimensions allow every rotation and zoom to reuse the print.
   const rim=.031;
   function proj(u,v,z){
     const t=sy*u-cy*z,f=F/(F+t*cp-v*sp);
     return [(u*cy+z*sy)*f,(v*cp+t*sp)*f]
   }
   function rect(z,r=0){
     const X=w*.5-r,Y=h*.5-r;
     return [proj(-X,-Y,z),proj(X,-Y,z),proj(X,Y,z),proj(-X,Y,z)]
   }
   function poly(path,fill,line,width=.002){
     c.beginPath();for(const p of path)c.lineTo(...p);c.closePath();
     if(fill){c.fillStyle=fill;c.fill()}
     if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
   }
   // Apply opacity once to the finished object, so translucent photographs
   // never pick up the colour of the backing plate.
   const dest=c,dim=Math.ceil(px*1.66+12);
   if(alpha<.999){
     const slot=px>180?1:0;
     if(!layers[slot]||layers[slot].canvas.width<dim){
       const n=Math.ceil(dim/96)*96;
       layers[slot]=buf(n,n).getContext('2d')
     }
     c=layers[slot];c.clearRect(0,0,dim+2,dim+2)
   }
   c.save();c.globalCompositeOperation='source-over';
   if(c===dest){c.translate(x,y);c.rotate(roll);c.scale(size,size)}
   else{c.translate(dim/2,dim/2);c.scale(px,px)}
   c.lineJoin='round';
   const front=rect(d),back=rect(-d),side=abs(vz)>d?(vz>0?1:-1):0;
   const hue='#ffdda0';
   const shade=c.createLinearGradient(-w*.5,-h*.5,w*.5,h*.5);
   shade.addColorStop(0,'#fff5d8');shade.addColorStop(.26,'#895c32');
   shade.addColorStop(.48,'#ffedb7');shade.addColorStop(.67,'#58331e');shade.addColorStop(1,'#dbb47d');
   const near=side>0?front:back;
   if(side&&px>15){
     c.save();c.shadowColor=rgba(hue,.48+.32*focus);
     c.shadowBlur=min(24,px*.072);poly(near,'#c59864');c.restore()
   }
   const edges=[vy< -h*.5,vx>w*.5,vy>h*.5,vx< -w*.5];
   for(let i=0;i<4;i++){
     if(!edges[i])continue;
     const n=(i+1)%4;
     poly([front[i],front[n],back[n],back[i]],shade,'#ffe7ae',.0025)
   }
   if(side){
     const gold=c.createLinearGradient(-.36,.27,.29,-.34);
     gold.addColorStop(0,'#825935');gold.addColorStop(.23,'#ffe4ae');
     gold.addColorStop(.41+.14*sy,'#fffbee');gold.addColorStop(.68,'#ad7645');
     gold.addColorStop(1,'#ffefd0');
     poly(near,gold,'#fff6dc',.003);
     const z=d*side,inner=rect(z,rim);
     poly(rect(z,rim*.36),null,'#7e502f',.0033);
     poly(rect(z,rim*.58),null,'#fff9de',.003);
     if(side>0){
       const iw=w-2*rim,ih=h-2*rim;
       const facing=abs(sy)<.00001&&abs(sp)<.00001;
       if(facing)c.imageSmoothingQuality='high';
       if(image&&!text&&facing){
         // Once a photo faces the camera, draw it once from its source.
         const [left,top]=inner[0],width=inner[1][0]-left,height=inner[3][1]-top;
         const gap=.044*min(width,height);
         c.fillStyle='#fffefa';c.fillRect(left,top,width,height);
         drawFit(c,image,left+width*.5,top+height*.5,width-gap,height-gap)
       }else{
         const paper=print(s,photo?a.pictureSat:a.sat,image,text,iw,ih,add/(1+add),px);
         photograph(c,paper,inner,iw,ih,d,px,F,cy,sy,cp,sp)
       }
       poly(inner,null,'#a97845',.003)
     }else{
       poly(inner,'#242439','#ffe7b4',.003);
       poly(rect(z,rim+.027),null,'#ad9066',.002);
       const star=[];
       for(let i=0;i<16;i++){
         const r=min(w,h)*(i%2?.044:i%4===0?.245:.145);
         star.push(proj(cos(i*PI/8)*r,sin(i*PI/8)*r,z))
       }
       poly(star,gold);
       poly([proj(0,-h*.36,z),proj(.014,-h*.32,z),proj(0,-h*.28,z),proj(-.014,-h*.32,z)],gold)
     }
     if(px>25){
       const p=near[0];
       flare(c,p[0],p[1],.045+.016*focus,hue,.59+.24*focus+.16*sy)
     }
   }
   c.restore();
   if(c!==dest){
     const span=dim*size/px;
     dest.save();dest.globalCompositeOperation='source-over';dest.globalAlpha*=clamp(alpha);
     dest.translate(x,y);dest.rotate(roll);
     dest.drawImage(c.canvas,0,0,dim,dim,-span*.5,-span*.5,span,span);dest.restore()
   }
 }
})();

