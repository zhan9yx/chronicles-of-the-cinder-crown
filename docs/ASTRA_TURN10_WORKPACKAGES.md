# Astra 并行执行单 · 原子交互与基础族群

由主控在本轮验收并同步后启动十路 `gpt-6.3-astra`。每席单独干净工作树，以同一个包含本轮改动的快照为基线。禁止只从 83bca46 裸起。旧版 [五包工作单](ASTRA_FLEET_WORKPACKAGES.md) 已完成，不再派发。十席独立实现、独立测试，下轮由 Astra 一次合流。本文只定义工作，不代表已经启动。

## 先验写集

[机器清单](engineering/astra_turn10_fleet.json) 是唯一可写范围。表列两份源文件均以同一行目录为前缀，测试均位于 `tests/`。WP-F 第二个文件保留 lib 子目录。大小写和 Unicode 归一后不得相撞。全员禁止改任何既有文件、共享索引、依赖、配置、契约、素材包、世界词条、pilot、文稿、其他席测试。提交和发布只归主控。

| 席位 | 路径前缀 | 源文件一 | 源文件二 | 独占测试 |
|---|---|---|---|---|
| WP-A | src/world/interaction/ | InteractionAuthority.js | PortLease.js | port-authority.test.js |
| WP-B | src/world/interaction/ | AtomicMounts.js | MountProjection.js | atomic-mounts.test.js |
| WP-C | src/world/interaction/ | DrawerAccess.js | LegacyStockMigration.js | drawer-access.test.js |
| WP-D | src/world/interaction/ | StationRecipes.js | ResourceActions.js | port-production.test.js |
| WP-E | src/world/interaction/ | OccupantActions.js | FacilityActions.js | port-occupants.test.js |
| WP-F | scripts/engineering/ | inspect-fused-assets.mjs | lib/payload-evidence.mjs | payload-evidence.test.js |
| WP-G | src/ai/ecology/families/ | HostileFamilies.js | CampDuties.js | hostile-families.test.js |
| WP-H | src/ai/ecology/families/ | WildFamilies.js | WildPopulation.js | wild-population.test.js |
| WP-I | src/ai/ecology/families/ | DomesticFamilies.js | AnimalBonds.js | domestic-bonds.test.js |
| WP-J | src/core/creature_motion/ | FamilyVisuals.js | FamilyCoverage.js | family-visuals.test.js |

~~~sh
npm run eng:fleet -- --preflight
npm run --silent eng:fleet -- --json
~~~

预检仅在开工前运行，检查目标尚不存在。单席完成用下列命令，将 WP-A 换成该席。`--seat` 比对本工作树所有非忽略改动，不能在混合收件树上跑。每席只独占表内两份源文件与测试，同目录其余文件不属于本席。两文件分工允许内部 helper，禁止额外落盘或直接 import 其他并行 WP。所有向外依赖通过只读基线或构造参数传入，缺实现用本席测试内的最小替身。

~~~sh
seat=WP-A
files=$(node --input-type=module -e '
import rows from "./docs/engineering/astra_turn10_fleet.json" with {type:"json"}
const w=rows.find(x=>x.id===process.argv[1])
console.log([...w.files,w.test].join("\n"))' "$seat")
printf '%s\n' "$files" | xargs -n1 test -s
testfile=$(printf '%s\n' "$files" | tail -1)
node --test "$testfile"
printf '%s\n' "$files" | xargs node scripts/engineering/check-copy-and-ip.mjs --strict
printf '%s\n' "$files" | xargs node scripts/engineering/check-astra-standards.mjs --strict
npm run eng:fleet -- --seat "$seat"
git diff --check
~~~

## 固定合流接口

- 先读 [16](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)、[17](voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md)、[总控流水线](PRODUCTION_WORKFLOW.md)。`readAtomicSpec(entry)`、`portVerbs`、`fitItem(port,item)`、`AtomicTransfer`、`bindFamily`、`familyLook`、`checkFamilyModel` 为只读基础。复用现有库存、接触点、关节、职业、战斗、时钟与物源。禁止另造全局账或每素材脚本。
- A–E 共享 `cmd={actorId,hostId,portId,verb,commandId,sequence,expectedRevision,args?}`，A 从主机会话确认 actorId，sequence 对每个角色单调递增，expectedRevision 为 InventoryService 全局版本。args 只允许动作所需白名单输入。主控维护从 itemId 到 (packId,assetId) 的显式映射，禁止靠名称猜测。`lookupItem(itemId)` 返回只读的 `readAtomicSpec(entry).item` 或 null。四个库存动词的 args 只有 `{itemId,instanceId?,quantity}`，A 展平并移除 args 后交 `AtomicTransfer.execute`。客户端不能指定 owner、成本、产出、权限、世界事件或作用距离。
- 同步域处理器均为 `handle(cmd,ctx) → {ok:true,value?,events?} | {ok:false,reason}`。ctx 为主机产生的 `{tick,simMs,actor,host,port,session,inventory,inspect}`。host 为 `{id,entry,root,buildingId?}`，port 为校验后的单个声明，session 为当前人物占位句柄或 null。`inspect(hostId,portId)` 是绑定后的主机查询。只将 events 投影给主机，禁止把私有档、模型回调或 Three 对象序列化。所有会改变状态的调用先验证再提交。处理器要能拒绝重入，展示异步不得占住背包事务。
- G–I 统一交命名函数 `build…Families({registry,species}) → {profiles,missing}`。profiles 以 speciesId 为键，值须为 `bindFamily` 的结果。missing 是 `[{key,reason}]`，区分缺卡、缺宿地、缺行为映射。当前世界卡不足时用独立测试卡跑全部目标，返回缺口给编辑。不得伪造真实卡或改世界校验绕过。原五个 SPECIES 供读取，测试断言不得靠改它凑数。新增行为键的统一索引、登记和生产开关由主控在下轮一起接入。
- 为使缺卡也能交实装，G/H/I 在各自的 Families 文件再分别导出 `hostileDefinitions`、`wildDefinitions`、`domesticDefinitions`。均为冻结数组，每项 `{key,spec,definition}`，按 [30 目标检索表](../scripts/engineering/lib/family-backlog.mjs) 的 key 分工，数量为 7、13、10。spec 须过 `validateSpecies`，definition 交 `bindFamily`。既有行为保留原键，新行为候选以 `speciesId=key` 提案，先在测试卡上接通八时段与形态。运行时仅装配已登记且键与传入 species 一致的行。合流时主控先注册已审行为，再让设定编辑绑定卡，最后激活，不得用全表 missing 代替实现。
- G–J 的 appearance 沿用 `VariantSpawner.appearance` 八字段。位置是米，模拟时间毫秒，动画秒。`roll(string)` 返回 [0,1)，按稳定身份、事件、用途各自取样。事件 `{eventId,type,actorId,payload}` 在主机去重。每个有持久状态的服务实现 `serialize()`、`restore(save)` 和 `dispose()`，读档校验成功才交换状态。非战斗行为只交决策，不直接扣血、发货、写任务或调用网络。

## 各席派工与拒收项

### WP-A 主机占位与路由

- `new PortLease({sockets,reachable})`，`acquire(actor,host,port)`、`current(actorId)`、`release(actorId,reason)`、`releaseHost(hostId)`。复用 `InteractionSocketRegistry` 的占位、安全退出和取消，活动件共用的同一 socket 不得双占。接旧控制器已占用的 session 时复用，不二次预约。
- `new InteractionAuthority({inventory,lookupItem,lease,authorize,handlers})` 内置唯一 AtomicTransfer，公开 `bind(host) → unbind`、`offers(actorId,hostId)`、`execute(cmd)`、`inspect(hostId,portId)`、`release(actorId,reason)`。handlers 是以 kind 为键的 handle。authorize 接受 (cmd,ctx) 并同步返回布尔值。任何未知操作默认拒绝。覆盖库存与非库存混排的幂等回执、失败释放、嵌套调用、两人争同位、远程与隔墙拒绝、切战、断线与重载。无权预览私有库存，失联释放坐位不掉货。A 单独持有全部命令的序号上界，内层仅管物品提交。

### WP-B 架具、货位和展示

- `projectMounts(host,inspect,lookupItem) → [{hostId,portId,node,itemId,instanceId?,localMatrix}]`，只投影可见非空位，保留唯一物身份。`new AtomicMounts({buildItem})` 的 `sync(host,rows,lod)`、`unmount(hostId)`、`dispose()` 负责差量绑定。`buildItem(row,lod)` 可返回或异步解析 `{group,dispose}`。不得把 __display_stand 搬入货位。复用 Placement 局部矩阵，活动抽屉移动一次，货物只移动一次。
- 测双架共享原型、取一件另一件不动、旋转父节点、换货、空槽、迟到的异步结果、模型缺失、远档往返、释放计数和无逐帧 rebuild。用真实 Three 层级。读取展示失败不得改变物品归属。

### WP-C 锁、抽屉与旧档

- `new DrawerAccess({articulated,containerFor,clearSweep})`，提供 `handle(cmd,ctx)` 和 `allows(cmd,ctx) → boolean`。由 ArticulatedFurnitureController 驱动活动件，锁和扫掠受阻拒绝，未开到安全范围不允许取放。实现互斥抽屉与多门单腔的明确映射。只记录姿态，禁止往旧容器 items 写第二份账。
- `migrateLegacyStock({inventory,legacy,hostId,ports,inspect,lookupItem,resolveItem,receipt})` 返回标准结果，成功 value 含清空旧 items 的新存档及迁移凭据。原档不变，主控同一存档事务替换。按稳定端口次序试分配，未知物、标签、归属不明、空间不足或串柜即回滚，已用 receipt 不得再发。验 20 屉不扩容、关到一半恢复、锁住、干扰、唯一物属性和回滚。

### WP-D 生产工位与物源

- `new StationRecipes({recipes,production,transactions})` 承接 station。`new ResourceActions({registry,readSource,commitSource,transactions})` 承接 water/resource 与设施耗料。两者均交 handle。沿用 `src/domain/economy/{ProductionService,TransactionCoordinator}.js` 和 `WorldSources.js`。输入、燃料、产出端口走同一 InventoryService，服务端查配方，玩家不能提交自选产物。并行席不得修改旧系统配方。
- 测空工位、错误工艺、缺料、满包、失败回滚、一次入账、耗尽与补充、两人争一份、来源事件条件和读档去重。采集资源要以世界事件防止两位角色各领一次，不能只依赖按角色的回执。

### WP-E 乘坐与设施

- `new OccupantActions({align,exit,clock,vehicle})` 承接 seat/rest/passenger/helm。`new FacilityActions({trade,read,discover,transition,consume})` 承接 counter/text/clue/door/control/light。均交 handle 与 `release(actorId,reason)`，人物租约只读 A 交来的 session。明确区分操纵权、乘客、工位和阅读。D 的 consume 在本席拿模拟回调。
- 测不同体形骨盆对齐、出口堵塞、移动载具、两人抢舵、主动离开、受击中断、休息一次推进时间、机关重复输入、无燃料、只读线索只发现一次、不可伪造任务完成。与现有动作 ID、交互种类兼容。

### WP-F 历史合体诊断

- `payloadEvidence(entry,handle,grids) → {id,signals,measurements,confidence,review}`，grids 与 `v3-measure.mjs` 的 `Map(name,{g,origin})` 相同。`node scripts/engineering/inspect-fused-assets.mjs --entry ID --json` 或 `--all --json`，沿用 `probeEntry` 和 replacementSystem。只读包，输出 stdout，构建失败非零，释放句柄。禁止直接写排程。
- 以托架支撑区、上方占用、具名子件、是否可分离、不同 LOD 和有无协议给出证据。不把名称、颜色、孤岛数量或单网格直接等同于焊死。测三件真实架具、独立货物、空架、固定装饰、箱形生物、已分屉柜和非实体排除。指出证据不足的条目。

### WP-G 群居与阶级

- `buildHostileFamilies` 覆盖哥布林、骷髅、蜥蜴人、兽人、狗头人、僵尸、食人魔。`planCampDuties({spec,roster,frame,anchors,observations,roll}) → [{actorId,duty,anchorId,clip,action}]`。复用日程和可见信息，T2 用 specialtyFor，动作只能从已有资格取。交涉需显式能力，岗位空缺由可胜任者接手。无社交能力的敌对群体不得无故说话。
- 测八时段、号角中断、撤退与守界、争抢落物、装备被移除、地域与稀有度交集、职阶可见差异、首领唯一、战中停战、反序复现。保留旧五族测试。

### WP-H 独居、群猎与群落

- `buildWildFamilies` 覆盖 17 的十种野生动物，另接史莱姆、巨蛛、巨蝠。`new WildPopulation({profiles,roll,reachable,observe})`，`mount(site,roster)`、`step(frame,events) → {decisions,appearances,events}`、`unmount(siteId)`。site 为 `{id,biomeId,habitatId,center,radiusM,capacity,anchors}`。roster 沿用 actors 与 appearances。共用地图时钟，调用者负责调度，不向敌营模拟器塞入动物。
- 测猎物警戒分散、狼群追踪、熊护幼、潮滩蜕壳、鱼不离水、无目标归位、胶体分裂总质量和掉落守恒、栖地不符拒绝、无玩家远档、断线读档与重放。只发可核实的采集机会，不直接发物。

### WP-I 家养与伙伴

- `buildDomesticFamilies` 覆盖 17 的十种家养动物。`new AnimalBonds({profiles,roll,canReach,canCare})`，`apply(event)`、`step(frame,actors) → {decisions,events}`、`relationship(actorId,ownerId)`。归属、信任、受惊、跟随、劳作与产物期限独立。发出招募和骑乘请求，由宿主确认槽位后生效，拒绝时保持原状。
- 测未驯化、熟悉不同主人、受伤后回避、多主人竞争、不可达与走失、队满、剪毛产奶周期、同日重复、跨天读档、离队清理、陌生人无权取货。不能向 H 的文件添加分支。

### WP-J 模型选择与动作覆盖

- `familyCoverage(spec,entries) → {covered,missing}` 列出可达 rank、specialty、form 和 regional 缺口。`new FamilyVisuals({resolveEntry,build,wear,channels})` 的 `mount(spec,appearance,lod)` 返回兼容 `WildernessStream` 的 `{group,availableActions,animate,dispose}`。`resolveEntry(look)` 只读选型。实际句柄用 checkFamilyModel。覆盖表至少逐行给出 `{familyId,rank,specialty,form,regional}`。只声明 ranks 和 forms 不能证明专精或地域差异可见。额外组合由本席用 `creatureFamily.looks` 声明精确元组和验证样例，主控合流再审扩展字段。装备投影失败不授予技能或改归属。缺完整适配时给可诊断失败，禁止回退成无关生物。
- 测真实动作键、姿态绑定、同类装束、换形、两档、缺件降级、关键动作缺失拒收、逆序外观一致、释放后共享材质仍存活。不同体形的装备走已有挂点，禁把人类穿戴器硬套在兽类身上。

## 合流归主控

1. 审写集和各自日志。先接 F 报告、B 投影与 C 单次迁移，再将 A 注入 B–E。由主控独写 `src/app/InteriorFurnishingRuntimeAdapter.js`、`src/systems/InteriorFurnishingAndFurnitureInteraction.js`、`src/world/PackWorldHydrator.js` 和会话存读。单件有新协议走新库存，旧容器只读迁移一次，不同时接受新旧指令。
2. 合 G/H/I 目录和世界卡，再接 J。主控独写 `src/app/WildernessStream.js`、`src/app/UnifiedWorldRuntime.js`、`scripts/engineering/lib/world-catalog.mjs` 与 `check-atomic-assets.mjs` 注册入口。新增物种未接入前保留 missing。已有老档按原身份恢复，不能把旧营地里的熊和胶体静默删除或重抽。
3. 主控补 `tests/atomic-world-integration.test.js`，实走人和 NPC 取同物、上身、换区存读、回架、工位生产、营地感知、家畜产出、剧情引用。联机由主机裁定，客户端只收可见差量。跑[合流门禁](PRODUCTION_WORKFLOW.md)，再交资产厂批量制作。禁止十席提前修改合流文件。
