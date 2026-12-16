# 13 特殊材质、凝胶生物与发光 V3.2

作者用 `g.set(x,y,z,rgb,matKey)` 标注材质，体积、调色和动效职责分开。`VoxelCraftGrid` 已支持透明邻面。下表九种运行时材质由 [SpecialMaterialChannels](../../src/core/asset_runtime/SpecialMaterialChannels.js) 解析，共用 [现有建筑材质](../../src/core/asset_runtime/MaterialChannels.js) 和世界时间。无需在内容包内创建 ShaderMaterial、灯光或逐物件回调。

## 九种渲染通道

| 规范键 | 批次与深度 | 制作要求 |
|---|---|---|
| opaque_voxel | 实体，写深度 | 粗糙度 0.87，皮、木、石与哑光织物，保留 AO |
| metallic_forged | 实体，写深度 | 粗糙度 0.26、金属度 0.86，靠倒角和环境高光读形 |
| iridescent_scale | 实体，写深度 | 粗糙度 0.36、金属度 0.28，视角边缘轻微色移，正面保留原色 |
| emissive_rune | 实体，写深度 | 顶点本色乘 1.2–2.6，默认 1.85，脉动弱于基色。冰蓝与琥珀同批，不统一刷橙 |
| translucent_gel | 透明，顺序 2，不写深度 | 湿润高光与菲涅耳，透明度 0.36–0.88，底部固定 |
| translucent_crystal | 透明，顺序 1，单面写深度 | 低成本棱面闪光，透明度 0.56–0.95，不复制场景颜色 |
| glass_window | 透明，顺序 1，不写深度 | 沿用昼夜暖光，玻璃不投影，窗框独立 |
| cloth_wind | 双面实体，单遍 | 布料固定端为零权重，穿戴变体读取速度和腿摆 |
| water_surface | 透明，顺序 2，不写深度 | 沿用涟漪、泡沫和水帘流动，不造实体水块 |

`cloth_wearable` 是 cloth_wind 的逐顶点分支。`emissive_glow` 映射 emissive_rune，旧建筑直接调用 MaterialChannels 的行为保持兼容。九个桶是材质实例上限，几何分组和透明排序仍会增加绘制次数。

- 旧键 matte_voxel、timber、skin 进实体，forged_metal、brass、iron 进锻造，carapace_irid 进鳞片，emissive_eye、emissive_core 进发光。slime_gel、ooze_gel 进凝胶，ice_crystal、amber_gem、stained_glass、frost_web 进晶体，emissive_glass 进窗。旧 mixed gloss 仍为实体，例如 brass_glass_glaze_gloss。新增键先明确材质语义，禁止按任意子串猜透明度。
- [网格器](../../src/core/VoxelCraftKernel.js) 和 [扫描计数](../../scripts/engineering/lib/v3-mesh.mjs) 共用 translucentMask。空气边界出面，实体相接或透明相接不出内部面，实体贴透明只由实体侧出面。透明邻格不计遮蔽。实体核心必须在透明层之前写深度。不得靠透明外壳双面重绘隐藏错误。
- 同一场景共用时钟与材质表。颜色、相位、形变高度和布料权重按顶点或实例输入。禁止每件改共享 uniform 覆盖另一件。透明材质在挂接时设置 mesh.renderOrder、castShadow=false。成组对象排序一致。卸载由所有者释放一次，借入材质不释放。

## 接入边界

[世界装载器](../../src/world/PackWorldHydrator.js) 与[展台](../../src/dev/assetViewerApp.js) 按实际生成的网格绑定材质。骨骼有空缓冲和局部子网格，不能按子节点下标猜材质。原始体素缓冲走 `voxelSurfaceChannel`，保留老资产的不透明材质覆盖。风布和水面需要 UV、流动属性和锚点，分别走[建筑驱动](../../src/core/asset_runtime/KineticAndWaterDriver.js)和穿戴面片路径。只给体素写一个水面键无法产生水流。

## 凝胶样板

1. 以 y=0 画扁底，沿竖轴连续放样，上窄下宽。先填 translucent_gel，再在内部刻 emissive_rune 核、两只眼和大小错落的浅色气泡。核直径取体宽 20–35%，最低点距底至少两格，核周留至少两格透明介质。气泡是有色内部细节，透明格彼此不会生成分界面。
2. 在自身局部坐标算 `h=clamp((y−baseY)/height,0,1)`。竖向比例 `sy=1+0.075h sin(3.4t+phase)`，横向比例 `1/sqrt(sy)`，侧摆 ≤0.025h 米。绕 baseY 形变，h=0 位移严格为零。内核与气泡只做轻微错相浮动，最大偏移后仍包在皮层内。
3. 首先做 3×3×3 凝胶包单格发光核。在 [运行时测试](../../tests/asset-nextgen-runtime.test.js) 中必须出现 54 个外表面和 6 个核面，核心独立缓冲 24 个顶点。把外层换为实体后 6 个核面应消失。再检查两档成品的核心尺寸，降采样不能全丢核。必要时远档单独重刻。
4. 在[凝胶展台](../../asset-viewer.html?asset=exemplar_slime&craft=v3&spin=0) 检查[原生样板](../../src/core/creature_motion/SlimeExemplar.js)，正逆光、白天夜间和低视角都须分清外膜、核与气泡，脚底不漂。近景目标 ≤3 批。验证同场 100 个实例材质表不增长、换区回收、颜色隔离和降级。执行 `node --test tests/avatar-wearables-materials.test.js tests/unified-world-integration.test.js`。另外检查 WebGL2 实际编译日志、透明排序和桌面帧时。

## 贴地胶体的三次测量

选定生活方式。漂浮体交最低净空，贴地型按 [11](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 交 gel 的 base 锚和真实底圈。起跳、腾空、压扁、回弹共享一个时钟。沿地面法向从底部缩放，内核随壳保留厚度。分别保留绑定网格、骨架变形后、材质位移后三次测量，同机位慢看核、泡、接触阴影与地面相交线。测试平地、斜坡、远近档、侧倾和暂停恢复。E 席负责着地包络，合流时由主控撤去重复悬浮和压缩路径。CPU 最低点与屏幕轮廓分栏记录。
