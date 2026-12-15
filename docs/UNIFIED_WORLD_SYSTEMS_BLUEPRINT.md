# 烬冠之门 · 统一世界系统蓝图

本轮已落地生物接缝、颌腔、材质遮挡和离线验收。其余五组能力按 [并行工作包](ASTRA_FLEET_WORKPACKAGES.md) 开发，合流后由主线程接入游戏与展台。下文的时序、容量和性能值是开发与验收目标。

设计依据为 [生态与团队](architecture_research/01_living_monster_ecology_and_raid_ai.md)、[战斗、镜头与居民](architecture_research/02_hybrid_combat_camera_and_npc_ai.md)、[关节、穿戴与材质](architecture_research/03_wearable_voxel_garments_seamless_rigs_and_materials.md)。接口以当前仓库为准，所有新增字段放在功能包自己的数据里，冻结契约保持原样。

## 一条可回放的世界循环

1. 主机读取 [WorldClock](../src/time/WorldClock.js) 的日期、时段、区间序号，以及同一时刻的天气和潮汐。先结算跨日变化，再按稳定区域、营地、槽位和 actorId 顺序生成或恢复。玩家靠近只切换表现精度，不能重掷稀有度、战利品或居民经历。
2. 从上一帧已提交的快照构建感知。玩家、怪物、居民和队友都提交意图，按模拟时间、优先级、actorId 和 commandId 排序。一个 actor 每个决策步只有一个控制者。招募切换控制权时保留其生命、库存、关系和日程。
3. 本地单人运行同一主机逻辑。联机从 [NetworkRuntime](../src/contracts/Multiplayer.d.ts) 的 submitCommand 进入 [HostAuthoritativeSession](../src/network/HostAuthoritativeSession.js)，校验操作者、预期 revision、目标和资源。命令可失败，只有成功提交的 [DomainEvent](../src/contracts/Events.d.ts) 能推进世界。命令去重看 commandId，消费去重看 eventId，重复包不重复扣费。
4. 战斗、经济、任务各自持有状态，AI 只提建议。把已提交事件投影给队伍仇恨、目击者、任务和表现层。表现按同一时间轴采样，跳帧、镜头切换、卸载都不能改变命中。通过 PeerSyncFrame 的 peers 同步真人，NPC 和营地变化走已协商的事件投影，不虚构 peerId，不把私有记忆或随机种子发给客户端。
5. 保存 schemaVersion、世界时间、区域差量、阵营关系、招募归属、唯一首领、队伍、部分完成的动作和处理过的事件游标。存相对时长和已结算标志，恢复时先认领 actorId 再重建挂接，最后恢复计时。暂停令牌、网格、模型响应、物理缓存与端口不入档。换版本拒绝未知快照，旧档无扩展块时从既有服务恢复。

## 1 · 动作与解剖

[骨架内核](../src/core/VoxelV3RigKernel.js) 生成真实枢轴和关节限位。主躯干以外的骨段禁止平移。叠加 [运动驱动](../src/core/creature_motion/CreatureMotionDriver.js) 和 [动作库](../src/core/creature_motion/CreatureActions.js) 后统一提交。套芯按实际最大弯角和最远动画档留量。口腔内壁、舌、牙或鲸须随各自骨骼运动。验收在 [04](voxel_v3_skills/04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) 与 [11](voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)。

[网格器](../src/core/VoxelCraftKernel.js) 保留透明层包裹的实体面，透明邻格不贡献实体遮蔽。检查器按相同材质规则计数。已有物种若绕开共用内核，自带求解器仍须由资产负责人迁移，不能把两只样板的结果外推到所有包。

## 2 · 一次战斗裁决，三种时间控制

**WP-A** 将 [CombatActionRegistry](../src/combat/CombatActionRegistry.js) 定义和技能修饰合成时间轴。前摇预留，生效帧复核距离、视线、目标与打断，恢复段开放连招。即使一个步长跨越三段，也按序只结算一次。[CombatService](../src/domain/combat/CombatService.js) 独占行动预算、移动、豁免、法术位和生命变化。复用 [ReactionResolver](../src/combat/ReactionResolver.js)、[路径预览](../src/combat/TacticalPathPreview.js) 和 [表现导演](../src/combat/CombatPresentationDirector.js)。命中停顿仅影响本地表现。

| 模式 | 时钟与输入 | 主机约束 |
|---|---|---|
| REALTIME | 1×，移动、瞄准、闪避、格挡、反击 | 空间接触和防御窗口先判，未接触不造伤害。非回合顺序仍须服务预算。 |
| ACTIVE_PAUSE | 指令轮 0.05×，可排队或撤销 | 共用即时账本。多人需主机授权，未授权仅开本地界面。 |
| TURN_BASED | 选招 0×，演出 1–2.5×，六秒一轮 | 先攻、移动、标准、附赠与反应走原服务。由服务结算 d20。 |

切换时保留动作实例、剩余毫秒、预留、冷却、韧性、破坏部位和反应窗口。回合数仅作向上取整显示，禁止取整后写回。即时模式的六秒预算边界只通过权威回合协调器刷新，不能直接重置角色字段。联机暂停与世界时间由主机协调，按 simulation 与 world 两个时域分发，不能让指令轮跨过任务截止点两次。

技能可组合战技与姿态、元素与符文、主副职业协同、世界种子解锁、格挡闪避、破部位、团队协力。元素连锁最多三跳。每个技能映射合法服务动作、动画、成本和可破坏条件。协力先共同预留 2–4 人资格与连携值，仅主效应产生一次共享命中，打断按定义退回。禁止从动画帧或客户端直接写 HP。

**镜头** 沿用 [轨道控制器](../src/controllers/CameraOrbitController.js) 与 [防穿模](../src/physics/CameraCollision.js)。V 切换或用理想距离 <0.65 m 进入、>0.95 m 退出，220 ms 平滑过渡。碰墙缩臂不会触发切换。保留 yaw、锁定、战术俯瞰与对话栈。眼锚纵向阻尼 60 ms，摆幅 ≤15 mm，近裁面 0.15→0.04 m，FOV 60→74°。准星与手部发射点分别做遮挡检查。第一人称手臂单独清深度绘制，不得穿墙判中。

Three.js r170 的阴影遍历会检查传入相机的 layers。仅给灯光开头部层无法保证投影。主视图隐藏本地头发、头盔和替换掉的手臂，另留只投影的同姿态代理，或用经实测的独立阴影通道。不得直接隐藏整条骨链。代理共用几何，颜色和主深度写入均关，阴影深度材质保留，第三人称关闭重复代理。远端角色不受本地视角影响。

## 3 · 从营地生活到交涉

**WP-B** 由世界拓扑给出可居住斑块，按 [14](voxel_v3_skills/14_LIVING_MONSTER_ECOLOGY_AND_AI.md) 选择物种、族群、专精、地域外形与共享穿戴。先按昼夜、饥饿、天气、值岗与可用座位安排生活，再接收可见、可闻或被击事件。警觉积累到调查、示警、战斗、搜索与返回，号声可打断。未感知的同伴不能读到玩家坐标。低智决定逃跑或困守，中智分工、支援和换位，高智提出停战、威吓、赎买或诈降。欺骗必须先给可观察动作和洞察线索。缴费、停战、投降由主机记账。幸存者跨日晋升和领主唯一性由区域差量维持。

## 4 · 固定城镇、野外与混编团队

**WP-C** 从 [HubTopology](../src/world/HubTopology.js) 的五个固定核心和 [场址方案](../src/world/FixedHubSitePlans.js) 开始。次城和六处边境锚点由配置输入。先检测保护多边形、路段缓冲、最小间距、水线、坡度和可达性，再采样。重叠取最保守规则，按候选完整占地验收。基础密度按营地每平方公里计。

| 带 | 规则 | 基础密度与等级 |
|---|---|---|
| R0 | 固定核心、私人地块、保护区 | 0，拒绝追击越界 |
| R1 | 城门外 220 m 内、道路两侧 35 m | 0.08，T0，道路实体净空内禁止落点 |
| R2 | 220–900 m，含边境缓冲 | 0.45，T0–T2 |
| R3 | 900 m 外 | 0.95，T1–T4，按生境再筛 |

火山选裂隙带，海岸检查低潮，遗迹留守卫，深井按已解锁层段与中继营地限制。相邻区域共享边缘候选，以固定排序去重，加载顺序不影响结果。

队伍 1–24 人，四队各六槽，每人只有一个槽和控制者。单人机制按活人数裁剪所需人数，不能强制四队。坦克、治疗、输出、支援、控制读取同一公开危险区和口令。优先避险，其次小队指令，再考虑职责。按有效伤害、治疗和支援计仇恨，嘲讽短锁、近远阈值防止目标抖动。首领阶段越界仅触发一次，读条打断或部位破坏同时撤销危区。掉线代理、回归和换队由主机改控制权，不复制演员。

## 5 · 全员可互动的居民与可选本地语言模型

**WP-D** 复用 [居民注册表](../src/domain/population/LivingPopulationRegistry.js)、[生计日程](../src/domain/population/ResidentScheduleAndLivelihoodService.js)、[记忆与关系](../src/systems/HiddenAffinityAndNpcLifeAI.js)、[对话导演](../src/systems/InteractiveNpcDialogueDirector.js) 和 [同伴扩展](../src/extensions/companions/CompanionsAndAffinityFeature.js)。每人提供交战、交换、交谈、招募四个入口。拒绝也要给出在场理由。袭击由目击视线、人格和阵营决定敌对、逃跑、报案与赏金。剧情关键人物可按剧情选择击倒或继任者，保存怨恨及替代分支。

普通居民按职业、住处和习惯生成，招募、救援、犯罪或三次重要馈赠后加深记忆，沿用原 ID、库存和日程。剧情人物增补作者事实及任务条件。普通人只知 L1–L2，剧情人物最多 L3，事实还须有亲历、获知和剧情授权，永不向对话开放 L4、隐藏亲密度或幸运值。

| 方案 | 职责 | 上线判据 |
|---|---|---|
| 本地确定性 Utility、有限步 GOAP、记忆和模板 | 全部玩法、事实、即时首句，离线常开 | 相同输入可回放，无模型依赖，无等待 |
| 可选 Tauri 回环接入 Ollama、llama.cpp、MLX，3B–4B Q4 | 仅候选短句或意图枚举，默认关闭 | 比较同一场景开关前后的内存、帧 P95、首字与整句延迟、拒绝率和越界数 |

模型权重约数 GB，实际占用和速度按机器实测。仅回环白名单，禁重定向，不附带存档。最多四条已知事实和两条可公开记忆。先返回确定性文本，异步候选不得覆盖已读台词。首字 600 ms、总计 1400 ms 截止，战斗中或最近 30 帧 P95 >22 ms 停用。解析失败、越界、过期、取消一律沿用原句。未经玩家确认的自由文本分类不会提交命令。

## 6 · 角色、穿戴、材质

**WP-E** 复用 [20 骨与挂点](../src/physics/RigAttachmentResolver.js) 和 [17 种族适配](../src/physics/GarmentFitResolver.js)。穿戴版不带支架，硬壳按骨分段，披摆接 [SoftClothAttachment3D](../src/engine/hybrid/SoftClothAttachment3D.js)。玩家、居民和兼容怪物共享物件定义，动作轨迹只求解一次，第一人称读取同一动作相位。详见 [12](voxel_v3_skills/12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md)。

[MaterialChannels](../src/core/asset_runtime/MaterialChannels.js) 已有建筑通道。WP-E 以组合方式提供 [九通道](voxel_v3_skills/13_SPECIAL_SHADERS_SLIME_AND_EMISSIVE.md)，最终由主线程把展台、[世界装载](../src/world/PackWorldHydrator.js) 与 [PackAssetRuntime](../src/core/asset_runtime/PackAssetRuntime.js) 指向同一解析器，统一缓存和释放。开发期不改既有包。

## 内容接入与整体验收

- Session 2 交 ID、分类、实尺、挂点、动作能力、材料键与 LOD，生态只引用角色和环境标签。缺失时选已验证回退或拒绝该候选，禁止按文件名猜能力。画廊专用模型继续走 WorldAssetPolicy。
- Session 3 沿用 [两阶段写作](SEED_QUEST_PIPELINE_AND_TRACKING.md)，只交发现方式、角色事实、场景锚点、遭遇与后果。由 [QuestWorldBinder](../src/domain/quests/seed/QuestWorldBinder.js) 的 startCombat 和 poll 接战斗结果。胜败走原边，谈判走已有 choice 路径，不能把第三种结果塞给只认 victory/defeat 的接口。定制场景先用登记回退，落包后自动升级。
- 联调剧本从雨夜远观营地开始，带一名已招募居民接近。打断号角，切换镜头，在蓄力时转回合，破翼使飞行动作失效，读懂诈降并交涉。跨日重载后核对队伍、幸存者、账本、任务和世界时间。再测 24 人首领战掉线恢复与模型超时。
- 60 FPS 目标为帧 P95 ≤16.67 ms。按 [桌面管理器](../src/core/asset_runtime/DesktopRenderBudgetManager.js) 计入可见实例与独立批次，均衡档管理资产上限 90 万顶点、88 批、36 投影、32 活动骨架、160 MiB 缓冲。低电量 16 骨架时降采样远队友，不停战斗。整帧另记阴影、透明、第一人称与后处理。必须在目标桌面设备对照实测。
