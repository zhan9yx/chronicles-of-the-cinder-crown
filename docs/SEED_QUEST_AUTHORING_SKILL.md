# 烬冠之门 · 种子任务创作、选稿与拆解验收 v4.0

面向 Session 3 的短篇编剧、审稿编辑、关卡拆解作者与验收人。动笔前请按所处阶段精准加载规范，**不要把阶段 A 的文学创作与阶段 B 的程序入包混为一谈**：
- **阶段 A（纯短篇小说创作与择优录取）必读**：[短篇小说创作与选稿 Skill](SHORT_STORY_CRAFT_SKILL.md)（独立管好故事骨架、因果清晰度、人物声口与选稿红线）。
- **通用设定与地方档案**先查 [分层注册库与工作流](world_bible/REGISTRY_AND_SESSION3.md) 和 [加载索引](world_bible/INDEX.md)，故事用到四城一港时再加 [地方背景](world_bible/00_CORE_WORLD_LORE.md)、对应地区及 [角色认知边界](world_bible/07_factions_and_epistemic_boundaries.md)。不可让路人代替作者背设定。
- **风格与文笔参考**：[异世界轻小说语料](narrative_reference/03_isekai_lightnovel_corpus.md)、[真实 RPG 官中实录](narrative_reference/04_real_rpg_quest_transcripts.md)、[Q1 病理复盘](narrative_reference/05_round_q1_tone_postmortem.md)、[GitHub 开源写小说 Skill 对标](narrative_reference/06_github_novel_writing_skills_benchmark.md)、[RPG 中文对白节奏诊所](narrative_reference/07_rpg_dialogue_and_anti_ai_prose_craft.md)、[官方与开源短篇小说 Skill 与选稿标准调研](narrative_reference/08_official_and_opensource_fiction_skills_synthesis.md)。
- **历史补充**：[物证与因果](narrative_reference/01_western_crpg_quest_corpus.md)、[世界事件](narrative_reference/02_mmorpg_isekai_quest_corpus.md)。

出现口径分歧时，一律以本页、[短篇小说创作 Skill](SHORT_STORY_CRAFT_SKILL.md) 与当前校验器为准。所有参考语料只学结构、节奏与人物塑造，严禁把外部作品的角色名、专有名词、原句或标题带入游戏。

---

## 交稿流程：纯短篇小说创作 → 择优录取门禁 → 任务拆解与入包

**源头小说写不好，再完美的任务工作流也毫无意义。** 本项目实行严格的三段式解耦管线，只有经编辑正式录用的优质短篇小说，才允许投入阶段 B 的任务工程化：

1. **阶段 A · 纯短篇小说创作（详见 [SHORT_STORY_CRAFT_SKILL.md](SHORT_STORY_CRAFT_SKILL.md)）**：
   - 编剧在既定奇幻世界观下**专心写一篇独立成立、因果清澈、人物鲜活的短篇小说**，彻底忘掉 `StoryBuilder`、JSON 字段、拍数公式、奖励表与引擎触发器，绝不拿几百字设定测试样例冒充小说。
   - 写前先用 `npm run eng:world -- --find <词>` 查清关键名物；设定编辑先补齐缺失生物、栖地、物性与来源并跑 `npm run eng:world`。编剧只写纯中文故事正文，存 `docs/quest_stories/<主题>/<故事名>.md`，编辑另交同名旁单（标杆示例见 [晾盐人的工钱.md](quest_stories/海岸/晾盐人的工钱.md) 与 [晾盐人的工钱.world.json](quest_stories/海岸/晾盐人的工钱.world.json)），跑 `npm run eng:world -- --stories` 校验词条、无分号与体量档位。
   - **微型事件** 适合一桩眼前难题。**短任务** 至少 1,800 / 900 字、2 场（短篇主力推荐 2,400–3,800 字、3–4 场）。**中型支线** 至少 4,500 / 2,400 字、4 场。**长篇任务** 至少 10,000 / 5,200 字、7 场。场景须有实质局势变化，单线不可拼接互斥结局。完整判据见 [四档说明](world_bible/REGISTRY_AND_SESSION3.md)。
2. **核心闸门 · 独立编辑选稿门禁（择优录取，未过审绝不拆解！）**：
   - 小说完稿后必须由独立审稿编辑按 [SHORT_STORY_CRAFT_SKILL.md §五](SHORT_STORY_CRAFT_SKILL.md) 逐项评审：先查 **6 条一票否决淘汰红线（R1 不知所云/谜语人、R2 人物工具化、R3 机械电报体/重度 AI 腔、R4 低幼童话/说教结尾、R5 设定夹具冒充小说、R6 假分岔）**，再按 **6 维评分表（因果、人物、冲突、文笔、世界、分支）** 打分。
   - **唯有零红线且总分 ≥ 24/30（每维 ≥ 4）的稿件才准予录用进入阶段 B**；不达标者退回大修或直接淘汰归档，绝不把烂故事硬塞进拆解与资产管线。
3. **阶段 B · 结构化拆解与入包（仅面向已录用定稿：`docs/quest_scripts/` 可选拆解单 → `src/content/quest_packs/seed_*_packNN.js`）**：
   - 由结构化作者将**已通过选稿门禁的小说**忠实拆解为可执行的 `beats`、`combatBeat`、`seriesSpec`、`timeLimitSpec`、`discoverySpec`、`customAssetRequests` 与奖励绑定；需要逐拍抽查时可先经 [拆解单模板](SEED_QUEST_SCRIPT_TEMPLATE.md) 并跑 `npm run eng:quest-scripts`。
   - 拆解时**完整保留获批小说中写活的人物声口、因果脉络与自然标点**（逗号、顿号、破折号、零分号），若某句因 HUD/按钮长度上限必须精简，须标回原句由作者收束，禁止机械剁成电报体或删掉关键因果钩子。
   - 回填旁单 `questIds`，每章 story 的 `worldRefs` 用卡片 ID 直接引用关键名物。入包后跑完 `npm run eng:world`、`npm run eng:quests`、`npm run eng:quest-assets` 与 `node --test tests/world-registry.test.js tests/seed-quest*.test.js`。

拆解单与入包对照见 [猎杀裂颚狼原稿](quest_scripts/examples/splitjaw_contract.story.md)、[第十二包](../src/content/quest_packs/seed_v3_exemplars_pack12.js) 与 [交接及追踪规范](SEED_QUEST_PIPELINE_AND_TRACKING.md)。下文第一节概括阶段 A 与阶段 B 的衔接口径（阶段 A 完整创作工艺与审稿单见 [SHORT_STORY_CRAFT_SKILL.md](SHORT_STORY_CRAFT_SKILL.md)），第二至五节为阶段 B 拆解、程序接口、三份可执行示例与出厂验收规范。

## 一、阶段 A 创作衔接与批次配比（先立活人与清因果，写改硬分离）

阶段 A 编剧必须完整执行 [SHORT_STORY_CRAFT_SKILL.md](SHORT_STORY_CRAFT_SKILL.md) 的写改硬分离流程（先立清晰因果与 4 行声纹卡起草正文，完稿后再独立审稿与去味），切勿在起草时把长篇禁词表或引擎接口塞满脑子：

1. **阶段 A 起草底线**：开篇 300 字交代清人、地、眼前急事与现实利害（绝不装谜语人）；场与场之间靠“因此 / 但是”严密咬合，中段必有试探、验明或局势翻盘，末尾由人物逻辑自然分出至少两条代价对称的结局。
2. **选稿与遮名盲测**：独立审稿编辑除核对 R1–R6 红线与六维评分外，必须做**遮名盲测**——把所有 NPC 台词抽出来抹掉人名横着读，分不出身份声口就原地退修；同时严防 **Q1 式低龄童话**、**GPT 式电报碎句** 与 **伪极简谜语人** 三类偏差。
3. **阶段 B 拆解保真**：进入阶段 B 时，不许把小说里已写透的因果删成晦涩谜面，也不许为了凑齐固定拍数而凭空注水；每批入包再核对下方的题材与分级配比。

### 题材与分量配比

每批约四分之三写危险、调查、政治、谋生或牺牲，约四分之一可带干涩机锋或性格反差喜剧。以二十篇为例，可安排五篇魔物或深井危机、四篇行会与宫廷暗斗、三篇遗迹探险、三篇边境抉择、五篇职业与商路摩擦。每批都必须包含**可触发真实战斗的威胁、恶意或背叛、不可兼得的利益冲突**。同一批最多一条靠声学机关破局。喜剧必须长在职业立场、执念与信息差上，拿掉夸张动作后依然好笑才算数。允许当事人不领情、不道谢。

- **地方事件** `emergent_local` 落脚在道路、粮价、治安与生计，小事也有真实代价。
- **罕见支线** `rare_chain` 要有可查证的异状与第二层动机，它标的是稀有度，不等同于多任务系列。
- **世界预兆** `mythic_omen` 让不同地点或两代人共同撞上同一条反常规律，用迁徙、封路、遗址或失踪队伍撑起体量。
- **独特剧情** `unique_scenario` 需要难以替代的发现、隐秘触发资格与真实损失，触发行为本身要能说通为什么对方肯为你开门。绝不向玩家泄露幸运、抽取、概率、分配或未发现篇章。

大陆主体语体以西幻港口、王庭、矿区、公会与远征队的真实口吻为准。只有明确交待来历的远东旅客或东方飞地，才可标注 `setting:'eastern_traveler'` 或 `'eastern_enclave'`，且仅限该角色或飞地本身，不能把整支队伍带成武侠客栈腔。

---

## 二、中文节奏、标点与声口（核心反电报体规范）

中文是**意合流水语言**，真人说话和优秀汉化 RPG 靠逗号接气、靠短句定音、靠顿号列举，而不是每隔五六个字硬剁一个句号。

### 1. 标点与呼吸硬规则
- **少用或不用分号 `；`**：NPC 口语对白里**禁用分号 `；`**，手札、线索和结局正文也尽量不用分号。并列名词或短语用**顿号 `、`**，顺承、转折和因果用**逗号 `，`** 或干脆自然另起一句。
- **严防句号碎切（电报体）**：不要写成“主谓宾。主谓宾。主谓宾。”的硬汉电报卡片。一段 30–50 字的台词或手札里，不要连续塞进三个以上不足 10 字的句号短句；整包文本的句号与逗号之比宜落在 **`0.6–1.3 : 1`**，平均句长约 **15–22 字**，含逗号的流水句占比保持在 **55%–75%**。
- **长短句交错，允许普通的话普通地结束**：需要卡停顿、冷笑或亮底牌时，用一句干净短句收尾极有力量；但在陈述背景、讨价还价或解释来龙去脉时，自然连成通顺的逗号流水句，不要每句话都憋着当电影截图金句。
- **放回自然白话连接词与口语停顿**：按角色身份自然使用“可、倒、偏偏、八成、省得、干脆、要是、横竖、好歹”等口语枢纽，必要时用 `？`、`……`、`——` 表达迟疑与打断，叹号 `！` 留给真正急迫的场合，绝不连打双叹号。
- **选项按钮也要像活人插话**：不要把全部按钮做成千篇一律的“动作。我来某某。”两截句，混合直问、摊牌、压价、简短动作和带条件的试探。

### 2. 三态对照锚点（写前校准）

| 偏差类型 | 反面样例 ❌ | 自然奇幻中文 ✅ |
| --- | --- | --- |
| 童话幼稚腔（Q1 病） | 林子里的灰喜鹊刚抢走了它的黄铜锁匙，小家伙觉得自己没扣好衣裳，羞得直往石头缝钻呢！ | 灰喜鹊叼走了锁匙，这头寄居箱怪一急就缩进了岩缝，谁靠前它拿钳子就夹谁。 |
| 句号碎切电报体（v3.0 病） | 船长说他从内陆来的。我查了地图。最近的河离那片麦田有九十里。 | 船长一口咬定这船是从内陆开过来的，可我翻过海图，离那片麦田最近的一条河也隔着九十里地。 |
| 碎切结局 + 分号（避坑） | 狼死了。我们抬回了牧人；另两个人只找到了一个。布伦付了三份赔偿。 | 裂颚狼伏诛了，我们把断腿的牧人抬回谷口，另外两个先下去的伙计只找回一个。回到牧场后，布伦没再辩解，照单付了三份抚恤。 |

### 3. 标题规范

标题首选 **4–8 字**（门禁 4–12 字），允许自然使用“的”。隔三天再看，玩家应当还能想起人物、事件、地标或风险里的至少两项。

| 写法 | 本作示范 | 校验要点 |
| --- | --- | --- |
| 动宾直叙 | 猎杀裂颚狼、撤离北隘口、查扣白隼号 | 行动与对象干脆清楚 |
| 地标、实体、委托 | 白桦林的水权、无名石匠、旧渡口的买主 | 带出地缘或行当 |
| 熟语双关 | 先斩后奏、借刀杀人 | 剧情能稳稳兑现字面与暗义 |
| 悬案与戏剧 | 王后的证人、截获军邮、第二张拘票 | 直指利害，留出动机悬念 |
| 冷面反差 | 军官的晚餐、温泉旅店 | 演完才品出那一点冷幽默 |

❌ 禁止堆砌“永恒/宿命/深渊/幽邃”式空洞定语，禁止为了硬避“的”把半句话截成怪谜面，禁止用器物反常动作（变方、慢半拍、长腿、闹脾气）当全篇卖点。也禁止物件撒娇、魔物害羞、食物弹进嘴里破案或人人鼓掌的合家欢收场——异族与魔物同样有领地、契约、食性与底线。

### 4. 四语域与字数区间

| 语域 | 门禁与写法 |
| --- | --- |
| NPC 台词 | 门禁 12–95 字，常态 **18–55 字**。每轮只推进一件事，先开价、试探、推脱或求助，把隐情留到玩家追问。短句与逗号流水自然交替，**禁用分号 `；`**。 |
| 玩家按钮 | 门禁 4–34 字，常态 **7–24 字**。每拍 2–3 个选项，直接说出口或亮出当下行动，可省“我”，允许质疑、拒单和讨价还价，关键分岔至少通往两个不同去向。 |
| HUD 目标 | `objectiveZh` 4–22 字，动词加明确目标或地点。 |
| 手札记录 | `journalZh` 12–160 字，常态 **22–65 字**，写清已知事实与下一步动向，不提前剧透玩家尚未见过的谜底，少用或不用分号 `；`，并列项用顿号 `、`。 |
| 物证与奖励 | `clueFlavorZh` 可传 `null`，不必每拍硬塞道具；有则 8–120 字，写触感、磨损、气味或温度。奖励目录 `flavorZh` 8–120 字，须与获得方式兼容。 |
| 结局收束 | `reactionZh` 8–120 字，先给当事人当下的一句真实反应，再在结局正文里交代后续余波。人物可以撒谎，手札要分清猜测与实情。 |

`failTo` 必须指向不同节点，可以表现为失去资格、当场涨价、遭到伏击、被迫撤离或丢失关键物证。失败后果必须能从前面的线索推出来，绝不靠巧合摔跤反拿更好的奖励。参考样本见 [样章六篇](../src/content/quest_packs/seed_v3_exemplars_pack12.js) 与 [首发四篇](../src/content/quest_packs/seed_unique_scenarios_pack01.js)。

---

## 三、编写接口与世界条件

在 `src/content/quest_packs/seed_<主题>_packNN.js` 默认导出纯数据包，统一写 `version:1,voiceVersion:3`，每条 `story` 也显式标注 `voiceVersion:3`（或 `schemaVersion>=3` 启用严审，旧 Q1 保留 v2 兼容读取）。只使用 [StoryBuilder](../src/domain/quests/seed/StoryBuilder.js) 与 [Schema](../src/domain/quests/seed/SeedQuestSchema.js) 支持的字段。ID 符合 `^[a-z][a-z0-9_]{0,95}$`，包和任务 ID 全局唯一，节点 ID 在各自任务内唯一，`expired` 为保留名。Vite 会自动收录，Node 门禁逐文件加载。

- `actor(id,name,role,traits,anchor,entry,assetId?,schedule?)`：`entry` 指向该角色首段对白，锚点须与场景一致，`schedule` 留空表示全天在场。
- `scene(id,anchor,assetId,placement?,packId?,kind?)`：使用真实包与条目，`placement` 取 `dry`、`quay` 或 `slope`，`kind` 取 `clue`、`prop` 或 `encounter`，默认道具包为 `pack_c2_relics_artifacts_curios`，附加 props 的 `x`、`z` 各在 ±36 米内。
- `beat(id,kind,scene,speaker,objectiveZh,journalZh,clueFlavorZh,text,choices,requires?)`：第一拍为入口，类型可选 `dialogue`、`investigation`、`discovery`、`craft`、`stealth`、`escort`、`choice`，`requires` 可选 `lowTide`、`privateWorld`、`night`。非地方任务至少包含三个非结局节点、一次实际行动、一个分支与两个结局，禁止死循环和孤立节点。
- `combatBeat(id,scene,objectiveZh,journalZh,{archetype,nameZh,victoryTo,defeatTo},requires?)`：无对白战斗节点，专用场景放一个 `encounter` 作预览并在锚点附近切入原生战术回合，可选 `dire_wolf`、`goblin_iron_raider`、`false_seal_pikeman`。胜负必须分流，撤退按失利结算，潜入、威吓或谈判放在前一拍，普通场景里的 `encounter` 只作摆景。
- 选项格式为 `[id,text,to]` 或 `[id,text,to,{type,key,value},failTo]`。技能可选 `perception`、`persuasion`、`stealth`、`nature`、`intimidation`、`deception`、`insight`、`arcana`、`might`，物品可选 `chisel`、`lockpick`、`torch`、`rope`、`antidote`、`silver_oil`、`guild_seal`、`rations`、`salt_shell`，其余从设定卡 checkKey 加载，核实可取得再启用，无需手写方括号。检定按实际加值或持有件数比对 `value`（范围 0–100，物品为正整数且不消耗），且必须保留无物品路线。
- `ending(id,reactionZh,text,rewardId,factionId,delta,priceDelta?,spawnFollowupHook?)`：从 [奖励目录](../src/domain/quests/seed/SeedRewards.js) 选真实 ID，按路线代价拉开奖励梯度，允许低阶补给。声望变动 ±20，价格变动 ±0.25，结局自动写入 `任务ID_结局ID`，独特剧情与世界预兆每世界只完成一次。

### 世界条件速查

`probability` 为世界分配率（0–1，默认 1），`exclusiveGroup` 同组只保留其一。`trigger` 中 `minHiddenLuck` 为 0–1，`luckWeightCurve` 填 `base`、`gain`、`exponent`，每个绝对游戏整点区间最多抽取一次。`repeatable:true` 须配至少 1 小时的 `cooldownHours`（默认上限 365 次），不得用于系列任务或世界稀缺剧情。

- **区域与锚点**：`regions` 用 `hub_grand_freeport`、`capital_morningstar_dawncrest`、`capital_emeraldbough_whitebirch`、`capital_copperanvil_ironvein`、`capital_ironthorn_frostgate`、`wilderness`。锚点用 `nearby`、`roadside`、`auction`、`breakwater`、`tidal_cave`、`private_trail`、`glade`，港口锚点仅限自由港，私人荒野用后两者。深井地表归自由港，进入地下会暂停新场景但限时照常计时。
- **天时与地貌**：`weather` 用 `storm`、`rain`、`snow`、`clear`、`fog`，`timeOfDay` 用 `dawn`、`day`、`dusk`、`night`，`biomes` 以 Schema 与实际地貌交集为准。同列表任选其一，不同列表同时满足。
- **行为与世界态**：`behavioralHooks` 须全部满足，已有 `fished_during_storm`、`tended_stag`、`read_auction_marks`（保留 24 游戏小时），`carried_item_tag` 需配 `itemTag`，新增行为须先确认生产者已接入。`worldStatePredicates` 每项为 `{key,op,value}`（`op` 取 `gte`、`lte`、`eq`），可读 `factionTension`、`monsterPopulation`、`tradeShortage`、`routeDisruption`、`migration`、`lowTide`、`tremor`。
- **阵营**：`kingdom_greyharbor_south`、`concord_emerald_bough`、`commonwealth_copperanvil`、`kingdom_morningstar`、`marches_ironthorn`，正文绝不暴露内部数值。

---

## 四、三种任务形态与可执行样例

以下三个代码块用于单测任务形态，发布时仍须补齐自由稿、旁单与 worldRefs。三段各自是可直接运行的完整模块，由引擎测试直接导入校验。实际创作时请另起人物与冲突，勿照搬样例剧情。

### 1. 独立任务（Standalone）

省略 `topology` 时默认为独立任务，单篇内可设多个阶段。非系列关系的远期余波，可用 `trigger.afterHook` 等待前一篇任务写下的钩子键。

```js
import {actor,beat,ending,ledger,scene,story} from '../../domain/quests/seed/StoryBuilder.js';
const court='kingdom_morningstar';
const q=story({
  id:'guest_list',voiceVersion:3,title:'使节名单',tier:'emergent_local',
  trigger:{regions:['capital_morningstar_dawncrest']},
  cast:[actor('clerk','达伦','使馆门吏','核对印鉴慢条斯理，却从不替任何人补签。','nearby','pass')],
  scenes:[scene('door','nearby',ledger)],
  beats:[beat('pass','choice','door','clerk','设法进入使馆',
    '使节名册上有人冒用了我的名字，门吏按规矩只肯放一个人进去。',null,
    '真不巧，您来晚了半步，另一位“您”半个钟头前就已经签过字进去了。',[
      ['bluff','那是我提前打发进去的译员，你还要在门口耽误多久？','inside',{type:'skill',key:'deception',value:3},'barred'],
      ['wait','把名册摊在桌上，我就在这儿等他自己走出来。','waited']])],
  endings:[
    ending('inside','既如此您请便，不过进门前最好先对好口供，免得连自己是哪国人都答不上来。',
      '我借着名义混进了使馆，等赶到正厅时，那个冒名顶替的家伙早已从侧门溜走。','rew_rel_t3_ember_surface_signet',court,1),
    ending('barred','巧了，刚才进去那位也说后头来的是译员——卫兵，请这位客人出去。',
      '门吏当场扣下了我的通关证件，使馆此后整整一旬都没再给我发过拜帖。','rew_lif_t0_stone_hearth_sourdough',court,-3),
    ending('waited','说曹操曹操就到，他正往门廊这边走呢，您要我先喊哪一位的名字？',
      '我们在门廊截住了冒名者，一番盘问后，他只得交出一张领事亲笔签发的密邀。','rew_ttl_t1_court_witness',court,2)]});
export default {id:'embassy_example',version:1,voiceVersion:3,quests:[q]};
```

### 2. 跨任务系列（Multi-Quest Series）

配置 `seriesSpec` 会自动推断 `topology:'series'`。同系列内 `seriesId`、`seriesTitleZh`、`totalChapters` 须保持一致，至少两章且从 1 递增。每条系列只设一个首章，后续章必须承接上一章（可按需叠加更早的祖先条件）：`prereqQuestIds` 全部满足，同一任务的 `prereqEndings` 任一满足，不同任务同时满足，`seriesSpec.afterHook` 指向前章实际发出的钩子，`minDelayHours` 从上一章结算时起算。

同一章的不同分支版本必须靠前章结局严格互斥，不可靠抽取顺序抢占，允许部分路线提前收尾。只有首章参与世界概率分配，后续章保持 `probability:1` 且不写 `exclusiveGroup` 与 `trigger.afterHook`，但仍可设置区域、天时等条件。完整双分支长线示范见《查扣白隼号》→《第二张拘票》/《麦田里的沉船》。

```js
import {actor,beat,ending,ledger,port,scene,story} from '../../domain/quests/seed/StoryBuilder.js';
const arc={seriesId:'salt_route',seriesTitleZh:'私盐商路',totalChapters:2};
const guild='kingdom_greyharbor_south';
const first=story({
  id:'salt_convoy',title:'失窃的盐车',tier:'emergent_local',voiceVersion:3,
  seriesSpec:{...arc,chapterIndex:1},trigger:{regions:[port]},
  cast:[actor('driver','伯恩','车夫','宁肯吃鞭子也不肯把同行姓名说出口。','nearby','road')],
  scenes:[scene('cart','nearby',ledger)],
  beats:[beat('road','choice','cart','driver','追查失窃的盐车',
    '运往北区的盐车半路失踪，车夫衣袋里藏着一份通往旧渡口的暗路单。',null,
    '你要是穿着这身行头往旧渡口凑，还没看见渡船，人家早把缆绳砍断了。',[
      ['tail','借我件旧外套，明晚我亲自去渡口蹲他们。','trail'],
      ['law','把路单交出来，这事直接报给港务厅查办。','report']])],
  endings:[
    ending('trail','外套拿去，记住千万别走石桥，桥头两班脚夫全是他们的人。',
      '我收下暗路单，与伯恩约好一天后在荒野旧渡口碰头。','rew_app_t2_whitebirch_dyed_shawl',guild,-1,0,'old_ferry'),
    ending('report','行，随你便，只求你在卷宗里别把我的名字写进证人栏。',
      '港务厅连夜封锁了旧渡口，走私线一时断了，伯恩也在次日丢了车行的活计。','rew_lif_t0_stone_hearth_sourdough',guild,1)]});
const second=story({
  id:'salt_ferry',title:'旧渡口的买主',tier:'emergent_local',voiceVersion:3,
  seriesSpec:{...arc,chapterIndex:2,minDelayHours:24,prereqQuestIds:['salt_convoy'],
    prereqEndings:[{questId:'salt_convoy',endingId:'trail'}],afterHook:'old_ferry'},
  trigger:{regions:['wilderness']},
  cast:[actor('buyer','芮娜','私盐贩子','一手交货一手烧单，从不留半张字据。','private_trail','bid')],
  scenes:[scene('shore','private_trail',ledger,'slope')],
  beats:[beat('bid','choice','shore','buyer','查明私盐的去向',
    '失窃的盐并没有流进黑市，而是正准备偷偷运进染疫封控的山村，盐商要我替收货人保密。',null,
    '我把盐卖给他们腌肉过冬，你们一道封村令贴在路口的时候，有谁想过里头的人吃什么？',[
      ['take','路单我收着，这批盐由我带进村子。','feed'],
      ['arrest','私盐全部扣下，你现在跟我回港务厅说清楚。','court']])],
  endings:[
    ending('feed','那我去叫船夫解缆，在踏上跳板之前，你还有工夫后悔。',
      '我把整车盐送进了疫村，出村后也在检疫哨里被足足隔离了十天。','rew_rel_t1_ferryman_oilskin_boots',guild,-2),
    ending('court','也好，等会儿见着港务法官的时候，劳驾替我带声好。',
      '提审时法官一眼认出货箱上的收货私印，当庭便以证据不足放走了芮娜。','rew_rel_t3_ember_surface_signet',guild,1)]});
export default {id:'salt_example',version:1,voiceVersion:3,quests:[first,second]};
```

### 3. 限时任务（Time-Sensitive）

`timeLimitSpec` 可挂在独立任务或系列任一章节上。任务被接取后即开始计时，开对话、休息、切入地下或读档均不重置倒计时。`durationHours` 为正数，`deadlineWindow` 可选 `dawn`（下一次 05:00，跳时同样生效）或 `storm_clears`（风暴中触发，首次观测到风暴停歇即到期），两者可单用或并用，先到为准，`urgencyLabelZh` 限 4–22 字。

必须填写 `expiredAftermath.journalZh`，可附加 `reactionZh`、`unlockFlag`、`priceDelta`、成对的 `factionId` 与 `factionRepDelta`，以及被后续消费的 `spawnFollowupHook`。超时不发奖励，自动撤场并写入手札，绝不卡死任务栏。若错过后会开启替代分支，须显式引用 `endingId:'expired'` 或该过期钩子，确保按时通关不会误触发。

```js
import {actor,beat,ending,ledger,port,scene,story} from '../../domain/quests/seed/StoryBuilder.js';
const harbor='kingdom_greyharbor_south';
const q=story({
  id:'storm_pilot',title:'风暴引航',tier:'emergent_local',voiceVersion:3,
  trigger:{regions:[port],weather:['storm']},
  timeLimitSpec:{durationHours:6,deadlineWindow:'storm_clears',urgencyLabelZh:'限期：风停前，至多六小时',
    expiredAftermath:{journalZh:'风势一收，潮水迅速退下，满载的货船终究搁浅在港外沙洲，码头停工三天，船员名单贴满了海关外墙。',
      factionId:harbor,factionRepDelta:-3,priceDelta:.1,unlockFlag:'ship_aground'}},
  cast:[actor('pilot','薇恩','领航员','嘴上嫌学徒碍事，真遇恶浪却从不肯让新人独自出海。','breakwater','pilot')],
  scenes:[scene('pier','breakwater',ledger,'quay')],
  beats:[beat('pilot','choice','pier','pilot','赶在风停前引船入港',
    '港外那艘满载货船只能趁风暴抬高的潮位抢过沙洲，领航员一个人顾不过来，正急着找帮手。',null,
    '风势一收水位就会塌下去，真拖到那会儿，我只好卷起裤脚走过去接他们了。',[
      ['light','我留在堤上打信号灯，叫他们先抛货减重。','light'],
      ['guide','别废话了，我跟你一起上领航艇。','pilotage']])],
  endings:[
    ending('light','瞧见没，头一箱香料已经顺着浪头漂过来了，保船总比保货要紧。',
      '货船靠抛弃半数货箱勉强越过沙洲脱险，港外一连几日都飘着挥之不去的肉桂味。','rew_rel_t1_ferryman_oilskin_boots',harbor,1,.04),
    ending('pilotage','抓稳舵柄记住这条暗槽，下回再刮这种南风，就该换你来领船了。',
      '我跟着薇恩冒浪抢渡沙洲，赶在落潮前把整艘货船平平安安带进了泊位。','rew_ttl_t1_harbor_seasoned_captain',harbor,3,-.04)]});
export default {id:'pilot_example',version:1,voiceVersion:3,quests:[q]};
```

---

## 五、出厂验收与中文节奏自检

1. **硬门禁**：先运行 `npm run eng:world`、`npm run eng:quest-scripts`，再运行 `npm run eng:quests` 校验全部任务包、系列拓扑、限时过期路径、奖励与真实 3D 模型，运行 `node --test tests/seed-quest*.test.js` 跑完旧档兼容、全结局、失败边、战术对战、跳时与跨区重载。严禁改动冻结契约与资产包。
2. **卫生与构建**：对新增或修改文件运行 `node scripts/engineering/check-copy-and-ip.mjs --strict <文件>`、`node scripts/engineering/check-astra-standards.mjs --strict <文件>` 及生产构建。
3. **人工文风与节奏通读（不可跳过）**：
   - 全篇对话零分号 `；`，手札与线索尽量零分号，并列自然使用顿号 `、`；
   - 核查没有电报体碎切（整包 `。:，` 不超过 1.5，无 30 字内连切三句号，无千篇一律的“动词。我来某某。”按钮）；
   - 核查遮名盲测下各 NPC 声口有区分、没有童话拟人或卡通闹剧、没有全员憋金句，且玩家选择确实让世界付出了可感知的代价。
