"""Build a private offline reader. No account, telemetry or API keys."""
import sys, json, argparse, os, subprocess, tempfile, shutil
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from extract import extract, imported, captions

ROOT=Path(__file__).resolve().parent.parent
LOCAL=ROOT/'local'
REF=ROOT/'references'
def load(p): return json.loads(p.read_text(encoding='utf-8'))
def write(p,s):
    p.parent.mkdir(exist_ok=True,parents=True)
    with tempfile.NamedTemporaryFile('w',encoding='utf-8',dir=p.parent,delete=False) as out: out.write(s)
    os.replace(out.name,p)

def get(d):
    target=LOCAL/(d['id']+'.json')
    if target.exists(): return '沿用本地稿'
    if not d['fetch']: return '请用 --import-file 导入有权使用的字幕'
    if not shutil.which('curl'): return '缺少 curl，请改用本地导入'
    try:
        raw=subprocess.run(['curl','-q','--proto','=https','--proto-redir','=https','--compressed','--max-filesize','18000000','--max-time','40','-fsSL',d['fetch']],stdin=subprocess.DEVNULL,capture_output=True,check=True,timeout=45).stdout
        rows=extract(d['id'],raw.decode('utf-8-sig'))
        if d['person'] in 'fvrnu' and not d.get('unattributed'):
            role=load(REF/'catalog.json')['people'][d['person']]['en']
            if not any(r[1]==role for r in rows):return '无法确认受访人标签，未保存'
        if len(rows)<d['minRows'] or sum(len(row[2].split()) for row in rows)<d['minWords'] or any(not row[2] for row in rows):
            return '返回内容不全，未保存。可手动导入'
        write(target,json.dumps(dict(rows=rows),ensure_ascii=False))
        return '已载入 %d 段'%len(rows)
    except subprocess.CalledProcessError as e: return '源站未返回正文，curl 退出码 %d'%e.returncode
    except Exception as e: return '未载入，'+type(e).__name__

def render(db,target):
    snippets=load(REF/'interviews.json')
    db['guides']=[dict(q=r['q'],a=r['a'],ref=r['refs'],k=r['person'],tags=r['tags'],warn=r['caution'],para=r.get('para'),at=r['at']) for r in snippets['rows']]
    db['extras']={i:snippets['sources'][i] for i in ('a4','s2')}
    db['routes']=load(REF/'routes.json')
    template=(ROOT/'assets/reader.html').read_text(encoding='utf-8')
    code=(ROOT/'scripts/search.cjs').read_text(encoding='utf-8').split("if(typeof module")[0]
    data=json.dumps(db,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
    write(target,template.replace('/*ARCHIVE*/',code).replace('/*CATALOG*/',data))
def youtube(key,path):
    specs={'h1':('jIlRVUabsT8',9500,3550),'y1':('uz2tUS_Vc9k',3700,1610),'e1':('JtqP8AufO64',16500,5550)}
    video,minwords,last=specs[key]
    text=Path(path).read_text(encoding='utf-8-sig')
    if 'Video ID: '+video not in text[:300] or 'Language: en' not in text[:300]:
        raise ValueError('字幕头与本场视频编号或语言不符')
    rows=captions(text)
    if not rows or rows[0][0]>35 or rows[-1][0]<last or sum(len(x[2].split()) for x in rows)<minwords:
        raise ValueError('来源字幕较短，请检查片头和片尾')
    return {'rows':rows,'captionVideo':video}
def main():
    db=load(REF/'catalog.json')
    ids={d['id']:d for d in db['docs']}
    parser=argparse.ArgumentParser(description='本地建立访谈库。只访问目录中的公开地址，已有稿件保留。')
    parser.add_argument('--fetch',action='store_true',help='从可直接读取的公开来源尝试建库')
    parser.add_argument('--only',choices=list(ids),nargs='+',help='仅载入指定编号')
    parser.add_argument('--import-file',nargs=2,metavar=('ID','PATH'),help='导入一场本地 UTF-8 文稿或字幕')
    parser.add_argument('--youtube-file',nargs=2,metavar=('ID','PATH'),help='从已获许可的英文视频字幕导入 h1、y1 或 e1，校对文件头')
    parser.add_argument('--open',action='store_true',help='完成后用默认浏览器打开')
    parser.add_argument('--public',action='store_true',help='只生成不含全文的目录页')
    args=parser.parse_args()
    if args.public and (args.fetch or args.import_file or args.youtube_file): parser.error('请单独生成公开目录')
    if args.only and not args.fetch: parser.error('--only 需搭配 --fetch')
    if args.import_file and args.youtube_file:parser.error('一次只导入一个文稿')
    if args.import_file or args.youtube_file:
        key,filename=args.import_file or args.youtube_file
        if key not in ids: parser.error('场次编号不在目录中')
        p=Path(filename)
        dest=LOCAL/(key+'.json')
        if dest.exists(): parser.error('这场已有本地文稿。为保留旧稿，请先备份并移动该文件。')
        if p.stat().st_size>18000000:parser.error('文件超过 18 MB')
        if args.youtube_file:
            if key not in ['h1','y1','e1']:parser.error('只支持 h1、y1 或 e1')
            result=youtube(key,p)
        else:
            rows=imported(p.read_text(encoding='utf-8-sig'),p.suffix.lower())
            if not rows: parser.error('未读取到有效内容')
            result=dict(imported=True,rows=rows)
        write(dest,json.dumps(result,ensure_ascii=False))
    if args.fetch:
        targets=[ids[i] for i in dict.fromkeys(args.only or ids)]
        with ThreadPoolExecutor(3) as pool:
            for d,msg in zip(targets,pool.map(get,targets)):print(d['id'],d['show'],msg,flush=True)
    if not args.public:
        for i,d in ids.items():
            f=LOCAL/(i+'.json')
            if f.exists():
                data=load(f)
                d['rows']=data['rows']
                if data.get('captionVideo'):
                    u='https://www.youtube.com/watch?v='+data['captionVideo']
                    d.update(url=u,media=u,kind='视频字幕',note='YouTube 英文字幕，可能为自动转写，未分角色。数字和引语请回听。')
                if data.get('imported'):d.update(imported=True,kind='用户导入',note='导入稿来源、角色与完整性须另核。')
    page=ROOT/('index.html' if args.public else '访谈阅读器.html')
    render(db,page)
    ready=[d for d in ids.values() if d.get('rows')]
    print('已载入 %s / %s 场，共 %s 段。'%(len(ready),len(ids),sum(len(d['rows']) for d in ready)),page.name)
    if args.open:
        import webbrowser
        webbrowser.open(page.as_uri())
    if args.fetch and any(not d.get('rows') for d in targets if d['fetch']):return 1
    return 0
if __name__=='__main__':sys.exit(main())
