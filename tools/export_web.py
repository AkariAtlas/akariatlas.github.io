"""Exports the loading scene as light web assets (art/loading/web) + scene.json for the in-app scene."""
from PIL import Image; import glob, json, os
R='/home/claude/akariatlas.github.io/art/'; O=R+'loading/web/'; os.makedirs(O,exist_ok=True)
def sc(im,h): return im.resize((max(1,round(im.width*h/im.height)),h),Image.LANCZOS)
def strip(files,h,name,q=86):
    fr=[sc(Image.open(f).convert('RGBA'),h) for f in sorted(files)]; w=max(f.width for f in fr); s=Image.new('RGBA',(w*len(fr),h))
    for i,f in enumerate(fr): s.paste(f,(i*w+(w-f.width)//2,0),f)
    s.save(O+name+'.webp',quality=q,method=6); return {'w':w,'h':h,'n':len(fr)}
def one(f,h,name,q=86,k=None):
    im=Image.open(f).convert('RGBA'); im=sc(im,h) if h else im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    im.save(O+name+'.webp',quality=q,method=6); return {'w':im.width,'h':im.height}
M={'sprites':{},'poses':{},'cat':{},'layouts':{}}
M['sprites']['walk']=strip(glob.glob(R+'master/akari_hd/walk/hd/akari_walk_0*.png'),330,'akari_walk')
M['sprites']['dog']=strip(glob.glob(R+'loading/dog_v3/dog_walk/512/dog_walk_0*.png'),172,'dog_walk')
M['sprites']['wag']=strip(glob.glob(R+'loading/dog_v3/dog_tailwag/512/dog_tailwag_0*.png'),172,'dog_wag')
P=R+'master/akari_hd/poses/akari_'
for n in ['map_walk_a','map_walk_h','map_walk_b','map_walk_i','map_walk_c','map_walk_d','map_walk_e','map_stand','wave','cheer_walk','cheer_hop','cheer_skip','cheer_jump','celebrate','cheer_both','arms_open','happy_stand_a','straps_stand_c','happy_stand_b','straps_stand_d']:
    M['poses'][n]=one(P+n+'.png',330,'p_'+n)
M['poses']['sit_bench']=one(P+'sit_bench.png',280,'p_sit_bench')
C=R+'master/cat_poses/cat_poses_'
for k,n in {'sleep':'06','stretch':'10','lick':'11','happy':'12','calm':'01','z':'03'}.items(): M['cat'][k]=one(C+n+'.png',None,'cat_'+k,k=0.55 if k=='z' else 0.30)
for p in ['petal_a','petal_b']: one(R+f'master/travel_deco/{p}.png',None,p,k=0.12) if os.path.exists(R+f'master/travel_deco/{p}.png') else None
L=R+'loading/layers/'
for W in (1536,1820,2390):
    b=Image.open(L+('base.png' if W==1536 else f'base_{W}.png')).convert('RGB'); b.save(O+f'base_{W}.webp',quality=78,method=6)
    j=json.load(open(L+('layers.json' if W==1536 else f'layers_{W}.json')))
    for d in j['sway']:
        if not os.path.exists(O+f"sway_{d['name']}.webp"): Image.open(L+f"sway_{d['name']}.png").save(O+f"sway_{d['name']}.webp",quality=84,method=6)
        d['w'],d['h']=Image.open(L+f"sway_{d['name']}.png").size
    DX=W-1536; M['layouts'][W]={'dx':DX,'sway':j['sway']}
json.dump(M,open(O+'scene.json','w'))
tot=sum(os.path.getsize(O+f) for f in os.listdir(O)); print('files',len(os.listdir(O)),'KB',tot//1024)
for f in sorted(os.listdir(O)): print(f,os.path.getsize(O+f)//1024)
