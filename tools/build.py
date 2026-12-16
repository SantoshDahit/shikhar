# content/*.json -> data/index.js (titles only, loaded first) + data/l/<id>.js (one file per lesson, loaded when opened)
import json,glob,os
r=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.makedirs(r+'/data/l',exist_ok=True)
for f in glob.glob(r+'/data/l/*.js'):os.remove(f)
J=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':'));ix={};q=m=0
for f in sorted(glob.glob(r+'/content/*.json')):
    if f.endswith('site.json'):continue
    d=json.load(open(f));q+=sum(len(c.get('q',[])) for c in d['cards']);m+=sum(1 for c in d['cards'] if c.get('model'))
    ix[d['id']]={'n':d['n'],'s':d['sum'],'c':[c['t'] for c in d['cards']],'m':sum(1 for c in d['cards'] if c.get('model'))}
    open(r+'/data/l/'+d['id']+'.js','w').write('LESSON('+J(d)+');')
open(r+'/data/index.js','w').write('window.INDEX='+J(ix)+';window.TOTAL='+J({'l':len(ix),'q':q,'m':m})+';')
open(r+'/data/site.js','w').write('window.SITE='+J(json.load(open(r+'/content/site.json')))+';')
print(len(ix),'lessons',q,'questions',m,'model answers')
