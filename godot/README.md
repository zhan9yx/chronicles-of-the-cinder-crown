# Godot 4.7 真物理流体 Vertical Slice Spike (`godot/`)

本目录为基于 **Godot 4.7.2 (Forward+ / Metal & Vulkan / Jolt Physics)** 的真物理流体垂直切片原型：

- **真实 3D MLS-MPM 计算着色器**：`64x64x64` 网格、二次 B-spline 权重、APIC 仿射矩阵 `C`、弱可压缩 Tait 状态方程压强、定点整数 `atomicAdd`（兼容 Metal 与 Vulkan）。
- **屏幕空间流体渲染 (SSFR)**：`FluidCompositorEffect` 驱动 3 个计算着色器（深度/厚度/泡沫溅射 -> 可分离 Narrow-Range 双边滤波 -> 视空间法线重建 + Beer-Lambert 吸收 + Schlick Fresnel 反射 + 背景折射 + 速度/涡度泡沫 + 雾效）。
- **真刚体水车耦合**：`WaterwheelRig` 为 Jolt `RigidBody3D` + `HingeJoint3D` + 8 片真实木叶片 + 齿轮阻力阻尼，由 `mpm_grid_update.glsl` 计算叶片 OBB 碰撞反作用力矩并通过双缓冲异步回读调用 `apply_torque_impulse(...)` 驱动。
- **动态容器与体积守恒**：石槽与木桶初始水量严格为 `0.0`，通过顶部泉眼注入、木桶接水/倒水、石槽溢流口动态演化；若未编译 Rust `seed_gdext`，自动优雅降级为内置 GDScript 容积守恒账本。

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

`godot/seed_gdext.gdextension` 已将 macOS / Linux / Windows 的 debug 与 release 路径映射至 `../rust/target/{debug,release}/`。若暂未执行 `cargo build`，场景仍可直接运行，HUD 会提示当前处于 GDScript 回退账本模式。

## 3. 运行无头回归自检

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

## 4. 启动交互实景

```bash
godot --path godot
```

或在 Godot 编辑器中打开 `godot/project.godot` 并按 `F5` 运行主场景 `res://scenes/spike_main.tscn`。

### 交互快捷键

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
