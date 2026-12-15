# 全项目拆解与扩展决策 · Turn 10B

基线 `2b8a439`，对照本轮工作树。执行入口见[总控流程](PRODUCTION_WORKFLOW.md)、[十二席工单](ASTRA_TURN10B_WORKPACKAGES.md)与[构件及素材接入](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md)。

**先解决内容能否到达运行环境，再拆状态写入点，最后压缩首屏。** 优先级按错误的影响面和能否复现决定。多人同时拆一个巨型文件会同时改变启动、模拟和存档顺序，下一批先提取可独测的决策，再由一名合流者替换旧调用。任何新模块必须写清替代的旧分支和退出路径。

## 证据与尺度

[eng:health](../scripts/engineering/audit-project.mjs) 调用已有模块扫描器。`npm run --silent eng:health -- --json` 列出所有大文件、反向引用、同名冲突和依赖分量。行数按换行拆分，含末尾空行。基线和交付树统计口径一致。

| 指标 | 基线 | 本轮 |
|---|---:|---:|
| src 下 JS 模块 / 内容以外模块 | 1,006 / 444 | 1,014 / 452 |
| 本地静态依赖边 | 2,724 | 2,742 |
| main 静态可达 / 含显式动态导入 | 420 / 438 | 426 / 445 |
| 非内容 ≥5,000 行 / ≥10,000 行 | 57 / 23 | 57 / 23 |
| 未解析本地导入 / 静态强连通分量 / 含动态的循环分量 | 0 / 0 / 2 | 0 / 0 / 2 |

扫描覆盖全部 `src` JS，另对 scripts、tests、src-tauri/src 下的 67、257、1 份 JS、MJS 或 Rust 文件做规模盘点，结合两个 Vite 入口和关键调用链抽查。词法图不展开 glob、变量 URL、独立页面、worker 与原生调用。不能按“主入口不可达”删文件。含动态的两组循环分别经过钓鱼与摆盘，以及战斗注册、混合遭遇、网络会话与规则桥的 11 个模块。先拆叶端数据与回调，再降耦合，禁止沿循环增加顶层初始化。

### P0 已经落地

1. **主程序存在源目录可读、分发图缺边的风险。** 注册表用相对 URL，旧加载器依赖运行时拼接。改前实构 472 个转换模块，入口静态带入三个包，未生成独立包入口。现在[包来源](../src/core/asset_runtime/PackSources.js)把候选入口交 Vite 做懒导入，按已启用 manifest 取用。Node 保留注册表 URL。[会话加载](../src/core/asset_runtime/RuntimePackLoader.js)沿用 PackLoader 的校验、显式 loader、在途去重和资源作用域。世界、室内、狩猎、锻造、战区、Route C、画廊和灯光共用来源。世界加载失败可查 `getStats().packFailures`，重试成功清除，退出只释放自建 loader。
2. **输出图也要过门禁。** [构建插件](../scripts/build/pack-delivery.mjs)从对应 HTML 入口递归检查静态和动态边，孤立 chunk 也报错。主程序 98 懒 / 3 静态，画廊 101 懒 / 0 静态。三处静态入口来自领地套件、作物鱼类、餐具餐饮的同步数据依赖。主入口压缩后、gzip 前约 21,102.50 → 21,138.06 kB，增 35.56 kB。本次改善的是交付完整性。仍有大 chunk 警告，未测启动延迟、峰值显存和 FPS。下次记录首屏请求、解析耗时、首入城与二次进城缓存数据再改切片。
3. **引用和渲染分开验。** [eng:routes](../scripts/engineering/check-asset-routes.mjs) 从同一批描述符生成只读能力表，世界卡、剧情实体、道具与五个固定中心的 886 条引用指向 293 件实体，失配 0。量化细目见 [Skill 18](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md)。灯光页原来只读 `mesh`，新款钟拱与拍卖厅走 `object3D.buffers`，会得到空组。现有分支同时验新旧格式、顶点总数与空几何。普通画廊可按 `onlyPack` 限定，保留完整索引模式。实测从 Pages 输出目录加载 101 个编译后入口并核对身份与 2,663 项。庭院近远档 78,956 / 48,272 顶点，15 窗、7 处水体，牧车 96,876 / 35,716 顶点，1 处布料。此处验的是 Node 加载和几何句柄，尚待浏览器实拍。
4. **新功能只登记一次。** [FeaturePlan](../src/features/FeaturePlan.js) 已接入 [main](../src/main.js) 的初始化及重建步骤，保留自定义 registry。默认 37 条定义、7 阶段、23 个显式启动项。另 14 个如 farming、auction、floatingIslands 可能由组合功能加载，不能自动补开。原开关、依赖、阶段、存档名的历史行为保留。新增功能用一条声明，默认不额外打开功能。[FeaturePorts](../src/features/FeaturePorts.js) 已用于商铺日结事件，启动失败回滚本次注册，暂停主动解绑，销毁兜底。调度器销毁后拒绝注册。托管会话恢复后只自动激活 projectFeatures 中已启用项及依赖，默认列表为空。应用层帧回调仅在活动单人会话推进，标题、暂停与房间内跳过。主机同步须经 M 显式接入。原世界导演仍用自己的调度器。
5. **修复真实创角失败。** CampaignFactory 给每条随身记录发护照 ID，InventoryService 对显式实例只允许数量一。旧主线直接传递整叠记录，I2 的创角、基础服务和核心旅程都在背包初始化失败。[角色库存桥](../src/domain/inventory/CharacterInventory.js) 仅在角色进入会话时将合法整叠身份保留为 metadata.portableStackId。保存时仅凭同一角色原记录恢复 ID，同批分槽按剩余数量回收。耐久、染色和唯一件继续拒绝多件实例，命令入口不放宽。I2 七项已复测，含 14 步核心旅程。尚需 L、Q 与主机席复核跨角色转让后新批次的持久归属。

### P1 并行提取，合流时按调用链替换

下表定位符用文件名和函数名，行数为基线。A–J 由原批次负责，K–V 待主控发出。本树不创建两批的任何席位实现文件。

| 领域与证据 | 风险及保留的权威入口 | 提取点与放行条件 |
|---|---|---|
| [主循环](../src/main.js) 32,822 行、124 个直接静态模块，`_tick → _tickV19MasterSystems`。`UnifiedOpenWorldDirector` 18,952 行另有 `tickSubsystemsWithFrameId`。`WorldSession` 还提供后备时钟和 scheduler | 应用、世界、会话都有推进入口。`UnifiedWorldRuntime.step` 的 50ms 是累积阈值，步长仍可变。地下、暂停、联网时任务和遭遇的推进条件不同 | K 先记录同一输入下的阶段序列。保留 WorldClock 和 WorldTickScheduler，帧号去重，不回放整个 tick。U 只产生一个输入意图 |
| [存档](../src/save/SaveMigrationRegistry.js) 与 main 的 `buildCanonicalSaveEnvelope`、`_captureSavePayload` 都手填 unifiedWorld 和 seedQuests | 新字段易漏一边。coreEconomy 与 regionalTrade 等有粗粒度同名键，`_resolveSliceKey` 已处理部分特例。未知切片需原样带回 | L 一次捕获，两种投影，缺失、禁用、较新版本和半迁移故障都测。保留旧读取器、SaveSlotManager 和原生备份写入 |
| [主机会话](../src/network/HostAuthoritativeSession.js) `submitCommand`、`_executeDomainCommandOnHost`，另有 HostRaidEncounter | 网络校验、路由和领域提交紧邻。WireProtocol v1 仍限 4 peers，队伍 24 人含 NPC，不能据此扩大连接数 | M 注入 A 的执行函数，身份由主机还原，客户端只收可见回执。重连重放不重复写账 |
| `ProceduralKingdomsAndSettlements3D` 25,940 行混合服务点、生成抑制和雕刻。[地貌映射](../src/app/WildernessStream.js) 用正则，和 [WildernessPlanner](../src/world/topology/WildernessPlanner.js) 都涉及 250m 网格 | 地表、聚落、营地与城镇放置各自解释规则会造成边界漂移 | N 复用 SettlementTopology、道路和真实高度查询，固定中心优先。保持区域种子、坡面、低潮、裂隙、深井进度、拒绝原因与跨区顺序无关 |
| [世界装载](../src/world/PackWorldHydrator.js) 的 CORE_WORLD_HYDRATION_PACKS、文化表和 `_lookupPackEntrySync` 仍有旧式选首项。原型键只取部分构建输入 | 对明确身份的新请求一律精确查找。旧随机陈设保留兼容路径。富裕度等改变几何的上下文不能共用错误模板 | V 用 LazyAssetQueue、ResourceScope 和 PackAssetRuntime。卸区中取消、迟到释放、共享原型最后一人释放。N 提供适配候选 |
| `CorrelatedNpcAndEnemyGenerator3D` 21,282 行、`WildernessFaunaAndEcology3D` 14,278 行、五个 SPECIES、WildernessStream 的 names、skins 和特例 | 旧场景生成、行为和模型选择并存。NPC 对话另经 ResidentInteractions、LivingNpcEngine、NpcKnowledge | G–J 只扩族群、职责、外观和动作。N 提供栖地，V 装载模型。主机决定性格、亲和、交易、阵营和记忆，语言适配器只消费已知事实。旧形象保留回退 |
| `LogHorizonEncountersAndWorldEvents` 21,349 行。`LiveEncounter.advanceNpc` 内有默认距离常量。`HybridSkillCatalog.compileSkills` 已校验技能，`CombatActionPipeline` 已管理时序 | 技能身份、动作、代价和权威效果不能各份维护。即时与回合共用一次结算 | O 只产生命中后的效果计划与状态到期信息，CombatService 仍唯一扣血。P 仅消费确认结果，音画不触发第二次命中 |
| [任务适配器](../src/app/SeedQuestRuntimeAdapter.js) 内有 `catch → fished_during_storm` 和读拍卖标记的定制条件。`MultiStageQuestChainsA/B` 与种子包并存 | 新故事继续加 if 会把作者、私有触发和运行时混在一起。Node 内建样本、全量脚本与 Vite 发现范围不同 | P 将可信事实投影到原 hook，保持 QuestWorldBinder 的发现、预算和唯一奖励。新稿先登记卡片，Node 门禁扫全部 seed 文件。旧链保留 ID 和读档 |
| `FishingAndCookingSystem` 21,798 行混合钓鱼、食谱、表现及注册。InventoryService、TransactionCoordinator、WorldSources 分别有权威路径。`UnifiedWorldRuntime.parley` 还要同步多个金币视图 | 模型、卡、库存、配方和交易商品 ID 不等价。按 actor 去重物源不能独自解决两人同时取同一资源 | Q 对账，D 处理工位与全局物源争用，A 主机占位。先用交易失败、满包、双取和回滚证据，再迁移旧金币投影 |
| [室内目录](../src/world/interior/InteriorAssetCatalogIndex.js) 八包名单、角色正则和长桌专属默认高度，RoomArchetypeGrammar 另管布置 | 用途猜测不能授权取物。旧家具与真实挂点逐件转换 | S 产空架与声明，A–E 用同一库存与挂点。F 只提几何证据。保留房间净空、门窗、承托与人物退出验证 |
| 世界、`InteriorFurnishingAndFurnitureInteraction`、画廊、灯光页均做缓冲转换，Route C 另有材质策略 | 镜像绕序、颜色空间、透明、索引宽度或 dispose 处理分叉 | R 只统一缓冲和所有权。各端保留材质选择、骨架、批次及 LOD 策略。V 做生命周期，S 共享结构原语 |
| `DiegeticHudController` 14,964 行、`V11ExpansionPanelsUI` 10,751 行，InputRouter 与 UnifiedWorldRuntime.shortcut、interactWithInterior 都有按键决策 | 提示和实际消费可能不一致，输入法、模态和坐位退出必须优先 | U 用一个候选列表决定提示与消费，仍经 InputRouter 处理设备。按下和抬起按相同所有者配对。文字走 i18n |
| [工程工具](../scripts/engineering/scan-modules.mjs)、双 Vite 配置、准入和扫描脚本 | 旧工具多次发现同一批素材。增量检查若忽略共享构件会漏验数百件 | 已共享 glyph 复制和描述符目录。T 反查受影响包，未知边全扫。增量只给开发反馈，每次发布仍跑全门禁 |

### P2 暂缓与目录约定

- 暂缓机械切割 `ProceduralAincradLabyrinth3D` 24,389 行、旧剧情数据、角色雕刻库与大型绘图函数。先留种子、布局、碰撞、最坏视角和旧存档夹具。按地层生成、静态雕刻、状态、表现拆，避免只把一个类拆成几份共享 this 的文件。
- 同名 `world/InteriorPropsAndMicroDetails.js` 与 `world/expansions/InteriorPropsAndMicroDetails.js` 先用完整路径和调用者区分。后续按语义迁移并留转发。新功能的纯规则放 domain 或本领域目录，app 做连线，features 管生命周期，core/authoring 仅放纯构建，dev 只供预览。旧系统名、档案名与历史 ID 不做全库改名。
- SurfaceCraft、冻结 validators、VoxelCraftKernel 和 PolymorphicBaseClasses 分别有 185、169、163、161 个静态引用方。修改前先走全量影响分析。`eng:health` 阻止新增领域到展示层、反向引入 main、直连具体包实现的静态边。现存五条例外逐条显式登记，覆盖目录数据、领地、耕作和钓鱼餐饮。迁移一条删一条。该门禁不分析运行时字符串与动态生成代码。
- 音频、天气、HUD、特效、相机只订阅已确认状态，持有资源的回调在会话结束时解绑。GPU 资源继续使用 GpuResourceRegistry，性能证据走 FrameProbe。worker 只收可序列化参数，结果按会话和区域代次检查。Tauri 的文件选择、备份与原子替换保持原生边界。先建立保存、重开和回滚样本，再改宿主协议。

## 扩展接口与写入顺序

**新内容先查谁已经拥有这个动作。** 能用卡片、配方、技能、房间规则、族群或挂点表达的内容，仅增加该记录和引用。只有产生新的状态生命周期或新领域算法才登记功能。项目内经过审核的 JS 可以提供处理器，包、存档、网络和模型回复只传数据。禁止让素材填入脚本路径、处理函数或授予自己命令权限。

| 新需求 | 一处登记或编译 | 可复用的输入输出与写入方 |
|---|---|---|
| 新玩法模块 | `projectFeatures` 加一行 `{id,dependencies,order,tier,enabledByDefault,saveSliceKey,load}` | `load` 是字面量懒导入，返回 `createFeature(ctx)`。1–2 阶段 tier 1，3–5 阶段 tier 2。依赖已有显式阶段或同批定义。重复键、未调度依赖、跨越后续阶段、环在启动前失败。扩展不可自行进入必开核心或联网阶段 |
| 新行为或动作 | 现有领域表的稳定键及参数，涉及新处理器时用 `bindFeaturePorts(ctx,{version:1,commands,listeners,ticks})` | `commands` 与 `listeners` 为键到函数，`ticks` 为 `{id,interval,update,...}[]`，interval 秒。主机显式注入 commandGrants，默认无授权。事件使用现有 EventBus，定时更新使用现有调度器。返回的解绑函数在 suspend 调用，resume 重新绑定，scope 销毁兜底 |
| 角色、装备与生态 | `bindFamily`、`familyLook`、`checkFamilyModel`，Avatar 与 Wearable 的原插槽，`compileSkills` | 族群 ID、speciesId、形态、技能、clip、部位分开校验。种子按世界、稳定身份、用途派生。动作缺失有显式回退或报缺，外观不创建新角色 |
| 玩家、AI、剧情和联机请求 | 可信控制者提供 session、actor、指令 ID、时序与可见性，输入端只选候选 | 领域写操作在宿主同一命令路径提交，幂等由现有 CommandBus 或该领域已有执行器负责。先验权和版本，再提交一次，后发布结果。联机层只编解码和投影 |
| 卡片、可获得物与故事 | worldRegistry 卡片与 sources，独立的物品映射、奖励表、seed 任务和请求单 | `sourcesFor` 查可能路径，库存或交易服务写账。事件先去重再成为任务事实。缺模用已验替代品，缺获得方式退编辑，剧情奖励由 QuestWorldBinder 结算 |
| 资产和地点 | `manifest → pack.entries → compileAssetRoutes`。地点按拓扑、用途、净空和预算挑选 | `exact(packId,assetId,use)` 失败返回 null，`select(use)` 只读排序。生产只加载选中的包。人工固定落点、持有者、交易库存和奖励都不能由标签推断 |
| 存档、UI、音画与诊断 | 按会话注册切片、事件订阅、资源所有者 | 存稳定身份、代次、剩余模拟时间和已结算凭据。资源、闭包、几何、私密推理不入档。切区释放表现，卸功能保留切片，换会话解绑外部回调 |

一个新增领域的最短验证路径见[可执行样例](../tests/extension-architecture.test.js)。只读扩展可直接在 activate 调用下面的绑定。命令授权仍归主机合流者，不能在描述符上自授。

~~~js
const release = bindFeaturePorts(ctx, {
  version: 1,
  listeners: { 'commerce.settle_day_requested': onSettlement },
  ticks: [{ id: 'summary', interval: 1, update: refreshSummary }]
})
// suspend 或提前退出时调用，后续 activate 创建新绑定
release()
~~~

例中日结事件用于说明订阅格式，已有商铺负责日结，不再安装一套结算器。外部插件热加载、生产资产自动开刷、旧经济账统一和跨版本写档仍未开放。需要改变已有协议时先出迁移夹具和兼容读取策略，另走主控审查。

## 合流验收

1. 在旧调用处保留原结果作基准，记录固定输入下事件、存档与状态摘要。对候选算法做只读对照，禁止影子路径重复发货、扣血、计时或联网。关键结果不同先查输入版本和单位。
2. 单独切换一条调用链，跑对应工单验收与[原十席](ASTRA_TURN10_WORKPACKAGES.md)交叉测试。证明有生产调用、替换掉旧分支、可停用、可重入、可读旧档。无人消费的孤立库不计为合流。
3. 主控跑 `eng:health`、`eng:fleet`、`eng:contracts`、`eng:packs`、`eng:world`、`eng:quests`、`eng:quest-scripts`、`eng:atoms`、`eng:routes`、双构建及严格规范检查。建筑基线报告仍须结合严格验收和审图。后续实机补录首入、换区、读档、断线重连、两人争用、低帧补偿与完整图形证据。

### 复跑本轮两组回归

第一组覆盖所有根级测试、真实四步创角与 14 步核心旅程、串行激活、经济、调度、狩猎、事件、画廊和灯光。第二组建真网格，检查四类聚落、自由港九区、二十座聚落定位、十七族出生点与资源回收，单独排程可避免多个重型样本同时占用内存。

~~~sh
node --test --test-concurrency=3 tests/*.test.js \
  tests/wp/WP-00-05/*.test.js tests/wp/WP-01-05/world-tick-scheduler-and-height-cache.test.js \
  tests/wp/WP-05-05/*.test.js tests/wp/I7/route-c-c7-pack-consumer.test.js \
  tests/wp/L11-02/*.test.js tests/wp/L10-04/*.test.js tests/wp/I5/*.test.js \
  tests/wp/I2/*.test.js tests/wp/WP-02-08/*.test.js \
  tests/wp/W8-B7-06/apex-monster-ecology-and-part-forging.test.js \
  tests/wp/W8-B7-09/warfront-calamity-and-epic-encounters.test.js
node --test tests/wp/W8-B6-01/*.test.js
~~~

交付后实机复核用 [18 的单包链接](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md)。在浏览器网络面板确认 onlyPack 只请求目标包和共享依赖，再切完整库。分别看庭院日夜窗、水面、牧车布料和灯光页两个地标，切换后观察资源回落。进入单人存档再进房间，核对主机回执和重复帧。记录机型、分辨率、预设、版本、冷暖加载与帧时分位数。
