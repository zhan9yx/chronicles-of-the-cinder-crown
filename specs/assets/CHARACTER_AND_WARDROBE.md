# 角色、装备与衣橱的世界接入

[世界标签](WORLD_TAGS.md) / [英雄穿戴标准](../HERO_WEARABLE_STANDARD.md) / [角色外观 Schema](../../data/characters/appearance.schema.json) / [槽位表](../../data/characters/slot_mapping.json)

## 用途和身份

- `creature`、`fauna`、`pet` 走 `actor`，用途、文化、生态和区域仅限定候选。角色身份依赖种族、骨架和行为资料，动作能力仍需实测。人形采用 Rev C3 和 Option B 眼部，保留眼眶、眼球、眼睑和表情通道。
- `garment` 走 `wardrobe`，包含服饰和发型。发型用 `world.role: hair`，与头饰分槽处理。`weapon_tool` 走 `equipment`，按实际握点或装备挂点绑定。不得将任一类按普通地面道具摆放。
- `pack_hero_avatar_exemplars` 的头部和体型校准件保留注册及审核记录，固定 `previewOnlyMesh: true`、`world.role: calibration`、`world.integration.mode: preview_only`。烘焙路由为 `calibration_only`，存在未修质量问题时优先走 `quality_blocked`。两者均无世界 GLB 路径。即使标签已审，仍不得进入场景、普通道具或随机选件。校准件不设置地貌尺度。

## 实际穿戴证据

按[服饰描述符](../../data/characters/hero_wearable.schema.json)填写 `cageId`、`rigSchema`、`voxelSizeMeters`、`hostSlot`、`mountSlot`、`layer`、`occludesBodyRegions` 和分骨 `wearableParts`。背包归类使用宿主槽，实际装配使用挂载槽。保持肩、腿、颈等跨骨接缝可动，不能靠删除手、头或颈部几何掩盖穿模。发型、耳、角、尾和翼等结构分别核对适配与遮挡。

[衣橱编译器](../../scripts/export/wardrobe/compile-wardrobe-index.mjs)依据[种族资料](../../data/characters/race_appearance_profiles.json)实建素体和穿戴件，逐组合记录结果。Round 6 检查 17 族与 271 件服饰、16 个发型的 4,879 个组合。按实际结果区分原生适配、经调整适配、解剖不兼容、待验证和描述符失败。测量覆盖率单独报告，不得当作穿戴通过率。遇到缺件或穿模，附种族 ID、穿戴件 ID、骨骼、姿态及测量证据。只有结构证据能支持拆模判定。

```sh
node scripts/export/wardrobe/compile-wardrobe-index.mjs --check
node scripts/engineering/check-hero-wearable.mjs --file "$ITEM" --body feline --proof "$SHEET"
```

世界标签和匹配矩阵都不能替代多姿态穿模、接缝、遮挡、动画和实际穿脱验收。云端回填仅修改标签侧车，结构缺陷另附逐件记录。
