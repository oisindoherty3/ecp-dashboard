# Calibration against EirGrid Transmission System Map 2026 (PDF). Run from a folder holding map.pdf.
# Fits PDF page coords to lat/lon from labelled station dots, then lists stations that disagree.
import fitz,json,re,math,numpy as np,collections,random
pg=fitz.open('map.pdf')[0]
T=json.load(open('site/tdp.json'))
NODES=json.load(open('site/nodes.json'))
nk=lambda s:re.sub(r'[^a-z]','',re.sub(r'\(.*?\)','',s.lower()))
def dec(s):
    i=0;lat=lng=0;out=[]
    while i<len(s):
        for k in range(2):
            sh=r=0
            while True:
                b=ord(s[i])-63;i+=1;r|=(b&31)<<sh;sh+=5
                if b<32:break
            d=~(r>>1) if r&1 else r>>1
            if k==0:lat+=d
            else:lng+=d
        out.append((lat/1e3,lng/1e3))
    return out
main=lambda x,y: not((y>1640 and x>940) or y>1915 or (x<330 and y<860))
# names
ws=sorted(pg.get_text('words'),key=lambda w:(round(w[1]),w[0]))
names=[];cur=None
for w in ws:
    t=w[4]
    if not re.match(r"^[A-Z][A-Z'\-()]*$",t):cur=None;continue
    if cur and abs(w[1]-cur[1])<1 and 0<=w[0]-cur[2]<8:cur[2]=w[2];cur[4]+=' '+t
    else:cur=[w[0],w[1],w[2],w[3],t];names.append(cur)
names=[n for n in names if main((n[0]+n[2])/2,(n[1]+n[3])/2)]
# dots: small filled circles/squares
dots=[]
for d in pg.get_drawings():
    r=d['rect']
    if d['type'] in('f','fs') and 3<r.width<12 and 3<r.height<12 and d.get('fill') and main(r.x0,r.y0):
        dots.append(((r.x0+r.x1)/2,(r.y0+r.y1)/2))
dots=np.array(dots);print('dots',len(dots),'names',len(names))
st={}
for s in T['s']:st.setdefault(nk(s[1]),(s[4],s[5],s[1],s[2]))
for k,v in NODES.items():st.setdefault(k,(v[0],v[1],k,0))
def dotfor(n):
    # nearest dot to label box edge
    cx=np.clip(dots[:,0],n[0],n[2]);cy=np.clip(dots[:,1],n[1],n[3])
    d=np.hypot(dots[:,0]-cx,dots[:,1]-cy);i=d.argmin();return (dots[i],d[i])
pairs=[]
for n in names:
    k=nk(n[4])
    if k in st:
        p,dd=dotfor(n)
        if dd<14 and not(53.2<st[k][0]<53.5 and -6.55<st[k][1]<-6.0) and not(51.75<st[k][0]<51.95 and -8.6<st[k][1]<-8.1):pairs.append((tuple(p),st[k],n[4]))
F=lambda x,y:[x,y,1,x*x/1e3,x*y/1e3,y*y/1e3]
def fit(P):
    A=np.array([F(*p[0]) for p in P]);return np.linalg.lstsq(A,np.array([p[1][0] for p in P]),rcond=None)[0],np.linalg.lstsq(A,np.array([p[1][1] for p in P]),rcond=None)[0]
def errs(a,b,P):return np.array([math.hypot((np.dot(a,F(*p[0]))-p[1][0])*111,(np.dot(b,F(*p[0]))-p[1][1])*68) for p in P])
random.seed(2);best=None
for it in range(3000):
    try:a,b=fit(random.sample(pairs,6))
    except Exception:continue
    e=errs(a,b,pairs);n=(e<5).sum()
    if best is None or n>best[0]:best=(n,a,b)
a,b=best[1],best[2]
for it in range(4):
    e=errs(a,b,pairs);a,b=fit([p for p,x in zip(pairs,e) if x<4])
# reassign: among dots within 16pt of label box, take the one nearest our coordinate under the fit
for rnd in range(2):
    tr0=lambda x,y:(float(np.dot(a,F(x,y))),float(np.dot(b,F(x,y))))
    TD=np.array([tr0(*d) for d in dots])
    np2=[]
    for n in names:
        k=nk(n[4])
        if k not in st:continue
        cx=np.clip(dots[:,0],n[0],n[2]);cy=np.clip(dots[:,1],n[1],n[3]);dd=np.hypot(dots[:,0]-cx,dots[:,1]-cy)
        idx=np.where(dd<16)[0]
        if not len(idx):continue
        s0=st[k];de=np.hypot((TD[idx,0]-s0[0])*111,(TD[idx,1]-s0[1])*68);i=idx[de.argmin()]
        np2.append((tuple(dots[i]),s0,n[4]))
    pairs=np2
    e=errs(a,b,pairs);a,b=fit([p for p,x in zip(pairs,e) if x<4])
e=errs(a,b,pairs);print('pairs',len(pairs),'inliers<4km',(e<4).sum(),'median',round(float(np.median(e)),2))
tr=lambda x,y:(float(np.dot(a,F(x,y))),float(np.dot(b,F(x,y))))
print('\n-- stations where our point is >5 km from EirGrid 2026 dot:')
bad={}
for p,x in zip(pairs,e):
    if x>5:bad[p[2]]=(round(x),p[1][:2],tr(*p[0]))
for k,v in sorted(bad.items(),key=lambda kv:-kv[1][0]):print(f'{k:22s} {v[0]:4d} km ours {v[1][0]:.3f},{v[1][1]:.3f} map {v[2][0]:.3f},{v[2][1]:.3f}')
json.dump({k:[v[0],v[2]] for k,v in bad.items()},open('badst.json','w'))
print('\n-- labelled on map, not in our data:')
nf=[]
for n in names:
    if nk(n[4]) not in st:
        p,dd=dotfor(n);la,lo=tr(*p) if dd<14 else tr((n[0]+n[2])/2,(n[1]+n[3])/2);nf.append((n[4],round(la,3),round(lo,3)))
print(nf)
json.dump(nf,open('newst.json','w'))
# lines
our=[]
for l in T['l']:
    for g in l[5]:our+=dec(g)
our=np.array(our)
COL={(0.9,0.0,0.0):400,(0.0,0.44,1.0):275,(0.22,0.66,0.0):220,(0.0,0.0,0.0):110}
def dist(la,lo):return np.hypot((our[:,0]-la)*111,(our[:,1]-lo)*68).min()
missing=[]
for d in pg.get_drawings():
    c=d.get('color');w=round(d.get('width') or 0,2)
    if d['type']!='s' or not c:continue
    c=tuple(round(x,2) for x in c)
    if c not in COL or (c==(0.0,0.0,0.0) and w!=1.0):continue
    pts=[]
    for it in d['items']:
        if it[0]=='l':pts+= [it[1],it[2]]
        elif it[0]=='c':pts+=[it[1],it[4]]
    pts=[p for p in pts if main(p.x,p.y)]
    if len(pts)<2:continue
    ll=[tr(p.x,p.y) for p in pts]
    L=sum(math.hypot((ll[i][0]-ll[i-1][0])*111,(ll[i][1]-ll[i-1][1])*68) for i in range(1,len(ll)))
    far=[dist(*q)>2.5 for q in ll]
    if L>4 and sum(far)/len(far)>.6:missing.append((COL[c],round(L,1),ll[0],ll[-1]))
print('\n-- PDF line pieces not near any of our lines:',len(missing),'total km',round(sum(m[1] for m in missing)))
json.dump(missing,open('missing.json','w'))
