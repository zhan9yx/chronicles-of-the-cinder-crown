# 总控执行单 · 唯一入口路由与生产规范

## 0. Subagent 唯一入口路由与拓展反馈规范

所有开工的 subagent / 云端会话必须先读 [`CLAUDE.md`](../CLAUDE.md)，再通过下表**唯一入口**定位到目标 workflow、必读 Skill、写锁边界与验真门禁：

| 任务类型 | 目标 Workflow / 必读规范 | 允许写入范围 | 必跑验收 / 交接 |
|---|---|---|---|
| **核心引擎 / 架构重构 / 协议拓展** | [架构审计](PROJECT_ARCHITECTURE_AUDIT.md) · [Astra 会话登记](ASTRA_SESSION_REGISTRY.md) | **仅限 Astra（`01a277a9` 及其直派席位）** 维护核心 `src/**`（除 `src/dev/**`、`src/content/**`） | `eng:health`、`eng:contracts`、`tests/*.test.js`、`build` |
| **Turn 13 世界底座、剧情与审批工具** | [复审决策](TURN13_WORLD_REVIEW.md) · [18 席工单](ASTRA_TURN13_WORKPACKAGES.md) | [清单](engineering/astra_turn13_fleet.json)每席 2 模块和 1 测试，全部为新路径。主控独占既有入口 | 派发前 `eng:fleet -- --wave 13 --preflight`，收件时按席查 `--complete`、独测、双严检 |
| **展馆批注转二审** | [原话定位](review_annotations/batch_20261216_01_indexed.md) · [复验清单](review_annotations/batch_20261216_01_review.json) · Skills 00、01、05、08、09、15、16 | 主控持收件记录，持锁工厂改指定件，前端单独维护展馆标记 | 同 ID 已提交保留回看，改文重核。每件实建测量、同场实拍、独立审核分别签收 |
| **大建筑一步到位精雕（LA01 等）** | [LA01 派工单](voxel_v3/SESSION2_LARGE_BUILDING_DISPATCH.md) · [Skill 15](voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) · [Skill 18](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md) | 独占单栋独立 `.js` 模块（每席严限 **1 栋**） | `eng:architecture -- --strict` + 实拍 `review.json` |
| **常规体素精细化（W04–W13 等）** | [收官派工单](voxel_v3/SESSION2_FINAL_POLISH_DISPATCH.md) · [Skill 00](voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) · [Skill 18](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md) | 获锁的 `src/content/packs/**` 指定 ID（严守 `每席上限`） | `eng:v3-admission --strict-v3`、`eng:v3-scan`、`eng:debt` |
| **独立生物专场（30 族基础与变体）** | [Skill 17](voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md) · Skills `11–14` · `FamilyCatalog` | 原素材席移交后的指定生物包（每席 **1 只/1 变体**） | `eng:atoms --require family`、`FamilyCoverage` 同机位证据 |
| **原子构件与交互拆件专波** | [Skill 16](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) · [Skill 18](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md) | 指定家具/架具包（空架与物品解耦，仅交纯数据 `atomicSpec`） | `eng:atoms --require host/item`、`eng:fused`、争用/读档实测 |
| **阶段 A 纯短篇小说** | [短篇创作](SHORT_STORY_CRAFT_SKILL.md)和本篇需要的地方背景 | 写手只交 `docs/quest_stories/<主题>/<篇名>.md`，设定编辑另交 `.world.json` | `eng:world -- --stories` 核对词条和正文，初稿可暂不定级 |
| **独立选稿** | [选稿页](SHORT_STORY_SELECTION.md) · [录用记录](world_bible/REGISTRY_AND_SESSION3.md) | 独立编辑盲读小说后，在入选稿的旁单填写 `selection` | 摘原句说明为什么值得推荐，核对正文版本。预估体量不代表录用 |
| **阶段 B 任务改编与入包** | [任务改编 v4.1](SEED_QUEST_AUTHORING_SKILL.md) · [按行动定级](world_bible/REGISTRY_AND_SESSION3.md) | 入选稿旁单、`docs/quest_scripts/**`、`src/content/quest_packs/seed_*.js` | `eng:world`、`eng:quest-scripts`、`eng:quests`、`eng:quest-assets` |
| **整线编排与试玩** | [剧情、幕、系列与任务](world_bible/REGISTRY_AND_SESSION3.md#storyline) | Session 3 整线编辑按获批稿另交编排旁单，Astra 维护主线接入 | 校验因果和视角，同世界玩到收束，再走早退和跨幕读档。整线工具接入前只收旁单草案 |
| **通用世界观与词条注册库维护** | [设定与试读](world_bible/REGISTRY_AND_SESSION3.md) · [语言审校记录](world_bible/HYDROGEN_LORE_PROSE_AUDIT.md) | `src/content/world_registry/{00..40}`、`docs/world_bible/**` | `eng:world`、`tests/world-registry.test.js`（禁 AI 腔/生僻词） |
| **展馆前端 / 移动端画廊与批注系统** | Google 官方前端设计规范 · `src/dev/showcase/**` | `src/dev/showcase/**`、`src/dev/{assetViewerApp,worldChronicleApp}.js`、`*.html` | `tests/wp/L10-04/*.test.js`、`build:pages`、手机+桌面实拍 |

**三条强约束（强制执行）：**
1. **缺口/新分支必须反馈**：遇无匹配 workflow 或需新增/拓展分支，**立即停止并向主控反馈**，严禁硬塞或私自发明平行流程。
2. **协议与交互端口可拓展**：`AtomicSpec` 当前 20 类交互端口、`FeaturePlan`/`FeaturePorts`、`FamilyProfile`、世界设定库 5 层分类均为**可拓展基线**；若现有定义无法自然表达新玩法或新交互，提交结构化拓展提案交 **Astra** 评审扩展，禁止硬套错类。
3. **核心代码库归 Astra 维护**：非 Astra subagent 严禁改动核心引擎代码（`src/core/**`、`src/app/**`、`src/domain/**`、`src/network/**`、`src/ai/**`、`src/features/**`、`src/world/**`、`src/save/**`、`src/physics/**`、`src/contracts/**`、`src/main.js`）。

---

**Turn 11 合流基线为 `2c8f03e`。** [A–J](ASTRA_TURN10_WORKPACKAGES.md) 与 [K–V](ASTRA_TURN10B_WORKPACKAGES.md) 共 22 席、66 个独占文件均已收件。合流使用 `npm run eng:fleet -- --wave all` 检查路径，原来的空路径预检只适合派工前。主控统一提交、发版。Session 2 继续 W04–W13，Session 3 的第二批压缩包须单独收件，未进入本次本地故事统计。

## Turn 13 派发与审批边界

**基线 `a3864f9`。** 本轮四路只读复审另加一次修订稿试读。重模块在本轮同步后按 [13A–R](ASTRA_TURN13_WORKPACKAGES.md) 隔离实施，Turn 14 统一复审。已可使用[水景声明](../src/core/water/WaterLayout.js)和[剧情旁单](../src/domain/quests/storyline/StorylineSpec.js)做数据预检。新水体、火烟、参数化世界生成、建筑接缝与整线编排仍待运行时合流。

1. [原始批次](review_annotations/batch_20261216_01.json)与索引随主控基线收件，保留原文、视角、时间及原代码行。16 条批注和 9 个批外水景样本分开复验。前端负责已提交标记与保留，收件工具 P 按版本去重。派发、待复验与世界用途批准分开记录。
2. 先按批注 ID 关联原工单，复用 Session 2/4/5 的包锁和负载上限。P0 暂缓相应用途签收，P1 逐件查结构与用途。同模板命中先查旧件与在途各一件，证实共因后按 ID 合并到原席处理。可继续其他无冲突工作。不要因尚无新运行时接口就给旧包写虚假声明。
3. 主控分开验展馆样件、参数化生成、交互和实景。合流时在原验收外增加 [协议回归](../tests/turn13-contracts.test.js)、跨席实件、旧档与移区、双端主机回执和同机位连续帧。新审批工具尚未交付前用[复审表](TURN13_WORLD_REVIEW.md)人工签收。合格证据必须对应本次生成器、资产和实机。
4. 试读稿《晾盐人的工钱》已退修再送读，旧体量不沿用。创作、选稿、任务改编、跨稿编排与同世界整线试玩各自收件。未录用稿不占正式任务位置。旧系列沿用原分配和结算。

## Turn 11 接入与验收边界

| 工作包 | 主线接入 | 必须继续验证的边界 |
|---|---|---|
| K、U | [SessionFrame](../src/app/frame/SessionFrame.js) 在主循环早段推进时钟与调度，位移后一次消费任务和世界票据。[InteriorIntents](../src/app/InteriorIntents.js) 为提示和按键选同一目标，点击重新核对，先退出占位。Shift+V 避开坐骑默认键 | 保留原移动和渲染顺序，联网时本地野外与种子剧情不另行结算。实机复测输入法、重绑及触屏 |
| L、M | [SessionServices](../src/app/SessionServices.js) 让快捷档和标准档共用服务切片，保留未知字段，校验库存与端口版本。房间走 [RoomPorts](../src/network/routes/RoomPorts.js)，按成员、角色、所处区域和可见性裁决，重试只回执一次 | 客端按公开物品 ID 重建附件，端口账户不出主机，新增库存差量仅给操作者。既有普通背包与其他经济命令仍按原同步策略。离房清除历史，进入新房再验真实断线 |
| A、B、C、Q、S | [AtomicWorld](../src/app/AtomicWorld.js) 共用 InventoryService。空架配方只出固定件与端口，展示随库存增减。老柜按容器身份、容量与物品映射单次迁移，核对其他柜子的独有实例，失败时回滚并隔离 | 已声明的宿主不得走旧 API 取货。真实夹具覆盖争最后一件、取下、装备、卸下、放回、离区重载、抽屉未开和坏档。正式包尚无 host 或 item 声明 |
| D、E | 工位与采集走既有事务协调器，单指令生产一批，资源按来源事件去重。座位、休息、乘客与设施共享授权及租约，卸载、战斗和离房释放 | 配方、库存、交易成交、载具控制与可达检查由对应领域提供。柜台入口不会自动成交，缺来源不发物。选物与选配方需宿主 UI |
| G、H、I、J、N | [FamilyCatalog](../src/ai/ecology/FamilyCatalog.js) 绑定卡片和行为，选址复用地形与禁区规则。新营地只抽敌对族，旧营地沿用原身份。日常职责、野生种群和家养关系接入 [WildernessStream](../src/app/WildernessStream.js) 帧与存档，外观按精确元组选型 | 7 敌对、13 野生、10 家养。野生点位和家养名单须由世界提供。30 族行为就绪，22 族有模型参考，正式 creatureFamily 为 0，尚缺 222 个外观组合。不可据此宣称全世界已布满这些生物 |
| O、P | [LiveEncounter](../src/app/LiveEncounter.js) 对确认命中投影条件，回合与实时共用结算，展示失败不重扣生命。[SeedQuestRuntimeAdapter](../src/app/SeedQuestRuntimeAdapter.js) 以已确认的钓鱼、暗记和救鹿事实更新信号窗口，兼容旧事件，恢复失败保留待加载数据 | 条件按选配规则生效。只有接通实际生产者的事实可以成为剧情硬条件，信号本身不发奖 |
| R、V | [ThreeVisualGeometry](../src/core/geometry/ThreeVisualGeometry.js) 给世界、室内、画廊、灯光预览共用缓冲转换，保留各端材质与色域。[SceneAssets](../src/core/asset_runtime/stream/SceneAssets.js) 供任务场景与展示挂件租用原型，实例独立、末个持有者释放，旧区域晚到结果失效 | 城市同步水合仍用独立原型缓存，键包含繁荣度、LOD 和构建种子。画廊原有移动适配与控制器挂钩保留，设备帧时、触屏与四端同机位颜色仍须实测 |
| F、T | 全库几何证据与变更影响计划已接 npm，见下方命令 | 计划只定范围，几何探针只提疑点。共享依赖变化时仍跑全库 |

**接入约定。** 创建会话前提供可信的 `game.worldPorts`。普通素材只能交声明，不能从内容或联机指令注入执行函数。

- `atomic.packs / items / hasItem` 绑定可用包、物品、世界卡与资产。接入方按场景提供 `resolveLegacy / doors / clearSweep / recipe / readSource / commitSource / actorFor / authorize / choose` 等策略。客户端与主机都从本地声明解析模型。单人与房间统一从 `game.atomicWorld.request(actorId,{hostId,portId,verb,args})` 进入，房间请求等主机回执。禁止从 HUD 直接操作转账、抽屉存量或模型节点。
- `wildSites` 提供初始 `{site,roster}`，已存种群优先。用 `wildFacts / domesticActors / wildReachable / animalReachable / canCare` 输入现场事实与授权，用 `onPopulation` 消费决策。外观提供 `familyEntries` 或 `resolveFamily`，缺件由 `onFamilyGap` 留证。配套行为定义、获准模型和可取得来源分别验收。
- [库存与联机集成](../tests/atomic-world-integration.test.js) 和 [帧、生态、战斗与渲染集成](../tests/turn10b-integration.test.js) 是合流最小复现。任一阶段出错先保留失败档、配方、实例 ID 与区域版本，同一主机重放，禁止靠重置库存或删除历史回执消警。

## 谁能写哪里

| 负责人 | 单一写入范围 | 交给下一环 |
|---|---|---|
| 主控与 Astra 合流席 | 共享入口、旧服务接线、存档迁移、主线测试与发版 | 基线版本、接口、写锁、验真日志、收件状态 |
| Astra A–J、K–V | [十席表](engineering/astra_turn10_fleet.json) 与 [十二席表](engineering/astra_turn10b_fleet.json)，各两份模块及一套测试 | 只使用本批基线和自己的文件，禁止依赖两批其他席的新文件 |
| Astra 13A–R | [十八席表](engineering/astra_turn13_fleet.json) 的 54 条独占路径 | 每席只导入已同步基线及本席文件。展馆前端、内容写锁及主控集成入口独立 |
| Session 2 | 已获锁的素材文件与指定 ID。公共入口另指定一人 | 模型、纯数据声明、近远档与交互证据。禁写 AI、账户、剧情和引擎 |
| 生物专场 | 原素材席移交后的指定包，独立对话管理一族的完整交付 | 成体、形态、职阶、地域、装备与动作覆盖表，沿用 Session 2 工艺 |
| 设定编辑与氢模型 | 独占隔离分支中获批的 00/10/20/30 词条，每份文件只由一人合并 | 别名、可见线索、反例、栖地、来源与未接入项。40 层特例由编剧提案、编辑入库 |
| Session 3 | 认领的试读正文、旁单、脚本与任务文件 | 已登记事实、失败路径、可获得性、缺模请求与已核实替代品 |

所有人随工单记录 `base / owner / packId / assetId / writePaths / dependsOn / state / evidence`。按包、路径和共享生成器加锁，包含大小写与 Unicode 归一后的同名路径。一个文件有多件时串行接力，只有主控预先拆出无共享写入的独立模块才可并行。不得并发改 manifest、索引、公共模板或同一个导出文件。冻结契约和 pilot 目录始终排除。代码席和美术席分别排班。

## 素材主线与放行条件

新旧件共用 [18 构件与接入](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md)。每个合并点由主控生成一份 `eng:routes -- --json`，各席复用目录和单包预览链接，标明正式消费入口及实测状态。目录发现、世界选用、交互权限和实际获取须分别验真。

| 次序 | 任务 | 收件与下一步 |
|---|---|---|
| 在途 | [W04–W13](voxel_v3/SESSION2_FINAL_POLISH_DISPATCH.md)，保留 [LA01](voxel_v3/SESSION2_LARGE_BUILDING_DISPATCH.md) 验收记录 | 沿用原 ID、负责人和检查点。LA01 十栋按十个独立模块执行。原大单在原席内拆成连续小批，逐件验收，禁止用新扫描表覆盖在途工单 |
| 收敛 | W13 合入后，在同一快照复扫全部包，加入 WP-F 几何证据、主线实测和人工复核 | 先处理构建失败、P0 和确认的 P1。可与下阶段同件合修的明确指定唯一负责人和关闭条件，未验通过前隔离该件。单纯疑点留到对应专场。保留误报复现资料，修正检测后复跑 |
| 优先一 | **独立生物专场**，先哥布林、狼、狗，再按 [17 的三列](voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md) 推进其余 27 类 | 每类先查实模与旧档，能复用就增补。Astra 先提供生成、行为、动作选型和可测夹具。先在同一族内验完全部计划变体，再放行该族。无卡或无行为时先做无依赖工单 |
| 优先二 | **Session 2 拆件专波**，用 [16](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 先做三架、一柜、一台，再按触达量排货摊、箱柜、桌面、餐具和载具 | 有旧雕刻就提取保留，按需补背面、内腔和挂点。验证人和 NPC 争用、拿空、换货、读档与旧档迁移。并行期间不再开另一个写同包的拆件会话 |
| 优先三 | 新房、店具、公共设施和更多构件 | 单栋先交空壳和分层设计，再交室内布置、可替换货物及动态材料。按 [15](voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 一次验齐近中远、四面、夜景、净空和性能。无空位与操作图不做复制模板 |

AI 与交互开发、编辑和审图可提前并行。上述顺序约束批量生产。生物需要的最小穿戴和陈列样板可提前做，避免整条生物线等拆件波。沿用旧版的条目须保留 ID、预算版和存档身份。库存、权限、掉落、刷点、阵营和成长均归主机。建模席与剧情席只交数据。

### 每席上限

[两套排程器共用限制](../scripts/engineering/lib/production-load.mjs)。每个微批最多十个写入席，每席按最复杂一件定上限，不能混批稀释。

| 每席每批 | 可接工作 |
|---|---|
| 1 | 任一建筑或独立大模块、一只生物或一件变体、一套穿戴、家具、车船、机构、骨架、混合材质、交互拆件、P0 或其他复杂件 |
| 2 | 同包普通植被，任一带活动件就改为 1 |
| 4 | 同包简单小物，均无动态和交互、无 P0、单件近档不超过 60,000 顶点。若涉及工艺升级仍按 1 |

上限是派工约束。一个席次只做一个可验收单元，跨多个席次的族群由一名负责人统一收件。同包有锁就把余席转作只读复核、脚本验真或下一批备料。首轮生物建议 01–03 分别持哥布林、狼、狗的基础模型锁，04–06 各复核一个族的现模和动作极限，07–09 分别复核地域、阶级和装束组合，10 收同机位证据。遇同路径只留一名作者。下一微批再把空闲席移到已隔离的变体文件。不能让一人同一批雕完一族。

## 按合并点查历史，避免重复返工

下面是本地 `83bca46` 的实测，**不是云端 W13 后的任务量**。101 包共 2,663 件，双档无构建错误。按每件最高等级计，P0 有 71 件，P1 有 764 件，P2 有 635 件。150 件引擎或数据分流不派体素返修。交互探针提出 262 个疑点，与 P0/P1 重合 135 件，去重 962 件待对照。扫描器按新负载上限推演出的 85 组只反映旧快照与文件锁，不能追加 85 波。详见 [ID 基线](voxel_v3/turn10_debt_83bca46.json)。

- 交互线索可重叠。陈列 63、工位 72、储物用途 19、表面 40、餐饮组合 46、开合 14、货运 16、分屉复核 3。旧资产中能同时读到活动件和容量的有 3 件。尚无正式包声明新协议。缺声明和有名字都不能证明焊死。声明与用途无关也不能消掉原疑点。
- 实体生物候选 303 件，其中 18 件入口同时提供 `motionProfile` 和 `availableActions`。老骨架可能自带动作，需读实际句柄。不要把其余条目直接判为无动画。先做相同物种的旧件归并，再补缺失基类。

| 先复核的真实构件 | 当前证据与保留内容 | 交付验证 |
|---|---|---|
| [双剑雕花架](../src/content/packs/furnishings/hub_social_exhibits_and_life/mastercraftPart1.js#L227) | 托架、两层展品和小瓶画进同一格网。保留支撑和纹饰 | 独立取走两层物件，瓶子按是否可拿确定身份，背面完整 |
| [纹章陈列架](../src/content/packs/cultures/morningstar_harvest_tourney/mastercraftPart1.js#L659) | 柱架、底屉、陈列件共绘 | 取下后穿戴无底座，开屉不带动陈列 |
| [黑铁军械架](../src/content/packs/cultures/ironthorn_frostpass_garrison/mastercraftPart1.js#L813) | 横梁、长位、圆位和双屉共绘 | 五长位与三圆位独立，双屉不串货。实测相邻净空 |

Turn 11 本地快照的几何探针处理 2,663 件，构建错误为 0。按主结论分为拆分复核 191、双档差异 10、活动储物 3、证据不足 58、排除 470、无信号 1,931。与元数据疑点逐 ID 对照，不能相加。此次共享代码变更触发全量计划。

### 在同一干净收件树执行

将 `ACCEPTED_BASE` 设为上次已验的提交 SHA，保存影响计划与实跑结果。

~~~sh
set -eu
export GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 GIT_PAGER=cat
out=$(mktemp -d)
git rev-parse HEAD > "$out/base"
npm run --silent eng:impact -- --base "$ACCEPTED_BASE" --json > "$out/impact.json"
npm run --silent eng:fused -- --all --json > "$out/fused.json"
npm run --silent eng:v3-scan -- --all-v3 --json > "$out/scan.json"
npm run --silent eng:atoms -- --json > "$out/atoms.json"
test "$(git rev-parse HEAD)" = "$(cat "$out/base")"
npm run --silent eng:debt -- --scan "$out/scan.json" --atoms "$out/atoms.json" \
  --previous docs/voxel_v3/turn10_debt_83bca46.json --json > "$out/review.json"
npm run --silent eng:debt -- --scan "$out/scan.json" --atoms "$out/atoms.json" --snapshot > "$out/snapshot.json"
echo "$out"
~~~

后续用上次已验的 `snapshot.json` 作 `--previous`。`entered` 是新进入该级，`left` 包括降级、升级与消警，`missing` 是旧 ID 消失，三者逐项查证。`queue` 中按包和 ID 归并缺陷、信号、写集与席位上限。按 [16 的六种处理结论](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 记录证据和接手人。关单需原 ID 双档重测和目检。仅有 P2 可带同件处理，纯手工疑点由审图签收。禁止靠改名、删件、空声明、缩小尺寸或刷色消警。

执行 `eng:debt` 时追加 `--strict` 用于存量清零验收，P0、P1 或带前表比对的缺件都会返回非零。普通报告成功只表示两份清单可核对。人工疑点不会自动阻断，也不会自动获批。构建错误、筛过的报告、分流或 ID 不一致先修输入。按 packId 与资产 ID 附加 WP-F 几何证据，不从置信度直接派重画。

## 词条与剧情不等建模

**继续用氢模型，按缺口定向扩充。** 本次实测 258 张卡，首批 30 类全部绑定行为键，麻雀、驴、猪和鸭已齐。两项任务专模均已入库。新版试读仍以实际收件和校验清单为准。

1. 优先补别名、活动地点、可观察行为、反例、物产、取得事件和替代来源。沿用 `cave_spider`、`wild_boar`、`red_fox`、`brook_fish`、`hound` 等既有卡。新增族群先由 Astra 登记定义，编辑核对 species 键与卡片，再跑世界与行为门禁。避免为颜色、地名或职阶另造物种。
2. Session 3 同步已审设定后，写手按[创作页](SHORT_STORY_CRAFT_SKILL.md)写一篇有完整结局的小说，设定编辑另交词条。独立编辑先读正文，按[选稿页](SHORT_STORY_SELECTION.md)决定是否录用。任务作者只处理录用稿，按[代表路线](world_bible/REGISTRY_AND_SESSION3.md)统计有后果的抉择、挑战和前后影响，字数仅反映阅读量。旧批次收件时逐篇复核，移除缺少行动依据的旧标签即可保留试读。
3. 每个必经条件要能追到已接入的生产者和结果。登记掉落不等于已能拾取，模型有门也不等于可开。未验证的拿取、驯服、掉落或机关只作观察或有替代的支线。真需专模才提任务资产请求，附真实替代品。由编辑审过新增走向，再按获批的改编稿原句入包。以 `eng:world`、`eng:quest-scripts`、`eng:quests` 与请求清单交叉验收。

## 过夜监看与交接

按在跑批次选 `--wave 10`、`--wave 10b` 或 `--wave 13`。只在三批同时运行时用 `--wave all` 监看。各席在工作树外的同一个收件目录提供各自的状态文件，Turn 13 为 `WP-13A.json` 至 `WP-13R.json`。只为同时在跑的外部会话附加 `--include`。主控可为各云端会话和编辑另写 `Session2.json`、`Session3.json`、`Registry.json`，仅记录真实收到的证据。文件先写临时名再原子替换，样例时间要替换为实际进展时刻。

~~~json
{"state":"working","progressAtMs":1797379200000,"evidence":"已验上屉存取与读档，下屉隔离测试中"}
~~~

~~~sh
npm run --silent eng:fleet -- --wave 13 --pulses "$PULSE_DIR" --include Session2,Session3,Registry --minutes 20
~~~

此命令做一次快照，接到主控现有 watchdog 后每五分钟轮询。`working` 只有新增测试、可审差异、实拍或收件才刷新，20 分钟无进展、缺件、非法或 `blocked` 返回 2。`review` 待主控验收，`accepted` 仅由主控写。先核日志和版本，保留未收差异，释放已确认移交的锁，派无冲突任务。确认旧席停止写入后才可以同基线替换。禁止重复并发写同一路径、自动清树、跳过失败或以推送成功作开工条件。监看工具不启动会话、不发消息、不提交。

W03、06、09、12、13 交累计 ZIP，LA01 另留独立检查点，依[原导出规则](voxel_v3/SESSION2_LARGE_BUILDING_DISPATCH.md)校验归档。新专场每三批及末批交一次。归档列基线、变更清单、未跟踪新文件、删除记录、测试、截图和未结项。收件锁定后继续无冲突任务，无需等待发布。

## 合流门禁

- 每席只跑其写集、独占测试和两项严格检查。主控复核首批样板、空满、远近、跨区、争用、存读和回放，再按 [A–J 原接口](ASTRA_TURN10_WORKPACKAGES.md) 和 [K–V 交叉验收](ASTRA_TURN10B_WORKPACKAGES.md) 接入。旧档未迁移前保留旧路径，不许双记账。
- 单件跑 `eng:v3-admission -- --entry ID --strict-v3`、`eng:v3-scan -- --entry ID --json`。新交互或生物件另跑 `eng:atoms -- --entry ID --require host`，物品用 `item`，生物用 `family`。大建筑还需 `eng:architecture -- --strict` 与 `--review captures`。普通基线模式不能代替严检。
- 合并点跑 `eng:health`、`eng:fleet -- --wave all`、`eng:routes`、`eng:contracts`、`eng:packs`、`eng:world`、`eng:quest-scripts`、`eng:quests`、`eng:atoms`，更新任务资产请求报告，检查变更。全体改动和新增代码跑 Copy/IP、Astra `--strict`。运行 `node --test tests/*.test.js` 与经济、库存、联机和新增集成套件，`npm run build`、`npm run build:pages`、`git diff --check`。发版前另验实机帧时与完整同屏。禁止把本地测试当成已发布记录。

### Turn 11 本地验真记录

- 根目录 `node --test --test-concurrency=3 tests/*.test.js` 通过 724/724，无跳过。两套新增集成测试占 15 项。关键 WP 组合通过 117/126，另外 W8-B6-01 的四项真实资产水合回归通过 4/4。L10-04 的五项画廊回归已计入组合。
- 9 项网络测试都在监听 `127.0.0.1` 时收到 `EPERM`。用临时内存传输保留原协议与断言复跑其中 8 项，8/8 通过。该结果只作诊断，真实 WebSocket、四进程断线重连和丢包收敛仍是发布前置复验项。在可监听回环地址的收件机执行下列命令，保留完整日志。
- `eng:contracts` 26/26，`eng:packs` 101 包、2,663 件，`eng:quests` 12 包、49 个创作任务与 12 个组合任务。世界卡、脚本、专模、原子协议、路由、健康度与两批写集检查通过。未解析导入与静态环均为 0，含动态导入的环仍有 2 组。38 份改动或新增的 JS/MJS 双严检无错误或警告。两种构建通过，Vite 仍提示部分压缩后分块超过 1,200 kB。尚未实测移动端画面、长时帧耗与显存回收曲线。

~~~sh
node --test tests/wp/W8-B6-05/*.test.js tests/wp/W8-B7-03/*.test.js \
  tests/wp/W8-B7-09/four-client-dual-realm-hunting-deepwell-e2e.test.js \
  tests/wp/WP-05-08/*.test.js
~~~
