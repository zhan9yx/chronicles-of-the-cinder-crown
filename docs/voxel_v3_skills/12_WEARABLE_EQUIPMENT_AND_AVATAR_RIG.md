# 12 可穿戴装备与玩家骨架 V3.2

展架上的可取装备另按 [16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 交独立挂接姿态，穿戴使用同一物品实例。

适用角色、同伴和兼容人形怪物。先读 [基础准入](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md)、[关节验收](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) 与 [动作](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)。参照[港灯巡守样板](../../src/avatar/WearableAvatarExemplar.js)及[挂接器](../../src/avatar/WearableMounts.js)。旧展品继续陈列，只有带有独立穿戴描述的物件能上身。

## 从一件衣服开始

1. 在标准人形绑定姿势刻一版，适配参考身高 1.76 m，资产单位米，+Y 向上、+Z 向前。沿用 Tier A 的服装格距上限 0.010 m。把胸、腰、上臂、前臂、手、股、胫、足分别制成本骨局部硬壳。手肘、肩、膝或腰线不能焊死。每件硬壳做六邻域检查，内侧折边跨枢轴，按最大弯角与 LOD 复测。
2. `buildVisual({mode:'wearable'})` 返回可穿戴描述，任何格都不能含人台、支柱、木底。`mode:'exhibit'` 用同一组零件和独立的 `__display_stand` 子组，标 `userData.isDisplayStand=true`。借用支架须归还池。穿戴、预览换装和卸装只操作实例，不移除共享原型节点。未改造的旧展品不能直接挂到人身上。
3. 编号和矩阵遵循 [Rig.d.ts](../../src/contracts/Rig.d.ts)。参考结构如下，`chestBuffer`、`upperArmBuffer` 与 `panelBuffer` 代表构建器的局部缓冲。单个 socket 可有多块。作者交数据，不在包中创建渲染器或逐帧回调。

~~~js
const jacket = {
  rigSchema:'voxel_v3_wearable',
  wearableParts:{chest:[chestBuffer], 'upperArm.L':[upperArmBuffer]},
  garmentMeta:{
    id:'coast_jacket',slot:'upper_outfit',layer:2,
    requiredBones:['chest','upperArm.L'],
    coverageMask:['CHEST','UPPER_ARM_L'],preserveMask:['NECK','HAND_L'],
    clearanceByRegion:{CHEST:0.023,UPPER_ARM_L:0.021},incompatibleTags:[]
  },
  clothPanels:[{socketId:'cape.root',buffer:panelBuffer,channel:'cloth_wearable',pinnedEdge:'top'}]
}
~~~

旧目录的 bodyMask、shellOffsetMeters、gripSockets 仍按原规则提供，适配时从同一份定义生成。不要把区域名当骨名。缺挂点或发生排他冲突，返回错误且保持原穿戴状态，不能静默吸附到原点。

## 适配顺序

- 从 [RigAttachmentResolver](../../src/physics/RigAttachmentResolver.js) 读取 CANONICAL_BONE_IDS。主干 root → pelvis → spine → chest → neck → head，双侧 shoulder、upperArm、forearm、hand、thigh、shin、foot 共 20 骨。额外挂点 grip.L/R、belt.L/R、back.high、back.low、cape.root 使用标准矩阵。异形物种必须交显式映射和覆盖范围，缺肢禁用对应装备。
- 按本地单位 → 标准绑定 → 种族体型 → 衣壳拟合 → 骨骼动作 → 挂点 → 世界变换。调用 [GarmentFitResolver](../../src/physics/GarmentFitResolver.js) 的现有体型、缓存键和遮罩计算。17 种族 × 0.88、1.00、1.14 三档身高至少 51 个组合。衣壳非均匀缩放仅在换装时烘入顶点。拟合缓存需含种族、形变哈希、物件、层级和骨架版本，换色不污染同款实例。
- 贴身、外衣、重甲、披挂分别取 8–15、18–30、32–50、52–90 mm，逐层增大。上衣可遮盖胸背，禁止整块剔除 HEAD、NECK、HAND_L/R。17 个契约区域加运行时 HEAD 共 18 分区。边界保留 8–15 mm 过渡环，静姿可见穿透 ≤3 mm。肩甲在胸骨和上臂之间以 0.45 插值，另验抬臂不穿颈。
- 手持物按 AttachmentProfile 声明 primarySocket、primaryGrip、可选 secondarySocket/secondaryGrip 和 stowSocket/stowGrip，指定 clearanceShapes、exclusiveChannels。刚体 inheritScale=false，调用 solveRigidSocketMatrix4，`W_item = W_bone × L_socket × inverse(L_grip)`，矩阵列正交，无非均匀拉伸。占用 HAND_L/R、BACK_CENTER 等通道时先验证再一次性替换。展示用底座永不参与。
- 软摆用 6×8 至 10×12 面片，领口固定，UV 顶端权重为零。12 m 内主角用 [近景软布](../../src/engine/hybrid/SoftClothAttachment3D.js) 跟随大腿胶囊，12–95 m 用 [13](13_SPECIAL_SHADERS_SLIME_AND_EMISSIVE.md) 的共享布料，95 m 外冻结。切档不移动固定边，暂停后重建上一帧约束。
- 给第一人称交 `firstPersonViewmodel:{offset:[0,0,0],euler:[0,0,0],scale:1,swayGain:0.3}` 和独立前臂、手套、手持物。与第三人称共享物品 ID、持握矩阵和动作时钟，不共享可变骨姿。视角切换不更改装备或判定。头盔和第一人称替换掉的手臂仍需完整投影。

## 接入与交付检查

展馆选中服饰后才加载[人体试穿](../../src/avatar/WearablePreview.js)。以该件 `entry.id` 调用 `entry.buildVisual({mode:'wearable', lodLevel})`，返回的 `garmentMeta.id` 或 `itemId` 必须匹配。通过 [WearableMounts](../../src/avatar/WearableMounts.js) 校验后，展馆只展示此件与独立角色，按角色动作检查贴合。没有独立缓冲的旧陈列件保留原样并标注缺件，不借用其他衣物。只声明槽位、染色或软区仍不能试穿。普通角色保留原有 27 个挂点。需要刚性头饰的角色可在 `createPlayableAvatar` 指定 `headSockets:true`，沿用标准 `head.crown` 和 `head.face` 矩阵。头饰以指定挂点的局部米制坐标交付。

[黄铜矿灯盔](../../asset-viewer.html)（查询参数 `?asset=c3_ca_garment_miner_lantern_brass_helm&pack=pack_c3_culture_commonwealth_copperanvil&spin=0`）有单件展馆适配。对照原始格网，在副本中去掉砧座、支柱和盔内木芯，保留护颈、护鼻、灯匣和盔脊。按标准人形头部拟合到 `head.crown`，分别使用 `metallic_forged` 和 `emissive_rune`。换版后应由素材包直接提供独立穿戴描述，展馆优先使用该描述。此适配不授予主游戏装备、染色或掉落，也不代表其他旧件可穿。运行 `node --test tests/turn17-viewer.test.js` 检查两档挂接、头部包围盒与盔体三角形是否相交，以及换件释放。另验正侧背面、护颈和肩部的连续动作接触，以及不同角色体型。

在 [穿戴展台](../../asset-viewer.html)（查询参数 `?asset=exemplar_wearable_avatar&craft=v3&spin=0`）切换两档细节，点“陈列底座”和“移除底座”，再验举臂、蹲伏、转身、格挡和披风。样板的 `descriptors` 分列上衣、护臂、帽、披风和提灯，`setMode` 只增删底座。物品本身的获取、消耗和栏位仍交给背包与装备服务。

[主角外观](../../src/app/PlayerPerspective.js) 按装备版本查询目录或 `game.worldPorts.wearable(itemId)`。返回上面的描述，缺适配时返回 null。角色更换装备时一次验证整套，回退时保留原模型。按 Shift+V 核对第一人称的前臂、提灯、头部遮挡与投影，切回第三人称检查图层和镜头恢复。异形怪物通过 `buildMonster(appearance)` 进入同类挂接流程，须先实现骨骼映射。

运行 `node --test tests/avatar-wearables-materials.test.js tests/unified-world-integration.test.js`。提交 51 组适配结果、极端身材正侧视、深蹲、奔跑、抬臂和握持的关节图。连续换装 100 次，支架残留、重复骨、缺失挂点、重复投影、遗留布料求解器均为零。原型可被两名不同体型的角色同时使用，卸下一件不能破坏另一件。

## 从软区提示到可穿戴实物

绯绒披风的领扣用硬件，背幅与下摆用面片。按 `hybridRenderHints.softClothZones` 的实际边界交逐区映射，每个软区有唯一 zoneId、对应 clothPanels、标准 socketId 和 top 钉边。旧 clavicle_bridge 或 spine_upper 由适配表映射至实际锚，如 cape.root，重算本地坐标。拍穿戴模式而非展架。逐区关掉面片，应只剩硬件和内衬。软区提示本身不生成面片。I 席校验缺区与映射，复用既有步进器，避免双层。另交急转、逆风、低头、蹲伏、跨 12/95 m、暂停恢复和双人换色的证据。裙摆、袖口、旗带按各自固定边和碰撞体复用。

在穿戴描述符上提供 `boneMap`。有软区声明时，[WearableMounts](../../src/avatar/WearableMounts.js) 逐一核对软区名、实片、钉边和映射。出现 DRAPE_GAP 时保留旧装并按 [DrapeZones](../../src/avatar/DrapeZones.js) 的 gaps 补件。近距模拟、中距风动、远距或暂停冻结，回程分别进到 93 m 与 11.5 m 以内恢复。切档首帧清除旧速度。用 `tests/drape-zones.test.js` 与 `tests/turn16-interactions.test.js` 复验。

## Turn 21 生物可分离装备槽与动作门控

与 [11 动作词典与 49 族矩阵](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)、[17 族群与变体](17_CREATURE_FAMILIES_AND_VARIANTS.md)、[FamilyBindings](../../src/core/creature_motion/FamilyBindings.js) 及 [BodyBindings](../../src/core/creature_motion/BodyBindings.js) 保持同一口径：

1. **标准装备槽与禁止伪挂点**：
   - 人形/亚人（`biped`）基线槽：`main_hand`（`arm_R` 链，挂点 `hand.R`/`grip.R`/`weapon_r`/`hand_r`）、`off_hand`（`arm_L` 链，挂点 `hand.L`/`grip.L`/`weapon_l`/`hand_l`）、`back`（`back.high`/`back.pack`/`back`/`back.low`）、`head`（`head`/`head.crown`）、`belt`（`torso.belt`/`belt.L`/`belt.R`）；营地/可武装族群按需开放 `bow`（双臂 `arm_L` + `arm_R`）、`shield`（`arm_L`）、`horn`（双臂任一可用手）。
   - 四足（`quadruped`）基线槽：`head`、`collar`（`neck.collar`）、`back`；马/驴/牛/狮鹫按需开放 `mount`（`saddle.mount`/`mount.saddle`/`rider.seat`/`yoke`）与 `bridle`（`bridle.head`/`head`）。**`saddle` 不得静默别名到 `seat` 锚点。**
   - 悬浮核心（`floating_ethereal`）：仅 `core`（`core`/`core.inclusion`）。
   - **禁止硬焊需切换的武器、盾牌或号角**；严禁把持物挂点绑到翼骨、藤茎或足骨等非对应父骨上（如 `harpy`、`man_eating_plant`，`BodyBindings` 会上报 `pseudo_socket_parent` 缺口）。
   - **实时挂点与声明分离（Turn 22 §2.2 / `readSocketBindings`）**：[SocketBindings](../../src/core/creature_motion/SocketBindings.js) 的 `readSocketBindings(handle, root)` 返回深度冻结的 `{ live, gaps }`（仅读取自有可枚举数据属性、零 getter 调用、不逐帧扫树；仅在绑定或身份变化及原 `Map`/字典原地变更时重编译）。实时挂点**仅接受 `Map` 或普通字典**的稳定、非数字 `socketId` 到本次挂载场景树内非根、非展示底座（`__display_stand`）`Object3D` 的映射，且局部与祖先变换有效。数组（含扩展包 10 件 elite 的旧 `handle.sockets = CREATURE_SOCKETS` 赋值）、描述对象、坏容器、数字/根/底座/符号/危险键、已销毁句柄均报 `invalid_live_sockets`，不算实时证据且**绝不生成 `'0'` 等数字挂点 ID**；仅真正游离于场景树外的 `Object3D` 才报 `detached_socket`。同名冲突报 `duplicate_socket` 并无条件关闭该挂点名（删除冲突实时项）；重复父骨报 `ambiguous_parent_bone`。无场景根时仅保留声明，不得声称装备已连接。独立的合法 `entry.creatureMeta.sockets` 或已编译绑定仍可按唯一父骨与有效局部变换生成挂点。10 件 elite 必须移除数组赋值，兼容诊断不能豁免入库。未满足装备不得发放能力。
2. **装备动作门控（`sampleEquipmentPose`）**：
   - `draw_bow` 需 `arm_L` + `arm_R` 双链、真实 `bow` 装备、已授权技能（`bow_projectile`）及有效只读 `timeline`（`startMs <= activeAtMs <= recoverAtMs <= endMs`、`endMs > startMs`、`elapsedMs >= 0`）；`guard_shield` 需 `arm_L` 链、真实 `shield` 装备、已授权技能（`guard_parry` / `shield_guard_parry`）及有效只读 `timeline`。
   - 丢失装备（`missing_equipment`）、缺授权（`unauthorized_skill`）、手部占用（`hand_occupied`）、断臂（`broken_limb`）或 `timeline` 非法/取消时立即撤回姿态并按词典退路回落（`draw_bow` → `idle`，`guard_shield` → `brace` → `idle`），不得凭空授予技能或补一次普攻。
   - 手持变体 `handAction` 仍覆盖 `sword`（`attack_sweep`/`attack_thrust`/`attack_cleave`）、`spear`（`attack_thrust`）、`hammer`（`attack_smash`）、`staff`（`attack_cast`/`attack_sweep`）。
3. **外观表与材质锁（AGENTS §1.1 / §1.4）**：
   - [ExpansionLooks](../../src/ai/ecology/families/ExpansionLooks.js) 当前 `roleOutfits` 为空，**不得从武器名、职能名或形态名猜测外观**。
   - 在用户评审 `material-lab.html`（及水体原型）前，`garment`（287）及含大布料的建筑/装备道具保持延迟派发锁定。Turn 21 二审已解除生物专项核查、制作与返工前置锁（337 存量冻结基线 + 最新 **35** 件独立宿主新件清单，不沿用历史 52），但扩展包 `pack_fauna_creature_families_expansion` 保持 `enabled: false` 与 `expansionPackApproved: false`。本规范不执行任何实际派发。
   - 视觉贴合与动作穿插复核由云端素材会话在打包最终单一整合 ZIP 前通过离线多角度出图 + 识图完成并直接修复；**本地不跑 Playwright / Hydrogen 视觉看图**，仅执行确定性挂接、换装与释放验收。

## Turn 24 原生 Godot/Rust 三体型复用壳体与精雕角色头部契约

针对历史方块小人展台（`PlayableAvatarRig` + 36 三角面贴纸表情）观感差及单件服装重复绑骨复杂度高的问题，按 [`rust/seed_core/src/outfit.rs`](../../rust/seed_core/src/outfit.rs) 与 [`godot/scripts/wearable_fitter.gd`](../../godot/scripts/wearable_fitter.gd) 确立两项硬规范（严格沿用上文 20 根标准人形骨与 4 层净空带）：

1. **三档标准体型 + 骨骼分段略大一圈体素壳直接复用人体动画（零独立服装骨骼）**：
   - 所有标准人形服装统一面向 **`Petite`（`0.88x`）/ `Standard`（`1.00x`）/ `Stout`（`1.14x`）** 三档体型。
   - 硬质与贴身类体素服装（裤装：`pelvis + thigh.L/R + shin.L/R`；上衣/夹克：`spine + chest + upperArm.L/R + forearm.L/R`；靴子：`shin.L/R + foot.L/R`；手套：`forearm.L/R + hand.L/R`）按对应肢体骨骼分段雕刻为**略大于肢体表面 `+1..+2` 体素**的硬壳（严格遵守 `8–15 / 18–30 / 32–50 mm` 分层净空），直接挂载到 `Skeleton3D` 对应同名骨骼并 100% 复用人体全部动作，通过 `coverageMask` 隐藏被完全覆盖的内层肢体体素（严禁剔除 `HEAD`、`NECK`、`HAND_L`、`HAND_R`）。
   - **只有真正需要飘逸摆动的软布部件**（`cape`、`cloak`、`skirt`、`sash`、`scarf`、`banner`）才挂接软布求解器（`214A` XPBD / `WearableFitter` 次级摆动）。
2. **废除粗方块头与 36 面悬浮表情贴纸（`validate_hero_head_spec`）**：
   - 可玩角色与展示主角头部必须满足 `voxel_size_m <= 0.020 m`、具备真实内凹立体眼眶（赋 `eye_cornea` ID `30`、`eyelid_skin` ID `31`、`skin_living` ID `32`）以及独立可动 `eyelid_L/R`、`brow_L/R`、`jaw` 部位，配合 `voxel_atlas.gdshader` 眼神光与眨眼驱动；展馆禁止再以粗方块人台冒充正式角色。

## Wave 0-6 模块化换装 V2、Opt 1/2/3 与统一准入门禁（WP-AC07 / WP-AC31）

1. **机读契约与统一数据真源**：
   - 服装与模块化部件规则分别冻结于 [`data/asset_standards/garments.v1.json`](../../data/asset_standards/garments.v1.json)、[`data/asset_standards/components.v1.json`](../../data/asset_standards/components.v1.json)、[`data/characters/garment.schema.json`](../../data/characters/garment.schema.json)、[`data/characters/appearance.schema.json`](../../data/characters/appearance.schema.json) 与 [`data/characters/slot_mapping.json`](../../data/characters/slot_mapping.json)。
   - `garment` 类别必须显式声明规范 `hostSlot`（`headwear_hat` / `face_accessory` / `upper_outfit` / `lower_outfit` / `footwear_shoes` / `cloak_backpiece` / `waist_ornament`），严禁隐式兜底推断；跨引擎源码严禁引入 `three` 且体素材质 ID 严格 1-based（拦截 `zero_indexed_mat_id`）。
2. **Opt 1 / Opt 2 / Opt 3 分级装配与双端消费入口**：
   - **Opt 1（硬壳贴身绑骨）**：贴身与硬质外衣/裤装/靴子/头盔经 [`src/avatar/HumanoidBodyCage.js`](../../src/avatar/HumanoidBodyCage.js)、[`src/avatar/CharacterAssembler.js`](../../src/avatar/CharacterAssembler.js) 与 [`godot/scripts/wearable_fitter.gd`](../../godot/scripts/wearable_fitter.gd) 直接复用 20 根人体骨骼，静姿穿透 `<= 3 mm`、袖口/领口壁厚 `>= 6 mm`。
   - **Opt 2（分片裙摆与袍下摆）**：长袍、草原长袍与半身裙采用 `garment.lower.split` 四片摆结构（[`src/avatar/DrapeCadence.js`](../../src/avatar/DrapeCadence.js)、[`src/avatar/SteppeNomadDeel.js`](../../src/avatar/SteppeNomadDeel.js)），避免单块桶状硬壳在跨步与深蹲时穿腿。
   - **Opt 3（XPBD 自由软布）**：披风、飘带与长垂饰通过 [`godot/scripts/xpbd_cloth_collider.gd`](../../godot/scripts/xpbd_cloth_collider.gd) 与 [`rust/seed_core/src/cloth.rs`](../../rust/seed_core/src/cloth.rs) 挂接软布求解，角色工坊预览统一在 [`src/dev/showcase/CharacterStudio.js`](../../src/dev/showcase/CharacterStudio.js) 与 [`godot/scripts/character_assembler.gd`](../../godot/scripts/character_assembler.gd) 消费。
3. **统一自动化校验命令**：
   - `node scripts/engineering/check-asset-standard.mjs --domain garment --json`（串联 [`character-standard-checks.mjs`](../../scripts/engineering/lib/character-standard-checks.mjs)、[`garment-shape-audit.mjs`](../../scripts/engineering/lib/garment-shape-audit.mjs) 与 [`garment-validation.mjs`](../../scripts/export/lib/garment-validation.mjs)）。
   - `node --test tests/character-standard-checks.test.js tests/character-v2-schema.test.js tests/asset-standard-integration.test.js`。
