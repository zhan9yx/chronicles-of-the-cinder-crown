# Turn 15 展馆第二批复审与世界接入决策

复核基线 `be8a991`。对照[原始导出](review_annotations/batch_20261216_02.json)、[原话、原机位及入口行号](review_annotations/batch_20261216_02_indexed.md)、[派发簿](../src/dev/showcase/dispatchedAnnotations.json)和[复验清单](review_annotations/batch_20261216_02_review.json)。下表序号沿用原件。原批注、等级和标签不改。展馆已记为已提交处理，保留回看；主控只在版本变更时重核。没有现场证据的状态一律保留为待验。

## 先决定返工对象

16 件中 5 件以局部雕刻为主（1、4、6、9、10），4 件要资产和引擎联调（2、11、13、14），3 件先修公共动作再评估骨架（7、8、12），3 件保留外观补绑定（5、15、16）。3 号为 GOOD 美术对照，不能计入返工。**P0 只冻结相应用途**，浣熊的落足、棕熊的战斗和骑姿、鞍马的步态和取食须先验。保留展出与诊断入口。骑姿要另过许可，普通野熊沿用不可骑。

下表路径相对 `src/content/packs/`，M1/M2 代表同目录的 `mastercraftPart1.js` / `mastercraftPart2.js`。完整 packId、文件名和行号在清单的 sourceRefs。下表另给具体雕刻位置，行号仅适用于复核基线。字母对应 [WP-15 工单](ASTRA_TURN15_WORKPACKAGES.md) 的引擎支持，云端仅持新模块写锁。

| 原序 / 级别 / 资产 | 代码证据与判断 | 工厂动作与放行证据 |
|---|---|---|
| 1 P1 `c6_mnt_short_leg_hound` | pets/wow_mounts_caravans_companions/M1:1508,1539，橄榄色双袋与皮带直接写在躯干，mountCaravanCatalog.js:444 只给拍头点。方块是行囊，未设乘位 | F/G。贴胸廓塑袋底、翻盖、拉带和扣。能卸的包交独立物件，空身和负载下绕看，跑时不浮。保留拍头 |
| 2 P1 `cfam_slime_mire_gel` | fauna/creature_families_core/fam_slime_gel.js:32,672,759，悬浮原型叠加自定义脉冲与内核升沉。材质还有以基底为枢轴的压缩 | E/J。落地型交底圈和内核，分离悬浮型。平地与坡地逐帧验待机、弹跳、移动，核不出膜，复核着地瞬间 |
| 3 GOOD `cfam_boar_bramble_wild` | fauna/creature_families_core/fam_boar_wild.js:411–453，轴向轮廓、套芯、独立蹄。原话为空，标记在奔跑 | B/J。保留现有轮廓与发力参照。新驱动前后以原机位等尺同屏，足底另验 |
| 4 P1 `c10_amb_broadleaf_wild_boar` | fauna/ambient_wildlife_and_critters/M1:250,370,398，双椭球加脊线，局部放样不足以消解侧向收腰 | F。保留头、鬃、四肢，重放样盆骨到肩背，侧背逆光对比 3 号，弯身时复查截面和关节 |
| 5 P1 `c6_feast_honey_glazed_boar_ribs` | culinary_tableware/camp_feasts_and_tavern_dishes/M1:1358，外观有餐板，无此菜到消费事务的绑定 | H。按实际销售单元拆餐板与份额，核对来源，两人争末份、满包与重放，效果仅一次 |
| 6 P1 `c6_mhe_obsidian_boar` | monsters/mh_monster_ecology_parts/M2:1168–1171,1662，共用点眼后再加头饰，亮点容易混入矿物反光 | F。调整眉弓、眼睑、眼球方向和明暗分离。正侧及逆光同尺看眼和石质高光 |
| 7 P1 `c2_fauna_bramble_wild_boar` | fauna/M1:2234–2239，蹄随下腿，支撑相无固定点。批注视角是特技，文字说静息 | A/B/J。先保留现有跑姿，验 idle、run 和真实第五槽 graze。两节链残差过大才拆蹄 |
| 8 P0 `c8_rnch_banded_wash_raccoon` | fauna/ranch_livestock_pets_and_coops/M2:1032,2224，有独立掌，走旧五态。肩胯呼吸带动支撑链 | A/J。逐掌验倾斜面、平地静息和呼吸；固定受力点，胸背仍有呼吸。先用原几何 |
| 9 P1 `c6_mhe_part_mossback_bear` | monsters/mh_monster_ecology_parts/M1:66,164,839–848。保留最大连通体仍可能只剩一格相接。近档切面中心 (44,19,24) 半径 9 格圆内，z=24..28 实格 253、1、67、127、161 | F。去托架，切面沿肌束延入掌根，连续多截面测厚与贴合，后、底、侧逆光近看。不能凭连通体数签收 |
| 10 P1 `c6_mhe_shadow_strigibear` | monsters/mh_monster_ecology_parts/M2:1168–1171,1452–1495，脸盘后画有遮目风险。暗羽、腹毛有分色，实际照明下层次仍可能消失 | F。脸盘完成后再验瞳孔露出。肩羽、覆羽、腹毛、爪做组织和粗糙度区分，换光与缩远复查 |
| 11 P0 `c2_fauna_mountain_brown_bear` | fauna/M1:2483,2506–2538,2572，后躯与隆肩靠球体，掌爪并在下腿。通用扫爪缺移重起身，相同动作键不等于已有该物种攻击 | A/B/D/F/G/J。修肩髋过渡、眼、独立腕掌和掌垫朝向。跑、长啸、左右起身下挥再回撑。普通熊拒骑，许可变体才交鞍位并验上下骑 |
| 12 P1 `c2_fauna_northern_grey_wolf` | fauna/M1:2355，内嵌足，快跑仍以对角正弦驱腿。摆幅不表达收身、展身与腾空的先后 | A/B/J。先换犬科步序，移动中侧拍慢行到疾驰再停，足迹与世界位移同步，残差决定是否拆掌 |
| 13 P1 `cfam_skeleton_crypt_warden` | fauna/creature_families_core/fam_skeleton_base.js:27，内核按侧分相，同侧手脚同向。现有键无独立蹲、坐、躺过渡 | C/J。提供座骨、足与背部参照，空手反摆、持物分开，三姿各测进入、保持、退出和打断。由座床服务给目标 |
| 14 P0 `c6_mnt_dapple_saddle_horse` | pets/wow_mounts_caravans_companions/M1:122,195,242–261,271–317，旧驱动缺马科步序与口鼻目标。mountCaravanCatalog.js:52 鞍位 y=0.8923 m，需对实雕核准 | A/B/D/G/J。四拍慢步、领肢疾驰、鼻口够草，鞍随脊柱，两档载人转弯与安全下马。画廊统一显示真实动作名 |
| 15 P1 `c7_cloth_cape_crimson_velvet` | wardrobe/route_c_soft_cloth_parts/M1:415,2112。两处 softClothZones 提示，wearable 实建返回 0 个 clothPanels | I。保留领扣与绒纹，分离软摆与支架，钉边映射 cape.root。奔跑、急转、逆风、换装和远近切换无重影 |
| 16 P1 `c6_feast_smoked_salmon_platter` | culinary_tableware/camp_feasts_and_tavern_dishes/M1:1707，拼盘外观无消费绑定 | H。独立空盘、余量外观、末份归还，离区重进仍为相同份额。并验读档、重连和拒绝回滚 |

## 动作诊断可复现

运行 `npm run --silent eng:pose-sample`。从正式清单加载每个 pack 与唯一 entry，实建 16 件 × LOD0/1。12 个骨架按原句柄 idle、run、实际第五槽各 4 秒 × 30 Hz，共 8,640 个姿态。按层级累乘骨矩阵，逐顶点求模型局部最低 y、头颌最低点、末端高差、局部上轴和同侧摆角差。[探针](../scripts/engineering/inspect-pose-contact.mjs) 只量 CPU 网格，米制 y=0 为模型参考面。未计游戏地形、画廊摆台偏置或 GPU 变形。区间为每帧全身最低点的最小值和最大值，不能倒推每只脚，也不能把正常腾空算成悬空缺陷。

| 探针 | 可重放的观察 | 下一层证据 |
|---|---|---|
| 凝胶 | 近档 idle 最低 −0.10331 m，pulse 最低 −0.21367 m，另一档 pulse −0.21606 m | 逐项关闭旧升沉，量最终着色后包络对地平面距离 |
| 浣熊、灌木野猪、GOOD 野猪 | 近档 idle 依次为 [−0.00488, 0.00103]、[−0.01376, 0.00852]、[−0.01464, 0.00790] m | 按爪或蹄标定承重期，量每足间隙和切向滑移。不能将浣熊说成全程高悬数厘米 |
| 熊、狼 | 近档 run 为 [−0.06594, −0.01542]、[−0.03353, 0.02912] m。熊的下腿上轴点积最小 0.81592 | 下腿轴未翻转，真实掌面方向仍缺测，需掌垫锚与慢放。狼要看落足顺序 |
| 骷髅 | 近档 run 同侧左上臂与大腿俯仰差峰值 0 rad | 直接证明同相，另测持物与换向 |
| 鞍马 | graze 头颌最低点分别 0.90984、0.89703 m | 连头颌都明显高出草面，应测口鼻到可食区域距离，超限返回不可达 |

### 为什么原验收会漏

- [骨架内核](../src/core/VoxelV3RigKernel.js) 旧五态会抬主躯干，[DNA 驱动](../src/core/creature_motion/CreatureMotionDriver.js) 又能叠加呼吸和侧移，旧件、DNA 和场景克隆经过的路径不同。[动作层](../src/core/creature_motion/CreatureActions.js) 识别末端名称也不一致。关节约束保证限角与套芯，未规定哪只脚此刻受力。新增 [motionFit](../src/core/creature_motion/MotionFit.js) 给支撑点与口鼻、鞍位统一量尺。它已随句柄和克隆传递，求解仍在 A–E。按相位求解、限幅、复测，不用整模逐帧贴地修饰数据。
- [展馆](../src/dev/assetViewerApp.js) 基线 2239、2689、2727 行按绑定底面摆台，第五槽固定显示特技且只排除前四键。合流时保留兼容键和暂停位置，以真实 clip 去重并显示名称。家族覆盖、四分点静照、连通性、颜色数各有用处，都不能证明动作、承托和眼神。F/J 量结构与运动，作者看全程，另一人看原机位和反面。
- [凝胶通道](../src/core/asset_runtime/SpecialMaterialChannels.js) 的压缩应与弹跳共享同一着地时钟。用 [WearableMounts](../src/avatar/WearableMounts.js) 现有求解器接软区。骑乘分视觉鞍位、[信任](../src/ai/ecology/families/AnimalBonds.js)与主机占用，现有信任路径只许可马。餐食复用 [DiningSessionCoordinator](../src/extensions/life/DiningSessionCoordinator.js) 和既有消费服务。三类权限都不从外观猜测。见 Skills 11、12、13、16。
- `eng:atoms` 当前扫到 104 包、2,697 件、337 件生物、226 个运动声明，30 族 34 个模型缺失外观为 0。原子宿主和物件声明均为 0，既有交互系统仍存在。扩查 30 族、共用眼和肢体模板、该宴席包 32 件与软布包 32 件。先按原型 × 旧驱动/DNA × 骨架 × 尺度取边界样本，再查全部共享失败路径。扩查名单不计入实锤返工。

## 去重、签收与工期

[H2](voxel_v3/H2_NONBUILDING_REWORK_QUEUE.json) 命中 9 件。按原序，4→RIG_WEAR-35、6→60、7→23、8→28、9→58、10→59、11→23、12→23、15→04。其余 1、2、3、5、13、14、16 由本批补充。H2 和 H1、POST_W13 继续只读。主控以 packId + targetId 去重，将新的证据要求并到原工单，保留每条批注的独立签收。共用模板由主控合流一次，工厂每席一件只交新模块，避开 LA02/03。

1. 立即可做 1、4、6、9、10 的局部几何与 3 的基准留样。8、11、14 先和引擎席标定，2、13 随后联调，7、12 复用标定成果。5、15、16 先交空盘、分份和分区，再接事务与穿戴。每轮按 [工作流](PRODUCTION_WORKFLOW.md) 补足无冲突工作，不以等引擎为由批量重雕。
2. `npm run eng:review` 核对两批档案，`-- --batch docs/review_annotations/batch_20261216_02` 仅看本批。严格证据目录见总控。每个 requiredChecks 都要对应具体测量并覆盖 seats，按 requiredSequences 的真实动作分别交同场双档时间序列。serve、turn 为交互或运动场景，蹲坐卧为待接姿态，不能拿静帧冒充。手工复核剪影、视线与承重感，再签名。
3. 以上完成的是收件与诊断。主控在引擎合流、独立作者交付及实际设备复拍后逐用途放行。审批项不会因工作包单测通过自动关闭。

## 建筑边界

单栋与普通地标继续用 01、08、15。多街口、跨层重复、跨分区通行或独立房号的项目走 [19](voxel_v3_skills/19_COMPLEX_BUILDINGS_AND_PRECINCTS.md)。两份规模研究已可执行，模型、门路和帧耗仍待验证。阁楼失败与超大规模有关的教训是要让候选摆位、交互注册和终验用同一个站位。6 × 2 m 的 tower 在 rain 下曾因家具点 (−1.5625, 2.5, 3.9375) 对应格 (19,22,79) 被拒。二维旧半径 0.23 m 且可借邻格，终验半径 0.30 m、高 1.75 m。新增三维预检会尝试其他摆法、过滤净空不足的副点，保留最终街面往返校验。W13 桌子改变了选择池，家具本身不据此判坏。

在[自由港实模回归](../tests/terrain-blending.test.js)中，旧房壳的门心可能标在墙外面，八角大厅的家具内框也不包含实际梯口。现在只沿门法向、在门框厚度和一格精度内找室内入口。同层单室可取实测边界和障碍寻路，摆位仍限内框。房间专名保留，布置按房间与建筑用途判定。种子 `tide-2026` 实建 31 栋，统计 34 个房层记录、279 件陈设，阻塞清单为空。这个结果只覆盖本次场景，不能当作两份新蓝图的通达证明。

另在[三件既有展架](../tests/payload-evidence.test.js)上核实，作者声明的 supportRects 可能恰好是空位，架上其他位置仍有固定陈列。扫描器同时查声明空面与整架推断层板，保留两种证据来源。该信号供人工复核，不自动拆件，也不计入本批 16 条。
