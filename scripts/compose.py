"""Five short original, cyclic arrangements for Noël Studio. All voices synthesized locally."""
import numpy as np
from pathlib import Path
import subprocess as sp
from scipy import signal
from functools import lru_cache
F=44100
P=Path(__file__).resolve().parents[1]/'dist'/'music'
P.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(122526)
pi=np.pi
def filt(x,lo,hi):
    return signal.sosfilt(signal.butter(2,[lo,hi],fs=F,btype='band',output='sos'),x)
def grid(s):return np.arange(round(F*s))/F
def env(t,r,fall):
    return -np.expm1(-t/r)*np.exp(-t*fall)
@lru_cache(maxsize=256)
def sample(inst,note,duration):
    t=grid(duration);f=440*2**((note-69)/12)
    w=2*pi*t*f;v=np.zeros_like(t)
    noise=rng.standard_normal(t.size)
    if inst in ('felt','harp','celesta','bass','rhodes'):
        par={
         'felt':([1,.46,.18,.14,.065,.067,.023,.017,.011,.007],.004,1.26,.000095),
         'harp':([1,.36,.29,.14,.084,.034,.08,.042,.021,.018,.012],.0015,1.24,.000035),
         'celesta':([1,.21,.035,.29,.08,.022],.0027,1.95,.00042),
         'bass':([1,.44,.36,.14,.13,.082,.04,.037,.01],.009,2.56,.00023),
         'rhodes':([1,.14,.054,.04,.03],.008,1.18,.00008)
        }
        amps,att,decay,stiff=par[inst]
        bend=(1-np.exp(-34*t))*f*.00035
        for k,amp in enumerate(amps,1):
            if k*f>15000:break
            ratio=k*np.sqrt(1+stiff*(k*k-1))
            if inst=='celesta':ratio=[1,2.01,3,4.08,6.79,8.78][k-1]
            phase=ratio*(w+bend)+rng.uniform(-1.3,1.3)
            if inst=='rhodes':phase+=1.55*np.sin(2*w)*np.exp(-10*t)/k
            rate=decay*(f/405)**.21*(1+(k-1)**1.22*.42)
            layer=np.sin(phase)
            if inst in ('felt','celesta'):
                layer=.56*layer+.25*np.sin(phase*1.00084)+.19*np.sin(phase*.99938)
            v+=amp*layer*env(t,att,rate)
        if inst=='harp':v+=.12*np.cos(w*.499)*env(t,.004,1.43)
        if inst=='rhodes':v*=.92+.08*np.cos(2*pi*t*4.1)
        if inst=='celesta':v+=.09*np.sin(w*9.18)*env(t,.002,12)
        v+=.054*filt(noise,310,6100)*env(t,.001,59)
        v+=.07*np.sin(w*.51)*env(t,.002,24)
    elif inst in ('bow','pad','flute'):
        soft=inst=='pad'
        rise= .38 if soft else .058 if inst=='bow' else .026
        rel=min(.48 if soft else .21,duration*.36)
        shape=(1-np.exp(-t/rise)) * (.86+.14*np.cos(2*pi*t*.79))*np.minimum(1,(duration-t)/rel)**1.3
        strings=5 if inst=='bow' else 3 if soft else 1
        for layer in range(strings):
            theta=rng.uniform(-pi,pi)
            vib=np.sin((4.9+.6*rng.random())*2*pi*t+theta)
            phase=w*(1+rng.normal(0,.0021))+theta+.27*min(1.5,f/400)*vib*(1-np.exp(-4*t))
            if soft:amps=[.94,.29,.13,.04]
            elif inst=='flute':amps=[1,.17,.095,.025]
            else:amps=[1,.52,.22,.20,.15,.104,.069,.052,.041,.023,.015,.012]
            for k,a in enumerate(amps,1):
                v+=a*np.sin(k*phase+rng.uniform(-pi,pi))/np.sqrt(strings)
        v+=.049*filt(noise,2500,8400)
        v*=shape
    elif inst=='glass':
        for k,a,d in [(1,1,1),(1.002,.34,1.33),(2,.27,1.6),(2.78,.06,3.1),(4.07,.14,4),(5.4,.08,6),(8.3,.04,9)]:
            v+=np.sin(w*k)*a*env(t,.007,d)
    elif inst=='pizz':
        for k,a in enumerate([1,.76,.33,.25,.18,.12,.078,.036,.025],1):
            v+=np.sin((w+.13*(1-np.exp(-25*t)))*k)*a*env(t,.004,5.9+.97*k)
        v+=.094*filt(noise,420,7600)*env(t,.002,32)
    elif inst=='brush':
        v=filt(noise,1400,10800)*env(t,.009,15)*.84+filt(noise,194,450)*env(t,.002,15)*2
    elif inst=='hat':
        v=filt(noise,5800,15500)*env(t,.002,26)*.65
    elif inst=='jingle':
        for k in range(15):
            onset=rng.uniform(0,.049)
            v+=.18*np.sin(2*pi*t*rng.uniform(4250,10800))*env(np.maximum(0,t-onset),.0006,rng.uniform(19,52))
        v+=filt(noise,6500,14000)*env(t,.004,25)*.4
    elif inst=='kick':
        v=np.sin(2*pi*(54*t+1.37*(1-np.exp(-42*t))))*env(t,.002,13)
    v*=np.minimum(1,t/.0015)*np.minimum(1,(duration-t)/.043)
    return v.astype('float32')
def start(bars,beats,bpm):
    global beat,cycle,buf
    beat=60/bpm
    cycle=round(F*bars*beats*beat)
    buf=np.zeros((cycle,2))
def add(when,instrument,note,gain,pan=0,lenbeats=None):
    dur={'kick':.5,'brush':.47,'hat':.38,'jingle':.32,'pizz':1.06,'bass':2.4,'glass':4.2,'celesta':3.2}.get(instrument,4.4) if lenbeats is None else lenbeats*beat
    wave=sample(instrument,note,round(dur,5))
    i=round(F*(when*beat+rng.uniform(-.006,.006)))%cycle
    a=gain*rng.uniform(.92,1.06);n=min(cycle-i,len(wave))
    for side in range(2):
        g=a*np.sqrt(1+pan*(side*2-1))
        buf[i:i+n,side]+=g*wave[:n]
        if n<len(wave):buf[:len(wave)-n,side]+=g*wave[n:]
def save(name,release,wet):
    x=buf.copy()
    for side in range(2):
        dry=filt(.6*x[:,side]+.4*x[:,1-side],135,7500)
        t=grid(release)
        ir=rng.normal(size=t.size)*env(t,.034,6/release)
        ir=ir/np.linalg.norm(ir)
        echo=signal.fftconvolve(dry,ir)
        echo[:len(echo)-cycle]+=echo[cycle:]
        x[:,side]+=echo[:cycle]*wet
        for offset,g in [(.041,.082),(.067,.09),(.127,.067),(.26,.07)]:
            x[:,side]+=np.roll(dry,round(F*offset*(1+side*.15)))*g
    # Circular high pass, soft peak control, and a matched mean level.
    x=np.stack([filt(np.tile(x[:,ch],2),38,15600)[cycle:] for ch in range(2)],axis=1)
    x=np.tanh(x*(.136/np.sqrt(np.mean(x*x))))*.91
    print(name,round(len(x)/F,2),float(abs(x).max()),flush=True)
    sp.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(F),'-ac','2','-i','pipe:0','-map_metadata','-1','-codec:a','libmp3lame','-b:a','128k',str(P/('music-'+name+'.mp3'))],input=np.asarray(x,dtype='<f4').tobytes(),check=True)
    sample.cache_clear()
def phrase(b,notes,voice,gain,duration=None,offset=0,swing=False):
    for i,n in enumerate(notes):
        if not n:continue
        add(b+offset+i*.5+(.15 if swing and i%2 else 0),voice,n,gain*(.83 if i%2 else 1),.12,duration)

# Window Light, a quiet 6/8 piano nocturne in B flat.
start(8,6,118)
for j,(ch,mel) in enumerate([
 ([46,53,57,62,65],[74,0,77,0,81,0,79,0,77,74,0,72]),
 ([41,48,53,57,60],[69,0,0,0,72,0,77,0,76,0,72,0]),
 ([43,50,53,58,62],[70,0,74,0,77,0,74,0,0,72,70,0]),
 ([39,46,53,55,58],[67,0,0,0,65,0,63,0,65,0,67,0]),
 ([46,53,57,62,65],[74,0,77,0,81,0,82,0,84,82,81,0]),
 ([38,45,53,57,62],[77,0,0,74,0,72,69,0,0,0,0,0]),
 ([39,46,53,55,58],[67,0,70,0,74,0,75,0,0,74,72,0]),
 ([41,48,53,57,60],[69,0,65,0,0,0,70,0,0,0,0,0])]):
    b=j*6
    for i,k in enumerate([0,1,3,2,4,1]):
        add(b+i,'felt',ch[k],.33 if not i else .18,-.34+i*.095)
    phrase(b,mel,'felt',.39)
    if j>=4:
        add(b,'pad',ch[2],.10,-.25,6.6);add(b+.03,'pad',ch[-1],.095,.25,6.55)
    if j in [1,5,7]:add(b+3,'felt',mel[0]-12,.15,.39)
save('window',3,.33)
# A three-beat string dance in D.
start(16,3,113)
for j,(ch,mel) in enumerate([
 ([38,57,62,66],[69,0,74,78,76,0]),
 ([45,57,61,64],[73,0,69,0,0,73]),
 ([47,54,59,62],[74,0,78,81,83,0]),
 ([42,54,57,61],[81,0,78,0,73,0]),
 ([43,55,59,62],[71,0,76,79,78,0]),
 ([38,57,62,66],[74,0,69,0,66,0]),
 ([40,55,59,64],[67,0,71,74,76,74]),
 ([45,55,61,64],[73,0,69,0,0,0]),
 ([38,57,62,66],[69,0,74,78,81,0]),
 ([45,57,61,64],[85,0,81,0,76,0]),
 ([47,54,59,62],[83,0,81,78,74,0]),
 ([42,54,57,61],[73,0,69,0,66,0]),
 ([43,55,59,62],[71,0,74,79,78,0]),
 ([38,57,62,66],[76,0,74,0,69,0]),
 ([45,55,61,64],[73,0,71,69,76,0]),
 ([38,57,62,66],[74,0,0,0,0,0])]):
    b=j*3
    add(b,'pizz',ch[0],.51,-.16)
    add(b,'bow',ch[0]+12,.15,-.27,3.32)
    for i,n in enumerate(ch[1:]):
        for k in [1,2]:add(b+k+.019*i,'pizz',n,.13 if k==1 else .09,i*.32-.27)
    for i,n in enumerate(mel):
        if n:
            d=.54+next((k*.5 for k,v in enumerate(mel[i+1:]) if v),.5 if i<5 else 0)
            add(b+i*.5,'bow',n,.23,.09,min(d+.13,1.46))
            add(b+i*.5,'celesta',n,.17,.35)
    if j in (3,7,11,15):add(b+2,'celesta',ch[-1]+24,.108,-.42)
save('waltz',2.4,.29)
# Café Noël, swung electric piano and brushes.
start(8,4,82)
for j,(ch,mel) in enumerate([
 ([36,52,55,59,62],[76,0,0,74,72,0,67,0]),
 ([45,55,59,60,64],[69,0,72,0,0,0,67,69]),
 ([38,53,57,60,64],[72,0,69,0,65,0,0,64]),
 ([43,53,57,59,64],[62,0,0,0,67,0,69,71]),
 ([40,55,59,62,66],[74,0,71,0,67,0,0,76]),
 ([45,55,58,61,64],[73,0,70,0,0,64,67,0]),
 ([38,53,57,60,64],[69,0,0,72,74,0,72,69]),
 ([43,53,57,59,62],[67,0,0,0,0,0,62,64])]):
    b=4*j
    for i in range(4):
        add(b+i,'hat',0,.052,.39)
        if i%2:add(b+i,'brush',0,.105,-.23);add(b+i+.66,'hat',0,.064,.33)
        else:add(b+i,'kick',0,.38)
    for i,n in enumerate([ch[0],ch[0]+7]):
        add(b+2*i,'bass',n,.45,-.08,1.93)
    if j%2:add(b+3.65,'bass',ch[0]-1,.26,-.04,.33)
    for k,n in enumerate(ch[1:]):
        for pos,amp,dur in [(0,.126,1.5),(1.66,.105,.7),(3,.09,.81)]:
            add(b+pos+.012*k,'rhodes',n,amp,-.5+.19*k,dur)
    phrase(b,mel,'rhodes',.327,1.17,swing=True)
    if j in [0,3,5,7]:add(b+.03,'felt',mel[0],.16,.44)
save('cafe',1.6,.168)
# Celestial Tides, rippling harp, glass and sustained chords.
start(8,4,68)
for j,ch in enumerate([[41,53,60,64,69,72],[45,52,59,64,67,72],[43,50,57,62,67,71],[40,52,59,62,67,71],
                       [41,53,60,65,69,72],[36,52,55,60,64,67],[38,50,57,60,65,69],[43,50,55,62,67,71]]):
    b=4*j
    for i,k in enumerate([0,1,3,4]):
        add(b-.21+i*.066,'pad',ch[k],.12 if i else .22,-.52+.33*i,4.95)
    for i,k in enumerate([1,2,3,4,5,4,3,2]):
        add(b+i*.5,'harp',ch[k],.14+.055*(i%4==0),.7*np.sin(i*.7+j))
    for d,n in enumerate([[81,79,76],[76,79,84],[83,81,79],[76,0,71],[72,76,81],[79,76,72],[77,81,84],[83,0,79]][j]):
        if n:add(b+d*1.48,'glass',n,.145 if not d else .105,.27-d*.22)
save('tides',4.3,.52)
# Sleigh Parade, a lively 2/4 piccolo and bell procession.
start(16,2,119)
for j,(ch,mel) in enumerate([
 ([43,59,62,67],[79,79,0,76]),([50,57,62,66],[74,0,69,0]),
 ([43,59,62,67],[71,74,79,81]),([48,55,60,64],[79,0,76,0]),
 ([45,57,60,64],[72,76,81,0]),([40,55,59,64],[79,76,71,0]),
 ([48,55,60,64],[72,71,69,67]),([38,54,57,62],[69,0,74,0]),
 ([43,59,62,67],[79,79,0,83]),([38,54,57,62],[81,0,78,74]),
 ([40,55,59,64],[76,79,83,0]),([48,55,60,64],[84,0,79,0]),
 ([45,57,60,64],[81,76,72,0]),([38,54,57,62],[74,78,81,0]),
 ([43,59,62,67],[83,81,79,74]),([43,59,62,67],[79,0,0,0])]):
    b=2*j
    for k in range(4):add(b+k*.5,'jingle',0,.154 if k==0 else .098,(-1)**k*.28)
    add(b,'pizz',ch[0],.49,-.2);add(b,'kick',0,.18)
    for i,k in enumerate(ch[1:]):add(b+1,'pizz',k,.19,-.46+i*.36)
    for i,n in enumerate(mel):
        if n:
            add(b+i*.5,'celesta',n,.26,.24)
            add(b+i*.5,'flute',n-12,.195,-.15,.54 if i<3 and mel[i+1] else .93)
    if j%4==3:add(b+1,'glass',ch[-1]+24,.088,.44)
save('sleigh',1.87,.23)

