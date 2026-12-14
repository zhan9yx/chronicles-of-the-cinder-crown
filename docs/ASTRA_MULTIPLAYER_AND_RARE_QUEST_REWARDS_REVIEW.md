# 《烬冠之门》V20 专项评审
## 随机大世界、跨世界联机与稀有奇遇系统

**评审基线**　`52d7746`  
**评审范围**　世界生成、角色与世界存档、四人联机、领地经营、任务奖励、装备成长、混合渲染资产及 Wave 8–9 施工计划  
**评审性质**　只读源码审阅与架构设计，未修改仓库文件，未执行写入型测试。

审阅期间仓库 HEAD 前进至 `114df3d`，新增了 `RouteCPackAdapter` 及其测试和交接文档。下文以指定的 `52d7746` 为基线，同时考虑这项新增接线。尚未合入该基线的 B5 工作按在途功能处理。

文中的源码位置为实际核查结果，新增接口、稀有度预算、性能指标和验收门槛均为设计建议，尚未经过实机验证。

---

# 〇、制作人裁决

这两个需求应该一起做。它们决定了《烬冠之门》的长期重玩价值，以及玩家是否愿意在一个角色身上投入几百小时。

我建议正式确定以下八项产品决策。

| 决策 | 最终方案 |
|---|---|
| 世界结构 | 四大主城固定核心广场 + 灰帆自由港固定公共区域 + 高随机外域 |
| 联机世界 | 加入房主已有的世界实例，共享房主世界的地理、时间和事件进度 |
| 新世界模式 | 同时提供自由随机世界、官方精选大陆两种预设 |
| 个人成长 | 角色、装备、技能、收藏、配方、宠物等通过独立个人档案跨世界携带 |
| 领地 | 原世界永久保留，支持好友拜访、建筑蓝图复制、营地与分店落址 |
| 稀有奇遇 | 开档时生成有限的隐藏机会，依靠探索、生态与人物因果发现 |
| 稀有奖励 | 同时覆盖战斗与生活，强调独特机制、外观和获取经历 |
| 经济安全 | 默认单机与好友自由联机，独立建设可验证的赛季经济，两个经济圈隔离 |

**不需要把随机世界改成固定地图才能联机。也不应该强迫玩家为了参加联机，放弃自己长期培养的角色。**

玩家最理想的体验应该是这样的：

> 我在自己的世界经营了一家酒馆，养了一只很少见的白耳鹿，偶然从一位退隐的裁缝那里学会了一种披风做法。今晚朋友邀请我去他的世界，我可以穿着自己做的披风、带着鹿和几坛自酿酒过去。我们一起探索他世界里独有的地下遗迹。回来后，我的酒馆还在原来的地方，新得到的戒指和学会的手艺也保留了下来。

这需要从现在开始调整数据所有权。等 B6、B7 各自把世界、领地和奖励系统写完再拆，返工会非常大。

---

# 第一部分　随机大世界、联机与个人存档

## 1.1 当前仓库已经具备什么，还缺什么

先纠正两个目录定位。当前存档核心位于 `src/save/`，联机核心位于 `src/network/`，并非 `src/saves/` 和 `src/extensions/multiplayer/`。

### 现有实现核查

| 源码位置 | 已有能力 | 对本轮需求的直接影响 |
|---|---|---|
| `src/contracts/Save.d.ts:47–123` | `SaveEnvelope` 包含角色、世界、队伍、时钟、八个系统、扩展字段 | 当前仍按完整战役保存，个人成长和世界进度尚未解耦 |
| `src/app/CampaignFactory.js:913–1030` | `createInitialSaveEnvelope()` 初始化完整战役 | 创建世界时需要支持载入已有角色 |
| `src/app/CampaignFactory.js:1112–1123` | 默认使用进程递增的 `camp_v20_...`，按阵营选择初始聚落 | 不能直接用 `campaignId` 作为全球角色或世界身份 |
| `src/save/SaveSlotManager.js:715–928` | 分槽队列、版本校验、事务缓存、写后读回、备份 | 可以继续作为唯一存档写入者，但缺跨角色与世界的持久事务 |
| `src/save/SaveMigrationRegistry.js:372–440` | V1–V19 逐级迁移到 V20 | 已具备兼容迁移基础 |
| `src/world/MacroWorldGraph.js:1959–2051` | 种子、独立随机子流、地形河网、聚落、道路及迷宫入口生成 | 可扩展成版本化确定性地图生成 |
| `src/contracts/Multiplayer.d.ts:19–67` | 玩家身份、位置、旋转、速度、楼层、外观哈希、装备版本 | 缺角色护照、世界身份和内容兼容握手 |
| `src/network/HostAuthoritativeSession.js:697–730` | 房主裁决、指令去重、序列号与回执 | 适合继续承担好友联机权威 |
| `src/domain/inventory/InventoryService.js:132–202` | 唯一实例、耐久度、元数据、独立物品槽 | 可以承载稀有品，但必须强化跨世界身份 |
| `src/systems/LeasablePremisesAndShopkeeping3D.js:3965–4069` | 家具局部网格、布局版本、协作快照及冲突处理 | 可直接扩展至领地协作 |
| `src/content/packs/manifest.json` | 60 个懒加载包、1,333 项资产 | 已具备支撑大量世界差异的资产基础 |

### 当前必须提前解决的五处结构问题

#### P0-1　常规保存路径仍有空白世界快照

`src/main.js:4696–4774` 的 `buildCanonicalSaveEnvelope()` 中存在：

```js
world: {
  seed: this.seed || 'CINDER-7042-GORGE',
  generatorVersion: options.generatorVersion ?? 2,
  regionId: options.regionId || 'anchor_mill_gorge',
  worldDeltas: {}
},
party: [],
rngState: {
  algorithm: 'mulberry32',
  state: 1
}
```

同一段还将 `companions` 主字段写为默认空名单，并重新构造 `extensions.tier0Services` 与 `extensions.wave5Extensions`。

已有扩展切片可能保存部分真实状态，因此不能据此直接断言现有数据全部丢失。但未来新增的 `regionDelta`、护照引用、稀有事件状态和领地数据，如果没有接入这条保存路径，下次保存就可能被覆盖。

**调整要求**：把保存快照改为从各单写者导出，并保留未认识的扩展命名空间。禁止使用初始化常量代替运行中的世界状态。

#### P0-2　游戏运行时和联机运行时存在两套领域状态的风险

`src/main.js:3694–3746` 创建 `MultiplayerRuntime` 时主要传入：

- `localPeerId`
- `localActorId`
- `sceneRoot`
- `experimental`
- `roomId`

而 `src/network/HostAuthoritativeSession.js:68–134` 在缺少注入时，会自行创建 `WorldClock`、`EconomyLedger`、`InventoryService`、`CombatService` 和 `QuestService`。

这会给跨世界携带带来严重问题。游戏背包、网络背包、游戏任务账本、网络任务账本可能没有使用完全相同的数据源。

房主进入联机模式时，应注入当前 `WorldSession` 的领域服务。客户端使用房主授权的只读副本，以及本地独立的个人档案管理器。

同时修正 `HostAuthoritativeSession.js:1846–1853` 的释放责任。外部注入的服务不能在普通退房时被联机模块直接销毁。

#### P0-3　当前联机同步仍携带完整领域快照

这是本轮最值得优先修复的网络问题。

`src/network/HostAuthoritativeSession.js:1383–1397` 的 `_exportFullDomainReplicationBundle()` 包含：

- 完整经济账本
- 完整库存
- 任务定义及任务状态
- 世界掉落
- 战斗摘要
- 所有玩家身份与快照

`1455–1473` 的 `_buildAuthoritativeSyncFrame()` 将它放入每次构建的同步帧。

`697–730` 显示成功裁决指令后会生成同步帧。

`1791–1839` 的重连路径又同时发送遗漏事件、完整领域数据和同步帧。

如果 B6 将大量村镇、NPC、领地、任务与生态状态直接追加进去，网络流量会随存档规模增长，还可能把未发现秘境和其他玩家私人库存提前发给客户端。

**B6 启动前必须冻结分区增量复制协议。**

#### P0-4　唯一物品在任务奖励链上可能退化为普通堆叠物

`InventoryService` 已支持 `instanceId`，但：

- `src/domain/quests/QuestService.js:112–137` 将任务物品奖励规范化为基础物品与数量。
- `1165–1182` 按物品 ID 合并奖励。
- `1186–1261` 先写入永久领取锁，再调用外部结算。
- `src/main.js:4486–4526` 的 `_settleQuestRewardViaTier0Services()` 默认结算给 `party[0]`，最后固定返回 `ok: true`。
- `HostAuthoritativeSession.js:276–308` 又有独立的网络奖励结算路径。

未来一枚带有来源、独立外观和机制词条的戒指，经过这套普通任务接口，可能失去实例信息。满背包、断线和多人共同完成任务时，还会产生错发或领取锁已写入而奖励未到账的风险。

#### P0-5　角色身份与连接身份尚未分离

`src/main.js:3708–3726` 的本地联机身份默认可以从世界 Seed 前几位生成。

`InventoryService.js:548–555` 在缺少实例 ID 时使用本地递增编号。

这些标识可以服务于单次运行，但无法承担跨世界、跨玩家、跨存档的永久资产身份。

必须独立建立：

```text
profileId       玩家本地档案或平台身份
passportId      永久角色身份
worldId         永久世界实例身份
campaignId      战役与存档组织身份
roomId          当前联机房间
peerId          当前连接
actorId         当前世界内角色实体
instanceId      独立物品实例
```

任何两个都不能依靠默认字符串相同来推导归属关系。

---

## 1.2 存档正式定型

### 推荐结构

```text
Player Profile
├── DiscoveryCodex
├── CharacterPassport A
│   ├── 个人成长
│   ├── 装备与库存
│   ├── 技能、配方、收藏
│   └── 领地引用与蓝图
├── CharacterPassport B
└── World Library
    ├── WorldInstance 01
    │   ├── WorldSeed + Generator
    │   ├── RegionDelta
    │   ├── NPC、任务、生态、经济
    │   ├── PlotInstances
    │   └── WorldRarityState
    └── WorldInstance 02
```

正式存档采用两类长期状态，另加一个轻量的角色在世界中的活动记录。

| 状态 | 负责内容 |
|---|---|
| `CharacterPassport` | 角色本人永久拥有的成长和资产 |
| `WorldInstance` | 某一个具体世界发生过的事情 |
| `WorldMembership` | 某个角色在这个世界的位置、关系及参与记录 |

第三项作为 `WorldInstance` 的内部切片保存即可，无需另起一套存档系统。

### A. CharacterPassport

建议新增 `src/contracts/Passport.d.ts`。

```ts
interface CharacterPassportV1 {
  version: 1
  passportId: string
  profileId: string
  revision: number

  identity: {
    name: string
    raceId: string
    subraceId?: string
    cultureId: string
    originId: string
    appearance: AppearanceData
  }

  progression: {
    level: number
    experience: number
    classLevels: Record<string, number>
    learnedSkillIds: string[]
    professionProgress: ProfessionProgress[]
    recipeIds: string[]
    blueprintIds: string[]
  }

  possessions: {
    inventory: PortableItem[]
    equippedBySlot: Record<string, string | null>
    wardrobe: PersonalWardrobe
    companionIds: string[]
    mountIds: string[]
    titleIds: string[]
  }

  ownedPlotRefs: PlotRef[]
  provenanceRefs: string[]

  trustDomain: 'personal' | 'season'
  lastCommittedReceiptSeq: number
}
```

其中装备槽引用 `instanceId`，不要继续仅依赖基础物品 ID。

相同类型的两件装备可能有不同染色、附魔、耐久、锻造者和首获经历。

### B. WorldInstance

建议新增 `src/contracts/WorldInstance.d.ts`。

```ts
interface WorldInstanceV1 {
  version: 1
  worldId: string
  worldName: string
  ownerProfileId: string
  revision: number

  generation: {
    worldSeed: string
    presetId?: string
    generatorVersion: number
    hubTopologyVersion: number
    rulesetHash: string
    gameplayManifestHash: string
    rarityPlanVersion: number
  }

  clock: WorldClockState
  regionIndex: RegionRevisionIndex
  worldFlags: Record<string, boolean>

  settlements: SettlementDelta[]
  plots: PlotInstance[]
  memberships: WorldMembership[]

  economy: WorldEconomySnapshot
  ecology: EcologySnapshot
  questState: WorldQuestSnapshot
  rarityState: WorldRarityState

  transactionJournal: JournalRef
}
```

大型区域状态存入分区记录，根对象只保存索引、版本和校验摘要。

### C. 字段归属必须在 B6 前统一

| 数据 | 个人档案 | 世界档案 | 跨世界规则 |
|---|:---:|:---:|---|
| 种族、职业、等级、技能 | ✓ | | 允许携带 |
| 外貌、服装、染色 | ✓ | | 允许携带 |
| 独立装备与遗物 | ✓ | | 按房间规则和绑定属性 |
| 生活职业、配方、建筑设计 | ✓ | | 永久掌握 |
| 驯养宠物、坐骑 | ✓ | | 携带个人登记个体，按场景召唤 |
| 领地实际土地、房屋 | | ✓ | 留在所属世界 |
| 农田、牲畜栏、仓库、雇员 | | ✓ | 留在所属世界 |
| 可携带货物 | ✓ | | 出行前明确装入随行库存 |
| 商铺货架和寄售商品 | | ✓ | 不得同时进入个人库存 |
| 阵营关系、地方声望 | | ✓ | 按 `passportId` 分类保存 |
| 主线战争、灾潮、Boss 状态 | | ✓ | 使用目标世界进度 |
| 已发现地点、区域迷雾 | | ✓ | 按世界保存 |
| 本世界角色位置 | | ✓ | 返回时恢复 |
| 隐秘奇遇是否已经领取 | | ✓ | 世界领取记录为准 |
| 个人历次发现图鉴 | Profile | | 跨世界展示，不重复发放奖励 |

金币建议默认采用**世界钱包**。好友自由房可以选择允许携带指定旅行资金，但必须经过明确的转出与转入记录。

这是为了保护新世界经济。一个经营了一百小时的角色直接带着百万金币进入新世界，会让第一天的租店、贸易和购地系统失去意义。

---

## 1.3 V1–V19 迁移与双切片写入

### 不建议立即将全仓 Contract 升级到 2

当前：

- `src/contracts/contract-lock.json` 是 Contract 1，兼容范围为 1–1。
- `src/contracts/validators.js` 的规范存档版本为 20。
- `src/network/WireProtocol.js:15` 使用 `CINDER-NET-WIRE-V1`。
- `src/app/CampaignDraft.js:61` 默认地图生成器版本为 2。

这些版本应该独立演进。

| 版本 | 建议 |
|---|---|
| 全局 Contract | Wave 8 保持 1，新增可选的数据契约 |
| Save Schema | 先兼容 V20，新格式成为强制要求时升到 21 |
| Passport | 新增独立版本 1 |
| WorldInstance | 新增独立版本 1 |
| Network Wire | 新增能力协商，必要时采用独立 Wire V2 |
| Generator | 新世界启用下一代生成版本，旧档保留原版本 |
| Rare Reward | 独立 `rewardSchemaVersion` 和 `rarityPlanVersion` |

在当前 `SaveEnvelope.extensions` 中增加：

```ts
extensions.portabilityV1 = {
  passportId,
  passportRevision,
  worldId,
  worldRevision,
  membershipId,
  commitId,
  storageFormatVersion: 1
}
```

过渡期间继续提供完整 V20 兼容投影，防止旧读取路径只能看到空壳。

### 旧存档自动迁移流程

```text
读取原档并保留不可变备份
    ↓
沿用 SaveMigrationRegistry 逐级迁移至 V20
    ↓
检查角色、库存、装备和旧系统状态
    ↓
生成稳定 PassportId、WorldId 和实例映射
    ↓
拆分个人成长与世界状态
    ↓
写入新切片及迁移清单
    ↓
重新读取并逐域比较
    ↓
全部通过后切换当前存档指针
```

四条不可破坏的规则：

1. **原存档保留**。旧档中信息缺失或互相矛盾时，记录冲突并保留原始字段，不能自行猜测后删除。
2. **旧世界不重新生成**。升级生成器后，原有城镇、领地、NPC 和任务地点必须保留原生成版本。
3. **旧装备默认个人来源**。缺少唯一 ID 时使用迁移清单生成稳定映射，重复迁移必须得到同一映射。
4. **旧存档不能追认赛季认证**。可以正常使用和好友联机，不授予官方认证来源。

必须验证 `Save.d.ts:73–99` 中列出的八类 V19 保真领域，包括隐式好感密文、宠物、租赁员工、服装染色、航海和生产生态状态。

### 双切片原子保存

`SaveSlotManager` 当前是按 `campaignId + slotId` 串行写入，`_transactionCache` 是内存缓存。它不能独自保证两个独立存档跨进程崩溃时同时成功。

建议新增：

```ts
commitCampaignState({
  expectedPassportRevision,
  expectedWorldRevision,
  passportSnapshot,
  worldSnapshot,
  membershipSnapshot,
  transactionId
}): Promise<CommitResult>
```

持久化顺序：

1. 按固定顺序取得角色和世界写权限。
2. 校验两个预期版本。
3. 写入新的不可变切片。
4. 写入待提交事务记录。
5. 校验切片摘要。
6. 原子切换提交清单。
7. 标记事务完成，保留上一份完整提交。

IndexedDB 优先使用同一事务。Tauri 后端使用临时文件、持久化提交清单和原子替换。无法保证多记录原子性的降级存储使用单个完整信封，不能模拟跨记录事务成功。

**读旧档的语义也必须明确**。回到历史存档时默认恢复当时配对的角色和世界快照。若希望保留当前角色成长进入旧世界，必须通过“携带角色进入世界”这一显式操作创建分支，避免把历史库存与当前库存自动叠加。

---

## 1.4 固定枢纽到底怎么选

### 最佳方案是四城一港

仓库现有世界生成器已经提供非常合适的地理基础。

| 当前地图 ID | 现有名称 | 固定区域的职责 |
|---|---|---|
| `capital_morningstar_dawncrest` | 晨辉圣冠王都 | 王室、骑士团、主线政务、农业商业 |
| `capital_emeraldbough_whitebirch` | 白桦银月王都 | 林地文化、自然学派、药草、精细工艺 |
| `capital_copperanvil_ironvein` | 铁脉赤砧王都 | 矿业、锻造、机械、工匠行会 |
| `capital_ironthorn_frostgate` | 铁荆霜关重城 | 边疆军务、大型魔物狩猎、坐骑与远征 |
| `enclave_caravan_greysail_cove_port` | 灰帆避风海湾自由港 | 跨国贸易、组队、总公会、深井、领地拜访 |

源码定位：

- `src/world/MacroWorldGraph.js:3704–3818`，四国首都规格及选址。
- `4595–4610`，灰帆自由港的中立聚落定义。
- `5398–5618`，四级道路和中立聚落支路。
- `6034–6590`，地下入口及地表支撑。
- `8524–8585`，宏观聚落与锚点导出。

**直接升级已有灰帆自由港。无需再造一个脱离世界地理的跨界大厅。**

### 三层拓扑

| 层级 | 生成策略 | 内容 |
|---|---|---|
| L0 固定核心 | 手工确定拓扑、版本化 | 四城核心广场、自由港、总公会、拍卖场、主井入口 |
| L1 城镇与交通 | 约束生成 | 城区、住宅、街道、人口、商铺、支路、种族聚落 |
| L2 高随机外域 | 大范围程序生成 | 荒野、村庄、生态、秘境、任务、遗迹、稀有事件 |

四座主城固定局部拓扑即可，允许主城在各自政体内部随 Seed 调整地理位置。

自由港建议使用固定局部场景域。港口对外的道路、海岸接缝和航线连接房主世界实际地形。

```ts
interface HubAnchor {
  hubId: string
  topologyVersion: number
  localBounds: Bounds
  serviceSockets: ServiceSocket[]
  arrivalSockets: ArrivalSocket[]
  roadPorts: ConnectionPort[]
  harborPorts: ConnectionPort[]
  protectedZones: Polygon[]
}
```

在 `_buildCausalSettlementsAndHostileDomains()` 和 `_buildNeutralFactionEnclaves()` 完成选址后、道路和建筑生成前，预留固定区域。

外围程序化建筑不得占用固定入口、导航通道和出生落点。

### 百层深井

保留现有地下入口体系，统一关联同一个世界内的深井进度。

- 灰帆自由港提供正式主入口、攻略公会、仓储、队伍招募和补给。
- 外域其他入口可连接侧井、生态层捷径、矿道和隐藏楼层。
- 不同入口共享同一 `deepwellId`、Boss 状态和奖励领取记录。
- 不允许通过换入口刷新同一世界的稀有掉落。

### 17 种族属地出生

B5 应保留已完成的文化出生工作。B6 需要将其接到新拓扑。

```text
种族 + 出身文化
    ↓
所属政体 / 原生聚落候选
    ↓
Seed 选择本地村镇或种族社区
    ↓
验证地面、道路、交互范围与安全落点
    ↓
初次进入角色自己的故乡
```

新角色默认在自己的属地出生。水车峡谷仍可作为世界中的普通地点或历史存档兼容区域。

加入好友世界时，允许从自由港、好友所在主城或已开放营地会合。退出后恢复本人原世界的落点。

---

## 1.5 是否需要官方固定 Seed

**需要。建议作为第二种新世界预设提供。**

| 模式 | 自由随机世界 | 官方精选大陆 |
|---|---|---|
| 地图 | 随机或自定义 Seed | 官方测试过的固定 Seed |
| 重玩价值 | 极高 | 玩家共享地理知识 |
| 好友联机 | 支持 | 支持 |
| 攻略与社区 | 按 Seed 分享 | 可直接交流地点和路线 |
| 经济模式 | 个人或好友信任 | 好友信任或独立验证赛季 |
| 世界进度 | 独立 | 同样独立 |

官方精选大陆应完整固定：

```ts
{
  presetId: "standard_01",
  worldSeed,
  generatorVersion,
  hubTopologyVersion,
  gameplayManifestHash,
  rulesetHash,
  rarityPlanVersion
}
```

建议首发提供一张主推精选大陆，后续按赛季替换或追加，旧版本继续可玩。

必须让团队和玩家理解三个区别：

- **相同 Seed** 代表基础世界能够一致生成。
- **相同 WorldId** 代表正在共享同一个世界进度。
- **相同经济认证域** 代表物品可以进入同一个验证市场。

固定 Seed 本身无法产生全球公共大厅，也无法解决离线存档回档刷物。

---

## 1.6 联机正式方案

### 采用房主权威与确定性区域生成

每位玩家使用自己的客户端生成房主世界的基础地形。房主负责裁决可变世界状态。

```text
Host WorldInstance
 ├── WorldDescriptor
 ├── Authoritative Commands
 ├── RegionDeltaStore
 ├── Combat / Quest / Economy
 └── Reward Journal
          ↓
 Guest A / Guest B / Guest C
 ├── 本地生成基础地图
 ├── 订阅相邻区域变化
 ├── 本地渲染角色与环境
 └── 接收权威事务结果
```

### 第一步：连接握手

扩展 `src/contracts/Multiplayer.d.ts`。

```ts
interface WorldJoinDescriptor {
  worldId: string
  worldSeed: string
  generatorVersion: number
  hubTopologyVersion: number

  rulesetHash: string
  gameplayManifestHash: string
  visualManifestHash: string

  worldRevision: number
  trustMode: 'friends' | 'verified'
  transferPolicy: TransferPolicy
}
```

玩家提交：

```ts
interface PassportJoinManifest {
  passportId: string
  passportRevision: number
  progressionDigest: string
  loadout: PortableItem[]
  learnedSkillIds: string[]
  appearanceDescriptor: AppearanceDescriptor
  requestedCompanions: string[]
  lastReceiptSeq: number
}
```

只传本次旅行所需内容。私人仓库、其他世界的领地记录、任务历史和未公开图鉴不应广播给其他玩家。

玩法版本不一致时拒绝进入。纯视觉资产缺失时可使用约定的低精度替代外观，绝不能改变碰撞、属性和交互范围。

### 第二步：生成器拆分独立随机流

`MacroWorldGraph.js:1187` 已提供 `fork(subKey)`，可基于现有设计扩展。

```ts
regionSeed = hash(
  worldSeed,
  generatorVersion,
  domainId,
  floorId,
  regionId
)

terrainRng = fork(regionSeed, "terrain")
townRng    = fork(regionSeed, "settlement")
npcRng     = fork(regionSeed, "population")
ecologyRng = fork(regionSeed, "ecology")
```

强制约束：

- 相同输入必须产生相同的逻辑地图。
- 新增一件服装不能改变某个村庄的位置。
- Worker 完成顺序不能影响 NPC 身份。
- 玩法数据排序使用稳定 ID。
- 逻辑坐标统一量化，避免不同平台浮点误差影响地形判定。
- 哈希针对逻辑数据，排除 GPU 顶点排列、粒子和动画状态。

隐藏事件及高价值奖励使用房主独立保存的随机流。验证赛季由服务器掌握该部分随机资料，客户端只接收已揭示内容。

### 第三步：区域增量

```ts
interface RegionDelta {
  worldId: string
  domainId: number
  floorId: number
  regionId: string
  epoch: number

  baseHash: string
  fromRevision: number
  toRevision: number

  operations: RegionOperation[]
  resultHash: string
}
```

典型操作：

```text
npc.schedule.changed
merchant.stock.changed
crop.harvested
plot.object.placed
encounter.revealed
boss.defeated
quest.branch.resolved
unique.reward.claimed
```

客户端只订阅当前区域、相邻区域和明确需要观察的队伍实体。

例如四人分别处于农场、港口和深井时，农场的每株作物不需要同步给地下队友。

### 新网络预算

以下为 B6/B7 建议验收目标。

| 数据 | 频率 | 预算 |
|---|---:|---:|
| 角色位置与动作 | 15–20 Hz | 每玩家快照约 48–100 B，需量化编码 |
| 战斗与背包操作 | 按事件 | 可靠有序 |
| 世界时钟 | 1 Hz + 纠偏 | 客户端插值 |
| 作物、居民和商铺 | 状态变化时 | 区域订阅 |
| 外观与装备 | 版本变化时 | 只传差异 |
| 稳态单客户端下行 | 四人普通探索 | 目标平均 ≤20 KB/s |
| 冷区域初次同步 | 按需 | 常规区域压缩后目标 ≤128 KB |
| 短线重连 | 保留日志范围内 | 目标 3 秒内恢复可操作 |

当前 `TransportLayer.js` 同时涉及 WebSocket 和可选 WebRTC DataChannel。只有实际使用支持无序或不可靠传输的通道时，移动快照才能获得相应传输特性。WebSocket 路径需要在发送前合并过期快照。

`HostAuthoritativeSession.js:1492–1502` 目前只保留 512 条内存增量。未来应按时间和字节分别设置上限，定期做区域检查点。若重连版本早于日志下限，发送相关区域快照，再补后续事件。

---

## 1.7 携带角色进入和退出房间

### 出发

```text
选择角色
 → 选择随行装备、宠物和货物
 → 查看房间携带规则
 → 创建旅行事务
 → 保存出发前快照
 → 房主接受角色
 → 个人档案进入旅行占用状态
```

房间应提供三种直接可理解的选项。

| 选项 | 规则 |
|---|---|
| 自由携带 | 允许使用已有装备与能力 |
| 等级同步 | 高等级角色临时调整到房主指定范围，原始成长保留 |
| 新人同行 | 使用临时角色或限定起始装备 |

等级同步应在进入房间时创建派生战斗属性，退出时丢弃临时压缩结果。禁止直接修改护照原始等级。

### 联机期间

所有永久资产变化经过可重放的事务回执。

```ts
interface TravelReceipt {
  travelId: string
  receiptId: string
  sequence: number
  passportId: string
  worldId: string
  transactionId: string

  grantedItems: PortableItem[]
  consumedInstanceIds: string[]
  learnedSkillIds: string[]
  progressionDelta: ProgressionDelta
  worldRevision: number
}
```

购买、消耗、交换、锻造和奖励都必须覆盖。

装备转出、消耗及高价值奖励要即时保存回执，不能等到正常退房才集中结算。

### 退出和掉线

| 情况 | 处理 |
|---|---|
| 正常退出 | 对齐最后确认回执，提交个人切片，解除旅行占用 |
| 客户端掉线 | 保留房主角色记录和租约，重连补发遗漏回执 |
| 房主崩溃 | 从房主持久事务日志恢复最后已提交进度 |
| 重复回执 | 按 `receiptId` 幂等忽略 |
| 交易中途断线 | 查询事务状态，禁止客户端自行补发物品 |
| 房主长期无法恢复 | 好友模式允许显式恢复个人分支，标记为非认证来源 |
| 验证赛季断线 | 以服务器已提交记录为准 |

好友模式可以实现正常故障下的防重复和恢复，但客户端与房主都能控制本地文件，无法保证绝对防作弊。必须在产品层公开这条边界。

---

## 1.8 领地如何跨世界

### 拍板采用三种能力

1. **永久领地留在所属世界。**
2. **其他玩家可以拜访这块领地。**
3. **领主可以携带设计蓝图，在另一世界重新落址。**

不建议让玩家把一整座实际经营中的城镇直接放进任意好友世界。那会造成地形覆盖、NPC 复制、库存复制、商路冲突和税收重复结算。

### Plot-local 数据结构

现有基础：

- `LeasablePremisesAndShopkeeping3D.js:2777–2804` 已有局部及世界空间概念。
- `3461–3498` 使用半米网格计算家具占地。
- `3641–3709` 已有 `slotVersion`、`layoutRevision`。
- `4020–4069` 已有 `exportCoopFurnishingSnapshot()` 与过期版本处理。
- `FarmingAndHusbandry3D.js` 已存在农场原点、位置偏移和地块状态。

建议统一为：

```ts
interface PlotInstance {
  plotId: string
  worldId: string
  ownerPassportId: string

  origin: Vec3
  yaw: number
  terrainProfileId: string

  gridSizeM: 0.5
  plotRevision: number

  buildings: LocalPlacement[]
  furnishings: LocalPlacement[]
  crops: CropState[]
  livestock: LivestockState[]

  permissions: PlotACL
  storageContainerIds: string[]
  residentNpcIds: string[]
}
```

所有建筑和家具保存局部坐标：

```text
worldTransform = plotTransform × localTransform
```

建筑轮廓、门口、楼层、高度和支撑点必须继续经过 `SurfaceRegistry`、`BuildingPhysics`、`SpatialWorld` 校验。

### 蓝图能带走什么

| 数据 | 可导出蓝图 |
|---|:---:|
| 建筑造型与布局 | ✓ |
| 家具位置及旋转 | ✓ |
| 材质、染色、装饰方案 | ✓ |
| 店铺招牌和菜单设计 | ✓ |
| 建筑设计权限 | ✓ |
| 实际库存、金币 | ✗ |
| 已成熟作物和牲畜 | ✗ |
| 雇员及居民 | ✗ |
| 当地土地所有权 | ✗ |
| 建筑已投入的实际材料 | ✗ |

蓝图在另一个世界落址时重新结算土地和建筑成本。

### 好友拜访与协作

权限建议划分为：

```text
Visit       参观
Interact    使用允许的公共设施
Harvest     采收授权田地
Build       布置家具和建筑
Manage      管理商铺与仓储
```

编辑指令最小字段：

```ts
{
  plotId,
  commandId,
  basePlotRevision,
  targetCells,
  expectedObjectVersion,
  operation
}
```

房主执行布局验证。多人操作同一区域时使用短期格子租约，建议 5 秒并允许续期。提交后递增相应版本。

不同区域的编辑可以并行。过期编辑只重新同步受影响范围，禁止客户端上传整块领地覆盖房主状态。

离线拜访可提供最后一次发布的只读快照。实时经营和共同建设需要原世界在线，或未来托管服务支持。

---

## 1.9 经济保护与稀有品尊严

### 必须建立两个经济圈

| 能力 | 个人与好友世界 | 验证赛季世界 |
|---|---|---|
| 单机自由存档 | 支持 | 本地仅缓存 |
| 自定义 Seed | 支持 | 由服务器规则决定 |
| 好友交换 | 支持 | 经权威账本 |
| 个人装备展示 | 支持 | 可展示非认证外观投影 |
| 公共认证拍卖 | 禁止 | 支持 |
| 排行榜与赛季首获 | 不参与 | 支持 |
| 角色资产权威 | 本地与房主 | 持久化服务端 |
| 回档 | 允许 | 无权回滚服务端资产 |

最重要的产品原则是保留单机玩家的自由。不能为了一个尚未上线的公共拍卖市场，削弱绝大多数人的单人游戏体验。

### 物品流转状态

```text
OWNED
  → TRADE_LOCKED
  → ESCROWED
  → TRANSFERRED
  → OWNED

OWNED
  → CONSUMED

OWNED
  → BOUND
```

`src/domain/economy/TransactionCoordinator.js:261–298` 当前允许注册包含 `item` 的拍卖记录，`escrowed` 默认真。

`883–903` 在找不到拍卖记录时，还可以根据 `request.item` 创建临时拍卖。

这种能力可保留给内部模拟和可信本地流程。认证拍卖必须使用独立入口：

```ts
listItem({
  sellerId,
  instanceId,
  expectedInventoryRevision,
  priceCp
})

purchaseLot({
  buyerId,
  lotId,
  expectedLotRevision,
  expectedPriceCp
})
```

真正上架时从卖家库存移入托管。买方提交的请求不得自行提供物品内容。

每一个可交易实例必须保持下列不变量：

```text
任意时刻，一个 instanceId 只能拥有一个有效资产归属
```

已上架的物品不能同时装备、赠送、分解、用于制作或再次上架。

### 认证模式的真实工程代价

官方精选 Seed、存档校验和、房主签名都无法单独解决离线复制。

如果未来要开放全球拍卖，需要额外建设：

- 持久身份与登录服务。
- 认证角色及库存账本。
- 唯一物品签发与所有权数据库。
- 可验证的奖励结算和制造记录。
- 拍卖托管及货币结算。
- 服务端赛季规则和奖励预算。

**V20 优先完整交付好友联机和房间内市场。认证公共市场作为独立发行能力建设，在权威服务到位前保持关闭。**

---

# 第二部分　分级稀有奇遇与独特获得物

## 2.1 本轮最重要的设计判断

游戏应该让玩家觉得：

> 我经历了一件很少有人碰上的事，所以得到了这件东西。

稀有度必须同时体现四件事。

1. 某个世界里是否存在这条事件。
2. 玩家能否通过探索发现它。
3. 玩家如何解决它。
4. 最终获得物有什么值得长期保留的特点。

单纯把装备颜色从紫色改为金色，只会增加库存整理负担。

---

## 2.2 当前奖励算法不能直接用于世界级稀有度

`src/rules/CombatMathAndAffixLootV10.js:2708–2714` 当前 `rollRarity()` 的核心计算为：

```js
const roll = Math.min(
  1.2,
  this.rng.nextFloat()
    + luckBonus * 0.05
    + (tier - 1) * 0.14
)

if (roll >= 0.96) return 'legendary'
```

假设随机数均匀且幸运加成为零：

| 当前 tier | 理论 legendary 概率 |
|---:|---:|
| 1 | 4% |
| 2 | 18% |
| 3 | 32% |
| 4 | 46% |
| 5 | 60% |

这是现有公式的理论计算，未经运行抽样。

它适合普通战利品品质调节。若直接套到传世奇遇，高等级玩家将频繁获取所谓传世品。

### 正式拆分三个维度

```ts
interface RewardClassification {
  encounterTier: 0 | 1 | 2 | 3 | 4
  itemQuality: ItemQuality
  provenanceClass: ProvenanceClass
}
```

| 维度 | 含义 |
|---|---|
| `encounterTier` | 这段经历在世界中的稀有程度 |
| `itemQuality` | 物品当前制作质量与基础属性 |
| `provenanceClass` | 它的来源、唯一性和流通资格 |

一把普通品质的老裁缝剪刀，也可以是传世奇遇留下的独特生活工具。

---

## 2.3 五级世界稀有度预算

当前地图规模、四国结构与 C7 内容储备适合先按照以下预算实现。

### 单个完整世界的建议预算

| 等级 | 玩家称呼 | 每世界保底 | 每世界上限 | 分布规则 |
|---|---|---:|---:|---|
| T0 | 常见 | 80 个有效机会 | 按人口和世界时间补充 | 普通委托、生活琐事 |
| T1 | 罕见 | 32 | 56 | 四国各至少 6 个 |
| T2 | 稀有 | 12 | 20 | 四国各至少 2 个 |
| T3 | 史诗 | 4 | 8 | 每个政体至少有一条可追查线索 |
| T4 | 传世 | 2 | 3 | 至少一条生活线、一条冒险线 |

这里的数量指**真实可生成、可到达、可完成的隐藏机会**，不代表进入世界后自动获得奖励。

T3、T4 不随游戏时间自动刷新。

T1、T2 可在明确的季节、生态和人口变化条件下形成新事件，必须遵守独立的周期预算。

### 为什么每个世界都保底两条传世奇遇

玩家希望每个世界都有值得探索的秘密。如果大量世界根本没有传世事件，长期探索可能得到的反馈只有运气不好。

真正的稀有性可以通过更大的候选池建立。

例如：

- 80 个传世生活事件家族。
- 120 个传世冒险事件家族。
- 每世界分别抽取一个。
- 再根据世界条件决定第三条机会。

单个具体生活传世事件，在等权示例下约有 1.25% 的世界出现。单个具体冒险事件约为 0.83%。

这样既保证每个世界有秘密，也保留了跨玩家差异。

上述候选规模是内容建设目标，不是目前 C7 的实际库存。

### 预算必须有单写者

```ts
interface WorldRarityState {
  planVersion: number
  worldId: string
  candidateCatalogHash: string

  opportunities: {
    opportunityId: string
    templateId: string
    tier: number
    regionId: string
    familyId: string

    state:
      | 'reserved'
      | 'available'
      | 'discovered'
      | 'active'
      | 'resolved'
      | 'claimed'
      | 'retired'

    rewardReservationId?: string
    fallbackBindingId?: string
  }[]

  claimedWorldUniques: string[]
}
```

开档时优先计算逻辑机会和世界条件，仅在相关区域被加载时生成实体。

禁止为所有隐藏事件提前建立 Three.js 网格、NPC 和粒子效果。

### 防止大量重开仍然重复

生成器采用以下约束：

- 同一世界内，T3、T4 事件家族不重复。
- 相邻地区避免相同职业、相同困境和相同解决结构。
- 同一奖励家族限制同一世界的投放数量。
- 新开自由随机世界时，可选优先推荐玩家未见过的 Seed。
- 官方精选大陆必须对所有玩家保持相同的基础生成结果。

发现图鉴可以参与**选 Seed 推荐**，不要让不同玩家携带不同图鉴时生成不同的房主地图。

---

## 2.4 奇遇生成器

### C7 已经提供了非常好的起点

`src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/livingNpcEncounters.js:47–99` 已包含：

- `actorGroup`
- `members`
- `dailyRoutineHook`
- `livelihoodPressure`
- `causalIncident`
- `resolutions`

这说明现有内容已经具备“人物先于事件”的基础。

需要注意，`buildLivingQuestInstance()` 当前生成的多种解法会指向同一个下一阶段，并设置相近的奖励结构，例如固定 85 XP、22 金币。

后续必须让不同解法实际改变世界结果。

### 推荐生成结构

```ts
interface RareEncounterTemplate {
  templateId: string
  familyId: string
  rarityTier: number

  requirements: {
    biomeTags: string[]
    terrainTags: string[]
    ecologyTags: string[]
    seasonTags?: string[]
    npcRoleTags: string[]
    settlementNeeds: string[]
  }

  actors: ActorBinding[]
  causes: CausalNode[]
  clues: ClueDefinition[]
  solutions: ResolutionBranch[]
  consequences: WorldMutation[]

  rewardPoolId: string
  fallbackPolicies: FallbackPolicy[]
}
```

### 生成顺序

```text
地形与气候
  ↓
当地产业、资源与生态
  ↓
居民职业、家庭和收入来源
  ↓
真实存在的矛盾或机会
  ↓
因果模板与角色绑定
  ↓
地图上可观察的变化
  ↓
谣言、账单、遗迹、物证和人物行为
  ↓
不同解决方式
  ↓
永久世界变化与独特奖励
```

天气、季节与时辰应该影响线索可见性和解决条件，不能成为每秒重复抽取任务的随机开关。

### 稀有事件最低设计要求

| 指标 | T2 | T3 | T4 |
|---|---:|---:|---:|
| 独立线索来源 | 2 | 3 | 3–5 |
| 有实际差异的解决路线 | 2 | 3 | ≥3 |
| 可观察的世界变化 | 1 | 2 | ≥3 |
| 独特奖励表现 | 必须 | 必须 | 必须 |
| 关键人物失效后的替代路径 | 建议 | 必须 | 必须 |
| 能长期保留的玩家经历 | 建议 | 必须 | 必须 |

不能要求玩家必须按照某个固定顺序听完三段对话才能发现秘密。

玩家可以先看到异象，再寻找解释。也可以从远方商队听说这件事，主动前往调查。

---

## 2.5 三条可以直接制作的稀有奇遇

### 案例一　磨坊争水

**T2–T3，生活与经营方向**

直接扩展 C7 的 `c7_dw_npc_mill_water_dispute`，原始定义位于 `livingNpcEncounters.js:285` 附近。

旱季，磨坊主林满仓为了赶交一批面粉，提前落闸蓄水。下游种菜的秦阿婆连续几天取不到水。

玩家可能从三个地方知道这件事：

- 在集市发现蔬菜连续涨价。
- 在小河边看到菜畦干裂，水磨却一直在转。
- 在酒馆听见面包师抱怨面粉又迟了一天。

不同处理方式：

| 做法 | 后续变化 | 独特回报 |
|---|---|---|
| 说服双方早晨磨面、下午放水 | 两家恢复生产，地方食品价格逐渐回落 | 私房菜谱、稳定供货关系 |
| 帮忙修复废弃支渠 | 村庄新增可耕地，吸引新住户 | 水渠与灌溉建筑蓝图 |
| 自己垫付一批外地面粉 | 磨坊提前完成订单，菜农得到灌溉时间 | 商队长期采购资格 |
| 发现阿婆留下的耐旱老种并成功繁育 | 当地出现新的农产品和菜式 | 稀有作物品系 |

玩家经营农场、酒馆、商队都能获得不同价值。整条线可以完全不战斗。

---

### 案例二　盐滩上的脚印

**T3，大型魔物生态与探索方向**

某个低洼盐湖在旱季缩小，露出一片平日被水淹没的盐滩。

附近商队发现驮兽夜间频繁受到惊吓。当地猎人认为附近出现了新的大型魔物。

线索分布：

- 盐滩出现与当地已知魔物不同的足迹。
- 浅水中的鱼群改变活动区域。
- 一位老船夫记得几十年前也见过类似的白色幼兽。
- 湖西侧的废盐场存在已经停用多年的水道。

最终可以发现这里是某种迁徙魔物的繁育地。

| 玩家选择 | 长期结果 |
|---|---|
| 委托公会组织讨伐 | 获得独特材料及对应装备制作资格，迁徙群离开 |
| 恢复旧水道 | 迁徙地与商路分开，后续每年出现新的生态事件 |
| 建立保护区 | 居民发展观察、采集和饲育产业 |
| 长期照顾落单幼兽 | 获得罕见外观的个人伙伴 |

这类任务让战斗玩家与生活玩家都拥有值得追求的结果。

---

### 案例三　老裁缝的最后一单

**T4，服装、人物关系与生活秘技方向**

某座普通小镇有一位已经不开门做生意的裁缝。

她过去负责制作当地礼服，如今手指不太灵便，只接下了最后一笔订单。她的徒弟去了邻国，两人多年没有联系。

玩家可能通过二手衣铺、结婚典礼、商队布料订单发现这位裁缝。

最终可以：

- 找到徒弟，促成两人共同完成最后一件礼服。
- 自己学会处理特殊织物，替她完成订单。
- 收购老铺，雇用徒弟，把生意重新开起来。

传世奖励为独家剪裁技艺。

该技艺允许制作一种特殊轮廓的双层旅行披风，内衬可独立染色，披肩能适配不同种族体型，背部缝有制作人的小型纹样。

它无需提供额外攻击力。

只要其他玩家在自由港看到这件衣服，就可能想知道它是从哪里来的。这已经足以支撑一条优秀的传世生活任务。

---

## 2.6 统一奖励注册表

建议新增 `src/domain/rewards/RewardRegistry.js`，以及对应的契约和单写者结算服务。

```ts
type RewardCategory =
  | 'weapon'
  | 'skill'
  | 'equipment'
  | 'affix'
  | 'title'
  | 'appearance'
  | 'life'

interface RewardDefinition {
  rewardId: string
  definitionVersion: number
  category: RewardCategory
  subtype: string

  rarityTier: 0 | 1 | 2 | 3 | 4
  familyId: string
  gameplayEffectId?: string

  uniqueScope:
    | 'none'
    | 'passport'
    | 'world'
    | 'season'

  binding:
    | 'tradable'
    | 'bind_on_equip'
    | 'bind_on_learn'
    | 'bind_on_acquire'
    | 'world_bound'

  provenanceEligible: boolean
  assetRefs: string[]
  balanceProfileId: string

  nameKey: string
  descriptionKey: string
}
```

奖励定义、实际实例和角色已经掌握的能力分别保存。

```text
RewardDefinition
    ├── ItemInstance
    ├── SkillUnlock
    ├── TitleUnlock
    ├── AppearanceUnlock
    └── LifeKnowledgeUnlock
```

不要把每种奖励都包装成背包里的卷轴。玩家学会一道菜之后，它应该真正进入料理系统。

---

## 2.7 六类稀有奖励与完整生活奖励

| 类别 | 推荐设计 | 系统落点 | 平衡约束 |
|---|---|---|---|
| 武器 | 特殊轮廓、材料特征、独立战术交互 | `CombatMathAndAffixLootV10`、`WeaponBuildsAndSmithingSystem` | 不突破同级命中与伤害预算 |
| 技能 | 战技、法术、生活技艺、职业分支 | `CombatService`、职业技能注册表 | 遵守动作、资源、专注及冷却规则 |
| 装备与遗物 | 条件性防护、地形互动、探索能力 | `EquipmentService` | 同类效果互斥 |
| 词条 | 改变玩法规则的小型机制 | 现有 Affix 生成器与效果注册表 | 禁止递归触发和无限叠加 |
| 称号 | 新对话、社交身份、地方待遇 | `QuestService`、阵营及关系系统 | 限一个展示称号，不堆永久属性 |
| 外观 | 独特剪影、披风结构、纹样和染色 | `WardrobeFashionAndDyeSystem3D`、混合渲染 | 视觉与数值独立 |
| 生活奖励 | 作物、配方、建筑、宠物、乐谱和生产技艺 | 农牧、餐饮、领地、店铺、宠物系统 | 改变经营方式，防无限利润 |

### A. 武器与装备

稀有装备应让玩家改变一次战术选择。

例如：

- 一件与湿地行动相关的装备，使角色在浅水区域拥有新的移动选择。
- 一枚可以改变元素地表持续方式的戒指。
- 一件在保护同伴时提供特殊反应选项的饰品。
- 一套由某种大型魔物材料制成、保留明显鳞片轮廓的护甲。

C7 已有 16 组大型魔物、部位与装备用例，足以作为首批贯通素材。

每个顶级奖励家族至少要具备一项其他装备没有的机制，以及一个从远处就能看出的外观特点。

### B. 战技、法术与生活秘技

```ts
interface RareSkillDefinition {
  skillId: string
  professionId?: string
  prerequisites: string[]

  actionCost:
    | 'action'
    | 'bonus_action'
    | 'reaction'
    | 'ritual'
    | 'profession'

  resourceCost?: ResourceCost
  rechargeRule?: string

  exclusiveGroup?: string
  effectId: string
}
```

技能奖励可以通过拜师、长期经营、奇遇、研究和某个事件的特殊结局获得。

生活技艺同样应包含机制变化：

- 特殊腌制办法可以制作适合长期运输的食品。
- 新嫁接技艺可以在同一果树上培育不同果实。
- 特殊剪裁技艺可以制作普通裁缝无法完成的披风。
- 一种建筑工艺可以解锁新的屋顶结构和室内布局。

### C. 稀有词条

当前 `CombatMathAndAffixLootV10.js:2681–2706` 已经通过 `sourceTags` 优先挑选匹配地域、魔物、制作来源的词条。

可以直接增加机制层：

```ts
interface MechanicAffix {
  affixId: string
  triggerEvent: string
  conditionId: string
  effectId: string

  oncePerTurn: boolean
  internalCooldown: number
  exclusiveGroup: string
  budgetCost: number
  maxTriggerDepth: number
}
```

推荐初始约束：

- 每件装备最多一个核心机制词条。
- 每件装备最多两个辅助词条。
- 同一 `exclusiveGroup` 同时只能激活一个。
- 次级效果默认不能再次触发同来源效果。
- 单次事件的连锁深度上限建议为 2。

素材工厂只能引用已经批准的 `effectId`。不能通过资产描述符注入任意执行逻辑。

### D. 称号

有用的称号应该改变 NPC 如何看待玩家。

| 示例称号 | 实际作用 |
|---|---|
| 老船长 | 部分港口 NPC 提供航线见闻 |
| 御用裁缝 | 特定贵族家庭愿意委托礼服订单 |
| 百宴主厨 | 宴席活动可以获得特殊宾客 |
| 牧场主 | 部分牲畜商人主动提供稀有品种线索 |
| 深井领路人 | 部分地下营地新增询问路线的互动 |

称号应允许收藏、自由展示，禁止堆叠全局增伤、经验和交易折扣。

### E. 独特外观

当前路线 C 非常适合稀有外观生产。

源码已有：

- `WardrobeFashionAndDyeSystem3D.js:2350–2434` 双通道染色相关实现。
- `src/engine/hybrid/SoftClothAttachment3D.js` 柔性挂件及分级模拟。
- `src/world/HeroicMiniatureSculptor3D.js` 角色骨架和面部接线。
- 后续 `114df3d` 的 `RouteCPackAdapter` 提供 C7 分区和混合资产消费能力。

稀有外观建议分五种识别层次：

```text
远距离    独特整体轮廓
中距离    材质、剪裁和颜色分区
近距离    刺绣、边饰和特殊纹样
运动时    披风、飘带及布料摆动
检查时    制作者、来源和历史铭刻
```

禁止通过整件装备常驻发光来表达稀有度。将视觉重点放在轮廓、材质和运动特征上。

### F. 生活线传世奖励必须同等丰富

| 系统 | 稀有获得物 | 长期价值 |
|---|---|---|
| 农业 | 耐旱种苗、特殊果树、罕见花种 | 培育、经营与园艺收藏 |
| 牧场 | 特殊毛色、不同习性的动物 | 繁育、展示与陪伴 |
| 钓鱼 | 稀有鱼种、养殖技术 | 鱼塘经营和料理 |
| 酒馆 | 失传菜谱、陈酿方法 | 独特菜单、特定客群 |
| 建造 | 地区建筑蓝图、特殊窗顶与庭院 | 自家城镇的视觉个性 |
| 行商 | 特殊货源、工艺授权 | 独家经营方向 |
| 乐器 | 地方乐谱、罕见乐器造型 | 演奏、节庆与 NPC 互动 |
| 宠物 | 特殊色型、行为与互动动作 | 长期陪伴及展示 |

珍奇品种可以繁育，但需要区分原始个体与后代。

最初从奇遇获得的个体拥有完整首获铭刻。后代保留血统和培育者信息，不继承原始世界唯一资格。

家具、种苗、酒类与服装同理。允许玩家发挥生产技艺，不能通过复制制造出无数件都自称世界首件的传世品。

---

## 2.8 来源铭刻

### 强烈建议将其做成长期收藏功能

```ts
interface ProvenanceStamp {
  version: 1
  instanceId: string
  definitionId: string

  originWorldId: string
  originWorldName: string
  originSeedDigest: string
  generatorVersion: number

  sourceEncounterId: string
  sourceQuestNameKey: string
  sourceLocationKey: string

  firstOwnerPassportId: string
  firstOwnerDisplayName: string
  acquiredGameDay: number
  acquiredWorldTime: number

  creatorPassportId?: string
  parentInstanceIds?: string[]

  trustDomain: 'personal' | 'friends' | 'verified'
  receiptId: string
  issuerId?: string
  signature?: string
}
```

物品原始来源永久不变。后续交易、重新锻造与转赠单独记录。

### 游戏内展示示例

> **双层旅行披风**  
> 林地织布，铜扣，深绿内衬  
>
> 由伊芙于王历 317 年秋制成。  
> 她在白桦城附近跟随裁缝玛塔学会了这种做法。  
>
> 首位持有人　伊芙  
> 出自　灰湾大陆 · 7F3A  
> 现持有人　罗恩

使用 `src/i18n/I18nService.js:124–146` 的翻译与术语解析能力。

铭刻保存稳定事件 ID、本地化键和必要的历史显示快照。默认展示短 Seed 摘要，不公开完整 Seed、平台账户标识或隐藏事件精确坐标。

来源铭刻代表个人或房主记录的经历。只有经过真正验证的服务签发，才能在界面上标记官方认证。

---

## 2.9 多人稀有任务如何分奖励

必须在 B6 前决定，否则后续四人联机很容易成为抢最后一下和抢任务对话。

### 奖励作用域

| 作用域 | 示例 | 四人完成时 |
|---|---|---|
| `world` | 世界唯一遗物 | 产生一件实体 |
| `passport` | 学会技能、配方、称号 | 每位符合参与条件的角色各一次 |
| `shared_world` | 修复村庄、解锁路线 | 所有人共享世界变化 |
| `party_material` | 普通素材、货币 | 按房间规则分配 |
| `season` | 认证赛季首获 | 经认证服务结算 |

T4 实体物品采用以下默认规则：

- 首次发现时提前显示分配规则。
- 完成事件时冻结符合条件的参与者。
- 唯一实体按预先选择的队伍规则分配。
- 所有有效参与者获得发现记录及对应的个人纪念奖励。
- 四人重复进出房间不能再次生成同一件物品。

领取键应使用：

```ts
claimKey = hash(
  worldId,
  opportunityId,
  stageId,
  rewardSlotId,
  scope,
  beneficiaryId
)
```

其中世界唯一奖励的 `beneficiaryId` 使用固定世界作用域，不能使用当前领取人 ID，否则换一个角色就能再次领取。

奖励事务建议统一收敛到：

```ts
RewardGrantService.grant({
  claimKey,
  opportunityId,
  recipientPassportId,
  rewardDefinitionId,
  expectedWorldRevision,
  transactionId
})
```

成功条件应同时满足：

1. 奖励资格有效。
2. 唯一领取记录已建立。
3. 物品、技能或配方已进入目标领域。
4. 世界状态已推进。
5. 持久事务回执已写入。

背包满时将奖励进入持久领取箱。客户端重复请求时返回原始结果。

---

## 2.10 数值膨胀红线

`src/rules/WeaponBuildsAndSmithingSystem.js:4884–4894` 当前已经定义 `V19_ANTI_INFLATION_CAPS`。

| 当前上限 | 数值 |
|---|---:|
| 强化等级 | +3 |
| 单一来源命中奖励 | +3 |
| 单一来源伤害奖励 | +5 |
| 合并强化命中奖励 | +5 |
| 合并强化伤害奖励 | +5 |
| 武器法术 DC 奖励 | +3 |
| 暴击概率额外奖励 | 15% |

`5046–5080` 的 `recomputeBoundedWeaponTotalBonusesV19()` 已有合并上限逻辑。

**稀有奖励必须进入同一个最终预算计算，不能在计算完成后再额外叠加一层传世属性。**

建议新增以下验收目标：

| 项目 | 红线 |
|---|---|
| 同等级、同职业、同场景持续输出 | 传世构筑相对成熟常规构筑平均提升目标 ≤15% |
| 条件性爆发 | 必须付出行动、资源、位置或冷却代价 |
| 新增行动次数 | 默认禁止无限追加，特殊机制逐项审批 |
| 命中、AC、DC | 必须通过统一最终上限 |
| 战斗词条 | 不允许自触发循环 |
| 生活生产 | 相同资本和时间条件下禁止无成本无限复制 |
| 经营利润 | 稀有生产线必须有原料、客群、运输或生产周期约束 |
| 稀有称号 | 不提供永久全局战斗倍率 |

获得稀有物之后，玩家应该拥有更多值得尝试的玩法。

一个人能学会独特裁缝技艺，另一个人能经营稀有果园，第三个人能形成特殊战术构筑。三者都应该有理由长期保留自己的角色。

---

# 第三部分　Wave 7–9 三轨施工调整

## 3.1 B6 动工前必须冻结的接口

这是本报告最重要的执行表。

以下八项必须先完成契约与最小可运行骨架。无需等待所有界面、经济服务和稀有内容全部完成。

| ID | 前置任务 | 主责 | 必须交付 |
|---|---|---|---|
| A-P01 | 永久身份与 ID 规则 | A | Profile、Passport、World、Instance、Encounter 身份规范 |
| A-P02 | 双层存档契约 | A | `Passport.d.ts`、`WorldInstance.d.ts`、迁移与提交接口 |
| A-P03 | 地图生成与固定枢纽契约 | A | `HubTopology.d.ts`、区域 ID、生成版本、固定连接口 |
| A-P04 | 区域增量协议 | A 定义，B 实现 | `RegionDelta.d.ts`、订阅、版本、快照与重连策略 |
| A-P05 | 联机护照与携带规则 | A 定义，B 实现 | 加入握手、旅行回执、资产许可、断线行为 |
| A-P06 | 奖励与来源契约 | A | `Rewards.d.ts`、唯一作用域、来源、绑定与结算 |
| A-P07 | 领地局部坐标 | A 定义，B 实现 | `Plot.d.ts`、蓝图与实际领地边界 |
| A-P08 | C8/C9 资产元数据 | A 定义，C 消费 | 可选描述符、资源索引、校验规则 |

### 合并顺序

```text
B5 完成合入
    ↓
I6 检查出生、奖励和输入实际接线
    ↓
I7 合入路线 C 与 C7 消费适配
    ↓
A-P01 ~ A-P08 集中冻结契约
    ↓
更新 Contract Lock 与 Ownership Manifest
    ↓
B6 与 C8 并行启动
```

不需要为新增计划返工已经完成的 W7 渲染核心，也不需要让素材工厂停下来等待网络系统全部完成。

---

## 3.2 三轨所有权必须遵循现有仓库门禁

`engineering/ownership/manifest.json` 已经定义三轨写入边界。

| 轨道 | 当前实际写入范围 |
|---|---|
| Track A | `src/main.js`、`src/contracts/**`、`src/save/**`、`src/core/**`、`src/features/**`、工程门禁、PackLoader |
| Track B | `src/world/**`、`src/domain/**`、`src/network/**`、`src/rules/**`、`src/quests/**`、`src/systems/**`、`src/app/Campaign*.js`、`src/ui/**` 等 |
| Track C | 各资产包目录、`src/content/packs/manifest.json`、`tests/packs/**`、资产交付文档 |

源码位置：

- Track A　`engineering/ownership/manifest.json:18–85`
- Track B　`86–189`
- Track C　`191–219`

因此，本地 Track A 负责 Multiplayer 的契约、服务注入及集成，`src/network/**` 的内部实现按照当前规定由 Track B 独占。

如果希望本地直接承担网络实现，必须先在所有权清单中正式移动该目录，并同步更新 B6 派单。

当前清单仍以此前 54 个 WP 和 I0–I5 为核心。Wave 8 开工前，应将新增 WP、`src/i18n/**`、混合渲染适配器及新增目录纳入正式所有权管理。

---

## 3.3 Track A　本地核心轨道

### Round A8 增补任务

| WP-ID | 优先级 | 建议文件 | 核心交付 |
|---|---|---|---|
| A8-01 | P0 | `src/contracts/Passport.d.ts`、`WorldInstance.d.ts` | 个人和世界数据归属、稳定身份、版本定义 |
| A8-02 | P0 | `src/contracts/Save.d.ts`、`src/save/SaveSlotManager.js` | 双切片提交入口与读回恢复 |
| A8-03 | P0 | `src/save/SaveMigrationRegistry.js`、新增 `PortableSaveMigration.js` | V1–V20 转换、实例 ID 映射、迁移备份 |
| A8-04 | P0 | `src/contracts/Multiplayer.d.ts`、新增 `Travel.d.ts` | 世界握手、能力协商、携带与回执 |
| A8-05 | P0 | 新增 `HubTopology.d.ts`、`RegionDelta.d.ts`、`Plot.d.ts` | 五枢纽、分区、地块和蓝图契约 |
| A8-06 | P0 | 新增 `Rewards.d.ts`、`src/core/RewardCatalog.js` | 奖励定义注册骨架、铭刻格式、稳定 ID 查询 |
| A8-07 | P0 | `src/contracts/AssetPackContract.d.ts`、`src/content/packs/PackRegistry.js` | 可选元数据、快速索引、玩法与视觉哈希 |
| A8-08 | P0 | `src/features/**`、`scripts/engineering/**` | 新功能开关、契约门禁、资产引用闭合检查 |
| I8 | P0 | `src/main.js` | 注入领域服务，统一保存、奖励、旅行和联机生命周期 |

新增 `RewardCatalog` 只负责不可变定义的读取与校验。

实际奖励授予由 B 的 `RewardGrantService` 调用现有库存、经济和任务单写者执行。避免形成两个奖励结算中心。

### Contract v2 的正式建议

现在规划，Wave 8 暂不全局切换。

在 Wave 9 满足以下条件后再决定是否正式升级：

- V1–V20 测试存档全部可读。
- 新旧存档往返数据比较通过。
- 新协议可拒绝不兼容客户端。
- B6/B7 和 C8/C9 已经消费稳定契约。
- 不再依赖旧接口完成正确保存。
- 全仓 Contract Lock 能够一次性更新。

如果只是增加可选字段和独立协议，完全可以继续使用 Contract 1。

目前 `scripts/engineering/check-contracts.mjs:139–181` 会校验文件长度与 SHA-256。所有契约修改应由同一个集成人集中提交和更新锁，子 Agent 不得分别重写锁文件。

---

## 3.4 Track B　Session 1 · Round B6

### B6 应正式扩展为随机世界、生活领地与跨世界基础

以下建议包均沿用 Track B 现有写入边界。新增文件名称是建议方案。

| WP-ID | 优先级 | 独占模块 | 工作内容 |
|---|---|---|---|
| B6-01 | P0 | `src/world/HubTopology.js`、`MacroWorldGraph.js` | 四城一港固定拓扑、17 种族属地和道路连接 |
| B6-02 | P0 | `src/world/generation/**` | 独立随机流、稳定实体 ID、程序化村镇和外域 |
| B6-03 | P0 | `src/world/regions/**` | `RegionDeltaStore`、分区检查点、增量恢复 |
| B6-04 | P0 | `src/app/CampaignDraft.js`、`CampaignFactory.js` | 新角色或已有角色、新世界预设、精选大陆 |
| B6-05 | P0 | `src/network/**` | WorldDescriptor、Passport 加入、区域订阅、增量同步和重连 |
| B6-06 | P0 | `src/domain/territory/**` | Plot-local、领地权限、建筑蓝图、拜访与协作 |
| B6-07 | P1 | `src/domain/population/**` | NPC 家庭、职业、日程、产业和关系网 |
| B6-08 | P0 | `src/domain/encounters/**` | 世界稀有度预算、事件预留、发现条件和多路线结果 |
| B6-09 | P0 | `src/domain/rewards/**`、`src/domain/quests/QuestService.js` | 统一奖励事务、唯一领取、领取箱、来源铭刻 |
| B6-10 | P1 | `src/extensions/commerce/**`、租赁经营模块 | 产权、店铺、雇员、商队、实际托管和交易 |
| B6-11 | P1 | `src/systems/FarmingAndHusbandry3D.js` 及生活领域模块 | 稀有种苗、繁育、农牧、钓鱼、料理、生活秘技 |
| B6-12 | P1 | `src/ui/` 下新增独立世界及收藏面板 | 世界选择、携带规则、个人见闻录、铭刻、领地拜访 |

建议 B6 分成两批并行合入，避免一个 Agent 依赖另一个 Agent 尚未完成的内部实现。

```text
B6 第一批
01 / 02 / 03 / 04 / 05 / 06 / 07 / 08 / 09

B6 第二批
10 / 11 / 12 + 第一批实际联调
```

### B6 必须交付的实际游戏结果

- 任意种族均能在合理的文化属地创建角色。
- 自由随机世界和官方精选大陆都能进入。
- 角色可以在自己的世界生活、经营、探索。
- 可以携带角色加入好友世界。
- 单机经营进度不会被好友世界覆盖。
- 四人可以共同进入同一随机区域。
- 领地可以拜访及授权协作。
- 至少完整贯通 T0–T4 五档事件与七类奖励结构。
- 生活玩家无需完成战争主线即可拥有高级经营和传世生活奖励。

---

## 3.5 Track B　Session 1 · Round B7

B7 集中补齐大型冒险内容、怪物生态、晶石技能、百层深井和世界战争。

| WP-ID | 模块 | 本轮增补内容 |
|---|---|---|
| B7-01 | 大型魔物生态 | 巢穴、迁徙、踪迹、年龄与稀有个体 |
| B7-02 | 部位与素材 | 权威部位状态、独立素材来源和领取记录 |
| B7-03 | 专属装备 | C7 的 16 组魔物装备消费、制作人和材料血统 |
| B7-04 | 稀有技能与晶石 | 技能定义、学习条件、资源预算、互斥机制 |
| B7-05 | 原创百层深井 | 自由港主井、侧井、按世界和楼层保存的状态 |
| B7-06 | 灾潮与战争 | 政体、聚落、交通、价格和人口变化 |
| B7-07 | 传世任务 | 长期 NPC 因果、隐藏路径、关键人物失效替代方案 |
| B7-08 | 稀有机制词条 | 接入现有 V10 词条与 V19 最终属性预算 |
| B7-09 | 联机冒险 | 四人探索、战斗、共同奖励、断线重连及资格冻结 |
| B7-10 | 生活与冒险交叉 | 魔物材料工艺、特殊料理、保护区经营、前线旅店等 |

B7 任何怪物、战争或深井模块都不得直接向个人库存写入高价值奖励。

统一调用 B6 的奖励服务。

```ts
RewardGrantService.grantFromEncounter(...)
RewardGrantService.grantFromCrafting(...)
RewardGrantService.grantFromProfession(...)
RewardGrantService.grantFromWorldEvent(...)
```

同一条稀有事件，生活路线和冒险路线必须有独立成立的结局。禁止默认把战斗结局设置成唯一能获得最高品质奖励的路线。

---

# 第四部分　Track C 素材工厂调整

## 4.1 现有 C7 资产如何直接利用

根据 `docs/engineering/packs/round_c7.md:7–23`，当前已有以下资产。

| C7 素材 | 现有数量 | 新需求中的用途 |
|---|---:|---|
| 种族面部表情 | 17 种族 × 8 情绪 | 关键奇遇人物与交谈 |
| 柔性附件 | 32 | 传世披风、围巾、发束 |
| 服装分区记录 | 279 | 旧服饰和新稀有服装兼容 |
| 水体、瀑布、天气配方 | 24 | 条件性秘境和生态异常 |
| 种族出生建筑 | 24 | 文化属地开局 |
| 领地建城套件 | 30 | 1–3 级领地成长 |
| 农作物、鱼类及工具 | 54 | 稀有品系及产业基础 |
| 酒馆、菜品与饮料 | 32 | 地区经营、宴席和秘传料理 |
| 大型魔物、部位、装备 | 48 | 16 组怪物专属制作循环 |
| 深井生态、营地、人物事件 | 48 | 百层生态与人物事件生成 |

现有 1,333 项资产已经具备相当规模。

C8、C9 的优先任务是增加能够改变玩家经历、形成明显视觉差异的内容，同时提高核心系统对已有素材的实际消费率。

---

## 4.2 Round C8 增补派单

### 主目标：公共枢纽、领地、高随机外域与生活奇遇

建议 C8 继续使用十路并行，每个包拥有独立目录。

以下为新增产量建议。

| 包 ID | 建议数量 | 交付内容 |
|---|---:|---|
| `pack_c8_capital_core_plazas` | 4 套 | 四国固定广场、文化建筑、道路接口和出生接驳 |
| `pack_c8_greysail_freeport` | 24 | 自由港、总公会、拍卖厅、深井入口、旅店与码头 |
| `pack_c8_hub_social_exhibits` | 32 | 展柜、服装展示架、商铺招牌、荣誉展示物 |
| `pack_c8_wilderness_landmarks` | 48 | 可远观的遗迹、古道、特殊地形和探索地标 |
| `pack_c8_rare_clue_sites` | 48 | 奇遇现场、足迹、残损建筑、异常植物及环境证据 |
| `pack_c8_personal_estate_kits` | 36 | 庄园、院墙、花园、独栋店铺与分店 |
| `pack_c8_rare_crops_and_breeds` | 48 | 稀有作物、特殊果树、牲畜和鱼类品系 |
| `pack_c8_secret_recipes_and_crafts` | 40 | 私房菜、酿造、工艺、生活秘技相关资产 |
| `pack_c8_living_rare_encounters` | 48 | 具有独立人物关系、线索和不同结局的生活奇遇 |
| `pack_c8_distinctive_garments` | 32 | 高辨识度服装剪影、传世披风、特殊染色分区 |

合计约 **360 项交付单元**。大型广场按完整场景套件验收，不能通过拆成零碎资产凑数量。

### C8 特别要求

固定枢纽资产必须包含：

- 固定服务入口。
- 角色和队伍集合点。
- 道路与港口连接端口。
- 完整碰撞范围。
- 明确的交互 Socket。
- 室内外及楼层标记。
- 摄像机安全范围。
- 领地与建筑展示接口。

每一个奇遇现场资产都要回答：

> 玩家走过这里时，能从画面中发现什么异常？

若必须依赖一个感叹号和说明文字才能发现所有内容，现场设计应退回调整。

---

## 4.3 Round C9 增补派单

### 主目标：传世奖励、怪物生态、深井与危机事件

| 包 ID | 建议数量 | 交付内容 |
|---|---:|---|
| `pack_c9_signature_weapons` | 36 | 独立剪影、材料特点、不同文化的稀有装备外观 |
| `pack_c9_relics_and_accessories` | 48 | 戒指、护符、遗物、特殊器具 |
| `pack_c9_apex_creature_families` | 24 组 | 大型魔物生态家族与地区变体 |
| `pack_c9_apex_crafted_sets` | 48 | 与魔物外形有关联的装备和生活工艺品 |
| `pack_c9_rare_companions` | 32 | 宠物、坐骑、稀有色型和特有行为 |
| `pack_c9_deepwell_secret_sites` | 40 | 隐藏楼层、地下聚落、侧井和探索现场 |
| `pack_c9_crystal_skill_visuals` | 40 | 原创职业技能和晶石效果描述符 |
| `pack_c9_war_and_disaster_states` | 36 | 城镇危机前后状态、避难营地、复建场景 |
| `pack_c9_legendary_encounters` | 32 | 高阶人物事件、生态事件与传世遭遇 |
| `pack_c9_rare_life_collections` | 40 | 稀有家具、乐器、珍藏菜品与经营展示资产 |

C9 首批事件内容应优先与 B7 的实际生成条件对齐。不要让素材工厂自行创造未被核心代码支持的魔法规则、经济算法和任务状态。

---

## 4.4 资产描述符需要增加什么

`src/contracts/AssetPackContract.d.ts:286–336` 的 `AssetEntryDescriptor` 当前已经包含：

```text
id / category / domain / baseClass
bounds / colliders / interactionSockets
budget / iconRecipe
garmentMeta / furnishingMeta
buildingMeta / creatureMeta
```

建议新增可选 `discoveryMeta`：

```ts
interface AssetDiscoveryMeta {
  schemaVersion: 1

  rarityTier?: 0 | 1 | 2 | 3 | 4
  provenanceEligible?: boolean
  rewardCategory?: RewardCategory

  familyId?: string
  variantId?: string
  appearanceSignature?: string

  biomeTags?: string[]
  climateTags?: string[]
  cultureTags?: string[]
  sourceEventTags?: string[]

  hubAnchorTag?: string
  interactionPurpose?: string

  blueprintEligible?: boolean
  companionEligible?: boolean

  hybridProfileId?: string
  i18nKey?: string
  i18nLoreKey?: string
}
```

### 权限边界

| 内容 | Track C 可以定义 | 由 A/B 核心裁决 |
|---|:---:|:---:|
| 外观与轮廓 | ✓ | |
| 材质与染色分区 | ✓ | |
| 地貌适配标签 | ✓ | |
| 建议稀有度 | ✓ | |
| 奇遇适用条件 | ✓ | |
| 掉落数量或概率 | | ✓ |
| 世界唯一资格 | | ✓ |
| 战斗数值和效果 | | ✓ |
| 实际来源铭刻 | | ✓ |
| 交易认证 | | ✓ |
| 角色与世界写入 | | ✓ |

资产的 `rarityTier` 是内容建议值。最终投放由 `RewardRegistry` 和世界稀有度预算裁决。

### 性能红线

生成世界时不得为读取一条稀有度或地貌标签而加载整个资源包。

建议由工程脚本构建轻量索引：

```ts
interface AssetIndexEntry {
  assetId: string
  packId: string
  familyId: string
  tags: string[]
  rarityTier?: number
  visualHash: string
}
```

B6 使用轻量索引完成逻辑选择。

真正进入场景、打开衣橱或查看物品时，再通过现有 `PackLoader` 动态加载对应资产。

保持现有路线 C 渲染分域、体素结构约束、离线图标、资源释放及中文/IP 门禁。

---

# 第五部分　Wave 9 验收与发布门槛

## 5.1 高随机世界验收

以下测试建议自动化执行，统计逻辑生成数据，无需每个 Seed 都创建完整 WebGL 场景。

| 验收项目 | 建议门槛 |
|---|---|
| 随机世界生成 | 至少 1,000 个不同 Seed |
| 固定枢纽 | 每个 Seed 五个核心区域全部可用 |
| 17 种族出生 | 每种族至少覆盖 100 个 Seed，无错误阵营和无效落点 |
| 基础拓扑一致性 | 相同生成版本、Seed、玩法清单的逻辑哈希一致率 100% |
| 稀有预算 | 每个 Seed 满足 T1–T4 上下限 |
| 传世奇遇 | 每世界至少一条生活线和一条冒险线 |
| T3/T4 解法 | 至少三条具有不同实际结果的路线 |
| 事件可达性 | 所有保底事件存在有效入口和可行解 |
| 跨档重复 | 连续 10 个推荐随机世界监控 T3/T4 家族重合率 |
| 资源引用 | 任务、奖励、资产、本地化键悬空数量为 0 |

随机度还需要检测结构差异。

只改变居民姓名、颜色和数字，任务目标、地点排列与结局完全相同的事件，应归入同一模板家族计数。避免数据量很大、实际体验重复。

---

## 5.2 存档与四人联机验收

| 测试 | 必须达到的结果 |
|---|---|
| V1–V19 全版本迁移 | 全部夹具可读取，原始档案保留 |
| 重复迁移 | 对同一输入生成相同映射，零重复实例 |
| 双切片断电 | 任意写入阶段中断，恢复旧提交或新提交中的完整一份 |
| 角色跨三个世界 | 永久成长保留，世界任务互不污染 |
| 四人不同 Seed 组队 | 客人使用房主地形，离开恢复自己的世界 |
| 同一物品连续交易 | 唯一有效所有者始终为一个 |
| 满背包领取 | 奖励进入持久领取箱 |
| 四人同时领取 | 世界唯一奖励只产生一次 |
| 交易中途断网 | 无重复资产、无无故扣款 |
| 重复连接和退房 | 回执幂等，原有领域服务未被意外释放 |
| 领地多人编辑 | 同格冲突可恢复，不覆盖其他人的有效编辑 |
| 游戏版本不同 | 不兼容玩法版本明确拒绝加入 |
| 非认证物品流入认证市场 | 100% 拒绝 |

建议直接扩展已有四进程联网测试，不另起一套仅模拟 UI 的验证流程。

现有命令：

```bash
npm run eng:contracts
npm run eng:ownership
npm run eng:packs
npm run eng:copy-ip
npm run net:four-client
npm run eng:release-qa
```

现有 `net:four-client` 配置已包含四客户端、100 ms 延迟和 2% 丢包模拟。后续需要加入角色携带、不同世界加入、稀有领取和领地协作场景。

新增建议命令，尚未在本次审阅中实现：

```bash
npm run eng:world-determinism
npm run eng:passport-migration
npm run eng:rarity-budget
npm run eng:reward-integrity
npm run eng:plot-coop
npm run eng:travel-recovery
```

---

## 5.3 Session 1 实机截图与体验验收

至少覆盖以下场景。

1. 四国核心广场与灰帆自由港。
2. 同一个角色在自己的世界与好友世界的装备一致性。
3. 不同 Seed 下同一政体的外围城区差异。
4. 野外无需任务标记即可观察到的奇遇现场。
5. 传世服装的远景、中景、近景和动态表现。
6. 两位玩家检查同一件稀有物品时的来源铭刻。
7. 好友拜访领地、共同布置店铺。
8. 四人完成世界唯一任务后的分配结果。
9. 不参与战争的玩家独立完成高级生活成长。
10. 领地离线后恢复和跨世界返回的状态一致性。

截图应由实际调用链、实际资产、实际角色和真实存档产生。测试工具可以定位场景和推进时间，不得直接注入最终奖励、伪造联网玩家或填充假铭刻作为验收依据。

---

# 六、最终执行顺序

| 阶段 | Track A 本地 | Track B Session 1 | Track C Session 2 |
|---|---|---|---|
| **现在** | 完成 I6/I7，冻结八项前置契约 | 收尾 B5，核查出生与奖励接线 | 根据新规范准备 C8 描述符和设计稿 |
| **Wave 8 第一批** | 双切片存档、协议、资产索引、集成 | B6 世界生成、五枢纽、领地、任务与联机 | C8 枢纽、生活、奇遇现场资产 |
| **Wave 8 第二批** | I8 真实运行时接线、迁移与联机验证 | B7 魔物、晶石、战争、深井与传世奖励 | C9 稀有装备、魔物、外观及深井资产 |
| **Wave 9** | 存档保真、性能、版本兼容、发行门禁 | 高随机验收、四人联机、生活与冒险平衡 | 资产差异度、视觉补缺、图标与资源优化 |
| **独立在线能力** | 认证身份及持久资产服务 | 认证规则和公共交易适配 | 赛季展示资产 |

建议维持独立功能开关：

```ts
FEATURES = {
  portablePassport: true,
  randomOuterWorld: true,
  standardWorldPreset: true,
  fixedHubTopology: true,

  personalTerritory: true,
  friendEstateVisit: true,

  rareEncounterEngine: true,
  provenanceStamps: true,
  discoveryCodex: true,

  multiplayerFriends: false,
  verifiedSeason: false,
  verifiedAuction: false
}
```

这是目标配置示意。好友联机通过完整四人和跨档验收后再开放，认证赛季与公共拍卖单独发布。

---

# 最终裁决

**固定四城一港，放开广袤外域。个人角色可以旅行，世界历史各自保留，领地可以拜访，手艺能够传承，稀有物品有自己的来历。**

《烬冠之门》最值得投入的长期价值，在于玩家能够拥有一个真正属于自己的角色，去经历许多不同的世界。

有人在深井里找到了其他人从未见过的遗物，有人在北境驯服了一头罕见坐骑，有人花了三个游戏年经营自己的酒馆，还有人凭一门独家手艺在自由港做起生意。

他们最终可以聚在同一个地方，看看彼此这些年到底经历了什么。

**现在立刻执行的工程决策是冻结护照、世界实例、区域增量、领地局部坐标和稀有奖励五组核心边界，然后启动 B6 与 C8。** 这五组边界一旦稳定，后续大规模并行生成的内容才有可靠的归属、流转方式和长期保存价值。