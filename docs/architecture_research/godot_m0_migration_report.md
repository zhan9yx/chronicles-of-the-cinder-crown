# Godot 4.7 + Rust (gdext) Phase 0 迁移总报告（Session 0）

- 基线仓库：`https://github.com/zhan9yx/chronicles-of-the-cinder-crown.git`
- 基线提交 SHA：`9be5610e20ac4fd4dc69bfbba74590eb731916d0`（`main`）
- 锁定架构：`方案 C+`（Godot 4.7 Forward+ / Jolt Physics 运行时外壳 + Rust `seed_core` / `seed_gdext` 仿真内核 + 现有 JS 离线资产工厂与轻量展馆）
- 仓库修改约束：零改动既有 tracked 文件（`git diff --name-only` 为空）

## 1. 云端沙盒工具链实测可用性

| 工具 | 云端沙盒实测状态 | 说明 |
| --- | --- | --- |
| `node` | `v18.20.4`（可用） | 支持 `node:test` 与 `module.register`（已实测用于 `three-shim-loader.mjs`） |
| `npm` | `9.2.0`（可用） | 未执行网络安装，全部新脚本零外部依赖 |
| `python3` | `3.11.2`（可用） | 用于 Rust / GLSL / GDScript / TSCN 静态语法与契约检查、最终 ZIP 打包 |
| `git` | `2.39.5`（可用） | 校验基线 SHA 与零 tracked 改动 |
| `rustc` / `cargo` | `NOT_FOUND` | 需在宿主本机（`rustc 1.95.0`）执行 `cargo test` 与 `cargo build --release` |
| `godot` | `NOT_FOUND` | 需在宿主本机（M5 Pro / Godot 4.7.2 Metal）执行 `--headless` 自检与交互实机验收 |
| `glslangValidator` | `NOT_FOUND` | 云端已用 Python 做 `#version 450` / `#[compute]` / `layout` / UBO 字节对齐 / 括号配平静态校验，完整 SPIR-V 编译需宿主 Godot 4.7.2 或 `glslangValidator` 验证 |
| `zip` | `NOT_FOUND` | 使用 Python 3.11 标准库 `zipfile` 生成标准 ZIP 归档 |

## 2. 波次 M0-1：引擎无关离线资产导出器与 3 件 Spike 资产实测指标

新建核心模块：`scripts/export/lib/{math-shim,three-shim-loader,semantic-materials,voxel-pack-format,glb-writer}.mjs`、`scripts/export/export-assets.mjs`、`docs/architecture_research/semantic_material_table.json`、`tests/export-neutral-assets.test.js`。

- `three` 垫片扫描结果（`node scripts/export/export-assets.mjs --check-three-shim`）：`shimActive: true`，扫描 `src/content/packs/**` 共 2,629 个文件，检出 `128` 个纯数学类导入（已由 `math-shim.mjs` 拦截）、`15` 个 `THREE.*` 命名空间文件（如实记录清单，不静默吞错）、`0` 个未分类导入。
- 语义材质表：`docs/architecture_research/semantic_material_table.json`（`schemaVersion: 1`），定义 `unknown_solid`（`id = 1`）等 29 种规范语义材质与 49 条别名映射；未识别材质返回 `unknown_solid` 并带 `unknown: true` 诊断。
- 二进制原始体素格式 `.cvox` v1：40 字节 little-endian 头、6 字节调色板项（RGB + flags + `semanticMaterialId`）、8 字节 RLE 载荷、标准 IEEE CRC32 校验，突破 256 维限制，与 Rust `rust/seed_core/src/cvox.rs` 逐字节对齐。

### 3 件真实 Spike 资产导出实测（`godot/assets/spike/`）

| 资产 ID | 所属包 | 导出 LOD | 实体素数 | LOD0 / 导出顶点数 | 骨骼 / 挂点 | 剥离假水体素 | 流体容器与 3D BFS 水密性 | 文件大小 (`.glb` / `.cvox` / `.meta.json`) |
| --- | --- | --- | ---: | ---: | --- | ---: | --- | --- |
| `c9_blp_fountain_atrium_courtyard` | `pack_c9_world_event_and_estate_blueprints` | LOD1（LOD0 为 7,595,220 B > 5 MB，自动降级） | 1,412,459 | 181,184 / 87,592 | 0 / 0 | 0 | 3 个水池容器，均 `initialVolumeLiters: 0`，全部 `watertight: true`（`firstLeakVoxel: null`） | 3,677,040 B / 1,537,458 B / 6,009 B |
| `cfam_wolf_grey_pack` | `pack_fauna_creature_families_core` | LOD0 | 28,576 | 63,548 / 63,548 | 23 / 3 | 0 | 无 | 2,498,120 B / 100,404 B / 9,510 B |
| `c4_ca_furn_basalt_quenching_oil_trough` | `pack_c4_culture_copperanvil_deepforge_railworks` | LOD0 | 128,678 | 19,896 / 19,896 | 0 / 0 | 0 | 1 个 `oil` 容器（67,710 空腔体素），`initialVolumeLiters: 0`，`watertight: true`（`firstLeakVoxel: null`） | 779,020 B / 152,730 B / 2,306 B |

## 3. 波次 M0-2：纯逻辑黄金轨迹录制器（Golden Trace Oracle）

新建：`scripts/export/record-golden-traces.mjs`、`rust/seed_core/fixtures/golden/*.json`（6 份）、`tests/golden-trace-recorder.test.js`。两次独立无头运行产出 SHA-256 100% 字节一致。

| Fixture 文件 | 模块 | 状态 | 用例数 | SHA-256 | 备注 |
| --- | --- | --- | ---: | --- | --- |
| `resident_protocol.json` | `resident_protocol` | `recorded` | 13 | `18896b083c17c9589dd105c0bdb7ca05f9dcfab935709dfa8d95f732b7db5c81` | `readResidentIntent` / `readResidentPage` 正向与拒绝边界 |
| `launch_policy.json` | `launch_policy` | `skipped` | 0 | `7c42761967c910e93fc78e11b4a9b21d7f2ec8f33875feab6ca6a24f32476629` | 如实跳过：`WorldLaunchPolicy.js` 经依赖链间接导入 `src/systems/TablewareAndDiningPlating3D.js` 中的 `three`，无 `node_modules` 环境下按规如实标记 `skipped` |
| `resident_stream.json` | `resident_stream` | `recorded` | 6 | `6a682ee923f55fcfacb67418feffd4507e0ae699d2782a282d146281d5233076` | 发布、增量分页、丢页断档、剪枝后重连快照、墓碑防复活、篡改拒收 |
| `warfront_boundary.json` | `warfront_boundary` | `recorded` | 7 | `fbba9d9eb80463f445324559df5a5bc4ec83347803ac51b2c0adf06ace816581` | 区域端口校验、公开操作零 `passportId`、`RegionDeltaStore.readContinuity` 正向与失配拒收 |
| `detail_regression.json` | `detail_regression` | `recorded` | 6 | `c9eb0de4eafe908bd082cbe41a4018790ae484c861a349a0f899759f623f6af0` | `compareDetail` `0.0625 -> 0.1` 拦截与细化放行 |
| `fluid_container_ref.json` | `fluid_container_ref` | `recorded` | 4 | `24d3d2050680542f4a8c277eae0380d6f7aa80f4dba0c4455c53e323da04debd` | 提桶接水/倒槽/溢流、排空、蒸发、冻结融化，质量守恒误差均为 `0` |

## 4. 波次 M0-3：Rust `seed_core` + `seed_gdext` 工作区

新建 15 个文件位于 `rust/`（独立于 `src-tauri/`）：
- `seed_core`（纯 Rust 零 Godot 依赖）：`material.rs`、`cvox.rs`、`voxel_field.rs`（稀疏 `16x16x16` Brick + 3D 贪心盒体碰撞 + 3D BFS 水密性 + 占据/SDF 导出）、`fluid_container.rs`（`f64` 权威容积守恒账本）、`hydro.rs`（`HydroRotor` 转矩与机械功率 + `HydroGate` 闸门调制）、`chemistry.rs`（规则驱动火/水/冰/电状态传播）、`golden_replay.rs`（黄金轨迹重放框架）及 `tests/core_physics_test.rs`。
- `seed_gdext`（Godot 4 绑定层）：`SeedWorldNode` 与 `SeedFluidLedgerNode`。`Cargo.toml` 暂写 `godot = { version = "0.2", features = ["api-4-4"] }`，本机编译前需按 Godot 4.7.2 运行 `cargo update -p godot` 核对 `api-4-6` / `api-4-7` 兼容特征。
- 静态审查：非测试代码零 `unwrap()` / `expect()`，`seed_core` 零 `unsafe`，TOML 解析与括号配对 100% 通过。

## 5. 波次 M0-4：Godot 4.7 真物理 Vertical Slice Spike

新建 18 个文件位于 `godot/`（外加 `godot/assets/spike/` 9 个导出文件）：
- 工程与扩展：`godot/project.godot`（Godot 4.7 Forward+、Jolt Physics、macOS Metal）与 `godot/seed_gdext.gdextension`。
- 4 个 MLS-MPM 计算着色器（`mpm_clear_grid.glsl`、`mpm_p2g.glsl`、`mpm_grid_update.glsl`、`mpm_g2p.glsl`）：二次 B-spline 权重、APIC 仿射矩阵 `C`、Tait 状态方程压强、定点整数 `atomicAdd`、动态木桶 SDF 碰撞、8 片水车叶片 OBB 碰撞并 `atomicAdd` 累加反作用力矩。
- 3 个 SSFR 着色器（`fluid_depth_splat.glsl`、`fluid_bilateral_blur.glsl`、`fluid_composite.glsl`）：深度/厚度/泡沫溅射 -> 可分离 Narrow-Range 双边滤波 -> 视空间法线重建 + Beer-Lambert 厚度吸收 + Fresnel 反射 + 背景折射 + 立体泡沫合成。
- GDScript 与场景：`fluid_compositor_effect.gd`、`fluid_mpm_controller.gd`（含 `gdext` 未编译时的内置容积守恒账本优雅降级）、`bucket_controller.gd`、`waterwheel_rig.gd`（Jolt `RigidBody3D` + `HingeJoint3D` + 8 叶片 + 齿轮阻力，零空转公式）、`spike_camera.gd`、`spike_main.gd`、`spike_main.tscn`、`headless_spike_check.gd`、`godot/README.md`。

## 6. 波次 M0-5：跨引擎禁增 `three` 门禁

- `docs/architecture_research/pack_three_allowlist.json`：锁定基线 `9be5610e20ac4fd4dc69bfbba74590eb731916d0` 精确 `143` 个文件（`128` 个 `math_only` + `15` 个 `namespace_or_geometry`）。
- `scripts/engineering/check-no-new-pack-three.mjs`：`--self-check` 8/8 通过；仓库实扫 `2,629` 个文件，新增违规 `0`，失效条目 `0`。
- `tests/export-no-new-three.test.js`：4/4 通过。

## 7. 云端已验证项 vs 需宿主本机验证项

### 已在云端实测通过
1. `node --test tests/export-neutral-assets.test.js`（7/7 通过）
2. `node --test tests/golden-trace-recorder.test.js`（4/4 通过）
3. `node --test tests/export-no-new-three.test.js`（4/4 通过）
4. `node scripts/engineering/check-no-new-pack-three.mjs --self-check`（8/8 通过）与 `--json`（`violationCount: 0`）
5. `node scripts/export/export-assets.mjs --spike --out godot/assets/spike`（3 件真实资产实建与导出）
6. `node scripts/export/export-assets.mjs --check-three-shim`（`128 + 15 = 143` 精确匹配）
7. 全量新建文件字符卫生、零 tracked 文件改动、反假水/反空转静态检查、AST/括号/TOML/JSON 静态校验

### 需宿主本机（M5 Pro / Godot 4.7.2 / rustc 1.95.0）执行验收
1. Rust 工作区编译与测试：
   - `cd rust && cargo test -p seed_core`
   - 核对 `rust/seed_gdext/Cargo.toml` 中 `godot` crate 针对 Godot 4.7.2 的最新兼容版本/feature（如需则 `cargo update -p godot`），随后执行 `cargo build --workspace --release`
2. GLSL 450 着色器编译验证：
   - 使用 Godot 4.7.2 加载项目（或 `glslangValidator -V -S comp godot/shaders/*.glsl`）确认 7 个计算着色器零 SPIR-V 编译错误
3. Godot 4.7.2 无头与实机验收：
   - `godot --headless --path godot --script res://tests/headless_spike_check.gd`（断言打印 `SPIKE_HEADLESS_PASS`）
   - `godot --path godot` 启动交互场景，实测 M5 Pro Metal 帧率、瀑布侧面体积厚度（SSFR）、`Q/E/R` 提桶接水倒水、`G` 开关水闸水车启停与转速响应、`F` 水球冲倒 Jolt 木箱、`V` 体积雾开关及 3 件导入 `.glb` 资产渲染

## 8. 发现的仓库锁外问题（严格未越锁修改）

1. `src/app/WorldLaunchPolicy.js` 在纯逻辑导入链中间接引用了 `src/systems/TablewareAndDiningPlating3D.js`，后者静态导入 `three`，导致在无 `node_modules` 环境下无法脱离 `three` 垫片独立加载。已如实在 `rust/seed_core/fixtures/golden/launch_policy.json` 中标记 `status: "skipped"`，未改动既有源文件。
2. `c9_blp_fountain_atrium_courtyard` 的 LOD0 `.glb` 导出体积为 `7,595,220 B`（超过 5 MB 阈值），导出器已按约定为 `godot/assets/spike/` 自动降级为 LOD1（`3,677,040 B`）并在 `.meta.json` 标注 `exportedLod: 1`。
