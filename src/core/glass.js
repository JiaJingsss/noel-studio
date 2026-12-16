// Local vector glasswork. All outlines are independent of the uploaded photographs.
const glassPaths=[
'M44 42Q14 5 9 34T44 50Q32 58 17 77L30 76L33 86Q45 69 50 52Q54 70 69 85L71 75L85 77Q63 58 56 49Q96 67 91 32T56 41ZM44 43Q50 34 56 43V52Q51 59 44 52Z M16 37Q19 49 42 46M59 46Q80 46 84 37',
'M50 7L61 37 94 39 68 59 77 90 50 71 23 90 32 59 6 39 39 37ZM50 7V51L94 39M50 51L77 90M50 51L23 90M50 51L6 39',
'M43 22V16H57V22M50 16C29 2 72 2 50 16M50 22A34 34 0 1 0 50.1 22ZM25 51Q28 35 42 33M58 82Q71 79 75 66M50 36V76M33 46L67 66M33 66L67 46M45 42L50 47 55 42M45 70L50 65 55 70',
'M20 83L53 20C68 -2 98 20 78 44Q73 50 67 44T68 32C74 25 66 22 62 30L31 91Q20 96 20 83ZM30 64L41 77M40 45L51 57M49 28L59 40',
'M42 20Q38 5 50 6T58 20M17 71Q27 59 28 42C29 11 71 11 72 42Q73 60 83 71L86 78H14ZM40 79Q50 99 60 79M37 44Q37 35 46 32M22 68H78',
'M68 12C17 9 14 75 77 75C45 112 -4 68 14 33Q31 2 68 12ZM68 19L71 35 84 39 71 43 68 58 64 43 52 39 64 35Z',
'M65 9L71 27 90 28 76 40 81 59 65 48 49 58 54 40 40 28 59 27ZM39 42L10 85M41 56L28 82M63 58L45 91',
'',
'M50 7L22 42 34 42 16 63 28 63 10 83 90 83 72 63 84 63 66 42 78 42ZM43 84V93H57V84M31 48Q44 58 69 44M28 65Q46 74 70 63',
'M12 36H88V50H12ZM17 51V88H83V51M44 37V88H56V37M48 35C-9 16 45 -7 50 33C55 -7 110 16 52 35ZM48 37L30 53M51 37L71 53',
'M39 11H86V28H39ZM44 28V53C4 51 4 88 28 88H61Q83 87 81 68V28M63 87Q60 69 81 65M41 84Q43 67 31 55',
'M50 86C-43 25 43 -8 50 36C65 -7 141 26 50 86ZM22 42Q21 28 33 27',
'M49 48C7 -18 -5 47 29 54C-5 76 49 100 49 52C53 100 104 76 72 54C108 33 87 -15 51 48ZM49 48Q50 29 38 20M51 48Q50 29 62 20M29 54L49 51 72 54',
'M50 10A18 18 0 1 0 50.1 10ZM41 44C4 64 34 98 58 89C87 80 80 53 59 44ZM44 27H45M55 27H56M47 33Q50 36 53 33M50 61H51M50 74H51M27 61L7 40M73 61L93 40',
'M9 23H91V78H9ZM10 25L50 55 90 25M10 76L38 49M90 76L62 49',
'M50 10A39 39 0 1 1 49.9 10ZM50 24A25 25 0 1 1 49.9 24ZM50 81Q24 55 24 78T50 81Q75 56 75 78T50 81ZM50 82L41 94M50 82L59 94'
];
// The original finish follows the tree. Other palettes cycle by stable charm id.
const charmPalettes={
 ruby:['Ruby & gold',['#ce3936','#efb956','#eaedf3','#bb2334']],
 merlot:['Winter wine',['#882437','#e3b58a','#f7e0cb','#ba5363']],
 sage:['Jade & pearl',['#37847b','#fbdba4','#f1f6fa','#82c6ba']],
 frost:['Tree glow',[]],
 champagne:['Champagne',['#f3af56','#ffe3a3','#e09564','#fff1ce']],
 ice:['Ice silver',['#5eaaff','#8becfa','#939bff','#d2edff']],
 rose:['Rose gold',['#fe829d','#ffc490','#e686a8','#fad2c3']],
 aurora:['Polar lights',['#75efc5','#b089ff','#5fc7fc','#f496cc']],
 holly:['Holly berry',['#f45c78','#53bf9a','#f5bd63','#91cfb0']]
};
function charmOpacity(a){return a.opacity??(a.art?100:85)}
function charmAccent(a,s=S){
 if(a.art)return '';
 const colors=charmPalettes[s.charmTheme]?.[1];
 return a.color||s.charmColor||(colors?.length?colors[(a.colorSlot??(a.uid-1))%colors.length]:'')
}
function glassTint(accent,sat){
 return mix('#f1f0f4',accent,1-(1-sat/100)**3)
}
const artCache=new Map();
function remember(k,p){if(artCache.size>85)artCache.clear();artCache.set(k,p);return p}
function glass(id,col,style,accent=''){
 const key=[id,col,style,accent].join(':');if(artCache.has(key))return artCache.get(key);
 const out=buf(300,300),c=out.getContext('2d'),h=accent||mix(col,'#fff8f6',.56),rim=mix(h,'#ffffff',accent?.23:.63);
 c.scale(3,3);let path=new Path2D(glassPaths[id]||'');c.lineCap='round';c.lineJoin='round';
 if(id===7){
  for(let i=0;i<6;i++){let a=i*PI/3;for(let [x,y,x2,y2] of [[0,0,0,43],[0,23,-10,35],[0,23,10,35],[-7,13,0,18],[7,13,0,18]]){
    path.moveTo(50+x*cos(a)-y*sin(a),50+x*sin(a)+y*cos(a));path.lineTo(50+x2*cos(a)-y2*sin(a),50+x2*sin(a)+y2*cos(a))
  }}
 }
 const g=c.createLinearGradient(8,9,77,87);
 for(let [x,b] of [[0,.35],[.17,.68],[.37,.15],[.64,.24],[.83,.41],[1,.23]])g.addColorStop(x,rgba(x>.4?h:rim,b*(accent?1.35:1)));
 const glassy=style==='glass';
 if(glassy){c.fillStyle=g;c.fill(path,'evenodd')}
 c.strokeStyle=rgba('#210f26',accent?.48:.24);c.lineWidth=accent?5.1:4.15;c.stroke(path);
 c.shadowColor=h;c.shadowBlur=12;c.lineWidth=(glassy?1.83:2.2)*(accent?1.34:1);
 if(accent){
  const edge=c.createLinearGradient(14,9,67,98);
  for(const [f,v] of [[0,h],[.19,'#fffcfa'],[.26,h],[.58,h],[.69,rim],[.87,h],[1,rim]])edge.addColorStop(f,v);
  c.strokeStyle=edge
 }else c.strokeStyle=rim;
 c.stroke(path);c.shadowBlur=0;
 let rng=random(1023+id);
 if(style==='dust'){c.globalCompositeOperation='destination-in';c.fillStyle='#ffffff55';c.fillRect(0,0,100,100);c.globalCompositeOperation='source-over'}
 let txt=c.getImageData(0,0,300,300).data;
 for(let j=0;j<(style==='dust'?4300:970);j++){
  let x=rng()*98+1,y=rng()*98+1;let a=txt[4*(floor(3*y)*300+floor(x*3))+3];
  if(a<(style==='dust'?35:120))continue;
  point(c,x+(rng()-.5)*3,y+(rng()-.5)*3,rng()*.97+.24,rng()<.48?rim:h)
 }
 flare(c,id===7?50:67,id===7?19:26,8,h,.97);flare(c,28,68,6,h,.81);
 return remember(key,out)
}
// Keep the source pixels and alpha intact. Custom images never inherit a tree palette.
const adjustedImages=new WeakMap();
function uploadedImage(item,role){
 const src=IM[item[role]],sat=(role==='art'?item.sat:item.pictureSat)??100;
 if(!src||sat===100)return src;
 let cache=adjustedImages.get(item);
 if(!cache){cache={};adjustedImages.set(item,cache)}
 const previous=cache[role]?.src===src?cache[role]:null;
 if(previous?.sat===sat)return previous.canvas;
 const canvas=previous?.canvas||buf(src.width,src.height),c=canvas.getContext('2d');
 c.clearRect(0,0,canvas.width,canvas.height);
 if('filter' in c){
  c.filter='saturate('+sat+'%)';c.drawImage(src,0,0);c.filter='none'
 }else{
  c.drawImage(src,0,0);
  const pixels=c.getImageData(0,0,canvas.width,canvas.height),d=pixels.data;
  for(let i=0;i<d.length;i+=4){
   const gray=.213*d[i]+.715*d[i+1]+.072*d[i+2];
   for(let k=0;k<3;k++)d[i+k]=lerp(gray,d[i+k],sat/100)
  }
  c.putImageData(pixels,0,0)
 }
 cache[role]={src,sat,canvas};return canvas
}
function ornamentArt(a,col,accent=''){
 return ornamentSurface.get(a,col,accent)
}

