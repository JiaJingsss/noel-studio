// The same stars leave the branches and return to them.  Keep positions in
// cylindrical coordinates so a palm turn changes both depth and parallax.
const constellation=(()=>{
 const n=6900,rand=random(739827);
 const grains=Array.from({length:n},(_,i)=>{
   const bell=()=>rand()+rand()+rand()-1.5;
   const band=i%5,phase=rand()*TAU;
   const azimuth=rand()*TAU,h=2*rand()-1,shell=rand()**.36;
   let r=shell*sqrt(1-h*h),y=h*shell;
   // Two loose currents of ice and gold cross inside the wider cloud.
   if(band===0||band===1){
     const wave=band===0?1:-1;
     r=.68+bell()*.27;
     y=wave*(.22+.32*sin(azimuth+wave*.71))+.074*sin(3*azimuth)+bell()*.25
   }
   const heat=rand(),power=rand();
   const layer=clamp(.54+.54*y+bell()*.27);
   return {
     azimuth,phase,r,y,root:214+layer*609,stem:(14+252*layer)*(.38+.62*rand()),
     velocity:.72+rand()*.6,delay:bell()*.42,sway:bell()*.62,
     size:.71+1.55*rand()+6.5*power**7,
     color:heat<.42?0:heat<.67?1:heat<.83?2:3,shine:.3+.7*rand(),
     beam:i%101===0,stroke:i%68===0
   }
 });
 // Prepaint the glow and the bright core together. At rest, only four
 // textures are needed for both planes, independent of screen resolution.
 let key,dyes;
 function palette(s){
   const id=s.tint+(s.beam||'');
   if(key!==id){
     key=id;
     dyes=['#fff9f0',mix(s.tint,'#bedfff',.81),mix(s.beam||s.tint,'#ffd699',.72),
       mix(s.tint,'#f2d9ff',.43)].map(color=>{
       const img=buf(48,48),g=img.getContext('2d',{willReadFrequently:true});
       light(g,24,24,24,color,.77);light(g,24,24,12,color,.74);
       point(g,24,24,5.2,mix(color,'#ffffff',.39));
       return {color,img}
     })
   }
   return dyes
 }
 // Both render passes use the exact same projected samples. Reusing the
 // arrays also keeps the camera preview free of per-frame particle objects.
 const coords=new Float32Array(n*5);
 let previous,count;
 function project(t,s,q,turn,tilt,width){
   const reach=clamp(width*.56,357,746);
   const pitch=.11+tilt*.24;
   const height=421*sqrt(1-.84*(pitch*reach/421)**2);
   const clock=t*(.068+.00127*s.spin),twinkle=s.spark/100;
   count=floor(n*(.66+.34*clamp(s.amount/100))*clamp(width/1200,.61,1));
   for(let i=0,j=0;i<count;i++,j+=5){
     const a=grains[i],u=q+q*(1-q)*a.delay,arc=4*u*(1-u);
     const angle=a.azimuth-turn-clock*a.velocity+arc*(a.sway+.43);
     const radius=lerp(a.stem,reach*a.r,u),z=radius*sin(angle),d=z/reach;
     const y=lerp(a.root,514+height*a.y+13*cos(a.phase+t*.59),u);
     const x=radius*cos(angle)*(1+.095*d);
     const sy=y+z*pitch-arc*(44+34*a.sway);
     const blink=.5+.5*cos(a.phase+t*(1.47+a.velocity*1.84));
     const shine=blink**6*twinkle;
     const k=(1+.54*d)*(.84+.39*shine);
     coords[j]=x;coords[j+1]=sy;coords[j+2]=d;
     coords[j+3]=a.size*k;
     coords[j+4]=a.shine*(.79+.45*d)*(.79+.75*shine)
   }
   previous={t,q,turn,tilt,width,spin:s.spin,amount:s.amount,spark:s.spark}
 }
 return function constellation(c,t,s,pose,w,near){
   const q=clamp(pose.spread);
   if(q<=.001)return;
   const turn=pose.turn||0,tilt=pose.tilt||0;
   if(!previous||previous.t!==t||previous.q!==q||previous.turn!==turn||
      previous.tilt!==tilt||previous.width!==w||previous.spin!==s.spin||
      previous.amount!==s.amount||previous.spark!==s.spark)project(t,s,q,turn,tilt,w);
   const colors=palette(s),fade=c.globalAlpha*ease(q,0,.39)*(.44+.56*q);
   const arc=4*q*(1-q),half=w*.5;
   c.save();c.globalCompositeOperation='lighter';
   if(!near){
     c.globalAlpha=fade;
     const r=clamp(w*.44,280,596);
     light(c,0,528,r,colors[1].color,.12,402);
     light(c,0,527,r*.8,colors[3].color,.073,353);
     light(c,0,822,284,colors[2].color,.32,98);
     light(c,0,836,186,colors[0].color,.29,27)
   }
   for(let i=0,j=0;i<count;i++,j+=5){
     const x=coords[j],y=coords[j+1],depth=coords[j+2];
     if((depth>=0)!==near||abs(x)>half+23||y<0||y>1020)continue;
     const a=grains[i],d=coords[j+3],color=colors[a.color];
     const gain=fade*coords[j+4]*ease(y,44,136)*(1-ease(y,884,994));
     c.globalAlpha=min(1,gain);
     // Keep the same sprite for a star throughout a turn, including the
     // instant it crosses the near/far plane and the summit of a twinkle.
     if(a.size<2.44){
       c.fillStyle=color.color;c.fillRect(x-d*.5,y-d*.5,d,d)
     }else{
       const r=d*2.24;
       c.drawImage(color.img,x-r,y-r,2*r,2*r)
     }
     if(a.beam){
       const pulse=(.5+.5*cos(a.phase+t*2.53))**5;
       flare(c,x,y,3+pulse*(9+depth*3),color.color,.5+.5*pulse)
     }
     if(a.stroke&&arc>.035){
       c.globalAlpha=min(1,gain*.69*arc);
       c.lineWidth=.84;c.strokeStyle=color.color;
       c.beginPath();c.moveTo(x,y);
       c.lineTo(x-arc*(x*.08+depth*26),y-arc*(y-a.root)*.14);c.stroke()
     }
   }
   c.restore()
 }
})();

