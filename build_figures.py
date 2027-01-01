"""Builds the web figures from MakeHuman CC0 assets.
usage: build_figures.py <makehuman repo>/makehuman/data <unzipped system assets> <out dir> [figure,figure|tex|foot]
foot builds only the bare feet that the exercises page needs."""
import sys,json,base64,glob,os
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
MH,SYS,OUT=sys.argv[1:4]
def obj(path):
    v,t,g,F=[],[],'',{}
    for l in open(path):
        p=l.split()
        if not p:continue
        if p[0]=='v':v.append([float(x) for x in p[1:4]])
        elif p[0]=='vt':t.append([float(x) for x in p[1:3]])
        elif p[0]in'go' and len(p)>1:g=p[1]
        elif p[0]=='f':F.setdefault(g,[]).append([[int(a) if a else 1 for a in (q.split('/')+['1'])[:2]] for q in p[1:]])
    return np.array(v),np.array(t),{k:[np.array(f)-1 for f in x] for k,x in F.items()}
BV,BT,BF=obj(MH+'/3dobjs/base.obj')
RIG=json.load(open(MH+'/rigs/default.mhskel'));WT=json.load(open(MH+'/rigs/default_weights.mhw'))['weights']
def target(v,name,w):
    if abs(w)<1e-4:return
    f=f'{MH}/targets/{name}.target'
    if not os.path.exists(f):print('missing',name);return
    a=np.array([[float(x) for x in l.split()] for l in open(f) if l.strip() and l[0]!='#'])
    if a.size:v[a[:,0].astype(int)]+=a[:,1:]*w
def body(sex,race,muscle,weight,height,prop,cup=None):
    v=BV.copy();mus={'averagemuscle':1-(muscle-.5)*2,'maxmuscle':(muscle-.5)*2};wei={'minweight':(.5-weight)*2,'averageweight':1-(.5-weight)*2}
    for r,w in race.items():target(v,f'macrodetails/{r}-{sex}-young',w)
    for m,a in mus.items():
        for q,b in wei.items():
            target(v,f'macrodetails/universal-{sex}-young-{m}-{q}',a*b)
            target(v,f'macrodetails/height/{sex}-young-{m}-{q}-{"max" if height>.5 else "min"}height',a*b*abs(height-.5)*2)
            target(v,f'macrodetails/proportions/{sex}-young-{m}-{q}-idealproportions',a*b*(prop-.5)*2)
            if cup:target(v,f'breast/female-young-{m}-{q}-mincup-averagefirmness',a*b*cup)
    for n,w in {'mouth-corner-puller':.32,'eye-left-slit':.12,'eye-right-slit':.12}.items():target(v,'expression/units/%s/%s'%(max(race,key=race.get),n),w)
    return v
# ---- reduced rig
KEEP=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head','eye.L','eye.R']
for s in'LR':KEEP+=[b+'.'+s for b in['clavicle','shoulder01','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist','upperleg01','upperleg02','lowerleg01','lowerleg02','foot','toes']]+[f'finger{i}-{j}.{s}' for i in range(1,6) for j in(1,2,3)]
def kept(b):
    if b.startswith('toe'):return'toes'+b[-2:]
    while b not in KEEP:b=RIG['bones'][b]['parent']
    return b
W=np.zeros((len(BV),len(KEEP)))
for b,l in WT.items():
    k=KEEP.index(kept(b))
    for i,w in l:W[i,k]+=w
s=W.sum(1,keepdims=True);W[(s[:,0]==0),9]=1;W/=np.maximum(W.sum(1,keepdims=True),1e-9)
def joint(v,b,end='head'):
    if b.startswith('toes'):return np.mean([joint(v,f'toe{i}-1'+b[-2:]) for i in(1,2,3,4)],0)
    return v[RIG['joints'][RIG['bones'][b][end]]].mean(0)
def lm(v):
    J={b:joint(v,b) for b in KEEP}
    for s in'LR':
        J['toeTip.'+s]=np.mean([joint(v,f'toe{i}-{3 if i>1 else 2}.{s}','tail') for i in(1,2,3)],0)
        for i in range(1,6):J[f'tip{i}.{s}']=joint(v,f'finger{i}-3.{s}','tail')
        J['armpit.'+s]=J['shoulder01.'+s]
    return J
# ---- Catmull-Clark for the clothing shell (all vertex data travels as one row)
def subdivide(X,F):
    F=np.array(F);n=len(X);fc=X[F].mean(1);E={};fe=np.zeros_like(F)
    ef=[]
    for i,f in enumerate(F):
        for j in range(4):
            k=tuple(sorted((f[j],f[(j+1)%4])))
            if k not in E:E[k]=len(E);ef.append([])
            fe[i,j]=E[k];ef[E[k]].append(i)
    ek=np.array(list(E));mid=X[ek].mean(1);ep=mid.copy();bd=np.array([len(x)<2 for x in ef])
    a=np.array([x[:2] if len(x)>1 else [x[0],x[0]] for x in ef]);ep[~bd]=(mid[~bd]*2+fc[a[~bd]].sum(1))/4
    cnt=np.zeros(n);fs=np.zeros_like(X);np.add.at(fs,F.ravel(),np.repeat(fc,4,0));np.add.at(cnt,F.ravel(),1)
    ec=np.zeros(n);es=np.zeros_like(X)
    for c in(0,1):np.add.at(es,ek[:,c],mid);np.add.at(ec,ek[:,c],1)
    NV=X.copy();ok=cnt>0;c=cnt[ok][:,None];NV[ok]=(fs[ok]/c+2*es[ok]/ec[ok][:,None]+(c-3)*X[ok])/c
    be=ek[bd];bs=np.zeros_like(X);bc=np.zeros(n)
    for c2 in(0,1):np.add.at(bs,be[:,c2],X[be[:,1-c2]]);np.add.at(bc,be[:,c2],1)
    b=bc==2;NV[b]=X[b]*.75+bs[b]*.125
    o=n+len(ek);R=[]
    for i,f in enumerate(F):
        for j in range(4):R.append([f[j],n+fe[i,j],o+i,n+fe[i,j-1]])
    return np.vstack([NV,ep,fc]),np.array(R)
def normals(v,F):
    n=np.zeros_like(v)
    for f in F:
        a=v[f];c=np.cross(a[2]-a[0],a[3%len(f)]-a[1]);n[f]+=c
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def b64(a):return base64.b64encode(a.tobytes()).decode()
def pack(v,n,w,F,uv=None,fuv=None):
    """split at uv seams, quantise, base64"""
    key={};vi=[];ti=[];idx=[]
    for q,f in enumerate(F):
        c=[]
        for j,a in enumerate(f):
            k=(a,fuv[q][j] if fuv is not None else 0)
            if k not in key:key[k]=len(vi);vi.append(k[0]);ti.append(k[1])
            c.append(key[k])
        idx+=[c[0],c[1],c[2]]+([c[0],c[2],c[3]] if len(c)>3 else [])
    p=v[vi];lo,hi=p.min(0),p.max(0);o={'n':len(vi),'lo':[round(float(x),5) for x in lo],'hi':[round(float(x),5) for x in hi]}
    o['p']=b64(np.round((p-lo)/(hi-lo)*65535).astype('<u2'));o['nr']=b64(np.round(n[vi]*127).astype('i1'))
    ww=w[vi];s=np.argsort(-ww,1)[:,:4];x=np.take_along_axis(ww,s,1);x/=x.sum(1,keepdims=True);x=np.round(x*255).astype(int);x[:,0]+=255-x.sum(1)
    o['si']=b64(s.astype('u1'));o['sw']=b64(x.astype('u1'));o['i']=b64(np.array(idx,'<u2'));assert len(vi)<65536
    if uv is not None:o['uv']=b64(np.round(np.clip(uv[ti],0,1)*65535).astype('<u2'))
    return o
def fit(path,v):
    d=os.path.dirname(path);H={};rows=[];on=False
    for l in open(path):
        p=l.split()
        if not p or p[0][0]=='#':continue
        if on:
            try:rows.append([float(x) for x in p])
            except ValueError:
                H[p[0]]=p[1:]
                if p[0]=='delete_verts':on=False
        elif p[0]=='verts':on=True
        if not on and p[0]!='verts':H[p[0]]=p[1:]
    sc=[abs(v[int(H[a][0])][i]-v[int(H[a][1])][i])/float(H[a][2]) if a in H else 1 for i,a in enumerate(['x_scale','y_scale','z_scale'])]
    P=[];WW=[]
    for r in rows:
        if len(r)<9:k=int(r[0]);P.append(v[k]);WW.append(W[k])
        else:
            i=[int(x) for x in r[:3]];b=np.array(r[3:6]);P.append(b@v[i]+np.array(r[6:9])*sc);WW.append(np.maximum(b,0)@W[i])
    ov,ot,of=obj(d+'/'+H['obj_file'][0]);F=[f for g in of.values() for f in g]
    return np.array(P),np.array(WW),[f[:,0] for f in F],[f[:,1] for f in F],ot
# ---- figures
FIG={'v-f':dict(sex='female',race={'caucasian':1},muscle=.68,weight=.22,height=.56,prop=.95,cup=.8),
 'v-m':dict(sex='male',race={'caucasian':1},muscle=.74,weight=.36,height=.56,prop=.95),
 'b-f':dict(sex='female',race={'african':.85,'caucasian':.15},muscle=.68,weight=.22,height=.58,prop=.95,cup=.8),
 'b-m':dict(sex='male',race={'african':.85,'caucasian':.15},muscle=.74,weight=.36,height=.58,prop=.95),
 'c-f':dict(sex='female',race={'asian':1},muscle=.68,weight=.22,height=.52,prop=.95,cup=.8),
 'c-m':dict(sex='male',race={'asian':1},muscle=.74,weight=.36,height=.54,prop=.95)}
SKIN={'v-f':'young_caucasian_female2','v-m':'young_caucasian_male','b-f':'young_african_female','b-m':'young_african_male','c-f':'young_asian_female','c-m':'young_asian_male'}
TALL={'v-f':16.9,'v-m':18.1,'b-f':17.1,'b-m':18.2,'c-f':16.6,'c-m':17.7}
HAIR={'v-f':'ponytail01','b-f':'ponytail01','c-f':'ponytail01','v-m':'short04','b-m':'short01','c-m':'short04'}
# ---- bare foot for the exercises page: left foot and ankle, one bone per toe joint, and an instep that can bend
TOES=[f'toe{i}-{j}' for i in range(1,6) for j in range(1,3 if i==1 else 4)];FB=['leg','hind','fore','lhind','lfore']+TOES  # l = the outer edge, which stays down when the arch lifts
def ramp(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def foot(k):
    c=FIG[k];v=body(**c);v*=TALL[k]/np.ptp(v[:13380,1]);v[:,1]-=v[:13380,1].min();J={b:joint(v,b+'.L') for b in TOES+['foot']}
    w={}
    for b,l in WT.items():
        for i,a in l:w.setdefault(i,{})[b]=a
    # every face of the left leg up to where the tights end, with its skin coordinates
    Q=[f for f in BF['body'] if v[f[:,0]][:,0].min()>0 and v[f[:,0]][:,1].min()<1.75 and v[f[:,0]][:,0].max()<4]
    u,inv=np.unique(np.concatenate([f[:,0] for f in Q]),return_inverse=True);F=inv.reshape(-1,4);uv=np.array([BT[f[:,1]] for f in Q])
    X=np.zeros((len(u),3+len(FB)));X[:,:3]=v[u];an=J['foot'];ball=np.mean([J[f'toe{i}-1'] for i in range(1,6)],0);hinge=an[2]+.42*(ball[2]-an[2])
    for n,i in enumerate(u):
        x,y,z=v[i]
        for b,a in w.get(i,{}).items():
            b=b[:-2] if b[-2:]=='.L' else b
            if b in TOES:X[n,3+FB.index(b)]+=a
            elif b=='foot':
                out=ramp(-.05,.55,x-an[0]-.06*(z-an[2]))*(1-ramp(.35,.7,y));fw=ramp(hinge-.42,hinge+.42,z)
                for b2,m in(('hind',(1-out)*(1-fw)),('fore',(1-out)*fw),('lhind',out*(1-fw)),('lfore',out*fw)):X[n,3+FB.index(b2)]+=a*m
            else:X[n,3]+=a
    for _ in range(2):
        m=(uv+np.roll(uv,-1,1))/2;ce=uv.mean(1);uv=np.stack([uv,m,np.repeat(ce[:,None],4,1),np.roll(m,1,1)],2).reshape(-1,4,2);X,F=subdivide(X,F)
    p=X[:,:3];W2=np.maximum(X[:,3:],0);W2/=np.maximum(W2.sum(1,keepdims=True),1e-9)
    # crop the skin picture to the foot
    im=Image.open(glob.glob(f'{SYS}/skins/{SKIN[k]}/*.png')[0]).convert('RGB');lo,hi=uv.reshape(-1,2).min(0)-.004,uv.reshape(-1,2).max(0)+.004
    im=im.crop([int(round(q)) for q in(lo[0]*im.width,(1-hi[1])*im.height,hi[0]*im.width,(1-lo[1])*im.height)]);im.save(f'{OUT}/foot-{k}.jpg',quality=86,optimize=True)
    fu=np.arange(len(F)*4).reshape(-1,4);t=((uv-lo)/(hi-lo)).reshape(-1,2);q=np.unique(np.round(t,5),axis=0,return_inverse=True);fu=q[1].reshape(-1,4)
    o={'bones':FB,'J':{a:[round(float(x),4) for x in b] for a,b in J.items()},'hinge':round(float(hinge),4),'foot':pack(p,normals(p,F),W2,list(F),q[0],list(fu))}
    for i in range(1,6):o['J'][f'tip{i}']=[round(float(x),4) for x in joint(v,f'toe{i}-{2 if i==1 else 3}.L','tail')]
    json.dump(o,open(f'{OUT}/foot-{k}.json','w'),separators=(',',':'));print('foot',k,o['foot']['n'],im.size,os.path.getsize(f'{OUT}/foot-{k}.json')//1024,'KB',os.path.getsize(f'{OUT}/foot-{k}.jpg')//1024,'KB')
if 'foot' in sys.argv[4:]:
    for k in('b-f','b-m'):foot(k)
    sys.exit()
if len(sys.argv)>4:FIG={k:FIG[k] for k in sys.argv[4].split(',') if k in FIG}
def cover(v,J,sex,m=0.0):
    """signed garment coverage in the rest pose, > m means under cloth. Mirrors the shader in index.html."""
    x=np.abs(v[:,0]);y,z=v[:,1],v[:,2];sh=J['upperarm01.L'];nk=J['neck01']
    if sex=='male':
        a=J['lowerarm01.L']-sh;L=np.linalg.norm(a);p=np.stack([x,y,z],1)-sh;t=p@(a/L)/L
        neck=np.where(y<nk[1]-1.3,9,np.minimum(np.hypot(x,(z-nk[2]-.1)*.95)-.87,nk[1]+.35-y))
        c=np.where(y<sh[1]-3.2,sh[0]+1.2-x,np.where(x>sh[0]-.25,(.42-t)*L,L));c=np.minimum(c,neck)
        return c-m
    top=sh[1]-.62+.0*x+np.where(z>nk[2]+.1,.1,-.35)+.42*np.minimum(x/.9,1)**2-1.3*np.maximum(0,x-1.02)
    arm=np.minimum((sh[0]-.12-x)+np.maximum(0,(sh[1]-1.0-y))*2.2,np.where(y>10.3,sh[0]+.38,sh[0]+1.2)-x)
    c=np.minimum(top-y,arm)
    if m==0:c=np.maximum(c,np.where(y>sh[1]-1.2,.075-np.abs(x-.98),-1.))
    return c-m
for k,c in FIG.items():
    v=body(**c);sex=c['sex'];v*=TALL[k]/np.ptp(v[:13380,1]);J=lm(v);o={'sex':sex,'bones':KEEP}
    floor=v[:13380,1].min();v[:,1]-=floor;J={a:b-[0,floor,0] for a,b in J.items()}
    o['J']={a:[round(float(x),4) for x in b] for a,b in J.items()}
    # clothing shell
    T=[f[:,0] for f in BF['helper-tights']];u,inv=np.unique(np.concatenate(T),return_inverse=True);TF=inv.reshape(-1,4)
    X=np.hstack([v[u],W[u]]);X,TF=subdivide(X,TF);tv,tw=X[:,:3],X[:,3:]
    cv=cover(tv,J,sex);TF=[f for f in TF if cv[f].max()>-1.3]
    tn=normals(tv,TF);up=np.clip((tv[:,1]-J['upperarm01.L'][1]+2.2)/1.2,0,1)[:,None];o['cloth']=pack(tv+tn*(.02+.035*up),tn,tw,TF)
    # body without what the cloth hides
    B=BF['body'];cb=cover(v,J,sex,.2);vis=[f for f in B if not (cb[f[:,0]].min()>0)];hid=[f for f in B if cb[f[:,0]].min()>0]
    n=normals(v,[f[:,0] for f in B]);under=np.clip((cover(v,J,sex)+.28)/.3,0,1)[:,None]*.1
    o['body']=pack(v-n*under,n,W,[f[:,0] for f in vis],BT,[f[:,1] for f in vis])
    for part,path in{'eyes':'eyes/low-poly/low-poly.mhclo','brow':'eyebrows/eyebrow0%s'%('01' if sex=='female' else '10')+'/eyebrow0%s.mhclo'%('01' if sex=='female' else '10'),'lash':'eyelashes/eyelashes0%s/eyelashes0%s.mhclo'%(('2','2') if sex=='female' else ('1','1')),'hair':f'hair/{HAIR[k]}/{HAIR[k]}.mhclo'}.items():
        P,PW,F,FU,ot=fit(f'{SYS}/{path}',v)
        if HAIR[k]=='ponytail01' and part=='hair':
            hd=J['head'];q=P[:,2]<hd[2]-1.0 ;keep=[i for i,f in enumerate(F) if not (P[f][:,2].min()<v[:13380][v[:13380,1]>hd[1]][:,2].min()-.22 or P[f][:,1].min()<hd[1]-.15)]
            F=[F[i] for i in keep];FU=[FU[i] for i in keep]
        o[part]=pack(P,normals(P,F),PW,F,ot,FU)
    hv=v[:13380][v[:13380,1]>J['head'][1]+.4];o['skull']=[round(float(x),4) for x in [hv[:,1].max(),hv[:,2].min(),hv[:,2].max(),np.abs(hv[:,0]).max()]]
    # skin texture with everything under cloth painted flat
    im=Image.open(glob.glob(f'{SYS}/skins/{SKIN[k]}/*.png')[0]).convert('RGB');s=im.width;D=ImageDraw.Draw(im)
    arm=np.array(im)[int(s*.02):int(s*.98):9,::9].reshape(-1,3);tone=tuple(int(x) for x in np.median(arm,0))
    for f in hid:D.polygon([(BT[t][0]*s,(1-BT[t][1])*s) for t in f[:,1]],fill=tone)
    # darken the scalp under the hair so gaps between strands read as hair
    P=fit(f'{SYS}/hair/{HAIR[k]}/{HAIR[k]}.mhclo',v)[0];P=P[P[:,1]>J['head'][1]+.1];hi=[i for i in range(13380) if v[i,1]>J['head'][1]+.1]
    near=np.zeros(len(v),bool)
    for i in hi:near[i]=np.sqrt(((P-v[i])**2).sum(1)).min()<.14 and not (abs(v[i,0])>.6 and v[i,1]<J['eye.L'][1]+.3)
    mk=Image.new('L',im.size,0);D=ImageDraw.Draw(mk)
    for f in B:
        if near[f[:,0]].all() and not (v[f[:,0]][:,2].mean()>J['eye.L'][2]-.35 and v[f[:,0]][:,1].mean()<J['eye.L'][1]+.55):D.polygon([(BT[t][0]*s,(1-BT[t][1])*s) for t in f[:,1]],fill=235)
    im.paste(Image.new('RGB',im.size,{'v-f':(66,42,30),'v-m':(70,52,40)}.get(k,(24,17,16))),(0,0),mk.filter(ImageFilter.GaussianBlur(s/260)))
    im.save(f'{OUT}/{k}.jpg',quality=84,optimize=True)
    json.dump(o,open(f'{OUT}/{k}.json','w'),separators=(',',':'))
    print(k,'height %.2f'%(v[:13380,1].max()/10),{p:o[p]['n'] for p in('body','cloth','hair','eyes','brow','lash')},os.path.getsize(f'{OUT}/{k}.json')//1024,'KB',os.path.getsize(f'{OUT}/{k}.jpg')//1024,'KB',tone)
def tex(src,dst,s,q=85):
    im=Image.open(src);im=im.convert('RGBA');a=np.asarray(im).astype(float);al=a[...,3:]/255;pm=Image.fromarray((a[...,:3]*al).astype('u1'));am=im.getchannel('A')
    # bleed colour outwards so transparent texels never leave a pale fringe
    rgb=a[...,:3].copy()
    for rad in(40,12,4):
        w=np.asarray(am.filter(ImageFilter.GaussianBlur(rad))).astype(float)[...,None]/255;b=np.asarray(pm.filter(ImageFilter.GaussianBlur(rad))).astype(float)/np.maximum(w,.02)
        rgb=np.where((al<.9)&(w>.03),np.minimum(b,255),rgb)
    im=Image.fromarray(np.dstack([rgb,a[...,3]]).astype('u1')).resize((s,s),Image.LANCZOS);im.save(f'{OUT}/{dst}.webp',quality=q,method=6,exact=True);print(dst,os.path.getsize(f'{OUT}/{dst}.webp')//1024)
if len(sys.argv)<5 or 'tex' in sys.argv[4:]:
    for h in set(HAIR.values()):tex(f'{SYS}/hair/{h}/{h}_diffuse.png','hair-'+h,1024)
    tex(f'{SYS}/eyes/materials/brown_eye.png','eye',512);tex(f'{SYS}/eyebrows/eyebrow001/eyebrow001.png','brow-f',512);tex(f'{SYS}/eyebrows/eyebrow010/eyebrow010.png','brow-m',512)
    tex(f'{SYS}/eyelashes/eyelashes02/eyelashes02.png','lash-f',512);tex(f'{SYS}/eyelashes/eyelashes01/eyelashes01.png','lash-m',512)
