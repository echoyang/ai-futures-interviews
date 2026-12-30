'use strict';
// Offline ranking. This section also runs unchanged inside the standalone viewer.
function futuresIndex(db){
  const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/(\d)[:：](?=\d)/g,'$1比').replace(/[\s·,，、.。?!？!：:“”‘’'"\-—／/]/g,'');
  const uniq=list=>[...new Set(list)];
  const names=Object.entries(db.people).flatMap(([id,p])=>[p.name,p.en,...p.aliases].map(x=>[norm(x),id])).sort((a,b)=>b[0].length-a[0].length);
  const ids=t=>t.split(' ').filter(Boolean);
  const vocabulary=db.intents.map(([words,list,topic])=>({words:uniq(ids(words).map(norm)),list:ids(list),topic}));
  const short=new Set(['什么','哪些','哪种','几个','多久','他们','大家','人工','智能','大佬','未来','是否','预测','怎么看','一个','为什么','现在','普通人','ai','有没有','这个','可以','可能','意见','人的','工资','问题','真的','世界','人类','公司','社会','生活','我们','怎么','孩子','小孩','价值','不能','员工','工作','明天','本人','时候','认为','这些','哪些人','不需要','两年','2026','2027','答案','回应','个人','东西','想法','还有','五年','十年','说过','两个','时间','需要','时间表','方式','分享','哪个','今天','他说','复述','全文','原话','建议','是不是','一样','判断','别人','比人','一件','跟他','自己','已经','国家','如何','看法','原因','重要','岗位的','观点','可能会']);
  function grams(s) {
    const bag=[];
    for(const part of s.match(/[\u3400-\u9fff]+|[a-z]{3,}|[0-9]+%?/g)||[]){
      if(!/^[\u3400-\u9fff]/.test(part)){if(part.length>=3)bag.push(part);continue}
      for(let i=0;i<part.length-1;i++){let k=part.slice(i,i+2);if(!short.has(k))bag.push(k)}
    }
    return uniq(bag);
  }
  const idx=db.rows.map(r=>{let title=norm(r.q),tags=r.tags.map(norm),eng=norm(r.quote);return {r,title,tags,eng,head:[title,...tags].join(' '),body:norm(r.a)}});
  function search(input='',opt={}){
    let q=norm(input).slice(0,450), asked=[];const orig=q,first={};
    for(const [token,id] of names)if(q.includes(token)&&!(token==='autor'&&q.includes('autoresearch')&&!q.includes('davidautor'))){first[id]=Math.min(first[id]??Infinity,orig.indexOf(token));asked.push(id);q=q.replaceAll(token,' ')}
    asked=uniq(asked).sort((a,b)=>first[a]-first[b]);
    if(/乔布斯|库克|巴菲特|芒格|贝索斯|纳瓦尔|雷军|马云|扎克伯格|杨立昆|吴恩达|李彦宏|周鸿祎|张一鸣|段永平|王兴|乔布思/.test(q)&&!asked.length)return {asked,missing:[],notes:[],results:[]};
    const only=opt.person?ids(opt.person):asked;
    if(opt.person&&asked.length&&!asked.some(k=>only.includes(k)))return {asked,missing:asked,notes:[],results:[]};
    const notes=db.guards.filter(([s])=>ids(s).some(w=>q.includes(norm(w))));
    const editorial=new Set(notes.flatMap(n=>ids(n[2])));
    const kw=grams(q);
    const byId=db.rows.some(r=>norm(r.id)===q.trim());
    const generic=q.replace(/(2026年底|2027年|2026年|2027|2026|未来|预测|人工智能|ai|他们|这些|请问|请|帮我|你|我们|他的|都|两位|这|说过|说了|谈过|回答|采访|访谈|聊聊|谈论|谈谈|谈|公开|原文|原话|资料|内容|哪些|谁|的是|什么|有|怎么看|怎么说|想法|观点|大佬|十六位|十六人|十一位|十一人|十位|十人|全部|所有|看法|列出|总结|汇总|关于|对比|对|的|和|与|如何|不同|比较|比较下|看待|各自|分别|一下|呢|吗|一览|怎么|说|看|了|讲|关于|查|[ ]+)/g,'')==='';
    const matches=vocabulary.map(v=>({...v,match:v.words.filter(w=>q.includes(w)).sort((a,b)=>b.length-a.length)[0]})).filter(v=>v.match);
    const detailed=matches.some(v=>!v.topic);
    let rank=[];
    for(const {r,title,tags,eng,head,body} of idx){
      if(only.length&&!only.includes(r.person)||opt.topic&&!r.topics.includes(opt.topic))continue;
      if(opt.source&&!r.refs.includes(opt.source))continue;
      let score=0,weak=0;
      if(byId){if(q.trim()!==norm(r.id))continue;score=200}
      if(editorial.has(r.id))score+=62;
      for(const v of matches){
        let ix=v.list.indexOf(r.id),weight=(detailed && v.topic) ? 0.28 : 1;
        if(ix>=0)score+=weight*(v.topic?28-ix*2:41-ix*4);
        else if(v.topic&&r.topics.includes(v.topic))weak+=weight*7;
      }
      let word=tags.filter(w=>w.length>=2&&q.includes(w)&&(!short.has(w)||'jfvrnu'.includes(r.person)&&only.includes(r.person))).sort((a,b)=>b.length-a.length);
      if(only.includes(r.person)&&'jfvrnu'.includes(r.person)&&(q.includes('工作')||q.includes('就业'))&&r.topics.includes('工作'))score+=11;
      if(word.length)score+=Math.min(48,word[0].length*5+Math.min(10,word.length*3));
      if(title&&q.includes(title))score+=100;
      if(q.trim().length>=4&&(title.includes(q.trim())||eng.includes(q.trim())))score+=36;
      for(const t of kw)score+=head.includes(t)?4:eng.includes(t)?3:body.includes(t)?1:0;
      if(!generic && score<7 && !(weak>=7 && !detailed && (score>=3 || !only.length || /^(工作|教育|世界|安全|行动|健康|收入)$/.test(q.trim()))))continue;
      if(!generic&&only.length&&detailed&&score<10&&word.length===0)continue;
      score+=weak;
      rank.push({...r,score});
    }
    rank.sort((a,b)=>b.score-a.score);
    if(rank.length&&!generic&&!only.length&&!opt.topic&&!opt.source)rank=rank.filter(x=>x.score>=Math.min(44,rank[0].score*.45));
    const missing=only.filter(k=>!rank.some(r=>r.person===k));
    if(opt.diverse!==false){
      const seen=new Set(),a=[],b=[];
      for(let r of rank){(seen.has(r.person)?b:a).push(r);seen.add(r.person)}
      if(only.length>1)a.sort((u,v)=>only.indexOf(u.person)-only.indexOf(v.person));
      rank=a.concat(b);
    }
    return {asked:only,missing,notes:notes.filter(n=>ids(n[2]).some(id=>rank.some(r=>r.id===id))).map(n=>n[1]),results:rank};
  }
  function refs(row){return row.refs.map((id,i)=>{
    let s=db.sources[id], m=i===0&&row.at.match(/^(\d+:\d\d(?::\d\d)?)/);
    if(m&&s.media?.includes('youtube.com/watch')&&id!=='y1'){
      let t=m[1].split(':').reduce((a,b)=>60*a+Number(b),0);
      s={...s,play:s.media+'&t='+t+'s'};
    }
    return {id,...s}
  })}
  return {search,refs}
}
// CLI
if(typeof module!=='undefined')module.exports=futuresIndex;
if(typeof require!=='undefined'&&require.main===module){
  const db=require('../references/interviews.json');
  const engine=futuresIndex(db);
  const words=[],opt={};let limit=8,json=false,list=false;
  function fail(msg){console.error(msg);process.exit(2)}
  const args=process.argv.slice(2);
  for(let i=0;i<args.length;i++){
    const v=args[i];
    if(v==='--sources')list=true;
    else if(v==='--json')json=true;
    else if(v==='--ranked')opt.diverse=false;
    else if(v==='--all')limit=db.rows.length;
    else if(v==='--limit'){limit=Number(args[++i]);if(!Number.isInteger(limit)||limit<1||limit>100)fail('条数需要在 1 到 100 之间')}
    else if(v==='--source'){opt.source=args[++i];if(!Object.hasOwn(db.sources,opt.source))fail('没有该来源，请用 --sources 查看来源编号')}
    else if(v==='--topic'){opt.topic=args[++i];if(!db.rows.some(r=>r.topics.includes(opt.topic)))fail('请在世界、工作、收入、教育、健康、安全、行动中选择')}
    else if(v==='--help'){console.log('node scripts/cards.cjs "问题或编号" [--json] [--limit 8 | --all] [--topic 工作] [--source g1] [--ranked] [--sources]');process.exit(0)}
    else if(v.startsWith('--'))fail('选项错误，可用 --help 查看用法');
    else words.push(v)
  }
  const input=words.join(' ').trim();
  if(!input&&!list&&!opt.source&&!opt.topic)fail('请输入问题或人名，亦可用 --sources 查来源。');
  const hit=engine.search(input,opt);
  if(list){
    const sources=Object.entries(db.sources).filter(([id,s])=>(!opt.source||id===opt.source)&&(!input||(s.guests||[s.person]).some(person=>hit.asked.includes(person))||s.title.toLowerCase().includes(input.toLowerCase())||id===input)).map(([id,s])=>({id,speaker:db.people[s.person].name,...s}));
    console.log(json?JSON.stringify(sources,null,2):sources.map(s=>[s.id,s.speaker,s.date,s.title,s.kind,s.covers,s.url,s.media,s.also,s.note].filter(Boolean).join(' · ')).join('\n')||'未找到来源');process.exit(0)
  }
  let results=hit.results.slice(0,limit).map(r=>{const {score,refs,tags,...card}=r;return {...card,speaker:db.people[r.person].name,sources:engine.refs(r)}});
  let missing=hit.missing.map(k=>db.people[k].name);
  if(json)console.log(JSON.stringify({asOf:db.asOf,notes:hit.notes,missing,total:hit.results.length,results},null,2));
  else{
    if(missing.length)console.log(missing.join('、')+' 在本地没有对题记录。');
    for(let t of hit.notes)console.log('归属提醒　'+t);
    if(!results.length)console.log('本地没有对题记录。可查相应公开原访谈，不能据此推断嘉宾没有谈过。');
    for(const r of results){
      console.log('\n['+r.id+'] '+r.speaker+' · '+r.evidence+'  '+r.q+'\n意译　'+r.a+'\n核对　'+r.caution+'\n定位　'+r.at);
      if(r.quote)console.log('文字摘录　“'+r.quote+'”');
      for(const s of r.sources)console.log([s.id,s.date,s.title,s.kind,s.url,s.play||s.media,s.also,s.note].filter(Boolean).join(' · '));
    }
  }
}
