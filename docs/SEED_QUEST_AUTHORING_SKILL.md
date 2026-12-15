# 烬冠之门 · 种子任务写作与验收 v3.0

面向 Session 3 的编剧、关卡作者和审稿人。先读 [异世界叙事研究](narrative_reference/03_isekai_lightnovel_corpus.md)、[任务名与对话实录](narrative_reference/04_real_rpg_quest_transcripts.md)、[Q1 复盘](narrative_reference/05_round_q1_tone_postmortem.md)。前两辑 [物证与因果](narrative_reference/01_western_crpg_quest_corpus.md) 和 [世界事件](narrative_reference/02_mmorpg_isekai_quest_corpus.md) 用于查技法。出现分歧以本页和当前校验器为准。只研究节奏与结构，外部角色、设定、原句和标题不得带入游戏。

## 先写玩家要承担的风险

动笔前写三句话。谁想在今天办成什么事？玩家能抓住哪条规则或证据改变局面？玩家走后，谁要付代价？先写不干预的结果，再写两条值得犹豫的路线。把陌生的魔法落到一个可重复观察的现象上。让玩家早于 NPC 说破真相，给他插话的机会。

每批约四分之三写危险、调查、政治、谋生或牺牲，约四分之一可用冷幽默。二十篇可安排五篇魔物或深井危机、四篇行会与宫廷暗斗、三篇遗迹探险、三篇边境抉择、五篇职业摩擦。每批都要有**可战斗的真实威胁、恶意或背叛、利益冲突、不能兼得的选择**。同一批最多一条靠声音机关破局。喜剧来自职业立场、执念与信息差。去掉夸张动作后仍成立，才值得留。允许有人拒绝感谢玩家。

- **地方事件** `emergent_local` 关乎路、粮、治安或营生。小事也有人承担后果。
- **罕见支线** `rare_chain` 要有可查证的变化与第二层动机。它是稀有度，不等于多任务系列。
- **世界预兆** `mythic_omen` 让不同地点或不同代人共同面对同一条异常规律。用迁徙、封路、遗址或失踪队伍证明规模。
- **独特剧情** `unique_scenario` 需要难以替代的发现、隐秘资格和真实损失。触发行为本身应能解释为何有人愿意开门。不要向玩家透露幸运、抽取、概率、分配或未发现篇章。

大陆通用语以港口、王庭、矿区、公会和远征队的身份为准。只有明确写明来历的远东旅客或指定聚居区能标 `setting:'eastern_traveler'` 或 `'eastern_enclave'`。这条例外只适用于当地文化与相应角色，不能让全队改说武侠行话。

## 标题与声口

标题首选 **4–8 字**，门禁 4–12 字，允许自然使用“的”。隔三天再读，玩家应记得人、事、地方或风险中的两项。

| 写法 | 本作示例 | 检查 |
| --- | --- | --- |
| 动宾 | 猎杀裂颚狼、撤离北隘口 | 行动和对象清楚 |
| 地标、实体、委托 | 白桦林的水权、无名石匠 | 有地缘或职业 |
| 熟语 | 先斩后奏、借刀杀人 | 事件能兑现双关 |
| 悬案与戏剧 | 王后的证人、截获军邮 | 直指利害，保留动机 |
| 冷面反差 | 军官的晚餐、温泉旅店 | 看完才明白笑在何处 |

❌ 禁止堆叠宏大形容词、为回避“的”强截半句话、用数量词拼谜面、用器具的反常动作充当整篇卖点。禁止物件撒娇、魔物以孩童羞怯代替求生本能、食物飞入口中破案、摔倒正好得到重奖、人人鼓掌的结尾。异族也有领地、契约、食性和底线。

| 语域 | 门禁与写法 |
| --- | --- |
| NPC 台词 | 12–95 字，通常 14–48 字。每轮只做一件事。先开价、试探、拒绝或求助，隐情留到追问。连续长说明退回重写。 |
| 按钮 | 4–34 字，通常 8–24 字。每拍 2–3 个，直接说出口或当下行动，可省略“我”。允许质疑、拒绝、讨价还价。关键选择至少两个不同去向。 |
| HUD | `objectiveZh` 4–22 字，动词加目标或地点。 |
| 手札 | `journalZh` 12–160 字，通常 20–55 字，已知事实加下一步。不写玩家没见过的答案。 |
| 物证与奖励 | `clueFlavorZh` 可传 null，无需每次塞道具。有则 8–120 字，触感、磨损、温度任选。目录 `flavorZh` 8–120 字，需与获得方式相容。 |
| 收束 | `reactionZh` 8–120 字，先给当事人一句话。结局正文再记后来发生的事。角色可撒谎，手札要分清猜测与事实。 |

`failTo` 必须去不同节点，可直接失去资格、涨价、遭伏击、被迫撤离或丢失证物。失败代价要能从之前的线索理解。不要靠巧合补发更好的奖励。先读 [猎场与王庭](../src/content/quest_packs/seed_v3_exemplars_pack12.js) 和 [首发四篇](../src/content/quest_packs/seed_unique_scenarios_pack01.js)，分别检查失败、沉默和言外之意。

## 编写接口

在 `src/content/quest_packs/seed_<主题>_packNN.js` 默认导出纯数据包。使用 `version:1,voiceVersion:3`，每条 story 也显式写 `voiceVersion:3`。包或任务标 `schemaVersion>=3` 同样启用严审。旧 Q1 保留 v2 读取能力。只用 [StoryBuilder](../src/domain/quests/seed/StoryBuilder.js) 与 [Schema](../src/domain/quests/seed/SeedQuestSchema.js) 已支持的字段。ID 满足 `^[a-z][a-z0-9_]{0,95}$`。包和任务 ID 全局唯一，节点 ID 在各自任务内唯一，`expired` 保留。Vite 自动收集，Node 门禁逐文件加载。

- `actor(id,name,role,traits,anchor,entry,assetId?,schedule?)` 的 entry 指向该角色第一段对白。锚点须匹配。schedule 空数组表示全天。
- `scene(id,anchor,assetId,placement?,packId?,kind?)` 用真实包与条目。placement 为 dry、quay 或 slope。kind 为 clue、prop 或 encounter。默认道具包是 pack_c2_relics_artifacts_curios。附加 props 的 x、z 各在 ±36 米内。
- `beat(id,kind,scene,speaker,objectiveZh,journalZh,clueFlavorZh,text,choices,requires?)` 第一拍为入口。类型有 dialogue、investigation、discovery、craft、stealth、escort、choice。requires 可用 lowTide、privateWorld、night。非地方任务至少三个非结局节点、一次实际行动、一个分支、两个结局。禁止循环与孤点。
- `combatBeat(id,scene,objectiveZh,journalZh,{archetype,nameZh,victoryTo,defeatTo},requires?)` 是无对白节点。专用场景放一个 encounter 作预览，在锚点附近切入原生战术回合。可选 dire_wolf、goblin_iron_raider、false_seal_pikeman。获胜和失利走不同边，撤退按失利。伏击和狩猎用同一接口。把潜入、威吓或谈判放在前一拍。普通场景的 encounter 仅摆景。
- 选项为 `[id,text,to]` 或 `[id,text,to,{type,key,value},failTo]`。skill 用 perception、persuasion、stealth、nature、intimidation、deception、insight、arcana、might。item 用 chisel、lockpick、torch、rope、antidote、silver_oil、guild_seal、rations。无需手写方括号。检定为实际加值或件数达到 value，范围 0–100，物品为正整数且不消耗。只有已接入库存的物品才可作必要条件，务必给缺物路线。
- `ending(id,reactionZh,text,rewardId,factionId,delta,priceDelta?,spawnFollowupHook?)` 从 [奖励目录](../src/domain/quests/seed/SeedRewards.js) 取真实 ID。区分各路线的代价和报酬，允许低阶补给。声望 ±20，价格变化 ±0.25。结局自动写入 `任务ID_结局ID`。独特剧情和预兆每世界只完成一次。

### 世界条件

`probability` 为世界分配率 0–1，默认 1。exclusiveGroup 同组只保留其一。trigger 内 minHiddenLuck 为 0–1，luckWeightCurve 用 base、gain、exponent。每个绝对游戏整点区间最多一次抽取。repeatable 为 true 需 cooldownHours 至少 1，默认上限 365 次。不得重复系列或世界稀缺剧情。

- regions 使用 hub_grand_freeport、capital_morningstar_dawncrest、capital_emeraldbough_whitebirch、capital_copperanvil_ironvein、capital_ironthorn_frostgate、wilderness。锚点用 nearby、roadside、auction、breakwater、tidal_cave、private_trail、glade。港口专用锚点限自由港。私人场景用后两种。深井地表写自由港，地下暂停新场景，时限照常结算。
- weather 可用 storm、rain、snow、clear、fog。timeOfDay 用 dawn、day、dusk、night。biomes 以 Schema 和实际地貌输出交集为准。一个列表内任选，不同列表同时满足。
- behavioralHooks 全部满足。已有 fished_during_storm、tended_stag、read_auction_marks，保留 24 游戏小时。carried_item_tag 需指定 itemTag。其余行为先证明生产者接入。worldStatePredicates 每项为 `{key,op,value}`，op 用 gte、lte、eq。可读 factionTension、monsterPopulation、tradeShortage、routeDisruption、migration、lowTide、tremor。缺值不触发，tremor 需外部信号。
- 阵营用 kingdom_greyharbor_south、concord_emerald_bough、commonwealth_copperanvil、kingdom_morningstar、marches_ironthorn。不要暴露内部数值。

## 三种写法与可执行样例

以下三个代码块各自是完整模块，由引擎测试直接导入。生产任务请重新选取人物和冲突。

### 一 · 独立任务

省略 topology 默认 standalone。一次完整事件可以有多个内部阶段。无系列关系的余波可用 trigger.afterHook 等待原任务产生的键。

```js
import {actor,beat,ending,ledger,scene,story} from '../../domain/quests/seed/StoryBuilder.js';
const court='kingdom_morningstar';
const q=story({
  id:'guest_list',voiceVersion:3,title:'使节名单',tier:'emergent_local',
  trigger:{regions:['capital_morningstar_dawncrest']},
  cast:[actor('clerk','达伦','使馆门吏','从不替人补签。','nearby','pass')],
  scenes:[scene('door','nearby',ledger)],
  beats:[beat('pass','choice','door','clerk','设法进入使馆',
    '使节名册上有人冒用了我的名字。门吏只肯放一个人进去。',null,
    '您来晚了。您已经进去半个钟头了。',[
      ['bluff','那是我的译员。你还想再耽误多久？','inside',{type:'skill',key:'deception',value:3},'barred'],
      ['wait','把名单摊开。我们等他出来。','waited']])],
  endings:[
    ending('inside','那您最好先问问他，您是哪国人。','我混进了使馆。冒名者已从侧门离开。','rew_rel_t3_ember_surface_signet',court,1),
    ending('barred','您二位都说对方是译员。卫兵。','门吏扣下了我的证件。使馆拒绝再接待我。','rew_lif_t0_stone_hearth_sourdough',court,-3),
    ending('waited','他出来了。您要我先喊哪位？','我们堵住了冒名者。他交出一张领事亲签的请柬。','rew_ttl_t1_court_witness',court,2)]});
export default {id:'embassy_example',version:1,voiceVersion:3,quests:[q]};
```

### 二 · 跨任务系列

`topology:'series'` 可由 seriesSpec 推断。seriesId、seriesTitleZh、totalChapters 全系列一致，至少两章，从 1 开始。一个首章，后续必须指向上一章，按需加更早的祖先条件。prereqQuestIds 全部满足，同一任务的 prereqEndings 任一满足，不同任务同时满足。seriesSpec.afterHook 指定上一章实际发出的钩子，可独立使用。minDelayHours 从上一章结算时起算。

同章不同版本必须按结局互斥，不能靠先后抽取抢占。可有提前终止的结局。只有首章参与分配，后章保持 probability 为 1，不写 exclusiveGroup 和 trigger.afterHook，仍可设地区、天气等触发条件。世界、角色、时间相同时路径可重放。完整双分支见《查扣白隼号》。

```js
import {actor,beat,ending,ledger,port,scene,story} from '../../domain/quests/seed/StoryBuilder.js';
const arc={seriesId:'salt_route',seriesTitleZh:'私盐商路',totalChapters:2};
const guild='kingdom_greyharbor_south';
const first=story({
  id:'salt_convoy',title:'失窃的盐车',tier:'emergent_local',voiceVersion:3,
  seriesSpec:{...arc,chapterIndex:1},trigger:{regions:[port]},
  cast:[actor('driver','伯恩','车夫','拒绝出卖同伴。','nearby','road')],
  scenes:[scene('cart','nearby',ledger)],
  beats:[beat('road','choice','cart','driver','寻找失窃的盐车',
    '载盐的车失踪了。车夫藏了一份通往旧渡口的路单。',null,
    '你要是穿着这身衣服去，连渡船都见不到。',[
      ['tail','给我件旧外套。明晚我去。','trail'],['law','交给港务厅处理。','report']])],
  endings:[
    ending('trail','别走桥。桥上全是他们的人。','我拿到路单，约好一天后在荒野渡口碰面。','rew_app_t2_whitebirch_dyed_shawl',guild,-1,0,'old_ferry'),
    ending('report','好。记得别把我写成证人。','港务厅封锁了渡口，车夫也丢了工作。','rew_lif_t0_stone_hearth_sourdough',guild,1)]});
const second=story({
  id:'salt_ferry',title:'旧渡口的买主',tier:'emergent_local',voiceVersion:3,
  seriesSpec:{...arc,chapterIndex:2,minDelayHours:24,prereqQuestIds:['salt_convoy'],
    prereqEndings:[{questId:'salt_convoy',endingId:'trail'}],afterHook:'old_ferry'},
  trigger:{regions:['wilderness']},
  cast:[actor('buyer','芮娜','盐商','一手交货，一手撕毁路单。','private_trail','bid')],
  scenes:[scene('shore','private_trail',ledger,'slope')],
  beats:[beat('bid','choice','shore','buyer','查明谁买走了私盐',
    '盐被运往染疫的村子。盐商要我对收货人保密。',null,
    '我卖盐给他们腌肉。你们封村的时候，打算让他们吃什么？',[
      ['take','我带盐进村。','feed'],['arrest','货留下。你跟我回港。','court']])],
  endings:[
    ending('feed','我去叫船夫。你还有时间后悔。','盐送进了村子。我也被隔离了十天。','rew_rel_t1_ferryman_oilskin_boots',guild,-2),
    ending('court','等你见了法官，替我问声好。','法官认出了收货印，当庭释放了盐商。','rew_rel_t3_ember_surface_signet',guild,1)]});
export default {id:'salt_example',version:1,voiceVersion:3,quests:[first,second]};
```

### 三 · 限时任务

timeLimitSpec 可以叠加在独立任务或任一章上。任务触发并被服务接取时开始计时，打开对话、休息、暂停地方任务和读档都不会重置。durationHours 为正数。deadlineWindow 选 dawn（下一次 05:00，跳时也算）或 storm_clears（风暴期间触发，首次观测到非风暴天气时到期）。两者可单用或并用，先到即止。urgencyLabelZh 4–22 字。

必须写 expiredAftermath.journalZh，允许 reactionZh、unlockFlag、priceDelta、成对的 factionId 与 factionRepDelta，以及有消费方的 spawnFollowupHook。过期不发奖，撤场并写入手札。普通前置不把错过当作通关。错过后有新剧情时显式引用 endingId 为 expired 或该过期钩子，验证按时完成不会误开此线。

```js
import {actor,beat,ending,ledger,port,scene,story} from '../../domain/quests/seed/StoryBuilder.js';
const harbor='kingdom_greyharbor_south';
const q=story({
  id:'storm_pilot',title:'风暴引航',tier:'emergent_local',voiceVersion:3,
  trigger:{regions:[port],weather:['storm']},
  timeLimitSpec:{durationHours:6,deadlineWindow:'storm_clears',urgencyLabelZh:'限期：风停前，至多六小时',
    expiredAftermath:{journalZh:'风停后，货船搁浅在港外。码头停工三天，船员名单贴满了海关外墙。',
      factionId:harbor,factionRepDelta:-3,priceDelta:.1,unlockFlag:'ship_aground'}},
  cast:[actor('pilot','薇恩','引航员','不肯让学徒独自出海。','breakwater','pilot')],
  scenes:[scene('pier','breakwater',ledger,'quay')],
  beats:[beat('pilot','choice','pier','pilot','赶在风停前引船入港',
    '满载的船只能靠风暴抬高的水位越过沙洲。引航员需要人手。',null,
    '风一停，水就退。到那时我只好步行过去接他们了。',[
      ['light','我点灯。让他们抛货。','light'],['guide','我跟你上船。','pilotage']])],
  endings:[
    ending('light','看，第一箱香料已经漂过来了。','货船卸重脱险。港外几日都能闻到肉桂味。','rew_rel_t1_ferryman_oilskin_boots',harbor,1,.04),
    ending('pilotage','记住这条水道。下次你来领船。','我们跟着引航员越过沙洲，保住了整船货。','rew_ttl_t1_harbor_seasoned_captain',harbor,3,-.04)]});
export default {id:'pilot_example',version:1,voiceVersion:3,quests:[q]};
```

## 出厂检查

1. 用 `npm run eng:quests` 核对所有包、系列图、过期路径、奖励和真实模型。用 `node --test tests/seed-quest*.test.js` 跑完旧档、每条结局、失败边、对战、跳时与跨区重载。不要修改锁定契约和资产包。
2. 对新增文件执行 `node scripts/engineering/check-copy-and-ip.mjs --strict <文件>` 与 `node scripts/engineering/check-astra-standards.mjs --strict <文件>`，再执行构建。
3. 交审时附每条任务触发证据、玩家手段、得失、接续条件和未干预结果。标题能否回想起事件、对白是否像不同的人、讽刺是否成立、世界是否付出了代价，都需要人工通读。通过正则检查不能代替审稿。
