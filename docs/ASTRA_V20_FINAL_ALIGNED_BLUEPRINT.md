# 《烬冠之门》V20 总体设计校准与施工总纲

**项目**　Chronicles of the Cinder Crown  
**评审基线**　`HEAD = 556b832`  
**评审范围**　产品定位、世界生成、玩法设计、美术方向、文案与原创世界观、Wave 6–9 工程实施

本轮已完整阅读 `docs/AI_SLOP_COPY_AND_IP_AUDIT_REPORT.md`，并抽检了世界生成、创角、出生位置、经济账本、农牧经营、NPC、迷宫、渲染门禁与存档迁移源码。另使用两个不同种子实际生成宏观地图，验证了现有出生坐标与属地分布的关系。全程只读，未修改仓库。

---

# 一、产品定位重新确定

## 1.1 《烬冠之门》究竟要做成什么游戏？

**一款可以反复重开、每次拥有不同人生经历的异世界大世界 RPG。**

玩家可以成为受王室征召的冒险者，跟随军队远征，挑战百层迷宫，也可以成为港口城市里经营酒馆的普通居民，攒钱置地，养马，收徒，结识邻居，最后把自己的小镇经营成当地最热闹的集市。

两种人生都值得投入几十乃至上百小时。

世界拥有固定的历史、文化和基本地理格局。每次重新开档，玩家遇见的人、当地的生意、附近的魔物、城镇布局、商路、政治关系以及可以参与的事件都会发生变化。

这才是海量素材库、程序化生成和多系统模拟最应该服务的产品目标。

### 本轮正式撤销的旧设计

| 旧提案 | 最终处理 |
|---|---|
| 灰烬回响 | 取消整个独立机制，不再围绕它组织世界与任务 |
| 铜砧矿镇 30 分钟 Demo | 取消单点 Demo 排期，直接实施全世界各模块 |
| 水车峡谷统一出生 | 取消，保留其正常地图地点与既有任务 |
| 所有文化开局必须汇合到峡谷 | 取消强制汇流 |
| 生活系统主要服务战斗准备 | 取消，建立独立生活成长、经济和社会关系体系 |
| 强行寻找单一标志性玩法 | 取消，产品价值由多个成熟玩法共同提供 |
| 全仓禁止平滑图元 | 改为按美术对象分类管理 |
| 旧版文艺开局标题 | 全部废弃，重新建立命名与写作标准 |
| 实时动作与回合制双战斗引擎 | 维持不立项 |

### V20 六项产品原则

1. **世界可以长期居住。** 玩家不推进任何主线，也有足够丰富的事情可做。
2. **每次重开都有实质差异。** 差异必须影响决策、路线、关系与收入。
3. **玩家有自己的家乡。** 种族、文化、出身和当地社会共同决定开局。
4. **生活与冒险拥有独立成就。** 两者可以互相帮助，不能互相绑架。
5. **世界规律可以被理解。** 玩家能根据天气、生态、价格、人物关系和地形做出判断。
6. **所有玩家可见内容都必须像这个世界里的人写出来的。**

---

# 二、命题一：确定性骨架与高随机大世界

## 2.1 当前仓库已经具备相当好的世界生成基础

`src/world/MacroWorldGraph.js:18–25,1959–2051` 已经具备：

- 2816m × 2816m 的连续大陆坐标域。
- 16m 分块。
- 0.25m 世界体素单位。
- 基于 Seed 的地形、湿度、侵蚀、地貌与构造噪声。
- 河网、湖泊、山脉、海洋。
- 四国首都选址。
- 敌对势力领地与中立聚落。
- 道路、桥梁和地形适配。
- 迷宫地表入口。

本轮实际运行 `MacroWorldGraph` 构造器得到以下结果。

| 世界内容 | `CINDER-7042-GORGE` | `V20-HOME-02` |
|---|---:|---:|
| 宏观聚落节点 | 20 | 20 |
| 首都 | 4 | 4 |
| 中型城镇 | 6 | 6 |
| 小型村庄 | 10 | 10 |
| 中立势力聚落 | 18 | 18 |
| 迷宫地表入口 | 12 | 12 |

这是上述宏观图接口的统计，其他世界模块额外生成的城镇与建筑不包含在这 20 个节点中。

两个种子的首都位置如下。

| 政体 | 种子一 `(x,z)` | 种子二 `(x,z)` |
|---|---|---|
| 晨星 | `(247,435)` | `(245,430)` |
| 翡翠枝 | `(886,-9)` | `(941,85)` |
| 铜砧 | `(-732,157)` | `(-715,39)` |
| 铁棘 | `(-90,-704)` | `(-98,-729)` |

目前世界已经能够在基本地理格局稳定的情况下改变具体选址。

但如果目标是玩家重开多次以后仍然觉得自己到了一个新世界，仅改变首都坐标、树木和房屋摆放远远不够。

**V20 最大的世界生成投入应该放在聚落的经济用途、内部结构、居民关系、地方矛盾、交通条件和魔物生态上。**

---

## 2.2 V20 世界生成采用三层结构

```text
World Seed
    │
    ├── 第一层　历史与地理骨架
    │     四国、文化、世界历史、主线条件
    │     山系与流域关系、重要地区、迷宫入口
    │
    ├── 第二层　地形、聚落与经济
    │     河道、支路、村庄、港口、矿区
    │     居民区、农场、店铺、商队、领地
    │
    └── 第三层　人物、事件与生态
          家庭关系、职业、性格、经历
          地方委托、魔物迁徙、市场变化
          竞争者、婚庆、节日、战争与灾潮
```

### 第一层：确定性骨架

建议约占主要内容设计量的 15%–25%。

固定世界身份与基本规律，允许具体表现发生变化。

| 固定内容 | 允许变化的内容 |
|---|---|
| 晨星位于南方河谷与平原 | 河道、渡口、农业城镇位置 |
| 翡翠枝位于东部森林湖区 | 湖泊形状、林间聚落、古树位置 |
| 铜砧位于西部山地 | 矿脉、峡谷、矿镇和山道分布 |
| 铁棘位于北部边境 | 雪线、边堡位置、牧场与商道 |
| 四国历史与主要政治制度 | 当代领主、地方派系、贸易关系 |
| 主线历史事实 | 开战经过、盟友、支援路线 |
| 百层地下迷宫 | 楼层结构、生态、居民、守关者组合 |
| 核心种族文化 | 玩家家庭、成长环境、职业与关系 |

建议保留当前四个 `polityId`，作为世界政治归属的稳定标识。

```ts
type PolityId =
  | 'polity_morningstar'
  | 'polity_emeraldbough'
  | 'polity_copperanvil'
  | 'polity_ironthorn'
```

同一地点的功能、地理与行政归属需要分离。

一个精灵居民可以在铜砧矿区经营药铺，一名矮人也完全可以出生在晨星的港口工匠家庭。

种族决定默认文化推荐，出生地决定成长经历，政治效忠决定后续阵营关系。

三者不能继续使用同一个字段表达。

### 世界地图扩展

当前大陆面积约为 7.93 平方公里。按照约 3.8m/s 移动速度计算，直线横穿大陆约需 12 分钟。

地形、道路和事件可以延长实际旅行时间，但后续如果持续增加大型城镇、魔物栖息地和玩家领地，现有地图会逐渐拥挤。

建议 V20 建立两种兼容的世界规格。

| 规格 | 用途 |
|---|---|
| Legacy | 保留当前 2816m 大陆与旧档坐标 |
| Expanded | 新档采用更大的大陆范围，首选 6144–8192m 级别进行性能与密度验收 |

扩展范围必须通过分区流送实现，禁止将大陆扩大后全量生成全部实体。

使用大陆坐标、区域局部坐标和分块坐标分层表达，并让远处城市仅保留低频经济与人口模拟。

---

### 第二层：程序化城镇、自然地形和经济关系

建议占主要生成内容的 30%–40%。

每一座城镇从成立原因开始生成。

```ts
interface SettlementBlueprint {
  id: string
  polityId: string

  site: {
    riverAccess: number
    farmland: number
    timber: number
    mineral: number
    harborQuality: number
    roadTraffic: number
    danger: number
  }

  economy: {
    primaryIndustry: string
    secondaryIndustries: string[]
    imports: string[]
    exports: string[]
    employment: Record<string, number>
  }

  population: {
    families: Household[]
    residents: Resident[]
    availableHousing: number
  }

  layout: {
    districts: District[]
    plots: LandParcel[]
    roads: RoadNode[]
    landmarks: Landmark[]
  }
}
```

生成过程：

```text
地形与资源采样
  → 确定聚落成立原因
  → 确定主要产业和交通方向
  → 生成道路、码头、桥梁或矿区
  → 按行业划分街区
  → 分配住宅、工坊和公共设施
  → 生成人口、家庭与就业
  → 建立进口、出口和周边贸易
  → 分配地方矛盾与事件
```

#### 同样是铜砧属地，三个种子可以生成三种完全不同的开局

| 世界 | 当地情况 | 生活机会 | 冒险机会 |
|---|---|---|---|
| A | 旧矿坑停采，留下大量空房 | 低价租铺、家具修缮、重新招工 | 探索封闭矿道 |
| B | 新发现矿脉，大量工人涌入 | 开食堂、经营旅店、运输木料 | 调查矿区魔物 |
| C | 山道常年积雪，主要靠湖运 | 养驮兽、捕鱼、经营货栈 | 探索山口与地下水道 |

玩家的首次收入、认识的人、常走的路线和早期目标都会自然改变。

这类随机性比生成一百张外观不同但功能完全相同的房屋更有重玩价值。

### 聚落数量建议

以下属于 Expanded 新世界的目标规模，必须根据性能基准调整。

| 内容 | 每个新世界建议范围 |
|---|---:|
| 核心首都 | 4 |
| 地区中心城市 | 8–14 |
| 普通城镇 | 18–32 |
| 村落 | 40–75 |
| 中立氏族、宗教与特殊聚落 | 18–30 |
| 可租赁商业地产 | 120–260 |
| 玩家可购买或获得的土地 | 40–100 |
| 独立农庄、旅店、驿站 | 80–160 |
| 主要魔物领地 | 30–60 |
| 填充型野外地点 | 300–600 |

这些是逻辑世界中的数量。只有附近区域需要具备完整 3D 表现。

---

### 第三层：人物、任务、关系网与动态生态

建议占主要内容生成量的 40%–55%。

现有仓库具备可以继续利用的基础。

| 文件 | 已有能力 |
|---|---|
| `src/world/CorrelatedNpcAndEnemyGenerator3D.js:123,1504,20098,20657` | 随机生成、日程、建筑生活节点、人物生活绑定 |
| `src/narrative/EmergentQuestsAndLore.js:5788–5841` | 根据世界状态、同伴关系、生产与经营记录计算委托条件 |
| `src/domain/quests/QuestService.js:358–397,582,777,1047` | 任务注册、接受、事件更新、奖励发放 |
| `src/world/WildernessFaunaAndEcology3D.js:3718–4048` | 栖息地、地貌与物种适应规则 |
| `src/time/TimeEventScheduler.js:59–220` | 时间订阅、指定时间事件、休整中断、批量时间推进 |

需要把这些能力连接成一种有具体原因和后果的世界模拟。

---

## 2.3 NPC 生成：先建立一个人，再决定他有什么任务

### 人物数据结构

```ts
interface ResidentProfile {
  id: string

  identity: {
    nameId: string
    raceId: string
    cultureId: string
    age: number
    birthplaceId: string
    householdId: string
  }

  occupation: {
    profession: string
    secondaryTrade?: string
    workplaceId: string
    skillLevel: number
    incomeCp: number
  }

  personality: {
    patience: number
    generosity: number
    pride: number
    curiosity: number
    riskTolerance: number
    speechStyleId: string
  }

  relationships: RelationshipEdge[]

  needs: PersonalNeed[]
  obligations: Obligation[]
  memories: MemoryRecord[]
  schedule: DailySchedule
}
```

### 生成顺序

1. 根据聚落人口和产业确定需要多少家庭。
2. 生成家庭成员、亲属、同住者与年龄关系。
3. 为居民分配住宅、职位、工作地点和收入。
4. 根据邻居、职业、经历生成朋友、债主、竞争者与熟人。
5. 分配生活习惯、口头表达、爱好和长期打算。
6. 当人物遇到无法自行处理的需求时产生委托。

例如生成一个鱼贩。

```text
姓名：玛妲
年龄：43
职业：鱼贩
居住：南码头
家庭：丈夫经营渡船，女儿在面包房学徒
习惯：每天清晨去码头收货
性格：爱讲价，不愿欠人情
近期问题：昨晚的货船没回来
```

这名鱼贩能够自然产生大量剧情。

- 她今天没有鱼卖。
- 她会向其他鱼贩借货。
- 渡船生意受影响。
- 女儿可能替她暂时看摊。
- 如果玩家经营餐厅，原本稳定的供货突然中断。
- 玩家可以去找失踪的船，也可以介绍另一名供货商。

这里无需先写任何“史诗委托”。

玩家甚至可能仅仅因为自己的餐厅缺鱼，就主动参与这个事件。

---

## 2.4 程序化任务：从具体事件中产生任务

### 禁止把随机任务理解成名词替换

以下结构只适合作为少量普通悬赏：

```text
随机 NPC
+ 随机魔物
+ 随机数量
+ 随机奖励
```

如果大量使用，玩家很快会识别出所有任务都一样。

建议新增：

```text
src/worldgen/
  WorldFactStore.js
  HouseholdGenerator.js
  SettlementEconomyGenerator.js
  RegionalIncidentGenerator.js
  QuestOpportunityResolver.js
  NarrativeTemplateRenderer.js
  ContentDiversityTracker.js
```

### 任务模板必须包含原因、当事人、处理方式与后果

```ts
interface QuestTemplate {
  id: string

  requiredFacts: FactPredicate[]
  excludedFacts: FactPredicate[]

  roles: {
    requester: RoleConstraint
    affected: RoleConstraint[]
    participants: RoleConstraint[]
  }

  cause: CauseDefinition

  solutions: {
    requirements: Requirement[]
    objectives: Objective[]
    outcomes: WorldMutation[]
    dialogueSetId: string
  }[]

  unattendedOutcome: WorldMutation[]
  cooldownDays: number
}
```

### 实例：酒馆缺鸡蛋

必要事实：

- 当地存在正常经营的酒馆。
- 酒馆的早餐菜单需要鸡蛋。
- 原供货农场最近产量下降。
- 酒馆库存不足两天。

随机原因：

| 原因 | 玩家可以做什么 |
|---|---|
| 连日下雨，鸡舍漏水 | 帮忙修缮、提供材料 |
| 农户把货卖给出价更高的商队 | 重新议价、寻找其他供应商 |
| 牧场孩子生病，没人送货 | 代送、雇人 |
| 夜里有野兽闯入 | 调查足迹、驱离、设置围栏 |
| 农户准备扩大规模 | 合资经营、购买长期供货权 |

任务标题：

> 酒馆缺鸡蛋

酒馆老板：

> “今早只剩六个蛋，楼上住了九个人。你要是路过南边那家农场，替我问问他们还送不送货。”

玩家选项：

- 我去问问。
- 我这儿有鸡蛋。
- 换家农场吧。
- 今天先卖麦粥。

每个选择都能继续产生经济或人物关系变化。

### 任务生成红线

- 所有角色、地点和物品必须真实存在。
- 不得生成指向已死亡 NPC 的普通交付任务。
- 不得要求获取当前世界无法取得的物资。
- 未接取任务允许自行变化或过期。
- 已接取任务不得因为区域卸载而随机重置。
- 普通生活委托至少具备一种非战斗解决途径。
- 重要事件原则上提供两种以上实质不同的解法。
- 奖励与状态变更统一通过 `QuestService` 执行。

---

## 2.5 世界随机性如何做到长期低重复？

### 必须拆分随机流

当前 `MacroWorldGraph.js:1187–1189` 已具备 `SeededRNG.fork(subKey)`。

将其扩展为全仓标准。

```ts
const root = new SeededRNG(worldSeed)

const terrain     = root.fork('terrain:v2')
const settlements = root.fork('settlements:v2')
const economy     = root.fork('economy:v2')
const populations = root.fork('population:v2')
const ecology     = root.fork('ecology:v2')
const dungeons    = root.fork('dungeons:v2')
const events      = root.fork('events:v2')
```

每个区域、角色和事件继续拥有独立随机流。

```ts
const residentRng =
  populations.fork(`${settlementId}:${residentId}`)
```

新增一条食谱不能改变大陆河流，新增一种宠物不能改变某名 NPC 的父母。

### 防重复机制

建议采用三级控制。

| 范围 | 控制方式 |
|---|---|
| 同一地区 | 避免相邻聚落拥有相同产业、问题和建筑组合 |
| 同一存档 | 记录近期使用的任务结构、奇遇与怪物组合 |
| 不同存档 | 新档生成时可依据本机近期体验，降低相似世界的抽取权重 |

跨存档防重复只在随机创建新世界时参与选择。玩家主动输入指定 Seed 时，必须恢复可复现性。

### 存档保存内容

```ts
world: {
  seed,
  generatorVersion,
  contentManifestHash,
  worldPresetId,

  generatedManifest,
  worldDeltas,
  settlementStates,
  npcRelationshipDeltas,
  ecologyStates,
  activeIncidents,
  diversityHistory
}
```

`CampaignFactory.js:966–1000` 已保存 `seed`、`generatorVersion`、`worldDeltas` 和随机状态，可以在此基础上扩展。

关键原则：

**已经见过的人、买过的店、种下的树、改变过的地方，永远不能因为新增素材包或更新生成器而消失。**

---

# 三、种族属地出生与自由开局

## 3.1 当前出生系统的问题已经可以精确确认

### 问题一：种族、出身、阵营和地理归属没有形成一致映射

当前存在：

- 17 个可玩种族条目。
- 8 个出身背景。
- 6 个初始效忠阵营。
- 4 个宏观政体。

文件分别位于：

```text
src/rules/expansions/PlayableRacesAndMorphs.js
src/systems/CharacterCreationAndFaceMorph3D.js
src/app/CampaignDraft.js
src/app/CampaignFactory.js
src/world/MacroWorldGraph.js
```

`CampaignDraft.js:139–142` 在没有明确阵营时选择第一项阵营。

`CampaignFactory.js:782–789,818–830` 会读取阵营对应的固定出生坐标。

`CharacterCreationAndFaceMorph3D.js:366–440` 中六个阵营分别定义了各自的 `spawnWorldPos`。

然而，实际种子世界的城镇是动态选址的。

本轮测试发现：

| 阵营 | 当前固定出生位置 `(x,z)` | 种子一最近宏观聚落 | 种子二最近宏观聚落 |
|---|---|---|---|
| 晨辉王冠 | `(0,12)` | 晨星牧庄，约 336m | 晨星渔村，约 357m |
| 翠枝林盟 | `(-420,-260)` | 铁棘城镇，约 80m | 铁棘城镇，约 82m |
| 铜砧山廷 | `(460,-390)` | 晨星城镇，约 139m | 晨星城镇，约 165m |

最近聚落不等于严格疆界判定，但已经足以说明固定坐标无法可靠表达属地出生。

### 问题二：峡谷默认值散落在整个开局流程

| 文件与行号 | 当前行为 |
|---|---|
| `main.js:1190–1192` | 默认市场和已访问地点指向水车峡谷 |
| `main.js:1216` | 默认选择峡谷迷宫入口 |
| `main.js:4119–4123,4240` | 旧创角适配存在峡谷附近固定兜底 |
| `main.js:5961–5975` | 世界重建使用峡谷附近坐标兜底 |
| `main.js:5990` 附近 | 初始队友位置固定在峡谷附近 |
| `main.js:6000` 附近 | 初始装备来源固定为 `mill_gorge` |
| `main.js:10365–10377` | 镜头固定距离，Steam 状态与欢迎横幅直接写明峡谷 |
| `CampaignFactory.js:1116–1134` | 初始存档地区默认读取效忠阵营声明的聚落 |
| `FarmingAndHusbandry3D.js:45,193–210` | 家园默认位置和部分农庄仍是固定坐标 |
| `main.js:16299–16318` | 农场实例化过程中未传出生地区对应的新家园原点 |

所以只改变角色 `position` 会造成大量后续错位。

**出生修复必须以整套地区上下文初始化为交付目标。**

---

## 3.2 17 个可玩种族的出生归属

以下为建议的新档默认映射。部分种族是现有注册表中带有职业风格的扩展血统，保留旧档 ID，逐步调整玩家看到的分类。

| 当前 `raceId` | 新显示名 | 推荐出生属地 | 典型成长环境 |
|---|---|---|---|
| `human` | 人类 | 晨星 | 河村、港镇、农庄 |
| `elf` | 精灵 | 翡翠枝 | 林村、湖镇、树屋聚落 |
| `dwarf` | 矮人 | 铜砧 | 山城、石匠村、矿镇 |
| `tiefling` | 角裔 | 晨星或铜砧 | 商埠、陶坊、炉区 |
| `dragonborn` | 龙裔 | 铜砧或铁棘 | 山口、岩谷聚落 |
| `half_orc` | 半兽人 | 铁棘 | 边堡、牧场、商队驻地 |
| `halfling` | 半身人 | 晨星 | 河滩农庄、果园村 |
| `gnome` | 侏儒 | 铜砧或翡翠枝 | 工匠街、水磨村 |
| `half_elf` | 半精灵 | 晨星或翡翠枝 | 边贸镇、湖港 |
| `githyanki` | 崖渡人 | 铜砧与铁棘交界 | 高山吊桥、崖村 |
| `aasimar` | 灯裔 | 晨星 | 教堂区、灯塔镇 |
| `goliath` | 山岭巨裔 | 铁棘 | 雪岭牧村、北部山口 |
| `beastkin_silverwolf_vanguard` | 银狼族 | 铁棘 | 北境氏族营地 |
| `beastkin_ambercat_scout` | 琥珀猫族 | 晨星或翡翠枝 | 河港、林间集市 |
| `half_elf_leyline_scholar` | 半精灵·学者家庭 | 翡翠枝 | 学院镇、观星台附近 |
| `hearth_dwarf_gourmet_smith` | 矮人·炉坊家庭 | 铜砧 | 工坊街、矿镇食堂 |
| `otherworld_star_traveler` | 漂泊者 | 合法聚落随机 | 商队驻地、港口、旅店 |

种族不应强行限制职业。

建议后续逐步把最后三类中属于成长背景的内容移入文化经历或扩展出身，保留其旧角色存档兼容。

---

## 3.3 新建角色时的四步创角

保留已经完成的四步创角向导。

| 步骤 | 内容 |
|---|---|
| 1 | 种族、血统、体型 |
| 2 | 脸、发型、肤色、外观 |
| 3 | 职业、能力、初始技能 |
| 4 | 出身、家乡、姓名与开局确认 |

第四步建议调整为：

```text
你从哪里来？

家乡     铜砧 · 西山地区
出身     铁匠学徒
开局地   当地城镇随机

[换一个地方]    [查看附近地图]

初始行李
工作围裙、换洗衣服、学徒工具、零钱

                            [开始游戏]
```

效忠哪个政体可以在游戏中决定。

没有必要要求第一次接触世界的玩家在创角时立即理解六个政治阵营。

### 自由随机开局

提供三种选项。

- **推荐家乡**：按种族和文化选择合理属地，默认。
- **自选家乡**：玩家选择四国或符合条件的中立聚落。
- **随处落脚**：从全世界已经通过安全检查的居住点随机选择。

随处落脚允许选择更有挑战性的开局，但不允许默认生成在深层迷宫、无路荒野、危险怪物刷新点或海面。

---

## 3.4 出生点工程契约

新增：

```text
src/worldgen/birth/
  HomelandRegistry.js
  BirthplaceResolver.js
  StartingOpportunityGenerator.js
  SpawnSafetyValidator.js
  StartingRegionContext.js
```

```ts
interface StartingRegionContext {
  polityId: string
  cultureId: string
  settlementId: string
  districtId: string

  spawn: {
    socketId: string
    position: Vec3
    facingYaw: number
  }

  cameraPresetId: string

  marketId: string
  guildBranchId?: string
  nearestInnId: string
  nearestDungeonGateId?: string
  availableLandIds: string[]

  acquaintanceIds: string[]
  openingOpportunityIds: string[]
  companionSpawnSockets: string[]
}
```

候选点选择示意：

```ts
score =
    culturalFit      * 30
  + originFit        * 20
  + localOpportunity * 18
  + transportAccess  * 12
  + scenicQuality    * 10
  + seedVariation    * 10
```

先执行硬性过滤，再计算评分。

- 所属政体或获准的文化聚落正确。
- `SurfaceRegistry` 返回有效地面。
- 胶囊能够合法站立。
- 不与建筑、家具和 NPC 重叠。
- 至少存在一条通往公共道路的路径。
- 起始视野内有可辨认地标。
- 附近有住宿、基础交易和至少一种生活活动。
- 具备可到达的冒险入口或交通指引。

新档创建顺序：

```text
确认角色
  → 生成世界骨架与候选聚落
  → 确定家乡和开局地点
  → 加载出生区域物理与导航
  → 验证出生点与同伴位置
  → 生成当地联系人、工作和事件
  → 写入初始存档
  → 进入游戏
```

同一份 `StartingRegionContext` 必须被角色、队友、地图、天气、市场、家园、任务、镜头、Steam 状态和 HUD 同时使用。

旧档读取保留既有当前位置，不重新计算家乡出生。

---

## 3.5 多属地开局与前 15 分钟

不再为每个种族强制安排一段相同长度的教学剧情。

每个属地提供一个熟人、一个落脚点、几件当地正在发生的事。

| 属地 | 开局环境 | 生活选择 | 冒险选择 |
|---|---|---|---|
| 晨星 | 河边集市刚开张 | 替面包房送货、租摊、去果园 | 跟商队出城、找失踪船工 |
| 铜砧 | 炉坊换班，食堂开饭 | 帮工、摆摊、采购矿石 | 跟勘探队下井 |
| 翡翠枝 | 湖边渔船刚靠岸 | 卖鱼、照料花圃、采染料 | 找巡林队、查看林中兽迹 |
| 铁棘 | 牧场正在清点牲畜 | 找走失的羊、照看马匹 | 接受边堡招募、调查雪地足迹 |
| 草原营地 | 商队准备拔营 | 喂驮兽、做早饭、收购皮货 | 护送商队、寻找水源 |
| 海港 | 码头卸货 | 当搬运工、开鱼摊、学航海 | 随船出海、探索岛屿 |

### 前 15 分钟体验节奏

| 时间 | 玩家自然经历 |
|---|---|
| 第 1 分钟 | 自由移动、观察家乡、与熟人打招呼 |
| 第 3 分钟 | 完成第一次物品交互，知道如何打开背包 |
| 第 5 分钟 | 知道哪里能挣钱、吃饭、住宿 |
| 第 8 分钟 | 遇到一个真实存在的地方问题 |
| 第 10 分钟 | 可以获得第一笔收入、食物、材料或关系回报 |
| 第 15 分钟 | 明确知道如何继续生活、出门冒险或前往迷宫 |

例如铜砧铁匠学徒开局，师傅的第一句话可以是：

> “炉子还没热。你去街口买两个饼，回来再干活。”

玩家可以正常去买饼，也可以在街口接另一份工作，或直接坐上前往矿区的马车。

如果玩家半天后才回来：

> “让你买早饭，你倒赶上午饭了。”

这种细节比宏大的旁白更容易让玩家相信自己原本就住在这里。

---

# 四、命题二：冒险、战斗与生活如何成为完整的游戏

## 4.1 建立两条独立成长路线

```text
                 同一个异世界
                      │
         ┌────────────┴────────────┐
         │                         │
      冒险与战争                  生活与经营
         │                         │
   探索、狩猎、迷宫            农场、商铺、行商
   职业、同伴、军队            手艺、居民、产业
   魔物、秘宝、战役            家园、领地、家庭
         │                         │
         └────────────┬────────────┘
                      │
        交通、经济、物产、人物关系、
         城镇兴衰、文化与地方政治
```

### 两条路线必须拥有各自完整的成长指标

| 领域 | 冒险玩家 | 生活玩家 |
|---|---|---|
| 成长 | 职业等级、技能、战术专长 | 手艺等级、经营能力、生产经验 |
| 社会身份 | 冒险者、公会成员、军官 | 掌柜、工匠、农场主、领主 |
| 稀有奖励 | 特殊装备、秘宝、称号 | 店铺、家具、配方、地产、学徒 |
| 长期目标 | 攻略迷宫、解决战争、讨伐强敌 | 开分店、举办庆典、经营繁荣城镇 |
| NPC 关系 | 同伴、竞争队伍、阵营领袖 | 老顾客、邻居、雇员、供应商 |
| 地图变化 | 开辟路线、改变势力控制 | 修路、建桥、兴建市场、形成聚落 |

玩家完全可以是一位职业战斗等级只有二级、却拥有三家酒馆和一座码头的富裕商人。

---

## 4.2 战斗方向维持深度回合制

保留上一轮最终决策：

- 实时自由探索。
- 主动潜行、布阵、观察。
- 合法行动宣告与先攻。
- 单一回合战术规则。
- 弱敌士气、投降和快速演出。
- 不引入第二套 ARPG 战斗引擎。

V20 的战斗深度主要通过以下三个方向扩展。

---

## 4.3 大型魔物生态与部位素材循环

真正值得借鉴的是大型魔物在世界中的存在感、完整生态和具有辨识度的素材循环。

### 魔物必须拥有自己的生活

```ts
interface MonsterEcology {
  speciesId: string
  populationId: string
  territoryId: string

  habitatTags: string[]
  diet: string[]
  favoriteFood: string[]

  nestSiteId: string
  wateringSiteIds: string[]
  migrationRoutes: string[]

  activeHours: TimeRange[]
  seasonalBehavior: SeasonalBehavior[]

  temperament: Temperament
  currentNeeds: Needs
  regionalPopulation: number
}
```

在现有 `WildernessFaunaAndEcology3D.js` 的栖息地与地貌适应规则基础上增加：

- 捕食与觅食。
- 休眠和繁殖季节。
- 天气导致的迁徙。
- 领地竞争。
- 与农场、商队和城镇的冲突。
- 可观察的活动痕迹。

### 玩家追踪过程

```text
当地产生异常
→ 居民提供消息
→ 玩家发现足迹、遗留物或受损环境
→ 判断物种与活动时间
→ 找到主要活动区域
→ 观察、驱离、协商处理或进入战斗
→ 获得调查记录与对应材料
```

追踪不采用永远指向怪物脚下的精确导航线。

能力较低时只给出模糊范围。调查经验提高后，玩家能够判断活动方向、个体大小和近期状态。

### 部位破坏如何适配回合制？

建议首批大型魔物拥有 3–6 个可独立处理的战术部位。

```ts
interface MonsterPart {
  partId: string
  socketId: string
  displayName: string

  integrity: number
  maxIntegrity: number

  targetRules: TargetRule[]
  linkedAbilities: string[]

  breakEffects: EffectDefinition[]
  lootTableId: string
  visualVariantId: string
}
```

举例，新物种「石背驼」。

一种生活在山腰、背部生长层状矿石的大型食草魔物。

| 部位 | 受到破坏后的战术变化 | 可获得材料 |
|---|---|---|
| 背部矿壳 | 部分区域防御下降 | 层纹石片 |
| 前肩甲 | 冲撞能力削弱 | 厚甲片 |
| 尾部结晶 | 失去特殊范围能力 | 尾晶 |
| 整体 | 战斗、驱离或驯化结算 | 对应生态材料 |

玩家可以专门针对某个部位行动，也可以采取其他策略完成目标。

不能把每场普通战斗都变成反复点击部位的材料收集工作。

建议：

- 普通小型魔物不强制部位系统。
- 中型精英具有 1–3 个特殊部位。
- 大型魔物具有完整机制。
- 特殊素材同时存在交易、委托、自然脱落等获取渠道。
- 生态观察、驯化与保护同样可以产生稀有回报。

### 专属素材必须形成可见外观

```text
魔物资产
  → 特征轮廓与材料纹理
  → 素材记录
  → 装备外观、服装、家具、料理与收藏品
```

每个重点物种建立统一视觉家族。

例如石背驼对应：

- 层状石片纹理。
- 深灰色与铜绿色矿纹。
- 特殊外观装备。
- 店铺里的石质吊灯。
- 矿纹餐具。
- 收藏用模型与标本。
- 驮兽鞍具外观。

玩家看到另一个冒险者的服装，就能够大致认出材料来自哪种魔物。

这里非常适合 Session 2 按物种整套生产。

---

## 4.4 晶石与职业技能

晶石必须具有明确的世界来源、实际用途和视觉差异。

建议设定晶石为地下特殊矿物，能够保存和释放有限的魔力。各国对晶石采取不同的利用方式。

| 地区 | 晶石用途 |
|---|---|
| 晨星 | 路灯、渡船、仓库保鲜 |
| 铜砧 | 升降机、炉坊、矿井照明 |
| 翡翠枝 | 温室、灌溉、净水 |
| 铁棘 | 供暖、暴雪警报、山口交通 |

这样，魔导技术会出现在普通人的生活里。

### 职业能力设计

晶石可以用于有限的技能改造。

```ts
interface SkillAugment {
  id: string
  compatibleActionTags: string[]
  gameplayModifier: Modifier[]
  visualProfileId: string
  tradeoffs: Modifier[]
}
```

例如：

| 能力 | 改造选择 |
|---|---|
| 治疗能力 | 单体强化、范围恢复、解除特定状态 |
| 寒冷能力 | 扩大地表影响、强化控制、延长持续时间 |
| 防护能力 | 单人保护、邻近队友保护、短时区域防护 |
| 召唤能力 | 持续型伙伴、短时协助、环境互动 |

每项技能建议提供两到三条真正改变使用方式的路线。

不要将晶石退化为几十种不同颜色的“伤害增加 2%”。

### 职业大招表现

- 重要能力允许 0.8–1.8 秒完整演出。
- 同一场战斗内首次施放获得完整表现。
- 后续使用自动简化。
- 允许关闭电影镜头。
- 规则结算和动画时间完全分离。
- 职业大招必须体现职业身份，不能仅靠扩大粒子数量区分。

---

## 4.5 大世界事件、战争和周期性灾潮

建议将世界事件拆成四种。

| 类型 | 时间尺度 | 实例 |
|---|---|---|
| 地方事件 | 半天至数天 | 集市、商队到访、牲畜走失 |
| 季节事件 | 数周 | 收获节、雨季、鱼群洄游 |
| 地区危机 | 数天至数周 | 山道封闭、魔物迁徙、粮价上涨 |
| 主线战争与灾潮 | 长周期 | 边境冲突、城市围困、迷宫异常 |

### 主线战争的原始设定提案

四国过去共同使用贯穿山脉的地下交通线和晶石矿区。

随着部分矿井逐步失去产量，新的地下通道被发现，各国开始争夺矿权、通行权与沿途城镇的控制。

与此同时，深层迷宫中的生态发生变化，大型魔物逐渐迁向地表。

四国都有自己的合理利益。

- 晨星希望保障沿河城镇和粮食运输。
- 铜砧必须维持工坊和矿业人口的生计。
- 翡翠枝反对部分开采计划对林地与水源的影响。
- 铁棘希望取得稳定的冬季物资和通行保障。

烬冠可以保留为历史上授予重要关隘与地下通道管理权的王权遗物，其归属影响各方政治合法性。

主线应允许不同开局从本国、地方官、公会、商队、地下居民等多个方向接触。

### 战争如何影响生活？

| 世界事件 | 对冒险玩家 | 对生活玩家 |
|---|---|---|
| 边关封路 | 接受前线委托 | 改变贸易路线 |
| 大量人口迁移 | 护送与调查 | 招募工人、安置居民 |
| 港口暂时停运 | 寻找替代道路 | 渔货与盐价变化 |
| 矿区停止生产 | 探索地下通道 | 金属价格和订单变化 |
| 灾潮来临 | 参与地区防御 | 供应物资、接纳居民、经营临时集市 |

### 必须防止世界事件劫持慢生活玩家

我建议提供三个世界进程选项。

| 模式 | 规则 |
|---|---|
| 悠闲 | 重大主线节点等待玩家推进，地方生活照常运行 |
| 标准 | 地区事件自然变化，重大不可逆节点提前通知并提供替代方案 |
| 动荡 | 战争和危机主动演化，玩家可以接受更大的世界变化 |

所有模式默认保护以下内容：

- 已购买房产和玩家私人物品。
- 玩家已命名的宠物。
- 已投入大量建设的家园。
- 基础生计与重新开始经营的可能性。

战争可以让一家旅馆生意变差，也可以让它成为新的交通中心。

不能让玩家安心钓了几天鱼，回家发现自己几十小时经营的产业已经被随机事件全部清空。

---

## 4.6 百层迷宫的原创重构

当前 `src/dungeons/ProceduralAincradLabyrinth3D.js:228–236` 已具有最高 100 层的配置，`:15020–15045` 已根据种子、规模、难度和楼层生成地图。

但具有 `maxFloors: 100` 并不等于已经拥有 100 层值得攻略的游戏内容。

### 推荐原创设定

**世界通用称呼：深井。**

很久以前，不同地区的人沿地下河、盐矿、旧矿坑和天然洞穴向下开凿，逐渐形成相互连通的地下交通网。

不同入口来自不同国家和时代。

地下居民并不把这里当作专门为冒险者准备的关卡。他们在这里生活、交易、采集、养殖和建造。

每层的编号来自公会的勘测记录。

### 百层内容规划

| 层数 | 主要环境 | 核心玩法 |
|---|---|---|
| 1–10 | 旧采石场、废仓库 | 路线探索、基本机关、普通生态 |
| 11–20 | 地下河与盐洞 | 运输、水路、捕鱼与落脚点 |
| 21–30 | 地下森林与菌田 | 特殊农业、驯养、新居民 |
| 31–40 | 废弃矿业城镇 | 修复设施、商业据点、矿业 |
| 41–50 | 高温岩层 | 环境变化、大型魔物 |
| 51–60 | 地下湖泊 | 航行、孤岛、渔业聚落 |
| 61–70 | 古代城市遗址 | 历史、派系、机关 |
| 71–80 | 晶石矿带 | 特殊魔力环境、材料与职业成长 |
| 81–90 | 地底裂谷 | 复杂高差、迁徙、远征 |
| 91–100 | 最早的地下城邦 | 主线历史、地区政治与高阶挑战 |

每十层至少包含：

- 一处可以长期使用的安全据点。
- 一种独立的自然生态。
- 一个具有新机制的重要遭遇。
- 当地居民或其他攻略队伍。
- 可进入经济体系的独有物产。
- 与地表不同的生活机会。

允许玩家在地下城镇经营旅店、运输货物、出售地图、探索食材，甚至长期定居。

不要求全部玩家都以讨伐最终首领作为进入深井的目的。

---

# 五、完整异世界生活系统

## 5.1 生活系统需要自己的成长曲线

当前农牧、经营和经济模块值得继续深化。

| 文件 | 可利用的基础 |
|---|---|
| `FarmingAndHusbandry3D.js:7554` | 农作物、畜牧、天气、农场 |
| `LeasablePremisesAndShopkeeping3D.js:4227,4947` | 员工、顾客、商业地产与家具 |
| `TransactionCoordinator.js:185–301,351,561,830` | 商品交易、供餐、拍卖 |
| `EconomyLedger.js:471,763–831` | 统一交易、回滚、持久化 |
| `ProductionService.js:27–34,176–229` | 采矿、冶炼、炼金、烹饪、农业、制作 |
| `FishingAndCookingSystem.js` | 垂钓、食材、料理 |
| `PetCompanionsAndBonding3D.js` | 宠物与关系 |
| `BardicMusicAndInstruments3D.js` | 乐器与演奏 |

建议新增独立的生活成长记录。

```ts
interface LifeProgression {
  professions: Record<string, ProfessionState>
  recipeDiscoveries: Set<string>
  regularCustomers: Set<string>
  propertyIds: string[]
  landRights: LandRight[]
  apprentices: Apprentice[]
  achievements: LifeAchievement[]
  reputationByTrade: Record<string, number>
}
```

玩家的生活成长不依赖职业战斗等级。

### 生活职业阶段

| 阶段 | 典型体验 |
|---|---|
| 入门 | 帮短工、学简单手艺、赚第一笔钱 |
| 熟手 | 接定制订单、掌握稳定配方、购买工具 |
| 独立经营 | 租铺、置地、建立固定客户 |
| 行业成名 | 招收学徒、获得特殊合同、举办活动 |
| 长期发展 | 开分店、建设聚落、形成地方产业 |

---

## 5.2 农牧：目标是让玩家喜欢回家

### 农业

增加实际有决策价值的变量。

- 土壤与地区气候。
- 不同品种的产量、风味和用途。
- 播种季节与生长周期。
- 灌溉和肥力。
- 短期作物与多年生果树。
- 加工品、储存和销售方式。

同一块地可以有多种经营方向。

| 方向 | 长期回报 |
|---|---|
| 粮食 | 稳定供应面包房和旅店 |
| 香草 | 料理、香料和药材 |
| 染料植物 | 裁缝、服装染色、商贸 |
| 果园 | 鲜果、果酒、果酱 |
| 花卉 | 家园美化、礼物、节庆 |
| 特殊作物 | 温室、收藏与跨区域贸易 |

### 畜牧

每一只重要动物都应有：

- 名字。
- 年龄与成长阶段。
- 性情。
- 喜好。
- 健康与照料记录。
- 与玩家的熟悉程度。
- 产物或生活行为。

早期允许亲手照料。

中后期允许雇工、建设自动供水和牧场设施，减少日常重复劳动。

自动化之后，玩家应当有更多时间培育品种、改造农场、经营市场和参与节庆。

---

## 5.3 料理与酒馆：做出真正有人来吃饭的店

这是最值得重点投入的生活玩法之一。

### 料理需要拥有风味

```ts
interface DishProfile {
  recipeId: string
  ingredientLots: IngredientLot[]

  flavor: {
    sweet: number
    salty: number
    sour: number
    bitter: number
    rich: number
    spicy: number
  }

  texture: string[]
  aroma: string[]
  freshness: number
  thermalState: string
  platingId: string
}
```

不同 NPC 拥有自己的饮食偏好和消费习惯。

- 矿工午饭喜欢热量足、分量大的菜。
- 湖边居民对鱼的新鲜程度非常敏感。
- 商队赶时间，更愿意购买方便携带的食物。
- 老顾客可能每天只点同一种汤。
- 小孩喜欢甜点，家长可能嫌贵。

### 酒馆玩法完整循环

```text
采购与备料
  → 制定菜单
  → 定价与排班
  → 开门营业
  → 接待不同客人
  → 管理库存与座位
  → 处理临时情况
  → 结算收入与顾客反馈
  → 改造店铺、研究新品
```

### 玩家应当能记住自己的顾客

例如：

第一天：

> “有热汤吗？我刚下船。”

第三次来店：

> “还是上回那碗。少放点盐。”

关系熟悉以后：

> “明天我带六个人过来，你给我留张长桌。”

这样一位顾客能够产生真实预订、备料、收入和长期关系。

### 酒馆长期内容

- 早餐铺、面包房、港口酒馆、地下旅店。
- 固定客人与包桌。
- 宴席、婚礼和节日订单。
- 自创菜单和店铺招牌菜。
- 雇佣厨师、服务员、采购员。
- 地区料理比赛。
- 分店、跨城经营和供应商合作。
- 装修、餐具、桌布和音乐选择。

料理给予冒险队伍增益可以继续保留，但料理本身的风味、定价、销售和顾客喜好同样需要完整实现。

---

## 5.4 行商、锻造、炼金与手工业

### 行商

商品价格由实际地区供需推动。

```ts
targetPrice =
  basePrice
  * scarcityFactor
  * seasonalFactor
  * transportFactor
  * eventFactor
  * qualityFactor
```

建议按游戏日低频更新，设置涨跌幅与库存恢复边界。

玩家可以：

- 在鱼季大量收购渔获，加工后运往山城。
- 提前为冬季储备羊毛和果酱。
- 在森林地区采购染料，向港口裁缝供货。
- 投资车队，雇佣商队负责人。
- 与农场签订长期收购合同。
- 发现并建立自己的贸易路线。

禁止所有商人拥有无限金币、无限货源和静态回购价格。

同时避免模拟过度真实导致玩家跑三小时都找不到基本商品。

### 手工业

锻造、木工、制陶、染色、炼金等行业都应拥有三类客户。

| 客户 | 需求 |
|---|---|
| 普通居民 | 厨具、农具、家具、灯具、衣物 |
| 商业机构 | 餐具、货架、容器、工具、装修 |
| 冒险者与公会 | 特殊装备、补给与定制订单 |

玩家可以成为靠制作普通生活用品赚钱的工匠。

高等级工艺的价值还应包括外观、耐用性、署名、收藏与地区名声。

---

## 5.5 家园、领地与城镇建设

建议新增独立领域。

```text
src/domain/settlement/
  LandRegistry.js
  ParcelService.js
  ConstructionService.js
  HouseholdService.js
  EmploymentService.js
  SettlementNeeds.js
  MigrationDirector.js
  CivicServices.js
  SettlementDevelopment.js
```

### 从小块土地发展为正式城镇

| 阶段 | 主要目标 | 可见变化 |
|---|---|---|
| 一处住地 | 取得土地、修屋、摆放家具 | 玩家住所 |
| 农庄 | 建立稳定生产 | 农田、畜栏、水井 |
| 小营地 | 提供空房与工作 | 首批雇员和邻居 |
| 村庄 | 解决食品、饮水、交通 | 家庭迁入、集市出现 |
| 集镇 | 形成行业和固定商路 | 铺面、旅店、公共建筑 |
| 地区中心 | 发展公共服务和特色产业 | 不同种族街区、节庆、交通节点 |

### 居民为何愿意搬来？

```ts
settlementAttraction =
    housingAvailability
  + employmentOpportunity
  + foodSecurity
  + publicServices
  + culturalAcceptance
  + transportAccess
  - livingCost
  - unresolvedProblems
```

不同居民有不同要求。

- 一名裁缝需要住处、顾客和布料来源。
- 一户牧民需要牧场和水源。
- 一位地下居民可能需要避光的住宅条件。
- 一名商人关心周边道路和消费能力。
- 一名演奏家更喜欢热闹的酒馆与固定听众。

当玩家建起一个繁荣小镇时，应该真的看到：

- 新住户带着行李搬进来。
- 有商贩申请摆摊。
- 空房出现灯光。
- 街道在清晨和傍晚呈现不同活动。
- 小孩、老人、工匠、旅人形成自己的生活圈。
- 玩家外出旅行时，小镇仍能正常经营。

### 城镇发展的核心限制

不能简单设计成「消耗 100 木材解锁三级领地」。

建筑需求、交通、就业、生产和居民迁入必须真正关联。

城镇经营给玩家提供创造一处属于自己的地方的乐趣，也允许玩家始终只经营一间小屋。

---

## 5.6 养宠、坐骑与音乐

| 系统 | 独立成长玩法 |
|---|---|
| 宠物 | 领养、性格、训练、习惯、日常互动、家庭生活 |
| 坐骑 | 毛色、品种、性情、驯养、马厩、长途旅行 |
| 驮兽 | 商队搭配、饲养、运输委托 |
| 乐器 | 练习、收集曲谱、街头演奏、合奏 |
| 吟游 | 受邀演出、酒馆驻唱、地区音乐风格 |
| 服装 | 季节穿搭、染色、节庆、定制服装、收藏 |
| 家具 | 获得图样、风格搭配、店铺与住宅装饰 |

尤其值得增加的内容是居民对玩家生活习惯的反馈。

常在同一家酒馆弹琴的人，熟客会问他今晚还来不来。

养了一条狗的玩家去面包店，店主会留一小块面包。

玩家在冬天穿着新做的长外套出门，邻居可能打听是哪家裁缝做的。

这些内容适合使用结构化事件和经过编辑的短句库实现。

---

# 六、命题三：全仓去 AI 味文案重写

## 6.1 审计结论

`docs/AI_SLOP_COPY_AND_IP_AUDIT_REPORT.md:9–16,77–104` 给出的规模如下。

| 问题 | 审计统计 |
|---|---:|
| 扫描 JS 文件 | 344 |
| 含中文字符串 | 42,000+ |
| 超长定语命名 | 1,387 |
| 括号与气泡堆砌 | 927 |
| 强行书名号、冒号式标题 | 761 |
| 工程黑话 | 545 |
| 直接泄漏代码标识符 | 53 |
| 现代科技、公文与政经术语 | 240 |

这些数字采用审计报告的不同统计口径，各类命中可能重叠，不能简单相加作为待修改文本总数。

我的判断是，**这项工作应该按照完整游戏本地化与叙事重编工程管理。**

简单运行全仓字符串替换无法解决以下问题：

- 角色人格雷同。
- 台词直接解释游戏系统。
- 选项提前告诉玩家后果。
- 每个普通物品都像传奇文物。
- 任务名称像小说章节标题。
- 地区、民族和历史来源互相矛盾。
- 人物关系与外部作品高度对应。

---

## 6.2 《烬冠之门》中文写作规范：十条硬规则

### 第一条　名字只需要让人知道它是什么

| 字段 | 推荐长度 | 硬上限 |
|---|---:|---:|
| 普通物品名 | 2–6 字 | 10 字 |
| 稀有物品名 | 3–8 字 | 14 字 |
| 人名 | 2–5 字 | 10 字 |
| 地名 | 2–6 字 | 10 字 |
| 店铺名 | 3–7 字 | 12 字 |
| 普通任务标题 | 3–8 字 | 12 字 |
| 主线章节标题 | 4–10 字 | 14 字 |
| 技能名 | 2–6 字 | 10 字 |
| 按钮 | 2–5 字 | 8 字 |
| 普通对话选项 | 3–14 字 | 20 字 |
| 单条 NPC 对话 | 10–45 字 | 原则上 72 字 |

名字超过上限时，优先拆分型号、材质、属性、来源和说明。

地名、专有名词和复杂分支对话允许经过审核的例外。

不再强制四字名称。

---

### 第二条　一个名字最多承担两个主要信息

错误：

> SSS阶神代山铜级·炎龙炉心真魔核

重写：

```text
龙心石

传说材料
产自深井下层
```

品级、来源、属性和用途属于独立字段。

错误：

> 寒霜星辉王都皇家精钢纹章制式骑士重型胸甲

重写：

```text
王城骑士甲
```

角色不需要在每次看到物品时阅读完整生产履历。

---

### 第三条　禁止拿研发和美术需求充当游戏文本

玩家可见的叙事、场景标签和交互文本严格禁用：

```text
微体素
三维实体
3D实景
物理模拟
拓扑模板
程序化生成
Shader
uSnowAccumulation
V11 / V19 / V20
契约架构
引擎
实时渲染
NPC节点
交互接口
系统联动
模块
```

设置页面、调试信息、版权页、正式版本号可以按用途单独管理。

世界里的居民没有理由知道自己属于哪个代码版本。

---

### 第四条　禁止现代公文和产品介绍口吻

重点治理：

```text
欠发达地区
经济赋能
生态闭环
实体柜台
正式接入
升级迭代
战略布局
多维协同
阶段性成果
信息共享网络
落地实施
环保功臣
算力加持
```

例如：

> 欠发达泥路边村

改为：

> 土路村

居民描述可以写：

> “一下雨，村口那条路能把靴子都拔下来。”

比直接告诉玩家这个村庄经济欠发达有效得多。

---

### 第五条　技术词必须符合说话者的知识和世界设定

重点治理：

```text
钢化玻璃
偏振折光角
非欧曲率积分算符
物理谐振方程
角度偏导数
氨基酸
国际单位制式测量描述
```

奇幻世界可以拥有高水平工匠、学者和魔导技术。

但他们必须拥有自己的术语和表达习惯。

例如：

> 掌握三十七度水银偏振折光角。

改为：

> “镜面再往下压一点。看见那道白光没有？对，就停在那儿。”

战斗 HUD 的 3m 距离、伤害百分比、物品重量等必要数据继续保留。禁令主要适用于人物台词、地名和世界内描述。

---

### 第六条　对话选项只能表达玩家准备做什么

错误：

> 【前尘回响：异界算学】瑟琳娜融合星野先生的物理谐振方程重构星环主核，无需献祭自身记忆便令浮空星盘澄澈新生！

真实位置：`src/quests/MultiStageQuestChainsB.js:8863`。

建议重写为：

```text
把那本手记递给瑟琳娜。
让她再试一次。
先停下来。
```

检定与条件单独显示。

```text
[奥术 10] 把那本手记递给瑟琳娜。
```

剧情结果在玩家行动之后出现。

禁止选择前直接剧透成功、失败、好感变化、最终结局以及隐藏奖励。

---

### 第七条　NPC 说话必须有自己的目的

每句对话先回答三个问题。

- 这个人现在在忙什么？
- 他希望玩家做什么？
- 他愿意告诉玩家多少？

错误：

> “欢迎来到本城最大的综合贸易与生活职业服务中心，我可以为您提供……”

正确：

> “你是来买东西，还是找活干？”

错误：

> “想给时装换新色？用山茶与蓝靛调染，雨天也不掉色。”

可以改成：

> “这件还要染？上回那身蓝已经够深了。”

如果玩家第一次来：

> “先把衣服给我看看。有些布吃不进颜色。”

---

### 第八条　角色差异来自经历、习惯和态度

同样面对顾客赊账：

| 人物 | 台词 |
|---|---|
| 熟悉的酒馆老板 | “记你账上。上回那笔也别忘了。” |
| 刚开张的小贩 | “今天不成，我还等着这钱进货。” |
| 老练的商人 | “可以。找个人替你担保。” |
| 富裕的庄园主 | “这点钱？你替我跑一趟腿就算了。” |
| 不喜欢玩家的邻居 | “钱放下，东西拿走。” |

禁止使用统一的「阁下」「勇者大人」「尊敬的冒险者」模板覆盖所有角色。

只有实际需要正式礼节的人才使用敬称。

---

### 第九条　减少华丽修辞，保留具体细节

以下词语列为高频审查词：

```text
宿命
史诗
璀璨
亘古
沉睡的真相
震撼真相
交相辉映
冉冉升起
终极奥义
无上
传奇篇章
命运齿轮
跨越时空
灵魂深处
前尘因果
```

不要求将所有文学表达机械删除，重点限制其无意义重复。

例如：

> 白玉柱廊与赤铜星轨交相辉映。

改为：

> 廊下挂着六盏铜灯。最靠门的那盏坏了，灯油滴了一地。

前提是场景确实存在这些细节。

场景中已经清楚呈现的内容，也可以完全不写。

---

### 第十条　允许普通、沉默和不解释

普通居民不承担向玩家介绍全部世界观的责任。

普通地点也不需要一个悲惨传说。

铁匠铺可以叫「河边铁铺」。

一碗鱼汤可以叫「鱼汤」。

玩家十分钟内第二次找同一个商人，他完全可以只说：

> “还有事？”

这种普通感能够衬托真正重要的剧情、地方人物和传奇物品。

---

## 6.3 上一轮五个错误标题的正式替换

此前五个标题都采用了类似的谜语结构，刻意留下抽象悬念，也缺少具体当事人与地方生活。

全部撤销。

| 旧标题 | 推荐新标题 | 另一种写法 |
|---|---|---|
| 被封蜡的粮仓 | 粮仓不开门 | 去找仓管 |
| 没有回声的矿井 | 矿工没回来 | 下井找人 |
| 树木忘记了春天 | 果树不开花 | 果园出了事 |
| 迟到的烽火 | 北哨没换班 | 去北哨看看 |
| 没有主人的车队 | 谁丢了这辆车 | 路边的货车 |

如果已经知道具体人物，可以进一步采用本地名字。

- 老布伦找儿子
- 玛妲的鱼船
- 给马场送草
- 安娜要搬家
- 酒馆缺鸡蛋
- 找回三只羊
- 旧桥该修了
- 今年的苹果酒

不需要每个标题都暗示一个天大的秘密。

---

## 6.4 审计报告重灾区逐例重写

以下示例可直接作为文案 Agent 的验收样本。

### 建筑、设施、场景

| 来源 | 现有文本 | 建议文本 |
|---|---|---|
| `NeutralFactionsAndEnclaves3D.js:2724` | 直通地下迷宫层的黄铜齿轮升降吊篮竖井架与未鉴定遗物勘验台 | 下井绞盘、验货台，拆成两个对象 |
| 同文件 `:2712` | 微体素玻璃木骨曼德拉草隔音培育温室与巴罗梅茨果藤花架 | 曼德拉草暖房、羊果藤架 |
| `AdventurersGuildSystem.js:10503` | 鸦冠设防边城涌泉广场总会长授勋外柜台 | 公会授勋处 |
| `WeaponBuildsAndSmithingSystem.js:7633` | 碎石水车峡谷杜尔甘百兵炉火铁匠工坊 | 杜尔甘铁铺 |
| 同文件 `:7584` | 欠发达乡村露天草棚铁匠摊（原木茅草斜棚与野石矮炉） | 村口铁摊 |
| `LogHorizonEncountersAndWorldEvents.js:17337` | 活火山熔岩河八十六米玄武岩天梁巨神战场 | 黑石桥 |
| `main.js:6885` | 地域多态垂钓栈桥渔屋 | 河边渔屋 |
| `SpecializedCivicAndCommercialBuildings3D.js:589` | 阳光花房钢化玻璃板与红铜槽件 | 花房玻璃窗 |
| `main.js:18700` | 直径 92m 双层残破大理石帝国角斗场与攻城破龙弩炮 | 旧角斗场 |
| `main.js:16258` | 海拔 +数值m 浮空遗迹仙岛 | 浮岛遗址，海拔另列地图信息 |

### 标题、HUD 与系统提示

| 来源 | 现有文本 | 建议文本 |
|---|---|---|
| `TitleMenuView.js:144` | 冬至裂冠坠渊后……等待旅人亲手揭开灰烬王座的宿命卷宗 | 删除题词 |
| 同文件 `:203` | 典藏正式版 \| V20 契约架构 | 删除，角落仅保留真实版本号 |
| `V11ExpansionPanelsUI.js:1564` | 六角雪晶实时增厚屋脊与地表积雪层（uSnowAccumulation） | 正在下雪 |
| 同一提示的数值 | 冰霜法术伤害 +15% | 放入天气详情 |
| `main.js:26438` | 侍者已将微体素佳肴与器皿端上餐桌，热气正袅袅升腾 | 菜上齐了。 |
| `main.js:1878` | V11 存档 JSON 已生成供跨设备备份与迁移 | 存档已导出。 |
| `BooksRumorsAndBounties.js:1127` | 黑曜铁冠审判祭司（cinder_obsidian_inquisitor） | 黑冠祭司 |
| `WildernessFaunaAndEcology3D.js:13250` | 可尝试远距执行【study_monster_ecology】…… | 离远些观察，别惊动它。 |
| `DiegeticHudController.js:553` | 欠发达泥路边村 | 村庄，优先显示实际村名 |
| `main.js:6766` | 双风箱赤炭高炉 \| 树墩精钢大铁砧 \| 四流派百兵锻造台 | 铁匠铺 |
| `main.js:20711` | 雇配荒原双峰行商驮驼……远贸利润+24%…… | 雇一头驮驼（52 金镑） |

### 对话、知识与剧情

| 来源 | 原文问题 | 建议文本 |
|---|---|---|
| `WorldLoreAndDialogue.js:1562` | 共研灵网、灵脉算力 | “馆里那几本旧书，你现在可以借了。” |
| 同文件 `:1505` | 王庭圣徽请领特权 | “你的徽章到了，去找司库领吧。” |
| 同文件 `:198` | 齿轮咬合旧纪元之谜，测锤敲响沉睡之真知 | “先看看齿轮卡在哪儿。” |
| 同文件 `:6731` | 在异世界古籍里这叫双圣冠吉兆 | “我祖母说过，天上有两道光，今年收成就差不了。” |
| 同文件 `:7333` | 对外部料理作品的直接引用 | “肉先别放。等锅里的水开了再说。” |
| `BooksRumorsAndBounties.js:2451` | 三十七度水银偏振折光角 | “它竖起冠羽时，别盯着它的眼睛。” |
| `MultiStageQuestChainsA.js:4423` | 揭开本游戏世界裂隙的震撼真相 | 查清裂隙是怎么来的。 |
| 同文件 `:4433` | 弯曲积分号与角度偏导数 | 石板上刻着几道弯线，旁边标了刻度。 |
| `WorldLoreAndDialogue.js:3519` | 非欧曲率积分算符 | “这张图不对。沿这条路走，怎么又绕回来了？” |
| `CartographicAtlasAndPortraits.js:994` | 史莱姆净水渠工程：从下水道害兽到王都环保功臣 | 水渠里的胶泥怪 |

### 服装、物品、食谱和技能

| 来源 | 现有文本 | 建议文本 |
|---|---|---|
| `WardrobeFashionAndDyeSystem3D.js:199` | 大中城市【锦绣绸缎成衣庄】实体柜台选购 | 城里的裁缝铺有售 |
| 同文件 `:234` | 吟游巡演/远洋登岛/租铺掌柜里程碑当面获赠 | 拆成各自实际获取渠道 |
| 同文件 `:237` | 由受助NPC当面赠予纪念服饰 | 玛妲送的外套，按真实赠送者生成 |
| `CharacterCreationAndFaceMorph3D.js:246–252` | 荒原半兽、河谷半身、星界吉斯、辉光阿斯、雪峰歌利 | 半兽人、半身人、崖渡人、灯裔、山岭巨裔 |
| 同文件 `:265,270` | 暗影游荡、林野德鲁 | 游荡者、德鲁伊 |
| `MultiStageQuestChainsB.js:90` | 四国税库活锁宝箱怪铜铃契 | 税库铜铃 |
| 同文件 `:99` | 薇薇安双层蜂蜡绵羊隔音冠 | 薇薇安的耳罩 |
| 同文件 `:108` | 托比亚斯偏振水银破石镜盾 | 托比亚斯的镜盾 |
| `ProgressionLootAndMerchants.js:1387` | 异界奇食谱·迷宫炎龙厚切白兰地烈焰炙烤 | 酒烤龙排 |
| 同文件 `:825` | SSS阶神代山铜级·炎龙炉心真魔核 | 龙心石 |
| `ExpandedGrimoireSpells.js:2568` | 异世界冒险者人人必修的生活戏法……清泉（water） | 净水术；说明为“能净化一小片污水。” |

所有示例落地前必须核对实际玩法含义。不能为了缩短文字而改变原奖励、价格、检定结果或事件条件。

---

# 七、全仓原创世界观与 IP 清洗

## 7.1 执行范围与法律边界

报告中 A、B、C、D 四类命中全部纳入处理，包括玩家文本、内部名称、文件名、代码符号、图标、资产包和展示脚本。

但需要区分两件事。

- 项目可以主动采用比法律最低要求更严格的原创命名政策。
- 某个词出现在审计黑名单中，并不自动证明它在所有司法辖区和使用方式下构成侵权。

例如部分通用奇幻名词、规则术语和 SRD 内容具有不同的授权或使用条件。`Mithril` 等词也需结合具体使用场景核查。

以下全部作为项目原创命名候选与内部禁用政策执行。正式商业发行前仍需开展商标重名检索、角色与美术相似性审查、第三方授权和必要署名核查。仅凭替换表无法保证法律意义上的绝对零风险。

## 7.2 A 类：外部奇幻世界与规则专名

总体原则：

- 保留通用奇幻职业、属性、骰子和可合法使用的规则基础。
- 建立自己的地理、历史、宗教、种族文化与魔法来源。
- 所有历史引用都必须能够指向本项目自己的世界设定。

### A1. 地理与世界称呼

| 清洗对象 | 新中文名 | 英文 | 新代码标识 |
|---|---|---|---|
| Sword Coast / 剑湾，泛指整个地区 | 四国 | The Four Realms | `four_realms` |
| Sword Coast，特指海岸 | 长湾海岸 | Longbay Coast | `longbay_coast` |
| Baldur's Gate / 博德王城 | 晨辉城 | Dawncrest | `city_dawncrest` |
| BG3，规则或镜头描述 | 战术模式 | Tactical Mode | `tactical_mode` |
| Underdark / 幽暗地域 | 下界，地理用语可写地下诸城 | The Underlands | `underlands` |
| Menzoberranzan / 魔索布莱城 | 盐灯城 | Saltlamp | `city_saltlamp` |
| Silverymoon / 银月城 | 白桦城 | Whitebirch | `city_whitebirch` |
| Cormyr / 科米尔 | 晨星王领 | Morningstar Crownlands | `morningstar_crownlands` |
| Dalelands / 谷地 | 七河谷 | Seven River Vales | `seven_river_vales` |
| Calimshan / 卡林杉 | 南湾诸港 | Southbay Ports | `southbay_ports` |
| Tu'narath / 图纳拉斯 | 悬渡城 | Clifferry | `city_clifferry` |
| Astral Sea，专有宇宙设定 | 浮岩带 | The Driftstone Belt | `driftstone_belt` |

四国首都建议统一采用以下短名称，保留当前注册 ID。

| 政体 | 首都 |
|---|---|
| 晨星 | 晨辉城 |
| 翡翠枝 | 白桦城 |
| 铜砧 | 铁脉城 |
| 铁棘 | 霜关城 |

地图、指路、出生、商队、外交和 NPC 口语全部引用同一地名表。

### A2. 种族、怪物与人物

| 清洗对象 | 新中文名 | 英文 | 新代码标识 |
|---|---|---|---|
| Githyanki / 吉斯洋基 | 崖渡人 | Clifferry Folk | `clifferry_folk` |
| Mind Flayer / 夺心魔 | 寄梦蛾 | Dreammoth | `dreammoth` |
| Elder Brain / 主脑 | 母蛾巢 | Broodmist Nest | `broodmist_nest` |
| Beholder / 眼魔 | 镜壳兽 | Glassback | `glassback` |
| Svirfneblin | 盐洞侏儒 | Saltcave Gnome | `saltcave_gnome` |
| Van Richten / 范里希腾 | 兽医奥伦 | Oren Hale | `npc_oren_hale` |
| Asmodeus / 阿斯摩蒂尔斯 | 赤契家 | Redbond House | `house_redbond` |
| Mephistopheles / 梅菲斯特 | 蓝炉家 | Bluekiln House | `house_bluekiln` |
| Zariel / 扎瑞尔 | 白角家 | Whitehorn House | `house_whitehorn` |

注意后三项原本用于血统分类时，应改造成项目自己的地方家族与传承体系。

不能继续沿用原有外部神祇身份和家谱，仅替换名字。

### A3. 位面、法术与规则术语

| 清洗对象 | 新中文名 | 英文 | 新代码标识 |
|---|---|---|---|
| Nine Hells / 九层地狱 / 九狱 | 火山下的诸国 | The Ember Principalities | `ember_principalities` |
| Avernus / 阿弗纳斯 | 赤沙原 | Redsand Plain | `redsand_plain` |
| Cania / 卡尼亚 | 蓝冰谷 | Blueice Vale | `blueice_vale` |
| Agathys 专名 | 冰壳术 | Frostshell | `spell_frostshell` |
| Hunger of Hadar / 哈达之饥 | 黑潮 | Blacktide | `spell_blacktide` |
| Zariel 血统技能 | 白角家传承技能 | Whitehorn Art | `whitehorn_legacy` |
| D&D 5e 玩家界面直呼 | 战术规则 | Tactical Rules | `tactical_rules` |
| D&D 难度介绍 | 标准、轻松、困难 | Balanced / Relaxed / Hard | `difficulty_profile` |

### 必须同步重写的设定

**崖渡人**

世代生活在西北悬崖与山间吊桥聚落，从事高山运输、绞盘操作、测绘和航空贸易。

保留符合新设定的特殊移动能力，但取消外部星界战争、原城市历史和既定宿敌关系。

**寄梦蛾**

一种栖息在地下潮湿洞穴中的群居生物。孢粉会使附近居民产生相似的梦境。

它们有自己的繁殖与迁徙规律，可能危害居民，也可能成为当地药材和染料来源。

不沿用原怪物的头部轮廓、社会结构、寄生过程和能力组合。

**镜壳兽**

生活在晶石洞里的多足生物，背甲会根据周围光线改变颜色。

重新设计身体轮廓、栖息环境、能力和行动模式，取消漂浮巨眼与眼柄组合。

---

## 7.3 B 类：日系作品与游戏专有内容

### B1. 百层迷宫与旧层主

| 清洗对象 | 新中文名 | 英文 | 新代码标识 |
|---|---|---|---|
| SAO 类型系统标记 | 深井攻略 | Deepwell Expeditions | `deepwell_expeditions` |
| Aincrad / 艾恩葛朗特 | 深井 | The Deepwell | `deepwell` |
| 黑铁宫 | 深井公馆 | Deepwell Hall | `deepwell_hall` |
| 伊尔方格 | 钟背猪 | Bellback Boar | `boss_bellback` |
| 闪耀魔眼 | 玻璃鳐 | Glassray | `boss_glassray` |
| Skull Reaper / 骸骨猎杀者 | 搬山蟹 | Ridge Crab | `boss_ridge_crab` |
| 水平四方斩 | 回身斩 | Turning Cut | `skill_turning_cut` |
| 星爆十六连击 | 逐步进击 | Press Forward | `skill_press_forward` |
| 亚丝娜风料理 | 番茄炖兔肉 | Tomato Rabbit Stew | `dish_tomato_rabbit` |
| SAO 多条血槽 | 分阶段生命条 | Phase Health Bar | `phase_health_bar` |

本轮核实：

`ProceduralAincradLabyrinth3D.js:1319–1347,1522–1572,1858–2001,2103–2149` 中相关内容已经深入到首领 ID、阶段转换、动作风格、预警配置和技能书。

因此三个旧层主必须重新设计。

| 新首领 | 生态 | 新战术特色 |
|---|---|---|
| 钟背猪 | 生活在旧铸造厂附近，背部附着废铜 | 依赖声响寻找目标，玩家可以操作周围钟架 |
| 玻璃鳐 | 生活在发光地下湖 | 改变水域光照和路线，存在可观察的休息阶段 |
| 搬山蟹 | 利用碎石和遗迹构筑外壳 | 不断改变可通行区域，自身行动会重新塑造场地 |

对应模型、轮廓、颜色、动画、阶段机制、故事和奖励都需要重新制作。

---

### B2. 迷宫料理与四人团

报告统计涉及 397 行作品名以及 350 余行角色模仿内容。

`WorldLoreAndDialogue.js:3345–3475,3616,6665–6704` 可以直接看到角色别名、固定组合、食物对话、装备设定和人物关系。

**必须拆散原四人团。**

下表表示旧内容的迁移去向，不保留他们作为固定队伍的设定。

| 旧内容 | 新原创人物或系统 | 英文 | 新代码标识 |
|---|---|---|---|
| Dungeon Meshi / 迷宫饭 | 地下料理 | Underland Cooking | `underland_cooking` |
| 莱奥 / 莱欧斯 | 奥托，地下货运站管事 | Otto Renn | `npc_otto_renn` |
| 森西 / 先西 | 芙兰，盐灯城面包师 | Fran Maret | `npc_fran_maret` |
| 玛露 | 露妲，地表巡回兽医 | Ruda Pell | `npc_ruda_pell` |
| 奇尔 | 佩恩，码头秤房老板 | Penn Alder | `npc_penn_alder` |
| 迷宫魔物料理图鉴 | 地下食材手册 | Underland Pantry | `book_underland_pantry` |
| 原料理四人团事件 | 地下集市居民事件 | Underland Market Stories | `underland_market_stories` |

#### 四名新人物必须拥有不同的人生

**奥托**

负责安排地下货运，最怕商队迟到影响下一班升降机。最近想买一头便宜的驮兽，却总买到别人挑剩的。

**芙兰**

经营一间地下烤坊。她最想解决的问题是面粉受潮和炉子燃料太贵。她愿意与稳定供货的玩家签长期合同。

**露妲**

在各地替牧民和商队照看动物，熟悉很多居民。拒绝接受某些会伤害当地生态的委托。

**佩恩**

经营秤房，年轻时在船上干活。认得旧港区的每个商人，唯独不愿替自己的亲戚赊账。

禁止把旧队伍的经典职业、物种、外貌、关系、标志性行为和剧情分别平移到这四个人身上。

---

### B3. 公会、料理外交和其他作品残留

| 清洗对象 | 新中文名 | 英文 | 新代码标识 |
|---|---|---|---|
| Log Horizon / 记录的地平线 | 地方见闻 | Regional Affairs | `regional_affairs` |
| 喵太班长 | 榆木街的贝妲 | Betta of Elm Street | `npc_betta_elm` |
| 新月同盟 | 南码头商会 | South Quay Guild | `guild_south_quay` |
| 圆桌美食外交 | 商会晚宴 | Merchants' Supper | `event_merchants_supper` |
| 新月同盟黄金脆皮鲜虾堡 | 炸虾面包 | Fried Shrimp Roll | `dish_shrimp_roll` |
| 料理觉醒剧情 | 旧食谱与新店 | A Recipe and a Room | `quest_bakery_opening` |
| Chocobo / 陆行鸟 | 苇角鹿 | Reedhorn Deer | `mount_reedhorn` |
| Metal King Slime / 金属史莱姆王 | 铜钱蚌 | Coinclam | `fauna_coinclam` |
| 魔王军第七干部杜拉汉 | 旧关税官凯索 | Kesso Vale | `npc_kesso_vale` |

其中建议：

- 贝妲是一名经营渡口早点铺的中年妇女，取消猫人剑士、班长、原作料理觉醒等组合。
- 苇角鹿使用真实四足动物结构，生活在湿地与河谷，具有独立驯养机制。
- 铜钱蚌生活于浅水，外壳附着金属碎片，可提供收藏、交易和生态观察内容。
- 凯索是一位被多方追讨旧账的前税官，围绕过去的征税记录、封关命令和当地居民展开剧情，取消原有排名干部、无头骑士及直接对应的角色组合。

---

## 7.4 C 类：高风险名称与元叙事用词

| 清洗对象 | 新中文名 | 英文 | 新代码标识 |
|---|---|---|---|
| Mithril / 秘银 | 青纹银 | Veinsilver | `veinsilver` |
| Drow / 卓尔 | 夜井精灵 | Wellnight Elf | `wellnight_elf` |
| Duergar / 灰矮人 | 盐岩矮人 | Saltstone Dwarf | `saltstone_dwarf` |
| Myconid / 蕈人 | 菌乡民 | Capfolk | `capfolk` |
| Owlbear / 枭熊 | 苔背熊 | Mossback Bear | `mossback_bear` |
| Tabaxi | 猫族 | Catfolk | `catfolk` |
| Goliath | 山岭巨裔 | Ridgeborn | `ridgeborn` |
| Firbolg | 林地巨人 | Woodland Giant | `woodland_giant` |
| Tiefling，采用更严格原创政策时 | 角裔 | Hornfolk | `hornfolk` |
| Aasimar | 灯裔 | Lampborn | `lampborn` |
| Dragonborn，统一本作血统名称 | 龙裔 | Drakekin | `drakekin` |
| Isekai / 异世界，角色自称 | 外乡人、远来客 | Outlander | `outlander` |
| Isekai，系统分类名 | 地方文化与传闻 | Regional Lore | `regional_lore` |

「异世界」可以继续用于面向玩家的产品定位和宣传分类。世界中的普通居民一般不需要自称异世界人。

### 青纹银的原创材料设计

青纹银在铜砧与地下盐矿交界处形成，表面有青蓝色细纹。

这类金属可以制作：

- 轻巧的饰品和扣件。
- 贵族礼服上的装饰。
- 工匠收藏品。
- 特殊装备外观。
- 商会用于重要场合的餐具。

要同步清理所有历史字段，例如：

```text
mithril_ore
mithril_ingot
mithril_armor
mithril_price
mithril_mine
MITHRIL_MATERIAL
```

当前仅 `src/content/packs/cultures/commonwealth_copperanvil/copperanvilCatalog.js:419–420` 就存在带 `mithril` 的素材 ID 和对应中文名称。

资产包、图集清单、交易配方、装备记录必须一起纳入迁移。

---

## 7.5 D 类：核心文件、类名与内部符号迁移

| 旧文件或符号 | 新名称 |
|---|---|
| `src/dungeons/ProceduralAincradLabyrinth3D.js` | `src/dungeons/DeepwellLabyrinth3D.js` |
| `src/systems/LogHorizonEncountersAndWorldEvents.js` | `src/systems/RegionalEncountersAndWorldEvents.js` |
| `src/systems/SwordCoastTradeAndCaravanSystem.js` | `src/systems/ContinentalTradeAndCaravans.js` |
| `src/rules/DnD5eCombatAndSpells.js` | `src/rules/TacticalCombatAndSpells.js` |
| `BG3CombatEngine` | `TacticalCombatEngine` |
| `BG3CameraController` | `WorldCameraController` |
| `AincradSeededRNG` | `LabyrinthRng` |
| `LogHorizonEncounterDirector` | `RegionalEncounterDirector` |
| `SwordCoastTradeAndCaravanSystem` | `ContinentalTradeService` |
| `SAO_HP_BAR_PALETTE` | `PHASE_HEALTH_PALETTE` |
| `computeSaoMultiBarHpSnapshot` | `computePhaseHealthSnapshot` |
| `DUNGEON_MESHI_*` | `UNDERLAND_COOKING_*` |
| `bg3-*` CSS | `cc-*` 或按实际组件语义命名 |
| `formatBG3CheckOption` | `formatCheckOption` |
| `ISEKAI_*` | 按地域、文化或玩法语义拆分 |

注意 `src/systems/RegionalTradeAndCaravans.js` 已经存在。

不能简单把另一个贸易模块重命名为同名文件。必须结合已有 `TradeModuleDeduplicationRegistry`，明确谁负责历史适配、谁负责商品目录、谁负责交易裁决。

---

## 7.6 两阶段迁移与旧档保护

### 阶段一：玩家可见文本彻底清洗

安排在 Wave 6。

保留当前持久化 ID，新增统一术语与显示层。

```text
src/content/lexicon/
  WorldNames.js
  SpeciesNames.js
  PlaceNames.js
  MaterialNames.js
  CharacterNames.js
  ItemNames.js

src/content/copy/
  zh-CN/
    common.json
    creator.json
    settlements.json
    dialogue/
    items/
    quests/
    combat/
    life/
```

例如旧档中仍然读取：

```json
{
  "materialId": "mithril"
}
```

展示时：

```ts
resolveMaterialDisplayName('mithril')
// 青纹银
```

禁止直接把历史 ID 当作显示名称兜底。

```ts
// 不再允许
label = record.name || record.id

// 推荐
label = names.resolve(record.id) ?? '未识别物品'
```

同时记录缺失的名称键，供验收处理。

### 阶段二：内部模块与持久化标识迁移

安排在 Wave 8–9，待角色与内容引用稳定后实施。

新增：

```text
src/migration/legacy/
  LegacyContentIdMap.js
  LegacyQuestStateMap.js
  LegacySpeciesMap.js
  LegacyAssetIdMap.js
  LegacyContentMigrator.js
```

```ts
interface LegacyContentMapping {
  oldId: string
  newId: string
  domain: string

  strategy:
    | 'rename'
    | 'replace'
    | 'split'
    | 'merge'
    | 'archive'

  migrationVersion: number
}
```

#### 单纯材料改名

```text
mithril_ingot → veinsilver_ingot
```

保留数量、品质、来源、交易记录和装备引用。

#### 四人团拆分

不能仅修改姓名。

需要为以下状态建立明确映射：

- 已完成任务。
- 未完成任务阶段。
- 已领取奖励。
- NPC 关系状态。
- 特殊物品。
- 已解锁食谱。
- 伴随人物记录。
- 对话条件。
- 世界标记。

如果旧任务已经无法与新剧情一一对应，允许保留为历史完成记录，向玩家提供合理衔接任务，禁止重发奖励。

#### 迁移步骤

1. 读取原存档并验证校验和。
2. 保留只读原件。
3. 通过现有 `SaveMigrationRegistry` 完成历史结构迁移。
4. 根据独立 `contentSchemaVersion` 迁移内容标识。
5. 遍历引用，检查孤立 ID、数量、奖励和资产状态。
6. 完整加载迁移后的临时快照。
7. 验证成功后写入新版本副本。

任何失败都必须保留原档可用性。

`src/save/SaveMigrationRegistry.js:372–440` 已提供迁移注册与执行能力，不需要重新发明全套存档体系。

### 文件过渡

迁移初期保留薄兼容层：

```js
export {
  TacticalCombatEngine as BG3CombatEngine
} from './TacticalCombatAndSpells.js'
```

旧文件仅允许在临时兼容清单中存在。

正式发布前删除无调用的旧入口，将确实必须保留的历史标识限制在版本化迁移数据中。

禁止全仓无差别字符串替换，尤其不能修改：

- 用户自己的角色名、店铺名和备注。
- 已知旧档原始校验数据。
- 需要保留的许可证原文。
- 仍作为历史格式键的 ID。
- 与名称相同但语义无关的普通文本。

---

# 八、42,000+ 条文案的重写与自动化门禁

## 8.1 先建立文案资产清单

建议所有待处理条目抽取为独立记录。

```ts
interface CopyRecord {
  key: string
  sourceFile: string
  sourceLine: number
  sourceHash: string

  domain: string
  kind:
    | 'name'
    | 'tooltip'
    | 'dialogue'
    | 'choice'
    | 'questTitle'
    | 'notification'
    | 'book'
    | 'system'

  visibility:
    | 'player'
    | 'developer'
    | 'legacy'
    | 'license'
    | 'unknown'

  speakerId?: string
  context?: string
  original: string
  revised?: string
  placeholders: string[]

  priority: 'P0' | 'P1' | 'P2'
  status: 'pending' | 'edited' | 'reviewed'
}
```

不能把 42,000 条字符串直接平均分发给几十个 Agent。

需要先识别：

- 相同文案的重复副本。
- 角色连续对话。
- 工程注释和真正显示的文本。
- 动态拼接与模板变量。
- 不允许更改的程序键。
- 任务分支与实际条件。
- 不同模块的重复名称。

**角色按照人物和故事线分配，物品按照类别与来源分配。**

否则同一个 NPC 在不同文件中会表现得像三个人。

---

## 8.2 重写任务分组

| 组别 | 独占内容 | 优先级 |
|---|---|---|
| C01 | 标题、设置、存档、错误提示 | P0 |
| C02 | 种族、血统、职业、创角 | P0 |
| C03 | 地名、四国、文化、地图 | P0 |
| C04 | HUD、交互按钮、鼠标提示 | P0 |
| C05 | 交易、商铺与市集 | P0 |
| C06 | 装备、材料、锻造、衣橱 | P0 |
| C07 | 公会、日常委托、声望 | P0 |
| C08 | 农牧、钓鱼、料理、餐饮 | P1 |
| C09 | 普通居民、家庭、职业台词 | P1 |
| C10 | 主要同伴和原四人团拆分 | P0 |
| C11 | 迷宫、首领、生态、魔物 | P0 |
| C12 | 战斗动作、法术、职业说明 | P1 |
| C13 | 两套主任务链与地方剧情 | P1 |
| C14 | 世界事件、节庆、地区冲突 | P1 |
| C15 | 建筑、公共设施、素材包 | P1 |
| C16 | 书籍、传闻、日志与史料 | P2 |
| C17 | 结局、回顾、特殊剧情分支 | P2 |
| C18 | 英文术语、专名与双语一致性 | 全程 |
| C19 | 内部 ID 与旧档映射 | 全程 |
| C20 | 独立编辑审校与实机抽查 | 全程 |

P2 中涉及外部 IP、代码泄漏和严重技术黑话的条目仍然提前到 Wave 6 清理。

P2 仅意味着完整文学质量精修可以后置。

---

## 8.3 自动化脚本设计

新增：

```text
scripts/engineering/
  extract-copy-catalog.mjs
  check-copy-and-ip.mjs
  check-copy-consistency.mjs
  check-content-references.mjs
  check-copy-runtime.mjs

config/editorial/
  banned-ip.json
  banned-engine-terms.json
  style-warnings.json
  canonical-terms.json
  field-limits.json
  legacy-allowlist.json
  reviewed-exceptions.json
```

### 扫描范围

```text
src/**/*.js
src/**/*.json
src/**/*.css
index.html
public/**/*
src/content/packs/**/*
发行构建产物
图标与精灵图集 Manifest
游戏内展示用数据
```

同时扫描：

- UI 属性。
- Tooltip。
- ARIA 文本。
- 存档摘要。
- 控制器按键提示。
- 游戏内书籍。
- 内嵌模板字符串。
- Tauri 菜单与外部状态显示。
- 成就和富状态文本。

内部审计报告、历史设计文档与正式许可证单独分类，避免审计报告引用旧词导致永久无法通过门禁。

### 检查级别

| 编号 | 检查内容 | 默认裁决 |
|---|---|---|
| `IP001` | 玩家文本命中禁用外部专名 | ERROR |
| `IP002` | 新增内部 IP 文件名或标识 | ERROR |
| `IP003` | 美术素材名称与清单命中外部专名 | ERROR |
| `IP004` | 多项角色身份特征高度对应受限原型 | 人工复核 |
| `COPY001` | Shader 变量和代码 ID 泄漏 | ERROR |
| `COPY002` | 研发黑话进入世界文本 | ERROR |
| `COPY003` | 名称超过硬上限 | ERROR |
| `COPY004` | 对话选项超过硬上限 | ERROR |
| `COPY005` | 模板参数丢失或类型变化 | ERROR |
| `COPY006` | 同一实体存在多个非批准名称 | ERROR |
| `COPY007` | 高频 AI 陈词 | WARN |
| `COPY008` | 重复句式与模板覆盖率过高 | WARN |
| `COPY009` | NPC 直接解释 UI 或技术机制 | WARN |
| `COPY010` | 对话选项疑似提前剧透 | WARN |
| `COPY011` | 同一短句跨不同 NPC 大量重复 | WARN |
| `COPY012` | 任务、物品、人物引用失效 | ERROR |
| `COPY013` | 动态文本未被识别或分类 | 进入复核队列 |
| `COPY014` | 未绑定的交互键硬编码 | ERROR |

### 检查实现

不能只用正则遍历 JS 原文。

应显式引入 AST 解析依赖，例如 `acorn` 与 `acorn-walk`，同时支持 HTML 模板与 JSON。

```js
for (const file of sourceFiles) {
  const ast = parseSource(file)

  const entries = extractCopyEntries(ast, {
    includeTemplateLiterals: true,
    includeObjectFields: true,
    includeHudCalls: true,
    includeDialogueChoices: true
  })

  for (const entry of entries) {
    const text = normalizeUnicode(entry.text)

    runIpRules(entry, text)
    runTechnicalLeakRules(entry, text)
    runLengthRules(entry, text)
    runPlaceholderRules(entry, text)
    runTerminologyRules(entry, text)
    runStyleWarnings(entry, text)
  }
}
```

规范化至少包括：

- Unicode NFKC。
- 大小写归一。
- 隐形字符处理。
- 全半角转换。
- 中文名称常见变体。
- 英文复数、下划线和连字符变体。

### 研发黑话识别示意

```js
const TECH_LEAK_RULES = [
  /\bu[A-Z][A-Za-z0-9_]{3,}\b/,
  /\b[a-z][a-z0-9]*(?:_[a-z0-9]+){2,}\b/i,
  /\bV(?:1[0-9]|20)\b/i,
  /微体素|拓扑模板|契约架构|实体柜台/,
  /偏振折光角|算力加持|欠发达/
]
```

只对被识别为玩家可见内容的文本应用严格规则。

`uSnowAccumulation` 存在于 Shader 中完全正常，出现在天气说明中必须失败。

### AI 高频表达检查

建议使用三类统计：

1. 词频和固定搭配。
2. 连续字串的重复比例。
3. 对话句式高度相似度。

例如：

```text
[WARN COPY008]

共 83 名不同居民使用：
“阁下若是……不妨前往……”

涉及 12 座城镇、7 种职业。
```

这种问题需要整组重写。

单纯把「阁下」替换为「你」不能解决人物雷同。

---

## 8.4 运行时检查同样重要

静态扫描无法完整发现：

```js
`${prefix}${monster.id}${suffix}`
```

也无法判断实际界面是否因换行出现截断，更无法识别某个角色依然在外貌和行为上高度模仿已有作品。

Session 1 需要采集运行时玩家可见字符串：

```text
标题与四步创角
17 种族选择
四国首都与随机聚落
全部主要商铺类型
所有天气和地表提示
背包、交易、锻造、料理
公会、迷宫、首领、战斗日志
任务、书籍、对话
结局与旧档加载
```

采集范围包括 DOM、Canvas 文本层、精灵标签、世界空间标牌与屏幕阅读器文本。

导出：

```json
{
  "scene": "shop.tailor",
  "seed": "V20-QA-0042",
  "text": "这件外套要改短些吗？",
  "sourceKey": "tailor.greeting.alter",
  "screenshot": "..."
}
```

### 发布标准

- 玩家可见 IP 黑名单命中为 0。
- 研发变量、蛇形 ID、版本黑话泄漏为 0。
- 裸露占位符为 0。
- 未审核超长名称为 0。
- 丢失任务分支和错误奖励为 0。
- P0 界面逐页实机审校覆盖率 100%。
- IP 高风险人物和怪物逐个完成设定、美术与行为核查。
- 所有生成模板具备内容语义与多种绑定组合抽检。

静态脚本负责发现可形式化的问题。角色是否自然、文字是否好笑、剧情是否感人，仍然需要编辑和真实玩家审阅。

---

# 九、命题四：混合渲染路线 C 的正式实施

## 9.1 新的美术原则

**建筑、地形、角色和器物保留明确的微体素造型。会流动、摆动、透光和变化的部分，根据材质特性使用合适的表现方式。**

| 对象 | V20 表现 | 约束 |
|---|---|---|
| 地形、岩石、建筑 | 微体素 | 统一尺度、轮廓与材质 |
| 家具、器皿、工具 | 微体素 | 保持可辨认剪影 |
| 角色躯干、四肢、硬质服装 | 分层微体素 | 继续使用现有 Rig 与体型系统 |
| 眼睛、眉毛、嘴 | 独立面部表情层 | 风格化纹理、局部几何 |
| 披风、裙摆 | 柔性网格 | 稳定骨骼与约束 |
| 发束、尾巴、飘带 | 分段柔性结构 | 不覆盖整体体素轮廓 |
| 水面、河流、海洋 | 连续 Shader | 与体素岸线自然衔接 |
| 瀑布 | 流动网格与泡沫粒子 | 按距离与质量降级 |
| 雾与天气 | 高度雾、分层噪声、柔和粒子 | 不做全屏高成本暴力体积采样 |
| 法术 | 体素碎片、曲线轨迹、粒子与光效混合 | 保证目标与地面提示可读 |
| 动物与坐骑 | 微体素主体与柔性次级结构 | 耳朵、尾巴、鬃毛可动态表现 |

---

## 9.2 `validateNoSmoothPrimitives` 必须分域

当前存在不止一处阻断。

| 代码 | 当前检查 |
|---|---|
| `src/contracts/validators.js:563–606` | 对字符串和对象递归扫描禁止图元 |
| 同文件 `:1508–1524` | 要求 `geometryMode` 属于体素列表，且 `usesSmoothPrimitives === false` |
| 同文件 `:1622–1626` | 几何图元名单检查 |
| 同文件 `:1815` | 素材条目级几何验证 |
| `scripts/engineering/validate-asset-packs.mjs:175,307` | 对素材源代码与字符串继续扫描 |

只修改单个函数无法完成路线升级。

建议新增：

```ts
type RenderDomain =
  | 'voxel.world'
  | 'voxel.architecture'
  | 'voxel.prop'
  | 'voxel.character'
  | 'hybrid.face'
  | 'hybrid.cloth'
  | 'hybrid.hair'
  | 'continuous.water'
  | 'continuous.atmosphere'
  | 'hybrid.vfx'
```

```ts
interface GeometryPolicy {
  renderDomain: RenderDomain
  allowedGeometryModes: string[]
  allowedPrimitives: string[]
  maxVertices: number
  maxMaterials: number
  maxTransparentPasses: number
  requiresLOD: boolean
}
```

所有历史素材默认沿用严格的体素域。

只有注册表明确许可的渲染域才允许柔性或连续几何。

禁止通过在任意素材上自行填写 `renderDomain: 'hybrid.vfx'` 来绕过验证。域必须由受控的包类型、目录与注册表共同决定。

---

## 9.3 角色表情与柔性服饰

继续复用：

```text
src/world/HeroicMiniatureSculptor3D.js
src/systems/CharacterCreationAndFaceMorph3D.js
src/systems/WardrobeFashionAndDyeSystem3D.js
src/physics/RigAttachmentResolver.js
src/physics/GarmentFitResolver.js
```

建议将角色解剖为：

```text
CharacterRoot
  ├── VoxelBody
  ├── Head
  │    ├── VoxelSkull
  │    ├── FaceExpressionLayer
  │    ├── Eyes
  │    ├── Brows
  │    └── Mouth
  ├── RigidGarments
  ├── FlexibleGarments
  ├── HairStrands
  └── AttachmentSockets
```

### 分级方案

| 距离 | 面部 | 布料 |
|---|---|---|
| 0–5m | 独立眼神、眉毛、眨眼、口型 | 主要柔性网格完整模拟 |
| 5–12m | 表情状态与眨眼 | 简化骨链 |
| 12–25m | 静态表情贴片 | 顶点风摆 |
| 更远 | 合并或简化 | 静态轮廓 |

首批表情状态建议覆盖：

```text
平静、微笑、开心、困惑、尴尬、难过、
生气、害怕、怀疑、疲倦、吃惊、专注
```

柔性服饰建议采用 3–6 节骨链或低分辨率约束网格。

保留现有 Body Mask、体型归一化和 Socket 绑定成果。

不得让 140 件时装因为新渲染路线而需要全部推倒重做。首先为已有资产补充软硬分区、边缘、锚点和 LOD 描述。

---

## 9.4 水与气候

当前真正的水体工厂位于：

`src/engine/shaders/WaterShaderFactory.js`

其 `:49–105,137–192,281–284,667,717–745` 已具备水深属性、统一流向、波浪、泡沫与质量分级。

V20 增加以下能力：

| 质量 | 水体 | 大气 |
|---|---|---|
| 低 | 当前简化连续水面、预烘焙流向、岸边泡沫 | 距离雾、基础天气粒子 |
| 中 | 分区 Flow Map、深度变色、局部折射近似 | 高度雾、局部峡谷雾与云影 |
| 高 | 不透明场景颜色与深度复用、局部真实折射、瀑布水雾 | 降采样神光、分层云海和局部光照 |

Flow Map 应通过实际河网、坡度和水体区域离线生成或由 Worker 生成。

禁止所有河流共享完全相同的 `uFlowDir`。

控制器接入：

```text
RenderBudget
  → EffectsShaderPolicy
  → WaterShaderFactory
  → AtmosphereAndWeather3D
```

现有 `EffectsShaderPolicy.js:150–363` 已管理瀑布、彩虹、Bloom、极光等效果，可继续扩展。

建议默认性能档新增预算：

| 对象 | GPU 增量目标 |
|---|---:|
| 水面及近景泡沫 | ≤ 1.4ms |
| 天气与高度雾 | ≤ 0.9ms |
| 布料和表情 | ≤ 0.7ms |
| 常规战斗特效 | ≤ 1.2ms |

以上为建议预算，需要通过真实浏览器和 WKWebView 验证。

所有路线 C 改造均受 60 FPS 总帧预算约束。出现性能压力时优先降低次级效果，保持角色、交互目标与战场信息清晰。

---

# 十、Wave 6–9 整体施工蓝图

## 10.1 三轨分工

| 轨道 | 独占职责 |
|---|---|
| 本地核心轨道 | 规则、运行时、架构、存档、物理、渲染、经济、世界生成、内容接入 |
| Session 1 | 截图、实机操作、性能对照、存档回归、文案审校、玩法验证 |
| Session 2 | 大规模原创素材、模型、动作、纹理、图集、人物与任务候选、地方内容包 |

三条轨道每一波同时工作。

Session 2 不直接接管主游戏的行为逻辑。

Session 1 保持独立验证职责，不能通过修改游戏结果让验收通过。

---

## 10.2 并行工程约束

### 共享契约先行

扩展现有 `src/contracts/`：

```text
WorldGeneration.d.ts
Homeland.d.ts
Interaction.d.ts
CombatAction.d.ts
CombatEvents.d.ts
Ecology.d.ts
Settlement.d.ts
LifeProgression.d.ts
NarrativeContent.d.ts
Editorial.d.ts
RenderDomain.d.ts
ContentManifest.d.ts
```

### `main.js` 严格单点接入

每波设立一个 Integrator。

- 各 Subagent 在独立领域文件中完成实现。
- 各功能提供接入接口与单元测试。
- 需要改变 `main.js` 时提交明确的接线说明。
- 每一波末尾由唯一 Integrator 接入。
- 同一历史大文件只能由一名负责人写入。
- 文案 Agent 修改独立内容清单，代码负责人完成统一导入。

### 工程工具更新

现有：

```text
scripts/engineering/run-wave.mjs
scripts/engineering/run-wp.mjs
scripts/engineering/check-ownership.mjs
scripts/engineering/check-contracts.mjs
scripts/engineering/scan-modules.mjs
```

必须同步支持 Wave 6–9 的任务登记和 ownership 矩阵。

`run-wave.mjs` 当前说明仍以 Wave 0–5 为主。`scan-modules.mjs:1006,1042` 还有即将重命名的旧模块路径。

这些工具本身也在迁移范围内。

---

# Wave 6：地基清洗、操作与开局修复

**目标：所有新角色从合理属地进入正确世界，基础战斗可信，玩家不再看到外部 IP 和严重研发黑话。**

## 施工包

| WP-ID | 任务 | 独占领域或主要文件 | 验收标准 |
|---|---|---|---|
| W6-01 | 契约与工程矩阵 | `src/contracts/`、工程任务注册 | 所有新 WP 有明确输入输出和所有权 |
| W6-02 | 回合推进修复 | 战斗规则引擎、TurnCoordinator | 1,000 组先攻回放无遗漏 |
| W6-03 | 动作规范化 | 新 `CombatActionRegistry` | 213 项动作可分类、可验证 |
| W6-04 | 技能目标解析 | 新 `CombatTargetResolver` | 跳跃、治疗、增益、范围技能正确 |
| W6-05 | 反应窗口 | 新 `ReactionResolver` | 反应合法、资源只扣一次 |
| W6-06 | 遭遇与先攻 | 新 `EncounterCoordinator` | 非法选点不开战 |
| W6-07 | 战斗路径 | 新 `TacticalPathPreview` | 预览与执行一致 |
| W6-08 | 战斗表现 | `CombatPresentationDirector` | 移除错误统一斩击和固定等待 |
| W6-09 | 五态键鼠与手柄 | `src/input/` | 五态无事件穿透 |
| W6-10 | 移动、镜头与交互 | `src/controllers/` | WASD、点击、F 和焦点一致 |
| W6-11 | 属地与背景映射 | `src/worldgen/birth/` | 17 种族、8 出身全部合法 |
| W6-12 | 初始世界与存档 | `CampaignDraft.js`、`CampaignFactory.js` | 首次落盘地区与角色真实位置一致 |
| W6-13 | 文案提取与门禁 | `scripts/engineering/` 编辑工具 | 可生成完整文案目录与错误清单 |
| W6-14 | 中文与英文术语表 | `src/content/lexicon/` | A/B/C 全覆盖 |
| W6-15 | P0 全量重写 | `copy/zh-CN/` 首屏与常用内容 | 玩家高频文本人工审校 |
| W6-16 | P1 全量重写 | `copy/zh-CN/` 剧情、商铺、玩法 | 高频叙事与交互完成替换 |
| W6-17 | 四人团与旧首领重构 | 原创人物、故事和怪物定义 | 旧组合、旧造型与旧剧情退出玩家路径 |
| W6-18 | 旧档内容兼容 | `src/migration/legacy/` | V1–V19 代表性存档保真 |
| I6 | 全域接入 | `src/main.js`、启动与接线 | 完整新档、读档和战斗通过 |

W6-02～08 对同一旧战斗文件的必要调整由 W6-02 负责人收口，其余通过新增模块扩展。

## Session 2 — Round C6

| 交付物 | 建议首批规模 |
|---|---:|
| 四国普通居民服装与职业变体 | 240 套 |
| 17 种族日常面部与体貌组合 | 每种族 12–24 组 |
| 属地开局住宅、工坊、市场环境组合 | 每国 12 组以上 |
| 原创人物、商户和家庭资料 | 300–500 组 |
| 旧 IP 人物替换资产 | 全量 |
| 旧 IP 怪物与首领替换 | 全量 |
| 地区人名、姓氏、店名、口语素材 | 按文化分组生成 |

必须先冻结原创命名表，再批量生产素材。

## Session 1 验收

- 17 种族 × 8 出身 × 10 种子，共 1,360 组出生逻辑检查。
- 四国及随机出生的实际进入世界截图。
- 六项战斗 P0 的真实操作回归。
- 旧档载入、换装、基础交易与重新保存。
- P0 页面全部截图和文字提取。
- 检查主角、同伴、地图、家园入口、市场与地区状态一致。

---

# Wave 7：混合渲染与整体视觉升级

**目标：从整齐的微体素场景提升到人物有表情、服饰有动态、水与空气有层次的完整世界。**

| WP-ID | 任务 | 主要领域 | 验收标准 |
|---|---|---|---|
| W7-01 | 渲染域与门禁升级 | validators、素材验证器 | 历史体素域仍严格，新域按白名单通过 |
| W7-02 | 面部表情层 | 角色脸部、眼睛、口型 | 17 种族近景可读 |
| W7-03 | 披风裙摆与发束 | 柔性骨链、LOD | 动态无明显穿模 |
| W7-04 | 服装软硬分区 | Garment、Rig、服装目录 | 140 件旧时装可兼容 |
| W7-05 | 水体与瀑布 | WaterShaderFactory、新 Flow Map | 河流方向和岸边一致 |
| W7-06 | 高度雾与天气 | AtmosphereAndWeather3D | 山谷、森林、海岸分层清楚 |
| W7-07 | 法术与动作反馈 | VFX、动作时间轴 | 实际能力与演出一致 |
| W7-08 | 建筑、室内与生活陈设 | 建筑场景生成 | 店铺与住宅具有实际用途差异 |
| W7-09 | 光照、颜色与材质 | 色板、材质、日夜表现 | 全天候角色与环境统一 |
| W7-10 | 大世界流送与 GPU 预算 | RenderBudget、Chunk 调度 | 扩大世界不扩大常驻全量场景 |
| W7-11 | 资源生命周期 | ResourceScope、纹理与材质缓存 | 多次切换地区无持续泄漏 |
| I7 | 最终场景接入 | SceneRenderer、main | 各质量档位通过实机验收 |

## Session 2 — Round C7

- 17 种族面部表情素材。
- 可拆分的发束、披风、裙摆、飘带。
- 140 件服装的软硬区域元数据。
- 四国与各季节材质变体。
- 城镇生活陈设和当地饮食器皿。
- 瀑布、河流、泡沫、波纹和气候纹理。
- 职业法术的分阶段视觉动作素材。
- 宠物、坐骑、动物耳尾与鬃毛变体。

建议重点生成有动作能力和用途的资产，避免持续制造仅有轻微颜色差别的重复物品。

## Session 1 验收

- 17 种族 × 140 件服装，共 2,380 个基础兼容组合。
- 小、中、大体型和典型极端形态抽检。
- 42 项动作下的高风险服饰组合检查。
- 四国、地下城、海岸、山谷、室内多时间截图。
- Chrome 与 WKWebView 同场景性能对照。
- 最低画质依然保持地形、角色和战斗提示可读。

目标维持冷启动小于 3 秒的既定要求与稳定 60 FPS 的目标档位。必须明确测试设备、窗口尺寸、DPR 和质量等级，不能仅以开发机空场景帧率判定通过。

---

# Wave 8：高随机完整世界、冒险与第二人生

**这是 V20 的主要玩法建设波次。**

不围绕任何单一地区排期。四国、城镇、生活、经营、生态、迷宫、战争同时按照统一数据契约建设。

## A 组　世界生成

| WP-ID | 任务 | 主要产出 |
|---|---|---|
| W8-01 | 独立随机流 | Seed 命名空间、版本控制 |
| W8-02 | 大陆扩展 | 新世界规格、区域坐标与分块 |
| W8-03 | 聚落生成 | 产业、道路、区域、建筑分配 |
| W8-04 | 居民与家庭 | 人物、住宅、就业、家庭关系 |
| W8-05 | 地区经济 | 供需、价格、运输和商队 |
| W8-06 | 动态事件 | 真实世界条件与地方事件 |
| W8-07 | 程序化任务 | 多解任务、奖励、无人处理结果 |
| W8-08 | 低重复调度 | 模板频率、地区差异与世界差异 |

## B 组　独立生活玩法

| WP-ID | 任务 | 主要产出 |
|---|---|---|
| W8-09 | 农业、品种与加工 | 四季农业与长期经营 |
| W8-10 | 畜牧、宠物与坐骑 | 个体、性格、养育、驯养 |
| W8-11 | 钓鱼与水域生态 | 鱼群、季节、地域与记录 |
| W8-12 | 风味和料理 | 食材质量、配方、顾客偏好 |
| W8-13 | 酒馆与商铺 | 菜单、员工、营业、常客与分店 |
| W8-14 | 行商与生产 | 长期合同、行业订单与加工 |
| W8-15 | 土地与家园 | 地块、住宅、家具、装修 |
| W8-16 | 领地与人口 | 迁入、就业、公共建筑与产业 |
| W8-17 | 乐器、节庆与地方文化 | 曲谱、演出、庆典、居民参与 |
| W8-18 | 生活成长体系 | 技艺、资历、收藏和社会地位 |

## C 组　冒险与战争

| WP-ID | 任务 | 主要产出 |
|---|---|---|
| W8-19 | 大型魔物生态 | 领地、迁徙、物种行为 |
| W8-20 | 调查与部位系统 | 追踪、部位状态、材料获取 |
| W8-21 | 物种专属资产循环 | 外观装备、家具、料理与收藏 |
| W8-22 | 职业与晶石 | 技能改造、能力演出、生活用途 |
| W8-23 | 深井生成 | 百层布局、通路与跨层状态 |
| W8-24 | 地下居民与安全区 | 地下商业、住宅、运输与任务 |
| W8-25 | 战争与外交 | 四国关系、战役与地区变化 |
| W8-26 | 灾潮与世界事件 | 周期事件、多种参与方式 |
| W8-27 | AI 与战术环境 | 地表、意图、士气与投降 |
| W8-28 | 生活与战争交互 | 难民、商路、供应与地方变化 |
| W8-29 | 全域存档扩展 | 新状态、内容迁移与确定性回放 |
| W8-30 | 联机兼容 | 权威世界状态、物业与战斗同步 |
| I8 | 全域接入 | 完整世界与所有成长路线 |

### Wave 8 内部合并顺序

```text
8.0 冻结 WorldFact、经济、居民、生产和命令契约

8.1 世界生成、NPC、经济与生态基础并行

8.2 各类生活与冒险系统并行开发

8.3 事件、任务、城镇建设与战争接线

8.4 存档、联机与完整世界集成
```

允许各团队使用契约模拟数据并行开发。

最终验收必须使用真实世界数据和真实模块调用，模拟数据不得混入发行路径。

## Session 2 — Round C8

建议按独立内容包组织生产。

| 内容包 | 建议目标规模 |
|---|---:|
| 四国建筑用途与布局模块 | 300–600 |
| 家具、生活用品、生产设施 | 800–1,500 |
| 农作物、果树、花卉、染料 | 180–300 种 |
| 鱼类、水产与水域生活资产 | 120–200 种 |
| 家畜、宠物、坐骑变体 | 150–300 |
| 料理与摆盘 | 400–800 套 |
| 新的大型魔物家族 | 40–60 个 |
| 中小型魔物与野生动物家族 | 120–200 个 |
| 每个重点魔物的关联资产 | 10–30 件 |
| 地区服饰与职业服装 | 400–800 套 |
| 成体系的任务因果模板 | 250–500 组 |
| 人物家庭、职业与地方关系模板 | 500–1,000 组 |
| 地方奇遇 | 500–1,000 组 |
| 世界事件与节庆模板 | 80–150 组 |
| 地下层特殊房间与设施 | 300–600 组 |
| 城镇人名、店名与地名组合池 | 按文化分组，持续扩展 |

这些数量是内容工厂产能规划，不是简单的发行计数目标。

一套新任务模板必须拥有独立的条件与结果。一件新素材必须拥有可辨认的轮廓、用途或地域特征。

只有改颜色、换名和调尺寸的变体不得计入独立内容数量。

---

# Wave 9：文案终审、重玩性与发行验收

| WP-ID | 任务 | 验收重点 |
|---|---|---|
| W9-01 | P2 书籍与传闻重写 | 全部完成编辑审校 |
| W9-02 | 结局、支线及人物一致性 | 人物经历与实际选择对应 |
| W9-03 | 内部 IP 标识迁移 | 旧文件、类名、CSS、素材 ID 清理 |
| W9-04 | 重开档差异评估 | 地图、关系、任务、生态与产业 |
| W9-05 | 长周期经济模拟 | 无无限套利、持续破产或库存崩溃 |
| W9-06 | 生活独立可玩性 | 不推进战争也能完成长期成长 |
| W9-07 | 冒险与百层攻略 | 所有楼层可进入、可返回、可恢复 |
| W9-08 | 战争与灾潮 | 多种解决方案、慢生活保护 |
| W9-09 | 旧档、存档与联机 | 迁移、幂等、状态一致 |
| W9-10 | 性能与内存 | 长时间运行及反复跨域 |
| W9-11 | 全场景视觉与交互 | 角色、衣物、建筑、天气与控件 |
| W9-12 | 发布包、版权与素材清单 | 来源、授权、署名、原创性审查 |
| I9 | 发行基线集成 | 全量门禁通过 |

## Session 2 — Round C9

本轮重点从数量转向补缺。

- 根据重开档相似度报告补充明显重复区域。
- 根据玩家截图重塑辨识度不足的建筑和生物。
- 补齐稀有职业、老年居民、地方家庭与少数文化资产。
- 替换仍具明显外部作品辨识度的设计。
- 补足物品图集、肖像、动画与 LOD 缺失项。
- 按地方产业与玩家经营反馈增加内容。

---

# 十一、三轨接口与验收标准

## 11.1 Session 2 统一交付结构

```text
content-factory/
  round-c8/
    mountain_village_01/
      manifest.json
      assets/
      textures/
      meshes/
      icons/
      dialogue/
      recipes/
      interactions/
      previews/
      provenance.json
      validation.json
```

```ts
interface ContentPackManifest {
  packId: string
  version: string
  schemaVersion: number

  domain: string
  cultureTags: string[]
  biomeTags: string[]
  usageTags: string[]

  entries: ContentEntry[]
  dependencies: string[]

  renderDomain: RenderDomain
  lodProfiles: LODProfile[]

  sourceProvenance: SourceRecord[]
  editorialRevision: string
  checksum: string
}
```

Session 2 只交付：

- 纯内容数据。
- 可审查的模型或生成配方。
- 纹理和图集。
- 动画片段。
- 交互锚点声明。
- 剧情模板与角色设定。
- 素材来源记录。

禁止直接提交：

- 新全局输入监听。
- 独立主循环。
- 自行定义的永久货币和库存。
- 私有游戏时钟。
- 绕过 `QuestService` 的任务奖励。
- 直接修改角色或战斗状态的内容包回调。
- 不受审核的运行时代码和远程依赖。

本地核心轨道负责将候选内容导入现有 `FeatureFlags`、`SerialFeatureActivator`、资产注册表和正式运行时。

---

## 11.2 重开档随机性必须量化

不能用“提供数万种组合”的宣传语替代实际测试。

建议建立：

```text
scripts/worldgen/
  generate-seed-manifests.mjs
  compare-world-diversity.mjs
  validate-world-reachability.mjs
  simulate-regional-economy.mjs
  validate-quest-opportunities.mjs
```

### 首轮验收目标

| 指标 | 建议目标 |
|---|---:|
| 自动世界生成样本 | ≥ 1,000 Seeds |
| 非法出生点 | 0 |
| 无法到达基础商铺的开局 | 0 |
| 关键主城及迷宫入口不可达 | 0 |
| 需要已死亡人物才能完成的任务 | 0 |
| 任务奖励重复领取 | 0 |
| 相同 Seed、版本和输入结果一致性 | 100% |
| 不同 Seed 普通 NPC 关系图完全重复 | 0 |
| 不同 Seed 开局前 10 个普通委托结构平均重合率 | ≤ 25% |
| 不同 Seed 普通聚落产业与布局组合平均重合率 | ≤ 35% |
| 同一聚落连续出现相同主要任务结构 | 原则上禁止 |
| 玩家住宅和已购产业因内容升级丢失 | 0 |

结构重合率需要忽略姓名、颜色、随机数量等表面差异。

同一个「找失踪的丈夫」模板，换成儿子或哥哥，不能算三种独立任务。

### 可重复性检测

```ts
questFingerprint = hash({
  causeType,
  roleRelations,
  objectiveGraph,
  solutionTypes,
  consequenceTypes
})
```

```ts
settlementFingerprint = hash({
  industryMix,
  roadTopology,
  districtConnectivity,
  landmarkTypes,
  housingPattern
})
```

对不同 Seed 的指纹集合计算重合率，并单独统计数量、类型、路线与实际选择差异。

---

## 11.3 生活系统必须通过独立游玩验收

这是本轮新增的最高产品门禁之一。

Session 1 至少建立以下专门存档。

| 测试档 | 玩法限制 | 必须证明 |
|---|---|---|
| 农场主 | 不进入正式战斗 | 能置地、经营、养殖、扩建 |
| 酒馆老板 | 不推进主线 | 能开店、形成常客、雇人、盈利 |
| 行商 | 不进行主动讨伐 | 能跨地区贸易、投资、积累财富 |
| 工匠 | 不依靠迷宫材料 | 能靠民用订单成长 |
| 吟游者 | 不经营地产 | 能依靠演出、旅行与委托生活 |
| 领地经营者 | 不参与前线战争 | 能建造住宅、招募居民、发展聚落 |
| 冒险者 | 不强制经营家园 | 能完成战斗、职业与主要冒险内容 |
| 地下居民 | 长期居住在深井 | 能供货、住宿、交易与探索 |
| 混合玩家 | 自由切换 | 各系统正常互相产生影响 |

### 生活玩法放行目标

- 首次 15 分钟内能找到至少三种合理挣钱方式。
- 每个主要生活职业拥有独立的长期目标和成长记录。
- 任一主要生活方向均有足够内容支持 20–40 小时的持续发展，需实际游玩验证。
- 玩家无需通过主线首领才能获取基础经营设施。
- 至少完成 365 游戏日长期经济模拟。
- 休整、旅行和时间快进不会造成重复结算。
- 短期经营失败后存在恢复办法。
- 经营发展能够在实际世界建筑、居民和商路上产生可见变化。

---

## 11.4 发布门禁命令规划

现有工程命令继续保留：

```bash
npm run eng:contracts
npm run eng:ownership
npm run eng:packs
npm run eng:release-qa
npm run perf:bench-world
npm run net:four-client
```

以下为 V20 建议新增命令，当前尚未实现：

```bash
npm run eng:copy
npm run eng:ip
npm run eng:references
npm run eng:worldgen
npm run eng:birthplaces
npm run eng:combat-replay
npm run eng:life-simulation
npm run eng:render-domains
npm run eng:save-compat
npm run eng:world-diversity
```

最终总门禁：

```bash
node scripts/engineering/run-wave.mjs 9 --strict --with-gates
```

需要在 Wave 6 先完成对应工程矩阵与门禁扩展。

### 不允许被后续施工破坏的既有红线

- `vite.config.js:85` 的 `keepNames: true`。
- V1–V19 存档兼容和原档只读保护。
- 单一 `WorldClock`。
- 单一经济账本与任务奖励所有者。
- 单一战斗裁决和回合推进所有者。
- 单一鼠标、键盘与手柄事件路由。
- WebGL 资源与异步 Session 生命周期。
- 标题阶段零世界模拟。
- 各类内容包的懒加载与失败隔离。
- 已有 UI 无随意 `!important`、无廉价模糊堆叠、无 Emoji 替代正式图标的设计规范。
- 联机与单机共享相同规则结果。

---

# 十二、最终优先级与制作人裁决

## 12.1 哪些工作现在就应该启动？

| 排名 | 工作 | 理由 |
|---:|---|---|
| 1 | 出生属地与地区初始化统一 | 决定玩家是否真的拥有一个家乡 |
| 2 | 六项战斗 P0 和五态操作 | 保证基础游戏可以正确操作 |
| 3 | 统一原创术语、人物重构与文案门禁 | 避免后续海量生产继续扩散旧问题 |
| 4 | 分域混合渲染与角色表情 | 最直接改善人物与世界观感 |
| 5 | 随机流、世界事实与人口经济契约 | 后续所有随机内容的基础 |
| 6 | 农牧、经营、领地的独立成长 | 真正兑现异世界生活 |
| 7 | 大型魔物生态、装备外观与迷宫 | 建立长期冒险内容 |
| 8 | 战争、灾潮与地区变化 | 让不同人生能够互相影响 |
| 9 | 大规模重开档、长期模拟与发行审校 | 验证内容量真正转化为重玩价值 |

## 12.2 哪些事情今后不再做？

- 不再为了证明游戏有特色，额外添加缺乏自然需求的独立机制。
- 不再让玩家强制完成统一序章才能自由生活。
- 不再让所有职业和文化最终成为同一种冒险者。
- 不再要求经营玩家必须挑战首领才能继续制作普通商品。
- 不再把房屋、居民和动物当作只供截图展示的景物。
- 不再按新增系统数量判断游戏是否成熟。
- 不再允许素材名称直接继承美术生成提示词。
- 不再用随机形容词组合代替真实任务差异。
- 不再把外部作品的角色、组织和怪物换个名字继续使用。
- 不再用设定资料的字数代替玩家实际能够体验到的内容。

---

## 最终产品愿景

我希望《烬冠之门》未来能够自然产生这样的玩家经历。

一个玩家第一次开档，选了矮人，出生在西边的小矿镇。他原本只想攒钱买一套好装备，后来发现给矿工做午饭比下井挣钱，干脆租下了一间铺子。几十个小时后，他有了一家生意不错的酒馆，在湖边买了块地，还养了两头驮兽。

另一个玩家选择精灵，住在东部森林。他跟巡林人学会辨认野兽的足迹，沿着地下河进了深井，结识了一支冒险队。后来北方发生灾潮，他带着队伍去帮忙，几个月后回到家乡，发现自己以前常去的码头已经扩建了。

第三个玩家重开十次，每次都选人类商人。因为每个世界的物产、商路、当地居民和战争局势不同，他每次做的生意都不一样。

这三名玩家都应该觉得自己完整地玩过了《烬冠之门》。

**总监最终裁决：V20 全面建设一个可以长期生活、自由冒险、反复重开的原创异世界。四国和历史提供归属，程序化生成提供变化，深度回合制支撑冒险，完整的生活与领地系统支撑另一种人生。两条路线同等重要，谁也不必成为谁的前置任务。**