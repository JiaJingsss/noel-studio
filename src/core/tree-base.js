// Orthographic miniature sets. Bake the lit geometry once, then animate
// individual glints, lanterns and chimney plumes in the live scene.
const drawTreeBase=(()=>{
 const cache=new Map(),pitch=.253;
 const left=-360,top=668,width=720,height=286;
 const ice='#fffaf2',dark='#0e0d23',honey='#ffbd62';
 const tone=(h,v)=>mix(h,v>0?ice:dark,abs(v));
 function grad(c,x,y,x1,y1,colors){
   const g=c.createLinearGradient(x,y,x1,y1);
   colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
   return g
 }
 function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function path(c,pts,col,stroke=0){
   c.beginPath();for(const p of pts)c.lineTo(...p);
   if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}
   else{c.fillStyle=col;c.fill()}
 }
 function oval(c,x,y,w,h,col){
   c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=col;c.fill()
 }
 // Object-space y points down. The two vertical walls and the horizontal
 // lid share their corners, including the folded bands crossing those edges.
 function solid(c,x,y,w,d,yaw){
   const a=cos(yaw),b=sin(yaw),sign=b<0?-1:1;
   function project(u,v,h){return [x+a*u+b*v,y+pitch*(a*v-b*u)+h]}
   function panel(origin,u,v,fn){
     c.save();c.transform(u[0],u[1],v[0],v[1],...origin);fn();c.restore()
   }
   function walls(fn){
     panel(project(-sign*w*.5,0,0),[b,a*pitch],[0,1],()=>fn(d,true));
     panel(project(0,d*.5,0),[a,-b*pitch],[0,1],()=>fn(w,false))
   }
   function lid(h,fn){panel(project(0,0,-h),[a,-b*pitch],[b,a*pitch],fn)}
   return {walls,lid,project,sign}
 }
 function palettes(s){
   const h=s.tint,[r,g,b]=HEX(h),green=g>r&&g>b;
   const gold='#eab962',ruby='#b72a41',white='#ffebd8';
   const base=green?'#126956':mix(h,b>r?'#162d69':'#80173e',.54);
   const rich=green?ruby:tone(h,-.22);
   return [[rich,gold],[white,base],[base,white],[gold,rich],[base,gold],[tone(h,.52),rich]]
 }
 // The specular band changes on each facet of the silk.
 function wrapSilk(c,ribbon,x,y,w,h,dim=0){
   const ramp=[-.38,.08,.54,.15,-.12,.02,.34,-.10,-.48].map(v=>tone(ribbon,v-dim));
   rect(c,x,y,w,h,grad(c,x,0,x+w,0,ramp));
   rect(c,x+.65,y,.46,h,'#fff8d4b7');rect(c,x+w-1.1,y,.46,h,'#fff8d496')
 }
 function parcel(c,x,y,w,d,h,yaw,colors,style,lit){
   const [paper,ribbon]=colors,body=solid(c,x,y,w,d,yaw);
   const band=min(w,d)*.20,lip=h*.19;
   light(c,x,y+5,w*1.12,dark,.82,d*.48);
   light(c,x,y+2,w*.85,'#06040d',.94,d*.29);
   const silk=(x,y,w,h,dim)=>wrapSilk(c,ribbon,x,y,w,h,dim);
   body.walls((span,side)=>{
     const k=side?(yaw<0?-.48:-.16):(yaw<0?.09:-.09);
     const col=v=>tone(paper,v+k),p=-span*.5;
     rect(c,p-.12,-h,span+.24,h,grad(c,p,-h,-p,-h*.46,[col(-.21),col(.1),col(-.09),col(-.24)]));
     // Fine foil dots / embossed diamond paper.
     c.save();c.beginPath();c.rect(p,-h,span,h);c.clip();
     if(style%3===0){
       for(let row=0;row<8;row++)for(let i=-4;i<=4;i++){
         const ax=(i+(row%2)*.5)*10.5,ay=-row*8-5;
         if(row%2)point(c,ax,ay,.74,'#fff1acac');
         else path(c,[[ax-1.5,ay],[ax,ay-.55],[ax+.12,ay-2],[ax+.46,ay-.25],[ax+1.65,ay],[ax+.44,ay+.36],[ax,ay+2],[ax-.43,ay+.45]],'#fff8cb8c')
       }
     }else if(style%3===1){
       for(let i=-12;i<12;i++){
         const u=i*9;
         path(c,[[u,0],[u+h,-h]],'#fff3c75f',.72);
         path(c,[[u,0],[u-h,-h]],'#fff3c74d',.6)
       }
     }
     c.restore();
     rect(c,p,-h,span,h,grad(c,0,-h,0,0,['#32202000','#14122408','#07081c44']));
     rect(c,p,-h,.84,h,'#ffefd879');rect(c,-p-.57,-h,.67,h,'#180d2039');
     rect(c,p,-h+lip,span,5,grad(c,0,-h+lip,0,-h+lip+5,['#110515b5','#160b2014','#1d0e1d00']));
     rect(c,p-.76,-h,span+1.52,lip,grad(c,p,0,-p,1,[col(-.03),col(.25),col(-.19)]));
     rect(c,p-.76,-h,span+1.52,.98,'#fff2cf99');
     rect(c,p-.76,-h+lip-1.43,span+1.52,.62,'#ffedc2c5');
     rect(c,-band*.5-.7,-h,band+1.8,h,'#1e0f2733');
     silk(-band*.5,-h,band,h,side?.19:0);
     rect(c,-band*.5,-h+lip-1,band,2,grad(c,0,-h+lip-1,0,-h+lip+1,['#fffad793','#22080bbb']));
   });
   body.lid(h,()=>{
     rect(c,-w*.5-.6,-d*.5-.7,w+1.2,d+1.4,grad(c,-w*.5,0,w*.5,d,[tone(paper,.57),tone(paper,.15),tone(paper,.41)]));
     silk(-band*.5,-d*.5,band,d);
     c.rotate(PI*.5);silk(-band*.5,-w*.5,band,w,.055)
   });
   const l=min(w*.81,d*1.19),by=y-h-1;
   light(c,x,by+1,l*.68,dark,.82,d*.185);
   c.save();c.translate(x,by);c.rotate(-yaw*.3);
   c.drawImage(enamelSprite('bow',ribbon),-l*.5,-l*.31,l,l*.65);c.restore();
   const [gx,gy]=body.project(-body.sign*w*.49,d*.5,-h);
   lit.push([gx,gy,4.8],[x-.02*l,by-1,3.7]);
 }
 function globe(c,x,y,r,h,angle,lit){
   angle=(angle<0?-1:1)*(1.57+sin(angle)*.54);
   light(c,x,y,r*1.96,dark,.92,r*.56);
   c.save();c.translate(x,y-r);c.rotate(angle);
   const d=r/.39;c.drawImage(enamelSprite('ball',h),-d*.50,-d*.55,d,d);c.restore();
   lit.push([x-.42*r,y-1.54*r,2.9])
 }
 const outerGifts=[[-218,853,56,45,62,.42,2],[216,856,52,46,74,-.26,0]];
 const parcels=[
   [-168,873,78,64,70,-.37,0],[157,871,76,56,63,.48,1],
   [-247,880,47,37,39,.38,3],[239,879,62,48,44,-.34,4],
   [-90,887,55,50,61,.45,1],[80,888,64,50,45,-.31,0],
   [-154,898,49,38,30,.21,2],[157,899,48,51,36,-.43,3],
   [-17,902,68,42,30,.27,4]
 ];
 function presents(c,s,front,lit){
   const palette=palettes(s);
   if(!front){
     light(c,0,868,361,s.tint,.35,68);
     light(c,0,880,305,honey,.25,41);
     for(const [x,y,w,d,h,yaw,p] of outerGifts){
       parcel(c,x,y,w,d,h,yaw,palette[p],p,lit)
     }
     return
   }
   const rng=random(62445);
   c.save();c.globalCompositeOperation='lighter';
   light(c,0,894,357,s.tint,.3,46);
   light(c,0,900,329,'#e2a779',.3,35);
   for(const [x,y,w,d,h,yaw,p] of parcels){
     const [paper,ribbon]=palette[p],foot=y+d*.12;
     light(c,x,foot+5,w*1.19,paper,.54,26);
     light(c,x,foot+6,w*.28,ribbon,.46,23);
     for(let j=0;j<65;j++){
       const z=rng(),px=x+(rng()-.5)*w,py=foot+23*z;
       rect(c,px,py,1+7*rng(),.36+rng()*.45,rgba(j%7?paper:ice,rng()*.36*(1-z)))
     }
   }
   for(let i=0;i<740;i++){
     const a=rng()*PI,r=276+54*rng(),h=sin(a);
     const x=cos(a)*r,y=864+h*(36+24*rng());
     point(c,x,y,.24+rng()*.72,rgba(i%3?ice:honey,rng()*.69));
     if(!(i%35))light(c,x,y,6,honey,.51)
   }
   c.restore();
   for(const [x,y,w,d,h,yaw,p] of parcels)parcel(c,x,y,w,d,h,yaw,palette[p],p,lit);
   for(const [x,y,r,p] of [[-279,885,10,0],[-213,897,13,1],[203,901,14,0],[111,909,11,2],
       [-62,908,12,3],[31,914,14,1],[53,915,9,3],[-131,914,8,0]]){
     globe(c,x,y,r,palette[p][0],x*.1,lit)
   }
 }
 function snowLine(c,p,q,w,rng){
   const [x,y]=p,[x2,y2]=q;
   c.lineCap='round';path(c,[p,q],'#523747',w+2.2);
   path(c,[p,q],'#90a5cf',w+.92);
   path(c,[[x,y-1],[x2,y2-1]],'#e6efff',w*.91);
   for(let j=0;j<20;j++){
     const u=rng(),xx=lerp(x,x2,u),yy=lerp(y,y2,u);
     oval(c,xx,yy-w*.36,rng()*1.3+.78,rng()*1.3+.61,'#fffaffda');
     if(j%5===0)path(c,[[xx-.64,yy+1],[xx+.69,yy+1],[xx,yy+4+rng()*3]],'#cfdbf7ca')
   }
 }
 function pane(c,x,y,w,h){
   const u=x-w*.5;
   light(c,x,y+h*.5,w*2.3,'#fa7c34',.63,h*1.32);
   rect(c,u-1.45,y-1.32,w+2.9,h+2.8,'#2a1922');
   rect(c,u-1,y-.6,w+2,h+1.7,'#c88657');
   rect(c,u,y,w,h,grad(c,u,y,x,y+h,['#ff943a','#fffddf','#ffd06f','#ff9f2d']));
   rect(c,x-.42,y,.88,h,'#582f2e');
   rect(c,u,y+.42*h,w,.87,'#713528');
   rect(c,u-2,y+h+.85,w+4,1.42,'#d6deed');
   light(c,x,y+h*.53,w*1.48,'#ff9c3f',.34)
 }
 function clockHouse(c,x,y,yaw,rng,lit){
   const b=solid(c,x,y,30,27,yaw);
   light(c,x,y+2,45,'#1f2747',.96,15);
   b.walls((span,side)=>{
     const d=span*.5;
     rect(c,-d-.25,-68,span+.5,68,grad(c,-d,0,d,0,side?['#302c48','#64424e']:['#b67955','#ecd4ae','#af7257']));
     rect(c,-d-1,-38,span+2,3,'#733e32');
     rect(c,-d-1,-39,span+2,1,'#e6efff');
     rect(c,-d-1,-67,span+2,4,'#4d2f39');
     for(const i of [-1,1])rect(c,i*(d-1)-1,-68,2,68,'#623945');
     if(!side){
       point(c,0,-51,10,'#5e3c4b');point(c,0,-51,9,'#df904f');
       point(c,0,-51,7.8,'#fff2ad');
       for(let i=0;i<12;i++)point(c,6.6*sin(i*TAU/12),-51+6.6*cos(i*TAU/12),.54,'#48303c');
       path(c,[[-2.6,-54.7],[0,-51],[4,-55]],'#372238',1.13);
       light(c,0,-51,19,'#ffc378',.39);
       rect(c,-6.6,-18,13.2,18,'#402535');pane(c,0,-16,7,11);
       for(const i of [-1,1])pane(c,i*5.5,-33,5.7,8.5)
     }else for(let j=0;j<3;j++)pane(c,0,-57+j*19,6.1,10)
   });
   const apex=b.project(0,0,-101),v=b.project;
   const a=v(-18,16,-68),d=v(18,16,-68),f=v(-18,-16,-68);
   path(c,[apex,a,f],grad(c,f[0],0,a[0],0,['#adc4e8','#334b72']));
   path(c,[apex,a,d],grad(c,a[0],0,d[0],0,['#435a81','#8ca8c9','#bbcdef']));
   for(const [p,q] of [[a,f],[a,d]])snowLine(c,p,q,3.3,rng);
   for(const p of [a,d,f])path(c,[p,apex],'#ddefff',1.9);
   path(c,[apex,[x,y-108]],'#ffe194',1);
   flare(c,x,y-108,4,'#ffe6ad');
   lit.push([x,y-108,6],v(0,13.5,-51).concat(7));
   light(c,x,y,16,honey,.67,7)
 }
 function chalet(c,x,y,w,h,d,rise,yaw,wall,rng,lit,smoke){
   const b=solid(c,x,y,w,d,yaw);
   const v=b.project,wood='#3b2632';
   light(c,x,y+3,w*1.48,'#2d366a',.91,18);
   light(c,x,y+1,w*1.1,'#161933',.93,13);
   b.walls((span,side)=>{
     const p=span*.5,g=grad(c,-p,-h,p,0,[tone(wall,-.53),tone(wall,-.09),tone(wall,-.34)]);
     rect(c,-p-.2,-h,span+.4,h,g);
     for(let i=2;i<h;i+=3.4)rect(c,-p,-i,span,.68,'#20182866');
     if(!side){
       path(c,[[-p,-h+.48],[0,-h-rise],[p,-h+.48]],g);
       rect(c,-p,-h,span,1.38,'#261926');
       rect(c,-.84,-h-rise*.91,1.68,rise*.94,wood);
       rect(c,-p,-h+1.37,span,2,'#e7c4932f');
       pane(c,0,-h-.59*rise,w*.15,rise*.36);
       for(const i of [-1,1])pane(c,i*span*.323,-h*.675,span*.15,h*.35);
       rect(c,-w*.119,-h*.57,w*.238,.57*h,'#25192d');
       rect(c,-w*.10,-h*.535,w*.20,.535*h,grad(c,0,-h*.57,0,0,['#fcbd72','#964932','#49303a']));
       pane(c,0,-h*.5,w*.115,h*.197);
       rect(c,-w*.157,-h*.645,w*.314,2.55,'#f7fbff');
       point(c,w*.06,-h*.23,.76,'#ffe69a');
       rect(c,-w*.15,-.91,w*.30,1.71,'#e3edff')
     }else{
       rect(c,-p,-h,span,h,'#11173868');
       for(const i of [-1,1])pane(c,i*p*.53,-h*.72,span*.18,h*.42)
     }
     for(const i of [-1,1])rect(c,i*(p-1.22)-.98,-h,1.96,h,wood);
     rect(c,-p,-h,span,5,grad(c,0,-h,0,-h+5,['#181329ba','#100f1800']))
   });
   const ridge=-h-rise,eave=-h+3.1,dz=d*.58;
   const l=v(0,-dz,ridge),r=v(0,dz,ridge);
   for(const sgn of [b.sign,-b.sign]){
     const u=sgn*(w*.5+3),ln=v(u,-dz,eave),rn=v(u,dz,eave);
     const snow=grad(c,l[0],l[1],rn[0],rn[1],sgn<0?['#ffffff','#a4bfdf','#cedaff']:['#dce5ff','#778fb4','#9bb1d6']);
     path(c,[l,r,rn,ln],snow);
     for(let j=0;j<64;j++){
       const m=rng(),n=rng();
       const [dx,dy]=v(u*m,lerp(-dz,dz,n),lerp(ridge,eave,m));
       point(c,dx,dy,.2+rng()*.66,'#ffffff64')
     }
     if(sgn===-b.sign)snowLine(c,ln,rn,3.1,rng)
   }
   snowLine(c,l,r,3,rng);
   for(const side of [-1,1]){
     const edge=v(side*(w*.5+3),dz,eave);
     snowLine(c,r,edge,3.47,rng);
     for(let i=1;i<=6;i++){
       const px=lerp(r[0],edge[0],i/6),py=lerp(r[1],edge[1],i/6)+3.8;
       light(c,px,py,5,'#ff9732',.75);point(c,px,py,.8,'#fffaad')
     }
   }
   const [cx,cy]=v(-b.sign*w*.235,-d*.23,ridge+rise*.47);
   const chimney=solid(c,cx,cy,6.4,6.4,yaw);
   chimney.walls((span,side)=>rect(c,-span*.5,-19,span,19,side?'#513446':'#935343'));
   chimney.lid(19,()=>rect(c,-4.8,-5,9.6,10,'#e3edff'));
   oval(c,cx,cy-19,1.72,.82,'#332134');smoke.push([cx,cy-21]);
   const [wx,wy]=v(0,d*.5,-h-.43*rise);
   lit.push([wx,wy,6]);
   for(const i of [-1,1]){
     const [ax,ay]=v(i*w*.323,d*.5,-h*.5);
     lit.push([ax,ay,4]);light(c,ax,ay+h*.49,14,honey,.46,4)
   }
 }
 function pine(c,x,y,h,rng){
   const k=h/89;
   light(c,x,y,h*.56,'#0c1c32',.84,h*.14);
   c.save();c.translate(x,y);c.scale(k,k);
   rect(c,-2.35,-31,4.7,31,'#372d38');
   for(let tier=6;tier>=0;tier--){
     const half=tier*3.38+3.7,f=1-tier/7;
     const t=-68*f-21;
     for(let j=0;j<24;j++){
       const u=2*(j+rng()*.57)/24-1;
       const dx=u*half,dy=t+11+half*.32+cos(u*3)*3+rng()*3.55;
       path(c,[[u*2,t-3.7],[dx-4,dy-2],[dx-2,dy+1.3],[dx,dy],[dx+1.6,dy+2],[dx+4,dy-4]],u>0?'#0d333e':'#305460');
       const col=u<0?'#dcebf6':'#9cb5da';
       path(c,[[u*3,t-3],[dx-3,dy-6],[dx,dy-3],[dx+2.7,dy-5]],col);
       for(let m=0;m<5;m++)point(c,dx+rng()*5-2.5,dy-3-rng()*4,rng()*.9+.3,'#eef5ffc5')
     }
   }
   c.restore()
 }
 function lantern(c,x,y,h,lit){
   c.save();c.translate(x,y);
   light(c,0,0,25,honey,.84,8);light(c,0,0,13,ice,.61,3);
   rect(c,-1.2,-h,2.4,h,grad(c,-1.2,0,1.2,0,['#251935','#997053','#211827']));
   rect(c,-2.13,-6,4.26,6,'#292338');oval(c,0,-.3,4,1.4,'#342d3f');
   path(c,[[-2.7,-h+.15],[-4.7,-h-10],[4.7,-h-10],[2.7,-h+.15]],'#33202d');
   path(c,[[-2.05,-h-1],[-3.55,-h-9],[3.55,-h-9],[2.05,-h-1]],grad(c,0,-h,0,-h-9,['#ee6b12','#fffce2','#ffad3d']));
   path(c,[[-5.7,-h-10],[0,-h-15],[5.7,-h-10]],'#412938');
   path(c,[[-5,-h-11],[0,-h-15],[4.6,-h-11]],'#deebff');
   point(c,0,-h-15,1.21,'#dfaa5d');
   light(c,0,-h-5,27,'#ff9333',.65);light(c,0,-h-5,9,'#ffd784',.88);
   c.restore();lit.push([x,y-h-5,8])
 }
 function village(c,s,front,rng,lit,smoke){
   if(!front){
     light(c,0,866,354,'#7ba9ed',.7,69);
     light(c,0,844,330,s.tint,.27,140);
     for(let i=0;i<50;i++){
       const u=2*rng()-1,y=861+u*u*14;
       const x=u*276,w=16+19*rng(),h=14+13*rng();
       oval(c,x,y,w,h,grad(c,0,y-h,0,y+h,['#e7f2ff','#7183b5','#293052']))
     }
     for(const [x,h] of [[-264,72],[-236,112],[-174,94],[171,73],[212,79],[258,105],[282,69]])pine(c,x,864,h,rng);
     return
   }
   // The snow bed slopes away behind the tree, with a central path of light.
   light(c,0,891,353,'#acccff',.61,55);
   light(c,0,919,324,'#91baff',.39,23);
   const floor=grad(c,0,866,0,928,['#69719c','#b4c0e0','#afb6db','#56699b','#17234d']);
   oval(c,0,887,290,35,floor);
   for(let i=0;i<120;i++){
     const angle=rng()*TAU,r=pow(rng(),.49),x=cos(angle)*r*275,y=889+sin(angle)*r*30;
     oval(c,x,y,3+21*rng(),1.3+3*rng(),'#f3f5ff25')
   }
   for(let i=-1;i<=1;i+=2)light(c,i*138,893,105,'#ffe5c0',.46,26);
   const houses=[[-193,871,54,48,41,41,-.52,'#b5654e'],[199,876,59,48,40,42,.44,'#794343'],
     [115,893,43,31,29,29,-.61,'#90464a'],
     [-26,896,46,33,28,28,-.39,'#634544']];
   for(const args of houses)chalet(c,...args,rng,lit,smoke);
   clockHouse(c,-104,887,.44,rng,lit);
   for(const [x,y,h] of [[-263,884,60],[-238,890,39],[-144,892,61],[-73,901,44],[13,906,36],[73,898,64],[150,894,47],[242,891,63],[265,885,43]]){
     pine(c,x,y,h,rng)
   }
   for(const [x,y,h] of [[-208,895,31],[-66,910,28],[34,913,34],[153,910,34],[271,890,27]])lantern(c,x,y,h,lit);
   for(let i=0;i<80;i++){
     const a=rng()*PI,x=276*cos(a),y=884+32*sin(a);
     oval(c,x,y,5+12*rng(),1+4*rng(),grad(c,0,y-4,0,y+4,['#dae5ff','#97aed7','#446199']))
   }
   for(let i=0;i<900;i++){
     const a=rng()*PI,r=pow(rng(),.5);
     point(c,280*r*cos(a),885+r*37*sin(a),rng()*.71+.14,'#ffffffe0')
   }
 }
 function build(s,front){
   const key=s.base+'-'+s.tint+'-'+front;
   if(cache.has(key))return cache.get(key);
   const image=buf(width*2,height*2),c=image.getContext('2d'),lit=[],smoke=[];
   const rng=random(front?5192:898);c.scale(2,2);c.translate(-left,-top);
   if(s.base==='village')village(c,s,front,rng,lit,smoke);
   else presents(c,s,front,lit);
   if(cache.size>=8)cache.delete(cache.keys().next().value);
   const layer={image,lit,smoke};cache.set(key,layer);return layer
 }
 function drawTreeBase(c,t,s,front,small=false){
   if(!['gifts','village'].includes(s.base)||c.globalAlpha<.002)return;
   const {image,lit,smoke}=build(s,front);
   c.save();c.drawImage(image,left,top,width,height);
   c.globalCompositeOperation='lighter';
   const spark=(s.spark??78)*.01;
   for(let j=0;j<lit.length;j++){
     const [x,y,r]=lit[j],v=(.5+.5*cos(j*7.5+t*(1.7+.57*(j%3))))**5;
     if(s.base==='village')light(c,x,y,r*2.4,honey,.16+.29*spark*v);
     if(v>.04)flare(c,x,y,r*(1+.38*v),honey,v*spark)
   }
   if(!small){
     for(const [x,y] of smoke){
       for(let i=0;i<16;i++){
         const u=(i/16+t*.28+x*.008+4)%1;
         const drift=u*(16+5*cos(x+7*u-t*2));
         light(c,x+drift,y-36*u,3+11*u,'#ffedf2',.093*(1-u))
       }
     }
     if(front)for(let j=0;j<64;j++){
       const p=starSet[40+j],u=(p.y+t*(.12+.15*p.s))%1;
       const x=(p.x-.5)*584+9*sin(t+p.a),y=916-u*(45+62*p.v);
       const f=sin(u*PI)**2*spark;
       if(j%7===0)flare(c,x,y,2+2*p.s,'#ffe3ae',f);
       else light(c,x,y,1+2.8*p.s,ice,f)
     }
   }
   c.restore()
 }

 // The opening uses the same projected faces and satin as the smaller
 // parcels. Keep the rim intact when the lid swings clear of the box.
 drawTreeBase.openGift=(c,t,paper,glow,magic)=>{
   const u=ease(t,.55,1.09),spark=ease(t,.55,.84)*(1-ease(t,1.07,1.84));
   const yaw=-.45+.085*sin(3*t-.78),w=134,d=110,band=24;
   const body=solid(c,0,64,w,d,yaw),lid=solid(c,0,64,w+6,d+6,yaw);
   const ribbon=mix(paper,'#ffedc6',.73),trim=mix(ribbon,ice,.58);
   const silk=(x,y,w,h,dim)=>wrapSilk(c,ribbon,x,y,w,h,dim);
   light(c,0,14,195,glow,.17+.12*magic,164);
   light(c,0,86,154,glow,.52,18);
   light(c,0,86,98,trim,.51,3.3);
   body.walls((span,side)=>{
     const p=-span/2,col=v=>tone(paper,v-(side?.29:0));
     rect(c,p-.23,-93,span+.46,93,grad(c,p,-70,-p,3,[col(-.09),col(.19),col(-.03),col(-.29)]));
     rect(c,p,-93,span,93,grad(c,0,-93,0,0,[rgba(dark,.64-.52*u),rgba(dark,.04),rgba(dark,.19)]));
     // Small foil stars in the wrapping paper.
     for(let j=0;j<5;j++)for(let i=-3;i<=3;i++){
       const x=17*i+j%2*8.5,y=-12-15*j;
       if(abs(x)<17||abs(x)>span*.5-4)continue;
       if((j+i)%2)point(c,x,y,.78,rgba(trim,.7));
       else flare(c,x,y,2.1,trim,.47)
     }
     rect(c,p,-93,1,93,rgba(trim,.47));
     rect(c,p,-3,span,.68,rgba(trim,.68));
     rect(c,-band/2-1,-93,band+2,93,rgba(dark,.27));
     silk(-band/2,-93,band,93,side?.16:0)
   });
   body.lid(93,()=>{
     rect(c,-w/2,-d/2,w,d,tone(paper,.46));
     rect(c,3-w/2,3-d/2,w-6,d-6,grad(c,0,-d/2,0,d/2,[tone(paper,-.76),tone(paper,-.43),tone(paper,-.12)]));
     path(c,[[-64,-52],[-64,52],[64,52],[58,25],[-58,25],[-58,-28]],rgba(dark,.38));
     path(c,[[64,-52],[58,-28],[58,26],[64,52]],rgba(dark,.56))
   });
   if(u>0){
     c.save();c.globalCompositeOperation='lighter';
     light(c,0,-30,90,glow,.22*u+.42*spark,25);
     light(c,0,-30,66,ice,.54*spark,10);
     if(spark>0){
       c.globalAlpha*=spark;
       for(let i=0;i<103;i++){
         const p=starSet[201+i],q=clamp((t-.57-p.v*.43)*1.52);
         const x=cos(p.a)*(21+q*91)*p.x,y=-28-q*(84+75*p.k)+q*q*38;
         light(c,x,y,.7+2.7*p.s,trim,sin(PI*q))
       }
       light(c,0,-33,28,glow,.68,52);
       flare(c,0,-32,10,trim,.83)
     }
     c.restore()
   }
   if(t<1.39){
     c.save();c.globalAlpha*=1-ease(t,1.02,1.39);
     c.translate(-73*u,-30-94*u);c.rotate(-.6*u);c.translate(0,30);
     lid.walls((span,side)=>{
       const p=-span/2,col=v=>tone(paper,v-(side?.28:0));
       rect(c,p-.2,-107,span+.4,22,grad(c,p,0,-p,0,[col(.06),col(.32),col(-.11)]));
       rect(c,p,-107,span,1,rgba(trim,.89));rect(c,p,-87,span,.95,trim);
       silk(-band/2,-107,band,22,side?.17:0)
     });
     lid.lid(107,()=>{
       rect(c,-70,-58,140,116,grad(c,-66,-58,68,48,[tone(paper,.52),paper,tone(paper,.44)]));
       silk(-band/2,-58,band,116);c.rotate(PI/2);silk(-band/2,-70,band,140,.04)
     });
     light(c,0,-43,86,dark,.83,21);
     c.translate(0,-43);c.rotate(-yaw*.31);
     c.drawImage(enamelSprite('bow',ribbon),-69,-46,138,94);
     flare(c,-42,-61,6.8,trim,.48+.42*sin(t*5));
     c.restore()
   }
   const edge=body.project(w/2,d/2,-85);
   flare(c,...edge,7,trim,(1-u)*(.28+.61*sin(t*3)**2))
 };
 drawTreeBase.boxes=outerGifts.concat(parcels);
 drawTreeBase.fly=(c,s,i,angle)=>{
   const [,,w,d,h,yaw,p]=drawTreeBase.boxes[i];
   parcel(c,0,h/2,w,d,h,yaw+angle,palettes(s)[p],p,[])
 };
 return drawTreeBase
})();

