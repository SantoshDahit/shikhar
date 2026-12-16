# blind.py out.txt files... : questions with options, no key. compare: blind.py --cmp answers.txt files...
import json,sys
cmp=sys.argv[1]=='--cmp';o=sys.argv[2] if cmp else sys.argv[1];fs=sys.argv[3:] if cmp else sys.argv[2:]
if not cmp and o.endswith('.json'):sys.exit('first argument is the output .txt file')
K={};out=[];P=set()
for f in fs:
    d=json.load(open(f))
    for i,c in enumerate(d['cards']):
        for j,q in enumerate(c['q']):
            k=f"{d['id']}.{i}.{j}";K[k]=q;out.append(('PASSAGE: '+q['p']+'\n' if q.get('p') and q['p'] not in P else '')+k+' '+q['q']+'\n  '+' | '.join('ABCD'[n]+') '+x for n,x in enumerate(q['o'])));P.add(q.get('p'))
if cmp:
    A={}
    for l in open(o):
        p=l.split(None,2)
        if len(p)>=2 and p[0] in K:A[p[0]]=(p[1].strip(':,').upper(),p[2].strip() if len(p)>2 else '')
    print('answered',len(A),'of',len(K))
    for k,q in K.items():
        a,n=A.get(k,('missing',''))
        if a!='ABCD'[q['a']]or n:print(k,'AGREE' if a=='ABCD'[q['a']] else 'DIFF','blind',a,'key','ABCD'[q['a']],'|',q['q'],'|',q['o'],'| why:',q['x'],'| note:',n)
else:open(o,'w').write('\n'.join(out))
