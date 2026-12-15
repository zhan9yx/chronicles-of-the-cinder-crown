# Turn 10B 并发执行单 · WP-K 至 WP-V

**可并行度为 12，模型 `gpt-6.3-astra`，推理强度 `xhigh`。** 主控同步本轮基础后，按[机器清单](engineering/astra_turn10b_fleet.json)每行一个干净的隔离工作树。与[Turn 10 的 A–J](ASTRA_TURN10_WORKPACKAGES.md)合计 22 席、66 条独占路径。A–J 继续原任务，无须等待本批。本文定义待实现的导出和验收，不代表已经调度或完成。

## 主控开工与收件

1. 先运行 `npm run eng:fleet -- --wave 10b --preflight`。检查本批 36 个目标尚未占用，同时交叉核对两批文件和测试的大小写、归一化与目录。`--wave all --preflight` 仅用于两批文件都还未落地的树。若 A–J 已在收件树出现，只跑 `--wave all` 核对联合清单。保留默认 `--wave 10` 对旧指令的兼容。
2. `npm run --silent eng:fleet -- --wave 10b --json` 每行记录含 `id/name/files/test`。给每席发本文公共段、其本席段和[全局边界](PROJECT_ARCHITECTURE_AUDIT.md)。只写清单内的两份模块和一份测试。禁止改现存文件、索引、共享测试、清单、包、词条、契约、pilot、依赖、配置、文稿与其他席路径。无 git 提交、推送、合并、强制清理或自动改门禁。
3. 每席只导入基线的现有模块和自己的两个文件。所有未来同席依赖均用下列回调与内存夹具。禁用跨工作树导入、临时创建同伴文件、缺文件跳测、单例全局注册、隐藏第二套时钟、库存、事件总线与网络协议。各席把计划替换的原调用、证据和待合流风险交主控，集成改动由主控统一写入。
4. 在席位树中运行下列检查，将首行席位改成本席。`--complete` 同时捕获未跟踪文件、越界编辑和缺交。前置条件为干净基线，禁止把其他人的工作区当席位树。

~~~sh
set -eu
seat=WP-K
export GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 GIT_PAGER=cat
files=$(node --input-type=module -e '
import rows from "./docs/engineering/astra_turn10b_fleet.json" with {type:"json"}
const r=rows.find(x=>x.id===process.argv[1])
if(!r) throw Error("invalid seat")
console.log([...r.files,r.test].join("\n"))' "$seat")
npm run eng:fleet -- --wave 10b --seat "$seat" --complete
node --test "$(printf '%s\n' "$files" | tail -1)"
printf '%s\n' "$files" | xargs node scripts/engineering/check-copy-and-ip.mjs --strict
printf '%s\n' "$files" | xargs node scripts/engineering/check-astra-standards.mjs --strict
git diff --check
~~~

按[总控执行单](PRODUCTION_WORKFLOW.md)把进展证据写到树外，`npm run eng:fleet -- --wave all --pulses "$statusDir" --minutes 20` 为一次检查。退出 2 需主控逐席查证，不能据此再开第二人写同一文件。被上游阻塞就先完成纯函数和夹具，其他席照常推进。

## 路径与独测命令

| 席位 | 源一 | 源二 | 独占测试与命令 |
|---|---|---|---|
| WP-K | `src/app/frame/FramePhases.js` | `src/app/frame/WorldFrameInputs.js` | `node --test tests/frame-phases.test.js` |
| WP-L | `src/save/slices/SlicePlan.js` | `src/save/slices/SessionSnapshots.js` | `node --test tests/session-snapshots.test.js` |
| WP-M | `src/network/routes/HostIntentRoutes.js` | `src/network/routes/ReceiptProjection.js` | `node --test tests/host-intent-routes.test.js` |
| WP-N | `src/world/placement/SiteRules.js` | `src/world/placement/PlacementCandidates.js` | `node --test tests/site-rules.test.js` |
| WP-O | `src/combat/effects/EffectPlan.js` | `src/combat/effects/EffectTiming.js` | `node --test tests/effect-plan.test.js` |
| WP-P | `src/domain/quests/signals/QuestSignals.js` | `src/domain/quests/signals/SignalWindow.js` | `node --test tests/quest-signals.test.js` |
| WP-Q | `src/domain/inventory/bindings/ItemBindings.js` | `src/domain/inventory/bindings/SourceCoverage.js` | `node --test tests/item-bindings.test.js` |
| WP-R | `src/core/geometry/VisualBuffers.js` | `src/core/geometry/BufferOwnership.js` | `node --test tests/visual-buffers.test.js` |
| WP-S | `src/core/authoring/Joinery.js` | `src/core/authoring/FixtureRecipes.js` | `node --test tests/fixture-recipes.test.js` |
| WP-T | `scripts/engineering/plan-asset-checks.mjs` | `scripts/engineering/lib/asset-impact.mjs` | `node --test tests/asset-impact.test.js` |
| WP-U | `src/input/prompts/IntentPriority.js` | `src/input/prompts/PromptProjection.js` | `node --test tests/intent-priority.test.js` |
| WP-V | `src/core/asset_runtime/stream/PrototypeLease.js` | `src/core/asset_runtime/stream/ZoneRequests.js` | `node --test tests/zone-requests.test.js` |

## 公共接口

- 路径顺序对应本席两个命名导出，未另行说明时为同步纯函数。依赖用只读参数传入，领域错误用 `{ok:false,reason}`，启动时无效定义直接抛错，不允许半注册。参数以稳定 ID 关联，持久层为有限 JSON 值。模拟时间毫秒，渲染秒，位置米，旋转弧度。不得用实际时间、对象地址或随机遍历顺序决定游戏结果。
- 复用既有 CommandBus、EventBus、ResourceScope、WorldTickScheduler、FeatureLoader、PackLoader 和现有领域服务。可信规则表在构建时校验，内容只填白名单参数。每份测试至少覆盖正常、拒绝和重入或重复场景，含有状态的席验证会话切换与幂等销毁。下列示例为接口要求，不允许只写桩或跳过测试。

### WP-K 主循环

`new FramePhases({steps})`，`steps` 按 `clock,simulation,quests,world,presentation` 提供同步回调。`run(input) → {ran,skipped}`，`dispose()`。`worldFrameInputs(snapshot)` 纯化 `{sessionId,frameId,dtSec,simMs,authority,paused,underground,inTitle}`，authority 为 solo、host、guest。帧号只在会话内单调。合流者传入已裁定的时间与控制权，禁止自造计时器。

对照 main 的 `_tick`、`_beginSessionFrame`、`_tickV19MasterSystems`、UnifiedWorldRuntime.step 与 tickSeedQuests，把会话、暂停、标题、地下仅推进任务期限、联网客端仅投影和主机已有推进者写成可测表。已由网络推进的阶段用显式 owner 标志跳过。复用 scheduler 的现有入口，不能同时直接 tick 已登记系统。测重帧、倒序、换会话、异常后不重复已执行阶段、低帧 dt、零时长和退出。

### WP-L 存档

`compileSlicePlan(defs)` 校验冻结 `{key,version,aliases,read,prepare}[]`，拒绝键与别名冲突。`new SessionSnapshots({plan,migrate})` 提供 `capture(ctx,previous) → {canonical,legacy}`、`restore(raw,ctx) → {ok,reason?}`。read 只调用一次，prepare 纯校验并返回 `{apply,rollback}`。先迁移并准备全部，再应用，失败连当前部分应用项都按逆序撤销。migrate 适配 SaveMigrationRegistry，不改已有信封版本。

保留 CharacterInventory 的整叠身份转换和原有单件校验。取 main 两个保存入口的 unifiedWorld、seedQuests 及 SerialFeatureActivator 禁用切片做夹具。覆盖别名冲突、不认识的新字段保留、新版本拒绝写旧格式、缺失与显式空值区分、禁用功能保留、输入不变、损坏回滚和恢复后再次保存。C 的旧库迁移只作为被注入的 prepare，L 不迁货。

### WP-M 联机路由

`createHostIntentRoutes({sessionId,actorFor,execute,validate}) → {dispatch,dispose}`，`dispatch(peerId,envelope)` 从已验证 v1 命令取数据。`projectReceipt(result,{viewerId,actorId,canInspect})` 明确列出公开与本人可见字段。复用 WireProtocol 和 HostAuthoritativeSession 的命令身份与顺序，禁止网络输入指定归属、授权或输出。

execute 注入 A 的 `{actorId,hostId,portId,verb,commandId,sequence,expectedRevision,args?}` 同步接口。主机从会话还原演员，投影不含私有库存与场景对象。重发沿原命令 ID 交权威幂等处理器，禁止第二套账。测未绑定成员、断线重连、冲突重发、旧会话、未知字段和旁观回执。合流只替换 `_executeDomainCommandOnHost` 的对应路由，不扩连接上限。

### WP-N 放置规则

`compileSiteRules(rows) → {evaluate}` 接收 `{id,uses,biomes,requires,forbids,maxSlope,clearanceM,rings}`，`evaluate(site,context) → {ok,reason?,ruleIds}`。`placementCandidates({rules,sites,topology,sample,occupied,roll,use})` 返回 `{accepted,rejected}`，按稳定放置 ID 排序及去重。site 有 `id,center,radiusM`，旋转占地交注入的 occupied。不得生成几何、读取 DOM 或触发刷怪。

复用 SettlementTopology.classifyFootprint 和 WildernessPlanner 的判定语义。保留固定锚点及道路优先、边缘探针、坡面、潮汐、深井进度、火山裂隙。未知地表拒放，按现有区域种子与用途取样。测反序邻区、车道擦边、湿岸、同址冲突和候选不足。交付后优先替换 WildernessStream 的地貌解释，G–I 只拿合格栖地。

### WP-O 效果与状态

`compileEffectPlan(rows,lookupSkill) → {resolve}`，`resolve(receipt,targets)` 仅将已命中的权威回执转成按 `commandId,targetId,effectId` 唯一排序的效果提案。定义 `{skillId,effectId,kind,amount,stackPolicy,maxStacks,duration}`，kind 仅处理现有领域能消费的效果。`advanceEffects(state,{mode,simMs,round,paused},proposals) → {state,changes}`。duration 明确模拟毫秒或回合，切换模式由注入的显式换算策略转换一次，缺策略拒绝。

重用 HybridSkillCatalog、CombatActionPipeline 与 CombatService。保留已有命中、部位、恢复、资源与代价，禁止改 HP 和自行广播。测落空、取消、延迟重复回执、多目标顺序、免疫、叠加上限、暂停、时钟倒退、模式转换和读档。合流仅在一次结算后投影，P 消费确认事实。

### WP-P 可信剧情信号

`compileQuestSignals(rules,allowedHooks) → {match}`，规则 `{id,eventType,hook,where,withinHours}`，match 接受 `{eventId,type,actorId,gameHour,payload}` 和主机确认的地点、天气、交互上下文。where 只允许声明式等值和明确列举的谓词。`new SignalWindow({maxEntries})` 提供 `record(signal)`、`recent(actorId,gameHour)`、`serialize()`、`restore(data)`、`dispose()`，窗口按游戏小时和演员隔离，在保存去重范围内忽略重发。

先覆盖 SeedQuestRuntimeAdapter 的风暴中钓获与主动调查拍卖场。附近停留不能替代主动调查。测错天气、错误角色、乱序、边界小时、无效窗口、容量策略、私有字段泄漏、跨日读档。保留 QuestWorldBinder 对行动、来源、奖励和场景的唯一控制。不得新增奖励执行器或依据对白猜触发。

### WP-Q 物品关联

`compileItemBindings(rows,{routes,registry,entryFor,hasItem}) → {lookupItem,visualFor,itemsForCard}`。记录 `{itemId,cardId,packId,assetId}`，显式多对一可共模。lookupItem 只返回 readAtomicSpec 校验后的 item 或 null，visualFor 返回精确包件对，itemsForCard 返回稳定 ID 列表。`sourceCoverage({bindings,registry,hasRecipe,hasVendor}) → {resolved,missing}`，逐条给出来源、模型、配方、交易或登记缺口。

核对 InventoryService、CharacterInventory、WorldSources.sourcesFor、卡片 sources 与 AssetRoutes。测多来源可替代、同一配方缺一料、条件与栖地、环且无外源、相同外观不同物、缺图、错误包、纯资料、实例属性保留。A 使用 lookupItem，B 使用 visualFor，D 负责实际产出。旧无挂点物允许标记“仅传统库存”，不得从显示名推导可装配性。禁止加货、改价格或改词条。

### WP-R 网格与资源

`visualBuffers(handle,{mirrored=false,colorSpace}) → [{materialKey,positions,normals,colors,indices,bounds}]` 纯适配 V3 buffers 与旧 mesh 子网格，声明输入色域和统一输出，禁止原地改共享数组。`new BufferOwnership({scope,createGeometry})` 提供 `acquire(key,row) → {geometry,release}`、`dispose()`，借用资源和自建资源显式区分，释放幂等。

以 PackWorldHydrator、InteriorFurnishingAndFurnitureInteraction、assetViewerApp、lightingPreviewApp 的转换为样本。测镜像与法线方向、16/32 位索引、颜色只转换一次、缺属性、越界索引、非有限值、空几何、两个实例共享后逐个释放、两个真实地标及预算版。固有材质、骨骼、透明边界、着色器由现有渲染器管理。保留节点分组，不能把活动件拍平。

### WP-S 空架和结构件

`stampJoinery(frame,part) → {anchors}`，part 为纯数据 `{kind,from,to,finish,materialKey}`，先做立柱、横档、托钩三类。`buildFixtureRecipe(grid,recipe) → {anchors,ports}`，recipe 有 `origin,size,turns,parts,slots`，每个 slot 指明 `id,socket,kind,point,clearanceM,accepts`。调用 ComponentFrame、resolveAnchors、PortDeclarations 和 VoxelV3SurfaceCraft.paint。先校验全部边界、声明与重叠再落格，只处理固定结构。不得依赖 world、运行中库存或 Three。外层 finish 只调用一次。

测 [Skill 18](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md) 四向、偏心、净空、异材与局部木纹、错误不留半件、真实 AtomicSpec 与 fitItem、双档保持 ID。两种不同受力结构的空架和一个空台用夹具展示。与 B 区分，S 不画商品、不驱动陈列，不动共享核心和正式包。

### WP-T 增量验收计划

首文件是 CLI `node scripts/engineering/plan-asset-checks.mjs --base <sha> --json`，第二文件导出 `assetImpact({before,after,changed,manifest,previousManifest}) → {mode,packs,paths,reasons,commands}`。基于 scan-modules 的导入与反向图，结合 Git 只读差异、未跟踪文件、旧新 manifest 和内容摘要。命令只打印。禁止执行计划、写扫描归档、修改索引或依赖工作区外状态。

测叶模块、多个包共用助手、未跟踪新增入口、删除、重命名、仅旧图可见、纯文档、未知动态依赖、门禁配置和公共内核变更。未知基础或无法证明局部闭包一律 full。保留 `eng:packs`、`eng:routes`、`eng:atoms`、受影响双档检查和消费端测试。不得缩减发布全验，不能用同名文件或修改时间替代路径和摘要。

### WP-U 输入和提示

`chooseIntent(input,candidates,context) → {winner,blocked,reason}`，`projectPrompts(candidates,context,bindings) → [{intentId,labelKey,device,binding}]`。候选 `{intentId,actionId,targetId,layer,priority,distanceM,enabled,labelKey}`，两端共用第一文件的选择逻辑。绑定来自 InputRouter，按模态、占位退出、战斗、任务、交互、通用快捷键等情境排序，同层按显式优先级、距离和稳定键打破平局。

复核 UnifiedWorldRuntime.shortcut、InteriorFurnishingRuntimeAdapter.interactWithInterior 和 HUD。测输入法与文本焦点、按键重复、F/J/Shift+V、菜单遮罩、坐位退出、同键多目标、设备切换、目标消失、提示与实际胜者一致。纯决策模块不监听 DOM、不调用任务或领域服务，按键状态仍归原输入系统。

### WP-V 区域请求与原型

`new PrototypeLease({queue,scope,load,instantiate})` 提供 `acquire(key,ownerId,priority) → Promise<{instance,release}>`、`releaseOwner(ownerId)`、`dispose()`。`new ZoneRequests({leases})` 提供 `sync(zoneId,revision,rows)`、`unload(zoneId)`、`dispose()`。rows 含稳定 placementId、packId、assetId、lod 和规范化构建参数。key 覆盖模型、文化、形态、种子、繁荣度、材质及影响几何的输入，忽略摄像机与时间。仅在构建器显式声明等价时共享参数桶。

读 LazyAssetQueue 的去重与 owner 取消语义、ResourceScope、PackWorldHydrator 的原型表及 PackAssetRuntime.mount。不得再持有一份永久网格缓存。共享加载和每实例状态分离。测同包并发、双区域取消其一、晚到旧代、销毁中完成、原型失败后重试、只释放自有句柄、重复卸载、换 LOD、激活后的独立抽屉。B 负责货位投影，R 负责缓冲，V 只管请求与持有时长。

## 主控合流次序与交叉验收

| 序 | 共同入口的唯一改写者为主控 | 必须提交的证据 |
|---|---|---|
| 1 | K、L 固定推进与快照，M、U 先接模拟处理器 | 新旧相同输入的阶段轨迹、重复帧、禁用切片回读、客端无写入、提示一致 |
| 2 | Q 接 A–E 和旧库存，M 接真实 A，S 交空宿主，B 交展示 | 两人争同位，最后一件取走，离开回区与存取档都不重现，失败不扣料，旧柜原样迁移一次 |
| 3 | N 接 G–I、J 接投影，O 接命中，P 接确认事实 | 栖地可复现，族群动作与模型一致，日常切战斗与谈判，回合与实时各一次结算，不重复发奖 |
| 4 | R、V 替换旧适配与装载，T 对照 F 和完整扫描 | 同资产四端颜色和朝向，跨区缓存与回收，完整扫描检出的受影响项均在增量计划里。人工审图继续保留 |

每次只切一个生产调用点，旧路径留作对照直到回归通过。进入另一条独立链不必等待提交。合流席跑两批全部独测、根级测试、已有主机与画廊回归、工程门禁和两种构建，检查最终 diff 中不存在同功能双路执行。
