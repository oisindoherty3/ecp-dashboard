import json,re,numpy as np
from scipy.spatial import Voronoi
from shapely.geometry import shape,Polygon,MultiPolygon,mapping,box
from shapely.ops import unary_union
S='/mnt/project-files/ecp-dashboard/site/'
G=json.load(open(S+'ireland.json'));E=json.load(open(S+'ecp.json'));N=json.load(open(S+'nodes.json'))
land=unary_union([shape(f['geometry']) for f in G['features'] if not f['properties'].get('ni')]).buffer(0)
def nk(s): return re.sub(r'[^a-z]','',re.sub(r'\(.*?\)','',s.lower()))
area={}
for r in E['r']: area[E['dict']['node'][r[2]]]=E['dict']['area'][r[0]]
pts=[];lab=[]
for k,a in area.items():
  v=N.get(nk(k))
  if not v or v[2]=='projects': continue
  x,y=v[1],v[0]*1.0
  if any(abs(x-p[0])<1e-4 and abs(y-p[1])<1e-4 for p in pts): continue
  pts.append((x,y));lab.append(a)
P=np.array(pts);P2=P.copy();P2[:,0]*=0.6 # equal-ish scale
far=np.array([[-30,40],[30,40],[-30,70],[30,70]])
vor=Voronoi(np.vstack([P2,far]))
cells={}
for i,a in enumerate(lab):
  reg=vor.regions[vor.point_region[i]]
  if -1 in reg or not reg: continue
  poly=Polygon([(vor.vertices[j][0]/0.6,vor.vertices[j][1]) for j in reg]).buffer(0)
  cells.setdefault(a,[]).append(poly)
feats=[]
for a,cs in cells.items():
  g=unary_union(cs).intersection(land)
  parts=list(g.geoms) if hasattr(g,'geoms') else [g]
  tot=sum(p.area for p in parts)
  main=max(parts,key=lambda p:p.area)
  keep=[p for p in parts if p.area>0.002 or p is main]
  g=MultiPolygon([p for p in keep if p.geom_type=='Polygon']).simplify(0.01)
  c=main.representative_point()
  feats.append({'type':'Feature','properties':{'a':a,'lx':round(c.x,3),'ly':round(c.y,3),'parts':len(keep)},'geometry':json.loads(json.dumps(mapping(g)))})
  print(a,len(parts),len(keep),round(tot,3))
from shapely.ops import linemerge
U={a:unary_union(cs) for a,cs in cells.items()}
ks=list(U);segs=[]
for i in range(len(ks)):
  for j in range(i+1,len(ks)):
    x=U[ks[i]].boundary.intersection(U[ks[j]].boundary)
    if x.is_empty: continue
    x=x.intersection(land.buffer(0.01))
    if x.is_empty: continue
    gs=list(x.geoms) if hasattr(x,'geoms') else [x]
    for g in gs:
      if g.geom_type in('LineString','MultiLineString'): segs.append(g)
B=linemerge(unary_union(segs)).simplify(0.01)
feats.append({'type':'Feature','properties':{'border':1},'geometry':json.loads(json.dumps(mapping(B)))})
print('border',B.geom_type,B.length)
def rnd(o):
  if isinstance(o,float): return round(o,3)
  if isinstance(o,(list,tuple)): return [rnd(x) for x in o]
  if isinstance(o,dict): return {k:rnd(v) for k,v in o.items()}
  return o
json.dump(rnd({'type':'FeatureCollection','features':feats}),open(S+'areas.json','w'),separators=(',',':'))
