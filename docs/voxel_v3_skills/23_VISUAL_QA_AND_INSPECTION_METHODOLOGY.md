# 23 交付前视觉质检与七柱审查方法论（Pre-Delivery Visual QA Methodology）

> 本文档将用户在 *Chronicles of the Cinder Crown* 多轮实机验收中校准的缺陷排查方法论固化为仓库级**永久强制质检标准（Skill 23）**，与 [11 物种动作与 Option B 眼部标准](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)、[12 可穿戴装备与玩家骨架](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md)、[21 唯一统一资产标准](21_UNIFIED_ASSET_STANDARD.md) 及 [22 人形精雕与独立表情规范](22_HUMANOID_CRAFT_AND_EXPRESSION_STANDARD.md) 协同生效。**所有本地 Subagent 与全部云端 Gemini Web 会话（含 `Session 2 / 4 / 5 / QA`）在向用户交付任何资产、原型或合入包前，必须逐柱自检并原地修完全部缺陷。**

---

## 0. 核心铁律：绝不把未看图或带缺陷的资产交给用户

1. **构建通过不等于视觉合格**：`build() ok`、顶点数达标、JSON 门禁全绿只能证明程序不崩溃，**绝不能替代逐张多角度实图目检**。此前多批资产的火柴棍腿、椭球薯蛋躯干、2 格细颈、悬空箱式下颌、鹅坐姿双腿前踹、建筑扁盒、静态死水块与批量换色克隆，全部是靠多角度实图 + `1.75 m` 比例参照 + 实态动作帧才被捕获。
2. **先单件标杆定型、再全类铺开**：凡发现系统性建模缺陷（如四足动物 `AnatomyLoft.js` 椭球锁死与 `cos(theta)` 细颈塌陷），先做出像 `QuadrupedAnatomyCore` V2（马/鹿/羊标杆）那样经用户认可的共享底层原型与 A/B 对比图，再统一推广，避免反复返工。
3. **发现问题直接原地修，严禁中途停下问用户**：自检发现任何 `P0` / `P1` 缺陷时，**直接修复、重跑确定性门禁、重新出图并再次识图复验**，直至 100% 达标再打包交付。

---

## 1. 七柱交付前质检方法论（The 7-Pillar Inspection Standard）

### Pillar 1 -- 真实世界尺度与 `1.75 m` 人体比例尺强制对照（Real-World Scale vs `1.75 m` Human Reference Bar）

所有品类在离线出图审查时，**必须至少包含一张与 `1.75 m` 标准人形参照剪影/比例尺（`footPlaneY = 0`）并排同框的正交或 3/4 视图**，肉眼与数值双重核验下列真实世界比例区间（严禁出现半米高酒杯、膝盖高椅子、短腿小马或钻不进去的城门）：

| 品类 | 强制尺度基准（对照 `1.75 m` 标准人形） | 常见必拦截畸变 |
|---|---|---|
| **建筑与巨构模块** | 门洞净高 `>= 2.20 m`、净宽 `>= 1.25 m`；标准层高 `>= 3.00 m`（室内净高 `>= 2.60 m`）；楼梯宽 `>= 0.90 m`、踏步高 `<= 0.21 m`、踏深 `>= 0.24 m`、净空 `>= 2.00 m` | 门洞矮于 `2.0 m` 撞头、层高压缩如狗窝、楼梯太窄/太陡卡胶囊 |
| **马 / 战马 / 骑乘驹** | 肩高（withers）`1.45-1.65 m`（目标 `1.50-1.62 m`）；腹底/肩高比 `0.46-0.55`；管骨宽 `0.10-0.14 m`（`@0.012-0.015 m` 至少 `6-9v`） | `1.17-1.39 m` 缩水矮马、`0.60-0.68` 高跷细腿、猎犬收腰 |
| **鹿 / 麋鹿 / 牡鹿** | 梅花鹿肩高 `0.85-1.05 m`（`belly:withers 0.50-0.58`）；大型牡鹿 `1.25-1.40 m`；驼鹿/麋鹿 `1.45-1.60 m` | 幼鹿般过矮或过度拉高、细棍脚 |
| **绵羊 / 山羊 / 牧畜** | 绵羊肩高 `0.72-0.85 m`（`belly:withers 0.38-0.46`）；大角公羊 `0.90-1.15 m`；山羊 `0.65-0.80 m`；奶牛/耕牛 `1.35-1.55 m`；牦牛 `1.50-1.70 m`；驴 `0.95-1.15 m`；骡 `1.25-1.40 m` | 驴骡偏矮 `20-25%`、羊身膨胀成巨蛋配黑火柴棍腿 |
| **禽类 / 飞鸟** | 雀/燕 `0.14-0.22 m`；家鸡/鸭 `0.32-0.48 m`；白鹅 `0.55-0.78 m`；鹤/雕/枭 `0.75-1.25 m`；狮鹫/飞龙等奇幻翼兽 `1.60-4.50 m` | 麻雀如鸡大、家鸡如狗大、飞龙翼展与躯干失调 |
| **船只与载具** | 常规帆船/战船/商船总长 `10-35 m`（浅水舢板/乌篷舟 `6-10 m`，三桅远洋旗舰可达 `35-48 m`）；陆地马车/货车/雪橇 `1.6-4.8 m`；甲板通道与舱门可供 `1.75 m` 人形实走 | 玩具船（`< 6 m` 冒充远洋船）、甲板窄到站不下人、栏杆高于头顶或低于脚踝 |
| **家具（桌椅床柜）** | 椅子/长凳坐面高 `0.42-0.48 m`（基准 `0.45 m`）；餐桌/工作台面高 `0.72-0.80 m`；床总长 `1.95-2.20 m`；书架/衣柜高 `1.60-2.40 m` | 玩具矮凳（`< 0.30 m`）、巨人餐桌（`> 1.05 m`）、人躺不下的短床 |
| **武器与工具** | 单手剑/长剑总长 `0.95-1.25 m`；匕首 `0.28-0.45 m`；双手巨剑/长柄枪戟 `1.60-2.40 m`；握柄直径 `0.03-0.045 m` | 砖头大棒（刃厚如石板）、短于 `0.6 m` 的长剑、握柄粗到握不住 |
| **餐具与小道具** | 酒杯/马克杯高 `0.11-0.15 m`；陶碗直径 `0.14-0.22 m`；餐盘直径 `0.22-0.28 m`；酒瓶高 `0.22-0.32 m`；提灯高 `0.25-0.40 m` | 巨人水桶级酒杯（`> 0.25 m`）、洗脸盆级餐碟、与桌面严重脱节 |
| **植被与乔木** | 成年乔木高 `4-14 m`（古树地标可达 `16-24 m`）；灌木 `0.5-1.8 m`；农作物 `0.3-1.6 m`；树干胸径与树冠自然匹配 | 矮化盆景充乔木（`< 3 m`）、单薄细杆顶巨大球冠 |

---

### Pillar 2 -- 反基础几何体与解剖/轮廓保真（Anti-Primitive & Silhouette Fidelity）

严禁偷懒用光滑数学基础体素化充当精雕资产，逐图必查以下 **9 类结构性败笔**：

1. **椭球/薯蛋同心圆环（Concentric Egg / Potato Rings）**：禁用旧式纯圆/纯椭圆放样 `u^2 + v^2 <= 1`（`AnatomyLoft.js` 旧路径会在俯视与背视产生明显等高线薯蛋/香肠躯干）。生物躯干须采用非椭圆解剖截面（参考 `QuadrupedAnatomyCore` V2：`loftAnatomical` 超椭圆平直肋壁、背脊鬐甲棱、胸骨腹棱、臀部中沟、肩胛/髋骨骨点与顺毛流/羊毛卷簇微浮雕）。
2. **`cos(theta)` 陡颈细枝塌陷（Steep-Neck Twig Collapse）**：严禁对 `50-75 deg` 昂起脖颈直接做世界 `Z` 轴切片（会导致颈厚被 `cos(theta)` 压扁为 2 格树枝细颈）；须采用沿曲线切向法平面的 `sweepFrenetTube`（Frenet / Bishop 标架放样）保持真实颈肌厚度与弧度。
3. **`ry = rx` 吞颈与纸尿裤裆部（Swallowed Neck / Diaper Crotch）**：核查 `sculptTaperedSpine` 与躯干放样参数，严禁省略 `ry` 回退 `ry = rx` 导致人形/生物脖颈被肩膀吞没或骨盆膨出成厚重纸尿裤裆；同时核查 `py / ny` 顶底面绕序在 `FrontSide` 背面剔除下绝不内翻透底。
4. **牙签/火柴棍四肢（Toothpick Limbs `<= 5v`）**：中大型四足、禽兽与怪物的直杆四肢宽 `<= 5v` 直接判 `P0/P1` 拒收。必须雕刻肩胛/上臂/肘/前臂/腕/管骨/系部/蹄（或股/膝/胫/飞节/跖/爪）多段带角度的肌肉与骨节过渡（中大型管骨 `>= 6-9v`），足底精准贴地 `y = 0`。
5. **纸片扁平躯干（Flat Cardboard Profile）**：成年人形/类人生物躯干前后厚度严禁 `< 0.30 m`；战马披甲、衣物铠甲与盾牌严禁压成纸板平面。
6. **切面半圆柱悬崖与生硬直切拼接（Sliced Half-Cylinder Cliffs & Straight-Cut Abutments）**：地形/奇观/建筑台基严禁出现机械刀切半圆柱悬崖、直上直下硬切腋窝/腹股沟/桥台，所有转折需有自然岩层阶梯、扶壁、基座或肌腱过渡。
7. **棒棒糖球树与十字纸板叶面（Lollipop Spheres & Flat Leaf Cross-Planes）**：乔木与灌木严禁一根直杆顶单个规则圆球，或两张竖直十字交叉扁平叶板；必须有自然分杈枝干、多簇非对称树冠与层次透光空隙。
8. **扁平椭圆地盘（Flat Oval Ground Disks）**：奇观、水洼、草丛、地标底座严禁铺一层突兀的扁椭圆/圆盘薄饼底板，必须与地面自然融接或做立体结构基座。
9. **建筑纯色平面大盒子（Flat Painted Boxes）**：建筑立面严禁大块单一纯色 `g.box()`，必须具备真实三维凹凸浮雕（`ArchitecturalRelief` 的 `wallFrame` / `archRing` / `steppedPier`、窗楣、挑檐、勒脚、烟囱与真实切穿门窗洞口）及 `VoxelV3SurfaceCraft.paint()` 肌理。

---

### Pillar 3 -- 近景解剖、Option B 眼部、接缝与口腔卫生（Close-Up Anatomy, Eyes, Seams & Oral Hygiene）

每件带面部/头部的生物与人形**必须渲染 `Close-Up`（`--closeup eyes` 或 `--closeup head`）近景图**逐像素审查：

1. **真实雕刻 Option B 眼窝与语义通道**：
   - 必须实打实雕刻眼眶凹槽并发射 **`eye_cornea`（ID `30`）** 与 **`eyelid_skin`（ID `31`）** 体素；**严禁仅导出静态 `EYE_SOCKETS` 元数据而不雕刻角膜体素**（无角膜体素的假眼直接判 `P0` 拒收）。
   - 人形严格执行 Skill 22 **`Rev C3`（`recessDepthV = 1`、`4x2` 横向锐利 RPG 视线、齐平上睑快门、双指数非骷髅饱满面颊）**；生物执行 Near LOD0 = Option 2 / Far LOD1 = Option 1（严禁 Option 3 深宝石坑、严禁 `SphereGeometry` / `CircleGeometry` / 平面贴片）。
   - 眼窝后方须有不透光实心深色背衬，严禁掏穿头颅透视背景。
2. **明亮非黑虹膜 + 清晰眼神光**：
   - 所有具视觉物种的虹膜色 `irisHex` 相对 sRGB 亮度必须 **`>= 0.35`**（暖琥珀、翠绿、晴蓝、熔橙、霜青等符合生态的显色），搭配有界深色瞳孔（`maxPupilFillRatio <= 0.62`）与清晰白色高光点；**严禁整块 `3x3` 死黑方块或悬浮 `1px` 黑条**。
   - 仅确属盲眼/无眼物种（如盲眼洞白鱼、河蚌、水母）声明 `eyeSockets: []` + `eyelessReason`，严禁硬贴假眼。
3. **真实侧生眼 vs 前视眼朝向**：
   - 鸟类、鱼类、鲸、龟、蛙、鹿、羊、牛、马、驴、骡、骆驼、猪、犀、兔、松鼠、刺猬、蟹与多数昆虫必须采用**颅侧眼位 `facing: [-1, 0, 0]`（L）/ `[+1, 0, 0]`（R）**；
   - 捕食者（狼/猫/熊/枭）、人形与类人首领采用前视眼位 `[0, 0, 1]`（或自然微斜前侧视）。
4. **四零眼部硬禁令**：
   - **零双层重复眼**：升级老模型前必须先 `clear()` 清除旧涂色眼体素，严禁出现重影双瞳。
   - **零埋藏眼**：眼角膜必须暴露在真实头颅外表面，严禁被颊肤、头盔、缰绳、角根或毛发遮死。
   - **零外凸护目镜框（BAN #2）**：严禁在眼周加一圈 `2v+` 厚重黑/深褐方形凸出镜框或深骷髅黑眼圈。
   - **零脱离漂浮眼**：眼位不得悬空漂浮在头骨轮廓之外。
5. **口腔与关节接缝卫生**：
   - **零闭合颌线外溢粉红/猪肝红牙龈与舌头色带（BAN #1）**。
   - **零分离箱式下颌缺口（Detached Box-Jaw Gap）**与前突大平板下巴，严禁 `OralSculpt` 反向 `loft` 穿出下颌底面。
   - 头颈、肩臂、骨盆大腿、腕手与踝足衔接处严禁出现空气裂隙、错位阶梯或直角硬切。

---

### Pillar 4 -- 实态动作生物力学与穿戴实装检验（Posed Biomechanics & Wearability Sanity）

**绝不在静态绑定姿势（Bind Pose / T-Pose）下给生物、人形或服饰直接放行！** 必须抽检真实姿态帧（`idle`、`walk`、`run / gallop`、`sit / sleep / rest`、`attack / cast`，禽类加检 `preen` / `fly`）与实装试穿图：

1. **禽类休息/坐姿腿部向后 Z 字折叠铁律（Avian Leg Z-Fold Law）**：
   - 鸡、鹅、鸭、鸮、雀、鹰、鹤等所有禽类在 `sit / sleep / rest` 状态下，双腿必须沿真实鸟类胫跗/跗跖关节**向后 Z 字折叠并收埋于腹羽之下**，身体重心稳落贴地，头颈自然低垂或回转；**绝对禁止双腿向前直踹伸出胸前**！
   - 禽类待机翅膀收纳自然（`idle` 腕部 `|rz| <= 45 deg` 无插穿胁腹），`fly_flap` 振幅 `>= 25 deg`，`preen` 梳理羽毛必须同时驱动翼动（`>= 10 deg`）与头颈探羽（`>= 15 deg`），且非禽类严禁错误绑定 `preen`。
2. **分物种真实休息姿态**：
   - **马科（马/驴/骡）**：默认支持**站立打盹/休憩（Standing Rest）**（单后蹄微屈卸力、垂首松耳），不得生硬卷曲或劈叉趴地。
   - **反刍偶蹄类（牛/羊/鹿/山羊/骆驼）**：采用**胸骨伏卧（Sternal Recumbency）**，四肢按前腕向后、后飞节向前自然收折于胸腹两侧，绝不四腿穿地或僵直前伸。
   - **犬科/猫科**：自然侧卧或盘身蜷缩，脊柱与尾链平滑弯曲。
3. **步态相位、关节极性与战斗动作分化**：
   - **零同步摇木马疾驰（Zero Lockstep Gallop）**：四足 `run / gallop` 必须具备真实的非对称旋转/交叉步态相位差与脊柱俯仰屈伸，禁止左右前腿与左右后腿成对机械同摆。
   - **关节极性与待机稳定**（对齐 `scripts/engineering/check-motion-quality.mjs`）：`idle` 腿抖动幅度 `<= 4.0 deg`、角速度 `<= 25 deg/s`、膝盖符号翻转 **`0` 次**、根节点浮空/下沉 `<= 3.0 mm`；肘关节反向过伸 `<= +3.0 deg`；冲锋攻击腿摆 `>= 15 deg`、前扑位移 `<= 1.25 * L`、零钻地（`>= -0.20 * H`）；禁止给有角偶蹄类误套人形 `HeavyStrike`；禁止非 `MischievousSocial` 生物带 `tantrum`。
   - **人形/类人攻击按武器与物理/法术双维度分化**：手持单手剑/斧、双手巨剑/长柄、匕首、弓箭、盾牌、空手与法杖/法术施法必须呈现清晰可辨的起手、发力轨迹与收势差异；跨体型节奏有明显区分（如食人魔起手时长 `>= 1.45x` 哥布林）。
4. **可穿戴服饰必须套在人形假人上做四视图实穿检验**：
   - 所有 287 件 `garment` 及文化套装**必须挂载到 `1.75-1.76 m` 标准人形假人（含可换装内衬基体）上渲染 `Front / Back / Side / Top-Down` 四视图（及行进/转身态）**，逐项核查：
     - **闭合裆部与裤腰**：长裤/短裤/长袍裆部完整封闭，无穿空、无纸尿裤鼓包；
     - **真实连通肩带与衣领**：肩带、吊带、披风扣、袖笼与躯干真实相连，严禁悬浮袖筒或悬空肩甲；
     - **精确 `hostSlot` 轮廓**：头盔、胸甲、披风、腰带、手套、长靴各具专属结构轮廓，严禁同类换色克隆；
     - **非棋盘格着色**：发丝、毛皮、斑纹与织物顺结构走向分层着色，严禁高频黑白棋盘噪点；
     - **四层净空无穿模**：遵守 Skill 12 / 22 的 `Layer 1..4` 净空层级，躯干、臂腿皮肤与内衬不得穿出外衣表面，且 `HEAD / NECK / HAND_L / HAND_R` 永久保护区不被隐藏。

---

### Pillar 5 -- 干式水容器壳与跨引擎工程卫生（Dry-Container & Cross-Engine Hygiene）

对齐 `Godot 4.7 + Rust (gdext)`（方案 C+）与 *The Seed* 真实流体物理引擎铁律：

1. **零静态烘焙蓝水块（Zero Static Baked Water Slabs）**：
   - 喷泉、水池、饮水槽、古井、蓄水缸、浴池、引水闸、水桶、木桶与船舱底舱，**严禁在体素网格内预先填死静态蓝色/青色水块或悬浮水平面片**。
   - 一律只雕刻 **100% 干燥、底壁闭合的水密容器外壳**，并导出纯数据 `fluidContainers` 数组（每项必含 `closedShell: true`、`initialMass: 0`、`capacityLiters`、`rimHeightM`、`innerBounds`）。
   - 水车、水磨、水闸等水动力机构保留可分离旋转轴与叶片刚体（`kineticParts`），由运行时水流冲量驱动。
2. **零纸板气象幕布（Zero Cardboard Weather Curtains）**：
   - `weather_curtain` 严禁做成不透明硬质条纹竖板或死板彩纸墙，必须具备层次透空、粒子/体积雾兼容结构与合理边界。
3. **规范语义材质键（Canonical Semantic `materialKeys`）**：
   - 所有体素写入必须绑定 `docs/architecture_research/semantic_material_table.json` 中的规范语义材质键（如 `ashlar`、`timber`、`plaster`、`forged_metal`、`brass`、`fabric`、`silk`、`leather`、`fur`、`feather`、`scale`、`chitin`、`bone`、`glass`、`glaze`、`eye_cornea`、`eyelid_skin`、`skin_living`、`emissive_rune`）。
   - **精雕资产零 `matte_voxel` 回退**，严禁跨类误配 `paint()` 预设（如禁止给皮革/布料用 `plaster`）。
4. **跨引擎接口与预算红线**：
   - **`src/content/packs/**` 零 `three` 导入**（由 `scripts/engineering/check-no-new-pack-three.mjs` 拦截），所有坐标与四元数采用纯 `{x,y,z}` / `[x,y,z]` / `[x,y,z,w]`。
   - **零顶层同步构建**：模块顶层严禁调用 `build()`、`buildVisual()`、`meshWithBakedAO()`、`new VoxelCraftGrid()` 或 `grid()`。
   - **双签名与分级 LOD**：支持 `build(idOrOpts, maybeOpts)` 与 `buildVisual(idOrOpts, maybeOpts)` 及 `inspectGrid`，返回有限 `stats` 且满足 **`lod1Verts < lod0Verts`**。
   - **LOD0 顶点预算**：统一硬顶 **`<= 350,000`**（常规建筑 Tier B `<= 340,000`、生物 Tier B `<= 300,000`，彻底杜绝 `498K / 587K` 超标体）。
   - **字符与文案卫生**：零带空格中点（`U+00B7`）、零 Unicode emoji、零高风险外部 IP 禁用词、零内部版本号/开发黑话泄露。

---

### Pillar 6 -- 反克隆与防降质批次门禁（Anti-Clone & Anti-Regression Batch Gate）

1. **反克隆 3D 体素占位哈希门禁（Color-Blind 3D Occupancy SHA-256）**：
   - 对每波（Wave）产出的全部资产调用 `inspectGrid`，提取按局部最小坐标归一化的**去色 3D 实心体素占位集合**并计算 SHA-256。
   - **硬门禁**：每波唯一 3D 形态哈希占比必须 **`>= 90%`**（`unique_shape_hashes >= Math.ceil(0.90 * wave_size)`）。凡靠同一模具批量换色冒充不同道具、家具、遗物、服饰或建筑的批次一律报错阻断。
2. **原地升级防降质门禁（Anti-Regression In-Place Upgrade Gate）**：
   - 对既有精雕资产的原地修复/增补，严格核验相对 `origin/main` 基线：
     - **LOD0 顶点数保留率 `>= 95%`**（全库建筑防降质脚本底线 `>= 85%`，常规原地修补强制 `>= 95%`）；
     - **唯一顶点色保留率 `>= 95%`**（建筑底线 `>= 70%`）；
     - **三轴外包盒漂移 `<= 4%`**（允许结构补齐类 `<= 8%`）；
     - **零体素变粗**（`voxelSizeMeters` 只允许维持或变细，严禁从 `0.0625 m` 退化为 `0.08-0.125 m`）；
     - **零剥离**：既有 `ArchitecturalRelief`、`paint()`、具名导出、`kineticParts`、`interactionSockets` 与 `atomicSpec` 端口零丢失；
     - **零静默覆盖**：严禁新建粗体素平色文件覆盖既有变体 A 精雕主 ID。

---

### Pillar 7 -- 强制交付前多角度出图 + 独立识图自修闭环（Mandatory Pre-Delivery Multi-Angle Render + Vision Self-Fix Loop）

所有本地与云端资产波次在打包或提交前，必须无条件走完以下 5 步闭环：

1. **离线多角度出图（含 `1.75 m` 人体比例尺与近景）**：
   - 使用零浏览器、零 GPU 的纯 Node CPU 离线渲染器：
     ```sh
     node scripts/engineering/render-voxel-contact-sheet.mjs \
       --file <module_path> --entry <entry_id> \
       --out /tmp/qa_review/<wave>/<id>.png \
       --closeup <eyes|head|front|auto> --size 384 --lod 0
     ```
   - 至少输出 6 视角（`Front 3/4`、`Back 3/4`、`Front`、`Side +X`、`Top-Down 3/4`、`Close-Up`），叠加 `1.75 m` 人形参照比例尺对照图（建筑/船只/生物/家具/道具/植被必出；服饰必挂人形假人四视图；生物抽检实态动作帧）。
2. **逐张独立识图审查（Vision Inspection of EVERY Tile）**：
   - 单独拉起识图复审 pass（`read_file` 逐张查看每一张 PNG 的全部 6 个面板，单席不超过 `<= 25` 张图，防漏看/疲劳）。
   - 按本 Skill 七柱清单与第 2 节品类评分表逐项打标（`PASS / P1 / P0`）并记录精确像素观察证据（视角、部位、坐标或比例偏差）。
3. **直接原地修复并复验（Direct In-Place Fix, Zero User Questions）**：
   - 只要检出任意 `P0` 或明显 `P1` 缺陷，**严禁向用户提问“是否要修复”**；立即原地修复代码 -> 重跑确定性门禁 -> 重新出图 -> 再次识图复验直至全员 `PASS`。
4. **证据留痕与沙盒磁盘清理**：
   - 将精简结构化审查/直修日志写入约定 `evidence/` 目录下的 JSON/Markdown 报告；每波确认通过后立即清理临时 `/tmp/qa_review/<wave>` 大图（最坏样例对比图按需打包留证）。
5. **写入云端本地 Memory（永久生效）**：
   - 每次云端会话启动或接单时，将本 Skill 23 七柱清单与“出图 -> 逐张看图 -> 直接原地修 -> 复验通过再打包”规则写入该云端会话自身 memory，确保长对话压缩后仍持续执行。

---

## 2. 十大资产类别专属 QA 审查 rubric 速查表（Per-Category QA Rubric）

| # | 资产类别 | 核心比例基准（对 `1.75 m` 人形） | 几何精度与预算红线 | 专属视觉与结构必查项（P0 否决点） | 专属交互 / 运动 / 侧车必查项 |
|---|---|---|---|---|---|
| 1 | **四足动物与坐骑**<br>（Quadrupeds / Mounts） | 马肩 `1.45-1.65 m`、鹿 `0.85-1.05 m`、羊 `0.72-0.85 m`、牛 `1.35-1.55 m`、驼 `1.80-2.00 m` | `vs <= 0.014-0.025 m`（巨兽 `<= 0.036 m`），LOD0 `<= 300K` | 零纯椭圆薯蛋环、零 `cos(theta)` 细颈、管骨 `>= 6-9v`、清晰肩胛/肘/膝/飞节/系部/贴地蹄、零脱离箱式下颌与粉红牙龈外溢 | Option B 颅侧眼（`eye_cornea` + 亮虹膜 >= 0.35）+ `expressionSpec` + 26 族 `speciesTaxonomy`；马站立休憩、反刍胸骨伏卧、零摇木马同步疾驰 |
| 2 | **禽类与羽翼兽**<br>（Birds / Avian） | 雀 `0.14-0.22 m`、鸡/鸭 `0.32-0.48 m`、鹅 `0.55-0.78 m`、鹤/雕 `0.75-1.25 m`、狮鹫/飞龙 `1.6-4.5 m` | `vs <= 0.008-0.022 m`，LOD0 `<= 300K` | 腿爪不过细且真实接地、分层羽翼而非硬木板、锐利分体喙部与真实侧生眼（枭类前视）、零无颈插头 | **强制核验坐/休态双腿向后 Z 字折叠埋于腹下（严禁前踹！）**；`idle` 翼腕 `|rz| <= 45 deg`、`preen` 翼动 `>= 10 deg` + 头动 `>= 15 deg` |
| 3 | **水生 / 两栖 / 爬行 / 虫蛛 / 魔物与首领**<br>（Aquatic / Reptiles / Insects / Monsters） | 蛙/蟹 `0.12-0.35 m`、鱼 `0.25-1.2 m`、人形魔物 `1.4-2.8 m`、巨龙/首领 `3.0-12.0 m` | `vs <= 0.012-0.036 m`，LOD0 `<= 300K` | 非椭球背甲/鳞片/节肢分节、关节咬合无缝、口腔与獠牙整洁（BAN #1）、零纸板翼膜；保留已认可人形魔物廓形不降质 | 盲眼种（如盲鱼/河蚌/水母）诚实空眼 `eyelessReason`；`serpentine >= 7` 骨、`floating_ethereal >= 3` 骨；首领与小怪攻击起手差异 `>= 1.45x` |
| 4 | **可换装人形、种族与 NPC**<br>（Modular Humanoids / NPCs） | 标准人类 `1.75-1.76 m`（矮人 `1.39-1.46 m`），躯干前后厚 `>= 0.30 m` | Tier C `0.010 m`（`95-130K`）；Tier B `0.012 m`（`65-75K`） | `Rev C3` 双指数饱满面颊（零凹颊骷髅）、`4x2` `recessDepthV=1` 齐平快门眼、零 `ry=rx` 吞颈与纸尿裤裆、零鼻黑洞与面颊灰泥斑 | 20+5 规范点分驼峰 `AvatarRig` 骨名 + `expressionSpec` v1（闭眼零漏色）+ `bodyMask`（禁隐头颈手）；武器/物理/法术攻击分轨 |
| 5 | **可穿戴服饰与护甲**<br>（Garments / Wearables） | 按 `1.75-1.76 m` 人形实穿贴合，遵循 `Layer 1..4`（`8-90 mm`）净空 | `vs 0.005-0.010 m`，LOD0 `<= 90K` | **必挂假人四视图检查**：封闭裆部、真实连通肩带与衣领、精确 `hostSlot` 轮廓、非棋盘格发丝/布纹、零布穿肉或内衬漏出 | 准确 `hostSlot` / `coverageMask` / `clothParts`（XPBD 垂摆 `pin: 'top'|'left'`）；每波去色 3D 形态哈希唯一率 `>= 90%` |
| 6 | **建筑与巨构模块**<br>（Buildings / Megacity V1 & V2） | 门洞 `>= 1.25 x 2.25 m`、层高 `>= 3.0 m`（净 `>= 2.6 m`）、楼梯宽 `>= 0.9 m` / 级高 `<= 0.21 m` | 单体严格 `0.0625 m`（`complex <= 0.08 m`，试点 `0.10/0.20/0.25 m`）；LOD0 `<= 340K` | 必含 `ArchitecturalRelief` + `paint()`（零纯色平盒）、门窗真切穿（零玻璃挡道）、屋顶檐口/柱础/阶梯比例协调、喷泉水池全干空壳 | `levels_disconnected === 0`、合法 `kineticParts`、`atomicSpec` v1、纯数据 `fluidContainers`（`initialMass: 0`）、零覆盖精雕主 ID |
| 7 | **植被与乔木**<br>（Flora / Trees） | 成年乔木 `4-14 m`（古树 `16-24 m`）、灌木 `0.5-1.8 m`、作物 `0.3-1.6 m` | `vs <= 0.050 m`（精致花卉 `0.010-0.025 m`），LOD0 `<= 360K` | 自然树根抓地、多级分杈枝干与层次非对称叶簇；**严禁棒棒糖规则圆球、十字竖直纸板叶面或扁平圆盘草垫** | 规范语义材质（`timber`、`foliage`、`bark`、`moss` 等，零 `matte_voxel`）、受风摆动契约干净、零 `three` 导入 |
| 8 | **船只与陆空载具**<br>（Vessels / Vehicles） | 帆船/战船 `10-35 m`（旗舰至 `48 m`、小舟 `6-10 m`）；车马/雪橇 `1.6-4.8 m` | `vs <= 0.040-0.0625 m`，LOD0 `<= 350K`（杜绝 `498K` 超标） | 真实船壳线型与龙骨、可走宽敞甲板、无破洞漏风外壳、干式空心底舱（零静态蓝水）、真实帆索桅杆/轮毂车轴 | 完整 `stats` + 双签名 `build/buildVisual` + `LOD1 < LOD0`；干式 `fluidContainers`、XPBD 帆面 `clothParts`、合法 `kineticParts` 与 `atomicSpec` |
| 9 | **奇观地貌与气象幕布**<br>（Biome Wonders / Weather） | 奇观对齐真实宏大尺度（瀑布悬崖/巨石阵/遗迹 `4-30 m+`）；气象幕布覆盖合理空域 | `vs <= 0.050-0.080 m`，LOD0 `<= 350K` | **零刀切半圆柱悬崖、零扁平椭圆地盘、零硬纸板条纹气象墙、零静态假蓝水瀑块**；岩层/地脉自然过渡 | 含水奇观声明干式 `fluidContainers` / `fluidSource` 端口；语义材质零 `matte_voxel`；每波 3D 形态哈希唯一率 `>= 90%` |
| 10 | **家具、道具、武器、餐具与遗物**<br>（Props / Furniture / Weapons / Tableware / Relics） | 椅坐 `0.45 m`、桌 `0.75 m`、剑 `0.95-1.25 m`、杯 `0.11-0.15 m`、盘 `0.22-0.28 m` | 小道具/餐具 `<= 0.008-0.012 m`、武器 `<= 0.010 m`、家具 `<= 0.020 m`；LOD0 `<= 80K-210K` | 绝不出现巨人酒杯/迷你矮椅/砖头长剑；容器（井/槽/桶/碗/锅）内部真挖空且干燥；细部结构清晰不糊成死块 | 非空语义 `atomicSpec` v1（`ports[]` 坐标落在 `bounds` 内）；水容器必带干式 `fluidContainers`；每波去色 3D 形态哈希唯一率 `>= 90%` |

---

## 3. 缺陷分级标准（Severity Triage: P0 / P1 / P2）

- **`P0`（硬阻断 -- 严禁交付/必须立即修复或隔离）**：
  - 严重尺度失真（偏离真实比例 `> 25-30%`，如 `0.4 m` 巨人酒杯、`< 2.0 m` 撞头建筑门洞、`< 6 m` 玩具远洋船、矮化缩水马/驴）。
  - 严重原始体素/解剖畸变（`<= 4v` 牙签腿、2 格 `cos(theta)` 细颈、纯椭圆薯蛋配火柴棍腿、脱离下颌空隙、棒棒糖球树、扁平纯色建筑大盒、刀切半圆柱悬崖）。
  - 眼部硬违例（无实雕 `eye_cornea` 假眼、埋藏/浮空/双层重影眼、死黑方块眼、外凸护目镜框 BAN #2、闭合颌线粉红牙龈外溢 BAN #1）。
  - 实态动作或试穿硬坏点（禽类坐休双腿前踹、锁步摇木马疾驰、膝肘反向翻转、服饰开裆/悬空肩带/严重穿模）。
  - 干式水体/跨引擎/反克隆硬违例（容器内烘焙静态蓝水块、`matte_voxel` 精雕回退、新引入 `three`、LOD0 顶点数 `> 350K`、同波去色 3D 形态重复克隆率 `> 10%`、原地降质或静默覆盖精雕主 ID）。
- **`P1`（中度缺陷 -- 须纳入定向打磨或返工队列）**：
  - 轮廓基本可辨但仍有轻度椭球环纹、直棍感偏重（`5v` 细腿）、粗步长影响近景质感、轻微纹理棋盘感、少量可优化接缝或非阻断侧车缺口。
- **`P2`（达标标杆 -- 可直接签收并作为内部参考）**：
  - 七柱全绿，真实比例对照自然，多角度与近景 Silhouette/肌理/眼部/动作/穿戴均无肉眼瑕疵，全部确定性门禁 0 报错。

---

## 4. 配套确定性验证命令速查（Deterministic Gate Commands）

在视觉出图前/后，按涉及品类配合以下纯本地脚本联合验真（重型全库构建串行执行）：

```sh
# 1. 离线 CPU 6 视图 + 近景接触表出图（零浏览器 / 零 GPU）
node scripts/engineering/render-voxel-contact-sheet.mjs \
  --file <path/to/asset.js> --entry <entry_id> \
  --out /tmp/qa_review/<id>.png --closeup <eyes|head|front|auto> --size 384 --lod 0

# 2. A/B 盲评或改前/改后同镜框对比
node scripts/engineering/render-voxel-contact-sheet.mjs \
  --compare-a <before.js> --compare-b <after.js> \
  --out /tmp/qa_review/<id>_ab.png --label-a BEFORE --label-b AFTER --closeup auto

# 3. 建筑与素材防降质门禁
node scripts/engineering/check-asset-quality-regression.mjs --file <path/to/asset.js> --strict

# 4. 生物实态动作 30Hz 门禁（待机抖动 / 膝肘极性 / 禽类理羽 / 攻击分化 / 跨引擎一致）
node scripts/engineering/check-motion-quality.mjs --entry <entry_id> --json

# 5. 跨引擎零 three / 原子端口 / 打包校验 / 文案与 IP 卫生
node scripts/engineering/check-no-new-pack-three.mjs --json
npm run eng:atoms
npm run eng:packs
npm run eng:copy-ip
```

---

## 5. 云端会话永久记忆写入模板（Cloud Session Memory Snippet）

所有云端资产生产与质检会话（`Session 2 / 4 / 5 / QA`）开工时，必须将以下精简铁律持久化至其本地会话 Memory：

```text
Skill 23 Pre-Delivery Visual QA Iron Laws:
1. Scale: Always inspect every asset side-by-side against a 1.75m human reference bar (doors>=2.2m, floors>=3.0m, horses 1.45-1.65m, deer 0.85-1.05m, sheep 0.72-0.85m, ships 10-35m, chairs 0.45m, swords 0.95-1.25m, mugs 0.11-0.15m, trees 4-14m).
2. Anti-Primitive: Reject concentric ellipsoid egg rings, cos(theta) steep-neck twig collapse, ry=rx swallowed neck/diaper crotch, <=5v toothpick limbs, flat <0.30m cardboard torsos, half-cylinder cliffs, lollipop sphere trees, oval ground disks, and flat single-color building boxes.
3. Close-Up Eyes & Oral: Enforce real carved Option B eye_cornea (ID 30) + eyelid_skin (ID 31), iris luminance >= 0.35 + catchlight, true lateral facing on prey/birds/fish/ungulates, zero dummy EYE_SOCKETS, zero double/buried/goggle eyes (BAN #2), zero detached box-jaw gaps or exterior pink gum bleed (BAN #1).
4. Posed Biomechanics & Wearables: Inspect real posed frames (avian sit/rest MUST Z-fold legs backward under belly, NEVER kicked forward; horses standing rest; ruminants sternal recumbency; zero lockstep gallop or knee inversion; humanoid attacks split by weapon class x physical/magic); render garments ON a 1.75m mannequin (Front/Back/Side/Top-Down) verifying closed crotch, real shoulder straps, exact hostSlot, non-checkerboard hair, zero clipping.
5. Dry-Container & Cross-Engine: Zero static blue water slabs (closedShell: true, initialMass: 0 fluidContainers only), zero cardboard weather curtains, canonical semantic materialKeys (zero matte_voxel), zero three imports in packs, <=350K LOD0 verts, zero top-level eager build(), zero U+00B7 or emoji.
6. Anti-Clone & Anti-Regression: Color-blind 3D voxel occupancy SHA-256 uniqueness >= 90% per wave; >= 95% vertex/color retention on in-place upgrades.
7. Vision Self-Fix Loop: Render 6-view + close-up + 1.75m scale PNGs, visually inspect EVERY tile, fix defects directly in-place without asking the user, re-render and re-verify before final packaging.
```
