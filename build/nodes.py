import json,re,statistics,collections
def n(x): x=str(x or '').lower(); x=re.sub(r'\b(110|220|400|38)\s*kv\b','',x); x=re.sub(r'\(.*?\)','',x); return re.sub(r'[^a-z]','',x)
D=json.load(open('/mnt/project-files/dashboard/site/data.json'))
E=json.load(open('/tmp/nb/data.json'))
want={}
for k,nm in zip(E['dict']['node'],E['dict']['nodeName']): want[n(k)]=nm
for p in E['p']: want.setdefault(n(p[2]),p[2])
loc={}
for l in open('/mnt/project-files/ecp-dashboard/build/osm_nodes.txt'):
  a,b,c=l.strip().split('|'); loc[n(a)]=(float(b),float(c),'osm')
# DSO/TSO substation master: prefer 110/220 kV
for s in sorted(D['s'],key=lambda s:-int(s[2] or 0)):
  k=n(s[1])
  if k in want and k not in loc and s[3] and 51<s[3]<55.6: loc[k]=(s[3],s[4],'esbn')
# medians of project coordinates from the register (Total_gen 110kV field) and earlier ECP placement
g=collections.defaultdict(list)
for x in D['g']:
  if x[11] and x[12]: g[n(x[7])].append((x[11],x[12]))
for x in []:
  if x[11] and x[12]: g[n(x[5])].append((x[11],x[12]))
for k in want:
  if k not in loc and len(g.get(k,[]))>=1:
    v=g[k]; loc[k]=(statistics.median(a for a,b in v),statistics.median(b for a,b in v),'projects')
miss=[want[k] for k in want if k not in loc]
print(len(want),'located',sum(1 for k in want if k in loc),collections.Counter(v[2] for k,v in loc.items() if k in want),'missing',miss)
json.dump({k:[round(v[0],4),round(v[1],4),v[2]] for k,v in loc.items() if k in want},open('/mnt/project-files/ecp-dashboard/build/nodes.json','w'))
