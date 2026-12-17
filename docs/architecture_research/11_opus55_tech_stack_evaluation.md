# 11 烬冠之门技术栈上限与迁移评估（Opus 5.5，只读）

> 核查基线：`main@b214071e`（2026-12-17）。本评估全程只读，没有修改仓库里的任何文件。
> 下文数字分两类。一类是我在本机静态扫描得到的，会写明路径。另一类是公开资料加经验推断得到的量级估计，会标"需实测"。凡是推断，都应该以第五部分 Spike 的实测结果为准。

---

## 0. 一页结论

1. **算不算被限制了？算，但最大的限制不在 Three.js。** 仓库离 The Seed 上限最远的几处，换任何引擎都得自己写：
   - 没有世界级的可仿真体素场。现在的资产是"每件资产各自烘焙成网格"。
   - 没有刚体物理引擎。`src/physics/` 下 12 个文件全是运动学胶囊、表面登记、挂点解算，全库没有 Rapier、Jolt、Cannon 的运行时依赖。
   - 没有任何流体求解器。`08_volumetric_water_system_research.md` 已经核实：水体只是 4 套贴片着色器。
   - 单体文件过大：`main.js` 33,046 行，`SceneRenderer3D.js` 9,447 行，`MicroVoxelDioramaBuilder.js` 14,719 行。
2. **网页运行时确实有硬上限，主要卡在 CPU 和平台，不在 GPU 着色。**
   - WebGPU 能跑 MLS-MPM 流体、体积雾、GPU 粒子，这些属于"痛苦但能做"。
   - 真正撞墙的是三件事：
     - 浏览器里的多线程物理和仿真受限（JS 主线程、GC、WASM 线程、SAB 跨源隔离）；
     - WebGPU 规范缺硬件光追、Mesh Shader、Bindless、标准 multi-draw-indirect；
     - 平台碎片：Tauri 在 Linux 和 Steam Deck 上用的 WebKitGTK 不提供 WebGPU，macOS 26 以下的 WKWebView 也没有。
   - "旷野之息式物理 + Teardown 式可破坏 + 24 人联机 + 巢都级主城"同时满载时，网页这条路会先在 CPU 和平台上撞墙。
3. **首选**：**Godot 4.7 做运行时外壳（渲染、物理、动画、UI、导出、Steam），加 godot-rust（gdext）写 Rust 仿真内核（体素世界、MLS-MPM 流体、流固耦合、破坏）。** 现有 JS 仓库降级为**离线资产与内容工厂**，再加 Three.js **Web 轻量展馆**。
4. **备选**：**Rust + Bevy**。适用条件：Spike 证明 Godot 的 compute 与渲染整合，或巨城绘制，确实撞墙。
5. **UE5 只在一种情况下选**：画质上限压倒一切，并且你愿意换一台带大盘的 Windows 加 NVIDIA 工作站、接受二进制资产、接受 AI 研发效率掉到三分之一以下。**留在 Three.js 只在两种情况下选**：Spike 里 Three.js 对照组和 Godot 差距不到 1.5 倍，或者你决定 Web 优先发行。
6. **磁盘是第一阻断项**：根卷只剩约 23 GB（`df -h` 实测 23Gi 可用）。任何原生路线开工前都应该腾出 80 GB 以上，或者外接 NVMe。UE5 在当前磁盘下不可行。
7. **先花 2 到 3 天跑 Spike**（Godot、Bevy、Three.js WebGPU 对照组，三臂同场景），再决定是否全面迁移。在此之前，暂停往 Three.js 专属的渲染胶水和 `main.js` 主循环里继续投入。

---

## 1. Three.js 到底是不是 The Seed 的天花板

### 1.1 硬上限：物理上或架构上撞墙，靠工程努力绕不过去

| # | 硬上限 | 为什么绕不过 | 对 The Seed 的影响 |
|---|---|---|---|
| H1 | **WebGPU 规范功能集**：没有硬件光追（ray query）、没有 Mesh/Task Shader、没有 Bindless 资源、没有标准 multi-draw-indirect（目前只有 Chromium 实验扩展）、没有 64 位原子和浮点原子 | 这些是规范层面的缺失，Three.js 换成手写 WebGPU 也一样 | 拿不到 Lumen 式的硬件光追 GI 和反射焦散。巢都级巨城做不了 GPU-driven 渲染（一次间接绘制成千上万个 chunk），只能退回 CPU 剔除加合批 |
| H2 | **平台碎片**：Tauri 在 Linux 用 WebKitGTK，不提供 WebGPU；macOS 只有 26 起的 WKWebView 默认带 WebGPU；Windows 的 WebView2 有 | Tauri 选的是系统 WebView，你不控制浏览器内核。换 Electron/CEF 能解决，但包体加 150 MB 以上，还会失去 Tauri 的精简优势 | Steam Deck 和 Linux 必须另维护一套 WebGL2 降级路径（等于两套渲染器），或者改用 Electron |
| H3 | **渲染和仿真跨进程**：Tauri 的 Rust 侧和 WebView 的 GPU 上下文不共享。WKWebView 的 WebContent 是独立进程，IPC 每帧都要序列化 | "JS 渲染 + Rust 原生物理"这种混合方案没法做逐帧流固耦合和碰撞回调 | 想把物理挪到原生 Rust 绕过 JS 限制，这条路在 Tauri 里走不通 |
| H4 | **CPU 并行模型**：JS 主线程加 GC 停顿。Worker 之间共享内存依赖 SAB 和 COOP/COEP。Rapier 的 WASM 官方构建是单线程的；Jolt 的 WASM 多线程版需要 SAB，生态薄。wasm32 地址空间最多 4 GB（memory64 尚未普及） | 这是运行时模型本身的限制 | 同时跑"成百上千可破坏原子刚体 + 流固耦合 + 数百 NPC 分层 AI + 24 人主机权威"时，原生多线程大约能多出 3 到 8 倍的 CPU 余量（经验量级，需实测）。网页版只能靠砍规模换帧率 |

### 1.2 软上限：靠工程努力能绕过，但非常痛苦

| # | 软上限 | 绕过方式 | 代价 |
|---|---|---|---|
| S1 | **真 3D 流体** | WebGPU 计算着色器跑 MLS-MPM 或 PBF。P2G 散射用定点整数原子代替浮点原子。渲染用屏幕空间流体（深度溅射、双边模糊、法线重建、折射）。开源 WebGPU MLS-MPM 演示在 M 系列上能跑到 10 万粒子量级（需实测） | 自己写调试工具。Safari/WKWebView 的 GPU 抓帧和性能分析远不如 Xcode Metal Debugger、RenderDoc |
| S2 | **体积雾、云、GPU 粒子** | Three.js r17x 的 WebGPU/TSL 支持 compute，froxel 体积雾和 GPU 粒子都能写 | 没有现成的内置实现。Three.js 的 WebGPU 后端仍在快速演进，API 有破坏性变动 |
| S3 | **GI、反射、焦散** | 软件路线：SDF、体素锥追踪、Radiance Cascades、SSR，都可以用 compute 做 | 全部自研，质量和稳定性取决于投入 |
| S4 | **刚体与破坏** | Rapier WASM 加 Worker | 单线程物理预算低，流固耦合要跨 Worker 同步 |
| S5 | **巨城渲染** | 体素 chunk 合并、LOD、clipmap、实例化、遮挡剔除，全部自写 | 没有 multi-draw-indirect，draw call 是瓶颈 |
| S6 | **工具链** | Node 无头测试已经很成熟 | 没有专业 GPU profiler，帧时间归因困难 |

### 1.3 其实不是 Three.js 的锅：换了引擎照样要解决

这一类占了 The Seed 难度的大头。任何引擎都不会替你做：

1. **世界级材质体素场**。旷野之息式化学（燃烧、导电、浸湿、结冰、腐蚀）、可破坏、流体边界，都需要每个体素知道"自己是什么材料，有什么属性"。现在的资产是 `VoxelCraftGrid` → `meshWithBakedAO` → 顶点色网格（`src/core/VoxelCraftKernel.js:1136-1190`）。调色板只是颜色，没有物理语义。UE5 和 Godot 都不提供这一层。
2. **多尺度流体架构**。没有哪个引擎能在全世界跑真 3D 流体。都得分层：玩家周围的局部粒子或网格仿真，加上宏观水体（SWE、体素元胞或静态光学面），加上容器装水量的离散账本。Niagara Fluids 本质上也是局部网格仿真，而且是纯表现，不进入玩法权威。
3. **联机流体同步**。24 人联机不可能同步粒子。只能主机权威同步粗粒度状态（每个容器或水格的水量、事件），客户端本地跑表现粒子。这件事任何引擎都要自己设计。
4. **确定性**。浮点物理的跨平台确定性是公认难题。Rapier 有 `enhanced-determinism`，Jolt 有确定性模式，但都要求同一二进制、同一设置。主机权威架构下不需要锁步确定性，存档确定性靠数据而不是物理回放。
5. **服饰雕塑标准、骨骼绑定、表情、D&D 5e 规则、任务、叙事、生态 AI**：都是领域工作，与渲染器无关。
6. **单体文件和胶水层**：`main.js` 33k 行、`systems` 15 万行、`world` 28 万行。这是架构债，换引擎不会自动消失；迁移时如果照搬，债会一起搬过去。

**一句话判断**：Three.js 不是当前进度的瓶颈，但它所在的网页运行时，是 The Seed 满配愿景的天花板。离天花板还远的时候就该决定换不换，因为越往 Three.js 专属胶水上投入，沉没成本越大。

---

## 2. 六大候选技术栈横评

评分 1 到 10。"AI 友好度"按本项目实际的研发方式评估：用户加多 Agent 协同，纯文本、CLI、无头优先。

### 方案 A：JS + Three.js WebGPU/TSL + Rapier WASM（Tauri 壳）

| 维度 | 评估 |
|---|---|
| 画质与真流体/粒子上限 | **6**。compute 能写 MLS-MPM、体积雾、GPU 粒子。没有硬件光追，GI 只能走软件路线。粒子规模受浏览器 GPU 资源上限和调试能力制约 |
| 旷野之息物理成熟度 | **5**。Rapier WASM 单线程。流固耦合、可破坏、化学传播全部自写，CPU 预算最紧 |
| 10x 微体素主城 | **5**。没有 multi-draw-indirect 和 Bindless，巨城只能靠 CPU 侧合批与 LOD |
| AI Agent 友好度 | **9**。语料最丰富，Node 无头测试成熟，现有 271 个测试文件和 `eng:*` 门禁可直接沿用。扣分项是现有巨型单体文件 |
| M5 Pro / 24GB / 22GB | **9**。零新增工具链，磁盘无压力 |
| Steam 三平台与 Web | **6**。Win 和 Mac（macOS 26 起）可以；Linux 和 Steam Deck 没有 WebGPU（H2）。Web 展馆天然支持 |
| 许可与分成 | **10**。MIT，无分成 |
| 最致命的 2 个短板 | ① 浏览器 CPU 并行与 GC，满配同时负载会撞墙（H4）；② WebGPU 功能集与平台碎片（H1、H2） |

### 方案 B：Rust + Bevy（wgpu + ECS + avian3d/bevy_rapier3d + WGSL 流体 + bevy_hanabi）

| 维度 | 评估 |
|---|---|
| 画质与真流体/粒子上限 | **8**。wgpu 原生走 Metal、Vulkan、DX12，compute 没有浏览器限制。内置体积雾和大气，bevy_hanabi 提供 GPU 粒子，实验性的 Solari 光追 GI 在 Metal 上的支持需实测。可以在 render graph 里自建流体和 brickmap 光线步进节点，控制力最强 |
| 旷野之息物理成熟度 | **7**。avian3d（ECS 原生）和 bevy_rapier3d 都能用。ECS 天然适合大量原子物体与化学状态传播 |
| 10x 微体素主城 | **8**。可以完全自定义体素渲染（Veloren 证明了 Rust 加 wgpu 体素世界可行） |
| AI Agent 友好度 | **6**。全文本，`cargo test` 无头，编译器报错能形成很紧的修复回路。扣分：① Bevy 仍是 0.1x，约每 3 到 4 个月一次破坏性升级，LLM 极易混用旧版 API，这是社区公认的大坑；② 没有官方编辑器，场景全靠代码；③ 动画重定向、UI、音频、网络要拼第三方 crate |
| M5 Pro / 24GB / 22GB | **5**。Metal 支持良好。但 Bevy 项目的 `target/` 目录常见 5 到 15 GB（debug 加增量，需实测），在 22 GB 磁盘上是实打实的风险。首次全量编译需要数分钟 |
| Steam 三平台与 Web | **9**。三平台原生，steamworks-rs 可用。还能编译到 wasm 加 WebGPU/WebGL2，理论上可以取代 Three.js 展馆 |
| 许可与分成 | **10**。MIT/Apache-2.0 |
| 最致命的 2 个短板 | ① 引擎未 1.0，API 频繁变动，生态有缺口，等于要自建半个引擎，AI 还容易写出旧 API；② Rust 编译时长和磁盘占用拖慢迭代，与 22 GB 磁盘冲突 |

### 方案 C：Godot 4.7（Forward+ Metal/Vulkan/D3D12 + Jolt + 内置 GPU 粒子、体积雾、SDFGI + RenderingDevice Compute + godot-rust + godot_voxel）

| 维度 | 评估 |
|---|---|
| 画质与真流体/粒子上限 | **7**。开箱即有体积雾（froxel 加 FogVolume）、GPUParticles3D（含碰撞与吸引器）、SDFGI、VoxelGI、SSR、SSAO。原生 Metal 后端。流体没有内置，需要用 RenderingDevice 的 GLSL compute 自写，通过 CompositorEffect 接入渲染管线。上限低于 UE5，比网页高一档 |
| 旷野之息物理成熟度 | **7**。官方集成 Jolt（多线程、成熟）。铰链、马达、浮力（Area 加自写）、RigidBody 都齐全 |
| 10x 微体素主城 | **6**。没有 GPU-driven 和虚拟化几何，巨城要靠自写 chunk 合并、LOD、MultiMesh，或者 GDExtension。godot_voxel 想要最佳性能，需要以模块形式自编译引擎；GDExtension 版本功能受限 |
| AI Agent 友好度 | **8**。`.tscn`/`.tres`/`.gdshader` 全是文本。`godot --headless` 加 gdUnit4/GUT 可以跑 CLI 测试。GDScript 类 Python，热重载快。重计算部分用 Rust gdext 写，享受编译器回路。扣分：LLM 容易混淆 Godot 3 和 4 的 API；compute 与渲染的整合文档偏薄 |
| M5 Pro / 24GB / 22GB | **9**。本机已装 4.7.2。引擎约 200 MB，导出模板约 1 GB，gdext 的 `target/` 比 Bevy 小得多（需实测） |
| Steam 三平台与 Web | **9**。三平台导出成熟，GodotSteam 可用。Web 导出只有 Compatibility（WebGL2）渲染器，质量不够当展馆，所以展馆继续用 Three.js |
| 许可与分成 | **10**。MIT，无分成 |
| 最致命的 2 个短板 | ① 渲染上限和大世界能力中等（SDFGI 漏光、无虚拟化几何、巨城 draw call 瓶颈），要靠 Rust 扩展补；② 自定义 compute 接入渲染比较别扭，流体、体素、流固耦合全要自写（但这些在 A、B、F 里同样要自写） |

### 方案 D：Unreal Engine 5（C++ + Chaos + Niagara Fluids + Lumen + Nanite）

| 维度 | 评估 |
|---|---|
| 画质与真流体/粒子上限 | **10**。Lumen、Nanite、体积云雾、Niagara、Niagara Fluids，开箱即得业界顶级画质。但 Niagara Fluids 是局部网格仿真加纯表现，不进入玩法权威，在 Mac 上的支持也需实测 |
| 旷野之息物理成熟度 | **8**。Chaos 支持破坏、场、载具。旷野之息化学规则仍要自写 |
| 10x 微体素主城 | **8**。World Partition 加 HLOD，再配商业 Voxel Plugin。Nanite 不是为体素设计的，但烘焙后的体素网格可以吃到 Nanite |
| AI Agent 友好度 | **3**。蓝图和 `.uasset` 是二进制，强依赖编辑器。C++ 宏体系复杂，UBT 编译慢。Python 编辑器脚本能缓解一部分，但依然是黑盒最重的选项 |
| M5 Pro / 24GB / 22GB | **2**。引擎安装加 DDC 需要 50 到 100 GB 以上，源码编译需要 200 GB 以上。当前磁盘装不下。24 GB 统一内存跑编辑器加 C++ 编译很吃紧 |
| Steam 三平台与 Web | **8**。Win 最好，Mac 和 Linux 可以，没有 Web |
| 许可与分成 | **6**。单产品终身总收入超过 100 万美元后收 5% 分成 |
| 最致命的 2 个短板 | ① 与"纯文本、CLI、多 Agent"研发方式根本冲突，效率损失与 CLAUDE.md 预估的 5 到 10 倍相符；② 硬件和磁盘不匹配，需要换设备 |

### 方案 E：Unity 6（C# + HDRP/URP + Burst/Jobs + VFX Graph + Zibra/Obi）

| 维度 | 评估 |
|---|---|
| 画质与真流体/粒子上限 | **8**。HDRP 体积效果和 VFX Graph 都强，Zibra Liquids 和 Obi Fluid 可以买到成品流体。但官方重心已转向 URP 和统一渲染器，HDRP 的长期演进存疑 |
| 旷野之息物理成熟度 | **7**。PhysX 或 Havok，再加 DOTS |
| 10x 微体素主城 | **7**。Entities Graphics 和 BatchRendererGroup 可以做大规模实例 |
| AI Agent 友好度 | **5**。C# 语料极好，batchmode 能无头构建。但场景和预制体是带 GUID 的 YAML，脆弱，强编辑器中心。付费流体插件闭源，AI 改不动 |
| M5 Pro / 24GB / 22GB | **5**。未安装，编辑器加模块约 10 到 25 GB |
| Steam 三平台与 Web | **9**。Web 有 WebGPU 实验支持 |
| 许可与分成 | **6**。Runtime Fee 已经取消，但年收入超过门槛要付 Pro 席位费。历史上的信任事件仍是风险 |
| 最致命的 2 个短板 | ① 关键能力依赖闭源付费插件，再加编辑器中心工作流，AI 自主开发受阻；② 许可与路线不确定（HDRP 走向、政策反复） |

### 方案 F：自研 Rust/C++ 微体素原生引擎（Teardown / Veloren 路线）

| 维度 | 评估 |
|---|---|
| 画质与真流体/粒子上限 | **9（理论）**。brickmap 或 SVO 光线步进、体素 GI、GPU MLS-MPM 全由你掌控，Teardown 已经证明了表现力。实际能达到的程度取决于投入 |
| 旷野之息物理成熟度 | **6**。集成 Jolt 加自写体素破坏和流固耦合，全部从零开始 |
| 10x 微体素主城 | **10**。数据结构为体素量身定做 |
| AI Agent 友好度 | **4**。代码全是文本，AI 写得出来，但范围巨大：渲染器、动画、UI、音频、网络、存档、编辑工具、平台层都要自写。集成 QA 的负担全落在用户身上 |
| M5 Pro / 24GB / 22GB | **7**。Metal 直连（wgpu 或 metal-rs）没问题，磁盘中等 |
| Steam 三平台与 Web | **7**。三平台适配要自己做 |
| 许可与分成 | **10** |
| 最致命的 2 个短板 | ① 要先花数年做引擎，游戏才能开工；② 工具链真空，所有周边系统都得自己写 |

### 2.7 一个容易被忽略的事实

"体素世界、MLS-MPM 流体、流固耦合、材质化学场"这四块核心，**在 A、B、C、F 里都要自写，只有 D 的 Niagara Fluids 能部分代劳，而且只是表现层**。所以真正该比较的是：**谁给这四块自研内核提供最好的宿主**（原生 GPU compute、多线程 CPU、成熟物理、成熟周边、AI 友好）。按这个标准，C 加 Rust 扩展，和 B，是第一梯队。

---

## 3. 资产与代码复用精算

### 3.1 实测：资产包几乎与引擎无关

- `src/content/packs/` 有 2,629 个文件，其中只有 143 个导入 `three`。这 143 个里，**128 个只导入 `Quaternion/Vector3/Euler`**，用来给动件写位姿（例如 `p5f_double_horn_mithril_anvil_station.js:15,276-280`）；只有 15 个用了 `THREE.*` 命名空间，主要是 `BufferAttribute`/`Box3`/`BufferGeometry`，集中在武器类。
- 也就是说，**约 99.4% 的资产文件要么不依赖 three，要么只依赖可以用 50 行代码替代的数学结构**。
- `buildCraftAssetHandle` 返回的 `object3D` 本身就是伪 Object3D 纯数据：`buffers/children/bounds/stats`（`VoxelCraftKernel.js:1147-1170`）。核心内核"零依赖"（文件头注释）。
- 准入门禁 `check-voxel-v3-admission.mjs` 和 `validate-asset-packs.mjs` 已经在 Node 里动态导入并构建资产（例如 `:357,411` 读取 `buffers[].positions`）。**资产包已经能在 Node 无头环境下构建**，导出器只差最后一步：把结果写盘。
- 体素尺寸并不统一：建筑 `0.0625m`（380 个文件命中），家具和道具可以细到 `0.016m`（铁砧例子 `VS = 0.016`）。导出时必须**按资产保留各自的体素尺寸**。运行时的合理用法是：家具和道具当原子刚体，建筑当静态或可破坏的体素体。

### 3.2 双轨离线烘焙架构：可行，推荐

```
JS 资产与内容工厂（保留，Node 无头，CI 驱动）
  packs/**  world_registry/**  quest_packs/**  narrative/**  确定性主城布局与地形生成
        │  一键导出（新增 Node 脚本，不动 packs 本体）
        ▼
中立资产格式（引擎无关，Git LFS 或产物仓）
  ① 原始体素：调色板 + RLE 或 brick 压缩，保留 voxelSize，这是物理、破坏、化学的真数据源
  ② 预网格 .glb：用 meshWithBakedAO 的输出直接写 glTF（顶点色 + AO），用于渲染与预览
  ③ 侧车 JSON：bounds、挂点 socket、atomicSpec 交互端口、kinetic 动件、骨骼与绑定、
     waterLayout 容器壳（空壳 + 液面上限 + 出水口）、材质语义
        │
        ├──► Godot（或 Bevy）运行时：导入插件读 ①②③
        └──► Three.js Web 展馆：读同一份 ②③，保证展馆与游戏同源
```

**导出器工程量估计**（AI 加用户协同的日历时间，需实测）：

| 子项 | 工作 | 估计 |
|---|---|---|
| 数学 shim | 用纯 `{x,y,z}`/`{x,y,z,w}` 替代 three 的三个类，15 个命名空间文件单独处理 | 0.5 天 |
| 遍历与构建 | 复用 `PackRegistry`/`PackLoader` 加准入门禁里现成的动态导入逻辑 | 1 天 |
| 原始体素写出 | 需要先确认 `VoxelCraftGrid` 内部是稠密数组还是稀疏结构，然后写调色板加 RLE | 1 到 2 天 |
| glTF 写出 | 不依赖 three，手写 glTF JSON 加 BIN（约 300 行），带顶点色和 AO | 1 天 |
| 骨骼与蒙皮 | `VoxelV3RigKernel` 是每骨一网格的刚性分段，可以直接导出成 glTF 节点层级加刚性蒙皮 | 2 到 3 天 |
| 侧车 JSON | socket、atomicSpec、kinetic、waterLayout，大多已经是纯数据 | 1 到 2 天 |
| 回归门禁 | 导出 → 再导入 → 体素数与包围盒一致性校验，接入 `eng:*` | 1 天 |
| 合计 | 自动覆盖 90% 以上资产，剩余列清单单独处理 | **约 1.5 到 3 周** |

不建议用 `.vox`（MagicaVoxel）做主格式：单模型每维上限 256，在 `0.0625m` 下只有 16m，大建筑必须拆块；而且没有语义字段。它只适合做可选的交换和预览。

**导出器之外必须补的一块（与引擎无关，越早越好）**：**材质语义**。现在的调色板只有颜色。旷野之息化学需要每种材质带上：密度、可燃性、导电、导热、硬度、浮力、吸水性。应该从现在起让新资产按语义材质 ID 而不是裸颜色写入，现有资产用"颜色到材质"的映射表批量回填。**这是跨引擎的永久资产。**

### 3.3 纯逻辑层的三条路

`domain/ai/quests/save/combat/rules/network/physics/contracts` 等合计约 28 到 30 万行，其中含大量注释、契约和防御性校验，真实算法密度要打折扣。

| 路线 | 做法 | 优点 | 致命问题 | 结论 |
|---|---|---|---|---|
| ① 全量重写成 Rust/GDScript/C# | AI 按模块翻译 | 运行时单语言，性能和调试统一 | 30 万行一次性翻译，回归风险极高 | 不要一次性做 |
| ② 在原生引擎内嵌 JS（GodotJS、rquickjs、deno_core） | 规则层原样运行 | 短期复用率最高 | 双语言边界、双调试器、GC 与帧时冲突、数据跨界拷贝。Agent 要同时理解两套运行时，长期是维护黑洞。deno_core/V8 构建也重 | 只适合 mod 脚本或离线工具，不当运行时主干 |
| ③ **迁移设计契约 + 黄金轨迹，由 AI 按需重建**（推荐） | 现有 JS 当"参考实现与测试神谕"：录制输入输出轨迹（规则判定、掷骰、任务推进、交易结算、存档往返）存成 JSON fixture；目标语言实现必须逐条重放通过。`src/contracts/*.d.ts` 转成 schema，再生成目标语言类型 | 每个模块都有客观完成标准，AI 最擅长"让测试变绿"；可以按玩法需要渐进迁移，不必一次搬完 | 需要先投入建一套轨迹录制框架 | **采用** |

**复用率汇总**（按行数口径）：

| 区块 | 行数 | 迁移后的去向 | 复用形态 |
|---|---:|---|---|
| `content/packs` | 2,037,205 | 保留在 JS 工厂 | **约 95% 原样继续使用**（通过导出器） |
| `world_registry` + `quest_packs` + `narrative` | 约 3 万行加 308 张卡 | 纯数据 | **100%** |
| 纯逻辑层 | 约 28 到 30 万 | 设计契约加黄金轨迹，按需重建 | 设计 100%，代码按需移植 |
| 确定性主城生成与地形（`world` 里的纯算法部分） | `world` 28 万行中的一部分 | 主城是确定性的，**可以继续在 JS 里离线烘焙**；野外随机生成要移植到运行时 | 部分保留 |
| `engine/systems/ui/app/main.js/dev` 渲染与胶水 | 约 42 万 | 作为代码废弃，设计经验保留 | 低 |
| `dev/**` 展馆 | 32,573 | 改成读中立格式后继续当 Web 展馆 | 中高 |

**结论**：占全库 63.5% 的资产代码不会白做。真正的沉没部分是约 42 万行渲染和胶水层，以及纯逻辑层的"代码形态"（设计不沉没）。

---

## 4. 终极决策矩阵与推荐

权重按你的目标设定：愿景上限 25%，旷野之息物理 15%，巨城 15%，AI 研发效率 25%，本机适配 10%，Steam 跨平台 5%，许可 5%。

| 方案 | 画质与流体 | 物理 | 巨城 | AI 友好 | 本机适配 | 跨平台 | 许可 | **加权** |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| A Three WebGPU | 6 | 5 | 5 | 9 | 9 | 6 | 10 | **6.95** |
| B Bevy | 8 | 7 | 8 | 6 | 5 | 9 | 10 | **7.20** |
| **C Godot + Rust 内核** | 7 | 7 | 6 | 8 | 9 | 9 | 10 | **7.55** |
| D UE5 | 10 | 8 | 8 | 3 | 2 | 8 | 6 | **6.55** |
| E Unity 6 | 8 | 7 | 7 | 5 | 5 | 9 | 6 | **6.60** |
| F 自研 | 9 | 6 | 10 | 4 | 7 | 7 | 10 | **7.20** |

### 首选：方案 C+（Godot 4.7 外壳 + godot-rust 仿真内核）

- Godot 负责"不想自己写的 80%"：渲染管线、Jolt、动画状态机、UI、音频、输入、导出、GodotSteam、多人底层（ENet/WebSocket/Steam Networking）。
- Rust gdext 负责"必须自己写、也最值钱的 20%"：世界材质体素场（chunk、brick、破坏）、MLS-MPM 流体（GLSL compute 加 Rust 调度）、流固耦合（水车扭矩、浮力、冲击）、化学传播、巨城 chunk 网格与 LOD 生成。
- 这其实是在 Godot 里做一个 F 的内核，但不必自研 F 的所有周边。
- 与研发方式匹配：文本场景、无头 CLI、编辑器可选；本机已装，磁盘占用最小。

### 备选：方案 B（Bevy）

在以下情况切换：Spike 显示 Godot 的 RenderingDevice/CompositorEffect 接入流体渲染非常别扭，或者巨城 draw call 在 Godot 里无解。B 的 render graph 控制力更强；而且 Rust 内核代码大多能平移，这也是 C+ 让核心用 Rust 写的原因之一。

### 什么时候选 UE5

同时满足以下三条：
1. 你认定"画质上限 > AI 研发效率"；
2. 愿意采购带 1 到 2 TB 盘的 Windows 加 NVIDIA 工作站（Niagara Fluids 和硬件 Lumen 的主战场）；
3. 接受多数关卡和蓝图工作要人在编辑器里完成，AI 主要写 C++ 模块。

少一条都不建议选。

### 什么时候留在 Three.js

满足任一条：
1. Spike 中 Three.js WebGPU 对照组在同场景下的帧率和粒子规模与 Godot 差距不到 1.5 倍，并且 Linux/Steam Deck 不在发行目标里；
2. 你决定 Web 优先发行（浏览器即玩的价值高于满配愿景）；
3. 未来 6 个月内必须交付可玩版本，不能承受迁移窗口。

---

## 5. 最小止损验证实验（Spike）

**原则**：三臂同场景，同一份导出资产，同一套门禁。先跑出真东西再决定。**前置条件**：腾出磁盘到 80 GB 以上可用。

### 5.0 第 0 步：资产导出原型（0.5 到 1 天，引擎无关，第一臂和第二臂共用）

在仓库外的 scratch 目录写一个 Node 脚本：
1. 选 1 栋 `0.0625m` 精雕建筑，从 H1 队列 P0_CORE_HUB 里挑一栋带内院和楼梯的；
2. 选 1 只带骨骼的生物，从已有 22 族实模里挑一只四足兽；
3. 选 1 个石槽或水槽空容器；
4. 导出：原始体素（调色板加 RLE）、`.glb`（顶点色加 AO，生物带节点层级）、侧车 JSON（bounds、socket、骨骼、waterLayout 容器壳）。

### 5.1 统一场景（10×10×10 m）

- 一侧是 6m 高的岩壁平台，顶上有水源，形成瀑布。
- 瀑布落点下游放 1 个刚体水车，带铰链加齿轮负载，水车下游是空石槽，石槽溢流口连着地面。
- 场地里放导入的建筑一角（体素碰撞）、生物（骨骼待机动画）、1 个可拾取的木桶（运动学容器）。
- 光照：方向光加实时阴影、体积雾、雾中水汽粒子、瀑布底部飞沫。

### 5.2 各臂实现要点

| 项 | Godot 4.7 + gdext（第一臂） | Bevy（第二臂） | Three.js WebGPU（第三臂，对照组） |
|---|---|---|---|
| 资产导入 | 原生导入 `.glb`。体素碰撞由 Rust 用贪心合并盒子生成 StaticBody 的多个 BoxShape3D | bevy_gltf 导入，avian 碰撞体 | 现有加载器加 Rapier |
| 流体 | RenderingDevice GLSL compute 跑 MLS-MPM（P2G 用定点整数原子）。边界取体素 SDF 或占据 3D 纹理。渲染用 CompositorEffect 做屏幕空间流体 | WGSL compute 加 render graph 节点 | TSL/WGSL compute，接 `water-lab.html` 现有骨架 |
| 水车耦合 | compute 内累加粒子对叶片 SDF 的冲量，异步回读（1 到 2 帧延迟），施加到 Jolt 的 `apply_torque_impulse`；同时给粒子反作用 | 同思路，avian 刚体 | 同思路，Rapier WASM |
| 提桶 | 桶是运动学容器 SDF，粒子随桶运动；倾斜即倒水 | 同 | 同 |
| 体积与粒子 | 内置体积雾、FogVolume、GPUParticles3D，飞沫由 compute 缓冲驱动 | 内置体积雾加 bevy_hanabi | 自写 froxel 加 TSL 粒子 |

### 5.3 门禁与观测（建议项，最终取舍由你定）

| 类别 | 观测指标 |
|---|---|
| 性能 | M5 Pro 原生分辨率和 1440p 下的帧率与 GPU 帧时；可维持 60 fps 时的最大粒子数；开关体积雾和阴影的帧时差 |
| 物理正确 | 60 秒质量守恒误差；水车角速度随流量单调变化；石槽注满后溢流；桶接水、倒水后水量账本一致 |
| 视觉 | 飞溅、涟漪、溢流观感（截图存档供你判断） |
| 无头 CI | `godot --headless` / `cargo test` / `node` 能否跑"N 步仿真后断言水量和角速度" |
| AI 迭代 | Agent 完成整个切片所需轮次、人工介入次数、单次"改代码到看到结果"的循环耗时、增量编译时间 |
| 资源 | 磁盘增量（`target/` 体积）、内存峰值 |

### 5.4 时间盒

- 第 0 步：0.5 到 1 天。
- 第一臂和第二臂：各 1.5 到 2 天。
- 第三臂：1 天。

可以并行派给不同 Agent，每臂一个独立工作目录，不碰主仓库。总日历时间 2 到 3 天。

**决策规则**：
- 第一臂全部门禁通过 → 进入 C+ 迁移规划。
- 第一臂在流体渲染接入或巨城上卡死，第二臂通过 → 改选 B。
- 第三臂与前两臂差距很小 → 认真考虑留在 A，但先修架构债（体素场、物理、拆单体文件）。

---

## 6. Turn 23 与云端建筑止损建议

### 6.1 立刻值得做完（跨引擎永久资产或契约）

1. **云端建筑生产线继续**（H1 队列实测 164 栋待返工，17 波，P0 到 P3 分级）。产物是体素生成器模块，与引擎无关。但要立刻给云端提示词加四条：
   - 新模块**禁止导入 `three`**，位姿用纯 `{x,y,z}`；
   - 调色板写**语义材质 ID**，不只是颜色（为化学和物理铺路）；
   - 继续遵守"只造空容器壳，禁止静态水"，并显式声明容器的液面上限和出水口；
   - socket、交互端口、动件全部写成纯数据侧车。
2. **Turn 23 中纯协议和领域的席位**（居民意图解析、协商交集、主机仲裁去重、交易报价原子提交、组队预留与重连保席、公开流水位与分片快照）。这些是经过推敲的联机语义设计加测试用例，换引擎后就是黄金轨迹的来源。做完当前在途的波次，**按"设计契约 + 测试神谕"的标准验收**，不要求它们在 Three.js 外壳里接通完美。
3. **世界观、任务、叙事、`world_registry`**：100% 跨引擎，照常推进。
4. **新增一项**：导出器原型和材质语义映射表（第三部分），优先级应该高于任何新的渲染工作。

### 6.2 立刻停手（Three.js 专属胶水）

1. **渲染侧席位暂停**：天空雨幕、大气、预览能力 schema 扩展、水体着色器修补、`SceneRenderer3D` 和后处理增强。迁移后都会作废。
2. **`main.js` 主循环和生命周期深度接线暂停**（Turn 23 第 4 到 6 波：AV 主机注入、AW 应用面板绑定、AZ 主循环、BA 最终入口）。这些往 33k 行的 `main.js` 和 DOM HUD 里继续加胶水，是最典型的 Three.js/网页专属沉没投入。等 Spike 结论出来再决定：继续，或者只在目标引擎里实现。
3. **DOM HUD 视图**（例如 WorldOptionsView、EncounterActionView）：已合入的保留，新视图暂停。交互语义（字段、状态机、拒因）写成规范，不再加 DOM 实现。
4. **WebSocket 传输层细节**（K、AA）：代际、重连、补帧这些设计保留进契约；具体 WebSocket 实现不再加固。原生端会改用 ENet 或 Steam Networking。
5. **资产包里新的 `three` 导入**：从今天起视为门禁违规（需要由主控或 Astra 加进 `eng:*` 门禁；本报告不改任何文件）。

### 6.3 治理提示

按 `CLAUDE.md §2.4` 和 `§4`，引擎迁移属于核心架构决策，应由你拍板后交 Astra（`01a277a9`）独立评审和分解。转交时只附你的原话、本报告的客观事实（实测数字、门禁结果）和 Spike 数据，不要替 Astra 预设模块架构。第五部分的门禁指标只是给你做决策用的建议项，不是给 Astra 的硬阈值。

---

## 附：本报告引用的实测事实

- `package.json`：`three ^0.170.0`，`@tauri-apps/api ^2.1.1`，`vite ^5.4.11`，没有任何物理或流体依赖。
- `src-tauri/Cargo.toml`：只有 `tauri 2`、`serde`、`steamworks 0.11`（可选）。`src-tauri/src/main.rs` 1,247 行。
- 全库 `src/` 没有 `WebGPURenderer`、`three/webgpu`、`three/tsl` 的用法，全是 WebGL 路径。
- `src/physics/` 下 12 个文件（运动学胶囊、表面登记、挂点、服饰贴合），没有刚体引擎。
- 资产包：143 个文件导入 `three`，其中 128 个只用 `Quaternion/Vector3/Euler`，15 个用 `THREE.*`（`BufferAttribute`/`Box3`/`BufferGeometry`）。
- 体素尺寸：建筑 `0.0625m`（380 个文件命中），细件可以到 `0.016m`。
- 根卷约 23 GB 可用；`tests/` 下 271 个测试文件。
- `docs/architecture_research/10_*.md` 和 `11_*.md` 目前都是 0 字节空文件。
