# 17 从生物基类到可观察的族群

[总控](../PRODUCTION_WORKFLOW.md) | [族群接口](../../src/ai/ecology/FamilyProfile.js) | [五个适配样例](../../src/ai/ecology/FamilyExamples.js) | [首批 30 个目标与旧模索引](../../scripts/engineering/lib/family-backlog.mjs) | [49 族动作矩阵](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)

先做一个站得住的普通个体。把稀有外观、装备和职阶关掉，仍然能看出它属于哪一族、在做什么、为何留在这里。用同一基类解释群体、成长和地域差异。不要让火山、金冠、远古之类前缀各自长成一棵技能树。

## 交付单与责任

| 谁 | 必交 | 禁止 |
|---|---|---|
| 设定编辑与氢模型 | 查重后交 20 层生物卡，栖地、能观察的行为和反例。30 层产物反向指出处、事件与条件。 | 不编造 species、物品和外观 ID，不承诺还没有生产者的必得物。 |
| Astra | 可回放的作息、感知、群体、阵营变化、行动、产出和保存。维护物种表、出生规则和模型适配。 | 不在每件雕刻文件里另写 AI，不从毛色推出数值。 |
| 生物专席 | 空身、不同体形、关节极限、可拆装备、表情口腔、动作和两档模型。按族组织一次性验收。 | 不改权重、伤害、掉落、任务结果、唯一性与世界卡。 |
| Session 3 | 已知信息、辨认线索、可说的话、误读代价与替代路线。 | 不给野兽加对白兜底，不依赖未验收的刷新或未登记的进化。 |

`family.id` 是世界卡 ID，`speciesId` 是既有行为键，`actorId` 是存档里的个体。生产目标只是检索词。先查同义词和既有卡，灰狼沿用 wolf，苔背熊先核 bear，骷髅先核 skeleton。若旧卡只描述局部型，由设定编辑决定扩展别名还是新增上位卡，保留历史引用。未登记的物种先交需求单，单测用隔离夹具，不把临时 ID 放进生产目录。

## 第一批覆盖表

每格是一类待闭环目标。横向是内容分轨，纵向序号只表优先顺序。三个方向先各做一个代表，完成能力验收再扩面。表中行为是交付要求，未标成已经实现。候选模型按 `eng:atoms -- --json` 中的 families 查，reference 用于找原雕刻，model 才是现有卡绑定。没有候选还要查图鉴、别名和新近云端成果。

| 次序 | 敌对遭遇 | 野外中立 | 已建立关系的家养或伙伴 |
|---|---|---|---|
| 1 | 哥布林，拾荒、换岗、示警、撤退或谈判 | 狼，跟踪、围猎、护食与放弃追逐 | 狗，嗅迹、看家、召回、受惊退避 |
| 2 | 骷髅，静伏、守界、听令归位，无进食或恐惧 | 熊，独行、觅食、护幼与警告 | 猫，避雨、巡鼠、亲近与躲藏 |
| 3 | 史莱姆，聚集、避旱、吸附与受击回弹 | 野猪，拱地、护群、让路与反冲 | 马，饮水、受惊、安抚与乘位 |
| 4 | 蜥蜴人，涉浅、晒石、涨潮换哨 | 鹿，轮替警戒、集群转向与散逃 | 驴，驮运、拒走危险地形与卸货 |
| 5 | 兽人，巡营、守食、结队与重整 | 野兔，竖耳、折返逃逸与归洞 | 牛，放牧、归栏、产奶冷却 |
| 6 | 狗头人，巡洞、维护警铃与回巢 | 狐狸，伏听、搜食与绕行 | 绵羊，随群、避险、剪毛与恢复 |
| 7 | 僵尸，循声、受阻、失去刺激后游荡 | 麻雀，啄食、群起与落枝 | 山羊，攀坡、取食、挤栏与让位 |
| 8 | 巨蛛，织网、感振、伏击与退巢 | 青蛙，伏岸、跃水与潜藏 | 猪，拱土、争食、归圈 |
| 9 | 食人魔，盘踞、驱逐与守食 | 鳟鱼，逆流、觅食与躲入深水 | 鸡，刨食、上栖、产蛋与护窝 |
| 10 | 巨蝠，倒挂、出洞与趋避光源 | 沙蟹，辨潮、钻沙与蜕壳 | 鸭，入水、跟群与归舍 |

敌对是场景入口，允许有条件停战或中立。普通蝙蝠不能被巨蝠替代。中立生物会自卫，友好生物可因伤害失信，驯养不代表永久服从。关系变化以个体和主人事件记账，不改全种族。野生和家养形态可共享骨架，出生地点、归属和行为需单独登记。

## 复用与变体

1. **作息与生境**　沿用 [14](14_LIVING_MONSTER_ECOLOGY_AND_AI.md) 的八时段、可达锚点、天气和退路。登记世界卡的 habitats 与实际地形采样的 biomes，逐项验证能相遇。两套键分开，例如 marsh 是栖地，swamp 是地形采样值。林地标签不能凭空生成水潭。没有合法点则留空。昼夜交替、离区重进、远近切换不能重复抽个体。
2. **社会关系与正交身份**　`social` 选 `camp`、`pack`、`herd`、`solitary`、`colony` 或 `domestic`。`FamilyCatalog` 保持旧 30 族 `camps`（7）/ `wild`（13）/ `domestic`（10）原池不变，并将新 19 族分离登记在 `families.expansion`（5 营地 + 14 野外），`byCard` / `profiles` 合计 49 族。Turn 21 将 `tier`（T0–T4 威胁预算与晋阶槽）、`roleId`（`none`/`warrior`/`tank`/`archer`/`assassin`/`mage`/`healer`，独立物理远程 `archer`）、`tags`（`tactician`/`commander` 等可叠加副标签）与体貌外观解耦；启用 `rolePolicy` 时，`selections` 按 `actorId` 私有传递，不塞入冻结 `Actor` 或 `Appearance`。普通兽类不生成法师或国王，新扩展族能交流也不自动进入营地池。成长或指挥身份要有可观察原因，不能把换色当晋升。
3. **动作与智力**　每种至少交两段不同的非战斗活动、一次环境反应和一种失败退路。能作战的个体要有可辨认的起手、执行与收势。按现有动作目录、真实部位、已获授权装备和当前状态的交集选动作。低智看退路，中智按可见同伴协调，高智需显式语言能力才可谈判。威吓、赎买、假降由引擎裁定，对话只露可观察征兆。主机确认装备归属前不能使用该能力。
4. **形态与装束**　每族先交 base 与至少一个可读的形态差异，如体宽、耳缘、角型或鳍缘。新建模必须连同计划内的专精、地域和成长变体提交覆盖表。可复用同一骨架，差异用局部替换件或参数，服装装备走 [12](12_WEARABLE_EQUIPMENT_AND_AVATAR_RIG.md) 与 [16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)。按确实会出生的组合测试，缺外观先回同族同能力基础形，无法表达必需动作则阻止上线。禁止把每个毛色与每个装备组合烘成独立模型。
5. **持久化**　形态取保存的 morphHash，职阶取 tier，地域取 biomeId。已发布 forms 顺序和数量是存档兼容数据，扩容要提供旧个体迁移映射。死亡、掉落、蜕壳、产奶、晋升与驯养均由唯一事件推进。靠近或重播动画不发奖。

## 声明例与验真

~~~js
const spec = bindFamily({...SPECIES.goblin_scavenger,biomes:['forest','ruin']},{
  id:'goblin',relation:'hostile',social:'camp',archetype:'biped',habitats:['grove','ruin'],
  ranks:['common','veteran','specialist','chief','lord'],forms:['base','short_ear'],
  regional:{ruin:'dust_coat'}
},worldRegistry)
const creatureFamily = {
  version:1,id:'goblin',ranks:['common','veteran'],forms:['base','short_ear']
}
~~~

`bindFamily` 校验物种、立卡、生境、社会结构、阶级与日程动画。`familyLook(spec,appearance)` 给出 familyId、rank、specialty、form、regional。模型入口交 `creatureFamily`、`motionProfile`、`availableActions` 和真实 `buildVisual`。此例模型只声明前两级，不能冒充已覆盖全族。`eng:atoms -- --entry ID --require family` 对已接入型检查两档返回句柄。动作名存在仅是必要条件，尚需验证关节运动、所有阶级外观与实际出生点。当前五个样例按需装配，旧战役仍使用原来的五个原型。新增族群由 Astra 统一扩展行为目录及校验入口。

- 尺寸对 1.80 m 参照，按 [04](04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) 与 [11](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 查连续放样、关节重叠、根位移、口腔、足底、翼折和动作极限。胶体同时查 [13](13_SPECIAL_SHADERS_SLIME_AND_EMISSIVE.md) 的核心与透光。对照包内实际 ID，不能用核心样板代验。
- 一族交同机位裸模、基础形、变体、专精、地域差异、远档，实际帧预算与动作覆盖表。给出同种子逆序加载与读档一致、观察一昼夜、突发天气、可达性、受惊、受伤、移除装备、脱战、来源事件重放。无某项生理能力就说明原因，不编动作。
- 运行 `node --test tests/creature-families.test.js tests/monster-ecology-ai.test.js tests/asset-nextgen-runtime.test.js tests/unified-world-integration.test.js`，再做实机远观与近景验收。

## 跨包复用的最小签收单位

同一运动方式共享步序、动作时钟和角色支撑逻辑。每只交自己的骨长、关节范围、足底锚和用途目标。以马科为例，先过一匹实速走、跑、够草和载人转身，再复验短腿、长腿和负载边界。按运动方式、骨架版本、驱动路径和表面材质分组。共用失败先修模板，每个变体重新采样，按残差只返修需要拆骨或改形的个体。FamilyCoverage 的外观齐全只说明有模型。

背上有载荷时标出袋盖、贴背面、负重带与固定点，交空载与满载对照。固定搭扣随躯干，可移走的行李按 [16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 拆分。可骑变体另交 [11](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 的 seat 锚、上下骑净空与载重来源。G 席按主机物种许可、信任、占用、负重和可退位置逐项核对。随鞍验证骨盆、腿和鞍具，普通同种、幼体、陪伴点和货架不自动开放骑乘。

营地默认读取已启用的 fauna/creature_families_ 系列包描述符。按外观元组选一条工厂，只构建靠近玩家的演员。扩充包时给每个条目实测 buildVisual，另验证包自己的 load 与 dispose。如果 load 调用全部条目的 createInstance，逐条验证该入口。外观目录覆盖和整包加载分别验收。

对照 [骑乘联调](../../tests/turn16-interactions.test.js)。主机在 `worldPorts.resolveRide` 按 mount、update、restore 和下骑阶段返回实时许可、鞍锚、骨矩阵、骨盆坐标、负重和落脚条件。家养个体同时交 AnimalBonds 与 animalId。上骑成功才确认请求，恢复时核对原槽位。拍急转、出口被占、被打断和换乘各一次。

## 从活动意图验到实际关节

[FamilyRuntime](../../src/app/FamilyRuntime.js) 把本次野生、家养决策里的 guard 和 listen 交给已绑定的外观。保留原有 idle 回执，具备相应习性和双耳的骨架才播放 alert。已知方向可传演员局部偏航 `alertYaw`，单位为弧度。没有方向时个体按自身相位巡视。新决定和读档都会清除过时的警戒姿态。危险触发散逃、避险或回巢时，仍先执行主机决定。

- 以鹿群换哨为例，两个活体跨时段轮换，近景拍当班个体侧耳、抬首和转向，核实另一只仍在取食或休息。兔竖耳后停住，狗歪头追听，猫压低头并轻摆尾尖。为不同耳型和体龄分别复验，只有耳形贴图的旧模应列为缺骨。
- 营地把已确认的技能 ID 和时序交给 [动作驱动](../../src/core/creature_motion/CreatureMotionDriver.js)。切换装备和打断动作时，对照右臂、持物端、左臂与躯干，逐帧核对时间和触地。缺模型、缺动作、未获装备授权各报一项。相同模板的不同名字或播放速度不能算作新动作。
- 运行 [第三批实模测试](../../tests/turn17-motion.test.js) 与 `node --test --test-concurrency=1 tests/turn21-motion-skill.test.js`，按 [11 的验收流程](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 执行确定性门禁与 `check-creature-actions.mjs`。族群样板通过后仍要复测批注指向的旧包 ID。

## 统一身体绑定与跨端穿戴复用

[BodyBindings](../../src/core/creature_motion/BodyBindings.js) 提供声明优先的纯数据编译器 `compileBodyBindings(definitions)`，返回冻结的 `{ resolve }`。调用 `resolve({ entry, variant, nodes })` 返回冻结的 `{ actions, motionFit, wearable, appendageChains, gaps, ... }`；非法运行时输入返回 `{ ok: false, reason }`，编译期错误明确指出定义 ID 与字段名。实时挂点经 [SocketBindings](../../src/core/creature_motion/SocketBindings.js) 的 `readSocketBindings(handle, root)` 核验（仅收 `Map` 或普通字典到同树非根 `Object3D`，数组/描述对象报 `invalid_live_sockets` 且不生成数字 ID）；附肢集合经 [AppendageChains](../../src/core/creature_motion/AppendageChains.js) 的 `resolveAppendages(binding)` 拆分为有序、互不重叠的路径并在 `BodyBindings`、`CreatureMotionDriver`、`MotionPreview` 与 `creature-actions.mjs` 共用校验（保留扁平能力列表与 `signal`/`dig`/`weave`，拒绝布尔 `true`）。

1. **声明优先与旧适配边界**：严格保留 `actionNames` 的 31 个标准动作与既有别名，以及 [ReviewedMotionFits](../../src/registry/ReviewedMotionFits.js) 与矿灯盔的精确旧适配。新增能力只认显式声明（精确 `entryId`、`familyId`、`archetype`、`match` 与真实骨架节点），禁止新增资产 ID 正则推断。
2. **专属动作与真实驱动**：扩展专属动作不得 shadowing 标准 31 动作或旧别名，且必须映射到兼容的 `baseClip`（以及可选 `alert` 或 `attack_thrust`/`attack_sweep`/`attack_cleave`/`attack_smash`/`attack_cast` 驱动变体），并在 [CreatureMotionDriver](../../src/core/creature_motion/CreatureMotionDriver.js) 中复核 `requiredJoints`、`requiredChains` 与 `hearing`/手臂前提。缺骨或重名节点时拒绝开放该动作并输出 `{ scope, target, reason, detail }` 缺口（如 `missing_action_joint`、`duplicate_node`、`missing_nodes`），不能只改菜单。
3. **穿戴复用与缺口记录**：[WearableMounts](../../src/avatar/WearableMounts.js)、[WearablePreview](../../src/avatar/WearablePreview.js) 与 [FamilyVisuals](../../src/core/creature_motion/FamilyVisuals.js) 共用 `inspectWearableDescriptor` 与 `validateWearableBuffer`。独立 `voxel_v3_wearable` 描述符在展馆切换种族或体型、以及在同族不同体型生物挂载时均复制独立缓冲并随目标挂点运动，卸载互不干扰且只释放一次。静态旧服饰保留展品并明确回报 `static_legacy_garment`；缺骨、缺挂点、重复挂点与非法缓冲均上报具体目标名。
4. **入口完整性与 `createInstance`**：[FamilyRuntime](../../src/app/FamilyRuntime.js) 在 `installVisuals` 中对重复 ID（`duplicate_entry`）、缺 `buildVisual`（`missing_build_visual`）、未知族群与缺 `createInstance`（`missing_create_instance`，例如 `cfam_goblin_elite_hierarchy`）记录冻结 `runtime.gaps`。缺 `createInstance` 的条目仍可经 `buildVisual` 按需挂载，但不得走批量 `pack.load`。
5. **定向回归**：运行 `node --test --test-concurrency=1 tests/turn18-body.test.js tests/turn21-family-bindings.test.js tests/turn21-motion-skill.test.js`，再按本席双严检核验。

## Turn 21 49 族扩展、可达外观与放行闸门

1. **旧 30 族来源保留与 49 族矩阵**：
   - 旧 30 族保留原定义来源（`HostileFamilies.js` 7 营地、`WildFamilies.js` 13 野外、`DomesticFamilies.js` 10 家养）及 34 个 `creatureFamily` 模型条目（`goblin`、`lizardfolk`、`orc`、`kobold` 为双模块）。`lizardfolk` 行为键继续保留 `lizardfolk_stalker`；`goblin` → `goblin_scavenger`、`skeleton` → `skeleton_warden`、`bear` → `mossback_bear`、`slime` → `mire_slime`。
   - 完整 49 行最低动作矩阵（含旧 30 族来源与 `species.json` 参考资产）见 [11 §3](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)，对应生产数据 [ActivityMatrix](../../src/ai/ecology/families/ActivityMatrix.js)（v1，49 族、970 条、127 种活动，按世界卡 ID 索引）。默认身体绑定表由 [FamilyBindings](../../src/core/creature_motion/FamilyBindings.js) 提供（8 原型 + 49 族）。
2. **新 19 族可达外观（`ExpansionLooks`）**：
   - [ExpansionLooks](../../src/ai/ecology/families/ExpansionLooks.js) 枚举 `pack_fauna_creature_families_expansion` 的 19 族（38 个 `cfam_*_base` / `cfam_*_elite`）精确 5 元组 `{ familyId, rank, specialty, form, regional }`（`null` 有意义），当前共 **460** 条可达 look（其中 378 条显式、`9` 条记录排除 18 个隐式 `null` 专精元组、共 **54** 条结构化 `gaps`）。严禁按 base × elite 求笛卡尔积或从装备名猜外观。
   - 关键族群边界：`bandit` T0/base 无 `base` 形（仅 `hooded_dagger`/`masked_axe`，使用 `tiers[tier].defaultForm`）；`boarfolk` veteran 须同时命中 `long_tusks` 与 `mud_bristle`；`snow_leopard` 对应 `common`/`stalker`/`chief`/`lord`（T0/T1/T3/T4，**T2 为 `null` 不可抽**，T4 仍需唯一批准）；`dragonkin` 禁凭角推定翼链；`fire_elemental` 与 `ice_elemental` 无 `sleep`；`griffin` 按 `quadruped`、`harpy` 按 `avian_winged`、`man_eating_plant` 按 `serpentine`、`ghost` 与两元素按 `floating_ethereal`；`fam_harpy_base` 无 `fly_flap`/`fly_glide` 时经 `alternatives` 退回 `idle`。
3. **启包前后计数与素材锁（AGENTS §1.1 / §1.4）**：
   - `pack_fauna_creature_families_expansion` 继续保持 `src/content/packs/manifest.json` 中 `enabled: false` 与 `expansionPackApproved: false`。宿主原始 `wp21ac_probe_summary.json` 38 行中 29 行有缺陷（9 行无测量缺陷）；分桶重叠含 6 件运动类型失配、10 件数组挂点 elite、20 件口腔、9 件绑定缝、6 件姿态或远档、3 件折翼、2 件超 36 draw call、4 件伪父骨/无颌咬击。Turn 22 新增 `serpentine` 与 `floating_ethereal` 独立骨架后，`cfam_ice_elemental_elite` 第五槽 `special` 已正常解析并产生运动，但 `v3-measure` 继续向下执行并暴露 `gap:torso`、`gap:shard_L`、`gap:shard_R`（此前被早期 `schema` 遮蔽）及既有口腔/姿态问题，仍不得启包。10 件 elite 须移除 `handle.sockets` 数组赋值，兼容诊断不豁免入库。素材仅按 AC2 落地接口重雕（先复测 1 件植株与 1 件浮核），宿主串行重走 38 件、460 组合 × 2 档（920 次）、真实挂装与释放；全部消缺、独立审批、旧 337 差集与世界协商均通过后再另开启包锁。启包后同基线复核目标：104 → 105 个启用包、2697 → 2735 项、34 → 72 个家族模型、337 → 375 个生物、`missingLooks = 0`（须分开冻结基线 337 与新增 38 真实 ID 集合，不得借 `family-backlog.mjs` 固定列表代计数）。
   - Turn 21 二审已解除生物专项核查、制作与返工前置锁（详见 [Turn 22 方案 §1.1–§1.2](../TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md)）：冻结 337 基线 `baseline_337_snapshot.json`（SHA-256 `8a6f5ff349ef9ac21b4b8d3dd8967e473a73d1d21d3c676f0367ee154ad743c1`）与 `creature_actions_inventory_337.json`（静态 319 通过/18 失败，0/337 经本次动态探针，不得将 319 静态通过写成姿态合格）；优先返工必备槽 2 件（`cfam_skeleton_crypt_warden`、`cfam_slime_mire_gel`）、克隆 3 件、反向口腔 13 件（26 处）与旧限位迁移 8 件（合计 26 个不同 `entryId`；另 81 个 `missing_motion_fit` 须逐件查运行期，不可相加当返工量）；新件采用本次最新数量 **35** 件独立宿主清单（不从 337 取差、不沿用历史 52、不推断少掉的 17 件）。**本规范不执行任何实际派发**。由宿主下发精确 `packId` + `entry.id` 清单（严禁自选 ID），云端会话在打包最终单一整合 ZIP 前完成离线多角度出图 + 云端识图 + 原地修复复验并写入本地 memory；**本地已取消 Hydrogen / Playwright 视觉看图**，仅执行确定性门禁与入库校验（`--assigned FILE --probe`）。

## Turn 24 族群智力分档与眼部/瞳孔生理标注

所有新制 **35** 件生物与后续存量增强批次必须同步满足 [11 §7](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 的两项硬标准：
1. **眼部语义分离**：眼球体素赋 `eye_cornea`（ID `30`），眼睑区域赋 `eyelid_skin`（ID `31`）；夜行/猫科/龙蜥类默认使用 `VerticalSlit` 竖瞳（夜间强扩张与微弱反光层），食草偶蹄类使用 `HorizontalRect` 横瞳，亡灵/史莱姆/构装体使用 `GlowingCore`，人类/营地智慧族使用 `Round` 圆瞳。
2. **智力分档对应涌现动作**：`High`/`Medium`（哥布林、狗头人、兽人、猪人、蜥蜴人、狼人、吸血鬼、树精灵、人形等）开放 `dance` 与 `tantrum`；`Low`（狼、熊、野猪、猫、狐、狮鹫等）开放 `tantrum` / `doze` / `sleep` / `flee_panic` 但禁止无理由 `dance`；`Instinct`（史莱姆、骷髅、僵尸、甲虫等）拒绝 `dance` 与 `tantrum` 并按 `resolve_activity_checked` 确定性回落。
