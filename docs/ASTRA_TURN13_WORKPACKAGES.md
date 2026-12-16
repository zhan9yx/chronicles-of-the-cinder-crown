# Turn 13 并行实现单 · 18 席

主控在本轮收件、同步并压缩后启动 18 个隔离工作树，每席 `gpt-6.3-astra`、`xhigh`。排期与执行分开记录。依据[原话索引](review_annotations/batch_20261216_01_indexed.md)、[诊断与审批表](TURN13_WORLD_REVIEW.md)、[唯一入口](PRODUCTION_WORKFLOW.md)和[机器清单](engineering/astra_turn13_fleet.json)。本页列出各席交付接口和复验情形，算法由本席独立选择。主控保留共享入口、内容收件和最终集成权。

## 先核写锁

1. 读 `CLAUDE.md` 与总控 §0。主控把本轮基础文件、批注原始 JSON 和索引一并纳入同一基线。记录真实派工 SHA，`a3864f9` 只是诊断快照。各树从相同干净基线开始。运行 `npm run eng:fleet -- --wave 13 --preflight` 和 `npm run --silent eng:fleet -- --wave 13 --json`。前者要求 54 个路径尚空。收件后跑 `--wave all` 核 40 席共 120 个路径。默认波仍是 10。
2. 每席只新建表中三份文件。发工单时一同提供相关接口段，例如 A/B、C/D、E/F/G、R/H/I、J/K/L、N/O 需要互读形状。允许引用基线和本席模块。相邻席传入的对象、函数全部用本席内存夹具替身，在测试中断言输入输出形状。不得导入邻席文件、预建其目录占位、跳测或更改基线。禁写共享入口、文稿、包、冻结契约、pilot、前端、HTML、依赖和生成清单。不得提交、推送、清树或改验收器。缺协议先报实际案例、碰到的校验和提议。
3. 主控只传用户原话、相关证据、共享接口、独占文件与验收要求。CLI 使用 `-c 'model_auto_compact_token_limit=230000'`。按[监看约定](PRODUCTION_WORKFLOW.md)交树外状态 `WP-13A.json` 至 `WP-13R.json`。`npm run eng:fleet -- --wave 13 --pulses "$PULSE_DIR" --minutes 20` 只读一次，主控每五分钟查一次。缺失、阻塞或超时核实后再换席。
4. 每席在自己的树执行以下验收，报告用例数、失败路径、未接入调用者、基线和三文件差异。`git diff --check` 不含未跟踪新文件，末条另查新文件。留给主控统一收件。

~~~sh
set -eu
seat=WP-13A
export GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 GIT_PAGER=cat
files=$(node --input-type=module -e '
import rows from "./docs/engineering/astra_turn13_fleet.json" with {type:"json"}
const r=rows.find(x=>x.id===process.argv[1])
if(!r) throw Error("invalid seat")
console.log([...r.files,r.test].join("\n"))' "$seat")
npm run eng:fleet -- --wave 13 --seat "$seat" --complete
node --test "$(printf '%s\n' "$files" | tail -1)"
printf '%s\n' "$files" | xargs node scripts/engineering/check-copy-and-ip.mjs --strict
printf '%s\n' "$files" | xargs node scripts/engineering/check-astra-standards.mjs --strict
git diff --check
printf '%s\n' "$files" | xargs node --input-type=module -e '
import {readFileSync} from "node:fs"
for(const f of process.argv.slice(1)) if(/[ \t]+$/m.test(readFileSync(f,"utf8"))) throw Error(f)'
~~~

## 独占清单

| 席位 | 模块一 | 模块二 | 本席测试 |
|---|---|---|---|
| WP-13A | `src/core/water/LegacyWaterSurvey.js` | `src/core/water/WaterGeometry.js` | `node --test tests/fixture-water-geometry.test.js` |
| WP-13B | `src/engine/shaders/FixtureWaterMaterial.js` | `src/core/water/WaterBatch.js` | `node --test tests/fixture-water-batch.test.js` |
| WP-13C | `src/world/hearth/FlueSurvey.js` | `src/world/hearth/HearthCycle.js` | `node --test tests/hearth-cycle.test.js` |
| WP-13D | `src/engine/effects/HearthParticles.js` | `src/engine/effects/HearthBatch.js` | `node --test tests/hearth-effects.test.js` |
| WP-13E | `src/world/botany/PlantHabit.js` | `src/world/botany/BranchSkeleton.js` | `node --test tests/plant-habit.test.js` |
| WP-13F | `src/world/botany/RootContact.js` | `src/world/botany/PlantWind.js` | `node --test tests/plant-contact-wind.test.js` |
| WP-13G | `src/world/botany/PlantCollision.js` | `src/world/botany/PlantSource.js` | `node --test tests/plant-source.test.js` |
| WP-13H | `src/world/wonders/WonderPlan.js` | `src/world/wonders/WonderField.js` | `node --test tests/wonder-field.test.js` |
| WP-13I | `src/world/wonders/ChunkFusion.js` | `src/world/wonders/Watercourse.js` | `node --test tests/wonder-fusion.test.js` |
| WP-13J | `src/world/architecture/RoomKit.js` | `src/world/architecture/LayoutVariant.js` | `node --test tests/room-kit.test.js` |
| WP-13K | `src/world/architecture/WalkSurface.js` | `src/world/architecture/AccessSurvey.js` | `node --test tests/building-access.test.js` |
| WP-13L | `src/core/geometry/ContactPatch.js` | `src/core/geometry/AttachmentSurvey.js` | `node --test tests/attachment-survey.test.js` |
| WP-13M | `src/world/machinery/ActuatorSweep.js` | `src/world/machinery/ActuatorProjection.js` | `node --test tests/actuator-projection.test.js` |
| WP-13N | `src/domain/quests/storyline/StorylinePlan.js` | `src/domain/quests/storyline/StorylineAllocation.js` | `node --test tests/storyline-plan.test.js` |
| WP-13O | `src/domain/quests/storyline/StorylineProgress.js` | `src/domain/quests/storyline/StorylineJournal.js` | `node --test tests/storyline-progress.test.js` |
| WP-13P | `scripts/engineering/lib/review-intake.mjs` | `scripts/engineering/check-world-review.mjs` | `node --test tests/world-review.test.js` |
| WP-13Q | `src/domain/quests/scenes/SceneReading.js` | `src/domain/quests/scenes/SceneProjection.js` | `node --test tests/scene-reading.test.js` |
| WP-13R | `src/world/wonders/WonderSites.js` | `src/world/wonders/WonderScope.js` | `node --test tests/wonder-sites.test.js` |

## 全席共用边界

- 依清单文件顺序给出两个命名导出。启动时拒绝畸形数据。运行中拒绝返回 `{ok:false,reason}`，不留半份注册、扣款或网格。持久数据为可复制的有限 JSON，禁止从资产、外部消息取回调。主机注入规则。单人复用主机路径，客端只作公开投影。既有事务、资源域、时钟、随机流、房间和存档切片各保留一份。
- 默认用局部米，地表采样与奇观场用世界米。右手系，+Y 向上。点为 `[x,y,z]`，平面为 `[x,z]`，角度用弧度。格网探针统一收 `{dimX,dimY,dimZ,cellM,origin,solid(x,y,z)}`，origin 是格 (0,0,0) 的最小角，外部先判界。用真实占用包围盒及地坪换算。模拟时钟 `simMs`，渲染 `seconds`，既有种子任务沿用绝对游戏小时。实例按世界、生成版本、区域和持久放置 ID 识别，独立用途用 `WorldRngStreams` 的命名子流。不得靠全局顺序、当前时间、相机或 LOD 决定玩法。
- 所有测量提供失败定位和样本。缺数据报 `unverified`，明确检测失败报 `failed`，通过单项报 `passed`。通用返回 `{status,findings:[{code,subjectId,at?,measured?}]}`。所有有状态类验证拒绝、重复、异常后清理、恢复或幂等释放。所有 renderer binding 提供 `update(frame)` 与 `dispose()`，只释放自有资源。实例绑定中途失败也要全部撤回。每席都交真正算法及反例。

### WP-13A · 出水几何与旧件测量

`surveyLegacyWater(features,{sampleSolid,cellM})` 用本档局部米 `sampleSolid([x,y,z]) → boolean | null` 复测原 surface/jet/cascade。返回通用测量加 `candidates`，标出水面埋深、流末端差、横向离池、出口碰壁、未知水向。旧声明不足以判喷泉或下流时保留疑点，不按名字猜。`buildWaterGeometry(layout,{lod})` 吃 [readWaterLayout](../src/core/water/WaterLayout.js) 的输出，生成可合批的有索引网格片段。池按轮廓分格，水柱收束，喷射过顶落回，水帘有厚度和边缘，喷口不在空气中。直上直下时也要稳定选取截面基。上下端锁定，落点由池给定。

A→B 交 `{role,positions,normals,uv,flow,indices}[]`，role 取 pool/jet/pour/cascade，前三个顶点流为 Float32Array，分量 3/3/2，flow 为每顶点四浮点 `[沿程0到1,距边米,最大位移米,最近落点距离米]`，indices 为 Uint32Array。沿程从源到汇，池面 UV 用局部米。测正反绕序八角池、偏口、斜落、同轴、两档射线、裸帘底端、边界顶点、索引和非退化三角形。复现 C5 与 C9 的埋水或断流。

### WP-13B · 动态水材质与批次

`fixtureWaterMaterial({role,tier,uniforms})` 返回 Three ShaderMaterial，`bindWaterBatch(root,parts,{materialFor,tier})` 接上述片段和借用材质 `materialFor(role,tier)`。同类合批，返回 binding 加 `meshes`。`frame={seconds,focus:[x,y,z],visible}`。几何属性依次为 position、normal、uv、aFlow。materialFor 由主控注入，材质只借用，水色按池引用的实测材质给出。复用 ShaderQuality 的 LOW/MEDIUM/HIGH 和现有裁切、色彩转换、曝光、时钟约定。所有档保留真实几何。上档加入边界衰减、沿流法线、厚度透色、入水白沫与有界水滴，波纹从真实落点出发。共享时间与空间坐标，正确处理父变换和非均匀缩放。禁每帧重编材质或为单片添加光源。

测同角色多件合批、时间改变轮廓且边和源不漂、暂停、转向及缩放、裁切、低档、组装失败无残留、末次释放不销毁外借材质。提供可复演的位移采样或 GLSL 编译证据。Node 数字断言不能替代 Turn 14 双机位连续帧。

### WP-13C · 烟道和炉火寿命

`surveyFlue(grid,{id,inlet,outlet,passageCells,minWidthM})` 在声明的通道格集合内作有净宽的面邻接连通，核炉口到外部、封顶、侧漏、断层和斜角假通，禁止经门窗绕行。inlet、outlet 和 passageCells 的每个元素为整数格坐标。flue 用通用测量加局部米 fireAt 和 smokeAt。在每个截面采样实体。`advanceHearth(previous,event,{simMs,burnMs,flue})` 为纯转移，接已确认 `facility.changed` 与同一指令的已耗燃料凭据或无事件时钟。返回 `{ok,state,projection}`。输入 event 为 null 或 `{revision,change,fuel}`，change 是完整设施事件。fuel 为已由主机核对同指令的消耗事件，熄灭时为 null。状态含 hostId、点火端口、修订、余燃与结算时间。只消费已确认的燃烧单位，耗尽提出熄火或续料意图，库存与设施开关由主控接回 ResourceActions 和 FacilityActions。点火前可据 survey 拒绝，不可点燃后再扣第二次。

测通、堵、漏、空炉、添柴未点、点燃、重复、灭火余热、燃尽、跳时、读档和客端重放。投影给 D 的 `{id,revision,phase,heat,fireAt,smokeAt}` 用 cold/flame/embers、热度 0–1、两个局部米锚点。未有有效出口不产生屋顶烟。

### WP-13D · 火烟渲染

`sampleHearthParticles(projection,{seconds,wind,seed,budget})` 采样有界、可重演的火舌、余烬和出口烟，以局部米/秒风速三元组驱动，返回带相位、位置、大小、透明度的样本。`bindHearthBatch(root,{capacity,materialFor})` 接 C 的投影数组，`update({seconds,wind,seed,budget,hearths})`。复用现有特效质量政策，炉内火焰跟随锚点，烟从顶口随高度扩散，余烬按热量衰减。测两座双烟囱、冷炉零粒、吹向相反、停时、熄火、预算裁剪、切区和重复释放。视距降档不改耗柴。

### WP-13E · 植物种型

`samplePlantHabit(profile,{id,age,habitat,rng})` 从种型范围和生境抽样，年龄按种型阶段，`rng.fork(label).nextFloat()`。交 `habit={id,form,heightM,radiusM,firstBranchM,rootOffsets,branchCount,leafDensity,flex}`，form 取 tree/shrub/reed/floating/log/stump，rootOffsets 为三元组数组。`buildBranchSkeleton(habit,{rng,lod})` 输出 `{segments:[{id,parentId,from,to,radiusM}],clusters:[{at,radii,segmentId}]}`，非乔木按生长点出茎叶或菌簇。复用 ProceduralBotanicalTrees3D 的分龄与分枝思想。测试成林枫、低裙雪松、灌丛和湿地簇，换种至少改变结构与密度，同种近远主枝和根不变。根与枝父子连续，避免按固定球团数换色。

### WP-13F · 地表、水位和风

`fitPlantRoots(habit,{at,yaw,sample})` 用到点世界变换，`sample(x,z) → {groundY,normal,material,waterY}|null`，无水用 null。输出 `{ok,at,contacts,waterlineY}`，坡面多点植根、沿用地表材质，水深不合或地表未知拒放。浮叶按水位附着，芦根取河床。`plantWindBinding(habit,{lod})` 返回实例属性、可复用 shader 片段以及 CPU 对照 `offset(localPoint,{seconds,wind,waveY})`。waveY 为本帧世界水面相对静水位的垂向偏移，风速用三元组。对接 InstancedMicroFoliage3D 同一风和水位，坐标变换一次。测正反坡、潮涨落、陆生误投、无风、根零位移、枝梢相位、远近交接和多株有界开销。

### WP-13G · 碰撞、耐久和物源

`plantColliders(habit,skeleton,{at,yaw,policy})` 根据可走、减速触发、实体三类策略出米制局部形体与碰撞变换。`createPlantSource({sites,authorize})` 提供 `readSource,commitSource` 原签名，另给 `damage(cmd,ctx),advance(simMs),serialize(),restore(raw),dispose()`。每株耐久、剩余份数、代次、再生和占用按放置 ID 记录。遵循 ResourceActions 的 eventId、expectedRemaining 和同步比较提交，世界卡决定真实产物。屏幕实例不逐片存档。测试穿过芦苇、树干阻挡、荆棘边缘、未成熟、多人争采、满包回滚、旧代重投、跨区再生。利用真实 ResourceActions 做至少一次完整事务。

### WP-13H · 奇观参数和实体场

`planWonder(site,{rng,profile})` 收 R 的单一落点，用实地坡向、宽深和水位规划海拱、雅丹、叠瀑，交 `{id,kind,center,extent,seed,channel,features}`，center 为世界米，extent 为半长三元组，channel 为从源至汇的三元点列，无水为空。`sampleWonder(plan,[x,y,z])` 纯采样返回 `{distanceM,material,blend}`，负值为实体，blend 在边缘平滑归零。轮廓、侵蚀、分层和附生点共同取样。测拱洞上有顶下能穿、雅丹有迎背风差、叠瀑有高差、相同点顺序无关，换种后比例与珊瑚散布不同。保留实数标尺，不放大六米样件。

### WP-13I · 跨区地表与水系

`fuseWonderChunk(plan,{bounds,cellM,sampleWonder,base,protectedAt})` 以全局格点和相同边缘邻域生成密度、材质、法线与可走面样本。base 与 sampleWonder 返回同形数据，保护区冲突先拒整址，保留已有道路与城镇。`routeWatercourse(plan,{bedAt,waterAt})` 输出沿流截面 `{at,widthM,depthM,flow}[]` 和水跌落点，注入地床与水位采样，禁止倒流或重复水面。测负坐标、相邻区反序、共享边同高同法线、异档衔接、海拱洞口、干谷、断流和同水位浮叶。渲染、水文、碰撞共用一次采样，避免重复写世界。

### WP-13J · 房壳组件与受约束替换

`compileRoomKit({slots,variants})` 定义 `slot={id,kind,at,yaw,sizeM,options}`，kind 取 floor/wall/stair/window/plan，options 引用兼容变体 ID。`resolveLayout(kit,{placementId,rng,overrides,verify})` 先定户型和连通关系，再定梯口、开窗和饰面。返回 `{ok,variantKey,slots,rooms,connectors,targets,obstacles}`，rooms 对齐 InteriorShellSpec。K 的 connectors 的 from 和 to 是房间 ID，points 是从起点至终点的三元组数组。connectors 每项为 `{id,from,to,kind,points}`、targets 为 `{id,at,kind}`，包含塔、翼楼和可进入楼层。注入 verify 校核实建，不合格回退已验布局或拒放。测换饰面不改路、改梯同步开洞与平台、转向、坏选项拒绝、同种复现、独立缓存键和旧户型保留。住宅模板与固定地标分开选择。

### WP-13K · 全楼通达

`walkSurface(grid,{radiusM,heightM,maxStepM,blocked})` 产出角色能站立的分层表面和扫掠邻接，blocked 计真实家具及门态。`surveyAccess(surface,{entrances,targets,connectors})` 返回通用测量、逐目标往返路径或首阻格。entrances 同 targets，必须从真实室外起点跨门，不接受仅从房内起步。声明给出目的地，不能作为穿墙通路。核声明楼数、功能体量、实有楼板和碰撞的一致性。测试直梯、转梯、四向、头部碰梁、阁楼无平台、实心侧翼、未列房间、装饰尖顶免入须明示、空表拒通过。使用局部包围盒分层索引，避免整栋每格独立对象。

### WP-13L · 接触与嵌合

`contactPatch(grid,{samples,axis,maxGapM,maxInsetM})` 从接缝锚点集沿局部单位法向逐处探测两侧支撑。`surveyAttachment(grid,{id,patches,minCoverage})` 输出通用测量及覆盖率、最大悬距、连续悬段与穿入。区分结构承托面、外圈和设计空腔，区分可测不合格与缺少接触定义。测试拍卖行塔脚局部缺口、贴斜面饰件和水平硬塞、悬挑有托架、倒木两端年轮只有少量单格连接、通透内腔保留、近远档各自格距。禁止底面任一点触地就获批。

### WP-13M · 机构控制

`checkActuatorSweep(part,{from,to,bounds,blocked})` 用真实轴、枢点和完整运动范围核旋转中段、载物和人行区，输出通用测量。`createActuatorProjection({bindings,canSee})` 只读权威 `{hostId,portId,revision,active}`，提供 `apply(row),rebind(bindings),dispose()`。按宿主与端口映射唯一 binding 和 node，走 `binding.setOpen(node,active)`，不得由动画完成反向成交。测船坞起吊、阻挡拒绝、复位、乱序回执、重入区重建与两台同名机。接入层以 InteractionAuthority 的 authorize 和 FacilityActions 的 transition 作前置检查。货物转移仍归 AtomicTransfer，首版只控制行程。

### WP-13N · 剧情编译与世界分配

`compileStoryline(spec,blueprints)` 接 [readStorylineSpec](../src/domain/quests/storyline/StorylineSpec.js) 的输出与已验证蓝图数组。返回只读 `{spec,rootQuestId,nodes}`，nodes 按依赖拓扑、同级按 ID 排，每项为原 node 加 `{arcId,entryQuestId,questIds,exits}`，exits 为可终止该节点的 `{questId,endingId}[]`。既有系列按 QuestTopology 的同章互斥和真实前置关系枚举终点，包括分支提前结束。永久婉拒用保留值 `declined`，仅适用于可永久拒绝的节点，和真实同名结局冲突须报错。

拒绝缺目标、重复控制任务、拆走系列一章、重复型任务、循环、不可达收束、互斥条件同时必需、没有下文的必要结局、可能同时命中两个收束。延迟从满足同组事实的最晚一条算起。按后文仍引用的事实合并等价路径。`allocateStorylines(plans,{selectedRoots,availableIds})` 输入导演已抽中的根及可用目录 ID 数组，输出 `{included,reserved,skipped}`。先预留整个图，子任务不再参与独立抽签，占组冲突或缺必要分支须整线报告。拒绝两条剧情争同一任务。测三幕十二任务、串入既有两章分叉系列、并线汇合、过期、缺章、低概率首项和相同种子顺序。给出沿同一路径累计唯一奖励冲突的诊断，不重写奖励。

### WP-13O · 整线恢复与公开进度

`storylineProgress(plan,{outcomes,declines,discovered,hour})` 使用 N 输出夹具，outcomes 为 QuestConsequences 的按 questId 索引对象，declines 为按 questId 索引的 `{instance,hour,reofferAt?}`，discovered 为已见任务 ID 数组。返回 `{state,finishId,ready,waiting,seen}`，ready 只列可进入普通发现流程的入口任务 ID，waiting 列 `{nodeId,untilHour}`，seen 列已见任务 ID。多组满足取最早到期组，永久拒绝与延期分别判，过期看具体出口。终局不再开放新节点。上下文不可推断时报告缺证，不重发奖励或补写历史。

`projectStoryline(plan,progress,{journalRows})` 只从可见任务投影剧情和幕标题、已见的公开记录与当前状态，未遇见返回 null。不得泄漏隐藏分支、候选总数、条件、坐标或结局 ID。测跨幕和同幕并行、重读同一存档、永久拒绝/冷却、小时边界、超过 100 页、旧档缺事实、互斥历史冲突、两玩家不同视野。原任务日志和追踪目标不变。

### WP-13P · 复审收件工具

`reviewIntake({batch,index,queue,dispatches,previous})` 读原 JSON、索引文本、[批次审批单](review_annotations/batch_20261216_01_review.json)、展馆批次和旧审查记录，分出 `{fresh,submitted,revised,missing,conflicts}`。同 ID 同内容跳过再投，原话、目标、标签或机位变更需显式复核，保留旧版。跨批同资产不同 ID 一并列出。`checkWorldReview({queue,evidence,strict})` 输出逐项结论与未过原因。CLI `node scripts/engineering/check-world-review.mjs --queue FILE --evidence DIR --json [--strict]`，import 无副作用。证据由参数或基线提供，不硬依赖前端未合入文件。

校验实测项、工件实际摘要、作者和独立复核者、当前生成器及资产版本、要求的双档/同屏/过程实拍和签收。复用既有建筑审图器可导出逻辑。strict 遇缺证、冲突或未通过返回非零，正常报告不自动结单。测 16 条全覆盖、重复导出、改文、漏一件、错摘要、旧图复用、派发未审、确认修复后资产变更重开、批外水景独立。

### WP-13Q · 场景可读性

`compileSceneReading(rows,blueprints)` 收独立改编补页 `{questId,stageId,when,textZh}[]`，when 取 enter/resolve，校验节点、重复、正文、剧透与私有字段。`projectSceneReading(plan,{questId,instance,stageId,when,visible,confirmed})` 返回 null 或 `{key,textZh}`，key 含实例、阶段与时机。仅显现现场能感知的信息，resolve 需已确认。测无 NPC 的环境段、切段重看、遮蔽场景、跳过、旧稿无段和私密信息拒绝。此席只提供入口数据，UI 接线与历史改稿另验。不可为多读一段强造行动、NPC、奖励或状态变化。

### WP-13R · 本局奇观归属

`resolveWonderSites({macroWorld,worldSeed,generatorVersion,candidates,calibrate,allowed})` 复用给定本局校准与 SiteRules，输出 `{accepted,rejected}`，每址 `{id,kind,center,seed,extent}`，kind 为 arch/mesa/gorge，其他类型保留既有路由。`createWonderScope({worldSeed,generatorVersion,build})` 提供异步 `acquire(site,lod)` 和幂等 `dispose()`，租约 `{instance,release}`。单一有效种子贯通规划、体积、楼面、碰撞和远景，复用 PrototypeLease。避免全局懒代理、异或两次或缓存串局。测试两局交错、同局反序、无合法候选、晚到旧结果、重复卸载和原点同坐标不同种子。用真实默认地图对照校准表，禁止按默认点强行补足数量。

## Turn 14 主控合流顺序

1. 逐席比照原始要求和导出，核 54 个文件，联合跑接口往返。先接 R→H→I，再接 E→F→G。导演、碰撞、微地形和读档共用有效种子，验旧世界保留原点位、两局切换、邻区反序、满包争采。
2. A→B 由主控接 KineticAndWaterDriver、MaterialChannels、PackAssetRuntime 及室内挂载，保留玻璃、风布和旧句柄关档语义。与前端负责人交接后再改画廊或照明预览。J→K/L 校准实建壳，C→D 与 M 通过同一主机事务、序列化、房间回执和热释放接入。单独验证燃料耗尽时能熄火且不重复耗柴。
3. N→O→Q 由主控接世界导演、任务发现/结算、存档、手札和可见文本。保留既有系列。用**同一个世界**跑十二个实际任务、分支早退、超时和两次读档，验唯一奖励不重领、旧档不自动开剧情。P 消费真实测量与独立审图，由主控接工程命令。每组先以夹具核对，再用实件与同机位验真，缺证保持隔离。
4. 主控补跨席集成测试，执行总控合流门禁。新增正式素材由持锁工厂按审批表逐件交，编剧和设定编辑按选稿流程交新稿。没有正式内容、实际主线路径和画面证据的项分别标注，不能以席位单测代替。
