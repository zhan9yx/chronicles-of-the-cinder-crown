# 05 玩家与居民副职业体系调研（*The Seed* 正交身份层）

> **定位**：本文为 `docs/architecture_research/` 下的设计调研与参考资料（面向 *The Seed* 通用世界引擎，与 [04_monster_evolution_and_rank_role_research.md](04_monster_evolution_and_rank_role_research.md) 并列，承接 `docs/narrative_reference/02`–`03`）。  
> **状态**：**调研草案（待用户商议确认）**。文中列出仓库客观现状、业界（重点《记录的地平线》）参考模式及待定设计张力，**不代表最终命名、阈值或底层 Schema**；定案后再按 `AGENTS.md` §2/§3 将用户原话与客观事实交 Astra 纳入 Turn 21 *The Seed* 架构设计。  
> **IP 卫生提示**：本文作为内部设计调研可提及原作对照；最终落地的玩家可见文案、标识符与目录命名须保持 100% 原创，严禁照搬第三方版权专名（参见 `docs/AI_SLOP_COPY_AND_IP_AUDIT_REPORT.md`）。  
> **基线**：`5767c71`（2026-12-17）。

---

## 1. 仓库现状审计（职业、生活系统、契约与 NPC 同构）

### 1.1 关键术语冲突：`subclassId` 当前指向 D&D 5e 战斗子职
- 在 `src/contracts/Character.d.ts:89,110`、`src/registry/PolymorphicBaseClasses.js:91,105,109-116` 与 `src/rules/expansions/ClassesSubclassesAndFeats.js:3,1369-2473` 中，`subclassId` 表示**绑定于 `parentClassId` 的战斗战术子职**。
- 仓库现有 **12 个主职 + 24 个基础子职 + 4 个扩展子职 = 28 个子职**。其中 2 个偏向生活/探索的幻想当前被绑定在特定战斗主职的子职槽中：
  - `wizard`：`subclass_otherworld_astrolabe_savant`（星算魔导士，`ClassesSubclassesAndFeats.js:1555`）
  - `ranger`：`subclass_dungeon_ecological_gourmet`（深井生态猎厨，`ClassesSubclassesAndFeats.js:1658`）
  - `rogue`：`subclass_true_eye_relic_appraiser`（洞微遗物鉴定师，`ClassesSubclassesAndFeats.js:1841`）
  - `paladin`：`subclass_holy_sword_covenant_hero`（晓光圣剑誓卫，`ClassesSubclassesAndFeats.js:2027`）
- **客观影响**：战士或法师目前无法兼任“鉴定师”或“猎厨”，而游侠或盗贼选择此类子职时必须放弃战斗子职槽。

### 1.2 出身背景（两套并存，创角静态一次选择）
- `src/rules/DnD5eCombatAndSpells.js:612-649`：旧 4 项 `BACKGROUNDS`（`mercenary_veteran`、`monastery_scribe`、`guild_smith_apprentice`、`wilderness_outlander`），偏叙事风味特性（如“羊皮纸辨伪”“观火辨矿”）。
- `src/systems/CharacterCreationAndFaceMorph3D.js:280-369`：现行 8 项 `ORIGIN_BACKGROUNDS_8`（边村猎户、铁匠学徒、南洋水手、落魄书生、游方草医、市井孤儿、巡林斥候、商队账房），对应 `CharacterRecord.originId`（`src/contracts/validators.js:759-768`）。

### 1.3 冻结契约中的已有承载位（`src/contracts/**`，`contractVersion = 1`）
- `src/contracts/Passport.d.ts`（受 `src/contracts/contract-lock.json:195` 锁定）：
  - **已有 `ProfessionProgress`**：`{ professionId, rank, experience, masteryFlags? }`（第 107-112 行），挂在 `CharacterPassportProgression.professionProgress[]`（第 228 行，同级含 `classLevels`、`learnedSkillIds`、`crystalSlots`、`recipeIds`、`blueprintIds`），已接入 `validators.js:2864-2885`、`ProfileRosterStore.js:726`、`PortableSaveMigration.js:718`、`CampaignFactory.js:1926`、`WorldJoinHandshake.js:1366`，并在角色名册 `RosterAndWorldModePanel.js:172-175,272` 渲染最多 3 枚徽章。
  - **已有单激活称号且已联机广播**：`possessions.titleIds` 与 `possessions.activeTitleId`（`Passport.d.ts:244-245`），已通过 `ClientReplicator3D.js` 与 `SharedHubPresenceChannel.js` 同步。
  - **缺失位**：`CharacterPassport` 与 `CharacterRecord` 目前均**没有**“当前激活副职业”或通用 `tags[]` 字段。
- `src/contracts/Rewards.d.ts:9-10,48-61,205-225`：
  - 已确立三正交轴 `RewardClassification`（`encounterTier × itemQuality × provenanceClass`），明确要求生活匠造与奇物**不膨胀战斗数值**；`RewardCategory` 已含 `title`、`skill_art`、`life_masterwork`；`ProvenanceStamp` 已支持 `crafted_signed` 与 `creatorPassportId` 签名。
- `src/domain/rewards/RewardGrantService.js:688-700,1737-1763`：`skill_art` 若带 `professionId` 会自动向 `professionProgress` 写入条目与 `masteryFlags`。
- `src/contracts/WorldInstance.d.ts:52-83`：`WorldMembership` 将世界级声望/探索/钱包与跨世可携带的 `CharacterPassport` 分离。

### 1.4 现有职业/工种目录碎片化（6 套口径，尚无单一真相源）
1. `src/domain/population/HouseholdGraphGenerator.js:241-424`：`CRAFT_PROFESSIONS_CATALOG`（18 项，含 `guildTag`、`workplaceSlotKind`、`producedGoods`、`consumedGoods`；其中混入了年龄/资历如 `retired_tailor` 与 `apprentice_tailor`）。
2. `src/ai/ActorDisposition.js:126-147`：`PROFESSION_PROFILES`（20 项 = 上述 18 项 + `guard`、`merchant`），为 `decisionSelf` 提供 `intelligence / morale / boldness / sociability` 基准。
3. `src/systems/HiddenAffinityAndNpcLifeAI.js:446`：`NPC_LIFE_OCCUPATION_CATALOG`（16 项旧 NPC 职业，字段 `occupationId`，ID 与上表不一致）。
4. `src/systems/LeasablePremisesAndShopkeeping3D.js:1757-1829`：`PREMISES_STAFF_ROLES_LIST`（6 项可雇佣店员岗位：`shopkeeper / cook / artisan / clerk / buyer / guard`）。
5. `src/domain/economy/ProductionService.js:28-35`：`PRODUCTION_DOMAINS`（6 项权威生产域：`mining / metallurgy / alchemy / cooking / farming / crafting`），当前未读写 `professionProgress` 或工匠签名。
6. `src/core/RewardCatalog.js:988-1128`：`profession_art` 奖励引用了零散字符串（`masonry_farming`、`cooking`、`farming`、`tailoring`、`martial`）。
- 另：`src/content/world_registry/` 目前仅有 7 个 JSON 文件，尚未建立 `professions.json` 或副职业目录。

### 1.5 生活/采集/制造/社交系统与“经验孤岛”现状
- **钓鱼与烹饪**（`src/systems/FishingAndCookingSystem.js`）：已具备厨具、技法、魔物食材预处理、手工品质分级、酿造与 Lv.1-10 厨师称号，但内部维护孤立的 `anglerXp/anglerLevel`（14794-14795）与 `culinaryXp/chefLevel`（16607-16610），**未同步至 `Passport.professionProgress`**。
- **农耕与畜牧**（`src/systems/FarmingAndHusbandry3D.js:7606-7607`）：维护孤立的 `farmingXp/farmingLevel`，未同步至 `Passport.professionProgress`。
- **采矿/冶炼/炼金**（`src/systems/MiningMetallurgyAndAlchemy3D.js`）：24 种矿脉、16 种冶炼、36 种染料、20 种药水、12 种战术油、68 个炼金配方，**无等级/XP 字段**。
- **锻造/铭刻**（`src/rules/WeaponBuildsAndSmithingSystem.js`）：具备蓝图、强化、魔核镶嵌与 `V19_ANTI_INFLATION_CAPS`，**无等级/XP 字段**。
- **吟游/乐器/卖艺**（`src/systems/BardicMusicAndInstruments3D.js`）：12 乐器、36 曲目、8 船歌、自由演奏与带日上限的卖艺打赏，**无等级/XP 字段**。
- **鉴定与动态奇遇**：`src/rules/ProgressionLootAndMerchants.js:6877`（`appraiseMysteryItem`）；`src/systems/LogHorizonEncountersAndWorldEvents.js:103-176,647,20010-20028`（别名 `RegionalAffairsEncounterDirector`）的鉴定加成目前只检背包道具/卷轴，未关联副职业；其 6 类奇遇与 6 项 `OVERSKILLS_CATALOG` 秘技已直接读取 `playerContext.cookingLevel`（19829, 20995）。
- **其他关联模块**：`WardrobeFashionAndDyeSystem3D.js`、`MaritimeSeafaringAndShips3D.js`、`PetCompanionsAndBonding3D.js`、`RegionalTradeAndCaravans.js`、`TablewareAndDiningPlating3D.js`、`src/domain/hunting/MonsterPartForgingService.js`、`src/domain/dining/`。

### 1.6 玩家与 NPC 同构性（面向 *The Seed*）
- 居民 NPC（`HouseholdGraphGenerator.js:1007-1025,1195-1214`）拥有单值 `professionId`、`guildTag`、`workplaceSlotId` 及定性偏好标签 `preferences`，并由 `ResidentScheduleAndLivelihoodService.js` 驱动 24 小时 × 四季作息与灾害停工，但无战斗主职。
- `src/ai/npc/LivingNpcActor.js:23` 已用 `controller: 'human' | 'npc_ai'` 做对称抽象；`src/ai/ActorDisposition.js:6-14,51-62` 将行动者抽象为纯数据 `{ key, kind, tags, values }`，支持叠加 `base.family` 与 `base.professionId`。
- **同构机会**：若收编为同一套数据驱动目录，玩家与居民即可天然共享——居民可看作“无战斗主职、仅持副职业与身份标签”，玩家可同时持战斗主职与同源副职业，并自然接入师徒关系、雇佣店员与聚落供需。

---

## 2. 《记录的地平线》（*Elder Tale*）副职业体系参考

### 2.1 核心结构：12 主职 vs 90+ 正交副职业
- **12 主职（4 系 × 3）**：承担全部传统战斗铁三角（守护/武器/回复/法师），创建后固定。
- **90+ 副职业（与主职完全正交）**：任何主职均可自由搭配任意副职业；官方游戏时代划分为 **3 大传统主类**：
  1. **生产系（Production / 生産系）**：负责采集、制作与物资供应，支撑玩家经济。典型如料理人、炼金术师、锻冶师、裁缝、木工、抄写师、玻璃吹制师、酿酒师、追踪者等。
  2. **扮演系（Role-Playing / ロールプレイ系）**：偏向氛围、社交、管理与非战斗辅助。典型如会计师、艺人/吟游表演者、女仆/管家、商人、杂技师、贵族、学生、探路者等。
  3. **称号系（Titles / 稀有/特殊/诅咒称号）**：作为成就徽章、事件奖励或带特殊状态/怪癖的罕见副职业；部分获取条件苛刻，甚至需要完成特定“脱离任务”才能卸下（例如稀有事件型吸血鬼副职，以及待机极速回血但不带战斗/生产技能的谐趣称号）。
- *(注：在游戏机制设计落地上，也可在内部按 `生产采集 / 探索情报 / 社交管理 / 扮演风味 / 稀有称号与事件` 5 个职能标签去索引，便于与 AI/奇遇挂钩。)*

### 2.2 关键机制亮点
1. **单激活槽位 + 任务切换**：角色同一时间仅激活 1 个副职业；与固定的主职不同，副职业可通过完成特定任务更换，但在原作规则中切换会**重置旧副职业的经验与系统技能**（高门槛切换强化了身份认同与团队分工）。
2. **“风味文本现实化”与超限技（口传 / Overskill）**：
   - 在大灾难前，副职业大多只是菜单按钮或纯装饰文字；化为真实世界后，文字描述变成世界底层法则。
   - **生产突破**：料理人结合真实食材与手工厨艺做出有味道的料理（与本仓 `CookingSystemV10` 的手工技法与 `MealEffects` 高度呼应）；抄写师沿世界条文发明出菜单之外的“契约魔法”。
   - **非生产激活**：会计师、商人、贵族、探路者等成为管理公会财政、拟定条约、与原住民交涉的核心职能（与本仓 `RegionalAffairsEncounterDirector` 的奇遇解法路径天然契合）。
   - **口传（Overskill）**：对底层规则深度理解后突破菜单上限的稀有技艺/发明（独立于普通等级升级）。
3. **为什么不破坏战斗平衡？**
   - **正交而非叠乘**：主职 + D&D 5e 战斗子职控制**纵向战力预算**；副职业控制**横向世界交互宽度**（工艺、情报、追踪、外交、经济签名、角色扮演）。
   - **与 04 号文档的对称性**：野怪是 `级别 × 角色 × 可叠加副标签`；玩家与 NPC 是 `战斗主职/子职 × 副职业 × 身份称号/可叠加标签`。两者在 *The Seed* 下属于同一套正交组合哲学。

---

## 3. 横向同类体系对比

| 参考体系 | 槽位与成长模型 | 强项 | 常见陷阱与对本仓启示 |
|---|---|---|---|
| **记录的地平线** | 正交于主职；单激活；任务切换并重置旧经验 | 身份感强；不毁战斗平衡；“风味文本现实化”制造涌现与协作 | 纯单人档锁死 1 槽且切换清零较严苛，宜用 NPC 同伴/店员或“保留进度/冻结特权”缓冲 |
| **FFXIV（能工巧匠 / 大地使者）** | 单角色可全修全满；换主手工具即切职；独立装备 | 手感扎实；不挤占战斗属性；玩家经济活跃 | 全员全满削弱社会分工；工具装备栏位膨胀 |
| **D&D 5e（背景 + 工具熟练 + 专长）** | 创角固定 1 背景；熟练度偏二元 | 极度克制，零膨胀（本仓 `ORIGIN_BACKGROUNDS_8` 已承接） | 静态难成长，难支撑“途中成为名厨/大师”的长线 |
| **SAO（额外技能）** | 与武器技正交的有限槽位；实操熟练度成长 | 行为驱动自然习得；生活技能直接产生物理效用与社交价值 | 稀有独特技能若强绑战斗数值会破坏平衡，宜限缩于奇遇/非膨胀机制 |
| **Overlord（海量 1-15 级生产/特殊职）** | 与战斗职业**共用 100 级上限** | 构筑自由、风味浓厚 | **反面教材**：共用战斗等级上限会惩罚选生活/扮演职的玩家；本仓须保持正交 |
| **Mabinogi（才能系统）** | 技能全保留 + 选择 1 个“当前才能”获得成长加成与身份 | 单人便利与社交身份感的优秀折中 | 很适合作为“单激活 vs 全保留”的折中参考 |

---

## 4. 待与用户及 Astra 商议的核心设计张力（不预设 Schema / 阈值）

1. **术语消歧与既有 2 个子职去向**：`subclassId` 已被 D&D 5e 战斗子职占用，新轴应采用独立术语避免混淆；已绑定在 `ranger` / `rogue` 下的 `深井生态猎厨`、`洞微遗物鉴定师` 是保留为战斗子职变体、迁移为通用副职业，还是双轨共存？
2. **槽位模型（身份分工 vs 单人便利）**：
   - 严格单激活副职业（强分工，贴近原作）；
   - 1 主副职 + N 个可叠加风味/称号标签（与 `04` 号文档 `tactician` 副标签一致）；
   - 全解锁保留熟练度 + 1 个“当前激活才能”（Mabinogi 折中）；
   - 或完全无槽位限制（FFXIV 思路）。
3. **切换规则与进度保留**：在何处/何条件下切换（公会任务/导师/工坊/随时）？切走后旧副职业等级与配方是**保留进度仅冻结高阶特权**、**重置经验（原作严苛规则）**，还是**保留通用手工记忆、仅切换身份与专属秘技**？
4. **单人游玩 vs 多人协作的张力**：若采用单激活限制，单人玩家如何同时体验钓鱼/烹饪/锻造/鉴定（例如雇佣或招募对应副职业的 NPC 同伴/店员代劳，或“基础全能 + 专精单选”）？
5. **扮演/风味类副职业的真实世界钩子**：管家、贵族、艺人、书生、抄写师等非生产/非战斗副职业，如何通过 NPC 称呼/好感共鸣、专属营地/商铺动作、奇遇“风味文本现实化”分支或非战斗秘技获得真实存在感，而不沦为空壳？
6. **防战斗 Meta 红线**：探索/辅助类（追踪者、鉴定师、制图师、药师）与稀有/血脉类（如吸血鬼称号）应如何限定边界——仅提供**信息、准备、路径、便利或战术选择**，禁止纯白字 DPS/AC 膨胀？血脉/异变类是否须伴随双向生态约束（避光/警戒），或归入独立状态而非副职业？
7. **解锁路径与稀有度控制**：创角 `ORIGIN_BACKGROUNDS_8` 是否仅提供起点亲和而非锁死？普通副职业靠拜师/公会登记还是行为自然领悟？稀有/称号型副职业是否接入 `worldRarity` 账本，跨世携带时如何衔接？
8. **与 *The Seed* NPC 同构与目录统一**：是否将现有 6 套分散的职业/工种/岗位表统一收编至单一数据驱动目录，让玩家与居民共用（含产消、作息、师徒、雇佣）？
9. **打通“经验孤岛”与手工签名**：如何把孤立的 `chefLevel / anglerLevel / farmingLevel` 与 `Passport.professionProgress`（及当前无等级的采矿/冶炼/炼金/锻造/吟游/裁缝）打通？是否区分“无副职业可做的常规配方”与“激活副职业解锁的自由实验、高品质与 `ProvenanceStamp.crafted_signed` 签名”？
10. **冻结契约兼容**：`Character.d.ts` 与 `Passport.d.ts` 受 `contract-lock.json` 锁定。应完全在既有 `professionProgress`（含 `masteryFlags`）与 `titleIds / activeTitleId` 上承载，还是由 Astra 评估新增版本化扩展片/服务层状态？
