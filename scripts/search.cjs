'use strict';
// Both the standalone reader and the command line search every locally indexed paragraph.
function archive(db){
  const lex={
    '租车 租赁 租20':'lease leasing fleet vehicles','辆车 二十辆 20辆 车子':'fleet vehicles cars lease','五岁 5岁':'five-year-old 5-year-old','两年 2年':'two years','四年 4年':'four years','发工资':'paid paying wages tax','人际关系 关系':'relationships relationship connection human','滑块 调节情绪 调整情绪':'sliders slider feelings emotions mood','万亿':'trillion','担心 担忧':'concern worried worry','力量 权力':'power','电网':'grid','律师事务所':'lawyer legal firm','神经':'neural','围棋 阿尔法狗':'alphago','人类简史':'sapiens','书架':'bookshelf','家庭教育':'parenting','脑机接口':'neuralink interface brain','玩耍':'play playing','大学生':'students college','科学':'science scientific','辍学':'dropout dropped','永生':'immortality immortal','养老':'retirement pension','不平等':'inequality','禅修':'meditation','宗教信仰':'religion religious faith','机器人税':'tax taxes robots','股市':'market stock','软技能':'skills empathy','幻觉':'hallucination hallucinations','反垄断':'antitrust monopoly','奥运':'olympics olympic','文科':'humanities','失眠 睡觉 休息':'sleep','阅读障碍':'dyslexia dyslexic','医疗保险':'insurance healthcare','人工智能':'ai','太阳能 光伏':'solar sunlight','电力 耗电 发电':'electricity power','能源':'energy','电池 储能':'battery batteries storage','核能 核电':'nuclear reactor reactors','聚变':'fusion','气候 全球变暖':'climate warming temperature','碳排放':'carbon emissions','非洲':'africa african','芯片 半导体':'chips chip semiconductor','英伟达 黄仁勋':'nvidia jensen','泡沫 互联网泡沫':'bubble dot-com dotcom','崩盘':'crash crashed collapse','投资':'investment investing invested investor investors','开源':'open source open-source weights','闭源':'closed proprietary','监管 规管':'regulation regulate regulating regulations','政府':'government governments','版权 著作权':'copyright copyrights','隐私':'privacy private','数据':'data','社交媒体 社交网络':'social media','推特':'twitter tweet tweets','网络安全':'cyber cybersecurity attack','风险 危险':'risk risks danger dangerous','安全 对齐':'safety safe alignment','偏见':'bias biased','谎言 撒谎 欺骗':'lying lie deception deceive','战争 军事':'war military','选举 民主':'elections vote democracy','金融':'finance financial banking','比特币':'bitcoin','通胀 通货膨胀':'inflation','通缩':'deflation','经济':'economy economic gdp','价格 物价':'price prices cost cheaper','住房 房价 房子':'housing house houses rent','创业 创业者':'entrepreneur entrepreneurs founder founders startup startups','生意 企业':'company business companies','贷款':'loan debt','工时 四天工作制':'week hours','白领':'white-collar white collar','蓝领 体力':'blue-collar blue collar physical','工作 岗位 职业 就业 打工':'jobs job work employment','失业 失去工作':'unemployment unemployed replace displaced displacement','工资 薪水':'salary wages wage pay','收入 生计 赚钱':'income money living survival','分配 贫富 差距':'distribution inequality wealth rich poor','税 征税':'tax taxing taxed taxes taxation','算力':'compute computing','律师 法律':'lawyer lawyers law legal','编程 代码 程序员':'coding code programmer programmers software','翻译':'translation translate','负责 责任 担责':'responsibility responsible accountable accountability dri','激励 股票 股权':'equity stock incentives shares','招聘 招人':'hire hiring','员工':'employee employees','管理':'manager managers management','信任 可靠 靠谱':'trust trusted reliable','合作 协作':'together collaboration collaborate','自由职业 自雇':'self-employed independent entrepreneur','孩子 儿童 小孩':'kids children child kid','女儿':'daughter','父母 亲子':'parent parents parenting','家庭 家人':'family families','朋友 友谊 友情':'friends friendship friend','老师 教师':'teacher teachers tutor','学校 教育 上学 读书':'school schools education learning learn','学生':'student students','大学':'college university','技能 能力':'skills skill ability','创造力 创意':'creativity creative','聪明 智商':'intelligence intelligent smarter smart','智慧':'wisdom wise','天才':'gifted genius','记忆 回忆':'memory memories','意识 自我意识':'consciousness conscious subjective','感情 情感 情绪':'emotion emotions feelings mood sliders','共情 同理心 慈悲':'empathy compassion','快乐 幸福 开心':'happy happiness joy','焦虑':'anxiety anxious','意义':'meaning purpose','爱':'love','孤独':'lonely loneliness','宗教 读经':'religion religious scripture','上帝 神明':'god gods','冥想':'meditation meditate','佛教':'buddhist buddhism','语言':'language words','阅读 书籍 读书':'reading books book','写作':'writing write','新闻':'news journalism','下棋 国际象棋 象棋':'chess','扑克':'poker','游戏 电子游戏':'games game gaming','围棋':'alphago','强化学习':'reinforcement','神经科学':'neuroscience hippocampus','神经网络':'neural networks','诺贝尔奖 诺奖 诺贝尔':'nobel','科研 科学家 科学发现':'science research scientist discovery','蛋白质':'protein proteins alphafold','医药 药物 新药':'drugs drug medicine','医疗 看病 医学':'medicine medical healthcare health','医生':'doctors doctor physician','诊断':'diagnosis diagnose','放射科':'radiology radiologists radiologist','癌症':'cancer','寿命 长寿 衰老 延寿':'longevity aging ageing lifespan','疾病':'disease diseases','死亡':'death die','心流':'flow','大脑 脑机':'brain neuralink','手机':'phone smartphones phones','电脑':'computer computers','机器人 人形':'robots robot robotics humanoid','自动驾驶 无人车 无人驾驶 车队':'autonomous robotaxi taxis fleet vehicles driving','火星':'mars','月球 登月':'moon lunar','火箭':'rocket rockets starship','卫星':'satellite satellites starlink','太空 航天':'space spacex','超级智能':'superintelligence superintelligent','通用智能':'agi','智能体':'agents agent agentic','模型':'models model','控制 失控':'control','老虎':'tiger','母爱 母亲 妈妈':'mother maternal baby','工业革命':'industrial revolution','奇点':'singularity','中国':'china chinese','美国':'america american','印度':'india indian','日本':'japan japanese','木雕':'woodworking woodworker','小费':'tips','智能手机':'smartphone'
  };
  const words=s=>String(s).toLowerCase().match(/[a-z0-9]+(?:[-'][a-z0-9]+)*/g)||[];
  const clean=s=>s.toLowerCase().normalize('NFKC').replace(/[\s·.\-]/g,'');
  const ignore=new Set('the and why what how when can about a is does you he of for on an that in it are to did i who do was this with could has have his say think would if or from as by be'.split(' '));
  const aliases=Object.entries(db.people).map(([k,p])=>[k,[p.name,p.en,...p.aliases]]);
  const units=Object.entries(lex).flatMap(([zh,en])=>zh.split(' ').map(w=>[w,en.split(' ')]));
  const cache=new Map(), post=new Map();
  const tight=s=>clean(s).replaceAll('比尔盖茨','盖茨');
  function index(){
    if(cache.size)return;
    for(const d of db.docs)for(const [j,r] of (d.rows||[]).entries()){
      const key=d.id+':'+(j+1), counts=new Map(), text=words(r[2]);
      for(const tok of text)for(const w of new Set([tok,...tok.split('-')]))counts.set(w,(counts.get(w)||0)+1);
      cache.set(key,{d,j,r,len:text.length});
      for(const [w,n] of counts){
        if(!post.has(w)) post.set(w,[]);
        post.get(w).push([key,n])
      }
    }
  }
  function query(q,opts={}){
    let t=tight(q), ids=aliases.filter(([k,a])=>a.some(n=>t.includes(tight(n)))).map(x=>x[0]);
    if(opts.person && opts.person!=='all') ids=[opts.person];
    let raw=q;
    for(const [k,names] of aliases) if(ids.includes(k)) for(const n of names)raw=raw.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'ig'),' ');
    const group=units.filter(([w])=>raw.includes(w)).map(x=>x[1]);
    let extra=words(raw+' '+(opts.terms||'')).filter(w=>!ignore.has(w));
    if(group.length||extra.length>1)extra=extra.filter(w=>w!=='ai');
    else if(extra.length===1 && extra[0]==='ai' && /[一-鿿]{2}/.test(raw))extra=[];
    let terms=[...new Set(group.flat().concat(extra))];
    if(terms.length>1)terms=terms.filter(w=>w!=='ai');
    const docs=db.docs.filter(d=>(!ids.length||ids.includes(d.person))&&(!opts.source||opts.source===d.id));
    const allowed=new Set(docs.map(d=>d.id)), score=new Map();
    if(terms.length)index();
    for(const w of terms){
      const entries=post.get(w)||[];
      const weight=Math.log(1+(cache.size-entries.length+.5)/(entries.length+.5));
      for(const [key,n] of entries){
        const {d,len,r}=cache.get(key);
        if(!allowed.has(d.id)||r[1]==='Ad')continue;
        const v=score.get(key)||{s:0,hit:[]};
        v.s+=weight*(n*2.15/(n+1.15*(.42+.58*len/63)));
        v.hit.push(w);score.set(key,v);
      }
    }
    let hits=[];
    for(const [key,{s,hit}] of score){
      const {d,j,r}=cache.get(key);
      const guest=r[1]&&r[1].split(' ').at(-1)===db.people[d.person].en.split(' ').at(-1);
      const covers=group.reduce((n,g)=>n+(g.some(w=>hit.includes(w))?1:0),0);
      const total=s*(guest?1.42:r[1] ? .88 : 1)*(1+Math.min(3,hit.length-1)*.18)*(1+.3*covers)*(hit.some(w=>extra.includes(w))?1.35:1);
      hits.push({key,d,j,r,hit,score:total})
    }
    hits.sort((a,b)=>b.score-a.score);
    return {hits,terms,ids,docs}
  }
  function stamp(n){
    return n==null?'':(n>=3600?Math.floor(n/3600)+':':'')+[Math.floor(n/60)%60,n%60].map(x=>String(x).padStart(2,'0')).join(':')
  }
  function link(d,t){
    if(t!=null && d.media.includes('youtube.com/watch?')&&!d.imported)return d.media+'&t='+t+'s';
    return d.media||d.url
  }
  return {query,stamp,link,lex}
}
if(typeof module!=='undefined')module.exports=archive;
if(typeof require!=='undefined'&&require.main===module){
  const fs=require('node:fs'),path=require('node:path');
  const db=require('../references/catalog.json');
  const args=process.argv.slice(2),opts={},q=[];
  function bad(s){console.error(s);process.exit(2)}
  for(let i=0;i<args.length;i++){
    const opt=args[i];
    if(['--terms','--source','--limit','--context','--read','--person'].includes(opt)){
      if(!args[i+1]||args[i+1].startsWith('--'))bad('缺少选项值 '+opt);
      opts[opt.slice(2)]=args[++i]
    }else if(['--json','--list','--sources','--help'].includes(opt))opts[opt.slice(2)]=true;
    else if(opt.startsWith('--'))bad('未知选项 '+opt);else q.push(opt)
  }
  if(opts.help){console.log('node scripts/search.cjs "问题" [--terms "英文检索词"] [--source g1] [--limit 6] [--context 1] [--json] | --read g1:66 | --list');process.exit(0)}
  const limit=Number(opts.limit??6),ctx=Number(opts.context??(opts.read?3:1));
  if(!Number.isInteger(limit)||limit<1||limit>100||!Number.isInteger(ctx)||ctx<0||ctx>50)bad('limit 取 1–100，context 取 0–50');
  if(opts.source&&!db.docs.some(d=>d.id===opts.source))bad('场次不存在');
  if(opts.person&&!Object.hasOwn(db.people,opts.person))bad('人物不存在');
  for(const d of db.docs){
    const file=path.join(__dirname,'..','local',d.id+'.json');
    if(fs.existsSync(file)){
      const o=JSON.parse(fs.readFileSync(file,'utf8'));d.rows=o.rows;
      if(o.captionVideo){
        d.url=d.media='https://www.youtube.com/watch?v='+o.captionVideo;
        d.kind='视频字幕';d.note='YouTube 英文字幕，可能为自动转写，未分角色。数字和引语请回听。'
      }
      if(o.imported){ d.imported=true;d.kind='用户导入';d.note='导入稿来源、角色与完整性须另核。' }
    }
  }
  const engine=archive(db);
  const fmt=(d,i)=>({para:d.id+':'+(i+1),time:engine.stamp(d.rows[i][0]),speaker:d.rows[i][1]||'未分角色',text:d.rows[i][2]});
  const meta=d=>({id:d.id,person:db.people[d.person].name,title:d.title,date:d.date,kind:d.kind,note:d.note,url:d.url,media:d.media,paragraphs:d.rows?.length||0});
  const query=engine.query(q.join(' '),opts);
  let records=[];
  if(opts.list||opts.sources){
    const listing=query.docs.map(meta);
    console.log(opts.json?JSON.stringify(listing):listing.map(x=>[x.id,x.person,x.date,x.title,x.paragraphs?x.paragraphs+' 段':'待载入',x.kind,x.url].join('  ')).join('\n'));process.exit(0)
  }
  function read(d,j){
    const lines=[];
    for(let n=Math.max(0,j-ctx);n<Math.min(j+ctx+1,d.rows.length);n++)lines.push(fmt(d,n));
    return {...meta(d),target:d.id+':'+(j+1),link:engine.link(d,d.rows[j][0]),lines}
  }
  if(opts.read){
    const [id,num,...extra]=opts.read.split(':'),d=db.docs.find(x=>x.id===id);
    if(!d||extra.length||!/^[1-9][0-9]*$/.test(num))bad('用 --read g1:66 指定段落');
    if(!d.rows)bad('这场未载入，请先建库或导入');
    if(num>d.rows.length)bad('超出原文范围');
    records=[read(d,Number(num)-1)]
  }else records=query.hits.slice(0,limit).map(h=>read(h.d,h.j));
  const missing=query.docs.filter(d=>!d.rows).map(d=>d.id);
  const notice=[missing.length?'未载入 '+missing.join('、')+'。请用 python3 scripts/prepare.py --fetch 或导入本人有权使用的字幕。':'',!records.length?'当前已载入范围未命中。可用 --terms 补充英文原词，或 --list 查看场次。':''].filter(Boolean).join(' ');
  if(opts.json)console.log(JSON.stringify({terms:query.terms,missing,notice,records}));
  else console.log([notice,...records.map(x=>[x.person+' 所在场次 · '+x.title+' · '+x.date+' · '+x.kind,x.note,...x.lines.map(l=>(l.para===x.target?'→ ':'  ')+[l.para,l.time,l.speaker,l.text].filter(Boolean).join('  ')),x.link,x.url===x.link?'':x.url].filter(Boolean).join('\n'))].filter(Boolean).join('\n\n'))
}
