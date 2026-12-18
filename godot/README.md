# Godot 4.7 真物理流体与 M1 垂直切片 (`godot/`)

本目录包含基于 **Godot 4.7.2 (Forward+ / Metal & Vulkan / Jolt Physics)** 的 M0 真物理流体 Spike 与 M1 垂直切片原型：

- **真实 3D MLS-MPM 计算着色器**：`64x64x64` 网格、二次 B-spline 权重、APIC 仿射矩阵 `C`、弱可压缩 Tait 状态方程压强、定点整数 `atomicAdd`（兼容 Metal 与 Vulkan）。
- **屏幕空间流体渲染 (SSFR)**：`FluidCompositorEffect` 驱动计算着色器（背景颜色拷贝 -> 深度/厚度/泡沫溅射 -> 可分离 Narrow-Range 双边滤波 -> 视空间法线重建 + Beer-Lambert 吸收 + Schlick Fresnel 反射 + 背景折射 + 速度/涡度泡沫 + 雾效）。
- **真刚体水车耦合**：`WaterwheelRig` 为 Jolt `RigidBody3D` + `HingeJoint3D` + 8 片真实木叶片 + 齿轮阻力阻尼，由 `mpm_grid_update.glsl` 计算叶片 OBB 碰撞反作用力矩并通过双缓冲异步回读调用 `apply_torque_impulse(...)` 驱动。
- **动态容器与体积守恒**：石槽与木桶初始水量严格为 `0.0`，通过顶部泉眼注入、木桶接水/倒水、石槽溢流口动态演化；若未编译 Rust `seed_gdext`，自动优雅降级为内置 GDScript 容积守恒账本。
- **M1 垂直切片扩展**：新增主城多级 HLOD（`MegacityHlod`）、复合建筑装配器（`ComplexAssembler`）、权威联机会话骨架（`NetSession`）、服饰骨骼挂接与防穿模二级阻尼（`WearableFitter`）、49 族 14 通道程序化生物动画器（`CreatureAnimator`）以及 12 件代表性 Atlas GLB 样板资产。

## 1. 环境准备

1. 安装 **Godot 4.7.2+**（macOS Apple Silicon 默认使用 Forward+ Metal，Linux/Windows 使用 Forward+ Vulkan）。
2. （可选）安装 **Rust 工具链** 以编译 `rust/` 下的 `seed_gdext` 原生扩展。

## 2. 编译 Rust GDExtension（可选）

如果仓库根目录已包含 `rust/` 目录，执行：

```bash
cd rust
cargo build
# 发布版可使用: cargo build --release
```

`godot/seed_gdext.gdextension` 已将 macOS / Linux / Windows 的 debug 与 release 路径映射至 `../rust/target/{debug,release}/`。若暂未执行 `cargo build`，场景仍可直接运行，HUD 会提示当前处于 GDScript 回退模式。

## 3. 运行无头回归自检

### 3.1 M0 流体 Spike 无头自检

在仓库根目录执行：

```bash
godot --headless --path godot --script res://tests/headless_spike_check.gd
```

校验项包括：
- `Jolt Physics` 物理引擎配置。
- `res://scenes/spike_main.tscn` 完整加载与节点检查。
- 木桶与石槽初始水量严格为 `0.0`。
- 接水/倒水/溢流质量守恒误差 `< 1e-6`。
- 水车转矩零自转与单调响应验证。

通过后将输出 `SPIKE_HEADLESS_PASS` 并以退出码 `0` 结束。

### 3.2 M1 垂直切片无头自检

在仓库根目录执行：

```bash
godot --headless --path godot --script res://tests/headless_m1_check.gd
```

校验项包括：
- `res://scenes/vertical_slice_main.tscn` 加载与实例化无脚本错误。
- 动态探测 `SeedRuntimeNode`、`SeedVoxelChunkNode`、`SeedNpcAgentNode`、`SeedCombatNode`、`SeedWorldGenNode`：已加载 `libseed_gdext` 时执行 `init_seed(202604)` -> `step_ms(16)` -> `snapshot_json()` -> `restore_snapshot_json(...)` 往返、战斗模式切换、`sample_height(0, 0)` 与 `resolve_action_cue_json("howl", 7)`；未编译 dylib 时输出 `GDEXT_NOT_LOADED_FALLBACK_OK` 并验证纯 GDScript 回退。
- 验证 `TerrainStreamer`、`AtmosphereController`、`MegacityHlod`、`ComplexAssembler`、`CreatureAnimator`、`WearableFitter`、`NetSession` 可实例化且核心逻辑正常。

通过后将输出 `M1_HEADLESS_PASS` 并以退出码 `0` 结束；任何失败将输出 `M1_HEADLESS_FAIL: <reason>` 并以退出码 `1` 结束。

## 4. 启动交互实景与离线截图

### 4.1 启动 M0 流体 Spike

```bash
godot --path godot
```

或在 Godot 编辑器中打开 `godot/project.godot` 并按 `F5` 运行 `res://scenes/spike_main.tscn`。

### 4.2 启动 M1 垂直切片

```bash
godot --path godot res://scenes/vertical_slice_main.tscn
```

### 4.3 批量离线截图（`--snapshot-dir`）

通过用户参数 `--snapshot-dir` 自动预热场景并按预设机位输出 PNG 截图后自动退出：

```bash
# M1 垂直切片离线截图
godot --path godot res://scenes/vertical_slice_main.tscn -- --snapshot-dir /tmp/m1_snapshots

# M0 流体 Spike 离线截图
godot --path godot res://scenes/spike_main.tscn -- --snapshot-dir /tmp/spike_snapshots
```

### 交互快捷键（M0 Spike）

| 按键 | 功能 |
| :--- | :--- |
| `W / A / S / D` | 自由飞行前后左右移动（`Shift` 加速，`Space / Ctrl` 升降） |
| 鼠标右键拖拽 / 滚轮 | 旋转视角 / 缩放推拉 |
| `1 / 2 / 3 / 4` | 预设机位：俯瞰全景 / 瀑布侧面特写 / 水车特写 / 石槽与木桶 |
| `Q` | 将木桶移至瀑布下接水 |
| `E` | 提桶至石槽上方 / 放回石槽旁 |
| `R` | 倾斜木桶向石槽倒水 / 扶正 |
| `F` | 朝视角方向发射水魔法高压水球，冲倒下游 Jolt 木箱 |
| `G` | 开启 / 关闭 6m 岩壁水闸 |
| `V` | 开启 / 关闭 `VolumetricFog` 与 SSFR 雾效 |

## 5. M1 代表性 12 件样板资产 (`godot/assets/m1_samples/`)

全部 12 件样板均以纯几何 Atlas 模式导出（内置 `LOD0 / LOD1 / LOD2` 三级网格与对应 `.meta.json`，清单见 `godot/assets/m1_samples/manifest.json`，总计约 14.3 MB）：

| 编号 | 资产 ID | 名称 | 分组 | 体素尺度 | 骨骼 / 流体容器 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `c9_blp_fountain_atrium_courtyard` | 喷泉中庭院落 | `building_00625m` | `0.0625m` | 0 / 3 |
| 2 | `c10_run_vine_broken_belfry` | 藤蔓残钟楼 | `building_00625m` | `0.0625m` | 0 / 1 |
| 3 | `c6_homeland_human_postroad_stable` | 驿道马棚 | `building_00625m` | `0.0625m` | 0 / 1 |
| 4 | `cfam_wolf_grey_pack` | 林缘灰狼 | `rigged_creature` | `0.016m` | 23 / 0 |
| 5 | `cfam_goblin_camp_scavenger` | 林墟拾荒哥布林 | `rigged_creature` | `0.014m` | 18 / 0 |
| 6 | `c4_ca_furn_basalt_quenching_oil_trough` | 玄武岩黄铜箍淬火油槽架 | `fluid_container_furnishing` | `0.016m` | 0 / 1 |
| 7 | `c5_furn_inn_copper_washbasin_mirror_vanity` | 旅店客房铜脸盆水壶毛巾架与梳妆镜台 | `fluid_container_furnishing` | `0.015m` | 0 / 1 |
| 8 | `c1_furn_oak_abacus_shop_counter` | 橡木算盘账房掌柜台 | `interactive_furnishing` | `0.016m` | 0 / 0 |
| 9 | `c1_furn_clockwork_alchemical_workbench` | 考工蒸馏器炼金调香台 | `interactive_furnishing` | `0.02m` | 0 / 0 |
| 10 | `c9_wpn_dawn_giltridge_longsword` | 晨辉金脊剑 | `weapon_prop` | `0.0064m` | 0 / 0 |
| 11 | `c2_wep_copperanvil_runic_warhammer` | 铜砧矮人黄铜符文战锤 | `weapon_prop` | `0.008m` | 0 / 0 |
| 12 | `c9_blp_windmill_granary_estate` | 风车粮仓庄院 | `complex_megastructure` | `0.0625m` | 0 / 0 |
