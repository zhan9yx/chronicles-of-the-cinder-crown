# Phase 2 一次性全队列派工单 — Session 2（`S2_PHASE2`）

> 请先确认当前会话模式选择器为 **`Gemini · Neon`**（不要用 Carbon 或 Hydrogen）。
> 本队列共 **106 件**真实目录素材（**27 波**，每波 ≤ 4 席，每席 1 件），分两部分按优先级执行：
> - **`P2A01..P2A14`（55 件）**：补齐原 Session 4 串行漏做的 `AT4` 原子宿主（Skill 16 + 18）。
> - **`P2R01..P2R13`（51 件）**：修复 `intake_post_182.json` 检出的高优真实几何/机构阻断项（优先修 2 栋 `v3-remediation-scanner` 失败建筑、1 处玻璃挡门、7 处缺控制/钟铃/闸门、16 处门洞阻塞、25 处 `LOD0 > 340,000` 顶点超预算；**保留既受好评的立面风格与材质细节，不要为了降顶点把建筑挖成光板盒！**）。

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


## 1. 本会话专项要求

- **Part A (`P2A01..P2A14`, AT4 原子宿主)**：
  - 模块命名：`at4_p2_<short>.js`（放入表格指定包目录）。
  - 严格遵守 Skill 16 & 18：**空宿主结构，零烘焙可拾取小件**（不要把账本/酒瓶/工具/武器焊死在架子上）。
  - 导出标准 `AtomicSpec` v1（`version: 1, ports: [...]`，只允许 `id/kind/socket/node/at/rotation/accepts/clearanceM/slots/domain`），`storage` 端口 `slots` 之和必须严格等于 `furnishingMeta.storageProfile.slots`，且 `storageProfile.kind` 必填！
  - 每个 `port.socket` 必须在 `furnishingMeta.interactionSockets` 唯一存在，且含有限 `approachLocal/contactLocal/exitLocal` 坐标。
  - 若要声明 `articulations`（如抽屉/柜门/箱盖），**必须用独立子网格**（`root.getObjectByName(node)` 存在）且用 `type: 'slide'|'hinge'|'pivot'` + `distance`/`angle`；若确为单体静态壳，改放 `articulationMetadata`。
- **Part B (`P2R01..P2R13`, 高优几何/机构返工)**：
  - 模块命名：`r18_<short>.js`（全新独立文件，**不要**原地覆盖旧 `la*.js` 或改 `mastercraftPart*.js`！你可以读取原 `la*.js` 保留其优秀立面/色彩/构图，修复指定缺陷后写入新文件）。
  - 针对 `hub_vertex_budget_bloat`：将 `LOD0` 顶点安全压到 **`<= 300,000`**（且满足 `Skill 15` 对应档位预算），优先通过合并共面细碎噪点、去除不可见内部实心填充与冗余暗格实现，保留轮廓、窗框凹槽与立面起伏。
  - 针对 `portal_obstructed` / `glass_in_passage`：真正切穿门洞全截面（`clearM >= 0.90m` 宽、`>= 1.95m` 高），移开与门洞重叠的玻璃面，并用脚本从门外到门内实测体素通透。
  - 针对 `unbound_actuator` / `missing_gate_control` / `missing_bell_control` / `missing_clock_drive`：把闸门/吊机/钟体/指针拆成独立命名子网格并挂 `kineticParts`（`actuator`/`clock`/`oscillate`）与对应 `atomicSpec` `control` 端口。
- **合并大包命名**：`session2-phase2-P2A01-to-<lastWave>.zip`。

## 2. 精确波次清单（唯一合法 ID 来源，共 106 件）

格式：`席位 | entry.id | packId | 目标包目录 | 备注`

### Wave `P2A01` (4 items, max 4 parallel seats)
- `neon01` | `c10_urb_bamboo_redfruit_stand` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c10_urb_burlap_grain_pallet` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c10_urb_clayjar_pickle_counter` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c10_urb_cloth_bolt_upright_rack` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A02` (4 items, max 4 parallel seats)
- `neon01` | `c10_urb_ironband_street_bin` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c10_urb_oak_ale_cask_stack` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c10_urb_rainwater_copper_vat` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c10_urb_roped_cargo_crate_pile` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A03` (4 items, max 4 parallel seats)
- `neon01` | `c10_urb_salted_fish_drying_rack` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c10_urb_slanted_veggie_stall` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c10_urb_stepped_cap_notice_pillar` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c10_urb_stoneslab_alley_bench` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A04` (4 items, max 4 parallel seats)
- `neon01` | `c10_urb_twowheel_plank_handcart` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c10_urb_vented_bread_hamper` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c10_urb_wicker_flower_basket` | `pack_c10_urban_streets_lanterns_and_clutter` | `src/content/packs/./furnishings/urban_streets_lanterns_and_clutter` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c11_mch_hand_crank_butter_churn` | `pack_c11_artisan_workshops_and_machines` | `src/content/packs/./premises/artisan_workshops_and_machines` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A05` (4 items, max 4 parallel seats)
- `neon01` | `c11_mch_tailor_steam_press_board` | `pack_c11_artisan_workshops_and_machines` | `src/content/packs/./premises/artisan_workshops_and_machines` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `qst_white_falcon_dry_hold` | `pack_c12_quest_bespoke_props` | `src/content/packs/./quests_factions/quest_bespoke_props` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c1_furn_apothecary_herb_drawer_cabinet` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c1_furn_ironwood_riveted_bar_counter` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A06` (4 items, max 4 parallel seats)
- `neon01` | `c1_furn_mithril_clasped_camphor_chest` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c1_furn_oak_abacus_shop_counter` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c1_furn_octagonal_oak_ale_cask_rack` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c1_furn_tiered_curio_display_shelf` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A07` (4 items, max 4 parallel seats)
- `neon01` | `c1_furn_trestle_feast_dining_table` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c5_furn_apothecary_rafter_herb_drying_frame` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c5_furn_bakery_tiered_pastry_cooling_rack` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c5_furn_entryway_cloak_lantern_boot_bench` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A08` (4 items, max 4 parallel seats)
- `neon01` | `c5_furn_guild_abacus_ledger_teller_counter` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c5_furn_heraldic_tapestry_polearm_rack` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c5_furn_kitchen_hanging_copper_pans_hutch` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c5_furn_larder_waxed_cheese_cured_ham_rack` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A09` (4 items, max 4 parallel seats)
- `neon01` | `c5_furn_navigator_octagonal_globe_chart_chest` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c5_furn_scholar_bookcase_scattered_scrolls` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c5_furn_tavern_double_cask_tankard_rack` | `pack_c1_furnishings_interior_fixtures` | `src/content/packs/./furnishings` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c3_cw_furn_relic_specimen_glass_vitrine` | `pack_c3_culture_clockwork_relic_expedition` | `src/content/packs/./cultures/neutral_clockwork_relic_expedition` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A10` (4 items, max 4 parallel seats)
- `neon01` | `c3_eb_furn_vine_inlaid_silk_display_rack` | `pack_c3_culture_concord_emerald_bough` | `src/content/packs/./cultures/concord_emerald_bough` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c3_ms_furn_royal_seal_oak_high_desk` | `pack_c3_culture_kingdom_morningstar` | `src/content/packs/./cultures/kingdom_morningstar` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c4_as_furn_meteor_sand_clepsydra_stand` | `pack_c4_culture_astral_order_scriptorium_sanctuary` | `src/content/packs/./cultures/astral_order_scriptorium_sanctuary` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c4_it_furn_halberd_shield_armory_stand` | `pack_c4_culture_ironthorn_frostpass_garrison` | `src/content/packs/./cultures/ironthorn_frostpass_garrison` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A11` (4 items, max 4 parallel seats)
- `neon01` | `c4_mf_furn_hundred_herb_drawer_cabinet` | `pack_c4_culture_mistfen_spore_alchemists_market` | `src/content/packs/./cultures/mistfen_spore_alchemists_market` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c8_str_alley_clothesline_rack` | `pack_c8_living_town_streets_and_squares` | `src/content/packs/./settlement_layouts/living_town_streets_and_squares` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c8_str_backalley_crate_pile` | `pack_c8_living_town_streets_and_squares` | `src/content/packs/./settlement_layouts/living_town_streets_and_squares` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c8_str_dawn_veggie_stalls` | `pack_c8_living_town_streets_and_squares` | `src/content/packs/./settlement_layouts/living_town_streets_and_squares` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A12` (4 items, max 4 parallel seats)
- `neon01` | `c8_str_firewood_stack_corner` | `pack_c8_living_town_streets_and_squares` | `src/content/packs/./settlement_layouts/living_town_streets_and_squares` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c8_str_pottery_wicker_stall` | `pack_c8_living_town_streets_and_squares` | `src/content/packs/./settlement_layouts/living_town_streets_and_squares` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c8_str_sloped_cellar_hatch` | `pack_c8_living_town_streets_and_squares` | `src/content/packs/./settlement_layouts/living_town_streets_and_squares` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c8_str_used_book_curio_stall` | `pack_c8_living_town_streets_and_squares` | `src/content/packs/./settlement_layouts/living_town_streets_and_squares` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A13` (4 items, max 4 parallel seats)
- `neon01` | `c8_fest_autumn_archery_hoop_stall` | `pack_c8_seasonal_festivals_and_fairs` | `src/content/packs/./cultures/seasonal_festivals_and_fairs` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c8_fest_autumn_new_cask_tapping_bar` | `pack_c8_seasonal_festivals_and_fairs` | `src/content/packs/./cultures/seasonal_festivals_and_fairs` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c8_fest_autumn_tasting_banquet_table` | `pack_c8_seasonal_festivals_and_fairs` | `src/content/packs/./cultures/seasonal_festivals_and_fairs` | AT4 missing atomic host (Skill 16+18)
- `neon04` | `c8_fest_spring_flower_basket_stall` | `pack_c8_seasonal_festivals_and_fairs` | `src/content/packs/./cultures/seasonal_festivals_and_fairs` | AT4 missing atomic host (Skill 16+18)

### Wave `P2A14` (3 items, max 4 parallel seats)
- `neon01` | `c8_fest_spring_tea_tasting_stall` | `pack_c8_seasonal_festivals_and_fairs` | `src/content/packs/./cultures/seasonal_festivals_and_fairs` | AT4 missing atomic host (Skill 16+18)
- `neon02` | `c8_fest_summer_iced_fruit_stall` | `pack_c8_seasonal_festivals_and_fairs` | `src/content/packs/./cultures/seasonal_festivals_and_fairs` | AT4 missing atomic host (Skill 16+18)
- `neon03` | `c8_fest_summer_mask_bazaar_stall` | `pack_c8_seasonal_festivals_and_fairs` | `src/content/packs/./cultures/seasonal_festivals_and_fairs` | AT4 missing atomic host (Skill 16+18)

### Wave `P2R01` (4 items, max 4 parallel seats)
- `neon01` | `c1_civic_dawn_crown_twin_belfry_sanctuary` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: hub_vertex_budget_bloat(v=393224)
- `neon02` | `c9_fpt_octagonal_auction_hall` | `pack_c9_grand_freeport_landmarks` | `src/content/packs/./buildings_civic/grand_freeport_landmarks` | REWORK: hub_vertex_budget_bloat(v=374660)
- `neon03` | `c1_civic_emeraldbough_conservatory_herbarium` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: glass_in_passage(at=[-2.84375, 0, -3.71875],overlapM=0.43745)
- `neon04` | `c1_civic_greyharbor_gantry_drydock_shipyard` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: hub_vertex_budget_bloat(v=369968); unbound_actuator

### Wave `P2R02` (4 items, max 4 parallel seats)
- `neon01` | `c5_civ_bridgehead_customs_guardhouse` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: missing_gate_control
- `neon02` | `c5_civ_carillon_astronomic_clocktower` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: hub_vertex_budget_bloat(v=351984); missing_bell_control
- `neon03` | `c5_civ_masonry_sewer_sluice_gate_vault` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: portal_obstructed(at=[2.875, 2.875, 3.75],clearM=0); missing_gate_control
- `neon04` | `c5_civ_twin_turret_portcullis_gatehouse` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: unbound_actuator

### Wave `P2R03` (4 items, max 4 parallel seats)
- `neon01` | `c5_prem_brass_pendulum_clockmaker_shop` | `pack_c1_premises_leasable_blueprints` | `src/content/packs/./premises` | REWORK: missing_bell_control; missing_clock_drive
- `neon02` | `c9_fpt_counterweight_winch_tower` | `pack_c9_grand_freeport_landmarks` | `src/content/packs/./buildings_civic/grand_freeport_landmarks` | REWORK: unbound_actuator
- `neon03` | `c4_it_bld_timber_hotspring_bath_barracks` | `pack_c4_culture_ironthorn_frostpass_garrison` | `src/content/packs/./cultures/ironthorn_frostpass_garrison` | REWORK: portal_obstructed(at=[-0.09375, 0, 2.21875],clearM=0)
- `neon04` | `c5_prem_antiquarian_vellum_bookshop` | `pack_c1_premises_leasable_blueprints` | `src/content/packs/./premises` | REWORK: portal_obstructed(at=[-1, 0, -3.03125],clearM=0)

### Wave `P2R04` (4 items, max 4 parallel seats)
- `neon01` | `c5_prem_indigo_loom_silk_dyeworks` | `pack_c1_premises_leasable_blueprints` | `src/content/packs/./premises` | REWORK: portal_obstructed(at=[0.8125, 0, 2.84375],clearM=0)
- `neon02` | `c5_prem_sunlit_bay_florist_conservatory` | `pack_c1_premises_leasable_blueprints` | `src/content/packs/./premises` | REWORK: portal_obstructed(at=[0, 0, 4],clearM=0.5)
- `neon03` | `c1_prem_astral_vellum_scriptorium_shop` | `pack_c1_premises_leasable_blueprints` | `src/content/packs/./premises` | REWORK: portal_obstructed(at=[0.125, 0, 2.84375],clearM=0)
- `neon04` | `c6_guild_carpenter_sawmill_yard` | `pack_c6_guild_and_frontier_halls` | `src/content/packs/./buildings_civic/guild_and_frontier_halls` | REWORK: portal_obstructed(at=[0.4375, 0, 2.625],clearM=0)

### Wave `P2R05` (4 items, max 4 parallel seats)
- `neon01` | `c6_guild_river_wharf_depot` | `pack_c6_guild_and_frontier_halls` | `src/content/packs/./buildings_civic/guild_and_frontier_halls` | REWORK: portal_obstructed(at=[0, 0, 3.15625],clearM=0)
- `neon02` | `c6_homeland_demon_ravine_watchpost` | `pack_c6_homeland_spawns_villages` | `src/content/packs/./buildings_rural/homeland_spawns_villages` | REWORK: portal_obstructed(at=[0, 0, 2.21875],clearM=0)
- `neon03` | `c6_homeland_dragon_basalt_dwelling` | `pack_c6_homeland_spawns_villages` | `src/content/packs/./buildings_rural/homeland_spawns_villages` | REWORK: portal_obstructed(at=[-0.0625, 0, 2.15625],clearM=0)
- `neon04` | `c6_homeland_harbor_hawser_waystation` | `pack_c6_homeland_spawns_villages` | `src/content/packs/./buildings_rural/homeland_spawns_villages` | REWORK: portal_obstructed(at=[0, 0, 2.15625],clearM=0)

### Wave `P2R06` (4 items, max 4 parallel seats)
- `neon01` | `c7_homeb_lizardfolk_smokefish_bamboo_hut` | `pack_c7_homeland_micro_villages_b` | `src/content/packs/./buildings_rural/homeland_micro_villages_b` | REWORK: portal_obstructed(at=[0.25, 0, 2.1875],clearM=0)
- `neon02` | `c7_homeb_ridgeborn_boulder_windbreak_hall` | `pack_c7_homeland_micro_villages_b` | `src/content/packs/./buildings_rural/homeland_micro_villages_b` | REWORK: portal_obstructed(at=[0, 0, 2.3125],clearM=0)
- `neon03` | `c8_war_beacon_signal_tower` | `pack_c8_warfront_and_calamity_setpieces` | `src/content/packs/./buildings_civic/warfront_and_calamity_setpieces` | REWORK: portal_obstructed(at=[0, 0, 2.4375],clearM=0)
- `neon04` | `c8_war_refugee_relief_shelter` | `pack_c8_warfront_and_calamity_setpieces` | `src/content/packs/./buildings_civic/warfront_and_calamity_setpieces` | REWORK: portal_obstructed(at=[-0.0625, 0, 2.0625],clearM=0)

### Wave `P2R07` (4 items, max 4 parallel seats)
- `neon01` | `c9_fpt_expedition_supply_vault` | `pack_c9_grand_freeport_landmarks` | `src/content/packs/./buildings_civic/grand_freeport_landmarks` | REWORK: portal_obstructed(at=[-0.0625, 0, 3.09375],clearM=0)
- `neon02` | `c9_fpt_seafront_grand_tavern` | `pack_c9_grand_freeport_landmarks` | `src/content/packs/./buildings_civic/grand_freeport_landmarks` | REWORK: portal_obstructed(at=[-1.64063, 0, 3.28125],clearM=0)
- `neon03` | `c1_civic_astral_orrery_alchemical_spire` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: hub_vertex_budget_bloat(v=350908)
- `neon04` | `c1_civic_ironthorn_bastion_magistrate_ward` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: hub_vertex_budget_bloat(v=392236)

### Wave `P2R08` (4 items, max 4 parallel seats)
- `neon01` | `c1_civic_morningstar_stepped_vault_auction_hall` | `pack_c1_buildings_civic_landmarks` | `src/content/packs/./buildings_civic` | REWORK: hub_vertex_budget_bloat(v=390272)
- `neon02` | `c1_lab_enclave_sporelight_myconid_wharf` | `pack_c1_labyrinth_structures_enclaves` | `src/content/packs/./labyrinth_structures` | REWORK: hub_vertex_budget_bloat(v=390816)
- `neon03` | `c1_prem_canal_hearth_two_story_tavern` | `pack_c1_premises_leasable_blueprints` | `src/content/packs/./premises` | REWORK: hub_vertex_budget_bloat(v=366668)
- `neon04` | `c1_prem_mistfen_skylight_apothecary_lab` | `pack_c1_premises_leasable_blueprints` | `src/content/packs/./premises` | REWORK: hub_vertex_budget_bloat(v=375596)

### Wave `P2R09` (4 items, max 4 parallel seats)
- `neon01` | `c1_rural_copperanvil_kiln_t_stonehouse` | `pack_c1_buildings_rural_massing` | `src/content/packs/./buildings_rural` | REWORK: hub_vertex_budget_bloat(v=390596)
- `neon02` | `c1_rural_creek_sawmill_lean_to_workshop` | `pack_c1_buildings_rural_massing` | `src/content/packs/./buildings_rural` | REWORK: hub_vertex_budget_bloat(v=356184)
- `neon03` | `c1_rural_crossroad_jettied_waystation_inn` | `pack_c1_buildings_rural_massing` | `src/content/packs/./buildings_rural` | REWORK: hub_vertex_budget_bloat(v=352176)
- `neon04` | `c1_rural_emeraldbough_apiary_curved_lodge` | `pack_c1_buildings_rural_massing` | `src/content/packs/./buildings_rural` | REWORK: hub_vertex_budget_bloat(v=351520)

### Wave `P2R10` (4 items, max 4 parallel seats)
- `neon01` | `c1_rural_ironthorn_larch_snowroof_cabin` | `pack_c1_buildings_rural_massing` | `src/content/packs/./buildings_rural` | REWORK: hub_vertex_budget_bloat(v=361244)
- `neon02` | `c1_rural_orchard_cider_courtyard_homestead` | `pack_c1_buildings_rural_massing` | `src/content/packs/./buildings_rural` | REWORK: hub_vertex_budget_bloat(v=363792)
- `neon03` | `c1_rural_windmill_granary_l_farmstead` | `pack_c1_buildings_rural_massing` | `src/content/packs/./buildings_rural` | REWORK: hub_vertex_budget_bloat(v=382632)
- `neon04` | `c6_guild_lord_council_chamber` | `pack_c6_guild_and_frontier_halls` | `src/content/packs/./buildings_civic/guild_and_frontier_halls` | REWORK: hub_vertex_budget_bloat(v=384156)

### Wave `P2R11` (4 items, max 4 parallel seats)
- `neon01` | `c6_guild_stone_windmill_gristmill` | `pack_c6_guild_and_frontier_halls` | `src/content/packs/./buildings_civic/guild_and_frontier_halls` | REWORK: hub_vertex_budget_bloat(v=371724)
- `neon02` | `c9_blp_baycliff_belvedere_villa` | `pack_c9_world_event_and_estate_blueprints` | `src/content/packs/./settlement_layouts/world_event_and_estate_blueprints` | REWORK: hub_vertex_budget_bloat(v=368168)
- `neon03` | `c9_blp_rebraced_timber_granary` | `pack_c9_world_event_and_estate_blueprints` | `src/content/packs/./settlement_layouts/world_event_and_estate_blueprints` | REWORK: hub_vertex_budget_bloat(v=366544)
- `neon04` | `c9_blp_reopened_hearth_smithy` | `pack_c9_world_event_and_estate_blueprints` | `src/content/packs/./settlement_layouts/world_event_and_estate_blueprints` | REWORK: hub_vertex_budget_bloat(v=357200)

### Wave `P2R12` (4 items, max 4 parallel seats)
- `neon01` | `c9_blp_silk_dyehouse_branch` | `pack_c9_world_event_and_estate_blueprints` | `src/content/packs/./settlement_layouts/world_event_and_estate_blueprints` | REWORK: hub_vertex_budget_bloat(v=381236)
- `neon02` | `c9_cap_dc_knights_concord_keep` | `pack_c9_grand_capital_core_plazas` | `src/content/packs/./buildings_civic/grand_capital_core_plazas` | REWORK: hub_vertex_budget_bloat(v=383236)
- `neon03` | `c9_cap_dc_sun_crown_chancery` | `pack_c9_grand_capital_core_plazas` | `src/content/packs/./buildings_civic/grand_capital_core_plazas` | REWORK: hub_vertex_budget_bloat(v=375484)
- `neon04` | `c9_cap_wb_rootwoven_council_spire` | `pack_c9_grand_capital_core_plazas` | `src/content/packs/./buildings_civic/grand_capital_core_plazas` | REWORK: hub_vertex_budget_bloat(v=342600)

### Wave `P2R13` (3 items, max 4 parallel seats)
- `neon01` | `c9_fpt_airship_mooring_bridge` | `pack_c9_grand_freeport_landmarks` | `src/content/packs/./buildings_civic/grand_freeport_landmarks` | REWORK: hub_vertex_budget_bloat(v=389532)
- `neon02` | `c9_fpt_deepwell_collar_plaza` | `pack_c9_grand_freeport_landmarks` | `src/content/packs/./buildings_civic/grand_freeport_landmarks` | REWORK: hub_vertex_budget_bloat(v=344180)
- `neon03` | `c9_fpt_grand_adventurers_guild` | `pack_c9_grand_freeport_landmarks` | `src/content/packs/./buildings_civic/grand_freeport_landmarks` | REWORK: hub_vertex_budget_bloat(v=371984)


## 3. 自检用 `PLAN` JSON（保存为 `/tmp/s2_plan.json` 供 `check-asset-delivery.mjs --match` 校验）

```json
{"session": "S2_PHASE2", "waves": [{"id": "P2A01", "entries": [{"id": "c10_urb_bamboo_redfruit_stand", "owner": "neon01", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_burlap_grain_pallet", "owner": "neon02", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_clayjar_pickle_counter", "owner": "neon03", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_cloth_bolt_upright_rack", "owner": "neon04", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}]}, {"id": "P2A02", "entries": [{"id": "c10_urb_ironband_street_bin", "owner": "neon01", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_oak_ale_cask_stack", "owner": "neon02", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_rainwater_copper_vat", "owner": "neon03", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_roped_cargo_crate_pile", "owner": "neon04", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}]}, {"id": "P2A03", "entries": [{"id": "c10_urb_salted_fish_drying_rack", "owner": "neon01", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_slanted_veggie_stall", "owner": "neon02", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_stepped_cap_notice_pillar", "owner": "neon03", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_stoneslab_alley_bench", "owner": "neon04", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}]}, {"id": "P2A04", "entries": [{"id": "c10_urb_twowheel_plank_handcart", "owner": "neon01", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_vented_bread_hamper", "owner": "neon02", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c10_urb_wicker_flower_basket", "owner": "neon03", "packId": "pack_c10_urban_streets_lanterns_and_clutter"}, {"id": "c11_mch_hand_crank_butter_churn", "owner": "neon04", "packId": "pack_c11_artisan_workshops_and_machines"}]}, {"id": "P2A05", "entries": [{"id": "c11_mch_tailor_steam_press_board", "owner": "neon01", "packId": "pack_c11_artisan_workshops_and_machines"}, {"id": "qst_white_falcon_dry_hold", "owner": "neon02", "packId": "pack_c12_quest_bespoke_props"}, {"id": "c1_furn_apothecary_herb_drawer_cabinet", "owner": "neon03", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c1_furn_ironwood_riveted_bar_counter", "owner": "neon04", "packId": "pack_c1_furnishings_interior_fixtures"}]}, {"id": "P2A06", "entries": [{"id": "c1_furn_mithril_clasped_camphor_chest", "owner": "neon01", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c1_furn_oak_abacus_shop_counter", "owner": "neon02", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c1_furn_octagonal_oak_ale_cask_rack", "owner": "neon03", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c1_furn_tiered_curio_display_shelf", "owner": "neon04", "packId": "pack_c1_furnishings_interior_fixtures"}]}, {"id": "P2A07", "entries": [{"id": "c1_furn_trestle_feast_dining_table", "owner": "neon01", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c5_furn_apothecary_rafter_herb_drying_frame", "owner": "neon02", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c5_furn_bakery_tiered_pastry_cooling_rack", "owner": "neon03", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c5_furn_entryway_cloak_lantern_boot_bench", "owner": "neon04", "packId": "pack_c1_furnishings_interior_fixtures"}]}, {"id": "P2A08", "entries": [{"id": "c5_furn_guild_abacus_ledger_teller_counter", "owner": "neon01", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c5_furn_heraldic_tapestry_polearm_rack", "owner": "neon02", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c5_furn_kitchen_hanging_copper_pans_hutch", "owner": "neon03", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c5_furn_larder_waxed_cheese_cured_ham_rack", "owner": "neon04", "packId": "pack_c1_furnishings_interior_fixtures"}]}, {"id": "P2A09", "entries": [{"id": "c5_furn_navigator_octagonal_globe_chart_chest", "owner": "neon01", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c5_furn_scholar_bookcase_scattered_scrolls", "owner": "neon02", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c5_furn_tavern_double_cask_tankard_rack", "owner": "neon03", "packId": "pack_c1_furnishings_interior_fixtures"}, {"id": "c3_cw_furn_relic_specimen_glass_vitrine", "owner": "neon04", "packId": "pack_c3_culture_clockwork_relic_expedition"}]}, {"id": "P2A10", "entries": [{"id": "c3_eb_furn_vine_inlaid_silk_display_rack", "owner": "neon01", "packId": "pack_c3_culture_concord_emerald_bough"}, {"id": "c3_ms_furn_royal_seal_oak_high_desk", "owner": "neon02", "packId": "pack_c3_culture_kingdom_morningstar"}, {"id": "c4_as_furn_meteor_sand_clepsydra_stand", "owner": "neon03", "packId": "pack_c4_culture_astral_order_scriptorium_sanctuary"}, {"id": "c4_it_furn_halberd_shield_armory_stand", "owner": "neon04", "packId": "pack_c4_culture_ironthorn_frostpass_garrison"}]}, {"id": "P2A11", "entries": [{"id": "c4_mf_furn_hundred_herb_drawer_cabinet", "owner": "neon01", "packId": "pack_c4_culture_mistfen_spore_alchemists_market"}, {"id": "c8_str_alley_clothesline_rack", "owner": "neon02", "packId": "pack_c8_living_town_streets_and_squares"}, {"id": "c8_str_backalley_crate_pile", "owner": "neon03", "packId": "pack_c8_living_town_streets_and_squares"}, {"id": "c8_str_dawn_veggie_stalls", "owner": "neon04", "packId": "pack_c8_living_town_streets_and_squares"}]}, {"id": "P2A12", "entries": [{"id": "c8_str_firewood_stack_corner", "owner": "neon01", "packId": "pack_c8_living_town_streets_and_squares"}, {"id": "c8_str_pottery_wicker_stall", "owner": "neon02", "packId": "pack_c8_living_town_streets_and_squares"}, {"id": "c8_str_sloped_cellar_hatch", "owner": "neon03", "packId": "pack_c8_living_town_streets_and_squares"}, {"id": "c8_str_used_book_curio_stall", "owner": "neon04", "packId": "pack_c8_living_town_streets_and_squares"}]}, {"id": "P2A13", "entries": [{"id": "c8_fest_autumn_archery_hoop_stall", "owner": "neon01", "packId": "pack_c8_seasonal_festivals_and_fairs"}, {"id": "c8_fest_autumn_new_cask_tapping_bar", "owner": "neon02", "packId": "pack_c8_seasonal_festivals_and_fairs"}, {"id": "c8_fest_autumn_tasting_banquet_table", "owner": "neon03", "packId": "pack_c8_seasonal_festivals_and_fairs"}, {"id": "c8_fest_spring_flower_basket_stall", "owner": "neon04", "packId": "pack_c8_seasonal_festivals_and_fairs"}]}, {"id": "P2A14", "entries": [{"id": "c8_fest_spring_tea_tasting_stall", "owner": "neon01", "packId": "pack_c8_seasonal_festivals_and_fairs"}, {"id": "c8_fest_summer_iced_fruit_stall", "owner": "neon02", "packId": "pack_c8_seasonal_festivals_and_fairs"}, {"id": "c8_fest_summer_mask_bazaar_stall", "owner": "neon03", "packId": "pack_c8_seasonal_festivals_and_fairs"}]}, {"id": "P2R01", "entries": [{"id": "c1_civic_dawn_crown_twin_belfry_sanctuary", "owner": "neon01", "packId": "pack_c1_buildings_civic_landmarks"}, {"id": "c9_fpt_octagonal_auction_hall", "owner": "neon02", "packId": "pack_c9_grand_freeport_landmarks"}, {"id": "c1_civic_emeraldbough_conservatory_herbarium", "owner": "neon03", "packId": "pack_c1_buildings_civic_landmarks"}, {"id": "c1_civic_greyharbor_gantry_drydock_shipyard", "owner": "neon04", "packId": "pack_c1_buildings_civic_landmarks"}]}, {"id": "P2R02", "entries": [{"id": "c5_civ_bridgehead_customs_guardhouse", "owner": "neon01", "packId": "pack_c1_buildings_civic_landmarks"}, {"id": "c5_civ_carillon_astronomic_clocktower", "owner": "neon02", "packId": "pack_c1_buildings_civic_landmarks"}, {"id": "c5_civ_masonry_sewer_sluice_gate_vault", "owner": "neon03", "packId": "pack_c1_buildings_civic_landmarks"}, {"id": "c5_civ_twin_turret_portcullis_gatehouse", "owner": "neon04", "packId": "pack_c1_buildings_civic_landmarks"}]}, {"id": "P2R03", "entries": [{"id": "c5_prem_brass_pendulum_clockmaker_shop", "owner": "neon01", "packId": "pack_c1_premises_leasable_blueprints"}, {"id": "c9_fpt_counterweight_winch_tower", "owner": "neon02", "packId": "pack_c9_grand_freeport_landmarks"}, {"id": "c4_it_bld_timber_hotspring_bath_barracks", "owner": "neon03", "packId": "pack_c4_culture_ironthorn_frostpass_garrison"}, {"id": "c5_prem_antiquarian_vellum_bookshop", "owner": "neon04", "packId": "pack_c1_premises_leasable_blueprints"}]}, {"id": "P2R04", "entries": [{"id": "c5_prem_indigo_loom_silk_dyeworks", "owner": "neon01", "packId": "pack_c1_premises_leasable_blueprints"}, {"id": "c5_prem_sunlit_bay_florist_conservatory", "owner": "neon02", "packId": "pack_c1_premises_leasable_blueprints"}, {"id": "c1_prem_astral_vellum_scriptorium_shop", "owner": "neon03", "packId": "pack_c1_premises_leasable_blueprints"}, {"id": "c6_guild_carpenter_sawmill_yard", "owner": "neon04", "packId": "pack_c6_guild_and_frontier_halls"}]}, {"id": "P2R05", "entries": [{"id": "c6_guild_river_wharf_depot", "owner": "neon01", "packId": "pack_c6_guild_and_frontier_halls"}, {"id": "c6_homeland_demon_ravine_watchpost", "owner": "neon02", "packId": "pack_c6_homeland_spawns_villages"}, {"id": "c6_homeland_dragon_basalt_dwelling", "owner": "neon03", "packId": "pack_c6_homeland_spawns_villages"}, {"id": "c6_homeland_harbor_hawser_waystation", "owner": "neon04", "packId": "pack_c6_homeland_spawns_villages"}]}, {"id": "P2R06", "entries": [{"id": "c7_homeb_lizardfolk_smokefish_bamboo_hut", "owner": "neon01", "packId": "pack_c7_homeland_micro_villages_b"}, {"id": "c7_homeb_ridgeborn_boulder_windbreak_hall", "owner": "neon02", "packId": "pack_c7_homeland_micro_villages_b"}, {"id": "c8_war_beacon_signal_tower", "owner": "neon03", "packId": "pack_c8_warfront_and_calamity_setpieces"}, {"id": "c8_war_refugee_relief_shelter", "owner": "neon04", "packId": "pack_c8_warfront_and_calamity_setpieces"}]}, {"id": "P2R07", "entries": [{"id": "c9_fpt_expedition_supply_vault", "owner": "neon01", "packId": "pack_c9_grand_freeport_landmarks"}, {"id": "c9_fpt_seafront_grand_tavern", "owner": "neon02", "packId": "pack_c9_grand_freeport_landmarks"}, {"id": "c1_civic_astral_orrery_alchemical_spire", "owner": "neon03", "packId": "pack_c1_buildings_civic_landmarks"}, {"id": "c1_civic_ironthorn_bastion_magistrate_ward", "owner": "neon04", "packId": "pack_c1_buildings_civic_landmarks"}]}, {"id": "P2R08", "entries": [{"id": "c1_civic_morningstar_stepped_vault_auction_hall", "owner": "neon01", "packId": "pack_c1_buildings_civic_landmarks"}, {"id": "c1_lab_enclave_sporelight_myconid_wharf", "owner": "neon02", "packId": "pack_c1_labyrinth_structures_enclaves"}, {"id": "c1_prem_canal_hearth_two_story_tavern", "owner": "neon03", "packId": "pack_c1_premises_leasable_blueprints"}, {"id": "c1_prem_mistfen_skylight_apothecary_lab", "owner": "neon04", "packId": "pack_c1_premises_leasable_blueprints"}]}, {"id": "P2R09", "entries": [{"id": "c1_rural_copperanvil_kiln_t_stonehouse", "owner": "neon01", "packId": "pack_c1_buildings_rural_massing"}, {"id": "c1_rural_creek_sawmill_lean_to_workshop", "owner": "neon02", "packId": "pack_c1_buildings_rural_massing"}, {"id": "c1_rural_crossroad_jettied_waystation_inn", "owner": "neon03", "packId": "pack_c1_buildings_rural_massing"}, {"id": "c1_rural_emeraldbough_apiary_curved_lodge", "owner": "neon04", "packId": "pack_c1_buildings_rural_massing"}]}, {"id": "P2R10", "entries": [{"id": "c1_rural_ironthorn_larch_snowroof_cabin", "owner": "neon01", "packId": "pack_c1_buildings_rural_massing"}, {"id": "c1_rural_orchard_cider_courtyard_homestead", "owner": "neon02", "packId": "pack_c1_buildings_rural_massing"}, {"id": "c1_rural_windmill_granary_l_farmstead", "owner": "neon03", "packId": "pack_c1_buildings_rural_massing"}, {"id": "c6_guild_lord_council_chamber", "owner": "neon04", "packId": "pack_c6_guild_and_frontier_halls"}]}, {"id": "P2R11", "entries": [{"id": "c6_guild_stone_windmill_gristmill", "owner": "neon01", "packId": "pack_c6_guild_and_frontier_halls"}, {"id": "c9_blp_baycliff_belvedere_villa", "owner": "neon02", "packId": "pack_c9_world_event_and_estate_blueprints"}, {"id": "c9_blp_rebraced_timber_granary", "owner": "neon03", "packId": "pack_c9_world_event_and_estate_blueprints"}, {"id": "c9_blp_reopened_hearth_smithy", "owner": "neon04", "packId": "pack_c9_world_event_and_estate_blueprints"}]}, {"id": "P2R12", "entries": [{"id": "c9_blp_silk_dyehouse_branch", "owner": "neon01", "packId": "pack_c9_world_event_and_estate_blueprints"}, {"id": "c9_cap_dc_knights_concord_keep", "owner": "neon02", "packId": "pack_c9_grand_capital_core_plazas"}, {"id": "c9_cap_dc_sun_crown_chancery", "owner": "neon03", "packId": "pack_c9_grand_capital_core_plazas"}, {"id": "c9_cap_wb_rootwoven_council_spire", "owner": "neon04", "packId": "pack_c9_grand_capital_core_plazas"}]}, {"id": "P2R13", "entries": [{"id": "c9_fpt_airship_mooring_bridge", "owner": "neon01", "packId": "pack_c9_grand_freeport_landmarks"}, {"id": "c9_fpt_deepwell_collar_plaza", "owner": "neon02", "packId": "pack_c9_grand_freeport_landmarks"}, {"id": "c9_fpt_grand_adventurers_guild", "owner": "neon03", "packId": "pack_c9_grand_freeport_landmarks"}]}]}
```
