// Die-cast edges and coloured enamel. Render each finish once at 3x resolution.
const reliefSprite=(()=>{
 const cache=new Map();
 return function reliefSprite(id,color,top=false){
  const key=(top?'top-':'')+id+color;
  if(cache.has(key))return cache.get(key);
  const tile=buf(300,300),c=tile.getContext('2d');
  c.scale(3,3);c.lineJoin='round';c.lineCap='round';
  const path=p=>typeof p==='string'?new Path2D(p):p;
  const paint=(p,fill,line,w=1)=>{
   p=path(p);
   if(fill){c.fillStyle=fill;c.fill(p,'evenodd')}
   if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
  };
  const poly=pts=>{
   const p=new Path2D();p.moveTo(...pts[0]);
   for(let i=1;i<pts.length;i++)p.lineTo(...pts[i]);p.closePath();return p
  };
  const disk=(x,y,r)=>{let p=new Path2D();p.arc(x,y,r,0,TAU);return p};
  const stops=(g,a)=>{a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g};
  const grad=(x,y,u,v,...a)=>stops(c.createLinearGradient(x,y,u,v),a);
  const shine=(x,y,r,...a)=>stops(c.createRadialGradient(x,y,0,x,y,r),a);
  const shade=(f,h=color)=>mix(h,f<0?'#170d1e':'#fffdf3',abs(f));
  const gold=['#78431c','#f7bf58','#fffcdc','#d28b35','#78401f','#f1c36d','#fff4c1','#98522d'];
  const bronze='#723e20',cream='#fff4d0';
  const rim=grad(18,12,90,84,...gold);
  const face=grad(19,13,68,81,shade(.57),shade(.15),color,shade(-.23),shade(-.52),shade(-.1));
  const side=grad(3,73,97,45,'#3f1a20','#c98a43','#693524','#451f1a','#eaa74b','#803924');
  function cast(p,fill=face,width=2.9){
   p=path(p);
   c.save();c.translate(1.2,2.05);paint(p,side,side,width+.45);c.restore();
   paint(p,fill,bronze,width+.48);
   paint(p,null,rim,width);paint(p,null,'#fffad693',.47)
  }
  function bevel(p,fill=face,w=2.8){
   cast(p,fill,w);
   c.save();c.clip(path(p),'evenodd');
   paint(p,null,'#29112536',w+3.2);paint(p,null,rim,w);
   c.restore()
  }
  function stud(x,y,r,h='#ffbc4b'){
   const g=shine(x-r*.34,y-r*.47,r*1.7,'#fffff1',shade(.24,h),h,shade(-.57,h),shade(.35,h));
   paint(disk(x,y,r),g,bronze,r*.13);
   paint(disk(x-r*.28,y-r*.44,r*.15),'#fffdeb')
  }
  function wire(p,w=2.6){
   p=path(p);paint(p,null,bronze,w+1.2);paint(p,null,rim,w);
   c.save();c.translate(-.32,-.54);paint(p,null,'#fffadaac',w*.25);c.restore()
  }
  function hook(x,y,length=8){
   wire(disk(x,y,3.6),1.45);
   wire(poly([[x,y+3],[x,y+length]]),2)
  }
  function facetedStar(x,y,r){
   const v=Array.from({length:10},(_,i)=>[x+r*(i%2?.438:1)*sin(i*PI/5),y-r*(i%2?.438:1)*cos(i*PI/5)]);
   const p=poly(v),h=[.66,-.24,.17,-.47,-.18,-.59,.24,-.12,.57,.04];
   cast(p,color,r*.072);
   for(let i=0;i<10;i++){
    const b=v[(i+1)%10],a=v[i],f=h[i];
    const g=grad(x,y,(a[0]+b[0])/2,(a[1]+b[1])/2,shade(f*.6+.18),shade(f),shade(f*.75-.08));
    paint(poly([[x,y],a,b]),g,g,.48);
    if(i%2===0)paint(poly([[x,y],a,[x+r*.05*cos(i*PI/5),y+r*.05*sin(i*PI/5)]]),'#fffbcd87')
   }
   paint(p,null,rim,r*.055)
  }
  function bow(x,y,f=1){
   c.save();c.translate(x,y);c.scale(f,f);
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    const curve='M0 0 C5 -21 27 -27 25 -12 Q24 -3 0 0Z';
    paint(curve,grad(9,-19,21,-3,'#7c3d20','#ffdf89','#fff6cf','#d49238','#6e391a'),bronze,1.4);
    paint('M4 -2 Q21 -18 23 -13 Q22 -6 4 -2',grad(4,-5,21,-13,'#683119','#d69647','#71311c'));
    paint(curve,null,rim,.9);c.restore()
   }
   stud(0,-2,5.15);c.restore()
  }
  const base='M'+glassPaths[id].split('M')[1];
  if(id===1){
   if(!top)hook(50,5.7);
   facetedStar(50,53,45)
  }else if(id===3){
   // The curved peppermint stripes share the cane's outer contour.
   hook(68,6.5);
   const cane=path(base);
   cast(cane,grad(38,30,55,66,shade(.14),color,shade(-.07)),1.76);
   c.save();c.clip(cane);
   const ivory=grad(9,21,68,81,'#fffefc','#fff7e8','#fff1df','#fffcec');
   for(const p of [
    'M15 65 Q27 69 32 83 L39 75 Q32 61 20 57Z',
    'M25 46 Q37 50 42 64 L49 56 Q42 42 30 38Z',
    'M36 27 Q48 31 53 45 L60 37 Q53 23 41 19Z',
    'M48 9 Q61 13 64 28 L72 24 Q71 13 62 4Z',
    'M91 11 Q80 14 72 23 L76 29 Q84 24 94 25Z',
    'M67 33 Q76 42 89 38 L87 47 Q76 49 65 40Z'
   ])paint(p,ivory,'#d0995c',.52);
   // The transverse gradient follows the shaft, then fades into the curved tip.
   const edge=grad(32.1,60,46.6,67.6,'#2a082652','#fff2bb21','#ffffff67','#ffffff05','#2f13182b','#2007228b','#ffeb8c32');
   paint('M6 88L47 21L67 32L30 102Z',edge);
   paint('M41 17L54 25Q71 7 75 36L88 48L92 6L51 6Z',
    shine(70,26,21,'#31081c70','#411a3266','#fffce600','#fffee28a','#541e2615'));
   paint(cane,null,'#42112343',3);
   paint('M23 74L54 18Q63 6 75 14',null,'#fffae582',2.35);
   paint('M21 78L25 70M44 36L52 22Q59 11 67 12',null,'#fffef1eb',1);
   c.restore();paint(cane,null,rim,1.4)
  }else if(id===5){
   hook(42,7);
   bevel(base,shine(25,23,70,shade(.63),color,shade(-.45),shade(.23)));
   paint('M19 56Q12 29 40 17',null,'#fffddd8a',2.1);
   paint('M68 19L71 35 84 39 71 43 68 58 64 43 52 39 64 35Z',rim,bronze,.85);
   stud(68,39,4.5)
  }else if(id===6){
   hook(65,6);
   cast('M8 86Q18 49 54 28L64 42Q31 55 8 86Z',face,1.7);
   cast('M27 90Q38 55 64 32L69 42Q41 65 27 90Z',rim,1.5);
   cast('M45 82Q53 56 68 39L73 48Q59 59 45 82Z',face,1.5);
   paint('M14 75Q30 48 56 35',null,'#fff5cc92',1.3);
   facetedStar(63,36,27.7)
  }else if(id===7){
   hook(50,6.6);
   // Each crystal arm has a ridge that divides the lit and shaded planes.
   for(let i=0;i<6;i++){
    c.save();c.translate(50,50);c.rotate(i*PI/3);
    const bright=cos(i*PI/3-.6);
    const gild=grad(-10,-42,7,-11,'#ffedbd','#dfa25f','#ffe6a9','#99521f','#ecb94f');
    for(let j of [-1,1]){
     for(let [x,y,d] of [[13,-34,22],[8.2,-19,12]]){
      const p=poly([[0,-d+4],[j*x,y],[j*(x-6),y+1],[0,-d-5]]);
      paint(p,shade(.34+.29*bright*j),gild,1.42);
      paint(poly([[0,-d],[j*x,y],[0,-d-4]]),'#fff7dda1')
     }
    }
    const spike=poly([[0,-43],[4,-25],[2,0],[-2,0],[-4,-25]]);
    paint(spike,shade(.34+.51*bright),bronze,2.25);
    paint(poly([[0,-43],[4,-25],[2,0],[0,0]]),shade(.18-.55*bright));
    paint(spike,null,gild,1.55);
    paint('M0 -43V0',null,'#fff4ccbc',.85);
    c.restore()
   }
   stud(50,50,8.6);stud(50,50,6.5,color)
  }else if(id===8){
   hook(50,6);
   cast('M43 80V93H57V80Z',rim);
   cast(base,shade(-.54),2);
   for(const [y,r,h] of [[87,39,54],[67,32,39],[46,25,34]]){
    const tip=y-h;
    const slope=poly([[50,tip],[50+r,y-4],[50,y],[50-r,y-4]]);
    paint(slope,grad(50-r,y,50+r,y,shade(.55),color,shade(-.42)),rim,1.48);
    paint(poly([[50,tip],[50-r,y-4],[50,y]]),'#fffcf227');
    wire('M'+(52-r)+' '+(y-5)+' Q50 '+(y+4)+' '+(48+r)+' '+(y-5),1.55)
   }
   for(const [x,y] of [[39,34],[57,50],[32,56],[24,75],[52,72],[69,78]])stud(x,y,2.57);
   stud(50,13,4.3)
  }else if(id===9){
   hook(50,18,15);
   cast('M16 44H84V88H16Z',grad(16,49,82,76,shade(.32),color,shade(-.22),shade(-.51)));
   paint('M17 49H83V59H17Z',grad(0,50,0,59,'#190a21ad','#190a2100'));
   cast(base,grad(12,36,87,42,shade(.39),color,shade(-.29)));
   paint('M43 36H57V89H43Z',grad(43,0,57,0,...gold.slice(1,7)),bronze,1.07);
   paint('M43 50H57V54H43Z','#4f1e2482');
   bow(50,37,1.22)
  }else if(id===10){
   hook(75,7);
   const sock='M44 28V53C4 51 4 88 28 88H61Q83 87 81 68V28Z';
   bevel(sock,grad(42,61,78,71,shade(.34),color,shade(-.36),shade(-.54)));
   const trim=grad(41,9,88,36,'#fffdf2','#fbecc9','#c69b7e','#fffbd9');
   cast(base,trim,2);
   paint('M18 59Q36 61 35 88H25Q6 86 13 69Z',trim,rim,1.5);
   paint('M81 67Q68 68 62 88Q81 85 81 67Z',trim,rim,1.5);
   stud(60,45,5);wire('M47 18L81 18',1.1)
  }else if(id===11){
   if(!top)hook(50,18,20);
   bevel(base,shine(32,24,57,shade(.68),shade(.09),color,shade(-.42),shade(-.69),shade(-.22)));
   paint('M19 45 Q13 24 34 21Q16 15 19 45 M60 26 Q73 11 82 32 Q72 23 60 26','#fffaed9e');
   paint('M30 58Q33 62 42 67 M58 71Q81 54 84 40',null,'#fff1af76',1.55);
   stud(24,28,1.7,'#fff6dc')
  }else if(id===12){
   hook(50,17,26);
   wire('M50 49Q51 28 38 20M50 49Q50 28 62 20',1.9);
   for(let sign of [-1,1]){
    c.save();c.translate(50,0);c.scale(sign,1);
    cast('M1 50C42 -12 47 45 23 53C45 74 7 97 1 50Z',
      grad(0,55,39,43,shade(-.54),color,shade(.22),shade(-.32)),2.2);
    paint('M1 52Q29 48 29 29Q8 48 1 52 M2 55Q21 80 23 61Q22 55 2 55',face,rim,1.6);
    stud(25,41,3.5,color);stud(21,65,3,color);
    c.restore()
   }
   cast('M47 44Q50 40 53 44Q55 67 50 71Q45 65 47 44',rim,1);
   stud(50,41,4.2)
  }else if(id===13){
   hook(49,6);
   wire('M28 64L9 42 M19 54L8 54 M73 64L91 43 M81 54L92 54',2.65);
   const pearl=(x,y,r)=>shine(x-r*.38,y-r*.48,r*1.65,'#fffdf8','#ececf0','#b7bac9','#646580','#e1d7cf');
   cast(disk(50,66,24),pearl(50,66,24),2.25);cast(disk(50,31,18),pearl(50,31,18),1.75);
   cast('M31 44Q49 52 68 44L70 52Q51 61 30 52Z M62 55L67 75L56 78L55 55Z',face,1.7);
   cast('M29 26Q30 6 50 8Q70 6 71 26Z',face,1.7);
   wire('M28 26H72',3.2);
   for(let [x,y] of [[43,32],[57,32],[47,64],[47,75]])stud(x,y,2.4,'#33212c');
   paint('M48 34L61 38L48 39Z','#ee9132','#b65f22',.94)
  }else if(id===14){
   hook(50,19);
   bevel(base,grad(10,24,89,70,shade(.22),color,shade(-.48),shade(-.21)));
   paint('M10 76L50 40L90 76Z',grad(25,56,81,86,shade(.18),shade(-.12),shade(-.4)),rim,1.7);
   paint('M10 32L50 62L90 32V25H10Z','#33142a63');
   cast('M9 23H91L50 56Z',grad(10,19,83,54,shade(.49),color,shade(-.27)),2.25);
   stud(50,53,9.6);stud(50,53,7.5,color);
   paint('M50 58Q39 51 46 49Q49 48 50 51Q51 48 54 49Q61 51 50 58',cream)
  }else if(id===15){
   hook(50,7);
   const ring=new Path2D();ring.addPath(disk(50,50,38));ring.addPath(disk(50,50,24));
   cast(ring,stops(c.createRadialGradient(50,50,23,50,50,39),[
    shade(-.45),color,shade(.27),shade(-.13),shade(-.43),shade(.03)]),2.35);
   for(let i=0;i<18;i++){
    c.save();c.translate(50,50);c.rotate(i*TAU/18);
    wire('M-4 -24Q3 -31 2 -37',1.3);
    if(i%2===0)stud(-5,-30,3.5);
    c.restore()
   }
   paint('M48 81L40 94L50 91L60 94L52 81Z',rim,bronze,.95);
   bow(50,86,.81)
  }
  if(cache.size>=48)cache.delete(cache.keys().next().value);
  cache.set(key,tile);return tile
 }
})();

