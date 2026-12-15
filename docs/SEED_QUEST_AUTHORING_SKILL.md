# 烬冠之门支线制作与准入

## 交付给下一批作者

每批只新增 `src/content/quest_packs/seed_<主题>_packNN.js`，默认导出一个版本 1 的纯数据包。使用现成素材、奖励和下面的构造器。不要改注册表、开局、主线、契约或素材包。不要执行网络、计时器、随机数或其他副作用。构建时 Vite 收集同目录所有 `seed_*.js`，Node 校验器另按文件名排序从磁盘加载。直接用 Node 导入 index 的后备列表仅含首包。批量验收请运行命令行门禁。

每条先写三件事，谁今天付不起哪笔账，玩家能摸到什么证物，最后谁承担代价。决定真相之后再分支。给各人一个职业动作和一个不愿直说的事实。对白要能遮住说话人姓名仍分出职业。数目、路程、时刻和物证前后对齐。让落款、物价或下一次见面反映选择，拒绝无代价的全赢选项、换词重复、万能旁白、照搬外部作品专名、空泛预言、数字好感提示与猎杀计数填充。失败后给玩家一件仍然能做的事。公开文本不得透露隐幸运、世界抽取概率、未发现内容数量或调试键。

## 可直接执行的最小样例

下例作为结构示范，不要在多个批次重复交付。完整双人物、跨区、失败检定和隐藏剧情见 [首包](../src/content/quest_packs/seed_unique_scenarios_pack01.js)。所有中文行都由构造器生成对应的稳定 textKey。翻译改正文时保留 ID。

```js
import { actor, ledger, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const toll = story({
  id: 'reed_tally', title: '船票上多了一道剪口', tier: 'rare_chain',
  probability: .35, exclusiveGroup: 'reed_ferry',
  trigger: {
    regions: ['wilderness'], timeOfDay: ['dusk', 'night'],
    minHiddenLuck: .4, luckWeightCurve: {base: .12, gain: .4, exponent: 2},
    worldStatePredicates: [{key: 'tradeShortage', op: 'gte', value: 1}],
  },
  cast: [actor('qiao', '乔麦', '渡口收票人', '她把每张旧票夹进袖口，怕人看见上面的日期。', 'roadside', 'ticket')],
  scenes: [scene('pier', 'roadside', ledger)],
  beats: [
    ['ticket', 'dialogue', 'pier', 'qiao', '剪一次过一个人。可这张票，前后剪了两回。', [
      ['inspect', '拿到灯下，看看剪口。', 'edge']]],
    ['edge', 'investigation', 'pier', 'qiao', '瞧见没？一道是刀剪的，一道是牙咬的。昨晚抱孩子的女人没有钱。', [
      ['ask', '船东查账，你打算怎么说？', 'rent']]],
    ['rent', 'choice', 'pier', 'qiao', '我少领半天工钱就能补上。他要是知道孩子也坐了船，下回还得买两张。', [
      ['pay', '把缺的票钱放到匣子里。', 'coin'],
      ['mark', '把牙印描进账簿，叫船东当面说说孩子的票价。', 'rule']]],
  ],
  endings: [
    ['coin', '乔麦把票叠成小船，搁在空着的长凳上。', 'rew_lif_t0_stone_hearth_sourdough', 'kingdom_greyharbor_south', 1, 0],
    ['rule', '渡口钉了块木板。矮过木板的孩子都免票，乔麦少了夜班。', 'rew_skl_t1_river_channel_masonry', 'kingdom_greyharbor_south', -2, -.02, 'ferry_board'],
  ],
});
export default {id: 'reed_ferry_pack01', version: 1, quests: [toll]};
```

## 版本 1 字段表

以 [SeedQuestSchema.js](../src/domain/quests/seed/SeedQuestSchema.js) 和 [StoryBuilder.js](../src/domain/quests/seed/StoryBuilder.js) 为准。标识符匹配 `^[a-z][a-z0-9_]{0,95}$`。包 ID 和任务 ID 在所有包中唯一。节点、对白、角色、场景各自域内唯一。角色名、职业、性格、台词、选项、结局须有实义中文。未知字段拒收。

| 对象 | 写法和约束 |
| --- | --- |
| 根 | `{id,version:1,quests:[...]}`。每条 story 展开为 `id,title,tier,worldSeedAllocation,triggerSpec,cast,scenes,start,stages,dialogues,rewards`。首行 beat 是 start。 |
| tier | `emergent_local` 地方事务、`rare_chain` 罕见支线、`mythic_omen` 预兆、`unique_scenario` 独特剧情。后两类每世界只能完成一次，禁止 repeatable。 |
| 分配 | `probability` 为 0 到 1 的每世界抽取率，默认 1。可选 `exclusiveGroup` 在同组仅保留一条。构造器把 regions 同步到分配层。非重复 cap 为 1，重复默认 365，展开后可调到 1 至 1000000 的整数。 |
| trigger | `minHiddenLuck` 取 0 到 1。概率为 `clamp((base + gain * luck ** exponent) * triggerMultiplier, 0, 1)`，base、gain 各 0 到 1，exponent 为 0.1 至 10。先验行为、地点与环境，满足后每游戏整点区间只抽一次。repeatable 为 true 时 cooldownHours 至少为 1，至多 87600。 |
| 角色 | `actor(id,name,role,traits,anchor,entry,assetId?,schedule?)`。默认人类，默认包 `pack_c2_races_classes_builds`。schedule 为时段数组，空表示全天。entry 为该角色的对白 ID，初场锚点须与场景相同。换装或外观用真实素材，不拼虚构 ID。 |
| 场景 | `scene(id,anchor,assetId,placement?,packId?,kind?)`。默认 dry、`pack_c2_relics_artifacts_curios`、clue。可追加 `props: [{packId,assetId,kind,x,z}]`，坐标是相对 NPC 的米数，各轴在 ±36 内。kind 可为 clue、prop、encounter。placement 可为 dry、quay、slope。 |
| 节点 | `[id,kind,sceneId,speakerId,text,choices,requires?]`。kind 可为 dialogue、investigation、choice、stealth、combat、craft、escort、discovery。requires 由 lowTide、privateWorld、night 组成。每个节点都是一次对话决定，场景改变要去找下一人。combat 等为叙事类型，独立战斗或护送 AI 须另接事件，不能只写类型就承诺已触发。 |
| 选项 | `[id,text,to]` 或 `[id,text,to,{type,key,value},failTo]`。type 为 luck、skill、item。检查达到 value，失败走不同节点。luck 在 0 到 1，其余在 0 到 100。物品检查不消耗。choice 至少两个选项、两个不同目标。 |
| 结局 | `[id,text,rewardId,factionId,delta,tradePriceDelta?,spawnFollowupHook?]`。delta 在 ±20 内，价格增减用小数，单次及累计限制 ±0.25。unlockFlag 默认 `任务ID_结局ID`。followup 写入存档，续篇用 trigger.afterHook 指定该键，只有出现相应结局后才进入抽取。引用不存在的键会被门禁拒收。rewardId 必须已注册，高稀有度受本世界可用池限制。 |

### 受控词表

- 地区有 `hub_grand_freeport`、`capital_morningstar_dawncrest`、`capital_emeraldbough_whitebirch`、`capital_copperanvil_ironvein`、`capital_ironthorn_frostgate`、`wilderness`、`deepwell`。私人荒野用 private_trail 或 glade 并写 privateWorld。当前地表适配器在地下暂停，勿交付仅地下触发的包。
- biomes 可用 ocean_coast、inland_lake、river_network、alluvial_plain、rolling_hills、alpine_mountain、snow_mountain、high_plateau、active_volcano、forest。按当前世界实际暴露的地貌选词，勿把植被直接当成地貌。天气用 clear、rain、storm、snow、fog。时段用 dawn、day、dusk、night。列表内任选，空列表不限，不同字段同时满足。
- behavioralHooks 全部满足。现成行为有 fished_during_storm、tended_stag、read_auction_marks，记忆 24 游戏小时。carried_item_tag 同时要求 trigger.itemTag。inspected_unmarked_shrine、spared_wounded_beast、entered_deepwell_solo、followed_caravan 需生产者调用 `seedQuestRuntime.record(hook)`，先证实接入再交付。
- worldStatePredicates 全部满足。每项为 `{key,op,value}`，op 为 gte、lte、eq。key 可用 factionTension、monsterPopulation、tradeShortage、routeDisruption、migration、lowTide、tremor。缺值不触发。tremor 需通过 seedQuestWorldSignals 提供。低潮默认每 12 游戏小时的头 3 小时。
- 锚点可用 nearby、roadside、auction、breakwater、tidal_cave、private_trail、glade。港口锚点要限定自由港。潮洞是外堤附近的退潮地点，作者需另给洞门等布景。encounter 可摆放生物模型，不能用它暗示已有战斗逻辑。
- 声望使用 kingdom_greyharbor_south、concord_emerald_bough、commonwealth_copperanvil、kingdom_morningstar。技能可用 nature、stealth 或角色已有数值技能，物品使用库存 ID。现成奖励例有 `rew_ttl_t1_half_watch`、`rew_app_t2_whitebirch_dyed_shawl`、`rew_afx_t4_saltwind_surface_shift`。自定义奖励须先在奖励目录落地，不得改造已有奖励语义。

## 交付门禁

1. 扫描真实 pack 与 entry 的组合，运行 `npm run eng:quests`。脚本覆盖全部新包、六类信号下的十二组动态事件、物件和奖励引用、机制词缀、文案与图可达性。禁止闭环、孤立结局和无解路径。非地方故事至少三个演出节点、一个非纯对话行动、一个真实分支、两个结局。
2. 执行 `npm run eng:copy-ip`、`npm run eng:astra-standards`、`node --test tests/seed-quest-engine.test.js` 和两种构建。为新包补独立测试，强制概率只在测试夹具生效。走完每个结局，验证奖励回执、失败路线、跨区等待、重载后无重复结算。
3. 交付一份仅给审校者的分支表，逐条写下触发证据、每条选项的损失、现场可见变化及后续钩子消费者。正文不能出现调参说明。不要生成未遇到的剧情列表。
