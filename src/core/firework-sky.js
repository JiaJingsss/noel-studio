// Evaluate the whole display at the requested intro time, including when scrubbing backwards.
function festiveSky(c,a,s,w){
 const festival=s.fireworks==='festival';
 if((!festival&&s.fireworks!=='gold')||a<5.35||a>=8.4)return;
 const wide=layout(w).wide,size=min(w/970,1.08);
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
 function shell(id,start,x,y,r,hue,life){
   const t=a-start,launch=.66;
   if(t< -launch||t>=life)return;
   x*=w;r*=size;
   const rand=random(35845+id*1381),wind=(id%2?1:-1)*r*.08;
   const pale=mix(hue,'#fff8e7',.62),gold='#ffe2ad';
   // Comet with a curved ascent, coasting as it approaches the break.
   if(t<.21){
     const spark=random(id*43+53);
     const u=min(1,1+t/launch),fade=ease(u,0,.28)*(1-ease(t,0,.21));
     const dx=(id%2?-1:1)*r*.32,dy=r*1.68;
     for(let j=0;j<58;j++){
       const p=u-j/112;
       if(p<0)break;
       const k=(1-p)*(.95-.61*p),d=j/58;
       const X=x+dx*(1-p)*(1-p)+d*(spark()-.5)*12,Y=y+dy*k+d*d*23;
       c.globalAlpha=fade*(1-d)**2;
       light(c,X,Y,3+4*spark(),hue,.47);point(c,X,Y,.4+spark(),pale)
     }
     const X=x+dx*(1-u)**2,Y=y+dy*(1-u)*(.95-.61*u);
     c.globalAlpha=fade;
     light(c,X,Y,28,hue,.61);flare(c,X,Y,7,pale)
   }
   if(t<0)return;
   const clock=t/life,age=1-ease(clock,.64,1),flash=exp(-t*12);
   const expansion=q=>(1-exp(-3.8*q))*1.023;
   const k=expansion(clock);
   c.globalAlpha=age;
   light(c,x,y,r*(.68+k),hue,.16*age+.32*flash);
   light(c,x,y,r*.55,hue,.83*flash);light(c,x,y,r*.29,pale,.91*flash);
   light(c,x,y,r*.92,pale,.56*flash,3);flare(c,x,y,32,pale,flash);
   // A spherical spray with air resistance. The smaller core opens inside the outer shell.
   const count=id<2?139:96;
   for(let j=0;j<count;j++){
     const az=j*2.39996+.16*rand()+id,depth=(j+.5)/count*2-1;
     const core=j%4===2,dist=r*sqrt(1-depth*depth)*(core?.37+rand()*.22:.86+rand()*.2);
     const vx=cos(az)*dist,vy=sin(az)*dist,gravity=r*((festival?.28:.44)+rand()*.23);
     const hot=rand(),phase=rand()*TAU,shade=core?gold:j%5===1?pale:hue;
     const energy=(.36+.64*hot)*(1-ease(clock,.37+rand()*.18,.71+rand()*.29));
     if(energy<.012)continue;
     const X=x+vx*k+wind*clock*clock,Y=y+vy*k+gravity*clock*clock;
     const span=min(clock,(festival?.143:.21)+.19*hot),end=clock-span;
     c.strokeStyle=shade;c.lineWidth=.6+hot*.76;
     let px=X,py=Y;
     for(let b=1;b<=3;b++){
       const q=clock-span*b/3,d=expansion(q);
       const nx=x+vx*d+wind*q*q,ny=y+vy*d+gravity*q*q;
       c.globalAlpha=energy*(1-b*.25)*(.87-.68*clock);
       c.beginPath();c.moveTo(px,py);c.lineTo(nx,ny);c.stroke();
       px=nx;py=ny
     }
     const shimmer=.68+.32*cos(phase+t*(11+hot*19));
     c.globalAlpha=energy*shimmer;
     if(j%3===0)light(c,X,Y,5+6*hot,shade,.6);
     const diameter=1.52+hot*1.87;
     c.fillStyle=pale;c.fillRect(X-diameter*.5,Y-diameter*.5,diameter,diameter)
     if(j%24===3)flare(c,X,Y,6+3*cos(phase+t*12),pale,shimmer);
     // Fixed samples of each trajectory become individual falling embers.
     for(let m=0;m<10;m++){
       const q=.088*m+.044*(1+sin(phase+8*m));
       if(q>clock)break;
       if(q<end)continue;
       const d=expansion(q),tail=(clock-q)/span;
       const xx=x+vx*d+wind*q*q+sin(phase+6.8*m)*tail*4;
       const yy=y+vy*d+gravity*q*q+tail*tail*r*.066;
       c.globalAlpha=energy*(1-tail)*(.58+.39*cos(phase+14*t+2.1*m));
       c.fillRect(xx-.8,yy-.8,1.7,1.7)
     }
   }
 }
 // The festival opens in the tree colour. Preserve the separate gold option.
 // Keep the centre clear. The wide layout has its greeting on the right.
 shell(0,6.02,wide?.174:-.314,wide?151:272,152,festival?mix(s.tint,'#fff0e4',.12):'#ffbf6e',1.94);
 shell(1,festival?6.48:6.68,wide?-.378:.319,wide?248:363,135,festival?mix('#82ccff',s.tint,.28):'#ffe1a5',1.72);
 if(festival){
   shell(2,6.89,wide?.377:-.348,wide?161:451,109,mix('#ffd279',s.tint,.22),1.49);
   shell(3,7.28,wide?.047:.243,wide?124:221,95,mix('#ffa1c6',s.tint,.36),1.12)
 }
 c.restore()
}

