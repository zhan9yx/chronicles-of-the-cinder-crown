# 19 超高楼、多翼建筑和大型院区制作与验收

[总控](../PRODUCTION_WORKFLOW.md) · [房壳](01_SKILL_BUILDINGS_AND_INTERIORS.md) · [模块与地标](08_MONUMENTAL_STRUCTURES_AND_LANDMARKS.md) · [一跨精雕](15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) · [交互](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) · [执行分工](../ASTRA_TURN15_WORKPACKAGES.md)

从一条玩家路线开始。带行李从街上走到十八楼，打开订下的房间，隔天从另一侧楼梯下楼，沿途能认出所在翼、楼层和门牌。换到宫城，队伍过南闸、登正殿，一名守卫从角楼沿墙头抵达门楼，关闸后两人仍能各自退回安全处。先画这几条线，再定哪一跨值得重复。

## 选路径和控制规模

- 单栋换户型、窗扇、楼梯，走 01、15 的 roomKit。一座能同进同退的桥或门廊，走 08 的 bays。反复堆叠楼层、多街口、跨翼通达、分段驻留或独立房间存档，任一需求触发本页。它们也适用于学舍、剧院、围城、阶地寺院、港仓群和跨谷水道。
- 城市规划者锁定少量站址、轴线、地势、天际线、主要入口和英雄建筑。建筑师画楼翼、核心筒、街巷、挑空、前后场分流及疏散。美术雕一跨、端部、转角、转接层、特殊入口与屋冠。运营者再分配房号、住户和服务。每一层有独立修改范围。给地标的首尾、转折和到达点单独预算。
- 重复应能说明用途。客房共用湿墙、承重线和门距，按街面或庭院改变进深内的隔断、床型与光线。套房跨两格时要组为更大的独立地块。围墙按整跨排，剩余长度用专门的收边段。每层递进可用退台、设备层、门廊、连桥、屋脊与轮廓变化。局部小变体从兼容集选，庆典门楼和主殿固定。用途需要的有序重复在复审表标出节距、接口和例外位置，按整组验节奏和功能分区。
- 单局部画布仍限 256 格/轴，保持原格距和成人尺度。更细的铰链、栏杆、浮雕可作为子模块。跨层空间要真实留洞。每个公共入口有内外两面、门楣受力、排水、灯具、行走磨耗与转身余量，近看遵守 15。塔楼正背、厅堂四角、屋面底部和连廊尽端各自收口。

## 本轮可运行的两张研究蓝图

![旅馆首层、客房层与宫城的同尺度规划图](../voxel_v3/complex_studies.svg)

在仓库根目录运行 `node scripts/engineering/render-complex-studies.mjs > docs/voxel_v3/complex_studies.svg` 可按布局重出此页。图中使用 survey 站址和种子 1，客房分布仅演示兼容变体抽取。

[压缩布局](../voxel_v3/complex_studies.json) 采用 X 宽、Y 高、Z 深，单位米。基线 `c1_civic_three_story_banquet_grand_tavern` 的近档实模 X/Z 外包络约 15.625 × 13.2032 m。旅馆样本长宽各约为它的 12.29 与 12.12 倍。这个比值只用于本次规模验证，其他建筑按用途选地。两址外包络各 30,720 m²，实际首层逻辑地块面积另计，不把院子计作客房面积。

| 样本 | 外包络 X/Y/Z | 模块 / 组 / 逻辑格 | 最底层地块 | 布局意图 |
|---|---|---|---|---|
| courtyard_hotel | 192 / 76 / 160 | 11 / 32 / 2,884 | 10,240 m² | 首层店铺、南大堂与北后勤，以上 17 层客房带，四角楼梯经独立梯厅接环廊，顶层另有 4 m 屋冠。每客房层有 76 个可选房跨 |
| palace_precinct | 192 / 32 / 160 | 11 / 27 / 628 | 8,576 m² | 四角塔与收顶、三层墙身、双闸及其上四层门楼、双列廊院、前阶、殿堂和上层正脊。露天庭地与北门到殿后的道路交场址设计 |

每张图有两个街口。逻辑格可以代表一段墙、楼梯或挑空边界，不能直接折算房间数、建筑面积或绘制次数。两张均为布局研究，未注册成资产。实际楼梯、侧门、支撑、外部路面和帧成本仍待原型验证。

~~~sh
npm run eng:complex
npm run eng:complex -- --file path/to/plans.json
npm run eng:complex -- --prototypes
npm run eng:complex -- --prototypes --build --plan courtyard_hotel --module lobby
node --test tests/turn15-contracts.test.js
~~~

## 模块地址和重复语义

[ComplexPlan](../../src/world/architecture/ComplexPlan.js) 当前读取纯 JSON。文件最外层为非空数组，计划 ID 唯一。下例可单独保存运行。量产时用完整蓝图。

~~~json
[{
  "version":1,"id":"gate_study","revision":1,
  "modules":[
    {"id":"gate","interfaceId":"entry","sizeM":[8,4,8]},
    {"id":"wall","interfaceId":"rampart","sizeM":[8,4,4]}
  ],
  "groups":[
    {"id":"south","atM":[0,0,0],"repeat":[1,1,1],"choices":["gate"],"turn":0},
    {"id":"east","atM":[8,0,2],"repeat":[4,1,1],"choices":["wall"],"turn":0}
  ],
  "streets":[{"group":"south","index":[0,0,0],"port":"street"}]
}]
~~~

1. ID 用小写字母开头的字母、数字、下划线，至多 64 字符。长度量到毫米，位置允许负值。组的 atM 是旋转后的最小角，边界左闭右开。repeat 是站址局部固定三轴上的正整数计数；turn=0/1/2/3 绕 +Y 转 0/90/180/270 度，旋转的是模块，奇数交换宽深。局部 +Z 指正面，正西朝向取 3。布置点为旋转后地块底面中心。空院、层间挑空、缺跨和错层用不同组留出。相邻可共边，不得重叠。
2. 同一 choices 内模块必须同原始尺寸、同 interfaceId。接口另交局部接边图，注明承重线、地面标高、洞口中心及外法线、通行宽高、门扇扫掠、窗台与管道边界。门厅必须能接真实楼梯，转角至少两条对应轴线。检验不同房型与各朝向的最坏组合；一张平面图不能证明门洞存在。只有单个选项的组固定。无障碍房、任务房和已入住客房用确切地址固定选择，数量配额由规划者预分配。
3. `readComplexPlan(raw)` 只建组表。`complexCell(plan,'east',[2,0,0],{siteId:'harbour',seed:7})` 只解析指定格。实例键为 JSON 数组编码的 [站址,计划,组,ix,iy,iz]。布局修订和种子参与选择，交换列表顺序不改变选择。pin 限兼容集。组名或编号体系改变须提交迁移表。显示房号另映射，换房型、切画质与反复入住要能找回同一处门锁和寄存格。
4. 工厂只交几何原型与旁单。绑定表另列 planId、revision、moduleId、源文件、内容摘要、三档原点与包络、interfaceId 对应接边图、动态节点、碰撞、门口与证据目录。地图与房间服务归主控。**布局文件仅接受示例字段**。通达、租约、地形和审批按下方接口交接。

## 从一跨走到整个街区

| 阶段 | 本次交付 | 下一阶段的条件 |
|---|---|---|
| 选址与灰模 | 总图、街口、剖面、天际线、保留道路和视廊，提供 XZ 外包络与实际地块面积 | 每个基础段沿内部、边缘、塔脚、院墙、坡折和水系采高程。列平台、挡墙、排水与台阶。缺采样留待验。禁止一整块水平裙板压平全址 |
| 首件 | 一跨到成品，交静态三档原型，活动件与碰撞独立。旅馆先试三种相邻房跨、环廊、梯厅、两层梯。宫城先试门洞、上层门楼、墙角和角塔 | 验近人视角、换光、相邻换件、上下与侧面接缝。室内复用 BuildingVisual 和 RoomKit，门窗可替换，家具按角色半径和净空预检，实际走完所有交互点 |
| 小区段 | 两层两翼或一处门楼转角，连接地面和全部活动机关 | 两档提交 WalkSurface、AccessSurvey 和 AttachmentSurvey 实测，角色胶囊从街口进出、跨楼梯与区域线、关门后撤。交双端争位、离区恢复与损坏差量 |
| 全布局 | 主控装配全部组。交每个用途目标的可达证明、全址俯视与分层剖视、近景、逆光、夜景、成本曲线和变更影响表 | 按站址、模块摘要、版本、接边方向与房型组合核签。缺模块、断路、漏层、穿墙、只在白盒中可走、错楼存档、重用旧照片或预算超额均留待修复 |

**连通判定。** 空间索引仅返回相邻面，点或边接触不产生门。门户两侧在同一世界坐标系中实测，校验对向、净宽净高、平台标高和跨格碰撞。房内路径、跨格路径、室外街道各自出有向边。逐目标验证去回，含服务口、上层塔室、最长走廊、最远房间和无障碍承诺。锁门后重算，装饰尖顶明确登记为实心封顶。独立楼梯和安全返回路径不能靠瞬移代替。静态接缝可复用相同内容与变换的证明，场址碰撞、动态门和最终路线逐处验证。

**按需加载。** 以楼翼、层段和可见单元为单位，按相机到最近包络面的距离分级。先保脚下、所处房、下一道门后、活动楼梯两端和安全退路。室外用视锥、遮挡与庭院连通裁剪，室内用门户可见集扩一圈预取。跨门先保新侧碰撞再撤旧侧，过载时保安全面并延迟开放。快速切区使旧请求失效，迟到结果立即释放。借用 [原型租约](../../src/core/asset_runtime/stream/PrototypeLease.js) 和 ZoneRequests，最后一个使用者才释放共享缓冲。只存地址、计划修订、固定选项和有变化的房间服务引用；库存、租住权和任务状态分别引用原账本，主机裁决，读档先验证整组再替换。

**合批与成本。** 现有 [assembleMonument](../../src/core/asset_runtime/MonumentalModularAssembler.js) 一次生成三个外壳档，单入口室内工厂只适用于一个局部段。传入单格 position/yaw，或将**站址轴**步进逆转到 bays 的**本地轴**，避免转两次。按空间段、原型摘要、材质、LOD 和阴影条件合批，保留 instanceId 回查。门、窗扇、布、水、灯与可破坏件单列。大面积镜面与透明窗另看过绘。底层重复网格共享，远处换整翼或整座剪影代理，保留可见的大洞、屋脊与塔间天际线。

- 复用 [距离策略](../../src/core/asset_runtime/AssetCadence.js) 的 35 / 95 / 240 m 和内室 8 m 进入、13 m 退出滞回，以上为起调值。超远地标如需持续可见，另审地平线代理。门内可见区域和已占用区优先。近档保留人眼尺度细节，中档合并楼板、窗列和屋瓦，远档按翼烘焙遮蔽和轮廓，剔除内部陈设。画廊 LOD1 不等于世界远景。
- 以 [现有预算](../../src/core/asset_runtime/DesktopRenderBudgetManager.js) 为整帧上限。balanced 为 90 万顶点、45 万三角、88 颜色批、36 阴影批、32 骨架、160 MiB 缓冲。每次先扣除街道、植被、角色与特效。例，2,884 格各绘 1,000 顶点已达 288.4 万，实例化也超额。按可见实例累乘顶点与三角，分组和透明双遍另计，底层数组按引用去重；不可见常驻档、实例矩阵、纹理与阴影贴图另报驻留。实测 low 和 balanced，记录硬件、分辨率、峰值、CPU/GPU 帧时 p50/p95、进门尖峰和反复卸载后的驻留差。目标 60 fps 档按 16.7 ms 检查整帧 p95，未测硬件不许承诺。
- `eng:complex` 验结构、尺寸、重复、重叠、入口索引、地址首尾和占地。输出 geometry、routes、frameCost 为 unverified。正式放行另走以下流程。

## 三档体素规范与三层状态分离（Turn 22 A8）

所有 CX 原型必须严格区分**元数据清单匹配**、**模块三档实建**与**现场准入**三层状态，禁止用前一层通过冒充后一层放行：

| 层次与命令 | 实际行为 | 退出码与准入边界 |
|---|---|---|
| 结构检查 `eng:complex` | 仅校验 `ComplexPlan` JSON 结构、尺寸、重复、重叠与街口索引，零导入原型、零构建 | 合法 JSON 返回 0；`geometry`/`routes`/`frameCost` 均为 `unverified` |
| 元数据清单 `eng:complex -- --prototypes` | 惰性加载描述符，核对 `(planId, revision, moduleId)`、`interfaceId`、`sizeM`、门户声明与重名/孤立项，**零 `build()` 调用**（`builtCount: 0`）。支持精确 `--plan ID` 与 `--plan ID --module ID` 过滤 | 元数据匹配不等于实建或准入；非法/错选/空选过滤返回非零；追加 `--strict` 时因未实建与未审查返回非零 |
| 模块实建探针 `eng:complex -- --prototypes --build` | 显式调用 `PrototypeLibrary.buildModule` 逐档（LOD0/1/2）实建并输出尺寸、单模块观测预算、材质通道、连通与门户、实际失败项与释放结果；计划/全量范围另调用 `PrototypeLibrary.measureAddress` 复核代表性对向门户接缝。单模块过滤 `--plan ID --module ID` 仅判选中模块三档，未跑的 `wholeSite` 与 `independentReview` 另列 `unverified` | 过滤须精确（`--module` 必须搭配 `--plan`，禁止重复参数、空值、通配符或文件名）。选定范围内任何实测项为 `failed` 或 `unverified`、或资源释放不全均返回非零；追加 `--strict` 时额外要求 `admission.ok === true`。运行结束必须释放全部缓存、临时句柄与自有 `BufferGeometry`（`builtCountAfter: 0`） |
| 现场准入 `eng:complex-review -- --strict` 与 `ComplexWorld` | 核验同版实测地形、全址往返、低档与均衡档整帧成本、视图截图及独立复审者签名的 `review` 记录 | `worldPorts.complexes` 默认保持为空；缺少整址证据、空间扫掠或独立审查时不得挂载或签入正式生成池 |

### 三档体素与 `inspectGrid` 硬性约束

1. **保留内核与胶囊上限**：`VoxelCraftGrid` 的 `0.25 m` 构造上限与 `KinematicCapsule` 的 `maxStepUp = 0.30 m`（半径 `0.30 m`、净高 `1.75 m`）保持不变。禁止事后覆写 `g.voxelSizeMeters`，禁止只改常数、远档复用近档网格，或将 `0.4 m` 当作可走碰撞。
2. **统一三档分辨率与整除**：LOD0 `0.10 m`、LOD1 `0.20 m`、LOD2 `0.25 m`，必须按模块 `sizeM` 精确整除。`8 × 4 × 8 m` 模块三档为 `80×40×80`、`40×20×40`、`32×16×32`；`8 × 4 × 4 m` 模块（如 `cx_palace_precinct_wall`）三档为 `80×40×40`、`40×20×20`、`32×16×16`。
3. **单一 `root` 网格回调**：每档在最终雕刻完成、构网之前，精确调用一次 `options.inspectGrid(g, 'root')`。省略回调、重复回调、使用非 `'root'` 标签（如 `lod0`）、回调后再修改 `g`，或构网统计与回调网格体素尺寸/实体体素数不一致，均视为实建拒收。
4. **通道、门洞与跨档语义**：每档必须保持单一 `BatchPlan` 材质通道且三档一致；未跨出单元顶面的水平门洞必须实际敞开并具备符合 `maxStepUp` 的站立点（垂直封顶如尖顶/屋冠及跨出顶面的上层门洞另行按邻接格验证）；三档之间的 `walkable`、门洞开闭、站立点与门户连通对语义须一致。
5. **串行全量归宿主**：单模块改造席位仅使用 `--plan ID --module ID` 抽验自身模块及小样接缝；全部 22 件（66 档）与两套总图的真实邻接实建由宿主串行执行。

## 交付、复核和接入

1. 对照 [证据测试](../../tests/complex-evidence.test.js) 准备 surveys.json、journeys.json、costs.json、current.json、receipts.json 和可选 previous.json。源文件与实拍 PNG 使用证据目录内的相对路径。单计划直接用 DIR，多计划各放在 DIR/计划ID。首轮用 `npm run eng:complex-review -- --plan FILE --evidence DIR --json` 核实缺项和 reviewDigest，独立复审者回看同版全程录像、签署对应摘要后追加 `--strict` 重验。图像跨计划复用、错版、少档或缺整帧成本都要重交。
2. 仅从严格通过的 `items[].review` 取部署记录。可信会话用 [ComplexWorld](../../src/app/ComplexWorld.js) 装配 worldPorts.complexes。每项给 spec、siteId、transform、sample、protectedAreas、review、measure、interest 以及场景与资源服务。library 是模块 ID 到近中远三档的 Map，同模块各档 digest 均指向签收的同一源文件。试建时选取覆盖全部候选模块的布置，每种候选房型都要有真实测量。planDigest 绑定规范化后的总图，即使沿用旧版本号，改动位置也会拒收。更改模块或总图要重新审签、换代，存档只提供变化的门牌、选项与服务 ID。
3. measure(site) 返回实格 interiors、cells、portals、targets 及关闭状态。室内通路、街口与两侧接缝共同证明往返。interest(site,position) 返回局部 box、世界 focus、visible、occupied、pinned 和整数 revision，变更时更新 revision，隐藏时给 null。按段申请 caps，原型共享静态缓冲，acquire 为室内与动态件返回 root、release。otherRoots 提供其余场景成本。按 [跨门回归](../../tests/turn16-complex-runtime.test.js) 检查预算不足、延迟、失败、换房、撤销与读档。旧安全面保留到新面通过，onTransition 成功后才开放通行。

## 试制派工

主控先批准总图与接边图。试制代号 CX，和 LA02/03 分目录分锁。以下均为新模块代号，未登记为资产 ID。只在具备正式入口或主控批准的新建清单后派发。每席只雕一个复杂模块。每波可拆入不同会话，空位续派其它无冲突件，按总控三波衔接。

| 波次 | 独立席位，各自交一套三档原型和接口证据 |
|---|---|
| CX01 旅馆核心 | stair、landing、turn、gallery、twin、suite、accessible、lobby、service、shop、crown |
| CX02 宫城核心 | corner、spire、wall、gate、gatehouse、arcade、court、stair、hall、sanctum、roof |
| CX03 组合复审 | 分派两层住宿、转角闸塔、闭环墙道、庭院到上殿四组只读试走与证据。缺陷回原模块席，主控持总图与正式入口写锁 |

交付路径按 `cx/<planId>/<moduleId>/` 隔离，含模块源码、绑定旁单与 captures。不同计划的 stair 分开署名，验证接口与形制确实兼容后才共享同一原型。每波 ZIP 附文件清单、总字节与 SHA-256。原型未验可继续独立首件，批量复制和世界放行等小区段通过。主控只重验受影响的原型、相邻接边与所有受影响的完整路径，版本或地址迁移须跑整址恢复。
