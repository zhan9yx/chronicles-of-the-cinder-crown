# 烬冠之门 · 入选小说的任务改编与验收 v4.1

这是阶段 B 给任务作者和验收人用的手册。写小说请读[短篇创作页](SHORT_STORY_CRAFT_SKILL.md)，第一次审读请看[独立选稿页](SHORT_STORY_SELECTION.md)。收件时按[设定与交接](world_bible/REGISTRY_AND_SESSION3.md)核对编辑录用的正文版本。

## 一、把小说里的一个时刻交给玩家

先说清小说里最值得保留的瞬间，再找玩家能接手的地方。沿着主人公的决定走一遍，留下已获批的对白和因果。接着把决定权交给玩家，想象他换个做法后，现场谁会抢先行动，到了下一站还有什么办法可用。让读过原作的人也能发现新后果。

例如，小说里一名看守等齐队员才让吊笼上行。改编时可以让玩家接过扳杆。现在就走，伤员能及时见到牧师，掉队的斥候却得独自留在井下。答应等他，就得想办法撑过伤员接下来的失血。写出这两条路上同伴各自的反应，再决定哪些困难能在现有系统中让玩家亲自处理。

- **估算工作量**。按[单线行动和因果链](world_bible/REGISTRY_AND_SESSION3.md)复核旁单。可读篇幅、玩法体量、稀有度与系列长度各有用途。一场决定能写成很好的微型事件，一条长期谈判也能撑起长线。
- **编写改编稿**。需要逐拍核对时，用[中文模板](SEED_QUEST_SCRIPT_TEMPLATE.md)写出动机、发现、行动、失败和余波。给新增的台词和不同走向单独送审。获批后按[猎杀裂颚狼](quest_scripts/examples/splitjaw_contract.story.md)和[第十二包](../src/content/quest_packs/seed_v3_exemplars_pack12.js)的方式逐句入包，按钮需要缩短时请作者在改编稿里收束原意。
- **交接**。保留小说原稿，回填同名旁单的 `questIds`，每章用 `worldRefs` 引用关键设定。按[运行时与资产交接](SEED_QUEST_PIPELINE_AND_TRACKING.md)选择已接入的发现条件、场景、奖励和备用模型。

### 选择任务类型

| 类型 | 在世界里怎样遇到它 |
|---|---|
| `emergent_local` 地方事件 | 玩家走到现场，能看见道路、治安、营地或居民的处境正在改变 |
| `rare_chain` 罕见支线 | 一件可查证的异状引出另一层动机，可独立完成，也能接入系列 |
| `mythic_omen` 世界预兆 | 各地的人先后撞见同一条反常规律，迁徙、封路或失踪留下可追的痕迹 |
| `unique_scenario` 独特剧情 | 玩家先前做过的事，解释了此刻谁愿意为他开门。提示只呈现角色已经知道的线索 |

## 二、从叙述到对白、手札和提示

先看[说话人能知道什么](world_bible/07_factions_and_epistemic_boundaries.md)。同一件事，看守能认出靴底沾的矿泥，行会书记能看出缺了谁的签名，医生最先问离开伤员时他还能不能说话。来历明确的远东旅客或当地飞地分别用 `setting:'eastern_traveler'` 和 `'eastern_enclave'` 标记对应语境。

标题用 4–12 字，优先写玩家事后还会记得的人或事，如《猎杀裂颚狼》《王后的证人》《第二张拘票》。对白按人物的呼吸朗读，顺承用逗号，并列用顿号，留一点给犹豫和打断。新稿各栏统一零分号。

| 位置 | 字数与写法 | 吊笼旁的一轮交锋 |
|---|---|---|
| NPC 台词 | 12–95 字，让对方有话可接 | “我认得他那盏灯。你再等一会儿，他拐过弯就能看见我们。” |
| 玩家按钮 | 4–34 字，每轮 2–3 项，写玩家愿意说或做的事 | “拉上去，医生在井口等着。” / “给我绷带，你盯着矿道。” |
| `objectiveZh` | 4–22 字，指出眼下目标 | 决定吊笼何时上行 |
| `journalZh` | 12–160 字，记录已知事实和眼下打算 | 斥候还没回来，担架上的人已经认不出我了。 |
| `clueFlavorZh` | 可传 `null`，有物证时写 8–120 字 | 担架边缘垂下来一截绷带，血顺着布条往下滴。 |
| `reactionZh` | 8–120 字，接住玩家的决定，后续变化留给结局正文 | “把灯留给我，我在这儿等他。” |

需要检定时，让玩家事先看出风险，`failTo` 指向与成功不同的处境。关键选择通往不同去向，交货、受伤、错过船期都能成为后果。奖励目录的 `flavorZh` 为 8–120 字，核对角色此时能从哪里拿到它。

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

三份可执行模块演示任务形态，由引擎测试直接导入。正式发布还须提供获录用的小说、旁单与 worldRefs。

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
      '门吏当场扣下了我的通关证件，接下来十天，送往使馆的信都得请别人代交。','rew_lif_t0_stone_hearth_sourdough',court,-3),
    ending('waited','他正往门廊这边走呢，要是我喊您的名字，您能忍住不回头吗？',
      '我们在门廊截住了冒名者，一番盘问后，他只得交出一张领事亲笔签发的密邀。','rew_ttl_t1_court_witness',court,2)]});
export default {id:'embassy_example',version:1,voiceVersion:3,quests:[q]};
```

### 2. 跨任务系列（Multi-Quest Series）

先分清要维护的范围。连续委托若只需前章结局和间隔，使用本节系列。几组中长任务共同兑现一个承诺，牵涉跨稿并行、汇合或提前收束时，编辑在[整线交接页](world_bible/REGISTRY_AND_SESSION3.md#storyline)另做剧情清单。旧系列整组纳入。等主控接通整线能力，再按工单提交清单，保持任务蓝图原字段。

场景可以有只供阅读的部分。把当下看见、摸到或误认的事，留在相应动作之前或之后。保留台词本人的口吻。场景补页由 Q 席开发，接入前在改编稿标好时机与可见条件。试玩时先看能否从现场知道自己在选什么，再看是否真能选另一条路。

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

## 五、按实走结果验收

1. 先读一遍界面里的对白，遮住名字核对说话人，留意手札显示的事实和玩家亲手做过的事。实走一次代表路线和一次不同的选择或失败路线，核对应得的奖励、世界变化及读档后的结果。
2. 运行 `npm run eng:world`、`npm run eng:quest-scripts`、`npm run eng:quests` 和 `npm run eng:quest-assets`，再运行 `node --test tests/world-registry.test.js tests/seed-quest*.test.js`。每个新任务补自己的改编稿与入包对照、结局和失败路径测试。
3. 改动的程序和测试运行 `node scripts/engineering/check-copy-and-ip.mjs --strict <文件>`、`node scripts/engineering/check-astra-standards.mjs --strict <文件>`，由主控完成生产构建。
