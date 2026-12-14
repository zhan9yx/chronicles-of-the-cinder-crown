# 《烬冠之门》微体素资产工艺规范与历史教训复盘（永久防返工铁律）

> **立档缘由**：在完成 C1–C11 规模化产线扩张后，通过本地 `asset-viewer.html` 实机近景检视与 12 件跨品类实拍视觉审计（详见 `docs/ASSET_VISUAL_CRAFT_AUDIT.md`），我们暴露出一个严重的工程与美术偏差：**“靠数量堆资产、靠建筑体量掩盖粗糙、却没有视觉质量底线与共享着色内核”**——导致鱼、植物、大型魔物、坐骑、武器、小家具近看普遍停留在“十几块粗积木拼接”的灰盒水平，甚至不如 Minecraft 与星露谷。
>
> **本文档作为全仓永久规范，以后任何新一轮素材生成或精雕返工都必须先读本文档并通过 `npm run eng:craft-audit -- --strict-v2` 硬门禁，严禁重复踩坑！**

---

## 一、历史教训复盘：为什么会批量产出“粗看还行、细看一塌糊涂”的资产？

| # | 血泪教训 | 根本原因 | 永久根治措施 |
|---|---|---|---|
| 1 | **全库 0% 顶点烘焙 AO（塑料积木感）** | 旧隔离规则禁止资产包引用 `src/engine/`，导致 60+ 包各自复制粘贴简陋平涂 Mesher，没有 26 邻域环境光遮蔽与方向色温阴影。 | 落地白名单共享内核 `src/core/VoxelCraftKernel.js`，全库统一调用 `VoxelCraftGrid.meshWithBakedAO()`，**零新增三角面直接拉升 +40% 立体质感**。 |
| 2 | **植物/鱼/魔物/坐骑用 12 块巨砖硬拼** | 只写 `box()` 拼火柴盒，体素步长过粗（鱼 4cm、冰龙 14cm、马 9cm），预算只用 6%–16%，导致龙翼像 70cm 厚冻豆腐、植物像光秃方块棒棒糖、鱼像四脚玩具车。 | 强制接入 `VoxelCraftKernel` 有机雕刻原语：`sculptTaperedSpine`（流线/曲颈/树干）、`sculptThinMembrane`（1 格薄翼膜/鱼鳍/叶片）、`sculptLayeredCanopy`（透气多层垂叶树冠）、`sculptTaperedBlade`（锥度血槽兵刃）。 |
| 3 | **教条式 `vy=0` 接地反噬解剖结构** | 为强行通过旧 6-BFS 接地检查，把鱼的腹鳍做成两根站立黄木腿。 | 共享内核 `pruneFloatingVoxels({ policy: 'largest_component' })` 对水生/飞行生物按最大连通体去浮空，绝不给鱼长腿。 |
| 4 | **平墙满图撒随机噪点，既费性能又丑** | 用 `hashVoxel3` 在大平墙/屋顶乱撒杂色，彻底打碎贪婪合并（如农舍狂烧 15,664 顶点），却连窗棂凹槽、门口劈柴堆、屋檐滴水瓦都没雕。 | **严禁在平墙随机撒麻点！** 大面保持干净色彩层次靠 AO 感知贪婪合并降载 40%+，把省下的面数全部投入**真门廊、2 格深凹窗棂、真双坡挑檐、烟囱、藤蔓与生活微道具**。 |
| 5 | **屋顶步数写死 + 尺寸脱离现实度量衡** | 48 格宽悬赏大厅把 `roofSteps=6` 写死削成平顶鞋盒；0.1kg 溪鳟长成 0.59m；手提鱼篓长成 0.90m 洗衣机箱。 | 强制用 `sculptPitchedGableRoof()` 按跨度数学算出完整斜坡，并由 `check-asset-craft.mjs` 按品类锁死 `voxelSizeMeters` 上限与真实物理长度上限。 |
| 6 | **只查语法不看图、门禁从未实跑几何** | 旧 `validate-asset-packs.mjs` 只查文本和静态元数据，不跑 `buildVisual()`，粗制灰盒一路全绿过关。 | 新增 `scripts/engineering/check-asset-craft.mjs` 实跑 `buildVisual({ lodLevel: 0 })`，校验 Baked AO、体素精细度上限、最小有效顶点/色阶下限与反噪点上限；且每完成一波精雕，**必须用本地 `asset-viewer.html` 抽拍实图肉眼验收**！ |

---

## 二、分品类「高精致度 × 高性能」黄金工艺红线

> 目标：**绝不靠无脑堆几万面拖垮帧率，而是「该细的轮廓/特征锚点极细 + 大面贪婪合并 + 零开销 26 邻域烘焙 AO + 结构色温分层」**！

| 品类 | 推荐体素步长 `voxelSizeMeters` | LOD0 顶点数黄金带 | DrawCall 上限 | 必须可见的结构与解剖硬特征 |
|---|---|---|---|---|
| **鱼类 / 小型水产与食材** | **`0.010–0.015m`**（1–1.5cm） | `650–2,400` | `1` | 流线纺锤体收腰、清晰腮盖线、分叉 1 格薄尾鳍/背鳍/胸鳍、眼白+黑瞳双色眼、背腹自然色带与斑纹、真实身长 `0.20–0.65m`（**严禁腹鳍落地长腿**） |
| **植物 / 树 / 灌木 / 作物** | 乔木 `0.035–0.05m`；灌木/作物 **`0.018–0.03m`** | `600–4,800` | `1–2` | 弯曲带分叉树干与抓地树根、**透气有空隙的多层下垂叶簇（顶亮底暗+花果点缀）**、绝不允许实心正方体/棒棒糖球、作物三阶段肉眼形态差异明显 |
| **武器 / 工具 / 遗物** | **`0.012–0.022m`** | `600–2,600` | `1–2` | 真实剑刃/矛尖锥度收尖、1 格薄刃口 + 加厚脊骨/血槽、多层次护手与缠皮握柄、配重尾球/镶嵌宝石 |
| **小道具 / 美食 / 容器** | **`0.015–0.028m`** | `500–2,800` | `1–2` | 真实生活尺度（鱼篓 ≤ 0.55m、陶钵 ≤ 0.45m）、器壁镂空/提手/编织纹路/盖沿/食材多层次摆盘 |
| **家具 / 工坊设施** | **`0.025–0.045m`** | `800–4,800` | `1–3` | 桌椅腿斜撑与横档、抽屉面板凹槽与黄铜拉手、桌面故事微道具（账本/算盘/茶杯/工具）、精确 `interactionSockets` |
| **服饰 / 路线 C 披风裙摆** | 刚性甲片 `0.025–0.035m`；柔性软布 **`1 格薄片`** | `500–2,400` | `1–2` | **严禁 30cm 厚砖墙披风！** 轻薄分层下摆、肩扣/领口/镶边金属件 + 完整 `hybridRenderHints` |
| **大型魔物 / 坐骑 / 宠物** | 宠物 `0.025–0.035m`；坐骑 `0.04–0.055m`；顶猎魔物 **`0.05–0.075m`** | `1,800–9,500` | `2–3` | S 形颈脊/尾巴曲线、清晰上下颚/吻部/獠牙/耳廓/双色眼、四肢关节弯曲（非直柱）、**1 格薄片展开翼膜与翼指骨架**、鞍具/缰绳/蹄铁或可破坏部位高辨识度 |
| **村镇与主城建筑** | 主结构 `0.08–0.11m` + 精雕构件（门窗/瓦檐/招牌）视觉层次 | **`4,500–13,500`**（反降载！） | `3–5` | **零平墙随机麻点**；真全高双坡/歇山屋顶与挑檐、2 格深凹带窗棂/暖光玻璃与百叶窗、四面柱梁隅石、门口真实生活道具（劈柴/货箱/花槽/挂灯/招牌）、清晰门洞净空 |

---

## 三、所有精雕轮次必须通过的自动质检命令

每改完任意资产包，必须跑通：
```bash
node scripts/engineering/check-asset-craft.mjs --pack <packId> --sample 0 --strict-v2
npm run eng:packs
npm run eng:contracts
node scripts/engineering/check-copy-and-ip.mjs --strict src/content/packs
node --test tests/packs/**/*.test.js
```
且每完成一整波精雕后，本地必须用 `asset-viewer.html` 抽拍前/后对比特写图，肉眼确认确实超越 Minecraft / 星露谷精致度后才算过关。

---

## 四、V2 之后二次复盘：为什么必须升级到 Voxel V3 Mastercraft？

在 R1–R4 跑通 `v2_sculpted` 并抽样审计全量 100 包后（详见 `docs/voxel_v3/00_100PACK_SAMPLE_AUDIT.md`），实机图检暴露出 V2 阶段仍未根治的 5 项深层缺陷：

| # | V2 实机残余问题 | 根因 | Voxel V3 永久解决方案 |
|---|---|---|---|
| 1 | **小物件/家具/生物依然过粗、纯单色** | 美食/遗物仍落在 `14×20×14` / `19×9×16` 粗格；`cultures` 21 包把家具拉粗到 `0.125m`；`articulatedMonsterMesher.js` 甚至调用 `raw.downsample(2)` 自砍一半精度。 | 上线 `VoxelV3SurfaceCraft.js`（结构化材质微肌理，拒绝纯单色大面与随机电视噪点），按品类锁死高精格距（小物件 `≤0.008m`、武器 `≤0.010m`、家具 `≤0.020m`、生物 `≤0.025m`、建筑 `≤0.0625m`），严禁 `downsample`。 |
| 2 | **房屋仍是单层火柴盒、墙面光秃、地基被视口抬高** | 全仓 `multiFloor = 0`；建筑净宽深过小放不下家具；不同建筑套同模板仅换屋顶色；`labyrinth_structures` 存在屋顶脱节漏缝；`assetViewerApp.js` 对 `-2.4m` 沉降地基做 `y -= min.y` 把地基抬成水泥高台。 | 上线 `VoxelV3Architecture.js`：强制 `y=0` 真实门槛台阶、双层楼面 + 真实楼梯洞口与 16 级楼梯、房间隔断、屋顶严丝合缝锁接、同色平墙跨度不得超过 `1.5m×1.5m`；画廊支持 `外观 / 二层剖切 / 一层剖切`。 |
| 3 | **浮空百叶窗垂幔等拓扑断裂** | 垂帘、藤蔓按离散横条堆砌，缺少连续六邻域连通约束。 | 引入 `strand()` / `drape()` 双向连续织造原语，门禁逐骨六邻域连通校验。 |
| 4 | **生物几乎零骨骼与动态动作** | 11 个生物/动物/坐骑包仅 `1/11` 带骨骼关节，画廊也未驱动动画循环。 | 上线 `VoxelV3RigKernel.js` + `VoxelV3Anatomy.js`（参考 GeckoLib / Blockbench 范式）：按解剖关节拆分独立高精体素骨骼层级，内置 0 分配五态动作求解器（`idle` / `walk` / `run` / `attack` / `special`），并在画廊直接播放验收。 |
| 5 | **部分载具与跨类尺度崩坏** | 如 `拱篷行商车` 仅 `0.68×0.61×1.09m`（小于狗屋），且按 pack domain 粗分规则漏检混合包。 | 门禁按单条资产自动归类到 7 大类别并严格校核 `1.75m` 人像米制尺度（商车恢复至 `2.21×2.56×3.84m` 且四轮独立旋转）。 |

### Voxel V3 权威规范、类别 Skill 与强制准入门禁（Session 2 重构唯一准绳）

- **100 包全量审计与 11 件金标对照**：`docs/voxel_v3/00_100PACK_SAMPLE_AUDIT.md`、`docs/voxel_v3/exemplar_contact_sheet.png`
- **按「类别」沉淀的 8 份 Skill**：
  - `docs/voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md`（核心 API + 7 类量化准入表）
  - `01_SKILL_BUILDINGS_AND_INTERIORS.md` ~ `07_SKILL_VEHICLES_SHIPS_AND_MECHANISMS.md`
- **Session 2 16 轮小批量防稀释重构总手册**：`docs/SESSION2_VOXEL_V3_REFACTOR_MASTER_GUIDE.md`、`docs/voxel_v3_waves/wave_schedule.json`、`docs/voxel_v3/SESSION2_WAVE_TRACKER.md`
- **强制准入门禁命令（新改资产必须全绿）**：
  ```bash
  node scripts/engineering/check-voxel-v3-admission.mjs --pack <packId> --strict-v3
  node scripts/engineering/check-voxel-v3-admission.mjs --exemplars --strict-v3
  node --test tests/voxel-v3.test.js
  npm run eng:packs
  npm run eng:contracts
  npm run eng:copy-ip
  npm run eng:astra-standards
  ```
