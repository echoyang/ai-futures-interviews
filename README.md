# 未来访谈录 · 竹子的 AI 书房

[在线打开海蓝版](https://echoyang.github.io/ai-futures-interviews/)　·　[下载 Skill 压缩包](https://github.com/echoyang/ai-futures-interviews/releases/download/v3.0.0/ai-futures-interviews-v3.zip)

选了 16 位嘉宾在 2023 至 2026 年的 62 场公开对谈、讲座与论坛。你可以从视频里没讲过的问题开始。

- 李飞飞说的空间智能和识别图片有什么区别？
- 达里奥和大卫·奥特怎样判断 AI 对初级岗位的影响？
- 卡帕西为什么认为智能体还需要持续学习？
- 孩子问 AI 要数学答案，萨尔·可汗会怎样设计下一步？
- 黄仁勋怎样回答家长对孩子依赖 AI 的担心？
- 李开复觉得律师用上 AI 后，还需要亲自做什么？
- 孙正义回忆互联网泡沫破裂时，自己做了什么？
- 哈萨比斯把国际象棋和哪些研究经历联系在一起？

黄仁勋参加了其中 13 场。两场与马斯克同台，按场次只计一次。部分来源是第三方转写，其中 G20 文字稿缺少开场。黄仁勋和达里奥的部分 Dwarkesh 对谈只标章首时间。

## 本次增加的访谈

| 嘉宾 | 场次 | 适合追问的话题 |
|---|---:|---|
| 黄仁勋 | 13 | 孩子、工作、机器人、算力 |
| 李飞飞 | 5 | 空间智能、图像数据、家庭教育 |
| 达里奥·阿莫代伊 | 6 | 应届生、监管、模型能力 |
| 安德烈·卡帕西 | 5 | 编程、研究、持续学习 |
| 萨尔·可汗 | 5 | 数学辅导、写作、备课、大学学费 |
| 大卫·奥特 | 5 | 任务与岗位、中产、专业分工 |

以上按参与场次统计。其中一场黄仁勋与马斯克的对谈已在首版收录。部分日期采用转写发布日。李飞飞的 a16z 对谈未标说话人，可汗的 Edutopia 访谈是原刊节选。多人同台时应核对姓名，尤其是达里奥和丹妮拉共同参加的奥普拉访谈。

## 想直接看

解压后用浏览器打开 `index.html`，不用登录。按人名、中文话题或英文关键词找原节目，右上角能切换海蓝、莓果和夜读。中文导读有 111 个问题。节目线索只表示对应位置提到过该词，不一定代表嘉宾的立场。部分没有时码的场次请在文字来源中查英文关键词。

## 想在 Codex 里直接问

把解压后的文件夹交给 Codex，发送下面这段话即可。请使用你有权访问和在本地使用的内容。

> 请检查这个文件夹里的 ai-futures-interviews Skill，装到我的个人技能目录。按 SKILL.md 从公开文字来源建立本地访谈库，能读取公开英文字幕的话再补 h1 和 y1，不改其他技能。逐场报告实际载入情况。然后帮我查李开复在访谈里怎么看律师使用 AI，附回答上下文和原始来源。

手动安装时，可把含 `SKILL.md` 的目录命名为 `ai-futures-interviews` 放到个人 Codex 技能目录。若已安装同名旧版，请先备份原目录和自己的本地稿。新对话里输入 `$ai-futures-interviews` 加上你的问题。

## 想在电脑上查长访谈

需要 Python 3.9 或更新版本、curl 与网络。无需额外 Python 库。macOS 可打开 `开始建库.command`，Windows 可使用 `开始建库.cmd`。也可在解压目录运行以下命令。请先检查脚本和来源。若操作系统不支持直接打开脚本，改用终端命令，无须修改系统安全设置。

```sh
python3 scripts/prepare.py --fetch --open
```

Windows 可把 `python3` 换为 `py -3`。载入完成后，打开生成的 `访谈阅读器.html`。以后可离线使用，点外链时才会访问来源。再次建库会跳过已有稿件。单独载入某一场可以用 `python3 scripts/prepare.py --fetch --only l1 --open`。

**收录边界**　分享文件没有打包第三方访谈全文。60 场可尝试从公开文字源读取，站点可能改版、限制访问或删除原文。另两场需要导入字幕。h1 是[辛顿在 Graham 讲座上的对谈](https://www.youtube.com/watch?v=jIlRVUabsT8)，y1 是[赫拉利对谈奥普拉](https://www.youtube.com/watch?v=uz2tUS_Vc9k)。支持字幕导出的 Codex 可按 Skill 说明补入。也可以导入本人有权使用的 UTF-8 TXT、SRT、VTT 或 Whisper JSON。

```sh
python3 scripts/prepare.py --import-file h1 h1.vtt
python3 scripts/prepare.py --import-file y1 y1.srt --open
```

## 命令行查询

Node.js 18 及以上可用。网页支持常用中文话题，命令行可用任意英文原词搜索，Codex 可以将中文新问题转换成多组检索词。

```sh
node scripts/search.cjs --list
node scripts/search.cjs "李开复" --terms "lawyer attorney" --limit 3
node scripts/search.cjs --read l1:81 --context 4
node scripts/search.cjs --source g1 --terms "climate" --json
```

## 来源与引用

场次、原题、时间、文字来源与节目链接均见 [目录](references/catalog.json)。按来源提供的文字范围检索，部分是第三方稿、自动字幕或合段文本，可能删去广告、漏词、错字或没有区分说话人。中文标题是阅读提示。时间点对应段落或发言起点。请回听再引用。两项补充资料是文章和媒体报道，另列于导读。观点属于嘉宾发言当时的判断。

第三方音视频、文字与字幕权利归原权利人。请尊重各来源的访问和使用条件。请勿将 `local/`、个人字幕或生成的 `访谈阅读器.html` 上传到公开仓库。程序无云端账户，不收集你的问题。
