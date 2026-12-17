// The entrance is sampled from the intro clock, so a seek, an offline render
// and a live frame all visit the same camera position and the same branches.
const ascent=(()=>{
 // Time-based ramps keep scrubbing, playback and video exports in sync.
 function glide(t,from,to){
   const u=clamp((t-from)/(to-from));
   return u*u*u*(10+u*(6*u-15))
 }
 function travel(v){
   // Integrate a smoothstep velocity ramp at either end of a steady climb.
   const ramp=.24,d=min(v,1-v),q=d/ramp;
   const distance=(d<ramp?ramp*q**3*(1-q*.5):d-ramp*.5)/(1-ramp);
   return v<.5?distance:1-distance
 }
 function pose(a,t,design){
   const {opening:id,treeReveal:mode}=design;
   if((mode!=='rise'&&mode!=='follow')||a>=8.1)return null;
   const follow=mode==='follow',direct=id==='direct';
   const start=direct?.57:id==='gift'?1.66:id==='sleigh'?3.29:id==='globe'?3.04:id==='light'?2.82:2.61;
   const end=5.69+.13*start,elapsed=a-start,duration=end-start;
   // Accelerate out of the pool, cruise freely and linger over the crown.
   const v=clamp(elapsed/duration),r=.17;
   const p=follow?travel(v):(v<r?.5*v*v/r:v>1-r?1-r-.5*(1-v)**2/r:v-r*.5)/(1-r);
   const landing=id==='sleigh';
   const soften=follow?glide:ease;
   const s={...design},enter=direct?1:landing?soften(elapsed,-.16,.82):soften(elapsed,-.92,.39);
   const release=follow?glide(a,end,end+1.9):ease(a,end-.14,end+1.54),lock=follow?enter*(1-release):0;
   const reveal=landing?ease(elapsed,-.12,.31):ease(elapsed,-.62,.18);
   const line=838-645*p+108*(1-ease(elapsed,-.27,.41))-132*ease(a,end-.2,end+.54);
   if(line>62){
     s.riseLine=line;s.unspool=p+.1*ease(a,end-.14,end+.43)
   }
   s.lensYaw=follow?0:.105*sin((p-.31)*PI*1.37)*(1-release);
   const u=1-p;
   if(follow){
     const {phase,sweep}=bandPath(t,s);
     // Keep the leading spark on the near face. Only its small angular
     // offset needs settling. Fading sweep*u would spin the whole garland.
     const azimuth=PI*.5+.19*sin(TAU*p);
     const unwind=s.band==='silk'?TAU:0;
     s.guide=(s.guide||0)-sweep*u+(azimuth-phase-unwind)*(1-glide(a,end-.42,end+1.88))
   }
   const route=bandPath(t,s),[bx,by]=route.at(u);
   const dock=follow?glide(p,.81,1):ease(p,.955,1);
   const x=lerp(bx,0,dock),y=follow?lerp(840,196,p):lerp(by,196,dock);
   // The prelude starts in the tree colour. Only the travelling light
   // follows the chosen garland colour as it reaches the branches.
   const bandColor=s.band==='silk'?s.silkColor:s.beam;
   const tone=follow&&s.band!=='none'&&bandColor?mix(s.tint,bandColor,ease(p,.01,.28)):s.tint;
   return {s,a,t,p,u,end,start,direct,follow,route,lock,enter,release,reveal,x,y,bx,by,tone,
     clock:id==='sleigh'?a*1.31:id==='globe'?a*1.46:id==='gift'?a+1.55*max(0,a-.69)*ease(a,.69,.96):
       id==='light'?a*1.23:id==='silk'?a*1.68:a*1.16,
     size:ease(a,end-.12,end+.33),ground:ease(elapsed,-.64,.87)}
 }
 function camera(c,m,scale,dy,w){
   const {p,lock}=m;
   if(!lock)return;
   // Keep the trunk fixed on the horizontal axis. Never feed a ribbon fold
   // or the spark's lateral drift back into the camera.
   const zoom=1+lock*(1.02+.18*p)*clamp(w/950,.63,1);
   const aim=lerp(840,196,p),horizon=lerp(616,411,p);
   c.translate(0,lerp(aim,(horizon-dy)/scale,lock)-zoom*aim);
   c.scale(zoom,zoom)
 }
 function air(c,w,m){
   const {a,p,lock,s,tone}=m;
   if(lock<=0)return;
   const magic=.18+.82*(s.introMagic??70)/100;
   const cool=mix(s.tint,'#e4dcff',.62);
   c.save();c.globalCompositeOperation='lighter';
   // Nearby defocused flakes pass faster than the tiny distant ones.
   for(let i=0;i<152;i++){
     const b=starSet[280+i],z=b.s**5;
     const x=(b.x-.5)*(w+110)+sin(a*.82+b.a)*26+(p-.5)*115*z;
     const y=(b.y*1160+40*a+1210*p*(.21+z))%1160-80;
     const rad=1.5+z*(14+18*b.k);
     c.globalAlpha=lock*magic*(.14+.37*b.v)*(.6+.4*sin(a*1.46+b.a)**2);
     light(c,x,y,rad*2,i%3===0?tone:cool,.55);
     if(z>.56){
       c.globalAlpha*=.31;point(c,x,y,rad*.72,i%3===0?tone:cool)
     }else if(i%13===0)flare(c,x,y,4+b.v*5,tone)
   }
   c.restore()
 }
 function sparks(c,m){
   const {s,a,t,p,u,start,end,x,y,route,tone,follow,reveal}=m;
   if(!reveal||a>end+1.93)return;
   const warm=mix(tone,'#fff0ce',.68),bright=mix(s.tint,'#fff7ff',.8);
   const magic=(s.introMagic??70)/100;
   c.save();c.globalCompositeOperation='lighter';
   // Light collects on the ground before it chases the garland.
   const pool=reveal*(1-ease(p,.01,.37));
   if(pool>0){
     c.globalAlpha=pool;
     light(c,0,852,399,tone,.36,67);light(c,0,850,271,warm,.25,11);
     for(let i=0;i<940;i++){
       const b=starSet[i],angle=b.a+1.44*(a-start),r=(48+236*b.x**.56)*(.49+.51*reveal);
       const sx=r*cos(angle),sy=850+r*sin(angle)*.145-65*b.s**7*(1+.4*cos(3*a+b.a));
       c.globalAlpha=pool*(.14+.81*b.k);
       const d=.63+b.v*1.66;
       c.fillStyle=i%4?tone:bright;c.fillRect(sx,sy,d,d);
       if(i%49===0)flare(c,sx,sy,3.7+b.k*2,warm,.8)
     }
   }
   const chase=reveal*(1-ease(a,end-.07,end+.27));
   if(chase>0){
     const radius=28+u*265,level=833-p*626;
     c.globalAlpha=chase;
     light(c,0,level,radius*1.48,tone,.16,94);
     // A three-dimensional crown of sparks. Fast inner sparks arrive first,
     // trailing clusters break up the bright boundary between lit tiers.
     const n=follow?490:985;
     for(let i=0;i<n;i++){
       const b=starSet[i],age=(b.v+a*(.53+b.x*.42))%1;
       const angle=b.a+u*5.1+age*.39,depth=sin(angle);
       const r=radius*(.19+.91*sqrt(b.k))*(.73+.36*age);
       const sx=r*cos(angle),sy=level+depth*r*.12+36*age-180*age*(1-age)*b.s+36*(b.y-.5);
       const energy=chase*(1-age**2)*(.55+.39*depth)*(.26+.72*cos(b.a+t*2.6)**2);
       c.globalAlpha=energy;
       let d=.5+1.6*b.x;c.fillStyle=i%3?warm:bright;c.fillRect(sx,sy,d,d);
       if(i%11===0)light(c,sx,sy,6,tone,.77);
       if(i%33===0)flare(c,sx,sy,3+6*b.s,tone,.76)
     }
     if(follow){
       // A short live trace stays visible even when the permanent band is off.
       const run=min(p,.44/route.sweep*TAU);
       const points=[];
       for(let i=0;i<88;i++){
         const f=i/87,[xx,yy]=route.at(u+(1-f)*run);
         // Bend the trace into the stabilized tip without moving its tail.
         const weight=lerp(1,glide(f,.18,1),glide(p,0,.045));
         points.push([xx+(x-m.bx)*weight,yy+(y-m.by)*weight])
       }
       c.globalAlpha=chase*.73;
       if(run>.001)trail(c,points,tone,.58,.73,a,false);
       for(let i=0;i<446;i++){
         const b=starSet[i],age=b.x**1.5,pt=points[floor(87*(1-age))];
         const d=1+b.k*(3+52*age),xx=pt[0]+d*cos(b.a),yy=pt[1]+d*sin(b.a)+age*age*31;
         c.globalAlpha=chase*(1-age)*(.24+.76*b.s);
         if(i%9===0)light(c,xx,yy,3+4*b.k,tone,.84);
         else{c.fillStyle=i%3?bright:tone;c.fillRect(xx,yy,.73+b.y,.73+b.y)}
       }
       c.globalAlpha=chase;shooting(c,x,y,tone,.62+.085*cos(a*4.1));
       flare(c,x,y,12,warm,.91)
     }
   }
   // A treetop flash spills outward and dissolves back into the finished card.
   const q=clamp((a-end+.15)/1.88);
   if(q>0&&q<1){
     const k=1-(1-q)**3,shine=ease(q,0,.088)*(1-ease(q,.09,.51));
     c.globalAlpha=shine;
     light(c,0,196,169,tone,.6);light(c,0,196,359,warm,.72,4.4);
     light(c,0,196,10,tone,.56,173);shooting(c,0,196,warm,1.37);
     for(let i=0;i<1050;i++){
       const b=starSet[i],d=(27+354*b.s**1.45)*k;
       const xx=cos(b.a)*d,yy=196+sin(b.a)*d*.78+q*q*(100+342*b.x);
       c.globalAlpha=(.24+.76*magic)*ease(q,0,.1)*(1-ease(q,.12+b.k*.51,.96))*(.31+.68*b.v);
       const r=.51+b.y**4*2.19;
       c.fillStyle=i%4?warm:bright;c.fillRect(xx,yy,r,r);
       if(i%14===0)light(c,xx,yy,7,tone,.82);
       if(i%42===0)flare(c,xx,yy,r*4,warm)
     }
   }
   c.restore()
 }
 return {pose,camera,air,sparks}
})();

