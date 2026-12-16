# Phase 2 一次性全队列派工单 — Session 5（`S5_PHASE2`）

> 请先确认当前会话模式选择器为 **`Gemini · Neon`**（不要用 Carbon 或 Hydrogen）。
> 本队列共 **212 件**真实目录生物/魔物/坐骑/水生动物（**53 波**，每波 4 席，每席 1 件），严格按优先级排序：
> - **`P2F01..P2F03`（12 件，最高优）**：`cfam_goblin_elite_hierarchy`（缺 `createInstance` 阻断）+ Batch 3 全部 4 件批注生物 + Batch 2 全部 7 件净新增生物/坐骑（含鞍马差 `~15 cm` 啃草、岩熊厚掌 1 格细颈等 Turn 16 实测缺陷）。
> - **`P2F04..P2F53`（200 件）**：其余 `B6` 遗留生物升级（按生态包分组，先常见魔物与自然野生动物，再坐骑/牧场/鱼类/大型生态魔物/深井与异色伙伴）。
> - *(注：队列较长属正常——请按顺序质量优先推进，若触达单轮上限，只需把从 `P2F01` 起**连续完整**的已完成波次打包成 1 个合并大 ZIP 返回，下一轮我直接从后续波次接力！)*

## 0. 执行铁律（必须 100% 遵守）

1. **基线同步（全新浅克隆防污染）**：若当前沙箱已有旧 `dod` 目录，请**不要**跑 `git pull` / `git reset --hard` 避免残留旧文件或触发审批弹窗；直接执行一次性浅克隆到全新目录 `dod_p2` 并确认 `HEAD` 为 **`f69eefe`**：
   ```bash
   GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 GIT_PAGER=cat git clone --depth 1 https://github.com/zhan9yx/chronicles-of-the-cinder-crown.git dod_p2 && cd dod_p2 && git rev-parse --short HEAD
   ```
   （若 `node` 校验提示缺少 `three`，先看旧目录是否有现成 `node_modules` 或在初始化阶段执行一次 `npm ci --ignore-scripts`；完成初始化后**全程 100% 纯本地离线推进**。）
2. **必读唯一入口**：先读 `docs/PRODUCTION_WORKFLOW.md` §0 与 `docs/voxel_v3_skills/20_LOCAL_ASSET_REVIEW.md`（Skill 20），再按本队列类别读对应 Skill。
3. **一次性全队列自推进（无 Watchdog）**：本提示已一次性给出你的**完整精确待办队列**。请按 Wave 顺序自动推进，**不要**每做完 1 波就停下来让我“回复继续”。每波**最多 4 个写席**（`neon01..neon04`），**每席严格 1 件复杂素材**（质量优先，“哪怕一次少做一点，也不要一直返工”）。
4. **严防队列串行（Anti-Drift）**：**严禁**自行读取 `MASTER_PRODUCTION_BACKLOG.json` / `POST_W13_DELTA_STANDARD_AUDIT.json` / `batch_20261216_03_inventory.json` 另挑或补位 ID！**唯一合法 ID 来源是下方逐条列出的精确清单。** 每完成 1 波，必须本地执行：
   `node scripts/engineering/check-asset-delivery.mjs --plan "$PLAN" --manifest "$MANIFEST" --match`
   （`$PLAN` 与 `$MANIFEST` 格式见 Skill 20；只允许交付从 Wave 1 起连续完整的波次前缀，差 1 个或跨波挪用即报错中止）。
5. **零冲突纯本地交付**：
   - 每个素材写入对应包目录下的**全新独立模块文件**（遵循各波前缀，如 `at4_10_<short>.js` / `r18_<short>.js` / `cul_<short>.js` / `b6_<short>.js` / `cx_<study>_<mod>.js`）+ 旁路 `docs/voxel_v3/<wave>_evidence/`（含 routing manifest 与双档自检 JSON）。
   - 保持所有已有 tracked 文件（`manifest.json`、`mastercraftPart*.js`、`index.js` 等）**0 改动**；**禁止**在模块顶层同步调用 `build()`（保持懒加载契约）。
   - 严禁执行 `git push`、无关网络命令、`kill`/`pkill` 或超长多行内联 heredoc（复杂脚本一律拆为短 `.mjs` / `.py` 文件执行，避免触发审批弹窗）。
   - 字符串与 JSON 中严禁出现空格中点 `' · '` 与 emoji。
6. **硬性几何与 Schema 红线（全部来自刚刚的实测拦截！）**：
   - **朝向与材质**：`glassPanes` / `clothParts` **必须**使用标准 `rotation: [rx, ry, rz]`（严禁 `rotationY` / `rotY` / `axis`）与数字 `tint`（如 `0x962626`，严禁字符串 `#hex` 或 `color` / `trimColor` 或函数回调！）。
   - **挖空体素**：严禁传 `colorHex = 0` 给 `g.set/box/ellipsoid` 当空气（那会写出 `0x01000000` 实心黑块！请用真正清空 `g.clear(...)` / `cells[idx] = 0`）。
   - **水体**：一律使用 Turn 14 3D `waterLayout` v2（不要再写旧 `waterFeatures` 平面贴图）。
   - **存储与关节**：
     - 凡有 `furnishingMeta.storageProfile`，**必须**写必填字符串 `kind`（如 `kind: 'tool_drawer'`），否则 `ArticulatedFurnitureController.bind` 会直接抛错！
     - 凡有 `furnishingMeta.articulations`，**必须**使用标准 `{ node, type: 'slide'|'hinge'|'pivot', axis: [x,y,z], distance (slide) 或 angle (hinge/pivot, 弧度), pivot?: [x,y,z] }` **并且** `build()` 产出的 `object3D` 中**必须**存在同名独立可动子网格（`root.getObjectByName(node)` 非空）！如果该件是单体网格（无独立可动子网格），**严禁**写 `furnishingMeta.articulations` 或 `interactionSockets[].part` 或 `atomicSpec.ports[].node`，请改放到 `articulationMetadata` 并保持 `kineticParts: []`！
   - **接地与双档**：`LOD0` 与 `LOD1` 均须通过 `node --check` 与实建验证，`groundOffsetY === 0`（无悬空/穿地），`LOD1` 顶点数必须明显低于 `LOD0`。
   - **作者自检（Skill 20）**：每完成 1 件必须先做反向功能清单与结构自检（门洞是否通透、楼梯能否连通各层、窗是否贴墙不挡门、可动件是否有节点与控制、生物脚底是否接地/口腔内雕/无接缝断裂），合入后本机还会跑 **本地氢模型前置复审**，低级错误会被直接打回。
7. **单轮单卡合并大包（防漏卡）**：
   - Gemini 界面单轮多次输出 ZIP 时只会渲染最后 1 张下载卡片！
   - 当你完成全部波次，或接近单轮上限时，**只输出 1 个合并大 ZIP**（包含本轮全部连续完整波次的新增 `.js`、`docs/voxel_v3/<wave>_evidence/`、以及本轮 `delivery_manifest.json` 供我跑 `--match`），**仅展示 1 张可点击下载卡片**，并附上：已完成波次清单、精确 `entry.id` 列表、未完成剩余波次、文件数、字节数与 SHA-256。


## 1. 本会话专项要求（Skill 04 + 11 + 17）

- 模块命名：`b6_p2_<short>.js`（放入表格指定包目录，不覆盖既有 tracked 文件）。
- **必须**使用 `VoxelV3RigKernel`（`rig()`）+ `AnatomyLoft`（连续横截面放样，禁止粗糙椭圆拼接！）+ `OralSculpt`（凡张口/咬合生物必须有口腔内雕与独立下颌铰链！）+ `JointConstraints`（确保 `idle/walk/run/attack/special` 及 `forage/alert` 全过程 **0 接缝断裂、0 咽壁漏光、0 穿模**）。
- **翅膀/多节生物**：飞翼类必须 **四段折翼**；长体/水生类（鲸/蛇/鱼）必须多段连续脊柱。
- **特别注意 `P2F01..P2F03`**：
  - `cfam_goblin_elite_hierarchy`：必须导出完整可调用 `createInstance` / `build`（不要只导数据！）。
  - `c2_mon_treasure_chest_hermit_mimic`：箱盖与舌体必须分独立子网格，闭合时留足余量不穿盖。
  - `c2_mon_colonial_living_plate_armor` / `c2_mon_sporelight_walking_myconid_guard`：武器/手臂独立分件，攻击由手臂主导（禁止整个头部/躯干前撞代替挥击）。
  - `c5_fau_forest_spotted_deer` / `c6_mnt_short_leg_hound`：耳朵/颈部/头部独立命名子网格支持听声警觉转向，蹄/掌脚底精确贴 `Y = 0`（`<= 1mm`）。
  - `c6_mnt_dapple_saddle_horse`：核对颈长与枢轴，确保低头觅食 `forage` 时口鼻能触地（消除 `~15 cm` 悬空）。
  - `c6_mhe_part_mossback_bear`：加粗腕/掌连续截面（消除 1 格细颈）。
- **合并大包命名**：`session5-phase2-P2F01-to-<lastWave>.zip`。

## 2. 精确波次清单（唯一合法 ID 来源，共 212 件）

### Wave `P2F01` (4 items, max 4 parallel seats)
- `neon01` | `cfam_goblin_elite_hierarchy` | `pack_fauna_creature_families_core` | `src/content/packs/./fauna/creature_families_core` | MISSING createInstance factory (intake blocker)
- `neon02` | `c5_fau_forest_spotted_deer` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | Batch 3 P1: hearing/alertness/forage + full V3.2 rig
- `neon03` | `c2_mon_colonial_living_plate_armor` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | Batch 3 P1: separate weapon/arm-driven swing, fix run phase
- `neon04` | `c2_mon_treasure_chest_hermit_mimic` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | Batch 3 P1: hinged lid + separate tongue node, lid clearance

### Wave `P2F02` (4 items, max 4 parallel seats)
- `neon01` | `c2_mon_sporelight_walking_myconid_guard` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | Batch 3 P1: crystal spear thrust/support, not head-butt
- `neon02` | `c6_mnt_dapple_saddle_horse` | `pack_c6_wow_mounts_caravans_companions` | `src/content/packs/./pets/wow_mounts_caravans_companions` | Batch 2 P0 / T16: fix ~15cm graze jaw-to-ground gap
- `neon03` | `c8_rnch_banded_wash_raccoon` | `pack_c8_ranch_livestock_pets_and_coops` | `src/content/packs/./fauna/ranch_livestock_pets_and_coops` | Batch 2 P0 / T16: full V3.2 rig + pose/contact
- `neon04` | `c6_mhe_part_mossback_bear` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | Batch 2 P1 / T16: fix thin 1-cell paw wrist neck + form

### Wave `P2F03` (4 items, max 4 parallel seats)
- `neon01` | `c6_mnt_short_leg_hound` | `pack_c6_wow_mounts_caravans_companions` | `src/content/packs/./pets/wow_mounts_caravans_companions` | Batch 2 P1 / T16: hearing/stance + V3.2 rig
- `neon02` | `cfam_slime_mire_gel` | `pack_fauna_creature_families_core` | `src/content/packs/./fauna/creature_families_core` | Batch 2 P1 / T16: gel envelope + LOD1 contact
- `neon03` | `c10_amb_broadleaf_wild_boar` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | Batch 2 P1 / T16: forage/charge contact + oral sculpt
- `neon04` | `cfam_skeleton_crypt_warden` | `pack_fauna_creature_families_core` | `src/content/packs/./fauna/creature_families_core` | Batch 2 P1 / T16: sit/lie furniture support + gait

### Wave `P2F04` (4 items, max 4 parallel seats)
- `neon01` | `c2_mon_aquifer_frostjaw_sea_serpent` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c2_mon_boss_cinder_crown_chimera_lord` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c2_mon_boss_frostspine_ironclad_behemoth` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c2_mon_boss_karst_abyss_hydra_matriarch` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F05` (4 items, max 4 parallel seats)
- `neon01` | `c2_mon_boss_sunken_belfry_bronze_colossus` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c2_mon_crimson_miasma_carrion_roc` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c2_mon_golden_belfry_gargoyle_sentry` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c2_mon_magma_crucible_salamander` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F06` (4 items, max 4 parallel seats)
- `neon01` | `c2_mon_petrifying_crest_cockatrice` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c2_mon_shrieking_abyss_mandrake` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c2_mon_stalactite_amber_gel_slime` | `pack_c2_monsters_isekai_ecology` | `src/content/packs/./monsters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c2_fauna_bramble_wild_boar` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F07` (4 items, max 4 parallel seats)
- `neon01` | `c2_fauna_coastal_humpback_whale` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c2_fauna_forest_sika_deer` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c2_fauna_frost_woolly_mammoth` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c2_fauna_highland_wool_sheep` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F08` (4 items, max 4 parallel seats)
- `neon01` | `c2_fauna_meadow_grey_hare` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c2_fauna_mountain_brown_bear` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c2_fauna_northern_grey_wolf` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c2_fauna_pelagic_reef_turtle` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F09` (4 items, max 4 parallel seats)
- `neon01` | `c2_fauna_pine_red_squirrel` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c2_fauna_plow_water_ox` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c2_fauna_pond_green_frog` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c2_fauna_reed_mallard_duck` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F10` (4 items, max 4 parallel seats)
- `neon01` | `c2_fauna_speckled_farm_hen` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c2_fauna_thicket_hedgehog` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c2_fauna_tidal_sand_crab` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c2_fauna_tree_sparrow` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F11` (4 items, max 4 parallel seats)
- `neon01` | `c2_fauna_tundra_antler_elk` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c5_fau_cliff_mountain_goat` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c5_fau_meadow_brown_hare` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c5_fau_pond_white_goose` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F12` (4 items, max 4 parallel seats)
- `neon01` | `c5_fau_riverbank_otter` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c5_fau_thicket_hedgehog` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c5_fau_wetland_grey_crane` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c5_fau_woodland_red_fox` | `pack_c2_fauna_natural_wildlife` | `src/content/packs/./fauna` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F13` (4 items, max 4 parallel seats)
- `neon01` | `c4_wildlife_brook_fish` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c4_wildlife_cattle` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c4_wildlife_chicken` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c4_wildlife_deer` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F14` (4 items, max 4 parallel seats)
- `neon01` | `c4_wildlife_donkey` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c4_wildlife_duck` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c4_wildlife_frog` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c4_wildlife_goat` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F15` (4 items, max 4 parallel seats)
- `neon01` | `c4_wildlife_hare` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c4_wildlife_pig` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c4_wildlife_red_fox` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c4_wildlife_sand_crab` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F16` (4 items, max 4 parallel seats)
- `neon01` | `c4_wildlife_sheep` | `pack_fauna_creature_families_wildlife` | `src/content/packs/./fauna/creature_families_wildlife` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c2_pet_royal_homing_dove` | `pack_c2_pets_companions` | `src/content/packs/./pets` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c2_pet_steppe_redtail_falcon` | `pack_c2_pets_companions` | `src/content/packs/./pets` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c5_pet_carrier_homing_pigeon` | `pack_c2_pets_companions` | `src/content/packs/./pets` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F17` (4 items, max 4 parallel seats)
- `neon01` | `c5_pet_perch_crested_parakeet` | `pack_c2_pets_companions` | `src/content/packs/./pets` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c6_mnt_ash_feather_wood_owl` | `pack_c6_wow_mounts_caravans_companions` | `src/content/packs/./pets/wow_mounts_caravans_companions` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c6_mnt_magma_saddle_drake` | `pack_c6_wow_mounts_caravans_companions` | `src/content/packs/./pets/wow_mounts_caravans_companions` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c6_mnt_stormfeather_hippogriff` | `pack_c6_wow_mounts_caravans_companions` | `src/content/packs/./pets/wow_mounts_caravans_companions` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F18` (4 items, max 4 parallel seats)
- `neon01` | `c6_mnt_strider_featherbeast` | `pack_c6_wow_mounts_caravans_companions` | `src/content/packs/./pets/wow_mounts_caravans_companions` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c8_rnch_carrier_grey_homing_pigeon` | `pack_c8_ranch_livestock_pets_and_coops` | `src/content/packs/./fauna/ranch_livestock_pets_and_coops` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c8_rnch_jade_plume_herald_finch` | `pack_c8_ranch_livestock_pets_and_coops` | `src/content/packs/./fauna/ranch_livestock_pets_and_coops` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c8_rnch_mallard_puddle_duck` | `pack_c8_ranch_livestock_pets_and_coops` | `src/content/packs/./fauna/ranch_livestock_pets_and_coops` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F19` (4 items, max 4 parallel seats)
- `neon01` | `c8_rnch_nocturnal_glider_squirrel` | `pack_c8_ranch_livestock_pets_and_coops` | `src/content/packs/./fauna/ranch_livestock_pets_and_coops` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c8_rnch_red_comb_barred_hen` | `pack_c8_ranch_livestock_pets_and_coops` | `src/content/packs/./fauna/ranch_livestock_pets_and_coops` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c8_rnch_white_plume_grey_goose` | `pack_c8_ranch_livestock_pets_and_coops` | `src/content/packs/./fauna/ranch_livestock_pets_and_coops` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c8_rnch_whitecrest_sun_cockatoo` | `pack_c8_ranch_livestock_pets_and_coops` | `src/content/packs/./fauna/ranch_livestock_pets_and_coops` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F20` (4 items, max 4 parallel seats)
- `neon01` | `c10_amb_cliff_grey_rockdove` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c10_amb_eave_house_swallows` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c10_amb_gobi_longleg_jerboa` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c10_amb_hollow_woodpecker` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F21` (4 items, max 4 parallel seats)
- `neon01` | `c10_amb_nightwood_longear_bat` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c10_amb_plaza_white_doves` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c10_amb_reed_green_mallard` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c10_amb_reef_white_seagull` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F22` (4 items, max 4 parallel seats)
- `neon01` | `c10_amb_ridge_tree_sparrows` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c10_amb_riverbend_white_goose` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c10_amb_shoal_white_egret` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c10_amb_slope_little_marmot` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F23` (4 items, max 4 parallel seats)
- `neon01` | `c10_amb_snowfield_ptarmigan` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c10_amb_stream_red_koi` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c10_amb_tundra_snowy_owl` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c10_amb_woodland_pheasant` | `pack_c10_ambient_wildlife_and_critters` | `src/content/packs/./fauna/ambient_wildlife_and_critters` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F24` (4 items, max 4 parallel seats)
- `neon01` | `c7_life_blind_cave_whitefish` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c7_life_blueback_mackerel` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c7_life_broadback_black_carp` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c7_life_coldspring_taimen` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F25` (4 items, max 4 parallel seats)
- `neon01` | `c7_life_goldfin_sea_bream` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c7_life_goldwhisker_river_carp` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c7_life_largemouth_black_bass` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c7_life_longwhisker_catfish` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F26` (4 items, max 4 parallel seats)
- `neon01` | `c7_life_mottled_swimming_crab` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c7_life_redspot_brook_trout` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c7_life_silverbelly_sea_bass` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c7_life_silverscale_minnow` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F27` (4 items, max 4 parallel seats)
- `neon01` | `c7_life_yellowbelly_pond_loach` | `pack_c7_seasonal_crops_orchards_fish` | `src/content/packs/./flora/seasonal_crops_orchards_fish` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c6_mhe_abyss_lantern_shark` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c6_mhe_cragback_lizard` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c6_mhe_frosthorn_stag` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F28` (4 items, max 4 parallel seats)
- `neon01` | `c6_mhe_gale_crest_hawk` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c6_mhe_gloomglow_medusa` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c6_mhe_goldhorn_sandwyrm` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c6_mhe_greywing_stonebeast` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F29` (4 items, max 4 parallel seats)
- `neon01` | `c6_mhe_ironscale_pangolin` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c6_mhe_jadescale_waterbeast` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c6_mhe_magmacore_tortoise` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c6_mhe_mire_king_crab` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F30` (4 items, max 4 parallel seats)
- `neon01` | `c6_mhe_mist_scythe_mantis` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c6_mhe_mossback_bear` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c6_mhe_obsidian_boar` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c6_mhe_prism_beetle` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F31` (4 items, max 4 parallel seats)
- `neon01` | `c6_mhe_redhorn_aurochs` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c6_mhe_redscale_wyvern` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c6_mhe_sandstone_boa` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c6_mhe_shadow_strigibear` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F32` (4 items, max 4 parallel seats)
- `neon01` | `c6_mhe_silversilk_spider` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c6_mhe_thorn_sand_scorpion` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c6_mhe_thunder_mane_lion` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c6_mhe_venomcrest_salamander` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F33` (4 items, max 4 parallel seats)
- `neon01` | `c6_mhe_whitefur_snow_ape` | `pack_c6_mh_monster_ecology_parts` | `src/content/packs/./monsters/mh_monster_ecology_parts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c11_mhb_mon_ashthroat_firejet_salamander` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c11_mhb_mon_biolume_venomsilk_spider` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c11_mhb_mon_blind_hookclaw_olm` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F34` (4 items, max 4 parallel seats)
- `neon01` | `c11_mhb_mon_chillcrest_white_ape` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c11_mhb_mon_coral_thornback_turtle` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c11_mhb_mon_crimsonmane_crag_lion` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c11_mhb_mon_crystalback_burrow_beetle` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F35` (4 items, max 4 parallel seats)
- `neon01` | `c11_mhb_mon_frostfang_tundra_wolf` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c11_mhb_mon_goldscale_rattle_python` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c11_mhb_mon_ironmane_splitwood_boar` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c11_mhb_mon_ironplume_strike_eagle` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F36` (4 items, max 4 parallel seats)
- `neon01` | `c11_mhb_mon_lodestone_rockplate_beast` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c11_mhb_mon_magmashell_rollrock_beast` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c11_mhb_mon_miasma_bonespike_newt` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c11_mhb_mon_mistwood_mimic_mantis` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F37` (4 items, max 4 parallel seats)
- `neon01` | `c11_mhb_mon_mossback_maul_bear` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c11_mhb_mon_mudarmor_gator_tortoise` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c11_mhb_mon_obsidian_bonecrush_hound` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c11_mhb_mon_redrock_ramhorn_drake` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F38` (4 items, max 4 parallel seats)
- `neon01` | `c11_mhb_mon_rimeplate_boulder_armadillo` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c11_mhb_mon_saltcrust_waterjet_beast` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c11_mhb_mon_sanddive_sickle_scorpion` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c11_mhb_mon_sawclaw_reef_giantcrab` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F39` (4 items, max 4 parallel seats)
- `neon01` | `c11_mhb_mon_snowpeak_hooktalon_vulture` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c11_mhb_mon_sulfur_twinhorn_bull` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c11_mhb_mon_thermgale_wingsand_ray` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c11_mhb_mon_thunderhoof_gallop_beast` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F40` (4 items, max 4 parallel seats)
- `neon01` | `c11_mhb_mon_twintail_gale_weasel` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c11_mhb_mon_venomsac_bellow_toad` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c11_mhb_mon_venomthorn_crest_lizard` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c11_mhb_mon_voltfin_tiger_landshark` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F41` (4 items, max 4 parallel seats)
- `neon01` | `c11_mhb_mon_windblade_horned_drake` | `pack_c11_mh_ecosystem_mid_tier_beasts` | `src/content/packs/./monsters/mh_ecosystem_mid_tier_beasts` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c7_apex_ashplume_firebird` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c7_apex_avalanche_sabertooth` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c7_apex_blacksteel_taildrake` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F42` (4 items, max 4 parallel seats)
- `neon01` | `c7_apex_brimstone_twinsalamander` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c7_apex_coralback_seaturtle` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c7_apex_crystalcluster_blinddrake` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c7_apex_darkmagnet_armorrhino` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F43` (4 items, max 4 parallel seats)
- `neon01` | `c7_apex_frostwing_icedrake` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c7_apex_gloomfungus_scythebug` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c7_apex_icecrown_mammoth` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c7_apex_ironbeak_hammershark` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F44` (4 items, max 4 parallel seats)
- `neon01` | `c7_apex_magmacrown_tyrant` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c7_apex_redsand_frilldrake` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c7_apex_riptide_seawyrm` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c7_apex_sandstorm_hornwhale` | `pack_c7_mh_apex_monsters_and_gear` | `src/content/packs/./monsters/mh_apex_monsters_and_gear` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F45` (4 items, max 4 parallel seats)
- `neon01` | `c8_end_abyssjaw_lanternwhale` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c8_end_blackmire_polyboa` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c8_end_embermane_flamelion` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c8_end_frostbone_archmammoth` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F46` (4 items, max 4 parallel seats)
- `neon01` | `c8_end_galewing_dunefish` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c8_end_jadeplate_pangolord` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c8_end_obsidian_magmaape` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c8_end_prismhorn_monocular` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F47` (4 items, max 4 parallel seats)
- `neon01` | `c8_end_quicksand_goldmantis` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c8_end_rediron_moltencrab` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c8_end_rimefeather_nightstrigid` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c8_end_silvercrest_galehawk` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F48` (4 items, max 4 parallel seats)
- `neon01` | `c8_end_starfall_prismdrake` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c8_end_storm_azurewyvern` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c8_end_thunderhoof_violetstag` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c8_end_venomfog_plumeserpent` | `pack_c8_mh_subspecies_and_endgame_gear` | `src/content/packs/./monsters/mh_subspecies_and_endgame_gear` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F49` (4 items, max 4 parallel seats)
- `neon01` | `c9_dws_mon_ancient_stalactite_tortoise` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c9_dws_mon_biolume_spore_crab` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c9_dws_mon_blind_echo_giantbat` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c9_dws_mon_cinder_twinhead_hound` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F50` (4 items, max 4 parallel seats)
- `neon01` | `c9_dws_mon_darkriver_lure_wyrm` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c9_dws_mon_frostmarrow_ice_pangolin` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c9_dws_mon_magma_amethyst_lizard` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c9_dws_mon_starhusk_refraction_mantis` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F51` (4 items, max 4 parallel seats)
- `neon01` | `c9_dws_mon_thunder_magstorm_ray` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c9_dws_mon_umbral_scythe_spider` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c9_dws_mon_verdigris_ironeater_golem` | `pack_c9_deepwell_secret_floors_and_bosses` | `src/content/packs/./labyrinth_structures/deepwell_secret_floors_and_bosses` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c9_pet_amber_glider_beast` | `pack_c9_rare_color_morph_companions` | `src/content/packs/./pets/rare_color_morph_companions` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F52` (4 items, max 4 parallel seats)
- `neon01` | `c9_pet_crystalwing_rock_gecko` | `pack_c9_rare_color_morph_companions` | `src/content/packs/./pets/rare_color_morph_companions` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c9_pet_goldcrest_dawn_finch` | `pack_c9_rare_color_morph_companions` | `src/content/packs/./pets/rare_color_morph_companions` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c9_pet_jadeplume_chickadee` | `pack_c9_rare_color_morph_companions` | `src/content/packs/./pets/rare_color_morph_companions` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c9_pet_nightglow_gold_owl` | `pack_c9_rare_color_morph_companions` | `src/content/packs/./pets/rare_color_morph_companions` | B6 creature/fauna upgrade (Skill 04+11+17)

### Wave `P2F53` (4 items, max 4 parallel seats)
- `neon01` | `c9_pet_redplume_swift_strider` | `pack_c9_rare_color_morph_companions` | `src/content/packs/./pets/rare_color_morph_companions` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon02` | `c3_eb_fauna_silver_crest_songbird` | `pack_c3_culture_concord_emerald_bough` | `src/content/packs/./cultures/concord_emerald_bough` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon03` | `c4_eb_pet_emerald_glade_fawn` | `pack_c4_culture_emerald_bough_starlight_sanctum` | `src/content/packs/./cultures/emerald_bough_starlight_sanctum` | B6 creature/fauna upgrade (Skill 04+11+17)
- `neon04` | `c4_gh_pet_harbor_scarlet_macaw` | `pack_c4_culture_greyharbor_shipyard_admiralty` | `src/content/packs/./cultures/greyharbor_shipyard_admiralty` | B6 creature/fauna upgrade (Skill 04+11+17)


## 3. 自检用 `PLAN` JSON（保存为 `/tmp/s5_plan.json` 供 `check-asset-delivery.mjs --match` 校验）

```json
{"session": "S5_PHASE2", "waves": [{"id": "P2F01", "entries": [{"id": "cfam_goblin_elite_hierarchy", "owner": "neon01", "packId": "pack_fauna_creature_families_core"}, {"id": "c5_fau_forest_spotted_deer", "owner": "neon02", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_mon_colonial_living_plate_armor", "owner": "neon03", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_mon_treasure_chest_hermit_mimic", "owner": "neon04", "packId": "pack_c2_monsters_isekai_ecology"}]}, {"id": "P2F02", "entries": [{"id": "c2_mon_sporelight_walking_myconid_guard", "owner": "neon01", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c6_mnt_dapple_saddle_horse", "owner": "neon02", "packId": "pack_c6_wow_mounts_caravans_companions"}, {"id": "c8_rnch_banded_wash_raccoon", "owner": "neon03", "packId": "pack_c8_ranch_livestock_pets_and_coops"}, {"id": "c6_mhe_part_mossback_bear", "owner": "neon04", "packId": "pack_c6_mh_monster_ecology_parts"}]}, {"id": "P2F03", "entries": [{"id": "c6_mnt_short_leg_hound", "owner": "neon01", "packId": "pack_c6_wow_mounts_caravans_companions"}, {"id": "cfam_slime_mire_gel", "owner": "neon02", "packId": "pack_fauna_creature_families_core"}, {"id": "c10_amb_broadleaf_wild_boar", "owner": "neon03", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "cfam_skeleton_crypt_warden", "owner": "neon04", "packId": "pack_fauna_creature_families_core"}]}, {"id": "P2F04", "entries": [{"id": "c2_mon_aquifer_frostjaw_sea_serpent", "owner": "neon01", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_mon_boss_cinder_crown_chimera_lord", "owner": "neon02", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_mon_boss_frostspine_ironclad_behemoth", "owner": "neon03", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_mon_boss_karst_abyss_hydra_matriarch", "owner": "neon04", "packId": "pack_c2_monsters_isekai_ecology"}]}, {"id": "P2F05", "entries": [{"id": "c2_mon_boss_sunken_belfry_bronze_colossus", "owner": "neon01", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_mon_crimson_miasma_carrion_roc", "owner": "neon02", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_mon_golden_belfry_gargoyle_sentry", "owner": "neon03", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_mon_magma_crucible_salamander", "owner": "neon04", "packId": "pack_c2_monsters_isekai_ecology"}]}, {"id": "P2F06", "entries": [{"id": "c2_mon_petrifying_crest_cockatrice", "owner": "neon01", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_mon_shrieking_abyss_mandrake", "owner": "neon02", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_mon_stalactite_amber_gel_slime", "owner": "neon03", "packId": "pack_c2_monsters_isekai_ecology"}, {"id": "c2_fauna_bramble_wild_boar", "owner": "neon04", "packId": "pack_c2_fauna_natural_wildlife"}]}, {"id": "P2F07", "entries": [{"id": "c2_fauna_coastal_humpback_whale", "owner": "neon01", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_forest_sika_deer", "owner": "neon02", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_frost_woolly_mammoth", "owner": "neon03", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_highland_wool_sheep", "owner": "neon04", "packId": "pack_c2_fauna_natural_wildlife"}]}, {"id": "P2F08", "entries": [{"id": "c2_fauna_meadow_grey_hare", "owner": "neon01", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_mountain_brown_bear", "owner": "neon02", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_northern_grey_wolf", "owner": "neon03", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_pelagic_reef_turtle", "owner": "neon04", "packId": "pack_c2_fauna_natural_wildlife"}]}, {"id": "P2F09", "entries": [{"id": "c2_fauna_pine_red_squirrel", "owner": "neon01", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_plow_water_ox", "owner": "neon02", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_pond_green_frog", "owner": "neon03", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_reed_mallard_duck", "owner": "neon04", "packId": "pack_c2_fauna_natural_wildlife"}]}, {"id": "P2F10", "entries": [{"id": "c2_fauna_speckled_farm_hen", "owner": "neon01", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_thicket_hedgehog", "owner": "neon02", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_tidal_sand_crab", "owner": "neon03", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c2_fauna_tree_sparrow", "owner": "neon04", "packId": "pack_c2_fauna_natural_wildlife"}]}, {"id": "P2F11", "entries": [{"id": "c2_fauna_tundra_antler_elk", "owner": "neon01", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c5_fau_cliff_mountain_goat", "owner": "neon02", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c5_fau_meadow_brown_hare", "owner": "neon03", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c5_fau_pond_white_goose", "owner": "neon04", "packId": "pack_c2_fauna_natural_wildlife"}]}, {"id": "P2F12", "entries": [{"id": "c5_fau_riverbank_otter", "owner": "neon01", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c5_fau_thicket_hedgehog", "owner": "neon02", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c5_fau_wetland_grey_crane", "owner": "neon03", "packId": "pack_c2_fauna_natural_wildlife"}, {"id": "c5_fau_woodland_red_fox", "owner": "neon04", "packId": "pack_c2_fauna_natural_wildlife"}]}, {"id": "P2F13", "entries": [{"id": "c4_wildlife_brook_fish", "owner": "neon01", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c4_wildlife_cattle", "owner": "neon02", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c4_wildlife_chicken", "owner": "neon03", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c4_wildlife_deer", "owner": "neon04", "packId": "pack_fauna_creature_families_wildlife"}]}, {"id": "P2F14", "entries": [{"id": "c4_wildlife_donkey", "owner": "neon01", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c4_wildlife_duck", "owner": "neon02", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c4_wildlife_frog", "owner": "neon03", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c4_wildlife_goat", "owner": "neon04", "packId": "pack_fauna_creature_families_wildlife"}]}, {"id": "P2F15", "entries": [{"id": "c4_wildlife_hare", "owner": "neon01", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c4_wildlife_pig", "owner": "neon02", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c4_wildlife_red_fox", "owner": "neon03", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c4_wildlife_sand_crab", "owner": "neon04", "packId": "pack_fauna_creature_families_wildlife"}]}, {"id": "P2F16", "entries": [{"id": "c4_wildlife_sheep", "owner": "neon01", "packId": "pack_fauna_creature_families_wildlife"}, {"id": "c2_pet_royal_homing_dove", "owner": "neon02", "packId": "pack_c2_pets_companions"}, {"id": "c2_pet_steppe_redtail_falcon", "owner": "neon03", "packId": "pack_c2_pets_companions"}, {"id": "c5_pet_carrier_homing_pigeon", "owner": "neon04", "packId": "pack_c2_pets_companions"}]}, {"id": "P2F17", "entries": [{"id": "c5_pet_perch_crested_parakeet", "owner": "neon01", "packId": "pack_c2_pets_companions"}, {"id": "c6_mnt_ash_feather_wood_owl", "owner": "neon02", "packId": "pack_c6_wow_mounts_caravans_companions"}, {"id": "c6_mnt_magma_saddle_drake", "owner": "neon03", "packId": "pack_c6_wow_mounts_caravans_companions"}, {"id": "c6_mnt_stormfeather_hippogriff", "owner": "neon04", "packId": "pack_c6_wow_mounts_caravans_companions"}]}, {"id": "P2F18", "entries": [{"id": "c6_mnt_strider_featherbeast", "owner": "neon01", "packId": "pack_c6_wow_mounts_caravans_companions"}, {"id": "c8_rnch_carrier_grey_homing_pigeon", "owner": "neon02", "packId": "pack_c8_ranch_livestock_pets_and_coops"}, {"id": "c8_rnch_jade_plume_herald_finch", "owner": "neon03", "packId": "pack_c8_ranch_livestock_pets_and_coops"}, {"id": "c8_rnch_mallard_puddle_duck", "owner": "neon04", "packId": "pack_c8_ranch_livestock_pets_and_coops"}]}, {"id": "P2F19", "entries": [{"id": "c8_rnch_nocturnal_glider_squirrel", "owner": "neon01", "packId": "pack_c8_ranch_livestock_pets_and_coops"}, {"id": "c8_rnch_red_comb_barred_hen", "owner": "neon02", "packId": "pack_c8_ranch_livestock_pets_and_coops"}, {"id": "c8_rnch_white_plume_grey_goose", "owner": "neon03", "packId": "pack_c8_ranch_livestock_pets_and_coops"}, {"id": "c8_rnch_whitecrest_sun_cockatoo", "owner": "neon04", "packId": "pack_c8_ranch_livestock_pets_and_coops"}]}, {"id": "P2F20", "entries": [{"id": "c10_amb_cliff_grey_rockdove", "owner": "neon01", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_eave_house_swallows", "owner": "neon02", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_gobi_longleg_jerboa", "owner": "neon03", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_hollow_woodpecker", "owner": "neon04", "packId": "pack_c10_ambient_wildlife_and_critters"}]}, {"id": "P2F21", "entries": [{"id": "c10_amb_nightwood_longear_bat", "owner": "neon01", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_plaza_white_doves", "owner": "neon02", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_reed_green_mallard", "owner": "neon03", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_reef_white_seagull", "owner": "neon04", "packId": "pack_c10_ambient_wildlife_and_critters"}]}, {"id": "P2F22", "entries": [{"id": "c10_amb_ridge_tree_sparrows", "owner": "neon01", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_riverbend_white_goose", "owner": "neon02", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_shoal_white_egret", "owner": "neon03", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_slope_little_marmot", "owner": "neon04", "packId": "pack_c10_ambient_wildlife_and_critters"}]}, {"id": "P2F23", "entries": [{"id": "c10_amb_snowfield_ptarmigan", "owner": "neon01", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_stream_red_koi", "owner": "neon02", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_tundra_snowy_owl", "owner": "neon03", "packId": "pack_c10_ambient_wildlife_and_critters"}, {"id": "c10_amb_woodland_pheasant", "owner": "neon04", "packId": "pack_c10_ambient_wildlife_and_critters"}]}, {"id": "P2F24", "entries": [{"id": "c7_life_blind_cave_whitefish", "owner": "neon01", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c7_life_blueback_mackerel", "owner": "neon02", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c7_life_broadback_black_carp", "owner": "neon03", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c7_life_coldspring_taimen", "owner": "neon04", "packId": "pack_c7_seasonal_crops_orchards_fish"}]}, {"id": "P2F25", "entries": [{"id": "c7_life_goldfin_sea_bream", "owner": "neon01", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c7_life_goldwhisker_river_carp", "owner": "neon02", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c7_life_largemouth_black_bass", "owner": "neon03", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c7_life_longwhisker_catfish", "owner": "neon04", "packId": "pack_c7_seasonal_crops_orchards_fish"}]}, {"id": "P2F26", "entries": [{"id": "c7_life_mottled_swimming_crab", "owner": "neon01", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c7_life_redspot_brook_trout", "owner": "neon02", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c7_life_silverbelly_sea_bass", "owner": "neon03", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c7_life_silverscale_minnow", "owner": "neon04", "packId": "pack_c7_seasonal_crops_orchards_fish"}]}, {"id": "P2F27", "entries": [{"id": "c7_life_yellowbelly_pond_loach", "owner": "neon01", "packId": "pack_c7_seasonal_crops_orchards_fish"}, {"id": "c6_mhe_abyss_lantern_shark", "owner": "neon02", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_cragback_lizard", "owner": "neon03", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_frosthorn_stag", "owner": "neon04", "packId": "pack_c6_mh_monster_ecology_parts"}]}, {"id": "P2F28", "entries": [{"id": "c6_mhe_gale_crest_hawk", "owner": "neon01", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_gloomglow_medusa", "owner": "neon02", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_goldhorn_sandwyrm", "owner": "neon03", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_greywing_stonebeast", "owner": "neon04", "packId": "pack_c6_mh_monster_ecology_parts"}]}, {"id": "P2F29", "entries": [{"id": "c6_mhe_ironscale_pangolin", "owner": "neon01", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_jadescale_waterbeast", "owner": "neon02", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_magmacore_tortoise", "owner": "neon03", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_mire_king_crab", "owner": "neon04", "packId": "pack_c6_mh_monster_ecology_parts"}]}, {"id": "P2F30", "entries": [{"id": "c6_mhe_mist_scythe_mantis", "owner": "neon01", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_mossback_bear", "owner": "neon02", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_obsidian_boar", "owner": "neon03", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_prism_beetle", "owner": "neon04", "packId": "pack_c6_mh_monster_ecology_parts"}]}, {"id": "P2F31", "entries": [{"id": "c6_mhe_redhorn_aurochs", "owner": "neon01", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_redscale_wyvern", "owner": "neon02", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_sandstone_boa", "owner": "neon03", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_shadow_strigibear", "owner": "neon04", "packId": "pack_c6_mh_monster_ecology_parts"}]}, {"id": "P2F32", "entries": [{"id": "c6_mhe_silversilk_spider", "owner": "neon01", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_thorn_sand_scorpion", "owner": "neon02", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_thunder_mane_lion", "owner": "neon03", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c6_mhe_venomcrest_salamander", "owner": "neon04", "packId": "pack_c6_mh_monster_ecology_parts"}]}, {"id": "P2F33", "entries": [{"id": "c6_mhe_whitefur_snow_ape", "owner": "neon01", "packId": "pack_c6_mh_monster_ecology_parts"}, {"id": "c11_mhb_mon_ashthroat_firejet_salamander", "owner": "neon02", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_biolume_venomsilk_spider", "owner": "neon03", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_blind_hookclaw_olm", "owner": "neon04", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}]}, {"id": "P2F34", "entries": [{"id": "c11_mhb_mon_chillcrest_white_ape", "owner": "neon01", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_coral_thornback_turtle", "owner": "neon02", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_crimsonmane_crag_lion", "owner": "neon03", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_crystalback_burrow_beetle", "owner": "neon04", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}]}, {"id": "P2F35", "entries": [{"id": "c11_mhb_mon_frostfang_tundra_wolf", "owner": "neon01", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_goldscale_rattle_python", "owner": "neon02", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_ironmane_splitwood_boar", "owner": "neon03", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_ironplume_strike_eagle", "owner": "neon04", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}]}, {"id": "P2F36", "entries": [{"id": "c11_mhb_mon_lodestone_rockplate_beast", "owner": "neon01", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_magmashell_rollrock_beast", "owner": "neon02", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_miasma_bonespike_newt", "owner": "neon03", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_mistwood_mimic_mantis", "owner": "neon04", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}]}, {"id": "P2F37", "entries": [{"id": "c11_mhb_mon_mossback_maul_bear", "owner": "neon01", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_mudarmor_gator_tortoise", "owner": "neon02", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_obsidian_bonecrush_hound", "owner": "neon03", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_redrock_ramhorn_drake", "owner": "neon04", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}]}, {"id": "P2F38", "entries": [{"id": "c11_mhb_mon_rimeplate_boulder_armadillo", "owner": "neon01", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_saltcrust_waterjet_beast", "owner": "neon02", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_sanddive_sickle_scorpion", "owner": "neon03", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_sawclaw_reef_giantcrab", "owner": "neon04", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}]}, {"id": "P2F39", "entries": [{"id": "c11_mhb_mon_snowpeak_hooktalon_vulture", "owner": "neon01", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_sulfur_twinhorn_bull", "owner": "neon02", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_thermgale_wingsand_ray", "owner": "neon03", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_thunderhoof_gallop_beast", "owner": "neon04", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}]}, {"id": "P2F40", "entries": [{"id": "c11_mhb_mon_twintail_gale_weasel", "owner": "neon01", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_venomsac_bellow_toad", "owner": "neon02", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_venomthorn_crest_lizard", "owner": "neon03", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c11_mhb_mon_voltfin_tiger_landshark", "owner": "neon04", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}]}, {"id": "P2F41", "entries": [{"id": "c11_mhb_mon_windblade_horned_drake", "owner": "neon01", "packId": "pack_c11_mh_ecosystem_mid_tier_beasts"}, {"id": "c7_apex_ashplume_firebird", "owner": "neon02", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_avalanche_sabertooth", "owner": "neon03", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_blacksteel_taildrake", "owner": "neon04", "packId": "pack_c7_mh_apex_monsters_and_gear"}]}, {"id": "P2F42", "entries": [{"id": "c7_apex_brimstone_twinsalamander", "owner": "neon01", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_coralback_seaturtle", "owner": "neon02", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_crystalcluster_blinddrake", "owner": "neon03", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_darkmagnet_armorrhino", "owner": "neon04", "packId": "pack_c7_mh_apex_monsters_and_gear"}]}, {"id": "P2F43", "entries": [{"id": "c7_apex_frostwing_icedrake", "owner": "neon01", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_gloomfungus_scythebug", "owner": "neon02", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_icecrown_mammoth", "owner": "neon03", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_ironbeak_hammershark", "owner": "neon04", "packId": "pack_c7_mh_apex_monsters_and_gear"}]}, {"id": "P2F44", "entries": [{"id": "c7_apex_magmacrown_tyrant", "owner": "neon01", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_redsand_frilldrake", "owner": "neon02", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_riptide_seawyrm", "owner": "neon03", "packId": "pack_c7_mh_apex_monsters_and_gear"}, {"id": "c7_apex_sandstorm_hornwhale", "owner": "neon04", "packId": "pack_c7_mh_apex_monsters_and_gear"}]}, {"id": "P2F45", "entries": [{"id": "c8_end_abyssjaw_lanternwhale", "owner": "neon01", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_blackmire_polyboa", "owner": "neon02", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_embermane_flamelion", "owner": "neon03", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_frostbone_archmammoth", "owner": "neon04", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}]}, {"id": "P2F46", "entries": [{"id": "c8_end_galewing_dunefish", "owner": "neon01", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_jadeplate_pangolord", "owner": "neon02", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_obsidian_magmaape", "owner": "neon03", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_prismhorn_monocular", "owner": "neon04", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}]}, {"id": "P2F47", "entries": [{"id": "c8_end_quicksand_goldmantis", "owner": "neon01", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_rediron_moltencrab", "owner": "neon02", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_rimefeather_nightstrigid", "owner": "neon03", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_silvercrest_galehawk", "owner": "neon04", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}]}, {"id": "P2F48", "entries": [{"id": "c8_end_starfall_prismdrake", "owner": "neon01", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_storm_azurewyvern", "owner": "neon02", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_thunderhoof_violetstag", "owner": "neon03", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}, {"id": "c8_end_venomfog_plumeserpent", "owner": "neon04", "packId": "pack_c8_mh_subspecies_and_endgame_gear"}]}, {"id": "P2F49", "entries": [{"id": "c9_dws_mon_ancient_stalactite_tortoise", "owner": "neon01", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}, {"id": "c9_dws_mon_biolume_spore_crab", "owner": "neon02", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}, {"id": "c9_dws_mon_blind_echo_giantbat", "owner": "neon03", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}, {"id": "c9_dws_mon_cinder_twinhead_hound", "owner": "neon04", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}]}, {"id": "P2F50", "entries": [{"id": "c9_dws_mon_darkriver_lure_wyrm", "owner": "neon01", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}, {"id": "c9_dws_mon_frostmarrow_ice_pangolin", "owner": "neon02", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}, {"id": "c9_dws_mon_magma_amethyst_lizard", "owner": "neon03", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}, {"id": "c9_dws_mon_starhusk_refraction_mantis", "owner": "neon04", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}]}, {"id": "P2F51", "entries": [{"id": "c9_dws_mon_thunder_magstorm_ray", "owner": "neon01", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}, {"id": "c9_dws_mon_umbral_scythe_spider", "owner": "neon02", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}, {"id": "c9_dws_mon_verdigris_ironeater_golem", "owner": "neon03", "packId": "pack_c9_deepwell_secret_floors_and_bosses"}, {"id": "c9_pet_amber_glider_beast", "owner": "neon04", "packId": "pack_c9_rare_color_morph_companions"}]}, {"id": "P2F52", "entries": [{"id": "c9_pet_crystalwing_rock_gecko", "owner": "neon01", "packId": "pack_c9_rare_color_morph_companions"}, {"id": "c9_pet_goldcrest_dawn_finch", "owner": "neon02", "packId": "pack_c9_rare_color_morph_companions"}, {"id": "c9_pet_jadeplume_chickadee", "owner": "neon03", "packId": "pack_c9_rare_color_morph_companions"}, {"id": "c9_pet_nightglow_gold_owl", "owner": "neon04", "packId": "pack_c9_rare_color_morph_companions"}]}, {"id": "P2F53", "entries": [{"id": "c9_pet_redplume_swift_strider", "owner": "neon01", "packId": "pack_c9_rare_color_morph_companions"}, {"id": "c3_eb_fauna_silver_crest_songbird", "owner": "neon02", "packId": "pack_c3_culture_concord_emerald_bough"}, {"id": "c4_eb_pet_emerald_glade_fawn", "owner": "neon03", "packId": "pack_c4_culture_emerald_bough_starlight_sanctum"}, {"id": "c4_gh_pet_harbor_scarlet_macaw", "owner": "neon04", "packId": "pack_c4_culture_greyharbor_shipyard_admiralty"}]}]}
```
