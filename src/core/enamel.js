// Small, reusable ornament textures. All geometry uses 100 units per side.
const enamelCache=new Map();
function enamelSprite(shape,color){
 const key=shape+color;
 if(enamelCache.has(key))return enamelCache.get(key);
 const n=300,out=buf(n,n),c=out.getContext('2d'),seed=random(603);
 c.scale(n/100,n/100);
 const tone=k=>mix(color,k>0?'#fff4e6':'#160813',abs(k));
 function stops(g,ramp){
  for(const [at,v] of ramp)g.addColorStop(at,typeof v==='number'?tone(v):v);
  return g
 }
 function grad(x1,y1,x2,y2,ramp){return stops(c.createLinearGradient(x1,y1,x2,y2),ramp)}
 function path(d,fill,line,width=.3){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
 }
 function oval(x,y,r,ry,fill,line,width=.35,angle=0){
  c.beginPath();c.ellipse(x,y,r,ry,angle,0,TAU);
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
 }
 function metal(a,b){
  return grad(a,0,b,0,[[0,'#664123'],[.09,'#d99c49'],[.24,'#fff1b9'],[.31,'#fffcda'],[.49,'#d29747'],[.67,'#8a5528'],[.8,'#63391e'],[.94,'#f6c676'],[1,'#a4652a']])
 }
 function hook(y){
  oval(50,y,4.25,5.1,null,'#553521',2.1);
  oval(50,y-.25,4.26,5.1,null,metal(45,55),1.57);
  path('M46.3 '+(y-2)+'q1-4 5.1-2.9',null,'#fff8dd',.7)
 }
 function ball(){
  // The environment and the satin reflectance are independent of the pigment.
  // Bake them once, including subpixel coverage at the silhouette.
  const rgb=HEX(color),pixels=c.createImageData(n,n),p=pixels.data;
  let map=enamelSprite.sphere;
  if(!map){
   map=enamelSprite.sphere=new Float32Array(n*n*5);
   const radius=n*.39,sq=x=>x*x,soft=distance=>distance>=12?0:sq(sq(sq(sq(1-distance*.0625))));
   for(let row=0;row<n;row++)for(let col=0;col<n;col++){
    const x=((col+.5)-n*.5)/radius,y=(row+.5-n*.55)/radius,r2=x*x+y*y,j=(row*n+col)*5;
    if(r2>1.01)continue;
    const z=sqrt(max(0,1-r2)),u=2*x*z,v=2*y*z;
    const rim=1-z,key=clamp(.725*z-.48*x-.49*y);
    const d=x*.84-y*.54,o=x*.54+y*.84;
    const jitter=seed()-.5,grain=seed()-.5;
    // Broad warm key light, a narrow reflection of the room and a cooler edge light.
    const panel=soft(sq(sq((d+.047)/.189))+sq(sq((o+.546)/.076)));
    const keySpot=soft(sq((d+.08)/.215)+sq((o+.53)/.138));
    const edge=soft(sq((x+.2*y-.851)/.044)+sq((y+.28)/.44));
    const side=soft(sq((x+.22*y-.80)/.129)+sq((y+.26)/.46));
    const frost=soft(sq((sqrt(r2)-.964)/.025));
    const lower=y>.68?soft(sq((v-.675)/.15)):0;
    const horizon=v+.33*x*x+.036*sin(27*u+.2)+.054*cos(12*u);
    const grove=1-ease(horizon,-.14,.26);
    const seam=soft(sq(x/.10)+sq((y+.96)/.078));
    const a=.335+.565*key+.12*grove+.29*rim+.17*lower-.33*seam+.06*grain;
    const k=panel*119+keySpot*95+29*sq(sq(sq(key)*key)*key)+26*sq(sq(rim))+14*frost+grain*8+jitter*6;
    const b=side*47+edge*55,cool=24*rim*rim*(1-grove);
    map[j]=a;map[j+1]=k+b*.95+lower*17;
    map[j+2]=k*.957+b+cool*.73+lower*10;
    map[j+3]=k*.90+b*1.09+cool;
    map[j+4]=255*clamp(.5+radius*(1-sqrt(r2)))
   }
  }
  for(let i=0,j=0;i<p.length;i+=4,j+=5){
   if(!map[j+4])continue;
   const f=map[j];
   p[i]=f*rgb[0]+map[j+1];p[i+1]=f*rgb[1]+map[j+2];p[i+2]=f*rgb[2]+map[j+3];p[i+3]=map[j+4]
  }
  c.putImageData(pixels,0,0);
  // Pinprick reflections of nearby fairy lights.
  for(const [x,y,r,bright] of [[20,48,.76,.68],[22.8,43,1.2,.76],[26.5,39,.54,.5],[61.5,33,1.15,.7],[67,35,.64,.61],[72.5,39,.88,.48],[76.5,44,.64,.8],[67,74,1.1,.44],[72,71,.69,.35],[32,73,.73,.48],[28,70,.4,.3]]){
   const g=stops(c.createRadialGradient(x,y,0,x,y,r*4),[[0,rgba('#fffdf3',bright)],[.2,rgba('#ffe2a4',bright*.8)],[.5,rgba('#f8bb73',bright*.23)],[1,'#f6a35200']]);
   oval(x,y,r*4,r*4,g)
  }
  // Spun brass crown with fluting and a scalloped lower edge.
  hook(7.6);
  oval(50,17.6,9,2.32,'#36140875');
  path('M42 11.3Q50 8.5 58 11.3L58.5 17.7Q50 20.2 41.5 17.7Z',metal(41.5,58.5),'#80511f',.3);
  for(let i=-4;i<=4;i++){
   const x=50+i*1.84,y=12.05-.058*i*i;
   oval(x,y+3.4,.95,3.3,metal(x-1,x+1),null,0,-i*.025)
  }
  oval(50,11.15,8.2,1.59,metal(42,58),'#ffe29b',.48);
  oval(50,10.87,4.25,.8,'#8c5329')
 }
 function bell(){
  hook(9);
  oval(50,15.4,9,3.3,metal(41,59),'#e7b464');
  const body='M12 76C14 70 25 66 25.5 43C26.3 3 73.7 3 74.5 43C75 66 86 70 88 76C89 82 10 82 12 76Z';
  const finish=grad(18,0,82,0,[[0,-.56],[.10,-.15],[.17,.39],[.28,.05],[.31,.14],[.38,.62],[.42,.48],[.51,.02],[.63,-.33],[.74,-.67],[.825,-.4],[.9,.25],[.96,-.11],[1,-.61]]);
  path(body,finish);
  c.save();c.clip(new Path2D(body));
  const crown=stops(c.createRadialGradient(39,24,0,49,42,29),[[0,'#fffde8'],[.21,tone(.48)],[.59,rgba(tone(-.08),.83)],[.84,rgba(tone(-.43),.22)],[1,rgba(color,0)]]);
  c.fillStyle=crown;c.fillRect(18,13,64,61);
  const v=grad(0,36,0,78,[[0,'#18080100'],[.48,'#40160550'],[.61,'#35110321'],[.85,'#ffd39440'],[.97,'#170b04a6']]);
  c.fillStyle=v;c.fillRect(12,26,77,56);
  path('M36 39Q37 26 46 21Q41 33 42 48Q42 61 37 70L28 71Q34 63 36 39',grad(32,60,46,61,[[0,'#fffbe400'],[.46,'#fffbe46b'],[.74,'#fff8db14'],[1,'#fff8db00']]));
  path('M72 29C68 37 69 57 79 67',null,'#fff7dc41',1.8);
  path('M22 53Q50 49 78 53M18 64Q50 58 82 64M16 67Q50 61 84 67',null,'#4f220b95',1.3);
  path('M22 52.4Q50 48.4 78 52.4M18 63.4Q50 57.4 82 63.4M16 66.4Q50 60.4 84 66.4',null,'#fff2bac4',.7);
  for(let i=-4;i<=4;i++){
   c.save();c.translate(50+27*sin(i*.316),55.8+2.2*(1-cos(i*.316)));c.scale(cos(i*.316),1);
   path('M0 -3Q0 -.3 2.8 0Q0 0 0 3Q0 .25 -2.8 0Q0 0 0 -3','#ffedbcba','#6738116e',.33);c.restore()
  }
  c.restore();
  oval(50,78,39.1,9.8,metal(11,89));
  oval(50,78.7,37.8,8.1,grad(14,0,87,0,[[0,-.3],[.39,-.94],[.54,-.95],[.92,-.55],[1,-.72]]),'#fff6cda3',.9);
  oval(50,84.4,8.8,9.4,stops(c.createRadialGradient(46,83,0,50,84,10),[[0,'#ffefb0'],[.28,'#d89935'],[.76,'#693618'],[1,'#e8a953']]));
  path('M11 77C11 68 88 68 89 77Q87 73 50 74Q14 74 11 77',metal(11,89));
  path('M34 32Q37 24 42 24',null,'#fffcefce',1.6)
 }
 function bow(){
  // Two overlapping loops. Keep the grain and tiny edge piping inside the fabric.
  for(const side of [-1,1]){
   c.save();c.translate(50,0);c.scale(side,1);if(side>0)c.rotate(-.054);
   const tail='M2 42C22 45 12 68 39 75L27 78 27 91C5 84 11 59 -1 50Z';
   const ribbon=grad(5,65,35,52,[[0,-.71],[.18,-.32],[.33,.33],[.47,.09],[.58,-.22],[.84,.31],[1,-.49]]);
   path(tail,ribbon);
   c.save();c.clip(new Path2D(tail));
   path('M-3 46C19 58 12 83 32 88L15 96Z',grad(12,59,20,88,[[0,-.24],[.35,-.72],[.73,.23],[1,-.43]]));
   path('M0 45C26 45 6 64 46 74L39 79C9 67 20 49 0 45',grad(10,51,18,73,[[0,-.64],[.7,.16],[1,-.37]]));
   c.fillStyle=grad(0,40,0,72,[[0,'#110308db'],[.38,'#10030aaa'],[1,'#19001000']]);c.fillRect(0,40,43,32);
   c.restore();
   path('M3 43C21 46 12 68 36 75M26 89C6 82 12 59 1 50',null,'#ffe4a58d',.42);
   c.restore()
  }
  for(const side of [-1,1]){
   c.save();c.translate(50,0);c.scale(side,1);if(side<0)c.rotate(-.042);
   // Bow's interior turns behind the satin face.
   path('M3 42C8 40 25 25 39 34C57 44 38 70 4 47Z',grad(9,45,43,42,[[0,-.25],[.35,-.67],[.66,-.83],[.85,-.55],[1,.27]]));
   path('M5 44C21 46 39 59 44.2 40C43.4 57 33 64 4 47Z',grad(4,44,42,53,[[0,-.6],[.51,.07],[.74,.45],[1,-.41]]),'#ffde995b',.4);
   const loop='M2 38C16 26 36 7 41 20C43 25 45 38 44.5 43C42 33 35 36 26 40C19 43 14 48 3 48Z';
   const face=grad(3,33,45,24,[[0,-.69],[.17,-.24],[.36,.01],[.59,.16],[.71,side>0?.34:.51],[.82,.12],[.93,-.06],[1,-.52]]);
   path(loop,face);
   c.save();c.clip(new Path2D(loop));
   path('M0 45C8 42 14 31 32 25C11 34 12 42 0 48Z',grad(3,44,28,30,[[0,'#1a030bbb'],[1,'#19000000']]));
   path('M0 44Q21 34 32 34C15 38 19 44 0 51Z',grad(5,43,32,35,[[0,-.66],[.4,.13],[1,rgba(color,0)]]));
   path('M0 38C9 35 20 27 33 21Q12 34 0 46Z',grad(4,38,22,30,[[0,-.65],[.36,-.26],[1,rgba(color,0)]]));
   path('M8 44C22 38 40 20 46 40L44 52 9 49Z',grad(23,32,25,45,[[0,'#21040e00'],[.52,'#23040dc3'],[1,'#30051128']]));
   c.restore();
   path('M4 38C19 26 36 8 40.5 21M4 47C21 47 39 24 44 42',null,'#ffda918b',.45);
   c.restore()
  }
  path('M43 36C44 33 54 31 57 35C60 40 56 50 58 51C54 54 46 55 42 51Q45 44 43 36Z',grad(43,33,53,53,[[0,-.38],[.19,.33],[.38,.09],[.59,-.06],[.84,-.54],[1,-.22]]));
  path('M44 37C45 40 47 39 45 52M56 34C59 41 54 48 57 51',null,'#ffefbe67',.62)
 }
 if(shape==='ball')ball();else if(shape==='bow')bow();else bell();
 if(enamelCache.size>=48)enamelCache.delete(enamelCache.keys().next().value);
 enamelCache.set(key,out);return out
}

