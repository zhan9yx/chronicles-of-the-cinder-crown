# 15 大建筑首交验收

适用有完整墙带的庄园、商会、旅馆、工坊、合院和地标分翼。排期分级为 medium_building 或 major_landmark、四向投影合计达到 120 m²、两层带院、主道路标或带独立生产设施，命中一项就单独估工。投影是四个方向看得见的墙带总和，不能当占地面积。旧房返修也按这个标准交。

**一人一次只做一栋或一个可独立验收的翼。** 先做一跨到最终品质，按人眼高度走近，再展开整栋。把时间用在用途、几何和试走上。增加全楼分辨率、每格随机变色、复制十套同壳只会增加成本。若轴向超过 256 格，按 [08](08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md) 分跨，不放大格距。开工前核对 [01](01_SKILL_BUILDINGS_AND_INTERIORS.md) 净宽、踏步、入口、基础与房壳。

## 从远到近做四次判断

1. 缩到街口距离，遮住名字和颜色。行人从剪影能否认出正门、主楼与服务侧？至少有一处平面退进在首层兑现，一处屋面转折有下部受力点。屋脊、封山、烟道、雨沟彼此接通。不能仅靠两扇老虎窗命名建筑。
2. 绕楼一周。逐跨安排墙脚、洞口、窗台、侧壁、过梁和檐托。石材有压顶、错缝和滴水边，木构有端头、节点和斜撑。后场要有可解释的通风、送货、检修或排水用途。保留能衬托重点的素面，禁止均匀撒钉、切槽刷分或把填满的格子叫拱门。
3. 站在 1.65 m 高处辨认使用者。给每个公共入口一个可操作设施和一种使用痕迹，如货台轮辙、磨损门槛、水渍分界。庭院须有边缘、小景、通路和排水去向。检查喷泉到池底的高差和四角视线，树池、座凳及廊柱不能封路。静态壳只保留固定构件，桌柜由室内系统布置。
4. 换夜景、切两层、走门梯、看侧后、切 LOD1。灯窗后方要真有洞，水面别穿池沿，挂旗固定边要连着横杆，运动件扫完一周。核对坡脚、阴影与剖面，远景仍应读得出入口、屋脊、主要开洞和用途。看一遍同包相邻两栋，遮名后仍像同一底模就重做体块。

## 可执行的一跨

看 [泉廊样板](../../src/dev/ArcadeStudy.js) 或打开 `asset-viewer.html?asset=exemplar_arcade&craft=v3&spin=0`。这是构件剖样，三跨间距 52 格，四根柱共用同一个拱脚标高。窗与织物各一批，池面和水柱分批。请从 [局部坐标工具](../../src/core/ArchitecturalRelief.js) 复用做法，勿复制整段建筑。

~~~js
const wall = wallFrame(g,'front',71)
steppedPier(wall,{center:18,base:4,spring:43,half:4,stone,trim})
steppedPier(wall,{center:70,base:4,spring:43,half:4,stone,trim})
archRing(wall,{center:44,spring:43,radius:21,thickness:5,depth:6,stone,joint:0x765a48,key:trim})
~~~

`front/rear` 沿 X，`right/left` 沿 Z，V 为绝对格高，局部深度正向朝室外。先切穿原墙，拱环只负责砌体。挂点以建成后的局部米记录，禁止假设画布中心就是实际占用中心。返回 `interiorMeta.plan` 或 `facadePlan`，其中 `a,b` 为墙带左右格界，`c,d` 为前后范围，两端都计入，`grade` 含地坪，`plate` 不含檐上。调用 `ctx.inspectGrid?.(g,'root')` 提交完整实网格。不得缩小测量范围。

## 看懂检测结果

[四面测量](../../src/core/FacadeSurvey.js) 从外向内取第一实体。约 0.15 m 邻距内出现空洞或至少 0.10 m 深差，才计入起伏率。RGB 通道差 24 另记色差。低起伏方区即使换成棋盘色也不缩小。报告给出最大方区边长和起点格，前后读 X/Y，左右读 Z/Y。投影可能看到外廊、树或落水管，不能推断遮挡后的内院质量。

- 单面可见 ≥12 m²，若最大方区 ≥2.5 m，或起伏率低于 19% 且显著色差覆盖低于 12%，该面须复核。全库扫描对 ≥120 m² 的建筑报 `sparse_facade_relief`。至少两面各有 ≥3 m 方区且起伏率均低于 8% 才列 P1，其余提示 P2。无墙带的桥、露天遗址、设备不计入通过名单，走专项结构检验。
- **生产严检** 对每个送审的封闭建筑要求四面可测且没有待复核面，LOD1 非空且比近景轻。保留 [00](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 两档和代理预算。静态画廊限 400,000 顶点、6 批，附加实例最多四批，合计顶点仍在同一上限内。记录实例增量及均衡档整街实测。若刻意保留大块素墙，提交截面与参照让主控裁定，不得自行改线或填假数据。
- **旧债监控** `npm run eng:architecture` 只对 [W01 十栋快照](../voxel_v3/architecture_w01.json) 查退步，BASELINE 不能放行。禁止拿重写的快照冲抵缺陷。任一原通道数量减少、总投影缩减超过 20%、新增弱面或弱面明显恶化都拦截。投影不能识别克隆体、建筑风格、功能与可走性，仍要复审。

## 首交包

先跑 `npm run eng:v3-admission -- --entry ID --strict-v3`、`npm run eng:v3-scan -- --entry ID --json` 和 `npm run eng:architecture -- --entry ID --json`。通过后，从画廊正面、左侧、背面、右侧等尺正交按钮取图，补沿街平视、剖切、夜间、同机位远档。有水景再交近看图。日间用中性光，标注比例，关闭转台。审稿人独立走一次屋内外，复核背街与采光，附整街帧时、显卡与分辨率。

在交付目录 `captures/ID/` 放 `front.png left.png rear.png right.png street.png cutaway.png night.png lod1.png`，有水再加 `water.png`。每张至少 1280×720。另放 `review.json`，含 `id`、末次报告的 `digest`、`author`、另一人的 `reviewer`、布尔 `approved`，以及四条至少八字的实测说明 `silhouette`、`function`、`route`、`cost`。不得虚填。运行 `npm run eng:architecture -- --entry ID --review captures`。门禁核对报告摘要、收件字段、PNG 尺寸、块校验与重复图像数据，不能识别截图内容或证明作者身份。构件、光照或画面变化后重新取图，几何统计相同也要复审。

## 二次审批附页

对照[批注与同类扩查](../TURN13_WORLD_REVIEW.md)，保留原 review.json 及八个机位。另附实际楼层与功能目标清单、入口往返轨迹、转向梯首阻格、塔脚及屋饰接触截面。多布局另交一次更换后的实建壳与缓存键。带有水、火、烟或机械的建筑需同机位连续帧、关闭态、阻挡和读档复测。[BuildingVisual](../../src/world/architecture/BuildingVisual.js) 先从 `entry.roomKit` 解析选件，建造器消费 `ctx.layout`，再回传 `interiorMeta.variantKey`。在 `architecture` 交 entrances、targets 和 attachments。验证同址重载稳定、换槽确实改变近档壳、两档均能到达、贴合采样跨独立体素。室内摆放后重走到每个有效交互口。按资产、生成器与布局版本签收。缺口先留待验，审批人沿真实碰撞体复走。不得用立面起伏分数推断室内通达。

## 重复建筑的验收单位

[19](19_COMPLEX_BUILDINGS_AND_PRECINCTS.md) 的封闭分翼仍按本页验收。另验端头、转角、首层、层间转接与收顶。批准重复的客房开间、拱廊和城墙按样段验证精雕，整组看节距、收边、用途辨识和跨区通达。标明重复范围及有意变化。单跨截图不能签收整栋，整栋缩略图也不能签收一跨。
