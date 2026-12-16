// Radiating boughs carry small sprays of light. Every sample is a fixed point
// in the rotating crown, including the loose dust between successive whorls.
const lightTree=s=>s.kind===0||s.kind===3;
const luminousTurn=(t,s)=>.28*sin(t*s.spin*.0051)+(s.lensYaw||0);
// Use the same camera projection for a fixed crown point and the surrounding dust.
const starPitch=.088,starPerspective=.00033;
const starScreenX=(x,z)=>x*(1+starPerspective*z);
function luminousPosition(a,t,s){
 if(s.kind===3&&a.wireZ!=null)return fairyStrands.position(a,t,s);
 const tilt=luminousTurn(t,s),cs=cos(tilt),sn=sin(tilt);
 const r=clamp(12+(a.y-211)*(s.kind===3?.408:.446),16,279);
 const depth=(a.depth??0)*.01,reach=r*crownEdge(a.x,r)*(1.05-depth*.59);
 const x0=a.x/(1+starPerspective*reach),z=reach*cs-x0*sn;
 return {x:starScreenX(x0*cs+reach*sn,z),y:a.y+starPitch*(z-reach),z,
   k:1+(z-reach)*.0007-.09*depth,yaw:tilt+.5*Math.atan2(a.x,a.y-151)}
}
const stardustCrown=(()=>{
 const rng=random(588462),bell=()=>rng()+rng()+rng()-1.5;
 const N=156000,xyz=new Float32Array(N*9);
 // The shoulders and outer ends differ in pitch. Gaps between tiers let
 // light from the far side of the tree show through.
 const tiers=[[217,17],[243,39],[277,62],[319,86],[365,109],[416,135],
   [476,165],[539,191],[607,219],[679,248],[756,279]];
 const fans=tiers.map(([base,r],i)=>{
   const count=8+floor(i*1.19),spin=i*2.4;
   return Array.from({length:count},(_,j)=>{
     const a=spin+(j+(rng()-.5)*.43)*TAU/count;
     return {base,i,a,r:r*(.915+.113*rng()),rise:bell()*(6+.78*i),
       sweep:bell()*.21,fall:12+3.66*i+bell()*(4+i*.85),phase:rng()*TAU,
       spread:PI*1.56/count,shine:.65+.59*rng()}
   })
 });
 for(let i=0,j=0;i<N;i++,j+=9){
   const k=floor(11*rng()**.54),row=fans[k],b=row[floor(rng()*row.length)];
   const s=rng(),u=.08+.93*rng()**.72,side=bell();
   const tuft=floor(u*8),twig=sin(u*23+b.phase);
   let a=b.a+b.sweep*u+side*b.spread*(1.32-.9*u)+.034*twig;
   let r=b.r*u+bell()*(2+.4*k);
   const fall=b.fall*(.47*u+.53*u*u);
   let y=b.base+fall+b.rise*u+abs(side)*(3+.49*k)+twig*(1+.2*k)+bell()*(4.3+.42*k);
   let strength=(.42+.61*u)*b.shine*(.58+.114*k);
   if(s<.23){
     // A few softer secondary fans curl down at the tips.
     r*=.95;y+=6+u*9+bell()*(8+k);
     a+=.1*cos(tuft+b.phase);strength*=.51
   }else if(s<.33){
     // Soft, discontinuous light inside the tree.
     r*=.63;y+=bell()*(14+k*2.8);strength*=.31
   }else if(s<.42){
     r+=bell()*(18+k*2);y+=bell()*(22+1.8*k);strength*=.49
   }else if(s>.85){
     // Narrow ridges of bright crystals on the top of each spray.
     y-=3+.41*k+abs(side)*2;r*=1.02;strength*=1.48
   }
   if(k===0){r*=clamp((y-206)/21,.13,1);y=max(y,210)}
   xyz[j]=cos(a)*r;xyz[j+1]=y;xyz[j+2]=sin(a)*r;
   xyz[j+3]=strength*(.22+1.27*rng()**5);
   xyz[j+4]=rng()*TAU;
   const theta=rng()*TAU,disc=sqrt(rng())*398;
   xyz[j+5]=cos(theta)*disc;xyz[j+6]=sin(theta)*disc;xyz[j+7]=bell()*68;
   xyz[j+8]=(837-y)/640+bell()*.072
 }
 return {N,xyz}
})();
// Reproject a stable subset of the same grains as dust(). All photos at this
// angle share one screen-space index. Keep the bright tips and every sparkle.
const stardustForeground=(()=>{
 const {N,xyz:pts}=stardustCrown,cell=64,cols=Math.ceil(820/cell);
 let samples,heads,next,screen,lastTurn,lastCount;
 function index(turn,count){
   if(turn===lastTurn&&count===lastCount)return;
   if(!samples){
     const ids=[];
     for(let j=0;j<N*9;j+=9){
       if(pts[j+3]>.38||!(j%4)||!(j%81)||!(j%1017))ids.push(j)
     }
     samples=new Uint32Array(ids);
     heads=new Int32Array(cols*cols);next=new Int32Array(samples.length);
     screen=new Float32Array(samples.length*3)
   }
   const cs=cos(turn),sn=sin(turn);
   heads.fill(-1);
   for(let i=0;i<samples.length&&samples[i]<count*9;i++){
     const j=samples[i],x=pts[j],z=pts[j+2],az=z*cs-x*sn;
     const u=starScreenX(x*cs+z*sn,az),y=pts[j+1]+az*starPitch;
     if(abs(u)>=410||y<=118||y>=938)continue;
     const bin=floor((u+410)/cell)+cols*floor((y-118)/cell);
     next[i]=heads[bin];heads[bin]=i;
     screen[3*i]=u;screen[3*i+1]=y;screen[3*i+2]=az
   }
   lastTurn=turn;lastCount=count
 }
 return function stardustForeground(c,t,s,box){
   const l=box.left-10,r=box.right+10,top=box.top-10,bottom=box.bottom+10;
   if(l>410||r< -410||top>938||bottom<118)return;
   index(luminousTurn(t,s),floor(N*(.25+.75*s.amount/100)));
   const x0=max(0,floor((l+410)/cell)),x1=min(cols-1,floor((r+410)/cell));
   const y0=max(0,floor((top-118)/cell)),y1=min(cols-1,floor((bottom-118)/cell));
   const alpha=c.globalAlpha,twinkle=s.spark/100,pearl=mix(s.tint,'#fff6ee',.66);
   c.save();c.globalCompositeOperation='lighter';
   for(let row=y0;row<=y1;row++)for(let col=x0;col<=x1;col++){
     for(let i=heads[row*cols+col];i>=0;i=next[i]){
       const u=screen[3*i],y=screen[3*i+1],z=screen[3*i+2];
       if(u<l||u>r||y<top||y>bottom)continue;
       const gap=z-box.depthAt(u,y);
       if(gap<=0)continue;
       const strength=alpha*ease(gap,0,12),j=samples[i],p=pts[j+4];
       let b=pts[j+3]*(.72+z*.00185)*(.91+.38*twinkle*cos(p*7+t*(1.4+p*.7)));
       if(!(j%81))b+=pow(.5+.5*sin(p+t*2.2),10)*twinkle*1.72;
       const size=.82+.65*min(b,1.6);
       c.globalAlpha=strength*min(.88,b*.66);
       c.fillStyle=b>.74?pearl:s.tint;c.fillRect(u-size*.5,y-size*.5,size,size);
       if(b>1)light(c,u,y,3.8,s.tint,min(.26,(b-1)*.3));
       if(!(j%1017)&&z>-10){
         const pulse=pow(.5+.5*sin(p*5+t*2.7),9);
         if(pulse<=.08)continue;
         const radius=(5+p)*s.spark/80;
         c.globalAlpha=strength*pulse;
         light(c,u,y,1.65+.31*radius,'#ffeedb',.72);
         if(p>5.45)flare(c,u,y,radius*.74,s.tint,.83)
       }
     }
   }
   c.restore()
 }
})();
function starFoot(c,t,s,show){
 const h=s.tint;
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=show;
 light(c,0,855,391,h,.36,86);light(c,0,861,265,h,.45,28);
 const phase=t*s.spin*.0017;
 for(let j=0;j<3;j++){
   const r=226+42*j;
   c.globalAlpha=show*(.38-j*.084);c.beginPath();
   c.ellipse(0,860,r,r*.115,0,0,TAU);c.lineWidth=.87;c.strokeStyle=h;c.stroke();
   for(let i=0;i<960;i++){
     const p=starSet[(i+j*408)%1600],angle=p.a+phase*(j===1?-.76:1);
     const d=r+(p.x-.5)*(3+19*p.v);
     const x=d*cos(angle),y=860+.115*d*sin(angle)+(p.s-.5)*7;
     const pulse=.5+.5*cos(t*1.83+p.v*TAU);
     c.globalAlpha=show*(.21+.61*pulse)*(.98-j*.25);
     const size=.61+1.56*p.k**3;
     c.fillStyle=i%3?h:'#fff6f6';c.fillRect(x,y,size,size);
     if(i%67===0)light(c,x,y,7,h,.61)
   }
 }
 c.restore()
}
// A thin luminous filament and loosely scattered grains share a 3D spiral.
function lightOrbit(c,t,s,progress,back){
 const pearl=s.band==='pearl',double=s.band==='double';
 const h=s.beam||s.tint,highlight=mix(h,'#fff6ee',.64);
 const power=s.bandPower*.01,alpha=c.globalAlpha*power*(back?.26:1);
 const path=bandPath(t,s);
 const steps=1140,first=1-progress;
 c.save();c.globalCompositeOperation='lighter';c.lineJoin='round';c.lineCap='round';
 for(let lane=0;lane<(double?2:1);lane++){
   let prev=false;
   c.beginPath();
   for(let j=Math.ceil(first*steps);j<=steps;j++){
     const u=j/steps,[x,y,z]=path.at(u,lane);
     const visible=(z<0)===back;
     if(!visible&&!prev)continue;
     if(prev)c.lineTo(x,y);else c.moveTo(x,y);
     prev=visible;
     const star=starSet[j+lane*270],beat=.52+.48*sin(star.a+t*2.2);
     if(pearl){
       if(j%9)continue;
       const b=(.99+1.22*star.x+.64*beat)*(.74+.5*u);
       c.globalAlpha=alpha*(.49+.45*beat);
       light(c,x,y,b*5,h,.7);light(c,x,y,b*1.55,highlight,.9);
       c.fillStyle=highlight;c.fillRect(x-b*.5,y-b*.5,b,b)
     }else{
       const d=.74+1.32*star.s*star.s;
       const spread=3+9*star.k*star.k;
       c.globalAlpha=alpha*(.19+.64*beat);
       c.fillStyle=j%3?h:highlight;c.fillRect(x+(star.x-.5)*spread,y+(star.y-.5)*spread,d,d);
       if(j%21===0)light(c,x,y,6.5,h,.42*beat)
     }
   }
   for(const [width,v,col] of [[14,.038,h],[6,.11,h],[2.8,.32,h],[1.26,.96,highlight]]){
     c.globalAlpha=alpha*v*(pearl?.34:1);c.strokeStyle=col;c.lineWidth=width;c.stroke()
   }
   if(!back&&!pearl){
     const u=progress<1?first:1-(t*.093+lane*.44)%1,[x,y,z]=path.at(u,lane);
     c.globalAlpha=alpha*(progress<1?1:ease(z,-.08,.46));
     light(c,x,y,28,h,.6);flare(c,x,y,8,highlight,.8)
   }
 }
 c.restore()
}

