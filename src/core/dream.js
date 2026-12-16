// Additional light for the openings. Every moving point has a fixed seed
// and an analytic position so scrubbing, offline cards and films agree.
const winterFlight=(()=>{
 let moon;
 function lunarDisc(){
   const n=416,disc=buf(n,n),g=disc.getContext('2d'),d=g.createImageData(n,n);
   const r=random(41629),noise=Float32Array.from({length:256*256},()=>r());
   function at(x,y){
     const i=floor(x),j=floor(y),tx=sm(x-i),ty=sm(y-j),offset=j*256+i;
     return lerp(lerp(noise[offset],noise[offset+1],tx),lerp(noise[offset+256],noise[offset+257],tx),ty)
   }
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,z2=1-x*x-y*y;
     if(z2<=0)continue;
     const z=sqrt(z2),u=1+x/(1+z),v=1+y/(1+z);
     const m=.37*at(u*6,v*6)+.33*at(u*12,v*12)+.18*at(u*29,v*29)+.12*at(u*109,v*109);
     const crater=ease(m,.46,.72)*.52+.36*m+.09*r();
     const luminance=clamp(.86+.12*z-.11*x-.083*y+.14*(1-z)**6);
     const k=(j*n+i)*4;
     d.data[k]=224+35*luminance-crater*40;
     d.data[k+1]=191+62*luminance-crater*47;
     d.data[k+2]=172+59*luminance-crater*31;
     d.data[k+3]=255*clamp(z2*n*.29)
   }
   g.putImageData(d,0,0);g.globalCompositeOperation='source-atop';
   for(let i=0;i<200;i++){
     const angle=TAU*r(),rad=sqrt(r()),x=208+206*rad*cos(angle),y=208+206*rad*sin(angle);
     g.beginPath();g.ellipse(x,y,(1-rad*.7)*(1+10*r()),1+5*r(),angle,0,TAU);
     g.lineWidth=1.7;g.strokeStyle='#fffeed5c';g.stroke();g.fillStyle='#9960660e';g.fill()
   }
   return disc
 }
 // back() owns the entire landscape, including the aurora, horizon and snow.
 // This pass contains only the moon and individual glints in front of it.
 function sky(c,t,s,w,flight){
   if(t>=7.32)return;
   const magic=(s.introMagic??70)/100,amb=1-ease(t,4.5,7.32);
   const moonlight=flight?1-ease(t,3.54,5.9):0;
   if(!magic&&!moonlight)return;
   const tint=s.tint,ice=mix(tint,'#c9ebff',.43),pearl=mix(tint,'#fff8dc',.67);
   c.save();c.globalCompositeOperation='lighter';
   if(moonlight){
     if(!moon)moon=lunarDisc();
     const x=min(w*.215,244)-t*7,y=232-4*t,R=69+t*2.2;
     c.globalAlpha=moonlight;
     light(c,x,y,R*3.8,tint,.23+magic*.19);
     light(c,x,y,R*2.2,pearl,.4);
     c.globalCompositeOperation='source-over';
     c.drawImage(moon,x-R,y-R,R*2,R*2);
     // Keep the craters legible under a thin reflection of the tree colour.
     point(c,x,y,R-.5,rgba(tint,.18));
     c.globalCompositeOperation='lighter';
     for(let i=0;i<16;i++){
       const p=starSet[800+i];
       light(c,x-85+244*p.x-t*10,y+39+39*p.y,52+87*p.k,pearl,.054,4+19*p.s)
     }
   }
   if(magic){
     // Passing streaks behind the hero, with a few defocused lights at the edges.
     for(let i=0;i<9;i++){
       const p=starSet[i+2],u=(t-i*.71+.17)/1.25;
       if(u<=0||u>=1)continue;
       const x=(p.x-.39)*w-480*(u-.35),y=p.y*363+268*u;
       c.globalAlpha=amb*magic*sin(u*PI)**2;
       const g=c.createLinearGradient(x,y,x+180,y-100);
       g.addColorStop(0,pearl);g.addColorStop(.2,rgba(ice,.48));g.addColorStop(1,rgba(tint,0));
       c.strokeStyle=g;c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+210,y-117);c.stroke();
       flare(c,x,y,6,pearl,.95);light(c,x,y,17,pearl,.55)
     }
     const count=clamp(w*.27,140,350);
     for(let i=0;i<count;i++){
       const p=starSet[380+i],x=(p.x-.5)*w+13*sin(p.a+t*.74),y=((p.y+t*(.011+.048*p.k))%1)*1100-50;
       const glint=(.5+.5*sin(p.a+t*(.86+p.k)))**4,q=ease(abs(x),.15*w,.47*w);
       c.globalAlpha=magic*amb*(.36+.64*q);
       if(i%10===0)flare(c,x,y,4+9*p.k,tint,glint);
       else if(i%6===0){
         const radius=4+p.s**3*17;
         c.globalAlpha*=q*(.055+.16*glint);
         light(c,x,y,1.85*radius,i%4?ice:tint,1)
       }else light(c,x,y,2+6*p.s,tint,.24+.66*glint)
     }
   }
   c.restore()
 }
 function pose(t){
   const enter=1-clamp(t/1.67),leave=clamp((t-2.69)/1.86),f=leave*leave;
   return {x:74*(t-2.04)-277*enter**2+480*f,
     y:469-40*(t-2)+84*enter**2-160*f+12*sin(2.24*t),
     size:1-.52*enter**2-.5*f,angle:-.097+.065*sin(t*2.7)-.25*leave}
 }
 function onSleigh(t,u,v){
   const {x,y,size,angle}=pose(t);
   return [x+(u*cos(angle)-v*sin(angle))*size,y+(v*cos(angle)+u*sin(angle))*size]
 }
 function fallenStar(t){
   const [x,y]=onSleigh(2.54,-129,33),u=clamp((t-2.54)/1.78);
   return [x*(1-u)+112*sin(u*TAU)*sin(PI*.82*u),lerp(y,758,u*(.7+.3*u))+35*sin(PI*u)]
 }
 function ride(c,t,s,small){
   if(t>=5.82)return;
   const tint=s.tint,ice=mix(tint,'#c9ebff',.43),tail=mix(tint,'#fff8dc',.28),pearl=mix(tint,'#fffbed',.57);
   const magic=(s.introMagic??70)/100;
   c.save();c.globalCompositeOperation='lighter';
   if(t<4.9){
     const show=ease(t,0,.33)*(1-ease(t,3.5,4.9)),path=[];
     for(let i=0;i<=140;i++)path.push(onSleigh(t-(1-i/140)*1.59,-241,50));
     c.globalAlpha=show*.74;
     trail(c,path,tail,.74,1.37,t,false);
     for(let i=0;i<1450;i++){
       const p=starSet[i],j=floor(140*p.x),[x,y]=path[j],age=1-p.x;
       const r=(.4+age**.67)*(9+p.k**3*72);
       const sx=x+r*cos(p.a),sy=y+r*sin(p.a)+age*age*98;
       c.globalAlpha=show*p.x*(.46+.5*sin(3*t+p.a)**2);
       if(i%34===3)flare(c,sx,sy,6,tail,p.k);else if(i%11===0)light(c,sx,sy,7,tint,.8);
       else{const d=.75+2*p.s;c.fillStyle=i%4?tint:ice;c.fillRect(sx,sy,d,d)}
     }
   }
   if(t<4.47){
     const {x,y,size,angle}=pose(t);
     c.save();c.globalAlpha=ease(t,0,.39)*(1-ease(t,3.52,4.47));
     light(c,x,y,357,tint,.082,136);
     c.globalCompositeOperation='source-over';c.translate(x,y);c.rotate(angle);c.scale(size,size);
     drawSantaTeam(c,t,s,small?.6:1,ease(t,.1,1.03)*(1-ease(t,3.45,4.47)));
     c.restore()
   }
   if(t>=2.54){
     const fade=ease(t,2.54,2.89)*(1-ease(t,4.31,4.95)),path=[];
     c.globalAlpha=fade;
     for(let i=0;i<122;i++)path.push(fallenStar(max(2.54,t-i*.0078)));
     path.reverse();trail(c,path,tint,1,1.12,t,false);
     const [x,y]=fallenStar(t);
     c.save();c.translate(x,y);c.rotate(2.7*t);introJewel(c,0,0,19,pearl,t);
     c.restore();light(c,x,y,112,tint,.52);
     const q=clamp((t-4.24)/1.56);
     if(q>0){
       c.globalAlpha=(1-ease(q,.21,1))*ease(q,0,.07);
       light(c,0,757,378,pearl,.84,17);light(c,0,757,272,tint,.82,129);
       for(let i=0;i<510;i++){
         const p=starSet[i],scale=1-(1-q)**2,d=scale*(83+234*p.v);
         const x=cos(p.a)*d,y=757+sin(p.a)*d*.24-4*q*(1-q)*p.k**3*236;
         c.globalAlpha=(1-ease(q,.13+.37*p.y,1))*ease(q,0,.03);
         if(i%21===0)flare(c,x,y,4+5*p.x,pearl,.53+magic*.46);
         else{c.fillStyle=i%3?tint:pearl;c.fillRect(x,y,2,2)}
       }
     }
   }
   c.restore()
 }
 return {sky,ride}
})();

