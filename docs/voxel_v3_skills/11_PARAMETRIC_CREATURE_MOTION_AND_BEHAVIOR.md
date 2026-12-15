# 11 物种动作参数与微行为 V3.2

先按 [04](04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md) 交合格骨架和五态动画。运动原型只描述动作层，继续使用已有骨骼层级、绑定姿态与物种专属几何。无 motionProfile 时沿用原五态求解器。

## 选原型再选习性

| motionProfile.archetype | 主要运动 | 解剖复核 |
|---|---|---|
| biped | 骨盆与肩胸反转、前倾 | 支撑脚与摆臂相反 |
| quadruped | 胸廓俯仰、前后肢相位 | 快跑时检查足端和下颌 |
| avian_winged | 左右相位差、内外翼滞后、滑翔 | 翼根连续、折翼不穿胸 |
| serpentine | 沿 segment 传播弯曲波 | 相邻节顺序及腹面贴地 |
| crustacean_arachnid | 侧移和错相摆腿 | leg 编号控制相位 |
| aquatic | 躯干俯仰、鳍尾横摆 | 摆尾方向与水流一致 |
| floating_ethereal | 周期升沉和侧漂 | 上下净空覆盖完整周期 |
| colossal_boss | 低频负重、明显前摇 | 确认受力脚、镜头和判定时间 |

按 **真实运动差异** 设计物种。对同原型相邻物种至少改变一项主步态、一项次级动作和一种待机习性。禁止全靠换色或相位差。头部扫视、觅食、梳羽等只影响姿态；移动路径、警戒目标和伤害窗口由游戏逻辑判定。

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
- strideHz、breathHz 为每秒周期且必须 >0。lateral、breath 为米。sway、counter、tailLag、crestLag、curiosity 为弧度。翼类另给 wingAsymmetry、glideRatio，范围 0–1。glideRatio 越高滑翔越长。windup 是正秒数，攻击开场收身后接回原有攻击动作；独立战斗时钟可传 attackElapsed。
- idle 仅取 graze、preen、prowl、perch、coil、guard、forage。结合食性、栖地、戒备心理选取。骨名沿用 pelvis、torso、head、neck_0、leg_FL_upper、wing_L_outer、tail_0、crest、ear_L 等；数字尾节由根到尖递增。新挂点在 [动作驱动](../../src/core/creature_motion/CreatureMotionDriver.js) 中统一映射。
- 输入绝对秒数与米制 distance。近景全速，中距约 12 Hz，95 m 起暂停。切回近景直接采样当前相位。战斗前摇只定表现，不得依赖可见性推进玩法。卸载释放句柄。

## 验收

在同一时刻、同一实例相位对比两物种。录 idle、walk、run、attack、special，至少取 0、0.3、0.6、0.9 秒的头、胸、腿和尾轨迹；核对足端漂移、膝肘反折、待机穿插及重复取样无累积。再测 35 m 与 95 m 两侧和同种多只。交 [DNA 预设](../../src/core/creature_motion/CreatureMotionDNA.js) 覆写值、实例预算与 [真实灰狼和鹿的测试](../../tests/asset-nextgen-runtime.test.js) 同类证据。仍须通过原五态准入。
