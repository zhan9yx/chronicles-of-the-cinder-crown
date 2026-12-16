# 18 固定构件复用与素材接入

## 先查绑定再验收

按 [20](20_LOCAL_ASSET_REVIEW.md) 以主控锁定的 ID 列表执行。取最新实建清单的 catalogByPack 做交集，按 routed 分出系统项，按 assets[].modules 与 descriptor 查落点。skipped 表示尚未实建。每件保留可追溯的源文件和最终句柄两个层次。曝光在文件里的关键词仅用于定位。

导入 pack 时仅登记数据，尺寸和预算由离线实测回填。build、buildVisual、meshWithBakedAO 不在模块顶层、静态字段、顶层 map 或立即执行表达式中触发。收件看 eager 的调用栈，先确认实际调用文件再移走顶层工作。展馆维持预编索引、按需读包、列表虚拟化与隐藏暂停。

适用 Session 2、族群专场、场景装配、编剧与验收席。结合 [15 建筑](15_LARGE_BUILDING_DETAIL_AND_REVIEW.md)、[16 挂点](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)、[17 族群](17_CREATURE_FAMILIES_AND_VARIANTS.md)。同一内容只登记一份身份。画廊里看得见、运行时能装载、正式场景选用了、主机允许操作，分别留证。

## 先查再建

跨楼翼、层段、街口或独立房号的项目先按 [19 总图和模块地址](19_COMPLEX_BUILDINGS_AND_PRECINCTS.md) 拆分。一个原型只登记一次，重复实例持稳定地址与服务引用。生物复用动作时按 [11 受力点与目标](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 实量每档 motionFit，再将声明交给 rig。保留原型接边证据和每个场址的通达实测，动作另交受力全程。

1. 主控每个合并点运行一次 `npm run --silent eng:routes -- --json > "$out/routes.json"`，把同一份带版本号的结果交给各席。`out` 为树外收件目录。逐件复查用 `npm run eng:routes -- --entry qst_splitjaw_overturned_cart`。单件命令仍核对全局引用，批量派工优先共用 JSON。预览用输出中的 preview 链接，例如 `asset-viewer.html?onlyPack=pack_c12_quest_bespoke_props&asset=qst_splitjaw_overturned_cart&craft=v3&spin=0`。省略 onlyPack 可检视完整库。
2. 对抽到的候选，在相同视角查看旧雕刻、背面、占地、支撑面、动作净空和预算版。可变状态交现有声明，可动部分保留独立节点，能拿走的物件单独建。只有外观差异用同一身份的参数或变体。完全不同的几何用途再创建新 ID，旧 ID 不移作他用。
3. 复用格网、材质纹理、局部受力结构和接触面。禁止复制整屋、整套陈列或整只生物后仅靠换色、拉伸或随机噪声凑数。先画一件基准，第二件必须能从轮廓、承力方式、动线或用途分辨。明确哪几处需要专雕和实际尺寸，不提高每席数量。

## 固定件和挂点共用局部坐标

下面是可从仓库根目录用 Node ESM 运行的接口样例。演示空架横梁、挂点和独立物件的相对姿态。正式模型仍须完整支撑、真实接触点、净空、碰撞、材质和审图。模板产出纯数据，包内导入使用实际相对路径。

~~~js
import { grid, paint } from './src/core/VoxelV3SurfaceCraft.js'
import { componentFrame, resolveAnchors } from './src/core/authoring/ComponentFrame.js'
import { hostSpec, displayPort, itemSpec } from './src/core/authoring/PortDeclarations.js'

const g = grid(48, 40, 32, 0.020)
const f = componentFrame(g, { origin: [6, 3, 10], size: [32, 28, 8], turns: 0 })
const wood = paint('timber', 0x865436)
for (const x of [0, 29]) f.box(x, 0, 0, x + 2, 27, 7, wood)
f.box(0, 19, 1, 31, 21, 5, wood)
const contact = f.anchor(15.5, 21.5, 3)
const [pose] = resolveAnchors(g, [contact])
const rack = hostSpec({
  ...displayPort('middle', 'front', pose.at, [0.38, 0.4, 0.12], ['small_box']),
  rotation: pose.rotation
})
const box = itemSpec(['small_box'], { kind: 'display', at: [0, 0, 0], sizeM: [0.26, 0.18, 0.10] })
~~~

- [ComponentFrame](../../src/core/authoring/ComponentFrame.js) 的 origin、size 都是格，box 包含两个端点。turns 从 0 到 3，每步绕正 Y 转 90°，正 Z 转向正 X。原点是局部零格所在的父格，旋转后要预留负向空间。越界拒绝写入。纹理函数取局部坐标，横梁转后木纹跟着转。
- anchor 整数落在格心，半格落在接触面。全部固定件落格后将所有点一次送入 resolveAnchors。它用近档实际占用范围的底面中心换算米和四元数。仅适用于默认底心枢轴。活动件要转到对应节点局部系。不能对每个点、每个远档、每帧重扫。示例中梁顶高 0.44 m。若加背板改变边界，重新计算全套挂点。
- 格网是构建期数据。用独立验收脚本生成和验证槽位值，随描述符交付 `entry.atomicSpec`，严禁为了发现挂点在模块导入期造整件几何。上例的 rack 和 box 分属两个 entry。rack 还需 `furnishingMeta.interactionSockets` 中唯一的 front，含 approachLocal、contactLocal、exitLocal。可参考 [rackExample](../../src/world/interaction/AtomicTemplates.js)。包内只引入 [PortDeclarations](../../src/core/authoring/PortDeclarations.js)，不得从 world 导入示例或游戏逻辑。
- 直接用 SurfaceCraft 的 paint、strand、lathe、lockRoof、finish 等纯构建器。共用固定件尽量落到同一格网和材料桶，活动件、内容物、通透面保留身份。建筑重复大段优先用模块实例。禁止每扇窗创建一个渲染循环。包中现有 budgetVariant、`inspectGrid`、`lodLevel`、dispose 语义保持。近档和远档都用相同逻辑 ID，远档简化不产生可拿物件副本。

## 谁读取哪些声明

| 声明 | 自动发现或校验 | 仍须提供的玩法证据 |
|---|---|---|
| 已启用 manifest 记录、模块 packId/domain、条目 id 与 buildVisual | 包内新增条目沿原 entries 导出，画廊与目录自动收录。新包由唯一合流者登记 manifest，入口按 `./目录/index.js`。Vite 从两端检查输出可达性 | 真实世界落点由固定计划或地区规则提供。视觉预览不能授权生成。跨包重名、错包、被禁用、分流到天气与 UI 的条目不能充当实体回退 |
| furnishingMeta.role、surfaceTopY、supportRects、interactionSockets | `InteriorAssetCatalogIndex` 通过 `resolveFixtureRole` 优先读取显式声明角色（`furnishingMeta.role`、`storageProfile`），不再受限于旧 `interiorPacks` 八包白名单；旧名称正则匹配仅作用于旧白名单包（或未带 `packId` 的旧调用）。`eng:routes` 给出用途候选，`eng:atoms` 查宿主和物件声明 | 进房间实际布置，检查接触、人物路径、抽屉扫掠、移动后退出。专属剧情物不强行塞进常规店铺 |
| atomicSpec、articulations、storageProfile、kineticParts、clothParts、glassPanes、waterFeatures | `FixtureBindings.compileFixtureBindings({ entry, root, layout, ... })` 复用 `readAtomicSpec`、`portVerbs`、`RoomKit`、`BodyBindings.sortBodyGaps`、`ActuatorSweep`、`AttachmentSurvey`、`ApertureSurvey` 与 `WorldContext.subjectKey`，返回冻结纯数据 `{ bindings, gaps }`（异常输入返回 `{ ok: false, reason }`）。未拆件 `articulationMetadata`、`atomicMetadata`、`kineticMetadata` 仅输出 gap，绝不绑定或旋转 `root` | 试空、满、换货、双人争用、座位占用、扫掠受阻、存读、卸载与夜景。表现不完整时不展示虚假动作 |
| roomKit（含门/窗变体可选 `portId`、`node`） | `compileRoomKit` 校验槽位几何、开洞冲突及同方案内不重复的 `portId`/`node`；`LayoutVariant.resolveLayout` 在未传 `entry` 时保持旧 `variantKey`、存档覆盖与选择顺序不变，传入 `entry`（或 `verify` 返回 `root`/`handle`）后接入 `compileFixtureBindings`，任一校验失败或槽位绑定缺失/受阻均整次退回无残留 | 实建双档核对门窗、楼梯净空与双向通达；替换失败时保留前态并释放临时句柄 |
| creatureFamily、motionProfile、availableActions、栖地和模型对 | 族群卡、行为键和近远模型分别验证，缺一项交对应编辑或引擎席 | G–J 合流后再验可生成地域、非战斗动作、形态与角色职责。外观名和稀有度不自动生成新物种 |
| 设定卡 asset、任务 cast、scene、customAssetRequests | Session 3 先验词条和物源，后引用精确包件对。已交专模和替代品都要可用。任务和目录复用同一批实体引用 | 实际触发、替代与提升、正确归属、失败路径和唯一结算。无实装的取得路径标缺口，不用文案兜底 |

## 可替换建筑构件编译与节点约束（Turn 18）

- 统一编译入口为 [FixtureBindings](../../src/world/architecture/FixtureBindings.js) 导出的 `compileFixtureBindings({ entry, root, layout, handle?, grid?, blocked?, boundsFor?, worldId?, hostId? })`。成功返回深度冻结的 `{ bindings, gaps }`；所有 gap 复用 [BodyBindings](../../src/core/creature_motion/BodyBindings.js) 的 `sortBodyGaps`，固定四键 `{ scope, target, reason, detail }`。
- 复用既有原子端口与动词：`door/open/close`、`control/activate/reset`、`seat/sit/leave`、`fuel/deposit`、`light/light/extinguish`（以及既有 `display`/`surface`/`cargo`/`storage` 等）。提供 `worldId` 与 `hostId` 时，端口 `subjectKey` 通过 [WorldContext](../../src/domain/world/WorldContext.js) 生成 `JSON.stringify([worldId, "port", JSON.stringify([hostId, portId])])`。
- 真实动作必须对应 `root` 下**唯一独立子节点**（`target !== root`，且 `root.name` 不得与可动节点同名，不得存在重名子节点或 `staticBaked` 节点），并具备合法非零有限 `axis` 与安全数值范围内的有限 `pivot`。缺少 `root` 时输出 `missing_root` 且不暴露为可用活动绑定。
- 延期或未拆件的 `articulationMetadata`（例如未迁移为 `type`/`angle`/`distance` 的旧字段）以及 `atomicMetadata`、`kineticMetadata` **只输出 gap**（如 `unsplit_articulation_metadata`），禁止自动提升为可动件或旋转整屋/整件 `root`。在存在未拆件 `articulationMetadata` 时，缺失 `node` 的 `door`/`control` 端口输出 `unsplit_port_node` 且不进入可用 `bindings.ports`。
- 提供 `blocked` 探针时，活动件与 `actuator` 复走 [ActuatorSweep](../../src/world/machinery/ActuatorSweep.js) 的 `checkActuatorSweep`（未显式传 `bounds`/`boundsFor` 时由 `parentLocalBounds` 从绑定态几何计算父局部包围盒）；未提供探针时诚实标记 `sweep: { status: "unverified", reason: "missing_probe" }`。[ArticulatedFurnitureController](../../src/world/interior/ArticulatedFurnitureController.js) 的 `bind` 与 `setOpen` 已接入该校验，失败时保持既有绑定、命中表与状态零残留。
- [FixtureRecipes](../../src/core/authoring/FixtureRecipes.js) 的 `buildFixtureRecipe` 保留原有 `slots`（`display`/`surface`/`cargo`）契约，并支持可选 `ports` 数组声明 `door`/`control`/`seat`/`fuel`/`light` 锚点（`seat` 校验底部实格支撑，`fuel` 校验 `slots` 与 `accepts`，写入失败整批回滚格网与材质表）。

## 当前基线和收件

`2b8a439` 上 101 包共 2,663 个可预览构建入口，其中 2,513 个可作实体候选，150 个分流。分流包括 18 个天气、24 个水体天气配方、17 个表情、5 个布局、9 个政体、4 个衣橱界面、72 个故事数据和 1 个海上遭遇。246 件有家具元数据，165 项命中旧室内用途识别，94 项同时在既有包池。三个数字口径不同，不据此自动返修。

实体关联共 50 个卡片引用、66 个演员引用、115 个场景物引用、2 个已交专模引用和 653 个固定中心放置引用。仅计这些来源，去重 293 件。未列入的程序化放置、运行时变体和其他消费者不能据此判定无用。新协议宿主、物件、族群正式声明均为 0，旧件仍可沿旧路径使用。仅描述符中检测到 19 件布料、20 件玻璃、7 件动力、2 件水体，部分渠道只在建成后出现。

**每席交件**附 base、包件对、复用模块、局部点、能力声明、preview、预期用途、实际消费入口与截图。按[总控限额](../PRODUCTION_WORKFLOW.md)分批。替换共享助手必须重测所有引用者。增量计划尚由 WP-T 实现，发布前全库门禁保留。

~~~sh
npm run eng:routes -- --entry "$id"
npm run eng:v3-admission -- --entry "$id" --strict-v3
npm run eng:v3-scan -- --entry "$id" --json
node --test tests/asset-pipeline.test.js tests/atomic-interaction.test.js tests/turn18-fixtures.test.js
~~~

新挂点件按类型另跑 `npm run eng:atoms -- --entry "$id" --require host`，物件用 item，族群用 family。建筑用 `npm run eng:architecture -- --entry "$id" --strict`，整波依 15 交审图。总控保留完整包、设定、任务、双构建和主线回归。成功读到目录只能证明引用有效，不能替代真实模型、交互与画面验收。
