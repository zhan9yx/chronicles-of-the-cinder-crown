# Session 3 · 先登记，再写故事

按[总控执行单](../PRODUCTION_WORKFLOW.md)使用已审目录。动笔前确认[生物卡与行为](../voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md)、[物品与交互端口](../voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)的实际接入状态。只有外观或设定的内容须留可行替代路线。

**目标是让读者凭已经看见的事做决定。** 当角色能说“把那片壳泡进水里”，就不必先讲完它的学名、产地、评级和公会编号。首场尽量只让玩家记住一个陌生概念，先展示特征或后果，第二次才在有用的地方叫出名字。审稿时遮掉专名再读，若仍能判断人想干什么、物证能证明什么、失败要付什么，才算说清了。

## 五层维护目录

[机器读取入口](../../src/content/world_registry/index.js) 和 [校验实现](../../src/domain/world/WorldRegistry.js) 共用一份数据。用中文正名或别名查找，用稳定 ID 连接。正文不写 ID。全世界共用的条目只能引用同层或更通用的条目，依赖不能成环。既有地区文档提供在地语境，不强制其他世界采用同一王朝、币值或职业级别。

| 层 | 维护位置 | 回答的问题 |
|---|---|---|
| 00 | [共通常识](../../src/content/world_registry/00_foundation/common.json) | 人能做什么，谁能授权，规则有何代价，什么时候成立 |
| 10 | [地貌和栖地](../../src/content/world_registry/10_habitats/terrain.json) | 哪种环境，何时可达，如何受天气影响 |
| 20 | [生物](../../src/content/world_registry/20_ecology/species.json) | 住在哪，活着时如何辨认，能关联哪个生态原型或实物 |
| 30 | [材料](../../src/content/world_registry/30_goods/materials.json) 和 [常备物](../../src/content/world_registry/30_goods/supplies.json) | 物性、限制、产出、制作、购买、签发与检定 |
| 40 | [地方](../../src/content/world_registry/40_local/places.json) 和 [剧情特例](../../src/content/world_registry/40_local/quests.json) | 此地特有的名字、个体、证物、场景和结局来源 |

先运行 `npm run eng:world -- --find 灰白六方盐晶壳`。无结果时先查简称、同义词和普通物件。如果只是形容颜色、同一人物的口头叫法，沿用旧卡或补别名。会改变玩家推理、用途、取得条件、物价、身份或战斗行为的新东西必须先立卡。临时路人的名字、寻常凳子和雨声不用建词条。地区特例从 40 起步，跨区复用后再向上提，保留原 ID 与旧称。

### 一张可查证的卡

每卡包含 `id`、`nameZh`、`kind`、`summaryZh`。一句交代可观察的特征，一句指出限制或反例。补 `aliases`、`requires` 说明简称和前提。需要防漏的独特词写 `tracked:true`，包括剧情专名、罕见材料和同名易混物。编辑先在最通用的缺口立卡，再向具体物件推进。多人写同一主题时，由一名设定编辑合并卡片、检查重名和来源，编剧各自只写自己的稿和旁单。新增分册须同步更新入口、层级校验及 [工程目录](../../scripts/engineering/lib/world-catalog.mjs)，未加载的 JSON 会被拦下。

- `habitat` 可绑现有 biome，`creature` 必列非空 habitats。生态原型用 species，现有图形用 asset 的包与条目二元组。已有图形必须真实可用，天气或布局预览不能充当实物。故事里的独狼可依赖灰狼，伤痕不自动定义新种族。
- `material`、`item`、`prop` 至少有一个 sources 条目。每条写 via、from 数组和普通人能照做的 howZh。多条来源任选其一。掉落 drop 要求唯一生物及其真实栖地 where，特定 event 与 conditions 逐个引用已登记 rule。采集 gather 指栖地，craft 指全部原料，trade 指地点或职业，issue 指授权组织或职业。
- 剧情中现场接触或获赠还可用 scene 指向 `任务ID/场景ID`，或 reward 指向有可达结局发放的奖励 ID，核对中文名。单纯只见过一艘船无法把船放进背包。定稿前用物品实际生产或领取方式登记，入包时补精确场景或结局。若只有剧情现场一种来源，先登记该现场可达的环境与取得方式，入包时再绑定具体场景。禁止虚构商人、奖励或掉落兜底。
- 物品和材料只有显式 `checkKey` 等于自身 ID 才进检定标签。八种旧检定继续可用，新增盐晶壳，写新检定前必须展示玩家有可达来源，并留无物品路线。技能、掉率、任务稀有度不写进设定正文。

**盐池例**　先有潮汐、低水时段、连续晴日与蜕壳，再有潮间带、盐池、潮间沙蟹，最后才有灰白六方盐晶壳。沙蟹绑定 `pack_c2_fauna_natural_wildlife/c2_fauna_tidal_sand_crab`。退潮且连晴时拾取蜕下的旧壳，淡水可洗去晶层。所以验货能揭穿掺假，发现壳却不能证明沙蟹已死。设定卡只是物理底盘，故事本身仍须按 [短篇小说创作 Skill](../SHORT_STORY_CRAFT_SKILL.md) 写活人物、因果与分支余波，示范见 [晾盐人的工钱.md](../quest_stories/海岸/晾盐人的工钱.md) 与 [同名旁单](../quest_stories/海岸/晾盐人的工钱.world.json)。

[来源接口](../../src/domain/world/WorldSources.js) 的 `sourcesFor` 支持反查。权威事件处理器按实际观测提交 `{via:'drop', from:['sand_crab'], where:'salt_pool', event:'molt', conditions:['low_tide','dry_spell'], eventId:'shore_17_molt_2'}` 给 `collectWorldYield(inventory,actorId,event)`。库存通过原服务一次入账，每个角色和事件只发一次。事件 ID 要在重试时保持稳定。交易、制作、任务结算仍由各自系统执行。登记不会自动生成地图刷点、模拟天气历史或新增商店货架。没有真实生产者的物件只能先用于叙事，不能成为必经玩法门槛。

## 体量按玩家能走完的路线分档

以下是本轮起用的编辑尺度，后续用试玩时长和玩家的记忆负担校准。三个数都是最低线，取同时满足的最高档。全稿是去除标题和注释的汉字数，含全部分支。单线只算一条有代表性的合法游玩路线和共同开头。同行的失败经历可以计入，互斥结局、重复回看和备注不能相加。

| 标签 | 全稿 | 单线 | 单线场景 | 叙事判断 |
|---|---:|---:|---:|---|
| micro 微型事件 | 非空 | 有完整经历 | 可连续写 | 一桩眼前冲突，后果当场可见 |
| short 短任务 | 1,800 | 900 | 2 | 玩家完成一次行动，承担一次有区别的取舍 |
| medium 中型支线 | 4,500 | 2,400 | 4 | 新物证改变最初判断，玩家要处理自己上一轮行动留下的问题 |
| long 长篇任务 | 10,000 | 5,200 | 7 | 多轮目标变化，有不可逆承诺，前面的选择在更晚的地点或时刻兑现 |

**首批 20 篇先改标签。** 按给出的总字数，原 5 短暂列微型、10 中暂列短、5 长暂列中，暂无够长档的稿。拿到文件后再核单线和内容。拒绝补对白凑档、把同一段切成多场或把所有结局相加冒充时长。一个系列可以由数个短任务组成，罕见任务也可以很短。题材、稀有度、是否限时、篇章结构和体量独立。原有 25/50/25 配额取消。

## 从创作到发布（纯短篇小说 → 择优录取 → 任务拆解）

1. **设定查卡与补缺**　动笔前定好利害与关键名物，用 `npm run eng:world -- --find` 查词。没有对应卡就先由设定编辑补卡并核实来源。写作时新冒出的术语可用 `〔新词〕` 暂标，未登记或漏引会拦截，交稿前按自然语气去掉标记。未标注且从未登记过的中文新名词无法可靠自动识别，审稿人必须逐个追问生物、器物、机构、术式和特殊现象的出处、限制和说话者凭什么知道。
2. **阶段 A · 纯短篇小说创作**　编剧只管按 [短篇小说创作 Skill](../SHORT_STORY_CRAFT_SKILL.md) 在既定世界观里把短篇小说写通、写活、写抓人，**不接触引擎字段与任务 JSON**，严禁拿几百字设定测试夹具冒充故事。定稿存 `docs/quest_stories/主题/标题.md`：首行一级标题，场景与多条分支结局各自使用唯一的二级标题。设定编辑另存同名 `.world.json`，`terms` 写中文正名或别名，`route` 按一次合法游玩顺序写场景标题，`scale` 用上表标签，`questIds` 先留空数组。全稿达 1,800 字必须交代表路线。跑 `npm run eng:world -- --stories` 和 `npm run eng:world` 核验词条、零分号与档位。
3. **选稿门禁 · 独立编辑择优录取（未过审绝不进阶段 B）**　由独立审稿编辑按 [短篇小说创作 Skill §五](../SHORT_STORY_CRAFT_SKILL.md) 逐项把关：先查 R1–R6 淘汰红线（不知所云/谜语人、人物工具化、电报体/重度 AI 腔、低幼童话/说教结尾、设定夹具冒充小说、假分岔），再打六维分（总分 ≥ 24/30 且单项 ≥ 4 才录用），同时核实代表路线真能走通、没有灌水。不达标的稿件直接退修或淘汰，**绝不进入任务拆解**。
4. **阶段 B · 任务拆解与入包**　仅对**获批录用的短篇小说**启动拆解，用 [种子任务拆解与验收 Skill v4.0](../SEED_QUEST_AUTHORING_SKILL.md) 拆拍，完整保留获批对白与因果脉络。需要逐拍核对时采用 [中文拆解单](../SEED_QUEST_SCRIPT_TEMPLATE.md)，以顿号列出设定。此时回填旁单 `questIds`，允许一稿多章，每章只交给一份稿。在每个 story 传 `worldRefs`，各章并集须覆盖旁单。专名查依赖闭包，战斗生物、检定物品及场景证物要在对应章直接引用。战斗预览须与生物卡实物一致。改写存量也同样执行。初版 43 条旧任务仅原样免迁，另 6 篇样章已接引用，原样免补自由稿。禁止改旧稿指纹来跳过移交。
5. **Session 2**　缺实物时编剧写所需特征，结构化作者核实替代物，按 [交接约定](../SEED_QUEST_PIPELINE_AND_TRACKING.md) 在同一次入包把 40 层卡的 `request`、`scene` 和 `customAssetRequests` 对齐。模型落地前用真实回退，落地后核对 [队列](../voxel_v3/QUEST_CUSTOM_ASSET_REQUESTS.json) 中名字、目标包与使用场景。南沟牧车和白隼号底舱盖都已兑现，勿重复派工。大型场景还须过 [15](../voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md)。
6. **主控**　运行下列命令，再做独立盲读与两条互斥路线实走。目录、别名、依赖、物源、模型和任务交接失败时先改源头。生成队列之前会再次核对登记，不能用手改队列消除缺项。

~~~sh
npm run eng:world
npm run eng:quest-scripts
npm run eng:quests
npm run eng:quest-assets
node --test tests/world-registry.test.js tests/seed-quest*.test.js
~~~
