# 烬冠之门支线制作与准入 v2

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
| NPC 口述 `text` | 50–120 | 先招呼、避让、认错人或忙手边的活。给一个能回应的细节，等玩家取得信任再泄底。可打断自己、改口、说半句再补一句。估价师先叫价，采脂人先让你屏息，厨娘等你咽下第三口才肯听评价。 |
| 追踪目标 `objectiveZh` | 4–22 | 祈使句，动作加地点或对象。例“趁退潮前往外堤潮洞找柳枝”。禁止对白、技术 ID、尚未到手的答案。 |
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
const tea = story({
  id: 'whistling_kettle', title: '请壶里那位出来喝茶', tier: 'emergent_local',
  trigger: { regions: ['wilderness'], timeOfDay: ['day', 'dusk'] },
  cast: [actor('tao', '陶小满', '茶摊掌柜', '有客来就多摆一只杯子，免得人家带了朋友。', 'roadside', 'steam')],
  scenes: [scene('stall', 'roadside', 'c5_cul_earthen_stove_spiced_mulled_wine',
    'dry', 'pack_c2_culinary_tableware_feasts', 'prop')],
  beats: [
    beat('steam', 'choice', 'stall', 'tao', '在茶摊听听壶里的口哨',
      '我刚坐下，茶壶就吹起了赶集的小调。掌柜发誓，壶底的火早灭了。',
      '壶嘴露出半根青羽毛，湿漉漉地跟着拍子直抖。',
      '客官，您喝茶还是听曲？哎，我也想光卖茶呀。天刚亮这壶就唱起来了，灶火一灭它唱得更欢。方才有人点了首送亲的曲子，它居然还知道从哪儿起调！您能替我瞧瞧吗？', [
        ['coax', '我学一声鸟叫，听听里面那位肯不肯跟我合唱。', 'duet',
          { type: 'skill', key: 'nature', value: 2 }, 'crumb'],
        ['wait', '我请它再唱一支。您给我沏杯凉茶就好。', 'concert'],
        ['open', '我拿碟子把盖支起来。它要走，咱们可别拦。', 'flight'],
      ]),
  ],
  endings: [
    ending('duet', '它接上了！别停，您唱高的，我拿茶匙敲低的。',
      '我跟一只青雀合唱了半个下午。陶小满拿茶叶换来一排小铜铃，给它伴奏。', bun, town, 2),
    ending('crumb', '您这声可真像开饭的铜锣。哎呀，它把我藏在壶里的点心全叼出来了！',
      '我跑了调，倒替茶摊找回了一包松子酥。此后客人一吹口哨，青雀就来分饼。', bun, town, 1),
    ending('concert', '您坐稳，这支有点长。来，我先把您的杯子斟满。',
      '我听完了整支送亲曲。从此过路的新人总爱在这里歇一歇脚。', bun, town, 1),
    ending('flight', '慢走啊！哟，它还给我留了根尾羽。等我把这壶好好洗洗。',
      '青雀飞回林中。茶摊安静了下来，只有风过壶嘴时还会响上两声。', bun, town, 1),
  ],
});
export default {id: 'tea_stall_pack01', version: 1, quests: [tea]};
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
