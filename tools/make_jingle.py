"""Claude's music-box loading jingle, timed to the loading scene: final chord lands when Akari sits (t=15.1s)."""
import numpy as np, wave, sys
sr=44100; SIT=15.1; T=SIT+2.6; n=int(sr*T); out=np.zeros((n,2))
def note(f,t0,dur=2.0,amp=.30,pan=.5,dec=2.6):
    i=int(t0*sr); L=min(int(dur*sr),n-i); tt=np.arange(L)/sr
    env=np.exp(-tt*dec)*(1-np.exp(-tt*300))
    w=(np.sin(2*np.pi*f*tt)+.35*np.sin(2*np.pi*2*f*tt)*np.exp(-tt*4)+.12*np.sin(2*np.pi*3.01*f*tt)*np.exp(-tt*7))*env*amp
    out[i:i+L,0]+=w*(1-pan); out[i:i+L,1]+=w*pan
N={'C5':523,'D5':587,'E5':659,'G5':784,'A5':880,'C6':1047,'D6':1175,'E6':1319,'G4':392,'A4':440,'C4':262,'G3':196,'F4':349,'A3':220,'E4':330}
b=0.40  # beat (s) — gentle walking tempo
phrases=[ # (note, beats)
 [('G5',1),('A5',1),('C6',1),('E6',1),('D6',1.5),('C6',.5),('A5',2)],
 [('G5',1),('A5',1),('C6',1),('D6',1),('E6',1.5),('D6',.5),('C6',2)],
 [('E6',1),('D6',1),('C6',1),('A5',1),('G5',1.5),('A5',.5),('C6',2)],
 [('D6',1),('E6',1),('G5',1),('A5',1),('C6',2),('D6',1),('C6',1)]]
bass=[['C4','G3'],['A3','E4'],['F4','C4'],['G3','G4']]
t=0.0
for pi,ph in enumerate(phrases):
    start=t
    for k,(nm,bt) in enumerate(ph):
        note(N[nm],t,pan=.35+.3*(k%2)); t+=bt*b
    for j,bn in enumerate(bass[pi]): note(N[bn],start+j*4*b,dur=2.4,amp=.10,dec=1.4)
t=max(t,SIT-0.05)
for f in (523,659,784,1047): note(f,SIT,dur=2.6,amp=.15,dec=1.5)
note(2093,SIT+.02,dur=2.0,amp=.07,pan=.7); note(2637,SIT+.18,dur=1.6,amp=.05,pan=.3)
print('melody ends',round(t,2))
d=int(.11*sr); r=out.copy()
for k in range(1,6): r[k*d:]+=out[:-k*d]*(.35**k)
r/=np.abs(r).max()/0.8; f=np.ones(n); f[-int(.8*sr):]=np.linspace(1,0,int(.8*sr)); r*=f[:,None]
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((r*32767).astype('<i2').tobytes()); w.close()
