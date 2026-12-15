# 04 生物体型、连续解剖与关节验收 V3.2

先过 [五态和网格准入](04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md)，再按本页交解剖，按 [11](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md) 交动作。登记每只成体、幼体或幻想变体的量尺、栖地和运动方式。远近档共享同一绑定骨架。进入世界前同步 bounds、碰撞、骑乘、脚底和水线。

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

- **禁止椭圆体拼接造成串珠收腰。** 在同一格系沿 +Z 记录截面，包含 z、中心高、左右半径、上下半径。用 [axialProfile 与 sculptor](../../src/core/creature_motion/AnatomyLoft.js) 的分段三次插值，极值处切向归零。各骨按同一截面函数取样，在枢轴两侧多留 2–3 格重叠。每骨各轴 ≤256 格，父子须相连。改变轮廓靠局部截面和鳍根过渡，不能用独立圆球遮缝。
- [座头鲸](../../src/core/creature_motion/HumpbackExemplar.js) 用 0.035 m 格距，登记 colossal_megafauna。五节脊柱共用一条背腹线，头、颌分离，刻凹眼和腹褶，胸鳍前缘带波节，水平尾鳍中央留缺口。游动时俯仰波依次过五节和尾柄。沿轴长 14% 邻域找双侧峰，两个相隔的谷底均 ≤较低邻峰的 80% 时回查侧影。自然细尾柄只出现一次，不应修成圆柱。
- [飞龙](../../src/core/creature_motion/WyvernExemplar.js) 用 0.025 m 格距。禁止僵硬双折板翼。左右各按 shoulder → inner → wrist → tip 建父子链，例如 wing_L_shoulder 至 wing_L_tip，右侧换为 R。四段分别承重、抬升、折腕、泄力。各分片逐弦补面，相邻段共用铰线，肩关节后掠，肘腕沿弦折叠。翼膜在关节处弧高归零。旧 outer 挂点指向真实 wrist，不重复提交。大飞龙交四段，鸟类至少三段，昆虫薄翼另审。耳、颌、双节颈、四节棘尾、四肢 upper → lower → paw 单独驱动。
- 用 [示范入口](../../src/core/asset_runtime/NextGenExemplarBuilders.js) 的 buildColossalHumpbackWhaleExemplar 与 buildFourFoldWyvernExemplar 重放。开发服打开 [鲸](../../asset-viewer.html?asset=exemplar_humpback&craft=v3&scale=1&spin=0&panel=0) 或 [飞龙](../../asset-viewer.html?asset=exemplar_fourfold_wyvern&craft=v3&scale=1&spin=0&panel=0)。仅显式请求时加入预览，原 100 包保持独立。

## 验收

提交绑定、侧视、腹视、收翼、展翼、振翅上下止点和攻击三阶段。慢放检查后缘漏光、上臂穿胸、颈部裂口、尾尖反折和脚掌滑动。每只声明 motionProfile 和 availableActions，动作选自 [11 的完整清单](11_PARAMETRIC_CREATURE_MOTION_AND_BEHAVIOR.md)。执行 `node --test tests/asset-nextgen-runtime.test.js tests/voxel-v3.test.js`，再用自己的 ID 跑准入与双档扫描。大体型单体需要独立的同屏预算，不能把样板铺成群。
