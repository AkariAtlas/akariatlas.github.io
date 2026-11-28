"""Rebuilds the loading background from HD library layers (art/master). Writes static base + separate sway layers."""
from PIL import Image, ImageFilter, ImageOps
import numpy as np, json
M='/home/claude/akariatlas.github.io/art/master/'; OUT='/home/claude/akariatlas.github.io/art/loading/layers/'
W,H=1536,1024; old=Image.open('/home/claude/akariatlas.github.io/art/loading/loading_bg_1536x1024.png').convert('RGBA')
def L(p): return Image.open(M+p).convert('RGBA')
def fit(im,w=None,h=None):
    if w: h=round(im.height*w/im.width)
    else: w=round(im.width*h/im.height)
    return im.resize((w,h),Image.LANCZOS)
def feather(im,top=0,bottom=0,left=0,right=0):
    a=np.array(im.getchannel('A')).astype(np.float32); h,w=a.shape
    for n,sl in ((top,lambda i:(i,slice(None))),(bottom,lambda i:(h-1-i,slice(None))),(left,lambda i:(slice(None),i)),(right,lambda i:(slice(None),w-1-i))):
        for i in range(n): a[sl(i)]*= (i/n)**1.4
    im=im.copy(); im.putalpha(Image.fromarray(a.astype(np.uint8))); return im
# paper base with soft watercolor wash
r=np.random.RandomState(4); paper=np.ones((H,W,3))*np.array([247,242,232],float)
wash=np.array(Image.fromarray((r.rand(H//16,W//16)*255).astype(np.uint8)).resize((W,H),Image.BICUBIC).filter(ImageFilter.GaussianBlur(30))).astype(float)/255
paper-= (wash[...,None]-.5)*np.array([10,10,14]); grain=r.normal(0,2.2,(H,W,1)); paper=np.clip(paper+grain,0,255)
base=Image.fromarray(paper.astype(np.uint8)).convert('RGBA')
# emblem (Fuji + sun) carried over from the approved art, feathered into the paper
em=old.crop((560,30,980,160)); m=Image.new('L',em.size,0); 
from PIL import ImageDraw; ImageDraw.Draw(m).ellipse((10,0,em.width-10,em.height-4),fill=255); m=m.filter(ImageFilter.GaussianBlur(14)); em.putalpha(m)
base.alpha_composite(em,(560,30))
P={}
sk=L('backgrounds/taipei_skyline.png'); sk=sk.crop((0,0,sk.width,int(sk.height*.93)))
sky=feather(ImageOps.mirror(fit(sk,w=980)),top=170,left=40,right=200,bottom=10); P['skyline']=(sky,(-30,640-sky.height))
lake=feather(fit(L('water/water_01.png'),w=1100).crop((0,0,1100,150)),top=25,left=120,right=120,bottom=40); P['lake']=(lake,(-40,505))
pth=L('bridge_path/bridge_path_08.png'); pth=pth.crop((int(pth.width*.32),int(pth.height*.12),pth.width,pth.height))
path=feather(pth.resize((1800,190),Image.LANCZOS),top=8,bottom=22); P['path']=(path,(-130,605))
fence=fit(L('bridge_path/bridge_path_01.png'),w=900)
shop=fit(L('shop/shop_01.png'),w=640); P['shop']=(shop,(980,310))
for k in ('skyline','path'): im,pos=P[k]; base.alpha_composite(im,pos)
base.alpha_composite(shop,(980,310))
base.convert('RGB').save(OUT+'base.png')
# sway layers (drawn per frame by build_scene): name, file, width, pos, anchor ('left','bottom','top-right')
SW=[('branch','sakura_branch_4/sakura_branch_4_01.png',760,(-110,-70),'left',False),
    ('bloom','sakura_bloom_1/sakura_bloom_1_01.png',600,(1060,-110),'right',True),
    ('hydrangea','hydrangea/hydrangea_01.png',430,(-110,745),'bottom',False),
    ('foliage','foliage/foliage_09.png',620,(1010,880),'bottom',False)]
meta=[]
for n,f,w,pos,anc,flip in SW:
    im=fit(L(f),w=w); im=ImageOps.mirror(im) if flip else im; im.save(OUT+f'sway_{n}.png'); meta.append({'name':n,'pos':pos,'anchor':anc})
json.dump({'shop_pos':[980,310],'shop_scale':640/1491,'sway':meta},open(OUT+'layers.json','w'),indent=1)
# preview composite
pv=base.copy()
for n,f,w,pos,anc,flip in SW: pv.alpha_composite(Image.open(OUT+f'sway_{n}.png'),(max(pos[0],0),max(pos[1],0)) if False else (0,0)) if False else None
for d in meta:
    im=Image.open(OUT+f"sway_{d['name']}.png"); x,y=d['pos']; c=Image.new('RGBA',(W,H)); c.paste(im,(x,y),im); pv.alpha_composite(c)
pv.convert('RGB').save('/tmp/newbg.jpg',quality=85); print('ok')
