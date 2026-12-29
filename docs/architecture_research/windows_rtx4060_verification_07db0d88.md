# Windows 11 + RTX 4060 (Vulkan 1.3.280 Forward+) 实机性能、崩溃与 GPU 渲染验收报告

- **目标提交（`origin/main`）**: `07db0d889f7efc6a22b8ad52fc23fbb26f5d08ba` (`WP-MEGA-INTEGRATE`)
- **测试平台**: Windows 11 x64 | AMD Ryzen 7 7840H (8C/16T) | 15.56 GB 物理内存（虚拟内存 Commit 上限已扩容至 `31,941 MB`）| **NVIDIA GeForce RTX 4060 Laptop GPU (8 GB VRAM)** | 驱动 `560.94` | Vulkan `1.3.280`
- **引擎与本地构建产物**:
  - Godot: `4.7.2.stable.official.ed1daf0bf`（强制 `--rendering-method forward_plus --rendering-driver vulkan --render-thread safe --audio-driver Dummy`）
  - Rust GDExtension: `cargo +1.94.1-x86_64-pc-windows-gnu build --profile release-lowram -p seed_gdext`（`opt-level=2`, `lto="off"`, `codegen-units=32`，耗时 `641.5s`，0 编译错误，`seed_gdext.dll` 体积 `49,316,864 B` / `47.03 MB`，已同步至 `rust/target/release/` 与 `rust/target/debug/`）
  - 桌面 GLB 资产库: `bake-world-catalog.mjs --all --missing --resume` 完成 61/61 分片，刷新导出 **3,865** 项（目录共 3,877 个 `.glb`，`6,438.08 MB`，`failedCount: 0`）
  - BC7 显存预设工具: `repack-catalog-vram-presets.mjs --apply` + `godot --headless --import --quit` 退出码 `0`，`--check` 报告 **`PASS`**（`albedo_ao=3374`, `compliant=3374`, `lossy_violations=0` —— **但运行时代码存在解析缺陷导致 0% 生效，见 P0-4**）
- **截图与遥测目录**: `docs/screenshots/windows-rtx4060-07db0d88/`（12 张原生 RTX 4060 Forward+ 实拍图 + 1 张 Vulkan `FOG` A/B 隔离实证图 + `summary_metrics.json`）

---

## 一、核心结论（Executive Summary）

**当前 `07db0d88` 在 Windows 11 + RTX 4060 (8 GB) 上完全不可玩，存在 6 项 P0 级阻断问题与 2 项 P1 级问题：**

1. **[P0-1 视觉毁灭级] 7 个着色器中“条件赋值 `FOG`”导致 Windows Vulkan 14%–73% 画面沦为纯黑 `RGB(0,0,0)`（且在 macOS 也悄悄关掉了原生 `WorldEnvironment` 雾）**：已通过 RTX 4060 Vulkan A/B 实测 100% 证实。`voxel_atlas.gdshader`、`seed_distant_relief.gdshader`、`seed_water_surface.gdshader` 等 7 个着色器在 `if (aerial_fog_enabled)` / `if (weather_aerial_strength > 0.001)` 为 `false` 时未写入 `FOG`，NVIDIA Vulkan SPIR-V 未清零该输出寄存器，直接将所有建筑、树木、道具、远山和水体合成成精确 `RGB(0,0,0)`。
2. **[P0-2 严重 CPU 卡顿] 每帧高频调用 `RenderingServer.global_shader_parameter_get()` 触发渲染线程同步停顿与日志风暴**：[seed_lighting_frame.gd](../../godot/scripts/seed_lighting_frame.gd) L1033 在非编辑器运行时每次调用触发强制同步与 7 层回溯刷盘；一次实机游玩中累计触发 **37,194 次错误**、`godot.log` 暴涨至 **26.99 MB**。
3. **[P0-3 致命崩溃与换页抖动] `v6_street_relief_builder.gd` 9 路并发导致 OOM `Signal 11` 崩溃，正常运行 Commit 高达 `9.9–11.7 GB`**：[seed_world_stream.gd](../../godot/scripts/seed_world_stream.gd) L6864–6876 在启动期并发 9 个街道走廊构建线程，与 Vulkan 着色器编译及资产加载撞车，实测触发 `alloc_static: mem is null` -> `Signal 11` / `LLVM ERROR: out of memory`；即便未崩，16 GB 笔记本上仍产生 4–6 GB 磁盘换页抖动。
4. **[P0-4 显存优化完全失效] `WP-PERF-3` BC7 显存压缩在 Godot 4.7 运行时 100% 死代码**：[seed_asset_reader.gd](../../godot/scripts/seed_asset_reader.gd) L474 仅解析 `.png.import` 中的 `path=`，但 Godot 4.7 VRAM 压缩写入的是 `path.bptc=` / `path.s3tc=`，导致 `ctex_exists` 恒为 `false`，运行时 **0/3,374 张贴图使用 BC7**，全部回退为 4× 体积的未压缩 RGBA8；且 [seed_asset_hydrator.gd](../../godot/scripts/seed_asset_hydrator.gd) L2520–2585 先解码内嵌贴图再查 `vram_albedo`。
5. **[P0-5 帧率与三角形爆炸] RTX 4060 原生 1080p High 实机仅 `9.6–29.0 FPS`（CPU `34.5–103.8 ms`，GPU `8.5–30.0 ms`），单帧三角形高达 `10.1M–24.2M`**：12/12 个旗舰机位 CPU 全线远超 16.67 ms 预算（最差 `greyharbor_overview__noon_clear` CPU `103.8 ms` / p95 `127.4 ms`，GPU `30.0 ms` / p95 `41.9 ms`），`outskirts_waystation` 单帧达到 **`24,157,721` primitives / `2,581` draw calls**；且 12/12 机位流式加载均触发 180 帧超时（`timed_out=true`, `completeness_score=0.0`）。
6. **[P0-6 启动收敛远超预算] `headless_boot_perf_budget.gd` 三项耗时门禁全败（55/58 FAIL）**：全目录冷启动到首帧 `29.26s`，渐进收敛耗时 **`78,982.5 ms`**（42 帧平均 **`1,880 ms/帧`**，预算 `<= 30,000 ms`），同步启动 `49,513.5 ms`（预算 `<= 28,000 ms`）。

---

## 二、P0 / P1 / P2 根因定位与精确修复建议（面向 macOS 主控开发 Agent）

### P0-1：条件赋值 `FOG` 导致 Windows Vulkan 大面积纯黑 `RGB(0,0,0)`（100% A/B 实证）

- **现象**：在全部 12 张 RTX 4060 原生 1080p 截图中，所有使用 `voxel_atlas.gdshader`（建筑、树木、摊位、路灯、喷泉、拱桥）、`seed_distant_relief.gdshader`（远景山脉与地平线环）、`seed_water_surface.gdshader`（海港水面）的网格均大面积渲染为**精确 `RGB(0, 0, 0)`**（占比 `8.17%` 至 `72.58%`），而无 `FOG` 赋值的 `seed_terrain_triplanar_pbr.gdshader`（Ring 0 近景地形）、`capital_cobble_relief.gdshader`（街道/石墙）、`seed_distant_forest.gdshader`（远景树冠）、`seed_glass.gdshader` 与 `StandardMaterial3D`（HLOD/NPC）全部正常着光。**整个过程 0 条着色器编译错误。**
- **受影响的全部 7 个着色器（精确行号）**：
  1. `godot/shaders/voxel_atlas.gdshader:624-649` (`if (aerial_fog_enabled) { FOG = aerial_fog_out; }`)
  2. `godot/shaders/seed_distant_relief.gdshader:403-417` (`if (weather_aerial_strength > 0.001) { FOG = vec4(...); }`)
  3. `godot/shaders/seed_water_surface.gdshader:775-778` (`if (aerial_fog_enabled) { FOG = ...; }`)
  4. `godot/shaders/seed_water_surface_fast.gdshader:451-454` (`if (aerial_fog_enabled) { FOG = ...; }`)
  5. `godot/shaders/river_surface.gdshader:790-793` (`if (aerial_fog_enabled) { FOG = ...; }`)
  6. `godot/shaders/seed_waterfall_volume.gdshader:238-241` (`if (aerial_fog_enabled) { FOG = ...; }`)
  7. `godot/shaders/seed_surface.gdshader:354-357` (`if (aerial_fog_enabled) { FOG = aerial_fog_out; }`)
- **RTX 4060 Vulkan 1.3.280 A/B 隔离实证**（测试图见 `docs/screenshots/windows-rtx4060-07db0d88/vulkan_fog_ab_isolation.png`，环境启用蓝色原生 `WorldEnvironment` 雾）：

| 测试球体（同屏同光源 RTX 4060 Vulkan） | 着色器与改动 | 实测像素 `RGB` | 结论 |
|---|---|---|---|
| `0_std_control` | `StandardMaterial3D` 对照 | `(188, 162, 155)` | 正常着光 + 原生雾 |
| **`1_voxel_orig_fogFalse`** | **`voxel_atlas.gdshader` 现状（`aerial_fog_enabled=false`）** | **`(0, 0, 0)`** | **复现纯黑！** |
| `2_voxel_orig_fogTrue` | `voxel_atlas.gdshader` 现状（`aerial_fog_enabled=true`） | `(178, 141, 106)` | 恢复正常着光 |
| `3_voxel_initFogZero` | `voxel_atlas` 开头加 `FOG = vec4(0.0);` | `(164, 127, 91)` | 不再纯黑，但**缺失原生雾** |
| `4_voxel_removeFog` | `voxel_atlas` 移除 `FOG = ...` | `(141, 125, 138)` | **完全恢复着光 + 原生雾** |
| **`5_distant_orig_str0`** | **`seed_distant_relief.gdshader` 现状（`weather_aerial_strength=0.0`）** | **`(0, 0, 0)`** | **复现纯黑！** |
| `6_distant_orig_str03` | `seed_distant_relief` 现状（`weather_aerial_strength=0.3`） | `(200, 201, 202)` | 恢复正常着光 |
| `7_distant_initFogZero` | `seed_distant_relief` 开头加 `FOG = vec4(0.0);` | `(197, 197, 198)` | 不再纯黑，但缺失原生雾 |
| `8_distant_removeFog` | `seed_distant_relief` 移除 `FOG = ...` | `(181, 186, 194)` | **完全恢复着光 + 原生雾** |
| **`9_water_orig_fogFalse`** | **`seed_water_surface.gdshader` 现状（`aerial_fog_enabled=false`）** | **`(0, 1, 5)`** | **复现死黑水面！** |
| `10_water_initFogZero` | `seed_water_surface` 开头加 `FOG = vec4(0.0);` | `(73, 76, 76)` | 灰暗无原生雾 |
| `11_water_removeFog` | `seed_water_surface` 移除 `FOG = ...` | `(69, 105, 143)` | **恢复蓝水 + 原生雾** |
| `FAR_std_nativeFog` (`z=-80m`) | `StandardMaterial3D` 远距对照 | `(155, 162, 193)` | 正常蓝色大气透视雾 |
| **`FAR_voxel_initFogZero` (`z=-80m`)** | **`voxel_atlas` 仅加 `FOG = vec4(0.0);`** | **`(71, 76, 76)`** | **原生 `WorldEnvironment` 雾被彻底抹除！** |
| **`FAR_voxel_removeFog` (`z=-80m`)** | **`voxel_atlas` 移除 `FOG = ...`** | **`(142, 156, 193)`** | **与对照组一致，原生雾正常生效！** |

![RTX 4060 Vulkan A/B Isolation Proof](../screenshots/windows-rtx4060-07db0d88/vulkan_fog_ab_isolation.png)

- **跨平台机制解释**：只要片段着色器 AST 中存在 `FOG = ...`，Godot 4.7 Forward+ 便会启用 `FOG_USED` 覆盖内置雾计算。在 macOS Metal 下，未执行分支的局部变量常被零初始化为 `vec4(0.0)`，表现为“看起来没变黑、但悄悄禁用了原生雾”；在 Windows NVIDIA Vulkan SPIR-V 下，未赋值输出被视为未定义/不透明黑雾，直接把像素清零为 `RGB(0,0,0)`。
- **修复建议（重要！）**：
  - **不要只写 `else { FOG = vec4(0.0); }`**——实测证明那样依然会在两个平台上覆盖并禁用 `WorldEnvironment` 原生雾！
  - 既然当前 `fog_backend == "native"`（`double_fog_prevented: true`），请**直接从上述 7 个默认渲染着色器中移除 `FOG = ...` 写入**（与已正常工作的 `seed_terrain_triplanar_pbr.gdshader` / `capital_cobble_relief.gdshader` 保持一致）。如个别旧测试仍需自定义雾，请拆分为独立 legacy shader 变体。

---

### P0-2：每帧 `RenderingServer.global_shader_parameter_get()` 渲染线程同步停顿与日志风暴

- **精确位置**：
  - `godot/scripts/seed_lighting_frame.gd:1031-1038` (`get_published_sun_direction`)
  - `godot/scripts/seed_lighting_frame.gd:1150, 1164` (`sync_effective_atmosphere` 每次调用读两次！)
  - 热路径调用链：`seed_world_main.gd:1454 (_process)` -> `seed_world_main.gd:1812 (_step_v02_subsystems)` -> `world_presentation_service.gd:1205` -> `world_presentation_service.gd:355 (sync_v5_aerial_atmosphere_runtime_fast)` -> `seed_lighting_frame.gd:1150, 1164`
- **实测证据**：
  - Godot 4.7 在非编辑器运行时每次调用 `global_shader_parameter_get()` 都会强制同步渲染线程，并向 stderr/磁盘打印 10 行错误 + GDScript 完整调用栈：
    `ERROR: This function should never be used outside the editor, it can severely damage performance. at: global_shader_parameter_get (servers/rendering/renderer_rd/storage_rd/material_storage.cpp:1913)`
  - 实机交互游玩一次会话累计打印 **37,194 次**，将 `godot.log` 撑爆至 **26.99 MB**（每 20 秒新增 ~2,000 次 / ~1.5 MB），并拖垮每帧 CPU 帧时。
- **修复建议**：
  - `seed_lighting_frame.gd` 已有静态缓存 `_published_sun_direction`（L1036 / L1162）。在 `get_published_sun_direction()` 中改为：当 `not Engine.is_editor_hint()` 时优先返回 `_published_sun_direction`（若未初始化则回退读 `ProjectSettings.get_setting("shader_globals/seed_sun_dir")`），严禁在运行时每帧调用 `RenderingServer.global_shader_parameter_get()`。

---

### P0-3：`v6_street_relief_builder.gd` 9 路并发触发 OOM `Signal 11` 崩溃与 10–11.7 GB 内存暴涨

- **精确位置**：
  - `godot/scripts/seed_world_stream.gd:6864-6876`（`WorkerThreadPool.add_group_task(worker_fn, 9, -1, true, "LiveUrbanStreetRelief")` 将 9 条城市街道走廊构建全量并发派发）
  - `godot/scripts/v6_street_relief_builder.gd:256-274`（`_push_vert` 动态扩展 8 个 `Packed*Array`）与 `L361`（`commit_mesh` -> `mesh.add_surface_from_arrays(...)`）
  - 触发路径：`seed_world_main.gd:1425` -> `world_bootstrap.gd:1123 (step_progressive_boot)` -> `seed_world_stream.gd:1910` -> `seed_world_stream.gd:6924` -> `v6_street_relief_builder.gd:361`
- **实测崩溃日志与资源峰值**：
  - 1080p 深度性能剖析脚本在运行至 `2m12s` 时崩溃退出（`PeakCommitMB=8,127 MB`, `PeakWSMB=4,705 MB`, `PeakSysVramMiB=6,678 MiB`）：
    ```text
    ERROR: Parameter "mem" is null. at: alloc_static (core/os/memory.cpp:104)
      [0] commit_mesh (res://scripts/v6_street_relief_builder.gd:361)
      [1] _mount_live_urban_street_corridor (res://scripts/seed_world_stream.gd:6924)
      [2] step_deferred_build (res://scripts/seed_world_stream.gd:1910)
      [3] step_progressive_boot (res://scripts/world_services/world_bootstrap.gd:1123)
      [4] _process (res://scripts/seed_world_main.gd:1425)
    ERROR: Condition "array.size() != p_vertex_array_len * s" is true. Returning: ERR_INVALID_PARAMETER
    ERROR: Index p_idx = 0 is out of bounds (surfaces.size() = 0).
    CrashHandlerException: Program crashed with signal 11
    LLVM ERROR: out of memory
    ```
  - 即使未触发 OOM 崩溃：实机游玩进程 Commit 达 **`9,898 MB`**（工作集 `4.7–6.1 GB`，约 4–5 GB 落盘换页）；6 机位巡检峰值 Commit 更达到 **`11,712 MB`（11.44 GB）**、工作集 `6,510 MB`、`nvidia-smi` 系统显存峰值 `5,366–6,678 MiB`。
- **修复建议**：
  1. 将 `LiveUrbanStreetRelief` 并发度限制为 `1–2`（或按帧错峰逐条构建并立即释放 `V2ReliefBuffer` 中间 `Packed*Array`），严禁在启动期与 Vulkan 管线编译/3,865 资产流式加载同时 9 路并发暴涨堆内存。
  2. 检查 `V2ReliefBuffer` 每条走廊的顶点数/三角形数（结合 `outskirts_waystation` 24.16M 三角形异常，排查是否存在重复生成或过密细分），对 `Packed*Array` 预分配合理容量并在 `commit_mesh` 前校验各数组长度一致，避免空 `mem` 导致后续 `surface_set_material(0, mat)` 越界崩 `Signal 11`。

---

### P0-4：`WP-PERF-3` BC7 Albedo 显存压缩在 Godot 4.7 运行时 100% 失效

- **精确位置**：
  - `godot/scripts/seed_asset_reader.gd:473-501` (`inspect_png_import_vram_status`)
  - `godot/scripts/seed_asset_hydrator.gd:2520-2585` (`_resolve_atlas_page_textures_static`)
- **根因**：
  - `repack-catalog-vram-presets.mjs --apply` + `godot --headless --import --quit` 确实成功生成了 BC7 `.bptc.ctex` 文件，且 Godot 4.7 在每个 `*_albedo_ao.png.import` 的 `[remap]` 节中写入的键名是 **`path.bptc="..."`**（或 `path.s3tc="..."`），而非 `path="..."`：
    ```ini
    [remap]
    importer="texture"
    type="CompressedTexture2D"
    path.bptc="res://.godot/imported/c10_alp_cliff_welcome_pine_lod0_atlas_opaque_0_albedo_ao.png-....bptc.ctex"
    metadata={"imported_formats": ["s3tc_bptc"], "vram_texture": true}
    ```
  - 然而 `seed_asset_reader.gd:474` 仅匹配 `if line.begins_with("path="):`！导致 **`ctex_path` 永远为空 -> `ctex_exists = false` -> `is_vram_compressed = false` -> `use_vram_loader = false`**。
  - 结果：`load_albedo_texture_prefer_vram()` 对全部 3,374 张 BC7 贴图均返回 `reason: "no_vram_ctex"`，**运行时 0% 生效**，全部回退为 4× 体积的未压缩 RGBA8 贴图！
  - 此外，`seed_asset_hydrator.gd:2520-2575` 先从 `GLTFState` 解析并持有内嵌 `emb_albedo`，直到 L2578 才调用 `_find_sibling_vram_albedo_static()`，即便修好解析也会白白浪费解码与临时内存。
- **修复建议**：
  1. 在 `seed_asset_reader.gd:474` 改为兼容 `line.begins_with("path=") or line.begins_with("path.bptc=") or line.begins_with("path.s3tc=") or line.begins_with("path.etc2=")`（按平台优先选取，并在 `[deps]` 的 `dest_files=[...]` 中做兜底校验）。
  2. 在 `seed_asset_hydrator.gd` 中将 Priority-0 `vram_albedo` 检查提前到 `emb_albedo` 解析之前，避免双重占用。
  3. 补充一个面向真实 `.bptc.ctex` `.png.import` 格式的单元测试（当前 `headless_perf_vram_lru.gd` 111/111 PASS 是因为测试用合成的 `path=` 夹具，掩盖了真实 Godot 4.7 格式）。

---

### P0-5：RTX 4060 原生 1080p High 帧率暴跌、三角形爆炸（最高 2,416 万面）与流式加载全线超时

- **完整 12 机位原生 RTX 4060 实测数据表**（所有截图均带 `is_native_gpu_verified: true`, `driver: vulkan 1.3.280`, `quality: High`, `native_1080p`；窗口被 Windows 任务栏/标题栏裁切至 `1886×1061`）：

| 机位 (`camera_id`) | CPU 均值 / p95 (有效 FPS) | GPU 均值 / p95 (上限 FPS) | Draw Calls | Primitives (三角形) | Godot VRAM | 灯光 (`Fix/Tot`) | 流式等待 / 超时 | 纯黑 `RGB(0,0,0)` | 画面均亮 (`Luma`) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `greyharbor_overview__noon_clear` | **103.8** / 127.4 ms (**9.6**) | **30.0** / 41.9 ms (33.3) | 1,953 | 10,157,182 | 3,352 MB | 0 / 1 | 180f / **TO** | **23.01%** | 88.3 |
| `greyharbor_overview__overcast` | **92.3** / 119.8 ms (**10.8**) | **28.3** / 30.2 ms (35.4) | 1,961 | 8,014,059 | 3,360 MB | 0 / 1 | 180f / **TO** | **30.10%** | 77.5 |
| `greyharbor_overview__dusk` | **95.3** / 108.8 ms (**10.5**) | 16.0 / 17.2 ms (62.4) | 2,004 | 8,063,314 | 3,394 MB | **0 / 1** | 180f / **TO** | **30.91%** | **16.9** |
| `noon_market_plaza__noon_clear` | **79.0** / 112.1 ms (**12.7**) | **26.6** / 30.8 ms (37.6) | 1,735 | 10,709,417 | 3,426 MB | 0 / 1 | 180f / **TO** | **14.07%** | 73.0 |
| `noon_market_plaza__overcast` | **79.9** / 97.6 ms (**12.5**) | **25.4** / 30.3 ms (39.4) | 1,864 | 10,755,952 | 3,414 MB | 0 / 1 | 180f / **TO** | **17.56%** | **28.6** |
| `noon_market_plaza__dusk` | **74.6** / 99.7 ms (**13.4**) | **26.7** / 28.4 ms (37.5) | 2,124 | 11,329,970 | 3,440 MB | **0 / 1** | 180f / **TO** | **27.49%** | **16.3** |
| `commercial_street_eye__noon_clear` | 40.0 / 56.7 ms (25.0) | 12.7 / 12.8 ms (78.6) | 1,052 | 7,656,438 | 3,289 MB | 0 / 1 | 180f / **TO** | 8.17% | 121.1 |
| `harbor_canal__noon_clear` | 52.4 / 85.1 ms (19.1) | **18.7** / 18.9 ms (53.5) | 2,304 | 8,911,697 | 3,341 MB | 0 / 1 | 180f / **TO** | 12.58% | 134.8 |
| `hillside_acropolis_vista__noon_clear` | 40.3 / 54.0 ms (24.8) | 16.1 / 17.3 ms (62.0) | **2,491** | **14,792,875** | 3,364 MB | 0 / 1 | 180f / **TO** | **41.50%** | 70.7 |
| `outskirts_waystation__noon_clear` | **97.2** / 115.7 ms (**10.3**) | **27.0** / 30.3 ms (37.1) | **2,581** | **24,157,721** | 3,771 MB | 0 / 1 | 180f / **TO** | **38.44%** | 79.6 |
| `volcano_near__noon_clear` | 34.5 / 50.6 ms (29.0) | 13.4 / 19.0 ms (74.9) | 258 | 786,977 | 3,797 MB | 0 / 1 | 180f / **TO** | **72.58%** | **17.8** |
| `cross_biome_valley__noon_clear` | **99.1** / 126.6 ms (**10.1**) | 8.5 / 9.0 ms (118.1) | 449 | 977,575 | **3,919 MB** | 0 / 1 | 180f / **TO** | **40.44%** | 71.1 |

- **关键瓶颈分析**：
  1. **CPU 是第一瓶颈（`34.5–103.8 ms`，6.2× 超标）**：即使在只有 449 Draw Calls / 97 万面的 `cross_biome_valley`，CPU 仍高达 **`99.1 ms`（10.1 FPS）**！说明除 P0-2 `global_shader_parameter_get` 停顿外，主线程 `_process` 中仍有重度每帧开销（如流式提交/地形精修永不收敛——注意 12/12 机位均 `timed_out=true`, `ready_to_commit=15`, `completeness_score=0.0`！）。
  2. **GPU 同样无法稳 60 FPS（主城/驿站 `18.7–30.0 ms`，p95 高达 `41.9 ms`）**：
     - 单帧三角形失控：主城常规 `8.0M–14.8M`，`outskirts_waystation` 竟高达 **`24.16M` 三角形**（即使把 CPU 压到 0 ms，RTX 4060 光栅化 + 4096×4 级联阴影 + SSIL + SSAO + SSR 48 步 + 192m VolumetricFog + 16 步 SunshineClouds2 也仅能跑 ~33–39 FPS）。
     - 建议检查 High 档同时叠开 `4096 shadow + SSIL + SSAO + SSR(48) + VolumetricFog + 16-step Clouds` 的 GPU 预算分配，并对 200m 外建筑/地形/植被严格收紧 LOD 切换与阴影投射剔除（尤其是 `outskirts_waystation` 2,416 万面与 `hillside_acropolis_vista` 1,479 万面的来源）。
  3. **VRAM 跨机位单调递增且退出泄漏**：Godot 报告 VRAM 从 `3,289 MB` 单调爬升至 `3,919 MB`（`nvidia-smi` 实测 `5,366–6,678 MiB`），说明 LRU 驱逐未有效回收；退出时报错 `30 resources still in use at exit` 及 `PagedAllocator: N12VariantPools` 泄漏。

---

### P0-6：启动性能与官方无头门禁结果（2/6 FAIL）

在 Windows 11 + Ryzen 7 7840H + 3,865 全资产库环境下运行官方 6 项性能门禁与 RTX 4060 冷启动基准：

| 测试项 | 结果 | 关键实测指标 |
|---|---|---|
| `headless_perf_quality_tiers.gd` | **PASS** (`121/121`, 5.7s) | 分档配置通过 |
| `headless_perf_vram_lru.gd` | **PASS** (`111/111`, 9.6s) | 注：使用合成 `path=` 夹具，未覆盖 Godot 4.7 真实 `path.bptc=` |
| `headless_perf_occlusion_hlod.gd` | **PASS** (`243/243`, 11.5s) | 遮挡/HLOD 逻辑单测通过 |
| `headless_perf_cpu_threads.gd` | **PASS** (`71/71`, 11.2s) | 线程池上限检查通过 |
| **`headless_perf_shader_lod.gd`** | **FAIL** (`116/118`) | **P1-2 Windows 路径硬编码 bug**：`L91` 写死 `/tmp/wp_perf_1_shader_lod_%d` 导致 `Could not create directory: '/tmp'` |
| **`headless_boot_perf_budget.gd`** | **FAIL** (`55/58`, 183.1s) | `interactive_ms=11,545.2` (预算 `<=8000`)；**`convergence_ms=78,982.5`（42 帧均 `1,880 ms/帧`! 预算 `<=30000`）**；`sync_boot_ms=49,513.5` (预算 `<=28000`)；`peak_static_mb=3,186.5 MB` |
| **RTX 4060 实机冷启动首帧** | 极慢 | `desktop_main ready=1.87s` -> `mount_seed_world(High)=11.32s` -> **首帧渲染 `29.26s`**（第 10 帧仅 `1.0 FPS` / `542 ms`） |

---

### P1-1：独立于 Vulkan `FOG` 纯黑 Bug 之外的视觉与光影缺陷（肉眼逐图审验）

即便修复 P0-1 `FOG` 纯黑后，实拍图中仍暴露出以下明显画质/场景缺陷，建议同步修补：

1. **黄昏 (`dusk`) 过暗且全部路灯未注册/未点亮**：`greyharbor_overview__dusk` (`Luma=16.9`) 与 `noon_market_plaza__dusk` (`Luma=16.3`) 天空呈深炭黑夜色；全部 12 份 receipt 中 `active_lights.fixture_active = 0 / fixture_total = 0`（`world_presentation_service.gd:402` `_fixture_lighting` 未挂灯具或未注册）。
2. **正午阴天 (`overcast`, `13:30`) 曝光过暗且云层偏红褐晚霞色**：`noon_market_plaza__overcast` 均亮仅 **`28.6`**，天空云层呈暗红褐色，而非清亮冷灰阴天。
3. **市场广场 NPC 呈现无贴图纯色三段方块人偶**：在 `noon_market_plaza__noon_clear` 中，近景数十名 NPC 全是纯色矩形块拼凑（头/躯干/腿），无面部/服饰/体态细节，需核实是否误退化为 impostor/占位网格。
4. **阶梯斜坡斜向阴影条纹与穿模**：`noon_market_plaza__noon_clear` / `dusk` 中部阶梯坡面存在规则的深色三角条纹、垂直白亮细条（见 `dusk`）以及矮柱穿出阶梯。
5. **商业街路面浮出杂乱灰色平板 & 过曝白云团**：`commercial_street_eye__noon_clear` 前景卵石路面上突出大量不规则平铺灰色石板碎片；黑房右侧云层过曝成刺眼白块，高空云呈生硬拉丝。
6. **运河码头前景整块过曝死白平面**：`harbor_canal__noon_clear` 下半屏码头平台呈近纯白无纹理平面（`Luma=134.8`），与旁边石桥质感割裂。
7. **郊外驿站地形接缝黑三角破洞 & 巨型无贴图多边形穹顶**：`outskirts_waystation__noon_clear` 右下角阶梯坡面可见多处深灰长三角形接缝空洞；远处有两座巨型纯白/灰低模八角穹顶与中景巨大橙黄方块堆；同时该机位触发 `24,157,721` 三角形峰值。

---

### P1-2：Windows 平台兼容性与自动化验证脚本问题

1. **`godot/tests/headless_perf_shader_lod.gd:91` 硬编码 `/tmp`**：应改用 `OS.get_cache_dir().path_join(...)` 或 `ProjectSettings.globalize_path("user://...")`。
2. **Windows D3D12 崩溃与线程安全**：Windows 上若未显式传入 `--rendering-driver vulkan --render-thread safe`，Godot 4.7.2 + `godot-rust` 会触发 D3D12 退出码 `-1073740791` 或跨线程 panic；建议 `scripts/visual/verify-desktop.ps1` 与桌面启动脚本默认固化 Vulkan + safe 线程参数。
3. **1080p 窗口被 Windows 任务栏裁切为 `1886×1061`**：所有 `native_1080p` 截图实际 `resolution` 为 `[1886, 1061]`（`internal_resolution: [1920, 1061]`），建议 `verify-desktop.ps1` 改用无边框/全屏或离线 `SubViewport` 以保证精确 `1920×1080`。
4. **退出资源泄漏**：6 机位巡检正常退出时报错 `30 resources still in use at exit` 及 `PagedAllocator` 未释放。

---

## 三、RTX 4060 原生 Forward+ 12 张实拍图集与逐图审验

所有图片均为本机 NVIDIA GeForce RTX 4060 Laptop GPU（Vulkan `1.3.280`, Forward+, `High` 档）实机实时渲染导出，完整 JSON 指标见 [summary_metrics.json](../screenshots/windows-rtx4060-07db0d88/summary_metrics.json)。

### 1. `greyharbor_overview`（灰港主城全景：正午 / 阴天 / 黄昏）
- 正午 `CPU=103.8ms (9.6fps) | GPU=30.0ms | 10.16M tris | RGB0=23.01%`：远山、右侧海面与中低城大量 `voxel_atlas` 建筑全黑；左侧水面呈死板灰块；少量白墙红顶 HLOD/非雾建筑与石质挡墙正常。
- 阴天 `CPU=92.3ms | GPU=28.3ms | RGB0=30.10%`：云层灰白较自然，但山体与下城建筑大面积死黑轮廓。
- 黄昏 `CPU=95.3ms | GPU=16.0ms | Luma=16.9 | Fix=0/1`：整屏几乎漆黑如深夜，0 盏路灯点亮。

![greyharbor_overview__noon_clear](../screenshots/windows-rtx4060-07db0d88/greyharbor_overview__noon_clear.png)
![greyharbor_overview__overcast](../screenshots/windows-rtx4060-07db0d88/greyharbor_overview__overcast.png)
![greyharbor_overview__dusk](../screenshots/windows-rtx4060-07db0d88/greyharbor_overview__dusk.png)

### 2. `noon_market_plaza`（正午市集广场：正午 / 阴天 / 黄昏）
- 正午 `CPU=79.0ms (12.7fps) | GPU=26.6ms | 10.71M tris | RGB0=14.07%`：左侧建筑、树、摊位、喷泉、路灯全黑；右侧建筑与卵石地正常；NPC 为纯色方块人；中部斜坡有斜向条纹。
- 阴天 `CPU=79.9ms | GPU=25.4ms | Luma=28.6`：正午 13:30 严重偏暗，云呈红褐晚霞色。
- 黄昏 `CPU=74.6ms | GPU=26.7ms | Luma=16.3 | Fix=0/1`：整体漆黑，仅后巷微弱自发光与右窗亮黄，中部阶梯出现密集垂直白亮细条。

![noon_market_plaza__noon_clear](../screenshots/windows-rtx4060-07db0d88/noon_market_plaza__noon_clear.png)
![noon_market_plaza__overcast](../screenshots/windows-rtx4060-07db0d88/noon_market_plaza__overcast.png)
![noon_market_plaza__dusk](../screenshots/windows-rtx4060-07db0d88/noon_market_plaza__dusk.png)

### 3. `commercial_street_eye`（商业街平视） & `harbor_canal`（运河港湾）
- `commercial_street_eye` (`CPU=40.0ms | GPU=12.7ms | 7.66M tris | RGB0=8.17%`)：前景建筑/路灯/远山纯黑（但 `seed_glass` 窗户正常透光），路面凸起杂乱灰平板，右后云块过曝。
- `harbor_canal` (`CPU=52.4ms | GPU=18.7ms | 2,304 DC | 8.91M tris | RGB0=12.58%`)：前景整片无纹理过曝白平台，吊车/树/大拱桥/右船/群山纯黑，运河水体暗沉。

![commercial_street_eye__noon_clear](../screenshots/windows-rtx4060-07db0d88/commercial_street_eye__noon_clear.png)
![harbor_canal__noon_clear](../screenshots/windows-rtx4060-07db0d88/harbor_canal__noon_clear.png)

### 4. `hillside_acropolis_vista`（山坡卫城远眺） & `outskirts_waystation`（郊外驿站）
- `hillside_acropolis_vista` (`CPU=40.3ms | GPU=16.1ms | 2,491 DC | 14.79M tris | RGB0=41.50%`)：近景建筑群与山体大面积死黑，仅 HLOD 屋顶、卫城尖塔与挡墙正常。
- `outskirts_waystation` (`CPU=97.2ms (10.3fps) | GPU=27.0ms | 2,581 DC | 24.16M tris | RGB0=38.44%`)：全巡检最高三角形（2,416 万面），驿站与植被全黑，右下地面有三角形破洞接缝，远处有巨型灰白低模穹顶。

![hillside_acropolis_vista__noon_clear](../screenshots/windows-rtx4060-07db0d88/hillside_acropolis_vista__noon_clear.png)
![outskirts_waystation__noon_clear](../screenshots/windows-rtx4060-07db0d88/outskirts_waystation__noon_clear.png)

### 5. `volcano_near`（近火山） & `cross_biome_valley`（跨生态山谷）
- `volcano_near` (`CPU=34.5ms | GPU=13.4ms | RGB0=72.58% | Luma=17.8`)：72.58% 屏幕为精确 `RGB(0,0,0)`，仅前景灰坡与悬浮绿色树冠可见。
- `cross_biome_valley` (`CPU=99.1ms (10.1fps) | GPU=8.5ms | 449 DC | 0.98M tris | RGB0=40.44%`)：**教科书级对照证据**——中心 Ring-0 地形（`seed_terrain_triplanar_pbr`，无 `FOG`）正常绿色着光，周围远景地平线环（`seed_distant_relief`，条件 `FOG`）与近景树/岩（`voxel_atlas`，条件 `FOG`）全部死黑；且仅 98 万面 CPU 却高达 `99.1 ms`。

![volcano_near__noon_clear](../screenshots/windows-rtx4060-07db0d88/volcano_near__noon_clear.png)
![cross_biome_valley__noon_clear](../screenshots/windows-rtx4060-07db0d88/cross_biome_valley__noon_clear.png)

---

## 四、建议优化优先级与复测验收标准

请 macOS 开发 Agent 按以下顺序修补并推送后，通知 Windows 侧复测：

1. **第一批（立即恢复可见与基本可玩）**：
   - 移除 7 个默认着色器中的条件 `FOG = ...`（解决 8%–73% 纯黑并恢复原生大气雾）。
   - 修复 `seed_lighting_frame.gd:1033` 运行时调用 `global_shader_parameter_get()`（消除渲染线程同步停顿与 27 MB 日志风暴）。
   - 限制 `seed_world_stream.gd:6876` 街道构建并发度并修补 `v6_street_relief_builder.gd:361` 内存峰值（消除 OOM Signal 11 与 11.7 GB Commit）。
   - 修复 `seed_asset_reader.gd:474` 识别 `path.bptc=` / `path.s3tc=` 并前置 Priority-0 检查（激活 BC7 省 75% Albedo 显存）。
2. **第二批（冲刺 RTX 4060 原生 1080p60 达标）**：
   - 排查 `cross_biome_valley` 仅 449 DC 却 CPU `99.1 ms` 及 12/12 流式加载 180 帧超时（`ready_to_commit=15`）的卡点，同时将 `headless_boot_perf_budget.gd` 收敛耗时从 `79s` 压至 `<= 30s`。
   - 整治 `outskirts_waystation` (`24.16M tris`) / `hillside_acropolis_vista` (`14.79M tris`) / 主城 (`10–11M tris`) 的几何/阴影投射膨胀，确保 RTX 4060 High 档 GPU `<= 14 ms`、CPU `<= 14 ms`。
3. **第三批（视觉与平台打磨）**：
   - 修复黄昏路灯 `0/0` 与曝光、阴天红褐云色、方块 NPC 降级、路面浮板/白平台/坡面破洞、`headless_perf_shader_lod.gd:91` `/tmp` 路径与退出 30 资源泄漏。

**Windows RTX 4060 复测验收底线**：
- 全部 12 机位 `exact_rgb0_pct < 1%`（非夜景）、`stream_timed_out == false`；
- CPU mean `<= 16.67 ms`、GPU mean `<= 16.67 ms`（High 1080p 稳 60 FPS）；
- 进程 Commit 峰值 `<= 6.5 GB`、`nvidia-smi` VRAM `<= 4.5 GB`、0 次 `global_shader_parameter_get` 报错、0 崩溃、`6/6` 官方性能门禁全绿。
