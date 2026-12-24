# 英雄素体与分骨穿衣交付标准 v1

> **Canonical Spec Index**: [`specs/README.md`](../../specs/README.md) | **Canonical Entry Point**: [`specs/HERO_WEARABLE_STANDARD.md`](../../specs/HERO_WEARABLE_STANDARD.md)

2026-12-23，供 session_builder、session_qa 和宿主共同执行。本文是 [Skill 21](../voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md) 的穿衣执行附录，与 [Skill 22](../voxel_v3_skills/22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md) 的脸部、表情和人体工艺配套。**冻结的是交付接口与验收方法。** 样衣外形等待用户看图确认。不得据此启动 287 件翻修或修改旧种族档案。

## 1. 先定宿主

以 [body_cage_8head_v1.json](../../data/characters/body_cage_8head_v1.json) 为 JS、Rust、Godot 共用标尺。作者从 [HeroBody](../../src/avatar/hero/HeroBody.js) 构造真实宿主，使用同一中立姿态和体素。以裸足到颅顶计身高，不含发髻、帽、耳尖、角、靴跟。成人比例为身高除以颏底到颅顶距离。锁身高再重雕头、肩、腰、胯与四肢，禁止缩放照片或单缩头蒙混。

| 项目 | v1 冻结值 |
| --- | --- |
| 格距与坐标 | 0.010 m 整格，右手系，+Y 上，+Z 面前，骨名 .L 在负 X。原点在脚底平面。衣和身共用绝对绑定格坐标，挂点和骨心用米 |
| 身高与头高 | 1.790 m，颏底 1.565 m，头高 0.225 m，7.956 头身。标准成年 7.8–8.0，特殊种族按登记标尺 |
| 关节标尺 | 踝 0.087，膝 0.451，裆 0.865，髋 0.914，腰 1.045，胸 1.278，肩 1.399，颈根 1.465，眼线 1.680 m。骨心和表面标志分开读 |
| 骨与区 | 20 根主体骨，另有 jaw、eyelid.L/R、brow.L/R，14 个挂点，18 个身体区。禁止删 HEAD、NECK、HAND_L、HAND_R 和缝边保护体素 |
| 精雕 | 颅骨、颧颌、耳廓、眼窝、鼻翼、唇、锁骨、肩峰、肘膝、腕踝、指掌和足弓分形，头发前额、鬓、后脑分束，内衬独立可辨。拒收圆柱假体、展示杆、底盘、整块假发和焊死的外衣 |
| 眼和表情 | Option B / Rev C3，每眼开口 4×2 格，后衬至少 2 格，退进 1 格，单高光。分离 eye_cornea 与 eyelid_skin，睁、半闭、全闭和表情实测，闭眼零漏光。按 [Pass 第 5 节](ASSET_PASS_EVIDENCE.md#5-解剖眼部与动作) 提交解剖与动作证据 |

旧 V2 的 1.76 m 基体、历史服装缓冲、源雕刻更细的小附件与新笼分开。只有明确转换并重新实测的 1 cm 绝对坐标可进入 v1。格坐标 x、y、z 为整数，体素占据从格点向正轴延伸的一格，dy 属于 [0,1) 的 Y 相位，不能借此改变格距。人耳与猫耳共用这套成人身体，猫耳是特征变体。登记的 17 个种族身体不因这两件验证自动获得跨族签收。

## 2. 每个独立穿戴件只交一个描述符

按 [JSON Schema](../../data/characters/hero_wearable.schema.json)、[槽位映射](../../data/characters/slot_mapping.json) 和 [运行时校验](../../src/avatar/hero/HeroDescriptor.js) 交付。可运行样例在 [HeroOutfits](../../src/avatar/hero/HeroOutfits.js) 与 [HeroTailor](../../src/avatar/hero/HeroTailor.js)。不要把样衣测试 ID 当成云端生产 ID。

- 正式清单每行包含同一真实 id、hostSlot 以及完整 wearable 对象。对象内显式写 id、rigSchema 为 `voxel_v3_wearable`、cageId 为 `body_cage_8head_v1`、voxelSizeMeters 为 0.01、hostSlot、**单数** mountSlot、数字 layer、occludesBodyRegions 数组和非空 wearableParts。来源为同一条目的 `buildVisual({mode:"wearable"})`。普通展示和中立导出另供实际 LOD。只写 garmentMeta 或复数 mountSlots 的旧壳保留为待分骨预览。
- hostSlot 表示库存栏，mountSlot 表示装配位置。一个槽或互斥组只能被占一次，footwear 占左右双足。成套服装为若干独立描述符，同一 id 不得重复。按 layer 由内到外组装。归档时逐件导出，禁止把全套压成一件。
- wearableParts 每段交 `{bone,voxels}`。每格交 `{x,y,z,color,material,bone,region}`，可另给 dy、cloth。color 为 24 位无符号 RGB，material 为[登记语义键](semantic_material_table.json)。骨名与段一致。绑定姿态造型一次，运行时按骨心逆绑定再应用姿态。一个体素刚性跟随一根骨，跨关节用独立裁片、包边和留量衔接。禁止整袖挂胸、双裤腿连筒、腰环与面饰离体。

| 库存栏 | 装配与重点 |
| --- | --- |
| headwear_hat | hat、helmet 或 crown，按 head.crown 和实际头发包络。头发另用 hair.default、hair.under_hat、hair.under_helmet。耳洞逐格让位 |
| face_accessory | eyes、mask 或耳饰，核对 head.face、耳侧挂点、眼睑与下颌动态，镜架需要鼻托或耳钩 |
| upper_outfit | outer_top 包含胸、脊、左右上臂和前臂，肩关节分段，领口露出内衬 |
| lower_outfit | outer_bottom 包含骨盆、左右大腿和小腿，裙摆按左右腿分开，抬腿时复查裆与内摆 |
| waist_ornament | belt 和左右腰饰按骨盆、脊与腰侧锚点定型。腰包要有带扣接触 |
| cloak_backpiece | cape 为后片，shawl 为披肩，back_accessory 为背负附件，核对同穿冲突与受力带 |
| footwear_shoes | 成双用 footwear，左右小腿和脚分别跟随，脚底不穿地，脚背和踝弯分别留量 |

L1 贴身层、L2 上下装、L3 外甲、L4 外披相对裸身表面的设计余量分别为 8–15、18–30、32–50、52–90 mm。数值用于制版，不能四层相加。边缘、扣件、肩部接触和摆动布片以实际占用、连接与净空复核。机检另核对实际穿透、背距和分骨，不能由层号推断净空合格。

## 3. 拟合、遮挡和披风

1. 固定同笼可直接使用绝对格。跨宿主刚件须显式提供 `fit:{socketId,referencePositionM,referenceHeightM}`。比例 s 为目标笼高除以参考高，限 0.88–1.14。以米计算目标点 `p' = targetSocket + s * (p - referenceSocket)`，按目标格中心落入变换后的半开格区间重采样。越界、未知挂点、重采样后缺片或穿插均退回改型。换胸围与关节跨度要重新制版。比例合法只说明可尝试。
2. 用 exclusions 申明冲突特征，只有真实剪裁让位后才写 accommodations。例为猫耳兜帽的 feline_ears。缺耳角尾适配、缺对应宿主或骨挂点时，将该组合列为 blocked。不能删除耳角尾或指定人类替身以骗过验收。
3. 初始遮挡数组为空。仅当同骨刚性衣壳覆盖指定区全部外露面，且六邻域外部洪泛无法抵达待隐藏体素，才允许整区遮挡。开领、破洞、动态布、异骨遮挡和相位不确定时保留身体。绑定时核对身体、同件重复、不同件占用，失败保留上一整套。卸装从原身重建，18 区和保护区须恢复。
4. 披风限定 cape、layer 4、`clothPanel:{pinnedEdge:"top",minClearanceM:0.025}`。活动后片逐格标 cloth，绑定在 chest，负 Z 背后开片，XY 投影连通，同一视线的深度格连续。胸线以下不得有前墙、闭筒或刚性假摆。肩部前扣与领缘单独分段。锁顶边，在姿态下按背部包络测间隙并将所需位移向下摆分配。逐帧背距至少 25 mm，若作者声明更大值则遵其值。当前求解覆盖姿态净空，风场、布料自碰和完整物理解算另验。
5. 先做中立占用，再做姿态下有方向包围盒的分离轴检测。检查衣身、不同衣件以及活动后片。正式穿戴要求最大穿透不超过 1e-9 m 的数值误差。动作缝修正只允许在离线重绑或裁掉少量冲突衣格，保留版本指纹、裁剪计数和复验图。运行时不得按镜头删除身体或隐藏碰撞报告。

## 4. 制作、试穿、签收

以下命令从仓库根目录执行。单件输入是完整 wearable 对象，猫耳宿主传 feline，人耳传 human。图集渲染需要 Node、Python 3 与 Pillow。Godot 使用与当前源码匹配的 Release 扩展。

```sh
node scripts/engineering/check-hero-wearable.mjs --file "$ITEM" --body feline --proof "$SHEET"
node scripts/export/export-hero-wardrobe.mjs --file "$ITEM" --body feline
node scripts/engineering/check-hero-wearable.mjs
node scripts/engineering/bake-hero-motion-seams.mjs --check
node scripts/engineering/render-hero-wardrobe.mjs --out artifacts/hero-wardrobe
node scripts/export/export-hero-wardrobe.mjs
godot --headless --path godot --script res://tests/headless_hero_wardrobe.gd
```

- 前两条用于任意单件。余下命令复现内置基准，不能把内置结果签给新衣。对自有套装调用 [checkHeroOutfit](../../scripts/engineering/check-hero-wearable.mjs) 传完整数组和真实 body。逐件、整套、卸一件、全部卸装、左右迈步及抬臂组合都要检查，实际支持的每个种族与体型单列。保留失败帧、部位、首次穿透与修复前后对照。单件 LOD0 不超过 90000 顶点和 4 批，另按品类检查三档、材质及图证。
- JS 展馆搜索“英雄衣橱”，以 [实穿预览](../../src/dev/showcase/HeroWardrobePreview.js) 切换方向与动作。Godot 在 [独立试衣场景](../../godot/scenes/hero_wardrobe.tscn) 由原始格、共享笼、姿态和衣件重新求解。对齐 cellCount、occupancyHash、耳型、四个姿态 neutral / raise / step / stride、背距、换装回滚。新单件还须走 [Drop-in](ASSET_DROPIN_RECEIPT.md) 的正式清单验证。
- 每件交前、后、左、右、俯、仰、接缝特写与真实穿身使用图八张独立 RGBA8 PNG。另交同镜正三分之四、侧面、背三分之四、正背抬臂、左右步进、领口与帽耳特写，保持同尺度、同光、足底线一致。检查穿插、漂浮、断肩、肌肤漏点、夹发、贴地、轮廓和材质可读性。制作者修复后重出图，独立审图人重审并绑定源码与图片摘要。拼图可供选型，不能顶替逐件图证。

## 5. 本轮样衣的适用边界

狮王战袍和猫耳林地游侠各七件。狮王第七件为 bracer.R 护腕，所属 gloves 是试验扩展，尚无正式 NPC 库存槽。游侠的披风与箭袋占两个不同挂位，共用背部库存类别。两套均保留全部身体体素。38 个离线采样姿态覆盖两侧步态、抬臂与组合中间帧，Godot 复核其中四个。尚未证明所有动作、同一布片自碰、全种族配适、所有库存栏组合或主世界整套角色替换。

本标准与[全品类接入总则](ALL_CATEGORY_ASSET_PASS_AND_INTEGRATION_STANDARDS.md)、[视觉目标](VISUAL_TARGET_ASSET_STANDARDS.md)一起使用。样衣实拍确认前，旧单壳保持原样并标注待分骨。
