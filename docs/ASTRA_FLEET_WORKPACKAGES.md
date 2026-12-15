# 五路并行开发与主线合流

起点为 ac70e0f 加本轮通过验收的关节、口腔与网格修正。以下保留拆分时的任务书，现行接入方式和验收范围见[合流说明](UNIFIED_WORLD_SYSTEMS_BLUEPRINT.md)。先读 [统一蓝图](UNIFIED_WORLD_SYSTEMS_BLUEPRINT.md)，每位负责人只创建自己表中列出的文件。表中路径相对仓库根，函数和类均为 ESM 命名导出，冒号右侧为返回值，`new` 表示导出的类。测试直接从对应文件导入。每个工作包必须能在其他四个包完全缺席时交付。

## 并行规则与公共数据

- 只读现有源码。禁止修改入口、索引、清单、契约、依赖、配置、既有测试、工程脚本、内容包、pilot、本文和其他组文件。不创建公共类型文件或共享测试夹具。组内可互相导入，组间只传下列普通对象或注入函数，联调时由主线接线。工作组不提交、不推送、不生成 dist。
- 共享约定以 [空间](../src/contracts/Spatial.d.ts)、[时间](../src/contracts/Time.d.ts)、[事件](../src/contracts/Events.d.ts)、[战斗](../src/contracts/Combat.d.ts) 为准。下列为模块间投影，不增加冻结接口字段。所有 Id 为稳定非空字符串，数字有限，角度用弧度，`Vec3={x,y,z}` 单位米，+Y 向上。可选字段用 `?`，空引用显式返回 null。数组按 ID 以代码单元序稳定排序，动作目标保留主目标在首位。
- 主机喂入 `Frame={tick,simMs,dtMs,gameSeconds,interval,date,weather,revision}`。前三项为整数，simMs 为步末时间，dtMs 已缩放。interval 为 TimeInterval 或 null，date 为 CalendarDate。游戏日期只从 WorldClock 来。暂停不推进模拟，不把呈现帧累计成游戏日。距离降频仅合并未消费时长。随机输入用 `roll(key):number`，同一键固定返回 [0,1)，禁用全局随机流、系统时间和加载顺序作为玩法输入。
- 通用结果 `Result<T>={ok:true,value:T}|{ok:false,code,reasonZh}`，失败无副作用。状态类提供 `serialize():Save`、`restore(save):void`，Save 为 `{schemaVersion:1,data}` 的深拷贝，内部按 ID 排序，只存 JSON 数据。校验后原子替换，拒绝未知版本。相对时长、已提交动作及去重游标必须入档。纯函数、相机、视图、材质和模型适配器不入档。持有资源的类提供幂等 `dispose():void`。
- 主机按 simMs 升序、priority 降序、actorId、commandId 排序。通过控制权和 revision 校验后才提交。一个 commandId 只能有一份裁决，重复投递返回旧结果，相同 ID 不同内容拒绝。只有成功的 DomainEvent 能产生后续状态，每个消费者各自按 eventId 去重。命令来源由主机绑定，客户端不能自行指定权限。

### 接缝字典

~~~text
Actor    = {actorId,pos:Vec3,alive,hpRatio,role,parts:string[],brokenParts:string[],equippedIds:string[],availableActions:string[]}
ActionIntent = {commandId,actorId,skillId,targetIds:string[],targetPoint:Vec3|null,partId?:string,simMs,priority,expectedRevision,comboActorIds?:string[]}
ActionTimeline = {commandId,actorId,skillId,actionId,clip,startMs,activeAtMs,recoverAtMs,endMs,phase,settled,elapsedMs}
Telegraph = {id,sourceId,commandId,shape,origin:Vec3,dir:Vec3,radiusM,innerM,angleRad,resolvesAtMs,targetActorIds:string[],requiredPart?:string}
Callout  = {id,telegraphId,severity,calloutKey,targetSquads:number[],targetActorIds:string[]}
Spawn    = {regionId,campId,biomeId,ring,allowedTiers:number[],center:Vec3,radiusM,capacity,anchors:Anchor[]}
Anchor   = {id,kind,pos:Vec3,slots,roofed}
Appearance = {actorId,speciesId,biomeId,tier,morphHash,paletteId,equippedIds:string[],appearanceHash}
Join     = {commandId,actorId,controller,peerId:string|null,companionId:string|null,role,squadIndex,expectedRevision}
Dialogue = {actorId,lineZh,optionIds:string[],tellZh:string|null,expiresAtMs:number|null}
Decision = {actorId,kind,anchorId:string|null,destination:Vec3|null,clip,action:ActionIntent|null,dialogue:Dialogue|null}
ViewPort = {eyeWorld():Vec3,gripWorld():Vec3,setFirstPerson(enabled):void,viewmodel:THREE.Group}
~~~

`phase` 为 WINDUP / ACTIVE / RECOVERY / DONE / CANCELLED，区间左闭右开。`shape` 为 cone、circle、line、ring、stack、spread、tether，dir 为单位方向，线形半宽取 radiusM、长度取 innerM，环形取内外半径。`severity` 为 INFO / HIGH / CRITICAL。`tier` 为 0–4，`ring` 为 R0–R3。`controller` 为 human 或 npc_ai，`role` 为 TANK / HEALER / DPS / SUPPORT / CC，squadIndex 为 0–3。`Decision.kind` 为 idle / move / interact / signal / combat / talk，每步只有一个主意图。内部记忆、隐藏幸运、欺骗决定与 NPC 真实动机不能出现在公共对象中。

| 生产方 → 消费方 | 交接约定 |
|---|---|
| C → B → E | 拓扑给 Spawn，B 生成 Appearance。主线用 speciesId 和 morphHash 查身体定义，按已验证 ID 取装备。E 不重掷外观。 |
| B、C、D、玩家 → A | 全部交 ActionIntent。主机转译 Decision 的移动与交互。B 控制营地，D 控制未招募居民，C 控制已入队 AI，真人输入优先且只控制自己的槽。 |
| A → C、B、E | 公开 ActionTimeline、Telegraph、撤销 ID 及已提交事件。C 产生 Callout，B 更新部位能力，E 按 clip 与 elapsedMs / 1000 取样。C 的首领预告与 A 按同一 commandId 合并。 |
| D → C，B → D | 招募交 Join，成功才切换控制者。B 的交涉与 D 的谈话共用 Dialogue 给 UI，结果走各自确定性规则。 |
| E → A | 只交 ViewPort。A 拥有相机和绘制顺序，E 拥有骨骼、影子代理和手部。相机不通过名字遍历角色网格。 |

## WP-A · 混合战斗、技能与双视角

只读 [战斗服务](../src/domain/combat/CombatService.js)、[动作注册表](../src/combat/CombatActionRegistry.js)、[轨道相机](../src/controllers/CameraOrbitController.js)。只写下表。

| 文件 | 必须导出与行为 |
|---|---|
| `src/combat/hybrid/HybridSkillCatalog.js` | `compileSkills(definitions,lookupAction):Map<string,Skill>`、`availableSkills(catalog,actor,context):Skill[]`。拒绝未知服务动作、负时长、非法成本、重复键和循环连招。 |
| `src/combat/hybrid/CombatClockController.js` | `new CombatClockController({mode})`，`setMode(mode,authorized):Result<string>`、`advance(realDtMs,{planning,speed}):{simMs,dtMs,roundsCrossed}`。保留小数余量，禁二次倍率。 |
| `src/combat/hybrid/ActionTimeline.js` | `startTimeline(intent,skill,startMs):ActionTimeline`、`sampleTimeline(timeline,simMs):ActionTimeline`、`crossedPhases(timeline,fromMs,toMs):string[]`。创建时处理零前摇，跨步不漏生效点。 |
| `src/combat/hybrid/CombatImpact.js` | `defenseAt(defense,simMs):'parry'\|'dodge'\|'guard'\|'none'`、`projectImpact(state,receipt,skill):{state,brokenParts,staggered,linkDelta}`、`resolveSurfaceChain(seed,neighbors):string[]`。按已提交有效命中更新扩展状态，元素传播最多三跳。 |
| `src/combat/hybrid/CombatActionPipeline.js` | `new CombatActionPipeline({catalog,combat,readActor,contact,reserve,release,settle,advanceRound})`，`submit(intent):Result<ActionTimeline>`、`cancel(commandId,reason):Result<ActionTimeline>`、`step(frame,mode):{timelines,telegraphs,cancelledIds,receipts}`、`move(command):CombatMoveResult`。保存队列、连携、部位、韧性和剩余冷却。 |
| `src/controllers/PerspectiveRigController.js` | `new PerspectiveRigController({orbit,camera,view,sweep,raycast})`，`toggle():void`、`setIdealDistance(m):void`、`push(profile):void`、`pop():void`、`update(dtSec):{mode,blend,near,fov,eye}`、`aim(rangeM):{point,blocked}`、`renderViewmodel(renderer):void`。 |
| `tests/hybrid-combat-camera.test.js` | 用 node:test 和真实 Three 相机验证下列场景，服务替身记录调用次数，另有一例接真实 CombatService。 |

`Skill={skillId,actionId,domain,clip,windupMs,activeMs,recoveryMs,cancelAfterMs,cooldownMs,cost,requiredPart?,telegraph?,impact,requires}`。cost 对齐 CombatActionCost，impact 含 poise、part、link、element，requires 由职业、姿态、种子解锁、部位和人数谓词组成。每类至少一条可执行定义，覆盖战技、姿态、元素、符文、主副职业、种子能力、防御、破坏和协力。技能只映射已注册 actionId，缺能力不伪造命中。

`readActor(id):Actor`，`contact(intent,frame):{touching,defense}`，`reserve(intent,skill):Result<string>` 返回主机预留号，`release(token)` 与 `settle(token,receipt)` 互斥且幂等。2–4 人连携同一预留，资格、范围、连携值全过才开始。生效帧复核部位与控制权，调用 `combat.resolveAction({commandId,actorId,actionId,targetIds,targetPoint,enforceTurnOrder})`。返回原 CombatActionResult，服务独占资源扣除、命中、伤害、法术位和 HP。没有接触、被打断或服务拒绝时释放预留。即时模式亦检查 getBudgetSnapshot，每跨 6000 ms 只委托 `advanceRound(roundIndex)` 一次。移动走 combat.move。联机慢放需主机批准。

**独立验收** 执行 `node --test tests/hybrid-combat-camera.test.js`。

1. REALTIME 1 倍、ACTIVE_PAUSE 0.05 倍、TURN_BASED 规划暂停与执行 1–2.5 倍。跨越三段、连续切换、重载、撤销与重复命令均不得重复结算。回合显示向上取整，底层保留毫秒。
2. 测 180 ms 招架和 280 ms 闪避的两侧边界、回合反应、取消窗口、资源耗尽、断翼、三跳封顶、多人连携有人退出和唯一生效帧。时钟独立于受击停顿。
3. V 与滚轮进入 <0.65 m，退出 >0.95 m，220 ms 过渡中可反向。保留理想距离、偏航、锁定和对话栈。碰墙只缩臂。眼点阻尼、近裁剪、FOV 见蓝图。准星与手锚两段遮挡都要检查。独立手部绘制恢复渲染器状态，切镜不重启攻击。

## WP-B · 营地、物种进化与交涉

数据和阈值遵循 [14](voxel_v3_skills/14_LIVING_MONSTER_ECOLOGY_AND_AI.md)，只读现有动作库、时钟与装备目录。只写下表。

| 文件 | 必须导出与行为 |
|---|---|
| `src/ai/ecology/SpeciesEcology.js` | `SPECIES`、`BIOME_MORPHS`、`validateSpecies(spec):string[]`、`scheduleAt(spec,frame,role,anchors):{activity,anchorId,clip}`。含五族、八时段和天气回退。 |
| `src/ai/ecology/VariantSpawner.js` | `rollCamp(spawn,{roll,species,worldRarity,loadouts}):{actors:Actor[],appearances:Appearance[],claims:string[]}`、`promoteSurvivors(camp,dayEvent,worldRarity):{camp,claims}`。同族唯一名额先向主机申请，按稳定顺序批准后物化。 |
| `src/ai/ecology/CampPerception.js` | `cadenceHz(distanceM,inCombat):number`，0 指时段更新。`sense(memory,stimuli,dtMs):{memory,state,lastKnown}`、`allocateSight(actors,cursor):{ids,cursor}`。每帧合计 ≤4 条视线，观察和声音均记录时刻。 |
| `src/ai/ecology/MoveRepertoire.js` | `MOVE_MATRIX`、`selectMove({actor,target,moves,ready,role}):Move\|null`。仅选具备动作、部位、装备与预算的组合，平分取 skillId 较小者。 |
| `src/ai/ecology/MonsterTactics.js` | `assignRoles(members,observations):Record<string,string>`、`decideMonster(actor,context):Decision`。低智本能、中智黑板、高智评估与谈判。 |
| `src/ai/ecology/MonsterParley.js` | `openParley(leader,context):{privateState,dialogue:Dialogue}\|null`、`resolveParley(privateState,choice,context):{outcome,proposal,dialogue}`。proposal 仅申请代价和通行权，不直接写账。 |
| `src/ai/ecology/CampSimulation.js` | `new CampSimulation({roll,observe,reachable,ready,loadouts})`，`mount(spawn,roster):void`、`consume(event):void`、`step(frame,players):{decisions:Decision[],sounds,appearances:Appearance[]}`、`unmount(campId):Save`。保存锚点租约、哨声、搜索记忆、晋升和日切游标。 |
| `tests/monster-ecology-ai.test.js` | 固定随机键、模拟世界时间与视线查询，覆盖物种、决策、异步加载顺序和存档。 |

`observe(actorId):Stimulus[]` 仅返回可知的 `{kind,origin,sourceId,simMs,strength,occlusion}`，`reachable(actorId,pos):boolean`，`ready(actorId,skillId):boolean`，`loadouts(speciesId,biomeId,tier):string[]`。武器与天生动作按 [14 的 12×9 稀疏矩阵](voxel_v3_skills/14_LIVING_MONSTER_ECOLOGY_AND_AI.md) 过滤。声音只有完成示警后才能传播。生态私有状态按 actorId 挂接，出队只交公共投影。

**独立验收** 执行 `node --test tests/monster-ecology-ai.test.js`。覆盖 28、65、140 m 的边界，20 / 5 / 0.5 Hz 与远处时段回放，雨天避雨、哨兵轮值、物品争用、伪装遮挡、1399 ms 打断与 1400 ms 号声、45 m 衰减。验证 T0–4 上限、跨日与领主并发争用、五地域、断尾、无可用动作、三档智力、八秒谈判、诈降有征兆、私有字段不外泄。同种子逆序加载与读档后公共结果逐项相等。

## WP-C · 城镇与野外拓扑、混编团队

复用 [HubTopology](../src/world/HubTopology.js)、[固定场址](../src/world/FixedHubSitePlans.js) 和 [联机契约](../src/contracts/Multiplayer.d.ts)。只写下表。

| 文件 | 必须导出与行为 |
|---|---|
| `src/world/topology/SettlementTopology.js` | `createSettlementTopology({fixed,secondary,frontier,roads,protectedPolygons}):Topology`、`classifyFootprint(topology,footprint):{ring,density,allowedTiers,blocked,reason}`。读取真实五核心，额外城镇来自配置。 |
| `src/world/topology/WildernessPlanner.js` | `planRegion({region,topology,roll,sampleTerrain,progress,tide}):Spawn[]`、`canPursue(topology,from,to):boolean`。固定候选、跨边界去重、整片占地检查，追击线段也受保护区限制。 |
| `src/party/raid/RaidRoster.js` | `new RaidRoster({raidId,commanderId})`，`join(request):Result<Slot>`、`leave(actorId):Result<Slot>`、`handoff(actorId,controller,peerId):Result<Slot>`、`order(issuerId,order):Result<Order>`、`list():Slot[]`。四队各六槽，空槽不构造假演员。 |
| `src/party/raid/ThreatTable.js` | `new ThreatTable({enemyId})`，`consume(event):void`、`taunt(actorId,simMs):void`、`choose(frame,candidates):string\|null`、`score(actorId):number`。每敌一表，只读已结算事件。 |
| `src/party/raid/BossMechanics.js` | `new BossMechanics({phases})`，`step(frame,boss,slots):{telegraphs:Telegraph[],callouts:Callout[],cancelledIds:string[]}`、`interrupt(commandId):string[]`。血量与时间触发去重，保存待决危险区。 |
| `src/party/raid/RaidCompanionBrain.js` | `decideCompanion({frame,actor,allies,enemies,order,telegraphs,callouts,threat,ready}):Decision`、`requiredParticipants(base,living):number`。10 Hz 使用与真人相同的公开信息。 |
| `tests/world-topology-raid.test.js` | 真实核心和合成边界地形，模拟 1、6、7、24、25 人与重连，保存前后对比。 |

`footprint={center:Vec3,radiusM}`，`region={regionId,min:Vec3,max:Vec3}`，`sampleTerrain(pos):{biomeId,slope,walkable,waterLevelM,features:string[]}`。先生成边缘候选，再按最小间距和稳定优先级消解，归属按中心所在半开区间。环带参数按蓝图，重叠取更严规则。高稀有度、物种和外观留给 B。不得改动固定城坐标。

`Slot={slotId,squadIndex,actorId,controller,peerId,companionId,role}`，slotId 取 A0–D5。NPC 无 peerId，真人掉线托管保留 actorId 和原归属，不新增同伴。`Order={commandId,targetSquads,stance,flagPos,focusTargetId}` 由团长或授权队长下达。`ready` 与 B 一致。危险优先于指令，指令优先于职责。事件载荷由主线投影为 `{enemyId,sourceId,effectiveDamage,effectiveHealing,support,role}`。仇恨增量为伤害乘坦克 3.5 或其他 1，加有效治疗 ×0.45 和支援。嘲讽锁 3000 ms，值为当前最高 ×1.15+50，失联每秒乘 0.92。

**独立验收** 执行 `node --test tests/world-topology-raid.test.js`。覆盖路边 35 m、城外 220 / 900 m、斜穿保护区、坡面、水线、海岸退潮、火山、遗迹和未解锁深井。测混编满员、重复成员、越权命令、断线恢复、近远仇恨 1.10 / 1.30 倍换目标、有效治疗、失联衰减和死者清理。单人能完成集合，24 人能分散，治疗救急、换坦、支援打断、输出控仇恨。阶段跨阈值触发一次，破坏部位、打断和读档均不遗留幽灵预告。

## WP-D · 两层居民与可选本地对白

只读 [居民注册表](../src/domain/population/LivingPopulationRegistry.js)、[生计日程](../src/domain/population/ResidentScheduleAndLivelihoodService.js)、[同伴](../src/extensions/companions/CompanionsAndAffinityFeature.js) 与 [知识边界](world_bible/07_factions_and_epistemic_boundaries.md)。只写下表。

| 文件 | 必须导出与行为 |
|---|---|
| `src/ai/npc/LivingNpcActor.js` | `createNpc({resident,authored,stats,inventoryId}):Npc`、`promoteNpc(npc,event):Npc`。两层共享原 actorId、阵营、日程、库存、战斗和记忆引用。 |
| `src/ai/npc/NpcUtilityPlanner.js` | `rankGoals(npc,context):{goalId,score}[]`、`planNpc(npc,context,{maxDepth,maxNodes}):{steps,expanded}`、`decideNpc(npc,context):Decision`。有界搜索，超限仍交可执行单步。 |
| `src/ai/npc/WitnessAndDisposition.js` | `new WitnessAndDisposition({lineOfSight,reportRadiusM})`，`observe(event,witnesses):{witnessIds,stance,reportId}`、`report(reportId,guardId):Result<{factionId,bountyDelta}>`、`stance(actorId):string`。目击、抵达报案、立案分开。 |
| `src/ai/npc/NpcKnowledge.js` | `publicFacts(npc,facts,flags):Fact[]`、`composeDialogue(npc,context):Dialogue`、`makeFlavorRequest(npc,dialogue,context):FlavorRequest`。先过滤再组句，任务选项保持作者原文。 |
| `src/ai/npc/LocalNpcLlmAdapter.js` | `new LocalNpcLlmAdapter({enabled,provider,endpoint,transport,timers,validateLine})`，`suggest(request,performance):{immediate:Flavor,candidate:Promise<Flavor>,cancel:Function}`。无外部依赖，默认关闭，取消与异常都完成为原句。 |
| `src/ai/npc/LivingNpcEngine.js` | `new LivingNpcEngine({registry,schedules,affinity,dialogue,readInventory,planner,llm})`，`step(frame):Decision[]`、`interact(request):Result<Interaction>`、`consume(event):void`、`get(actorId):Npc`。招募回执成功后移交 C，离队恢复当前时段。 |
| `tests/living-npc-ai.test.js` | 同一套用例跑两层居民。使用虚拟时钟和模拟传输，禁启动模型、下载权重或发真实请求。 |

`Npc={actorId,tier,ceiling,factionId,inventoryId,scheduleId,combatPresetId,essentialPolicy,stance,controller}`。普通居民 tier=1，剧情 tier=2。`Fact={id,layer,lineZh,knownBy,requiredFlags}`。L1–L2 仍须有获知来源，只有获授权的剧情居民可用 L3，L4 永禁。招募、救命、重大案件或三次有效馈赠可加深居民经历，不能凭升级获知新秘密。

`request={commandId,actorId,npcId,verb,expectedRevision,optionId?}`。`verb` 为 fight / trade / talk / recruit。`Interaction={kind,action:ActionIntent|null,join:Join|null,dialogue:Dialogue|null,trade:Quote|null}`，`Quote={inventoryId,itemIds,revision}`。每次只填一个分支。成交、战斗、通缉和招募由主线交给权威服务，拒绝返回原因。剧情 NPC 可击倒或由继任者接替，不能丢失任务线。

`FlavorRequest={actorId,styleTag,allowedFacts,recentMemories,fallbackZh,playerText?}`，`Flavor={source,lineZh,intent}`，source 仅 deterministic / local，intent 仅 CHAT、RUMOR、TRADE、GIFT、RECRUIT、THREATEN、UNKNOWN。模型只能给下一句风味或供确认的枚举。禁止提交命令和修改已读内容。`transport({provider,endpoint,body,signal,onFirstToken}):Promise<string>` 由宿主注入，支持 Ollama、llama.cpp、MLX，限定用户启用的本机回环地址与端口，拒绝跳转。`performance={inCombat,frameMs:number[]}`。首字 600 ms、总计 1400 ms，近 30 帧 P95 >22 ms 或战斗中跳过。最多四条事实、两条公开经历，生成句 ≤42 字。禁数字、私有数值、越界事实、额外字段，无法确认内容即回退。

**独立验收** 执行 `node --test tests/living-npc-ai.test.js`。测四入口、日程冲突、见证遮挡、同案多见证只计一次、敌对与和解、关键居民击倒、晋升保留原身份、招募失败回滚、GOAP 循环上限、未知事实和公开存档隔离。模型禁用零调用，超时、迟到、取消、断线、坏 JSON、捏造隐情和越界地址均立即有可用首句。开关模型后重放同一输入，世界存档逐字相同。

## WP-E · 玩家、穿戴、第一人称手部与九通道

只读 [12 穿戴](voxel_v3_skills/12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md)、[13 材质](voxel_v3_skills/13_SPECIAL_SHADERS_SLIME_AND_EMISSIVE.md)、现有骨架求解、布料和材质服务。只写下表。

| 文件 | 必须导出与行为 |
|---|---|
| `src/avatar/PlayableAvatarRig.js` | `createPlayableAvatar({actorId,raceId,heightScale,bodyBuildId,channels}):Avatar`。复用 createContractCharacterRig3D 和标准挂点，禁止另造骨名表。 |
| `src/avatar/AvatarActions.js` | `AVATAR_ACTIONS`、`sampleAvatarPose(avatar,{clip,elapsedMs,speed,aimYaw,aimPitch}):void`。从绑定姿态求解，31 个通用动作键给出人形动作或显式能力回退，包含十类攻击映射，另有防御、闪避、硬直与施法。 |
| `src/avatar/WearableMounts.js` | `new WearableMounts({avatar,fitResolver,attachmentResolver,channels})`，`equip(descriptor):Result<{itemId,slot}>`、`unequip(slot):boolean`、`applyAppearance(appearance,lookup):Result<string[]>`、`update(dtSec,distanceM):void`。原子校验、遮罩重算、换装回收。 |
| `src/avatar/FirstPersonViewmodel.js` | `createFirstPersonView(avatar,channels):ViewPort`，另含 `sample(timeline):void` 和 `dispose():void`。手臂独立，头部、头盔、近臂使用同姿态阴影代理，第三人称关闭代理。 |
| `src/avatar/WearableAvatarExemplar.js` | `buildWearableAvatarExemplar(ctx={}):Preview`。默认 human，允许 raceId、heightScale、channels 和 mode。提供可卸外衣、臂甲、软摆与手持件，能切换 exhibit 和 wearable。 |
| `src/core/asset_runtime/SpecialMaterialChannels.js` | `SPECIAL_CHANNELS`、`resolveMaterialChannel(materialKey):string`、`new SpecialMaterialChannels({base}={})`，`get(key):THREE.Material`、`bind(mesh,key):void`、`update(seconds,hour,focus):void`、`stats():{channels,owned,borrowed}`。九个规范键按 13，兼容原别名。 |
| `src/core/creature_motion/SlimeExemplar.js` | `buildSlimeExemplar(ctx={}):Preview`。双档透明凝胶、独立可见内核与气泡、底部固定，明确可用动作与 LOD 成本。 |
| `tests/avatar-wearables-materials.test.js` | 用真实 Three 层级、缓冲区、材质和实际拟合求解器断言下列几何、生命周期与渲染属性。 |

`Avatar={actorId,root,bones,sockets,bodyProfile,dispose}`，bones 和 sockets 按标准 ID 索引。`Preview={assetId,group:THREE.Group,availableActions:string[],animate(tSec,clip,params):void,stats,dispose,view?,mounts?,setMode?}`，stats 至少含 vertexCount、drawCalls。两个入口兼容 ctx.lodLevel 和 ctx.channels，分别返回 exemplar_wearable_avatar 与 exemplar_slime。Avatar 样板必须提供 view、mounts、setMode。Preview 已是 Three 层级，主线不得再经原始体素转换器处理。所有者释放自建几何与材质，外借引用只归还。衣物与视图根据装备清单重建，不把 Three 对象写入 Save。

**独立验收** 执行 `node --test tests/avatar-wearables-materials.test.js`。17 种族 × 三档身高、20 根骨、七个额外挂点，头颈手保护、关节留量、衣摆固定边、双实例隔离、换装 100 次归零、冲突回滚和零展台残留。举手、蹲伏、奔跑、转身、切镜保持持握与动作相位。测阴影代理的图层、写入和跟随关系。九桶复用、透明排序、3³ 凝胶核心六面、两档可见核心、100 实例不增材质、销毁幂等。真实阴影与着色器编译由合流验收。

## 主线独占的合流步骤

1. 收五份路径清单与测试输出，逐组跑上表测试和两个严格检查器。原有入口、`src/main.js`、网络、存档、任务、世界装载与展台均由主线唯一维护。工作组遇到公共源文件缺能力，交注入端口与失败用例，不越界补丁。
2. 主线先把 Frame、命令去重和已提交事件接入 HostAuthoritativeSession 与本地单人循环。拓扑 → 营地 → 居民与同伴 → 动作裁决 → 表现，顺序固定。先接 B、D 与 C 的归属切换，再接 A 和 E。时间倍率只施加一次。PeerSyncFrame.peers 只列真人，NPC 走已协商事件投影。谈判结果经任务已有 choice，战斗胜败沿用 syncCombat。
3. 仅主线改 `asset-viewer.html` 与 `src/dev/assetViewerApp.js`。沿用显式 asset 参数和 dev_exemplars 分支，保留鲸、飞龙、五态和暂停键。新增 `?asset=exemplar_slime&craft=v3&spin=0` 与 `?asset=exemplar_wearable_avatar&craft=v3&spin=0`，按需动态导入两个命名构建器，不加入生产清单。切换时注销旧监听和帧回调，释放旧 Preview，异步返回若已过期直接释放。按 availableActions 生成按钮，提供换装、展台显隐、V 和滚轮，动画只由展台时钟驱动。材质表由场景借给两个预览，离开展台统一释放。
4. 主线新增 `tests/unified-world-integration.test.js`。从雨夜营地、受雇居民、号角打断、切镜与切回合、破翼、交涉走到跨日读档，再跑 24 人掉线重连与本地模型超时。对比命令、提交事件、库存、任务结果和位置。两种展台 URL 另跑真实 WebGL2，检查 shader 编译、凝胶核、阴影连续性、衣物穿透及反复切换后的资源数。记录设备、画质与帧时 P95，再评估 60 FPS。
5. 主线最终执行五套新测试、联调用例、旧骨架与扫描回归、`npm run eng:contracts`、`npm run eng:packs`、`npm run eng:quests`、所有新增源码与测试的两项严格检查、`npm run build` 和 `git diff --check`。文件冲突、契约漂移、越权写状态、缺失真实样板或跳过测试均阻断合流。
