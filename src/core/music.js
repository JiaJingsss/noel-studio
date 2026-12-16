// Card and editor share the exact audio source. Only the chosen track travels with a card.
const audioFiles=JSON.parse($('#songs').textContent);
const decodedScores=new Map();
let tuneGeneration=0,playingId='',tuneGain;
function decodeScore(data){
 const binary=atob(data),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 return new OfflineAudioContext(2,1,48000).decodeAudioData(bytes.buffer)
}
function scoreBuffer(id){
 if(decodedScores.has(id))return decodedScores.get(id);
 let p;
 if(id==='box'){
  // Start the loop on a downbeat with the previous measure's resonance intact.
  const cycle=748800,pcm=bellTrack(32.5),buf=new AudioBuffer({length:cycle,sampleRate:48000,numberOfChannels:1});
  const out=buf.getChannelData(0);
  for(let j=0;j<cycle;j++)out[j]=pcm[cycle+j]*1.86;
  p=Promise.resolve(buf)
 }else p=EDIT&&!audioFiles[id]?studioResources.audio(id).then(decodeScore):decodeScore(audioFiles[id]);
 if(decodedScores.size>=3)decodedScores.delete(decodedScores.keys().next().value);
 decodedScores.set(id,p);
 p.catch(()=>decodedScores.delete(id));
 return p
}
function updateVolume(){
 if(tuneGain&&tuneCtx)tuneGain.gain.setTargetAtTime(S.volume/100,tuneCtx.currentTime,.016)
}
async function playTune(on,offset=0){
 const version=++tuneGeneration;
 if(playerSource){
  const end=tuneCtx.currentTime;
  tuneGain.gain.cancelScheduledValues(end);tuneGain.gain.setTargetAtTime(0,end,.013);
  try{playerSource.stop(end+.065)}catch{}
  playerSource=null;tuneGain=null
 }
 soundOn=on;playingId=on?S.song:'';setControls();
 if(!on)return;
 try{
  tuneCtx??=new AudioContext();
  const [buf]=await Promise.all([scoreBuffer(playingId),tuneCtx.resume()]);
  if(version!==tuneGeneration)return;
  const gain=tuneGain=tuneCtx.createGain(),src=playerSource=tuneCtx.createBufferSource();
  src.buffer=buf;src.loop=true;src.connect(gain);gain.connect(tuneCtx.destination);
  gain.gain.value=0;updateVolume();
  src.onended=()=>{src.disconnect();gain.disconnect()};
  src.start(0,offset%buf.duration)
 }catch{
  if(version!==tuneGeneration)return;
  soundOn=false;playingId='';tip('Tap to enable music.');setControls()
 }
}
window.addEventListener('pagehide',()=>{if(soundOn)playTune(false)});

