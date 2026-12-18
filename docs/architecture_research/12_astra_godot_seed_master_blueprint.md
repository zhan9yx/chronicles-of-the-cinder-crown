# Turn 24 方案 C+ 总蓝图与 Session 0 实施单

2026-12-18，审计基线 `2e846ab1bcd066e41c79bf5fa11d552bdb4d6d75`。读者为 Session 0 实现席、宿主验收与内容负责人。本文是设计与验收要求。M1 已发出，尚未收件，不推断它已经实现或遗漏了哪个修复。**当前先收 M1，验迁移，再开 M2。没有整轮签收，也没有发行授权。**

| 要回答的问题 | 本轮裁决 | 可观察的结果 |
|---|---|---|
| 为什么细节退了 | 烘焙顶点色和角 AO 让合面依赖颜色。340k 又把运行开销倒推成作者采样限制。立即停用它指导新雕塑，保留旧网页兼容报告 | 同一栋墙逐格有色差，窗框、浮雕和倒角仍有真实深度。只换图集不能还原已抹掉的细节 |
| 切栈换来什么 | 桌面原生 Godot 4.7 Forward+、Jolt、Rust 权威仿真、局部计算着色器与多区任务。网页只做轻展馆，JS 留作资产工厂与行为参考 | 玩家移开桶口不再接水，挖穿槽底能淹湿楼下，堵住水道能停磨，关掉粒子也改变粮价 |
| 还有多少事 | M2 修正迁移并做实玩物理，M3 完成一局和多人系统，M4 做大世界、内容全量与兼容，R 做发行验证 | [工作包](#modules)按[波次和合包表](#queue)执行。每波最多两个写席。禁止把 M1 骨架计为这些目标已完成 |

**证据层次。** 以 [M0 云端记录](godot_m0_migration_report.md)、[M1 已发快照](session0_m1_dispatched_snapshot.md)及本基线源码为起点。快照为宿主本地副本，若云端克隆没有该文件，主控随派工附只读原文和摘要散列。宿主后测覆盖 M0 报告中旧版本与跳过项。当前 `rust/Cargo.lock` 锁 godot 0.5.6、`api-4-7`，宿主报告 Rust 9/9、Node 15/15、7 个着色器编译、3 个 GLB 导入、`SPIKE_HEADLESS_PASS`。15 帧实机仍报拷贝权限及销毁问题。以上不证明长时稳定或渲染品质。本文只做源码和口径复核，所有后续指标均为建议验收值或待实测项。

读 [07 缺口](07_checklist_section1_remaining_gaps.md)、[08 多层水域](08_volumetric_water_system_research.md)、[09 主城](09_megacity_design_and_pipeline_research.md)、[10 物理与穿戴](10_opus55_physics_fluid_vfx_review.md)、[11 迁移](11_opus55_tech_stack_evaluation.md)、[统一标准](../voxel_v3_skills/21_UNIFIED_ASSET_STANDARD.md)与 [Turn 23](../TURN23_WORLD_MODEL_PLAN.md)。08 的固定液面、10 的 Web 优先选型、11 的多引擎竞赛已被用户决定取代。复用其中对尺度、边界和测法的研究。总控 §0 仍列旧执行席与旧看图路由，按本次明确授权和 AGENTS §1.2、§2 执行，待主控同步。本文不给其他文件即时写权限。

## 1. M1 到件复核

### 1.1 当场拦截与可后移的差别

**红线从收包时生效。** 正在执行的会话不打断。按波分拣可独立验证的产物，拒收项保留原锁补交，不能让后续工作依赖未通过接口。可后移项必须隔离在实验场景，关闭相应生产入口并给出可重现失败。未知记为未验。宿主先复现原始包，再接修复，不能用本机改完的结果替原包签字。

| 已派波次 | 立即加硬的接收条件 | 允许保留的原型边界与回修 |
|---|---|---|
| M1-0 渲染 | 禁止用移除合成效果消除报错。检查实际颜色层、尺寸、格式、样本数、usage bits。无 COPY_FROM 时，仅在支持 storage 且格式匹配时用 imageLoad，否则从可采样的已解析视图读到自有目标。无合法读写路径就报告 unsupported。禁止同一 pass 读写同纹理。换分辨率、换场景、退出均须无空实例、无项目 RID 泄漏 | 只有 Metal 跑通先签该后端。多视图、异步读回、分区与水下光学归 205–211。没有真实流量与叶片响应不能签物理 |
| M1-1 网格 | JS 与 Rust 同输入逐面解码，6 朝向、跨块、多页、材质高位、透明分层不能丢。12 样板按 3+2+2+2+2+1 核 ID、变体、LOD 和真实来源。仅可交付包降档，不能把 LOD1 报成 LOD0。复测棋盘格和原门禁 | 现有单页返回与 JS 多页设计冲突。先对溢出显式拒绝，202–203 补多页与材质。减顶 60%–85% 是统计目标，复杂轮廓可能达不到 |
| M1-2 内核 | 四席拆分对时钟、状态、实体 ID、保存点、事件类型容易各造一套。实际编入 crate 后才算通过。禁止两个独立 StatusStore，禁止用枚举名猜旧 tier、职能、标签或阵营。注册表路径、名权、活跃护照、四交互鉴权要测拒绝 | 201–204 统一时序、数据与重放。能力未齐只开放已验子集。旧档、扩展包、联机默认不放开 |
| M1-3 世界 | 同一世界一份 roster、钱包、任务账、时钟和战斗状态。战斗切换保留正在生效的命中、耗材及冷却。保存重开后的重复命令只能返原回执。坏档不能破坏当前会话。指令与变更有完整消费者 | 一条任务、占位世界生成、24 个席位数据仅算样例。M3 验系统深度、跨区与真人客户端，M4 验旧版与规模 |
| M1-4 绑定与神谕 | 编译 debug 和 release，加载真实扩展。禁止空 replay、单比 JSON 自身、把 recorded 降成 skipped、异常吞成默认值。列 12 套每套的生产函数、实际执行数、拒绝数和偏差。任一套未覆盖不得签全等价 | M1-4B 同时管 lib 注册、桥和多个节点，必须独占汇入。独立节点允许只作查询或演示。204 接唯一写入口，302 以后开游戏能力 |
| M1-5 场景 | 显式启动 `res://scenes/vertical_slice_main.tscn`。无扩展能解析、给原因、停写。有扩展必须真实构造、运行并核对 Rust 修订。仅检测文件存在或走 GDScript 账本的 PASS 无效。禁止把远程 JSON 直转本地调试接口 | 5C 同含城市、联机、穿戴、动画、验收，过宽。分别记为演示、已集成、已验证。网络骨架只许隔离回环，禁止公网开放。HUD 与真实输入操作归 301、310–320，城市归 406–411 |

M1-2 的四席与 M1-5 的三席是旧单安排。补交若需重做，顺序为 0 → 1A/B → 2A/B → 2C/D → 3A/B → 4B 注册与依赖编译 → 4A 重放及 4B 桥 → 5A/B → 5C 集成。先用模块实编暴露缺失注册，再验调用。单张 ZIP、样板 ≤15 MB、M1 总包 ≤25 MB、无 src 改动、无依赖下载、无生成缓存。云端工具缺失只交静态证据。

### 1.2 对照源码后必须补的反例

1. **水量和力没有同一来源。** `godot/scripts/fluid_mpm_controller.gd:496–511,598–633,669–683` 按接水姿态直接加 `7.5×流率×dt`、按倒水姿态直接转 `12×dt`，HUD 取账本和粒子估算的较大值。水球沿锥体给箱子直接加冲量。做同样动作，移开桶、封口、转头、隔墙、关闸、无水，应各有可区分的结果。调试值分列，禁止用 max 掩盖误差。M1 若仍如此，只签演示。207、209、210 接真实边界通量。
2. **子步与回读。** 同文件 487–526 每子步复用同一施法标志，`mpm_clear_grid.glsl:63–71` 清力矩，`mpm_g2p.glsl:110–155` 覆写末 384 槽并按帧窗发射，回调拿最新 `_last_dt`。可能丢前几步冲量、重复注入或错代施力。`mpm_p2g.glsl:131–139` 单项截断不能证明 int32 总和安全。对同一物理秒跑 1/2/4 子步、延迟与乱序回读。M2 要求子步累积、事件单用、延迟有界。
3. **真实数据源。** M1-2C 的根路径无该文件，正确为 `src/content/world_registry/20_ecology/species.json`，当前数组 70 项。`src/content/quest_packs/index.js` 在 Node 退到 starter 和 exemplars。按排序枚举 `seed_*.js` 的 default，走 `registerQuestPacks`、拓扑与需求校验，不能假设存在任务 JSON。`src/narrative/` 是行为代码，只导出纯记录与轨迹。禁止执行玩家提供的脚本。
4. **随机与时钟。** `src/world/generation/WorldRngStreams.js:160–173,239–250` 旧流为 hash128 派生 sfc32，按 terrain、settlement、population、economy、ecology、encounter 隔离。SplitMix64 或 Xoshiro 只能有新生成器版本。保存 4 个 u32、抽取次数、盐、版本、私有可见域，逐位比初始化、预热、分叉和下一抽。`src/time/CalendarRules.js:13–25` 默认倍率 60，回合 6 秒。`src/combat/hybrid/CombatClockController.js:1–35` 还有 ACTIVE_PAUSE、规划冻结、0.05 倍、余数和授权。60 Hz 每帧取 16 ms 一分钟会少 2.4 秒。
5. **语义不能压扁。** `src/ai/ecology/RolePolicy.js:41–60,2063–2149` 为 tier 0–4、可空 roleId、叠加 tags、旧职能独立。按具体策略验证杂兵池，不准统一吞掉 T4、职业或临时断肢前的潜力。70 张物种卡、49 个族群、86 动作键、14 通道、43 原语是不同维度。名权、催化品、唯一席、同伴、资格、高水位均在领域内验。战斗指挥标签不自动授予指挥席。
6. **绑定边界。** `rust/seed_core/src/lib.rs` 已重导出 chemistry 的 StatusEffect，新增同名类型要限定模块并做转换。`rust/seed_gdext/src/world_node.rs:45` 接 OS 路径，PCK 内资源应由 FileAccess 读字节走 `load_cvox_bytes`。`godot/seed_gdext.gdextension` 当前指向项目外 target，发行必须验证干净安装。M0 狼的节点层级不自动等于 glTF skin。查 JOINTS/WEIGHTS、逆绑定或刚性部件映射，再做姿势测试。
7. **兼容不复制已知错误。** 旧行为保留带基线的观察轨迹，另写修正规格和预期差异。修正 `src/extensions/life/DiningSessionCoordinator.js` 冷载双索引、异载冲突归 303，`src/domain/hunting/ApexMonsterEcologyService.js` 与 `src/domain/deepwell/HundredFloorDeepwellService.js` 公开 ID 归 308，`src/avatar/PlayableAvatarRig.js:135–136` 分离轴心归 314，`src/app/ResidentAuthority.js:2111,2144–2158` 缓存归 305，`src/systems/HiddenAffinityAndNpcLifeAI.js:1911–1947` 无损回滚及身份归 304。`scripts/network/local-relay-server.mjs:310–324` 的连接清理留原工具锁，319 必验原生关闭同类问题。不得声称这些 JS 文件已经修复。

**必须能推翻成功的 M1 收件实验。** `godot/tests/headless_spike_check.gd:85–110` 手工注入低高转矩并实例化 FallbackFluidLedger。它能验接线与算术，无法证明水流驱动轴、Rust 接水或真实 GPU 碰撞。保留回归脚本，宿主另跑一次故意断路试验。在隔离 staging 禁用扩展，应只得到诊断并拒绝原生签收。恢复后停发射并排空在途，直至轮轴停转，再逐级开闸，测叶片接触、角冲量、角速度和负载输出。保留相同按键和视点，撤掉受力对象或移出水束后不得继续产生相同结果。若只有脚本返回码，判未验。

| 证据 | 到件当天的最小报告 |
|---|---|
| Metal 4.0 | 记录后端、内部宽高、颜色与深度格式、每视图 usage、读写 pass、分配/释放数、退出日志。复现原 15 帧后至少再跑 10 分钟与 20 次进退，对比原泄漏 3 Compute、2 UniformSet、3 StorageBuffer、1 UBO、3 Shader、2 Sampler、4 Texture。借用缓存与项目自有 RID 分开列 |
| 受控场景 | 固定镜头和碰撞，做无源、半闸、满闸、锁轴、满桶、翻桶、破底、隔墙、雨雪、地形卸载。每行交输入、真实结果、失配原因、录制端和证据摘要。画面能看见粒子只算可见性 |
| 双端内容 | 12 行逐项列真实 ID 与变体、源部件数、材质表版、体素数、源格距、三个档的面数/顶点/页/字节、实际呈现档、独立构建和释放结果。棋盘、四角 AO、透明、发光、255/256 和巨型分页固定夹具单列 |
| 重放 | 6+6 套按测试进程记录导入函数、输入、输出、断言数、首差路径。检查 `caseId/baselineSha` 与 Rust 反序列化的别名。旧 `detail_regression` 属离线比较，M1 仍应提供独立跨语言对照。仅对剩余套件跑 Rust 时明确少了哪一套，不能报 12/12 |

### 1.3 图集与可破坏资产的共同契约

**权威源。** 作者一格一采样，先保留源体素、部件树和局部变换，再派生网格。`scripts/export/export-assets.mjs:126–162,702–734` 的多格合并按首格尺度、取整 offset，不能表达关节旋转和混合精度。v1 继续读写单格场，v2 侧车以 `parts[{id,parent,localTRS,pivot,gridRef,unitM,origin,skinRef?,sockets,collisionRole}]` 引用局部 v1 数据。非均匀缩放、负行列式、镜像、混合单位要显式烘焙并验绕序，不能悄悄取整。`rust/seed_core/src/cvox.rs:6–19` 的 40 字节小端头、6 字节调色项、8 字节游程、索引 0 空气、语义 u16、CRC 范围不变。先 checked 乘积和上限再解码，拒零长、超界、截断、异常尺度与超预算分配。CRC 检损，整包 SHA-256 包含头及旁单。

| 环节 | 具体实现与拒收断言 |
|---|---|
| 合面 | 按部件、骨骼权重域、法向、切面、着色与深度状态、双面性及可见界面分组。颜色不拆面。透明介质边界另判，内面只出一次。发光可与不透明共桶，混合/裁剪各分。跨门轴、不同蒙皮、UV 旋转或布料钉点禁止合并。固定扫描序与并列规则，邻块读一格 halo，AO 所需边角也要有邻格 |
| UV | `rect=(x,y,w,h)` 为不含护边的整数像素域，写清六面 U/V 基、翻转、glTF 到 Godot 的索引绕序。面局部坐标 `q` 以格为单位。精确路径取 `rect.xy+clamp(floor(q),0,rect.wh-1)` 的像素中心。普通 GLB 用内容边界 UV 配护边、NEAREST 和 CLAMP，禁固定 0.001 内缩或将两端都挪到首末中心导致非均匀格宽。四角、非方形、斜视、镜像、负坐标逐格采样 |
| 颜色与 AO | RGB 为 sRGB 字节，采样转线性一次。材质、AO、法线、覆盖率用线性无损数据，语义禁有损压缩。M1 albedo.a 已占 AO，不得给玻璃当 opacity。升级页独立覆盖率与 AO4，按原面三角对角线和四角次序重建，不能把原四角平均再声称逐像素无损。相邻角共享边一致，跨折角保硬法线。法线贴图另需正交切线和镜像符号 |
| 材质 | M1 R8 仅允许 0–255。v2 用 RG8 低高字节还原 u16，BA 存粗糙度、金属度，独立发光与覆盖页，HDR 强度查线性表。测试 1/255/256/65535。GLB 标准 PBR 提供无扩展可读外观，额外图用有索引的 sidecar 或自定义可选扩展，不能依赖导入器保留未引用 image。对照 Godot 导入后实际纹理格式与网页解码 |
| 远近 | LOD0 禁自动整页 mip、跨框插值和 atlas 压缩串色。远处用独立 LOD，或每 rect 在线性空间单独降采样、逐级复制护边、限定最后安全级。语义 ID 取离散主材并保留薄层遮罩，绝不平均编号。透明远景验排序与过绘。Godot 导入设置、运行时 ImageTexture、网页 GLTFLoader 三处分别验 |
| 分页 | M1 从 2048² 封页，超长矩形按整格切，再按稳定顺序新建页。`MeshBatch{pages[],surfaces[{page,bucket,part,first,count}],bounds,sourceHash}`。顶点用 u32 索引，交给有符号 PackedInt32Array 前检查范围。两张 RGBA8 满页已占 32 MiB，记录有效率、驻留字节、页切换与实际 draw。禁止只返回第 1 页 |
| 可逆范围 | 从源重建离线与运行时面集，解出 `(part,cell,face,rgba,mat,ao4)` 排序比对，每个暴露面恰一次。16×16 单面棋盘格 4 顶点、6 索引、256 色位，闭合薄板另计背面和边。再挖孔、补回、卸载、读档比源体素散列。表面三角形不含内部体素，反向编辑必须持原 cvox 与补丁，禁止从 GLB 猜实体 |

## 2. 历史限制处置表

取证标记按 07–11 对应调研、统一标准 §4–6、当前文件或 M1 指令定位。这里区分引擎能力、项目预算、原型常数和设计规则。旧数值是对照点，桌面调整后要在同一镜头和同一输入下复测。没有全库重建或设备记录的数字均不得回填成实测上限。

| 旧限制与出处 | 成因 | C+ 决策与实施 | 主要风险与采集值 |
|---|---|---|---|
| 建筑 340k、335k 警戒；统一标准还列 Tier A 400k | `check-asset-quality-regression.mjs:35,888–971` 的项目门禁、旧顶点色拆面和统计重计 | 桌面源解除单栋一刀切，改测同屏、页、交互和驻留。保留网页旧路径报警到双轨验证通过。202、402 | 真实浮雕和剪影不能丢。测独立顶点、提交实例、三角、色差、页字节和 GPU 时间 |
| `coarsePaint/blockPaint/qPaint` 2 格采样 | 压色差换合面率 | 21/190 是当前合入样本，约 11.1%。默认 1 格，粗块只按造型意图标注，约 25% 供审美回顾，不做配额。285 栋 A/B 分 ID，不以 B 顶掉 A | 回看原稿，同尺度比较局部色梯度、边缘、浮雕深度和重复图案。已丢失的肌理交原作者原地补，禁止插值冒充 |
| 轴 2–256 格、格距 0.005–0.25 m、材质键至 254 | `VoxelCraftKernel.js:178–194` 稠密 Uint32 与位打包。256³ 单数组 64 MiB，0.0625 m 下边长 16 m | 保留 JS 构造防线。桌面用局部砖、分件和 u32 尺寸，不开整城数组。远景可用 0.4 m 代理，绝不反写可走层 | 空间溢出、内存峰值、门槛可通。保留半径 0.30 m、高 1.75 m、步高 0.30 m 的基准胶囊 |
| 单件 ≤6 绘制、材质少、无 UV | 低提交预算和旧 MeshStandardMaterial | 桌面按页、可见群、骨架和深度桶拆，重复件 MultiMesh，静态图案用贴花或索引页，雕刻保几何 | 计每 pass draws、CPU 提交、覆盖像素。重复件按街区切，避免一根柱子唤醒全城 |
| 旧 3 档 DPR、像素与总批次 | `RenderBudget.js:124–216` 低/标准/高约 110/207/369 万像素，160/220/350 draws，影子 36/60/100 | 桌面分显示分辨率、内部缩放、效果档，先测真实渲染，再开动态分辨率。网页仍限像素 | 记录分辨率、缩放、分位帧时，禁低分截图冒充原生 |
| 可见三角 35/60/100 万，估算 GPU 256/384/640 MiB，JS 堆 300/350/500 MiB | `RenderBudget.js:59–119` 的浏览器质量档。另列冷标题 2/2/3 秒、可玩 3/3/5 秒和最长任务 50 ms | 作为对照组留档，桌面按流送单元、资源实际驻留、上传峰值和关键线程实测建档。首屏先给可操作菜单，标题零世界 tick | 记录冷启动、进档、传送后可控时刻和首次 shader 编译。若更慢须有归因和处理计划 |
| 旧世界 CPU 2.5/3/4 ms、物理 1.5/2/3 ms、GPU 9/11/13 ms | 旧模型基于胶囊运动、脚本效果和 JS 堆，未计真实水力和刚体岛 | 先等规模等画质录旧值，再按 M2 现场拆 P2G、网格、G2P、合成、AI、Jolt、剔除、提交和等待，自动化按场景选预算 | 调档前后同时交单位工作成本与总成本，单帧平均无法代替连续采样 |
| 35/95/240 m 资产切档，地平边裙 1024 m | `AssetCadence.js:2`、`PerformanceAndCullingOptimizer3D.js:32,94` 与 09 §1.2 的距离剔除，改 far 仍看不见 | 四环 HLOD、可见簇、远景地形与天际线独立驻留，过渡有滞回。跨河主轴永不整层消失 | 记录每环驻留、换层帧、遮挡误剔、远景洞和传送首帧 |
| FOV 36°、俯角 24°–62°、距 6.5–125 m | `SceneRenderer3D.js:1151–1160` 的战术相机默认值 | 战术为可选预设。1P 贴眼、3P 碰撞臂、自由仰视、独立手模和可调 FOV，目标点统一 | 仰角、近裁、墙角遮挡、头部穿插、投射方向误差 |
| 世界 ±1408 m，四都间距小，灰帆港台地仅 0.96 m | `MacroWorldGraph.js:49`、`FixedHubSitePlans.js`，旧图和道路/地基假设 | 新地图独立空间版本，地区整型格坐标配场景浮动原点，确定性城域接随机郊野。旧坐标留旧域 | 禁全地图等比拉伸。记录行程、路径、站点引用、跨原点相对误差 |
| 单阴影图、近景才投影、天空近似反射 | 09 §1.2，旧最大半幅 118 m，标准 1024，高 2048，远景深度失精 | 近中景方向光分级阴影，远景烘焙宏观遮蔽，反向 Z 重建。标定室外 SDFGI、静态室内 VoxelGI 或 LightmapGI，SSR 缺样用探针 | 三种 GI 单独对照，不叠加重复能量。测漏光、暗室、动态开门、显存与夜景帧时 |
| FogExp2、解析雾和 CPU 降水 | `PerformanceAndCullingOptimizer3D.js:4937` 软渲染 96、通常 520，可被 profile 改写。没有普适 520 引擎硬顶 | 体积雾、局部雾体、风场云、深度软粒子、GPU 碰撞代理。SurfaceFrame 温度、风、副虹、幕布档四项进真实 shader | 测可见体积、时间重影、过绘、室内遮雨、相反风向。不能把升粒子数当品质 |
| 旧平面、8 槽泡沫涟漪、船体四点滤波 | 08 §1；无共享体积、受力和侧面 | SWE 传播水波，近场 3D MPM 真体积，Jolt 双向排水和反力，水下光程、焦散、折射由深度和厚度出 | 对照波速、绕障、穿墙、潜水界面、水下能见度，不用平椭圆 |
| 303 旧水体口径 | 10 §4 是 303 个 outlineXZ、282 receiver 的历史统计，不能推为 303 个静态模型 | 逐 ID、部件和水域建立对应关系，证实预置液体才挖空。封底壁、进出口、初始零，河源另定义 | 逐条解释多池、重复、纯配方、误判与缺口，蓝玻璃误删为零 |
| M0 10 m 立方、64³、24576 粒、每粒 96 B、默认两子步 | `fluid_mpm_controller.gd:58–79` 的验证域，格宽约 15.625 cm，比槽壁还厚 | 保留单域作参考，按活动砖和接触特征尺寸细化，远处切 SWE/库容，跨域只过同一通量。不得直接全域 512³ | 记录带宽、最小墙厚、越界数、质量和力矩误差。粒数由收敛与帧时决定 |
| WebGL2 缺通用 compute，WebView 不共享 GPU，wasm32 线性内存 4 GiB | 11 §1 的平台路径，4 GiB 不是整个 JS 进程的统一上限 | 64 位 Rust、Godot 全局 RD、主线程批处理、后台分区任务。不再为完整游戏维持浏览器分支 | 24 GB 统一内存仍共享。测峰值、分页、staging 复用、CPU/GPU 等待和磁盘余量 |
| JS 主线程、Worker 兼容分支、三套网格和多套预算 | 07 A15，数据复制、GC 与完成序差异 | 离线 JS 与 Rust 保同一面集规范。原生线程池只产不可变结果，按距离优先、按键稳定提交，世界写入独占 | 测冷/热加载、积压、取消、过期任务、上传和碰撞烹制 p99。Turn 23 已合 29 包 697→0，仍守 import/register/load 零意外构网 |
| 静态碰撞、脚本转子与不可破坏场景 | 10 §2 的原有拾取/胶囊层不提供通用流固与断裂 | Jolt 关节、连续碰撞、带载转矩、连通支撑图、碎块与重建。动门和钟摆保 pivot 与扫掠体 | 记录 CCD 穿透、休眠体、坍塌后寻路与水密同步、刚体岛成本 |
| 24×24 径向推挤、9 个开口管、单纯顶点风 | 10 §5 穿戴测试样板与体型/拓扑缺失 | 骨架空间体型笼、刚甲与软区分开、XPBD、自碰撞、保底内衬。287 服饰只做协议和合成样件 | 统计应覆盖区透空、负距离、倒面、退化三角、换装泄漏，内部样板仍隐藏 |
| 旧代理动作、通用 idle 和少数表情 | 实际关节、链、接触、能力证明不足 | 强类型动作协商、Skeleton3D 修饰器、接触 IK、视线与口型分通道。表情/姿势不再依赖 Web 列表 | 测足滑、关节限位、折翼、口腔、挂点、克隆串写。保留静态缺陷，禁伪造片段 |
| 植物近身有限槽、每种少量批次 | 07 #18 与 M1-5B 的 16 个 actor uniform，属于演示 | 区域交互场、种子实例、分龄、风弯、踩踏恢复和收获修订。草叶作实例，树干保实体 | 17 人以上同屏不丢权威采集，测实例与纯体素两组 |
| 平面音量和脚本提示缺少一致空间声学 | 历史调研未给具体声源硬顶 | AudioStreamPlayer3D、房间开口、材料遮挡与水下总线。AI 用确定性声事件 | 测墙前后衰减、门状态、语言清晰度、抢声与 CPU |
| 单前台区域、离屏简算、本机模型依赖页面传输 | 主线程预算与页面策略 | 多区事件队列、可见性和因果账分离。原生本机推理只修饰获准台词 | 测跨日价差、重复推进、消息上限、模型首内容和撤销。模型无写权 |
| 4 玩家旧房间回归、24 席含 NPC、JSON 分页 | 传输、旧协商和身份隔离的不同边界 | 原生 ENet 与 Steam 共用主机协议，逐级验证至 24 客体，容纳全真人。保留页和请求上限 | 测每人带宽、积压、物理断线、重连时间、隐私和重复结算。禁广播粒子与完整存档 |
| 旧 4 人协议、掉线恢复与主机隐私 | `src/network/WireProtocol.js:15–16` 明定 CINDER-NET-WIRE-V1 和 MAX_PARTY_PEERS=4。Raid 阵容容量不提供传输并发证明 | 保留旧协议测试向量。新传输另协商版本、人数与特性，旧上限不能偷偷改为 24。平台身份和游戏角色分离 | 4 人组、24 个席位、24 个有身份连接各计一项。协议不兼容给出原因，不承诺旧网页客户端直连 |
| 全量资产与网页入口 | 下载、设备内存、缓存及离线加载限制仍在 | 内容寻址、同源 GLB、按需加载网页低档。轻量展馆保留虚拟列表、零空闲渲染、手机与旧批注 | 记录索引压缩、首帧、切换释放、404 与缓存版本。展示失败不能回退到重型游戏入口 |

**保留的硬边界。** 作者精度、骨链与交互证明、存档可恢复性、物理守恒、权威身份、信息可见性、内存/网络/每帧工作上限不随平台解除。先通过正确性再测质量档，先减远景重复、分辨率和更新频率，禁止以删除可交互世界状态、减少授权来源、暗改 RNG 或切换成假水达标。

<a id="modules"></a>

## 3. 共同设计与逐席实施

### 3.1 一份世界与一个提交点

- `scripts/export` 从可信仓库捕获数据和 JS 用例。导出包带 `{schema,contentVersion,sourceSha,toolHash,requirements,entries,dependencies,hashes}`。运行期只接数据。`rust/seed_core` 纯 Rust，无 Godot、网络、系统时间、随机设备、unsafe 或帧率依赖。`rust/seed_gdext` 负责校验、批量转换、生命周期和回执。Godot 负责输入、主线程场景、Jolt、RD、外设、存储与界面。所有者只有一个 `SeedRuntimeNode` 和其中的 `SeedSession`，投影节点没有第二个钱包、战斗或液体账本。
- `Scope{world,domain,floor,region,epoch:u64}` 定位世界，`EntityKey{scope,id,generation}` 防复用。跨区迁移保留实体全局 ID 和来源，改变驻区指针。网络另外绑定 room、peer、会话代与可见性。对外 u64、i64 用规范十进制字符串，过 JS 安全整数的数字拒绝。标识符、旧空值与字段省略逐项区分。以米、秒、千克、牛顿、弧度为 SI，存档水量用经密度标定的整质量单位，显示才转升。
- `Command{v,scope,commandId,expectedRev,kind,body}` 由可信入口附已认证主体、顺序和能力。`prepare(&WorldView,&Principal,&Command) -> Result<Prepared,Reject>` 只读。`commit(&mut SeedSession,Prepared) -> Result<Receipt,Reject>` 重验修订，域操作、去重索引、源/目的账、因果记录、可见投影与 outbox 同一提交。重复先核身份再按摘要返回原私有回执，同号异载拒绝。旧序号低于水位只可重同步。未 apply 用 abort，已 apply 逆序 rollback。发送失败只重发，拒绝不动 RNG、租约、世界或业务事件。
- 单拍次序为已认证输入与到期 → 固定步物理边界输入 → 状态/环境 → 生产、生态、行动、结算 → 变更集与保存点 → 发布。每层只读前一屏障产物，同层按逻辑时间、稳定优先级、域、实体和事件号排序。真实时间、展示时间、仿真步、日历分开。60 Hz 用有理累加，过载留欠步与告警。暂停不推进世界。Jolt 与 GPU 不要求跨设备位相同，主机采集并量化经校验的接触、冲量和边界通量，作带 tick 的输入日志。回放喂日志，不能二次求力。客户端预测无结算权。
- `WorldDelta{seq,prevHash,rev,events,patches}` 经 `project(audience,cursor)` 分公开区、个人收据和主机私有记录。规范序列化排序键、固定整数单位、拒绝非有限数和重复键，域摘要带版本。时钟、生成器、流状态、去重水位、事件队列、未结清水量和状态都进检查点。渲染缓存、推理文本、节点指针、令牌不进档。
- gdext 0.5 用既有 `#[derive(GodotClass)]`、`#[class(base=Node3D)]` 和 `#[godot_api]`。只保留 `rust/seed_gdext/src/lib.rs` 扩展入口所需 `unsafe impl ExtensionLibrary`。边界优先 `PackedByteArray`、`Packed*Array` 和显式标量，低频用 `GString`。动态字典按 0.5.6 实际签名编译探针确认 VarDictionary 或泛型 Dictionary，键、类型、大小、未知字段逐项校验，立即转 DTO。禁止持有外部可变容器。Godot 主线程管理 Node 所有权和失效检查，RefCounted 不持相互强引用，释放借用后发信号，回调再入只排下一拍。后台仅有 Send 数据；渲染线程持自有 RID，借来的视图、缓存与全局 RD 不自行释放。
- 生命周期 `Cold → Checking → Prepared → Running → Quiescing → Closed`。预检失败保留旧会话。切换以 epoch 栅栏停新任务，先取消订阅和推理，再排空读回、摘场景与释放资源，最后销毁世界。插件缺失只允许诊断。主机模拟输入与出帧分离，`frame_ready(epoch,seq)`、`command_resolved(id,code,rev)`、`capability_changed(key,reason)` 在借用结束后投递。

**接口交接件。** 下面给出跨波必须先固定的最小形状。Rust 的 `Result` 失败要映射稳定枚举；示意签名省略生命周期。只在边界转换一次，禁止将整个世界作为每帧字典送进 Godot。

```text
Frame     = {scope,tick,calendar,simStep,inputs[],contacts[],visibleRevisions}
Prepared  = {scope,actor,commandId,digest,readSet[],ops[],reservations[],events[]}
Receipt   = {id,epoch,beforeRev,afterRev,code,publicSeq,privatePayload?}
Reject    = {code,path,scopeRev,retryable}
AssetRef  = {pack,entry,variant,part,lod,sourceHash,bundleHash}
JobResult = {epoch,requestId,sourceRev,neighborRevs[],buffers,byteCount}
PeerFrame = {agreement,epoch,baseSeq,lastSeq,prevHash,pages[],privateAck?}
trait Projection { fn project(&self, who: Audience, cursor: Cursor) -> Result<Page, Reject> }
trait BodyPort { fn drain(&mut self, epoch: u64, tick: u64) -> Result<Vec<Contact>, Reject> }
trait Slice { fn stage(&self, raw: &[u8], versions: &Versions) -> Result<Staged, Reject> }
```

201A 先冻结 `Frame/SeedSystem/Registry` 和依赖方向。204A 冻结 `Command/Prepared/Receipt/Reject/Slice`，204B 只依赖该书面契约，用合成字节夹具独测。提交时比较整个 readSet，严格区分 `invalid_schema / stale_epoch / stale_revision / scope_mismatch / not_authorized / payload_conflict / unavailable / budget_exceeded / resync_required`，不向他人返回字段细节。每个系统只安装一次，模拟器可注入端口而不能查找树节点。每票给出最小可调用入口和一条实际调用记录，不能只证明注册表里有名字。

### 3.2 读表和验收约定

每行是一席的完整增量任务。首列兼作票号，第二列为空格分隔的 **writePaths**。无目录写权限。符号展开如下，冒号后接原样相对文件名。前缀 `C:` 为 `rust/seed_core/src/`，`D:` 为 `rust/seed_gdext/src/`，`G:` 为 `godot/scripts/`，`S:` 为 `godot/shaders/`，`V:` 为 `godot/scenes/`，`E:` 为 `scripts/export/`，`L:` 为 `scripts/export/lib/`，`P:` 为 `scripts/engineering/`，`X:` 为仓库根。小写票号记为 `k`，例如 201A 取 `201a`。第四列开头的验收码同时授予下列精确测试路径。多码用加号连接。除明列文件及上述测试，任何新增文件退回。

| 码 | 额外唯一写锁与宿主执行方式 |
|---|---|
| C | `rust/seed_core/tests/wp_<k>.rs`，执行 `cargo test --locked --manifest-path rust/Cargo.toml -p seed_core --test wp_<k>`。每个测试从公开生产 API 入手，验证正向、拒绝与恢复 |
| J | `tests/seed-<k>.test.js`，执行 `node --test --test-concurrency=1 tests/seed-<k>.test.js`。有 JS 神谕的席位在该文件从列明源函数录制，双录比散列，另独占 `rust/seed_core/fixtures/native/<k>.json`，写入小型去隐私输入、结果与来源。无 JS 对应物时写独立解析基准并标 native，不得冒称 JS |
| H | `godot/tests/wp_<k>.gd`，执行 `godot --headless --path godot --script res://tests/wp_<k>.gd`，需退出 0 且输出 `PASS <k> <执行用例数>`，计数正且无跳过。绑定类必须真实加载 |
| M | `godot/tests/live_<k>.gd`，执行 `godot --path godot --script res://tests/live_<k>.gd -- --case <k>`。记录场景、相机、种子、帧号、输入、状态曲线和渲染设备。可自动测的给断言，实机感官项独立记。无头不抵 GPU、硬件音频、Steam 或物理断网 |

每一席同时适用 §3.1 和 §4 门禁。J 轨迹规范为 `{baselineSha,module,source,version,status,cases:[{caseId,input,expected,observation?,intentionalDelta?}]}`。已有 6 份在 `rust/seed_core/fixtures/golden/` 共 39 例，分别为居民协议 13、分页 6、战线 7、细节 6、流体 4、启动 3。另核 M1 新增的进化、职业、个人交易、队伍、状态餐饮、活动矩阵。已录不覆盖，未录由宿主补录。每套至少反转一个 expected 验证测试确实失败。无 JS 等价的物理、设备和联网用解析解、守恒、参考轨迹或实机对照，禁止把 Rust 自产输出当独立预期。

**回放分工。** J 用例读取现有真实入口并把新向量写到临时目录，显式录制时才更新本票夹具。C 对应测试从输入重新运行领域代码。仅 J 的离线工具要另起读取路径或独立参考解。H、M 脚本用 `extends SceneTree`，首帧等节点 ready，设置帧数或超时上限，失败 `quit(1)`，成功带用例数 `quit(0)`。合波验收必须反向检查消费者。云端生成的本机缓存、导入物和 UID 不自动获得额外写锁，新增场景先用路径引用，若必须提交 UID 则由宿主在派单前扩列相应精确路径并重验互斥。

| 神谕或独立基准 | 输入和比对规则 | 驱动票 |
|---|---|---|
| `src/network/routes/ResidentProtocol.js` 的 readResidentIntent/readResidentPage，`ResidentStream.js` 的 createResidentStream，`src/network/WireProtocol.js` 的规范化与摘要 | 合法与非法意图、Unicode、身份、分页、游标和墓碑。比 UTF-8 规范字节、公开/私有受众和拒因，不能直接哈希任意语言的 Map | 201B、305A、314B、315B |
| `src/app/ResidentTradePort.js` 的 createResidentTradePort、`ResidentPartyPort.js` 的 createResidentPartyPort | 报价、末件、同一 NPC 重招、超时与失败点。逐步比余额、库存、成员、会话修订、去重和撤租。重放后再发相同命令 | 303B、305、319 |
| `src/domain/world/StatusEffects.js` 的 compileStatuses、`src/world/interaction/AtomicSpec.js` 的 portVerbs、`src/ai/ecology/families/ActivityMatrix.js` 的 activityMatrix | 输入定义和事件序列，逐次比状态到期、合法动词、活动候选和回退理由。由能力集导出支持范围，不伪造播放证明 | 204A、302A、311B |
| `src/domain/quests/seed/QuestDiscovery.js`、`QuestTopology.js`、`WorldSeedQuestDirector.js` | board_notice、rumor_overhear、npc_hail、object_inspect、ambush_encounter、environmental_event、hidden_unique_trigger、courier_followup。逐拍比线索/委托/自动进入、拒绝、重新提议、过期后果和章节可达性。置顶为视图状态 | 307A、313B |
| 原生新增的水、坍塌、体积特效、多端与发布 | 解析解和对照实验测求解，独立输入录像测重放，原发行字节测兼容。每份证据写 `kind=js_oracle/analytic/native_replay/device/release_bytes`，不能互换 | 205–216、319–320、410–414、R |

### 3.3 M2 先把迁移变成可信的物理现场

**M2 第一关。** 201–204 对照 M1 到件的真实导出名。已有同义实现原地复用；文件改名由宿主先给一对一映射再核写锁。出现两个系统争写同一字段，先停相关席。补交缺失 M1 能力沿原锁，不在外围绕开。204 合入前不开新玩法。

| 席 | writePaths | 实现、接口与不变量 | 验收码与反例 |
|---|---|---|---|
| 201A | C:lib.rs C:clock.rs C:rng.rs C:kernel.rs D:lib.rs X:rust/seed_core/build.rs X:rust/seed_gdext/build.rs | 固定 `Tick(u64), Step{tick,dt_num,dt_den}, LegacyStream{a,b,c,d,draws}, SeedSystem::step(&Frame,&mut Draft) -> Result<(),Reject>`。按 §3.1 分域推进，fork 不消费父流。提供下述注册入口，禁止多次初始化 | C+J 对照 WorldClock、CalendarRules、WorldRngStreams。60 个物理步恰一秒实时间，子流额外抽 10 万次不扰别流，暂停和回滚后下一抽一致 |
| 201B | E:record-golden-traces.mjs C:golden_replay.rs P:check-seed-delivery.mjs | `inspectDelivery(base,through,manifest)` 按 §4 解析锁、依赖、文件与工具证据。`verify_suite(bytes,adapter) -> ReplayReport` 按 module 分派，保留 M0 文件字段别名，细节用离线比较器。逐例列执行及首个差异路径 | J+C 缺 fixture、未注册实现、零例、错 caseId、篡改预期、改旧散列、只读 JSON 无调用均非零退出。先独立验 M0，再做 M1 覆盖表 |
| 202A | L:atlas-greedy-mesher.mjs L:png-encoder.mjs L:part-capture.mjs L:voxel-pack-format.mjs | `captureParts(handle,grids) → PartGraph`，`pageFaces(parts,policy) → MeshBatch`。按 §1.3 提取独立局部场、分桶、编码护边与 AO4。原图不变，预检文件数和解压上限 | J 输出六面、棋盘、骨链、窄玻璃、跨页与高位编号向量。读写 cvox v1 已知字节，溢出或坏 CRC 拒绝 |
| 202B | C:atlas_mesher.rs C:cvox.rs C:voxel_field.rs | `mesh_pages(&FieldView,BrickRange,Lod,&Table) -> Result<MeshBatch,MeshError>`，边角 halo、负索引欧氏除法、脏砖和材料表修订。兼容单页接口时溢出返回错误。碰撞读取原场 | C 独立解析一格、薄壁、交错边界和空场。乱序读砖结果稳定。202 合波后读取 202a 逐面向量，不以平均色近似 |
| 203A | L:glb-writer.mjs E:export-assets.mjs L:asset-manifest.mjs | `writeBundle(parts,pages,meta) → BundleIndex`。标准 glTF accessors、对齐、UV、sampler、部件树和 skin；局部刚件显式 partToBone。每 LOD 独立文件或只启一层。保留 vertex 模式作比较，导出器接 202A | J 重开 GLB 解析偏移、骨架、纹理、包内引用。样板 12 件逐件旧/新面集与体积。零材质别名误转，LOD0 缺失须报 |
| 203B | D:voxel_chunk_node.rs G:chunk_mesh_builder.gd S:voxel_atlas.gdshader G:seed_asset_reader.gd | `load_bundle(index,part,lod)` 和 `build_pages(chunk,rev)`。校验哈希、格式、属性长度和索引。按色页和深度状态建 ArrayMesh surfaces，复用 shader。旧修订结果直接释放，损坏资源无碰撞替换 | H+M 从 PCK 与运行时各载同件，逐格采样 202a，查法线、AO、透明、发光、远近跳级。重复装卸 100 次资源回稳 |
| 204A | C:seed_session.rs C:status.rs C:event_bus.rs C:session_tx.rs C:world_delta.rs | `Session::prepare/commit/restore_candidate` 落 §3.1，统一原 M1 接口和事务。`Slice::capture/validate/stage/abort/apply/rollback`，任一 prepare 失败按逆序清未应用资源。旧 chemistry 只产生状态提议。更新、叠加、取强、独立到期按来源串行 | C+J 比 StatusEffects、SessionSnapshots、warfront_boundary。第 N 步失败逐字节复原，恶意跨世、坏修订、保存中重入拒绝。检查恢复后无双到期 |
| 204B | D:runtime_node.rs D:world_node.rs D:combat_node.rs D:npc_agent_node.rs D:world_gen_node.rs G:runtime_access.gd | `SeedRuntimeNode.open(bytes) → code, submit(bytes) → receipt, advance_fixed(steps) → seq, poll_since(seq) → bytes, close(epoch)`。M1 旧方法作受控包装。其余节点持只读句柄或命令转发，UI 不调用 debug mutator | H+M 扩展缺失时诊断，存在时步进真实 Rust。两个节点见同一修订，回调重入、重复断开、坏输入不崩溃，测试存档后跨世界换绑 |

**一次注册，避免每波抢 lib。** 201A 在两 crate 入口保留 M1 的显式声明，预列本表后续新增 C/D 模块、唯一文件与票号。采用一次写定的编译期清单，build.rs 仅对清单内已到件源生成 OUT_DIR 下的静态模块引用和有序安装表，输出 rerun-if-changed 覆盖源目录和清单。已有模块不重复声明，纯库不自动创建世界。每个新增参与模拟的模块实现 `install(&mut Registry) -> Result<(),RegisterError>`，声明输入、输出、阶段与版本，循环、重名、缺必需依赖拒绝。桥模块只注册到桥。编译导出已装票号，由 201B 按宿主指定 through 核对，生产构建要求完整集，不能用文件不存在绕过。构建脚本不写源码、不生成空实现、不下载。M1 已有同等静态注册方式时沿用。Godot 采用显式场景组合，后续场景实例化前一入口并注册新组件，不靠扫描目录或无主 Autoload。每包报告生产调用路径，未抵达的导出退回。

**跨波调用方向。** 201A 只提供注册枢纽，首包若暂无后续模块仍须能编译运行原有用例。新模块只引用已合接口，同波共享数据先用上波 DTO 或独立序列化样例。合波时由宿主对置的两个真实端点替换测试适配器，禁止保留测试实现作生产默认。204B 的运行时句柄是唯一写入者。216A 接物理试验场，318A 组装正式游戏组件，414A 替换应用入口。414A 预留平台服务厂的可选路径 `res://scripts/steam_bootstrap.gd`，在功能协商后显式加载 R01B，未装不宣称可用。R01B 通过已验证的插件清单和外部 staging 接入，不二次改工程设置。所有后续场景和增量入口都要给出上游如何调用它的记录。

**水的三个尺度。** 一个质量账本管理每一份水。宏观池河图保存库容、汇水区和闸堰，地表 SWE 负责有单值自由面的浅水，三维 MLS-MPM 只在跌水、接触、洞口、翻桶、施法和强破碎流开活动域。洞上洞下按 domain 和高度带隔离。触发条件由世界中的源、速度、接触和结构改变决定，不能由相机决定权威流量。先测单域可信解，再扩大活动区。借鉴 [MLS-MPM 参考实现](https://github.com/yuanming-hu/taichi_mpm)、[SWEs 参考](https://www.clawpack.org/riemann_book/html/Shallow_water.html) 与 10 §2–4 的流固分析，先做矩形槽和溃坝对照。复用源码前核实际许可证、版本、署名和测试向量，不在云端临时拉依赖。

| 席 | writePaths | 实现、接口与不变量 | 验收码与反例 |
|---|---|---|---|
| 205A | C:fluid_container.rs C:water_budget.rs C:hydro.rs D:fluid_ledger_node.rs | `WaterStore{kind,mass_mg:i64,ice_mg,vapor_mg,energy_mJ,cap,rev}`。`reserve(edge,amount,tick) → Ticket`，`settle(ticket,accepted,spill,dest)`，拒绝释放预留。源、汇、在途和溢流均有去向。M0 升接口边界转换，保留半隐阻尼 | C+H 复放 fluid_container_ref，初始空槽、冻结、混油拒绝、容量缩小、溢入邻池、闸门满开长时有限，重复回执零增量 |
| 205B | G:fluid_compositor_effect.gd S:fluid_color_copy.glsl G:rd_lifetime.gd G:spike_main.gd | `acquire(view,size,format,epoch)` 查询读写能力，创建自有 ping/pong。`retire(generation)` 停发、解绑、等在途结束，再在渲染线程按依赖逆序释放。PREDELETE 不调失效脚本。合成器接受外部阶段配置 | H+M 开关水、场景退出中读回、分辨率切换、窗口最小化再恢复、三次重入。Metal 无 copy/空实例错误，项目 RID 计数回基线 |
| 206A | C:water_graph.rs C:shallow_water.rs | `Basin{curve,layer,storage}, Edge{crest,width,gate}, Cell{h,hu,hv,bed}`。`flux(left,right,dt) → FaceFlux` 用守静水重构、有限体积 HLL、干湿正性与 CFL 子步。公共面只结一次，库容曲线单调，闸门按水头差可反向 | C 静水斜底 60 秒无自激、干床不负、溃坝波前随网格收敛、围堰蓄水、开闸回流。比较粗细两档波前和总量 |
| 206B | C:fluid_tiles.rs C:fluid_boundary.rs G:fluid_tile_pool.gd | `TileKey{domain,level,xyz}, TilePlan{interior,halo,capacity,owner,revision}`。空闲→预热→激活→移交→回收。边界按半开区间唯一归属。按 B 样条核宽及单步最大位移分配幽灵格。近壁 SDF 加薄壳扫掠，满池保持原域 | C+H 负坐标、同 XZ 上下两层、桶跨缝、双玩家重叠域、传送和容量不足。重复迁移无重粒、无丢失、无隐墙 |
| 207A | C:fluid_exchange.rs C:fluid_reference.rs D:fluid_exchange_node.rs | `exchange(plan,&mut Draft) → Vec<FluxPacket>`，记录 `{from,to,tick,seq,mass,linearImpulse,energy,residual}`。切入从 SWE 只扣一次，切出按落点保质量与水平动量，剩余垂向能量转耗散。无 GPU 用相同边界的低分 CPU 参考解，模拟可用性显式上报 | C+H 回读迟到、反向通量、关闸瞬间、丢包与跨区重载。高低档物理边界同一输入同一记账，拒绝双算。无有效解暂停该域，不发放资源 |
| 207B | S:mpm_clear_grid.glsl S:mpm_p2g.glsl S:mpm_grid_update.glsl S:mpm_g2p.glsl S:mpm_reduce.glsl | 保留 APIC 仿射与压强更新，按 tile 分桶和邻区交换。`dispatch(tile,substep,spawnRange,colliderRange)`。一次性注入只在指定子步消费。质量和动量按可证明范围分组归约。每子步清网格，每拍仅一次清累计冲量。一次输出每体、每边界的冲量与过面质量 | M 同 207A 解析槽参数，对比静压、速度、动量、粒子寿命。超密团聚和超速强制触发细分或可诊断拒绝，禁止溢出绕回和静默限压 |
| 208A | G:fluid_mpm_controller.gd G:fluid_step_queue.gd G:fluid_gpu_contract.gd | `record_step(ticket,tiles,bodies) → fenceId`，按 207 双端契约打包。环槽 free→submitted→ready→consumed，回读携 epoch、tick、substep 数与 body generation。按序消费一次，旧代隔离，拥塞用参考路径且作废同票结果。取消 M0 手工加水、锥体推箱和 max HUD | H+M 验 UBO/SSBO 每字段偏移、工作组尾项、barrier 和回读时序。每帧零强制全缓冲同步。切出时有在途槽仍可安全退出 |
| 208B | C:rigid_exchange.rs G:waterwheel_rig.gd G:buoyant_body.gd | `body_samples(shape,transform,velocity)` 取相对流速、浸没体积与压力中心。Jolt 铰链叶片与桶、箱、船回传表面速度，流体受 −J，刚体受 J，角冲量 `r×J`。解析浮力与局部压力按互斥浸没区积分。齿轮负载做有符号功 | C+M 浮木、沉石、半浸平衡、偏心倾覆，反转水流、锁轴、空转摩擦、加载磨盘。静水不发电，收功不得超过水头与动能输入 |
| 209A | C:container_ports.rs G:bucket_controller.gd G:fluid_interaction.gd | `sample_openings(shape,pose,fluid) → Crossing[]` 用移动口面相对法向、淹没体积和重力最低溢点。空→接触→承载→倾泻→排空。桶增重、手臂负载和 UID 随液体移动。闭盖/侧漏/倾倒落空走真实去向 | C+H+M 桶口偏离、反扣、闭盖、半满转身、往两个槽分倒、雨接水、破底。HUD 读同一回执，挪开桶不得凭键加水 |
| 209B | C:hydro_magic.rs G:water_spell.gd S:fluid_inject.glsl | `prepare_spell(caster,source,shape,energy) → Injection`，保留水源或显式造水成本和冷却。取水、导流、水球、冻结/解冻共用 205 票据与碰撞。冲量来自实际接触，先扫掠遮挡；取消、施法中断退未执行份额 | C+M 隔墙不推箱，斜撞有转动，穿过明火会灭火且失水，重复 cast 不重扣。不同帧率与子步总注入量相同 |
| 210A | S:fluid_depth_splat.glsl S:fluid_bilateral_blur.glsl S:fluid_composite.glsl G:water_optics.gd | 按有效流体域生成 front、back、thickness、速度及遮挡，反向 Z 逆投影，窄域双边滤波、法线重建、折射深度拒绝、Fresnel 与 Beer–Lambert。薄股、交叠液层与屏外补域各有路径。相机跨面做介质滞回 | M 从正侧背、下方、入水和双层洞穴看同一股水。厚度随路径单调、前景不漏、相机切换无残影。无真实深度禁显示假幕 |
| 210B | S:water_caustics.glsl S:river_surface.gdshader G:water_lighting.gd G:submersion.gd | `project_caustics(surface,light,receivers)` 按折射光线足迹、遮挡与光程约束能量，水下全反射、体积散射和水线。远场位移来自 SWE，波源取入水冲量和船尾迹，岸壁有反射。焦散只投有效湿面 | H+M 非水域、夜晚、屋顶遮光时无焦散。水下切音频和呼吸，驶近接缝波峰连续，关闭光学不改变水量 |
| 211A | C:fracture.rs C:structure.rs C:voxel_edits.rs | `plan_edit(brush,revision) → EditSet`，材质强度、锚点和连接面组成支撑图。破坏/建造脏砖向邻区扩散，连通分量、承载超限和断裂按稳定次序结算，未知邻块先取支撑摘要。物资守恒，碎片同 ID 不双掉落 | C 拆非承重饰件、最后承柱、跨砖拱桥、邻块休眠、封洞重建。挖穿池底更新水密，取消编辑不丢资源 |
| 211B | G:destruction_scene.gd G:collision_swap.gd D:terrain_edits_node.rs | `stage_patch(EditSet) → SwapToken`，异步装网格、碰撞、导航、声遮挡、流体 SDF 与房间修订，物理帧安全点一起换。大碎块成 Jolt 刚体并可休眠固化，小屑只作表现。只依赖已发布的 EditSet 规范 | H+M 同帧踩面、挖洞、跨域取消、乱序完成、物体被夹。不可见碰撞墙和空踩均拒收，渲染失败保留原场 |

**M2 数值门槛。** 207 两席共享预先冻结的布局。CPU/GPU 边界使用 little-endian、16 B 对齐的 `Header{layoutVer,epochLo,epochHi,tickLo,tickHi,seq,substep,count}`，各段给 stride、长度和单位。每批 4 个 vec4 记录体键与标志、接触点及过面质量、线冲量及子步时间、角冲量及能量，键用 uvec4，不在 float 里运送 ID。204A 预先定义 `EditSet{scope,baseRev,rev,bricks,colliderChanges,portalChanges,waterRevision}` 数据协议。跨席用固定向量，不在同波读取对席未合代码。

- 水账 `初始 + 外源 + 获准造水 = 当前液体 + 冰 + 水汽 + 在途 + 已排出`。内部溢流只挪账，蒸发若已出界计汇，不能两算。每次提交整数毫克误差必须为零，舍入残值随边保存。GPU 渲染采样独立报偏差。60 秒无源封闭试验建议求解质量相对误差 ≤0.5%，以初始量为分母；空域零凭空水。未满足先查越界与量化，禁止改 HUD。
- 一维参考波速 `sqrt(g h)`，SWE 满足 `dt ≤ CFL × dx/(|u|+sqrt(g h))`，二维按两方向谱半径和。MPM 同时考虑材料声速、边界速度、核覆盖和每步最大位移。网格累加按 `上界贡献数 × 单项绝对上界 × scale` 预证小于有符号范围，溢出前拆批再归约。单位以 kg 和 m/s 为准，报告近场粒子数与单粒质量。禁止把 M0 粒子 w=1 和 0.14 L 同时当真。
- 同槽以 30/60/120 展示帧、1/2/4 合法子步比较 60 秒累计入水、轴角冲量与输出功。静水平衡不漂、单步碰撞等反冲量、零流无持续净输出。建议解析浮力误差 ≤5%，加密后误差收敛，近零量用绝对容差。纯视觉档切换后重放同一主机输入，领域摘要必须相同。任何 NaN、双计或隐藏夹断直接拒收。

**流固对照实验。** 设每个流体接触在相同参考系记录 `Δp=m(v_after−v_before)`，刚体总线冲量为 `−ΣΔp`，轴向角冲量为 `axis·Σ((x−pivot)×(−Δp))`。子步已经积分的冲量禁止再次乘整帧 dt。把 Jolt 叶片的 `v_body+ω×r` 反馈给下一物理步的边界。回读延迟超过允许的物理步数时，主机按同票参考解结算并标明接管点，此后抵达的 GPU 结果只记诊断。暂停、回放与退场都要清已作废票。验证木箱使用 `ρgV_submerged` 的静浮力与实际排液量，水车使用 `Στ·ω·Δt` 的有符号净功，扣除初末转动储能，不能用绝对转速或未清零的上一帧力矩计产。

**以水磨为跨系统验收件。** 缓慢抬闸使上游减少量等于下游、局部域和在途增加量。轴带负载后加工进度按可用功累计，停水后只有剩余惯量可供能。把同一批谷物磨完只能出一批粉。破坏墙体后下一拍开始漏水、浸湿燃料并改变导航，运粮人改道，备用磨坊接单。M2 验到负载与功，M3 用同一事件号核库存、价格和目击，M4 则在跨区迁移、休眠和回滚后重验同一条链。

| 席 | writePaths | 实现、接口与不变量 | 验收码与反例 |
|---|---|---|---|
| 212A | C:chemistry.rs C:material.rs C:fire_front.rs C:surface_state.rs | `react(CellState,neighbors,weather,dt) → ReactionDelta`。热量、湿度、燃料、氧供与导电图驱动点燃、炭化、蔓延、沸腾、结冰、油浮与腐蚀。规则有优先级、耗量和因果号，下一代边界排队，禁止反馈死循环 | C+J 从 StatusEffects、SurfaceFrame 与 M0 chemistry 取选例。湿木、干草、油面、导电链、冰桥，重复更新不生能，邻接顺序反转相同 |
| 212B | C:weather_cells.rs C:plant_cycle.rs G:vegetation_instancer.gd S:vegetation_wind.gdshader | `climate(region,tick) → WeatherFrame`，风矢量、太阳、云量、雨雪通量、遮蔽、积雪与融水。`grow(plot,degreeDays,moisture)` 由种子与日界推进。脚印/弯折场只显示，采集进原子租约 | C+J+M 比 PlantDevelopment、SurfaceFrame。屋内不积雪、反风、旱季、重载生长期、重复收割。17 个影响源无槽位跳变 |
| 213A | G:atmosphere_controller.gd G:weather_volume.gd S:seed_clouds.gdshader S:seed_mist.gdshader | `apply_frame(frame,tier)` 投影热量、温度、世界风向、副虹和体积档。太阳、云平流、山谷雾、烟羽、局部 FogVolume 与遮蔽光源共享天气。烟按温差上升、受风与门洞交换。历史帧遇传送、开门或换档失效 | H+M 日夜、静风、暴雨、室内窗边、热源与熄火。对照雾开关、光柱、云影帧耗，暂停不二次积分 |
| 213B | G:vfx_pool.gd G:effect_routes.gd S:seed_soft_particle.gdshader S:seed_particles.gdshader | `emit_event(id,material,energy,normal,velocity,age)`。撞水、破波、雾化、水汽、泡沫、火星、火焰、冰屑、粉尘、雨雪、法术与命中分池。GPUParticles3D 用代理 SDF/高度碰撞，深度软交、速度拉伸和寿命曲线。Jolt 仅处理可交互实体 | H+M 同事件只发一次，粒池满优先让路，重用无旧拖尾。近墙无硬切圆片，泡沫随流衰减，远处合批不更改伤害 |
| 214A | C:cloth.rs G:cloth_rig.gd S:cloth_constraints.glsl | `ClothAsset{rest,pins,stretch,bend,seams,thickness}, advance(pose,wind,colliders,dt)`。XPBD 固定步、顺序稳定，身体胶囊/装备 SDF、边界自碰、湿重冻结、传送复位。近景软区，远景骨骼/风场，切换保持钉点 | C+M 旗、帘、披肩、被面四基准。钉点不漂，运动穿墙、超伸、负面积、披肩进颈均报。脱下释放缓冲 |
| 214B | C:acoustics.rs G:spatial_audio.gd G:acoustic_portals.gd | `propagate(SoundEvent,PortalGraph) → Heard[]`，声强、频带、介质和材质损耗。音频端按开口路径和射线更新低通、混响、遮挡平滑与声源优先级。AI 只读源事件传播，无设备也可运行 | C+H+M 同音量跨门、厚墙、水线、上下楼。静音后 NPC 警觉不变，检左右定位、可懂度、抢声、卸载静默 |
| 215A | C:terrain_jobs.rs G:terrain_streamer.gd D:chunk_jobs_node.rs | `request(ChunkKey,lod,sourceRev,epoch) → JobId`。任务入队、取样、构网、烹制、待提交、驻留、退休。去重、取消、背压和预取分优先级。线程只传底层数组。提交前复核邻区修订，保留旧碰撞至替换 | C+H+M 快速折返、传送、读档、双人跨区、冷缓存，检查过期成品零提交，测上传帧时和队列最高水位 |
| 215B | G:surface_library.gd S:seed_surface.gdshader S:seed_glass.gdshader G:kinetic_binding.gd | `bind(part,material,ports) → Binding`，统一潮湿、积雪、热、霜、焦化、局部发光、彩窗、半透明与软胶。`drive(axis,pivot,limit,load)` 给门闸、吊桥、风车、钟表分来源。非动力展示才允许时间曲线 | H+M 近夜窗、玻璃重叠、湿木暗化、史莱姆、负转向和卡门断电。禁独立水车假转与每帧新建材质 |
| 216A | V:physics_yard.tscn G:physics_yard.gd G:physics_hud.gd | 实例化 M1 主场景的可复用子树，只装一个运行时。绑定 205–215。`play_scenario(seed,steps)` 让玩家开闸、盛水、泼灭柴火、冻桥、破槽、转磨、复建、再读档。HUD 区分实测水量、求解估值、输出功和已用能 | H+M 玩家真实键位和脚本用同一命令路径。雨夜读档和改道后重载一致，卸载无悬空任务 |
| 216B | P:measure-seed-physics.mjs E:physics-reference.mjs | `compareSeries(reference,run,units)`，解析水箱、静压、堰流、波前、力矩与阻尼曲线。读宿主输出序列，对照 §3.3 和硬件时序。只读报告，缺帧、单位错、异常值必须失败 | J 合成已知错误能报到 tick 和边界，接真实 yard 记录复核。先守恒与交互合格，后调整质量和目标帧时 |

### 3.4 M3 可连续玩一局的 The Seed

**共用实玩剧本。** 从标题建新档或载旧档，进港找工作，城外扎营遇警报，队友负伤退位，借水停火、修磨，商路中断引发价格变化，消息跨区传播，结伴进深井，战中断线恢复，撤退或结算，换副职后睡一夜重进。相同输入再跑规则对白、无声和低画质。对照世界差量、各玩家私有回执和获准的视图，失败项可以精确定位到命令与系统。M2 没有通过物理验收时只准补迁移，禁止以内容扩充冲销。

**领域交接。** 301B 的 RuleBundle 给出 `{namespace,version,dependencies,archetypes,rules,locales,sourceRefs}`。随存档冻结内容摘要，卸包或降版先在候选世界跑引用、任务与物品溯源预检。302A 提供原子移动 `Transfer{lot,qty,from,to,reason,rev}`，303A 以工单和配方声明投入、工序、燃料、工具磨损、废料和产出，303B 只消费已提交批次。204A 先冻结同伴席位端口的 reserve/commit/release 签名，305A 调用，305B 实现，与 302A 的现场座椅租约严格分开。价格以最小币单位结算，税收、运费、损耗分账，价格采上一个完整交易周期的供需，不能让本拍订单决定自己的报价。307B 以 216A 的实际供能事件计生产，不读水车动画角度。

**NPC 例程。** 感知→可知事实→短期记忆→目标候选→能力与路径过滤→评分→申请租约→执行→反馈。候选含 `{need,utility,cost,risk,deadline,interruptMask,evidenceIds}`。统一量化后先按分数再按稳定 ID 排序，策略需要随机时才消耗专属流。紧急事件先保存可恢复工单并释放可争用座位。谣言保留直接见闻和转述两条证据链，同源传闻不能刷高置信；亲见反证按来源修正。战线每个供给周期先结运输再分配兵力，进军与撤退用不同触发区间。每条策略至少给一个跨域反例和一条从输入到后果的因果链。

| 席 | writePaths | 实现、接口与不变量 | 验收码与反例 |
|---|---|---|---|
| 301A | C:launch.rs G:play_controls.gd G:session_frame.gd V:launch_menu.tscn | AM、AZ 的原生入口。`prepare_launch(mode,options,saveHeader) → Candidate`，`bind(scope) → Lease`，`finish(frameId,epoch)` 一次。标题、设置、选人、新建/载入/联机、暂停、入地下和退场各有许可。切换先取消旧输入与请求 | C+J+H 对照 launch_policy、SessionFrame。无角色等待，缺能力、旧帧、重复输入、预检失败保留旧局；联网、模型和实验项默认关 |
| 301B | E:export-world-cards.mjs L:rule-bundle.mjs C:registry.rs C:rule_pack.rs | `compileRegistry(layers,packs) → RuleBundle`，语言键、世界卡、物源、材料、习性、配方与依赖图。`review(bundle,save,features) → Agreement`。显式 namespace、版本、引用、内容摘要、权限与上限。只读声明，不执行外来代码 | J+C 比 world_registry/index、WorldCompatibility。5 层 7 表，物种 70 仅为当前夹具值。卸包缺引用、相互依赖、同号异义拒绝。另一题材小包无需改内核 |
| 302A | C:atomic.rs C:inventory.rs C:leases.rs C:atomic_scene.rs | 按 `src/world/interaction/AtomicSpec.js` 精确映射 display、surface、cargo、storage、input、output、fuel、seat、rest、station、counter、text、light、control、door、water、resource、passenger、helm、clue。`reserve(port,actor,rev,expires)` → 签租约 → 复验范围/扫掠/容量/重量 → 提交或撤租 | C+J 对照 portVerbs、AtomicWorld。采收从端口到角色，取放反向，坐卧锚点不能放物。末件争抢、断网、租约过期与坏姿态拒绝 |
| 302B | C:world_gen.rs C:region_scheduler.rs C:dormant_region.rs C:nav_graph.rs | `activate(scope,watermark), advance_until(tick), migrate_entity(id,from,to)`。多区按事件日历推进，近区细步、远区聚合不跳过边界。多层导航节点带坡度、介质、净高、门权和修订，跨区移交先预留后转移 | C+J 对照 DormantRegion 与生成流，零日休息幂等。穿门时坍塌、冻桥消融、跨层同坐标、两端同时唤醒，单一身份、无幽灵 |
| 303A | C:dining.rs C:production.rs C:profession.rs | `complete(job,inputLots,tool,actor) → CompletionReceipt`。事件、份额、来源、时间和数量按原七字段回执映射。餐次 command 与 serving 双索引同事务持久化。切副职要安全、无生产、合资格、精确护照，累积高水位只向前 | C+J 录 DiningSessionCoordinator、ProfessionProgress、Roster，单独列旧缺陷。冷重载重复宴席、免费配方、同号异源、已吃完份额、失败撤销与旧经验基线 |
| 303B | C:economy.rs C:market.rs C:logistics.rs | `quote(offer,viewer,tick) → Quote{id,price,stockRev,expiry}`，订单冻结成本，复检后原子转账。矿材→工具→农作→研磨→烘焙→市场，商队有路线、运时、载重、损耗和工资。价格据库存/需求平滑、有上下界，空转交易无收益 | C+J 对照 ResidentTradePort、EconomyWorld。两人抢末件、报价过期、闸停缺粮、路线绕行、税费与现金守恒，七日细步对休眠摘要 |
| 304A | C:personality.rs C:memory.rs C:rumor.rs C:relationships.rs | `MemoryKey{world,owner,target,event}, Evidence{origin,observer,place,tick,visibility,confidence,hop,parent}`。记忆带来源与遗忘，传闻沿实际接触和行程传播，按根去重、衰减、纠错；关系有方向和无损保存点 | C+J 比 HiddenAffinityAndNpcLifeAI 与证人链。A→B→C→A 不放大，隔墙、跨世界、隐秘来源、死者不得造目击；回滚恢复所有索引 |
| 304B | C:ecology_ai.rs C:needs.rs C:daily_jobs.rs C:causal_trace.rs | `plan(actor,perception,needs,offers) → Intent{score,reason,target,until}`。生存、职业、作息、好奇、恐惧、习性和关系择优，保留中断栈与迟滞。使用声源、视线、实物座位与食物租约，受惊先退再择 | C+J 录 CampSimulation、生活 AI 与 ActivityMatrix。围火分食被警报打断、断肢撤回、鹿耳扬起、霜夜求暖、未目击不全知。关闭追踪结果不变 |
| 305A | C:resident_protocol.rs C:resident_authority.rs C:resident_actions.rs | AI 的 `admit(peer,envelope) → ResidentIntent` 与 `prepare_interaction(view,intent)`。talk/trade/recruit/fight 加 leave，交易询价与接受分离。绑定真实租约、距离、阵营和可见性。只给请求者私有结果 | C+J 对照 resident_protocol、ResidentAuthority。掉线、死亡、sweep 后立即失效 recruited 缓存，过期报价和伪身份不写；提交后网络失败只重发 |
| 305B | C:party.rs C:raid_seats.rs C:companion.rs | `reserve_slot(party,member,ttl) → SeatTicket`。自由邀请、拒绝、同行、离队、倒地、阵亡、短时失联保席、过期释放与带伤归队。四队各六，NPC 与人共额度。指挥者由真实座位授权，招募不绕过个体意愿 | C+J 对照 resident_party_port，满员第 25 人拒绝，断线不重复招募，伙伴与世界居民同一身份，二次结算零发放 |
| 306A | C:taxonomy.rs C:species_registry.rs C:evolution.rs C:growth.rs | `resolve_role(tier,capabilities,previous)` 和 `preview/commit_evolution(request)`。图无环、命名权与辖区、距离、证据、催化物、唯一席与体型适配一次提交。临时形态单独覆盖，到期恢复，伤残不改永久职业 | C+J 对照 RolePolicy、EvolutionRules、GrowthRuntime。混编营地、T4 竞争、命名失权、失败回退、同日重复、野外休眠个体与旧档 RNG |
| 306B | C:factions.rs C:warfront.rs C:campaign.rs | `plan_front(polity,region,supply,claims) → Orders`。贸易受阻、征粮、民心分裂、内战、停战与跨区吞并按阈值与滞后演化。驻军、商队、难民有守恒来源，边界分歧由同序裁决。私有贡献与公共归属分开 | C+J 复放 WarfrontTransaction 与 RegionDeltaStore。同一地块双重进军只结一次，断粮撤军，休眠跨区无重复占领，和平恢复供给 |
| 307A | E:export-quests.mjs L:story-graph.mjs C:quest.rs C:quest_graph.rs | 按 §1.2 枚举真实包，`compile_story(topology,registry)` 检 Quest/Series/Arc/Storyline、结局和冷却。`on_event(evt)` 执行发现、接拒、追踪、目标、失约后果与后续。触发 ID 来自 QuestDiscovery，固定内容与可复用生成器分离 | C+J 对照 QuestTopology、SeedQuestSchema 和导演。10+ 任务链可达，前置任务间 AND、同任务结局 OR。截止同拍、任务专用素材缺失、死路及重领拒绝 |
| 307B | C:world_life.rs C:estate.rs C:harvest.rs C:trade_routes.rs | `schedule_work(worksite,crew,lot)` 将农牧、渔猎、采矿、烹饪、锻造、店铺租赁、营地、商会和航线接 302–305。批次带所有权、保质、温度、来源和责任人；船舶取 208 浮力和真实驾驶席 | C+J 比生产、渔获与店铺回执。一个订单从田到餐桌，有税单、失败换料与坏天气延误，离线结算一次，受雇者死亡需改派 |
| 308A | C:deepwell.rs C:apex.rs C:loot.rs C:campaign_rewards.rs | `enter_floor(run,floor,party), settle(encounter,proof)`。百层深井、巢穴探索、顶级怪物迁徙、唯一掉落和遗物来历。公开 op、entity、路径和文本只用不含身份的 encounter/slot 号，私有贡献表独立 | C+J 比 ApexMonsterEcologyService、HundredFloorDeepwellService 与修正向量。跨层撤退、击杀同拍掉线、公共页全字段隐私、宝箱复开 |
| 308B | C:combat_tactics.rs C:raid_planner.rs C:formation.rs | `decide(senses,cooldowns,role,orders) → TargetAndAction`，智力分层与习性独立。集火、护卫、拉扯、包抄和水油陷阱均看实际路径、友伤、指挥权和可用肢体。玩家可覆盖自己的自动策略 | C+J 对照 CombatChoices、LiveEncounter 和四队决策。目标/动作观察分离，盲区不作弊，射手断臂换招，缺席指挥者不发令 |
| 309A | C:combat.rs C:action_timeline.rs C:combat_rules.rs C:encounter.rs | `queue_action(actor,skill,aim) → ActionId`，预备→生效窗→恢复→结束。检定、优势/劣势、豁免、资源、掩护、反应、打断、威胁和元素同一规则。主动暂停、回合、实时在屏障切换，`end_encounter(reason)` 幂等 | C+J 对照 CombatClockController、CombatActionPipeline、CombatImpact。生效帧切换不双判，弓箭抛射、施法中断和长休不重置未结回执 |
| 309B | C:dialogue_policy.rs D:local_dialogue_node.rs G:dialogue_settings.gd G:dialogue_http.gd | A16。本机显式许可，先出规则句。`suggest(allowedFacts,style,epoch) → fallback`，后台只向指定回环字面量、端口与固定路径调用已安装量化模型。候选只影响下次展示，随撤销、切人、战斗和进房取消。无工具调用、重定向、原文和身份外发 | C+J+H 对照 LocalNpcLlmAdapter 与 23 §6。550 字输入、1024 字外层上限、42 字合法句、首内容 600 ms、总计 1400 ms。超时、无模型、假事实、异代、越界均回规则；实测模型名、量化、冷/热延迟和内存，不打包未授权权重 |

| 席 | writePaths | 实现、接口与不变量 | 验收码与反例 |
|---|---|---|---|
| 310A | G:player_controller.gd G:interaction_ray.gd G:combat_camera.gd G:player_input.gd | `sample_intent(input,focus,camera)`，输入映射区分移动/攻击/建造/菜单，支持手柄。角色胶囊、坡阶、攀爬、游泳、潜水、翻滚、命中停顿与 1P/3P/战术切换。相机命中点还须从角色出手点验视线 | H+M 近门、低梁、斜坡、入水、瞄准和角色反向移动。UI 聚焦不误击，越肩看得见却被墙挡时不能命中 |
| 310B | V:encounter_hud.tscn G:hud_controller.gd G:encounter_hud.gd G:combat_feedback.gd | `present(encounterView,selection)`，HP/护盾、行动点、冷却、资源、命中预测、危险区、施法条、队友命令、目标切换和无障碍提示。预览只读，选择→瞄准→待确认→已结算/取消。音效、震动、技能轨迹只消费已发布动作号 | H+M 预览零 RNG，连续快按只发一次，回合排序可见，失败返原因，切模式保选中对象和真实消耗，测输入到反馈延迟 |
| 311A | E:export-room-kits.mjs L:room-survey.mjs C:room_kit.rs C:room_layout.rs | `survey(partGraph) → RoomKit{floors,openings,clearance,support,slots,approaches,revision}`。393 栋先冻结旧 ID 对照，再按可进、外壳、遗迹、已替代和缺失分层。用实测楼板、门窗与楼梯建图，种子摆设避开逃生、开门扫掠和工作面 | C+J 比 RoomKit、ApertureSurvey、InteriorFurnishingRuntimeAdapter。多层、异形、0 门、数字楼层冒充高度、最后通道被挡。393 逐条有结论，未能进入不得签室内 |
| 311B | C:action_vocab.rs C:body_capability.rs E:export-motion.mjs L:motion-contract.mjs | `compile_motion(family,rig,proof) → MotionSet`，`resolve(activity,context) → Cue/Gap`。49 个族群卡对应真实模型，86 键/14 通道/43 原语，双侧链与附肢按根分离，能力含姿态、断肢、占手、表面和证据。私有 wrapper 只导已证明语义 | C+J 比 CreatureVocabulary、ActivityMatrix、BodyBindings。五种缺链、断肢、无颌、无锚点、无技能均显式拒因。蛇形不默授游泳，灵体不默授冲锋 |
| 312A | G:room_stream.gd G:fixture_controller.gd G:room_customizer.gd V:workshop_room.tscn | `hydrate(room,revision)` 按门区加载家具。替换窗、百叶、栏杆、墙纸、地板、柱、门、旗与招牌先试装再交换。保留原子端口、物品 UID、占座、铰链和楼层连接。室内热源、声学与照明跟同一开口 | H+M 入屋、开柜、取放、换窗、点炉、坐卧、上楼、离开再回来。破坏承重件需重审空间修订，断线撤租不丢物品 |
| 312B | G:creature_animator.gd G:skeleton_pose.gd G:contact_ik.gd G:facial_channels.gd | `bind_skeleton(nodes,MotionSet), sample_pose(cue,t,contacts)`。bind pose→步态→习性与装备→接触 IK→约束→眼、耳、口型及表情。刚性骨片与 SkinnedMesh 分路径，给趾端、嘴、翅和武器独立局部空间 | H+M 实测狼、蛙、翼兽、双螯、鹿与无耳种。接地阶段保现有 1 mm 容差，超差拒绝。口腔闭合、四段折翼、17 表情、武器轨迹、克隆不串骨 |
| 313A | E:fit-wearables.mjs L:body-cage.mjs L:garment-validation.mjs C:outfit.rs | `fit(restBody,garment,profile) → Fit{bindSpace,weights,clearance,pins,coverageMask}`。按身型笼、接缝和层序变形，甲片整体刚挂、软布连续权重。保留肩胯 pivot，重新算法线切线。帽顶闭合，袖口有厚度，合法开口显式声明 | J+C 合成高矮胖瘦、披风与盔甲；无顶空管、逐面错位、负权重、错轴心拒绝。未授权 287 件不批改 |
| 313B | V:journal.tscn G:journal.gd G:dialogue_view.gd G:life_panels.gd | `bind_player(audience)`，传闻、委托、接受/拒绝、追踪、限时与归档，模糊区域不提前暴露解法。职业、名权、仓储、配方、商铺、阵营、成员伤情与离队用同一回执刷新。正文走原语言键与术语表 | H+M 只追踪一项、不强塞路过任务，读档恢复时限，关系和私密情报不随界面泄漏，键鼠与手柄可完成一单 |
| 314A | G:wearable_fitter.gd G:avatar_rig.gd V:outfit_lab.tscn G:outfit_probe.gd | `equip(actor,fit,layer) → MountLease`。按原骨架局部坐标挂件，覆盖测量通过后只隐藏完全遮住的体表小片，保留内壳、领口和接缝。走、蹲、举臂、骑乘、受击接 214 软区，切 LOD 不重排骨索引 | H+M 多方位深度/ID 遮罩射线测透空和穿插，覆盖区背景泄漏为零，故意开口不误判。港灯巡守只作高级反例；原 pivot 仍在、脱装完整恢复 |
| 314B | C:room_protocol.rs C:audience.rs C:resident_stream.rs C:replication.rs | AV 的 `negotiate(hello,catalog)`、`project(scope,peer,cursor)`、`accept_page(page)`。复用 resident_actions_v1、公开行/私有信封、墓碑与剪枝快照。按会话鉴权与目录能力交集裁剪。分片只有全数通过才能原子替换 | C+J 录 RoomCapabilities、ResidentProtocol、ResidentStream。重复/漏页、旧代、跨房、旧客、公开页混入护照或线索均拒绝。重连不得复活死者 |
| 315A | D:room_node.rs G:net_session.gd G:enet_transport.gd G:room_admission.gd | `Transport.open/listen/poll/send/close`，ENet 主机由真实 sender 绑定主体，可靠有序指令和回执、独立可靠补帧、丢旧位置通道。握手校版本、建角色、证明权限后才入场。局域网显式允许，外网需认证加密传输 | H+M 两个独立进程交换投影。越权开门、异版、速率超限和超大页拒绝。断开清 peer、订阅、定时器和端口 |
| 315B | C:host_arbitration.rs C:reconnect.rs C:command_guard.rs | `accept_authenticated(principal,cmd) → privateReceipt`，验证所有权、输入频率、移动边界、冷却、距离、视线、库存和席位。恢复票据由宿主安全随机源提供，绑定 room、epoch、主体、水位与期限，单次兑换。领域内只存不可逆引用 | C+J 对照旧主机命令与补帧，重放已提交交易、同号异载、断线后改代、过期重入、传输失败不重复生效。房主本机同样走仲裁 |
| 316A | G:room_resident_binding.gd V:resident_panel.tscn G:resident_panel.gd G:party_view.gd | AW 的 `open_resident(target), submit_verb(intent), reconcile(receipt,page)`。询价、范围、报价倒计时、招募席、敌意提示和拒因可见。房客只读投影，待确认禁重按，断线冻结，离场撤订，无单机回落 | H+M 双端争抢最后物品与伙伴，重连保留成功回执，旁观者不能读取私价。撤销、换房、失焦后无旧面板操作 |
| 316B | G:steam_transport.gd G:platform_services.gd G:steam_lobby.gd | `Platform.available/identity/invite/verify_ticket/drop`，Steam 大厅仅发现，认证票据与可靠消息通道另建，映射到相同 Transport 和主机裁决。平台回调经主线程队列，丢失平台权限先停写。插件缺失只显示不可用，不静默公网 ENet | H+M 合成 provider 验状态机，真实插件验双账号邀请、拒绝、过期和退出。无 SDK/账号只签合同，不签 Steam 互联 |
| 317A | C:region_transfer.rs C:world_checkpoint.rs C:sim_log.rs | `barrier(tick) → Checkpoint`，统一活跃/休眠区、流体在途、战斗、关系、商品、租约和 RNG。区间 outbox 与 inbox 有配对序号，单份所有权。日界后果按事件时间，不按当前帧顺序 | C+J 对照跨区、休眠和 SessionSnapshots。跨日同时迁移、提交前后断电、延迟施法、私密事件分线恢复，快照无半笔交易 |
| 317B | G:prediction.gd G:sync_client.gd G:party_recovery.gd | `reconcile(authoritativeTick,inputAck,snapshot)`。本机位移有限预测和重采样，战斗结果、物品、NPC、流体和破坏按主机修订。补齐所有必要域再解除输入锁。旧修订禁止刷屏和回滚奖励 | H+M 乱序位置、补帧期间换区、回滚瞄准、重连遇地板已塌，客户端安全点重定位；统计纠偏幅度与恢复时间 |
| 318A | V:seed_game.tscn G:seed_game.gd G:session_composition.gd G:scene_transition.gd | BA 的实际组合入口。标题→创建或读取→授权→区域→人物→交互→战斗→结算→保存→退场。装配 301–317 所有服务，复用 216 组件，不嵌入第二个会话。检查真实按键、设置、音频、选角、错误恢复与 HUD 消费 | H+M 同一局跑 §3.4 剧本好坏两支。无模型、离线、低画质、缺扩展或异版的许可边界可见。旧会话释放后回调为零 |
| 318B | P:check-native-room.mjs G:room_test_peer.gd G:room_net_metrics.gd | AY 的 `--self-check / --loopback / --soak`，驱动真实 315–317 节点，按脚本注入延迟、重排、丢帧和旧票。记录各方可见投影摘要、连接、内存、水位、复原时间与带宽，不保存身份或凭据 | J+H 先合成再多进程，两个以上裁剪周期。以错误投影校验探针确实报错，结束进程自行释放监听，第二次可用同端口 |
| 319A | G:raid_scenario.gd P:measure-raid-session.mjs | `run_matrix(players,npcs,transport,profile)`，分 1/4/12/24，人补 NPC 与全真人端分别统计。四队跨区接敌、抢末件、失去指挥、团灭与唯一领奖。主机不能直接写房客命令 | J+H+M 用 318 成品真进程，断网再连与中途退出。主机和玩家各比自己的投影，不要求各玩家私有散列相等。证据分机器人、进程、真人 |
| 319B | E:record-seed-campaign.mjs C:campaign_replay.rs P:compare-seed-runs.mjs | `replay(checkpoint,acceptedInputs,externalSamples) → TickHashes`。定位首个分歧到系统与实体。固定录像回放七日含昼夜、战线、NPC、交易、换职、离场重入，区分旧 JS 对照段与原生新段 | C+J 同轨迹 1/多工作线程，跨平台比整数与规范摘要。删一条跨区事件必须报错。外部输入丢失不可伪造 |
| 320A | G:playthrough.gd V:campaign_check.tscn G:access_options.gd | `run_route(routeId,device)` 通过生产输入跑新手引导、任务、生活、召集、战斗、重载。无障碍、重绑、字号、字幕、色弱标记、震动与镜头晃动开关同路验证 | H+M 连玩一局，无控制台造物与强跳。切语言不改 ID，键盘与手柄都能恢复菜单，观测长期泄漏 |
| 320B | P:check-seed-coverage.mjs L:seed-consumers.mjs | `verifyCoverage(checklist,manifest,runReports)` 列行为→生产入口→用例→实机证据→缺口。旧 7 席按语义验，不启动 JS 计划。重放覆盖、拒因、存档字段、隐私和禁用能力分栏 | J 故意删一项入口、错报机器人为真人、模型缺失报通过、只挂 HUD 无回执必须拒绝。输出 M3 可玩与留待 M4 范围 |

**联网与对话契约。** 旧 `src/network/routes/ResidentProtocol.js:33–74` 的意图 ≤4096 字节、分页 ≤65536 字节、行和墓碑各 ≤256、拆分快照 ≤64 块继续生效。它们是逻辑层限额。传输端按协商的有效 MTU 再分片，限制并发重组、超时、解压后总长和未确认队列。可靠商业操作不可丢，拥塞先减远处位置频率，再触发快照，仍超预算则显式停止加入。服务端拒绝客户端自报命中、钱、位移结果、名权或席位。公开 ID 由主机分配，禁止拼接私有标识再截断。P2P 主机对恶意房主没有独立裁决能力，跨档竞争性奖励单列来源与信任等级，未验证不进入可信经济。

`Offline → Handshake → Admitted → CatchingUp → Live → Suspended → Resume/Resnapshot → Live/Closed`。恢复保席与原子端口租约分开，断线释放现场占用。快照确认到同一水位后才回放更高序号。主机退出先保存并通知，默认不做无证据的主机接管。回环建议 100 ms RTT、20 ms 抖动、2% 丢包、30 秒断路和两次剪枝，另测超出恢复期限。无可控限流工具时记录实际条件。日志按域计每玩家上下行、最老未确认年龄和重同步次数。LLM 仅在单机主动许可后向配置的本机回环服务发送获准事实，首条兼容 `/api/generate`，禁止凭据、跳转、探测、远程代答及设置随存档传播。可撤销可禁用，关闭时零连接。

### 3.5 M4 全库、主城与历史世界

**先建资产账再谈数量。** `src/content/packs/manifest.json`、真实 catalog 的最终 entry.id、同 ID 覆盖链、非清单 complex 模块分开取证。统计 `(pack,entry,variant,part,sourceHash)`，素材版本、原世界 ID 与展示别名分开。2700+ 是量级。全库导出指每项有明确归宿且所有获准项实际可读，禁止把禁用、纯数据、失败或未收到的 ZIP 计成可运行模型。运行期只消费签过摘要的根索引。大批导出和解包在宿主临时输出目录执行，绝不随源码 ZIP 携带全库。

| 席 | writePaths | 实现、接口与不变量 | 验收码与反例 |
|---|---|---|---|
| 401A | E:catalog-inventory.mjs L:source-graph.mjs L:neutral-bounds.mjs | `inventory(manifest,catalog) → SourceGraph`，解析 override、变体、引用、隐藏与激活状态。对 10 个 p3w 与 2 个 at4 用纯数据局部/世界 AABB 变换适配 Box3，空盒不报零尺寸成功，输出逐 ID 差异 | J 旧实现与中立实现比位置、旋转、bounds、挂点、轴心。冒用文件名、大小写碰撞和失联主 ID 拒绝 |
| 401B | L:neutral-geometry.mjs L:neutral-loader.mjs P:check-neutral-packs.mjs | 为三个 mastercraftPart1 转 BufferGeometry/Attribute 为 `Primitive{positions,normals,colors,uv?,indices,groups,transform}`。检查 componentType、normalized、stride、drawRange、局部原点及释放。128 数学类测四元数顺序与变换 | J 真实几何与纯数组面序、法线、每组计数和释放一致。动态未知 API 报 entry 和调用点，不能回传空 Mesh |
| 402A | P:check-asset-quality-regression.mjs L:detail-metrics.mjs | `measureBuiltHandle(handle,grid)` 分唯一存储、实际实例、变换后包围盒与支撑面。缓冲区身份含 backing、offset、stride、count、布局；包装对象重复不得双算。世界变换逐层组合，活动件局部负 y 不直接判悬空。区分 legacy 和 atlas 指标 | J 共享数组父子、两个真实实例、切片、索引复用、悬挂门、真穿地、色阶丢失。历史样本和 detail_regression 双报，禁止借减顶掩盖降粗 |
| 402B | E:convert-water-layouts.mjs L:cavity-survey.mjs L:fluid-ports.mjs | `surveyLiquid(entry,parts) → Candidate[]`，合并 waterLayout、waterFeatures、cavities 与语义液体证据。保留原件，生成可逆剥离掩码、材质和开口表。逐候选分 dry、removable、ambiguous、leak、recipe。激活仅限认证闭壳 | J 三件 spike 加多层相叠、蓝玻璃、油槽、排水阀、连池、破壁。按每个池核首漏点和容量，不得只做水平环检查 |
| 403A | E:bake-catalog.mjs L:build-cache.mjs L:atomic-publish.mjs | `bake(selection,platform,mode,resume)` 消费 202、203、401、402。key 含所有传递依赖、语义表、变换、版本、配置与平台。按内存限并行，临时写、校验、rename，最后交换根索引。失败沿用上一完整索引，支持清理孤儿清单 | J 冷/热、打断、单依赖改变、坏缓存与余盘不足。二次零变化重烘 0，修改共享材质仅重烘逆依赖闭包，重跑摘要一致 |
| 403B | E:export-nonphysical.mjs L:preview-routes.mjs G:content_resolver.gd | `resolve_use(entry,capabilities) → Physical/Effect/UI/Data/Blocked`，复用 WorldAssetPolicy。天气、水景、表情进真实驱动，故事、政体、衣橱、规划、海遇分别进手札/地图/试穿/场景事件。缺演示能力隐藏且有理由 | J+H 150 为历史对照，42 天气水景与 17 表情逐项核能力，剩余 91 按实际复核。纯记录不能当实物，工程桩不露默认页 |
| 404A | E:export-gallery-index.mjs L:web-lod.mjs P:check-gallery-parity.mjs | `emit_gallery(root,locale,budget)` 生成小索引与按需详情，URL 相对根、内容哈希与完整性表。网页优先共享同一 GLB 低档和 meta，额外 web 派生品带 parentHash。缺页、未知变体不得跳到另一件 | J 对照桌面 ID、部件、动作与挂点，离线打开、嵌套 Pages 基路径、中文键、缓存失效、无原始包急载。索引与首件流量单计 |
| 404B | G:catalog_loader.gd G:asset_residency.gd G:content_diagnostics.gd | `request_asset(id,variant,lod,lease), release(lease)` 用 FileAccess 读取 PCK 字节，异步导入、去重、引用计数和主线程分帧上传。物理与视觉许可分开；缺少关键交互资产拒进对应世界 | H+M 反复切换 A/B、跨分区、丢页与过期 lease，确认材质、骨架、局部变换一致；测冷首帧与驻留水位 |
| 405A | X:src/dev/showcase/NeutralAssetSource.js X:src/dev/assetViewerApp.js P:check-gallery-smoke.mjs | 仅在未来展馆专锁启用。`loadNeutral(entry,signal) → Handle` 接 GLTFLoader、meta 与原舞台，保留 GDR2、虚拟列表、移动批注、世界观和动作控制。高级开关显示问题件及原版对照；未批准切换前可选读新索引，旧入口不动 | J 合成断网/取消并由宿主手机、桌面查默认、返回、批注映射、错误回退。空闲停绘、列表不整库渲染。只在浏览器验展示，不用网页签物理 |
| 405B | P:check-neutral-admission.mjs E:emit-migration-ledger.mjs X:docs/architecture_research/pack_three_allowlist.json | `reconcile(source,converted,activated)` 列 143 原始路径及证据。逐文件原锁移除 import 且行为对等后才删对应 allowlist 行。核实建 393 对照、303 旧候选、285 A/B、337 旧生物和禁用 38，不生成补造 ID | J 旧名单有新增、类别升级、少算来源、先删白名单、只装 shim 冒充清零均拒收。输出准入与返工两份列表 |
| 406A | E:compile-city-plan.mjs L:city-grammar.mjs X:docs/city_bibles/pilot/spatial_contract.md | `compile_city(approvedPlan,cards) → CityPlan{cityId,rev,anchor,terraces,districts,axes,viewCones,plots,water,entryClass}`。按下述共创门推进。未定稿只编中性白盒和参数，不写正史 | J 对照 FixedHubSitePlans 与 world registry。城市主轴、街道命名、服务半径、口岸和税流可解释，跨种子固定规划一致 |
| 406B | C:world_space.rs C:origin_shift.rs G:world_coordinates.gd | `WorldPos{map,cell:[i64;3],offset_mm}, to_local(origin), rebase(atBarrier)`。负数规范化。大陆 v2 按旅行时间、地形和城市避让求解，固定站址与旧地图入口有版本映射。同步移动物理、相机、粒子、音频、导航和插值缓存 | C+H+M 跨原点、穿洞、多玩家相隔数城和返回旧域。局部重投影建议 ≤1 mm，绝对 ID、速度与建筑端口不变 |
| 407A | C:city_grading.rs C:terrain_blend.rs C:drainage.rs | `grade(plan,terrain) → HeightBands`，先算坡面、台地、挡墙、桥台、地基与排水，再以带宽混合地材。多层通道独立 span，不能按最低地平面削平上城。城外野生生成避开保留区 | C+J 对照 SettlementGradingSolver 与 SiteFit。不同输入顺序同台地；门口无台阶断崖、桥下可通船、强雨有出路、城外无悬浮草方块 |
| 407B | C:complex_fit.rs E:export-complexes.mjs G:complex_assembler.gd | `mate(a,b,axis) → Joint/Gap`，法线 X 时 span 按 Y,Z 分别取，另两轴由投影基推得。22 原型含旅馆与宫城按实测包络、门、楼板、外梯、角楼、转子扫掠和水口拼装。重复层只变受准参数 | C+J+H 用 PrototypeLibrary.js:2653、BoundaryPairs.js:55 的错轴反例，三轴各测不交、重叠和反向。两层转角、十倍模块阵列实走，单模块通过不代表整址 |
| 408A | C:city_routes.rs C:urban_services.rs G:city_navigation.gd | `route(actor,start,goal,mode,rev)`。道路/阶梯/水道/电梯/地道/门区多图，行人、货车、船、无障碍路线有独立净空与时刻。按城区服务负荷排班、疏散和补给，断桥触发局部再规划 | C+H 从港埠到上城连续往返，测绕行成本、半途封桥、卸货与夜间宵禁。NPC 不能瞬移穿越封闭层 |
| 408B | E:bake-hlod.mjs L:visibility-cells.mjs L:skyline-proxy.mjs | `cluster(parts,visibilityCells) → RingManifest`。按街块/遮挡体切簇，静态重复面合批，动态门和大桥另组。保留高差、尖顶、轮廓负空间、分层窗光和重要投影。每代理带来源和破坏后失效范围 | J 对照独立视点轮廓、颜色、空洞与可见性。跨环同一物件只有一个互动身份，轮廓误差和代理字节列分布 |
| 409A | G:megacity_hlod.gd G:visibility_stream.gd G:horizon.gd | `choose_ring(projectedError,distance,residency)`，以 60/180/600/2500 m 起调，加滞回、预热、双缓冲和遮挡剔除。远山按视锥独立延伸。物理激活以真实玩家和模拟任务为准 | H+M 街口冲刺、登塔、桥头仰视、快速传送和回望，逐帧查重影、缺楼、旧件回闪、活动区无碰撞和瞬时内存 |
| 409B | G:city_lighting.gd G:shadow_zones.gd S:distance_haze.gdshader | `apply_light_profile(zone,weather,view)`。方向光 4 分区阴影从近身到城区，远环烘焙遮蔽。按平台比较 SDFGI、VoxelGI、LightmapGI 与探针。空气消光按高度、距离与湿度，水面反射取可见城墙与天空 | M 主轴 200/800/1500 m 夜昼、逆光、雾、室内外，测级联跳变、时间重影、GI 泄漏、阴影和体积 pass 帧时 |
| 410A | V:capital_slice.tscn G:capital_slice.gd G:city_viewpoints.gd | 实例化确定性示范城区。`show_route(id,season)` 绑定港口、行会街、工坊、居住台地、公共纪念轴和高地标。真实供水、税路、门禁与城市记忆接 M3。可进、局部可进、外壳明示，不伪装入口 | H+M 七镜头和一条连续步行路线，昼夜与暴雨复走，室内取物再出城追商队。没有确认的美术只签灰盒和尺度 |
| 410B | E:collect-save-vectors.mjs L:legacy-envelope.mjs P:check-save-corpus.mjs | `catalog_release(tag,platform,format,sha,size,encoding)`。按真实发行物收集本机授权脱敏夹具，隔离原文，存证字节与来源。运行原版读写器和迁移链导出结果、错误与不可逆字段。无样本列缺版本 | J 对照 SaveMigrationRegistry、LegacySaveAdapter、PortableSaveMigration。BOM、换行、数字精度、键序、旧 UTF-8、尾字节、未知字段、损坏和超大输入 |
| 411A | C:save_codec.rs C:save_migration.rs C:legacy_ids.rs D:save_node.rs | `decode_original(bytes), migrate(from,to) → Candidate, encode_legacy_exact, encode_native`。逐版本升级原档副本，旧双切片按 passport/world 分开，保留未知字段与身份。冻结输入只读，写临时文件校验后原子替换，失败恢复上一槽 | C+H 按下述三类字节校验。异版、错户、断电、未知必需模块、失配内容不交换当前世界。导入后复测前十条操作 |
| 411B | C:rollback.rs C:ledger_reconcile.rs C:world_branch.rs | `restore_to(checkpoint,tick,acceptedLog) → ShadowWorld`，校验每域哈希、RNG 和在途队列，提交点切 epoch。外部领取与平台成就用不可逆收据水位隔离。分支演练禁止写主档与重发奖励 | C 跨区水灾、战争、商队、NPC 死亡、任务超时、掉线各注入撤销，逐 tick 对照原始独立重跑。错链和缺样本可定位且零部分切换 |
| 412A | G:save_slots.gd G:cloud_sync.gd V:save_conflicts.tscn | `stage_save(slot), verify_temp, activate, resolve_conflict(choice)`。本地原子写入和冷启动修复，Steam Cloud 只同步完整版本索引及相应块。双设备发散显示两份分支，不能按时间静默覆盖或按字段拼接 | H+M 断电、磁盘满、锁冲突、云端旧版、离线分支和两台设备往返。重新进入不双发、不丢原档 |
| 412B | G:perf_capture.gd P:measure-seed-frame.mjs L:perf-statistics.mjs | `capture(scene,settings,route,warmup,frames)` 记录 CPU 主要区段、渲染线程、GPU 时间戳、分配、加载、碰撞、网络和驻留。报告中位、p95、p99、最慢帧、基线差及采样开销 | J+M 合成漏样应拒绝，实机对照 §4.3。时间戳不可用写 unknown，不能拿 FPS 倒数填 GPU |
| 413A | G:quality_policy.gd G:stream_budget.gd G:accessibility_video.gd | `select(measured,backend,preset) → QualityPlan`。按实测调阴影距离、远景、雾分辨率、粒子细节、纹理驻留和上传配额。有滞回和手动锁档。不可动世界规则、碰撞、命令频率或作者 LOD0 | H+M 依次切换档位重放同一轨迹，检查 CPU/GPU 分项与画质回退说明。无明显换档反复或账本漂移 |
| 413B | X:godot/seed_gdext.gdextension X:godot/export_presets.cfg P:stage-seed-desktop.mjs L:platform-manifest.mjs | `stage(platform,arch,profile)` 固定 Godot 版本、模板、gdext ABI 和插件清单。按架构复制正确二进制入 staging，导出重定位不依赖 target。开发加载保持可用。验证许可证与资源大小写，不入库密钥 | J+H 删去开发路径后在隔离目录加载。错误架构、缺资源、错版本插件、缺授权组件拒绝候选；三平台需各自实机 |
| 414A | X:godot/project.godot V:desktop_main.tscn G:desktop_main.gd G:desktop_services.gd | 组合唯一正式入口 `res://scenes/desktop_main.tscn`。挂 318 游戏、410 城、412 存档、413 品质和平台服务。扩展预检、显示器、音频、手柄、暂停、崩溃恢复、退出按顺序。Spike 与 M1 保持单独可启动 | H+M 全新目录首次启动、旧存档升级、城郊进出、Steam 缺失、掉线退场、连续重载。正式入口不得落到 spike |
| 414B | P:check-seed-package.mjs P:check-content-integrity.mjs | `verify_package(stage,root,abi,manifest)` 从根遍历所有依赖，查断链、大小写、禁用包误启、许可、调试入口、语言、校验和及更新分块。产出差量升级与回退验证表 | J 模拟缺动态库、坏 GLB、删语义表、孤立 shader 与过期缓存；逐平台 clean boot 后才签完整 |

**素材清理的界线。** 401 按 `docs/architecture_research/pack_three_allowlist.json` 中 `category=namespace_or_geometry` 的精确路径集派生只读输入。三件几何在 `src/content/packs/buildings_civic/grand_freeport_landmarks/mastercraftPart1.js`、`src/content/packs/buildings_civic/mastercraftPart1.js`、`src/content/packs/settlement_layouts/mastercraftPart1.js`。其余 12 件按名单逐项核对，不能按前缀扩大。先消除中立导出的 Three 运行依赖，再由素材原锁按源文件对等替换为纯 bounds 和 mesh DTO，网页适配器负责创建 geometry。原文件移除与 405B 缩表同批验收，源码仍有 15 条时绝不宣称零依赖。128 个数学类可用原垫片逐批归零，不能新增例外。405A 和 402A 等既有文件须在对应未来任务单逐项明确授锁，本次不改。素材端原地修改、缺失旧版补档和平台签名均为外部依赖，不给云端顺手写权限。

**来源状态不能混算。** 每条记录保存 `{entryId,variant,sourcePath,sha,owner,uses[],proofs[],reason}`。状态依次为盘点、已转换、已双端读取、已验证用途、可见、可发布。禁用与待返工可从任意阶段隔离。统计用 `全部最终 ID = 实物 + 非实物 + 暂停 + 未分类` 的互斥主分类，另列同 ID 旧实现、并存变体与部件数，混合用途在 uses 里展开。任何未分类项必须有来源和处理票。39 个模块文件、38 个模型、19 个扩展族、49 个族群行为集合是不同计量单位。只有已验证用途可触发默认展示的后续审批。

**水容器迁移。** `fluidContainer{id,part,interiorSeed,closedShell,volumeCurve,ports,rim,initialMass:0,allowedKinds}`，`fluidSource{id,upstream,rateLaw,gate,energy}`，`hydroRotor{axis,pivot,bladeShapes,inertia,load}` 全为纯数据。用明确材质/旧构建层及人工标注证明静态液体，先按掩码复制再挖空，保留所有底壁与装饰。三维六邻接从内腔灌至各液位，封住可关闭口、允许溢口，检测底侧通外路径、角部薄壁和碰撞体。算可用体积曲线与首漏位置，测试封堵、翻倒、雨淋和损坏。未判明项保留原件并隔离。不得自动补实作者缺口或按颜色删除。天然河湖初始蓄水来自世界边界条件，家具不得自带永久水片。

**城市共创门。** 09 的两张图仅作尺度对照，不复刻风格。先确定水文、立城史、经济、阶层、气候、信仰与防御七个变量。输出平面、纵剖、主轴与七个视点，再冻结地标、承重模块和可进深度。未获确认仅用中性测量场。建议用 1–3 km 可见跨度、80–250 m 高差、4–5 层台地、0.8–1.5 km 视线、3–5 km 背景做压力样本，分别比较 1000/3000 个外壳实例与 10–20 个独立地标，不能将实例数冒充可入室数。1.75 m 角色、实际台阶和沿途步行时间同时入图。七镜头为城外远眺、桥头仰视、低城街巷、跨层中景、上城俯视、夜航、水工坊室内回望。记录远山、城墙、普通屋海、地标和角色的遮挡关系，逐级推导同一地方的石材、纹章、门窗、招牌、器皿和税票。以实际视线与连续通行判断是否超出单堡尺度，不能靠缩小人或单张长焦。

**逐字节兼容有三道独立检查。** ① 对每个有来源的发行版本，未经改动的原文 round trip 应整文件一致，包括编码、压缩、未知字段和换行。保留原文只证明无损保管。② 必须另外解码全部可迁移字段，给定可表达编辑后由旧版写出器与新兼容编码器分别生成，做逐字节 diff 并由旧读取器重开。时间和随机源用固定夹具。旧格式无法表达时拒写降版，不能冒称兼容。③ 原生迁移结果按新格式规范字节及下一段玩法语义验证，不要求不同格式字节相同。缺原始发行物、版本读写器、合法样本或有不可控平台签名时单列未验。整世界恢复按共同屏障影子重放所有域，包括跨区邮件、交易、流体边界、NPC、战斗、任务、隐藏随机流及去重水位。重建 Jolt 形体和粒子缓存后再发新代，持久奖励不能因回滚复制。

### 3.6 R 发行候选到可回退版本

| 席 | writePaths | 实现、接口与不变量 | 验收码与反例 |
|---|---|---|---|
| R01A | P:build-seed-rc.mjs L:release-targets.mjs | `plan_release(tag,lock,platform) → StagePlan`。Windows x86_64、Linux x86_64、macOS arm64，宣称支持 Intel Mac 时加 x86_64 和通用包。固定 Godot 4.7.2 模板、Jolt、Rust 目标、调试符号分离和依赖清单。产出 SHA、SBOM、许可与签名前后映射 | J 宿主逐平台编译，干净机器无开发工具可启动、加载扩展、保存再读、切语言和手柄。macOS 签名公证与 Windows 签名由发行持有人做，缺记录不得勾选 |
| R01B | G:steam_bootstrap.gd G:platform_overlay.gd P:check-steam-capabilities.mjs | `probe_platform() → PlatformCaps` 由已授权 GodotSteam 版本表驱动。启动、覆盖层、邀请、成就、云档、离线退化各自独立。SDK 票据只驻短时内存，禁止把测试 App ID、私钥或开发机路径打包 | J+H+M Steam 客户端关/开、双账号、网络中断、覆盖层输入焦点、重复回调与云冲突。没有真实库时阻断对应功能 |
| R02A | P:run-desktop-soak.mjs G:release_benchmark.gd | 按 §4.3 驱动固定轨迹和反复进入退场。`summarize(samples,device,build)` 分 CPU、GPU、I/O、Shader 首编、流送和统一内存。统计设备热稳态与最坏帧 | J+M 三次独立运行与长时跑，缺样不可通过。对照自动降档前后真实像素和玩法哈希 |
| R02B | P:run-multiplayer-matrix.mjs G:release_network_probe.gd | `verify_match(roster,platforms,log)`，真实多端、跨系统、两轮剪枝、24 席、多队战斗、长时城市/荒野分区。分别断物理网络、关闭客户端、主机正常退场和异常恢复 | J+H+M 协商失败有明确原因。恢复后私有与公开摘要正确，无未授权位置、重复交易、越权操作和持久连接泄漏 |
| R03A | P:rehearse-seed-update.mjs L:release-delta.mjs | `stage_update(oldRoot,newRoot), validate, switch, rollback`，先验签再解包。新旧内容清单、存档、兼容和补丁版本联检。补丁失败只回到相容根，保存两份分支 | J 缺空间、版本跳级、损坏增量、启动中断、回退后拒读未来档。实机旧版到新版本再回退演练 |
| R03B | P:audit-seed-release.mjs L:release-evidence.mjs | `audit(mapping,receipts,licenses)` 核作品出处、第三方许可、语言、字幕、隐私开关、崩溃日志去身份、未知素材与版本证明。区分未授权内容、演示、启用、实测和发布 | J 种入一项缺许可、泄漏凭据字段、冻结资产误激活、演示截图代签或虚假全量均必须阻断 |
| R04A | P:assemble-release-candidate.mjs X:docs/architecture_research/seed_release_runbook.md | `assemble_verified(matrix) → CandidateIndex` 只收已测哈希，按平台附最低配置、能力、已知缺口、备份与恢复步骤、复现命令、客服日志位置。回退版本必须可取 | J 换一件二进制使证据失效，重新验收，无法独立复演不出候选 |
| R04B | P:verify-release-receipt.mjs X:docs/architecture_research/seed_release_review.md | 另一席独立从锁、包、样本和原始结果重算。`review(candidate,proof) → Hold/ReadyForApproval`。只生成决定建议，不持发布权。与 A 共用 R03 的输入协议，合波后盲验最终索引 | J 故意漏一平台、少一个人工决策或以开发构建代签应为 Hold。无独立签收不推 Steam、Pages 或 Git |

<a id="queue"></a>

## 4. Session 0 两席多轮执行与宿主验收

### 4.1 依赖与组包

**共 54 波、108 个写席，M2 16 波、M3 20 波、M4 14 波、R 4 波。** 票号最后一位为 A 或 B，两席同时开，各自只写本行展开后的文件。基础 DAG 采用明确定义的全序波次屏障。第一波依赖 M1 已验交付及隔离清单，之后每波的 A、B 均 `dependsOn=[前波A,前波B]`，里程碑起点分别承接 216、320、414。表内箭头均为合波后前进。被合到同一张 ZIP 的波次先验本波能跑的测试再进下一波，不需要中途发卡。**同波只依赖已冻结签名，不互读未合代码**，共用场景、接口和参考向量在合波后交叉验。表中的验收码覆盖合波后的最终结果，不要求任一席在独立分支伪造另一席的实现。

| 建议单卡 | 依次执行，每项均为 A+B | 合波检查与宿主放行 |
|---|---|---|
| 2a | 201 → 202 | 模块与工具可编译，旧随机、时钟和双端面集 |
| 2b | 203 → 204 | 12 样板、多页、实际扩展、单一事务与 M1 迁移差异。卡住则不扩玩法 |
| 2c | 205 → 206 | 账本、Metal 生命周期、静水与砖边界 |
| 2d | 207 → 208 | 三维步进、主机回读和 Jolt 反作用。必须真机过关 |
| 2e | 209 → 210 | 操作口、施法、侧视厚度、入水与焦散 |
| 2f | 211 → 212 | 坍塌后改道、化学与植物 |
| 2g | 213 → 214 | 气象、粒子、布料、听觉 |
| 2h | 215 → 216 | 流送、物理现场和量化对照。M2 出门条件为完整现场实玩 |
| 3a | 301 → 302 | 启动、目录、原子与多区 |
| 3b | 303 → 304 | 生产、经济、生活、记忆 |
| 3c | 305 → 306 | 招募、成长、跨区势力与真实撤销 |
| 3d | 307 → 308 | 任务与生活、深井、战术与公开隐私 |
| 3e | 309 → 310 | 战斗、模型许可、输入、HUD |
| 3f | 311 → 312 | 室内、动作契约与真实驱动 |
| 3g | 313 → 314 | 穿戴、日志与房间协议 |
| 3h | 315 → 316 | 主机仲裁、房间 UI、双传输 |
| 3i | 317 → 318 | 分区恢复、实际主循环和回环探针 |
| 3j | 319 → 320 | 真进程、跨日重放与实玩闭环。临时人数上限按已测公开 |
| 4a | 401 → 402 | 中立依赖、质量探针、逐池干化 |
| 4b | 403 → 404 | 宿主增量批烘，网页和桌面共同资产 |
| 4c | 405 → 406 | 原锁清零复核、轻展馆、城市参数与世界坐标。未定美术只做白盒 |
| 4d | 407 → 408 | 地基、巨构、交通和远景代理 |
| 4e | 409 → 410 | 光照流送、七镜头、连续路线与老档样本目录 |
| 4f | 411 → 412 | 跨版迁移、全世界回滚、云端冲突与真实采样 |
| 4g | 413 → 414 | 原生入口、分档与干净平台包 |
| Ra | R01 → R02 | 三平台、性能、设备与长时联网 |
| Rb | R03 → R04 | 升降级、授权和独立复算，等待发行决定 |

建议 27 次单卡，各次给完整队列与该次准确文件集。若某波涉及设备修复或超出当前上下文，可在波末提前封单卡，清楚标出未完成的票号、下次基线和阻断原因，不可把未完成席并进完成数。纯内核可依赖合格模拟输入，设备专属项由宿主在合包后串行实测。任何依赖真实设备结果的下一包要等该证据。宿主接受后冻结新 SHA，下一包基于新 SHA。拒绝沿原票补交，保持同一文件唯一所有者。禁止为赶下一波新建平行系统。

### 4.2 每轮交付协议

1. 只在带终端和完整仓库的 Session 0 Neon 编程沙盒派发。先读 AGENTS、CLAUDE、总控 §0 和本文件。主控提供本次根 SHA、上包 API/能力表、准确票号、可用工具与素材 ID 白名单。云端不自行挑任务、改配置、下载依赖或访问玩家存档。缺真实端口就报 `{ticket,path,expected,observed,blockedConsumer}`。
2. 解析工作表 `^\| (?:[234][0-9]{2}|R[0-9]{2})[AB] \|`，展开前缀和测试路径，拒绝绝对路径、..、软链接、目录前缀覆盖、Unicode 规范化/小写碰撞和越锁。变更按新增、修改、删除、重命名两端与未跟踪逐项对照。默认禁写 `src/contracts`、素材源、批注、旧草稿和其他核心 JS。405A 的两件 dev 文件只在对应包且主控明确开放时可写。未授权路径标阻塞，不伪造完成。
3. 两席分别报 `{ticket,baseSha,files,api,consumer,tests,failures,untested}`。交叉复查必须在写席结束后执行，仍不超过两席。重点查桩函数、同号异载、资源泄漏、旧值暗改、真实消费者和拒绝副作用。可修项原席修完复验，不等催促。能出图的成果由云端离线多角度出图，独立识图、修复、重看，将此交付规则记录在该云端会话自己的记忆。无渲染能力时如实列空缺，图集验证图不冒充 Metal 实景。
4. 仅 1 个 ZIP，含实际源文件与包内 `SESSION0_<包号>_MANIFEST.json`、`evidence/<票号>/`，后二者只作交付元数据、不写仓库。校验 `set(manifest.tickets)==set(本次已分配且声明全部完成的票号)`；若提前封包还要 `completed ∪ pending == assigned` 且两集不交。素材输入另核 `set(manifest_ids)==set(assigned_wave_ids)`，零多领、漏领、漂移。列清文件数、字节、SHA-256、基线、工具版本、编译日志、命令退出码、复现种子。剔除 .git、target、.godot、第三方 SDK、密钥、私人数据和全库产物。
5. 宿主先验包完整、路径、锁与散列，再在隔离目录串行执行测试。合流以接口对照、失败证据、自动化和实测为主，不再要求 Astra 按行审码。没有主动发布、自动轮询或额外云端会话。不得自动提交、推送、部署或点击审批窗口。

### 4.3 宿主可执行验收

当前已有的 M0 基础命令如下。最终必须使用与包一致的锁文件和本机目标。单条失败即保留退出码、首条错误和关联票号。

```sh
node --test --test-concurrency=1 tests/export-neutral-assets.test.js tests/golden-trace-recorder.test.js tests/export-no-new-three.test.js
node scripts/engineering/check-no-new-pack-three.mjs --json
cargo test --locked --manifest-path rust/Cargo.toml -p seed_core
cargo build --locked --manifest-path rust/Cargo.toml -p seed_gdext
cargo build --locked --manifest-path rust/Cargo.toml -p seed_gdext --release
godot --headless --path godot --import
godot --headless --path godot --script res://tests/headless_spike_check.gd
```

**以下命令在对应票交付后生效。** 目录和工具参数是实施契约。201B 的检查器按 `--through` 展开累计文件与 §3.2 测试，`--manifest` 检当包差集，`--list-commands` 只列命令。`--headless` 串行执行 J、C、H，`--live` 串行执行 M，任何缺测必需项输出未验及非零退出。真实旧版夹具、账号和硬件由宿主提供，不回传云端。

```sh
godot --headless --path godot --script res://tests/headless_m1_check.gd
godot --path godot res://scenes/vertical_slice_main.tscn
node scripts/engineering/check-seed-delivery.mjs --through 216 --manifest "$MANIFEST" --headless
godot --path godot res://scenes/physics_yard.tscn
node scripts/engineering/measure-seed-physics.mjs --input "$PHYSICS_RUN" --strict
godot --path godot res://scenes/seed_game.tscn
node scripts/engineering/check-native-room.mjs --self-check
node scripts/engineering/check-native-room.mjs --loopback
node scripts/engineering/check-native-room.mjs --soak
node scripts/export/bake-catalog.mjs --manifest src/content/packs/manifest.json --out "$STAGE" --resume
godot --path godot res://scenes/capital_slice.tscn
node scripts/engineering/check-seed-delivery.mjs --through 414 --manifest "$MANIFEST" --live
godot --path godot res://scenes/desktop_main.tscn
node scripts/engineering/check-seed-delivery.mjs --through R04 --manifest "$MANIFEST" --headless
node scripts/engineering/verify-release-receipt.mjs --manifest "$MANIFEST" --evidence "$EVIDENCE"
```

- `MANIFEST` 指当前包绝对路径，其他变量为宿主指定的独立输出或只读证据目录。每包换相应 through。另按 §3.2 单席重跑。M1 需两条 PASS 且真扩展分支执行。全库旧门禁和构建只由宿主按受影响范围串行，失败单列旧基线、此次回归、环境不足。未来发行包用 `godot --headless --path godot --export-release "<preset>" "<绝对产物路径>"`，预设固定为 `Windows Desktop`、`macOS`、`Linux`，配套对应目标库和导出模板。分别从隔离安装位置运行。
- **性能目标**是 Apple M5 Pro、24 GB、Metal Forward+，桌面 2560×1440 固定内部像素先验 60 FPS，另测面板原生分辨率与 1080p。记录系统、驱动、功耗模式、版本、内容散列、VSync/限帧与渲染缩放。开发 spike 默认 1280×720 不抵目标。每场预热 60 秒后采 180 秒，三轮，另录冷启动首编和 2 小时热稳态。脚本轨迹至少含瀑布倒水破槽、暴雨起火、24 席战斗、主城登高、跨区高速流送、室内换装。每项给原始帧时间序列。
- **建议 RC 门槛**为固定档三轮逐场中位吞吐 ≥60 FPS，帧时 p95 ≤16.67 ms、p99 ≤25 ms，常规跑图无未解释的 >50 ms 卡顿。另列 CPU 主线程、物理线程、渲染线程和 GPU 各 pass 分位，不能相加重叠时间。先以 GPU p95 14 ms、主线程 p95 10 ms、单帧资源提交 2 ms 作调查线。测试时禁用能掩盖慢帧的动态缩放，另记开启结果。无 GPU 时间戳用宿主 GPU 捕获，未知不算绿。
- **资源**按进程驻留和系统统一内存压力看，不将共享内存重复计费。连续 100 次换场后项目所有 RID、句柄、订阅和任务回到预期基线，缓存有容量与逐出记录。按 24 GB 机先用进程峰值 12 GiB 作调查线，禁止持续换页增长。大盘可用约 98 GiB 是宿主当时数据，每批测临时、正式、回退三个目录所需空间，再决定批大小。联网至少两次修订裁剪、一次实断网和一次过期恢复，报 P50/P95 的每玩家带宽与补帧耗时，超预算先限可见域。三平台各给可复现的质量档、硬件和支持边界。

### 4.4 防遗漏对照

| 需求 | 归宿与签收边界 |
|---|---|
| Checklist 一 1–4、15、21 | 311–312、406–411，城地融合、室内实测、巨构、可换件与共创分别验。393 元数据、22 模块与整城可玩不能互代 |
| 一 5、6、13、16–20 | 201–216、301–303、307、317，原子、材料、破坏、真实水力、天气、生态、可插拔与回滚。A2/3/6/8/10/12/13/15/17/18 用相同原生边界复验 |
| 一 7–9、11、12、14 | 301–316、318–320、403。角色成长、职业、世界卡、战斗、AI、服装、动作、非实物与交互。A4/5/7/11/14/16 的旧修复作为回归输入 |
| 一 10、二、四、五 | 401–405、412–414、R01–04。A1/9 继续验证懒加载与生产打包；实建、使用、审核、上线四种状态独立。网页保留背景与批注，早期测试桩隐藏 |
| 三 故事与任务 | 301B、307A、313B、403B。先故事与选稿，再建卡、世界关联、需求单、任务及校验。生成器只能组合合法内容，Session 3 创作和编辑审批不由引擎代签 |
| 六至八及历史排期 | 以 46/53 已合为交接点。23AI→305A，AM→301A/309B，AV→314B/315，AW→316A，AY→318B/319，AZ→301A/318A，BA→318A/320B/414A。旧 JS 七席继续暂停。工程树清理、历史批注、旧站发布、内容工厂与外部审批留原主控，不混入迁移 ZIP |

## 5. 只需用户决定的取舍与后续同步

> **用户裁决已记录（`2026-12-18 11:20 +08:00`）**：以下 3 项均已获得用户明确表态，保留原始提案背景并同步写入正式执行约束。

1. **第一座主城的身份和可进入深度（已方向认可，设前置视觉门控）。** 原建议从有港口、水动力、贸易和分层历史的城市原型做共创，优先保证可连续走通的一条横跨全城的主轴与沿线深度室内，远景民居不预设全部完整可入。**用户决定（2026-12-18 11:20）**：方向认可（“我觉得没问题”），但**必须先生成初步规划图（平面/剖面/分区）与多视角概念效果图交用户审阅**，再锁定正式世界观与不可逆白盒（对齐 §3.5 城市共创门；详情与 7 视点简报已记入 [pilot/decisions_and_blueprint_notes.md](../city_bibles/pilot/decisions_and_blueprint_notes.md)）。确认前只做可丢弃灰盒。
2. **多人信任与长期运营（明确降级为非 P0 / 待定）。** 原建议先按玩家托管合作局、主机退出可保存重开、角色携带物受来源约束推进，跨服交易、排名或持续共享世界须在联网经济放行前决定。**用户决定（2026-12-18 11:20）**：当前联机**不是重点、不是 P0、暂且待定**。架构继续保持接口解耦与未来兼容（单提交点、权威边界与 `WorldDelta` 投影），但**严禁**以联机或长期运营需求阻塞单人向 *The Seed* 核心世界引擎、真物理流体与主城推进；跨服与长线运营延后待定。
3. **首发硬件底线与可选内容（改为覆盖 NVIDIA RTX 30 系 + 运行时画质档位切换）。** 原稿仅以 M5 Pro 60 FPS 作高档目标，未将独显底线与画质档位列为首要基线。**用户决定（2026-12-18 11:20）**：不清楚 M5 Pro 定位且不能设得太高，**桌面端起码要在 NVIDIA RTX 30 系显卡上带得动，并必须在运行时设置提供可切换的画质档位**（不独向 Apple M5 Pro 调优，覆盖 Vulkan/D3D12 Forward+ 下的多档画质预设如低/中/高/极高）。同时严守 `AGENTS.md` §2 与 `413A` 不变量：任何画质档位切换不得改变世界规则、物理碰撞、流体质量守恒或指令执行频率。本地量化模型延续默认保留本机用户自配与无模型路径，是否随游戏分发仍待后续确认。真水、空容器、逐格精度、桌面栈和两席安排已经确定，无需重选。

**需后续同步，本文没有改动这些文件。** 主控已同步更新 `docs/PRODUCTION_WORKFLOW.md` §0（M0 `2e846ab1`、Turn 24 蓝图 `6fb328df` 与本节 3 项裁决）、`docs/city_bibles/pilot/decisions_and_blueprint_notes.md` 与 `USER_REQUIREMENTS_CHECKLIST.md`；仍待后续推进或按波同步的条目包括：M1 接收与证据分级、`docs/NEXT_ASTRA_REVIEW_TODO.md` 归档旧轮询和网页全游戏路线、M0 报告补宿主实际版本与跳过项更正；Skill 00/15/21 写清源质量与运行预算双轨，01/10/16/19 同步 RoomKit、转轴、液体口与巨构边界，09 同步非预置流体和材质通道，04/11/12/17 同步动作证明、肌体覆盖和接触；402A 修 measureBuiltHandle 后重建配对基线，405B 保持 check-no-new-pack-three 单向收紧。云端作者新增资产不得导入 three，始终提供语义材质、空壳及纯数据侧车。

**冻结和签收。** 按本次清单保留 flora 134、weather_curtain 42、biome_wonder 219、garment 287、vessel 41 及大水景、大布料。旧表的 218 与本次 219 按 ID 差集核实，不能按总数解冻。等待用户评审材质与水的实机表现；只准开发通用能力、合法样例和只读盘点。扩展包仍 `enabled=false`、`expansionPackApproved=false`，29/38 的历史阻断逐件复测并另审。190/285 的合入进度不覆盖剩余 95 的独立验收。最后一份报告分为已测通过、真实失败、原锁待修、缺设备/样本、待用户确认五栏。只在各项有对应证据后签具体范围。
