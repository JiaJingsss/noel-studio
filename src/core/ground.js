// The tree's origin stays fixed as its setting grows or recedes. Draw the
// near petals and arcs after the crown, in the same space as the ornaments.
function treeGround(c,t,s,front,small,fade=1,width=Infinity){
 const which=s.base||'auto';
 if(which==='none'||fade<.002||(which==='auto'&&front))return;
 const k=(s.baseSize??100)*.01*(.86+.14*fade);
 // Reserve room for the tips in vertical movies. Even at the width limit,
 // larger settings continue to raise the gifts and extend their foreground.
 const span=which==='rings'?684:which==='lotus'?620:612;
 const horizontal=which==='auto'?k:min(k,(width-6)/span);
 c.save();c.translate(0,862);c.scale(horizontal,k);c.translate(0,-862);
 if(which==='auto'){
   if(s.kind===0)starFoot(c,t,s,fade);
   else if(s.kind===1)northernFloor(c,t,s,fade);
   else floorLights(c,t,s.tint,fade)
 }else{
   c.globalAlpha*=fade;
   if(which==='gifts'||which==='village')drawTreeBase(c,t,s,front,small);
   if(which==='lotus')crystalBloom(c,t,s,front,small,fade);
   if(which==='rings')orbitFloor(c,t,s,front,small)
 }
 c.restore()
}
function orbitFloor(c,t,s,front,small){
 const base=c.globalAlpha,blue=mix(s.tint,'#9dbfff',.53),cream=mix(s.tint,'#ffe7be',.71);
 const colors=[cream,s.tint,blue],cy=862;
 c.save();c.globalCompositeOperation='lighter';
 if(!front){
   light(c,0,cy,442,s.tint,.32,87);light(c,0,cy,234,cream,.44,19);
   light(c,0,cy-4,216,'#fff4ef',.75,3.2)
 }
 for(let j=0;j<3;j++){
   const r=195+68*j,shade=colors[j],tint=mix(shade,'#ffffff',.64);
   const phase=j*4.1+t*s.spin*.0042*(j===1?-.86:1)/(1+j*.23);
   const step=small?3:1;
   c.globalAlpha=base*(front?.53:.28);
   c.beginPath();c.ellipse(0,cy,r,r*.156,0,front?0:PI,front?PI:TAU);
   strokeLight(c,shade,.8,.75);
   for(let i=0;i<1450;i+=step){
     const p=starSet[(i+j*327)%1600],angle=p.a+phase,z=sin(angle);
     if((z>0)!==front)continue;
     const d=r+(p.x-.5)*(5+39*p.v**3),wave=.5+.5*cos(t*(1.8+p.y)+31*p.x);
     const x=d*cos(angle),y=cy+.156*d*z+(p.s-.45)*10-24*p.v**9;
     const strength=(.28+.66*wave)*(.8+.19*z);
     c.globalAlpha=base*strength;
     const size=.6+2*p.k**3;
     c.fillStyle=i%3===0?tint:shade;c.fillRect(x,y,size,size);
     if(i%13===0)light(c,x,y,6,shade,.64);
     if(i%103===0)flare(c,x,y,3+6*p.v,tint,wave**3)
   }
   for(let i=0;i<74;i++){
     const angle=phase-i*.009*(j===1?-1:1),z=sin(angle);
     if((z>0)!==front)continue;
     const x=r*cos(angle),y=cy+.156*r*z;
     c.globalAlpha=base*(1-i/74)**2;
     light(c,x,y,8,shade,.57,3.6);if(!i)flare(c,x,y,8,tint)
   }
 }
 c.restore()
}
// Two staggered whorls. Keep each petal on its own side of the trunk as
// it unfurls, so the crown can be drawn between the back and front petals.
function crystalBloom(c,t,s,front,small,fade=1){
 const tint=s.tint,violet=mix(tint,'#8655f8',.63),pearl=mix(tint,'#fff1c8',.79);
 const ice=mix(tint,'#adeaff',.58),shade=mix(tint,'#210d41',.86);
 const a=c.globalAlpha,cy=882,clock=t*(s.spin??45)/45;
 c.save();
 if(!front){
   c.globalCompositeOperation='lighter';
   light(c,0,cy-15,381,violet,.32,92);
   light(c,0,cy+15,302,tint,.32,32);
   light(c,0,cy+38,259,pearl,.19,7);
   // Small, broken reflections in the water underneath the bloom.
   for(let i=0;i<(small?105:330);i++){
     const p=starSet[i],w=.5+.5*cos(clock*(.8+p.k)+p.a);
     const x=(p.x-.5)*580*(1-.6*p.v),y=cy+36+50*p.v**2-.00035*x*x;
     c.globalAlpha=a*(1-p.v*.88)*(.29+.7*w*w);
     light(c,x,y,1+24*p.s**3, i%3?tint:ice,1,.55+1.35*p.y)
   }
   c.globalCompositeOperation='source-over'
 }
 const petals=[];
 for(let row=0;row<2;row++){
   const count=row?8:10;
   for(let j=0;j<count;j++){
     const p=starSet[221+row*12+j],theta=TAU*(j+(row?.455:.51))/count;
     if((sin(theta)>0)!==front)continue;
     const angle=theta+.086*(p.x-.5)+.046*sin(clock*.47+p.a);
     const depth=(row?210:285)*sin(theta);
     petals.push({row,p,angle,depth,hand:cos(theta)<0?-1:1})
   }
 }
 petals.sort((p,q)=>p.depth-q.depth);
 for(const {row,p,angle,hand} of petals){
   const cs=cos(angle),sn=sin(angle),face=abs(cs);
   const nearCup=row&&front&&sn>.8;
   const delay=(row?.19:0)+p.k*.21;
   const open=ease(fade,delay,delay+.6);
   if(open<.001)continue;
   const wave=sin(clock*.79+p.a),shine=(.5+.5*cos(clock*1.03+angle*3))**3;
   const reach=((row?217:300)+18*(p.y-.5)+4*wave)*(.51+.49*open);
   const lift=(row?64:4)+(row?22:56)*cs*cs+14*p.s+wave*4+(1-open)*35;
   const strength=a*(front?(nearCup?.64:.97):.23+.24*face)*open;
   // Project the depth of each tip into the shallow viewing angle, then
   // turn the lip back over the petal. The closest lobes droop outwards.
   const dx=cs*reach*(nearCup?1.48:1),dy=.16*sn*reach-lift+(nearCup?13:0);
   const roll=.54+.46*open;
   const wx=hand*(row||!front?1:-1)*sn*sn*(row?(front?46:62):89)*roll;
   const wy=(row?31:28)*(.87+.28*p.v)*face*roll;
   const curl=face*(1+.16*wave);
   const root=[cs*14,cy],tip=[cs*14+dx,cy+dy];
   // A family of cubic curves runs from the calyx to the curled lip.
   // Sweep the near edge into a fold instead of tracing a central rib.
   function rails(v){
     const bow=v*(.94+.2*p.x),dish=sn*sn*(v*v-.24);
     return [root[0]+dx*.32+.42*wx*bow,
       cy+dy*.04+31*curl+wy*.3*bow-14*dish,
       tip[0]-dx*.25+.015*dx*wave+wx*bow*1.77+hand*curl*(-14*bow+12),
       tip[1]-dy*.12+16*curl+wy*bow*2.15-26*dish-11*(1-bow*bow)]
   }
   function uv(u,v){
     const [x1,y1,x2,y2]=rails(v),b=1-u;
     return [root[0]*b**3+3*u*b*(x1*b+x2*u)+tip[0]*u**3,
       cy*b**3+3*u*b*(y1*b+y2*u)+tip[1]*u**3]
   }
   function arc(v){
     c.beginPath();c.moveTo(...root);c.bezierCurveTo(...rails(v),...tip)
   }
   function sheet(lo,hi,paint){
     const [x1,y1,x2,y2]=rails(hi);
     arc(lo);c.bezierCurveTo(x2,y2,x1,y1,...root);
     c.closePath();c.fillStyle=paint;c.fill()
   }
   function wash(stops){
     const g=c.createLinearGradient(...root,...tip);
     for(const [u,h,alpha] of stops)g.addColorStop(u,rgba(h,alpha));
     return g
   }
   c.globalAlpha=strength;
   const color=mix(tint,ice,.04+.2*p.x);
   const body=wash([[0,shade,.06],[.21,shade,.42],[.61,shade,.73],[.84,color,.41],[1,tint,.32]]);
   sheet(-1,1,body);
   // Soft glaze, a subtle shadow under the fold and a pearly reflection.
   const silk=wash([[0,violet,0],[.38,violet,.032],[.77,color,.082],[1,pearl,.15]]);
   const gleam=wash([[0,tint,0],[.33,tint,.02],[.68,ice,.072],[.89,pearl,.118],[1,tint,.04]]);
   const core=wash([[0,tint,.01],[.34,color,.042],[.58,color,.081],[.84,violet,.02],[1,violet,0]]);
   for(let i=0;i<8;i++){
     const k=i/8;
     sheet(-1,.62-1.59*k,silk);
     sheet(1,1-.67*(1-k)**2,gleam);
     sheet(-.47-.53*(1-k)**2,-.47+.78*(1-k)**2,core)
   }
   const along=.69+.23*sin(clock*.57+p.a);
   const rim=wash([[0,tint,0],[.24,violet,.12],[along,pearl,.52+.39*shine],[.98,ice,.35],[1,pearl,.62]]);
   c.globalCompositeOperation='lighter';
   const sheen=wash([[0,ice,0],[.31,ice,.04],[.52+.07*wave,ice,.28],[.82,color,.04],[1,pearl,0]]);
   const ridge=-.49+wave*.17;
   c.globalAlpha=strength*.32;
   for(let j=0;j<6;j++){
     const d=(j+1)**2*.0095;
     sheet(ridge-d,ridge+d,sheen)
   }
   c.globalAlpha=strength*.7;
   for(const v of [-1,1]){
     arc(v);c.lineWidth=.9;c.strokeStyle=rim;c.stroke();
     c.lineWidth=3.8;c.globalAlpha=strength*.09;c.stroke();c.globalAlpha=strength*.7
   }
   if(!small){
     c.fillStyle=pearl;
     const seed=floor(p.x*1100);
     for(let j=0;j<101;j++){
       const star=starSet[j+seed],u=.14+.85*star.v;
       const q=uv(u,(star.s>.5?1:-1)*(1-star.y**3));
       const l=.36+1.1*star.x**2;
       c.globalAlpha=strength*(.19+.68*sin(star.a+clock*.98)**4);
       c.fillRect(...q,l,l)
     }
   }
   c.globalAlpha=strength;
   const glint=uv(along,-1);
   light(c,...glint,25,tint,.19+.4*shine);
   flare(c,...glint,3.2+shine*5,pearl,ease(shine,.08,.9));
   c.globalCompositeOperation='source-over'
 }
 if(front){
   c.globalAlpha=a;c.globalCompositeOperation='lighter';
   light(c,0,cy-5,271,tint,.47,44);light(c,0,cy-7,146,pearl,.27,9);
   // Pollen rises from the centre and dissolves into the lights above it.
   for(let j=0;j<(small?32:116);j++){
     const p=starSet[702+j],u=(p.x+clock*(.09+.13*p.k))%1;
     const x=(.26+u)*87*cos(p.a)+p.s*21-10,y=cy+6-u*(12+59*p.v);
     c.globalAlpha=a*sin(PI*u)**2*(.41+.49*p.y);
     if(j%6===0)light(c,x,y,5+6*p.k,pearl,.72);
     point(c,x,y,.37+1.5*p.y**3,pearl)
   }
   for(let j=0;j<(small?50:148);j++){
     const p=starSet[440+j],q=(p.s+clock*(.08+.08*p.k))%1;
     c.globalAlpha=a*sin(q*PI)**2;
     const x=(p.x-.5)*596+12*sin(q*4+p.a),y=cy+11-101*q*(.56+p.y);
     if(j%13)point(c,x,y,.42+.73*p.k,pearl);else flare(c,x,y,4.8,pearl)
   }
 }
 c.restore()
}

