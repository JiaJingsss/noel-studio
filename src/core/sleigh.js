// Projected points for the sleigh, the reindeer's coat and its antlers.
// Sample the hand-drawn profiles once per tint. Rigged limbs and reins are evaluated
// directly at t, including when the user scrubs backwards in the opening.
const drawSantaTeam=(()=>{
 let color,paint;
 return function drawSantaTeam(c,t,s,quality=1,reveal=1){
   if(reveal<=0||c.globalAlpha<.001)return;
   if(color!==s.tint){
     paint=sleighPainter(s.tint);
     color=s.tint
   }
   paint(c,t,quality,reveal)
 }
})();
function sleighPainter(tint){
 // Tint the glass reindeer, gifts and sleigh. Keep Santa's red suit and
 // the reindeer's nose distinct. Re-seeding keeps every point in place.
 const white='#fffbed',red='#ff3c32',gold=mix(tint,'#fff1c8',.62);
 const warm=mix(tint,'#fff1d7',.22),ice=mix(tint,'#e3f6ff',.77);
 const mid=mix(tint,'#2a203d',.24),shade=mix(tint,'#1b102d',.59),deep=mix(tint,'#180c24',.76);
 const rnd=random(66149);
 function art(x0,y0,w,h,draw){
   const m=2,raw=buf(w*m,h*m),g=raw.getContext('2d',{willReadFrequently:true});
   g.scale(m,m);g.translate(-x0,-y0);g.lineCap='round';g.lineJoin='round';
   function gradient(x,y,u,v,...colors){
     const p=g.createLinearGradient(x,y,u,v);
     colors.forEach((col,i)=>p.addColorStop(i/(colors.length-1),col));
     return p
   }
   function path(d,fill,col,width=1){
     let p=typeof d==='string'?new Path2D(d):d;
     if(fill){g.fillStyle=fill;g.fill(p)}
     if(col){g.strokeStyle=col;g.lineWidth=width;g.stroke(p)}
   }
   function oval(x,y,r,l,fill,col,width,angle=0){
     const p=new Path2D();p.ellipse(x,y,r,l,angle,0,TAU);path(p,fill,col,width)
   }
   const stroke=(d,c,v)=>path(d,null,c,v);
   const steel=gradient(0,59,0,87,tint,white,mid,white,warm);
   const velvet=gradient(0,-2,0,69,warm,mid,shade,tint);
   const fur=gradient(-145,-48,-134,-9,white,'#f8fbff','#a0bcde',white);
   const flame=gradient(-140,-66,-87,15,'#ff8755','#ff3543','#9e112d','#f83925');
   draw(path,stroke,oval,gradient,{steel,velvet,fur,flame});
   const pixels=g.getImageData(0,0,raw.width,raw.height).data;
   const dots=[],stars=[];
   // Leave spaces between the grains. A very faint base keeps the eyes and
   // the narrow pieces of filigree legible at the size of a phone thumbnail.
   const face=buf(w*3,h*3),c=face.getContext('2d');
   c.scale(3,3);c.globalAlpha=.31;c.drawImage(raw,0,0,w,h);
   const step=.94;
   for(let j=1;j<h-1;j+=step)for(let i=1;i<w-1;i+=step){
     const x=i+.91*step*(rnd()-.5),y=j+.91*step*(rnd()-.5);
     const k=4*(floor(x*m)+floor(y*m)*raw.width),alpha=pixels[k+3]/255;
     if(alpha<.22||rnd()>.87)continue;
     const border=pixels[k+7]<90||pixels[k-1]<90||
       pixels[k+4*raw.width+3]<90||pixels[k-4*raw.width+3]<90;
     const shine=rnd(),br=shine**5,energy=(.83+1.25*br)*(border?1.25:1),pale=br*br;
     const r=min(255,pixels[k]*energy+25*pale)|0;
     const b=min(255,pixels[k+1]*energy+54*pale)|0;
     const z=min(255,pixels[k+2]*energy+104*pale)|0;
     const color='#'+((1<<24)|(r<<16)|(b<<8)|z).toString(16).slice(1);
     const size=.46+.6*rnd()+.61*br+(border?.36:0);
     const opacity=(.62+.38*shine)*alpha;
     c.fillStyle=color;c.globalAlpha=opacity;
     if(size>1.1)point(c,x,y,size*.55,color);
     else c.fillRect(x-size/2,y-size/2,size,size);
     const dot={x:x+x0,y:y+y0,color,size,opacity,spin:rnd()*TAU,v:rnd()};
     dots.push(dot);
     if((border&&rnd()<.34)||shine>.973)stars.push(dot)
   }
   return {dots,stars,x0,y0,w,h,face}
 }
 function present(path,stroke,oval,gradient,x,y,w,h,tilt,paper){
   const cx=cos(tilt),cy=sin(tilt),p=(u,v)=>[x+u*cx-v*cy,y+u*cy+v*cx];
   const top=gradient(x,y,x+w,y+h,paper,shade);
   path('M'+p(0,0)+'L'+p(w,0)+' '+p(w,h)+' '+p(0,h)+'Z',top,gold,1.2);
   stroke('M'+p(w*.5,0)+' L'+p(w*.5,h),warm,4.3);
   stroke('M'+p(-1,4)+' L'+p(w+1,4),gold,2);
   for(let d of [-1,1]){
     path('M'+p(w*.5,0)+' C'+p(w*.5+3*d,-19)+' '+p(w*.5+21*d,-10)+' '+p(w*.5,0),null,white,1.8)
   }
 }
 function sleigh(path,stroke,oval,gradient,{steel,velvet,fur,flame}){
   // Swept back runner, scrolls and two curved stanchions.
   stroke('M-239 60 C-237 65 -229 63 -231 58 C-233 52 -243 55 -243 62 Q-241 76 -205 76 L-75 76 Q-39 76 -31 57',warm,2.6);
   stroke('M-207 54 Q-181 65 -198 79 M-117 55 Q-88 64 -92 76',warm,3);
   path('M-221 52 Q-183 59 -187 71 Q-189 79 -210 82 L-176 82 Q-180 70 -167 61 L-163 55 Z',steel,white,1);
   path('M-120 56 Q-117 68 -122 82 L-91 82 Q-114 67 -94 55 Z',steel,white,1);
   stroke('M-249 68 C-244 66 -248 62 -252 64 C-261 69 -249 84 -218 84 L-72 84 Q-29 84 -20 62 C-12 43 -32 42 -33 52 C-33 61 -22 57 -26 53',steel,5.4);
   stroke('M-254 69 Q-246 83 -216 83 L-76 83 Q-32 84 -21 63 C-14 41 -38 46 -32 54',white,1.4);
   stroke('M-180 81 Q-155 68 -127 81 Q-154 61 -180 81',gold,1.8);
   // Bag and loose treasures behind Santa's back.
   path('M-245 9 Q-246 -20 -212 -42 Q-202 -48 -201 -57 L-174 -52 C-194 -39 -149 -38 -150 8 L-159 32 L-224 30 Z',
     gradient(-213,-49,-173,22,gold,mid,shade,deep),warm,1.6);
   present(path,stroke,oval,gradient,-228,-55,29,33,-.32,ice);
   present(path,stroke,oval,gradient,-197,-74,28,33,.18,tint);
   path('M-246 -6 Q-242 -39 -219 -44 Q-194 -50 -179 -38 Q-165 -31 -159 -10 L-180 29 L-216 26 Z',
     gradient(-231,-47,-190,18,warm,tint,shade,deep),warm,1.7);
   stroke('M-230 -37 Q-204 -23 -180 -37 M-220 -42 Q-219 -28 -203 -22 M-197 -41 Q-198 -26 -170 -13',warm,1.8);
   stroke('M-213 -28 Q-207 -13 -221 2 M-213 -28 Q-210 -5 -194 -3',gold,1.2);
   // Scarlet coat and velvet hat.
   path('M-166 22 Q-172 -19 -146 -28 Q-105 -39 -90 -11 Q-80 -2 -81 13 L-75 41 L-160 47Z',flame,'#ff985b',2);
   path('M-170 5 Q-119 23 -79 9 L-78 19 Q-116 35 -168 15 Z','#341530',warm,1);
   path('M-115 16 L-101 15 L-100 26 L-114 27 Z','#341530',gold,2.8);
   path('M-153 -61 C-159 -84 -186 -54 -201 -68 Q-184 -64 -173 -81 C-155 -104 -117 -102 -109 -69 Z',
     gradient(-137,-98,-145,-57,'#ff9f77','#ff2339','#c00b3e','#680d35'),'#ffcf83',1.7);
   stroke('M-178 -72 Q-157 -86 -144 -80 M-157 -75 Q-148 -73 -146 -62','#ff7e60',2.4);
   oval(-199,-68,8,8,white,ice,1.2);
   path('M-151 -62 Q-167 -43 -152 -29 Q-159 -7 -119 -4 Q-95 -16 -101 -43 L-111 -68Z',fur,white,1.2);
   oval(-126,-47,22,21,gradient(-132,-72,-118,-28,'#ffcc8f','#ffc492','#da6158'));
   oval(-145,-45,5,6,'#eb785f');
   path('M-151 -67 Q-130 -82 -106 -70 Q-98 -66 -102 -59 Q-104 -55 -111 -57 Q-131 -62 -146 -53 Q-155 -50 -157 -58 Q-159 -63 -151 -67Z',fur,white,1.6);
   stroke('M-133 -50 Q-128 -55 -122 -54 M-113 -55 Q-109 -57 -106 -53',white,3);
   oval(-125,-48,2.1,2.8,'#2d1014');oval(-109,-49,1.65,2.4,'#390e15');
   oval(-131,-41,5.3,3.6,'#fb8374');
   path('M-144 -45 Q-150 -35 -140 -34 Q-133 -27 -119 -38 L-106 -37 Q-102 -36 -99 -41 Q-91 -31 -98 -26 Q-88 -23 -98 -14 Q-101 -6 -109 -8 Q-118 2 -127 0 Q-123 -6 -131 -9 Q-146 -8 -147 -18 Q-161 -21 -150 -31 Q-153 -39 -144 -45Z',
     gradient(-120,-39,-137,-5,'#f2fbff','#f2f5ff','#adc8e6','#fcfdff'),white,1.5);
   oval(-114,-32,5.7,4.4,'#89132a');
   path('M-116 -40 Q-114 -34 -122 -33 Q-130 -29 -134 -37 Q-129 -35 -123 -40 Q-120 -42 -116 -40 Q-109 -41 -99 -36 Q-102 -29 -110 -33 Q-114 -33 -116 -40Z',white,ice,1.3);
   oval(-115,-42,5.3,3.7,'#ef6245','#ffbe87',1.2);
   stroke('M-140 -25 Q-139 -16 -128 -16 M-109 -23 Q-108 -16 -115 -14',white,1.4);
   // Reaching for the reins.
   path('M-108 -9 Q-93 2 -75 -22 L-64 -11 Q-73 20 -98 14 Q-105 11 -114 5 Z',flame,'#ffbc88',1.7);
   path('M-75 -20 Q-70 -31 -64 -29 Q-58 -34 -55 -28 Q-42 -28 -45 -19 Q-48 -13 -64 -11 Z',red,warm,1.6);
   oval(-71,-16,5,11,fur,white,1.3,-.77);
   // Carved sleigh body, gilt trim and inlaid heraldic snowflake.
   path('M-251 -19 C-195 -32 -198 29 -152 30 L-111 30 C-69 29 -74 -4 -38 4 Q-66 16 -61 33 Q-68 64 -111 64 L-188 63 Q-224 63 -230 25 Q-230 -6 -251 -19Z',velvet,warm,3);
   path('M-231 -9 C-207 7 -196 39 -159 39 L-100 39 Q-76 37 -66 23 Q-71 54 -102 56 L-185 56 Q-213 58 -219 29 Q-220 7 -231 -9Z',
     gradient(-162,20,-160,56,tint,mid,shade),gold,1.45);
   stroke('M-249 -14 C-264 -19 -249 -35 -241 -26 C-237 -22 -246 -18 -246 -23 M-249 -14 C-202 -28 -209 32 -155 32 L-115 32 C-80 32 -78 -2 -43 3 C-23 8 -38 25 -45 16 C-49 9 -39 10 -41 14',warm,4.6);
   stroke('M-250 -16 C-201 -28 -209 30 -154 30 L-114 30 C-80 30 -77 -4 -41 2 Q-31 4 -35 15',white,1.7);
   stroke('M-220 42 Q-211 63 -189 62 L-106 62 Q-72 62 -65 40',white,1.25);
   stroke('M-170 47 Q-153 42 -142 48 Q-116 54 -95 45 Q-109 53 -123 47 M-186 46 C-199 45 -186 24 -177 34 Q-173 42 -183 43',gold,1.6);
   oval(-197,25,15,15,shade,gold,1.6);
   for(let i=0;i<6;i++){
     const u=i*PI/3,p=(x,y)=>[-197+x*cos(u)-y*sin(u),25+x*sin(u)+y*cos(u)];
     stroke('M-197 25 L'+p(12,0)+'M'+p(8,3)+'L'+p(6,0)+' '+p(8,-3),white,1.45)
   }
 }
 function deer(path,stroke,oval,gradient){
   // Arched back, high withers and the soft throat of a reindeer in winter.
   path('M54 2 Q40 4 35 -11 Q46 -12 55 -6 L59 0Z',ice,white,1.6);
   path('M53 1 C67 -17 95 -7 117 -9 Q154 -10 173 -50 Q185 -59 195 -45 Q184 -32 187 -8 Q190 5 176 18 Q173 27 150 28 Q128 37 110 29 Q87 21 73 32 Q54 32 50 18 Q48 9 53 1Z',
     gradient(101,-16,112,36,ice,tint,mid,warm,gold),gold,2.3);
   path('M63 30 Q86 21 101 24 Q149 35 161 8 Q176 -21 182 -38 Q180 -14 189 -10 L185 -6 L192 -3 Q184 12 168 22 Q133 42 109 30 Q90 24 68 36Z',
     gradient(144,-12,158,30,white,'#d4edff','#fffce3',gold),white,1.4);
   path('M56 4 Q69 -12 97 -6 Q147 -2 165 -32 Q148 2 105 3 Q90 -2 56 4Z',
     gradient(120,-12,120,6,white,gold,tint));
   stroke('M53 13 Q60 33 81 25 M96 12 Q140 23 149 2',warm,2);
   for(let i=0;i<15;i++){
     const x=70+rnd()*63,y=1+rnd()*10;
     oval(x,y,1.05+rnd()*.8,.8+rnd()*.8,white)
   }
   path('M156 -23 Q171 -12 187 -19 L189 -11 Q172 -3 151 -16 Z','#d13527',white,1.25);
   for(let j=0;j<4;j++){
     const x=157+j*9,y=-12+4*sin(j*.92);
     oval(x,y,3,3.7,warm,white,1.1);
     stroke('M'+(x-2.4)+' '+(y+1)+'h5','#a34518',1)
   }
   stroke('M147 -11 Q135 5 157 26',red,3.9);
   stroke('M145 -10 Q133 8 156 27',white,1.4)
 }
 function head(path,stroke,oval,gradient){
   const branches=gradient(166,-45,144,-108,tint,gold,warm,white);
   const rods=[
     [4.4,'M183 -54 C175 -64 157 -62 149 -76 Q136 -97 125 -98'],
     [3,'M155 -69 Q147 -78 150 -92 L149 -102 M144 -84 Q138 -89 138 -102'],
     [2.6,'M154 -71 Q163 -71 164 -85 Q165 -97 161 -103 M163 -87 Q170 -88 173 -98'],
     [2.2,'M176 -60 Q174 -82 188 -91 M176 -71 Q183 -89 180 -103 M181 -82 Q195 -84 195 -94'],
     [4.4,'M181 -51 Q170 -66 145 -64 C112 -61 122 -87 101 -87'],
     [2.9,'M130 -67 Q112 -66 103 -78 M123 -73 Q110 -88 115 -96'],
     [3.2,'M145 -64 Q130 -72 133 -87 M138 -68 Q147 -82 139 -92'],
     [2.6,'M164 -62 Q155 -70 157 -84 M189 -53 Q199 -68 211 -65 M196 -62 L201 -78']
   ];
   for(const [k,d] of rods){stroke(d,branches,k);stroke(d,white,k*.42)}
   path('M182 -42 Q158 -40 155 -60 Q173 -60 182 -49Z',gold,white,1.4);
   path('M177 -46 Q161 -48 160 -56 Q170 -54 177 -46Z',mid);
   path('M177 -49 Q176 -58 192 -62 Q200 -62 208 -54 Q215 -48 229 -47 L229 -36 Q221 -29 207 -33 Q193 -29 180 -40 Q172 -43 177 -49Z',
     gradient(199,-65,199,-30,ice,warm,mid,gold,white),white,2);
   path('M190 -40 Q199 -39 208 -42 Q218 -48 230 -43 L228 -37 Q221 -30 206 -34 Q197 -32 190 -40Z',white);
   stroke('M210 -51 Q204 -43 211 -35','#cf352d',3.5);
   stroke('M181 -52 Q193 -38 208 -45','#b14b26',1.9);
   oval(199,-50,3.6,3.3,'#271633','#fff8cf',1.1);
   oval(200,-51,1.2,1.2,white);
   stroke('M214 -37 Q220 -34 223 -37','#882f1d',1.6);
   oval(229,-44,6.1,6,red,'#ff7748',1.8)
 }
 function make(){
   return [
     art(-269,-109,269,206,sleigh),
     art(25,-68,178,119,deer),
     art(89,-115,157,97,head)
   ]
 }
 function glint(c,x,y,t,a){
   const b=(.5+.5*sin(t*3.6+a))**4;
   flare(c,x,y,4+6*b,gold,.33+.65*b)
 }
 function cloud(c,body,t,small,k){
   const a=c.globalAlpha;
   const focus=ease(k,.71,.985);
   if(focus){
     c.globalAlpha=a*focus;c.drawImage(body.face,body.x0,body.y0,body.w,body.h)
   }
   if(focus<1){
     c.globalAlpha=a*ease(k,.06,.57)*(1-focus);
     const spread=(1-k)**2;
     for(let j=0;j<body.dots.length;j+=small?3:1){
       const d=body.dots[j],p=d.spin+.4*t,r=(28+124*d.v)*spread;
       const x=d.x+r*(cos(p)-.85),y=d.y+r*sin(p)*.63;
       const v=d.size*(small?1.5:1);
       c.fillStyle=d.color;c.fillRect(x-v*.5,y-v*.5,v,v)
     }
   }
   c.save();c.globalCompositeOperation='lighter';
   for(let j=0;j<body.stars.length;j+=small?3:1){
     const d=body.stars[j],p=t*(1.5+1.2*d.v)+d.spin;
     const pulse=(.5+.5*cos(p))**6;
     const r=.28+1.27*pulse+(small?.42:0);
     const wind=(d.v**9*18+(1-k)**2*163)*(.62+.38*sin(p));
     const x=d.x-wind*(1.3+cos(p)),y=d.y+wind*sin(p)*1.52;
     c.globalAlpha=a*(.26+.65*pulse)*k;
     c.fillStyle=j%4?white:d.color;c.fillRect(x-r*.5,y-r*.5,r,r);
     if(j%37===3&&pulse>.7)flare(c,x,y,3.5+2*d.v,gold,pulse)
   }
   c.restore();c.globalAlpha=a
 }
 // Preserve the line of the brows and the pupils when the full opening
 // is scaled down to a small preview. These highlights come into focus last.
 function features(c,k,deer){
   c.save();c.globalAlpha*=ease(k,.6,.97);
   c.lineCap='round';
   function stroke(d,color,w){
     c.strokeStyle=color;c.lineWidth=w;c.stroke(new Path2D(d))
   }
   if(deer){
     stroke('M189 -55 Q197 -62 204 -55','#fffde4',1.3);
     point(c,199,-50,3.2,'#391626');point(c,200,-51,1.18,white);
     point(c,229,-44,5.6,'#f8101f');
     stroke('M215 -37 Q219 -35 222 -37','#6e1a21',1.7)
   }else{
     stroke('M-133 -51 Q-130 -55 -123 -53 M-113 -54 Q-109 -57 -106 -54',white,3.4);
     for(let x of [-125,-109]){
       point(c,x,-48,2.25,'#321322');point(c,x+.8,-48.8,.77,white)
     }
     point(c,-115,-32,3.5,'#69142a');
     stroke('M-117 -39 Q-124 -34 -130 -36 M-116 -39 Q-108 -34 -103 -36',white,4.7);
     point(c,-115,-42,4.35,'#fe785a');point(c,-114,-44,1.4,'#ffe7cc');
     stroke('M-135 -25 Q-132 -17 -124 -18 M-106 -22 Q-106 -18 -113 -16','#fff9e4',1.7)
   }
   c.restore()
 }
 // On each leg the upper muscle, shin, cannon and hoof share joint
 // positions. The opposing legs start a fraction of a stride apart.
 const grains=Array.from({length:640},()=>[rnd(),rnd()*2-1,rnd(),rnd(),rnd()]);
 function limb(c,A,B,r0,r1,far,k,small){
   const dx=B.x-A.x,dy=B.y-A.y,n=Math.hypot(dx,dy);
   const a=c.globalAlpha,pale=far?tint:gold;
   c.globalAlpha=a*.32*ease(k,.47,1);c.lineCap='round';
   c.strokeStyle=pale;c.lineWidth=(r0+r1)*.72;c.beginPath();c.moveTo(A.x,A.y);c.lineTo(B.x,B.y);c.stroke();
   const count=min(grains.length,n*(r0+r1)*1.16);
   for(let i=0;i<count;i+=small?2:1){
     const [u,v,p,w,f]=grains[i],d=(r0+(r1-r0)*u)*v;
     const r=.67+p*.86,spread=(1-k)**2*(24+105*w);
     const x=A.x+u*dx-dy*d/n+spread*(cos(f*TAU)-.9);
     const y=A.y+u*dy+dx*d/n+spread*sin(f*TAU)*.7;
     c.globalAlpha=a*(.5+.49*w)*ease(k,.09,.72);
     c.fillStyle=p>.62||abs(v)>.92?(far?gold:white):far?shade:w>.46?mid:warm;
     c.fillRect(x-r/2,y-r/2,r,r)
   }
   c.globalAlpha=a
 }
 function step(from,length,angle){
   return {x:from.x+length*cos(angle),y:from.y+length*sin(angle)}
 }
 function legs(c,phi,far,k,small,t){
   const phase=phi+(far?1.82:0);
   for(let fore of [true,false]){
     const q=phase+(fore?0:.68),swing=sin(q),bend=cos(q);
     let a,b,d,e,j;
     if(fore){
       a={x:162,y:12};b=step(a,23,1.36-.6*swing);
       d=step(b,34,.69-.94*swing);
       e=step(d,29,1.23-1.26*swing+.38*bend);
       j=step(e,10,1.36-1.52*swing+.35*bend);
     }else{
       a={x:72,y:11};b=step(a,24,1.75+.63*swing);
       d=step(b,28,2.65+.56*swing+.25*bend);
       e=step(d,24,2.11+.85*swing+.39*bend);
       j=step(e,10,2.43+.6*swing+.22*bend)
     }
     limb(c,a,b,fore?11:15,6,far,k,small);
     limb(c,b,d,6,3.4,far,k,small);
     limb(c,d,e,3.7,1.95,far,k,small);
     limb(c,e,j,2.5,3.8,far,k,small);
     c.save();c.translate(j.x,j.y);c.rotate(Math.atan2(j.y-e.y,j.x-e.x));
     c.globalAlpha*=ease(k,.56,.95);
     c.fillStyle=far?deep:shade;c.strokeStyle=gold;c.lineWidth=1.4;
     const hoof=new Path2D('M-5 -2 Q-1 -4 4 -3 L4 3 Q0 4 -5 1Z');
     c.fill(hoof);c.stroke(hoof);c.restore();
     c.save();c.globalAlpha*=ease(k,.7,.97);
     glint(c,j.x,j.y,t,(fore?2:4)+(far?1:0));c.restore()
   }
 }
 function reins(c,dx,dy,t,k,small){
   const a=c.globalAlpha;
   for(let i=0;i<2;i++){
     const y=25+11*i+5*cos(t*2+i),x=156+dx,v=-13+dy;
     c.beginPath();c.moveTo(-53,-21);c.bezierCurveTo(12,y,93,y-6,x,v);
     c.globalAlpha=a*ease(k,.46,1)*.85;
     strokeLight(c,warm,.89,.89);
     c.globalAlpha=a*ease(k,.12,.7);
     for(let j=1;j<183;j+=small?3:1){
       const u=j/183,b=1-u,p=grains[j+199*i],r=(1-k)**2*142*p[2];
       const px=-53*b**3+36*u*b*b+279*u*u*b+x*u**3+r*(p[1]-1);
       const py=-21*b**3+3*y*u*b*b+3*(y-6)*u*u*b+v*u**3+2.7*p[1]+r*(p[0]-.5);
       c.fillStyle=j%3?gold:white;c.fillRect(px,py,.42+p[3],.42+p[3]);
       if(j%65===37)glint(c,px,py,t,p[0]*TAU)
     }
   }
   c.globalAlpha=a
 }
 const team=make();
 return function paint(c,t,quality,reveal){
   const small=quality<1,k=clamp(reveal),phi=t*TAU*1.02+1.23;
   const dx=2*sin(phi-.62),dy=-4.4*sin(phi+.8);
   c.save();c.globalCompositeOperation='source-over';
   const alpha=c.globalAlpha;
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=k;
   light(c,-143,-4,157,tint,.27,124);light(c,-124,72,172,warm,.28,57);
   light(c,138,9,171,warm,.26,103);light(c,183,-45,120,gold,.23,84);
   c.restore();
   reins(c,dx,dy,t,k,small);
   c.save();c.translate(0,1.3*cos(phi-.65));
   cloud(c,team[0],t,small,k);features(c,k,false);
   c.globalAlpha=alpha*ease(k,.5,.92);c.globalCompositeOperation='lighter';
   for(const [x,y,i] of [[-245,-26,0],[-197,25,3],[-198,-67,4],[-114,31,1],[-60,80,2],[-240,80,5],[-37,3,6]]){
     glint(c,x,y,t,i)
   }
   light(c,-121,-40,34,'#ffd48a',.13);
   light(c,-150,82,137,warm,.31,12);
   light(c,-190,-69,45,tint,.35);
   light(c,-140,-20,35,ice,.25);
   c.restore();
   c.save();c.translate(dx,dy);
   legs(c,phi,true,k,small,t);
   cloud(c,team[1],t,small,k);
   legs(c,phi,false,k,small,t);
   c.translate(178,-35);c.rotate(.05*cos(phi-.33));c.translate(-178,35);
   cloud(c,team[2],t,small,k);features(c,k,true);
   c.globalCompositeOperation='lighter';c.globalAlpha=alpha*ease(k,.4,.95);
   light(c,152,-70,58,warm,.3,45);
   light(c,115,0,84,warm,.25,24);
   light(c,229,-44,28,'#ff2338',.95);
   light(c,229,-44,11,'#ff2820',1);
   point(c,230,-46,1.7,white);
   for(const [x,y,i] of [[125,-98,2],[179,-101,3],[102,-86,5],[146,-64,0],[164,-9,4]]){
     glint(c,x,y,t,i)
   }
   c.restore();c.restore()
 }
}


