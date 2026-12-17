# Session 0 — Phase 1（M1）：Godot 4.7 + Rust (gdext) *The Seed* 核心世界模型与可玩垂直切片派工单

> 仅在 **`Gemini Neon`**（带终端与完整仓库克隆的编程沙盒）执行。严禁在 `Hydrogen` 或纯文本会话执行。
> 请在**当前单回合内一次性推进全部 6 个波次（M1-0 至 M1-5）**，**不要**每波停下来询问“是否继续”或“是否修复”。遇到可自动修复的问题直接原地修复并复验；全部完成后统一打包为 **1 个整合 ZIP**（仅展示 **1 张可点击下载卡片**）。

---

## 0. 同步基线与 M0 宿主实机验收反馈

1. **先同步仓库**：
   - 仓库：`https://github.com/zhan9yx/chronicles-of-the-cinder-crown.git`
   - 基线提交 SHA：`2e846ab1bcd066e41c79bf5fa11d552bdb4d6d75`（`main`）
   - 先执行 `git fetch origin && git checkout -B s0-m1 2e846ab1bcd066e41c79bf5fa11d552bdb4d6d75`（严禁 `git push`）。
2. **M0 在宿主（Apple M5 Pro / 15C / 24 GB / `rustc 1.95.0` / `godot 4.7.2.stable.official` Metal 4.0）的真实验收结果**：
   - **已 100% 通过**：
     - `rust/seed_core` 零报错编译，`cargo test -p seed_core` **9/9 PASS**（0.04s）。
     - `rust/seed_gdext` 已由宿主升级至 **`godot = { version = "0.5", features = ["api-4-7"] }`**（`0.5.6`，`rust/Cargo.lock` 已提交），零报错零警告编译出 `libseed_gdext.dylib` 并在 Godot 4.7.2 以 `safeguards strict` 成功加载。
     - **全部 7 个 GLSL 450 计算/SSFR 着色器**（`mpm_*.glsl`、`fluid_*.glsl`）在 **Metal 4.0 - Forward+** 零着色器编译错误通过。
     - 3 件 `.glb` Spike 资产均已通过 `godot --headless --import` 并生成 `.import` / `.uid`。
     - `godot --headless --path godot --script res://tests/headless_spike_check.gd` 输出 **`SPIKE_HEADLESS_PASS`**。
     - 宿主已补录 `rust/seed_core/fixtures/golden/launch_policy.json`（`status: "recorded"`, 3 cases），6/6 黄金轨迹全部 `recorded`，Node 导出与门禁测试 **15/15 PASS**，`check-no-new-pack-three.mjs` 违规 **0**。
     - 宿主已顺手修复的 3 处 M0 小问题（不要回退）：
       1. `rust/seed_core/src/hydro.rs`：`step_from_flow` 改为半隐式线性化阻尼（解决满开闸二次阻力显式欧拉发散为 `NaN`）。
       2. `rust/seed_core/tests/core_physics_test.rs`：`0.1_f32` 立方体积容差放宽至 `1e-4`；L 形贪心盒体改为断言 `<= 3` 且总覆盖体素精确 `== 10`。
       3. `godot/tests/headless_spike_check.gd`：由 `_initialize()` 改为首帧 `_process()` 触发（确保 `WaterwheelRig._ready()` 先执行）。
   - **仍待你在 `M1-0` 优先修复的 2 处 Metal 4.0 实机问题**：
     1. **`godot/scripts/fluid_compositor_effect.gd:285`**：Godot 4.7 Metal 4.0 下 `render_scene_buffers.get_color_layer(view)` 返回的 `color_image` **不带 `TEXTURE_USAGE_CAN_COPY_FROM_BIT`**，调用 `_rd.texture_copy(color_image, _color_copy_tex, ...)` 每帧报错：`Source texture requires the RenderingDevice.TEXTURE_USAGE_CAN_COPY_FROM_BIT to be set to be retrieved.`。
        - **修法**：改为 1 个极简 GLSL compute shader（如 `godot/shaders/fluid_color_copy.glsl`）通过 `sampler2D` / `image2D`（`texelFetch` 或 `imageLoad` -> `imageStore`）将 `color_image` 拷入 `_color_copy_tex`，彻底移除 `_rd.texture_copy`。
     2. **退出时 RID 泄漏与 `_cleanup_render_resources` 空实例报错**：
        - `SCRIPT ERROR: Attempt to call function '_cleanup_render_resources' in base 'null instance' on a null instance.`（退出阶段 `CompositorEffect` 触发 `NOTIFICATION_PREDELETE` 时脚本实例已在销毁序列中）。
        - 退出时泄漏：`3 Compute / 2 UniformSet / 3 StorageBuffer / 1 UBO / 3 Shader / 2 Sampler / 4 Texture` RIDs 及 `2 uniform set cache instance(s) still in use`。
        - **修法**：在 `FluidCompositorEffect` 与 `FluidMPMController` 提供显式幂等 `cleanup()`，在 `spike_main.gd` 的 `_exit_tree()`（树卸载前、渲染线程尚未 teardown 前）先解绑 `CompositorEffect`、通过 `RenderingServer.call_on_render_thread(...)`（或同步 flush 后）释放全部 GPU RID，再置空引用；`_notification(NOTIFICATION_PREDELETE)` 仅作无报错兜底（避免在脚本 teardown 阶段再调方法）。同时核对 `UniformSetCacheRD` 生命周期，确保退出 0 报错、0 泄漏。
3. **本回合云端记忆与铁律**：
   - 请立即将以下规则写入本会话的本地 memory：**「每次交付整合 ZIP 前，必须先运行全部可用自动化测试与静态检查（含 Python 对 Rust/GLSL/GDScript/TSCN 语法、括号、UBO 字节对齐、反漂移、零 tracked 违规、零空格中点 `空格加中点（`" \u00b7 "`）`、零 emoji、零 `three` 违规的检查），并单独开一轮独立复查 subagent 审查真实 diff 与导出文件（若有离线可渲染产物则出图并识图检查），发现问题严禁向用户提问“是否要修复”，直接原地修复并复验通过后再打包成 1 个整合 ZIP」**。
   - **严禁改动无关既有文件**：
     - 允许修改的既有文件仅限于：`scripts/export/**`、`rust/**`、`godot/**`、`tests/export-*.test.js`、`tests/golden-trace-recorder.test.js`、`docs/architecture_research/semantic_material_table.json`、`docs/architecture_research/pack_three_allowlist.json`（仅当基线新增允许项时，本轮应为 0 新增）。
     - **严禁修改**：`src/**`（所有 JS 逻辑与 `src/content/packs/**` 只读作参考与黄金轨迹神谕）、`package.json`、`AGENTS.md`、`CLAUDE.md`、`docs/voxel_v3/**`（含未追踪草稿）、`.gitignore`。
   - **云端沙盒工具链**：先检测 `node` / `python3` / `rustc` / `cargo` / `godot` / `glslangValidator` 可用性；若无 `cargo` / `godot`，绝不假装运行过，须在报告中如实列出“已实测项 vs 需宿主实测项”，并用严格静态检查把关 Rust（`godot = "0.5"` `api-4-7` 精确 API、非测试代码零 `unwrap()`/`expect()`、`seed_core` 零 `unsafe`）、GLSL 450（`#[compute]`、`#version 450`、std140/std430 对齐、push_constant `<= 128 B`）与 GDScript 4.7（严格类型标注、零 `Variant` 推断歧义、无悬空 `class_name`）。
   - **防审批弹窗与零网络依赖**：严禁执行 `git push`、`kill`/`pkill`、`npm install` 或下载外部网络包；`rust/seed_core` 严禁新增 `Cargo.toml` 外部依赖（仅复用 `serde` / `serde_json` / `thiserror` / `crc32fast`）；`rust/seed_gdext` 保持 `godot = { version = "0.5", features = ["api-4-7"] }` 不降级。复杂脚本写成独立短 `.mjs`/`.py` 文件执行，不要写超长内联 heredoc。
   - **ZIP 体积控制**：`godot/assets/m1_samples/` 仅打包 **10–15 件**精挑代表样板（总计 `<= 15 MB`），切勿把几百 MB 全库导出二进制塞进 ZIP；全库批量导出由宿主用你的 CLI 脚本在本地执行。

---

## 1. 先读关键参考文档（开工前必读，只读不改）

1. `docs/architecture_research/godot_m0_migration_report.md`（M0 现状）
2. `docs/architecture_research/10_opus55_physics_fluid_vfx_review.md`（物理/流体/粒子/服饰 11 项根因审计）
3. `docs/architecture_research/11_opus55_tech_stack_evaluation.md`（方案 C+ 锁定架构与分工）
4. `docs/architecture_research/04_monster_evolution_and_rank_role_research.md`、`05_subclass_system_research.md`、`06_emergent_creature_actions_research.md`（进化、级别×角色、副职业、49 族涌现动作矩阵）
5. `docs/architecture_research/09_megacity_design_and_pipeline_research.md`（4 环 HLOD 与宏大主城方案）
6. `docs/voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md`（唯一统一资产标准，含 2026-12-18 新增：默认逐体素 1 格采样、粗块肌理软上限 ~25%、严禁预设静态水体）

---

## 2. 一次性全队列（6 波次，请内部并行派生 subagent 执行）

> **并行原则**：同一波次内各席位 `writePaths` 全局互斥；每波完成后在本地执行断言与交叉检查，再进入下一波。

### Wave `M1-0` — M0 Metal 4.0 实机热修与流体可见性加固（1 席）
- **写路径**：`godot/shaders/fluid_color_copy.glsl`（新建）、`godot/shaders/fluid_composite.glsl`、`godot/scripts/fluid_compositor_effect.gd`、`godot/scripts/fluid_mpm_controller.gd`、`godot/scripts/spike_main.gd`
- **任务**：
  1. 用 `fluid_color_copy.glsl` 替换 `fluid_compositor_effect.gd:285` 的 `_rd.texture_copy`，消除 Metal 4.0 `TEXTURE_USAGE_CAN_COPY_FROM_BIT` 报错（同时核实 `color_image` 在 Godot 4.7 `CompositorEffect` 下的 `usage_bits`：使用 `UNIFORM_TYPE_IMAGE` `rgba16f` `imageLoad` -> `imageStore` 到 `_color_copy_tex`，并检查 `_color_copy_tex` 与 `color_image` 尺寸/格式一致）。
  2. 为 `FluidCompositorEffect` 与 `FluidMPMController` 增加显式幂等 `cleanup()`，在 `spike_main.gd::_exit_tree()` 中于渲染线程销毁前有序释放全部 RID 并从 `Compositor.compositor_effects` 摘除；消除 `NOTIFICATION_PREDELETE` 空实例报错与退出 RID / `UniformSetCacheRD` 泄漏。
  3. 核查 `fluid_mpm_controller.gd` 粒子初始化、瀑布泉眼发射、`buffer_get_data_async` 回调签名（Godot 4.7 `RenderingDevice.buffer_get_data_async(buffer, callback, offset_bytes, size_bytes)` 中 `callback(data: PackedByteArray)`），确保在 Metal 4.0 下真实发射流体粒子并驱动水车转动、木桶接水/倒水、石槽溢流。
  4. 为 `spike_main.gd` 增加可选无头/命令行截图钩子 `--snapshot-dir <path>`（用于宿主 M5 Pro 实机抓拍俯瞰/瀑布侧面/水车/石槽 4 张 PNG，默认关闭不影响交互）。

### Wave `M1-1` — 纯几何贪心 + `FILTER_NEAREST` 面色图集导出器（根治 34 万顶点上限）（2 席并行）

- **背景**：旧 Three.js 管线因把 17 级 `paint()` 与 4 角 AO 烘焙进顶点色，导致相邻体素色差 1 bit 就拆断贪心网格，单栋 `0.0625m` 建筑动辄 40–80 万顶点，被迫用 `340k` 硬上限和 `coarsePaint` 降采样。切入 Godot 4.7 后，将「几何拓扑合并」与「表面逐体素颜色/语义材质」彻底解耦。
- **席 1A（离线 JS 导出器升级）** — 写路径：`scripts/export/lib/atlas-greedy-mesher.mjs`（新建）、`scripts/export/lib/png-encoder.mjs`（新建，零依赖纯 Node `zlib.deflateSync` 无损 PNG 编码器）、`scripts/export/lib/glb-writer.mjs`、`scripts/export/export-assets.mjs`、`tests/export-neutral-assets.test.js`、`godot/assets/m1_samples/**`
  1. 实现 **纯几何贪心 + 面色图集（Atlas Greedy Mesher）**：
     - 同一法向平面上，只要相邻暴露面属于**同一渲染桶**（不透明 / 半透明 / 自发光），忽略颜色与语义材质差异直接合并为最大矩形 quad。
     - 为每个合并后的 `w x h` 矩形分配图集 rect（使用简单确定性 Skyline/MaxRects 打包，支持自动扩图至 2 的幂次上限 `2048x2048`，超限时自动拆第二张 material/atlas，且 **0 纹理渗色**：配合 `FILTER_NEAREST` + 半像素内缩 `0.001` UV 或每 rect `0/1px` 规范边界）。
     - 输出 2 张对齐的逐体素无损 PNG（嵌入 `.glb` `images`/`bufferViews`，`magFilter: 9728` / `minFilter: 9728` `NEAREST`，`wrapS/T: 33071` `CLAMP_TO_EDGE`）：
       - `albedo_ao.png`（RGBA8：`RGB` = 原始 1 格 `0.0625m` 精确体素色，`A` = 逐体素烘焙 AO 或 `255`）
       - `mat_id.png`（RGBA8：`R` = `semanticMaterialId` `0..255`，`G` = roughness 量化，`B` = metallic 量化，`A` = emission 强度量化）
     - 导出器支持 `--mesh-mode atlas|vertex`（默认 `atlas`），并自动导出 3 档 LOD（`LOD0 1x`、`LOD1 2x`、`LOD2 4x`）存入独立 `.glb` 节点或 `_lod0/_lod1/_lod2.glb`，在 `.meta.json` 写明 `vertexReductionRatio`（对比原顶点色贪心顶点数）与 `atlasStats`。
     - 保留 `.cvox` v1 原始体素导出；保留静态假水体素自动剥离与 3D BFS 水密报告。
     - 升级批量 CLI：`--batch`（支持 `--ids a,b,c` / `--category building` / `--pack <id>` / `--limit N` / `--resume` 基于 SHA-256 增量缓存 + `manifest.json` 汇总）。
     - 导出 **12 件代表样板**至 `godot/assets/m1_samples/`（总大小严格 `<= 15 MB`；挑选：3 栋已升格 `0.0625m` 建筑含 1 栋大型建筑对比顶点数下降、2 只带骨骼生物、2 件空水容器家具、2 件可交互家具、2 件武器/道具、1 件 `complex_prototypes` 巨构模块）。注意记录每件的 `vertexCountVertexMode -> vertexCountAtlasMode` 实测压缩比（目标 **-60% 至 -85%**）。
  2. 扩充 `tests/export-neutral-assets.test.js`：验证纯几何贪心无漏面/无错法向、棋盘格 16×16 平面从 `1024` 顶点压至 **`4` 顶点** 且每个像素在 PNG 中色彩逐字节还原、`.glb` 头/JSON/BIN 4 字节对齐与 `NEAREST` 采样器字段正确。
- **席 1B（Rust 运行时同源图集构网器）** — 写路径：`rust/seed_core/src/atlas_mesher.rs`（新建）、`rust/seed_core/tests/atlas_mesher_test.rs`（新建）
  1. 在 `seed_core` 中实现 `build_chunk_atlas_mesh(field: &VoxelField, chunk_origin: [i32; 3], chunk_size: i32, lod_step: i32, materials: &SemanticMaterialTable) -> AtlasChunkMesh`：
     - 纯几何贪心合并（按法向 + 渲染桶），零颜色/AO 拆分。
     - 输出 `positions: Vec<[f32; 3]>`、`normals: Vec<[f32; 3]>`、`uvs: Vec<[f32; 2]>`、`indices: Vec<u32>`、`albedo_ao_rgba: Vec<u8>`、`mat_id_rgba: Vec<u8>`、`atlas_width: u32`、`atlas_height: u32`、`exposed_faces: u32`、`merged_quads: u32`。
     - 用于 Godot 运行时实时挖/放体素破坏、建造、以及程序化地形区块重建，保证与离线导出器视觉 100% 同源、零 `coarsePaint` 妥协。
  2. *(注意：`rust/seed_core/src/lib.rs` 的 `pub mod` 导出统一由 Wave `M1-4` 或你在波次末尾主控收口写入，避免并行冲突！)*

### Wave `M1-2` — *The Seed* 核心统一仿真内核 Part 1（`rust/seed_core`，4 席并行，零 Godot 依赖）

> **设计原则**：`seed_core` 是纯确定性、零 `std::time`、零非确定性 `rand`、零 Godot 依赖的通用世界内核；所有随机走 `SeedRng`（SplitMix64/Xoshiro256**），所有时间走 `WorldClock`（整数 `tick: u64` + 固定 `dt_ms`）。

- **席 2A — 时钟、确定性 RNG、实体、通用 `StatusEffect / Buff` 与化学联动**
  - 写路径：`rust/seed_core/src/clock.rs`、`rust/seed_core/src/rng.rs`、`rust/seed_core/src/entity.rs`、`rust/seed_core/src/status.rs`、`rust/seed_core/src/event_bus.rs`、`rust/seed_core/tests/status_and_clock_test.rs`
  - 能力：
    - `WorldClock`（tick、昼夜归一化 `day_phase01`、日数、季节、环境基准温度）。
    - `SeedRng`（可克隆、可序列化、确定性子流派生 `fork(domain_tag, salt)`）。
    - `EntityId(u64)`、`TargetRef`（`Entity | ItemInstance | FoodServing | VoxelCell([i32;3]) | Region(String)`）——**任意实体、物品、食物、地块都能挂带时钟的 Buff/Debuff**。
    - `StatusRegistry` + `StatusStore`：数据驱动状态定义（ID、堆叠策略 `Refresh | Stack | ReplaceStronger | Independent`、属性修正表 `StatMod`、周期效果 `TickEffect`、温度偏移 `ambient_temp_delta_c`、视觉/粒子提示 `VfxCue`、免疫/相克标签、到期自动移除、按 `target` 查询）。
    - **示例内置规则**（供后续扩展参考，绝非硬编码死列表）：`wet`（灭火、增电伤、降表面 roughness）、`burning`（持续火伤、升温、引燃相邻可燃语义材质）、`chilled`/`frozen`（减速/定身、结冰、遇火融化转 `wet`）、`shocked`（在 `wet`/金属间传导）、`warm_meal`（食用热菜后驱寒并带蒸汽 cue）。
    - 提供 `bridge_status_to_chemistry(...)` 与既有 `chemistry.rs` 及 `fluid_container.rs` 互通。
    - 支持 `DiningReceiptLog`（修复 JS `DiningSessionCoordinator` 既有 P1 缺陷：回执 `receipts_by_command_id` 与 `receipts_by_serving_id` 完整随快照持久化，冷重载后重放同一 `command_id` 绝不重复扣菜，且校验 `payload_digest` 与 `source` 冲突）。
    - `WorldEventBus`（有序事件队列，供因果追踪、任务触发、音频/VFX 消费）。
- **席 2B — 原子交互端口、容器租赁、因果追踪与跨区差量**
  - 写路径：`rust/seed_core/src/atomic.rs`、`rust/seed_core/src/causal_trace.rs`、`rust/seed_core/src/world_delta.rs`、`rust/seed_core/tests/atomic_and_delta_test.rs`
  - 能力：
    - `AtomicPortKind`（覆盖现有 `AtomicSpec.js` 的 20 类交互端口）与 `AtomicWorld`：宿主端口注册、便携物品 `ItemInstance`（含自身 `StatusEffect` 与耐久/重量）、开合门/窗/抽屉/柜门/箱盖（统一操作方向）、壁炉添柴点火、座椅就坐、放置/取出物品、容积/类型校验。
    - `PortLeaseTable`：玩家/NPC 占用端口租约（带 `lease_id`、`holder_id`、`expires_tick`）、冲突拒绝、掉线一键 `release_by_holder`。
    - `CausalTrace`：结构化决策因果链记录（`tick`、`actor_id`、`system`、`intent`、`score_breakdown`、`reason_tags`、`outcome`），环形缓冲 + 可导出 JSON 供回放对比。
    - `RegionDeltaStore`：对齐 M0 黄金轨迹 `warfront_boundary.json` 与 `resident_stream.json`；严格 `read_continuity` 锚点校验；**硬性拒绝公开操作/entityId 中出现 `passportId` / 私密凭证字段**（修复 JS `ApexMonsterEcologyService` / `HundredFloorDeepwellService` 既有 P1 泄漏）。支持 `create_savepoint()` / `rollback_to_savepoint()`（无损 LIFO 回滚）。
- **席 2C — 生物正交体系（级别 × 角色 × 副标签）、进化 DAG（含命名权）与副职业目录**
  - 写路径：`rust/seed_core/src/taxonomy.rs`、`rust/seed_core/src/evolution.rs`、`rust/seed_core/src/profession.rs`、`rust/seed_core/src/species_registry.rs`、`rust/seed_core/tests/taxonomy_and_evolution_test.rs`
  - 能力：
    - `SpeciesRegistry::from_json_str(...)`：直接加载现有 `src/content/world_registry/species.json`（70 族，含 `boarfolk`、`dragonkin`、`antfolk`、`goatman`、`vampire`、`werewolf`、`dryad`、`treant`）。
    - `Rank`（`Minion | Common | Elite | Boss | Custom(String)`）、`CombatRole`（`None | Warrior | Mage | Tank | Assassin | Healer | Ranger | Custom(String)`）、`SubTag`（可叠加副标签集合，如 `Strategist` / `Commander` / 任意字符串）；杂兵强制 `CombatRole::None`；完全数据驱动与可拓展。
    - `EvolutionGraph`：DAG 校验（启动期拒收环）、多条件边（等级/击杀/环境/持有物品/高阶魔物**命名权**）；`NamingAuthority` 权限门控 trait/hook（并非所有玩家都具备命名权，默认拒绝未授权者）；`EvolutionTransaction` 支持 LIFO 原子回滚（与临时形态投影 `TemporaryForm`）。
    - `ProfessionCatalog` & `ProfessionRoster`：参考《记录的地平线》与 `05_` 调研；主职业 + 多个可切换/可兼修副职业、可重放熟练度进度、配方/技能解锁查询、居民与雇员副职业查询、跨存档护照高水位合并（严禁回退 `passports[0]`）。
- **席 2D — 性格/习性、智力分层 NPC/野怪 AI、49 族涌现动作词典与居民协议**
  - 写路径：`rust/seed_core/src/personality.rs`、`rust/seed_core/src/ecology_ai.rs`、`rust/seed_core/src/combat_tactics.rs`、`rust/seed_core/src/action_vocab.rs`、`rust/seed_core/src/resident_protocol.rs`、`rust/seed_core/tests/ai_and_resident_test.rs`
  - 能力：
    - `PersonalityProfile`（数值化 `0.0..=1.0`：`aggression`, `curiosity`, `sociability`, `courage`, `greed`, `loyalty`, `intelligence`）+ `HabitFlags`（群居、夜行、昼行、觅食、捕食、拾荒、水栖、穴居、领地、畏火）。
    - `AffinityStore`：按 `(owner_id, target_id)` 双向好感/仇恨/记忆，**支持无损 `savepoint`/`rollback`**（修复 JS `HiddenAffinityAndNpcLifeAI` 既有 P1 缺陷）。
    - `EcologyPlanner`：非战斗涌现效用 AI（觅食、饮水、抢食、围火、烤火、晒太阳、巡逻、同伴打招呼/吵架、理毛/甩水、嗅探掉落物、搬运、惊逃、吹号/嚎叫传警、躲雨、内战/合作、按昼夜作息），输出 `EcologyDecision` + 写入 `CausalTrace`。
    - `TacticsPlanner`：按 `intelligence` 档位（`Instinct | Low | Medium | High | Mastermind`）与 `Rank × CombatRole × SubTag` 分层（杂兵直冲；高智商懂集火奶妈、包抄、拉扯、保护脆弱单位、利用水/油/火环境陷阱；带 `Commander` 副标签可给附近友军发协同指令）。
    - `ActionVocabulary`：对齐 `06_` 调研与 JS `CreatureVocabulary`（86 键 / 14 通道）/ `ActivityMatrix`（49 族 / 43 原语）；输出结构化 `ActionCue { primitive, channel, intensity, target_pos, loop_mode, variant_seed }`（绝不把所有行为粗暴折叠回 `walk`/`idle`）。
    - `ResidentProtocol` & `ResidentAuthority` & `ResidentStream`：完整对齐 M0 黄金轨迹 `resident_protocol.json` 与 `resident_stream.json`（意图解析、分页、丢页断档、剪枝快照、墓碑防复活、篡改拒收、居民四交互：聊天/交易/招募/开战）；修复 JS `ResidentAuthority` 既有 P1 缺陷（`disconnect`/`sweep_expired`/`mark_companion_dead` 后立即失效 `recruited` 缓存）。

### Wave `M1-3` — *The Seed* 核心统一仿真内核 Part 2（`rust/seed_core`，2 席并行）

- **席 3A — 双模式战斗（实时 + 回合制）与 24 席四队 Raid 引擎**
  - 写路径：`rust/seed_core/src/combat.rs`、`rust/seed_core/src/party.rs`、`rust/seed_core/tests/combat_and_party_test.rs`
  - 能力：
    - `CombatEngine`：同一套属性、技能、冷却、精力/魔力、仇恨、暴击、韧性、伤害计算与元素反应内核，支持 **`CombatMode::Realtime` 与 `CombatMode::TurnBased` 运行时无缝切换**（保留双方 HP/Buff/冷却/位置/仇恨不丢状态）。
    - 武器分型阶段状态机（`Windup -> Active -> Recovery`，支持 `SwordThrust`, `SwordSlash`, `SwordCleave`, `HammerSlam`, `StaffCast`, `BowShot` 及可拓展自定义型）。
    - 提供显式 `end_encounter(reason)` 公共方法（补齐 JS `BG3CombatEngine` 既有缺口）。
    - `RaidRoster` & `ResidentPartyPort`：最多 **24 席（4 队 × 6 人，含 NPC 伙伴）**、席位预留与超时释放、单次结算（幂等防双结算）、断线重连保席。
- **席 3B — 世界种子（`SeedSession` / `WorldGen`）、任务拓扑、经济交易与休眠区**
  - 写路径：`rust/seed_core/src/quest.rs`、`rust/seed_core/src/economy.rs`、`rust/seed_core/src/dormant_region.rs`、`rust/seed_core/src/world_gen.rs`、`rust/seed_core/src/seed_session.rs`、`rust/seed_core/tests/seed_session_test.rs`
  - 能力：
    - `QuestEngine`：四层拓扑（`Quest / Series / Arc / Storyline`）、8 类触发、6 态状态机、时效与超时后果、条件评估与事件消费；支持从现有 `src/content/quest_packs/` JSON 导入示例任务。
    - `EconomyWorld` & `ResidentTradePort`：区域供需价格、商队周期、NPC 个人报价（受 `AffinityStore` 影响）、最后 1 件库存并发竞争保护、按 `command_id` 幂等隔离、严格 **LIFO 原子交易回滚**（无 `savepoint` 时 fail-closed）。
    - `DormantRegion`：离屏区域按经过 tick/日界离线推进（`on_long_rest(0)` 严格零跨日幂等）。
    - `WorldGen`：基于 `world_seed: u64` 的确定性区块地形高度/生物群系/聚落点生成，支持**固定确定性主城保留区**（平缓阶梯平台 + 跨河通道）与**野外随机生成**。
    - `SeedSession`：聚合上述全部 `seed_core` 子系统的唯一总入口（`new_from_seed`、`step(dt_ms)`、`dispatch_command(cmd)`、`snapshot_json()`、`restore_snapshot_json()`、`schema_version` 兼容性校验与 `launch_policy` 门禁）。

### Wave `M1-4` — 黄金轨迹扩录 + `seed_core::lib.rs` 汇总 + `rust/seed_gdext` 原生桥接（2 席并行）

- **席 4A — 扩录 JS 黄金轨迹神谕 & Rust 重放验证**
  - 写路径：`scripts/export/record-golden-traces.mjs`、`rust/seed_core/fixtures/golden/*.json`（新增 6 份，保留 M0 6 份）、`rust/seed_core/src/golden_replay.rs`、`rust/seed_core/tests/golden_replay_test.rs`、`tests/golden-trace-recorder.test.js`
  - 能力：
    - **保留 M0 既有 6 份 fixture**（`launch_policy.json` 已由宿主录制为 `recorded` 3 cases，切勿在无 `node_modules` 时将其覆盖回 `skipped`！）。
    - 新增 **6 份**纯 JS 黄金轨迹（共 12 份，每个模块从仓库真实 `src/` 导入并在无 `three` 依赖下录制；若某模块间接导入 `three` 如实标 `skipped`）：
      1. `evolution_and_roles.json`（正交级别×角色×副标签 + 进化 DAG + 命名权拒绝）
      2. `profession_roster.json`（副职业熟练度 + 居民查询）
      3. `resident_trade_port.json`（个人报价 + 末件竞争 + LIFO 回滚）
      4. `resident_party_port.json`（24 席预留 + 重连保席 + 单次结算）
      5. `status_and_dining.json`（通用 Buff 堆叠/到期 + 餐品温度 + 幂等回执）
      6. `creature_activity_matrix.json`（典型族群活动 -> 涌现动作原语映射）
    - 在 `rust/seed_core/tests/golden_replay_test.rs` 中对全部 `status == "recorded"` 的 fixture 执行逐条 Rust 重放断言（包括 M0 的 `resident_protocol.json`、`resident_stream.json`、`warfront_boundary.json`、`fluid_container_ref.json` 及新增 fixture）。
- **席 4B — `seed_core/src/lib.rs` 导出汇聚 + `rust/seed_gdext` 原生 Godot 4.7 节点**
  - 写路径：`rust/seed_core/src/lib.rs`、`rust/seed_gdext/src/lib.rs`、`rust/seed_gdext/src/runtime_node.rs`、`rust/seed_gdext/src/voxel_chunk_node.rs`、`rust/seed_gdext/src/npc_agent_node.rs`、`rust/seed_gdext/src/combat_node.rs`、`rust/seed_gdext/src/world_gen_node.rs`、`rust/seed_gdext/src/world_node.rs`、`rust/seed_gdext/src/fluid_ledger_node.rs`
  - **严格遵循 `godot = "0.5"`（`api-4-7`）API**（复用 `rust/seed_gdext/src/world_node.rs` 与 `fluid_ledger_node.rs` 已经编译通过的导入与宏写法：`#[derive(GodotClass)]`、`#[class(base=Node3D)]`、`#[godot_api]`、`#[func]`、`#[signal]`、`GString`、`PackedVector3Array`、`PackedVector2Array`、`PackedInt32Array`、`PackedByteArray`、`VarDictionary` / `Dictionary`——注意 `godot 0.5` 中请核对既有 `world_node.rs` 是否用 `Dictionary` 与 `GString` 并保持完全一致，严禁手写不确定存在的类型）。
  - 暴露核心节点：
    - `SeedRuntimeNode`：持有 `SeedSession`，提供 `init_world(seed: i64)`、`step_ms(dt_ms: i32)`、`dispatch_json(cmd_json: GString) -> GString`、`get_clock_dict()`、`apply_status(...)`、`query_statuses(...)`、`save_snapshot() -> GString`、`load_snapshot(...) -> bool`。
    - `SeedVoxelChunkNode`：持有 `VoxelField` + `SemanticMaterialTable`，提供 `load_cvox(path)`、`set_voxel(x,y,z,mat_id,color_hex)`、`carve_sphere(cx,cy,cz,r)`（实时破坏！）、`build_atlas_mesh_dict(lod_step)`（返回 `positions`/`normals`/`uvs`/`indices`/`albedo_rgba`/`mat_rgba`/`atlas_w`/`atlas_h` 供 GDScript 一行创建 `ArrayMesh` + `ImageTexture`）、`get_greedy_colliders() -> PackedFloat32Array`、`check_watertight(...) -> Dictionary`。
    - `SeedNpcAgentNode`：桥接 `EcologyPlanner` / `TacticsPlanner` / `ActionVocabulary` / `ResidentProtocol`，返回下一拍 `ActionCue` 字典与四交互结果。
    - `SeedCombatNode`：桥接 `CombatEngine` / `RaidRoster`（`toggle_mode()`、`start_encounter()`、`end_encounter()`、`execute_skill(...)`、`get_state_json()`）。
    - `SeedWorldGenNode`：桥接 `WorldGen`（`generate_chunk_voxels(cx, cz, chunk_size)`、高度/群系查询、主城平台掩码）。

### Wave `M1-5` — Godot 4.7 可玩垂直切片 + 地形植被天象 + 巨城 HLOD / 联机 / 服饰底座（3 席并行）

> **优雅降级要求**：所有 GDScript 对 `Seed*Node` 的引用必须使用 `ClassDB.class_exists("SeedRuntimeNode")` / `ClassDB.instantiate(...)` 动态实例化（**禁止**把未编译时的 GDExtension 类名写成静态类型注解导致 `--headless` parse error），并在 `gdext` 不可用时给出清晰诊断提示；本机 `libseed_gdext.dylib` 存在时自动走 Rust 原生路径。

- **席 5A — 可玩垂直切片主场景 + `voxel_atlas.gdshader` + 1P/3P 控制器 + HUD**
  - 写路径：`godot/shaders/voxel_atlas.gdshader`、`godot/scenes/vertical_slice_main.tscn`、`godot/scripts/vertical_slice_main.gd`、`godot/scripts/player_controller.gd`、`godot/scripts/interaction_ray.gd`、`godot/scripts/hud_controller.gd`、`godot/scripts/chunk_mesh_builder.gd`
  - 能力：
    - `voxel_atlas.gdshader`：`spatial` 着色器，`source_color, filter_nearest, repeat_disable` 采样 `albedo_ao_tex` 与 `filter_nearest` 采样 `mat_id_tex`；保留 100% 锐利 `0.0625m` 逐体素边缘；叠加全局/局部状态效果 uniform（`wetness` 压暗+降粗糙度、`burn_amount` 焦黑+余烬发光、`frost_amount` 霜白+高光），无需为每个体素拆分顶点！
    - `chunk_mesh_builder.gd`：将 `SeedVoxelChunkNode.build_atlas_mesh_dict` 组装为 Godot `ArrayMesh` + `ShaderMaterial` + `StaticBody3D`（多个 `BoxShape3D`）。
    - `vertical_slice_main.tscn`（复用 M0 的真物理水体 `FluidMPMController` / `WaterwheelRig` / `BucketController` 与 `godot/assets/m1_samples/` 样板建筑/生物/容器）：
      - 玩家 `CharacterBody3D`：`WASD` 移动、`Shift` 冲刺、`Space` 跳跃、`V` 切换 **第一人称 / 第三人称**、`E` 射线交互（开合门/箱/椅、与 NPC 对话/交易/招募/开战、接/交 1 条内置示例任务）、`1/2/3` 施法（水球/火球/冰霜，驱动 `StatusEffect` + `ChemistryWorld` + `GPUParticles3D`）、`Q/R` 提桶接水倒水、`Tab` **无缝切换实时 / 回合制战斗**、`F5/F9` 快照存档/读档、`LMB` 攻击/左键体素雕刻开关、`B` 开关实时体素破坏（可挖穿石槽看水密性变化！）。
      - 简洁清晰的中文 HUD：准星交互提示、玩家 HP/精力/Buff 图标栏、当前战斗模式（实时/回合制）与目标信息、任务追踪、NPC 四分支交互菜单、FPS 与 Rust `gdext` 状态。
- **席 5B — 程序化体素地形流送、植被生长/风弯交互、天象/体积雾与 GPU 粒子池**
  - 写路径：`godot/shaders/vegetation_wind.gdshader`、`godot/scripts/terrain_streamer.gd`、`godot/scripts/vegetation_instancer.gd`、`godot/scripts/atmosphere_controller.gd`、`godot/scripts/vfx_pool.gd`
  - 能力：
    - `terrain_streamer.gd`：以玩家为中心按 3 档距离（近 LOD0 / 中 LOD1 / 远 LOD2）异步/分帧加载与卸载 `SeedVoxelChunkNode` 地形区块，支持主城固定阶梯平台与野外随机地形自然过渡。
    - `vegetation_instancer.gd` + `vegetation_wind.gdshader`：基于 `MultiMeshInstance3D` 的植被渲染；支持 3 个生长期缩放与姿态、风场顶点摆动、玩家/生物穿过压弯（传入最多 16 个 `actor_positions` uniform）、支持采收移除实例并回报 `SeedRuntimeNode`。
    - `atmosphere_controller.gd`：订阅 `WorldClock.day_phase01` 与环境温度/天气，驱动 `DirectionalLight3D` 太阳/月亮、`WorldEnvironment` `VolumetricFog`、天空着色器与降雨/降雪切换。
    - `vfx_pool.gd`：统一 `GPUParticles3D` 特效池（水汽、飞沫、雨、雪、火焰、火星、蒸汽、冰晶、受击），支持深度/软粒子与 Jolt 碰撞（替代旧 Three.js 520 粒 CPU 方块）。
- **席 5C — 宏大主城 4 环 HLOD / 巨构拼装器 + ENet 联机骨架 + 服饰穿戴底座 + 无头回归套件**
  - 写路径：`godot/scripts/megacity_hlod.gd`、`godot/scripts/complex_assembler.gd`、`godot/scripts/net_session.gd`、`godot/scripts/wearable_fitter.gd`、`godot/scripts/creature_animator.gd`、`godot/tests/headless_m1_check.gd`、`godot/README.md`、`docs/architecture_research/godot_m1_seed_report.md`
  - 能力：
    - `megacity_hlod.gd`：落实 `09_megacity_design_and_pipeline_research.md` 的 4 环 HLOD（Ring 0 精雕可进 `< 60m`、Ring 1 中距 `60–180m`、Ring 2 远景合并 `180–600m`、Ring 3 天际线代理 `600–2500m`），配合相机 `far = 3500.0` 与 Godot `visibility_range_begin/end`，彻底突破旧 240m 硬剔除。
    - `complex_assembler.gd`：读取 `complex_prototypes` / 模块化 JSON 蓝图（支持 10× 长宽皇宫/大酒店/城墙/角楼/塔楼/闸门重复拼装，每层可按种子微调房型/开窗），基于 `MultiMeshInstance3D` 复用重复模块。
    - `net_session.gd`：`ENetMultiplayerPeer` 宿主权威房间骨架（`host_game(port)`、`join_game(addr, port)`、RPC 命令透传至 `SeedRuntimeNode.dispatch_json`、快照同步与断线重连保席钩子）。
    - `wearable_fitter.gd`：按 `10_opus55_physics_fluid_vfx_review.md` 根因审计实现新版穿戴适配底座——**保留身体内壳不盲目剔除导致透空、校验封闭帽顶/袖口、按体素/部件整体刚体或平滑缩放对齐骨骼挂点并重算法线、严禁 24×24 分桶径向硬推撕裂网格**。
    - `creature_animator.gd`：消费 `SeedNpcAgentNode` 输出的 `ActionCue` 驱动导入 `.glb` 骨骼（`pelvis`/`torso`/`head`/`jaw`/`leg_*`/`tail_*`）的程序化姿态混合，实现基础 + 习性涌现动作占位播放。
    - `godot/tests/headless_m1_check.gd`：首帧 `_process()` 执行无头验收（检查 `vertical_slice_main.tscn` 加载、`voxel_atlas.gdshader` 与 `vegetation_wind.gdshader` 存在、若 `gdext` 已加载则验证 `SeedRuntimeNode` 步进 / Buff 施加与到期 / 交易回滚 / 战斗模式切换 / 存档读档一致 / `SeedVoxelChunkNode` 实时破坏与图集顶点数低于非合并面数），通过后打印 **`M1_HEADLESS_PASS`** 并 `quit(0)`；同时保证既有 `headless_spike_check.gd` 仍输出 **`SPIKE_HEADLESS_PASS`**。

---

## 3. 交付前独立复查与打包规范

1. **全量自检**：
   - 运行全部 Node 测试：`node --test tests/export-neutral-assets.test.js tests/golden-trace-recorder.test.js tests/export-no-new-three.test.js`
   - 运行 `node scripts/engineering/check-no-new-pack-three.mjs --json`（必须 `violationCount: 0`）。
   - 若沙盒有 `cargo` / `godot` / `glslangValidator`，全部实测运行；若无，用 Python 独立脚本严格校验：
     - Rust：全部模块已在 `lib.rs` 注册、非测试代码 0 `unwrap()`/`expect()`、`seed_core` 0 `unsafe`、零 `std::time`、零 `rand` crate、括号/语法/类型匹配、`godot 0.5` API 一致性。
     - GLSL：全部 `godot/shaders/*.glsl` 含 `#[compute]`、`#version 450`、push_constant `<= 128 B`、括号配平；`*.gdshader` 含 `shader_type spatial;`。
     - GDScript：无对 GDExtension 类名的裸静态类型注解（全走 `ClassDB.class_exists` / `ClassDB.instantiate`）、缩进/括号/函数定义一致、无重复 `class_name`。
     - 字符卫生：全部新增/修改文件 0 空格中点 `空格加中点（`" \u00b7 "`）`、0 emoji、0 `src/**` 修改（`git diff --name-only -- src/` 为空）。
   - 若有导出样板或 Python 可生成 PNG（如图集 `albedo_ao.png` / 棋盘格测试图），至少用识图能力抽检确认图集打包无花屏/错位/渗色。
2. **单独开一轮独立复查 subagent**：
   - 专门核查：是否存在空壳桩函数、是否误改 `src/**`、是否覆写了 `launch_policy.json`、是否真把 `atlas_mesher` 的棋盘格 16×16 压到了 4 顶点、Metal 4.0 `fluid_color_copy.glsl` 是否彻底移除了 `texture_copy`、`SeedSession` 快照是否包含 `DiningReceiptLog` 与 `AffinityStore` savepoint。
   - **发现任何问题直接原地修复并复验，严禁向用户提问“是否要修复”**。
3. **写完总报告** `docs/architecture_research/godot_m1_seed_report.md`（附：M1-0~M1-5 清单、12 件样板 `vertex -> atlas` 实测压缩比、12 份黄金轨迹状态、云端已验证项 vs 需宿主 M5 Pro 实测项、遗留问题）。
4. **单轮单卡合并大包**：
   - 在根目录生成 `SESSION0_M1_MANIFEST.json`（含基线 SHA、全部新建/修改文件清单、每波状态与验收结果）。
   - 将本轮全部新增与修改文件合并打成 **1 个 ZIP**：`session0-godot-m1-seed.zip`（总大小控制在 `<= 25 MB`，严禁包含 `rust/target/`、`godot/.godot/`、`.git/`、`node_modules/`）。
   - 仅展示 **1 张可点击下载卡片**，并附上文件数、字节数与 SHA-256。
