# 10 可动家具、插槽与储物 V3.2

先验 [03 家具](03_SKILL_FURNITURE_AND_DECOR.md) 的尺度、坐面、桌面和接近点。保留原有 ID 和完整动作插槽。制作端把柜体、抽屉、门扇、支杆拆成独立命名子件，拉手跟随对应子件。关节与人物接触点写入 `entry.furnishingMeta`，新物品端口另写同级 `entry.atomicSpec`。输入、声音、阻尼、物品转移和存档归运行时。

## 可直接沿用的结构

~~~js
const furnishingMeta = {
  role:'storage', functionalSlotType:'storage_chest', interactionType:'store',
  motionClearanceM:0.36,
  articulations:[
    {node:'upper',type:'slide',axis:[0,0,1],distance:0.36,damping:12},
    {node:'door',type:'hinge',axis:[0,1,0],pivot:[-0.28,0.25,0.32],angle:-1.55}
  ],
  storageProfile:{kind:'cabinet',slots:8,lockable:true,locked:false,lootTags:['herb']},
  interactionSockets:['upper','door'].map((part,i)=>({
    id:part,part,actionId:'store',actorAnchor:'feet',
    labelZh:i?'拉开柜门':'拉开药屉',exitLabelZh:i?'关上柜门':'推回药屉',
    approachLocal:{position:{x:i?0.3:-0.3,y:0,z:1.2},yaw:Math.PI},
    contactLocal:{position:{x:0,y:0,z:1.08},yaw:Math.PI},
    exitLocal:{position:{x:0,y:0,z:1.32},yaw:Math.PI}
  }))
}
~~~

- 每个 node 名在整件内唯一，必须能从运行时根节点查到。纯数据可交具名 children，每个 child 带独立 geometry 和局部 position。导出前复核引擎转换后的名字，禁止把活动件焊入同一网格。旧档按一个柜体共用一个容器恢复。新作按 [16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 为每个独立柜腔或抽屉分配 storage 端口，共享同一柜腔的多扇门仍只记一次库存。迁移前走旧会话，迁移后只交 InventoryService 记账，禁止双写。
- slide 的 distance 为正米数，方向由非零 axis 给出。hinge 和 pivot 的 angle 为有符号弧度。轴和 pivot 均用父组局部坐标，缺省绕命名组原点旋转。箱盖把原点放在后沿，+Z 朝向玩家时可用 X 轴和 -1.76 rad。杠杆用 pivot。阻尼建议 8–16 每秒。
- 在关、半开、全开三姿态检查穿插。motionClearanceM 给出向前超出闭合包络的最大距离。摆设目录把前后深度保守扩大这个值；侧开件另扩大原始 X 包络。站位、接触点、门扇扫掠区互不相撞，保留 0.30 m 操作空隙。任何抽屉不能把玩家推进墙里。
- 普通坐卧、工位和炉火用 sit / lie / craft / kindle 插槽或原有规范动作。坐卧继续用骨盆接触点。点炉按 utility 交互分发，火焰与燃料另由场景接管。储物插槽用 store，part 指向 node。显式 part 允许射线命中子件；未指定时储物动作联动整组。

## 接入与拒收

1. [目录](../../src/world/interior/InteriorAssetCatalogIndex.js) 只读元数据。[交互系统](../../src/systems/InteriorFurnishingAndFurnitureInteraction.js) 负责放置和 [F] 占位，`handleKeyFInteraction(actor,{hitObject})` 可接命中对象。优先沿用游戏现有 [F] 提示。主动退出、移动、离屋都须释放占位。
2. [控制器](../../src/world/interior/ArticulatedFurnitureController.js) 接受 onFurnitureSound 回调。锁由宿主调用 `articulated.setLocked(containerId,locked)`，开启时禁止上锁。slots 限制不同物品堆数。lootTags 是筛选提示，生成掉落及判定开锁权归玩法层。
3. 用稳定 instanceId 和 containerId。旧路径通过 containerSession.deposit / withdraw 和唯一 commandId 验物品守恒。禁止在资产脚本里另存一份背包。离屋释放网格和拾取引用，序列化只保留容器、操作回执与关节姿态。读档后重新取得交互占位。
4. 运行 [药材柜与包铁箱示例](../../src/core/asset_runtime/NextGenExemplarBuilders.js)。提交开合中间帧、同柜双人争用、满格退回、上锁、重复指令、开到一半存读以及离开后零绑定的结果。任一丢物、重复、穿墙或无法退出均拒收。
