"""Builds src/data from the published datasets (fawazahmed0/quran-api, fawazahmed0/hadith-api).
Every line of scripture is a verbatim slice of those files: the build fails if a slice is not found."""
import json,re,sys,unicodedata as U
D=sys.argv[1]; OUT=sys.argv[2]
J=lambda n:json.load(open(f'{D}/{n}.json'))
q={k:{(a['chapter'],a['verse']):a['text'].strip() for a in J(n)['quran']} for k,n in dict(a='ara-quranuthmanihaf',u='urd-fatehmuhammadja',e='eng-ummmuhammad').items()}
# That edition has stray spaces inside words with an open tanwin. Take the same King Fahd text as published by
# quranenc.com (npm quran-json 3.1.2), written with the standard tanwin code points, and prove the two agree letter for letter and mark for mark.
TAN={0x657:0x8f0,0x65e:0x8f1,0x656:0x8f2}
enc={(s['id'],v['id']):v['text'].translate(TAN) for s in json.load(open(sys.argv[3])) for v in s['verses']}
flat=lambda t:re.sub(r'[\s\u200f\u2009\u0640]','',U.normalize('NFD',t))
diff=[k for k in q['a'] if flat(q['a'][k])!=flat(enc[k])]
print('ayat',len(enc),'differing in any letter or mark:',len(diff))
for k in diff[:6]: print(k,ascii(flat(q['a'][k])),ascii(flat(enc[k])))
assert not diff
q['a']={k:re.sub(r'\s+',' ',enc[k]).strip() for k in q['a']}
# the English dataset drops the closing full stop of each ayah; put it back
q['e']={k:t if t[-1] in '.?!"' else t+'.' for k,t in q['e'].items()}
surahs=[]
for c in J('info')['chapters']:
  n=c['chapter'];N=len(c['verses'])
  surahs.append(dict(n=n,name=c['name'],en=c['englishname'],ar=c['arabicname'],p=c['revelation'],
    v=[[q[k][(n,i)] for k in 'aue'] for i in range(1,N+1)]))
assert sum(len(s['v']) for s in surahs)==6236 and all(all(v) for s in surahs for v in s['v'])
json.dump(surahs,open(f'{OUT}/quran.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump([dict(n=s['n'],name=s['name'],en=s['en'],ar=s['ar'],p=s['p'],c=len(s['v'])) for s in surahs],open(f'{OUT}/surahs.json','w'),ensure_ascii=False,separators=(',',':'))

def ay(ref):
  c,r=ref.split(':');a,b=(r.split('-')+[r])[:2];R=range(int(a),int(b)+1);c=int(c)
  return dict(ref=ref,name=surahs[c-1]['name'],a=' ۝ '.join(q['a'][(c,i)] for i in R),u=' '.join(q['u'][(c,i)] for i in R),e=' '.join(q['e'][(c,i)] for i in R))
F=[('anxious','Anxious','بے چین',['13:28','3:173','2:286'],'20:25-26',['abudawud-1541','tirmidhi-2516']),
('sad','Heavy with sadness','غمگین',['94:5-6','93:3-5','12:86'],'21:87',['muslim-7500','bukhari-5640']),
('guilty','Weighed by sins','گناہوں پر نادم',['39:53','4:110','25:70'],'7:23',['muslim-6965','muslim-6989','bukhari-6307']),
('lonely','Alone','تنہا',['2:186','50:16','57:4'],'21:89',['bukhari-7405','bukhari-7494']),
('lost','Far from Allah','اللہ سے دور',['57:16','29:69','2:257'],'3:8',['tirmidhi-3522','bukhari-6502']),
('worried','Worried about rizq','رزق کی فکر',['11:6','51:22','65:3'],'28:24',['tirmidhi-2344','tirmidhi-3556']),
('tired','Tired','تھکا ہوا',['2:153','3:139','2:45'],'2:201',['bukhari-6465','muslim-6774']),
('angry','Angry','غصے میں',['3:134','41:34','42:43'],'59:10',['muslim-6602','bukhari-52']),
('grateful','Grateful','شکر گزار',['14:7','16:18','55:13'],'27:19',['muslim-6932','bukhari-1130'])]
json.dump([dict(id=i,t=t,u=u,ayat=[ay(x) for x in A],dua=ay(d),hadith=h) for i,t,u,A,d,h in F],open(f'{OUT}/hearts.json','w'),ensure_ascii=False)
json.dump([ay(x) for x in '13:28 2:152 39:53 50:16 2:186 94:5-6 65:3 3:173 20:14 33:41-42 57:4 14:7 24:35 59:22 2:286 93:5 10:62 89:27-30 29:69 7:205 3:159 40:60 16:128 25:63 48:4 9:51 12:87 41:30 64:11 73:8 39:23'.split()],open(f'{OUT}/daily.json','w'),ensure_ascii=False)

# (book, dataset no., printed no., theme, narrator, arabic start, urdu start, english start); None = the text inside the quotation
H=[('bukhari',7405,'7405','Nearness','Abu Hurayrah',None,None,None),
('bukhari',6502,'6502','Nearness','Abu Hurayrah',None,None,None),
('muslim',1083,'482','Nearness','Abu Hurayrah',None,'بندہ اپنے رب','The nearest'),
('bukhari',7494,'7494','Nearness','Abu Hurayrah',None,None,None),
('muslim',6543,'2564','Heart','Abu Hurayrah',None,'اللہ تعالیٰ تمہاری','Verily'),
('bukhari',52,'52','Heart',"An-Nu'man ibn Bashir",'أَلاَ وَإِنَّ فِي الْجَسَدِ','سن لو بدن میں','Beware! There is a piece'),
('tirmidhi',3522,'3522','Heart','Umm Salamah',None,'اے دلوں کے','O Changer'),
('bukhari',6407,'6407','Dhikr','Abu Musa',None,None,None),
('bukhari',6406,'6406','Dhikr','Abu Hurayrah',None,None,None),
('bukhari',6405,'6405','Dhikr','Abu Hurayrah',None,None,None),
('muslim',6847,'2695','Dhikr','Abu Hurayrah',None,'یہ بات کہ','The uttering'),
('tirmidhi',3375,'3375','Dhikr','Abdullah ibn Busr',None,None,'Let not'),
('muslim',6972,'2752','Mercy','Abu Hurayrah',None,'اللہ تعالیٰ نے رحمت','Allah created'),
('bukhari',5999,'5999','Mercy','Umar ibn al-Khattab','قَدِمَ عَلَى','نبی کریم صلی اللہ علیہ وسلم کے پاس','Some Sabi'),
('tirmidhi',3556,'3556','Mercy','Salman al-Farsi',None,None,None),
('muslim',6989,'2759','Tawbah','Abu Musa',None,'اللہ عزوجل رات','Allah, the Exalted'),
('muslim',6965,'2749','Tawbah','Abu Hurayrah',None,'اس ذات کی','By Him'),
('bukhari',6307,'6307','Tawbah','Abu Hurayrah',None,'اللہ کی قسم','By Allah'),
('muslim',7500,'2999','Sabr & shukr','Suhayb',None,'مومن کا معاملہ','Strange'),
('bukhari',5640,'5640','Sabr & shukr',"A'ishah",None,'جو مصیبت','No calamity'),
('muslim',6774,'2664','Sabr & shukr','Abu Hurayrah',None,'طاقت ور','A strong'),
('muslim',6932,'2734','Sabr & shukr','Anas ibn Malik',None,'اللہ تعالیٰ اس بات','Allah is pleased'),
('bukhari',1130,'1130','Sabr & shukr','Al-Mughirah','إِنْ كَانَ النَّبِيُّ','نبی کریم','The Prophet'),
('tirmidhi',2344,'2344','Tawakkul','Umar ibn al-Khattab',None,None,None),
('tirmidhi',2516,'2516','Tawakkul','Ibn Abbas',None,None,'O boy'),
('bukhari',6416,'6416','Akhirah','Abdullah ibn Umar',None,None,'Be in this'),
('bukhari',6488,'6488','Akhirah','Abdullah ibn Mas\'ud',None,None,None),
('bukhari',660,'660','Akhirah','Abu Hurayrah',None,'سات طرح','Allah will give'),
('muslim',6853,'2699','Character','Abu Hurayrah',None,'جس شخص نے','He who'),
('muslim',6602,'2594','Character',"A'ishah",None,'نرمی جس','Kindness'),
('bukhari',6465,'6465','Character',"A'ishah",'سُئِلَ النَّبِيُّ','نبی کریم','The Prophet'),
('abudawud',1541,'1541','Dua','Anas ibn Malik',None,'اے اللہ','O Allah'),
('abudawud',1522,'1522','Dua',"Mu'adh ibn Jabal",None,'اے معاذ','By Allah')]
B=dict(bukhari='Sahih al-Bukhari',muslim='Sahih Muslim',tirmidhi="Jami' at-Tirmidhi",abudawud='Sunan Abi Dawud')
C={};out=[]
def cut(t,start,l):
  t=U.normalize('NFC',t); start=start and U.normalize('NFC',start)
  t=re.sub('[\u200f\u200c\u200e]','',t).replace('\n',' ')
  t=re.sub(r'\s+',' ',t)
  if start: assert start in t,(start,t[:300]); i=t.index(start)
  else:
    m=re.search('["“”]',t); assert m,t[:200]; i=m.end()
  t=t[i:]
  if l=='ara':
    if '"' in t: t=t[:t.rindex('"')]
    t=t.replace('"',' ').replace(' .','.')
  if l=='urd': t=re.split('“ ?۱؎| ?امام ترمذی کہتے|اور انہوں نے بعض ان|معاذ رضی اللہ عنہ نے صنابحی|عبداللہ بن عمر رضی اللہ عنہما فرمایا',t)[0]
  if l=='eng': t=re.split(r'\. ?" ?\(See|A hadith like this|" ?Mu\'adh willed|" The sub-narrator|\.’”|’?” ?She said',t)[0].replace('(s.a.w)','(ﷺ)')
  t=re.sub(r'\s+',' ',t).strip(' "“”\'‘’۔.')
  return t+('۔' if l=='urd' and t[-1]!='؟' else '.' if l=='eng' and t[-1] not in '?!.' else '')
for b,n,pn,th,nar,*st in H:
  r=dict(id=f'{b}-{n}',ref=f'{B[b]} {pn}',theme=th,by=nar)
  for l,k,s in zip(('ara','urd','eng'),'aue',st):
    d=C.setdefault((l,b),{x['hadithnumber']:x for x in J(f'{l}-{b}')['hadiths']})
    r[k]=cut(d[n]['text'],s,l)
  if (b,n)==('tirmidhi',3522): r['a']=r['a'].split(' .')[0]; r['u']=r['u'].split('“')[0]+'۔'  # the dua only
  g=[x['name'].split()[-1]+': '+x['grade'] for x in C[('eng',b)][n]['grades']]
  if g: r['g']=' · '.join(g)
  out.append(r)
ids={h['id'] for h in out}; assert all(h in ids for f in F for h in f[5])
json.dump(out,open(f'{OUT}/ahadith.json','w'),ensure_ascii=False,indent=1)
for h in out: print('\n#',h['id'],h['ref'],'|',h.get('g',''));print(h['a'][:110],'…',h['a'][-50:]);print(h['u'][:130],'…',h['u'][-60:]);print(h['e'][:120],'…',h['e'][-70:])
