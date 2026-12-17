# 04 生物体型、连续解剖与关节验收 V3.2

新族群先按 [17](17_CREATURE_FAMILIES_AND_VARIANTS.md) 查卡、旧模与 49 族可达外观，按可达变体逐个验收。

先过 [五态和网格准入](04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md)，再按本页交解剖，按 [11](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 交词典与动作（含 49 族矩阵与两份首件样例）。登记每只成体、幼体或幻想变体的量尺、栖地和运动方式。远近档共享同一绑定骨架。进入世界前同步 bounds、碰撞、骑乘、脚底和水线。

## 成体量尺表

生物展台人像高 1.80 m。以下是本项目典型成年个体的制作范围，按对应轴或关节量取，不能把角高、肩高和翼展混用。幼体、小型亚种和异种按设定另交依据。截图上的透视比例只供找疑点。

| 物种 | 对照范围（米） | 量法 |
|---|---|---|
| 大型鲸类 | 14–24，座头鲸样板 16.03 | 正中轴吻端至尾鳍末端 Z，排除水花 |
| 大型飞龙 | 4.5–9，样板 5.825，含角高 3.425 | 绑定展开翼尖间 X，另拍地面收翼 |
| 灰狼 | 肩高 0.65–0.90，躯干含头 1.0–1.6 | 前足底至肩峰，另量吻端到尾根 |
| 梅花鹿 | 肩高 0.75–1.20 | 角高另列，后蹄与前蹄同平面 |
| 棕熊 | 肩高 1.0–1.55，体长 1.7–2.8 | 四足站立，不用直立威吓姿态量高 |
| 骑乘马 | 鬐甲高 1.4–1.8 | 去鞍后量，骑乘挂点另验 |

扫描器自动核对可识别的成年座头鲸与具翼飞龙。其他动物按上表交侧视量尺和正交截图。陆栖站姿最低点误差 ≤1 mm，末端支撑高度差 ≤25 mm。前螯、悬爪、角和装饰不计支撑脚。水生另交浮力基准。

## 怎么雕

- **禁止椭圆体拼接造成串珠收腰。** 在同一格系沿 +Z 记录截面，包含 z、中心高、左右半径、上下半径。用 [axialProfile 与 sculptor](../../src/core/creature_motion/AnatomyLoft.js) 的分段三次插值，极值处切向归零。各骨按同一截面函数取样，在枢轴处按最大弯角算套芯深度。每骨各轴 ≤256 格，父子须相连。改变轮廓靠局部截面和鳍根过渡，不能用独立圆球遮缝。
- [座头鲸](../../src/core/creature_motion/HumpbackExemplar.js) 用 0.035 m 格距，登记 colossal_megafauna。五节脊柱共用一条背腹线，头、颌分离，刻凹眼和腹褶，胸鳍前缘带波节，水平尾鳍中央留缺口。游动时俯仰波依次过五节和尾柄。沿轴长 14% 邻域找双侧峰，两个相隔的谷底均 ≤较低邻峰的 80% 时回查侧影。自然细尾柄只出现一次，不应修成圆柱。
- [飞龙](../../src/core/creature_motion/WyvernExemplar.js) 用 0.025 m 格距。禁止僵硬双折板翼。左右各按 shoulder → inner → wrist → tip 建父子链，例如 wing_L_shoulder 至 wing_L_tip，右侧换为 R。四段分别承重、抬升、折腕、泄力。各分片逐弦补面，相邻段共用铰线，肩关节后掠，肘腕沿弦折叠。翼膜在关节处弧高归零。旧 outer 挂点指向真实 wrist，不重复提交。大飞龙交四段，鸟类至少三段，昆虫薄翼另审。耳、颌、双节颈、四节棘尾、四肢 upper → lower → paw 单独驱动。
- 用 [示范入口](../../src/core/asset_runtime/NextGenExemplarBuilders.js) 的 buildColossalHumpbackWhaleExemplar 与 buildFourFoldWyvernExemplar 重放。开发服打开 [鲸](../../asset-viewer.html?asset=exemplar_humpback&craft=v3&scale=1&spin=0&panel=0) 或 [飞龙](../../asset-viewer.html?asset=exemplar_fourfold_wyvern&craft=v3&scale=1&spin=0&panel=0)。仅显式请求时加入预览，原 100 包保持独立。

## 验收

- 提交绑定、侧视、腹视、收翼、展翼、振翅上下止点和攻击三阶段。每只声明 `motionProfile` 和 `availableActions`（建议将 `motionFit` 一并挂在描述符顶层），动作选自 [11 的受支持词汇表](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)。大体型单体需要独立的同屏预算，不能把样板铺成群。
- **Turn 21–22 限位、骨链与附肢铁律**：关节限位一律写入 `rig(..., { limits })`；旧 `jointLimits` 仅作带诊断兼容（`legacy_joint_limits_alias`），与 `limits` 冲突时取更紧交集（`conflicting_joint_limits`），绝不静默放宽。仅独立 `ear_L` / `ear_R` 才具备耳动与 `alert` 能力；严禁单骨重复充当两侧（`duplicate_bilateral_bone`）；附肢集合（`appendages`）由 `BodyBindings` 按真实父子关系拆分为有序、互不重叠的 `appendageChains`（独立触角允许单节点，不假设恰好左右两条），并与 `chains.appendages` 一起经共用 `resolveAppendages` 校验（实体骨、覆盖相等、无环、无重骨、无缺父、单链左右独立；非编译自报一维数组走严格线性父链校验，禁止布尔 `true` 绕过）。需切换的武器、盾、弓、号必须使用可分离挂点，实时挂点只接受 `Map` 或普通字典到本次挂载树内非根 `Object3D` 的映射，严禁数组赋值（报 `invalid_live_sockets`，不生成数字 ID）、硬焊或挂到伪父骨（`pseudo_socket_parent`，见 [12](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md)）。
- **新增独立骨架与支撑精度（Turn 22 §2.1 / §2.3）**：陆地节链使用 `serpentine`（≥7 骨、第五槽 `special`、`rooted` 锁位移），浮核生物使用 `floating_ethereal`（≥3 骨含 `root`/浮核/独立从属活动节点、第五槽 `special`），旧 `serpentine_aquatic`（→`aquatic`）与 `slime_elemental`（→`pulse`）保留不改。受载膝关节由 `ContactSolve` 在原局部轴与限位内先验旧弯向、受限时才按残差与连续性比较相反弯向；惊跳（`startle`）由 `HabitPose` 将受载骨盆过量侧倾移至未受载上躯或限幅，保持每足垫 ≤1 mm 且 `root` 锁定。不可达目标（如超出刚性半径的 `peck`）须按默认 `1 mm` 严格拒收，不得放宽容差或移动 `root`。
- **审片与门禁口径（AGENTS §1.1 / §1.4）**：后缘漏光、上臂穿胸、颈部裂口、尾尖反折、口内逆光与脚掌滑动等视觉复核，由云端素材会话在打包最终单一整合 ZIP 前通过**离线多角度出图 + 云端识图**完成并直接原地修复复验；**本地不跑 Playwright / Hydrogen 视觉看图**，仅按精确 `entry.id` 执行确定性门禁（`node --test tests/asset-nextgen-runtime.test.js tests/voxel-v3.test.js`、`eng:v3-scan` 与 `check-creature-actions.mjs`）。

## 动态接缝与口腔硬门槛

**交付两档实网格。** 绑定时相邻只能证明静止连通。用 [套芯放样](../../src/core/creature_motion/AnatomyLoft.js) 的 `loftSocketPlug(profile,zPivot,dir,bend,lodStep)` 延长子骨内芯，朝父骨取正负 Z，按返回的 from、to 扩容，先 draw 再刻表皮。父子外皮在切面相接，禁止整圈共面重叠。每骨独立连通，套芯要和该骨皮下实体相连。

- 令 R 为切面两半径的较大值，θ 为 [11](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 最终合成的俯仰偏航上限，s 为最大动画降采样步长。深度至少 `ceil(R × tan(θ)) + s` 格。R=38、θ=0.26、s=3 时取 14 格。距根归一化为 t，内缩比例 `(1−1.5/max(5,R)) × sqrt(1−0.72t²)`。随父段中心线走，半径不超过父子较小截面。隐藏芯可按 s 分环，同侧腹色过渡。
- 小关节加围绕真枢轴的圆髁，不能以大球覆盖整段。大幅折叠的翼膜沿整条铰线连续，不能把超过直角的翼腕代进躯干公式。肢端以共心骨帽检查屈伸，禁止用单根细线连接两个空壳。
- 下颌沿局部 +X 开口，鼻端 +Z。[鲸](../../src/core/creature_motion/HumpbackExemplar.js) 以后髁 [0,35,128]、13 格髁鼓支撑，颈根腹褶留在头躯。上颚凹 7 格，沿双缘每两格垂一列鲸须，深 6 格，深根浅梢。[飞龙](../../src/core/creature_motion/WyvernExemplar.js) 用 [0,99,85]、4 格髁鼓与 4 格拱顶，上下齿交错、舌尖分叉，颌底留实体厚度。
- 参照 [OralSculpt](../../src/core/creature_motion/OralSculpt.js)，上颚和咽壁归 `head`，后髁前 1–5 格封实，深色内壁覆盖整个喉口。下颌为有厚度的 U 形槽，牙龈隆起，舌有中沟，禁止舌色透出腹面。**`mouth.upper` / `mouth.lower` 必须作为逐体素回调传给 `draw.loft(profile, z0, z1, cb)`**，严禁反向写为 `mouth.upper(loft)` / `mouth.lower(loft)`（反向调用会静默失效并记入 `meta.reversedCalls`）。把 `mouth.meta` 传给 `rig` 的 `oral`，标明 `back`、`tip`、`lipY`、`throat`、`palate`、`tongue`、`gum`、`teeth` 与 `baleen`。不能靠涂黑平切面过关。
- `mouth.condyle(draw, options)` 已按铰点局部截面、`voxelSize`、偏心 `centerX`、`lodStep`、`margin` 与 `bounds` 缩放裁剪；证据不足时自动省略并返回 `{ ok: false, placed: false, reason, detail }` 写入 `meta.condyle`（如 `section_too_narrow`、`hinge_outside_section`、`hinge_outside_bounds`、`hinge_past_tip`、`insufficient_clearance`、`profile_unavailable`、`radius_below_minimum`），禁止无视截面硬塞超大髁鼓。

**交付证据** 用 `npm run eng:v3-scan -- --entry <资产ID> --json` 查 `rig.posed`、`rig.distant` 和 `rig.oral`，并用 `node scripts/engineering/check-creature-actions.mjs --entry <资产ID> --probe` 核实双档实建、锚点与口腔回调。原 Tier A 准入器保持独立。实际 LOD0、LOD1 的枢轴邻域和纵向关节公共半径 72% 处的 16 向条带须接触，容差为原格距的 `max(1.5, 0.75s)` 倍。上下颌内表面各自高度标准差 ≥0.85 格，有至少两色，须找到指定腭色、舌色。最大张口检查 5×5 咽壁射线，漏光数 0，后髁穿出 2 格以上的采样数 0。带 `motionProfile` 的新作六类异常均阻断，旧非标准轴向的诊断先人工对照。正侧、腹面、口内逆光与收翼复核在云端打包前离线出图 + 识图完成并直接修复，离散采样不能证明任意视角永不穿插。

## 轮廓、目光和承重

在无色侧影上先连起肩峰、肋廓、腰腹与髋骨。逐截面调宽高及上下缘，弯身时复查肌群过渡。对照 `cfam_boar_bramble_wild` 的连续背线，保留物种自己的腰线和发力点。每个体段、独立掉落物的切面与宿主都要去掉临时支架后，从背、底和斜逆光核对多层承接面积。单格细桥会通过连通性检查，却会在侧视图露出空隙。

先定眼眶深度、上下睑、瞳孔方向，再画脸盘、毛束和盔甲。最后从对话距离和侧前方复看双眼是否仍露出。换中性光、逆光和夜光，缩到远档，区分瞳孔、角膜反光与周边矿物亮斑。深色毛羽按部位改变生长方向、边缘轮廓、明度层次和反射。交原色与剪影对照。姿态端按 [11](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 标足底、嘴与鞍锚。目检说明指到具体部位和时间点。
