# 11 物种动作参数与微行为 V3.2

先按 [04](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) 交合格骨架和五态动画。运动原型只描述动作层，继续使用已有骨骼层级、绑定姿态与物种专属几何。旧条目无声明时沿用原五态，选择新增动作才初始化扩展驱动。

## 选原型再选习性

| motionProfile.archetype | 主要运动 | 解剖复核 |
|---|---|---|
| biped | 骨盆与肩胸反转、前倾 | 支撑脚与摆臂相反 |
| quadruped | 胸廓俯仰、前后肢相位 | 快跑时检查足端和下颌 |
| avian_winged | 左右相位差、内外翼滞后、滑翔 | 翼根连续、折翼不穿胸 |
| serpentine | 沿 segment 传播弯曲波 | 相邻节顺序及腹面贴地 |
| crustacean_arachnid | 侧移和错相摆腿 | leg 编号控制相位 |
| aquatic | 躯干俯仰、鳍尾分段传播 | 摆尾方向与水流一致 |
| floating_ethereal | 周期升沉和侧漂 | 上下净空覆盖完整周期 |
| colossal_boss | 低频负重、明显前摇 | 确认受力脚、镜头和判定时间 |

按 **真实运动差异** 设计物种。对同原型相邻物种至少改变一项主步态、一项次级动作和一种待机习性。禁止全靠换色或相位差。头部扫视、觅食、梳羽等只影响姿态，移动路径、警戒目标和伤害窗口由游戏逻辑判定。

~~~js
const motionProfile = {
  archetype:'quadruped', strideHz:1.83, sway:0.085, lateral:0.014, counter:0.055,
  tailLag:1.16, crestLag:0.38, breathHz:0.68, breath:0.007,
  curiosity:0.1, idle:'prowl', windup:0.44
}
const handle = entry.buildVisual({motionProfile,instanceId:'north_pass_wolf_03'})
handle.animate(1.25,'walk',{distance:17})
handle.dispose()
~~~

## 参数和生命周期

- 资产可在条目上声明 motionProfile，或将它交给 `rig(...,ctx,{motionProfile})`。预览时 ctx 同名字段优先。保留原来的 rig archetype 和对应 special。世界克隆独立持有姿态，使用稳定放置 ID 区分同种个体，禁止依赖全局随机数。
- strideHz、breathHz 为每秒周期且必须 >0。lateral、breath 为米。sway、counter、tailLag、crestLag、curiosity 为弧度。翼类另给 wingAsymmetry、glideRatio，范围 0–1。glideRatio 越高，旧 fly 振幅越小，显式 fly_glide 用低幅翼弧。windup 是正秒数，攻击开场收身后接回原有攻击动作，独立战斗时钟可传 attackElapsed。
- idle 仅取 graze、preen、prowl、perch、coil、guard、forage。结合食性、栖地、戒备心理选取。骨名沿用 pelvis、torso、head、neck_0、leg_FL_upper、wing_L_outer、tail_0、crest、ear_L 等，数字尾节由根到尖递增。新挂点在 [动作驱动](../../src/core/creature_motion/CreatureMotionDriver.js) 中统一映射。
- 输入绝对秒数与米制 distance。近景全速，中距约 12 Hz，95 m 起暂停。切回近景直接采样当前相位。战斗前摇只定表现，不得依赖可见性推进玩法。卸载释放句柄。

## 验收

在同一时刻、同一实例相位对比两物种。录 idle、walk、run、attack、special，至少取 0、0.3、0.6、0.9 秒的头、胸、腿和尾轨迹，核对足端漂移、膝肘反折、待机穿插及重复取样无累积。再测 35 m 与 95 m 两侧和同种多只。交 [DNA 预设](../../src/core/creature_motion/CreatureMotionDNA.js) 覆写值、实例预算与 [真实灰狼和鹿的测试](../../tests/asset-nextgen-runtime.test.js) 同类证据。仍须通过原五态准入。

## V3.2 物种动作清单

[动作库](../../src/core/creature_motion/CreatureActions.js) 提供 31 个调用键，含五个兼容入口，其中 special 是原型特技别名。保留 handle.clips 的顺序，扩展项读 handle.availableActions。大型飞龙、鲸与主战首领按习性选择至少 16 个入口，不能用同一动作改名凑数。野生小动物和无翼物种只交生理上有意义的子集。预览前五键和暂停位置不变，扩展键按清单追加。

| 用途 | 调用键 |
|---|---|
| 兼容 | idle、walk、run、attack、special |
| 接近与撤离 | prowl、backstep |
| 水生 | swim、dive、surface、bank |
| 飞行 | takeoff、fly_flap、fly_glide、land |
| 接触与冲击 | attack_bite、attack_claw_l、attack_claw_r、attack_tail_sweep、attack_charge、attack_pounce、attack_stomp |
| 专属攻击 | attack_wing_gust、attack_breath、attack_breach_slam |
| 受击与生态 | hit_flinch、stagger、roar、graze、sleep、death |

~~~js
const motionProfile = {
  archetype:'avian_winged', strideHz:1.17, wingLag:0.67, wingAsymmetry:0.09,
  glideRatio:0.47, tailLag:0.74, crestLag:0.32, curiosity:0.08, idle:'guard',
  windup:0.64, strike:0.22, recovery:0.68
}
const availableActions = [
  'prowl','backstep','takeoff','fly_flap','fly_glide','land','attack_bite',
  'attack_claw_l','attack_claw_r','attack_tail_sweep','attack_wing_gust',
  'attack_breath','hit_flinch','stagger','roar','sleep','death'
]
const h = entry.buildVisual({motionProfile,availableActions,instanceId:'cliff_guard'})
for (const actionElapsed of [0,0.64,0.86,1.54]) {
  h.animate(10+actionElapsed,'attack_bite',{actionElapsed,distance:8})
}
h.dispose()
~~~

1. 新作在条目上并列声明两字段，并原样透传 ctx 至 rig。也可传 rig 第五参。ctx 优先，未知动作报错，五个兼容入口自动补齐。world 实例用独立时钟和骨架，切换 root.userData.clip，单次动作结束由玩法切回 idle。重复同一击可显式重置 actionElapsed，旧 attackElapsed 优先。不可依赖渲染次数触发命中。
2. windup、strike、recovery 皆为正秒数。前摇重心后移或张口，到达出击峰后平滑回收。逐击对比收身、命中与回位，验左右爪反相、尾扫从根到尖、咬合闭颌、吐息持续张颌、跃水时整条脊柱俯仰。受击和死亡不取代战斗判定。
3. 机翼按肩、内翼、腕、翼尖传播，阶段差为 wingLag 弧度。地面 idle、walk、prowl 三态验收翼，滑翔保留弧度。腹尾按 tailLag，颈与冠按 crestLag。对照 [鲸](../../src/core/creature_motion/HumpbackExemplar.js) 的五节背线及 [飞龙](../../src/core/creature_motion/WyvernExemplar.js) 的四段翼和棘尾，禁串珠躯干与两段板翼。用 1.80 m 人像复核成年鲸 14–24 m、飞龙展翼 4.5–9 m。

## V3.2 动态连续性

[内核](../../src/core/VoxelV3RigKernel.js) 从绑定姿态开始采样，[驱动](../../src/core/creature_motion/CreatureMotionDriver.js) 叠加习性和动作，最后由 [commitJoint](../../src/core/creature_motion/JointConstraints.js) 限位并同步 Three.js。每条链只有一个 root 直系主躯干 main。飞龙用 pelvis，鲸用 spine_0。呼吸、振翅升降、横摆位移、冲刺前探只作用于 main，所有其他骨的 position 等于 pivotLocal。世界位移仍归移动裁决。禁止 solve 或克隆回调在提交后挪骨。

| 局部关节 | rx 弧度 | ry 弧度 | rz 弧度 | 俯仰偏航合成上限 |
|---|---|---|---|---|
| torso、chest | −0.24 至 0.20 | ±0.22 | ±0.18 | 0.24 |
| spine 子段 | ±0.24 | ±0.26 | ±0.14 | 0.26 |
| neck | −0.32 至 0.36 | ±0.35 | ±0.20 | 0.36 |
| head | −0.35 至 0.40 | ±0.45 | ±0.24 | 0.45，鲸收紧至 0.13 |
| tail、segment | ±0.32 | ±0.42 | ±0.22 | 0.42 |
| jaw | 鲸 0–0.58，飞龙 0–0.72 | 0 | 0 | 单轴髁铰链 |

每轴截断后按比例限制 hypot(rx,ry)。更改 rig 第五参 limits 时同时重算 [04 套芯和颌腔](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md)。躯干前摇总量按节数分摊，尾扫按节序归一化，保留传播时差。梳羽转头由颈根、颈梢、头按 40%、35%、25% 分担，不许每节重复整段角度。手写旧求解器也要走同一提交步骤。

- attack、attack_bite、attack_breach_slam 预张、快合、衰减回弹，attack_charge 使用 65% 张幅。attack_breath 保持至出击结束再闭，roar 一秒一周期，前 22% 张开，75% 后收束。显式 actionElapsed 为单次动作，普通 attack 的展台循环使用完整三段时长。别名 bite、breath_fire、tail_sweep、breach_slam 复用对应动作。不要在同一帧再叠一条下颌曲线。
- `node --test tests/asset-nextgen-runtime.test.js` 同时验证原句柄、场景克隆、极端视线、别名和两档实际网格。每个入口取 13 个时间样本，含步频四分点、蓄力峰、快合和回收，另扫八向极限。检查 rig_child_joint_dislocation、joint_limit_exceeded、posed_joint_split_gap、flat_unsculpted_mouth_interior、hollow_mouth_see_through、jaw_hinge_throat_tear 均为零。调用扫描前提供一次性句柄，审计会播放动作。

## Turn 15 从足迹设计动作

先标支撑面和目标，再调步态。参考[第二批测量](../TURN15_WORLD_REVIEW.md)与[实模回归](../../tests/turn16-motion.test.js)。新件在条目声明 motionFit 并透传到 `rig(...,ctx,{motionFit})`，显式 ctx 优先。[readMotionFit](../../src/core/creature_motion/MotionFit.js) 校验声明，[FittedMotion](../../src/core/creature_motion/FittedMotion.js) 在旧五态、DNA、克隆尾端统一求解。[过渡标定](../../src/registry/ReviewedMotionFits.js) 收录第二批七件及第三批林鹿、晨星人、活动板甲。换骨长、足形或体素间距后按两档重新量锚，交作者声明替换临时标定。

展台使用移动地面和可释放的坐卧量尺。现场从演员矩阵和可走面取斜率，调用端给真实目标。核对 `motionState.supports`、`residuals` 和 `forage.reachable`，缺采样留待验。口鼻够不到时调整站位或复核颈链，保留脚底和关节限制。动作探针再量末端实格，区分锚点锁定、掌缘穿插、转弯打滑和有意腾空。

~~~js
// 例中每个蹄的本地原点恰在蹄底上方 0.04 m。实作逐蹄量出数值。
const frame = {up:[0,1,0], forward:[0,0,1]}
const motionFit = {
  version:1, preset:'ungulate',
  contacts:['FL','FR','BL','BR'].map(id=>({
    id, chain:['leg_'+id+'_upper','leg_'+id+'_lower','hoof_'+id],
    at:[0,-.04,0], ...frame
  })),
  anchors:[
    {id:'muzzle',bone:'head',at:[0,-.09,.18],...frame},
    {id:'seat',bone:'torso',at:[0,.32,0],...frame}
  ]
}
~~~

- at 是末骨或锚骨局部米。up 为足底朝上法线，forward 沿趾向，二者单位正交。chain 从近端到末端逐级相连，骨名取实建值，末骨独占。两节链可内嵌足，若摆腿后掌垫无法转回地面，再加独立腕、跗或蹄。每档在实际表面量锚，核对趾尖、后跟与承重斑。飞行、水生和纯悬浮仍用专属轨迹。
- ungulate、canid、heavy、plantigrade 交 FL/FR/BL/BR，humanoid 交 L/R，gel 交 base 单骨。preset 只选运动方式，步幅、节奏、载重、身体比例与行为独立。anchor id 在件内唯一。口鼻、座面和背部受力位置在实际使用时另验，注册锚点本身不授予骑乘或用餐权限。
- 站立让胸廓和软组织呼吸，受力脚锁在首次落足点，换脚平滑卸重。步相来自走过的米数，按移速换步；空中有明确起落，落地前先收正足底。逐帧从绑定姿态计算，先基础相位，再动作目标，再末端约束，最后按限角提交并读回真实残差。只允许 main 平移。超出可达范围要报残差或请求重新站位。
- 马慢步听得出四拍，快步对角，疾驰有领肢与离地。犬科收展与脊柱联动，重型长支撑。熊先把重心移到后足、抬胸、挥下、再回撑。觅食给地形上的食物目标，量 muzzle 与可食区域距离。人形空手同侧上臂与大腿反向，持物手受约束。蹲、坐、卧分别做进入、停留、退出和打断，座位与床由服务给出接触面。
- 列出真实第五槽及其语义，如 special → graze。用真实动作去重，录制时标明调用键和解析后的键。旧五态、DNA 与场景克隆按适用路径各测一次，平地、斜地、换速、转身、急停、暂停、跨档及瞬移重置都看脚。按两完整周期或完整单次动作取样，至少 30 Hz，另插入接触及离地瞬间。按每个承重点给法向有符号距离、切向漂移、掌底角、最大穿入、持续时间与格距，和真实表面相对照。绑定精度沿用 04。计划支撑点在平面上应静止，持续漂移、悬空、穿地或末端反掌均需处理，瞬时量化误差交原帧与格距说明。
- `npm run eng:pose-sample` 是本批 CPU 探针。视觉复核（原机位、侧面移动跟拍、底面慢放与同尺度参照）按 `AGENTS.md` §1.4 由云端素材会话在打包前通过离线出图与识图完成并直接修复，本地仅以确定性探针与门禁签收，三张静态截图不能代替完整周期检查。

## 第三批的习性、接触与动作区分

逐条读[原话 #1、30–33](../review_annotations/batch_20261216_03_indexed.md)，运行 `node --test tests/turn17-motion.test.js`。用[实际变体](../../src/core/creature_motion/MotionVariants.js)与[Turn 21 词典](../../src/core/creature_motion/CreatureVocabulary.js)核对选择结果。原 31 个公共动作仍由主机校验。模型通过 `motionProfile` 声明习性或持物，兼容的句柄才追加展台变体。不要把变体或新原语写进 `actionNames`、`spec.animationMap` 或 `Actor.availableActions`。

1. **听声与找食**。有独立 head 和左右 ear_L、ear_R 的四足模型可填 `hearing`，取 deer、hound、cat、hare。按相同实例、时刻和声源方向拍先动的耳朵、颈部跟随、停看、放松。用 `alert` 看完整过程，`idle` 看短促反应，`sleep` 看收耳休息。觅食单拍低头、取食、抬头和咀嚼。画面里找不到接触点时，从足底和口鼻重新标定。林鹿临时量尺位于展台本地米坐标 [0,0.06,0.45]，场景里必须传真实 forageTarget 和地面。只在取食阶段检查是否够到，过渡阶段仍逐帧记录实际距离。
2. **手持物**。右上臂和右前臂应连成链。按实际形体填 `handAction`，sword 展示横扫、突刺和劈砍，spear 展示突刺，hammer 展示重砸，staff 展示施法和横扫。带独立左盾臂时可填 `shield:true`。用 `previewClips` 检查普通攻击和同义变体只出现一次。量躯干、持物端和头的相对轨迹，保留起手、峰值和回位，确认转身和跑步时手持物没有扫过头胸。活动板甲和菇卫的旧模型把持物雕在前臂里，拆装仍需独立部件与挂点。
3. **受力脚和特殊结构**。两档逐帧量鞋底网格，跑动只约束当下承重腿。林鹿近档小腿末端仍需复核约 1.5 mm 的下穿。菇卫脚垫和小腿连体，平地攻击保持骨盆原位，跑动承重待拆脚复测。宝箱怪的 jaw 实为舌体，旧箱盖和舌体各自绕铰点转动。下箱壁、上盖和舌头游离段分别取格复验，排除咽部接合区。先开盖、再探舌、收舌后盖回到半开姿态。完整闭盖需要可收纳的舌段和内腔。

> **审片口径更新（2026-12-17）**：依据 `AGENTS.md` §1.4，**已取消本地 Hydrogen / Playwright 视觉看图与本地视觉返工**（除非用户明确要求）。本节以下由 Turn 21 统一标准接管：视觉审查完全下沉云端素材会话（打包前离线多角度出图、识图逐张检查、原地修复并重出图复验），本地只执行确定性门禁。

## Turn 21 涌现动作词典、49 族矩阵与交付标准

本节同步 [Turn 21 方案](../TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md) §5–§6 与 [Turn 22 方案](../TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md) §1–§2，与 [04 连续解剖](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md)、[04 骨架入口](04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md)、[12 可穿戴装备](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md)、[17 族群与变体](17_CREATURE_FAMILIES_AND_VARIANTS.md) 共用同一口径。开工前先读 [总控 §0](../PRODUCTION_WORKFLOW.md)、`#turn-21-review` 与 `#turn-22`。

### 1. 受支持词汇表（`CreatureVocabulary` v1）

[CreatureVocabulary](../../src/core/creature_motion/CreatureVocabulary.js) 提供 **86** 个规范动作键（31 个 `base` + 6 个 `conditional` + 6 个 `variant` + 43 个 `primitive`）、**4** 个标准别名与 **7** 类（14 条）受限旧包装，经 `creatureVocabulary.resolve({ key, baseClip, binding, context })` 解析：成功返回 `{ ok: true, key, baseClip, channels, phase, ... }`，拒绝返回 `{ ok: false, reason, fallback, ... }`。

- **旧 5 槽（`legacySlots`）**：`idle`、`walk`、`run`、`attack`、`special` 原样保留，顺序不变。
- **31 个基础键（`base`）**：见上文「V3.2 物种动作清单」，继续受 `SpeciesEcology.validateSpecies` 与 `actionsFor` 校验；`phase2Wire.js` 按基底、最终覆写、实际句柄与已注册能力核对，保留经验证的可执行变体，且禁止在模块顶层同步调用 `build()`。
- **4 个标准别名（`aliases`）**：`breath_fire` → `attack_breath`、`breach_slam` → `attack_breach_slam`、`tail_sweep` → `attack_tail_sweep`、`bite` → `attack_bite`。
- **3 相位（`phases`）**：`enter`、`hold`、`exit`；单次（`once`）按绝对模拟时刻推进，循环（`loop`）按 `phaseFor(instanceId)` 错开相位。
- **14 通道（`channels`）**：`head`、`neck`、`jaw`、`ears`、`arm_L`、`arm_R`、`torso`、`spine`、`legs`、`wings`、`tail`、`core`、`appendages`、`shell`。
- **8 合成层（`layers`，数值高者优先）**：`death`（100）> `hit_react`（90）> `combat`（70）> `contact`（60）> `locomotion`（50）> `social`（40）> `perception`（30）> `base`（10）。
- **10 求解器（`solvers`）**：`base`、`fitted_motion`、`posture_cycle`、`driver_idle`、`hearing`、`hand_action`、`social`、`habit`、`equipment`、`legacy_wrapper`。
- **9 个标准口鼻锚点别名（`anchorAliases`）**：`snout`、`snout_tip`、`muzzle_tip`、`nose_tip`、`beak_tip`、`mouth`、`mouth_origin`、`mouth_front`、`spore_mouth` 均归一到 `muzzle`（`FamilyBindings` 中 `duck` 另含 `bill` / `beak` → `muzzle`）。**`saddle` 绝不静默别名到 `seat`**。

#### 条件动作（`conditional`，6 键）

| 键 | 求解器 | 基底 `baseClip` | 标定预设 `presets` | 必需链 / 锚点 / 上下文 | 退路 `fallbacks` |
|---|---|---|---|---|---|
| `trot` | `fitted_motion` | `walk` | `ungulate` | 链 `legs` | `walk`, `idle` |
| `gallop` | `fitted_motion` | `run` | `ungulate` | 链 `legs` | `trot`, `run`, `walk`, `idle` |
| `crouch` | `posture_cycle` | `idle` | `humanoid` | 链 `torso`, `legs` | `idle` |
| `sit` | `posture_cycle` | `idle` | `humanoid` | 链 `torso`, `legs`；锚点 `seat`；上下文 `surface` | `crouch`, `idle` |
| `lie_down` | `posture_cycle` | `idle` | `humanoid` | 链 `torso`, `legs`；锚点 `back`；上下文 `surface` | `sit`, `crouch`, `sleep`, `idle` |
| `preen` | `driver_idle` | `idle` | 无 | 链 `wings`, `neck` | `groom`, `fly_glide`, `fly_flap`, `idle` |

> 展馆临时测量盒 `postureGauge()` 标记 `previewGauge: true` 与 `kind: 'preview_gauge'`，默认 `postureGaugeMode = false`。生产调用未显式传 `allowPreviewGauge: true` 时，`sit` / `lie_down` 拒绝预览量具（`preview_only_surface`），**不得以量具代替生产可用证据**。

#### 视觉变体（`variant`，6 键）

| 键 | 求解器 | 基底 `baseClip` | 绑定前提 | 退路 `fallbacks` |
|---|---|---|---|---|
| `alert` | `hearing` | `idle` | 四足 `hearing` 属于 `deer`/`hound`/`cat`/`hare`，且含独立 `head` 与 `ear_L`/`ear_R` | `listen`, `look`, `idle` |
| `attack_thrust` | `hand_action` | `attack` | `handAction`（`sword`/`spear`）+ `arm_R` 链 | `attack`, `idle` |
| `attack_sweep` | `hand_action` | `attack` | `handAction`（`sword`/`staff`）+ `arm_R` 链 | `attack`, `idle` |
| `attack_cleave` | `hand_action` | `attack` | `handAction`（`sword`）+ `arm_R` 链 | `attack`, `idle` |
| `attack_smash` | `hand_action` | `attack` | `handAction`（`hammer`）+ `arm_R` 链 | `attack`, `idle` |
| `attack_cast` | `hand_action` | `attack` | `handAction`（`staff`）+ `arm_R` 链 | `attack`, `idle` |

#### 涌现姿态原语（`primitive`，43 键）

`look` 等为表现层局部名称，不直接决定战斗伤害或实际位移。

<!-- turn21-primitives:start -->
| 组别 | 键 | 标签 | 求解器 | 层 | 基底 | 模式 | 三段时长（秒） | 关键链 / 锚点 / 挂点 / 上下文 | 退路 |
|---|---|---|---|---|---|---|---:|---|---|
| L 感知 | `look` | 注视 | `social` | `perception` | `idle` | `loop` | 0.2/1.4/0.25 | 任一链 `head`/`neck`/`oriented_torso`；`target` | `scan`, `idle` |
| L 感知 | `scan` | 环视 | `social` | `perception` | `idle` | `loop` | 0.25/2.2/0.3 | 任一链 `head`/`neck`/`oriented_torso` | `idle` |
| L 感知 | `listen` | 倾听 | `social` | `perception` | `idle` | `loop` | 0.2/1.6/0.3 | 任一链 `head`/`neck`/`oriented_torso`；`source_active` | `scan`, `look`, `idle` |
| L 感知 | `sniff` | 嗅闻 | `social` | `perception` | `idle` | `loop` | 0.25/1.5/0.25 | 任一链 `head`/`neck`/`oriented_torso`；`source_active` | `scan`, `look`, `idle` |
| L 社交 | `speak` | 交谈 | `social` | `social` | `idle` | `loop` | 0.2/2/0.25 | 任一链 `jaw`/`free_hand`；`target` | `nod`, `glance`, `look`, `idle` |
| L 社交 | `nod` | 点头 | `social` | `social` | `idle` | `once` | 0.15/0.25/0.2 | 任一链 `head`/`neck`/`oriented_torso`；`target` | `look`, `idle` |
| L 社交 | `offer` | 递出 | `social` | `social` | `idle` | `once` | 0.25/1/0.3 | 全链 `free_hand`；`target` | `nod`, `glance`, `look`, `idle` |
| L 社交 | `claim` | 护持 | `social` | `social` | `idle` | `loop` | 0.2/1.4/0.25 | 任一链 `free_hand`/`torso`/`head`；`target` | `look`, `scan`, `idle` |
| L 社交 | `yield` | 退让 | `social` | `social` | `idle` | `once` | 0.2/0.9/0.25 | 任一链 `torso`/`head`/`free_hand` | `glance`, `look`, `idle` |
| L 警戒与工具 | `signal` | 示意 | `social` | `social` | `idle` | `once` | 0.2/0.8/0.25 | 任一链 `free_hand`/`appendages` | `look`, `scan`, `idle` |
| L 警戒与工具 | `horn` | 吹号 | `social` | `social` | `idle` | `once` | 0.25/0.9/0.25 | 全链 `free_hand`；任一 `head`/`jaw`；装备 `horn`；挂点 `horn`/`hand_r`/`hand_l`/`weapon_r`/`tool`；`horn_evidence` | `signal`, `scan`, `idle` |
| L 警戒与工具 | `check` | 检修 | `social` | `contact` | `idle` | `loop` | 0.25/1.8/0.3 | 全链 `free_hand`；任一 `head`/`neck`/`oriented_torso`；`target` | `look`, `scan`, `idle` |
| L 警戒与工具 | `parley` | 亮掌 | `social` | `social` | `idle` | `loop` | 0.25/2/0.3 | 全链 `free_hand`；任一 `head`/`oriented_torso`；`target` | `nod`, `glance`, `look`, `idle` |
| L 警戒与工具 | `glance` | 回望 | `social` | `perception` | `idle` | `once` | 0.12/0.45/0.18 | 任一链 `head`/`neck`/`oriented_torso`；`public_target` | `scan`, `look`, `idle` |
| M 取食 | `sip` | 啜饮 | `habit` | `contact` | `idle` | `loop` | 0.35/1.4/0.35 | 任一 `head`/`neck`/`jaw`；锚点 `muzzle`/`mouth`；`surface_or_target`, `reachable` | `look`, `scan`, `idle` |
| M 取食 | `chew` | 咀嚼 | `habit` | `contact` | `idle` | `loop` | 0.15/1.8/0.2 | 全链 `jaw`；`food` | `look`, `idle` |
| M 取食 | `ruminate` | 反刍 | `habit` | `contact` | `idle` | `loop` | 0.2/2.6/0.25 | 全链 `jaw`；`food` | `chew`, `idle` |
| M 取食 | `peck` | 啄食 | `habit` | `contact` | `idle` | `once` | 0.1/0.14/0.16 | 任一 `head`/`neck`；锚点 `beak_tip`/`muzzle`/`mouth`；`surface_or_target`, `reachable` | `look`, `idle` |
| M 取食 | `root` | 拱探 | `habit` | `contact` | `idle` | `loop` | 0.3/1.6/0.3 | 任一 `head`/`neck`；锚点 `snout`/`muzzle`；`surface_or_target`, `reachable` | `sniff`, `look`, `idle` |
| M 休息与情绪 | `wake` | 苏醒 | `habit` | `contact` | `idle` | `once` | 0.35/0.7/0.35 | 任一 `torso`/`spine`/`core`/`head` | `idle` |
| M 休息与情绪 | `settle` | 伏落 | `habit` | `contact` | `idle` | `once` | 0.45/1.6/0.4 | 任一 `torso`/`spine`/`legs`/`core`；`support` | `sleep`, `fly_flap`, `swim`, `idle` |
| M 休息与情绪 | `bask` | 展体 | `habit` | `contact` | `idle` | `loop` | 0.4/2.8/0.4 | 任一 `torso`/`spine`/`core` | `settle`, `drift`, `idle` |
| M 休息与情绪 | `groom` | 理毛 | `habit` | `contact` | `idle` | `loop` | 0.25/2/0.3 | 任一 `head`/`neck` | `look`, `idle` |
| M 休息与情绪 | `scratch` | 蹭抓 | `habit` | `contact` | `idle` | `loop` | 0.25/1.6/0.25 | 任一 `torso`/`spine`/`arm_L`/`arm_R`/`legs`；`surface_or_target`, `reachable` | `look`, `relax`, `idle` |
| M 休息与情绪 | `startle` | 受惊 | `habit` | `contact` | `idle` | `once` | 0.08/0.28/0.35 | 任一 `torso`/`spine`/`core`/`head` | `look`, `idle` |
| M 休息与情绪 | `relax` | 放松 | `habit` | `base` | `idle` | `once` | 0.35/1.2/0.35 | 任一 `torso`/`spine`/`core`/`head` | `idle` |
| M 群体与劳作 | `brace` | 护挡 | `habit` | `locomotion` | `idle` | `loop` | 0.16/1/0.24 | 任一 `torso`/`spine`/`core`/`legs` | `settle`, `idle` |
| M 群体与劳作 | `huddle` | 聚拢 | `habit` | `locomotion` | `idle` | `loop` | 0.3/2/0.3 | 任一 `torso`/`spine`/`core`；`target` | `drift`, `scan`, `idle` |
| M 群体与劳作 | `pull` | 负重 | `habit` | `locomotion` | `walk` | `loop` | 0.2/1.5/0.25 | 全链 `legs`；任一 `torso`/`spine`；`load` | `walk`, `relax`, `idle` |
| M 群体与劳作 | `unload` | 卸载 | `habit` | `contact` | `idle` | `once` | 0.3/0.8/0.3 | 任一 `torso`/`spine`/`arm_L`/`arm_R`；`load` | `relax`, `idle` |
| M 群体与劳作 | `refuse` | 拒行 | `habit` | `locomotion` | `idle` | `once` | 0.18/0.85/0.25 | 任一 `legs`/`torso`/`head` | `brace`, `idle` |
| M 群体与劳作 | `nest` | 伏巢 | `habit` | `contact` | `idle` | `loop` | 0.4/2.6/0.4 | 任一 `torso`/`legs`/`wings`；`nest` | `settle`, `scan`, `swim`, `idle` |
| M 特殊体态 | `hop` | 跃跳 | `habit` | `locomotion` | `idle` | `once` | 0.14/0.22/0.16 | 全链 `legs`；任一 `hind_legs`/`legs`；`landing` | `settle`, `crouch`, `idle` |
| M 特殊体态 | `dig` | 刨掘 | `habit` | `contact` | `idle` | `loop` | 0.22/1.5/0.22 | 任一 `legs`/`arm_L`/`arm_R`/`appendages`；`surface` | `sniff`, `scan`, `idle` |
| M 特殊体态 | `shed` | 蜕壳 | `habit` | `contact` | `idle` | `once` | 0.45/1.4/0.45 | 全链 `shell` | `settle`, `idle` |
| M 特殊体态 | `weave` | 织网 | `habit` | `contact` | `idle` | `loop` | 0.25/2.2/0.25 | 任一 `legs`/`appendages`；`web_anchor` | `scan`, `settle`, `idle` |
| M 特殊体态 | `hang` | 倒悬 | `habit` | `contact` | `idle` | `loop` | 0.35/2.5/0.35 | 全链 `legs`；`ceiling_support` | `fly_flap`, `fly_glide`, `idle` |
| M 特殊体态 | `fan` | 展翅 | `habit` | `locomotion` | `idle` | `once` | 0.18/0.65/0.25 | 全链 `wings` | `brace`, `idle` |
| M 特殊体态 | `coil` | 盘曲 | `habit` | `contact` | `idle` | `loop` | 0.35/2/0.35 | 任一 `spine`/`tail` | `settle`, `idle` |
| M 特殊体态 | `drift` | 浮动 | `habit` | `locomotion` | `idle` | `loop` | 0.3/2.4/0.3 | 全链 `core` | `idle` |
| M 特殊体态 | `turn` | 转向 | `habit` | `locomotion` | `idle` | `once` | 0.16/0.32/0.18 | 任一 `tail`/`spine`/`torso`/`head` | `swim`, `fly_flap`, `drift`, `idle` |
| N 装备 | `draw_bow` | 拉弓 | `equipment` | `combat` | `idle` | `once` | 0.45/0.35/0.35 | 全链 `arm_L`, `arm_R`；装备 `bow`；挂点 `weapon_r`/`hand_r`/`bow`/`weapon_l`/`hand_l`；`timeline` | `idle` |
| N 装备 | `guard_shield` | 举盾 | `equipment` | `combat` | `idle` | `loop` | 0.16/0.9/0.22 | 全链 `arm_L`；装备 `shield`；挂点 `shield_l`/`hand_l`/`shield`/`offhand`；`timeline` | `brace`, `idle` |
<!-- turn21-primitives:end -->

#### 受限旧包装（`legacyWrappers`，7 类 / 14 条）

`phase2Wire.js` 仅对经 WeakMap 登记验证（`verified: true`）且命中下列精确条目 ID 与一致 `animate` / 身份（`assetId` / `id`）的旧包装保留能力，其余返回 `unproven_wrapper`；新作禁止继续添加自定义包装键。Turn 22 已移除 `Symbol.for` / `globalThis` 全局槽安装与读取，由 [packs/index.js](../../src/content/packs/index.js) 唯一具名只读转发 `getProvenLegacyWrappers`，供 `MotionPreview` 与 `scripts/engineering/lib/creature-actions.mjs` 共读（每次返回新鲜深冻结副本，不向核心层下放登记写权）。替换 `animate`、丢失或变更已登记身份、浅拷贝/深拷贝、原型借用、未登记句柄、伪造同名全局符号与显式撤销均不得出证。`pulse` 仅限 `slime_elemental` 与下列已验条目，**禁止扩成 `floating_ethereal` 的任意许可**。

| 键 | 证明类型 | 允许的精确条目与目标基底 |
|---|---|---|
| `dash` | `alias_to_base` | `c6_mhe_abyss_lantern_shark`, `c7_life_blueback_mackerel`, `c7_life_goldwhisker_river_carp`, `c7_life_redspot_brook_trout`, `c10_amb_stream_red_koi` → `run` |
| `curl` | `overlay_on_base` | `c2_fauna_thicket_hedgehog`, `c5_fau_thicket_hedgehog` → `sleep` |
| `pulse` | `special_or_base` | `cfam_slime_mire_gel` → `special`；`c6_mhe_gloomglow_medusa` → `idle` |
| `headbutt` | `overlay_on_base` | `c5_fau_cliff_mountain_goat` → `attack_charge` |
| `stand` | `alias_to_base` | `c2_fauna_mountain_brown_bear` → `roar` |
| `charge` | `alias_to_base` | `c2_fauna_plow_water_ox` → `attack_charge` |
| `rest` | `deer_rest_alias_to_sleep` | `c2_fauna_forest_sika_deer`, `c5_fau_forest_spotted_deer` → `sleep`（仅限确实映射到 `sleep` 的鹿） |

### 2. 原型能力基线与 `FamilyBindings`

[FamilyBindings](../../src/core/creature_motion/FamilyBindings.js) 提供纯数据、深度冻结的 **8** 个原型基线 + **49** 个族群定义，作为 `compileBodyBindings(familyBindings)` 的默认输入（显式注入优先），零运行期导入、零 ID 正则授权。局部轴统一为 `forward: [0,0,1]`、`up: [0,1,0]`、`right: [1,0,0]`。

| 原型 `archetype` | 默认声明 `implementations` | 默认 `equipmentSlots` | 默认 `anchorAliases` / `orientedTorso` |
|---|---|---|---|
| `biped` | `base`, `social`, `habit`, `equipment`, `hand_action`, `posture_cycle` | `main_hand`, `off_hand`, `back`, `head`, `belt`（营地族按需增 `bow`/`shield`/`horn`） | 7 项口鼻别名 → `muzzle` |
| `quadruped` | `base`, `social`, `habit`, `hearing`, `fitted_motion` | `head`, `collar`, `back`（马/驴/牛/狮鹫按需增 `mount`/`bridle`） | 7 项口鼻别名 → `muzzle` |
| `avian_winged` | `base`, `social`, `habit`, `driver_idle` | 无 | `beak`/`beak_tip`/`mouth` → `muzzle`（`duck` 另含 `bill`） |
| `aquatic` | `base`, `social`, `habit` | 无 | `snout`/`mouth` → `muzzle`；`orientedTorso: true` |
| `crustacean_arachnid` | `base`, `social`, `habit` | 无 | `mouth`/`mouth_front` → `muzzle`；`orientedTorso: true` |
| `serpentine` | `base`, `social`, `habit` | 无 | `snout`/`mouth`/`mouth_front`/`spore_mouth` → `muzzle`；`orientedTorso: true` |
| `floating_ethereal` | `base`, `social`, `habit` | `core` | `orientedTorso: true` |
| `colossal_boss` | `base`, `social`, `habit` | 无 | 无 |

- **合成与限位**：`sampleSocialPose`、`sampleHabitPose`、`sampleEquipmentPose` 经 `out.add(jointIndex, rx, ry, rz, weight)` 写入相对绑定姿态的弧度增量。每骨每帧只最终提交一次 `commitJoint`，`root` 锁定不写世界位移；中距约 50 m 起 12 Hz 节流，95 m 起停算。
- **`limits` 与 `jointLimits`**：关节限位一律使用 `rig(..., { limits })`。[VoxelV3RigKernel](../../src/core/VoxelV3RigKernel.js) 对旧 `jointLimits` 保留带诊断兼容（`legacy_joint_limits_alias`），与 `limits` 冲突时取更紧交集（`conflicting_joint_limits`），绝不静默放宽。
- **Turn 22 独立骨架与五槽（§2.1）**：[VoxelV3RigKernel](../../src/core/VoxelV3RigKernel.js) `profiles` 现有 **10** 项（保留全部 8 项旧原型，新增 `serpentine` 与 `floating_ethereal`）。`serpentine_aquatic → aquatic`（≥7 骨、第五槽 `swim`）与 `slime_elemental → floating_ethereal`（≥3 骨、第五槽 `pulse`）原样保留，严禁重定向。新 `serpentine → serpentine`（≥7 有效树节点含 `root`、连续轴链 ≥3 节且 ≥2 节可转、实动末端、节拍 3、第五槽字面键 `special`）支持 `rooted: true` / `fixedRoot`（永久禁止位移、`lateral = 0`、`walk`/`run` 为原位警戒节奏、`bindMotion` 不得剥离，`coil` 仍为习性叠层）；新 `floating_ethereal → floating_ethereal`（≥3 节点含 `root`/浮核/独立从属活动节点、节拍 4、第五槽字面键 `special`）做核与附体反相蓄放。两者在 `CreatureActions.defaults` 均为空数组 `[]`，不授 `swim` 或额外技能，也不向 86 键增发同义键。`special` 在五槽路径直接解析与预览；原句柄与 `bindMotion` 克隆共用采样，不耗世界 RNG。`FamilyVisuals` 严格比对运动类型，识别新 profile 不自动启包。
- **Turn 22 实时挂点与附肢链集（§2.2）**：[SocketBindings](../../src/core/creature_motion/SocketBindings.js) 提供只读 `readSocketBindings(handle, root)` 返回深度冻结 `{ live, gaps }`，仅接受 `Map` 或普通字典到同树非根非底座 `Object3D` 的稳定非数字映射（数组/描述对象报 `invalid_live_sockets`，不生成数字 ID；真游离报 `detached_socket`；同名冲突报 `duplicate_socket` 并关闭；重名父骨报 `ambiguous_parent_bone`）。`BodyBindings.resolve()` 同时输出扁平 `chains.appendages` 与有序互不重叠的 `appendageChains`（独立触角允许单节点）；[AppendageChains](../../src/core/creature_motion/AppendageChains.js) 的 `resolveAppendages(binding)` 在 `BodyBindings`、`CreatureMotionDriver`、`MotionPreview` 与 `creature-actions.mjs` 共用校验（实体骨、覆盖相等、无环、无重骨、无缺父、单链左右独立；非编译自报一维数组走严格线性校验；拒绝布尔 `true`），保留 `signal`/`dig`/`weave` 与 `broken_limb` 拒绝。

### 3. 49 族逐族动作矩阵与旧 30 族来源（`ActivityMatrix` v1）

[ActivityMatrix](../../src/ai/ecology/families/ActivityMatrix.js) 以世界卡 ID（`familyId`）为主键（**不是** `speciesId`），共 **49** 族（旧 30 族 + 扩展 19 族）、**970** 条记录、**127** 种活动，覆盖旧 30 族全部 86 个 `animationMap` 活动与 45 个原语/条件键（43 原语 + `preen` + `trot`）。每行是最低内容要求：两段可区分的非战斗日常、一次刺激与反应、以及关键能力缺失时的安全退路。**“可用”必须产生真实关节输出；两种姿态必须有不同的运动链或轨迹，不能仅改名字或调速。**

#### 3.1 旧 30 族（保留来源）

旧 30 族在 `FamilyCatalog` 中继续保持 `camps`（7）/ `wild`（13）/ `domestic`（10）原池与原关系不变；`goblin`、`lizardfolk`、`orc`、`kobold` 各有基础/精英双家族模块（共 34 个 `creatureFamily` 条目）。

<!-- turn21-matrix-legacy:start -->
| 卡 ID | 行为键 `speciesId` | 定义来源 | 家族模型条目（`packId/entry.id`） | 卡面参考资产（`species.json`） | 关系 / 社交 | 原型 | 日常一（`activity:key@anchor`） | 日常二（`activity:key@anchor`） | 刺激与反应（`activity:key`） | 关键能力与缺失退路 |
|---|---|---|---|---|---|---|---|---|---|---|
| `goblin` | `goblin_scavenger` | `HostileFamilies.js` | `pack_fauna_creature_families_core/cfam_goblin_camp_scavenger`, `pack_fauna_creature_families_core/cfam_goblin_elite_hierarchy` | - | hostile / camp | `biped` | `chat:speak@fire` | `chat:nod@fire` | `offer_share:offer` | 颌/空手与同伴，缺人 `scan` |
| `skeleton` | `skeleton_warden` | `HostileFamilies.js` | `pack_fauna_creature_families_core/cfam_skeleton_crypt_warden` | - | hostile / camp | `biped` | `wake:wake@alcove` | `guard:scan@lookout` | `alert:signal` | 肩链与哨位，缺臂 `look` |
| `lizardfolk` | `lizardfolk_stalker` | `HostileFamilies.js` | `pack_fauna_creature_families_hostiles/cfam_lizardfolk_marsh_stalker`, `pack_fauna_creature_families_hostiles/cfam_lizardfolk_marsh_hierarchy` | - | hostile / camp | `biped` | `bask:bask@rock` | `hide:settle@reeds` | `parley:parley` | 脊背与可用手，失接触 `glance` |
| `orc` | `orc` | `HostileFamilies.js` | `pack_fauna_creature_families_hostiles/cfam_orc_camp_raider`, `pack_fauna_creature_families_hostiles/cfam_orc_warband_hierarchy` | - | hostile / camp | `biped` | `muster:signal@reinforce` | `guard_food:claim@stores` | `regroup:brace` | 臂链与粮位，失效 `scan` |
| `kobold` | `kobold` | `HostileFamilies.js` | `pack_fauna_creature_families_hostiles/cfam_kobold_tunnel_scout`, `pack_fauna_creature_families_hostiles/cfam_kobold_warren_hierarchy` | - | hostile / camp | `biped` | `maintain_bell:check@bell` | `patrol:listen@route` | `investigate_track:sniff` | 铃与手，缺铃 `look` |
| `zombie` | `zombie` | `HostileFamilies.js` | `pack_fauna_creature_families_hostiles/cfam_zombie_crypt_shambler` | - | hostile / camp | `biped` | `wander:scan@route` | `lurk:settle@alcove` | `follow_sound:turn` | 躯干与可走面，失源 `idle` |
| `ogre` | `ogre` | `HostileFamilies.js` | `pack_fauna_creature_families_hostiles/cfam_ogre_crag_brute` | - | hostile / camp | `biped` | `forage:sniff@grove` | `guard_food:claim@stores` | `feed:chew` | 颌与已获份额，未获食 `look` |
| `wolf` | `wolf` | `WildFamilies.js` | `pack_fauna_creature_families_core/cfam_wolf_grey_pack` | `pack_c2_fauna_natural_wildlife/c2_fauna_northern_grey_wolf` | neutral / pack | `quadruped` | `stalk:sniff@route` | `drink:sip@spring` | `flank:glance` | 吻与泉，失迹 `scan` |
| `bear` | `mossback_bear` | `WildFamilies.js` | `pack_fauna_creature_families_core/cfam_bear_mossback_wild` | `pack_c6_mh_monster_ecology_parts/c6_mhe_mossback_bear` | neutral / solitary | `quadruped` | `scratch:scratch@tree` | `drink:sip@spring` | `guard_cub:brace` | 背/吻与树干，缺树 `look` |
| `wild_boar` | `wild_boar` | `WildFamilies.js` | `pack_fauna_creature_families_core/cfam_boar_bramble_wild` | `pack_c2_fauna_natural_wildlife/c2_fauna_bramble_wild_boar` | neutral / herd | `quadruped` | `root:root@soil` | `wallow:settle@mud` | `startle:startle` | 吻与泥面，缺泥 `sniff` |
| `deer` | `deer` | `WildFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_deer` | `pack_c2_fauna_natural_wildlife/c2_fauna_forest_sika_deer` | neutral / herd | `quadruped` | `graze:chew@meadow` | `drink:sip@spring` | `listen:listen` | 耳对与头，缺耳 `look` |
| `hare` | `hare` | `WildFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_hare` | `pack_c2_fauna_natural_wildlife/c2_fauna_meadow_grey_hare` | neutral / solitary | `quadruped` | `sleep:settle@burrow` | `graze:chew@grass` | `listen:listen` | 耳与颌，缺耳 `scan` |
| `red_fox` | `red_fox` | `WildFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_red_fox` | `pack_c2_fauna_natural_wildlife/c5_fau_woodland_red_fox` | neutral / solitary | `quadruped` | `forage:sniff@grove` | `listen:listen@brush` | `startle:glance` | 颈与痕迹，失迹 `scan` |
| `sparrow` | `sparrow` | `WildFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_sparrow` | `pack_c2_fauna_natural_wildlife/c2_fauna_tree_sparrow` | neutral / herd | `avian_winged` | `rest:settle@branch` | `peck:peck@ground` | `flush:fan` | 喙/翼与枝，缺栖点 `fly_flap` |
| `frog` | `frog` | `WildFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_frog` | `pack_c2_fauna_natural_wildlife/c2_fauna_pond_green_frog` | neutral / solitary | `quadruped` | `wait:settle@bank` | `feed:peck@bank` | `jump:hop` | 后肢与落点，无落点 `settle` |
| `brook_fish` | `brook_fish` | `WildFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_brook_fish` | `pack_c7_seasonal_crops_orchards_fish/c7_life_redspot_brook_trout` | neutral / herd | `aquatic` | `upstream:turn@current` | `feed:peck@shallows` | `veer:turn` | 身尾链，无目标 `swim`（无 `walk`） |
| `sand_crab` | `sand_crab` | `WildFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_sand_crab` | `pack_c2_fauna_natural_wildlife/c2_fauna_tidal_sand_crab` | neutral / colony | `crustacean_arachnid` | `sift:dig@sand` | `molt:shed@salt_pool` | `brace:brace` | 钳/节足与沙面，缺壳链 `settle` |
| `slime` | `mire_slime` | `WildFamilies.js` | `pack_fauna_creature_families_core/cfam_slime_mire_gel` | - | hostile / colony | `floating_ethereal` | `drift:drift@vent` | `gather:huddle@vent` | `rebound:brace` | 核心与同伴，单体 `drift` |
| `cave_spider` | `cave_spider` | `WildFamilies.js` | `pack_fauna_creature_families_hostiles/cfam_spider_cave_weaver` | `pack_c6_mh_monster_ecology_parts/c6_mhe_silversilk_spider` | hostile / solitary | `crustacean_arachnid` | `weave:weave@web` | `ambush:settle@web` | `web_vibration:turn` | 节足与真实网点，缺网 `scan` |
| `giant_bat` | `giant_bat` | `WildFamilies.js` | `pack_fauna_creature_families_hostiles/cfam_bat_echo_giant` | `pack_c9_deepwell_secret_floors_and_bosses/c9_dws_mon_blind_echo_giantbat` | hostile / colony | `avian_winged` | `hang:hang@roost` | `emerge:fan@exit` | `avoid_light:turn` | 足链与顶面，缺支撑 `fly_flap`（无 `walk`） |
| `hound` | `hound` | `DomesticFamilies.js` | `pack_fauna_creature_families_core/cfam_hound_domestic_companion` | `pack_c2_pets_companions/c2_pet_golden_retriever_hound` | friendly / domestic | `quadruped` | `sniff:sniff@gate` | `guard:listen@gate` | `soothe:relax` | 颈与照料者，不可达 `look` |
| `cat` | `cat` | `DomesticFamilies.js` | `pack_fauna_creature_families_core/cfam_cat_mouser_domestic` | `pack_c2_pets_companions/c2_pet_calico_mouser_cat` | friendly / domestic | `quadruped` | `groom:groom@sill` | `bask:bask@sill` | `listen:listen` | 颈/前爪与支撑面，缺爪 `look` |
| `horse` | `horse` | `DomesticFamilies.js` | `pack_fauna_creature_families_core/cfam_horse_saddle_domestic` | `pack_c6_wow_mounts_caravans_companions/c6_mnt_dapple_saddle_horse` | friendly / domestic | `quadruped` | `graze:chew@pasture` | `trot:trot@route` | `ridden:brace` | 蹄链与鞍，缺鞍 `walk` |
| `donkey` | `donkey` | `DomesticFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_donkey` | `pack_c2_pets_companions/c2_pet_pack_companion_burro` | friendly / domestic | `quadruped` | `carry:pull@route` | `unload:unload@yard` | `refuse:refuse` | 背链与货物，空载 `relax` |
| `cattle` | `cattle` | `DomesticFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_cattle` | `pack_c2_fauna_natural_wildlife/c2_fauna_plow_water_ox` | friendly / domestic | `quadruped` | `ruminate:ruminate@pen` | `plow:pull@field` | `drink:sip` | 颌与轭，缺轭 `walk` |
| `sheep` | `sheep` | `DomesticFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_sheep` | `pack_c2_fauna_natural_wildlife/c2_fauna_highland_wool_sheep` | friendly / domestic | `quadruped` | `graze:chew@pasture` | `flock:huddle@herd` | `startle:startle` | 头与群邻，孤立 `scan` |
| `goat` | `goat` | `DomesticFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_goat` | `pack_c2_fauna_natural_wildlife/c5_fau_cliff_mountain_goat` | friendly / domestic | `quadruped` | `browse:look@verge` | `browse:chew@verge` | `yield:yield` | 颈与枝叶，够不到 `scan` |
| `pig` | `pig` | `DomesticFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_pig` | `pack_c8_ranch_livestock_pets_and_coops/c8_rnch_pink_snout_spotted_pig` | friendly / domestic | `quadruped` | `root:root@yard` | `wallow:settle@mud` | `compete:yield` | 吻与槽，缺槽 `sniff` |
| `chicken` | `chicken` | `DomesticFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_chicken` | `pack_c2_fauna_natural_wildlife/c2_fauna_speckled_farm_hen` | friendly / domestic | `avian_winged` | `scratch:dig@yard` | `lay:nest@nest` | `guard_nest:fan` | 足翼与巢，缺巢 `scan` |
| `duck` | `duck` | `DomesticFamilies.js` | `pack_fauna_creature_families_wildlife/c4_wildlife_duck` | `pack_c8_ranch_livestock_pets_and_coops/c8_rnch_mallard_puddle_duck` | friendly / domestic | `avian_winged` | `dabble:peck@bank` | `lay:nest@nest` | `flock:huddle` | 喙与浅滩，深处 `swim` |
<!-- turn21-matrix-legacy:end -->

#### 3.2 新 19 族（`ExpansionFamilies.js` / `pack_fauna_creature_families_expansion`）

新 19 族（5 营地 + 14 野外）登记于 `families.expansion`，每族对应 `cfam_<id>_base` 与 `cfam_<id>_elite`（共 38 个模型条目）。可达外观 5 元组以 [ExpansionLooks](../../src/ai/ecology/families/ExpansionLooks.js) 为准。

<!-- turn21-matrix-expansion:start -->
| 卡 ID | 行为键 `speciesId` | 定义来源 | 家族模型条目（`packId/entry.id`） | 关系 / 社交 | 原型 | 日常一（`activity:key@anchor`） | 日常二（`activity:key@anchor`） | 刺激与反应（`activity:key`） | 关键能力与缺失退路 |
|---|---|---|---|---|---|---|---|---|---|
| `antfolk` | `antfolk` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_antfolk_base`, `pack_fauna_creature_families_expansion/cfam_antfolk_elite` | neutral / colony | `biped` | `dig:dig@burrow` | `guard:signal@exit` | `brace:brace` | 臂/头与巢口，缺触角 `look` |
| `bandit` | `bandit` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_bandit_base`, `pack_fauna_creature_families_expansion/cfam_bandit_elite` | hostile / camp | `biped` | `guard:scan@lookout` | `offer_share:offer@fire` | `parley_tell:glance` | 手与公开路径，无证据 `parley`（无 `base` 形） |
| `boarfolk` | `boarfolk` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_boarfolk_base`, `pack_fauna_creature_families_expansion/cfam_boarfolk_elite` | hostile / camp | `biped` | `forage:sniff@stores` | `guard_food:claim@stores` | `startle:startle` | 颈臂与粮堆，空仓 `scan` |
| `dragonkin` | `dragonkin` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_dragonkin_base`, `pack_fauna_creature_families_expansion/cfam_dragonkin_elite` | hostile / camp | `biped` | `bask:bask@rock` | `muster:signal@lookout` | `parley:parley` | 胸臂与哨位，禁凭角推翼，缺手 `nod` |
| `dryad` | `dryad` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_dryad_base`, `pack_fauna_creature_families_expansion/cfam_dryad_elite` | neutral / solitary | `biped` | `wake:wake@grove` | `guard:look@grove` | `greet:nod` | 颈臂与可见访客，越界 `settle` |
| `fire_elemental` | `fire_elemental` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_fire_elemental_base`, `pack_fauna_creature_families_expansion/cfam_fire_elemental_elite` | neutral / solitary | `floating_ethereal` | `drift:drift@vent` | `bask:bask@fire` | `brace:brace` | 核心与热源，缺源 `drift`（无 `sleep`） |
| `ghost` | `ghost` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_ghost_base`, `pack_fauna_creature_families_expansion/cfam_ghost_elite` | neutral / solitary | `floating_ethereal` | `drift:drift@alcove` | `wander:glance@route` | `avoid_light:turn` | 浮核与可见遗物，失物 `scan` |
| `ghoul` | `ghoul` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_ghoul_base`, `pack_fauna_creature_families_expansion/cfam_ghoul_elite` | hostile / pack | `biped` | `forage:sniff@alcove` | `feed:chew@alcove` | `startle:startle` | 口与已获食物，未获食 `yield` |
| `giant_rat` | `giant_rat` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_giant_rat_base`, `pack_fauna_creature_families_expansion/cfam_giant_rat_elite` | neutral / colony | `quadruped` | `feed:chew@granary` | `dig:dig@burrow` | `startle:startle` | 吻足与可掘面，缺洞 `sniff` |
| `goatman` | `goatman` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_goatman_base`, `pack_fauna_creature_families_expansion/cfam_goatman_elite` | hostile / camp | `biped` | `maintain_bell:check@bell` | `guard:scan@lookout` | `horn:horn` | 手与实有号具，缺号 `signal` |
| `griffin` | `griffin` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_griffin_base`, `pack_fauna_creature_families_expansion/cfam_griffin_elite` | neutral / solitary | `quadruped` | `guard_nest:nest@nest` | `groom:groom@nest` | `threat_display:fan` | 四足与独立翼链，缺翼 `brace` |
| `harpy` | `harpy` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_harpy_base`, `pack_fauna_creature_families_expansion/cfam_harpy_elite` | hostile / pack | `avian_winged` | `rest:settle@cliff` | `preen:preen@cliff` | `inspect_bright:look` | 翼颈与崖面，失支撑 `fly_flap`（base 无飞行时以 `alternatives` 退 `idle`） |
| `ice_elemental` | `ice_elemental` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_ice_elemental_base`, `pack_fauna_creature_families_expansion/cfam_ice_elemental_elite` | neutral / solitary | `floating_ethereal` | `drift:drift@rock` | `rest:settle@rock` | `avoid_heat:turn` | 浮核与热证据，缺目标 `drift`（无 `sleep`） |
| `man_eating_plant` | `man_eating_plant` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_man_eating_plant_base`, `pack_fauna_creature_families_expansion/cfam_man_eating_plant_elite` | hostile / solitary | `serpentine` | `rest:coil@grove` | `bask:bask@grove` | `brace:brace` | 根固定与节链，缺链 `idle` |
| `snow_leopard` | `snow_leopard` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_snow_leopard_base`, `pack_fauna_creature_families_expansion/cfam_snow_leopard_elite` | neutral / solitary | `quadruped` | `stalk:sniff@cliff` | `hide:settle@cliff` | `search:scan` | 四足/尾与支撑面，缺尾 `look`（T2 为空） |
| `treant` | `treant` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_treant_base`, `pack_fauna_creature_families_expansion/cfam_treant_elite` | neutral / solitary | `biped` | `dormant:settle@grove` | `wake:wake@grove` | `listen:listen` | 双足与枝臂，缺臂 `turn` |
| `troll` | `troll` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_troll_base`, `pack_fauna_creature_families_expansion/cfam_troll_elite` | hostile / solitary | `biped` | `scratch:scratch@rock` | `forage:sniff@grove` | `startle:startle` | 长臂与实有接触面，缺面 `relax` |
| `vampire` | `vampire` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_vampire_base`, `pack_fauna_creature_families_expansion/cfam_vampire_elite` | hostile / camp | `biped` | `rest:settle@alcove` | `chat:speak@alcove` | `avoid_light:brace` | 颌/手与阴影，缺手 `turn` |
| `werewolf` | `werewolf` | `ExpansionFamilies.js` | `pack_fauna_creature_families_expansion/cfam_werewolf_base`, `pack_fauna_creature_families_expansion/cfam_werewolf_elite` | hostile / pack | `biped` | `track:sniff@route` | `yield_food:yield@den` | `alert:signal` | 双足臂链与群邻，独行 `scan` |
<!-- turn21-matrix-expansion:end -->

### 4. 派工字段与两份可解析首件样例

给素材 Session 的每一行派工单必须包含以下必填字段：`packId`、`entry.id`、`familyId`、`matrixVersion`、`archetype`、两段日常（`routines`）、刺激与反应（`stimulus`）、必要语义骨链与别名（`requiredChains` / `anchorAliases`）、局部轴与限位（`axes` / `limits`）、接触点与锚点（`contacts` / `anchors`）、可分离装备槽（`separableEquipmentSlots`）、双档要求（`lod`）与缺能力退路（`fallbacks`）。

- 作者雕塑并声明 `motionProfile` / `motionFit`（建议同时挂在描述符顶层，以便 `BodyBindings` 在解析阶段直接识别 `posture_cycle` 等能力），按矩阵勾选能力。
- 允许提供 **0–2** 个物种招牌覆盖（`signatureOverrides`），无必要可为空；覆盖必须走受审绑定，**不得**替换标准 31 动作、私写 AI、技能、掉落、时钟或每帧目录遍历。**禁止硬焊需要切换的武器或盾牌。**

#### 样例 A：猪头人（`boarfolk` / `cfam_boarfolk_base`）

验证要点：命中 `veteran` + `long_tusks` + `mud_bristle` 可达 5 元组；在粮仓 `sniff`、护食 `claim`、鸣锣 `startle`；实测空手与持械时的左右手占用（`occupiedHands`）、装备 `draw_bow` / `guard_shield` 与卸装/断臂回退、`jaw` 限位 `[-0.04, 0.62]` 的牙颌间隙，以及 LOD0/1 挂点与旧 5 槽。

<!-- turn21-exemplar:boarfolk -->
```json
{
  "schemaVersion": 1,
  "packId": "pack_fauna_creature_families_expansion",
  "entryId": "cfam_boarfolk_base",
  "familyId": "boarfolk",
  "speciesId": "boarfolk",
  "matrixVersion": 1,
  "archetype": "biped",
  "look": {
    "familyId": "boarfolk",
    "rank": "veteran",
    "specialty": null,
    "form": "long_tusks",
    "regional": "mud_bristle"
  },
  "legacyFiveSlots": ["idle", "walk", "run", "attack", "roar"],
  "special": "roar",
  "routines": [
    {
      "activity": "forage",
      "primitive": "sniff",
      "baseClip": "walk",
      "anchor": "stores",
      "fallback": "scan"
    },
    {
      "activity": "guard_food",
      "primitive": "claim",
      "baseClip": "idle",
      "anchor": "stores",
      "fallback": "scan"
    }
  ],
  "stimulus": {
    "activity": "startle",
    "primitive": "startle",
    "baseClip": "idle",
    "trigger": "gong",
    "proxy": "sound",
    "anchor": "stores",
    "fallback": "scan"
  },
  "requiredChains": {
    "torso": ["pelvis", "torso"],
    "neck": ["neck"],
    "head": ["head"],
    "jaw": ["jaw"],
    "ear_L": ["ear_L"],
    "ear_R": ["ear_R"],
    "arm_L": ["arm_L_upper", "arm_L_lower"],
    "arm_R": ["arm_R_upper", "arm_R_lower"],
    "leg_L": ["leg_L_upper", "leg_L_lower"],
    "leg_R": ["leg_R_upper", "leg_R_lower"]
  },
  "anchorAliases": {
    "snout": "muzzle",
    "snout_tip": "muzzle",
    "muzzle_tip": "muzzle",
    "nose_tip": "muzzle",
    "mouth": "muzzle",
    "mouth_origin": "muzzle",
    "mouth_front": "muzzle"
  },
  "axes": {
    "forward": [0, 0, 1],
    "up": [0, 1, 0],
    "right": [1, 0, 0]
  },
  "limits": {
    "jaw": { "rx": [-0.04, 0.62], "ry": [0, 0], "rz": [0, 0] },
    "head": { "rx": [-0.36, 0.46], "ry": [-0.52, 0.52], "rz": [-0.24, 0.24], "bend": 0.54 },
    "arm_L_upper": { "rx": [-1.45, 0.95], "ry": [-0.48, 0.48], "rz": [-0.62, 0.36] },
    "arm_R_upper": { "rx": [-1.45, 0.95], "ry": [-0.48, 0.48], "rz": [-0.36, 0.62] }
  },
  "contacts": [
    { "id": "L", "chain": ["leg_L_upper", "leg_L_lower"] },
    { "id": "R", "chain": ["leg_R_upper", "leg_R_lower"] }
  ],
  "anchors": ["hand_r", "hand_l", "back_high", "head_top"],
  "sockets": ["hand.R", "hand.L", "back.high", "head"],
  "separableEquipmentSlots": ["main_hand", "off_hand", "back", "head", "belt", "bow", "shield", "horn"],
  "equipmentActions": [
    { "key": "draw_bow", "equipment": "bow", "authorizedSkill": "bow_projectile", "fallback": "idle" },
    { "key": "guard_shield", "equipment": "shield", "authorizedSkill": "guard_parry", "fallback": "brace" }
  ],
  "lod": {
    "lod0": { "lodStep": 1, "expectedJointCount": 17, "requireSockets": ["hand.R", "hand.L", "back.high", "head"] },
    "lod1": { "lodStep": 2, "expectedJointCount": 17, "requireSockets": ["hand.R", "hand.L", "back.high", "head"] }
  },
  "fallbacks": {
    "missing_food_store": "scan",
    "hand_occupied_both_offer": "nod",
    "missing_equipment_bow": "idle",
    "missing_equipment_shield": "brace",
    "broken_arm_R_bow": "idle",
    "missing_fly": "idle"
  },
  "signatureOverrides": [
    {
      "id": "boarfolk_ear_bob",
      "kind": "secondary_ear_sway",
      "replacesStandardAction": false,
      "writesWorldState": false,
      "bones": ["ear_L", "ear_R"],
      "note": "仅在 solve 内对垂耳施加有限幅度 rz 摆动，不覆盖标准 31 键"
    }
  ]
}
```

#### 样例 B：蛙（`frog` / `c2_fauna_pond_green_frog`）

验证要点：以 `species.json` 中 `frog` 卡的 `pack_c2_fauna_natural_wildlife/c2_fauna_pond_green_frog` 为真实卡面引用，加载时复核最终覆写模块（`b6_p2_pond_green_frog.js`）与实际家族绑定条目（`pack_fauna_creature_families_wildlife/c4_wildlife_frog`，覆写 `b6_p2_wildlife_frog.js`）。陆地 `settle`、对已知食点 `peck`、受惊 `hop`；检查后腿三相（`enter` / `hold` / `exit`）、无落点退回 `settle` 与同帧 `root` 坐标不变；**仅当模型具备 `swim` 且进入原有合法游动态时才交回游动基底**（`c2_fauna_pond_green_frog` 未声明 `swim` 且无 `creatureFamily`，家族绑定条目 `c4_wildlife_frog` 具备 `swim`/`dive`/`surface`）。

<!-- turn21-exemplar:frog -->
```json
{
  "schemaVersion": 1,
  "packId": "pack_c2_fauna_natural_wildlife",
  "entryId": "c2_fauna_pond_green_frog",
  "familyId": "frog",
  "speciesId": "frog",
  "matrixVersion": 1,
  "archetype": "quadruped",
  "finalOverrideModule": "src/content/packs/fauna/b6_p2_pond_green_frog.js",
  "familyBindingRef": {
    "packId": "pack_fauna_creature_families_wildlife",
    "entryId": "c4_wildlife_frog",
    "finalOverrideModule": "src/content/packs/fauna/creature_families_wildlife/b6_p2_wildlife_frog.js",
    "ranks": ["adult", "young"],
    "forms": ["base", "broad_web"],
    "hasSwim": true
  },
  "legacyFiveSlots": ["idle", "walk", "run", "attack", "graze"],
  "special": "graze",
  "routines": [
    {
      "activity": "wait",
      "primitive": "settle",
      "baseClip": "idle",
      "anchor": "bank",
      "fallback": "idle"
    },
    {
      "activity": "feed",
      "primitive": "peck",
      "baseClip": "graze",
      "anchor": "bank",
      "fallback": "settle"
    }
  ],
  "stimulus": {
    "activity": "jump",
    "primitive": "hop",
    "baseClip": "idle",
    "trigger": "danger",
    "anchor": "water",
    "phases": ["enter", "hold", "exit"],
    "fallback": "settle"
  },
  "requiredChains": {
    "torso": ["torso"],
    "head": ["head"],
    "jaw": ["jaw"],
    "leg_FL": ["leg_FL_upper", "leg_FL_lower", "paw_FL"],
    "leg_FR": ["leg_FR_upper", "leg_FR_lower", "paw_FR"],
    "leg_BL": ["leg_BL_upper", "leg_BL_lower", "foot_BL"],
    "leg_BR": ["leg_BR_upper", "leg_BR_lower", "foot_BR"]
  },
  "anchorAliases": {
    "snout": "muzzle",
    "snout_tip": "muzzle",
    "muzzle_tip": "muzzle",
    "nose_tip": "muzzle",
    "mouth": "muzzle",
    "mouth_origin": "muzzle",
    "mouth_front": "muzzle"
  },
  "axes": {
    "forward": [0, 0, 1],
    "up": [0, 1, 0],
    "right": [1, 0, 0]
  },
  "limits": {
    "jaw": { "rx": [0, 0.72], "ry": [0, 0], "rz": [0, 0] }
  },
  "contacts": [
    { "id": "FL", "chain": ["leg_FL_upper", "leg_FL_lower", "paw_FL"] },
    { "id": "FR", "chain": ["leg_FR_upper", "leg_FR_lower", "paw_FR"] },
    { "id": "BL", "chain": ["leg_BL_upper", "leg_BL_lower", "foot_BL"] },
    { "id": "BR", "chain": ["leg_BR_upper", "leg_BR_lower", "foot_BR"] }
  ],
  "anchors": ["muzzle"],
  "sockets": ["head"],
  "separableEquipmentSlots": [],
  "lod": {
    "lod0": { "lodStep": 1, "expectedJointCount": 18, "requireAnchors": ["muzzle"] },
    "lod1": { "lodStep": 2, "expectedJointCount": 18, "requireAnchors": ["muzzle"] }
  },
  "fallbacks": {
    "missing_landing": "settle",
    "missing_target_peck": "settle",
    "missing_support_settle": "idle",
    "missing_swim_on_card_ref": "idle",
    "enter_water_with_swim": "swim"
  },
  "signatureOverrides": []
}
```

### 5. 失败原因、证据口径与验收

#### 常见拒绝码与缺口

- **词典解析（`CreatureVocabulary`）**：`unknown_action`、`not_available`、`alias_cycle`、`alias_shadows_standard`、`override_shadows_standard`、`unproven_wrapper`、`unregistered_implementation`、`missing_chain`、`missing_joint`、`broken_chain`、`duplicate_bilateral_bone`、`broken_limb`、`missing_hand`、`hand_occupied`、`missing_anchor`、`missing_socket`、`missing_equipment`、`unauthorized_skill`、`missing_timeline`、`invalid_timeline`、`missing_landing`、`missing_surface`、`preview_only_surface`、`missing_support`、`missing_target`、`target_not_visible`、`target_not_public`、`target_unreachable`、`incompatible_archetype`、`incompatible_environment`。
- **身体绑定与实时挂点（`BodyBindings` / `SocketBindings`）**：`empty_bone`、`duplicate_bilateral_bone`、`duplicate_bilateral_socket`、`pseudo_socket_parent`、`invalid_live_sockets`、`detached_socket`、`duplicate_socket`、`ambiguous_parent_bone`、`missing_bone`、`missing_socket`、`parent_cycle`、`untested_cross_archetype_override`、`legacy_joint_limits_alias`、`conflicting_joint_limits`、`missing_lod_capability`。
- **附肢链集（`resolveAppendages`）**：`invalid_chain`、`coverage_mismatch`、`duplicate_bone`、`side_mismatch`、`missing_parent`、`parent_cycle`、`empty_bone`、`broken_chain`、`broken_limb`、`invalid_binding`。
- **贴地与接触（`FittedMotion` / `ContactSolve` / `HabitPose`）**：`residual_exceeded`（默认 `maxResidualM = 0.001` m）、`unplanted_foot`（默认 `maxFootDriftM = 0.001` m）；容差须有限且非负。`ContactSolve` 在原局部轴与限位内先验旧弯向，受限时才比较相反弯向（按残差、弯向连续性与固定次序决胜，不按物种写例外）；`HabitPose` 将 `startle` 对受载骨盆的过量侧倾移至未受载上躯或二分限幅（保留可见惊跳，每足垫 ≤1 mm）。超限时回退到安全基底并报告，不得静默放宽（如将 `peck` 放宽到 `0.03 m`）或移动 `root`。

> **已知实现边界（以 Turn 22 基线 `b6b23f0c` 为准，验收时须核对）**：（1）`WP-22B/N/O` 已取消 `CreatureMotionDriver` 的 `ck !== 'appendages'` 跳过，由 `resolveAppendages` 在驱动、绑定、预览与 CLI 统一校验 `appendageChains`；双侧拼接复合键（`legs`/`hind_legs`/`arms`/`ears`/`wings`）仍与左右独立线性链分离校验。（2）`WP-22C/P` 后，真实 `cfam_boarfolk_base` 的 `startle` 在 `enter`/`hold`/`exit` 均以真实足垫 ≤1 mm（且 `root` 锁定）通过；`c2_fauna_pond_green_frog` 与 `c4_wildlife_frog` 的 `peck` 目标 `[0, 0.09, 0.145]` 超刚性 `head → muzzle` 半径约 `4.58 mm`，按默认 `1 mm` 严格拒绝（`residual_exceeded` → `look`），另配刚性球面可达对照验证；另 `c2_fauna_pond_green_frog` 的 `back.high` 挂点仍引用不存在的 `spine` 骨（`missing_bone`）且无 `swim` 动作。（3）`cfam_boarfolk_base` 的 `motionFit` 仅在 `rig()` 内构造，未挂在描述符顶层；`BodyBindings` 按描述符 `motionFit` 判定 `posture_cycle`。（4）`cfam_ice_elemental_elite` 在 `WP-22A` 注册 `floating_ethereal` 后已具备完整 5 槽（第五槽 `special` 正常运动），但 `v3-measure` 继续执行后暴露 `gap:torso`、`gap:shard_L`、`gap:shard_R`（此前被早期 `schema` 遮蔽），且 10 件 elite 仍含 `handle.sockets = CREATURE_SOCKETS` 数组赋值（报 `invalid_live_sockets`）。（5）**待核心后续收口**：`BodyBindings.js:49-56, 416-433` 的 `toRigArchetype` 仍将 `serpentine` 映射为 `serpentine_aquatic`、`floating_ethereal` 映射为 `slime_elemental`，省略 `availableActions` 的条目会经 `BodyBindings.js:2906` 继承旧默认动作（`swim`/`dive`/`attack_charge`）。

#### 证据口径（不可混用）

| 口径 | 数值 | 说明 |
|---|---:|---|
| 独立非马车生物源文件 | 354 | 其中 `head` 345/354（97.5%）、`jaw` 345/354（97.5%）、独立 `ear_L`/`ear_R` 131/354（37.0%） |
| 目录含 `motionProfile` / `availableActions` | 338 | 含 1 条非生物条目 |
| 基线启用目录生物去重数 | 337 | 4 个生物 `baseClass` 去重计数 |
| 扩展包新增家族模型 | 38 | `pack_fauna_creature_families_expansion`（19 族 × base/elite） |
| 启包后复核目标 | 375 | **分开冻结基线 337 与新增 38 的真实 ID 集合**，按最终覆写去重，不得截前 337；缺基线快照须报告 |

#### 只读诊断与责任分桶

使用 `node scripts/engineering/check-creature-actions.mjs`（只读、报告写 stdout，严禁自动改模或自取待办；空集、清单错、缺件、重复、未知 ID、必备能力缺失或要求实建却未实建均非零退出）：默认显示用法，`--self-check` 跑小夹具，`--entry ID` 查单件，`--assigned FILE` 逐对比对宿主清单的 `packId` 与 `entry.id`，`--inventory` 读全目录（默认不构网），`--probe` 仅配合明确范围顺序实建 LOD0/1、采样并释放。

| 分桶 | 后续责任 |
|---|---|
| 驱动漏键、丢变体、克隆无姿态、同帧串写 | 核心席按原锁修复，取同一件复测 |
| 骨链满足且仅缺 `motionProfile`、锚点、挂点或别名 | 标定清单，按来源独立补，禁止据 ID 猜骨名 |
| 反向放样、空颌、假关节、融合装备、剪穿 | 原素材 Session 获明确清单后逐件返工与云端离线识图 |
| 缺真实模型、无可用入口、未实建、未知族 | 保持缺口，先确认身份与归属；无 `family` 的普通生物按原型与实际能力检查，禁硬塞进 49 族 |

### 6. 云端交接、素材锁、交付前识图与真实 ID 验收

- **Turn 21 二审放行与禁止自动派发（Turn 22 §1.1–§1.2）**：Turn 21 引擎、86 键词典、49 族矩阵与制作接口已于 `4d77ddb6` 签收（见 [总控 `#turn-21-review`](../PRODUCTION_WORKFLOW.md#turn-21-review)），**已解除生物专项核查、制作与返工前置锁**，但**本规范不执行任何实际派发**。成长保持默认关闭、`expansionPackApproved: false`、`pack_fauna_creature_families_expansion` 在 `src/content/packs/manifest.json` 中保持 `enabled: false`（全 38 件 / 920 次双档重审通过前不得翻开）。`flora`（134）、`weather_curtain`（42）、`biome_wonder`（219）、`garment`（287）、`vessel`（41）及含大水景/大布料的建筑道具在用户评审 `material-lab.html`（及水体原型）前继续延迟锁定（`AGENTS.md` §1.1）。
- **冻结 337 基线与交接队列**：冻结依据为宿主 `scratch/t21_runs/baseline_337_snapshot.json`（SHA-256 `8a6f5ff349ef9ac21b4b8d3dd8967e473a73d1d21d3c676f0367ee154ad743c1`）与 `creature_actions_inventory_337.json`（337 个唯一 ID，0 集外项；静态 319 通过、18 失败、31 错误、89 警告）。**337 件中 0 件经本次动态探针，不得把 319 个静态通过项写成姿态合格。** 优先核查与返工队列（按 `packId + entryId` 追到最终覆写，共 26 个不同 `entryId`；另 81 个 `missing_motion_fit` 须逐件查运行期，不得相加当返工量）：
  - **必备槽 2 件**（`pack_fauna_creature_families_core`）：`cfam_skeleton_crypt_warden` 补实际 `attack_charge`，`cfam_slime_mire_gel` 补实际 `graze`（不得向词典补假并集或跳过校验）。
  - **克隆 3 件**（`pack_c2_fauna_natural_wildlife`）：`c2_fauna_thicket_hedgehog`、`c5_fau_thicket_hedgehog`、`c5_fau_cliff_mountain_goat`（各自绑定克隆关节、异相、源姿态不变、保留 `curl`/`headbutt` 证据）。
  - **反向口腔 13 件**（26 处 `reversed_oral_call`，跨 6 包，完整清单见 [Turn 22 方案 §1.2](../TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md)）：先校正上下放样回调与剖面，再测铰链、腔体与双档张口，不得只消告警。
  - **旧限位迁移 8 件**（`deprecated_joint_limits`，与上述 18 件无交集）：迁至 `limits`，保留原轴、弯向与可达域。
  - **新件 35 件**：采用本次最新数量 **35** 件独立宿主清单（**不从 337 取差、不沿用历史 52、不推断少掉的 17 件**）；缺真实 ID 或身份不清的单件留闸。新件与存量可分别派工。
- **精确 ID、反漂移与坏夹具优先**：放行后由宿主一次性提供精确 `packId` 与 `entry.id` 清单（含版本、体态、日常两段、刺激反应、链与局部轴、接触、可分离装备、退路、双档与至多两处招牌覆盖），云端会话严禁自行读取审计/待办文件挑 ID；整批与每波必须断言 `set(manifest_ids) == set(assigned_wave_ids)`，差 1 件即中止。仅写入全新独立模块（`fam_<id>.js` / 路由清单 / 证据目录），保持既有 tracked 文件 0 改动，禁顶层同步 `build()`。素材更新后须**先用独立坏夹具保留拒绝路径**，再在单独入库锁更新真实缺件快照（特别是 `tests/turn21-expansion-admission.test.js:823`）。宿主锁定基线期间不得边改目录边对比。
- **交付前云端识图自检（替代本地看图）**：每轮全队列完成后、打最终单一整合 ZIP 前，云端会话必须离线渲染多角度预览 PNG，并单独执行云端识图逐张检查（叠加结构/语法/门禁/导出契约/反漂移）；发现问题**直接原地修复、重出图并再次识图复验通过**，不中断提问；最后合并为 **1 个整合大 ZIP**（仅展示 1 张下载卡片，附清单、文件数、字节数与 SHA-256），并将此规则永久写入该会话本地 memory。
- **本地确定性验收**：收回云端 ZIP 后，本地仅运行确定性检查（`testzip`、SHA-256、路径/大小写碰撞、`--match`、`node --check`、`--assigned FILE --probe` 双档实建探针、合同/包/路由/原子/健康/文案双严检与 `node --test --test-concurrency=1 tests/turn21-motion-skill.test.js tests/turn22-ac2-review.test.js`），不跑本地 Playwright/Hydrogen 视觉复审。

### 7. Turn 24 原生 Godot/Rust 涌现扩展（生活/情绪动作、状态衔接与有神眼部通道）

严格沿用上述 43 基础涌现原语 + 6 条件动作（兼容零破坏），在 [`rust/seed_core/src/action_vocab.rs`](../../rust/seed_core/src/action_vocab.rs)、[`godot/scripts/creature_animator.gd`](../../godot/scripts/creature_animator.gd) 与 [`godot/shaders/voxel_atlas.gdshader`](../../godot/shaders/voxel_atlas.gdshader) 中补齐三项原生能力：

1. **5 项扩展生活/情绪原语与智力门控（复用 `combat_tactics::IntelligenceTier`）**：
   - `doze`（打盹，半闭眼睑 `0.62–0.92`、缓慢垂首呼吸）、`sleep`（深睡，完全闭睑 `1.0`、躯干舒缓起伏）、`dance`（围火/庆祝舞蹈）、`tantrum`（气急败坏跺脚咆哮）、`flee_panic`（丢盔弃甲落荒而逃，区分常规有序 `backstep`）。
   - **智力分级门控（`resolve_activity_checked`）**：`dance` 要求 `>= IntelligenceTier::Medium`（哥布林、狗头人、兽人、猪人、蜥蜴人、狼人、人形等具备社会/群居智慧的族群放行；狼/野兽/史莱姆显式返回 `IneligibleIntelligence` 并确定性回退至 `huddle` / `coil`）；`tantrum` 要求 `>= IntelligenceTier::Low`（无智史莱姆/骷髅/僵尸拒绝并回退至 `startle`）。
2. **AI 动作平滑衔接链（`resolve_transition` + `transition_to_cue`）**：
   - 支持显式跨动作过渡时长与中间桥接动作（如 `forage/chew -> doze -> sleep`、`sleep/doze/lie_down -> wake -> walk/flee_panic`、`scan/huddle -> startle -> flee_panic`、`quarrel -> tantrum -> flee_panic`），`CreatureAnimator` 以三次平滑插值过渡姿态，禁止硬切跳帧。
3. **统一有神眼部材质与程序驱动（新增第 15 通道 `eye` + 语义材质 ID `30`/`31`）**：
   - 生物建模不再把眼睛混在普通哑光体素中：眼球/瞳孔表面统一赋语义材质 **`eye_cornea`（ID `30`）**，眼睑赋 **`eyelid_skin`（ID `31`）**（见 [`semantic_material_table.json`](../../docs/architecture_research/semantic_material_table.json)）。
   - `voxel_atlas.gdshader` 自动为 ID `30` 施加低粗糙度湿润角膜（`ROUGHNESS=0.05`）、视角高光眼神光（catchlight）、由 `eye_pupil_dilation` 控制的夜间瞳孔扩张（猫科/夜行捕食者显著放大）、由 `eye_tint_color` / `eye_night_glow` 驱动的夜间反光层或狂暴/气急败坏红瞳，以及由 `eye_blink_closed` 驱动的平滑眨眼/打盹/闭眼睡眠，无需为 337+35 个生物逐个手写眼睛动画。
   - 眼部造型与眨眼口径已由下文 Turn 25 第 4 节 **Option B** 统一取代：眼睑必须按整格体素逐行开合，不再使用平滑缩放；Godot 端 `eye_blink_closed` 的平滑闭睑属于旧口径，待原生线按第 4 节改为逐格体素眼睑。

## Turn 25 动作物理稳定性、解剖极性、17 大类专属动作与云端建模-动作职责边界

基于全目录 371+ 生物与角色骨架的 30 Hz 实测取证审计（完整数据与核心外科补丁清单见 [13_creature_motion_forensic_audit.md](../architecture_research/13_creature_motion_forensic_audit.md)），本节确立面向原生 Rust (`action_vocab.rs`) + Godot 4.7 (`creature_animator.gd`) + 展馆与云端资产工厂的统一动作质量红线与 17 大类规范。

### 1. 四条不可违反的动作物理与解剖铁律

1. **接地待机零抖动铁律（Zero Idle Leg Jitter）**：
   - 任何带承重腿的接地生物在 `idle` 期间，**承重骨盆 `pelvis` / `main` 垂直与横向必须保持绝对静止**（`idle_root_float_sink <= 3.0 mm`），严禁将呼吸位移或 `strideHz` 摆动写入承重骨盆而迫使腿部 IK 在伸直奇异点高频抽搐。
   - 所有承重腿骨（`leg_*`）在接地 `idle` 下必须满足：`idle_leg_jitter_range <= 4.0°`、`idle_leg_jitter_velocity <= 25.0°/s`、`idle_knee_sign_flip == 0`（原生 Godot 驱动目标为 `<= 2.0°`）。
   - 缓慢的体格自适应呼吸（`breathHz` 限定在 `0.28–0.55 Hz`，随体格增大而变慢）**只能施加在未承重上躯与附属骨**（`torso`/`chest`、`neck`/`neck_0..N`、`head`、`tail_0..N`、`ear_L/R`、静息翼）。
2. **解剖极性与弯向守恒铁律（Anatomical Polarity & Zero Inversion）**：
   - 驱动绑定骨架时必须依据绑定姿态 Rest 向量与原型元数据自动推断每条腿的屈曲极性 `bendSign`：
     - **`bendSign = +1`**：人形膝（`humanoid`）、跖行兽与四足前肢腕节（小腿向后折、膝盖向前凸）。
     - **`bendSign = -1`**：鸟类/飞龙踝膝（`avian` / `avian_winged` / `winged_drake`）、趾行双足（`digitigrade_biped`，如狼人/羊蹄人/豺狼人/狗头人）及四足后肢飞节（`BL`/`BR`）。
   - 支撑相与摆动相必须保持同一弯向符号，严禁跨帧或跨相翻号（`knee_whiplash_inversion == 0`）。
   - **肘关节绝不反折**：所有前臂 `arm_L_lower` / `arm_R_lower` 仅允许向前负向屈曲（`rx <= 0`），正向反折红线为 `elbow_backward_bend <= +3.0°`。
   - **严禁鸟类误用 `preset: 'humanoid'`**：一切鸟类与翼足生物必须使用 `preset: 'avian'` 或 `'digitigrade_biped'`，不得套用人类前屈膝预设。
3. **体格归一化与形态专属战斗铁律（Height-Normalized Offsets & Mass-Scaled Tempo）**：
   - 禁止在动作曲线中写死米制根部偏移（如 `-0.11 m` 下蹲、`+0.52 m` 前冲）。所有垂直落幅与前冲位移必须按实测 `bodyHeightM` 与 `bodyLengthM` 归一化：攻击蓄力/扑击期间垂直最低点必须满足 `dy >= -0.20 * H`（原生引擎收紧至 `-0.14 * H`），水平突进满足 `|dz| <= 1.25 * L`，彻底杜绝 0.12 m 树蛙/0.21 m 麻雀攻击钻地。
   - 质量节奏缩放系数统一为 `massScale = clamp((bodyHeightM * bodyLengthM)^0.28, 0.5, 2.2)`，驱动攻击前摇/出招/回收与步频（例如食人魔前摇时长必须 `>= 1.45×` 哥布林，彻底消灭跨体型同速模板坍缩；跨大类攻击轨迹余弦相似度 `< 0.90`）。
   - **`attack_charge` 必须驱动真实奔跑腿部**（腿部摆幅 `>= 15°`），严禁复用 `idle` 基底导致僵直腿悬空滑行。
   - **禁止有角/有蹄食草动物误配 `preset: 'heavy'`**：`HeavyStrike`（人立熊掌拍击）仅限熊科/重型掌击怪，牛/羊/鹿/犀牛/野猪必须使用 `ungulate` + `HornButt` / `AntlerGore` / `TuskGore`。
   - **真实鸟类梳羽 `preen` 独立于 `fan` 与 `idle`**：`preen` 必须执行单侧抬翼微展、颈头下俯并回转探向翼面、喙部细碎开合与羽毛微颤（`wingDiff >= 10° && headNeckDiff >= 15°`），严禁与对称威慑展翼 `fan` 或待机 `idle` 混同。
4. **翼绑定契约与云端建模-动作职责边界（Model-vs-Motion Separation）**：
   - **翼绑定声明 `wingBind: 'folded' | 'spread'`**：
     - 雕塑态已收拢贴身的鸟类/禽类必须声明 `wingBind: 'folded'`，驱动层待机只施微幅呼吸与轻颤，**严禁再对已折翼叠 `-2.48 rad`（`-142°`）导致腕骨穿插胸腔**（`idle wrist |rz| <= 45°`）；振翅 `fly_flap` 时展开全幅翼弧（`range >= 25°`）。
     - 雕塑态展开双翼的猛禽/飞龙声明 `wingBind: 'spread'`，落地时平滑折回安全角。
   - **模型作者只交几何与纯数据元数据，严禁手写主运动循环**：
     - 资产条目声明 `motionProfile`（含 `archetype`、`wingBind`、`attackStyle`、`idle`）、`motionFit`（含正确 `preset: 'avian' | 'digitigrade_biped' | 'ungulate' | 'canid' | 'plantigrade' | 'heavy' | 'humanoid' | 'gel'` 与可选 `bendSign`）、标准语义骨链与局部轴限位。
     - **严禁在素材文件的 `solve()` 回调中手写 `walk`/`run`/`attack`/`idle` 腿部或骨盆主循环**；`solve()` 仅允许极少数无承重附属件次级摆动（耳穗、垂髯、冠羽等 `signatureOverrides`），并接受单次 `commitJoint` 限位裁决。
   - **云端打包前强制门禁**：每个生物资产波次在云端离线渲染多角度图 + 识图审查的同时，**必须运行自动化动作门禁**：
     - 单件/波次实测：`node scripts/engineering/check-motion-quality.mjs --entry <id>`
     - 基准 12 物种回归：`node scripts/engineering/check-motion-quality.mjs --sample --json`
     - 跨引擎 127 活动 / 45 原语一致性：`node scripts/engineering/check-motion-quality.mjs --parity-only`

```js
// Turn 25 生物描述符推荐声明样例（鸟类 + 正确 avian 预设 + folded 翼绑定）
const motionProfile = {
  archetype: 'avian_winged',
  wingBind: 'folded',
  attackStyle: 'beak_peck_spur',
  idle: 'preen',
};
const motionFit = {
  version: 1,
  preset: 'avian',
  bendSign: -1,
  contacts: [
    { id: 'L', chain: ['leg_L_upper', 'leg_L_lower', 'foot_L'], at: [0, -0.02, 0], up: [0, 1, 0], forward: [0, 0, 1] },
    { id: 'R', chain: ['leg_R_upper', 'leg_R_lower', 'foot_R'], at: [0, -0.02, 0], up: [0, 1, 0], forward: [0, 0, 1] },
  ],
  anchors: [
    { id: 'muzzle', bone: 'head', at: [0, -0.01, 0.09], up: [0, 1, 0], forward: [0, 0, 1] },
  ],
};
```

### 2. 17 大类（Clades）生活/社交与形态战斗总矩阵

以下 17 大类与 `rust/seed_core/src/action_vocab.rs`（`CreatureClade` / `AttackStyle` / `CLADE_LIFE_CUES`）及 `godot/scripts/creature_animator.gd` 保持 1:1 精确同步；`family_intelligence_tier()` 与 `FamilyBindings.js` / 展馆一致（明确排除 `dragonfly -> Instinct`，纠正 `bandit -> High`、`troll`/`catfolk`/`goatman`/`minotaur`/`satyr -> Medium`、`chicken`/`duck`/`sparrow`/`sheep`/`pig`/`cattle`/`frog -> Low`）。

| # | 大类 (`CreatureClade`) | 代表物种/族群 | 默认智力档 | 腿极性 `bendSign` | 主形态攻击 (`AttackStyle`) | 专属生活/社交原语（含通用睡眠/恐慌门控） |
|---:|---|---|---|---:|---|---|
| 1 | `Canid` | 灰狼、狐狸、猎犬、座狼 | `Low` | `+1`前 / `-1`后 | `CanidLungeBite` | `pack_howl`, `play_bow`, `paw_lick_groom`, `tail_swish` |
| 2 | `Feline` | 家猫、雪豹、虎、狮、猞猁 | `Low` | `+1`前 / `-1`后 | `FelinePounceRake` | `hiss_arch_back`, `paw_lick_groom`, `sun_bask`, `tail_swish` |
| 3 | `Ursine` | 棕熊、苔背熊、枭熊 | `Low` | `+1` | `BearMaul` | `bipedal_stand_roar`, `paw_lick_groom` |
| 4 | `Cervid` | 梅花鹿、林鹿、麋鹿 | `Low` | `+1`前 / `-1`后 | `AntlerGore` | `antler_display`, `ruminate_cud`, `hoof_paw_ground`, `tail_swish` |
| 5 | `Equine` | 战马、斑马、毛驴、骡、骆驼 | `Low` | `+1`前 / `-1`后 | `HoofKick` | `hoof_paw_ground`, `dust_bathe`, `tail_swish` |
| 6 | `BovidCaprine` | 耕牛、水牛、绵羊、山羊、犀牛 | `Low` | `+1`前 / `-1`后 | `HornButt` | `ruminate_cud`, `hoof_paw_ground`, `tail_swish` |
| 7 | `Suine` | 野猪、家猪、幼猪 | `Low` | `+1`前 / `-1`后 | `TuskGore` | `snout_root_soil`, `dust_bathe`, `hoof_paw_ground` |
| 8 | `SmallMammal` | 野兔、巨鼠、松鼠、刺猬、浣熊 | `Low` | `+1`前 / `-1`后 | `NimbleStab` | `paw_lick_groom`, `dust_bathe`, `sun_bask` |
| 9 | `AvianGround` | 麻雀、家鸡、野鸭、灰鹤、渡鸦 | `Low` | `-1` | `BeakPeckSpur` | `preen`, `rooster_crow`, `dust_bathe` |
| 10 | `AvianRaptor` | 鹰隼、枭、狮鹫、鹰身女妖、飞龙、巨蝠 | `Low`/`Medium` | `-1` | `RaptorTalonDive` | `preen`, `cackle_taunt`（鹰身女妖）/ `sun_bask` |
| 11 | `ReptileAquatic` | 真龙、蛇、蜥蜴、龟、溪鱼、鲸、食人花 | `Instinct`/`Low`/`High` | `+1`/轴波 | `TailWhip` | `sun_bask`, `tail_swish` |
| 12 | `Amphibian` | 青蛙、树蛙、蟾蜍、蝾螈 | `Low` | `+1` | `TongueSnap` | `throat_sac_croak`, `sun_bask` |
| 13 | `ArachnidArthropod` | 洞穴蜘蛛、沙蟹、蝎、甲虫、蜻蜓 | `Instinct` | 节肢外展 | `SpiderFangStab` | `web_weave`（蜘蛛） |
| 14 | `SlimeEthereal` | 史莱姆、幽灵、火/冰元素、水母 | `Instinct` | 无腿浮核 | `SlimeBodySlam` | `doze`, `sleep`, `flee_panic`（拒 `dance`/`tantrum`） |
| 15 | `Undead` | 骷髅、僵尸、食尸鬼、活动板甲、宝箱怪 | `Instinct` | `+1` | `ShieldBash` / `ClubOverhead` | `bone_rattle_idle`（拒 `dance`/`tantrum`） |
| 16 | `TribalHumanoid` | 哥布林、狗头人、猫人、蜥蜴人、羊角人、狼人、盗匪、人/精/矮/吸血鬼 | `Medium`/`High` | `+1`（趾行 `-1`） | `NimbleStab` / `ShieldBash` | `bicker_quarrel`, `cackle_taunt`, `dance`, `tantrum` |
| 17 | `BruteColossus` | 食人魔、巨魔、兽人、猪头人、牛头人、树人、魔像 | `Medium`（魔像 `Instinct`） | `+1` | `ClubOverhead` | `chest_beat_roar`, `bicker_quarrel`, `dance`, `tantrum` |

### 3. 跨引擎 127 活动 / 45 原语一致性门槛

- `ActivityMatrix.js` 全部 49 族、**127** 种生态活动在 `rust/seed_core/src/action_vocab.rs` 中必须实现 **127/127** 确定性映射且 **0 项漏入通用 `ActionChannel::Additive`**。
- `ActivityMatrix.js` 全部 **45** 种基础/条件原语（含此前缺失的 `check`、`chew`、`hang`、`ruminate`、`scratch`、`unload`、`wake`、`weave`、`yield`）、**25** 种大类生活/情绪原语与 **16** 种形态攻击曲线在 `godot/scripts/creature_animator.gd` 中必须实现 **100% 显式分支、0 通用回退泄漏**，由 `node scripts/engineering/check-motion-quality.mjs --parity-only` 与 `godot --headless --path godot --script res://tests/wp_eye_action_outfit_check.gd` 双门禁永久锁定。

### 4. Option B 唯一眼部标准（微凹眼眶 + 分层微体素眼球 + 硬边体素眼睑）

用户已正式批准 Option B 作为全部生物、宠物与人形的**唯一**眼部标准。旧的平滑球体眼、贴片圆眼和自动补眼方案一律作废；还没升级到 Option B 的资产保持原有静态雕刻眼，不由展馆或引擎替它补画。

#### 4.1 原位替换铁律

1. **先清后雕**：升级某只生物的眼睛时，必须先对原静态眼部体素执行 `g.clear()`，再在**同一坐标**上重新雕刻；严禁挪动原眼位，严禁在旧眼旁边另起一对新眼。
2. **零重复眼**：升级后每侧只能有一只眼（多眼物种按真实眼数声明，例如蜘蛛 8 只），旧眼体素必须全部清除，不得残留在口鼻、下巴或额头。
3. **零平滑几何**：眼球、瞳孔、眼神光和眼睑全部由正交体素构成，严禁 `SphereGeometry`、`CircleGeometry` 或任何圆形贴片。

#### 4.2 雕刻要求

1. **微凹眼眶**：在眉骨下方向内凹进 `0.5–1` 格体素，形成浅眼窝，让眼球落在眉骨阴影里，而不是贴在脸表面。
2. **分层微体素眼球**：眼窝内按正交微体素（半格）依次铺虹膜、瞳孔和一格眼神光，统一赋语义材质 `eye_cornea`；瞳孔形状按物种取 `Round` / `VerticalSlit` / `HorizontalRect` / `GlowingCore`。
3. **硬边上眼睑**：沿眼窝上缘雕一圈眼睑边，赋语义材质 `eyelid_skin`。眼睑只能整格存在，不做斜面或圆角。

#### 4.3 `eyeSockets[]` 纯数据旁注

每只已升级生物须在模块上导出 `eyeSockets`（或 `EYE_SOCKETS`，或写在默认条目上），`phase2Wire.js` 会把它原样转发到包内条目。坐标单位为米，均以 `bone` 的局部坐标系表示，与 `motionFit.anchors` 的口径一致。

| 字段 | 类型 | 说明 |
|---|---|---|
| `side` | `'L' \| 'R' \| 'C'` | 左眼、右眼或居中单眼 |
| `bone` | `string` | 眼窝所在骨骼，一般为 `head` |
| `bounds` | `{ min: [x,y,z], max: [x,y,z] }` | 该眼雕刻体素的包围盒 |
| `center` | `[x,y,z]` | 眼球体素块中心 |
| `facing` | `[x,y,z]` | 眼睛朝向，必须是正交轴（如 `[0,0,1]`），斜向朝向会被拒收 |
| `voxelSize` | `number` | 眼部所用整格体素边长 |
| `pupilShape` | `string` | 同上四种瞳孔形状之一 |
| `irisHex` | `'#rrggbb'` | 虹膜主色，夜间反光取此色 |
| `eyelidHex` | `'#rrggbb'` | 眼睑皮色 |
| `nocturnal` | `boolean` | 夜行物种为 `true`，夜里会显出微弱反光 |

```js
// 双眼朝前的夜行林鸮示例（头骨局部坐标，0.02 m 体素）
export const eyeSockets = Object.freeze([
  { side: 'L', bone: 'head', bounds: { min: [-0.05, 0.06, 0.1], max: [-0.01, 0.1, 0.12] }, center: [-0.03, 0.08, 0.11], facing: [0, 0, 1], voxelSize: 0.02, pupilShape: 'Round', irisHex: '#d8a030', eyelidHex: '#4a3a2c', nocturnal: true },
  { side: 'R', bone: 'head', bounds: { min: [0.01, 0.06, 0.1], max: [0.05, 0.1, 0.12] }, center: [0.03, 0.08, 0.11], facing: [0, 0, 1], voxelSize: 0.02, pupilShape: 'Round', irisHex: '#d8a030', eyelidHex: '#4a3a2c', nocturnal: true },
]);
```

#### 4.4 运行时行为（Web 展馆已落地）

`src/dev/showcase/Turn24ShowcaseExtensions.js` 中的 `LivingEyeController` 只在资产提供有效 `eyeSockets[]` 或显式 `eye_cornea` 体素缓冲时挂载；两者都没有时保持未挂载，场景中不增加任何网格。挂载后：

- 眨眼、打盹和睡眠时，眼睑按整格体素一行一行往下落，睡眠时完全盖住眼球，不做平滑缩放。
- 瞳孔开口以整格微体素变化，夜里按物种明显放大（竖瞳横向加宽，横瞳纵向加高）。
- `eye_cornea` 保持湿润低粗糙度，眼睛睁开时显示一格眼神光，闭眼时隐藏。
- 夜行物种在暗光下显出微弱反光，狂暴情绪切换为深红瞳色。
- 卸载时逐一释放自己创建的几何体与材质，重复调用 `dispose()` 不出错。

#### 4.5 验收

- 云端交付前，按第 6 节多角度渲染并识图复核：每侧只有一只眼、眼窝确实下凹、眼睑贴合眼窝上缘、口鼻与下巴没有残留旧眼。
- `node --test tests/turn24-showcase-extensions.test.js` 必须通过，其中 Option B 用例锁定整格眼睑、整格瞳孔、零平滑几何与完整释放。

### 5. Motion V2 数据驱动编译器、无头 Shim 修复与统一标准冻结（WP-AC08 / WP-AC31）

1. **Motion V2 单一数据真源与双端字节一致**：
   - 全部骨架拓扑、步态曲线、物种映射、战斗动作、活动映射与层级遮罩冻结于 [`data/motion_library/v2/rig_topologies.json`](../../data/motion_library/v2/rig_topologies.json)、[`gait_profiles.json`](../../data/motion_library/v2/gait_profiles.json)、[`posture_profiles.json`](../../data/motion_library/v2/posture_profiles.json)、[`species_profiles.json`](../../data/motion_library/v2/species_profiles.json)、[`combat_sets.json`](../../data/motion_library/v2/combat_sets.json)、[`activity_mapping.json`](../../data/motion_library/v2/activity_mapping.json)、[`joint_aliases.json`](../../data/motion_library/v2/joint_aliases.json) 与 [`layer_masks.json`](../../data/motion_library/v2/layer_masks.json)。
   - 由 [`scripts/export/compile-motion-program.mjs`](../../scripts/export/compile-motion-program.mjs)（`--check`）编译并校验 JS 展馆（[`src/core/creature_motion/MotionProgramRuntime.js`](../../src/core/creature_motion/MotionProgramRuntime.js)、[`src/dev/showcase/MotionStageV2.js`](../../src/dev/showcase/MotionStageV2.js)）与 Godot 4.7（[`godot/scripts/creature_animator.gd`](../../godot/scripts/creature_animator.gd)）及 Rust（[`rust/seed_core/src/action_vocab.rs`](../../rust/seed_core/src/action_vocab.rs)）之间字节级一致。
2. **无头运动质检门禁与 `transformDirection` Shim 护栏**：
   - [`scripts/engineering/check-motion-quality.mjs`](../../scripts/engineering/check-motion-quality.mjs) 内置无头 Three 数学补丁（`patchThreeMathShim` / `ensureHeadlessThreeRuntime`），补齐 `Vector3.prototype.transformDirection` 与 `Matrix4.prototype.invert`，确保 `FittedMotion.js` 在无 `node_modules/three` 的隔离工作树或 CI 沙盒下零崩溃确定性求值（修复 Session QA Wave 2 中 55 只生物崩溃问题）。
   - 统一门禁链路：`node scripts/export/compile-motion-program.mjs --check` + `node scripts/engineering/check-motion-quality.mjs --self-check` + `node scripts/engineering/check-motion-quality.mjs --parity-only` + `node scripts/engineering/check-asset-standard.mjs --domain creature --json`（同步执行 [`data/asset_standards/creatures.v1.json`](../../data/asset_standards/creatures.v1.json) 冻结规则、Option B 零重复眼检查与 `zero_indexed_mat_id` 拦截）。
