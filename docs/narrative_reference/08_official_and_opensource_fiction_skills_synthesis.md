# 官方与开源短篇小说写作 Skill、剧作法与选稿门禁综合调研（第八辑）
# Official & Open-Source Fiction Writing Skills, Short-Story Craft & Editorial Gate Synthesis

> **前置承接**：本辑建立在 [06 开源小说写手与去 AI 味基准（18 仓库）](06_github_novel_writing_skills_benchmark.md) 与 [07 RPG 对白韵律与中文工艺](07_rpg_dialogue_and_anti_ai_prose_craft.md) 之上，**不再重复**去 AI 味词表与逗号流水统计，而是直面一个更源头的问题：
>
> **就算没有 AI 腔、也没有电报体，为什么依然会写出“完全不知所云”的假故事？怎么把「写一篇真正好看的短篇小说」与「择优录取后再拆成任务」这两件事做扎实？**

---

## 一、反面解剖：旧版《晾盐人的工钱.md》为什么写得“完全不知所云”？

旧版 `docs/quest_stories/海岸/晾盐人的工钱.md`（仅 43 行、约 500 汉字）暴露了当前流程最致命的错位——**拿一份“世界观词条验收样例”冒充了短篇小说**。逐条复盘其六大结构性硬伤：

| # | 病灶名称 | 旧稿原文表现 | 为什么读者一看就觉得“不知所云” |
|---:|:---|:---|:---|
| 1 | **伪极简谜语人腔（Cryptic Riddle-Prose）** | 全文 43 行强行模仿海明威“冰山留白”，删光了前因后果与人物关系，却自以为含蓄高级。 | **留白不是省掉基本因果**。读者连“谁是谁的谁”“这袋盐到底干什么用”“为什么掺蟹壳会让袋子变轻反而惹来偷盐指控”都得自己脑补，注意力全耗在猜谜上，根本进不了戏。 |
| 2 | **零姓名、零血肉的代词工具人** | 全篇只有“老头”“我”“孩子”“他爹”“收货人”“他们”，没有一个人有名字、职业身份或鲜明性格。 | 缺乏具体的人，就没有共情锚点；老头一会儿克扣一文铜币像奸商，一会儿又随口坦白、哀叹二十户人家的工钱，行为毫无过渡。 |
| 3 | **致命因果断层与空降关键物件** | ① 孩子说“爹昨晚验完就被赶走了”，却没解释为何反被诬陷“偷了半袋盐”；② 结尾 1 突然空降抽屉里“他爹的欠条”和“按手印”，前文零铺垫；③ 结尾 2 刚送货上船，下一行突兀跳到“渡口赊粥小铺只收现钱、孩子攥蓝线”，彻底漏掉“货船过河复秤穿帮→拒付整船盐款→二十户领不到工钱→赊账崩盘”的中间环节。 | 短篇小说最忌**省略因果链的关键齿轮**。读者看到的不是含蓄，是逻辑跳帧。 |
| 4 | **测试夹具冒充故事（Fixture-as-Fiction）** | 整篇只为了触发 `salt_shell`（灰白六方盐晶壳）的“淡水洗去盐霜剩褐甲”词条，以及满足单测 `path < total` 的两段尾巴。 | 为了塞进设定而硬凑几句话，人物全都成了给设定书念台词的架子。 |
| 5 | **无中段升级、无博弈翻盘** | “秤盘”拿钱 → “验货”揭穿 → 一句话直接跳进两个 4 行结局。 | 既没有人物之间的试探、遮掩与摊牌，也没有面对收货商/盐工群体的现场冲突，读完毫无起伏。 |
| 6 | **世界背景悬浮，缺乏生活质感** | 写了“盐池”“渡口”“船铃”，但没有盐场连晴赶工的焦灼、没有潮汐与船期的逼迫感、没有盐工家庭对这笔工钱的真实依赖。 | 场景像空纸板舞台，无法让人相信这事真发生在灰帆港外的长湾盐滩上。 |

> **核心结论**：**源头小说写不好，后面的拆解、入包、配 3D 模型、过单测全都是在给烂剧本镀金。** 写任务剧情的第一步，必须彻底回归**“在既定奇幻世界里写一篇独立成立的精彩短篇小说”**，写完由独立编辑**择优录取**——不够格的稿子直接淘汰或退修，**绝不进入任务拆解流**。

---

## 二、官方 Skill 生态真相与可复用工程原则

针对“有没有官方的写小说 / 写剧情 Skill”的检索，我们核查了目前四大官方/准官方 Agent Skill 仓库：

| 来源仓库 | 官方定位与实际内容 | 有无原生小说/剧情 Skill？ | 我们能直接借用的核心方法论 |
| :--- | :--- | :---: | :--- |
| **[anthropics/skills](https://github.com/anthropics/skills)** | Anthropic 官方 Agent Skills 目录，含 `docx`/`pdf`/`pptx`/`xlsx`、`algorithmic-art`、`theme-factory` 与元技能 `skill-creator`。 | **无**（偏办公文档、前端设计与工程工具） | **`skill-creator` 的渐进披露与职责单一原则**：把复杂工作流拆成边界清晰、互不污染的独立 Skill（所以本项目必须把《纯短篇小说创作 Skill》从《任务拆解与入包 Skill》里彻底拆出来）。 |
| **[openai/skills](https://github.com/openai/skills)** | OpenAI 官方 Codex Skills 目录，聚焦应用开发、云部署、CI 修复（`gh-fix-ci`）与代码自动化。 | **无**（纯软件工程导向） | 明确输入/输出契约与自动化校验边界：**把规则交给确定性脚本，把审美判断交给独立评审关卡**。 |
| **[google-gemini/gemini-skills](https://github.com/google-gemini)** | Google 官方 Gemini SDK/API 与开发集成技能组织。 | **无**（偏模型调用与开发工具链） | 发挥不同模型的长板分工（结合 `06`/`07` 实测：自然中文叙事流畅度与严苛逻辑审稿分离执行）。 |
| **[obra/superpowers](https://github.com/obra/superpowers)** | 社区影响力最高的工程化 Agent 技能套件（Brainstorming → Plan → Execute → Independent Review）。 | **无**（软件研发流程，非虚构写作） | **硬门禁工作流思维**：构思阶段绝不提前跳进实现细节；进入实现前必须通过独立评审关（对应本项目的**「小说写完先择优审稿，过关才许进任务拆解」**）。 |

**诚实结论**：三大模型厂商官方仓库均未提供现成的“小说/剧本写作 Skill”。真正能打的写作与叙事 Skill 全部沉淀在**开源垂直写作套件 + 经典短篇小说/剧作法 + AAA RPG 叙事设计 + 顶级科幻奇幻杂志选稿标准**之中。把它们系统整合成我们自己的《短篇小说创作与选稿 Skill》（[SHORT_STORY_CRAFT_SKILL.md](../SHORT_STORY_CRAFT_SKILL.md)），才是最扎实的正解。

---

## 三、补齐 06/07 盲区：开源短篇剧作 / 叙事设计 Skill 精选

前两辑已覆盖 18 个网文长篇与去 AI 味仓库；本辑重点补齐**“短篇结构、戏剧冲突、剧本转译与 RPG 任务叙事”**方向的新增开源 Skill：

| 仓库 / 来源与链接 | 核心模块 | 最关键的可落地机制 |
| :--- | :--- | :--- |
| **[danjdewhurst/story-skills](https://github.com/danjdewhurst/story-skills)** | `story-init`、`premise-workshop`、`genre-craft`、`adaptation` + Markdown 连续性检查 CLI | ① **先过 `premise-workshop`（前提工坊）**：动笔前必须用一句话压实前提、核心冲突与“控制观念”，拒绝空泛氛围开篇；② **先写纯 Markdown 文学稿，后跑 `adaptation`（改编转译）**：把“把小说写好”和“改编成剧本/任务格式”硬拆成两个完全独立的 Skill。 |
| **[jtydhr88/screenwriting-skills](https://github.com/jtydhr88/screenwriting-skills)** | 27 个剧作与台词 Skill（提炼自 Robert McKee、Lajos Egri、Syd Field、契诃夫、小津与《继承之战》《黑道家族》真实剧本） | ① **每一场戏必须有价值极性反转（Value Turn）**：进场和出场时局势或人物关系必须发生实质改变（信任→怀疑、占上风→被抓把柄），绝不写原地踏步的过场戏；② **对白是“带阻力的行动”**：角色说话是为了试探、脱罪、施压或讲价，潜台词必须锚定在读者能看懂的明面冲突里，而非故弄玄虚。 |
| **[rondorkerin/gamestack](https://github.com/rondorkerin/gamestack)** | `narrative-and-quest-design` 技能包 | 跳出“跑腿→回报”的支线模板，用轻量“世界事实（Facts）”驱动分支后果，让每条分支在小说阶段就长出**真实而不同的社会余波**。 |
| **[msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents)** | `narrative-designer.md` | 严格分离“世界观设定库（Lore Architecture）”与“现场体验叙事（Player-Facing Narrative）”——设定负责确保物理与社会规则自洽，故事负责让人关心眼前具体的人。 |
| **[zenstory-ai/drama-skills](https://github.com/zenstory-ai/drama-skills)** | 故事源稿 → 分集剧本 → 分镜的多级流水线 | 印证短篇强钩子法则：**开篇即切入已引爆或即将引爆的具体麻烦**，信息密度高但因果一目了然。 |

---

## 四、短篇小说与 RPG 叙事大师的五大核心工艺（专治“写不通 / 不抓人”）

将短篇小说经典理论、顶级杂志审稿标准与 AAA RPG 任务设计合并后，可以直接抽出五把专治“不知所云”和“平淡无味”的手术刀：

### 1. 因果链铁律：「因此 / 但是」，绝不「然后」（Parker/Stone & George Saunders）
- 乔治·桑德斯在短篇名著 *A Swim in a Pond in the Rain*（以契诃夫、果戈理、屠格涅夫短篇为解剖样本）中指出：短篇小说是一台**持续升级的能量转换器（Escalating System）**——绝不能在原地踩跑步机，每一段都必须靠严密的**因果链（Causality）**把压力推高一层。
- 检验法（*South Park* 编剧法则）：拿掉漂亮词藻，用一句话概括每个场景之间的连接词。如果只能用**“然后（And then）”**连接，故事就已经断气了；必须全部是**“因此（Therefore）”**或**“但是（But）”**。
  - 例（旧稿为什么崩）：老头给钱，*然后*孩子说爹偷盐，*然后*拆袋看见蟹壳，*然后*老头拿出欠条，*然后*结束。
  - 例（因果链重塑）：连晴七天盐池返卤太慢、装船前夜又来了一场暴雨冲毁半池盐，**因此**包工头不敢向大船主赔违约金，偷偷用沙蟹蜕壳掺在袋底充数；**但是**老实盐工昨晚夜班翻袋发现了假货，**因此**包工头反咬一口诬赖他偷盐并扣下全组二十户的工钱账本；**但是**收货商的货船只等这一趟涨潮……——因果一扣上，故事立刻自己跑起来。

### 2. 「场景—续场」与「试错升级循环」（Dwight Swain & Mary Robinette Kowal）
- **场景（Scene）**：`明确目标（Goal）→ 真实阻力（Conflict）→ 意外受挫或新麻烦（Disaster）`。
- **续场（Sequel）**：`当下情绪与人情反应（Reaction）→ 真正的两难困局（Dilemma）→ 带着代价做决定（Decision）`。
- **试错循环（Try-Fail Cycles）**：主角或当事人每次尝试解决麻烦，都不能轻松过关，而要落在 **「成了，但是……（Yes, but...）」** 或 **「没成，而且……（No, and...）」** 上。例如：主角当场用淡水洗出蟹壳揭穿了掺假（成了），**但是**包工头亮出大船主的赔付罚单——要是今天这批盐被拒收，整片盐滩二十户人家不仅拿不到半个铜币工钱，还得倒赔船期违约金（新困局直接把读者按在椅子上）。

### 3. MICE 清晰度契约（Orson Scott Card & Mary Robinette Kowal）
- 短篇篇幅紧，必须在开篇 **300 字内**向读者交清**故事契约（Story Promise）**：这是关于**地方探索（Milieu）**、**查清谜团（Inquiry）**、**人物处境抉择（Character）**还是**迫在眉睫的突发事件（Event）**？
- **先开后闭**：最后收尾必须回答开篇立下的那个问题。开头承诺了“晾盐人的工钱能不能拿到、被冤枉的人怎么洗清”，结尾就必须把工钱的去向、冤案的落地与二十户人的现实日子交代扎实，不能用一个云山雾罩的意象镜头糊弄过去。

### 4. *Clarkesworld* 杂志退稿铁律：清晰度（Clarity）高于一切炫技
- 顶级科幻奇幻杂志 *Clarkesworld* 主编 Neil Clarke 与一线初审编辑（Slush Readers）总结的最常见退稿死因，第一条不是“文笔不够华丽”，而是 **Muddy Clarity（基础事实与因果浑浊）**：
  - **好悬念 vs. 烂迷雾**：好悬念是**“眼前发生了什么、大家在争什么、规矩是什么”一清二楚**，悬在心口的是“真相到底是什么、主角敢不敢押上代价”；烂迷雾是连谁在跟谁说话、手里的东西有什么用、凭什么会闹矛盾都含糊其辞。
  - **真利害（Stakes）**：如果主角不插手，这件事本来也会自己解决，或者结局无关痛痒，这篇稿子直接进退稿箱。
  - **活人声口（Voice）**：角色必须带着自己的生活经验、偏见与算盘说话，绝不让所有角色沦为替作者运送线索的传声筒。

### 5. AAA RPG 叙事精髓：《巫师 3》的人性灰区 × Inkle / Emily Short 的抉择张力
- **CD Projekt Red（Paweł Sasko & Philipp Weber，《巫师 3》）**：
  1. **哪怕最小的委托，也是一篇完整的短篇小说**（开端、升级、反转、带着情感重量的余波）。
  2. **先立情感与人，再谈奇幻与机制**：没有坏到冒泡的纸片反派，也没有纯洁无瑕的圣人——包工头掺假既是为了保自己押上的家底，也真在硬扛船东压价；苦主一家也不只靠眼泪求同情，他们有具体的求生底线和反击办法。
  3. **让读者“主动想要知道下一步”**：信息缺口必须钩住好奇心，而不是让人翻白眼。
- **Jon Ingold（inkle，《80 Days》）与 Emily Short（Storylets）**：
  - 写短篇小说时**不要把分岔写成两行生硬的“选 A / 选 B”游戏说明书**，而要在故事高潮自然走到那个**“两头都有道理、两头都要流血”的岔路口**，分别写出两条由人物性格与现实逻辑自然长出来的结局篇章——这样进入 Stage B 时，任务分支才会浑然天成、句句抓人。

---

## 五、对《烬冠之门》创作管线的直接改造结论

基于上述调研，本项目确立 **「先写好小说 → 独立编辑择优录取 → 仅对入选稿做任务拆解」** 的三段式生产范式：

```mermaid
flowchart LR
    A["阶段 A：纯短篇小说创作<br/>遵循 SHORT_STORY_CRAFT_SKILL.md<br/>只管把故事写通、写活、写抓人"] --> B{"独立编辑选稿门禁<br/>(6 维评审 + 淘汰红线)<br/>择优录取"}
    B -->|"不达标：退修或直接淘汰<br/>(零沉没开发成本)"| A
    B -->|"入选定稿：挂档位与旁单<br/>跑 eng:world -- --stories"| C["阶段 B：任务拆解与入包<br/>遵循 SEED_QUEST_AUTHORING_SKILL.md<br/>拆拍、绑资产、接检定与单测"]
```

1. **创作解耦**：写小说时只读 [SHORT_STORY_CRAFT_SKILL.md](../SHORT_STORY_CRAFT_SKILL.md) + 对应地区背景 + 查词命令 `npm run eng:world -- --find`，**完全不看** `StoryBuilder`、JSON Schema、拍数公式、奖励 ID 或触发概率。
2. **源头选优**：每一篇短篇小说先按 **文学可读性、因果清晰度、人物活人感、冲突与翻盘、自然中文节奏、真实分支张力** 六维评审；**触碰“不知所云/谜语人”等任意一条淘汰红线直接淘汰，绝不带病进入 Stage B**。
3. **示范重铸**：以新规范彻底重写 [晾盐人的工钱.md](../quest_stories/海岸/晾盐人的工钱.md)，让它从“43 行设定测试夹具”变成第一篇真正能一口气读完、拍案叫好、因果分明、分支见血的奇幻短篇标杆。

---

## 六、本辑新增参考与核验索引

1. **Anthropic Official Skills** — https://github.com/anthropics/skills（`skill-creator` 模块化与渐进披露规范）
2. **OpenAI Official Skills** — https://github.com/openai/skills（确定性校验与技能边界对照）
3. **obra/superpowers** — https://github.com/obra/superpowers（构思/规划/实现/独立审校门禁工作流）
4. **danjdewhurst/story-skills** — https://github.com/danjdewhurst/story-skills（`premise-workshop` + Markdown 连续性引擎 + 文学稿与 `adaptation` 分离）
5. **jtydhr88/screenwriting-skills** — https://github.com/jtydhr88/screenwriting-skills（27 项剧作、场景价值反转与潜台词技能）
6. **rondorkerin/gamestack** — https://github.com/rondorkerin/gamestack（`narrative-and-quest-design` 分支与世界事实反应）
7. **msitarzewski/agency-agents** — https://github.com/msitarzewski/agency-agents（`narrative-designer.md` 设定架构与体验叙事分离）
8. **zenstory-ai/drama-skills** — https://github.com/zenstory-ai/drama-skills（短篇强钩子到多阶段脚本转译）
9. **短篇小说与 RPG 叙事理论**：George Saunders *A Swim in a Pond in the Rain*（因果链与能量升级）；Dwight Swain *Techniques of the Selling Writer*（Scene & Sequel）；Orson Scott Card / Mary Robinette Kowal（MICE Quotient & Try-Fail Cycles）；Neil Clarke / *Clarkesworld* 选稿标准（Clarity / Stakes / Voice / Novelty）；CDPR Paweł Sasko & Philipp Weber（*The Witcher 3* 任务叙事原则）；Jon Ingold *Sparkling Dialogue* 与 Emily Short *Storylets*。
