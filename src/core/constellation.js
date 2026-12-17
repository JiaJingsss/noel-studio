// The same perspective projection is used for the luminous track, pictures,
// ornaments and hit tests. The camera looks slightly down onto a horizontal circle.
function orbitCamera(w,t,g){
 const portrait=clamp((1100-w)/500);
 const pitch=.41+.215*portrait+.054*sin(t*.205)+.20*g.tilt-.055*ease(w,985,1540);
 const sp=sin(pitch),cp=cos(pitch);
 const radius=min(w*.386,620)*(.986+.014*cos(.34*t));
 const depth=(.48+.055*portrait)*cp;
 const R=radius*sqrt(1-depth*depth);
 const focal=R*cp/depth;
 const mid=510-R*sp*depth/(1-depth*depth);
 function project(a,r=1,h=0,edge=0){
   const u=R*r*sin(a),v=R*r*cos(a);
   // Solve for the satellite's elevation at the lower edge of the view
   // before projecting. Ease into the limit without clipping the orbit.
   if(edge&&w>780){
     const bottom=970-mid;
     const limit=(bottom*(1-v*cp/focal)-v*sp-edge)/(cp-bottom*sp/focal);
     const soften=26;
     const maxHeight=min(h,limit)-max(0,soften-abs(limit-h))**2/(4*soften);
     h=lerp(h,maxHeight,ease(w,780,1040))
   }
   const z=v*cp-h*sp;
   const k=focal/(focal-z);
   return {x:u*k,y:mid+(v*sp+h*cp)*k,z,k}
 }
 return {project,radius,R,mid,sp,cp,portrait}
}
const constellation=(()=>{
 const rnd=random(654036);
 let vapor,key;
 function veil(c,w,t,s,g,fade,cool,heat){
   // Soft, low-contrast colour around the orbit, clear space behind the faces.
   const tone=s.tint+'|'+s.bg;
   if(key!==tone){
     key=tone;vapor=buf(650,660);
     const d=vapor.getContext('2d',{willReadFrequently:true}),rng=random(54246);
     d.globalCompositeOperation='lighter';
     for(const sign of [-1,1]){
       for(let i=0;i<175;i++){
         const u=rng()*1.21-.1,x=650*u;
         const y=330+sign*(123+108*sin(u*3.6+sign*1.1))+64*(rng()+rng()-1);
         const r=25+112*rng();
         light(d,x,y,r,i%4===0?heat:i%3===0?cool:mix(s.tint,'#7848e0',.44),.015,r*.76)
       }
     }
   }
   c.save();c.globalAlpha=fade*.63;
   c.translate(sin(t*.083+g.turn*.07)*w*.048,503+cos(t*.114)*17);
   c.rotate(.09*sin(t*.045));c.drawImage(vapor,-w*.73,-705,w*1.46,1410);c.restore()
 }
 const grains=Array.from({length:2250},(_,i)=>{
   const l=rnd(),p=rnd();
   return {a:rnd()*TAU,r:.22+.94*sqrt(rnd()),h:rnd()-.5,phase:rnd()*TAU,
     stem:10+l*(11+204*rnd()),base:221+613*l,speed:.65+.57*rnd(),
     d:.38+1.37*p**4,light:.12+.55*rnd(),lag:(rnd()-.5)*.28}
 });
 // Keep the fine particles on a separate seeded layer, behind every photo.
 // Varying their number leaves the brighter stars and the orbit unchanged.
 const motes=[];
 const seed=random(109219);
 function stardust(c,t,s,g,w,cam,colors,level,arc){
   const density=clamp((s.starDust??100)/100,0,1.8);
   const count=Math.round(lerp(2500,4600,clamp((w-575)/1120))*density);
   if(!count||level<.002)return;
   while(motes.length<count){
     const v=seed(),r=seed();
     motes.push({a:seed()*TAU,phase:seed()*TAU,h:seed()-.5,
       r:.3+.97*sqrt(r),side:seed()+seed()-1,depth:seed()+seed()-1,
       speed:.55+.78*seed(),size:.85+1.14*v*v,gain:.29+.58*seed()})
   }
   const q=g.spread,k=1-.22*cam.portrait;
   const spin=g.turn*.51+arc*.68;
   const drift=g.turn*.115+arc*.49;
   for(let i=0;i<count;i++){
     const b=motes[i],ring=i%3===0;
     const a=b.a+(ring?spin-t*.163*b.speed:drift+t*.028*b.speed);
     let x,y,scale;
     if(ring){
       const wave=sin(3*a+.38*t);
       const p=cam.project(a,1+.21*b.side+.047*wave,10+51*b.depth+16*wave);
       x=p.x;y=p.y;scale=.62+.36*p.k
     }else{
       const z=b.r*cos(a);
       x=w*.55*b.r*sin(a)*(1+.09*z);
       y=500+1090*b.h+65*z+18*sin(b.phase+t*.33);
       scale=1+.2*z
     }
     if(q<1){
       const u=q+arc*.17*b.side;
       x=lerp((113+182*b.h)*sin(a),x,u);
       y=lerp(520+b.h*621,y,u)-arc*36
     }
     if(abs(x)>.51*w||y< -12||y>1012)continue;
     const twinkle=.5+.5*cos(b.phase+t*b.speed*1.86);
     const d=k*scale*b.size*(.86+.33*twinkle);
     const color=colors[i%4];
     const fade=ring?1:.82*ease(y,-38,130)*(1-ease(y,870,1038));
     c.globalAlpha=clamp(level*fade*b.gain*(.46+.71*twinkle));
     if(i%13===0)light(c,x,y,d*3.25,color,.37);
     c.fillStyle=color;c.fillRect(x-d*.5,y-d*.5,d,d)
   }
 }
 function track(c,t,s,g,cam,near,fade){
   const start=near?-PI*.5:PI*.5;
   c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
   const metal=mix(s.tint,'#fff1c8',.67);
   // The back half is deliberately fainter than the near lip of the orbit.
   for(const j of [-1,1]){
     const radius=j===1?1.018:.965;
     c.beginPath();
     for(let i=0;i<=120;i++){
       const angle=start+PI*i/120;
       const p=cam.project(angle,radius,9+j*4*sin(angle*3+t*.32));
       if(i===0)c.moveTo(p.x,p.y);else c.lineTo(p.x,p.y)
     }
     c.strokeStyle=j===1?metal:s.tint;
     c.globalAlpha=fade*(near?.085:.044);c.lineWidth=5;c.stroke();
     c.globalAlpha=fade*(near?.48:.25)*(j===1?1:.55);
     c.lineWidth=j===1?1.16:.84;c.stroke()
   }
   for(let i=0;i<174;i++){
     const b=grains[i],a=b.a-t*.088+g.turn*.48;
     if((cos(a)>0)!==near)continue;
     const p=cam.project(a,1+.085*b.h,9+6*sin(3*a+b.phase));
     const blink=.5+.5*cos(t*1.33+b.phase);
     c.globalAlpha=fade*(.22+.44*blink);
     point(c,p.x,p.y,p.k*(.4+.55*blink),metal)
   }
   for(let j=0;j<3;j++){
     const a=j*TAU/3-t*.47+g.turn*.4;
     if((cos(a)>0)!==near)continue;
     for(let k=0;k<36;k++){
       const u=a+k*.013,p=cam.project(u,1.018,9+4*sin(3*u+t*.32));
       c.globalAlpha=fade*.19*(1-k/36);
       light(c,p.x,p.y,5.3*p.k,metal,.9)
     }
     const p=cam.project(a,1.018,9+4*sin(a*3+t*.32));
     c.globalAlpha=fade;flare(c,p.x,p.y,4.8*p.k,metal)
   }
   c.restore()
 }
 function crown(c,t,s,g,cam,fade){
   // Rest the original topper at the hub. The tree itself has dissolved.
   const y=cam.mid+22+5*sin(t*1.14);
   c.save();c.globalAlpha=fade;
   c.globalCompositeOperation='lighter';
   light(c,0,y,cam.radius*.61,s.tint,.24,cam.radius*.45);
   light(c,0,y,88,'#ffc991',.24);
   light(c,0,y,141,'#ffe1b5',.24,1.5);
   c.globalCompositeOperation='source-over';
   if(s.top!=='none'){
     c.translate(0,y);c.rotate(.047*sin(t*.8));
     const scale=clamp(cam.radius/335,.61,1.21)*(.965+.035*cos(t*1.64));
     c.scale(scale,scale);c.translate(0,-196);topPiece(c,t,s,1)
   }else flare(c,0,y,24,'#fff2d8');
   c.restore()
 }
 return function constellation(c,t,s,g,w,near,cam){
   const q=clamp(g.spread);
   if(q<=.001)return;
   const fade=ease(q,.04,.7),arc=4*q*(1-q);
   const level=fade*(1-.39*g.focus);
   const extent=w*.62;
   const heat=mix(s.tint,'#ffdab6',.72),cool=mix(s.tint,'#abcaff',.68);
   const colors=['#fff8f1',s.tint,heat,cool];
   c.save();c.globalCompositeOperation='lighter';
   if(!near){
     veil(c,w,t,s,g,fade,cool,heat);
     c.globalAlpha=fade;
     light(c,0,485,w*.59,s.tint,.15,359);
     light(c,-w*.23,339,w*.44,cool,.11,215);
     light(c,w*.21,617,w*.41,heat,.065,228);
     light(c,0,516,cam.radius*1.16,s.tint,.135,cam.radius*.43);
     light(c,0,cam.mid+4,cam.radius*1.15,s.tint,.135,cam.radius*.119);
     stardust(c,t,s,g,w,cam,colors,fade*(1-.22*g.focus),arc)
   }
   const n=Math.round(lerp(860,1980,clamp((w-575)/1050))*(.6+s.amount*.004));
   const total=n+Math.round(235*arc);
   for(let i=0;i<total;i++){
     const b=grains[i],u=q+b.lag*arc;
     const a=b.a+t*.046*b.speed+g.turn*.27+arc*.53;
     const z=b.r*cos(a);
     if((z>0)!==near)continue;
     const x=lerp(b.stem,b.r*extent,u)*sin(a)*(1+.1*z);
     const y=lerp(b.base,500+1035*b.h+66*z+11*sin(t*.51+b.phase),u)-arc*34;
     if(abs(x)>w*.52||y< -60||y>1070)continue;
     const p=.5+.5*cos(t*b.speed*1.76+b.phase);
     const d=b.d*(1+.35*z)*(.77+.45*p);
     const h=colors[i%4];
     const gain=level*b.light*(.45+.69*p)*ease(y,-40,135)*(1-ease(y,853,1048));
     c.globalAlpha=clamp(gain*(i>=n?arc:1));
     if(i%41===0)flare(c,x,y,(2.4+5.4*p**4)*(1+.23*z),h);
     else if(i%17===0){light(c,x,y,d*6,h,.44);point(c,x,y,d*.79,h)}
     else {c.fillStyle=h;c.fillRect(x,y,d,d)}
   }
   c.restore();
   const glow=ease(q,.41,.97)*(1-.54*g.focus);
   if(glow>.002)track(c,t,s,g,cam,near,glow);
   if(near&&glow>.002)crown(c,t,s,g,cam,glow*(1-ease(g.focus,0,.5)))
 }
})();

