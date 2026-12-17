# Turn 22 底层世界模型与核心引擎收口

基线 `main@4d77ddb6`，2026-12-17。先读 [总控 §0](PRODUCTION_WORKFLOW.md)、[Turn 21 二审](PRODUCTION_WORKFLOW.md#turn-21-review) 和 [逐席授权](engineering/astra_turn22_fleet.json)。字母均指 WP-22 后缀。下文区分现有行为、宿主实测和待实现的裁决。本轮规划只写三份文档，未启动实现席或派发素材。

## 1. 签收范围与优先级

**签收 Turn 21 引擎、86 键词典、49 族矩阵和制作接口。** 复核范围为 AG 后八个回修及其生产调用，实测数字见总控。存量动作缺件、未启包模型、整机发行分别验收。保留成长默认关、`expansionPackApproved:false` 和禁用包。成功跨族冠名仍限隔离测试目录。宿主动作盘点为静态检查，337 件中 0 件做了本次动态探针。不得把 319 个静态通过项写成姿态合格。

| Checklist §一 | 本轮要交出的结果 | 不在本轮签字的部分 |
|---|---|---|
| #1、12、18 | 保持世界种子、冻结协议、植物协商与目录身份，旧档省略新字段 | 不回填生成池，不新开网络能力 |
| #2、6、15 | 修点绘色、农场装载，验端口和物品去重 | 拆件、美术、拍卖行楼层和钟闸回素材线 |
| #3、4、5 | A8 两套既有 CX 三档与门缝证据、Skill 19，A3 机构角度 | 缺独立审查不得进池，未决定新城市方案 |
| #7、14 | AC2 绑定、支撑和证明读取，宿主另收存量返工 | 全 38 件双档重审前不启包 |
| #8、9、10、11、17 | A9 首批八包，A14 仅面部，A15 修 Worker 产物、保守分流与成本分账 | 联机实玩、材质与外观偏好、硬件指标和其余 91 项 |
| #13、16、19 | A12 同区战线批次，A13 餐效单一来源，A17 收成方向 | 大世界持久化总改造、跨房长时模拟与全局演化 |

[07 核查](architecture_research/07_checklist_section1_remaining_gaps.md) 的旧行号不直接派工。A1 已是 `FishingAndCookingSystem.js:23113` 字面量导入。A2 在 `SpecialMaterialChannels.js:243`，A4 有 `OralSculpt.js:452–477` 反向记录，A5 在 `LivingNpcEngine.js:355–364,666` 识别包装，A6 在 `PackAssetRuntime.js:133` 先验材质，A7 在 `phase2Wire` 的覆写实例路径。保留回归。素材里的反向调用和农场旧加载器是另有归属的问题。

### 1.1 云端交接

冻结依据为宿主 `scratch/t21_runs/` 的 `baseline_337_snapshot.json`（SHA-256 `8a6f5ff349ef9ac21b4b8d3dd8967e473a73d1d21d3c676f0367ee154ad743c1`）和 `creature_actions_inventory_337.json`。复核 `ids`、`entryIds` 与最终目录，337 个唯一 ID，盘点无集外项。按 `packId + entryId` 追到最终覆写。下列清单用于核账，实际发单需宿主从真实目录核定每对 ID 及写锁。优先修两件阻塞 atoms 的必备槽。不得向词典补假并集或让检验器跳过必备动作。

| 队列 | 核准对象及验收 |
|---|---|
| 必备槽 2 | `cfam_skeleton_crypt_warden` 补实际 `attack_charge`，`cfam_slime_mire_gel` 补实际 `graze`。描述、五槽、双档实播与族群声明匹配 |
| 克隆 3 | `c2_fauna_thicket_hedgehog`、`c5_fau_thicket_hedgehog`、`c5_fau_cliff_mountain_goat`。各自绑定克隆关节，两只异相、源姿态不变，保留 curl 或 headbutt 的证据 |
| 反向口腔 13 | 盘点中 `reversed_oral_call` 的 13 个唯一 ID，26 处。先校正上下放样和剖面，再测铰链、腔体和双档张口。不得只消除告警 |
| 标定 8 | 按 `deprecated_joint_limits` 取精确 8 件，与 18 件无交集。迁至 `limits`，保留原轴、弯向和可达域。另 81 个 `missing_motion_fit` 警告须逐件查运行期，不能相加当返工量 |
| 新件 35 | 采用本次最新数量，独立宿主清单，不从 337 取差、不沿用历史 52、不推断少掉的 17 件。缺真实 ID 或身份不清的单件留闸。新件与存量可分别派工 |

放行的是核查、制作与返工。逐波输入真实 ID、版本、体态、日常两段、刺激反应、链与局部轴、接触、可分离装备、退路、双档和至多两处招牌覆盖。整队列与分波均验精确集合相等。按 AGENTS §1 做云端离线多角度识图、自修复验和单包交付，本地只做确定性验签、`--assigned FILE --probe` 与门禁。不得碰核心、批注、聚合入口或本轮写锁。素材更新后先用独立坏夹具保留拒绝路径，再在单独入库锁更新真实缺件快照，特别是 `tests/turn21-expansion-admission.test.js:823`。宿主锁定基线期间不得边改目录边做对比。

### 1.2 返工与迁移核对表

按冻结报告的 `findings[].code` 与最终 `packId` 分组。26 个不同的 `entryId`，同一口腔的两处反向调用合并为一个返工对象。此表不含新件、未启包模型或仅缺静态标定的条目。

| 类型 | packId | entryId |
|---|---|---|
| 必备槽 | `pack_fauna_creature_families_core` | `cfam_skeleton_crypt_warden`、`cfam_slime_mire_gel` |
| 克隆 | `pack_c2_fauna_natural_wildlife` | `c2_fauna_thicket_hedgehog`、`c5_fau_cliff_mountain_goat`、`c5_fau_thicket_hedgehog` |
| 口腔 | `pack_c11_mh_ecosystem_mid_tier_beasts` | `c11_mhb_mon_rimeplate_boulder_armadillo`、`c11_mhb_mon_snowpeak_hooktalon_vulture`、`c11_mhb_mon_twintail_gale_weasel`、`c11_mhb_mon_windblade_horned_drake` |
| 口腔 | `pack_c2_pets_companions` | `c2_pet_calico_mouser_cat`、`c5_pet_hearth_ginger_cat` |
| 口腔 | `pack_c4_culture_copperanvil_deepforge_railworks` | `c4_ca_mon_steam_slag_furnace_golem` |
| 口腔 | `pack_c7_seasonal_crops_orchards_fish` | `c7_life_cavern_glass_shrimp`、`c7_life_reedbed_grass_shrimp` |
| 口腔 | `pack_c8_ranch_livestock_pets_and_coops` | `c8_rnch_snow_white_longtail_ferret` |
| 口腔 | `pack_c9_rare_color_morph_companions` | `c9_pet_goldstripe_dune_camel`、`c9_pet_mapleleaf_tail_squirrel`、`c9_pet_snowfluff_lop_rabbit` |
| 限位 | `pack_c2_pets_companions` | `c2_pet_orange_tabby_hearth_cat`、`c5_pet_courtyard_yellow_hound` |
| 限位 | `pack_c6_wow_mounts_caravans_companions` | `c6_mnt_antlered_stag_mount`、`c6_mnt_ironhorn_battle_ram`、`c6_mnt_sand_runner_lizard`、`c6_mnt_verdant_gel_familiar` |
| 限位 | `pack_c8_ranch_livestock_pets_and_coops` | `c8_rnch_gentle_fleece_alpaca`、`c8_rnch_holstein_dairy_cow` |

## 2. AC2 核心裁决与实际拒绝

### 2.1 原型、动作与素材边界（A、AG）

`VoxelV3RigKernel.js:12–16,219–265,338` 的 profile 决定骨数下限、节奏和第五槽。`CreatureMotionDNA.js:8–25` 已有 serpentine 和 floating_ethereal 两套步态参数，缺的是对应的 rig 注册与动作采样。`FamilyVisuals.js:788–791` 核对两者与族谱。`v3-measure.mjs:26–64` 还查树、父子、接缝、每槽两相与同刻 idle 的差异。不得只补字符串、下调旧骨数或删除失配拒绝。

| 核心 rig → 运动类型 | 约定及云端回修 |
|---|---|
| `serpentine_aquatic → aquatic` | 保留 7 骨下限、swim 和全部旧鱼类。不得重定向这个别名 |
| 新 `serpentine → serpentine` | 最少 7 个有效树节点含 root，要求连续轴链及实动末端。第五槽用已有基础键 `special`，节拍 3，分段收紧再展放，与普通攻击分离。`coil` 仍为有链才可用的习性叠层。`man_eating_plant` 两档造型的 base/elite 都迁移。`ExpansionFamilies.js:840` 的 rooted 永远禁止位移，walk/run 为原位警戒节奏，不授游泳、移动或技能 |
| 新 `floating_ethereal → floating_ethereal` | 至少 root、浮核、一个独立从属活动节点，节拍 4，第五槽 `special` 做核与附体反相蓄放。禁止把旧包装 `pulse` 扩成任意许可。`slime_elemental` 及已验 pulse 保留。冰 elite 复测第五槽，火、冰和幽灵 base 用真实浮核重绑。不得把 11 骨双足改个标签即算合格 |
| `avian` 或 `winged_drake → avian_winged` | harpy base 按实翼使用已有 avian，复验双翼、折叠、飞行和挂装，不能通过改族谱接受 biped。未验证的飞行能力仍不提供 |

新 profile 在原句柄和 `bindMotion` 共用采样，root 恒定、单帧单提交、动作不耗世界 RNG。`special` 在五槽路径须可直接解析及预览，禁止自递归、占用另一能力或向 86 键增发同义键。缺活动骨、非有限值、空第五槽、同 idle、假骨、越限均拒收。保留 `FamilyVisuals` 严格比对，生产不可因识别新 profile 自动启包。

### 2.2 挂点、附肢与证明（B、N、O）

- `FamilyVisuals.js:519–560` 将数组索引当挂点名。**实时挂点仅接受 Map 或普通字典的稳定 socketId 到本次挂载树内非根 Object3D 的映射**。同名冲突、过期克隆、外树节点、坏变换不可占位，不按位置猜骨。真游离节点才报 `detached_socket`。数组、描述对象或坏容器报告 `invalid_live_sockets`，不算实时证据，不得为其生成数字 ID。独立的合法 `entry.creatureMeta.sockets` 或已编译绑定仍可按唯一父骨和有效局部变换生成挂点。冲突的同名项关闭，未满足装备不得发能力。十件 elite 必须移除数组赋值，兼容诊断不能豁免入库。
- B 定义 `readSocketBindings(handle, root)` 的只读结果 `{live, gaps}`，N 用于挂装和驱动。没有场景根时只保留声明，不能声称装备已连接。仅绑定或身份变化时编译，原 Map 原地换节点也应失效。复用已有资源释放和快照比较，不逐帧扫描树。
- `BodyBindings.js:2558` 的 `appendages` 是集合，纳入复合语义，但不假设恰好左右两条。当前驱动局部跳过父链检查，词典 `readChainList:695` 和预览仍可能作单链。B 输出 `appendageChains`，按真实父子关系拆成有序、互不重叠的路径，独立触角允许单节点。保留已有扁平能力列表。以 `resolveAppendages(binding)` 共用校验，要求实体骨、覆盖相等、无环、无重骨、无缺父，非编译自报数组仍走严格线性校验。N、O 在驱动、预览及 CLI 传同一验证结果，词典保留 `signal/dig/weave` 能力和断肢拒绝。不得仅跳过键或写死 true。
- O2 现有修复接受为本次兼容证据。`phase2Wire.js:1336–1383` 的 WeakMap 负责证明，预览读取全局符号会受先占、模块重载和多个注册表影响，锁属性不证明来源。Turn 22 O 删除全局安装和读取，保留原导出，按 `audit-project.mjs:18–32` 允许的 `src/content/packs/index.js` 具名转发，MotionPreview 与诊断读同一来源。不得给核心层写入登记权。换 animate、丢失或换已登记身份、复制、原型借用、未登记、伪造同名全局和显式撤销均不得出证。验证新鲜深冻结副本、无额外包导入和静态环。原测试的锁属性断言改验无全局依赖及污染隔离。

### 2.3 落脚（C、P）

`ContactSolve.js:121–127` 对非零静息叉积直接取符号，限位只在端点恰为零时纠偏。猪头人左膝 `rest=-0.006137` 与下限 `-0.18` 暴露误选，`HabitPose.js:1602` 的 0.14 rad 侧倾还抬高右髋。先在原局部轴与限位内评估可行弯向，已可达的旧解不变。需要时比较两侧候选的最坏支撑残差、相对原弯向偏差和固定决胜序，保持分帧稳定，不按物种写例外。P 将受载骨盆的过量侧倾移至上躯或限幅，保留可见的惊跳。按进入、保持和退出相位回测原 42.81/10.75 mm 失败点，测真实足垫，目标每足 ≤1 mm。禁止松容差、移动 root、改脚目标或跳过锁躯干条件。任何不可达解保留明确回退。蛙 hop 回归两件五相。peck 目标 `[0,0.09,0.145]` 超刚性半径约 4.58 mm，应拒绝并加可达对照，不放宽到 3 cm。

**启包另审。** 宿主原始 `wp21ac_probe_summary.json` 38 行中 29 行有缺陷。除上述六件 locomotor 失配和挂点外，按原 ID 逐一返修 20 件口腔、9 件绑定缝、6 件姿态或远档、3 件折翼、2 件超 36 draw call、4 件假父骨和无颌咬击，分桶重叠。素材只按 AC2 落地接口重雕，先复测一个植株和一个浮核。AG 维护失败身份与可复现坏夹具，宿主串行重走 38 件、460 个组合 × 2 档、真实挂装及释放。全部消缺、独立审批、旧 337 差集和世界协商均通过后另开启包锁。当前 `manifest.json` 与 `expansionPackApproved` 均不得翻开。

## 3. 体素、机构与加载

### 3.1 点绘与机构（D、E、X）

- `VoxelCraftKernel.js:135,179–186,205–212,246–254`。本席用 2³ 小格实测，`paint('metal',0x654321)(0,0,0)` 应得 `0x734c26`，直接 set 得 `0xb8afa0`。宿主 `phase45_intake_reports/verify_wired_phase45.json` 的 21 文件共计 486000 次函数传参。**统一支持同步 `set(x,y,z,colorFn,matKey)`**，四舍五入并通过边界检查后，按实际格坐标求值一次。只收原有有限数、有效十六进制色串或三分量有限 RGB，函数返回坏值、嵌套函数、异步值或抛错均在改材质表和单元前失败。常量快路、box 与 ellipsoid 原采样次数及扩展参数不变，不改全局 `packColorHex` 回退。复测颜色、占据率、AO 分面、预算与双档一致性。21 件走宿主专项，超限逐件退回，不重写原素材。
- A3。`KineticAndWaterDriver.js:62,231–239` 无条件用相位加角速度乘时间。按 Rollup AST 遍历包内 JS 的对象字面量，415 处显式 rotate，159 处跨 77 文件同时写 amplitude，其中 38 处幅值 ≥π。是源码数，含重复声明。`PackAssetRuntime.js:82` 之外，`assetViewerApp.js:1162`、`lightingPreviewApp.js:970`、`materialLabApp.js:1252`、`InteriorFurnishingAndFurnitureInteraction.js:1101` 各有实例。保留每个场景独立的所有权和时钟，只在共同驱动入口规范化一次。不要改单独预览器的转速或共享有状态实例。
- 新制连续旋转用 `rotate` 且省略幅度，限幅用 `oscillate`。兼容旧非风驱 rotate 时，未写幅度或正幅度 ≥π 保持 `phase + speed*t`，后者记录整周兼容告警。显式 `0 ≤ amplitude < π` 走 `amplitude*sin(phase+speed*t)`，零即锁定。负幅度、非法周期及非有限值拒绝，旧负速度保留。仅当缺 speed 时将正 `periodSec` 换算为 `2π/periodSec`，两者都有以 speed 为准并报告冲突。禁按名称推断。按真实清单复核临界值和 38 处兼容项，发现需往复的大角度则单独回派改显式模式。风、齿轮比、钟、受控平移/旋转及宿主扫掠语义不变。保留 `SurfaceSpec.js` 的旧键提示。验 dt 分割、降频、相位、父级变换和释放。
- 农场 `src/content/packs/buildings_rural/farmlands_pastures_and_fences/index.js:489–504` 在 load 为每条先建模再读 `userData.voxelStats.distinctColors`，宿主记录 64 次和一次异常。改用最终条目惰性实例，保留消费方需要的 id、类别、实例和已核实的统计字段，缺统计用离线测量，禁止用零伪造。测试覆写和原入口、半途失败、手动释放、回调注销、重复释放。拒绝只补可选链或吞掉异常。

### 3.2 CX 三档（K、T–W、AH）

22 个 `cx_*.js` 都事后写 `voxelSizeMeters`，只有 11 个提供 `inspectGrid`。构造实测请求 0.4 得 0.25，`KinematicCapsule.js` 的 maxStepUp 为 0.30。**保留内核上限和胶囊，改原型。** 近中远分别 0.10、0.20、0.25 m，按模块 sizeM 精确整除。21 件远档为 32×16×32，`cx_palace_precinct_wall` 为 32×16×16。远档重新对齐格边、门洞净空、踏步、地坪和楼梯转角，禁止只改常数、事后覆写、复用近档或将 0.4 m 当作可走碰撞。每档在最终雕刻后、构网前一次 `options.inspectGrid(g,'root')`。同模块跨档门向、连通分量、地址和锚点语义一致。无障碍房间保留真实单通道可批处理的结构，用色板表达细节，不抹平审核事实。

K 在现有 `check-complex-plans.mjs --prototypes` 之外加显式 `--build` 和可选 `--plan ID --module ID`。过滤须精确，空选、错选和选定范围内任何实测项 failed/unverified 非零。原命令继续只看元数据。用 `PrototypeLibrary.buildModule/measureAddress` 逐档实证，输出 22 件逐项的尺寸、预算、连通、通道、实际失败和释放结果。单模块命令只判选中模块三档，未跑的整址与独立审查必须另列未验，不能据此准入。T–W 每席用自己模块做小样，宿主串行验 66 次及两套总图的真实邻接。`PrototypeLibrary.js:870–908,997–1043,1149` 的拒绝保留。`tests/turn20-complex-library.test.js:322–342,395–424,529–564` 现在断言真实坏档，AH 要先将坏例独立固化，再验实件的修正结果，缺证不得把红项改成允许列表。

`ComplexWorld.js:132,230,262` 只借经复核配置，`UnifiedWorldRuntime.js:43` 已能异步准备。默认 `worldPorts.complexes` 继续空。仅显式传入绑定世界、siteId、版本、摘要、独立审查、实测地形及可见性/扫掠修订号的两套试点，先准备后原子挂载。换代或失败释放候选并保留旧站点，旧档不能自授准入。拒绝自审、过期、缺测、伪造布尔和跨域门。无独立实地证据时只签模块，禁签正式生成池或跨端同步。

### 3.3 A9 导入期构网（J、X、Y、Z、AA–AF）

本席在新 Node 进程串行 `packSources() → readDescriptor`，用小格样本替代真实 `meshWithBakedAO` 返回并数入口栈，屏蔽普通格写入，两处依赖连通校验的包保留格写入。没有调用 `pack.load`、逐件 `buildVisual` 或全量体素门禁。104 个描述符、2697 条、0 导入错误，**29 包 / 42 个首个包内调用文件 / 697 次请求**，含 24 个常规源 669 次、8 个 mastercraftPart 源 18 次和 10 个 la01 源 10 次。此法只数调用，样本网格不能作几何、颜色、耗时或预算证据。宿主改前改后用原实现、相同清单顺序和冷模块缓存复量，跨包首次命中按调用栈归因。

| 席 | `src/content/packs/` 下首批目录 | 首个触发点 | 基线 |
|---|---|---|---:|
| Y | weapons_tools/mh_mid_tier_forged_arsenal | index.js:134–136 编译与网格 | 64 |
| Z | labyrinth_structures/deepwell_secret_floors_and_bosses | index.js:247 精确边界 | 52 |
| AA | quests_factions/living_world_story_props_and_clues | storyPropVoxelEngine.js:617 两组线索 | 36 |
| AB | relics_artifacts/music_arts_and_collectibles | index.js:174 | 36 |
| AC | weapons_tools/mh_monster_forged_gear | index.js:62 | 32 |
| AD | furnishings/hub_social_exhibits_and_life | index.js:189 | 32 |
| AE | relics_artifacts/artisan_crafts_music_and_alchemy | index.js:187 | 32 |
| AF | buildings_civic/guild_and_frontier_halls | index.js:473 布局 | 24 |

首批共 308 次，按当前基线目标为 0，剩余 ≤389 次、≤21 包。J 提供 `check-pack-imports.mjs --pack ID`，只读输出该包导入、注册、load 独立计数和栈，显式 `--measure` 才采双档。迁移验收时默认命令发现任何导入、注册或 load 构网、缺项、选错包、摘要过期或计数不全都须非零退出，不能用空选择通过。夹具覆盖间接 map、覆写、预热误报、异常恢复、缺项与重复。不靠 Vite 树摇、Proxy 或首次读取 getter 延后同一批构网。Y/Z 为武器和建筑首批，先核对两种元数据证明才推广六包。

每席先从本包前版工厂定向提取真实测量，保存同目录 `descriptorMetrics.json`。结构为 `{version:1,packId,rows:[{id,inputDigest,metrics}]}`，稳定按 ID 排序，摘要覆盖原始规格、相关雕刻实现和测量算法版本，排除产物与自引用。`metrics` 按各厂所需裁剪为不可变纯数据，保留真实 bounds、碰撞、锚点、布局、预算和所有既有公共字段。测量针对原工厂，另验最终覆写，禁止拿覆写几何替代旧实体。运行时按精确 ID 取值，缺项拒绝，离线查变更和漂移。可解析推导的字段直接算。实建一次只触发目标，保留 scope 和实例身份，失败不留半缓存。无昂贵体素编译、无导入期全表预建、无借用上面探针的样本数据。禁改素材造型。

Turn 23 余包按目录末段列账。`flora` 28、`monsters` 14、`wardrobe` 35、`quests_factions` 6、`commonwealth_copperanvil` 13、`neutral_mistfen_apothecary_coven` 12、`greyharbor_shipyard_admiralty` 12、`astral_order_scriptorium_sanctuary` 12、`pelagic_coral_sanctuary_regatta` 12、`random_encounters_and_copy_audit` 16、`legacy_wardrobe_zone_meta` 20、`seasonal_crops_orchards_fish` 54、`deepwell_biomes_and_living_npcs` 1、`guild_commissions_and_chronicles` 12、`rare_encounter_clue_sites` 4、`signature_relics_and_garments` 32、`world_event_and_estate_blueprints` 10、`temperate_and_birch_forests` 36、`underdark_fungi_and_crystals` 8、`artisan_workshops_and_machines` 4、`mh_ecosystem_mid_tier_beasts` 48。仅记录引擎装载债，不解冻任何素材类别。

## 4. 共享世界事实与旧档

### 4.1 A12 战线归属（H、Q、AI、AK）

`WarfrontAndCalamityDirector.js:520–579` 自增私有版本并造 `op_wf_*`。`:891–965` 先改贡献，再另开升阶提交。`main.js:4738` 仅传世界与奖励目录，`:5440` 查询的是保护策略。没有发现生产中调用三个战线变更方法的上游。`RegionDeltaStore.js:386–409` 字符串默认 domain 0，但旧战线默认 1。`RegionSubjectKey.js:512` 限制旗标载荷。直接把旧 patch 塞给共享存储会破坏分区、旗标语义和原子性。

1. H 在现有存储上做窄适配 `createWarfrontRegionPort({store,worldId,domainId,floorId})`，只借用。`read(regionId)` 用完整 RegionKey 和 `getRegionSnapshot`，不得为了试读或准备而 ensure。`prepare({regionId,expectedRevision,expectedBaseHash,epoch,operations})` 比对世界与 epoch 后用原 `prepareOperations`，首次空分区按 store 的 0 版语义，缺基准不得假造哈希。同步返回原 `commit/cancel` 或明确拒绝。存储拥有修订号、序号、时间、哈希、压缩与订阅，不能为战线重置其他生产者的历史。
2. Q 将开局、推进、贡献和达标自动推进先算成不可变草稿，同区一次提交。使用已有枚举，阶段旗标按阶段拆成旧 false、新 true 的 `{value:boolean}`，合法放置、移除与繁荣变化分列。仅在真实库存改变时发库存事实，奖励请求不等于发奖。个人凭据、日志、隐秘目标不得写公开 payload。需要受限差量时用已有参与者字段，验非参与者补帧脱敏。禁止放宽 `RegionSubjectKey` 或冻结契约。
3. 以 `worldId,regionKey,campaignId,commandId` 加规范输入摘要幂等。相同重放返回同一次结果并标记 replay，不二次发物。异载冲突、过期、重入、禁区、访客、坏身份、存储拒绝或异常均零推进。提交前完成所有可失败的派生，成功后仅交换已备状态和发布，不在提交后再调用第二个可失败的写接口。跨档奖励沿用既有 claimKey。共享模式 `deltaPatches` 只列真实批次。原独立构造兼容既有测试，禁止生产缺共享端口时回落私有计数器。
4. AI 在 `SessionServices` 注册可选 `extensions.tier0Services.warfront` 及原别名。只存版本、世界、战役摘要、阶段、有限贡献去重水位及私有日志、涉及区域的校验锚点。无增量省略，未知版本、重复、跨世界、访问器、冲突双形拒绝。`prepare → apply/rollback/abort` 与 W2S 协作。共享存储可证明同一锚点或连续后继才接续写入。冷装载无区域证据时保留待恢复片并停写，不能重播贡献重发奖励或重造空区。旧私有历史只能经可验证连续映射迁移，无法对账则只读报告。禁止把这项写成全世界区域存档已闭环。
5. AK 在 Tier0 创建时注入现有 store，按明确世界、域、层和会话绑定。新增可选 `worldPorts.warfront` 仅从可信本地权威适配器接 `subscribe(dispatch)`，返回同步退订函数，拒绝任意客户端 payload。正常生产构造要读实际战役快照进 `getWave8RuntimeSummary`，事件回放从订阅到共享补帧。未配置不自动发动战争，不开放新网络命令。在线若无法证明同一版本流，禁写并报告。换世界和退出撤回旧闭包。

### 4.2 A13 餐效（I、R、AK）

实际协调器是 `src/extensions/life/DiningSessionCoordinator.js:964,1001,1408`。`FishingAndCookingSystem.js:17589,20172,20666,20774` 同时持有 buff 和消费回执。`main.js:8711,8763,12098,22442,24877` 仍写角色镜像、按配方兜底并在旅行时重读。`WorldSystemBinding.js:795` 单机无温度标签即返回 null，过期的新效果可能落回旧状态。`ThermalStatus.js` 仍被 MealEffects、烹饪、摆盘、预览与 ThermalVisual 消费，**保留温度函数，删除重复决定效果的路径**。

- I 提供纯 `projectMealEffects({receipt,activeMealBuff,status,gameSec,authority,legacy})`，区分已提交、明确无效/到期和已确认无回执的旧本地档。输出只读 `{source,combat,travel,hud}`，无旅行加成为 false。直接战斗效果只能从已扣账的餐效数据读取，温度取同帧有效状态。无凭据、预览、重放不发新效果，旧档不合成消费记录。保留战斗次数、长休、同伴、技能与餐具语义。
- R 用原 UID、实例或无实例堆精确匹配。无库存服务只允许明确独立旧容器里实际存在、可扣的一份，缺服务不得进入生产免费配方路径。单份、分食、三道宴都在原事务内扣账，复用 `ServingTransfer` 和 `servingFact`，不双投，不新增 XP 通知。`getMealProjection` 同步借读，存档保留旧字段可读，旧资格来自加载证据，坏回执不能降级。
- AK 删除由配方重造 buff 和第二套温度判定。将新成员加入、餐后、战后、休息、过期与读档同步收敛到同一投影，清除已失效的暴击加成。保留公会等级、额外技能、队伍与 HUD 的旧接口和有效战斗数学。旧营养平衡、无关 RNG 与全局 V10 规则重写延后。

### 4.3 A17 方向（L、AK）

`AtomicWorld.js:332–380` 同向生成操作和收益，`WorldConsequences.js:1203–1237` 要求已归属收益指向 actor，`WorldSystemBinding.js:734–740` 因而临时翻向。L 在生产者按事件类型一次规范化。操作 actor → port，`world.yield_collected` 为 port → actor，植物 `resource.gathered` 沿用 site → actor，自然事件可无主。收方核对同世界、有效 actor 和 host/port，错向拒绝。保留系统和命令两入口，PlantWorld 独占其收成。`deliver` 的多行稳定派生 ID 与 credited 标记保留，重放或部分重试不二次入库。AK 删除接线翻转，旧档仅在可识别的旧输入边界迁移，不能重写已结算摘要。

## 5. A14 与 A15

**面部只接确定的 17 项（M、S）。** 导入期按 `WorldAssetPolicy` 重算共 150。`PreviewCapabilities.js:82–117,368` 有 42 个实时天气类、108 个隐藏项。`WeatherPreview.js:3,108` 已间接消费 Route C。`RouteCPackAdapter.js:632–666` 仍可能兜底 human。M 做共享 `createExpressionBinding`，惰性准备、严格匹配 entry、race 和面部形态，禁止错族兜底。借用已载 pack，复用 `loadAndApplyRaceFacialExpressions`、`FacialExpressionRig.attachToHead/setExpression/update/dispose`。返回 `{setExpression,update,dispose}`，装载有代际，帧内同步，失配或过期释放候选。S 经 `assetViewerApp.js:2972–2997` 在选中后加载，目录筛选阶段无模型。`PlayerPerspective.js:19,72–108` 在明确 `worldPorts.avatarExpressions === true` 时绑定 `avatar.bones.head`，依可见角色的真实动作、对话或伤势驱动，第一人称不穿脸，不遮挡原眼部，不改碰撞体。实测同一 rig 至少两种可区分姿态及恢复。齐备后目标 59 实时、91 隐藏，天气仍只认原 42。故事 72、政体 9、布局 5、衣柜 4、海遇 1 保留各自系统，禁止用静图冒充实时预览。

**Worker（F、G、AJ、AK）。** 本席直读 `dist/assets/VoxelChunkWorker-BvsZGwu8.js:21–26`，仍是源码三条相对引用。`ChunkWorkerPool.js:132,280,328` 把 URL 当普通资源，构造器间接调用。`VoxelChunkWorker → MicroVoxelDioramaBuilder → ChunkWorkerPool` 存在回引路径。在 worker 依赖图外设 Web 工厂 `createWebChunkWorker`，使用 Vite 可识别的字面量 `new Worker(new URL(..., import.meta.url), {type:'module'})`。AK 由 `directorWorldOptions` 在显式启用的浏览器路径注入，保留原显式 URL、factory、Node worker_threads、微任务回落和取消释放。不得让默认 URL 继续发射原始孤儿文件，不把 Web 工厂再静态引回 worker 图。禁止手抄依赖到 dist。宿主双构建后分别运行 `node scripts/engineering/inspect-world-cost.mjs --check-worker-imports dist` 和同命令的 `dist-pages` 版本，扫描所有 JS 与 worker 入口的相对导入、动态字面量、URL/孤儿、实际收发与回收，任一悬空拒收。无 Worker 的目标产物可以没有入口，但须验引用为零。

`StreamingPolicy.js:698–708` 实测全省略返回 equivalent true，`tests/turn19-chunk-parity.test.js:197` 固定该旧契约。`MicroVoxelDioramaBuilder.js:5086` 会先不带微植被字段做快速分类，再于 5090–5101 带完整证据做末检。保留旧 API 初筛，新增严格末检 `classifyChunkForDispatch(context)`，仅显式关闭且证据不矛盾，或启用且无锚点并证空才放行。省略、半填、矛盾、过期均走同步，上传时再验版本、租约、世界和排除区。无头、软件渲染、未知平台仍默认关，不以测试通过推开默认值。

**成本口径（AJ）。** `world-cost.mjs` 当前 4530 行，`:1800–1802` 只插桩 `VoxelCraftKernel.js:714`。保留外部函数、CLI、schema 和 observed/estimated/unknown 区分，分离产物依赖分析与构网报告。`VoxelMesherAndShaders.js:1796` 与 `MicroVoxelDioramaBuilder.js:685` 的 greedy 路径分列，未采样为 unknown。分列 DesktopRenderBudgetManager/AssetCadence/PackAssetRuntime、RenderBudget、ShaderQuality、PerformanceAndCullingOptimizer3D 的作用域、单位、所有者和测量来源，禁双计及把预算当实测。Turn 23 在同设备复量后再议三套算法和四组预算合并、包 Worker 与默认值。

## 6. 波次与拒收清单

| 波 | 席数 | 交接 |
|---|---:|---|
| 1 | 13 | A–M 原型、绑定、支撑、格写入、机构、调度与 Web 工厂、区域口、餐效、导入及 CX 仪表、原生方向、面部 |
| 2 | 13 | N–Z 驱动、预览、惊跳、战线、用餐、双入口表情、四组 CX、农场及两包导入试点 |
| 3 | 10 | AA–AF 六包推广，AG 核查 AC2，AH 试点站址，AI 存档隔离，AJ 成本报告 |
| 4 | 1 | AK 单线程 Astra 只接主入口、跨席回放、导出及拒收清单 |

宿主依 AGENTS §2 混合模式在隔离 share 中按授权并行，不设四席上限。波内无相互依赖，前波写锁差集、实际 diff、定向回归与双严检通过并合入后再开下一波。旧真实缺陷断言由 AG、AH 在依赖到齐后迁至独立坏例，过渡期不得冒称全绿。全局每个文件仅一席，新增接口若无需跨文件调用保持私有。每个新增具名导出逐一列出定义、真实消费者、触发路径、影响和反例，纯测试引用、只转发不调用或只有示例一律退回。重型门禁不进单席命令。

**贯通样例。** 从不含本轮字段的旧档进入，比较开关省略和显式关闭的种子、库存与时钟。新单机在同区先采两行收成、再交一次已核实救济并升阶。插入另一生产者写入、拒绝过期草稿，再以新基准重试。重载和同命令重放后只增一份贡献与一个奖励请求。热食到期不能让旧旅行效果回生。换区时撤销旧 Worker 回包、面部请求与站址候选。另用隔离批准夹具查植株、浮核、两蛙和持械猪头人。真实包仍拒，网络只测原有订阅和隔离。

**最后验收。** AK 对照 37 席、旧 RNG、成功与拒绝、资源释放和上述编号逐项列证。宿主在合流后独立串行复跑原 unified-world、Turn 18–22、根测试、contracts 26/26、health 无环无缺导入、world、quests、quest-scripts、packs、routes、atoms、回放、动作基线及差集、CX 元数据与实建、冷导入对比、双构建和产物扫描。区分历史失败、新回归、未验、未启用。禁止用静态数代签动作、用双构建代签 Worker、用样例代签全部 CX，或用隔离目录代签生产扩展。宿主另测实机、物理断连和 GPU 帧时。本轮规划未执行这些任务。

**暂缓。** A10 的四项主观渲染能力与双 lab 相关决定、五类 Delay 和大水景大布料继续冻结。08 与 09 等用户评审，不选型、不排期。A11 联机居民和物理重连，A16 本地模型治理和 UI，A18 长期世界演化仅保留既有接口。Turn 23 再接剩余 A9、A13 其余历史路径、A14 其他类别是否需要实时表现、A15 实测后取舍。拍卖行 `tests/turn14-architecture.test.js:199`、鹿标定、箱怪与熊等历史失败沿用总控 AG 清单，单独按真实资产退回，不放宽测试。
