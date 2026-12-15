# 烬冠之门支线制作与准入 v2.1（西幻 CRPG + 日式奇幻 RPG/VRMMO 语体）

## 零、世界观语言基调与地域文化红线（严禁漂移成古风武侠！）

本游戏的主体世界观是 **D&D 奇幻大陆 + 日式异世界/VRMMO 活世界冒险**，语言基调必须对标 **《博德之门3》《巫师3》《上古卷轴5》《最终幻想14》《魔兽世界》《怪物猎人》《香格里拉·边境》** 的地道中文奇幻本地化：
- **默认主调（灰帆自由港、晨星晨冠、翡翠白桦、铜砧铁脉、铁荆霜门、野外荒野、百层深井等 90%+ 区域）**：
  - **人名**：采用自然、好记的西幻/日式奇幻译名（如 `布兰姆`、`塔利亚`、`艾兰妮`、`加里克`、`托尔加`、`米拉`、`芬恩`、`弗蕾雅`、`奥德里克`、`赛琳娜`、`梅芙`、`罗兰`），禁止默认使用古风姓名（如 `宋砚`、`柳枝`、`陶小满`、`万七`、`裴屑`、`季素`）。
  - **对白与风物**：用自然、鲜活、说人话的奇幻本地化口语（`冒险者`、`酒馆`、`旅店`、`巡林客`、`公会`、`悬赏`、`银币`、`麦酒`、`热果酒`、`锻炉`、`星盘`、`营地`、`魔物`、`商队`）。人物说话直爽、带点幽默、吐槽或情绪温度，就像在酒馆里跟队友或怪才工匠聊天。
  - **严禁无故漂移成《燕云十六声》式古风武侠 / 明清市井评书腔**：非东方飞地区域禁止堆砌 `客官`、`掌柜`、`劳驾`、`半更`、`拜堂`、`喜服`、`舞狮`、`戏班子`、`师娘`、`拜年`、`茶摊`、`松针茶`、`凉茶`、`县官`、`公差`、`账房`、`咱俩/老夫/姑娘` 等强古风民俗词。
- **东方文化风土的正确用法**：允许存在少量中式/东方风情人物或故事，但**仅限明确设定为“东方飞地/远东跨海旅商/东方行者”的局部地区或客卿**，作为多元异世界的风土点缀，绝不能让整座西幻大陆的矮人、精灵、海港水手都说出古装剧台词。

### 命名多样性与去堆砌留白法则（极重要！）

- **拒绝全部写成“XX的YY”偏正短语剧透标题**：每批任务标题必须混搭 4 种风格，禁止清一色“修饰语+名词”：
  - **短促留白 / 悬念型**（2–5 字，不剧透全貌）：如 `退潮之后`、`第十三把`、`借道过桥`、`多出的一盏`
  - **口语 / 幽默 / 吐槽型**：如 `谁喊的免单？`、`面粉长腿了`、`这叫靛蓝，不叫黑`、`限载一人半`、`第三口再夸`、`二楼不让住`
  - **干脆直叙 / 动作型**：如 `石头会唱歌`、`池塘搬家`、`锅里下雪了`、`别回头，看鹿`
  - **克制意象型**（每包最多 1 条）：如 `沉海航标`、`白鹿之约`
- **用大白话和常见名词，不要刻意堆砌生僻词与连环定语**：
  - 优先用玩家耳朵听得顺口的词（如说 `铜罗盘` 而不是普通水手嘴里硬塞 `黄铜星盘`；说 `一头白鹿` 而不是 `一头通体雪白的巨鹿`；说 `梨酒` 而不是 `浓醇香料梨酒`）。
  - **学会留白，表达别太满**：每个名词最多带 0–1 个必要定语，砍掉连续的“的”字堆叠；笑点、伏笔和情绪讲到八分就停，把余味留给玩家自己脑补，不要替玩家把情绪和道理全部说破。

## Session 3 批量交付

每个 Carbon 只新增自己获分配的 `src/content/quest_packs/seed_<主题>_packNN.js`，默认导出一个无副作用的纯数据包。使用现成素材、奖励和下面的构造器。保留包版本 1，所有新任务用 `beat` 自动生成 `voiceVersion: 2`。老元组只供旧存档兼容。不要改注册表、开局、主线、契约或素材包，不调用网络、计时器或随机数。Vite 收集同目录所有 `seed_*.js`，Node 门禁从磁盘逐包加载。直接用 Node 导入 index 的后备列表仅含首包。

动笔前读 [西式角色扮演任务和对白研究](narrative_reference/01_western_crpg_quest_corpus.md) 与 [多人冒险与异世界叙事研究](narrative_reference/02_mmorpg_isekai_quest_corpus.md)。从前者学习人物怎样试探陌生人、物证怎样改变谈判、当面反应怎样兑现选择。从后者学习职业玩笑、生态惊奇、偶然发现与失败的用途。只借方法。不得移用原句、翻译腔、专名、角色或标志性场景。参考库只读。

### 主编按整批分配情绪

每条选一种主色，小批跨包累计。以下是每 20 条的编辑配额，与世界分配率和玩家遇见顺序无关。

| 主色 | 占比 | 条数 | 开场到兑现 |
| --- | ---: | ---: | --- |
| 市井与酒馆喜剧 | 25% | 5 | 一场闹错对象的招呼，让玩家有机会将错就错或给人台阶下。 |
| 荒野生态奇观 | 25% | 5 | 先看见反常足迹，再弄清动物为什么这样生活。允许耐心观察。 |
| 手艺与生活突破 | 20% | 4 | 让行家也有一次意外。让手感、声音或味道决定下一步实验。 |
| 隐秘奇遇 | 20% | 4 | 罕见行为碰上恰好的环境，眼前熟悉的地方突然多了一条路。保留一个只有当事人才懂的纪念物。 |
| 温情与灰度 | 10% | 2 | 给双方各一个说得通的愿望，决定之后仍能看见对方怎么生活。 |

先写下“我隔着半条街为什么会停步”“我亲手试了什么才知道更多”“我离开后还会记住哪一个声音”。不要求每条都有苦主、欠款或丧亲。连续两条不要复用起因、口头禅、解法和收尾。

## 四种语体与结尾的先后

按 Unicode 码点计数，含标点，不计运行时附加的检定标签。下表的长度由 [语体验收器](../src/domain/quests/seed/QuestVoice.js) 检查。口吻、逻辑和惊喜须由编辑逐路朗读。

| 交付字段 | 长度 | 怎么写 |
| --- | --- | --- |
| NPC 口述 `text` | 50–120 | 先招呼、避让、认错人或忙手边的活。给一个能回应的细节，等玩家取得信任再泄底。可打断自己、改口、说半句再补一句。估价师先报价敲槌，精灵巡林客先让你屏息，旅团厨师等你喝下第三口才肯听评价。 |
| 追踪目标 `objectiveZh` | 4–22 | 祈使句，动作加地点或对象。例“趁退潮前往外堤潮洞找塔利亚”。禁止对白、技术 ID、尚未到手的答案。 |
| 旅途笔记 `journalZh` | 12–160 | 玩家用白话记下已看到的变化和下一步疑问。汇合节点只能引用所有来路都知道的事。换区或等待时说清往哪里走。 |
| 物证 `clueFlavorZh` 和奖励 `flavorZh` | 各 8–120 | 黄字写一处可摸、可闻、会响的细节。物证能帮助推理，奖励能唤回一件往事。称号也要有风味。实际属性留给机制描述，目录里的降级奖励用自己的文字。 |

选择落地，先让最后一位在场人说 `reactionZh`（8–120 字）。接住玩家刚说的话，允许惊叫、笑场、讨还东西。玩家收起对白后才展示结局 `text`，写日后发生的具体改变，不能复制当面反应。当前对白可翻看最近 100 页已走过的笔记，禁止写出未遇到的剧情清单。

### 玩家手段与失败

- 每拍给 2–3 条真正能说出口的回应。关键决定尽量设三轨，分别让玩家直接动手、按自己的立场谈条件、凭专长或意外办法绕路。换一个故事要换手段。第一人称可以省略主语。“您先松手，我来接！”可以用。“玩家上前检查”“点击继续”或“替他选第二项”退回。
- `choice` 至少有两个不同的成功目标。禁用假分支、同句改标点、单按钮翻页和只有失败才能看见的第二条路。删掉选项标签再朗读，读者应能说清想做什么、在帮谁。
- 不手写方括号。运行时按 `skill` 的 `perception / persuasion / stealth / nature` 显示 [察觉]、[游说]、[潜行]、[自然]，按 `item` 的 `chisel` 显示 [物品：铁凿]。每次检定指定不同的 `failTo`。另保留无需专长的路。让失手触发尴尬的新线索、临时伙伴或偏门配方。别只扣钱重试。
- 发现机制只在私有配置中。公开对白、按钮、笔记、黄字、标题与余波不得出现幸运门槛、种子、几率、调参键和好感数值。新作禁止用 luck 作对话检定。不要写空泛预言、万能赞美、数字猎杀填充或说明书式结案。

## 可直接执行的最小样例

将下面的模块放在任务包目录即可使用。验收测试也会直接加载此代码块。示范包不要重复提交。跨区、多角色与持续后果见 [首包](../src/content/quest_packs/seed_unique_scenarios_pack01.js)。改正文时保留已发放的 ID。

```js
import { actor, beat, ending, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const town = 'kingdom_morningstar';
const bun = 'rew_lif_t0_stone_hearth_sourdough';
const kettle = story({
  id: 'whistling_kettle', title: '别碰那只铜壶', tier: 'emergent_local',
  trigger: { regions: ['wilderness'], timeOfDay: ['day', 'dusk'] },
  cast: [actor('polly', '波莉', '路边旅店老板娘', '每有冒险者推门就会多温一只锡杯，总觉得对方带了旅伴。', 'roadside', 'steam')],
  scenes: [scene('stall', 'roadside', 'c5_cul_earthen_stove_spiced_mulled_wine',
    'dry', 'pack_c2_culinary_tableware_feasts', 'prop')],
  beats: [
    beat('steam', 'choice', 'stall', 'polly', '听听吧台铜壶的口哨声',
      '刚在吧台坐下，铜水壶就吹起一段酒馆小调。老板娘波莉发誓壁炉底下的火早灭了。',
      '壶嘴探出半根湿蓝羽，正跟着拍子一抖一抖。',
      '嘿，冒险者，喝苹果酒还是听独奏？我也想清静做生意啊，可这铜壶天一亮就唱上了，火越灭嗓门越大。刚才有佣兵点首行军歌，它连副歌都没跑调！帮我看看里面藏着谁？', [
        ['coax', '我吹一声鸟哨，看壶里那位肯不肯合唱。', 'duet',
          { type: 'skill', key: 'nature', value: 2 }, 'crumb'],
        ['wait', '别打扰人家唱完。给我倒杯苹果酒就好。', 'concert'],
        ['open', '我拿碟子把盖支起来，它想飞就让它走。', 'flight'],
      ]),
  ],
  endings: [
    ending('duet', '它接上了！别停，你吹高音，我拿木勺敲酒桶打拍子！',
      '我和一只蓝雀在吧台合唱了半个下午。波莉换来排小铜铃，给它搭了个落脚架。', bun, town, 2),
    ending('crumb', '哈哈，你这声像营地开饭的铜锣！快拦住它，把我藏壶里的蜂蜜酥全叼出来了！',
      '我吹跑了调，倒替旅店找回包失踪的蜂蜜酥。此后客人一吹口哨，蓝雀就下来分饼干。', bun, town, 1),
    ending('concert', '坐稳，这首长着呢。来，先把你杯里的苹果酒续满。',
      '我们在吧台听完了整首谣曲。此后过路的吟游诗人总爱在这儿歇脚。', bun, town, 1),
    ending('flight', '慢走啊小家伙！哟，还留了根蓝尾羽。等我把这壶好好擦擦。',
      '蓝雀飞回林里。旅店安静下来，只有晚风掠过壶嘴时偶尔还响两声。', bun, town, 1),
  ],
});
export default {id: 'tavern_kettle_pack01', version: 1, quests: [kettle]};
```

## 数据包版本 1 与语体版本 2 的字段表

以 [SeedQuestSchema.js](../src/domain/quests/seed/SeedQuestSchema.js) 和 [StoryBuilder.js](../src/domain/quests/seed/StoryBuilder.js) 为准。标识符匹配 `^[a-z][a-z0-9_]{0,95}$`。包 ID 和任务 ID 在所有包中唯一。节点、对白、角色、场景各自域内唯一。角色名、职业、性格、台词、选项、结局须有实义中文。未知字段拒收。

| 对象 | 写法和约束 |
| --- | --- |
| 根 | `{id,version:1,quests:[...]}`。每条新 story 展开为 `id,title,voiceVersion:2,tier,worldSeedAllocation,triggerSpec,cast,scenes,start,stages,dialogues,rewards`。首行 beat 是 start。 |
| tier | `emergent_local` 地方事务、`rare_chain` 罕见支线、`mythic_omen` 预兆、`unique_scenario` 独特剧情。后两类每世界只能完成一次，禁止 repeatable。 |
| 分配 | `probability` 为 0 到 1 的每世界抽取率，默认 1。可选 `exclusiveGroup` 在同组仅保留一条。构造器把 regions 同步到分配层。非重复 cap 为 1，重复默认 365，展开后可调到 1 至 1000000 的整数。 |
| trigger | `minHiddenLuck` 取 0 到 1。概率为 `clamp((base + gain * luck ** exponent) * triggerMultiplier, 0, 1)`，base、gain 各 0 到 1，exponent 为 0.1 至 10。先验行为、地点与环境，满足后每游戏整点区间只抽一次。repeatable 为 true 时 cooldownHours 至少为 1，至多 87600。 |
| 角色 | `actor(id,name,role,traits,anchor,entry,assetId?,schedule?)`。默认人类，默认包 `pack_c2_races_classes_builds`。schedule 为时段数组，空表示全天。entry 为该角色的对白 ID，初场锚点须与场景相同。换装或外观用真实素材，不拼虚构 ID。 |
| 场景 | `scene(id,anchor,assetId,placement?,packId?,kind?)`。默认 dry、`pack_c2_relics_artifacts_curios`、clue。可追加 `props: [{packId,assetId,kind,x,z}]`，坐标是相对 NPC 的米数，各轴在 ±36 内。kind 可为 clue、prop、encounter。placement 可为 dry、quay、slope。 |
| 节点 | `beat(id,kind,sceneId,speakerId,objectiveZh,journalZh,clueFlavorZh,text,choices,requires?)`。kind 可为 dialogue、investigation、choice、stealth、combat、craft、escort、discovery。requires 由 lowTide、privateWorld、night 组成。每个节点都是一次对话决定，场景改变要去找下一人。combat 等为叙事类型，独立战斗或护送 AI 须另接事件，不能只写类型就承诺已触发。 |
| 选项 | `[id,text,to]` 或 `[id,text,to,{type,key,value},failTo]`。新作 type 只用 skill、item。数值范围 0 至 100。未达到 value 或缺少物品会走不同节点。物品检查不消耗。choice 至少两个选项、两个不同目标。 |
| 结局 | `ending(id,reactionZh,text,rewardId,factionId,delta,tradePriceDelta?,spawnFollowupHook?)`。delta 在 ±20 内，价格增减用小数，单次及累计限制 ±0.25。unlockFlag 默认 `任务ID_结局ID`。followup 写入存档，续篇用 trigger.afterHook 指定该键，只有出现相应结局后才进入抽取。引用不存在的键会被门禁拒收。rewardId 必须已注册，高稀有度受本世界可用池限制。 |

### 受控词表

- 地区有 `hub_grand_freeport`、`capital_morningstar_dawncrest`、`capital_emeraldbough_whitebirch`、`capital_copperanvil_ironvein`、`capital_ironthorn_frostgate`、`wilderness`、`deepwell`。私人荒野用 private_trail 或 glade 并写 privateWorld。当前地表适配器在地下暂停，勿交付仅地下触发的包。
- biomes 可用 ocean_coast、inland_lake、river_network、alluvial_plain、rolling_hills、alpine_mountain、snow_mountain、high_plateau、active_volcano、forest。按当前世界实际暴露的地貌选词，勿把植被直接当成地貌。天气用 clear、rain、storm、snow、fog。时段用 dawn、day、dusk、night。列表内任选，空列表不限，不同字段同时满足。
- behavioralHooks 全部满足。现成行为有 fished_during_storm、tended_stag、read_auction_marks，记忆 24 游戏小时。carried_item_tag 同时要求 trigger.itemTag。inspected_unmarked_shrine、spared_wounded_beast、entered_deepwell_solo、followed_caravan 需生产者调用 `seedQuestRuntime.record(hook)`，先证实接入再交付。
- worldStatePredicates 全部满足。每项为 `{key,op,value}`，op 为 gte、lte、eq。key 可用 factionTension、monsterPopulation、tradeShortage、routeDisruption、migration、lowTide、tremor。缺值不触发。tremor 需通过 seedQuestWorldSignals 提供。低潮默认每 12 游戏小时的头 3 小时。
- 锚点可用 nearby、roadside、auction、breakwater、tidal_cave、private_trail、glade。港口锚点要限定自由港。潮洞是外堤附近的退潮地点，作者需另给洞门等布景。encounter 可摆放生物模型，不能用它暗示已有战斗逻辑。
- 声望使用 kingdom_greyharbor_south、concord_emerald_bough、commonwealth_copperanvil、kingdom_morningstar。技能和物品只用上文的公开词表。现成奖励例有 `rew_ttl_t1_half_watch`、`rew_app_t2_whitebirch_dyed_shawl`、`rew_afx_t4_saltwind_surface_shift`。自定义奖励须先在奖励目录落地，不得改造已有奖励语义。

## 交付门禁

1. 扫描真实 pack 与 entry 的组合，运行 `npm run eng:quests`。脚本覆盖全部新包、六类信号下的十二组动态事件、物件和奖励引用、机制词缀、文案与图可达性。禁止闭环、孤立结局和无解路径。非地方故事至少三个演出节点、一个非纯对话行动、一个真实分支、两个结局。
2. 执行 `npm run eng:copy-ip`、`npm run eng:astra-standards`、`node --test tests/seed-quest-engine.test.js` 和两种构建。为新包补独立测试，强制概率只在测试夹具生效。走完每个结局，验证奖励回执、失败路线、跨区等待、重载后无重复结算。
3. 交付一份仅给审校者的分支表，逐条写下触发证据、手段和得失、现场可见变化及后续钩子消费者。正文不能出现调参说明。不要生成未遇到的剧情列表。
