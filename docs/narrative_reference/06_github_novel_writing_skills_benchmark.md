# 开源 GitHub 小说写作 Skill、去 AI 味框架与中文节奏工程基准报告
# Open-Source GitHub Novel-Writing Skills, Anti-Slop Frameworks & Chinese Prose Rhythm Benchmark

> **调研范围**：对 GitHub 上 **18 个真实开源仓库**（涵盖中文网文/小说 `SKILL.md`、中文“活人感/去 AI 味” Skill、英文硬核 Anti-Slop 与多智能体小说流水线、角色声口 Skill）逐一检索并拉取其一手 `SKILL.md`、`references/` 规则文档与检测脚本源码（`check-ai-patterns.js`、`deai-check.mjs`、`style-fingerprint.mjs`、`check_prose.py`、`ANTI-SLOP.md`、`ANTI-PATTERNS.md` 等）完成拆解与横评。
>
> **诊断对象**：结合本仓库 [SEED_QUEST_AUTHORING_SKILL.md](../SEED_QUEST_AUTHORING_SKILL.md)、Round Q1 复盘 [05_round_q1_tone_postmortem.md](05_round_q1_tone_postmortem.md) 与全库 12 个种子任务包（`pack01–pack12`），精准定位 **GPT Astra v3.0 样章「句号碎切 / 电报体 / 全员冷面金句病」** 的成因与解法，提炼可直接反哺 `SEED_QUEST_AUTHORING_SKILL.md` v3.1 与审稿门禁的工程规则。

---

## 〇、核心诊断：本仓库的「第三次钟摆」与电报体量化实证

回顾本项目的种子任务演进，已经历了三次典型钟摆：
1. **v1 基线**：全员苦情账本、古风压缩腔、清一色 `XX的YY` 标题。
2. **Round Q1（v2.1 · Gemini 氢模型主力）**：为纠正苦情账本，规范与校验器把作者推向了**低幼童话 + 萌宠闹剧 + 怪诞谜面标题**（详见 [05_round_q1_tone_postmortem.md](05_round_q1_tone_postmortem.md)）；**但它在中文本体的句法呼吸与意合流畅度上其实非常自然**。
3. **v3.0 样章（`pack12` · GPT Astra 主力）**：彻底治好了标题、利害、战斗与代价（《猎杀裂颚狼》《王后的证人》《查扣白隼号》《撤离北隘口》骨架极强），**却一头栽进了 GPT 最经典的“伪海明威 / 伪硬汉电报体（句号碎切 + 格言收尾 + 全员同一冷面声口）”陷阱**。

### 0.1 用开源小说 Skill 标尺实测本库全部 12 个任务包

我们直接用 GitHub 顶流中文小说 Skill（[`ximencuisu/ximen-aimazi`](https://github.com/ximencuisu/ximen-aimazi) 实测的七猫 125 本真人长篇基线，以及 [`zenstory-ai/oh-story-claudecode`](https://github.com/zenstory-ai/oh-story-claudecode) 的 `check-ai-patterns.js` 电报体阈值）静态扫描了本库全部 12 个任务包（提取全部 ≥10 汉字的对白、手札、物证与结局字符串）：

| 语料 / 任务包 | 整句均长（字） | 整句中位（字） | 句长 CV | ≤10 字碎句占比 | ≤8 字极碎占比 | **含逗号流水句占比** | 标尺判定 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| **真人中文小说基线**（`ximen-aimazi` 七猫 125 本×前8章实测） | **22–24** | ~17.5–22 | ≥ 0.40–0.42 | ~20–35% | — | **74%–80%** | 自然意合呼吸基准 |
| **`oh-story-claudecode` 电报体告警线** | — | **≤ 12 告警** | — | **≥ 50% / 55% 告警** | — | — | 触发 `staccato-paragraph-tic` / `overcompressed-prose-tic` |
| `pack02`–`pack11`（Round Q1 · Gemini 10 包区间） | **20.30–24.42** | **21–24** | **0.44–0.53** | **7.5%–12.6%** | 5.9%–9.9% | **70.1%–78.4%** | **中文句法呼吸高度贴合真人**（仅偏缺少量短句重击、单拍总字数受旧50字下限拖累） |
| `pack01`（`seed_unique_scenarios_pack01.js`） | **11.16** | **11** | 0.48 | **50.0%** | 39.0% | **37.0%** | **轻中度电报体**（踩中 50% 碎句线） |
| **`pack12`（`seed_v3_exemplars_pack12.js` · GPT Astra v3.0）** | **9.82** | **9** | 0.47 | **60.1%** | **45.7%** | **31.9%** | **重度电报体！** 均长腰斩、逗号流水句坍缩至自然值四成，击穿两条开源硬警戒线 |

### 0.2 为什么 `pack12` 故事极好，读起来却发僵？四大结构性病根

1. **句号碎切（Period Stutter / 电报体）**：把中文天然该用逗号承接的因果、转折与动作流，硬生生砍成 5–9 字一句的英文短句堆叠：
   - 例：`船长说他从内陆来的。我查了地图。最近的河离那片麦田有九十里。`（29 字切 3 个句号，零口语转折词）
   - 例：`字是我刻的。舱口那边的我。她还不知道你扣了船。`（典型英语同位语碎切直译 *“I carved it. The me on the other side of the hatch.”*）
2. **全员格言体 / 抖机灵金句病（Pull-Quote Addiction）**：每个 NPC 说话都像在给社交媒体写“可截图转发的冷幽默金句”，缺乏普通人说话的松弛度：
   - 例：`我替死者录口供。偶尔也替活人录。后者改得多些。`
   - 例：`法官会听出疑点。他的耳朵一向看座次办事。`
   - 例：`王后说你会开这个价。收好，她只认一次。`
3. **全员声口同质化（Voice Collapse）**：牧场管事（布伦）、王庭书记官（伊瑟）、港口缉私官（维拉）、走私船医（奥林）、北隘下士（露丝）乃至玩家自己的所有选项按钮（`我引开狼。你把人拖上来。` / `我签传唤令。父名这一栏，你填。` / `改成昨天。我们守着墓碑等他。`），全部共享同一种 **“短指令 + 句号 + 短补充”** 的美式冷硬侦探模具。遮住名字完全分不清谁在说话。
4. **Skill 自身构成了强 Few-Shot 电报体吸力**：检查 [SEED_QUEST_AUTHORING_SKILL.md](../SEED_QUEST_AUTHORING_SKILL.md) 正文及第 71–155 行的三段可执行范例（`guest_list` / `salt_convoy` / `storm_pilot`），几乎每一句示范台词和选项本身就是句号碎切（`'您来晚了。您已经进去半个钟头了。'`、`'那是我的译员。你还想再耽误多久？'`、`'把名单摊开。我们等他出来。'`、`'别走桥。桥上全是他们的人。'`、`'货船卸重脱险。港外几日都能闻到肉桂味。'`）。大模型看到规范本身和样例全这么写，就会把“句号碎切”当成最高优先级风格目标去放大。

---

## 一、GitHub 开源小说写作 / 去 AI 味 Skill 全景图谱（18 个实测核验仓库）

以下全部仓库均已通过 GitHub 原始文件实测核验，按功能阵营整理，重点标注**可被我们直接借用的机制**：

### 1.1 中文网文 / 长篇小说 Agent Skill 标杆（5 个 + 2 个独立引擎）

| # | 仓库与真实链接 | 核心文件 / 架构 | 杀手级设计（最值得借鉴） |
|---:|:---|:---|:---|
| 1 | **[zenstory-ai/oh-story-claudecode](https://github.com/zenstory-ai/oh-story-claudecode)** | 14 个独立 Skill（含 `skills/story-deslop/SKILL.md`、`references/deslop-guide.md`、`scripts/check-ai-patterns.js`） | ① **三层去味法（表达 / 叙事用笔 / 故事因果）**；② 明确点名治理“短句越多越网文”的**电报体误区**，内置 4 个专门抓碎句的脚本规则（`period-stutter`、`overcompressed-prose-tic`、`low-connective-density-tic`、`staccato-paragraph-tic`）；③ **「作者真相 / 读者已知」双时间线分离**，防止 NPC/手札提前漏底。 |
| 2 | **[ximencuisu/ximen-aimazi](https://github.com/ximencuisu/ximen-aimazi)** | 12 步流程 + 59 份按需参考库（`references/anti-ai-overview.md`、`anti-ai-model-fingerprints.md`、`anti-ai-discourse.md`、`anti-ai-writing.md`、`style-niche.md`） | ① **去 AI 味三层架构（叙事架构 → 话语流 → 表面文字）**，引用 StoryScope / LAMP / QUDsim 等论文，指出只洗词表=给同一副骨架换皮；② **七猫 125 本实测中文节奏基线**（逗号间 8.8–9.6 字、整句 22–24 字、逗号长句 74–80%）；③ **前沿模型指纹校正表（GPT / Gemini / Claude / DeepSeek / Kimi）**；④ **“情绪四模式”** 破除 Show-Don't-Tell 教条 + **“人味补回表”** + **“免检清单防过度矫正”**；⑤ **文风 F（对比学习）**。 |
| 3 | **[MAXCUK/renwei](https://github.com/MAXCUK/renwei)**（人味） | 4 个 Skill（`renwei-novel` / `renwei-deai` / `renwei-style` / `renwei-review`）+ `data/rules.json`（71 条规则）+ `scripts/deai-check.mjs` + `scripts/style-fingerprint.mjs` | ① **三大铁律**：样本比形容词管用、**写和改分开**（引 Antislop 论文 `arXiv:2510.15061`，写正文时不加载禁用词表以防粉红大象效应）、按每万字预算限频不一刀切；② 明确警告 **“别矫枉过正，不要把每句都改短，那是另一种机械腔”**；③ 量化 **AI 腔指数** 与 **文风指纹漂移检测**（句长均/中位/CV、短长句占比、标点/千字、对比学习 `--compare 原稿 改稿`）。 |
| 4 | **[lingfengQAQ/webnovel-writer](https://github.com/lingfengQAQ/webnovel-writer)** | 8 个 Skill + 4 类 Agent（Context / Reviewer / Data / Deconstruction）+ `.story-system/` 合同提交链 | ① **9 步带关卡写章流水线**（合同→上下文任务书→起草→多维阻断审查→Anti-AI 润色终检→事实提取→提交投影），把“怎么写”和“写了什么”彻底解耦；② **追读力系统**（钩子 / 微兑现 / 债务追踪）；③ 对话专项反“学术辩论腔”。 |
| 5 | **[PenglongHuang/chinese-novelist-skill](https://github.com/PenglongHuang/chinese-novelist-skill)** | `SKILL.md` + `references/flows/` & `references/guides/` | 三层渐进问答定调、跨项目创作记忆、13 种悬念钩子类型、自动校验与重写闭环。 |
| 6 | **[voocel/ainovel-cli](https://github.com/voocel/ainovel-cli)**（Go 全自动长篇引擎） | Engine（确定性状态机）+ Architect / Writer / Editor / Arbiter 四角色 | ① **事实层确定、语义层自主**架构；② **七维质量评审**（设定/角色/节奏/连贯/伏笔/钩子/审美；审美细分为描写质感/叙事手法/对话区分度/用词质量/情感打动力），**强制 Editor 每条意见必须引用原文举证**，拒绝空泛“氛围不够好”式评语。 |
| 7 | **[EthanYoQ/Pagekin](https://github.com/EthanYoQ/Pagekin)** & **[KKKenChow/ai-novel-writer](https://github.com/KKKenChow/ai-novel-writer)** | 本地优先小说工作台 + `prose-flavor` 句长与比喻/生理反应配额检测 | 实体注册表防提前剧透、章末总结硬禁止、句长均字数与比喻/生理反应密度配额监控。 |

### 1.2 中文通用“活人感 / 去 AI 味”标杆 Skill（5 个）

| # | 仓库与真实链接 | 核心文件 | 杀手级设计（最值得借鉴） |
|---:|:---|:---|:---|
| 8 | **[KKKKhazix/human-writing](https://github.com/KKKKhazix/human-writing)**（活人感写作 v1.2.0） | `human-writing/SKILL.md`、`references/fiction.md`、`references/revision.md`、`scripts/check_prose.py` | ① **按修辞动作封禁，而非字面**（拆穿翻案腔 7 种变形）；② 写改硬分离：`revision.md` **初稿写完才能读**；③ **“不要机械切短，连续短句会变成鼓点；连续短句像敲桌子就合并；让普通地方普通地结束”**；④ `check_prose.py` 实测 **句长变异系数 `CV < 0.42` 告警**、连续单句短段 `short_streak`、重度“的”定语 `heavy_de_sentences`、金句括号 `bracket_highlights`；⑤ v1.2.0 踩坑修正：删的是动作后的重复情绪翻译，**动作看不出来的心理权衡要保留**。 |
| 9 | **[op7418/Humanizer-zh](https://github.com/op7418/Humanizer-zh)**（基于 **[blader/humanizer](https://github.com/blader/humanizer)** v3.0.0） | `SKILL.md`（A–F 六组 31 条中文模式） | ① **每条规则均附“改写前 / 改写后 / 保留边界”三联例**，极大降低误杀率；② 明确列出 **#2 单句收尾与戏剧性碎片**、**#3 格言与伪深度**、**#7 句式开头复读** 与 **F 组中文专项（层叠“的”、进行+动词、被字句堆叠、四字词排比）**；③ 明确告诫：**“不要为追求短句把连贯文章拆碎，也不要为了变化句长硬拆或合并。”** |
| 10 | **[taxueseek/plainspoken-writing](https://github.com/taxueseek/plainspoken-writing)**（白描） | `plainspoken-writing` / `editor-revisor` / `compose-fiction` / `punct-polish` / `voice-dissolver` | ① 格赖斯语用四准则 × 25 维诊断；② 默认**只诊不改**，避免擅自重抄毁掉原声口；③ `editor-revisor` 核心洞见：**“真人写东西不是每句都在发力。允许有松的地方，不要把每句都改成金句。”** |
| 11 | **[meikis/remove-ai-flavor-writing-skill](https://github.com/meikis/remove-ai-flavor-writing-skill)**（上游 **[B1lli/remove-ai-flavor-writing-skill](https://github.com/B1lli/remove-ai-flavor-writing-skill)**） | `SKILL.md` | 保护优先（Preservation-first）；精准归纳中文高频“外壳”：**二分对照壳、阶段顺序壳、本质断言壳、缩窄易答壳（`这个问题很简单：`）**；明确区分小说对白与旁白的容忍度（对白可留口语粗糙感与性格化句壳，旁白严控）。 |
| 12 | **[MrGeDiao/shuorenhua](https://github.com/MrGeDiao/shuorenhua)**（说人话） | `README.md` / Skill 规则集 | 结构化**改动清单**（标明【等义】【猜的】【删除】【校对】）+ 信息缺失留 `[待补]` 严禁脑补。 |

### 1.3 英文硬核 Anti-Slop、多智能体与角色声口标杆（6 个）

| # | 仓库与真实链接 | 核心文件 | 杀手级设计（最值得借鉴） |
|---:|:---|:---|:---|
| 13 | **[hardikpandya/stop-slop](https://github.com/hardikpandya/stop-slop)** | `SKILL.md`、`references/structures.md`、`references/phrases.md` | **最直接打中 GPT 碎句与金句病**：① 明确命名并封禁 **Dramatic Fragmentation（戏剧性碎片：`[Noun]. That's it.` / `X. And Y. And Z.` / `Don't stack short punchy sentences`）**；② **Rule #8：`Cut quotables. If it sounds like a pull-quote, rewrite it.`**；③ 明确提出 `Two items beat three`（二项胜三项）与 `Three consecutive sentences match length? Break one.`。 |
| 14 | **[NousResearch/autonovel](https://github.com/NousResearch/autonovel)** | `ANTI-SLOP.md`、`ANTI-PATTERNS.md` | **超越词表的 12 条小说结构级反模式**：① **#1 The Over-Explain**（动作演完了又跳出来解释）；② **#10 Balanced Antithesis in Dialogue**（`"I'm not saying X. I'm saying Y."` 多角色共用必毁人设）；③ **#11 Dialogue as Written Prose**（**14岁少年不会讲格言，60岁商人不发表论点陈述；每场戏至少一句带停顿/打断/改口/说偏的不完美人话**）；④ **评估方法论**：揭露 1–10 绝对打分会坍缩到 2 分窄带，改用**对抗删字 / 成对比较 / 逐句四档评级（STRONG/FINE/WEAK/CUT）**。 |
| 15 | **[haowjy/creative-writing-skills](https://github.com/haowjy/creative-writing-skills)** | 14 Skills + 12 Agents（`muse` / `writer` / `critic` / `character-sim` / `reader-sim`）+ **[haowjy/meridian-cli](https://github.com/haowjy/meridian-cli)** | ① **单泳道独立审稿（One-lane Critic）**：每个 Critic 只盯一个维度（如专查声口或专查连贯），在独立上下文中执行，打破自我确认偏差；② **`character-sim` 写前角色对话试声**；③ **跨模型路由（Meridian）**：把不同泳道交给盲区互补的不同模型家族（例如一模型搭骨架/审稿，另一模型写正文/出替代稿）。 |
| 16 | **[forsonny/Claude-Code-Novel-Writer](https://github.com/forsonny/Claude-Code-Novel-Writer)** | `AGENTS.md` + 7 专职角色 + 5 共享 Skill | 明确 **Ground-Truth 权威顺序**（用户指令 > 正文 > 大纲 > 状态 > 脚本指标）；声明 **“绝不把启发式脚本通过等同于文学质量达标”**；修订前强制区分 7 类问题，禁止为了“统一风格”而重写原本已成立的好段落。 |
| 17 | **[cpuchip/working-with-ai](https://github.com/cpuchip/working-with-ai)** | `skills/character-voice/SKILL.md` | **可工程化的角色声口五层模型**（词汇 / 节奏 / 肢体习惯 / **回避禁区** / 潜台词与闪避）+ 写入角色卡的 YAML `voice:` 契约 + **遮名三句盲测法** + 反“悬浮人头综合征（Floating Head Syndrome）”动作锚定法。 |
| 18 | **[sam-paech/antislop-sampler](https://github.com/sam-paech/antislop-sampler)** & **[slop-forensics](https://github.com/sam-paech/slop-forensics)** | 采样器与 LLM 套话统计基准（被 `renwei` / `autonovel` 共同引用） | 实证揭示 LLM Top-Trigram 过表达，并佐证 `arXiv:2510.15061` 核心工程发现：**把大段禁用词表直接塞进起草 Prompt，反而会在注意力层激活这些词并降低自然度**。 |

---

## 二、专题 1：中文句子节奏与呼吸感——彻底根治「电报体 / 句号碎切」与「水墙冗长」

### 2.1 开源社区对「电报体」的共同确诊

以前很多人以为“AI 味 = 句子太长、太像论文”，于是拼命要求模型“写短句、少修饰、一针见血”。但 2025–2026 年最活跃的四个中文写作仓库不约而同地踩过这个坑，并在新版里紧急打上了**反电报体补丁**：

- **`zenstory-ai/oh-story-claudecode`**（`docs/how-to-remove-ai-flavor-from-web-fiction.md` + `scripts/check-ai-patterns.js`）：
  - 直接点名 **“治理电报体（先治理电报体，再看套词）”**：“电报体既包括每个动作单独成句，也包括把位置、责任、条件用逗号挨个排开的长句。改稿要分出信息主次，让读者跟着人物把行动走完。”
  - 源码写死了四道电报体检测器：
    1. `period-stutter`（碎句号）：连续 `≥ 6` 句（短篇 `≥ 9` 句）字数 `≤ 5` 字的碎句连发。
    2. `staccato-paragraph-tic`（极碎电报体）：纯叙述段 `≥ 15` 段且**段长中位数 `≤ 12` 字**（短篇 `≤ 9` 字）。
    3. `overcompressed-prose-tic`（过度压缩）：`≤ 10` 字短句占比 `≥ 55%`，且中文自然虚词（`的/了/就/着/过/呢/吧/啊/呀/嘛`）密度 `< 50 / 千字`。
    4. `low-connective-density-tic`（大纲电报体）：`≤ 10` 字碎句占比 `≥ 50%`、长句（`≥ 25` 字）占比 `< 5%`、功能词 `< 55 / 千字` 且白话连接词 `< 30 / 千字`。
- **`ximencuisu/ximen-aimazi`**（`references/anti-ai-writing.md` 模式 9）：
  - 命名其为 **“模式 9：过度压缩（电报体）——去 AI 味过头的反向指纹”**：“把非峰值叙述句也砍成最短句、结构虚词扫光……读起来像监控日志而非叙事。”
  - 给出实测语料铁证：七猫 125 本热书统计**逗号间平均 8.8–9.6 字，整句 22–24 字，逗号长句占 74%–80%**。结论：**“叙述默认逗号长句（逗号间 8–12 字、整句 20–30 字）；短句是节奏工具，不是默认形态。”**
- **`KKKKhazix/human-writing`**（`references/revision.md` + `scripts/check_prose.py`）：
  - 两条朗读级金句规则：
    1. **“不要机械切短。连续短句会变成鼓点。复杂关系允许用长句讲完，只要主干早点出现。”**
    2. **“读出声。逗号处应当还能接着说，句号处应当已经落下一件事。连续短句像敲桌子就合并，长句一口气没有落脚处就拆开。”**
    3. **“短句放在长句后面，确实能压住一句话。每段都这样收尾，会变成模型的固定鼓点。让普通地方普通地结束。”**
  - 脚本指标：全篇**句长变异系数 `CV < 0.42`** 报警（`MAXCUK/renwei` 设为 `CV < 0.40`），同时拦截**连续 4 段以上单句短段**（`short_streak`）与**主干被 ≥4 个“的”压垮的 38+ 字病长句**（`heavy_de_sentences`）。
- **`hardikpandya/stop-slop`**（`references/structures.md`）：
  - 明确列为结构毒药：**`Staccato fragmentation — Don't stack short punchy sentences`**、**`Every paragraph ends punchily — Vary endings`**、**`Rule #8: Cut quotables. If it sounds like a pull-quote, rewrite it.`**

### 2.2 适配 RPG 任务文本的「中文节奏黄金区间」（防碎切 & 防臃肿双护栏）

RPG 任务气泡/手札比长篇网文更紧凑，不能照搬 2500 字章节的标准，也不能像 `pack12` 那样砍到 9 字。结合上述开源阈值与本游戏 UI 语域，推荐如下**双侧护栏**：

| 语域 | 整句均长目标 | 含逗号意合句占比 | `≤10字` 碎句占比 | 句内逗号与句号职责分工 |
| :--- | :---: | :---: | :---: | :--- |
| **NPC 对白**（`text`，建议常态 20–65 字） | **14–24 字** | **55%–75%** | **15%–35%** | **一件事/一口气用逗号连着说**，只有情绪陡停、换话头或丢下硬条件时才落句号；绝不允许 30 字内连切 3 个无逗号短句。 |
| **手札与结局**（`journalZh` / `ending.text`） | **16–26 字** | **65%–80%** | **10%–25%** | 用主干前置的意合流水句交代因果与余波；单条手札通常 **1–2 句**（靠逗号分气口），不要写成 3 条 7 字军报。 |
| **玩家选项按钮**（`choices[].text`，8–24 字） | **10–18 字** | 按需（40%–65%） | ≤ 40% | 像人脱口而出的话或当下决定；**严禁全部套用“动词短句。我来XX。”的二段指令模板**，混用反问、条件句、砍价句、犹豫句。 |
| **物证细节**（`clueFlavorZh`） | **12–22 字** | 50%–75% | ≤ 35% | 写“一眼看见什么 + 凑近发现哪儿不对”，靠逗号带出视角推进，不要切成两条标签纸。 |
| **整包软体检**（跨任务汇总） | **15–22 字** | **55%–75%** | **≤ 35%** | 句长 `CV ≥ 0.40`；连续 3 句以上无逗号且均 `≤ 10` 字的句号连发（`period-stutter`）触发复核告警。 |

### 2.3 实战手术演示：把 `seed_v3_exemplars_pack12.js` 从电报体救回「活人中文」

下面全部取自 [seed_v3_exemplars_pack12.js](../../src/content/quest_packs/seed_v3_exemplars_pack12.js) 真实原句，**不改任何剧情、线索或人物立场**，只套用开源社区的“逗号流水 + 补回白话连接词 + 去金句腔 + 分化声口”四步动刀：

| 场景与角色 | ❌ GPT Astra v3.0 原句（电报体 / 全员冷面侦探） | ✅ 恢复中文呼吸与声口分化版 | 命中的开源规则 |
| :--- | :--- | :--- | :--- |
| 《查扣白隼号》<br>缉私官维拉（查出内陆麦穗） | `船长说他从内陆来的。我查了地图。最近的河离那片麦田有九十里。`（3 句号 / 均 9.7 字 / 0 逗号） | `船长一口咬定这船是从内陆开过来的，可我刚翻了海图，离那片麦田最近的一条河也隔着九十里旱地。`（1 句 2 逗号，因果与怀疑自然流动） | `oh-story` 治理电报体 + `ximen-aimazi` 补回白话转折“可/也” |
| 《王后的证人》<br>王庭书记官伊瑟（开场） | `我替死者录口供。偶尔也替活人录。后者改得多些。`（3 句号 / 均 7 字 / 典型抖机灵格言） | `平时我大多替死人录口供，活人的笔录偶尔也接，只是活人总爱反反复复改口，麻烦得多。`（保留冷幽默，去掉推特金句感，像个疲惫的老书记官） | `stop-slop` Rule #8 去金句 + `human-writing` 让普通句普通结束 |
| 《第二张拘票》<br>停职缉私官维拉（发现墓碑） | `字是我刻的。舱口那边的我。她还不知道你扣了船。`（英式同位语碎切直译） | `碑上的字是我刻的——准确说，是舱口那边还没听说你扣船的那个我刻的。`（或无破折号版：`碑上的字是我刻的，不过那是舱口那边的我，她那会儿还不知道你把船扣下了。`） | `ximen-aimazi` 去欧化翻译腔 + `human-writing` 逗号承接 |
| 《猎杀裂颚狼》<br>牧场管事布伦（藏信被戳穿） | `信是我弟弟写的。我已经派了两个人下去。他们也没回来。`（像念事故汇报，毫无愧疚与慌张） | `信是我弟弟写的不假，可我前脚刚派了两个伙计下沟去接应，到现在连个人影都没见着。`（牧场管事的焦躁、辩解与口语感立刻立住） | `autonovel` #11 对话口语化 + `cpuchip` 角色声口差异 |
| 玩家选项按钮（多篇对比） | `我引开狼。你把人拖上来。` / `我签传唤令。父名这一栏，你填。` / `改成昨天。我们守着墓碑等他。`（清一色“短令。短令。”） | `我去把狼引到坡下，你趁空赶紧把人拉上来` / `传唤令我可以签，不过生父那一栏得你自己落笔` / `干脆把日期改到昨天，咱们就在碑旁等他出来` | `human-writing` 禁同构鼓点 + `ximen-aimazi` 补回“干脆/不过/趁空” |

---

## 三、专题 2：去 AI 味（De-AI）实战红旗清单——超越词表的「三层 + 句法动作」

汇总 `ximen-aimazi`、`oh-story`、`KKKKhazix/human-writing`、`MAXCUK/renwei`、`op7418/Humanizer-zh`、`hardikpandya/stop-slop`、`NousResearch/autonovel` 的共识，**只靠禁词表永远洗不掉 AI 味**（StoryScope 论文 `arXiv:2604.03136` 测得：即便专业编辑把表面词句全洗干净，仅凭叙事与话语结构特征仍能以 **93.9% macro-F1** 区分 AI 与人类）。

### 3.1 必须按「修辞动作」拦截的 16 条硬红旗

| 层级 | 红旗类型 | 典型症状（含中文/英文变形） | 正确改法与保留边界 | 来源仓库 |
| :--- | :--- | :--- | :--- | :--- |
| **L1 叙事层** | **1. 过度解释（The Over-Explain）** | 动作/画面已经演完了，紧接着补一句“他怕了/这说明他早有预谋/她心里五味杂陈”。 | **动作演完立刻停笔**；只保留动作看不出来的内在利害权衡。 | `autonovel` #1、`human-writing` v1.2 |
| **L1 叙事层** | **2. 零阻力兑现 & 全员围绕主角** | 配角没有自己的小算盘，只负责递线索、惊叹或鼓掌；反派智商离线送人头。 | 配角必须有自己的利益/顾忌，允许不领情、反咬或另开条件。 | `ximen-aimazi`、`human-writing/fiction.md` |
| **L1 叙事层** | **3. 旁白越位 / 上帝剧透** | “他不知道的是”“一场风暴正在酝酿”“命运的齿轮”“真正的危机才刚刚开始”。 | 删掉旁白预告，把异常埋进玩家可观察的物件、账目或时间差里。 | `oh-story`、`renwei`、`ximen-aimazi` |
| **L2 话语层** | **4. 翻案腔（按动作禁，非按字面）** | `不是A而是B`、`并非A而是B`、`与其说A不如说B`、`你以为A其实B`、`看似A实则B`、`A不重要，重要的是B`。 | 删掉无中生有的假对立，**直接从正面陈述 B**；仅在纠正角色明确说错的误解时保留。 | `human-writing`、`stop-slop`、`meikis`、`renwei` |
| **L2 话语层** | **5. 戏剧性碎片与句号连发（电报体）** | `X。Y。Z。`、`[名词]。仅此而已。`、`不是A。不是B。是C。`、连续 3+ 个 ≤10 字句号碎句。 | 合并同一行动流到逗号流水句，补回自然连接词（`可/偏偏/结果/倒`）；仅危机瞬间用短句。 | `oh-story`、`stop-slop`、`Humanizer-zh` #2 |
| **L2 话语层** | **6. 格言病与段尾金句鼓点** | 每轮台词或每段结尾都丢一句能单独截图转发的俏皮警句（`后者改得多些` / `他的耳朵看座次办事`）。 | **Cut quotables**；允许 70% 以上的句子普通落地，把锋利留给真正高潮的一拍。 | `stop-slop` #8、`plainspoken`、`human-writing` |
| **L2 话语层** | **7. 强凑三段式与对称癖** | 形容词/动作/理由/选项永远三个一组；段落/句长均匀如节拍器（CV < 0.40）。 | **二项胜三项**（`stop-slop`），或合并两项、展开一项；故意制造长短高低差。 | `stop-slop`、`autonovel` #2、`Humanizer-zh` #6 |
| **L2 话语层** | **8. 句首复读与模板化按钮** | 连续多句“他…他…他…”；全部选项都是“动词。我来XX。”的同一句壳。 | 换主语切入点（物件/声音/对手/条件）；同拍 2–3 个选项强制用不同句型（陈述/反问/讨价/拒绝）。 | `renwei`、`Humanizer-zh` #7 |
| **L2 话语层** | **9. 平衡对偶对话体** | 多名角色反复说“我不是在说X，我是在说Y”“这两件事不一样”“你听清了？好。”。 | 查跨角色复现：一旦超过 1 个 NPC 用此修辞，必为作者模型口癖，立即改写。 | `autonovel` #10 |
| **L3 表面层** | **10. 情绪一律身体化（Show-Don't-Tell 教条）** | 每次情绪都套“瞳孔骤缩/指节泛白/喉结滚动/心头一紧/嘴角勾起一抹弧度/深吸一口气”。 | 套用 `ximen-aimazi` **情绪四模式**：**行为主力 + 常规直陈（“他怕了”）+ 身体化每篇限 1–2 处峰值 + 留白**。 | `ximen-aimazi`、`renwei`、`oh-story` |
| **L3 表面层** | **11. 音量/平静怪比喻** | “声音不大，却带着不容置疑的……”、“平静得好像在讨论明天吃什么”。 | 直接写台词本身的分量或人物正在干的活，砍掉装腔作势的反差铺垫。 | `oh-story` (`voice-contrast` / `calm-simile`) |
| **L3 表面层** | **12. 欧化长定语与名词化** | 一句塞 ≥4 个“的”把主干压到句尾；“完成了对流程的优化”“进行了调查”。 | 主干提前，先让人和动作出场，修饰和来历拆到后半句；还原直接动词。 | `human-writing` (`heavy_de_sentences`)、`Humanizer-zh` #26–28 |
| **L3 表面层** | **13. 破折号/省略号/感叹号刷屏** | 高频 `——` 当万能连接、满屏 `……` 装深沉、结局 87% 带 `！` 亢奋喊口号。 | `——` 严格限频（仅用于真正被打断或强插注），`……` 与 `！` 只留情绪峰值。 | `oh-story`、`human-writing`、`stop-slop`、`05_postmortem` |
| **L3 表面层** | **14. 抽象名词配具体动词抒情** | “时间保管着秘密”“沉默在桌上发芽”“命运推开了门”“焦虑显出形状”。 | 还原成具体的人、物与因果（谁在干什么、桌上的东西发生了什么变化）。 | `human-writing`、`stop-slop` (False Agency) |
| **L3 表面层** | **15. 空洞闲笔道具与微动作复读** | 塞入不改局的穿搭材质/光影空镜来假装“画面感”；满篇“顿了顿/笑了一下/抬了抬眼”。 | 只留能改局、露破绽、立住生活处境的关键物件；微动作删掉不损信息就砍。 | `oh-story` (`idle-prop-decoration-tic` / `micro-action-tic`) |
| **L3 表面层** | **16. 过度矫正与二修伪自然** | 为反 AI 而零比喻、全篇短句、硬塞“老铁/走你”油腻口语或“漂亮，这姑娘”倒装。 | 遵守 `ximen-aimazi` **免检清单**：对准人类中等区间，不反转到极端，不靠刻意糙话装真人。 | `ximen-aimazi`、`human-writing`、`renwei` |

### 3.2 「人味补回表」：大模型系统性压低、必须主动放回的中文元件

据 Reinhart et al.（`arXiv:2410.16107`，由 `ximen-aimazi` 引入中文网文校准），经 RLHF 指令微调的模型会系统性压低自然语言里的**口语连接词、语气词与模糊估算词**（实测仅为人类使用率的 **13%–80%**），这正是 GPT 写出干瘪电报体的底层原因。在奇幻 RPG 对白中（保持世界观不串现代梗的前提下），应有意识放回以下**中性/古今通用白话润滑剂**：

- **自然转折与承接**：`可`、`倒`、`偏偏`、`结果`、`顺手`、`干脆`、`反正`、`再说`、`何况`、`要不然`
- **估算与留有余地**（人说话有拿不准的地方）：`多半`、`八成`、`约莫`、`少说`、`大概`、`顶多`、`看着像是`
- **口语否定与强调**：`压根没`、`连……都没`、`算不上`、`哪儿有`、`真就`、`倒也没`
- **朴素句末语气（按人物身份适量放）**：`吧`、`嘛`、`呢`、`罢了`、`就是了`、`不成`
- **朴素对话动词**：在长文本/手札中反复用平实的“说/问/答”比轮换“沉声道/淡淡道/似笑非笑道”自然得多（`ximen-aimazi` `anti-ai-discourse.md` §8）。

---

## 四、专题 3：多阶段工作流 & 跨模型分工（为什么分离「架构」与「语感」能质变）

检视 `MAXCUK/renwei`、`KKKKhazix/human-writing`、`zenstory-ai/oh-story-claudecode`、`ximencuisu/ximen-aimazi`、`lingfengQAQ/webnovel-writer`、`voocel/ainovel-cli`、`haowjy/creative-writing-skills` 七大主流框架后，可以看到一个高度收敛的行业共识：**单次 Prompt 既想设计精妙剧情、又想控字数、又想防 AI 味、又想调文风，必然顾此失彼。**

### 4.1 四条工程铁律

1. **铁律一：写与改硬分离（防粉红大象效应）**
   - `MAXCUK/renwei` 与 `KKKKhazix/human-writing` 都把这条写进了架构最高律：`references/revision.md` 与 `patterns.md` **严禁在写初稿时加载**！
   - 原因（引 `sam-paech/antislop-sampler` / `arXiv:2510.15061`）：起草 Prompt 里塞进一大张“禁止 A、禁止 B、禁止 C”清单，不仅会把禁忌词激活进注意力分布，还会把模型吓成谨小慎微的**压缩电报体**（我们 v3.0 刚踩中这个坑！）。
   - **正确做法**：起草阶段只给 **正面目标 + 人物声纹 + 2–3 段标杆样本**；去 AI 味规则留给独立的审稿/润色 Pass。
2. **铁律二：两段式「先诊后改」，拒绝盲目重写**
   - `ximen-aimazi` 引用 Russell et al.（`arXiv:2501.15654`）指出：**不列缺陷清单直接让模型“去 AI 味重写一遍”，反而会让位置指纹和机械感更强**。
   - `oh-story`、`plainspoken-writing`、`ainovel-cli` 全部要求：先逐条输出**带原文引用的诊断表**（位置 + 病灶 + 最小改法），再定点原地手术，保留所有本来就自然的好句子。
3. **铁律三：样本对比学习 > 形容词说教**
   - `renwei-style` 和 `ximen-aimazi`（文风 F）验证了最高效的风格校准手段：给 AI 写十句“要自然、有画面感、不幼稚也不生硬”几乎无效；**直接贴出 3 组「AI 原稿（碎句/童话） → 人工定稿（自然人味）」的对照，模型一眼就能对齐节奏与分寸**。
4. **铁律四：前沿模型指纹互补与跨模型路由（解开「GPT 骨架 vs Gemini 氢模型语感」之谜）**
   - `ximen-aimazi`（`references/anti-ai-model-fingerprints.md`，基于 StoryScope 对 2026 前沿模型的实测）和 `haowjy/creative-writing-skills`（`Meridian` 跨模型调度）共同揭示了一个极其契合本项目的事实：**不同模型家族拥有截然不同的叙事盲区与长板**！

| 模型家族 | 在本项目的实测长板 | 默认病灶（本库 + `ximen-aimazi` 指纹对照） | 最佳工位与反制处方 |
| :--- | :--- | :--- | :--- |
| **GPT（Astra 等）** | 强逻辑、强约束服从、擅长悬念诡计/道德代价/干脆标题，绝不滑向低幼童话。 | ① **极度电报体碎句**（`pack12` 均长 9.82 字、60.1% ≤10 字）；② 全员冷面格言金句癖；③ 爱叠反转、靠“传闻/打听”推剧情。 | **最适合 Stage 1（架构/风险卡/标题/诡计/失败代价）与 Stage 4（严苛逻辑审稿）**；若用于正文，必须外挂反电报体正样本 + 强制逗号流水检查。 |
| **Gemini（氢模型等）** | **中文句法呼吸与意合流畅度天生逼近真人**（`pack02–11` 均长 20–24 字、逗号句 70–78%，与真人 22–24 字 / 74–80% 几乎重合），画面感与生活气息足。 | ① 无硬框架约束时极易滑向**童话/萌宠/合家欢大团圆**；② 爱把账结太干净、结局偏情绪抒情或感叹号收尾；③ 偏爱用完整直接引语啰嗦解释。 | **最适合 Stage 2（依据已锁死的硬核 Beat Sheet 起草中文对白与正文）或 Stage 4（对 GPT 骨架做“中文呼吸感/声口软化 Pass”）**！只要 Beat Sheet 锁死了真危机、战斗、恶意、败笔与零萌宠，Gemini 写出来的中文反而最自然。 |
| **Claude** | 语域把控细腻、角色潜台词与心理分寸感强。 | 叙事强度爬升偏平、偏爱安静尾声收束、偶向阴郁哥特漂移。 | 适合声口精修（Voice Pass）与跨角色对比审稿；注意禁“多年以后/余味尾声”并打破节奏均速。 |

> **关键策略推论**：与其逼 GPT 硬学中文流水呼吸，或放任 Gemini 自由发挥写童话，不如采用 **`haowjy/creative-writing-skills` 式的两段分工**：
> - **方案 A（跨模型流水线）**：**架构卡 & 标题 & 失败代价**（由强逻辑规划或人工锁定）→ **Gemini / 自然语感模型按卡写正文**（带 3 组自然中文样句，不带长禁用词表）→ **脚本节奏/电报体扫描 + 独立审稿编辑 Pass**。
> - **方案 B（单模型两 Pass）**：哪怕同一模型作业，也必须拆成 **Pass 1 骨架卡（3 句话风险 + 标题 + 4 行声纹卡 + 节点大纲）→ Pass 2 正向写正文 → Pass 3 独立去电报体/去 AI 味编辑**，严禁一步吐出完整 JS 后直接交差。

---

## 五、专题 4：角色声口分化与潜台词——终结「全员同一位冷面侦探」

在 `pack12` 里，牧场管事、王庭书记官、缉私官、船医和玩家听起来像同一个人。借鉴 `cpuchip/working-with-ai`（`skills/character-voice/SKILL.md`）、`NousResearch/autonovel`（`ANTI-PATTERNS.md` #10/#11）、`KKKKhazix/human-writing`（`references/fiction.md`）与开源 RPG 对话模型（`formality / warmth / directness / concern`），最适合单任务 3–5 拍体量的落地工具是**「4 行微型声纹卡」**：

### 5.1 动笔前先填「4 行声纹卡」（写在构思草稿里，不进 JS）

```yaml
actor_voice_brief:
  职业与处境压力: "牧场管事，刚把亲弟弟逼进狼沟又谎报死讯骗高悬赏，心虚且急着甩锅"
  节奏与句型: "偏急、爱带辩解和条件句（'不假，可……' / '先说好，……'），绝不说冷幽默警句"
  词汇域与禁忌: "常用【伙计/牲口/赔款/公账/活路】；绝不说【契约精神/本质上/后者/座次】"
  回避禁区与闪避: "绝口不提靴子主人是谁；被追问时立刻把话题拽回悬赏金和天黑封沟"
```

对照同批另一位角色（王庭书记官伊瑟）：

```yaml
actor_voice_brief:
  职业与处境压力: "干了二十年卷宗的王庭书记官，替王后藏着十七年私生子秘密，习惯用程序压住情绪"
  节奏与句型: "略长、偏慢、带文书式的补充限定（'按例……只是……'），话到要害处才突然放短"
  词汇域与禁忌: "常用【卷宗/具名/核对/宣誓/旁听席】；绝不用粗话，也不把情绪直白喊出口"
  回避禁区与闪避: "绝不主动提'孩子'或'父亲'，只说'未成年证人'和'空着的那一栏'"
```

看差异立竿见影：**决定声口差异的首先是「节奏（快急 vs 慢绕）」与「回避禁区（捂着什么不敢说）」，其次才是词汇，最后才是口癖。** `cpuchip/working-with-ai` 特别警示：**不要用“哎呀/俺/嗯哼”这种廉价口音当人设（Accent is a costume, not a character）**。

### 5.2 四条对话与潜台词硬检查

1. **遮名盲测（Strip-the-Tags Test，来自 `cpuchip` & `renwei`）**：把同一批 4–6 篇任务里所有 NPC 台词抽出来、去掉人名与职业，排在一起读。如果每句都是“短判断 + 句号 + 俏皮反转”，直接退回重写。
2. **主客节奏错位**：同一拍里，NPC 说话如果干脆偏短，玩家的 2–3 个选项里至少要有 1 个是带转折/试探/讨价还价的完整中文口语句；绝不允许“NPC 碎句 + 3 个选项全碎句”。
3. **每篇至少一句“不完美人话”（来自 `NousResearch/autonovel` #11）**：真人说话会打断、改口、说半句留白、先敷衍再松口、答非所问去怼另一件小事（如 `renwei` 范例：不写“我很生气因为你骗了我”，写“你昨天说你在加班”）。
4. **对白在做事，不在念说明书（来自 `human-writing/fiction.md`）**：每句台词必须承担一个现场动作——**试探、遮掩、开价、拖延、甩锅、威胁、保面子、套话**。两个角色都知道的背景绝不为了玩家复述一遍。

---

## 六、专题 5：日轻 / 奇幻 RPG 中文叙事的沉浸感技巧

结合 `ximen-aimazi`（`style-niche.md`、`style-fantasy.md`、`anti-ai-writing.md`）、`oh-story-claudecode`、`human-writing/fiction.md` 与我们已有的 [03_isekai_lightnovel_corpus.md](03_isekai_lightnovel_corpus.md) / [04_real_rpg_quest_transcripts.md](04_real_rpg_quest_transcripts.md)，要在中文里写出**既有西幻/日轻冒险的鲜活呼吸、又有成熟利害与冷幽默**的 RPG 文本，需抓住五条实操技法：

1. **彻底清除「英语冷硬剧本翻译腔」**
   - 典型病句：`"字是我刻的。舱口那边的我。"`（英语后置同位语碎切）、`"您二位都说对方是译员。卫兵。"`（舞台剧单字呼喊 `Guards.`）、`"那双靴子放下，家属还没来认。"`（宾语前置生硬祈使）。
   - 中文解法：**顺着汉语意合流水走**——把“卫兵。”改成“来人，把这两位一并请出去。”；把“舱口那边的我。”融进复句“不过那是舱口那边的我，她那会儿还不知道船已经被扣了。”
2. **设定靠「吃亏/破绽」带出，绝不靠旁白科普**
   - `human-writing/fiction.md`：“先让读者看见一条规则改变了谁的行动、谁吃亏了，再补名字和来历。”例如《王后的证人》里招魂蜡的规则（只能复述死者听见的最后一句话），如果由书记官一边掏蜡一边顺嘴交代风险，而不是在手札里像百科词条一样下定义，代入感会高一截。
3. **用「职业偏见 + 生活化喻体」取代抽象词与套路比喻**
   - `renwei/patterns.md`：“喻体从视角人物的生活经验里来：厨子想到火候，会计想到对账，老水手想到吃水线。”
   - `ximen-aimazi` 补充了一个极隐蔽的实测陷阱：**气味描写要限量**（StoryScope 实测 AI 语料里嗅觉意象高达 82%，人类仅 57%——别每篇都“空气里弥漫着铁锈和潮气”），多用**重量、磨损、温度、声音停顿、账目差额**。
4. **日轻式「轻快反差」与「成熟冒险」的正确融合点**
   - 吸取 Round Q1 教训：**绝不靠萌宠撒娇、食物砸脸、大家一起鼓掌来制造轻快**。
   - 借鉴 `ximen-aimazi`（`style-niche.md` 轻小说/沙雕风边界）与成熟奇幻 RPG（如《猎魔人》《极乐迪斯科》《葬送的芙莉莲》）：**喜剧和烟火气来自“认真的职业执念 + 荒唐的现实处境 + 信息差吐槽”**。比如守城兵更关心今晚断炭谁来顶夜班、走私船医记仇船东让自己排最后顺位、老书记官嫌活人改口供太费墨水——**把幽默藏在日常算计里，而不是靠每句甩冷笑话包袱**。
5. **情绪四模式精准映射到本游戏 6 个字段**
   - `clueFlavorZh`（物证）：纯观察 + 反常细节（触感/磨损/缺口/墨迹干湿），**零结论**。
   - `beat.text`（NPC 台词）：口语化交锋，含自然逗号呼吸、停顿、敷衍或条件；允许一个词直陈情绪（“我早受够这差事了”），不强塞“嘴角一抽/瞳孔一缩”。
   - `choices[].text`（玩家按钮）：多样化口吻（质疑、借势、退一步算账、硬顶、拿物证拍桌），不统一写成短命令。
   - `journalZh`（手札）：第一人称“已知事实 + 眼下疑点/打算”的**意合流水句**（1–2 句，逗号连贯，不写军报碎句，也不写玩家没见过的答案）。
   - `reactionZh`（结局当面反应）：当事人听到/看到结果的第一句活人反应（可无奈、可咬牙、可急着撇清、可松口气），**严禁全员冷面金句或全员感叹号啦啦队**。
   - `ending.text`（结局余波）：落在**世界或人物付出的具体后果**上，写完就停，绝不做人生升华或哲理收尾。

---

## 七、可直接落地的 `SEED_QUEST_AUTHORING_SKILL.md` v3.1 升级改造矩阵

> 以下为针对 [SEED_QUEST_AUTHORING_SKILL.md](../SEED_QUEST_AUTHORING_SKILL.md) 及校验工具链的**可操作升级清单**（本次调研不改动任何现有文件，供下一轮定稿直接采纳）。

### 7.1 规范与流程改造（5 项高杠杆动作）

| 优先级 | 改造位置 | 当前 v3.0 问题 | v3.1 具体改法（借自开源仓库） |
| :---: | :--- | :--- | :--- |
| **P0** | Skill 正文 + 第 71–155 行三段可执行样例 | 规范正文与 `guest_list` / `salt_convoy` / `storm_pilot` 范例本身全为句号碎切电报体，形成极强 few-shot 吸力。 | **立刻重写 Skill 范例与正文节奏**：把三段范例的对白、手札、按钮、结局改回自然逗号流水句 + 差异化人物声口（目标均句长 15–22 字、逗号句 60%+），让样例本身成为最高质量的风格锚点（`renwei` 原则 1：样本胜过形容词）。 |
| **P0** | “标题与声口” 语域表 | `NPC 台词通常 14–48 字` 压得略紧，且缺少“反电报体 / 反金句病”规则，导致 GPT 把台词切碎成 7 字三连拍。 | 将 NPC 台词常态调宽至 **`16–65 字`**（上限仍 95 字，保留极简特殊拍 8–15 字）；新增**「自然中文呼吸铁律」**：① 叙述与台词默认用逗号承接完整气口，句号留给落定一件事或情绪陡停；② 禁止连发 3 个无逗号短句（`period-stutter`）；③ 禁止每轮都以冷幽默格言/金句收尾（`Cut quotables`）。 |
| **P0** | 新增「三对照风格锚点」小节 | 只有口头禁令，作者看不到“童话反例 vs 电报体反例 vs 目标自然奇幻正例”的落差。 | 借 `renwei-style` / `ximen-aimazi` 文风 F 的**对比学习法**，在 Skill 中放 **3 组同场景三列对照**（Q1 低幼童话 ❌ / v3.0 碎句电报体 ❌ / v3.1 自然奇幻人味 ✅），一眼钉死目标区间。 |
| **P1** | 新增「两阶段写作 & 写改分离 SOP」 | 当前流程未区分构思、起草、去 AI 味编辑，也未引入角色声纹卡与模型分工。 | 拆成 4 步轻流水线：**① 架构卡**（三句话风险 + 标题 + **4 行角色声纹卡**）→ **② 正向起草**（只带架构卡与正样本，**不带长篇禁词表**，推荐由自然中文语感强的模型如 Gemini 承接或严格按样本起草）→ **③ 脚本硬门禁 + 节奏软体检** → **④ 独立 Voice / De-AI 编辑 Pass**（先引原文列病灶，再最小原地改；必做**遮名盲测**）。 |
| **P1** | 校验脚本扩展（`check-copy-and-ip.mjs` 或 `QuestVoice.js` 软告警） | 目前只拦 Q1 低幼词、长度上下限与结构合法性，**对电报体完全失明**（`pack12` 均长 9.82 字竟然一路绿灯）。 | 借 `oh-story`、`renwei`、`human-writing` 增设 4 条**非阻断/复核级 (`advisory / review_required`) 节奏体检指标**（按单包汇总统计，防误杀单个短拍）：<br>1. `meanSentLen < 13`（均句长过碎告警，自然区 15–22 字）<br>2. `commaSentRatio < 0.45`（缺中文逗号流水句告警，自然区 55%–75%）<br>3. `tinySentRatio(≤10字) > 0.42`（碎短句过密告警）<br>4. `periodStutter`（单条台词/手札内出现 ≥3 个连续无逗号且均 ≤10 字的句号分句）+ `sentenceCV < 0.38`（句长节拍器化告警）。 |

### 7.2 附：可直接放入 v3.1 Skill 的「三态对比学习锚点」（示范）

> 用于替代抽象的“请写得自然生动、不要太幼稚也不要太僵硬”：

| 维度 | ❌ Round Q1 病态（低幼童话 / 啰嗦说明） | ❌ v3.0 病态（GPT 电报体 / 冷面金句病） | ✅ v3.1 目标态（成熟奇幻 + 自然中文呼吸 + 角色声口） |
| :--- | :--- | :--- | :--- |
| **NPC 开场台词**（缉私官发现异常船舱） | `嘘！快来看呀，这艘大船明明说自己是空的，可船底却藏着好大一捆刚割的麦秆，还有一只小螃蟹抱着麦穗不撒手呢，真让人摸不着头脑！` | `船长说他从内陆来的。我查了地图。最近的河离那片麦田有九十里。` | `船长一口咬定这船是从内陆开过来的，可我刚核过海图，离那片麦田最近的河道也隔着九十里旱地——你倒说说，他是怎么把整船麦秆划进港的？` |
| **玩家选项**（面对书记官的招魂蜡疑点） | `哇，好神奇的蜡块，快拿出来让我仔细瞧瞧有没有藏着什么秘密吧！` | `我想看看你用的招魂蜡。` / `把蜡和原话都呈上去。` / `我签传唤令。父名这一栏，你填。` | `既然口供是招魂蜡录的，把蜡块拿来给我验一验` / `传唤令我可以签，不过生父那一栏得你自己落笔` / `这趟浑水我不蹚，只把原蜡原话递给法官` |
| **手札记录**（发现牧人求救信） | `呀，原来牧场大叔偷偷把弟弟的求救信塞进靴子里啦，大家赶紧一起去把可怜的小牧人救出来吧！` | `牧人还活着。布伦把求救信压在靴底，催我先去猎狼。` | `那牧人其实还活着，布伦明知求救信压在靴底，却故意隐下不提，只一个劲儿催我先去猎狼。` |

---

## 八、引用仓库总索引（全部实测核验可访问）

1. `zenstory-ai/oh-story-claudecode` — https://github.com/zenstory-ai/oh-story-claudecode
2. `ximencuisu/ximen-aimazi` — https://github.com/ximencuisu/ximen-aimazi
3. `MAXCUK/renwei` — https://github.com/MAXCUK/renwei
4. `KKKKhazix/human-writing` — https://github.com/KKKKhazix/human-writing
5. `lingfengQAQ/webnovel-writer` — https://github.com/lingfengQAQ/webnovel-writer
6. `PenglongHuang/chinese-novelist-skill` — https://github.com/PenglongHuang/chinese-novelist-skill
7. `voocel/ainovel-cli` — https://github.com/voocel/ainovel-cli
8. `EthanYoQ/Pagekin` — https://github.com/EthanYoQ/Pagekin
9. `KKKenChow/ai-novel-writer` — https://github.com/KKKenChow/ai-novel-writer
10. `op7418/Humanizer-zh` — https://github.com/op7418/Humanizer-zh
11. `blader/humanizer` — https://github.com/blader/humanizer
12. `taxueseek/plainspoken-writing` — https://github.com/taxueseek/plainspoken-writing
13. `meikis/remove-ai-flavor-writing-skill` (上游 `B1lli/remove-ai-flavor-writing-skill`) — https://github.com/meikis/remove-ai-flavor-writing-skill
14. `MrGeDiao/shuorenhua` — https://github.com/MrGeDiao/shuorenhua
15. `hardikpandya/stop-slop` — https://github.com/hardikpandya/stop-slop
16. `NousResearch/autonovel` — https://github.com/NousResearch/autonovel
17. `haowjy/creative-writing-skills` (配套 `haowjy/meridian-cli`) — https://github.com/haowjy/creative-writing-skills
18. `forsonny/Claude-Code-Novel-Writer` — https://github.com/forsonny/Claude-Code-Novel-Writer
19. `cpuchip/working-with-ai` (`skills/character-voice/SKILL.md`) — https://github.com/cpuchip/working-with-ai
20. `sam-paech/antislop-sampler` / `sam-paech/slop-forensics` — https://github.com/sam-paech/antislop-sampler
