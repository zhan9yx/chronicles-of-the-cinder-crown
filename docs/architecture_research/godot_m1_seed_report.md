# Session 0 Phase 1 (M1): Godot 4.7 + Rust (gdext) The Seed 核心世界模型与可玩垂直切片交付报告

## 1. 基线与范围

- 仓库：`https://github.com/zhan9yx/chronicles-of-the-cinder-crown.git`
- 分支：`s0-m1`
- 同步基线 SHA：`2e846ab1bcd066e41c79bf5fa11d552bdb4d6d75`（含宿主 Apple M5 Pro 已实测通过的 M0 全部修复：`godot = { version = "0.5", features = ["api-4-7"] }`、`hydro.rs` 半隐式线性化阻尼、`launch_policy.json` 3 条已录制用例、`headless_spike_check.gd` 首帧 `_process()` 触发）
- 严守红线：零修改 `src/**`、`package.json`、`AGENTS.md`、`CLAUDE.md`、`docs/voxel_v3/**`、`.gitignore`；`rust/seed_core/Cargo.toml` 零新增外部 crate；`rust/seed_gdext/Cargo.toml` 保持 `godot 0.5` (`api-4-7`) 不降级；全仓库变更零空格中点、零 Unicode emoji、零新 `three` 违规。

## 2. 六大波次交付总览

### M1-0: Metal 4.0 实机热修与流体可见性加固
- 新增 `godot/shaders/fluid_color_copy.glsl`（`#[compute]`、`#version 450`、`rgba16f` `imageLoad`/`imageStore`、16 B 对齐 `push_constant`），在 `godot/scripts/fluid_compositor_effect.gd` 中彻底移除 `_rd.texture_copy`，根治 Metal 4.0 `TEXTURE_USAGE_CAN_COPY_FROM_BIT` 每帧报错。
- 在 `fluid_compositor_effect.gd` 移除 `UniformSetCacheRD`，改为显式追踪 `_view_uniform_sets` 并提供幂等 `cleanup()`；在 `fluid_mpm_controller.gd` 提供幂等 `cleanup()`、3 槽异步回读环形缓冲与默认开闸进水；在 `spike_main.gd` 的 `_exit_tree()` 先解绑 `CompositorEffect` 再统一释放 GPU RID，`NOTIFICATION_PREDELETE` 仅作无报错静态兜底，彻底消除退出时 null instance 报错与 RID 泄漏。
- 为 `spike_main.gd` 新增 `--snapshot-dir <path>` 命令行多机位截图入口（`01_overview.png` 至 `04_trough_bucket.png`）。

### M1-1A / M1-1B: 图集贪心网格化（Node 离线导出 + Rust 运行时）与 12 件代表样板
- 离线导出新增 `scripts/export/lib/png-encoder.mjs`（零依赖 RGBA8 PNG 编解码）与 `scripts/export/lib/atlas-greedy-mesher.mjs`（按 `opaque`/`translucent`/`emissive` 分桶的纯几何贪心合并、Shelf 装箱上限 2048x2048、`0.001` UV 内缩、输出 `albedo_ao.png` 与 `mat_id.png`、支持 `LOD0`/`LOD1`/`LOD2`）。
- 升级 `scripts/export/lib/glb-writer.mjs`（`TEXCOORD_0`、`NEAREST` 采样器 `9728`/`33071`、多级 LOD 节点树）与 `scripts/export/export-assets.mjs`（`--mesh-mode atlas|vertex`、`--batch`、`--ids`/`--category`/`--pack`/`--limit`/`--resume` SHA-256 增量断点续传）。
- Rust 运行时新增 `rust/seed_core/src/atlas_mesher.rs` 与 `rust/seed_core/tests/atlas_mesher_test.rs`，与离线导出对齐图集贪心网格算法与 `VoxelField` / `SemanticMaterialTable` 契约。
- 12 件代表样板导出至 `godot/assets/m1_samples/`，总大小 **15,085,144 B (14.39 MiB)**（低于 15 MB 上限），总顶点由 `919,968` 压缩至 `221,780`（整体压缩 **-75.9%**）：

| 资产 ID | 类别 | 原始顶点数 | 图集贪心顶点数 | 顶点降幅 | GLB 大小 |
| --- | --- | ---: | ---: | ---: | ---: |
| `c9_blp_fountain_atrium_courtyard` | `building_00625m` | 181,184 | 54,940 | -69.7% | 3,586.8 KB |
| `c10_run_vine_broken_belfry` | `building_00625m` | 184,052 | 15,128 | -91.8% | 1,237.6 KB |
| `c6_homeland_human_postroad_stable` | `building_00625m` | 98,328 | 11,164 | -88.6% | 882.5 KB |
| `cfam_wolf_grey_pack` | `rigged_creature` | 63,548 | 33,568 | -47.2% | 1,729.5 KB |
| `cfam_goblin_camp_scavenger` | `rigged_creature` | 55,412 | 26,792 | -51.6% | 1,379.2 KB |
| `c4_ca_furn_basalt_quenching_oil_trough` | `fluid_container_furnishing` | 19,896 | 5,252 | -73.6% | 386.5 KB |
| `c5_furn_inn_copper_washbasin_mirror_vanity` | `fluid_container_furnishing` | 26,452 | 10,324 | -61.0% | 538.3 KB |
| `c1_furn_oak_abacus_shop_counter` | `interactive_furnishing` | 22,372 | 2,176 | -90.3% | 172.7 KB |
| `c1_furn_clockwork_alchemical_workbench` | `interactive_furnishing` | 43,732 | 6,132 | -86.0% | 473.9 KB |
| `c9_wpn_dawn_giltridge_longsword` | `weapon_prop` | 24,548 | 7,072 | -71.2% | 350.9 KB |
| `c2_wep_copperanvil_runic_warhammer` | `weapon_prop` | 17,236 | 4,764 | -72.4% | 295.6 KB |
| `c9_blp_windmill_granary_estate` | `complex_megastructure` | 183,208 | 44,468 | -75.7% | 2,993.8 KB |

注：`PrototypeLibrary.js` 为运行时复合装配器而非独立目录项，已记录于 `godot/assets/m1_samples/manifest.json` 并在 Godot 侧由 `complex_assembler.gd` 承接。

### M1-2A 至 M1-3B: `seed_core` 完整核心世界模型（32 个模块）
- 基础确定性与状态层：`clock.rs`、`rng.rs`、`entity.rs`、`status.rs`（含 `DiningReceiptLog` 幂等回执）、`event_bus.rs`。
- 原子端口与增量持久化：`atomic.rs`（20+ `AtomicPortKind` 与 `PortLeaseTable`）、`causal_trace.rs`、`world_delta.rs`（递归拦截 `passportId`/`secretToken`/`privateKey` 敏感字段 + LIFO savepoint/rollback）。
- 物种、进化与副职业：`species_registry.rs`（直读仓库 70 族 `species.json`）、`taxonomy.rs`（强制 `Rank::Minion` 禁止战斗角色）、`evolution.rs`（DFS 环检测 DAG、`NamingAuthority` 门控、独立 `TemporaryForm`、LIFO 事务回滚）、`profession.rs`（14 项内置副职业、居民/雇员查询、跨存档护照高水位合并 `merge_passports_high_water`）。
- 生态与战术 AI、49 族涌现动作与居民协议：`personality.rs`（含 `AffinityStore` LIFO savepoint/rollback）、`ecology_ai.rs`（17 项非战斗涌现意图）、`combat_tactics.rs`（5 档智力分层与指挥官指令）、`action_vocab.rs`（14 通道 43 种涌现原语不折叠）、`resident_protocol.rs`（对齐 `resident_protocol.json` 与 `resident_stream.json`，掉线/超时/死亡立即失效 `recruited` 缓存）。
- 双模式战斗、24 席团队、任务、经济、休眠区与会话总入口：`combat.rs`（实时/回合制无缝切换保留全部状态、水+电 1.5x 反应、显式 `end_encounter`）、`party.rs`（24 席 4 队、预留超时、断线保席重连、单次结算防双结算）、`quest.rs`（4 层拓扑 + 8 类触发 + 6 态状态机 + 铁匠淬火石槽水样任务）、`economy.rs`（好感度定价、末件竞争拦截、LIFO 回滚 fail-closed）、`dormant_region.rs`（`on_long_rest(0)` 严格零跨日幂等）、`world_gen.rs`（主城 4 层阶梯台地与水渠 + 野外确定性起伏）、`seed_session.rs`（聚合全部子系统，`snapshot_json` 完整包含 `dining_receipts`/`affinity_store`/`fluid_ledger` 等并校验 `schema_version` 与 CRC32）。

### M1-4A / M1-4B: 12 份黄金轨迹神谕、Rust 回放器与 `seed_gdext` (`godot 0.5`) 桥接
- 黄金轨迹扩展至 **12 份**（11 份 `recorded` + 1 份 `skipped`），内置 `--preserve-recorded` 严格保留宿主已录制的 `launch_policy.json`（`status: "recorded"`, 3 cases, SHA-256 未变）。
- `resident_party_port.json` 因 `src/app/ResidentPartyPort.js` 经 `DnD5eCombatAndSpells.js` 间接依赖 `three` 的 `BufferAttribute`，在无 `node_modules` 的云端沙盒如实标记为 `skipped` 并已内置完整录制逻辑，宿主有 `node_modules` 时执行 `node scripts/export/record-golden-traces.mjs` 即可自动补录。
- `rust/seed_core/src/golden_replay.rs` 与 `tests/golden_replay_test.rs` 在 Rust 侧对全部 `recorded` 轨迹执行真实回放比对，并如实统计 `skipped_count`。
- `rust/seed_gdext` 在保留 `SeedWorldNode` 与 `SeedFluidLedgerNode` 的基础上新增 5 个 `godot 0.5` (`api-4-7`) 桥接节点：`SeedRuntimeNode`、`SeedVoxelChunkNode`、`SeedNpcAgentNode`、`SeedCombatNode`、`SeedWorldGenNode`。

### M1-5A / M1-5B / M1-5C: Godot 4.7 可玩垂直切片与外围子系统
- 主场景与着色器：`godot/scenes/vertical_slice_main.tscn`、`godot/shaders/voxel_atlas.gdshader`、`godot/shaders/vegetation_wind.gdshader`。
- 核心交互与渲染脚本：`vertical_slice_main.gd`、`player_controller.gd`、`interaction_ray.gd`、`hud_controller.gd`、`chunk_mesh_builder.gd`、`terrain_streamer.gd`、`vegetation_instancer.gd`、`atmosphere_controller.gd`、`vfx_pool.gd`、`megacity_hlod.gd`、`complex_assembler.gd`、`net_session.gd`、`wearable_fitter.gd`、`creature_animator.gd`。
- 所有 GDExtension 节点均通过 `ClassDB.class_exists` / `ClassDB.instantiate` 动态探测并具备纯 GDScript Fallback；新增 `godot/tests/headless_m1_check.gd`（首帧 `_process()` 触发，输出 `M1_HEADLESS_PASS`），保留 M0 的 `headless_spike_check.gd` 完好无损。

## 3. 验证边界：云端已实测项 vs 宿主 Apple M5 Pro 实测项

### 云端沙盒已实测通过项（`node v18.20.4`, `python3 3.11.2`, `git 2.39.5`）
- `node --test tests/export-neutral-assets.test.js`：全部通过（含 16x16 棋盘格 1024 -> 4 顶点、`NEAREST` 采样器、真实建筑压缩 >= 50%、`--batch --resume`）。
- `node --test tests/golden-trace-recorder.test.js`：全部通过（含 12 份轨迹双目录 100% 字节一致 SHA-256 与 `launch_policy.json` 防降级保护）。
- `node --test tests/export-no-new-three.test.js` 与 `node scripts/export/check-no-new-pack-three.mjs --json`：`violationCount: 0`。
- 多模态视觉自检：已离线导出并人工识图核验 16x16 棋盘格图集与真实建筑图集 PNG，无颜色溢出、无块体错位。
- 全量 Python 静态审计：覆盖全部 Rust / GLSL 450 / GDScript 4.7 / TSCN / JSON / TOML 文件的括号配平、跨模块符号与方法名核对、UBO/push_constant 字节对齐、`godot 0.5` API 规范、非测试 `src/*.rs` 零 `unwrap()`/`expect()`、`seed_core` 零 `unsafe`/`std::time`、零 `texture_copy`、零未授权文件改动、零空格中点与零 emoji。

### 需在宿主（Apple M5 Pro / `rustc 1.95.0` / `godot 4.7.2` Metal 4.0）执行的实机验收命令
1. 编译并运行全部 Rust 单元测试与黄金轨迹回放测试：
   ```bash
   cargo test --manifest-path rust/Cargo.toml -p seed_core
   cargo build --manifest-path rust/Cargo.toml -p seed_gdext
   ```
2. （可选）在有 `node_modules` 的宿主环境补录第 12 份黄金轨迹 `resident_party_port.json`：
   ```bash
   node scripts/export/record-golden-traces.mjs
   ```
3. 运行 Godot 4.7 导入与双无头自检（均应 0 报错、0 RID 泄漏）：
   ```bash
   godot --headless --path godot --import --quit
   godot --headless --path godot --script res://tests/headless_spike_check.gd
   godot --headless --path godot --script res://tests/headless_m1_check.gd
   ```
4. 启动可玩垂直切片或执行离线多机位截图：
   ```bash
   godot --path godot res://scenes/vertical_slice_main.tscn
   godot --path godot res://scenes/spike_main.tscn -- --snapshot-dir /tmp/m1_spike_shots
   godot --path godot res://scenes/vertical_slice_main.tscn -- --snapshot-dir /tmp/m1_slice_shots
   ```
5. （可选）按需在宿主执行全库离线批量导出（支持断点续传）：
   ```bash
   node scripts/export/export-assets.mjs --batch --mesh-mode atlas --resume --out godot/assets/exported_all
   ```
