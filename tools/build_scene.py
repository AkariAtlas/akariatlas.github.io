from PIL import ImageDraw, ImageFilter
import cv2, numpy as np
"""Composes the loading screen from the current production assets and renders preview videos. Re-run after every new animation."""
from PIL import Image, ImageDraw, ImageFont; import numpy as np, subprocess, os, glob, json, sys
ART='/home/claude/akariatlas.github.io/art/loading'
SCENE_W=int(os.environ.get('SCENE_W','1536'))
BG=Image.open(f'{ART}/layers/'+('base.png' if SCENE_W==1536 else f'base_{SCENE_W}.png')).convert('RGBA'); DX=BG.width-1536   # rebuilt from HD library layers (tools/build_bg.py)
F=lambda n,s: ImageFont.truetype(f'/home/claude/fonts/{n}',s)
TEAL=(40,84,107); TXT=(52,59,59); MUT=(107,112,108)
def frames(paths): return [Image.open(p).convert('RGBA') for p in sorted(glob.glob(paths))]
LAYERS=[]   # (name, frames, frame_ms, (x_center, ground_y), height_px, loop_kind)
GROUND=680
LAYERS.append(('dog',frames(f'{ART}/dog_v3/dog_walk/512/dog_walk_0*.png'),110,(520,GROUND+4),172,'loop'))
LAYERS.append(('akari',frames('/home/claude/akariatlas.github.io/art/master/akari_hd/walk/hd/akari_walk_0*.png'),110,(728,GROUND),330,'loop'))
for extra in json.load(open('extra_layers.json')) if os.path.exists('extra_layers.json') else []:
    LAYERS.append((extra['name'],frames(f"{ART}/{extra['glob']}"),extra['ms'],tuple(extra['pos']),extra['h'],extra.get('loop','loop')))
def scaled(fr,h):
    # cache resized frames (downscale only)
    return [f.resize((round(f.width*h/f.height),h),Image.LANCZOS) for f in fr]
SC={n:scaled(fr,h) for n,fr,ms,pos,h,lk in LAYERS}
SC['dog_wag']=scaled(frames(f'{ART}/dog_v3/dog_tailwag/512/dog_tailwag_0*.png'),172)
SC['akari_idle']=[SC['akari'][0]]
def text_layer(t):
    L=Image.new('RGBA',BG.size,(0,0,0,0)); d=ImageDraw.Draw(L)
    def ctext(s,y,font,fill):
        w=d.textlength(s,font=font); d.text(((BG.width-w)/2,y),s,font=font,fill=fill)
    ctext('Akari Atlas',150,F('KaiseiDecol-700.ttf',118),TEAL)
    ctext('Your world, one journey at a time.',322,F('Quicksand-400.ttf',36),TXT)
    steps=['Loading places','Syncing transit','Updating weather','Getting ready']
    k=min(3,int(t/1.2)%5) if t<6 else 3
    ctext(steps[k]+'…',830,F('Quicksand-600.ttf',34),TXT)
    # real-state pills (illustrative timing in the preview only)
    x0=BG.width/2-330
    for i,s in enumerate(steps):
        done=i<k; cur=i==k; cx=x0+i*220
        d.rounded_rectangle([cx-95,885,cx+95,927],21,fill=(247,242,232,230) if not done else (156,175,136,235),outline=(40,84,107,180) if cur else (200,190,170,200),width=2)
        lab=s; f=F('Quicksand-600.ttf',20); w=d.textlength(lab,font=f)+(24 if done else 0); x=cx-w/2
        if done: d.text((x,893),'✓',font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20),fill=(255,255,255)); x+=24
        d.text((x,895),lab,font=f,fill=TEAL if not done else (255,255,255))
    return L
import math, random
PET=[Image.open(p).convert('RGBA') for p in sorted(glob.glob(f'{ART}/env/petal_*.png'))]
LOOP=7.04
rng=random.Random(7)
PETALS=[dict(i=rng.randrange(len(PET)),x0=rng.uniform(-80,BG.width-436),y0=rng.uniform(-200,500),k=rng.choice([1,1,2]),
            sway=rng.uniform(25,60),sw=rng.uniform(0.6,1.4),rot=rng.uniform(-90,90),rs=rng.choice([-1,1])*rng.uniform(40,110),sc=rng.uniform(0.55,1.0),ph=rng.uniform(0,6.28)) for _ in range(14)]
def petals(im,t):
    for p in PETALS:
        u=((t/LOOP)*p['k']+p['ph']/6.28)%1.0            # loops seamlessly with the video
        x=p['x0']+u*700+p['sway']*math.sin(2*math.pi*(u*3*p['sw'])+p['ph']); y=p['y0']+u*900
        if y>1024 or x>1536: continue
        g=PET[p['i']].resize((max(4,round(PET[p['i']].width*p['sc'])),max(4,round(PET[p['i']].height*p['sc']))),Image.LANCZOS).rotate(p['rot']+p['rs']*u*LOOP,expand=True,resample=Image.BICUBIC)
        a=g.getchannel('A').point(lambda v:int(v*0.92)); g.putalpha(a); im.alpha_composite(g,(round(x),round(y)))
LANT=(1080+DX,516)
_yy,_xx=np.mgrid[0:BG.height,0:BG.width]; _d=np.sqrt((_xx-LANT[0])**2+((_yy-LANT[1])*1.1)**2)
GLOW=np.clip(1-_d/150,0,1)**2
def lantern(im,t):
    k=0.55+0.25*math.sin(2*math.pi*t/2.8)+0.08*math.sin(2*math.pi*t/0.9)   # slow breathing glow + tiny flicker
    a=(GLOW*k*120).astype(np.uint8); L=Image.new('RGBA',im.size,(255,214,140,0)); L.putalpha(Image.fromarray(a)); im.alpha_composite(L)
EFFECTS=[lantern]
def render(t,reduced=False):
    im=BG.copy()
    if not reduced:
        for fx in EFFECTS: fx(im,t)
    for n,fr,ms,(cx,gy),h,lk in LAYERS:
        S=SC[n]; k=0 if reduced else int(t*1000/ms)
        if lk=='pingpong': cyc=list(range(len(S)))+list(range(len(S)-2,0,-1)); f=S[cyc[k%len(cyc)]]
        else: f=S[k%len(S)]
        im.alpha_composite(f,(round(cx-f.width/2),round(gy-f.height)))
    if not reduced: petals(im,t)
    im.alpha_composite(text_layer(t))
    return im.convert('RGB')
def video(out,size,crop=None,secs=7.04,fps=25):
    os.makedirs('tmp',exist_ok=True)
    for f in glob.glob('tmp/*.png'): os.remove(f)
    n=int(secs*fps)
    for i in range(n):
        im=render(i/fps)
        if crop: im=im.crop(crop)
        im.resize(size,Image.LANCZOS).save(f'tmp/{i:04d}.png')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i','tmp/%04d.png','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
# ---------- phone layout (portrait): own crop, own text sizes, steps in a 2x2 grid ----------
PH_CROP=(392,0,968,1024)          # 576x1024 slice: Akari, the shiba and the Fuji logo fully inside
def text_phone(t,W=576,H=1024):
    L=Image.new('RGBA',(W,H),(0,0,0,0))
    # soft paper glow behind the title so it stays readable over roofs and blossoms
    yy,xx=np.mgrid[0:H,0:W]; g=np.clip(1-np.sqrt(((xx-W/2)/300)**2+((yy-240)/95)**2),0,1)**1.4
    glow=Image.new('RGBA',(W,H),(247,242,232,0)); glow.putalpha(Image.fromarray((g*215).astype(np.uint8))); L.alpha_composite(glow)
    g2=np.clip(1-np.sqrt(((xx-W/2)/320)**2+((yy-850)/120)**2),0,1)**1.2
    glow2=Image.new('RGBA',(W,H),(247,242,232,0)); glow2.putalpha(Image.fromarray((g2*190).astype(np.uint8))); L.alpha_composite(glow2)
    d=ImageDraw.Draw(L)
    def ctext(s,y,font,fill):
        w=d.textlength(s,font=font); d.text(((W-w)/2,y),s,font=font,fill=fill)
    ctext('Akari Atlas',176,F('KaiseiDecol-700.ttf',74),TEAL)
    ctext('Your world, one journey at a time.',270,F('Quicksand-400.ttf',25),TXT)
    steps=['Loading places','Syncing transit','Updating weather','Getting ready']; k=min(3,int(t/1.2)%5) if t<6 else 3
    ctext(steps[k]+'…',748,F('Quicksand-600.ttf',28),TXT)
    f=F('Quicksand-600.ttf',19)
    for i,s_ in enumerate(steps):
        done=i<k; cur=i==k; cx=W/2+(-128 if i%2==0 else 128); cy=806+(i//2)*58
        d.rounded_rectangle([cx-118,cy,cx+118,cy+44],22,fill=(247,242,232,235) if not done else (156,175,136,240),outline=(40,84,107,190) if cur else (200,190,170,210),width=2)
        w=d.textlength(s_,font=f)+(24 if done else 0); x=cx-w/2
        if done: d.text((x,cy+11),'✓',font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',19),fill=(255,255,255)); x+=24
        d.text((x,cy+12),s_,font=f,fill=TEAL if not done else (255,255,255))
    return L
def render_phone(t,reduced=False):
    im=BG.copy()
    if not reduced:
        for fx in EFFECTS: fx(im,t)
    for n,fr,ms,(cx,gy),h,lk in LAYERS:
        S=SC[n]; k=0 if reduced else int(t*1000/ms)
        f=S[(list(range(len(S)))+list(range(len(S)-2,0,-1)))[k%(2*len(S)-2)]] if lk=='pingpong' else S[k%len(S)]
        im.alpha_composite(f,(round(cx-f.width/2),round(gy-f.height)))
    if not reduced: petals(im,t)
    im=im.crop(PH_CROP); im.alpha_composite(text_phone(t)); return im.convert('RGB')
# ---------- phone journey: camera pans left -> right, characters stay in frame, arrive at the cat ----------
PAN_T=11.0; PAN_X0=120; PAN_X1=905; WALK_END=8.6; HOLD=1.6
def pan_x(t):
    u=min(1,t/WALK_END); e=u if u<0.85 else 0.85+(u-0.85)*(1-(u-0.85)/0.3)   # glide, then ease in on arrival
    return PAN_X0+(PAN_X1-PAN_X0)*min(1,e/0.925)
def render_journey(t):
    t=t%PAN_T; cx0=pan_x(t)
    world=BG.copy()
    for fx in EFFECTS: fx(world,t)
    for n,fr,ms,(cx,gy),h,lk in LAYERS:
        if n not in ('dog','akari'):
            S=SC[n]; k=int(t*1000/ms); f=S[(list(range(len(S)))+list(range(len(S)-2,0,-1)))[k%(2*len(S)-2)]] if lk=='pingpong' else S[k%len(S)]
            world.alpha_composite(f,(round(cx-f.width/2),round(gy-f.height)))
    view=world.crop((round(cx0),0,round(cx0)+576,1024))
    walking=t<WALK_END
    for n,fr,ms,(cx,gy),h,lk in LAYERS:
        if n in ('dog','akari'):
            S=SC[n]
            if n=='dog' and not walking: S=SC.get('dog_wag',S)
            if n=='akari' and not walking: S=SC.get('akari_idle',S)
            f=S[int(t*1000/ms)%len(S)]
            sx={'dog':112,'akari':272}[n]
            view.alpha_composite(f,(round(sx-f.width/2),round(gy-f.height)))
    petals(view,t)
    view.alpha_composite(text_phone(t if t<6 else 6))
    if t>PAN_T-0.6:                                   # soft fade back to the start of the walk
        a=(t-(PAN_T-0.6))/0.6; start=render_journey_start(); view=Image.blend(view.convert('RGB'),start,a).convert('RGBA')
    return view.convert('RGB')
_START=None
def render_journey_start():
    global _START
    if _START is None: _START=render_journey(0.0)
    return _START
def video_phone(out,size=(432,768),secs=7.04,fps=25):
    for f in glob.glob('tmp/*.png'): os.remove(f)
    for i in range(int(PAN_T*fps)): render_journey(i/fps).resize(size,Image.LANCZOS).save(f'tmp/{i:04d}.png')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i','tmp/%04d.png','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
# ---------- wide journey: characters walk across the scene to the cat ----------
W_T=12.0; W_WALK=9.6
WAVE=None

# ---------- HD calico cat on the bench ----------
CP='/home/claude/akariatlas.github.io/art/master/cat_poses/'
def _cp(n,h): w=Image.open(CP+f'cat_poses_{n}.png').convert('RGBA'); return w.resize((round(w.width*h/w.height),h),Image.LANCZOS)
CAT={'sleep':_cp('08',66),'loaf':_cp('06',70),'stretch':_cp('10',92),'happy':_cp('12',104),'lick':_cp('11',104),'calm':_cp('01',104)}
ZZ=[_cp('03',22),_cp('04',18),_cp('07',20)]
def cat_draw(im,t):
    if t<14.3:
        f=CAT['sleep'] if (t//6)%2==0 else CAT['loaf']
        br=1+0.025*math.sin(2*math.pi*t/2.6)                     # breathing
        f=f.resize((f.width,round(f.height*br)),Image.LANCZOS)
        im.alpha_composite(f,(round(CAT_X-f.width/2),round(SEAT_Y-f.height+4)))
        for i,z in enumerate(ZZ):                                 # floating Zs
            u=((t+i*0.9)%2.7)/2.7; a=math.sin(math.pi*u)
            zz=z.copy(); zz.putalpha(zz.getchannel('A').point(lambda v:int(v*a)))
            im.alpha_composite(zz,(round(CAT_X+18+u*26+6*math.sin(u*6)),round(SEAT_Y-f.height-8-u*60)))
        return
    if t<15.1: f=CAT['stretch']
    elif t<16.6: f=CAT['happy']
    elif t<17.6: f=CAT['lick']
    else: f=CAT['calm']
    hop=-6*math.sin(math.pi*min(1,(t-15.1)/0.25)) if 15.1<=t<15.35 else 0
    im.alpha_composite(f,(round(CAT_X+6-f.width/2),round(SEAT_Y-f.height+4+hop)))
def render_wide_journey(t):
    global WAVE
    t=t%W_T; im=BG.copy()
    for fx in EFFECTS: fx(im,t)
    sway_layer(im,t,('branch','bloom'))
    route(im,t,akari_x(t))
    for n,fr,ms,(cx,gy),h,lk in LAYERS:
        if n in ('dog','akari'): continue
        S=SC[n]; k=int(t*1000/ms); f=S[(list(range(len(S)))+list(range(len(S)-2,0,-1)))[k%(2*len(S)-2)]] if lk=='pingpong' else S[k%len(S)]
        im.alpha_composite(f,(round(cx-f.width/2),round(gy-f.height)))
    u=min(1,t/W_WALK); e=1-(1-u)**1.6 if u>0.8 else u   # steady walk, soft stop
    ax=-160+1300*(u*u*(3-2*u)*0.25+u*0.75)
    walking=t<W_WALK
    if WAVE is None:
        w=Image.open('/home/claude/akariatlas.github.io/art/master/akari_hd/poses/akari_wave.png').convert('RGBA'); WAVE=w.resize((round(w.width*330/w.height),330),Image.LANCZOS)
    for n,off in (('dog',-200),('akari',0)):
        S=SC[n]
        if not walking: S=SC['dog_wag'] if n=='dog' else [WAVE]
        f=S[int(t*1000/110)%len(S)]; gy=GROUND+(4 if n=='dog' else 0)
        im.alpha_composite(f,(round(ax+off-f.width/2),round(gy-f.height)))
    petals(im,t); im.alpha_composite(text_layer(min(t,6)))
    return im.convert('RGB')
def video_wide_journey(out,size=(1152,768),fps=25):
    for f in glob.glob('tmp/*.png'): os.remove(f)
    for i in range(int(W_T*fps)): render_wide_journey(i/fps).resize(size,Image.LANCZOS).save(f'tmp/{i:04d}.png')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i','tmp/%04d.png','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
# ---------- wide journey v2: expressions along the walk ----------
P_DIR='/home/claude/akariatlas.github.io/art/master/akari_hd/poses/'
_PC={}
def pose_img(n,h=330):
    if n not in _PC:
        w=Image.open(P_DIR+f'akari_{n}.png').convert('RGBA'); _PC[n]=w.resize((round(w.width*h/w.height),h),Image.LANCZOS)
    return _PC[n]
# (start, end, kind, arg, moving)
TL=[(0.0,2.2,'walk',None,1),(2.2,4.6,'cycle',['map_walk_a','map_walk_h','map_walk_b','map_walk_i','map_walk_c','map_walk_d','map_walk_e'],1),(4.6,5.3,'pose','map_stand',0),
    (5.3,6.8,'walk',None,1),(6.8,7.5,'pose','wave',0),(7.5,9.2,'cycle',['cheer_walk','cheer_hop','cheer_skip'],1),(9.2,9.8,'pose','cheer_jump',0),
    (9.8,11.2,'walk',None,1),(11.2,11.8,'pose','celebrate',0),(11.8,12.3,'pose','cheer_both',0),(12.3,12.8,'pose','arms_open',0),
    (12.8,14.4,'cycle',['happy_stand_a','straps_stand_c','happy_stand_b','straps_stand_d'],0),(14.4,15.1,'walk',None,1),
    (15.1,18.5,'sit','sit_bench',0)]
J_T=18.5; X0=-160; X1=1290+DX
MOVE=sum(e-s_ for s_,e,k,a,m in TL if m)
def akari_x(t):
    d=0
    for s_,e,k,a,m in TL:
        if m: d+=max(0,min(t,e)-s_)
    return X0+(X1-X0)*d/MOVE
def akari_frame(t):
    for s_,e,k,a,m in TL:
        if s_<=t<e:
            if k=='walk': S=SC['akari']; return S[int(t*1000/110)%len(S)],m
            if k=='pose': return pose_img(a),m
            if k=='sit': return pose_img(a,280),'sit'
            per=0.22 if m else 0.55; return pose_img(a[int((t-s_)/per)%len(a)]),m
    return pose_img('idle_hold_straps_a'),0

# ---------- swaying plants (separate HD layers) ----------
_LJ=json.load(open(f'{ART}/layers/'+('layers.json' if SCENE_W==1536 else f'layers_{SCENE_W}.json')))
SWAY=[]
for d in _LJ['sway']:
    im=np.array(Image.open(f"{ART}/layers/sway_{d['name']}.png").convert('RGBA')); h,w=im.shape[:2]
    gy,gx=np.mgrid[0:h,0:w].astype(np.float32)
    a=d['anchor']; wgt=(gx/w)**1.6 if a=='left' else ((w-gx)/w)**1.6 if a=='right' else ((h-gy)/h)**1.6
    SWAY.append((d['name'],im,gx,gy,wgt,tuple(d['pos']),a))
def sway_layer(im,t,names):
    for n,arr,gx,gy,wgt,(x,y),a in SWAY:
        if n not in names: continue
        ph={'branch':0,'bloom':1.7,'hydrangea':.6,'foliage':2.3}[n]
        amp=5 if a in('left','right') else 4
        dx=amp*wgt*np.sin(2*math.pi*t/4.2+ph+gy*0.006); dy=(amp*.6*wgt*np.sin(2*math.pi*t/4.2+ph+1.2)) if a!='bottom' else 0*gx
        o=cv2.remap(arr,gx-dx,(gy-dy).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
        c=Image.fromarray(o,'RGBA'); L=Image.new('RGBA',im.size); L.paste(c,(x,y),c); im.alpha_composite(L)
# ---------- dotted route along the promenade ----------
def route(im,t,ax):
    L=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(L)
    for x in range(20,int(X1)+1,34):
        y=GROUND+22+6*math.sin(x/170)
        walked=x<ax-40
        d.ellipse((x-7,y-4,x+7,y+4),fill=(233,139,115,235) if walked else (247,242,232,200),outline=(201,104,84,255) if walked else (233,139,115,160),width=2)
    im.alpha_composite(L)
SEAT_Y=641; CAT_X=1418+DX
def _cat(g,h=78): return [ (lambda w:w.resize((round(w.width*h/w.height),h),Image.LANCZOS))(Image.open(f).convert('RGBA')) for f in sorted(glob.glob(g))]
CP='/home/claude/akariatlas.github.io/art/master/cat_poses/cat_poses_'
def _cp(n,k=0.30): w=Image.open(CP+n+'.png').convert('RGBA'); return w.resize((round(w.width*k),round(w.height*k)),Image.LANCZOS)
CATW={'sleep':_cp('06'),'curl':_cp('08'),'stretch':_cp('10'),'lick':_cp('11'),'happy':_cp('12'),'calm':_cp('01')}
ZZ=[_cp('03',.55),_cp('04',.55)]
CAT_TL=[(0,14.2,'sleep'),(14.2,14.9,'stretch'),(14.9,15.5,'calm'),(15.5,16.7,'happy'),(16.7,17.7,'lick'),(17.7,99,'happy')]
def draw_cat(im,t):
    k=next(n for a,b,n in CAT_TL if a<=t<b); c=CATW[k]
    if k=='sleep':   # slow breathing + floating z's
        br=1+0.018*math.sin(2*math.pi*t/2.6); c=c.resize((c.width,round(c.height*br)),Image.LANCZOS)
        for i,z in enumerate(ZZ):
            u=((t+i*1.3)%2.6)/2.6; zz=z.copy(); zz.putalpha(zz.getchannel('A').point(lambda v:int(v*math.sin(math.pi*u))))
            im.alpha_composite(zz,(round(CAT_X-30-i*8+u*14),round(SEAT_Y-c.height-20-u*46)))
    im.alpha_composite(c,(round(CAT_X-c.width/2),round(SEAT_Y-c.height+4)))

# ---------- water shimmer + drifting clouds ----------
_bgA=np.array(BG.convert('RGB')).astype(np.int16)
_yy,_xx=np.mgrid[0:BG.height,0:BG.width]
WMASK=((_bgA[...,2]>_bgA[...,0]+25)&(_yy>568)&(_yy<640)&(_xx<960+DX)).astype(np.float32)
WMASK=cv2.GaussianBlur(WMASK,(9,9),0)
_wy0,_wy1=560,648
def water(im,t):
    ys=_yy[_wy0:_wy1].astype(np.float32); xs=_xx[_wy0:_wy1].astype(np.float32)
    g=np.sin(xs*0.045+np.sin(ys*0.21)*2.2-t*1.6)*np.sin(ys*0.55+t*0.9)
    hl=np.clip(g,0,1)**6*70*WMASK[_wy0:_wy1]
    reg=np.array(im.crop((0,_wy0,BG.width,_wy1))).astype(np.float32)
    reg[...,:3]=np.minimum(255,reg[...,:3]+hl[...,None]*np.array([1,1,0.92]))
    im.paste(Image.fromarray(reg.astype(np.uint8),'RGBA'),(0,_wy0))
def _mkcloud(w,h,seed):
    r=np.random.RandomState(seed); c=Image.new('L',(w,h),0); d=ImageDraw.Draw(c)
    for i in range(7):
        cx=r.randint(w*.15,w*.85); cy=r.randint(h*.45,h*.7); rx=r.randint(w//8,w//4); ry=r.randint(h//5,h//3)
        d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=255)
    c=c.filter(ImageFilter.GaussianBlur(14)); cl=Image.new('RGBA',(w,h),(255,253,248,0)); cl.putalpha(c.point(lambda v:int(v*.42))); return cl
CLOUDS=[(_mkcloud(260,90,3),300,12.0,0),(_mkcloud(200,70,7),250,9.0,700)]
def clouds(im,t):
    for c,y,spd,off in CLOUDS:
        x=(off+t*spd)%(BG.width+400)-300
        im.alpha_composite(c,(int(x),y))
EFFECTS=[clouds,water,lantern]
def render_wide_journey(t):
    t=t%J_T; im=BG.copy()
    for fx in EFFECTS: fx(im,t)
    sway_layer(im,t,('branch','bloom'))
    route(im,t,akari_x(t))
    for n,fr,ms,(cx,gy),h,lk in LAYERS:
        if n in ('dog','akari'): continue
        S=SC[n]; k=int(t*1000/ms); f=S[(list(range(len(S)))+list(range(len(S)-2,0,-1)))[k%(2*len(S)-2)]] if lk=='pingpong' else S[k%len(S)]
        im.alpha_composite(f,(round(cx-f.width/2),round(gy-f.height)))
    if akari_frame(t)[1]!='sit': draw_cat(im,t)
    ax=akari_x(t); f,moving=akari_frame(t)
    if moving=='sit':
        D=SC['dog_wag']; df=D[int(t*1000/110)%len(D)]
        im.alpha_composite(df,(round(ax-200-df.width/2),round(GROUND+4-df.height)))
        im.alpha_composite(f,(round(ax-f.width/2),round(SEAT_Y-0.79*f.height))); draw_cat(im,t)
        sway_layer(im,t,('hydrangea','foliage')); petals(im,t); im.alpha_composite(text_layer(min(t,6))); return im.convert('RGB')
    bob=0 if moving else 0
    D=SC['dog'] if moving else SC['dog_wag']; df=D[int(t*1000/110)%len(D)]
    im.alpha_composite(df,(round(ax-200-df.width/2),round(GROUND+4-df.height)))
    im.alpha_composite(f,(round(ax-f.width/2),round(GROUND-f.height+bob)))
    sway_layer(im,t,('hydrangea','foliage')); petals(im,t); im.alpha_composite(text_layer(min(t,6)))
    return im.convert('RGB')
def video_wide_journey(out,size=(1152,768),fps=25):
    for f in glob.glob('tmp/*.png'): os.remove(f)
    for i in range(int(J_T*fps)): render_wide_journey(i/fps).resize(size,Image.LANCZOS).save(f'tmp/{i:04d}.png')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i','tmp/%04d.png','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
if __name__=='__main__':
    tag=sys.argv[1] if len(sys.argv)>1 else 'preview'
    if tag.startswith('wj'):
        os.makedirs('tmp',exist_ok=True); video_wide_journey(f'/home/claude/art/loading_{tag}.mp4'); sys.exit()
    video(f'/home/claude/art/loading_{tag}_wide.mp4',(1152,768))
    os.makedirs('tmp',exist_ok=True); video_phone(f'/home/claude/art/loading_{tag}_phone.mp4')
    for tt in (0.5,4.5,9.5): render_journey(tt).save(f'/home/claude/art/loading_{tag}_phone_{tt}.jpg',quality=86)
    # short GIF (2 walk cycles) for quick viewing in chat
    fr=[render(i*0.055).resize((768,512),Image.LANCZOS).convert('P',palette=Image.ADAPTIVE,colors=200) for i in range(32)]
    fr[0].save(f'/home/claude/art/loading_{tag}.gif',save_all=True,append_images=fr[1:],duration=55,loop=0)
    render(0.4).save(f'/home/claude/art/loading_{tag}_still.jpg',quality=88)
    print('ok')

# ---------- phone (9:16) journey: camera follows Akari through the HD scene ----------
_BLANK=Image.new('RGBA',BG.size,(0,0,0,0))
def render_phone_journey(t,W=576):
    global text_layer
    tl=text_layer; text_layer=lambda *_: _BLANK
    try: fr=render_wide_journey(t)
    finally: text_layer=tl
    tt=t%J_T; ax=akari_x(tt)
    x=int(min(max(ax-W*0.45,0),BG.width-W))
    im=fr.crop((x,0,x+W,BG.height)).convert('RGBA'); im.alpha_composite(text_phone(min(tt,6),W,BG.height))
    return im.convert('RGB')
def video_phone_journey(out,size=(432,768),fps=25):
    for f in glob.glob('tmp/*.png'): os.remove(f)
    for i in range(int(J_T*fps)): render_phone_journey(i/fps).resize(size,Image.LANCZOS).save(f'tmp/{i:04d}.png')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(fps),'-i','tmp/%04d.png','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',out],check=True)
