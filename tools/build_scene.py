"""Composes the loading screen from the current production assets and renders preview videos. Re-run after every new animation."""
from PIL import Image, ImageDraw, ImageFont; import numpy as np, subprocess, os, glob, json, sys
ART='/home/claude/akariatlas.github.io/art/loading'
BG=Image.open(f'{ART}/loading_bg_1536x1024.png').convert('RGBA')
F=lambda n,s: ImageFont.truetype(f'/home/claude/fonts/{n}',s)
TEAL=(40,84,107); TXT=(52,59,59); MUT=(107,112,108)
def frames(paths): return [Image.open(p).convert('RGBA') for p in sorted(glob.glob(paths))]
LAYERS=[]   # (name, frames, frame_ms, (x_center, ground_y), height_px, loop_kind)
GROUND=680
LAYERS.append(('dog',frames(f'{ART}/dog_v3/dog_walk/512/dog_walk_0*.png'),110,(520,GROUND+4),172,'loop'))
LAYERS.append(('akari',frames(f'{ART}/akari_walk_0*.png') or frames(f'{ART}/frames/akari_walk_0*.png'),110,(728,GROUND),318,'loop'))
for extra in json.load(open('extra_layers.json')) if os.path.exists('extra_layers.json') else []:
    LAYERS.append((extra['name'],frames(f"{ART}/{extra['glob']}"),extra['ms'],tuple(extra['pos']),extra['h'],extra.get('loop','loop')))
def scaled(fr,h):
    # cache resized frames (downscale only)
    return [f.resize((round(f.width*h/f.height),h),Image.LANCZOS) for f in fr]
SC={n:scaled(fr,h) for n,fr,ms,pos,h,lk in LAYERS}
def text_layer(t):
    L=Image.new('RGBA',BG.size,(0,0,0,0)); d=ImageDraw.Draw(L)
    def ctext(s,y,font,fill):
        w=d.textlength(s,font=font); d.text(((BG.width-w)/2,y),s,font=font,fill=fill)
    ctext('Akari Atlas',150,F('KaiseiDecol-700.ttf',118),TEAL)
    ctext('Your world, one journey at a time.',322,F('Quicksand-400.ttf',36),TXT)
    steps=['Loading places','Syncing transit','Updating weather','Getting ready']
    k=min(3,int(t/1.2)%5) if t<6 else 3
    ctext(steps[k]+'…',742,F('Quicksand-600.ttf',34),TXT)
    # real-state pills (illustrative timing in the preview only)
    x0=BG.width/2-330
    for i,s in enumerate(steps):
        done=i<k; cur=i==k; cx=x0+i*220
        d.rounded_rectangle([cx-95,800,cx+95,842],21,fill=(247,242,232,230) if not done else (156,175,136,235),outline=(40,84,107,180) if cur else (200,190,170,200),width=2)
        w=d.textlength(('✓ ' if done else '')+s,font=F('Quicksand-600.ttf',20)); d.text((cx-w/2,810),('✓ ' if done else '')+s,font=F('Quicksand-600.ttf',20),fill=TEAL if not done else (255,255,255))
    return L
def render(t,reduced=False):
    im=BG.copy()
    for n,fr,ms,(cx,gy),h,lk in LAYERS:
        S=SC[n]; k=0 if reduced else int(t*1000/ms)
        if lk=='pingpong': cyc=list(range(len(S)))+list(range(len(S)-2,0,-1)); f=S[cyc[k%len(cyc)]]
        else: f=S[k%len(S)]
        im.alpha_composite(f,(round(cx-f.width/2),round(gy-f.height)))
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
if __name__=='__main__':
    tag=sys.argv[1] if len(sys.argv)>1 else 'preview'
    video(f'/home/claude/art/loading_{tag}_wide.mp4',(1152,768))
    video(f'/home/claude/art/loading_{tag}_phone.mp4',(432,768),crop=(480,0,1056,1024))
    # short GIF (2 walk cycles) for quick viewing in chat
    fr=[render(i*0.055).resize((768,512),Image.LANCZOS).convert('P',palette=Image.ADAPTIVE,colors=200) for i in range(32)]
    fr[0].save(f'/home/claude/art/loading_{tag}.gif',save_all=True,append_images=fr[1:],duration=55,loop=0)
    render(0.4).save(f'/home/claude/art/loading_{tag}_still.jpg',quality=88)
    print('ok')
