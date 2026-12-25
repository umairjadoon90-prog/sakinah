"""Puts the Arabic in src/data into the Indo-Pak style of Pakistani masahif. Run it after build_data.py and build_masnoon.py.
Usage: indopak.py <ara-qurannastaleeqn.json from fawazahmed0/quran-api> <src/data dir>
Qur'an: the King Fahd Complex's own Indo-Pak text, untouched, for its Nastaleeq font (assets/fonts/IndoPak.ttf). That font draws its
pause signs from U+FD30-FDF5, so ui.tsx removes them from shared text. Hadith: the same words and vowels, only the signs are drawn the Pakistani way."""
import json,re,sys
SRC,OUT=sys.argv[1:3] if len(sys.argv)>2 else (None,None)
Q={(x['chapter'],x['verse']):x['text'].strip() for x in json.load(open(SRC))['quran']} if SRC else {}
def load(n): return json.load(open(f'{OUT}/{n}.json'))
def save(n,x,**k): json.dump(x,open(f'{OUT}/{n}.json','w'),ensure_ascii=False,**k)
def bones(t):  # letters only, one shape each; long a is written with or without an alif in the two editions
  t=re.sub('[آأإٱ]','ا',t); t=re.sub('[ىئ]','ي',t).replace('ؤ','و')
  return re.sub('[^ب-غف-ي]|[اوي]','',t.replace('ـ',''))
def ayat(ref):
  c,r=ref.split(':');a,b=(r.split('-')*2)[:2]
  return ' '.join(Q[int(c),i] for i in range(int(a),int(b)+1))
def pak(t):
  t=re.sub('لا([\u064b-\u0651]+)',r'ل\1ا',t).replace('\u0652','\u06e1')      # vowel on the lam; jazm
  t=re.sub('(ا|ل\u0650?|(?<!ج)\u0650|\u064e)ل(?:\u0651\u064e|\u064e\u0651)ه(?=[\u064b-\u0650\\s،.]|م\u0651|م\u064e\u0651|$)',lambda m:m[1]+'ل\u0651\u0670ه',t)  # Allah
  return re.sub('(^|[\\s،:(«"]|(?<=[\\s،:(«"])[وف]\u064e)[أإ](?=\u0651?[\u064e-\u0650])',r'\1ا',t)  # no hamza on an opening alif
if __name__=='__main__':
  old=load('quran');far=[]
  for s in old:
    for i,v in enumerate(s['v'],1):
      n=Q[s['n'],i]
      if '\u06e1' in v[0] and 'ٱ' in v[0] and bones(v[0])!=bones(n): far.append((s['n'],i,bones(v[0]),bones(n)))
      v[0]=n
  assert len(Q)==sum(len(s['v']) for s in old)==6236
  print('ayat whose letters differ from the edition used before:',len(far),far[:12])
  assert len(far)<60
  save('quran',old,separators=(',',':'))
  x=load('daily'); [d.update(a=ayat(d['ref'])) for d in x]; save('daily',x)
  x=load('hearts'); [d.update(a=ayat(d['ref'])) for h in x for d in [*h['ayat'],h['dua']]]; save('hearts',x)
  x=load('ahadith'); [d.update(a=pak(d['a'])) for d in x]; save('ahadith',x,indent=1)
  x=load('masnoon'); [d.update(a=ayat(d['ref'].split()[-1]) if d.get('q') else pak(d['a'])) for m in x for d in m['s']]; save('masnoon',x)
