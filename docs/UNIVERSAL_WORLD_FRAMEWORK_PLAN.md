# Turn 18 通用世界框架审计与实施计划

基线 `f69eefe`，2026-12-17。18A 定接口与写权，未改生产行为。[派工数据](engineering/astra_turn18_fleet.json)中的实现和验收属于接下来的 Neon 分波与 Astra 18B。先读 [总控 §0](PRODUCTION_WORKFLOW.md) 和 [CLAUDE.md](../CLAUDE.md)。本轮按用户 00:26 的专项授权执行，核心所有权不永久转移。

## 1. 先回答 buff 问题

**Turn 17 只做了餐食温度。** `ThermalStatus.js` 用菜品、分类选出 warm/chilled，按出餐时刻算剩余时间，环境温差决定蒸汽或冷雾。它没有使任意物品、角色或地点都能被附加效果。`CookingSystemV10.activeMealBuff` 另管吃下去的收益，`main.js:6182–6196` 已按世界时钟通知烹饪。重复订阅会双扣时。改变天气只应改变可见蒸汽和实际暴露条件，不能凭空重煮或续期。

18 的验收例是**同一份热菜**。出餐时给该份实例赋温热效果，搬到室外有蒸汽，放在炉边蒸汽变淡，回到冷处重现，过期始终无效。成功食用才给食用者独立的保暖效果，降低寒冷暴露，同桌另一人和同款第二份都不变。夜行生物看见食物、决定争抢也走同一份物品的占有和消费校验。用另一组数据定义冷食与消暑，接线文件零改动。展馆用隔离时钟和只读样本复现因果。

## 2. 收敛成三个可组合概念

1. **对象与能力**。用现有身份引用玩家、NPC、动物、物品实例、建筑端口、地表格。定义给标签、可测数值和能力，实例只存变化。木材的可燃性是属性，点燃是动作，燃烧是有期限的状态。阵营、所有权、背包数量由原服务读取。模型的名字不能授予能力。
2. **有来源的效果与查询**。永久性格、临时状态、装备和环境都能贡献数值。查询能列出来源、叠层和剩余量。物理量带单位，性格底值不走倒计时。关系属于双方，需求属于主体，天气属于地点。不要把经济账簿、履历和世界地形都存成 buff。
3. **意图、结算与事实**。输入、法术、NPC 策略、自动机构只能提意图。原领域服务校验并提交，成功回执生成事实。有限的纯规则读取事实和邻域，产生效果变更、下一次合法意图或只读提示。渲染、手札与客户端消费结果。没有第二套扣血、扣库存、发钱或发任务奖的通道。

用普通 ESM 导出、每会话显式注入、只读数据表和已有 `FeaturePorts` 授权。跨域约定见 §4。避免全局事件总线、每帧扫描所有实体、万能脚本解释器和第二棵 ECS 对象树。作者只选已授权的操作、来源和几何；新操作带一个真实样例、失败样例及卸载测试，由有权的领域实现一次。渲染缺席仍可结算，同一事实出现两次只结算一次。

## 3. 现场审计与替换顺序

以下计数来自两份本轮盘点，结合源码抽查，未重跑全库计数。分母按各项口径保留。`f69eefe` 的封装修正解决了接入异常，不能作为几何或交互已交付的证据。

| 维度 | 已有入口与缺口 | 18 的替换点与边界 |
|---|---|---|
| 运行循环、生命周期 | `main.js` 32,874 行，另有 Director 和 WorldSession。`SessionFrame.begin/finish` 有票据，在线与地下分支可能只投影。`UnifiedWorldRuntime:172–208` 的主机与单人时钟路径不同。 | A/M/T 只在选定会话推进一次。在线沿主机分支，访客永不模拟。切世界、退房、读档、标题态、热释放测试。保留原帧顺序和功能开关。 |
| 时间、随机、身份 | `WorldClock.advanceBy/advanceCombatRound`、`CalendarRules` 八相、`WorldTimeAdapters` 已有；盘点四种分段（4/4/8/12），分段数量本身不构成缺陷。营地已读规范日相，居民 05、08、17、21:30 班次有用途。六个旧 RNG 与 `WorldRngStreams` 六条命名流并存。 | A/K 将太阳相统一到 CalendarRules，班次、夜行窗、光照曲线只映射同一时刻。用 `forkEntityStream` 按实体、用途、决定序号取样，新增内容不扰动邻区。旧种子按生成版本保留旧序列，逐个做黄金种子比对才退旧 RNG。 |
| 身份、设定、拓展 | 已有 `IdentityIds`、WorldRegistry、AssetRoutes、ItemBindings、FeaturePlan。卡、物种、模型、世界实例、持有者彼此独立。`projectFeatures` 为空，命令授权不能靠内容自报。 | A/H/K/L 按稳定 ID 编译和校验引用，旧字符串只在边缘翻译。复用预编译索引，运行时不得为问一个标签而实例化资产。 |
| 效果分散 | 见下表。`EffectPlan` 需要真实成功伤害回执，`LiveEncounter:38,196` 的默认规则为空，onConditions 只是表现回调。 | B/F/J/M 统一定义、查询、过期判据和来源追踪。按每个效果唯一所有者切换，保留仍在使用的旧形状。 |
| 物理、环境 | 碰撞、接地、空间查询已在。三处 `SurfaceFlags/SpatialDomainId`，HullCollision 用 `SURFACE_FLAGS` 和两个域常量，位值一致。`AmbientTemperature` 缺高度、遮蔽、局部热源，缓存依位置对象；Director 自算温度，PlantWind 只做顶点摆动。 | C/I/M/T 共用数值位和带单位环境采样，复用空间查询和烟道。冷雨、室内、火源、湿度、风力及转动首例。先做有限邻接和扫掠；任意刚体、全场流体、结构破坏、可站立结冰水面后置。 |
| 物质、法术、战斗 | `ExpandedGrimoireSpells` 的 21 对反应与 DnD 已共用部分查询，执行路径仍各自变更；`ProgressionLootAndMerchants:7300` 单独改油面和灭火，`main.js:19144` 另删火面。 | E/J/T 提取一张纯反应表及显式优先级。雨、水、法术可发同类接触，世界只改授权状态，战斗伤害仍由 CombatService 结。冰、导电、风向扩散用同一邻接接口扩写；首轮只承诺实测的组合。 |
| 生物和 NPC | CampPerception、CampDuties、WildPopulation、NpcKnowledge、Witness、UtilityPlanner、MonsterTactics 已有。`packSigns` 同地同种共享有限，保留食物不等于抢夺。家户性格少有消费，回合选敌偏向固定 party。 | G/I/J/M 接通需求、昼夜、性格、局部记忆、归属、争抢、协作与冲突。战斗共用已知目标和合法候选，智力改变考虑的选择和预测深度。先做局部行为与离屏到期，跨州迁徙、完整派系战争、通用群体避障另排。 |
| 骨架、变体、玩家、穿戴 | 31 动作、8 骨型、17 可玩种族。371 生物条目中 34 有族群、226 有动作档案、0 自带 motionFit。ReviewedMotionFits 按 ID 兜底。287 服饰无正式穿戴声明；矿灯盔是尺寸受限的个案。 | H 用族群与骨架能力选择通用动作和独有片段，服饰按独立缓冲与挂点验证，玩家/第一人称沿用同一适配。保留旧名和老档，骨架不合退静态并报缺口。批量切网格交资产线。 |
| 建筑、原子物、机构 | 127 宿主、652 口、18 种已用，20 种协议；无独立 item。121 个 AT2/4 模块无可动子网格，78 件只有延期元数据，目录仅 12 件有标准关节。350 building 与 53 complex 中无 roomKit/complexPlan。InteriorAssetCatalogIndex 仍按包和名称猜。 | I/L 用端口、真实子件、几何接触和授权组合；房型、门窗、楼梯、饰面替换后重验通达。风车吃风，钟读时，窗查扫掠，椅子占座，添柴点火查库存。位置标注不能冒充可动部件。新样例与目录缺口分开验收。 |
| 地形、聚落、室内、区域 | `MacroWorldGraph` 气候为归一值。已有固定锚点、荒野候选、奇观融合、根接地、巨构与流式分块，旧聚落和室内生成入口并存。 | K/L 先用一处受主城禁区、湿度、坡度约束的可采地点贯穿世界种子、资源、导航、卸载和再进入。主城手工身份保留，生态群落按参数生成。逐步替换硬编码场址及同名文件，避免同时移动大型生成器。 |
| 任务、剧情、获得物、经济 | `QuestSignals/SignalWindow`、SeedQuest、Storyline、WorldSources、RewardGrantService、TransactionCoordinator 并存旧任务链与多套 XP/贸易结算。`collectWorldYield` 自己会入库。 | N 让已采集回执推动个人任务、手札和商贸，再试重放。库存已有物时只读事实。世界收成、交易、任务奖各有独立凭证。旧战利品、XP 与长途贸易先按来源对账，未证明等价前不全量切换。 |
| 存档、联机、隐私 | V20 扩展切片、原子库存配对、区域 13 种操作、HostIntentRoutes、RoomPorts 可复用。两个 region key 函数分别服务订阅和持久化。四人网络上限与 24 人含 NPC 团队不同。 | Q/R 持久化新增稀疏状态，区域只用已定义操作；旧存档、切区、读档回滚、晚加入和断线补投影。只下发可见结果，禁止同步隐藏记忆或私有词条。保持冻结契约，不扩同房真人数。 |
| GPU、工作线程、加载 | WebGLRenderer 已用 GPU。三种贪心网格路径含 AO、地形、快速预览差异；多层预算，ChunkWorkerPool 与 FrameUploadQueue 缺启用方。4 处挂水与机构驱动。导入描述时 29 包 42 文件 697 次网格调用。旧产物主包 23.2 MiB、UI 预览 12.2 MiB。 | D/S/T 统一预算输入、验证 worker 与同步等价、回退和回收，先缩掉无用首屏依赖。按缓冲所有权、AO、法线、UV、碰撞与哈希证据共用构网阶段，再删重复算法。Vite 分块大小不等于实际首屏流量。禁止为了消警告全局提高上限。 |
| 内容发布与可观测性 | 展馆有预索引、虚拟列表，素材仍可能在模块求值时提前构网。旧视觉和引擎能力混杂。 | O/P/S 按能力路由，记录调用点、首次可交互、上传与释放。单次精确队列、Hydrogen 实拍预审和独立签收继续按 Skill 20。测试样例不提高全库通过数。 |

### 九组状态的唯一写入者

| 当前分支 | 18 的处理 |
|---|---|
| 料理温度 | 实例记录只存一种起算证据，F 把旧的 `kind/startedAtGameSec` 解释为 B 的只读行。新菜、旧菜、陈列与背包读同一套判定。 |
| V10 餐益 | 旧营养与长休/场次仍由 CookingSystem 扣一次；新保暖、消暑由 M 持有，明确排除重复属性。 |
| 药剂、附魔、行会 | 先给一项来源投影及去重测试，旧 CombatMath 算过的加成不得叠加。未移交字段列入差异表。 |
| DnD 的 unit.conditions | 原引擎仍管该批回合条件。J 映射实际读取项，分类未消费的法术声明；60 个发出、13 个检查是静态线索，不等于 47 个已证实失效。 |
| VFX 与技能标签 | 只读提示，不能授予属性或产生新命中。 |
| 混合战斗 | EffectPlan 提议、EffectTiming 计时、LiveEncounter 存储。B 读取其活动行，不再推进一遍。 |
| main 私有字段 | 18B 接管本例的天气/保暖重复路径，逐字段确认生产读者。未迁移的 utility、旧饮品和写后未读字段逐项标记，禁止直接删档。 |
| 生存 | 先引入有上下界的寒冷暴露、湿润与食物需求供示例使用；体力、饥渴惩罚等全局平衡另议。 |
| 关系、情绪 | 关系记忆由原 NPC/营地保存，读取时转换成候选权重，临时恐惧等可以用效果。永久性格从模板读取。 |

## 4. 并行开发共用接口 v1

这里固定相邻席位之间最小的调用面。文中路径从仓库根起算，省略的目录按派工表写锁查找。ESM 命名导出，纯数据为普通 JSON、有限数、无 getter/函数/引擎对象，拒绝危险属性、重复键与未知操作。服务和查询回调只作为受信构造参数。表编译出错指出定义 ID 和字段，运行拒绝返回 `{ok:false,reason}` 并保持前态。特性关闭或依赖缺失沿原有合法路径并暴露具体原因。每个新增测试含真实调用方、一次成功及一次拒绝，禁止只有快照或源码正则。

### 4.1 键、时钟与事实 A

- `WorldContext.js` 导出 `subjectKey({worldId,kind,id})`，返回 `JSON.stringify([worldId,kind,id])`。三个字段为非空无首尾空白的字符串。id 来自 IdentityIds 或旧实例稳定 ID，地表以生成版本、域、区、格构成局部 ID，端口以宿主实例和端口构成。嵌套键用数组编码。资产 ID 不等于实例 ID。转移保留同一份实例 ID，拆堆从原 ID、事务、份序号派生；不同状态/期限不能直接合堆。
- `subject({worldId,kind,id,tags,values})` 输出只读 `{key,kind,tags,values}`；tags 是去重排序字符串，values 是字段到有限数的表。示例 kind 使用 actor、item、port、cell、site。能力和动作由已有授权查询确认，绝不信任客端 tags。
- `readFrame({worldId,authority,clock,tick,simMs,round,paused})` 输出 `{worldId,authority,tick,gameSec,simMs,round,paused,phase,hour}`，authority 取 solo/host/guest。gameSec 读绝对世界秒，hour 是 [0,24)；simMs 为同一会话的单调模拟毫秒，回合/战斗毫秒留在局内。tick 为已获准的模拟步号，重放时随存档恢复。暂停可重画，不能耗时；旅行跨相按 CalendarRules 的跨界函数结一次，长跳按到期点或解析积分计算。`entityRoll(streams,stream,key,purpose,ordinal)` 返回 [0,1)，用已有命名流分叉，序号来自已提交的决策，不来自绘制帧。
- `worldFact({eventId,type,actorId,sourceKey,targetKey,gameSec,payload})` 返回同字段只读对象。eventId 由权威回执 ID、操作名、目标和序号稳定派生，actorId 是原始 actor ID，天气等无主事实用 null。type 为命名字符串，payload 为字段白名单下的纯数据。只有正确演员的事实才转 QuestSignals，gameHour 为累计 gameSec/3600。服务端拿会话、地区和回执核对，客户端不能直接上送事实。

### 4.2 效果 B

- `StatusEffects.js` 导出 `compileStatuses(definitions)`，返回 `{reduce,query,validate}`。定义 `{id,targets,unit,policy,maxStacks,modifiers,tags}`。targets 为 kind 列表，unit 为 gameSec 或 permanent，policy 为 refresh 或 stack；refresh 的 maxStacks=1。每个 modifier 为 `{field,op,value}`，op 为 add 或 mul。实例行 `{targetKey,effectId,sourceKey,stacks,expiresAt}`，永久期限为 null。受信定义可组成数组，禁止可执行内容和后加载者覆写。
- `validate(rows)` 验证并返回规范化新数组。`reduce(rows,edits,frame)` 返回 `{ok:true,rows,changes}` 或拒绝；edit 为 `{op,targetKey,targetKind,effectId,sourceKey,durationSec?}`，apply 限时用正秒，remove 按同一来源精确移除。先按 `gameSec >= expiresAt` 过期，同目标/效果/来源仅一行，刷新不缩短，叠层封顶；不同来源独立。多条预校验后全成或全退。重复命令由权威回执层拦截，纯 reducer 不保留全局历史。
- `query(subject,rows,frame)` 返回 `{values,tags,active}`，只投影未过期且目标匹配的行，按 effectId、sourceKey 的代码点稳定排序。基础值先加后乘，叠层分别加 n 次或乘 n 次，无隐式四舍五入。active 保留来源与期限。已由旧服务判定存活的行只在本次查询中作为 permanent 输入，严禁写入持久行。战斗转换沿用 EffectTiming 单一换算处。
- F 输出 `mealEffects` 定义数组和 `mealRows(subject,status,frame)`。E 输出 `contactEffects` 数组。跨席 ID 固定为 `food.warm`、`food.chilled`、`actor.warmth`、`actor.heat_relief`、`surface.wet`、`surface.burning`。保暖调 `coldExposure`，消暑调 `heatExposure`，先由环境生成非负底值，修饰后在使用端限界。M 合并定义一次，展馆可独立编译相同子集。

### 4.3 环境、规则和能力

- C 的 `sampleEnvironment({position,climate01,hour,weather,shelter,wind,heatSources})` 返回 `{ambientC,rain01,shelter01,wind,heatC}`。position 用米制 {x,y,z}，wind 用米每秒 {x,z}，shelter 为 [0,1]，热源是 `{key,position,radiusM,deltaC}` 数组。查询限定同一空间域和有效视线，热源表按键排序。气候、天气名、环境摄氏度分离。只缓存稳定地貌，室内、高度、火、天气每次重采样。
- E 的 `resolveContacts({fact,frame,subjects,neighbors,environment,limits})` 返回 `{edits,intents,cues,truncated}`。subjects 为主体数组，neighbors(key) 给同域可达的键数组；environment(key) 给 C 的结果；limits 给 maxDepth、maxVisits。`contact.heat`、`contact.water`、`contact.cold` 和 `contact.wind` 使用有向接触，入口为 targetKey。最少实现干木受热、湿木抑燃、雨灭火及风车驱动；风车速度是投影，不能改权威库存。表面变化只提建议，点燃壁炉仍过燃料和烟道。稳定广度顺序，按根事件、规则、目标去重，灭火优先，同一步不自激。超限返回可观测截断，禁止部分扣费和无限递归。对未加载区域不扩散。
- G 的 `chooseIntent({self,known,candidates,frame,roll})` 接受投影后的主体、限时本地认知、领域提供的合法候选和按用途取样函数。候选 `{id,verb,targetKey,score,features}`，features 为数值表；返回 `{id,reasons}` 或 null，调用方按 id 找回原候选并重验。智力不能揭开隐身或绕过阵营、耗费、碰撞。NPC 和玩家走同一个授权器。
- I 的 `facilityInputs(atomicWorld,frame)` 返回 `{heatSources,contacts}`，contacts 为上面的事实。`requestFacility(atomicWorld,actor,intent)` 只接受可追溯的域命令；重走 InteractionAuthority、租约、距离、库存和机构扫掠。K 的地点绑定返回 A 的 subject。L 复用原子声明与 I 约定的现有 `door/open/close`、`control/activate/reset`、`seat/sit/leave`、`fuel/deposit`、`light/light/extinguish`。表现不完整时不展示虚假动作。战斗中维持默认拒绝，只有通过合法战斗动作与回执的白名单环境作用可以进入接触链。
- F 的 `servingFact(receipt,context)`、I 的设施回执、J 的命中回执、K 的收成回执统一产生 A 的事实。`meal.consumed` 用食物 sourceKey、演员 targetKey、payload.temperature = warm/chilled/null，`resource.gathered` 含 payload.siteId、itemId、quantity、credited，`facility.changed` 含 payload.portId、verb。可选注入 `onFact(fact)`，仅收成功且首次提交，不能从 HUD、动画、客端或读档倒推。没有合法回执就不派生。

### 4.4 会话、保存与反馈

1. M 的 `createWorldSystems({worldId,authority,subjects,neighbors,environment,request,onCommitted})` 每个活动世界创建一次。subjects(key) 返回主体或 null；request(intent) 调用已有领域授权；onCommitted(fact) 为 N 的幂等消费者。公开 `accept(fact)`、`advance(frame)`、`inspect(key,frame)`、`snapshot()`、`prepare(snapshot)`、`view(keys)`、`dispose()`。回调由组合根注入，领域层不 import app、渲染或大包。生产者在领域提交后交一次，系统在安全边界结算，反馈产生的意图最早下一步受理。禁止再调任何 clock.tick。
2. 按现有命令序号/事务凭证拦重，用会话内有界待处理队列、按来源水位和必要的稀疏异常保存，不能只靠本帧 Set 或丢掉旧 ID 就重发奖。相同 ID 不同载荷拒绝。收件校验、派生状态、确认水位同批提交；无效输入不改前态。外部服务已提交时，消费者失败保留同凭证待重试，绝不重做原扣费。只有首次结算生成下游事实。纯显示回调失败不回滚游戏。存档要覆盖已收未结或先排空。
3. `snapshot()` 只存 `{version:1,worldId,revision,...}` 新增稀疏事实状态及必要水位。`prepare` 先完整验证，返回 `{apply,rollback}`。Q 在 `extensions.tier0Services.worldSystems` 接入，兼容旧袋缺字段和先读档后建世界。已有营地、食物、机构、条件不再抄一份。地区变更只用符合现有语义的 operation，超出协议的状态留在该切片按区索引；禁止借任意 world.flag 冒充地形编辑。
4. `view(keys)` 返回 `{version:1,worldId,revision,subjects:[{key,tags,values}]}`，只暴露许可字段。R 由主机按身份与区域再次裁剪、验证代次，首连与重连给快照，丢序求重建。客户端只读投影；过旧、错房、不可见、卸载后迟到的更新全部丢弃。若旧协议无合法扩展位，先做明确协商或禁用该投影并报告，禁止绕过验证器、塞进无关字段。
5. N 的 `createConsequences(ports)` 返回 `{consume}`，consume(fact) 将领取、商贸与任务证据交既有权威服务及 SignalWindow。无人物的自然事件不直接推进个人任务。发奖失败可按同一 claimKey 重试，绝不重新执行交易。

### 4.5 旧实现退出条件

- 对 `createCausalRng`、`createNeutralDeterministicRng`、`V10SeededRng`、`createLifeAiSeededRng`、`createForkedDeterministicRng`、`createPopulationSubstreamRng` 逐一标出存量存档对应的生成版本、首次调用与抽样顺序。相同输入能复刻才替换旧版本，否则保留只读兼容路径。新地点从 A 的流派生。
- 构网先比较 `meshWithBakedAO`、`buildGreedyVoxelGeometry`、`fastBuildGreedyGeometry` 的输出用途。统一统计、VisualBuffers 和上传所有权，比较相同体素的可见面、色彩、阴影和碰撞，再提取等价的面合并部分。BudgetProfile 给上限，场景可见性决定工作集，距离档只在额度内分配，worker 不独立提高档位。
- 各状态迁移按“记录旧查询与新查询差异、回放同一份存档、切换唯一读写者、观察兼容窗口、删除旧实现”推进。比对阶段只计算候选值，不能同时提交新旧两份结果。未知旧字段原样往返，未知新定义拒绝并指出来源。

## 5. 合流、展馆与验收

| 波 | 责任 | 交棒条件 |
|---|---|---|
| 1 A–D | 时空与身份、效果、环境、工作线程 | 独立纯接口与故障回退可用 |
| 2 E–H | 反应、餐食、行为、动作与穿戴 | 使用上一波真实导出，提供有效与拒绝样例 |
| 3 I–L | 设施、双模式战斗、地点、建筑 | 通过已有服务的实际入口，拒绝虚假能力 |
| 4 M–P | 会话结算、任务与交易、展馆界面、布景 | 前两席以回调隔离，后两席只共享已有布景加载接口 |
| 5 Q–S | 存档、联机、加载与构建分析 | 分别证明旧档与异常回退、访客只读、可复测性能证据 |
| 6 T | Astra 18B 组合根与端到端复审 | 同一实例和种子贯穿单人、主机、访客、读档、卸载，开关可回退 |

**展馆**。O 是 `asset-viewer.html` 和 `assetViewerApp.js` 唯一写者，去掉面向用户的版本标签，保留内部 craftTier、检索、深链和批注。使用构建期能力标记让 42 个真天气预览默认可见，其余 108 个替代占位按“设置 / 高级”显示，未索引时同规则。动态天气、温度与状态来源、机构、人体穿戴均走真实驱动。P 独占离线烘焙和原布景加载器，Option A 阶梯微体素草坡、植被包精树和按包围体外推净空，不拉大主体、不在浏览器同步构树。若已有平行展馆分支，直接认领 O/P 对应路径一次，禁止再开第二份。主控串行重烘产物、检查索引缓存失效、手机安全区、外置动作栏、已提交批注和首次交互。实拍先过本地 Hydrogen 与独立签收。

**执行约束**。JSON 顶层为数组，全部相对路径是精确文件名。各席连同本计划一并派发，`dependsOn` 是实现依赖，整波通过后下波从新基线开工。每波最多四写席。所有新增依赖指向早波或已有模块，禁止同波要求邻席临时加口。新文件、旧文件和测试均按写锁验差集，缺口反馈主控。旧文件修改限调用点和必要适配，不做无关格式化。例子本身是可导入数据或调用已有服务的测试，测试名见各席命令；不直接造正式包。每席的小测试和双严检都要跑，前后对比记录既有错误，不改门禁遮掩。大包实建、布景重烘、根测试、构建由主控严格串行。旧 `eng:fleet` 面向早期 files/test 格式，本轮用下面的独立核验，不能用旧波通过冒充 18 通过。S 只改 ui-preview.html 和该预览应用的依赖，O 只改 asset-viewer.html 和展馆侧路径。

**主线接入点**。T 在会话创建/恢复时注入，`main.js` 只留依赖、选项和清理，`UnifiedWorldRuntime` 独占推进，`SessionFrame` 保留票据。`SessionServices` 独占保存接线。R 通过主机已有构造路径注入。处理时钟暂停、房间切换、角色切换、跨日旅行及导航重建；清理时解绑、取消异步回调、归还 GPU 租约。新内容示例只在显式声明或测试/展馆选择时启用。既有同域对象和合法配方应能直接使用新能力，无需按资产 ID 在 main 新增分支。

**18B 拒收条件**。任一生产导出仅被单测 import、访客能改状态、重复结算、错种子读档、联机泄露、静态道具冒充可动、丢失批注、工作线程改写地貌或缺对照数据却宣称提速，均不算完成。用同种子比较帧切分、暂停/旅行、同事件两次、不同事件同目标、断线重连、冷启动与销毁前后。性能按相同设备、视角、种子和质量档，记冷/热启动首次可交互、初始传输字节、帧耗时分位数、draw calls、上传字节和资源余量；分离 GPU 与 CPU 证据。

**主控串行终验**。先各席定向命令，后 `eng:contracts`、`eng:health`、`eng:packs`、`eng:routes`、`eng:world`、`eng:quests`、`eng:quest-scripts`、`eng:atoms`（另记 strict 实物缺口）、`eng:review`（另记 strict 签收）、`node --test --test-concurrency=1 tests/*.test.js`、L10-04 / WP-00-06 / WP-01-06、双构建、变更文件双严检、`git diff --check` 逐条留结果。先在同基线核实旧失败，不能用空目录、放宽预算或删断言换绿。18A 只作文本与清单自检。

**下一阶段**。有实际消费者和迁移对照后再删除旧计时器、旧 RNG、全量表面分支、旧 XP 和网格实现。包写锁释放后按调用栈逐包移走顶层 build，补真实 item、关节、穿戴、RoomKit 和巨构；继续做大地图分区物理、复杂流体、破坏、布料碰撞、更多 AI 行为、全量技能映射及硬件分档。WebGPU 和独立资产构网 worker 以等价性和实测收益决定，避免维护两条渲染事实来源。

## 6. 接手时的最短路径

`docs/engineering/astra_turn18_fleet.json` 每条自带授权、必读文件、验收命令与样例。主控只交对应行和这份计划。先合并早波经验证的导出，再开依赖席。O 和 P 互读的仅是基线已有接口，保持签名。P 的 `hostGeneratedPaths` 只由宿主串行重烘，按同一写锁核对，不能遗漏二进制与配套清单。S 的 `hostAcceptanceCommands` 在双构建完成后运行。仅允许以下两条布景产物作为 P 的宿主写入例外，分别为 `public/art/gallery-diorama.bin` 和 `public/art/gallery-diorama.json`。其余授权路径均为上限，实际修改按需取子集。

**新机制的参考数据**。例如以下效果使食用者在相同环境下的寒冷暴露减半，测试例的时长由消费规则传入；食物是否冒汽仍由它自己的出餐时间决定。相同定义、相同来源反复命中只能刷新，合法重复与同一回执重放分开处理。首例只是可替换的平衡配置。

```json
{"id":"actor.warmth","targets":["actor"],"unit":"gameSec","policy":"refresh","maxStacks":1,"modifiers":[{"field":"coldExposure","op":"mul","value":0.5}],"tags":["warmth"]}
```

**快速核验**。在仓库根目录运行；计数包含两条宿主生成物。工作树提交前还要把该席实际新增、修改、删除和改名两端与它的精确授权取差集，发现越界不合流。

```sh
node --input-type=module -e '
import fs from "node:fs";
import assert from "node:assert/strict";
const jobs=JSON.parse(fs.readFileSync("docs/engineering/astra_turn18_fleet.json","utf8"));
const ids=new Map(jobs.map(j=>[j.id,j])), paths=new Map(), waves=new Map();
assert.equal(ids.size,jobs.length);
for (const j of jobs) {
  assert(["neon-xhigh","astra"].includes(j.worker) && Number.isInteger(j.wave) && j.wave>0);
  for (const f of ["dimension","title","brief","referenceExemplar","authorization","writePaths","readRefs","acceptanceCommands"]) assert(j[f]?.length,f);
  for (const id of j.dependsOn) assert(ids.get(id)?.wave<j.wave,id);
  waves.set(j.wave,(waves.get(j.wave)??0)+1);
  assert(waves.get(j.wave)<=4);
  for (const p of [...j.writePaths,...(j.hostGeneratedPaths??[])]) {
    const k=p.normalize("NFC").toLowerCase();
    assert(/^(src|tests|docs|scripts|public)\//.test(k)||["asset-viewer.html","ui-preview.html"].includes(k),p);
    assert(!k.includes("..")&&!/[\\*?]/.test(k)&&!paths.has(k),p);
    assert(!/^src\/(contracts|content\/packs)\//.test(k)&&!k.endsWith("dispatchedannotations.json"),p);
    assert(k!=="src/main.js"||j.worker==="astra");
    paths.set(k,j);
  }
}
for (const j of jobs) for(const p of j.readRefs) {
  const owner=paths.get(p.normalize("NFC").toLowerCase());
  assert(fs.existsSync(p)||(owner?.wave<j.wave && j.dependsOn.includes(owner.id)),p);
}
console.log(jobs.length,paths.size,Object.fromEntries(waves));
'
```
