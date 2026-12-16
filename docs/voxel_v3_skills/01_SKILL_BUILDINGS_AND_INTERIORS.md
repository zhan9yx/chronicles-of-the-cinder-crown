# 建筑与室内结构制作与验收

大型封闭建筑先按 [15 大建筑首交验收](15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 做一跨，再展开四面。单件严检与画面复审同时通过才收件。

`buildings_and_architecture` 以 1.75 m 人像为尺。格距上限 0.0625，巨型 complex 0.08 m。实际 X×Y×Z 至少 120×90×96 格。可见基色 ≥24 种，LOD0 ≤400,000 顶点、≤6 次绘制。住宅净宽深 ≥7.5×6 m，大厅、商铺、旅店 ≥10×8 m。每层净高 ≥2.6 m，门 ≥1.25×2.25 m。

以 `src/core/VoxelV3Architecture.js` 的 buildHouse 为入口。三种样式分别做下垂双坡与歪柱、转角塔与压蜜工坊、石扶壁与壁炉。新房必须重新布置体量、动线和功能。不要仅改 style 色号。

1. 用墙体内缘量净宽深。以地面格界 grade=4 为 y=0，楼面在第 52 格界，门洞净 27×38 格。楼上开孔对准阶梯，踏步宽 ≥0.9 m，起级 ≤0.21 m，踏深 ≥0.24 m，至少 12 级，逐级留 2 m 净空。两层实铺面积都要达到内缘的 76%。
2. 用 ashlar 做凸砌勒脚，plaster 补墙，timber 做斜撑和挑梁。windowBay 先切透五格墙，再向内放玻璃、窗棂，向外加窗台和百叶。lockRoof 在同一网格填满 plate 至每个檐口采样，不允许靠烟囱掩盖整条空气缝。
3. 保留 interiorMeta 的 floors、rooms、stairwell、furnitureZones、doorClearanceMeters、doorBaseY、storyHeightsMeters 和 plan。入口目标 0 m，超过 0.6 m 或被挡拒收。门廊下沉结构不能抬高屋体。分层检查灶体、楼板底和上层家具。

图 1 的裸基础、图 2 的贴盒塔和图 3 的脱檐都拒收。同包三轴差均 ≤3.5% 且顶点差 <4% 判重。

## 生产接法

路径相对 `src/content/packs/`，共享内核相对仓库根。用 [核心规范](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 的 API。在现有工厂中仅替换命中 ID 的描述符。下面的尺寸属于样板，其他 ID 要重新量取。

```js
return houseEntry(entry, 'apiary', [231, 175, 150])
```

## 验证

```sh
node scripts/engineering/check-voxel-v3-admission.mjs --entry c1_rural_shanty_thatch_lean_to_hovel --strict-v3
node scripts/engineering/check-voxel-v3-admission.mjs --entry c1_rural_emeraldbough_apiary_curved_lodge --strict-v3
node scripts/engineering/check-voxel-v3-admission.mjs --entry c1_lab_monster_chef_ironpot_safehouse --strict-v3
npm run eng:packs
```

- `c1_rural_shanty_thatch_lean_to_hovel` 实测 10.1875×9.875×8.6875 m，163×158×139 格。
- `c1_rural_emeraldbough_apiary_curved_lodge` 实测 14.4375×10.9375×9.375 m，231×175×150 格。
- `c1_lab_monster_chef_ironpot_safehouse` 实测 12×9.875×10.125 m，192×158×162 格。

## 前两波复核后的制作要求

以下属于送审证据，保持原有格距、顶点数、绘制次数、楼板覆盖率与门洞门槛。旧包仍用原入口。每波执行 `node scripts/engineering/audit-v3-wave-quality.mjs --json` 可复核首两波的对照组。脚本仅扫描排期前两波，后续波仍需对本波逐件做既有 admission 和实机复核。

1. **先看剪影**。提交前、侧、俯三张无色正交图和一张同街区远景。俯视占比超过 90% 且较窄立面仍超过 72% 时，解释平面为何需要完整矩形。八角厅应从门厅、主厅转角、内廊、屋架读出八边。仅加一个八边屋顶亭无法通过题材验收。行会大厅应能从等候廊、张榜面、递交窗口与货栈分辨，不能只靠换招牌。
2. **机构要讲得通**。钟面逐向检查读数。画出轴心、转向和相切节圆。无法传动的外露齿轮只能标为静态纹章。用局部磨蚀、檐下积灰、沿海铜绿和门口踩亮的石材区分用途，避免满墙等距重复细线。
3. **把三种高度分别标清**。注明门槛标高、地下勒脚深度和碰撞范围。沿长轴正反各试 12% 坡及一处岸线，测门外落脚点、下坡角和桥头。脚本的缺口估算超过 0.20 m 要复核。不要加高整栋或把水面当河床。固定城引用尺寸改变后，由集成人员运行 `node scripts/engineering/sync-fixed-hub-bounds.mjs --write` 更新世界侧缓存，复测五城。
4. **壳体优先**。新建筑可令描述符 `shellOnly: true` 并让 `buildVisual(ctx)` 传递上下文。保留楼板、门窗、柱、楼梯、烟道、承重灶与碰撞。删除可移动的桌、床、柜与散物，显式空壳视图可返回空的 `furnitureZones`，默认准入构建按下文保留功能预留区。用 `shellSpec.rooms` 以局部米填写 `x,z,hx,hz,floorId,floorY,ceiling,kind,doors,stairs,windows,obstacles`。斜墙补 `polygon`。门扇扫过范围必须包含在门区内，楼梯提供可站立的 `approach`。旧建筑选 `hybrid` 时把固定物纳入障碍，`baked` 不再增摆。新桌需写明 `surfaceTopY` 与无装饰的 `supportRects`，绝不把烛台顶部当作桌面。
5. **剖切与成本分开验**。同一朝向分别看封顶、首层、楼板下方与楼梯拐角。记录切口是否有裸露背面、悬空杆、遮眼残墙或碰撞未消失。用 30 栋街区的可见顶点、材质批次和相机实测帧时验收。脚本中的 box 次数代表建造操作，几何缓冲数只是单遍绘制估计。两者均不能代替帧时。

<a id="v31"></a>
## V3.1 街区复核与修正

[双级预算表](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 中地标、中型、小型的 LOD0 阻断上限分别为 340000、340000、275000 顶点，LOD1 为 180000、180000、125000。交两级相同机位截图。远景只留街道可见的壳、洞口、屋脊、必要支撑和功能剪影。

1. 俯视填充 >90% 且正面 >90%，或俯视 >90%、较窄立面 >72% 且较满立面 >88%，记 P1。街面取门槛上 0.5–2 m，按每行首尾实体之间跨度计算外轮廓面积，再除以紧包围矩形。屋顶取有效高度最上 24% 同法测量。八角、圆厅、圆塔等题名的街面填充 >94% 记 P1，屋顶再低逾 5 个百分点标记仅屋顶兑现。一般塔楼还要结合正面 >72% 与屋顶收尖判读。交同街剪影，拒收整排同盒。
2. 八角大拍卖厅实测 342836 / 134416 顶点，街面 100%、屋顶 86.56%。让投标廊、外墙和首层转角共同成八边，拍卖台保留为固定障碍，长凳进入摆设目录。旧门禁按矩形 plan 检查整圈屋檐与楼板，先保住连续内圈，在圈外改变翼廊与转角，逐层检查踏步、楼板和剖面。
3. 悬赏大厅正面 93.07%，侧面 74.49%。前庭 X=48、172 的两块榜各 2796 实格。留一块遮雨榜，把另一侧变成递交窗口与后退的等候廊。扫描复核墙外 ≥0.35 m、宽高各 ≥0.6 m、至少 120 格的落地独立组件。相对中线成对且平移后占用相同记 P1。连墙件、镜像异形及同街相似件另做目检。
4. 蒸汽齿轮楼正面 38.58%，保留开放构架。两块钟面逐面补齐可读时针、分针，画出轴线、节圆接触和传动方向。空转装饰注明用途。12% 坡中心安装缺口约 0.503 m，做阶梯基座并保留落脚面。
5. 施工筛查取 `max(0, 0.06 * max(width, depth) + minY)`。超过 0.20 m 记 P1，除非 `foundationMeta.slopeAnchors` 的四个局部米制点分别距 XZ 四角各轴 ≤0.20 m 且各点 Y ≤0.20−0.06×长边。锚点是送审证据，实物仍须接上连续裙脚或桥墩。调用 AssetFoundationAdaptor 在正反坡和岸线复测门槛、台阶、桥头和水下支撑，岸线基底量到河床。

### 房壳描述符示例

~~~js
const stair = { x: -3, z: 0, hx: .6, hz: 2, landing: 'south', approach: {x:-3,z:2.45} }
const shell = {
  shellOnly: true, interiorMode: 'procedural',
  shellSpec: { culture: 'freeport', wealthTier: 2, rooms: [
    { floorId: 0, floorY: 0, ceiling: 3.2, kind: 'guild', x:0, z:0, hx:5, hz:4,
      doors: [{x:0,z:3.2,hx:1,hz:.8}], windows:[{x:4.6,z:0,hx:.4,hz:1}],
      stairs:[stair], fixed:[], obstacles:[] },
    { floorId: 1, floorY: 3.2, ceiling: 3, kind: 'library', x:0, z:0, hx:5, hz:4,
      doors:[], windows:[{x:4.6,z:0,hx:.4,hz:1}],
      stairs:[{...stair,landing:'north',approach:{x:-3,z:-2.45}}], fixed:[], obstacles:[] }
  ] }
}
~~~

`doors` 对应 doorways，覆盖门扇扫区，`stairs` 对应 stairwells。窗区标采光通道，矩形用半宽深，非矩形补 polygon。每层有房间及有效入口，多层逐层登记楼梯。新壳用 `shellOnly:true` 或 `interiorMode:'procedural'` 并将模式传入构建器。混合模式去掉 shellOnly，给保留物登记 `fixed`。逐间运行 ProceduralInteriorFurnisher 并从入口验算到站位、楼梯的可达性。

Tier A 的 house 检查仍要求 `interiorMeta.furnitureZones` 非空。默认准入构建保留真实功能预留区，如 `[{floor:0,x:80,z:64,tag:'clerk',reservedOnly:true}]`，坐标仍用旧网格。纯壳不烘焙桌椅，显式空壳视图可返回空数组。不得把存在的家具标为预留区。扫描根据模式、区与障碍提示耦合，人工核验首层、夹层和屋顶剖切。

## 先搭能走通的房子

画出门外站位、每层楼板、台阶、平台、房间、塔楼与侧翼。把可用空间逐个标成必须抵达的目标。纯装饰尖顶明确标用途，核对建筑层数和实际使用面积。沿街进门，带着角色碰撞体走到每个目标再返回，记录首个碰壁、卡头或脚下无支撑的位置。可开门验开闭两态，摆家具后再走一次。

地板和墙饰换材质时沿用承托面与净空。换窗一起换窗洞和框，换梯一起换入口、转角、上层开口和栏杆，换户型重算门、家具区、碰撞与目标。固定地标保留标志性动线，普通住宅从已通过验证的组合中按放置身份选型。每组实建结果带独立布局键，固定房间表与结果不同先交集成人员核对。旧准入仍按负 Z 验首梯，先在旁附样板给出转向验证，等主控接入通用方向测试。

从炉膛到屋顶给热气留一条有宽度的连续空腔，过楼板、收口和烟帽处分别给横截面。烟帽下沿留排烟口，接通室外，壁炉背面与楼上地板仍然密封。双烟囱能从体量和位置读出各自服务的厨房或炉室。固定砌体、炉箅、灰迹留在壳内，火、余烬和出口烟由[设施状态](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)决定。

## 内外门槛与多翼

门洞中心可在墙厚内，另标室内侧可站点。门、楼梯、角色接近点和出场点按实际半径、净高、家具活动范围与实格走完。复验偏窄阁楼、低梁下的副座、靠墙桌与另一组家具种子。每个房间标明用途，保留地方名称，专用名称按所在建筑功能选布置规则。多街口、重复标准层、跨翼与室外连廊继续走 [19](19_COMPLEX_BUILDINGS_AND_PRECINCTS.md)。

## 按层和用途选门窗、墙地、柱与店招

先列每层每面墙服务的房间。正门、后门、内门、室外梯和附属温室各占一行，逐个写明两侧站位、门楣高度和墙厚。保留隔声实墙时，直接在该户型省去相应窗槽。马厩可用木扇和百叶，闸室可用铁栅，值房再留采光窗。按用途决定各层开间，避免四面照搬首层窗列。把门扇开启时扫过的区域、旗杆、展示品、布告和坐凳一并画在平面图上。

沿用 [RoomKit](../../src/world/architecture/RoomKit.js)。每个槽位在 `slots` 登记 `id,kind,at,yaw,sizeM,options`，在当前 plan 的 `parts` 用 `{id,roomId}` 绑定。父平面只变换一次。局部长度用米，尺寸是全宽、高、深，偏航是绕 Y 轴的弧度。选项名称在同一个 `variants` 表内唯一。楼梯仍由 `connectors` 绑定。完整小样见[双档房壳测试](../../tests/turn17-rooms.test.js)。

| 选件 | 建模与约束 |
|---|---|
| `door` | `at` 在地坪与门洞中线相交处。选项给 `frame,sizeM`，净洞不含边框，深度贯穿墙厚。正背门分槽。按相邻房间补齐门区与扫区。固定件只做门框，活动门扇、卷闸和锁另接[主机交互](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)。 |
| `window` | `at` 取窗台上沿。选项给 `frame,sizeM,infill`。填充可选 `glass / shutter / louver / bars / open`。木扇、百叶和栅条可指定独立的 `material`。有启闭功能的扇叶另拆，勿在洞里重复烘焙固定叶片。 |
| `floor / wall` | 选项给 `material`。地板取完成面顶高，向下换材。墙面从底边向上换材。先建承托结构，预留楼梯和烟道，换饰面时只改已有实格。 |
| `column / sign` | 柱脚贴地，柱占地进入固定障碍。店招给 `material,motif`，图案随选件替换。两者都在 `architecture.attachments` 用槽位 ID 交实测接触片。挂件、棋子或商品若可独立取走，按 [16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 拆宿主、挂位和物品，避免换招牌时改库存。 |

正交件可由包内构建器调用 [stampRoomParts](../../src/core/authoring/RoomParts.js)。下例在已建完结构的 `g` 上执行。按实物提供 `origin`，即格网零格最低 XYZ 角在成品局部系的位置，计入偏心留白和地坪偏移。`finishes` 以材质名查 `{kind,base,materialKey?}`，如 `{kind:'timber',base:0x865436}`。`motifs` 按图案名给 `{material,rows}`，每行等长，按从上到下的顺序用 `#` 标前景、`.` 标底板。开洞向左右和上沿各留一格给框，窗台另留一格。斜墙、拱券、斜天窗用专雕构建器，保留同一局部坐标和实测约定。

~~~js
const {glassPanes} = stampRoomParts(g, ctx.layout.slots, {origin, finishes, motifs})
return finish(id, g, ctx, {
  glassPanes: [...glassPanes, ...roofPanes],
  interiorMeta: {...interiorMeta, variantKey: ctx.layout.variantKey}
})
~~~

世界和建筑严检会传入 `ctx.layout`。展馆与体素测量通过 [buildInspectionVisual](../../src/world/architecture/BuildingVisual.js) 选取固定样本。送审时对照同一选项的实建结果。旧调用方若直接调 `entry.buildVisual(ctx)` 且未传布局，须保留可构建的默认样式和原有预算版。预览不得覆盖已传入的布局或代填正式布局键。

只将已对格的正交件传给助手。混合建筑要先筛出这一组，余件由同一次构建落到同一壳体。每个玻璃窗用槽位 ID 输出一片中心对齐的玻璃。连排分格窗逐格登记。斜屋面按设计图在 `entry.architecture.skylights` 逐片给 `id,position,size,rotation`，实建 `glassPanes` 从各自边框生成。无玻璃的瓦顶和开放檐廊走实体接触与实拍检查。选件身份通过 `layoutOverrides` 复用，两档重算同一布局，禁止导入模块时建整屋。
