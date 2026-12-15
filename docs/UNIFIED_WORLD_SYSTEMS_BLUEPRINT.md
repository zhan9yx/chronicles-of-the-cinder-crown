# 烬冠之门 · 世界系统合流与内容接入

现在可以用同一名玩家、同一份行动预算和同一组生物，在单人回合与即时模式里验证一次遭遇。联机由房主结算战术回合。各系统沿用现有领域服务，内容作者可以更换物种、穿戴件、地点和剧情。这里记录当前实现，早期研究和[并行任务书](ASTRA_FLEET_WORKPACKAGES.md)留作设计历史。

## 先试这四个操作

| 操作 | 适用场景 | 预期结果 |
|---|---|---|
| Shift+Y | 单人探索、战斗动作结束后 | 战术回合与即时切换。已有行动预算、生命、冷却保留 |
| Shift+P | 单人即时战斗 | 暂停或继续。暂停中可下达技能指令，继续后才播放和结算 |
| Shift+V | 徒步探索、单人即时战斗 | 第一与第三人称切换。保留原来的 V 键骑乘操作 |
| Shift+U | 单人非战斗，居民身边或收到交涉提示 | 优先响应营地交涉，再选择最近居民的交谈、当地交易、邀请同行、发起战斗 |

剧情对话、模态界面、文本输入和演奏期间让原输入系统优先。战术俯瞰、骑乘、航海、变形有各自的镜头和身体。展台从 [asset-viewer.html](../asset-viewer.html) 的“凝胶样板”和“穿戴样板”进入。

## 谁在推进世界

[主循环](../src/main.js) 的 `_tickV19MasterSystems` 驱动 [UnifiedWorldRuntime](../src/app/UnifiedWorldRuntime.js)。一次游戏会话只保留一个实例，标题页和服务尚未绑定到同一战斗引擎时不启动。

1. 探索时从 [WorldClock](../src/time/WorldClock.js) 读取日期、跨时段区间和天气。合并短帧，约每 50 ms 驱动生态，每十次调度一次居民。远处降低思考频率。移动和渲染按画面帧插值，材质时钟不裁定游戏事件。
2. 单人战斗冻结探索时钟。动作队列按模拟毫秒推进，回合结束交给回合协调器，跨轮只向休息与时间服务报告一次。旧剧情首领保留原战术脚本，新营地敌人走动作队列。暂停期间不推进战斗队列、在途移动和强制位移。
3. 进入房间后关闭本地野外代理、居民决策与单人种子任务场景推进。房主的公共战斗快照进入 [OnlineCombatView](../src/app/OnlineCombatView.js)，客机只更新角色、镜头和 HUD。离开房间解除监听，继续本地探索。
4. 两条存档路径都写入 `tier0Services.unifiedWorld`。保存版本、世界与主角标识、探索时钟、活跃及休眠营地、唯一名额、居民事件、同行者、编队、仇恨、行动队列和已经结算的标志。普通遭遇保存规则快照，种子任务遭遇沿用 [SeedQuestCombat](../src/app/SeedQuestCombat.js) 的规则快照。恢复时按角色 ID 重新连接场景实例，前摇中的动作继续一次，不重放已播特效。旧档没有扩展块时延用原服务。网格、输入监听、材质、模型请求和网络连接不入档。

## 1 · 骨架与表现

[关节内核](../src/core/VoxelV3RigKernel.js) 和 [运动驱动](../src/core/creature_motion/CreatureMotionDriver.js) 负责枢轴、限位和姿态。主躯干以外的骨段禁止叠加平移。按最大弯角及远档验收套芯，嘴内壁、舌、牙或鲸须跟随各自骨段。[04](voxel_v3_skills/04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) 和 [11](voxel_v3_skills/11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 记录接缝与口腔门禁。鲸与飞龙保留已验收实现，其他资产须逐件通过自己的极限姿态测试。

## 2 · 一条动作时间轴，两种玩法

[EncounterSkills](../src/combat/hybrid/EncounterSkills.js) 把现有动作注册表、生态动作和扩展技能编入目录。规则动作 `actionId` 决定消耗，`skillId` 决定前摇、接触、恢复、条件、部位和冷却，`clip` 只决定播放姿态。拥有飞行动画不会自动学会飞行技能。武技、姿态、元素、符文、职业组合、世界解锁、防御、破部位与协力均可用已有规则动作组合。

- [HybridEncounter](../src/combat/hybrid/HybridEncounter.js) 持有时钟、队列和遭遇编号。编号只在新遭遇时变化，某人命中造成的领域版本增长不会打断全场其他人的前摇。每人同时只有一条占用中的动作，连携按技能窗口衔接。
- [LiveEncounter](../src/app/LiveEncounter.js) 接主线选技、视线、队友建议和演出。生效帧复核控制权、能力、身体部位、目标和预算，再调用 [CombatService](../src/domain/combat/CombatService.js)。掷骰、移动、法术位、生命与职业特殊消耗沿用规则服务。特效回调没有第二次伤害结算权。
- 战术回合选招不耗时，演出仍播放前摇和恢复。即时允许多名角色同时行动，当前每六秒经原回合协调器刷新预算。暂停计划为零速，避免菜单操作消耗反应窗口。切回合须等在途动作完成。即时仍使用既有移动与选技方式，尚未提供独立的动作游戏输入和全套技能栏。
- [视角控制](../src/app/PlayerPerspective.js) 复用旧轨道输入，最终变换由 [SceneRenderer3D](../src/engine/SceneRenderer3D.js) 交给当前镜头。第一人称保留投影代理，独立绘制双手，退出后还原图层、近裁面和视场角。

## 3 · 营地、族群和交涉

[WildernessStream](../src/app/WildernessStream.js) 按玩家附近的地块挂载 [CampSimulation](../src/ai/ecology/CampSimulation.js)。种子、区域、营地和槽位决定初始居民。稀有度在合法等级内采样，领主名额、伤亡、部位和晋升随存档保留。活动锚点由作息提出，先校验落点再分配座位。模型可以按 appearanceHash 重建，死亡不能因卸载而重掷。

五个内置族群分别演示轮岗聚谈、夜行、守墓、涉水和湿地聚集。气候、感知、装备类别、完整肢体和士气参与决策，哨兵可以在开战前示警。能交涉的族群还需满足智慧与处境条件，公开台词附可见征兆，真假留在主机。交钱由经济账本确认后才给通行权。当前主线展示战前交涉，战斗中途停战与剧情分支还需内容接入。旧生物外观继续回退到现有角色模型，只有兼容构建器能把装备清单变成可见的穿戴件。

## 4 · 固定城市、野外和混编队伍

[地块分类](../src/world/topology/SettlementTopology.js) 读取实际城市放置、次城、村落、保护区、道路宽度。[候选筛选](../src/world/topology/WildernessPlanner.js) 检查完整落点、边缘、坡度、水线、间距和相邻地块，追击线不能穿越保护区。海岸检查低潮，火山检查裂隙，深井有独立的进度约束，当前地表流送进地下即卸载。

| 区域 | 允许等级 | 地表每平方公里候选数 |
|---|---|---|
| R0 核心或保护区 | 禁止 | 0 |
| R1 城外近区或道路缓冲 | T0 | 0.15 |
| R2 外围或边境缓冲 | T0–T2 | 3 |
| R3 荒野 | T0–T4 | 7 |

这些数值仅为地表调试起点。原先的低候选密度在实际宏地图上叠加干地、道路和坡度条件后，测试区域可能一个营地也没有。保留地形筛选并增加候选，同时允许远郊有普通成员，避免每个远郊营地全是精英。候选数不等于最终营地数。

[RaidRuntime](../src/party/raid/RaidRuntime.js) 允许一人到四小队各六席，真人有 peerId，NPC 只有角色与同伴 ID。职责包括坦克、治疗、输出、支援、控制。按每个目标实际损失与有效治疗计算仇恨，机制按存活人数裁剪。配置 raidPhases 的首领可给出危险区和提示。

[房主会话](../src/network/HostAuthoritativeSession.js) 校验操作者，只有房主能开战和提供 NPC 名单。[HostRaidEncounter](../src/network/HostRaidEncounter.js) 按先攻运行到下一名真人，将时间轴和最终血量随战斗增量发送。共享击杀按事件 ID 去重，自动订阅已经处理过的任务依然要把快照送达客机。上限仍受现有真人连接协议约束，四名模拟玩家加二十名 NPC 只验证混编逻辑。远端缺少可信角色数据时仍沿用原会话投影。联机即时、完整营地复制和二十四个真人客户端尚未验收。

## 5 · 居民与可选语言模型

[ResidentInteractions](../src/app/ResidentInteractions.js) 连接人口登记、日程、关系、对话、区域市场和编队。攻击触发真实遭遇，目击需要可见，巡卫收到报告后才记当地通缉，击倒居民不触发怪物掉落。招募复用原角色 ID 和可用模板，旧任务场景仍由任务绑定器管理。区域市场负责价格和成交，每个居民的私人库存交易尚未铺开。

[LivingNpcEngine](../src/ai/npc/LivingNpcEngine.js) 以确定性目标排序、有限步规划、记忆和事实授权为基础。深化人物沿用原 ID，知道某条情报还须满足说话人和剧情标记条件。离线运行无需模型。[LocalNpcLlmAdapter](../src/ai/npc/LocalNpcLlmAdapter.js) 默认关闭，只有显式注入回环传输才请求公开信息范围内的措辞或意图建议。先返回可用台词，超时、格式不符、战斗或帧时压力过高都丢弃异步候选。模型无权交易、改任务或招募。未捆绑模型、未测本地推理预算。

## 6 · 穿戴与特殊材质

[穿戴挂接](../src/avatar/WearableMounts.js) 使用 20 骨、17 种族体型拟合、分段体素硬壳和软布。只在装备版本变化时重建挂接，缺挂点或冲突保留原套装。只有可穿戴描述才能替换玩家原有外观，展架不会跟随角色。第一人称共用动作相位，手臂独立绘制。详见 [12](voxel_v3_skills/12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md)。

[九通道材质](../src/core/asset_runtime/SpecialMaterialChannels.js) 同时供世界装载和展台解析，在真正创建每个关节网格和子网格时绑定。透明外层不吞掉实体核心，旧的不透明材质保留回退。水和风布需要专用顶点输入，由相应驱动提供。场景借用材质，所有者统一释放。详见 [13](voxel_v3_skills/13_SPECIAL_SHADERS_SLIME_AND_EMISSIVE.md)。

## 新内容怎么接

在会话创建前提供可选的 `game.worldPorts`。没有配置时使用仓库自带定义。端口是本地函数或数据，不能放入存档或网络包。

| 输入 | 内容作者或整合方交付 |
|---|---|
| `species, tierWeights, loadouts, campAnchors` | 按物种 ID 建表，声明可选生境、作息、部位、交涉资格和动作。按物种、地区、等级、角色 ID 选择装备。用 `campAnchors(spawn, family)` 补充实际场景锚点 |
| `topology, densityByRing, tide, roll` | 编译过的城镇拓扑、候选密度、潮位和按键稳定的随机采样，采样值在 [0,1) |
| `makeMonster, buildMonster, wearable` | 由演员数据建立规则单位，按外观生成带 group、availableActions、animate、dispose 的表现对象，按物件 ID 查询穿戴描述 |
| `skills, visible, raycast, callout` | 新技能映射、视线和镜头查询、首领提示本地化。新技能必须引用合法的规则动作 |
| `dialogue, planner, llm` | 公开事实与选项、地点和目标规划、可选措辞建议。Session 3 继续使用[两阶段故事流程](SEED_QUEST_PIPELINE_AND_TRACKING.md)和已有任务胜败边 |

[联调测试](../tests/unified-world-integration.test.js) 覆盖主循环适配、存档、交互、真实地图、材质、镜头、房间握手和任务同步。发布前仍需在 WebGL2 实机核对两个样板的遮挡、穿戴和动作，在真实网络核对断线恢复，并对桌面帧时、内存和透明过绘做测量。构建成功不能代替这些验收。
