# Turn 19 可生成、可交互、可复现的世界

**目标**。换掉一种植物、一套建筑或一个世界种子后，玩家、NPC、天气和材质仍通过相同入口起作用。首条验证路线是一场雨落在草地、树冠、布幔、池水和有屋顶的炉边。角色踏过草丛，动物与玩家看到同一份果实，只有授权成功的一方得到它。换画质、跨区、读档和重连都不能改变这笔结果。

基线为 `bb88f7e` 加经宿主审查的 WP-18T 差异。本文件和[派工表](engineering/astra_turn19_fleet.json)只做规划，未启动任何席位。接手前读[总控 §0 与 18B 拒收表](PRODUCTION_WORKFLOW.md#turn-18b)及[原计划 §4–5](UNIVERSAL_WORLD_FRAMEWORK_PLAN.md)。先解决原席阻塞，原锁以外的文件必须使用派工表的新授权。若宿主已单独合入某项，复用修复并只补缺失的验收。

## 1. 现状与取舍

| 维度 | 已有事实 | Turn 19 的取舍 |
|---|---|---|
| 世界身份和演化 | WorldContext、命名随机流、地点键、存档双切片与房间投影已能贯通。WildernessStream 仍有旧 keyedRoll。PlantSource 用 simMs 管采收，形态年龄主要由 placement 提供 | 身份、物理和可见表现分开。仅新生成配置按版本启用，老世界保留原算法和抽样顺序。新形态按世界秒直接求阶段，禁止按渲染帧积年龄或离线补发收成 |
| 植物样本 | `src/content/packs/flora/index.js:156` 返回惰性外观，不能据此推断每个包都是实体或都有采集能力。`PlantStand.js:20–39,104` 有八种原型、树木基因、根系与永久骨架。PlantHabit 支持阶段参数。PlantWorld 有种植、近邻、碰撞、资源绑定与卸载 | 让作者交一种可复用形态和有界变化范围，沿生态流生成大小、倾角、冠幅与分枝。产出需显式卡片与合法来源。树木生长、叶量、开花与产量可相关，不能各自写同一批果实 |
| 植物绘制与穿行 | `PlantBatch.js:153–211` 以 BoxGeometry 做实例批次和 GPU 风摆。`PlantWind.js:75–79` 的 contacts 指根部地形。PlantWorld:570 已有减速，:619 按阶段和 LOD 刷新，:702 取装饰植被帧。另有 InstancedMicroFoliage3D | 保留近景实体主干、粗枝、果实与有辨识度的花。细叶和草用随枝轴定向的交叉片或窄带，远距合簇或剔除。穿行时局部压弯回弹，根部锁定。薄片会增加过绘、侧视缺口、闪烁与阴影成本，须与盒体同场对照。装饰层没有库存，禁止替交互层补第二株 |
| 光、云、雾、天气与水 | AtmosphereAndWeather3D 已有高度雾、日照与天气场，另有季节日历、天空穹顶、EffectsShaderPolicy、WaterShaderFactory 和 FixtureWaterMaterial。环境摄氏度已经含热源 | 同一帧给天空与局部材质提供相同天气、风和质量约束。云影响受光与阴影，雾随高度和天气连续过渡，露天水面受雨，室内水流仍按真实锚点运行。视觉波纹不生成可饮水源，雾效也不直接写 AI 视野 |
| 布料与其他特殊材质 | `SpecialMaterialChannels.js:4–28,98–118` 区分九通道。裸体素没有布料或水流锚点，穿戴已有分片与绑定约束 | 复用已有材质和属性。布料固定边、风摆、近身约束与静态回退分级。金属、虹彩、发光、凝胶、晶体和玻璃共用曝光、性能与降级规则，保留不同光学实现。缺 UV、锚点或合法子件明确记 gap，禁止整体扭动 |
| 行为和权限 | 决策读观察与需求，地点能拒绝失效食物。18B 测到了观察、选择与玩家耗尽。主机和本地遭遇各有条件状态 | 下一步把意图交给已有租约和资源命令。AI 不因智力高而看到私有状态。主机条件按单演员只读查询，协议仍只发许可字段。无人获授权时允许全部失败 |
| 成本和可维护性 | 现有预算、WebGL、上传队列和三条构网路径各有实际使用。同步构块另有微植被步骤。标题源码依赖下降与最终产物体积是两种证据 | 先让有缺失的块回同步，再量 CPU、GPU、显存、过绘与生命周期。暂不迁移 WebGPU 或替换全部网格器。一个新采样函数只服务已有路径，禁止额外时钟、第二份效果库、全局逐株 tick |

## 2. 跨席接口与兼容边界

共用 Turn 18 的三件事：带稳定键的主体、带来源的效果、可核验回执。以下接口均在各自首个生产消费者落地，文件位置和唯一写者见 JSON。纯数据返回值不用 Three.js 对象，异常输入按既有 `{ok:false,reason}` 约定拒绝。数值有限，数组有上界，顺序按键稳定。无功能开关时保留已有路径。

1. **F 给 I/M**。`PlantDevelopment.js` 导出 `compilePlantProfile(spec)` 与 `plantDevelopment(profile,{siteKey,initialAge,originSec,gameSec,habitat,roll})`。spec 使用现有 form、stages 和显式 profileId、version、secondsPerAge；各阶段沿用 PlantHabit 的 minAge 和形态范围。返回 `{age,stageIndex,nextGameSec,shapeSeed}`，末阶段 nextGameSec 为 null。年龄只由初值和非负绝对时差推得，shapeSeed 按 siteKey、版本与用途分叉，不含 LOD、加载顺序或墙钟。roll 接收 purpose 和 ordinal。buildPlant 保留原签名，placement.development 可带上述已解析结果和 profile。样本通过现有 root、habit、skeleton 与碰撞审查才可挂载。
2. **G 给 I/J/O**。`SurfaceFrame.js` 导出纯函数 `surfaceFrame({frame,sample,tier,sunDirection})`，frame 为 readFrame 的结果，sample 为 sampleEnvironment 的五字段输出，tier 用现有 ShaderQuality，sunDirection 为有限三维单位向量。返回只读 `{tick,seconds,tier,sunDirection,ambientC,rain01,shelter01,wind,heatC}`。seconds 从模拟毫秒换算，暂停保持，采样已计遮蔽与热源。PackAssetRuntime、MaterialChannels、AtmosphereAndWeather3D 各提供 `applySurfaceFrame(value)`，重复给同帧不得分配新材质或重复走时。天空使用无遮挡样本，局部布、水和草用所在区域或实例的样本，不共享玩家室内遮蔽。已有日历继续拥有天气和太阳，已有驱动继续拥有绘制。相机插值仅改表现。
3. **I 给 M**。`bindPlantBatch(root, options?)` 保留 sync、update、dispose；可选 `options.hybrid`。update 保留原秒和风向输入，增可选 `surfaceFrame` 与 `brushes:[{key,position,radiusM,strength01}]`。position 为米制对象。只取同域近邻，按距离再按 key 排序，容量由质量预算限制。不得逐帧修改实体骨架、树根、物品键或地面支持面。统计通过批次只读 stats 返回。
4. **K 给 M**。`ForageRequests.js` 的 `forageRequests({frame,candidates,limit})` 输出按到达时刻和稳定主体键排序的有限请求数组。各项为 `{actorId,siteKey,observedAt,commandId}`，同一次决定重试沿用 commandId。WildernessStream 暴露 `drainForageRequests()` 与 `reportForageResult(commandId,result)`。M 在 PlantWorld 的既有权威更新点消费一次，从实时键解析可用端口，重新核对感知、到达、所有权、库存和版本。交给原子命令而非伪造资源事实。无授权能力即退让。只以合规演员和一个真实库存的集成夹具示范。回执走 T 的现有链，不生成影子任务。
5. **M 与 O 的启动边界**。使用 `worldPorts.plants` 的可选 `development`、`hybrid`、`forage` 和 `surfaceFrameAt(position,location)`。development 显式携带固定 profile 版本、配置和世界 originSec，缺版本或未协商的房间保留原玩法。仅主机或单人重算影响碰撞的阶段，受阻保留此前合法形态。旧档无增量沿旧路，若现有存储无法无损表达新玩法则关停并上报，禁止改冻结协议。独立关闭混合网格不改变身份和采收。O 只接选项、已有生命周期和展示采样，不接管底层算法。

## 3. 五波与外部问题分流

| 波 | 席位 | 验收重点 |
|---|---|---|
| 1 | A 分块、B 规则和区域、C 外壳与炉具、D 展馆与懒视图 | 优先处理 18D/E/Q/O 和部分 S 的拒收项，原始失败保留回归 |
| 2 | E 生产身份、F 植物形态、G 材质输入、H 主机条件 | 一份一实例，同一采样可回放，主机查询不泄露 |
| 3 | I 混合叶簇、J 天气光水、K 觅食请求、L 实建构件 | 真实驱动，包含拒绝和回退，断开可选功能后原样可用 |
| 4 | M 现场植物、N 成本与探针 | 重进无重领，完成 18S 的 CLI 接入，保留无法实测的字段 |
| 5 | O Astra | 单线程接线并审核每个非测试消费者，宿主串行终验 |

**五项既有问题**。以下来自宿主回归和静态定位，本席未重跑这些套件。

| 优先级与新锁 | 入口 | 处置 |
|---|---|---|
| 阻塞 C | `src/world/interior/InteriorShellSpec.js:24` | floors 数量没有楼面高度语义。使用可信实建数据，否则保留外壳并报告缺口。复测 asset-nextgen-runtime:365 |
| 阻塞 C | `src/world/hearth/BuiltFacilities.js:25`、`FlueSurvey.js:10` | 对 10 件 HM 缺 flue 逐件隔离，不能让一件炉具拖垮地区。资产席补真实烟道并实测，复测 interior-furnishing:81 和 seed-quest-packs-q1:557 |
| 高 E | `src/domain/economy/ProductionService.js:62–100`、`FishingAndCookingSystem.js:16631` | 保留 instanceId，覆盖整批回滚再退出事后拆堆。18B 的独立菜品测试不代表生产站修复 |
| 发布前 D | `tests/wp/ASTRA-REBUILD/dom-qa.mjs:50–51` | 有界等待目标视图和真实弹窗。只在宿主双构建后跑 DOM 验收 |
| 发布前 D | `src/dev/showcase/AnnotationDock.js:46–56,785–790,1080,1338` | 展示走统一格式，保留存储键、深链和旧批注。禁止回写归档 |

**宿主执行**。14 个 Neon 席位与 1 个 Astra 席位，66 条精确路径全程互斥。每波按 4、4、4、2、1 席推进。前波合入再开新工作树。readRefs 中已存在的后波文件只读当前基线，禁止依赖未来修改。宿主按单席临时设置写锁，先做改动差集，再读实际代码和失败测试，串行跑重型命令。C 的 hostAcceptanceCommands 在补丁合流后跑，N 的在双构建后跑。不要在并行目录实建全库。现有其他会话按原授权继续，Session 2、4、5 的资产范围与实物签收独立于本表，不启动轮询或发布。

## 4. 完成标准和下一道边界

- **正确性**。固定 seed、世界、生成版本、地点和输入回执。换加载顺序、帧切分、天气、昼夜、LOD、暂停、快速旅行、重连与冷启动。比对权威哈希、碰撞、收成数量、背包、领奖锁与交易。故意试错域、旧代次、错误版本、卸载中命中、材料不足与超预算。每个新增导出必须有真实调用，禁止通过测试引用代替。
- **表现与成本**。同设备、视角、质量和区块分别跑盒体与混合方案，记录冷/热首交互、CPU p50/p95/p99、可用 GPU 计时、过绘、批次、着色器编译、显存、上传量与反复卸载后的余量。保留正侧逆光、夜雨、林下与水边同机位证据。在已有档位预算内且可见收益成立才默认开启。缺 GPU 计时标 unknown，不得借三角数、源码字节或模拟器下结论。实物仍须本地 Hydrogen 和独立签收。
- **继续分轮**。之后优先做生成器版本兼容矩阵、内容能力和缺失依赖诊断、带因果来源的回放、未加载区域的有界生态与经济演化、导航/碰撞/遮蔽同步失效、断开后的授权续期。更复杂的火势、流体、破坏、魔法介质及布料碰撞先有跨域预算和恢复证明。旧 6 处 RNG、3 条构网路径和导入即构网按可复现证据逐项迁移。
- **资产债务另记**。宿主基线的 280 个未匹配端口、0 个便携声明、76 份缺签收、213 栋楼层不连、78 件未拆关节、697 次提前构网、2 个顶点回归、缺 createInstance 的族群及 182 件待本地审查均未因框架接线自动消失。正式包扩量、签收和 gh-pages 发布由宿主另行处理。
