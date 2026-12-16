// A thin strip of silk winds around the crown. Render a half turn at a time so
// the tree can pass between the near and far faces. The small mesh is reused.
const silkTrail=(()=>{
 const steps=82,stride=5,mesh=new Float32Array((steps+1)*stride);
 let tint,shadow,body,lightFace,sheen,thread,reverseDyes;
 function dye(h){
   if(tint===h)return;
   tint=h;
   shadow=mix(h,'#17051b',.68);
   body=mix(h,'#200618',.24);
   lightFace=mix(h,'#ffbe87',.24);
   sheen=mix(h,'#fff4d5',.55);
   thread=mix(h,'#ffe3a4',.79);
   reverseDyes=[rgba(lightFace,.56),rgba(shadow,.32),rgba(body,.32),rgba(h,.32),
     rgba(lightFace,.32),rgba(thread,.34),rgba(thread,.06)]
 }
 // The transverse coordinate follows a shifting fold. Both hems stay fixed.
 function edge(c,end,v,reverse){
   const step=reverse?-stride:stride;
   for(let j=reverse?end:0;j>=0&&j<=end;j+=step){
     const f=v+mesh[j+4]*(1-v*v);
     c.lineTo(mesh[j]+f*mesh[j+2],mesh[j+1]+f*mesh[j+3])
   }
 }
 function wash(c,end,lo,hi,h,opacity){
   c.globalAlpha=opacity;c.fillStyle=h;c.beginPath();
   edge(c,end,lo,false);edge(c,end,hi,true);c.closePath();c.fill()
 }
 function seam(c,end,v,h,width,opacity){
   c.globalAlpha=opacity;c.lineWidth=width;c.strokeStyle=h;c.beginPath();
   edge(c,end,v,false);c.stroke()
 }
 return function silkTrail(c,t,s,progress,backHalf){
   if(progress<=0||s.bandPower<=0)return;
   dye(s.beam||'#cf2438');
   const {phase,sweep,maxRadius,at}=bandPath(t,s);
   const start=1-clamp(progress),turn0=floor((phase+start*sweep)/PI);
   const power=s.bandPower/100,alpha=c.globalAlpha*clamp(power*1.29);
   c.save();c.lineJoin='round';c.lineCap='round';
   for(let turn=turn0;turn*PI<phase+sweep;turn++){
     if(!!(turn&1)!==backHalf)continue;
     const u0=max(start,(turn*PI-phase)/sweep),u1=min(1,((turn+1)*PI-phase)/sweep);
     if(u1<=u0)continue;
     const n=clamp(Math.ceil(steps*(u1-u0)*sweep/PI),2,steps),end=n*stride;
     for(let i=0;i<=n;i++){
       const u=lerp(u0,u1,i/n),[x,y,sn,r,a,fold]=at(u),cs=cos(a),roll=sin(fold);
       const j=i*stride;
       mesh[j]=x;
       mesh[j+1]=y;
       // Project the transverse normal. The small depth term foreshortens
       // the fabric as it turns edge-on without a singularity at a fold.
       const dr=(maxRadius-13+46*cos(10*u))/sweep+5.46*cos(fold);
       const dx=cs*dr-r*sn,dy=623/sweep+.061*(cs*r+sn*dr)+
              49.4/sweep*cos(13*u+t*.55)+3.744*cos(fold+.74);
       const taper=ease(u,0,.058)*(1-ease(u,.923,1));
       const half=(3.3+5.6*sqrt(u))*(.92+.13*roll+.12*sin(2.55*a-t*.66))*taper;
       const m=half/sqrt(dx*dx+dy*dy+.038*r*r);
       mesh[j+2]=dy*m;mesh[j+3]=-dx*m;
       mesh[j+4]=.27*roll+.115*sin(a*.81-t*.49)
     }
     const x0=mesh[0],x1=mesh[end];
     const mid=.49+.24*sin(1.21*turn+t*.54);
     const g=c.createLinearGradient(x0,mesh[1],x1,mesh[end+1]);
     const f=reverseDyes;
     g.addColorStop(0,sheen);g.addColorStop(.045,backHalf?f[0]:lightFace);
     g.addColorStop(.13,backHalf?f[1]:shadow);g.addColorStop(mid-.11,backHalf?f[2]:body);
     g.addColorStop(mid,backHalf?f[3]:tint);g.addColorStop(mid+.10,backHalf?f[4]:lightFace);
     g.addColorStop(.86,backHalf?f[2]:body);g.addColorStop(.96,backHalf?f[0]:lightFace);g.addColorStop(1,sheen);
     // The far face fades between the two returns. Keep the material continuous
     // at each silhouette and let the gold thread vanish at both free ends.
     let edging=thread;
     if(backHalf||u0===0||u1===1){
       edging=c.createLinearGradient(x0,mesh[1],x1,mesh[end+1]);
       edging.addColorStop(0,u0===0?f[6]:thread);
       edging.addColorStop(.1,backHalf?f[5]:thread);
       edging.addColorStop(.86,backHalf?f[5]:thread);
       edging.addColorStop(1,u1===1?f[6]:thread)
     }
     const a=alpha*(backHalf?.36:.98),rim=a*(.72+.28*power);
     c.globalCompositeOperation='lighter';
     seam(c,end,0,tint,33*a,.045*a);
     seam(c,end,0,tint,21*a,.068*a);
     c.globalCompositeOperation='source-over';
     wash(c,end,-1,1,g,alpha*.98);
     wash(c,end,-.9,-.52,shadow,.32*a);
     wash(c,end,-.58,.63,lightFace,.15*a);
     wash(c,end,-.35,.32,sheen,.11*a);
     wash(c,end,-.16,.13,sheen,.12*a);
     wash(c,end,.49,.94,shadow,.28*a);
     // Warm gold selvages, a cooler reflected edge and small travelling glints.
     seam(c,end,-1,edging,1.48,alpha*(.72+.28*power));
     seam(c,end,1,edging,1.24,alpha*(.65+.22*power));
     c.globalCompositeOperation='lighter';
     seam(c,end,-1,edging,3.2,rim*.18);
     seam(c,end,1,edging,3,rim*.11);
     if(!backHalf){
       const j=stride*floor(n*(.5+.35*sin(.68*t+turn)));
       const shine=(.5+.5*cos(2.3*t+turn*2.72))**5;
       c.globalAlpha=a*shine;
       flare(c,mesh[j]-mesh[j+2],mesh[j+1]-mesh[j+3],5.5,thread)
     }
     if(turn===turn0&&progress<1){
       c.globalAlpha=alpha*(1-ease(progress,.928,1))*ease(progress,0,.068);
       light(c,x0,mesh[1],30,tint,.69);flare(c,x0,mesh[1],10,thread)
     }
   }
   c.restore()
 }
})();

