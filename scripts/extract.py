"""Read the spoken text only. Speaker names come from source labels, never from topic matching."""
from html.parser import HTMLParser
from itertools import groupby
import re, json, math

def tidy(s):
    return ' '.join(s.replace('\u200d','').replace('\u200b','').split())

def sec(t):
    if t is None: return None
    n=0
    for a in str(t).replace(',','.').split(':'): n=60*n+float(a)
    if not math.isfinite(n) or not 0<=n<=86400: raise ValueError("时间点无效")
    return int(n)

class Tag:
    def __init__(self,name,attrs=()):
        self.name,self.a,self.items=name,dict(attrs),[]
    def get(self,key):
        return self.a.get(key) or ''
    def content(self,skip=''):
        if self.name in ('script','style','nav','svg','noscript','footer','iframe',skip): return ''
        if self.name=='br': return ' '
        return ''.join(v if isinstance(v,str) else v.content(skip) for v in self.items)
    def text(self,skip=''):
        return tidy(self.content(skip))
    def tags(self,name,cls=''):
        for z in self.items:
            if isinstance(z,str) or z.name in ('script','style','nav','svg','noscript','iframe','footer'): continue
            if (z.name in name if isinstance(name,tuple) else z.name==name) and (not cls or cls in z.get('class').split()): yield z
            yield from z.tags(name,cls)
    def one(self,name,cls=''):
        return next(self.tags(name,cls),Tag('empty'))

class Tree(HTMLParser):
    void=set('br hr area base col embed img input link meta param source track wbr'.split())
    def __init__(self,src):
        super().__init__()
        self.root=Tag('root')
        self.stack=[self.root]
        self.feed(src)
        self.close()
    def handle_starttag(self,tag,attrs):
        if tag=='p' and self.stack[-1].name=='p': self.stack.pop()
        el=Tag(tag,attrs)
        self.stack[-1].items.append(el)
        if tag not in self.void: self.stack.append(el)
    def handle_endtag(self,tag):
        for j in range(len(self.stack)-1,0,-1):
            if self.stack[j].name==tag:
                del self.stack[j:]
                break
    def handle_startendtag(self,tag,attrs):
        self.stack[-1].items.append(Tag(tag,attrs))
    def handle_data(self,text):
        self.stack[-1].items.append(text)

def groups(lines,limit=63):
    buf=[]
    for t,s,x in lines:
        if not x.strip(): continue
        if not buf: start,who=t,s
        buf.extend(x.split())
        if len(buf)>=limit or (len(buf)>=limit*0.72 and x.strip()[-1] in '.?!'):
            yield [sec(start),who,' '.join(buf)]
            buf=[]
    if buf: yield [sec(start),who,' '.join(buf)]

def captions(text):
    return list(groups((t,'',tidy(x)) for t,x in re.findall(r'\[(\d+:\d\d(?::\d\d)?(?:\.\d+)?)\]\s*(.*?)(?=\[\d+:\d\d|\Z)',text,re.S)))

def words(i,src):
    labels={'SPEAKER_00':'主持人','SPEAKER_01':'Vinod Khosla'} if i=='k1' else {'SPEAKER_00':'Vinod Khosla','SPEAKER_01':'Auren Hoffman'}
    r=[]
    for role,items in groupby(json.loads(src)['segments'],lambda x:x['speaker']):
        r.extend(groups(((x['startTime'],labels.get(role,''),x['body']) for x in items),75))
    return r

def extract(i,src):
    if i in ['k1','k2']: return words(i,src)
    if i=='h1': return captions(src)
    if i=='y1': return [[sec(x['start']),'',tidy(x['text'])] for x in json.loads(src) if tidy(x['text'])]
    tree=Tree(src).root
    tags=tree.tags
    if i=='e1':
        p=max((t.text() for t in tags('p')),key=len)
        return list(groups((None,'',w) for w in p.split()))
    if i=='y3': return captions(next(t.text() for t in tags('div') if t.get('id')=='transcript'))
    if i=='y4': return list(groups((None,'',t.text()) for t in tree.one('div','orig-text').tags('p')))
    if i=='y2': return [[None,'',t.text()] for t in tags('div','your-tailwind-classes') if t.text()]
    if i=='m2': return [[sec(t.get('id')[2:]),'',t.text('button')] for t in tags('p') if t.get('id').startswith('t-')]
    if i in ('d2','f9'): return [[sec(t.get('data-sec')),'',t.text('a')] for t in tags('p','trp')]
    if i=='s1': return [[sec(t.get('data-t')),t.one('span','who').text(),' '.join(z.text() for z in t.tags('p'))] for t in tags('div','para')]
    out=[]
    tm,who=None,''
    def add(x):
        if tidy(x): out.append([tm,who,tidy(x)])
    if i in ('f2','f3','f4','v3','v4','v5','r3','n3','n1','n8','n10','n11','r1','v6','u2','u4','u5','u8','u9'):
        names={'Dr. Fei-Fei Li':'Fei-Fei Li','Khan':'Sal Khan','Salman Khan':'Sal Khan','Kerr':'Bill Kerr','Boryga':'Andrew Boryga','David':'David Autor','Autor':'David Autor','Wolla':'Scott Wolla'}
        for p in tags('p'):
            if next(p.tags(('h2','h3')),None) is not None: continue
            x=p.text()
            if not x: continue
            if x in ('LATEST POSTS:','CATEGORIES:','SUMMARY OF THIS TALK:','---','[cut to VO]','TRANSCRIPT:'):
                if i=='n3' and x=='TRANSCRIPT:': who='Sal Khan'
                elif who and x!='[cut to VO]': break
                continue
            if i in ('r1','v6'):
                m=re.fullmatch(r'(Dwarkesh Patel|Dario Amodei|Andrej Karpathy)(?:\s*\(?(\d+:\d\d:\d\d)[^)]*\)?)?:?',x)
                if m:
                    who,tm=m[1],sec(m[2])
                    continue
            elif i=='n1':
                m=re.match(r'^(?:\[(\d+:\d\d:\d\d)\]\s*)?(Adam Grant|Sal Khan):\s*',x)
                if m: who,tm,x=m[2],sec(m[1]),x[m.end():]
                elif x.startswith('[') and (stamp:=re.match(r'^\[(\d+:\d\d:\d\d)\]\s*',x)):
                    tm,x=sec(stamp[1]),x[stamp.end():]
                while (split:=re.search(r'\[(\d+:\d\d:\d\d)\]\s*(Adam Grant|Sal Khan):\s*',x)):
                    if who: add(x[:split.start()])
                    tm,who,x=sec(split[1]),split[2],x[split.end():]
            elif i in ('u2','u9'):
                if who and x.startswith(('For more content from us','David Autor, the Daniel','Following his presentation','Facebook Twitter')): break
                if re.fullmatch(r'(Nick Hanauer|Speaker \d+|David Autor|Huiyu Li|Sarah Devany):',x):
                    who=x[:-1]
                    continue
            elif i=='u5':
                if who and (x.startswith('Less Busywork') or who=='Announcer' and tm>=2000 and out[-1][0]==tm): break
                m=re.match(r'^(Gene Marks|David Autor|Announcer)\s*\[(\d+:\d\d:\d\d).*?\]\s*',x)
                if m: who,tm,x=m[1],sec(m[2]),x[m.end():]
            elif i in ('u4','u8','n8','n10','n11'):
                if who and x.startswith(('Episode ','This interview has been edited','If you have difficulty','Start understanding the work')):break
                m=re.match(r'^(Ben|David(?: Autor)?|Autor|(?:Scott )?Wolla(?: \(VO\))?|(?:Bill )?Kerr|(?:Sal )?Khan|(?:SALMAN )?KHAN|(?:ANDREW )?BORYGA):\s*',x)
                if m:who,x=m[1].replace(' (VO)','').title(),x[m.end():]
            elif i!='n3':
                tc=r'(?:\(\s*(\d+:\d\d(?::\d\d)?)[^)]*\))?'
                m=re.match(r'^([A-Z .\-]{2,48}?)\s*'+tc+r'\s*:\s*'+tc+r'\s*:?\s*',x)
                if m:who,tm,x=m[1].strip().title(),sec(m[2] or m[3]),x[m.end():]
            who=names.get(who,who)
            if who: add(x)
        return out
    if i in ('j1','v2'):
        for t in tags('div','ts-segment'):
            who=t.one('span','ts-name').text() or (who if i=='v2' else '')
            tm=sec(t.one('span','ts-timestamp').text().strip('()'))
            add(t.one('span','ts-text').text())
        return out
    if i in ('j2','v1'):
        for t in tags(('h2','h3','h4','p')):
            x=t.text()
            if t.name=='h3':
                m=re.match(r'^(\d+:\d+:\d+)',x)
                if m: tm=sec(m[1])
            if t.name=='h4' and who: break
            if t.name!='p' or tm is None: continue
            if x in ('Dwarkesh Patel','Jensen Huang','Dario Amodei'):
                who=x
            elif who: add(x)
        return out
    if i in ('a1','m1','j3','j4','f6','r4','r5','r6'):
        for t in tags('section'):
            if 'data-i' not in t.a: continue
            tm=sec(t.one('a').text() or t.get('id')[2:])
            who=t.one('b').text() or who
            add(' '.join(z.text() for z in t.tags('p')))
        return out
    if i=='a3':
        for t in tags('div','para'):
            tm=sec(t.get('id')[2:])
            for part in re.split(r'(?<!\w)(Sam Altman|Chris Anderson|CA|SA):\s*',t.one('p').text()):
                if part in ('Chris Anderson','CA'): who='Chris Anderson'
                elif part in ('Sam Altman','SA'): who='Sam Altman'
                else: add(part)
        return out
    started=False
    clock=r'\(\s*(\d+:\d\d(?::\d\d)?)[^)]*\)'
    for p in tags('p'):
        if (i.startswith('j') or i=='e3') and next(p.tags(('h2','h3')),None) is not None: continue
        x=p.text()
        if not x: continue
        if i.startswith('j') and x in ('TRANSCRIPT:', 'EDITOR’S NOTE:'): continue
        if x in ('LATEST POSTS:','CATEGORIES:','-- Claude.ai','People Involved :'): break
        if i=='e4':
            m=re.match(r'^(Laurence Fink|Elon Musk|Speaker \d+) '+clock+r'\s*:\s*$',x)
            if m:
                who,tm=m[1],sec(m[2])
                started=True
                continue
            stamp=re.match(r'^\((\d+:\d+)\)\s*',x)
            if stamp: tm,x=sec(stamp[1]),x[stamp.end():]
            if started and x.startswith(('Luckily for you','Copyright Disclaimer','Sign up to')): break
        elif i=='a2':
            m=re.match(r'^\[(\d+:\d+:\d+)\]\s*(?:(Sam Altman|Adam Grant):\s*)?',x)
            if m: started,tm,who,x=True,sec(m[1]),m[2] or who,x[m.end():]
        elif i=='h3':
            if x.startswith(('"There','“There')): started=True
            m=re.match(r'^(Geoffrey Hinton|Curt Jaimungal):\s*',x)
            if m: who,x,started=m[1],x[m.end():],True
        else:
            if i=='d1' and x.startswith('Opening remarks'): started=True
            m=re.match(r"^([A-Z .'\-]{2,48}?)\s*(?:"+clock+r")?\s*:\s*(?:"+clock+r")?\s*",x)
            if m and i.startswith('j') and m[1] in ('TRANSCRIPT','EDITOR’S NOTE'): continue
            if m:
                who=m[1].strip().title().replace('Mccormack','McCormack')
                tm=sec(m[2] or m[3])
                x=x[m.end():]
                if i.startswith('j'):x=x.lstrip(': ')
                started=True
        if started: add(x)
    return out

def imported(text,suffix):
    if suffix=='.json':
        raw=json.loads(text)
        if isinstance(raw,dict): raw=raw['segments']
        return [[sec(x.get('start')),str(x.get('speaker') or ''),tidy(x['text'])] for x in raw if tidy(x['text'])]
    if '-->' in text:
        rows=[]
        for block in re.split(r'\n\s*\n',text.replace('\r','')):
            m=re.search(r'^((?:\d+:)?\d+:\d+(?:[.,]\d+)?)\s*-->[^\n]*\n(.+)',block,re.M|re.S)
            if m: rows.append([sec(m[1]),'',tidy(re.sub('<[^>]+>','',m[2]))])
        return rows
    if re.search(r'\[\d+:\d\d',text): return captions(text)
    return [[None,'',tidy(x)] for x in text.splitlines() if tidy(x)]
