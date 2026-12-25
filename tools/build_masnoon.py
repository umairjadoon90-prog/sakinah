"""Builds src/data/masnoon.json: daily-life duas and adab. Usage: build_masnoon.py <hadith data dir> <src/data dir>
Every Arabic, Urdu and English line is a verbatim slice "from>to" of the published hadith-api files (or an ayah of quran.json).
The build fails if a slice is not found. Titles, the "when" line and search words are ours, not scripture."""
import json,re,sys
D,OUT=sys.argv[1:3]
NAMES=dict(bukhari='Sahih al-Bukhari',muslim='Sahih Muslim',abudawud='Sunan Abi Dawud',tirmidhi='Jami` at-Tirmidhi'.replace('`','‘'),ibnmajah='Sunan Ibn Majah',nasai='Sunan an-Nasa’i')
K=dict(b='bukhari',m='muslim',d='abudawud',t='tirmidhi',i='ibnmajah',n='nasai')
cl=lambda t:re.sub(r'\s+',' ',re.sub('[\u200e\u200f\u200c]','',t)).strip()
C={(l,b):{x['hadithnumber']:x for x in json.load(open(f'{D}/{l}-{b}.json'))['hadiths']} for l in('ara','urd','eng') for b in K.values()}
QS=json.load(open(f'{OUT}/quran.json'))
def nm(t):
  o=[];m=[]
  for i,c in enumerate(t):
    if c in 'أإآٱ': c='ا'
    c=dict(ى='ي',ئ='ي',ؤ='و').get(c,c)
    if c==' ' and (not o or o[-1]==' '): continue
    if c==' ' or 'ء'<=c<='ي' and c!='ـ': o.append(c);m.append(i)
  return ''.join(o),m
def cutA(t,s,w):
  a,z=(s+'>'+s).split('>')[:2];n,m=nm(t);a=nm(a)[0].strip();z=nm(z)[0].strip();i=n.find(a);assert i>=0,(w,'A start',a)
  j=n.find(z,i);assert j>=0,(w,'A end',z);e=m[j+len(z)-1]+1
  while e<len(t) and ('ً'<=t[e]<='ٰ' or t[e]=='ـ'): e+=1
  return re.sub(r'\s+([.،])',r'\1',re.sub(r'["{}]| ـ(?= )','',t[m[i]:e])).replace('  ',' ').strip()
def cutL(t,s,w):
  strip=s[0]=='-'; s=s.lstrip('-')  # a leading - drops the quoted Arabic when its translation follows
  a,z=(s+'>'+s if '>' not in s else s).split('>');i=t.find(a);assert i>=0,(w,'start',a);j=t.find(z,i) if z else len(t)-1;assert j>=0,(w,'end',z)
  r=t[i:j+len(z)] if z else t[i:]
  if strip: r=re.sub(r'«[^»]*»\s*','',r)
  r=re.sub(r'\} الزخرف : 14,13 \{','۔',r).replace('Allah,0 Allah','Allah, O Allah')  # an editor's verse note; a scanning slip for O
  r=re.sub(r'\s+([،۔,.!؟])',r'\1',r.replace('( ','(').replace(' )',')').replace('""','')); r=r.strip(' "”“’‘\'،,:;'); 
  r=r[0].upper()+r[1:]
  return r if r[-1] in '.۔!؟?)' else r+('۔' if re.search('[ا-ی]',r) else '.')
def src(ref,a=None,u=None,e=None,eref=None,uref=None):
  if ref[0]=='q':
    s,v=ref[1:].split(':');x=QS[int(s)-1];f,l=(v.split('-')*2)[:2];V=x['v'][int(f)-1:int(l)]
    return dict(a=' ۝ '.join(y[0] for y in V),u='۔ '.join(y[1] for y in V),e=' '.join(y[2] for y in V),ref=f"Qur’an, {x['name']} {s}:{v}",q=1)
  g=lambda l,r:C[(l,K[r[0]])][int(r[1:])]
  h=g('eng',ref);num=int(float(h.get('arabicnumber') or MISSING[ref])) if ref[0]=='m' else int(ref[1:])
  o=dict(a=cutA(cl(g('ara',ref)['text']),a,ref),u=cutL(cl(g('urd',uref or ref)['text']),u,uref or ref),e=' '.join(cutL(cl(g('eng',eref or ref)['text']),y,(eref or ref)) for y in e.split('+')),ref=f'{NAMES[K[ref[0]]]} {num}')
  if h['grades'] and ref[0] in 'dti':
    G=[x['grade'] for x in h['grades']];weak=[x for x in G if re.search(r'Da.?if|Weak',x)];assert len(weak)*2<len(G),(ref,G)
    o['g']='; '.join(f"{x['grade']} ({x['name']})" for x in h['grades'] if x['grade'] and not re.search('Isnaad Muttasil',x['grade']))
  if eref:
    n=int(float(g('eng',eref)['arabicnumber'])) if eref[0]=='m' else int(eref[1:]);o['n']=f'English from the narration in {NAMES[K[eref[0]]]} {n}'
  if uref: o['n']=f'Urdu from the narration in {NAMES[K[uref[0]]]} {int(uref[1:])}'
  return o
MISSING=dict(m2232='963')  # absent in the dataset; the narrations either side carry 963
X=[]
BAD=[]
def safe(x):
  try: return src(*x) if isinstance(x,tuple) else src(x)
  except AssertionError as e: BAD.append(e.args[0])
def E(id,cat,t,u,w,kw,*s): X.append(dict(id=id,cat=cat,t=t,u=u,w=w,k=' '.join(kw.split()),s=[safe(x) for x in s]))
exec(open(__file__.replace('build_masnoon.py','masnoon_list.py')).read())
for b in BAD: print(b)
assert not BAD
assert len({x['id'] for x in X})==len(X)
assert '\ufffd' not in json.dumps(X,ensure_ascii=False),'damaged letter in the source'
json.dump(X,open(f'{OUT}/masnoon.json','w'),ensure_ascii=False,indent=1)
print(len(X),'topics',sum(len(x['s']) for x in X),'texts')
