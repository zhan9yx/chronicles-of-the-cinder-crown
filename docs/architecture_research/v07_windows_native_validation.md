# v0.7 Windows 原生桌面验证

以 `76fee76` 为基线，加上下列 Windows 本地修复。High 档 Quick Play 启动后记录到约 64 秒窗口响应，原生巡游以退出码 `0` 写出 4 张 1280×720 截图。巡游各机位实测约 **1.13–1.17 FPS**，H1 在等待 180 帧后超时出图，原生性能和画面发布门禁仍待验收。

## 原生巡游

Windows 显示服务器，Godot `4.7.2.stable.official.ed1daf0bf`，Vulkan `1.3.280` Forward+，NVIDIA GeForce RTX 4060 Laptop GPU，High 档。巡游 `v07` 使用世界种子 `20261221`、`hero_sundown`（晴天 16:30）和[原有基准机位](../../godot/data/visual_tour_v07.json)。回执标记 `godot_native_forward_plus`，四张均通过绘制完成后校验，巡游结束后恢复场景状态。

| 机位 | FPS | 帧间隔中位数 | 帧间隔 P95 | 流送等待 |
| --- | ---: | ---: | ---: | --- |
| [H1](../screenshots/windows-native-v07/H1.png) | 1.127 | 602.371 ms | 1816.540 ms | 180 帧，超时 |
| [H2](../screenshots/windows-native-v07/H2.png) | 1.165 | 583.900 ms | 1720.009 ms | 5 帧，完成 |
| [H3](../screenshots/windows-native-v07/H3.png) | 1.166 | 578.158 ms | 1736.677 ms | 116 帧，完成 |
| [Market](../screenshots/windows-native-v07/Market.png) | 1.148 | 588.772 ms | 1724.573 ms | 155 帧，完成 |

FPS 按各机位回执的 12 帧历史样本计算，即 `1000 ÷ 平均帧间隔（ms）`。这些数据适用于该巡游样本。Quick Play 的 64 秒只记录窗口响应，期间日志仍出现一次 `combat.execute_skill` 返回 `unavailable` 的攻击命令警告。

![H1 Windows 原生巡游截图](../screenshots/windows-native-v07/H1.png)
![H2 Windows 原生巡游截图](../screenshots/windows-native-v07/H2.png)
![H3 Windows 原生巡游截图](../screenshots/windows-native-v07/H3.png)
![Market Windows 原生巡游截图](../screenshots/windows-native-v07/Market.png)

四张 PNG 保留原始字节，SHA-256 与各自截图回执相符。

| 文件 | 字节数 | SHA-256 |
| --- | ---: | --- |
| `H1.png` | 1,113,380 | `1c336d7c3e609192b4fefe26b585095b8a974a7015eec05066d71ba0fce30b3d` |
| `H2.png` | 845,738 | `159a72653ba5de302538ba3b540cc40fe587c93f454a487db530feb994778022` |
| `H3.png` | 907,787 | `0d94b54c394704f1c5317ce457710d22de8e280c77b9658ca6d4cdc08c1b3319` |
| `Market.png` | 780,880 | `e30abe134c540ce35f95459d49de7954ab63a6db66a7c197a32516466f5b2033` |

## Windows 问题与改动

- `seed_world` 烘焙了 316 项。Three.js 加载器为引擎 shader 模块提供真实的 Three.js 导出。材质导出在没有捕获到网格时读取服装构建句柄暴露的 `VoxelCraftGrid`。首次导入出现 `c10_frm_castiron_lever_pump_well` 的 `.ctex` 和 `.scn` 导入缓存问题，移出五个失效的派生文件并重新导入后退出码为 `0`。
- 地平线大气审计将未设置的 shader 布尔覆盖值按默认 `false` 处理。原生 aerial compositor 通过 compute pass 复制屏幕颜色，再执行大气合成，避免直接对场景颜色附件调用纹理复制。
- 初次 Vulkan 巡游报分配失败和 `Out of memory`，同期 Quick Play 采样的系统剩余提交余量一度只有约 29 MiB。资产加载器将原始 GLB 字节缓存限制为 64 MiB，后续巡游成功完成。最终巡游采样峰值仍约为 5.61 GiB 进程私有内存，系统剩余提交余量最低约 351 MiB。
- Vulkan 使用默认线程模式完成验证。启用独立渲染线程触发 godot-rust 跨线程绑定 panic。D3D12 实验在写出有效巡游回执前中止，进程退出码为 `-1073740791`。本轮原生截图和帧率结果均来自默认线程模式的 Vulkan。

## 复现与回归范围

工具链为 Windows x64、Godot `4.7.2`、Rust/Cargo `1.94.1-x86_64-pc-windows-gnu`、godot-rust `0.5.6`（API `4.7`）、Node `20.19.4`、npm `10.8.2`、Three.js `0.170.0`。本地 release 构建对 `seed_core` 使用 `opt-level=0`、`codegen-units=32`，巡游帧率对应这一构建配置。

在仓库根目录运行 PowerShell。若 Godot 4.7.2 控制台版可执行文件未加入 `PATH`，将 `$godot` 设为其完整路径。

```powershell
$godot = 'godot'
npm ci
rustup toolchain install 1.94.1-x86_64-pc-windows-gnu --profile minimal
cargo +1.94.1-x86_64-pc-windows-gnu build --manifest-path rust/Cargo.toml --release -p seed_gdext --locked -j 1 --config 'profile.release.package.seed_core.opt-level=0' --config 'profile.release.package.seed_core.codegen-units=32'
New-Item -ItemType Directory -Force rust/target/debug | Out-Null
Copy-Item rust/target/release/seed_gdext.dll rust/target/debug/seed_gdext.dll -Force
node scripts/export/bake-catalog.mjs --bundle seed_world --out godot/assets/catalog
& $godot --headless --path godot --import --quit
& $godot --headless --path godot --script res://tests/live_desktop_playable_e2e.gd
& $godot --path godot --rendering-method forward_plus --rendering-driver vulkan --render-thread safe -- --quick-play --quality=High
```

Quick Play 从水磨坊区域进入，默认第一人称（72° FOV）。`V` 切换第一/第三人称，`Shift+V` 循环相机预设。巡游单独启动并把四个基准机位输出到指定目录。

```powershell
$tourOut = Join-Path (Get-Location).Path 'artifacts/windows-native-v07-rerun'
& $godot --path godot --rendering-method forward_plus --rendering-driver vulkan --render-thread safe -- --visual-tour=v07 --visual-tour-cameras=H1,H2,H3,Market --quality=High "--visual-tour-out=$tourOut" --visual-tour-quit
```

| 验证 | 结果 |
| --- | --- |
| Godot 无头导入 | 退出码 `0` |
| `live_desktop_playable_e2e.gd` | 266 项通过，孤立节点增量 `0`、资产回退 `0`。测试报告的运行时 `catalog=588` 与烘焙清单的 316 项分别计数。此轮端到端通过发生在后续原生渲染和缓存修复前。 |
| `headless_v06_aerial.gd` | 712 项通过 |
| `headless_v03_hydrator_pbr.gd` | 87 项通过 |

本轮仍待解决 High 档的秒级帧间隔、H1 的流送等待超时，以及 Windows 上偏低的系统提交余量。巡游回执保留 `native_gpu_performance_pending` 和 `native_visual_pending` 两项发布门禁。
