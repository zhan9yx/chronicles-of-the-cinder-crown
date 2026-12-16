# 16 可拆素材与交互挂点

## 由外观推导操作义务

首次建模先在草图上编号所有会动、可取、可坐、可开启或有计时含义的构件。逐项交代使用者、触发、可达点、时源、独立节点、占用、终止、读档与拒绝反馈。明显功能缺少现成端口时先登记缺口，保留固定壳和独立件。只有装饰须给出理由和可视差异。主控按 [20](20_LOCAL_ASSET_REVIEW.md) 要求本地复验人独立反列功能，并对每个声明端口提交 use_ 加端口 ID 的实测记录。

- 公共钟的时针、分针分别用 clock 的 periodHours 12、1。手动鸣钟、闸门、吊机用 control 与同名 actuator 节点，交行程、占用和两端验证。垂直门用 travel 为 slide，amplitude 为米，往复摆铃用 cycleSeconds，角幅为弧度。控件只请求主机，展馆试动只动副本。音效和碰撞另验。
- 上货口、尾板、车轮、制动杆都应有用途。kineticMetadata 只可提供枢轴线索，四个轮缘分别接地不等于能滚动。实际持有与撤下仍由库存、宿主和物品协议决定。每个需要实物的端口必须找到同目录中能通过 fitItem 的真实物件。

[总控排期](../PRODUCTION_WORKFLOW.md) · [声明校验](../../src/world/interaction/AtomicSpec.js) · [纯数据模板](../../src/core/authoring/PortDeclarations.js) · [空架夹具](../../src/world/interaction/AtomicTemplates.js) · [构件与挂点](18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md) · [库存事务](../../src/world/interaction/AtomicTransfer.js) · [验收测试](../../tests/atomic-interaction.test.js)

## 先画一张空架

遮住全部货物，架子是否仍有完整背面、受力点、承托面和清楚的用途？再把一件货放到别处，它应能单独摆放、拾取、交易或穿戴。两个问题分别决定底座和物件的边界。空架、半满、换货、拿空用同一模型。换租户、换季、补货只改布置和库存。

| 层 | 判据 | 制作结果 |
|---|---|---|
| 固定细节 | 无独立身份、从不移动，拆掉也无玩法 | 卯榫、铆钉、刻纹、固定托钩、钉死的铭牌随底座。可合批。 |
| 宿主活动件 | 始终属于同一宿主，仅关节、光照或材质状态改变 | 屉面、拉手、门、炉盖、井轮按 [10](10_INTERACTIVE_ARTICULATED_FURNITURE.md) 和 [09](09_KINETICS_CLOTH_GLASS_AND_WATER.md) 命名。拉手跟屉，开合本身不产物。 |
| 独立物品 | 能离开原位、改变所有者，或能单独消耗、交换、修理、染色、成为证物 | 给独立目录条目、真实尺度和放置姿态。刀、杯、货箱、书、药袋与衣物不写入底座体素。外观变体仍共用物品定义。 |
| 组合与捆包 | 作为整体出售或消耗，操作永远只指向整体 | 一份餐食、一捆草可整体建。若能拿走其中某件，该件要拆，盘可回收时单独交盘。可独立拆包的产出归配方。 |
| 整体陈设 | 明确无法操作内部件，且不会在场景中暗示可拾取 | 浮雕、固定标本、远景摊位代理可合并，审图说明为何固定。近景可用物件移走后远景不得重现。 |
| 世界组合 | 相对独立的子系统或可变陈列 | 房壳、店具、商品分三层。车体与座位、货位分开。预览满载由场景配方组装，存档中空位就是空位。 |

`assetId` 指样式，`hostId` 指世界放置实例，`port.id` 在实例内稳定，`itemId` 指物品定义，`instanceId` 指唯一物。人物接触点、物品挂点、角色骨骼槽分属三套坐标。禁止用数组顺序、显示名、网格 UUID、相机距离或演员 ID 代替放置 ID。v1 每个描述符选宿主或物品之一。可搬动且有内部库存的整箱按可迁移宿主处理，连宿主 ID 一起迁移，暂不允许容器套容器。

## 声明一把尺子

只在包入口提供可序列化的 `entry.atomicSpec`。旧件缺省返回 null，继续走原交互。新声明与现有 `entry.furnishingMeta` 同级。模板为普通数据，禁止资产作者启动事件循环、读背包或保存场景引用。

~~~js
import { hostSpec, itemSpec, displayPort, drawerPort } from '../../src/core/authoring/PortDeclarations.js'

const rack = hostSpec(
  displayPort('left','front',[-0.24,0.9,0],[0.30,1.5,0.18],['long_gear']),
  displayPort('right','front',[0.24,0.9,0],[0.30,1.5,0.18],['long_gear']))
const gear = itemSpec(['long_gear'],{kind:'display',at:[0,0.64,0],sizeM:[0.20,1.28,0.10]})
const cabinet = hostSpec(
  drawerPort('upper','upper','upper',[0,0,0],1,['herb']),
  drawerPort('lower','lower','lower',[0,0,0],1,['herb']))
~~~

- `hostSpec(...ports)` 生成 `{version:1,ports}`。`id` 用小写下划线，`socket` 指本件 `furnishingMeta.interactionSockets`，缺省才读顶层同名数组。每个被引用的接触点给齐 `approachLocal/contactLocal/exitLocal.position.{x,y,z}`。一位玩家站在 front 可操作左右两个挂点。`socket.part` 若存在必须匹配 `port.node`，后者只能指唯一的 articulation 或 kineticPart。无 node 时相对宿主。不要靠名字猜哪个抽屉开了。
- `at` 是父局部米，Y 向上、+Z 朝前。可选 `rotation:[x,y,z,w]` 为单位四元数。`clearanceM` 和 `sizeM` 是挂接姿态下的 XYZ 全尺寸。陈列和货位用居中包络，桌面用底面中心，桌面点必须在裸面矩形内。运行时用 `T_port × inverse(T_itemMount)`，作为对应节点的局部矩阵。禁用缩小货物过检。净空只是初筛，还要在关、半开、全开与邻位全满时测真实碰撞。不同承托方式各交一个姿态。
- `itemSpec(tags,...mounts)` 生成 `{version:1,item:{tags,mounts}}`。每种可见 kind 至多一个挂法。纯抽象库存物可以只有标签。标签取交集，不自动把任何商品视作装备。穿戴走 [12](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md)，展台 `__display_stand`、价签与底座不得跟人走。
- 容量按不同物品堆数。一个物理挂位只能持有一件。柜体各 storage 的 slots 之和等于原 storageProfile.slots。单一箱盖可以对应多堆。20 个独立药屉可以各一格，不要把原 20 格复制 20 遍。不同门共看一个柜腔时只建一个 storage，额外门用 door 控制。旧存档先迁移一次，账实不符就中止，保留旧档。

## 动作分派表

每个操作只走一个处理器。所有动作键由 `portVerbs` 导出，`kind` 不等于动画 actionId。人物姿势继续用 InteractionSocketRegistry 和标准动作。下表指派 WP 为下一批执行目标，当前库存核可直接跑 place/take/deposit/withdraw，其余动作由旧系统或待接适配器处理。

| kind | verb | 行为边界 |
|---|---|---|
| display / surface / cargo | place, take | A 校验占位和权限，B 在固定或随动挂点显示同一件。放回时再测净空。 |
| storage | open, close, deposit, withdraw | C 查锁与指定活动件，关门不清物。 |
| input / fuel / output | deposit, withdraw，output 只许 withdraw | D 工料、燃料和产出分账。工位开工前复核，一次产出，满格回滚。 |
| station / counter | begin, craft, leave / trade, leave | station 必填 domain。D 按既有工艺域调配方，E 柜台转交交易服务。 |
| seat / rest | sit, leave / rest, leave | E 骨盆对位、站起净空，时间和恢复由主机判。 |
| passenger / helm | board, leave / pilot, leave | E 跟随载具，分开乘员和操纵权。 |
| light / control / door | light, extinguish / activate, reset / open, close | E 灯、闸、栓与杠杆需权限和扫掠净空，燃料扣除归 D。 |
| water / resource | draw, fill / gather | D 判水量和容器、成熟度与采集周期，来源须可追。 |
| text / clue | read / inspect | E 公告、文书、遗迹线索只投递已确认事实，发现任务由剧情系统决定。 |

## 一次物品转移

主机创建一个 `AtomicTransfer({inventory,lookupItem,authorize})`。目录回调返回 `readAtomicSpec(itemEntry).item` 或 null。authorize 必须同步返回 true，核对发起角色、有效占用、距离、遮挡、锁、产权、穿戴占用和真实空隙。禁止把测试里的常量放行带入游戏。`bind(hostId,entry)` 返回卸载函数。卸载只断开引用，恢复时先还原 InventoryService，再还原转移回执，最后绑定场景。

~~~js
const result = transfer.execute({
  actorId:'hero', sequence:1, commandId:'put_1', expectedRevision:inventory.getRevision(),
  hostId:'shop/3/rack', portId:'left', verb:'place',
  itemId:'gear', instanceId:'gear_17', quantity:1
})
~~~

`sequence` 是每个角色在物品转移流内的单调序号，重试不得换序号或请求体。只缓存每人末次成功，老序拒绝。`expectedRevision` 是库存全局修订号。失败重读，不得盲重发。仅主机读取 `inspect` 的 owner 和 items，向外只投影已获准的可见内容。`port/` 前缀归库存服务内部使用，玩家、NPC 不得冒用。手持物先经装备系统解除占用。不可由网络调用者提交任意源或目标账户。先用真实 InventoryService 做离线验收，再走房间双端争用和重连。

## 历史件拆解顺序

1. 跑 `npm run --silent eng:atoms -- --entry ID`，再看同一 ID 的 V3 报告、正背面和原 build 函数。候选只是线索，尤其要复核被误标工位的长凳、宠物床、仿箱生物和固定广告。记录 `keep_fixed / add_ports / split_payload / split_joint / split_both / route_elsewhere` 及证据。旧对象无声明不能直接判失败。
2. 在原构建函数里按用途提取绘制段和局部原点。优先复用已登记单品，保留主体 ID、比例、原预算版、材质、磨损与碰撞。可复用的支撑留在空架。抽屉与货物分离时补足柜腔、内壁、导轨、托架背面和被遮挡的断面。不要用按色抠图、整体清空再画或强删连通域来拆件。
3. 在无库存的独立实例检查空架。放一件、换另一种、拿空、切远近、加载存档，另一架不应受影响。批处理按原型、材质与 LOD，临时实例释放不得销毁共享几何。原满载展示由只读预览配方组装，游戏首次配货必须有已结算的物源事件。反复加载不再配货。
4. 交 `eng:atoms -- --entry ID --require host` 或 `--require item`，以及 V3 双档、预算、正背面、空架和满载同机位图、操作后净空、双人争用、背包满、存读和卸载零残留证据。目录兼容不证明已接入库存、网格无穿插或物品实际可获得。最终要在主线实测。

**先核三件**　`c9_exh_carved_twinblade_rack` 保留两层托架，分出两件展品与可取小瓶。`c4_ms_furn_heraldic_lance_armor_rack` 保留柱架，分开陈列、穿戴与底屉。`c4_it_furn_halberd_shield_armory_stand` 保留横梁与挂钩，五个长位、三个圆位、双屉各有身份。具体来源见[总控复核表](../PRODUCTION_WORKFLOW.md)。待云端同 ID 的最终版本入库后再核，已分离就只做验收。

## 持续状态与画面分工

把宿主端口和持久实例写在同一张交接图。燃料槽 fuel 只管放取，light 负责点熄，control 负责机构行程，resource 用于采集。端口只填 AtomicSpec 已有字段，耗时、烟道、投影与再生参数由 Astra 接在宿主旁。[主线夹具](../../tests/turn14-facilities.test.js)覆盖室内外接线，正式签收还需操作该 ID 的实际模型。

`entry.facilities` 或该档句柄上的 `facilities` 与 `atomicSpec` 并列。每条 `hearths` 填 `{portId,flue,burnMs,fuel:{portId,itemId,quantity}}`，两个 portId 分别指向点火与添柴口。点火口采用 `warm_hands_by_fire`，柴箱口可用 `carry_heavy_crate`，各自有可抵达的接触点。当前普通木材用 `raw_timber_logs` 和标签 `fuel`。单燃料口按 F 添一份，转向炉口再按 F 点燃。自定义物源由主机提供，拒绝时保留原库存。

`flue` 交 `id, inlet, outlet, passageCells, minWidthM`，前三维坐标均按本档实建网格。用 `finish(id,grid,ctx,extra)` 传递唯一根网格，宿主从实物抽验通道、侧壁和出口上空。缺测、堵塞或侧漏保持冷态。活动遮挡由主机通过 `facilitiesFor(host)` 提供即时探针。机构在 `actuators` 登记 `portId` 和局部 `bounds`，主机补 `blocked(sample)` 查自体以外的占用，证据缺失则停止行程。

- 壁炉先验烟道和点火资格，点燃时由现有主机库存扣一份有效燃料。空炉和加柴未点保持冷态，火光对应炉膛，烟只出真实排口。提前熄灭和燃尽同步设施开关，读档、切区、客端重放都沿用同一份账。
- 吊机把控制台绑定到唯一活动节点，拦截行程中间的遮挡，复位后可重新操作。真正装卸按 cargo 独立转移，机构摆动只代表姿态。
- 可采植物按放置 ID 与再生代次供货。两人抢最后一份、背包已满、未成熟和旧请求重放分别验证，按物源回执改变外观。装饰草只做实例风动，碰撞与获取按种型和用途明确声明。

<a id="serving"></a>
## 餐桌、菜品与份额

餐桌上放与取沿用 surface。菜品可单独搬运时交 itemSpec，餐厅的就座权沿用 seat。**用餐**由餐饮域处理。主控将下面的纯数据旁单与具体菜品目录键配对，[readMealBinding](../../src/domain/dining/MealBinding.js) 负责读取。它独立于 atomicSpec 的 20 种口。示意变量要替换为受信目录里的真实 ID。

主机经 `worldPorts.dining` 提供 hasRecipe、hasItem、resolve(dishUid)、positionOf(actorId)、authorize 和可选的 onServing。先把角色真正落座，再经 [DiningSessionCoordinator](../../src/extensions/life/DiningSessionCoordinator.js) 的 consumePortion 提交。首份移交整盘，后续份读餐桌存档，末份返器皿。效果由原烹饪服务结算，投影失败只重绘。按 [两人实配方用例](../../tests/turn16-interactions.test.js) 复跑满包与冷读档。

~~~js
const servingSpec = {
  version:1, recipeId, foodItemId, portions:4, returnItemId
}
~~~

- version 固定 1。recipeId、foodItemId 分别对应已登记的配方和实际可消费物品。portions 是一盘初始正安全整份数。一次命令只取一份。可选 returnItemId 只表示最后归还的器皿，要求有独立物品且与食物不同。已独立入账的器皿留在原处，省略此字段。拒绝无来源的键、未知字段和自带效果脚本。缺绑定时保留陈列。
- 每盘唯一 dishUid。由主机核对位置、席位、产权、库存和 expectedRevision。actorId 与 commandId 共同标识一次命令，同键同请求重试读原回执，同键改参拒绝。事务同时写份额、实际库存、效果与必要的空盘归还，成功才更新外观。沿用 DiningSessionCoordinator 和原消费路径，只有一个效果提交者。失败整笔保持原状。
- 拍双人争末份、离区、满包、读档与重复投递。记录前后库存、份额、版本与效果次数。餐位、取用、端走、用餐分别复验。载具 passenger 不替代动物的许可与乘姿，后者按 [17](17_CREATURE_FAMILIES_AND_VARIANTS.md) 走。
- 架具的 supportRects 表示可新放物品的净区。拆件检查还要看整架的实际层板与承接物。两处分别保留 declared 和 inferred 的实测。存在占用触发目检，不能直接判为烘焙货品。

## 统一设施输入、自动意图与风驱机构

跨系统设施适配器位于 [FacilityInputs](../../src/app/FacilityInputs.js)，复用既有 `AtomicWorld`、`WorldFacilities`、`HearthCycle`、`InteractionAuthority` 与 `InventoryService`，不引入第二套库存或状态副本。标准建筑/家具复用的最小动词基线为 `door/open/close`、`control/activate/reset`、`seat/sit/leave`、`fuel/deposit`、`light/light/extinguish`；表现不完整或缺少实建节点时拒绝展示与执行。

- **`facilityInputs(atomicWorld, frame, options?)`**：只读返回冻结的 `{ heatSources, contacts }`（不推进也不修改壁炉状态）。每个 `heatSources` 为精确四键 `{ key, position, radiusM, deltaC }`（可直接传入 `sampleEnvironment`），取已加载壁炉实测 `fireAt` 的世界坐标；`flame` 输出满额 `deltaC` 并发出 `contact.heat`（`tempC: 260`），`embers` 按余热半幅衰减直至 `cold` 移除，冷态不输出。可选 `options` 支持按 `domainId`、`floorId`、`fromPosition`/`lineOfSight`、`actorId` 预筛，以及提供 `environment(position, portKey, host)` 在露天降雨时对燃烧壁炉生成 `contact.water`。访客端返回空数组；暂停帧保留 `heatSources` 且不产生新 `contacts`。壁炉绑定可在 `hearths` 项上附加可选正有限数 `radiusM` 与非负有限数 `deltaC`。
- **`requestFacility(atomicWorld, actor, intent, options?)`**：只接受携带 `commandId`、`id` 或 `rootEventId` 的可追溯纯数据意图与 `portVerbs` 精确动词。校验宿主已绑定、非空壳（存在 `root` 及声明的 `port.node`）、未隐藏、未断连、未处于战斗中，以及同一权威内未重复提交旧 `commandId`（带匹配 `sequence` 的精确重试仍走 `InteractionAuthority` 幂等回放）。所有有演员命令统一经 `AtomicWorld.execute` 重走权限、租约、距离、库存修订与扫掠校验。对他人物主端口的 `take`/`withdraw` 或显式 `contested: true` 抢夺，仅对显式授权目标（`host.contestable`、`host.contestablePorts` 或受信 `options.canContest`）开放；首次成功后可经 `WitnessAndDisposition` 记录 `crime.theft` 见证。`actor === null` 仅允许来自 `ContactRules` 的可追溯环境熄火意图（`ruleId: 'facility.extinguish'`、`reason` 为 `rain`/`contact.water`/`contact.cold`）作用于 `light` 端口，不扣减库存并保持 `HearthCycle` 存档兼容；战斗中默认拒绝，仅在受信 `options.allowCombatContact` 返回 `true` 时放行该白名单环境熄火。
- **`options.onFact(fact)` 单一出口**：对外规范 `worldFact` 只在 `AtomicWorld` 的成功提交出口发一次（成功且首次非重放的命令状态转变、壁炉燃尽、环境熄火），不在失败、重放、无变化开关、访客端或 `restore` 读档时触发。`WorldFacilities` 与 `FacilityActions` 不调用 `onFact`；`PlantWorld` 的 `gather` 事实由植物/地点层独占发射，`AtomicWorld` 跳过代发。
- **风驱机构（`KineticAndWaterDriver`）**：`rotate`、`oscillate`、`clock`、`gear`、`actuator` 保持原语义；仅有显式风绑定的唯一独立子件（`mode: 'wind'`，或为兼容五模式旧包过滤器而在 `mode: 'rotate'` 上声明 `wind: true`；缺失、`node === root` 或重名直接抛错）才会采样 `ContactRules.sampleDrive({ wind, axis })`。驱动将父局部轴旋至世界空间，乘以可选 `speed` 倍率（默认 `1`），优先读取 `options.wind` / `binding.setWind(wind)`，其次读取 `driver.update(seconds, hour, focus, clockHour, wind)` 第五参；缺省、零风或非法风输入时转速归零，暂停或首帧不跳变，并可继续作为 `gear` 的主动源。
