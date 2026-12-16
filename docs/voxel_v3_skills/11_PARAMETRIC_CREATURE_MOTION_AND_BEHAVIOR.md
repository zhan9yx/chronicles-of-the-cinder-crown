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
- `npm run eng:pose-sample` 是本批 CPU 探针。只有逐足轨迹、现场全周期录像和独立审片齐备才签收动态表现。摄影机看原机位、侧面移动跟拍、底面慢放和相同尺度的参照物。三张截图是归档最低证据，不能代替观看全程。

## 第三批的习性、接触与动作区分

逐条读[原话 #1、30–33](../review_annotations/batch_20261216_03_indexed.md)，运行 `node --test tests/turn17-motion.test.js`。用[实际变体](../../src/core/creature_motion/MotionVariants.js)核对选择结果。原 31 个公共动作仍由主机校验。模型通过 motionProfile 声明习性或持物，兼容的句柄才追加展台变体。不要把变体写进全族技能或旧存档。

1. **听声与找食**。有独立 head 和左右 ear_L、ear_R 的四足模型可填 `hearing`，取 deer、hound、cat、hare。按相同实例、时刻和声源方向拍先动的耳朵、颈部跟随、停看、放松。用 `alert` 看完整过程，`idle` 看短促反应，`sleep` 看收耳休息。觅食单拍低头、取食、抬头和咀嚼。画面里找不到接触点时，从足底和口鼻重新标定。林鹿临时量尺位于展台本地米坐标 [0,0.06,0.45]，场景里必须传真实 forageTarget 和地面。只在取食阶段检查是否够到，过渡阶段仍逐帧记录实际距离。
2. **手持物**。右上臂和右前臂应连成链。按实际形体填 `handAction`，sword 展示横扫、突刺和劈砍，spear 展示突刺，hammer 展示重砸，staff 展示施法和横扫。带独立左盾臂时可填 `shield:true`。用 `previewClips` 检查普通攻击和同义变体只出现一次。量躯干、持物端和头的相对轨迹，保留起手、峰值和回位，确认转身和跑步时手持物没有扫过头胸。活动板甲和菇卫的旧模型把持物雕在前臂里，拆装仍需独立部件与挂点。
3. **受力脚和特殊结构**。两档逐帧量鞋底网格，跑动只约束当下承重腿。林鹿近档小腿末端仍需复核约 1.5 mm 的下穿。菇卫脚垫和小腿连体，平地攻击保持骨盆原位，跑动承重待拆脚复测。宝箱怪的 jaw 实为舌体，旧箱盖和舌体各自绕铰点转动。下箱壁、上盖和舌头游离段分别取格复验，排除咽部接合区。先开盖、再探舌、收舌后盖回到半开姿态。完整闭盖需要可收纳的舌段和内腔。

CPU 采样后仍需本地 Hydrogen 审片。逐种保留两档、侧视、底视和原视角的慢放视频，记录审核结论、返工和重测版本，再送人工目检。
