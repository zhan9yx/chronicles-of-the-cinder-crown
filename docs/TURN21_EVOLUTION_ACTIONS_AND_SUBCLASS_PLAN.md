# Turn 21 | The Seed 的个体成长、副职业与可见行为

## 0. 决议与交付范围

基线为 `bf0a818`。先读 [总控 §0 与二审](PRODUCTION_WORKFLOW.md#turn-20-review)，再读本方案和 [逐席授权表](engineering/astra_turn21_fleet.json)。这是实施前约定。文中新增接口、矩阵和目标数均待实现与验收。现有代码事实均按此基线，宿主报告另标。本文引用的字母均指 `WP-21` 后缀。

本轮验一条玩家能看懂的因果链。观察营地时能分清谁在倾听、分食、打手势。遇袭后射手失去拉弓能力会换招。活下来的同一个体能保留职责、升阶，极少数可经审批换种。队伍里有人学过垂钓，改做厨师后仍记得鱼获经验。读档后同一事件不会多出材料、名额或经验。

- Astra 定共用接口，AG 单线程接入口和终审。宿主分波开独立 `share` 写席承接 `neon-xhigh` 职责。只认每席 `writePaths`，同波只读开波基线。禁止子派、越锁修别人的模块或提前改共享入口。宿主逐包核差集、实际 diff、负例和真实调用，合入后再从新基线开下波。重型门禁由宿主统一串行。
- `src/contracts/**` 26 文件、`src/dev/showcase/dispatchedAnnotations.json`、八份既有草稿全程冻结。新功能默认为关闭。登记与启包经 §6 准入后可供目录、展馆和显式启用的世界使用，不能偷偷改变旧世界的招募池。
- 参考[进阶研究](architecture_research/04_monster_evolution_and_rank_role_research.md)、[副职业研究](architecture_research/05_subclass_system_research.md)、[动作研究](architecture_research/06_emergent_creature_actions_research.md)和[底层缺口核查](architecture_research/07_checklist_section1_remaining_gaps.md)。沿用现有规则、时钟、部位、库存、奖励、状态与视觉驱动。只为确有多方消费者的边界增加导出。

## 1. 从代码能确认什么

| 入口与实物 | 当前行为 | 交接点 |
|---|---|---|
| `src/ai/ecology/VariantSpawner.js:33–46,107–139`、`FamilyProfile.js:31,47–70` | T2 按 actor 抽 specialty，T3+ 强制 SUPPORT。T1/T2 存活赢两次可于日界升一级。非营地的专精、交涉和档数绑在一起 | A/K 拆开能力。V 持有角色，R 消费真实偏好 |
| `FamilyCatalog.js`、`families/WildPopulation.js:22,200`、`src/app/FamilyRuntime.js:17,78` | 7 营地、13 野外、10 家养。旧 residents 中同键 SPECIES 后覆盖。野外有模块级定义表，营地从首人推全营 | T 显式区分旧池与可扩展目录，V/AA/AB 逐 actor 取 spec |
| `src/core/creature_motion/FamilyCoverage.js:13–85`、`FamilyVisuals.js` | 默认按档位、外形、T2 专精与地域枚举。新包的 base/elite 不是任意拼接 | I/K 定义有限可达集，T/AC 验实，运行时替代不抵覆盖率 |
| `CampSimulation.js:714,1109`、`FamilyRuntime.js:98`、`WildernessStream.js` | 围火交谈和号角借用 roar。细分关注提示集中在 idle 下的 guard/listen。野外决定和家养回执缺少持续的画面消费者 | J/V 给出可见证据，AB 解析，AA 让实际对象播放 |
| `src/app/SeedSession.js:59,84,103`、`SessionServices.js` | 严格配置及 seedState 结构已有版本和摘要。现有压力片没有个体进化或职业选择的所有权 | W 独立预检，AF/AG 以真实世界身份接入 |
| `src/app/SeedQuestRuntimeAdapter.js`、`ResidentInteractions.js`、`src/ai/npc/LivingNpcEngine.js` | Turn 20 已具备显式人物绑定、调度门控、短期情绪与可选选择器观察 | S 读现成绑定和班次，禁以姓名或造型认人。新逻辑不另起 NPC 时钟 |

**二审后的相邻缺口**按错误类型分办。单菜服务空库存拒绝已修。`src/extensions/life/DiningSessionCoordinator.js:1298–1318,1368–1394` 在只有无实例堆、菜袋空时可能按 servingId 发 grant，`src/systems/FishingAndCookingSystem.js:16511,19375–19404,19475` 用新造 direct 标识核对，反而拒绝已扣餐份。Q 用可信桥接保存同一份旧堆凭据，按人、菜、原扣槽与兑换键核对。禁止清掉 UID 校验、玩家自报已扣或二次扣除。覆盖上桌后撤销、重试、热菜与酒馆菜。

`src/network/HostAuthoritativeSession.js:4194` 传函数。`HostRaidEncounter.js:210,230–232` 有读取器但策略帧退到 local。G 校正读取、冲突帧拒绝与换房清理。W 从 `SeedSession.raidOptions` 经 `RoomEffects.raidHooks` 传当前可选观察器，G/R 贯穿 `EncounterConditions.selectCombatTarget` 和两处调用。验证观察开关、异常、迟到、无效返回均不改变决定或多掷一次。R 复现 `tests/unified-world-integration.test.js:319` 宿主所报近身熊回退 attack，查技能、距离、部位与时间线，保留原断言。拍卖行资产另见 §8。

## 2. 级别、职能和标签各管一件事

| 轴 | 权威输入 | 允许影响 | 不允许推导 |
|---|---|---|---|
| 级别 `tier` | 旧 T0–T4、ring、容量、allowedTiers、全世稀有账本 | 威胁预算、晋阶槽和明确的外观档位表 | 领袖职能、名字、支付权限 |
| 职能 `roleId` | 每族权重、最低阶、解剖和装配可行性 | 站位、岗位、已授权动作的偏好 | 凭空授予技能、弹药、治疗、装备 |
| `tags` | 独立要求、智力与群体许可，可为空或多项 | `tactician` 评估侧翼、掩护与撤退。`commander` 仅在占用指挥席时分派或召回 | 自动当首领、自动获得协商或冠名权 |
| 体貌与行为 | `familyId` 卡、`speciesId` 行为、完整 look、真实装备、当班 duty | 骨链、挂点、材料和当前任务 | 从头冠、职业字符串、肤色或 anim 反推战力 |

**A → K/R/V。** `createRolePolicy({roles,tags,pools})` 编译不可变表，返回有 `resolve({speciesId,tier,actorId,capabilities,roll,previous})` 的对象。成功为 `{ok:true,roleId,tags,legacyRole}`，失败为 `{ok:false,reason}`。各池必须显式允许能力和可用退路。未知键、重复 ID、负值/非有限权重、总重为零、自相矛盾前置在编译时按路径拒绝。穷尽合法候选才走已声明的 none，无退路拒绝该选择。扩一种角色只加定义、池和可测的行为策略。不可执行的策略不进入抽取。

| 首批职能 | 合法证据与行为 | 对旧战斗 role 的有损投影 |
|---|---|---|
| `none` | 杂兵或本能型，沿物种自身技能，不分专业岗 | DPS，决策仍读 none |
| `warrior` | 近身进攻、补位 | DPS |
| `tank` | 盾或合法护卫手段，保护同伴、牵制 | TANK |
| `archer` | 独立物理远程，有弓和完整拉弓链才射击，近身换位 | DPS |
| `assassin` | 有隐蔽接近和合法快攻，绕侧、脱离 | DPS |
| `mage` | 已授权法术或控制手段，按射程控场 | CC |
| `healer` | 已授权可用的援护技能，重验同伴状态 | HEALER |

旧 `heavy/shaman/mage/archer` 只在适用的旧记录按明确来源映射，不从 DPS 猜新职能。`SUPPORT` 等原值按旧路径保留。T0 默认 none，T1 起可依族配置。最低阶是池约束，不能用固定 T2 条件。野兽可只保留本能。`campEligible` 仍查敌对、营地和准入档，扩展族能交流也不自动获得营地。

**K → AA/V。** `rollCamp` 可选 `rolePolicy`，原 `loadouts(speciesId,biomeId,tier,actorId,selection?)` 与 `catalogLoadout(spec,biome,tier,actorId,roll,selection?)` 仅加末参。先按可提供的部位/装备类别选职能，再核实实际装备和技能，不可实现时按稳定顺序改候选并记录原因。缺新配置时连旧调用参数、候选顺序、随机键、返回形状也保持。启用时使用原 host roll，以世界、actor、策略版本、轴和标签名分域，先排序再采样，禁止借用 tier/morph 的随机序列。晋阶先保留仍合法的职能与标签。受伤只改变可执行集合，不永久洗职。稀有请求仍按整批排序批准，T4 的 `lord:<speciesId>` 死后也不能重抽。

启用时 K 随 roster 另交私有 `selections:[{actorId,roleId,tags}]`，按 actorId 排序，V 按 ID 关联，禁止依赖数组位置。AA 向 R 和 AB 传只读选择结果，旧 actor 只投影 legacyRole。外观解析 `familyLook(spec,appearance,selection?)` 可经已验的永久形态与职责选择对应款式，只有 §7 的 members 持久化额外身份。不得向冻结的 Actor 或 Appearance 塞入私有选择表。

示范用具备射术的猪头人营地。T1 同档出现一名战士与一名射手。T3 的射手可叠加两个标签，换班后保留战术偏好但失去下令席位。R 在 `listLegalMoves` 和授权技能过滤后才评分，开弓前重验右臂、双手占用、射界、距离、冷却和目标。拉弓失败可换位或待机，不补一次普攻。双模式、人控、四队 24 席与同帧仅推进一次的约束照旧。

## 3. 进阶与进化

### 3.1 三种变化的单一写入者

1. `promoteSurvivors` 仍处理同族升阶。关开关时保留旧两胜、日界、配额规则。新分支按 actor 取档位表与独立职能。V 在同一日界先固定已确认事件和候选，再处理已获准的永久变化，最后处理未使用证据的普通升阶。同一人同一日界最多一次永久变化，拒绝不吞证据。
2. B 的 `compileEvolution({nodes,edges,conditions})` 只读编译有向无环图。节点是行为种与可选的永久形态，边含 `id/from/to/trigger/priority/when/cost`。节点和目标外观须存在，校验重复、环、悬空、非法费用、不可达条件。`evaluate({member,facts,trigger,day})` 按优先级降序与 ID 升序返回候选和逐边缺口。条件只读可信快照，`all/any` 非空，深度最多 4、总节点最多 32，缺值不匹配。没有出边则不可进化。增加触发器须给来源、时效、去重、消耗语义和拒绝测试。
3. Z 的临时形态只读已有 `StatusEffects` 的有效源、起止秒与撤销。示范狼人受到限时状态影响时改姿态，过期、解除或读档跨过截止点即还原。不得重复应用有效值、重置生命、写永久图或多生成个体。月相等未经权威时钟证实的条件不推断。

### 3.2 可直接复现的规则与事务

- **命名边**。`lizardfolk` 卡的 `lizardfolk_stalker` 在已验证的保卫事件后，存活、非战斗、在同域可交互范围且无在途变化时，允许查询指定 `dragonkin` 边。需本世界显式授权、许可额度和一个目录中可扣的催化物。由 AF 的示例配置绑定真实物品 ID 和库存槽，身份及权限用本地可信注入。任何玩家或 NPC 默认均无命名权。命名行为凭许可和稳定名号 ID 计次，显示名不能当权限或唯一键。成功保留授名者、受名者、来源与名额，不引入自动奴役或阵营变化。
- **独立历练边**。示例选 `boarfolk` T1 `base`，两次不同的成功保卫加另一次已验证觅食，可在日界转成本族 `long_tusks`，限 I 校验通过的目标元组，消耗对应证据。无命名许可也能走该独立边，不可借此达成命名专属目标。同一命令、同一击杀衍生的重复事件不累计。两条示例在启用的生产配置和集成测试中都要可达。
- **驻留特例**。蜥蜴人自然池 `swamp/river/river_network` 与龙人栖地不相交。保留原营地、位置与归属，按经验证的变身回执允许该个体驻留。目标外观使用 I/T 指定的合法目标外观环境键，与真实场址分存。驻留校验须查源、目标、actor、营地与版本，禁止伪造 `biomeId` 或放宽招募池。没有可安全落足的体型、可用元组、完整的部位和装备迁移映射就拒绝。

**V 与 Z 由 AF 装配。** `readMember({campId,actorId})` 返回版本、存活、种、阶、职责、伤残、装备、可用证据的只读快照。`prepareMemberChange({campId,actorId,expectedRevision,next})` 返回拒绝或单次同步票据 `{ok:true,commit,rollback}`。准备不发布，提交再对版本、域、槽位、在场与锁核验。撤销可恢复已暂提交的值直至外层完成，重复撤销无副作用。V 和 Z 同波按此接口各自注入测试，禁止互相等待源码。

**Z → AF → AG。** `createEvolutionTransaction({rules,members,inventory,ledger,authorizeNaming})` 提供 `preview(request)` 与 `commit(request)`。请求只含 `worldId,commandId,actorId,campId,edgeId,expectedRevision` 和可选 `titleId`，发起者取自当前可信上下文。`authorizeNaming({worldId,issuerId,actorId,edgeId,titleId,day})` 只能只读同步返回明确的 `{ok:true,permitId,revision}`，提交时重查并在同一账本内核销。无端口、抛错、thenable、过期、额度不足、跨世界、重入一律拒绝。禁止把函数或授权结果直接从 UI、档案或联机载荷反序列化。

按世界、发起者和命令查去重，完全相同返回原回执，不同载荷拒绝冲突。先锁定成员与名额，建库存和账本保存点并延迟事件，精确扣料，核对实扣数与身份，提交成员、费用和有限回执。失败逆序回滚，检查回滚结果，禁止先发奖励、改名或换网格。成功保留 actorId、HP 比例、伤残等价部位、记忆、羁绊和所有权，不能复活、复制装备或侵占唯一席位。事后才发布并异步重绑外观，旧柄晚到要释放。展示失败可重试，不能再扣费。两人抢同一名额、扣后注错、旧版本、换区和读档重试均为必测。

## 4. 副职业与经验归属

取调研 05 中“一项活跃专长、身份独立、能为同伴提供具体帮助”的部分。战斗主职、`subclassId`、出身、装备许可、NPC 岗位各按原系统。玩家与居民共享查询和工艺标识。一个人可保留多项熟练度，当前世界最多激活一项，允许空槽。基本采集、吃饭和原已解锁配方始终可用。切换保留进度，停用旧专业提示。首批特长为能使用已知材料给出工序、用途或适岗提示，禁隐藏掉落透视、直接加伤或复制产物。

### 4.1 六张表的唯一对照

D 的 `professionCatalog.resolve({source,id,operation?})` 按来源和原 ID 查不可变条目。结果含 `professionId` 或空、`kind`、可选 `roleRef/qualification` 和原因。支持精确映射、仅岗位、资历、仅旧值、待核五类。逐表枚举，未映射 ID 具名报告，禁按中文或子串猜测。生产目录只依赖纯数据，由测试读真实六表核漂移。

| 来源 | 处理 |
|---|---|
| `HouseholdGraphGenerator.CRAFT_PROFESSIONS_CATALOG` 18 | household 的 `retired_tailor/apprentice_tailor` 同归 `tailoring`，资历单列，岗位、产消与公会键不动 |
| `ActorDisposition.PROFESSION_PROFILES` 20 | 行为基准继续按旧值，包括 guard、merchant。无制造或雇佣权推断 |
| `HiddenAffinityAndNpcLifeAI.NPC_LIFE_OCCUPATION_CATALOG` 16 | 保留 occupationId，S 按显式居民绑定读取，歧义只显示旧岗位 |
| `LeasablePremisesAndShopkeeping3D.PREMISES_STAFF_ROLES_LIST` 6 | 店员岗位与个人能力分别验证。cook 候选要查厨艺与在岗资格，clerk 不自动学工艺 |
| `ProductionService.PRODUCTION_DOMAINS` 6 | mining/metallurgy/alchemy/cooking/farming/crafting 是工序域，细分按实际完成类型和已登记站点查表 |
| `RewardCatalog` 的 profession_art 与 `RewardGrantService.js:1813` | cooking、farming、tailoring 对照既有键。masonry_farming、martial 等复合或非生活键保留原语义，不拆成多份经验 |

沿用 `world_registry/00_foundation/common.json` 中的 `tailor/farmer/fisher/smith/alchemist` 等已有 role 卡做语义引用。无精确卡可不填，innkeeper 不能替代厨师。`world_registry/index.js` 与 `scripts/engineering/lib/world-catalog.mjs:14–23` 约定七份文件，不加新层或第八份表。T 只补既有 species 卡的行为键。首批可激活 `cooking/fishing/farming/tailoring`，畜产沿用 farming。前三项接真实生活进度，裁制走已有技能奖励或确认的 NPC 身份，未接的工种不得伪造升级来源。

### 4.2 记账与实际使用

- P 的 `createProfessionProgress({catalog,...})` 受理 `recordCompletion(receipt)`、`read(subject)` 与保存点。Q 经借入的完成端口提交 `{worldId,actorId,commandId,operation,stationId,stationRevision,sourceId}`。`sourceId` 指向已提交的工序或可定位的最终收获回执，非工位活动用其自身来源及单调修订，不编造工位。P/AF 只从可信生产者取回数量、结果与原 XP，调用者不能传加点值。以世界、实际角色、来源、命令、工序和修订去重，重复命令变载荷拒绝，跨站、跨人、跨世界或过期凭据拒绝。没有稳定完成证据只保留原玩法并报缺口。
- `ProductionService.js:1095` 含 command、stationRevision 和事件 actor。内层 `economy.production_committed` 可晚于保存点被撤销。P 提供可延迟发布的只读凭据，Q 以外层材料、工具、成品与旧 XP 全部成功为界，确认回调只走一次。拒绝、失败但收费、预览、撤销、重复领奖与重播均不得推进。生产失败须回滚提前增加的旧 XP。外围投影失败保留可重试凭据，不能重做已经成交的工序。
- 钓鱼站在 `FishingAndCookingSystem.js:14884,14961,16007` 借用 farming，按真实钓获给 `fishing`。核对该次 commit 返回。烹饪检查 `17001,17265` 的最终出品，农收和畜产检查 `FarmingAndHusbandry3D.js:7931,8212,9069`。既有 `anglerXp/culinaryXp/farmingXp` 及等级按同一原规则单向投影，缺归属不可迁。首次仅对有明确所有人的旧数据登记基数一次，以后只结该角色确认的增量，保留原等级边界和单次产量上限。奖励解锁合并配方及 `masteryFlags`，不自动激活，不把每份产物又当一张回执。
- X 的 `createProfessionRoster({readActive,store,progress,...})` 给面板 `list()` 和 `select({professionId,expectedRevision})`。须为当前人控角色、有真实护照、已取得资格、安全地点、脱战、没有未结工序。AG 提供真实地点与会话，缺证据拒绝。成功后 HUD 出现对应材料用途，关闭开关、换人、切职或退场立即移除。举例，战士完成钓获能选择垂钓并查看已知鱼获的处理用途，切到庖厨后可看已知配方的食材匹配，战斗子职不变。禁用状态、原因和未写回状态可见，失败不抢先改 UI。
- S 的 `ResidentProfessions` 以真实 residentId、雇佣关系、作息和工作位查询同一目录。一个在岗裁缝可指出布料用途并匹配工坊，退休者可谈旧手艺，不能占用工位。无绑定、离岗、访客、越层、冒名拒绝提供岗位能力。旧居民身份只提供有来源的资格，不填猜测的经验；新增 NPC 进度按本世界居民存，不写玩家护照。展示只能读已知事实，不产生订单、物品、私有报价或新仇恨。
- `src/contracts/Passport.d.ts:107,228` 已有 `professionProgress[{professionId,rank,experience,masteryFlags?}]`。不加字段。X 用真实 active passport ID 和修订，禁止失配时找第一人。`ProfileRosterStore.updateCharacterPassport(...,{expectedRevision})` 是异步写入。将本次已确认的绝对目标与持久化高水位取大、标记去重并保留未知项，禁止重复累加全量旧 XP。冲突重读后按同一目标重算，禁止覆盖其它字段。未确认目标随世界片保留 pending，按角色串行重试，迟到回调需同时匹配世界、护照、会话代与请求版本。不承诺离线多世界并发增量合并。

## 5. 从活动到画面的共用接口

### 5.1 两层词典

基线 30 族有 **86** 个不同 `animationMap` 活动，压成 **17** 种 clip。`CreatureActions.actionNames` 的 31 键及前五槽 `idle/walk/run/attack/special` 原样保留。`SpeciesEcology.validateSpecies` 对基础 clip 的限制继续有效。活动、姿态原语和伤害技能分层。新增动作不得直接塞入旧协议、`spec.animationMap`、装备能力或 `Actor.availableActions`。

- C 交 `creatureVocabulary.resolve({key,baseClip,binding,context})`，成功返回 `{ok:true,key,baseClip,channels,phase}`，拒绝带 `reason,fallback`。每项登记所需链、挂点、环境、单次/循环、三段时间、优先级和有限退路。未知、别名环、覆盖标准键、未绑定实现要明确拒绝。纯数据与能力判断无反向驱动依赖。N 在绑定时提供实现表，禁止按模型 ID 正则发能力。
- 保留 `actionAliases` 和六个已存在的条件动作 `trot/gallop/crouch/sit/lie_down/preen`，分别验有蹄步态、身体链、椅面/背部支撑或翼颈。六种变体 `alert/attack_thrust/attack_sweep/attack_cleave/attack_smash/attack_cast` 按真实 hearing 或 handAction 绑定启用。原有 12 个包装中的 `dash/curl/pulse/headbutt/stand/charge` 与两件鹿的 `rest` 须逐个证明实现。只有确实映射到 sleep 的鹿才承认 rest 别名。
- O 修 `phase2Wire.js:553–558,602–607` 描述及句柄两次过滤。按基底、最终覆写、实际柄和已注册能力核对，保留可执行变体。声明是候选，运行时交集加已绑定程序能力才可见。保留冻结句柄、this、槽位、顺序和释放。`:633` 与 `creature_families_core/index.js:137` 不得先实例化已被替换的旧 goblin 精英。load、registerInto、entries 三者一致，其他包原有额外加载、作用域及清理照旧。禁止顶层 build。
- K 与 O 使用 C 的同一分类。K 在 `checkFamilyModel` 和 `catalogModel` 先查基础动作下限，再分开核验有条件的附加键。给旧 `actionsFor` 的 declared 只含 31 键子集。不能因多一个 alert 拒掉整件，也不能让 alert 代替缺失的必备 clip。旧五槽与实际可播集合分开比对。

**以下键是本轮原语，按族和场景组合。** `look` 等为表现层局部名称，`guard` 等同名活动由矩阵显式翻译。战斗伤害与实际位移仍由原系统裁决。

| 求解器 | 原语与可观测区别 | 约束与替代 |
|---|---|---|
| L 感知 | `look` 定向，`scan` 搜索摆头，`listen` 偏头停顿，`sniff` 低头短嗅 | 头/颈或定向躯干。双耳独立才有耳动，未看见的目标禁透视，失去来源转 scan |
| L 社交 | `speak` 断续开颌伴手势，`nod` 短点头，`offer` 递出，`claim` 护住，`yield` 撤手避让 | 看得见同伴或资源。无颌只用明确手势，无手用侧身或回望，不再默认 roar |
| L 警戒与工具 | `signal` 指派，`horn` 举号，`check` 检修，`parley` 亮掌，`glance` 回望 | 已占用手禁止复用，号/铃/岔路须有真实绑定与公开证据，缺工具只能示意或环视 |
| M 取食 | `sip` 触点啜饮，`chew` 咀嚼，`ruminate` 间歇横颌，`peck` 快速啄回，`root` 拱探 | 口鼻、喙或口器和目标表面。锚点别名按显式标定归一，触不到改为定向观察 |
| M 休息与情绪 | `wake` 伸展，`settle` 降姿，`bask` 展体，`groom` 整理，`scratch` 蹭抓，`startle` 受惊，`relax` 放松 | 支撑面、脊背及可用肢体，缺链降为有证据的局部反应 |
| M 群体与劳作 | `brace` 护挡，`huddle` 收拢，`pull` 负重，`unload` 卸载，`refuse` 犟停，`nest` 伏巢 | 同伴、幼崽、巢位或负载由领域给出，不能从姿态反造驯服、产蛋或资源 |
| M 特殊体态 | `hop` 屈蹬收腿，`dig` 刨掘，`shed` 松壳，`weave` 顺序探丝，`hang` 倒悬，`fan` 展翅，`coil` 盘曲，`drift` 浮动，`turn` 摆尾换向 | 按足、翼、节链、壳、尾或浮核分配。缺支撑不悬空，缺位移凭据不跳离原位 |
| N 装备 | `draw_bow` 双臂拉弓，`guard_shield` 单侧格挡，兼容现有手持攻击变体 | 由真实 `bow_projectile/guard_parry` 等已授权动作和装备挂点驱动，只读 timeline。丢失武器、断臂立即撤回 |

### 5.2 一次决定只呈现一次

1. J 的 `activityMatrix[familyId]` 以卡 ID 查表，含 `social,routines,reactions`。每项明确 `activity,trigger,anchor,primitive,requires,fallback,exit`。按实际族与活动逐对覆盖 86 键的全部使用处，区分既有位移/战斗基底与叠加原语。已有合法位移可显式仅用 baseClip。禁止把未声明活动一律改成 idle 来充数。相同名字跨族可有不同实现。
2. V 在营地、交涉和资源仲裁后交可见事实，T 在野外日程/刺激后交决定，AB 从 `AnimalBonds` 接真实照料与工作结果。`noteAttention(frame,decisions)` 每项沿用 `actorId,activity,clip`，可带 `cue:{sourceId,startSimMs,endSimMs,anchorId,targetId,phase}`。只许可见的目标与已验证的本地锚点。欺诈的征兆以公开 tell 为准，不能解析中文或暴露真实意图。无空间证据走退路。一个来源同 actor 同 tick 去重，下一帧续播须保持原起点，暂停不推进，离场、变身、过期、打断清理。
3. N 交 `familyBindings` 给 AB 默认编译，显式注入优先。`BodyBindings` 绑定实际关节、父链、正侧、限位、局部轴、装备槽和动作能力。拒绝空骨、单骨重复充两侧、伪挂点、断链及未测的跨原型覆盖。`limits` 用已有语义，对 `jointLimits` 做带诊断兼容，冲突不静默放宽。放样、耳、颌、独立翼链与手持点按 LOD 分验。
4. L/M/N 共用 `sampleSocialPose / sampleHabitPose / sampleEquipmentPose(input,out)`。input 只含绑定的索引、目标局部坐标、基础姿态、相位、遮罩、强度与必要接触证据。向复用的 out 写相对绑定姿态的有限旋转和权重，报告实际使用链或拒绝原因。U 在 `CreatureMotionDriver / FittedMotion / VoxelV3RigKernel` 合成，死亡/失衡/受击优先于战斗窗口，其后按已占通道排接触、负重/步态、社交、感知、呼吸。移动保留下肢步态，退出归位。每骨每帧只最终提交一次，不写根位置、碰撞、世界事实或技能时钟。
5. 相位采用进入、保持、退出，单次按绝对模拟时刻，循环以 `phaseFor(instanceId)` 错开。复用 CCD，关节限位后重新测末端残差和足底支撑，超出标定容差切回安全基底并报告。原柄、无 DNA 旧柄、`bindMotion` 场景克隆应有一致能力判断和独立实例时钟。绑定时缓存，禁止逐帧造骨表/遍历全目录。保留 `animationDue` 和 95 米远距停算。快进、分合帧、暂停、画质和观察器不改权威随机序列。
6. AA 消费 `population.step` 与 `population.visual(appearance,lod)`，按真实位置和身份挂载、更新或复用实体。家养对象已有句柄就借用，无真实外观/位置只报缺口。禁止第二单位、第二位移写者、每 tick 重建或重复更新。AB 维护 `FamilyVisuals` 的实际结果、回退原因与释放。Y 在 `MotionPreview`、`assetViewerApp` 只列可用动作，旧头像分支不变。临时椅面等预览量具必须标注，不能作为生产可用证据。

**同波交接口。** L/M/N 的 input 至少有 `key,binding,basePose,phase,u,weight,mask`，可选 `targetLocal,surface,timeline`。phase 取 `enter/hold/exit`，u 与 weight 在 0 到 1 之间。通过 U 提供的 `out.add(jointIndex,rx,ry,rz,weight)` 交弧度增量，整次被拒就丢弃本次缓存。N 的声明与 C 的词典校验保持单向依赖。AA 继续按 `{wild,domestic}` 读取决定、外观与事件，AB 允许在 `visual` 原两参后增加只读选择上下文，省略时保留原行为。同一席缺少下一波接口时用契约夹具，AG 必须替换为真实对象重跑。

## 6. 逐族动作矩阵与扩展准入

每行是最低内容要求。前两项为可区分的非战斗表现，第三项为另一个可观察的刺激与反应，最后一列给出关键绑定缺失时的安全退出。表内键对应 §5 原语或既有合法基底，动作由活动与真实证据选取。没有道具、资源或另一主体时不作接触。缺能力的 LOD 须显式报降级，不能把两个改名的 idle 或仅调速当成通过。表中营地为 `camp`，家养为 `domestic`，其余按列入野外。旧族维持已登记关系。新营地按敌对池，树精灵、树人和雪豹等按卡片保持中立，不能因为有战斗表现自动开战。

### 6.1 既有 30 族

| 卡 ID | 社交 | 日常一 | 日常二 | 刺激与反应 | 关键能力、缺失退路 |
|---|---|---|---|---|---|
| `goblin` | camp | 火旁主讲 speak | 听众 nod | 同伴获食 offer | 颌/空手与同伴，缺人 scan |
| `skeleton` | camp | 壁龛复起 wake | 值哨 scan | 异响 signal | 肩链与哨位，缺臂 look |
| `lizardfolk` | camp | 暖石展背 bask | 芦苇伏身 settle | 交涉 parley | 脊背与可用手，失去接触 glance |
| `orc` | camp | 集结 signal | 守粮 claim | 听号 brace | 臂链与粮位，目标失效 scan |
| `kobold` | camp | 修铃 check | 夜巡 listen | 足迹 sniff | 铃与手，缺铃 look |
| `zombie` | camp | 游荡 scan | 伏守 settle | 声源侧转 turn | 躯干与可走面，失去来源 idle |
| `ogre` | camp | 闻食 sniff | 抱食 claim | 同伴退让后 chew | 颌与已获份额，未获食 look |
| `wolf` | pack | 低首循迹 sniff | 泉边 sip | 同伴侧翼信号 glance | 吻与泉，失迹 scan |
| `bear` | solitary | 蹭树 scratch | 饮泉 sip | 幼崽受扰 brace | 背/吻与树干，缺树 look |
| `wild_boar` | herd | 拱土 root | 泥浴侧卧 settle | 异响 startle | 吻与泥面，缺泥 sniff |
| `deer` | herd | 吃草 chew | 饮水 sip | 异响 listen | 耳对与头，缺耳仅偏头 look |
| `hare` | solitary | 低伏 settle | 啃草 chew | 动静 listen | 耳与颌，缺耳 scan |
| `red_fox` | solitary | 闻迹 sniff | 侧耳 listen | 惊扰 glance | 颈与痕迹，失迹 scan |
| `sparrow` | herd | 枝上 settle | 啄粒 peck | 惊飞前 fan | 喙/翼与枝，缺栖点保持合法飞行 |
| `frog` | solitary | 蹲伏 settle | 探食 peck | 受惊陆上 hop | 后肢与已选落点，无落点保持蹲伏 |
| `brook_fish` | herd | 逆流 turn | 取食 peck | 惊群 veer 叠 turn | 身尾链，无目标保留 swim |
| `sand_crab` | colony | 筛沙 dig | 安静蜕壳 shed | 足迹接近 brace | 钳/节足与沙面，缺壳链 settle |
| `slime` | colony | 漂移 drift | 聚团 huddle | 受扰收缩 brace | 核心与同伴，单体 drift |
| `cave_spider` | solitary | 织网 weave | 伏击前 settle | 网震 turn | 节足与真实网点，缺网 scan |
| `giant_bat` | colony | 倒悬 hang | 离巢展翼 fan | 强光 turn | 足链与顶面，缺支撑保持合法飞行 |
| `hound` | domestic | 嗅迹 sniff | 警戒 listen | 安抚 relax | 颈与照料者，不可达 look |
| `cat` | domestic | 理毛 groom | 晒背 bask | 鼠声 listen | 颈/前爪与支撑面，缺爪 look |
| `horse` | domestic | 放牧 chew | 快步 trot | 上鞍负重 brace | 蹄链与鞍，缺鞍保留 walk |
| `donkey` | domestic | 驮载 pull | 卸货 unload | 强迫超负荷 refuse | 背链与货物，空载 relax |
| `cattle` | domestic | 反刍 ruminate | 耕地 pull | 饲槽可用 sip | 颌与轭，缺轭 walk |
| `sheep` | domestic | 食草 chew | 靠群 huddle | 受惊 startle | 头与群邻，孤立 scan |
| `goat` | domestic | 探枝 look | 嚼叶 chew | 拥挤 yield | 颈与枝叶，够不到 scan |
| `pig` | domestic | 拱槽 root | 泥浴 settle | 抢槽失败 yield | 吻与槽，缺槽 sniff |
| `chicken` | domestic | 刨土 dig | 伏巢 nest | 巢边动静 fan | 足翼与巢，缺巢 scan |
| `duck` | domestic | 浅滩 peck | 栖巢 nest | 鸭群聚合 huddle | 喙与浅滩，深处保持 swim |

### 6.2 新 19 族

| 卡 ID | 社交 | 日常一 | 日常二 | 刺激与反应 | 关键能力、缺失退路 |
|---|---|---|---|---|---|
| `antfolk` | colony | 掘工 dig | 巢卫交接 signal | 巢口受扰 brace | 臂/头与巢口，缺触角仅头部定向 |
| `bandit` | camp | 高处 scan | 分赃 offer | 交涉时回望 glance | 手与公开路径，无证据 parley |
| `boarfolk` | camp | 闻粮 sniff | 护粮 claim | 铜锣惊动 startle | 颈臂与粮堆，空仓 scan |
| `dragonkin` | camp | 晒鳞 bask | 换哨 signal | 对来使 parley | 胸臂与哨位，禁凭角推定翅链，缺手 nod |
| `dryad` | solitary | 林下舒展 wake | 观察树梢 look | 守礼访客前 nod | 颈臂与可见访客，越界 settle |
| `fire_elemental` | solitary | 浮核 drift | 靠热源展体 bask | 冷刺激收拢 brace | 核心与热源，缺源 drift |
| `ghost` | solitary | 遗物旁 drift | 徘徊回望 glance | 受光退避 turn | 浮核与可见遗物，失物 scan |
| `ghoul` | pack | 寻腐 sniff | 分食 chew | 强光 startle | 口与已获食物，未获食 yield |
| `giant_rat` | colony | 啃粮 chew | 洞边 dig | 猫靠近 startle | 吻足与可掘面，缺洞 sniff |
| `goatman` | camp | 检铃 check | 山口瞭望 scan | 黄昏警报 horn | 手和实有号具，缺号 signal |
| `griffin` | solitary | 护巢 nest | 整羽 groom | 巢被侵扰 fan | 四足与独立翼链，缺翼 brace |
| `harpy` | pack | 栖崖 settle | 梳羽 preen | 亮物引注意 look | 翼颈与崖面，失去支撑保留飞行 |
| `ice_elemental` | solitary | 核心 drift | 寒时凝身 settle | 近热源 turn | 浮核和热证据，缺目标 drift |
| `man_eating_plant` | solitary | 盘茎 coil | 向光展体 bask | 触须受扰 brace | 根固定与节链，缺链保持原位 |
| `snow_leopard` | solitary | 崖边嗅迹 sniff | 低伏 settle | 失去目标 scan | 四足/尾与支撑面，缺尾仅转头 |
| `treant` | solitary | 树荫休眠 settle | 伸枝 wake | 附近伐木声 listen | 双足与枝臂，缺臂 turn |
| `troll` | solitary | 蹭背 scratch | 嗅食 sniff | 近火畏缩 startle | 长臂与实有接触面，缺面 relax |
| `vampire` | camp | 背光休憩 settle | 夜间交谈 speak | 日照遮面 brace | 颌/手与阴影，缺手 turn |
| `werewolf` | pack | 嗅踪 sniff | 同伴分食 yield | 群体警报 signal | 双足臂链与群邻，独行 scan |

**注册和造型的先后顺序**

现状只有 `FamilyRuntime` 消费初始化的 `wildSites`，不能仅靠给测试填一张 roster 宣告自然生成已接通。T 定扩展定义，AB 按 AA 提供的 `ports.familyExpansion` 注入 `profiles/definitions`，AA 复用 `WildernessStream.stream` 的地形样本与有效站点，按世界、域、楼层、区域和站点稳定选族。首次进入才以已有 `WildPopulation.mount(site,roster)` 挂载，跨区按原快照恢复，空站点也要能区分已耗尽与未生成。真实锚点、地形或容量缺失时留空。按新配置启用的营地池不得借用会关闭默认 duties 的 `ports.species` 覆盖。AG 从实际领养、牧养和场景关系提供 `domesticActors` 及照料回执，禁止从相似模型推断归属。至少一个扩展野外族要通过真实流送生成和重载，禁仅从注入测试通过。

1. T 在 `src/content/world_registry/20_ecology/species.json` 为既有 19 张卡补 `species`，优先使用无冲突的同名行为 ID，明确保留 lizardfolk → lizardfolk_stalker。猪头人、兽人、野猪、家猪分别用 `boarfolk/orc/wild_boar/pig`，狼人不替换狼。`ExpansionFamilies` 逐族定义 `CANONICAL_DAY_PHASES` 八时段、watch、天气、主备锚点、部位、关系、动作能力及 habitat 到 runtime biome 的精确配对。自然招募只用实有地形与卡片交集。举例，猪头人可用 hills 配 rolling_hills，不能把整个地形并集给每一处栖地。没有实际刺激源的反应必须按条件注明，并用真实可达的同类事件实测或登记缺口。不能凭设定文案产生伤害或状态。
2. `FamilyCatalog.js` 的 `families.byCard/profiles` 完整登记 49 族，`camps/wild/domestic` 保持旧 7/13/10（`tests/turn10b-integration.test.js:45`）。新增 `families.expansion` 分离 5 个营地和 14 个野外定义及按族数据。AA/AB 只在授权新配置下合并到运行池。T 将 `WildPopulation` 的所有定义查找改为实例受控，实测殖群/群猎/独居和注入时的恢复校验。旧 residents 只用于兼容旧记录，按来源处理同名覆盖。V/AB 分工先按每名成员提出职责，再做全营席位仲裁，同营只有一套警报、资源、换班与领袖额度。
3. I 的 `expansionLooks` 由 38 个真实描述符、`creatureFamily.looks` 与各模型匹配函数对照生成纯表。K 让 `familyLook`、`declaredLooks`、`familyCoverage` 和模型验收共享相同的可达集合。精确取 `{familyId,rank,specialty,form,regional}`，null 也有意义。逐 tier 显式映射 rank、允许的 form/地域、旧 specialty 和可选职业装束。先核模型存在，再稳定选整行。不得按基础/精英求笛卡尔积或从装备名猜外观。缺项要报请求值、实际值和原因，不可通过收窄到只有一款来刷零缺口。
4. 强盗普通款仅 `hooded_dagger/masked_axe`。猪头人 veteran 的 `mud_bristle` 与 `long_tusks` 要能同时命中。雪豹 `common/stalker/chief/lord` 对应 T0/T1/T3/T4，T2 不可抽，T4 仍需唯一批准。高阶未获准可仅在展馆验证。狮鹫按 quadruped，鹰身族按 avian_winged，食人花按 serpentine，幽灵和两种元素按 floating_ethereal。元素两款的必备动作取实有共同基底，不凭习惯强加 sleep。旧 30 族的覆盖检查不放松。
5. E 用铰点局部截面、格距、偏心和边界限制 `OralSculpt.condyle`，证据不足省略并报原因。H 仅修 `boarfolk/ghost/goatman/harpy/treant/troll/werewolf` 七个 base 文件 14 处反向调用，按真实轮廓把 `mouth.upper/lower` 作为 loft 回调。检查空腔、双颌与原有皮层，缺轮廓退素材端，不批改其余模型。
6. AC 针对 `pack_fauna_creature_families_expansion` 先读禁用包，实核 19 对真实 ID、规范工厂、条目和句柄、所有可达 look、真实动作与 LOD0/1，含原始工厂差异、重复加载、释放和反例。通过后只将 `src/content/packs/manifest.json` 这一包的 `enabled` 翻为 true，并重验懒载。任一缺件、反向调用未消除、动作虚报或双档失败，保持关闭并退原锁，不能宣告完成。T 到 AC 之间宿主应把未上线的新增覆盖缺口单列，旧族不得倒退。
7. 同基线净增预期为 104 → 105 个启用包、2697 → 2735 项、34 → 72 个家族模型、337 → 375 个生物、`missingLooks=0`。这是复核目标，须对照实际 ID 差集，另验 `Object.keys(families.byCard)` 与 coverage 均为 49。`scripts/engineering/lib/family-backlog.mjs` 的旧 targets 为固定清单，不能当成全目录计数。`check-atomic-assets.mjs` 即使给单件也先走全库，只在合流后由宿主串行执行。

## 7. 会话、保存与最小装配面

### 7.1 本地配置与所有权

W 只在已校验的 `worldPorts.seed` 增加可选 `growth`。允许省略、false 或下列版本化对象，布尔子项省略视为关。拒绝未知字段和类型。`growth` 是配置，可信服务经另一个本地借用口 `worldPorts.growthPorts` 注入，不进配置摘要。不开启时不订阅、不扫描目录、不换旧 RNG。已验证的变体保留、旧包加载、拒绝路径修复不依赖此实验开关。

~~~js
const growth = {
  version: 1,
  roles: true,
  expansion: true,
  evolution: true,
  professions: true,
  motion: true
}
const worldPorts = { seed: { ecology: true, tactics: true, growth } }
~~~

示例只开启能力，不授命名权。角色和扩展依赖有实际生态入口，战术执行仍服从 seed.tactics。跨族示例要求扩展、角色和规则版本就绪。副职业可单独启用。motion 只读表现可独立开启。缺依赖按路径返回诊断，不能静默开启别的系统。模型包未获准时禁用对应新生成，已有扩展存档缺依赖要在换档前拒绝。给无扩展记录的旧存档加配置不重抽历史驻民，也不悄悄改变未到访区域的池，须有新世界创建时持久化的生成策略标记才可扩池。

**AF → AG。** `createGrowthRuntime({session,ports,members,inventory,roster,clock})` 按会话装配。`members` 是延迟绑定到当前 wilderness 的窄口。返回 `{ok:true,preview,commit,recordCompletion,list,select,sync,capture,prepareRestore,dispose}` 或带路径的拒绝。方法复用 §3–4 的参数和回执，读取与世界提交同步。异步护照落盘和视觉加载只消费确认结果。`GrowthEvents` 在外层成功处接以下三个来源，不另建全局事件总线。

| 来源 | 内容和可核对条件 | 消费者 |
|---|---|---|
| `UnifiedWorldRuntime.finishEncounter` → `camp.defended` | 对应 `defended/<epoch>/<campId>` 和实际在战存活名单，按世界、阵营和战斗代验证。不能把同营未参战者计入新进化证据 | V/AF 的历练及日界候选。旧升阶关闭新功能时不改语义 |
| `WildernessStream` 已确认的 forage feedback | 按资源、所属 actor、来源和回执只用成功授予，争夺失败、压制和只播放动作均为零 | V/AF 的可消耗证据。无回执不造进度 |
| Q 完成与 P 奖励 | 查原命令、工位、角色和最外层结果；技能解锁只记 mastery | AF/P 进度、X 护照、S 居民查询 |

AG 在 `WorldSystemBinding` 先验世界、配置与片，准备本地服务，挂接 `SessionServices`，把只读策略、事件与成员票据借给运行时。`UnifiedWorldRuntime` 仅依原 frame tick、日界与战斗结果调用，暂停、重复帧、重绑不重复推进。`src/main.js` 只转接现有交互菜单的资格预览、显式确认、名册切换、反馈及释放，禁止在入口重算费用、角色、XP 或姿态。不能只给调试控制台留入口。生产调用至少能在一次营地交涉中看到命名缺口或执行确认，并在现有名册切换副职。

### 7.2 档案与联机边界

- 旧 `seedState` 及 `profileDigest` 原样。W 在 `SessionServices` 的 seedState 与 atomicWorld 间登记可选 `extensions.tier0Services.growth`，顶层最小形状为 `{version:1,worldId,generatorVersion,rulesDigest,policy,members,professions,receipts}`。`rulesDigest` 对版本化策略、启用的权威子集和有序目录计算，沿用本地确定性摘要方法。纯表现选项、函数、临时来源与开关 trace 不参与。`policy` 记录已采用的生成池版本，不能为空档自授新策略。无策略标记且无增量时省略整片，包括清理 priorServices 残值。
- `unifiedWorld.wild` 保留 `population/active/dormant`。既有个体、HP、外观、状态、旧账本仍由原系统唯一保存。`members` 按营地或站点与 actor 保存不可从原档重建的职能、标签、版本、永久形态、驻留出处、已用证据及必要的身份比对键。不得再复制整份 roster。`professions` 保存本世界选择、归属、迁移基数、NPC 进度与待写高水位。`receipts` 只留必要幂等凭证、名号占用及来源修订，序号可压缩成单调水位加有限例外。按世界设明确上限，未结或唯一资格不得靠淘汰重新可用，无法安全压缩先拒新写。禁止存函数、骨、模型、cue、许可令牌或完整观察日志。
- 冷读先只读校验全部片，拒绝跨世界、版本倒退、摘要失配、未知规则、危险键/访问器、坏数、重复成员、跨营地占位、伪造升级或失联回执。活动和休眠双向比对，卸载不等于死亡。已离世的永久名额以既有死亡记录或明确墓碑核对，不强造活人。先准备目标目录和必要驻留证明，再恢复个体，最后才互换活动引用。`prepareRestore` 给出 `apply/rollback`，旧会话到全部成功才释放。坏档拒绝后旧 HUD、事件订阅、库存、名册与世界仍可用。预检不能因旧 `validateSeedEntry` 仅查 seedState 提前跳过 growth。换区、park、重绑、二次 dispose 均测。
- 默认 solo 写入。主机和访客均不写未协商的成长、个体更替或新职业、不给旧房间生成新族。不向旧 `WorldDescriptor`、协议能力列表、`RegionOperation`、握手或冻结 Actor 扩字段。依赖新权威状态且旧房间无法表示的世界，在建房/加入前明确拒绝，离房恢复本地状态。G 的主机世界 ID 修复和既有战术观察路径独立验，不给观察器写权限。

## 8. 波次、制作规范与剩余清单

### 8.1 派工次序

| 波 | 并发与席位 | 合流关口 |
|---|---|---|
| 1 | 10 席。A 职能、B 进化图、C 词典、D 工种、E 口腔、F 材质、G 主机、H 七件回调、I 造型、J 矩阵 | 纯表可枚举，样本和反例齐。H 不依赖同波 E 修复，J 用卡 ID，不直接导入 C |
| 2 | 9 席。K 生成与覆盖、L 社交、M 习性、N 绑定与装备、O 包装、P 熟练度、Q 生活、R 战斗、S 居民 | L/M/N 均只依赖 C/J 约定。Q/S 用注入的端口测试，P 不依赖同波 Q |
| 3 | 7 席。T 族群、U 合成、V 营地、W 存档、X 名册、Y 展馆、Z 进化事务 | T 不开包。V/Z 按票据独立测，W/X 不互相导入，Y 用前波能力约定。跨席真实调用留后波再验 |
| 4 | 6 席。AA 流送、AB 造型、AC 准入、AD 规范、AE 工具、AF 成长服务 | AA/AB 依既有 step、visual 与约定 cue。AC 直验禁用包，AD/AE 读前波表。AF 接已发布票据。AC 失败挡住 AG 签收 |
| 5 | 1 席。AG 单线程 Astra | 合流所有席位，接真实入口，逐项出证据并回写总控。验所有新增导出的实际消费者 |

`dependsOn` 表示直接前置，仍须整波合流后再创建工作树。若同波读到别人也在改的旧入口，禁止依赖对方尚未合入的实现。每席交测试、双严检输出、实际路径差集、拒绝证据与生产消费者约定。碰到现有标准或锁不能承载时退原锁，禁止在 main 加平行实现。

### 8.2 Skill 11、派工单与诊断

**AD 后续修订** [Skill 11](voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)，同时统一 04 的两份骨架入口、12 装备和 17 族群。此规划回合不改 Skill。把 §5 的兼容、条件和变体表、§6 的 49 行、旧 30 族出处、原型能力、失败退路与可解析例子写入标准。测试从文档提取猪头人与蛙的示例与生产矩阵比对，至少验双档挂点、旧五槽、相位、退路、重装和资源回收。标准里“可用”要有实际关节输出。两种姿态要有不同的运动链或轨迹，不能仅换名字或调速。撤销与当前 AGENTS §1.4 冲突的本地看图步骤。

- **派工字段**。给素材 Session 的每行含真实 `packId,entry.id,familyId`、矩阵版本、体态、两段日常、刺激、必要语义骨链与别名、局部轴/限位、接触点、可分离装备槽、双档要求和缺能力退路。作者雕塑并声明 `motionProfile/motionFit`，按矩阵选择能力。可做 1–2 个物种招牌覆盖，无必要可为零。覆盖走受审的绑定，不能替换标准动作、私写 AI、技能、掉落、时钟或每帧遍历。禁止硬焊需要切换的武器。
- **首件样例**。`cfam_boarfolk_base` 的 veteran、long_tusks、mud_bristle 在粮仓 sniff，再护食 claim，鸣锣 startle。实测空手与持械时的左右手占用、牙颌间隙和移除装备后的回退。蛙以 `frog` 卡的 `pack_c2_fauna_natural_wildlife/c2_fauna_pond_green_frog` 为真实引用，加载时复核最终覆写与家族绑定，陆地 settle、对已知食点 peck、受惊 hop，检查后腿三相、落点与同帧根坐标。无目标只蹲伏，进入原有合法游动态才交回游动基底。
- **证据口径**。研究 06 的 head 和 jaw 各 345/354（97.5%）是独立源文件命中。338 个声明中含非生物条目。337 是基线启用目录的生物去重数。只有独立双耳的 131/354 才有机会做耳动。各数字不能替代实际句柄、双档接触或视觉验收。分开冻结基线 337 与新增 38 的真实 ID 集合，按最终覆写去重，不从启包后的 375 条随意截前 337。缺少基线快照须报告，不能反推已全部合格。

**AE 只读工具** `node scripts/engineering/check-creature-actions.mjs`，默认显示用法。`--self-check` 用小夹具。`--entry ID` 精确定位单件。`--assigned FILE` 接受宿主明确清单，逐对比对 packId 和 entry.id。`--inventory` 由宿主读全目录，默认不构网。`--probe` 仅显式搭配范围，对选中件顺序建 LOD0/1、采样、释放。报告只写标准输出，严禁自动改模、刷批注或自取待办。要求包含基线、范围、条目、来源/最终覆写、族与可达元组、LOD、声明/实播差异、采样时刻、关节变化、锚点残差、失败原因和去向。静态检查反向口腔、未标定和变体裁切，无法证实写 unverified。清单错、缺件、重复、未知 ID、必备能力缺失或要求实建却未实建均非零退出，空集不得绿。保留分桶数量、原 ID 复验和差集。

| 分桶 | 后续责任 |
|---|---|
| 驱动漏键、丢变体、克隆无姿态、同帧串写 | 核心席 C/N/O/U/AB 按原锁修复，取同一件复测 |
| 骨链满足且仅缺 profile、锚点、挂点或别名 | 标定清单，按来源独立补，禁止据 ID 猜骨名 |
| 反向放样、空颌、假关节、融合装备、剪穿 | 原素材 Session 获明确清单后逐件返工和云端离线识图。H 只处理这七件 |
| 缺真实模型、无可用入口、未实建、未知族 | 保持缺口，先确认身份与归属。无 family 的普通生物按原型与实际能力检查，不能硬塞进 49 族 |

**放行条件**。词典、矩阵、Skill 和代表样本经 AG 核实前，52 件待派和 337 件存量云端核查锁定。之后由宿主提供精确清单，整批和每波均验集合相等，错一件即停。作者在最终单包前离线多角度出图、识图、修复、复验，本地只做确定性验收。此处不派发、不承诺 337 件都需重雕、不替任何素材或其它暂缓类解锁。

### 8.3 Checklist 第一节的边界

| 条目 | 本轮处理与保留 |
|---|---|
| #1、#3、#12 | 沿用既有底座，#12 只补卡片行为绑定并验世界目录 |
| #2、#6、#15 | 旧件迁移、拆件、实机证据归素材线。宿主报告 `tests/turn14-architecture.test.js:199` 对应 `src/content/packs/buildings_civic/r18_c1_civic_morningstar_stepped_vault_auction_hall.js` 存在标高标量、实建两层与继承三层不符、钟闸 position 数组问题。退素材端，不弱化测试 |
| #7、#14 | 本轮主攻。可见行为、分型装备、进阶、听觉和 19 族准入。存量逐件返工另行签收 |
| #8、#16、#19 | 只做战术世界与观察、身份和成长接口、实际单机示例、旧档和房间拒绝。持续联机和全局模拟不在本轮 |
| #9、#10、#17 | 只纳入下列窄修，性能与完整材质实测未签 |
| #13、#18 | 沿用 Turn 20 的状态、植物与协商。保留旧餐饮分支，补凭据而不迁全库 |
| #4、#5、#11 | 维持原准入与待决边界，本轮不展开 |

**07 去重清单。** 纳入 A1（Q 将餐具改为字面量懒导入，宿主检查两种构建的目标均可解析）、A2（F 让 `emissive_lamp` 进既有发光通道）、A4（E/H/AE 的口腔边界与存量诊断）、A6（F 注册表拒绝或抛错须保留上一帧和 caps）、A7（O 的最终加载器及变体保留）。A5 由 Turn 20 回修覆盖，保持回归。

**Turn 22+ 保留。** A3 的连续旋转与有限摆动要先区分作者意图，解析后的默认幅度 1 与显式 1 不可区分，禁止统一改 92 处。A8 保持 22 个 CX 禁挂，不抬高内核 0.25 米上限。A9、A15 的导入期构网、成本插桩、Worker 与多套预算等待独立性能基线。A10、A14 的环境与非实物表现仍有能力缺口。A11、A12、A16 的长期联机、物理断网、战线共享存储、模型传输与治理另审。A13、A17 的餐饮旧分支和跨系统方向统一留待完整回归。A18 的长期势力、经济链、多跳传闻、整世界回滚与发行旧档对照不在本轮。另留多代谱系、长时结茧、融合、跨世界授权、全工种等级与经济平衡。用户另行拍板的专题不纳入设计和派工。

## 9. 完成标准与拒收

### 9.1 新增导出预算和消费责任

优先在已有类与函数上增可选参数。以下为约定的生产调用关系，箭头右侧必须实际使用结果或执行副作用。未列的本地函数保持模块私有。实现中确需增加的具名导出，在原锁交单时列定义、调用文件、使用结果和触发条件，由 AG 与开波基线逐名对照。只在测试、注释、再导出、打印或无效分支出现都退原锁。

| 定义 | 最迟合流时的生产消费者 |
|---|---|
| A `createRolePolicy`、I `expansionLooks`、T 扩展定义 | K 生成与可达外观，T 目录编译，AA 依开关装配真实池，V/R 的岗位与战斗读取角色结果 |
| B `compileEvolution`、Z `createEvolutionTransaction` 和临时投影 | AF 编译本地规则并装配，V 提交角色，AG 交涉、状态更新与日界调用 |
| C `creatureVocabulary`、J `activityMatrix` | O 识别可保留动作，U 编排，V/AB 消费真实活动，Y 过滤实际按钮 |
| L `sampleSocialPose`、M `sampleHabitPose`、N `sampleEquipmentPose/familyBindings` | U 最终合成三类姿态，AB 建立默认绑定。AA 的 PopulationVisuals 由 WildernessStream 驱动 |
| D `professionCatalog`、P `createProfessionProgress`、S 居民查询、X `createProfessionRoster` | P 归类和结算，S 交谈与雇佣，X 面板和 HUD，AF 装配，AG 提供当前角色与完成端口 |
| W 成长切片与校验，AF `createGrowthRuntime` 和事件适配 | SessionServices 与换档预检调用，GrowthRuntime 订阅并释放，AG 接入现有游戏生命周期 |
| AE 诊断库 | `scripts/engineering/check-creature-actions.mjs` 的实际清单、单件和实建命令使用。自测调用不算生产消费者 |

### 9.2 AG 的端到端回放

1. **营火与身份**。用同一 seed、前后颠倒的区域装载顺序和分合帧对跑。关开关和无新片时对齐旧出生、抽样键序、旧存档与人控。开后同档异职、异档同职、双标签和无职能均可达。验证聊天主听区别、真实食物只分一次、警报打断、公开交涉手势，弓手断臂不射击，熊沿原断言出招。主机真实 worldId、换房不泄漏观察器，24 席不吞回合。
2. **两类永久变化与一次临时变化**。从真实保卫和资源回执开始，缺许可、收费不足、费用后故障、抢名、死者、T4 占用和坏档均核对角色、库存、席位、账本与观察事件。成功后同一 actor 和原营地仍可查，混编第二人不变。出区、存取、重绑、重复日界和同命令不再扣料。临时形态跨过期点自动撤销。
3. **同队分工**。有护照的战士完成钓获、烹饪与农获，跨岗选择后观察实际提示。在岗裁缝和退休者得到不同岗位结论。测旧 XP 只迁一次、奖励去重、失败收费无 XP、换人写回迟到、无档和访客拒绝。复现旧汤堆上桌单扣、空库存单菜直调无收益、原热菜 UID 与回滚不变。
4. **可见性与释放**。至少实测有手、有蹄、无耳、翼链、节足、浮核与固定根的代表，覆盖营地、野外和家养三条生产路径。验证同一时刻关节增量有限且在限位内、缺接触有原因、移动不滑根、退出回中、LOD 切换与迟到模型不串 actor，释放后借入端口仍可用且订阅回到原数。49 行与实际目录、86 个旧活动、38 个新条目逐项对照。所有拒绝只记录最小必要证据。

### 9.3 两级门禁

- 各席按 JSON 的 `acceptanceCommands` 串行跑定向回归和两项 `--strict`。新旧路径各至少一条成功和一条拒绝证据。AG 汇总新增生产导出，必须 **0 悬空、0 越锁、0 冻结协议变化**。测试不得删旧断言、只留筛选通过项或以跳过代替修复。
- 宿主在合流点按总控串行跑 Turn 21、20、19、18、原 `tests/unified-world-integration.test.js`、家族/旧档/职业关联套件、全库根测试，`eng:contracts`、`eng:health`、`eng:world`、`eng:quests`、`eng:quest-scripts`、`eng:packs`、`eng:routes`、`eng:atoms`、回放自检、动作诊断、双构建及两份产物导入解析、`git diff --check`。全库重项不在席位重复执行。校验 26/26、静态环和未解析均 0、旧 look 无回退、新 look 实测 0 缺口，未匹配物件端口单列与基线对照。按真实失败区分回归、历史负债、待审批与未验，禁止借用 Turn 20 计数代签。
- AG 回写总控时分列通过、退回、未验。功能已接入、素材识图通过、实机游玩通过、真实断网收敛、GPU 帧时与发布分别记账。无证据的项保持未验。
