# Phase 2 一次性全队列派工单 — **新开** Session 4（`S4N_PHASE2`）

> **⚠️ 请务必在 `https://gemini.google.com/u/1/app` 新开页面后，先把「对话」切换为「任务」模式（页面出现「下一个任务交给我吧」/「描述任务」输入框，否则没有终端和 Node.js 沙箱！），再确认模式选择器为 `Gemini · Neon` 后发送本提示（旧 Session 4 已停用）！**
> 本队列共 **62 件**真实目录素材（**16 波**）+ **22 个** Skill 19 超大建筑群原型模块（**6 个加餐波次**，做完 62 件再继续）：
> - **`P2C01..P2C16`（62 件）**：`B5` 饮食/宴席/餐具/小物件原子化（Skill 02 + 16）。
> - **`CX01..CX06`（22 个）**：Skill 19 超大建筑群模块化原型（`courtyard_hotel` 11 + `palace_precinct` 11，读取 `docs/voxel_v3/complex_studies.json`）。
> - *(注：植物/植被与 287 件穿戴服饰暂缓派发，等主线 Turn 18 定下最新通用渲染与生成算法后再派。)*

## 0. 执行铁律（必须 100% 遵守）

1. **基线同步（克隆公开仓库）**：请先在沙箱终端执行一次性浅克隆（公开仓库无需登录；确认 `HEAD` 为 **`f69eefe`**，包含 Astra Turn 17 `928e354`、`docs/voxel_v3_skills/20_LOCAL_ASSET_REVIEW.md`、更新后的 `docs/PRODUCTION_WORKFLOW.md` 与 10 份 Skill）：
   ```bash
   GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 GIT_PAGER=cat git clone --depth 1 https://github.com/zhan9yx/chronicles-of-the-cinder-crown.git dod_p2 && cd dod_p2 && git rev-parse --short HEAD
   ```
   （仅当运行 `node` 校验确实提示缺少 `three` 时，才在初始化阶段执行一次 `npm ci --ignore-scripts`；若当前沙箱已有旧目录 `dod` 请勿复用旧目录也勿跑 `git pull`/`git reset --hard`，直接用全新的 `dod_p2`；完成初始化后**全程 100% 纯本地离线推进**。）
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

- **Part A (`P2C01..P2C16`, B5 饮食/餐具/小物 — 打破全库 `0` 便携件！)**：
  - 模块命名：`cul_p2_<short>.js`（放入表格指定包目录）。
  - 当前全库有 127 个原子宿主、280 个可见端口，但 `atomicSpec.item` 便携件为 **`0`**！
  - 对于可被玩家拿取/摆放到桌面/货架/托盘的**单件食物、餐盘、杯壶、酒瓶、糕点、工具、小物**，**必须**导出合法 `atomicSpec` v1 **便携件形态**（注意：`ports` 与 `item` 二选一不可同时存在；`rotation` 必须是 4 元单位四元数；`kind` 只能是 `'display' | 'surface' | 'cargo'`；`tags` 只允许 `^[a-z][a-z0-9_]+$` 且尽量复用全库高频 `accepts` 标签如：`small_prop, plate, bowl, mug, cup, teacup, teapot, tankard, tea_tray, roast_platter, pastry, bottle, lantern, book, curio, herb_bundle, specimen_jar, grain_sack, trade_crate, supply_barrel, wax_seal, coin_pouch`）：
    ```js
    export const atomicSpec = Object.freeze({
      version: 1,
      item: Object.freeze({
        tags: Object.freeze(['plate', 'small_prop']),
        mounts: Object.freeze([
          Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: Object.freeze([0.24, 0.08, 0.24]) }),
          Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: Object.freeze([0.24, 0.08, 0.24]) }),
        ]),
      }),
    });
    ```
  - 对于大型**宴席桌/置物架/盐耙架**（属于宿主而非单件便携物），改为导出 `atomicSpec` v1 `ports` 形态（含 `storageProfile.kind` 若有储物）。
  - **禁止**把热气/冷雾/火焰烘进体素（由引擎 `ThermalVisual` 驱动）；可用 `serving` / 常规元数据声明分餐与冷热属性，勿发明非法 `atomicSpec` 字段。
- **Part B (`CX01..CX06`, Skill 19 超大建筑群原型，做完 `P2C16` 后推进)**：
  - 严格读取 `docs/voxel_v3_skills/19_COMPLEX_BUILDINGS_AND_PRECINCTS.md` 与 `docs/voxel_v3/complex_studies.json`，严格对齐 `sizeM` 接缝尺寸与 `interfaceId` 端口，写入全新 `src/content/packs/complex_prototypes/<id>.js` + `docs/voxel_v3/cx_evidence/`（不改任何现有 tracked 文件；不混入 `S4N_PHASE2` 的 `--match` manifest，单独写 `cx_delivery_manifest.json`）。
- **合并大包命名**：`session4new-phase2-P2C01-to-<lastWave>.zip`。

## 2. 精确波次清单 — Part A（62 件真实目录 ID）

### Wave `P2C01` (4 items, max 4 parallel seats)
- `neon01` | `c2_dish_feast_greyharbor_seafood_paella_pan` | `pack_c2_culinary_tableware_feasts` | `src/content/packs/./culinary_tableware` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c2_dish_feast_morningstar_truffle_pheasant` | `pack_c2_culinary_tableware_feasts` | `src/content/packs/./culinary_tableware` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c2_dish_feast_steppe_roast_lamb_kumis_tray` | `pack_c2_culinary_tableware_feasts` | `src/content/packs/./culinary_tableware` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c2_dish_ing_deshelled_armor_abalone_tray` | `pack_c2_culinary_tableware_feasts` | `src/content/packs/./culinary_tableware` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C02` (4 items, max 4 parallel seats)
- `neon01` | `c2_dish_platter_roast_cockatrice_herbed_leg` | `pack_c2_culinary_tableware_feasts` | `src/content/packs/./culinary_tableware` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c5_cul_campfire_rack_grilled_trout_skewers` | `pack_c2_culinary_tableware_feasts` | `src/content/packs/./culinary_tableware` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c5_cul_silver_platter_herb_roast_goose` | `pack_c2_culinary_tableware_feasts` | `src/content/packs/./culinary_tableware` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c6_feast_berry_cream_tart` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C03` (4 items, max 4 parallel seats)
- `neon01` | `c6_feast_black_pepper_thick_steak` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c6_feast_braised_meat_platter_bowl` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c6_feast_cast_iron_camp_cauldron` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c6_feast_charcoal_fish_grill_net` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C04` (4 items, max 4 parallel seats)
- `neon01` | `c6_feast_cinnamon_apple_lattice_pie` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c6_feast_crab_roe_baked_rice_crock` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c6_feast_crag_lizard_ragu_pasta` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c6_feast_cream_wild_mushroom_soup` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C05` (4 items, max 4 parallel seats)
- `neon01` | `c6_feast_crispy_roast_goose_leg` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c6_feast_crispy_skin_whole_roast_chicken` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c6_feast_cumin_lamb_chop_skewers` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c6_feast_garlic_roasted_shrimp_tails` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C06` (4 items, max 4 parallel seats)
- `neon01` | `c6_feast_golden_fried_shrimp_basket` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c6_feast_hand_crank_roast_spit` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c6_feast_herbal_simmered_venison` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c6_feast_honey_glazed_boar_ribs` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C07` (4 items, max 4 parallel seats)
- `neon01` | `c6_feast_honey_waffle_grid_cakes` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c6_feast_iced_peach_nectar_pitcher` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c6_feast_long_spout_copper_teapot` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c6_feast_mud_sealed_fruit_wine_jar` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C08` (4 items, max 4 parallel seats)
- `neon01` | `c6_feast_mushroom_cheese_fondue_pot` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c6_feast_oak_malt_ale_keg` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c6_feast_pan_seared_river_trout` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c6_feast_red_braised_wyvern_stew` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C09` (4 items, max 4 parallel seats)
- `neon01` | `c6_feast_salted_cod_fillet_steak` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c6_feast_smoked_salmon_platter` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c6_feast_spiced_mulled_wine_pewter_cup` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c6_feast_spicy_grilled_sand_scorpion` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C10` (4 items, max 4 parallel seats)
- `neon01` | `c6_feast_stew_terracotta_pot` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c6_feast_three_tier_flatbread_rack` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c6_feast_wheat_ear_round_boule` | `pack_c6_camp_feasts_and_tavern_dishes` | `src/content/packs/./culinary_tableware/camp_feasts_and_tavern_dishes` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c10_cst_wooden_saltrake_rack` | `pack_c10_coastal_saltmarsh_and_reefs` | `src/content/packs/./maritime/coastal_saltmarsh_and_reefs` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C11` (4 items, max 4 parallel seats)
- `neon01` | `c10_frm_thatched_beehive_rack` | `pack_c10_farmlands_pastures_and_fences` | `src/content/packs/./buildings_rural/farmlands_pastures_and_fences` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c10_rdw_peddler_awning_pack_stall` | `pack_c10_roads_bridges_and_waystations` | `src/content/packs/./settlement_layouts/roads_bridges_and_waystations` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c11_sty_locked_empty_bank_casket` | `pack_c11_living_world_story_props_and_clues` | `src/content/packs/./quests_factions/living_world_story_props_and_clues` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c11_sty_orphanage_charity_coffer` | `pack_c11_living_world_story_props_and_clues` | `src/content/packs/./quests_factions/living_world_story_props_and_clues` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C12` (4 items, max 4 parallel seats)
- `neon01` | `c11_sty_unclaimed_waystation_trunk` | `pack_c11_living_world_story_props_and_clues` | `src/content/packs/./quests_factions/living_world_story_props_and_clues` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c11_col_gilt_tiered_pastry_stand` | `pack_c11_music_arts_and_collectibles` | `src/content/packs/./relics_artifacts/music_arts_and_collectibles` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c11_snk_harvest_eighttreasure_platter` | `pack_c11_tavern_banquets_and_regional_snacks` | `src/content/packs/./culinary_tableware/tavern_banquets_and_regional_snacks` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c3_sk_dish_brass_tray_whole_roast_lamb` | `pack_c3_culture_steppe_nomad_khanate` | `src/content/packs/./cultures/neutral_steppe_nomad_khanate` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C13` (4 items, max 4 parallel seats)
- `neon01` | `c4_as_dish_osmanthus_crystal_mooncake_tray` | `pack_c4_culture_astral_order_scriptorium_sanctuary` | `src/content/packs/./cultures/astral_order_scriptorium_sanctuary` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c4_gh_dish_sea_salt_lemon_oyster_ice_platter` | `pack_c4_culture_greyharbor_shipyard_admiralty` | `src/content/packs/./cultures/greyharbor_shipyard_admiralty` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c4_it_dish_smoked_arctic_char_slate_platter` | `pack_c4_culture_ironthorn_frostpass_garrison` | `src/content/packs/./cultures/ironthorn_frostpass_garrison` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c4_pi_dish_taro_coconut_pudding_pandanus_tray` | `pack_c4_culture_pelagic_coral_sanctuary_regatta` | `src/content/packs/./cultures/pelagic_coral_sanctuary_regatta` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C14` (4 items, max 4 parallel seats)
- `neon01` | `c4_sk_dish_dried_curd_boortsog_wooden_platter` | `pack_c4_culture_steppe_naadam_caravan_bazaar` | `src/content/packs/./cultures/steppe_naadam_caravan_bazaar` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c6_lab_trap_decoy_chest` | `pack_c6_labyrinth_floors_and_ff_crystals` | `src/content/packs/./labyrinth_structures/labyrinth_floors_and_ff_crystals` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c6_enc_stolen_tax_chest` | `pack_c6_random_encounters_and_copy_audit` | `src/content/packs/./quests_factions/random_encounters_and_copy_audit` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c7_tav_white_porcelain_tea_service` | `pack_c7_tavern_feasts_brewing_crafts` | `src/content/packs/./culinary_tableware/tavern_feasts_brewing_crafts` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C15` (4 items, max 4 parallel seats)
- `neon01` | `c8_chr_realm_chronicle_rack` | `pack_c8_guild_commissions_and_chronicles` | `src/content/packs/./quests_factions/guild_commissions_and_chronicles` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c8_rnch_mineral_salt_lick_rack` | `pack_c8_ranch_livestock_pets_and_coops` | `src/content/packs/./fauna/ranch_livestock_pets_and_coops` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon03` | `c8_fest_spring_pinwheel_prayer_rack` | `pack_c8_seasonal_festivals_and_fairs` | `src/content/packs/./cultures/seasonal_festivals_and_fairs` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon04` | `c8_fest_summer_firework_mortar_rack` | `pack_c8_seasonal_festivals_and_fairs` | `src/content/packs/./cultures/seasonal_festivals_and_fairs` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)

### Wave `P2C16` (2 items, max 4 parallel seats)
- `neon01` | `c9_har_painted_porcelain_rack` | `pack_c9_rare_crops_orchards_and_crafts` | `src/content/packs/./flora/rare_crops_orchards_and_crafts` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)
- `neon02` | `c9_clu_triple_locked_iron_chest` | `pack_c9_rare_encounter_clue_sites` | `src/content/packs/./biomes/rare_encounter_clue_sites` | B5 culinary/prop (Skill 02+16, emit atomicSpec.item v1 if portable or serving/ports if host)


## 3. 加餐波次清单 — Part B（22 个 Skill 19 原型，做完 Part A 再做）

### Bonus Wave `CX01` (4 prototypes)
- `neon01` | `cx_courtyard_hotel_stair` | study=`courtyard_hotel` | module=`stair` | sizeM=`[8, 4, 8]` | interfaceId=`stair` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_stair.js`
- `neon02` | `cx_courtyard_hotel_turn` | study=`courtyard_hotel` | module=`turn` | sizeM=`[8, 4, 8]` | interfaceId=`turn` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_turn.js`
- `neon03` | `cx_courtyard_hotel_lobby` | study=`courtyard_hotel` | module=`lobby` | sizeM=`[8, 4, 8]` | interfaceId=`lobby` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_lobby.js`
- `neon04` | `cx_courtyard_hotel_service` | study=`courtyard_hotel` | module=`service` | sizeM=`[8, 4, 8]` | interfaceId=`service` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_service.js`

### Bonus Wave `CX02` (4 prototypes)
- `neon01` | `cx_courtyard_hotel_gallery` | study=`courtyard_hotel` | module=`gallery` | sizeM=`[8, 4, 8]` | interfaceId=`gallery` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_gallery.js`
- `neon02` | `cx_courtyard_hotel_shop` | study=`courtyard_hotel` | module=`shop` | sizeM=`[8, 4, 8]` | interfaceId=`shop` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_shop.js`
- `neon03` | `cx_courtyard_hotel_crown` | study=`courtyard_hotel` | module=`crown` | sizeM=`[8, 4, 8]` | interfaceId=`crown` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_crown.js`
- `neon04` | `cx_courtyard_hotel_twin` | study=`courtyard_hotel` | module=`twin` | sizeM=`[8, 4, 8]` | interfaceId=`room_bay` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_twin.js`

### Bonus Wave `CX03` (4 prototypes)
- `neon01` | `cx_courtyard_hotel_suite` | study=`courtyard_hotel` | module=`suite` | sizeM=`[8, 4, 8]` | interfaceId=`room_bay` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_suite.js`
- `neon02` | `cx_courtyard_hotel_accessible` | study=`courtyard_hotel` | module=`accessible` | sizeM=`[8, 4, 8]` | interfaceId=`room_bay` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_accessible.js`
- `neon03` | `cx_courtyard_hotel_landing` | study=`courtyard_hotel` | module=`landing` | sizeM=`[8, 4, 8]` | interfaceId=`landing` | output=`src/content/packs/complex_prototypes/cx_courtyard_hotel_landing.js`
- `neon04` | `cx_palace_precinct_corner` | study=`palace_precinct` | module=`corner` | sizeM=`[8, 4, 8]` | interfaceId=`corner` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_corner.js`

### Bonus Wave `CX04` (4 prototypes)
- `neon01` | `cx_palace_precinct_gate` | study=`palace_precinct` | module=`gate` | sizeM=`[8, 4, 8]` | interfaceId=`gate` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_gate.js`
- `neon02` | `cx_palace_precinct_hall` | study=`palace_precinct` | module=`hall` | sizeM=`[8, 4, 8]` | interfaceId=`hall` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_hall.js`
- `neon03` | `cx_palace_precinct_court` | study=`palace_precinct` | module=`court` | sizeM=`[8, 4, 8]` | interfaceId=`court` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_court.js`
- `neon04` | `cx_palace_precinct_spire` | study=`palace_precinct` | module=`spire` | sizeM=`[8, 4, 8]` | interfaceId=`spire` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_spire.js`

### Bonus Wave `CX05` (4 prototypes)
- `neon01` | `cx_palace_precinct_stair` | study=`palace_precinct` | module=`stair` | sizeM=`[8, 4, 8]` | interfaceId=`stair` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_stair.js`
- `neon02` | `cx_palace_precinct_arcade` | study=`palace_precinct` | module=`arcade` | sizeM=`[8, 4, 8]` | interfaceId=`arcade` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_arcade.js`
- `neon03` | `cx_palace_precinct_roof` | study=`palace_precinct` | module=`roof` | sizeM=`[8, 4, 8]` | interfaceId=`roof` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_roof.js`
- `neon04` | `cx_palace_precinct_sanctum` | study=`palace_precinct` | module=`sanctum` | sizeM=`[8, 4, 8]` | interfaceId=`sanctum` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_sanctum.js`

### Bonus Wave `CX06` (2 prototypes)
- `neon01` | `cx_palace_precinct_wall` | study=`palace_precinct` | module=`wall` | sizeM=`[8, 4, 4]` | interfaceId=`wall` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_wall.js`
- `neon02` | `cx_palace_precinct_gatehouse` | study=`palace_precinct` | module=`gatehouse` | sizeM=`[8, 4, 8]` | interfaceId=`gatehouse` | output=`src/content/packs/complex_prototypes/cx_palace_precinct_gatehouse.js`


## 4. 自检用 `PLAN` JSON（Part A 62 件，保存为 `/tmp/s4n_plan.json`）

```json
{"session": "S4N_PHASE2", "waves": [{"id": "P2C01", "entries": [{"id": "c2_dish_feast_greyharbor_seafood_paella_pan", "owner": "neon01", "packId": "pack_c2_culinary_tableware_feasts"}, {"id": "c2_dish_feast_morningstar_truffle_pheasant", "owner": "neon02", "packId": "pack_c2_culinary_tableware_feasts"}, {"id": "c2_dish_feast_steppe_roast_lamb_kumis_tray", "owner": "neon03", "packId": "pack_c2_culinary_tableware_feasts"}, {"id": "c2_dish_ing_deshelled_armor_abalone_tray", "owner": "neon04", "packId": "pack_c2_culinary_tableware_feasts"}]}, {"id": "P2C02", "entries": [{"id": "c2_dish_platter_roast_cockatrice_herbed_leg", "owner": "neon01", "packId": "pack_c2_culinary_tableware_feasts"}, {"id": "c5_cul_campfire_rack_grilled_trout_skewers", "owner": "neon02", "packId": "pack_c2_culinary_tableware_feasts"}, {"id": "c5_cul_silver_platter_herb_roast_goose", "owner": "neon03", "packId": "pack_c2_culinary_tableware_feasts"}, {"id": "c6_feast_berry_cream_tart", "owner": "neon04", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}]}, {"id": "P2C03", "entries": [{"id": "c6_feast_black_pepper_thick_steak", "owner": "neon01", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_braised_meat_platter_bowl", "owner": "neon02", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_cast_iron_camp_cauldron", "owner": "neon03", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_charcoal_fish_grill_net", "owner": "neon04", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}]}, {"id": "P2C04", "entries": [{"id": "c6_feast_cinnamon_apple_lattice_pie", "owner": "neon01", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_crab_roe_baked_rice_crock", "owner": "neon02", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_crag_lizard_ragu_pasta", "owner": "neon03", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_cream_wild_mushroom_soup", "owner": "neon04", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}]}, {"id": "P2C05", "entries": [{"id": "c6_feast_crispy_roast_goose_leg", "owner": "neon01", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_crispy_skin_whole_roast_chicken", "owner": "neon02", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_cumin_lamb_chop_skewers", "owner": "neon03", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_garlic_roasted_shrimp_tails", "owner": "neon04", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}]}, {"id": "P2C06", "entries": [{"id": "c6_feast_golden_fried_shrimp_basket", "owner": "neon01", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_hand_crank_roast_spit", "owner": "neon02", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_herbal_simmered_venison", "owner": "neon03", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_honey_glazed_boar_ribs", "owner": "neon04", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}]}, {"id": "P2C07", "entries": [{"id": "c6_feast_honey_waffle_grid_cakes", "owner": "neon01", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_iced_peach_nectar_pitcher", "owner": "neon02", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_long_spout_copper_teapot", "owner": "neon03", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_mud_sealed_fruit_wine_jar", "owner": "neon04", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}]}, {"id": "P2C08", "entries": [{"id": "c6_feast_mushroom_cheese_fondue_pot", "owner": "neon01", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_oak_malt_ale_keg", "owner": "neon02", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_pan_seared_river_trout", "owner": "neon03", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_red_braised_wyvern_stew", "owner": "neon04", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}]}, {"id": "P2C09", "entries": [{"id": "c6_feast_salted_cod_fillet_steak", "owner": "neon01", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_smoked_salmon_platter", "owner": "neon02", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_spiced_mulled_wine_pewter_cup", "owner": "neon03", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_spicy_grilled_sand_scorpion", "owner": "neon04", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}]}, {"id": "P2C10", "entries": [{"id": "c6_feast_stew_terracotta_pot", "owner": "neon01", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_three_tier_flatbread_rack", "owner": "neon02", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c6_feast_wheat_ear_round_boule", "owner": "neon03", "packId": "pack_c6_camp_feasts_and_tavern_dishes"}, {"id": "c10_cst_wooden_saltrake_rack", "owner": "neon04", "packId": "pack_c10_coastal_saltmarsh_and_reefs"}]}, {"id": "P2C11", "entries": [{"id": "c10_frm_thatched_beehive_rack", "owner": "neon01", "packId": "pack_c10_farmlands_pastures_and_fences"}, {"id": "c10_rdw_peddler_awning_pack_stall", "owner": "neon02", "packId": "pack_c10_roads_bridges_and_waystations"}, {"id": "c11_sty_locked_empty_bank_casket", "owner": "neon03", "packId": "pack_c11_living_world_story_props_and_clues"}, {"id": "c11_sty_orphanage_charity_coffer", "owner": "neon04", "packId": "pack_c11_living_world_story_props_and_clues"}]}, {"id": "P2C12", "entries": [{"id": "c11_sty_unclaimed_waystation_trunk", "owner": "neon01", "packId": "pack_c11_living_world_story_props_and_clues"}, {"id": "c11_col_gilt_tiered_pastry_stand", "owner": "neon02", "packId": "pack_c11_music_arts_and_collectibles"}, {"id": "c11_snk_harvest_eighttreasure_platter", "owner": "neon03", "packId": "pack_c11_tavern_banquets_and_regional_snacks"}, {"id": "c3_sk_dish_brass_tray_whole_roast_lamb", "owner": "neon04", "packId": "pack_c3_culture_steppe_nomad_khanate"}]}, {"id": "P2C13", "entries": [{"id": "c4_as_dish_osmanthus_crystal_mooncake_tray", "owner": "neon01", "packId": "pack_c4_culture_astral_order_scriptorium_sanctuary"}, {"id": "c4_gh_dish_sea_salt_lemon_oyster_ice_platter", "owner": "neon02", "packId": "pack_c4_culture_greyharbor_shipyard_admiralty"}, {"id": "c4_it_dish_smoked_arctic_char_slate_platter", "owner": "neon03", "packId": "pack_c4_culture_ironthorn_frostpass_garrison"}, {"id": "c4_pi_dish_taro_coconut_pudding_pandanus_tray", "owner": "neon04", "packId": "pack_c4_culture_pelagic_coral_sanctuary_regatta"}]}, {"id": "P2C14", "entries": [{"id": "c4_sk_dish_dried_curd_boortsog_wooden_platter", "owner": "neon01", "packId": "pack_c4_culture_steppe_naadam_caravan_bazaar"}, {"id": "c6_lab_trap_decoy_chest", "owner": "neon02", "packId": "pack_c6_labyrinth_floors_and_ff_crystals"}, {"id": "c6_enc_stolen_tax_chest", "owner": "neon03", "packId": "pack_c6_random_encounters_and_copy_audit"}, {"id": "c7_tav_white_porcelain_tea_service", "owner": "neon04", "packId": "pack_c7_tavern_feasts_brewing_crafts"}]}, {"id": "P2C15", "entries": [{"id": "c8_chr_realm_chronicle_rack", "owner": "neon01", "packId": "pack_c8_guild_commissions_and_chronicles"}, {"id": "c8_rnch_mineral_salt_lick_rack", "owner": "neon02", "packId": "pack_c8_ranch_livestock_pets_and_coops"}, {"id": "c8_fest_spring_pinwheel_prayer_rack", "owner": "neon03", "packId": "pack_c8_seasonal_festivals_and_fairs"}, {"id": "c8_fest_summer_firework_mortar_rack", "owner": "neon04", "packId": "pack_c8_seasonal_festivals_and_fairs"}]}, {"id": "P2C16", "entries": [{"id": "c9_har_painted_porcelain_rack", "owner": "neon01", "packId": "pack_c9_rare_crops_orchards_and_crafts"}, {"id": "c9_clu_triple_locked_iron_chest", "owner": "neon02", "packId": "pack_c9_rare_encounter_clue_sites"}]}]}
```
