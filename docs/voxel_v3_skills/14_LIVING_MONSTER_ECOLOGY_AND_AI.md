# 14 活物、营地与怪物决策 V3.2

本页的 T0–T4 和守岗规则用于营地。新接入的群猎、独居、群落与家养生物按 [17](17_CREATURE_FAMILIES_AND_VARIANTS.md) 分别定义体龄、群位与关系，禁止套用营地晋升。旧战役按原有身份恢复。

代码入口见[族群定义](../../src/ai/ecology/SpeciesEcology.js)、[营地模拟](../../src/ai/ecology/CampSimulation.js)和[地表流送](../../src/app/WildernessStream.js)。先读 [04 骨架](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md)、[11 动作](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 和 [12 穿戴](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md)。模型交能力，生态表交偏好，世界主机按已知信息选择行动。资产和故事脚本都不自行起时钟、刷怪、扣血或发奖。

## 从山脊能读出一个营地

先摆好可达锚点，再给每个时段安排生活。一个座位同时只能有一个使用者。守岗不抢火边座位，进警戒时释放座位，火熄灭后就近避雨。给每种行为指定替代锚点与已登记动画，缺动画时降为相容的基础动作，不能改变判定。下例为最小物种输入，动作键沿用 [动作库](../../src/core/creature_motion/CreatureActions.js)。

~~~js
const species = {
  speciesId:'goblin_scavenger', diurnalType:'diurnal', int:8,
  phaseSlots:{
    dawn:['wake','fire','shelter'], morning:['forage','grove','route'],
    noon:['drink','spring','shelter'], afternoon:['patrol','route','lookout'],
    golden_hour:['return','fire','shelter'], dusk:['chat','fire','shelter'],
    night:['sleep','bed','shelter'], midnight:['sleep','bed','shelter']
  },
  watch:['guard','lookout','route'], weatherOverrides:{storm:'shelter',blizzard:'shelter'},
  animationMap:{wake:'idle', forage:'walk', drink:'idle', patrol:'walk', return:'walk',
    chat:'idle', sleep:'sleep', guard:'idle', shelter:'walk', alert:'roar'},
  weaponClasses:['unarmed','shield'], parts:['arm_l','arm_r'],
  specialistRoles:['shaman','mage','archer','heavy'], canSignal:true, canParley:true
}
const lookout = {id:'north_1',kind:'lookout',pos:{x:26,y:4,z:9},slots:1,roofed:false}
~~~

锚点坐标为世界米。营地由地块规划器提供 center、radiusM、anchors 和 capacity，追击须再次检查保护区。按 [WorldClock](../../src/time/WorldClock.js) 的八个 phase 读取日程，跨日区间只处理一次。夜间留一至两名守卫，按槽位轮换。篝火交谈由 2–4 名空闲成员发起，持续 12–26 秒，冷却 45 秒，警觉达 20 即散场。远处看得到动作关系，近处才请求对白。

| 族群 | 锚点和能看见的习性 | 失效条件 |
|---|---|---|
| 哥布林 | 火边聚谈，林缘采集，换岗后回床铺。装备架与落物可认领 | 饥饿时才响应 12 m 内食物，暴雨熄灭无遮蔽的火，导电预警使其离开危险区 |
| 巨兽 | 水源、兽穴、抓痕树，昼行或夜行。饮水后沿原路归巢 | 受创跛行，护巢时不因一次惊吓弃巢 |
| 骷髅 | 遗迹壁龛、巡逻圈，倒地静伏后按守卫条件复苏 | 无饥饿、无恐惧，不受食物引诱 |
| 蜥蜴人 | 晨昏涉水，正午晒石，芦苇丛伏身和摆尾示警 | 涨潮关闭浅滩，断尾禁对应动作 |
| 凝胶 | 湿气孔与矿脉间移动，降雨聚集 | 若另加分裂行为，须守恒质量与战利品总量，子体不能重复掉落。见 [13 材质](13_SPECIAL_SHADERS_SLIME_AND_EMISSIVE.md) |

## 地表接线

`game.worldPorts.species` 以 speciesId 为键，可用 `biomes` 限定生境。把新定义和已有定义一起传入，调用 `validateSpecies`，错误列表应为空。交涉要显式声明 `canParley`，不能因一只兽类等级高就让它开口。交战动作只从 `availableActions` 中选择姿态，消耗和职业资格看实际规则单位的 `knownActions`。

地表默认提供床位、火边、岗哨、路线和避雨点，同时按作息补充干地活动点。特殊地形用 `campAnchors(spawn, family)` 返回真实场景锚点，缺水源时保留备用地点。锚点只描述可用位置，不自动建模。供给 `loadouts(speciesId, biomeId, tier, actorId)` 返回兼容目录 ID，`buildMonster(appearance)` 决定哪些形态与衣物可见。剧情内容不得改写模拟器的记忆和权重。

下列频率、阈值和时长为当前默认值，供边界回归使用。场景只在探索阶段驱动完整营地模拟，交战后由战斗时钟接管。食物、掉落物、化学反应、战中交涉需要相应的观察或事件来源，单独通过决策测试不代表每个旧场景已接入。

## 感知和更新频率

以最近玩家为准，战斗无条件提升至 20 Hz。≤28 m 为 20 Hz，(28,65] m 为 5 Hz，(65,140] m 为 0.5 Hz，只推进锚点与粗姿态，>140 m 只收时段与已提交事件。每次营地调度最多四名观察者，稳定轮转，预算用完保留上次证据并自然衰减。远两档不发射视线。恢复近景从原槽位和日程还原，禁止二次抽签。

- 视野取正面 ±35°、24 m、每秒 +48 与外围 ±75°、14 m、每秒 +18 中的一档。增量乘 `max(0,1−(d/r)²)`、亮度、蹲伏 0.55、草丛 0.4 和实际秒数。遮挡时无视野增量。声音每穿一道实体障碍，有效距离减半。伪装先引发好奇，近距离久留或主动攻击才暴露。
- 警觉 0–100，25 起调查最后已知位置，100 确认。哨兵示警需连续 1400 ms，可被打断，完成才发 45 m 声音。听者只拿到声源位置。失去视线后用 8–14 秒搜索，确信度每秒减 0.12，结束回营。禁止从全知坐标追踪潜行者。
- 徒手醒来或解除装备后，按可达距离和物件 ID 选择 10 m 内可用物件。先申请占用，主机确认前不能扩充技能。争用失败重选，附近 4 m 出现危险优先避让。拾取、天气附着与破坏均以提交事件为准。

## 生成、晋升与外观

[地块规划器](../../src/world/topology/WildernessPlanner.js)给出合法地块和等级集合。以 worldSeed、regionId、campId、slotIndex 派生独立随机流，按稳定顺序先剔除不准生成的级别，再将权重归一化。默认权重依次为 0.68、0.19、0.095、0.032、0.003，可用 `tierWeights` 提供五项非负权重，`densityByRing` 独立控制候选数量。R0 禁生成，R1 仅 T0，R2 允许 T0–T2，R3 允许 T0–T4。缺少合法候选就留空，不越区补位。隐藏幸运只允许在主机私有权重步骤使用，禁止进入公开快照、对白、日志或模型上下文。

| 级别 | 差异与上限 |
|---|---|
| T0 普通 | 填充允许的剩余槽位 |
| T1 老练 | 疤痕、加强感知和一项额外能力，最多 floor(0.30 × 营地容量) |
| T2 专精 | 萨满、术士、弓手、重装等，每六名目标 1–2 名，硬上限 ceil(容量 / 3) |
| T3 首领 | 可分配职责和发起交涉，每营最多一名 |
| T4 领主 | 全球同族唯一，已存在或已死均占名额，禁止普通刷新 |

T1、T2 幸存者每次成功保卫营地仅记一次胜绩。满两次后在下一次日切申请升一级，保留 actorId、伤痕和经历。先复核区域、槽位和上限，缺位再升，成功扣两次胜绩。T4 只由全局唯一名额生成。保存已处理事件、日期和唯一名额，重载不再结算。

火山用焦黑角与余烬纹，霜原用厚领和霜牙，沼泽用蹼冠与苔色，地下用大耳与发光背棘，海岸用鳍脊与盐蚀纹。每种在 `volcanic / frost / swamp / subterranean / coastal` 表同时声明色板、形态、元素标签、穿戴候选和缺件回退。按种族挂点、身体部位与等级筛选共享目录，按稳定槽名排列后计算 appearanceHash。换色不会赋予抗性，战斗只认已登记的效果。

## 可用动作与交涉

按下表稀疏登记，空组合不可选。表项是游戏动作标记，实际技能 ID、动画和耗费必须通过 [遭遇技能目录](../../src/combat/hybrid/EncounterSkills.js)。每条 Move 交 `skillId / weaponClass / archetype / requiredPart / clip / minM / maxM / cooldownMs / cost`。决策前取物种能力、当前装备或天生能力、完整部位、距离、冷却、预算和可用动画的交集。失去翼、尾、喉部立即撤销相应飞跃、扫尾、吐息提案，已开始的动作由主机时间轴复核。无候选时移动或等待。

| 类别 | 可登记的动作原型 |
|---|---|
| unarmed | charge, guard_parry |
| claw | light_slash, leap |
| bite | thrust, leap |
| tail | sweep |
| breath | aoe_breath |
| dagger | light_slash, thrust |
| sword | light_slash, heavy_cleave, guard_parry |
| axe | heavy_cleave, sweep |
| spear | thrust, charge |
| bow | projectile |
| staff | projectile, sweep |
| shield | guard_parry, charge |

- 智力 1–5 按本能行动。士气低于 25 时，有退路就逃，受困或离巢不足 12 m 时困守。无畏族群跳过恐惧分支。
- 智力 6–11 用共享黑板分配牵制、侧应、掩护、机关与增援职责。只读已共享的观察。士气低于 30 或伤亡达四成时集结撤退。
- 智力 ≥12 每四秒重估局势。初次对峙、生命低于 35% 或过半成员倒下可发起八秒交涉。给出威吓、赎买、停战、要求投降或离开选项。遭攻击立刻终止。诈降先露出可观察征兆，例如首领举手时频频回望岔路，远处脚步仍在移动。再交由洞察检定给补充线索，不得向玩家公开欺骗标记。支付、通行期限、交战与任务分支由主机核验后各提交一次。

## 验收

执行 `node --test tests/monster-ecology-ai.test.js tests/world-topology-raid.test.js tests/unified-world-integration.test.js`。交付同种子逆序加载、保存恢复、跨日一次晋升、五族八时段、五生境与断肢后候选差异。验证雨夜远观、被墙遮挡、号角 1399 ms 打断和 1400 ms 完成、争用同一锚点、近远切换、视线预算、低智困守、中智撤退、高智停战及诈降可读性。Session 3 只提供公开台词、事实门槛和结果分支。调试记录用事件 ID 对照，禁止导出隐情或私有权重。
