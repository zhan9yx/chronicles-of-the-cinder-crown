# 09 机构、布、玻璃与水 V3.2

普通包与画廊通过同一份 featureSpec 绑定。构建句柄优先，其次读取条目，显式空数组关闭该档。旋转件保留独立命名缓冲，禁止一份挂点再烘焙一层假表面。按 [15](15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 切换夜间、剖切、水景与暂停，记录含实例批次。

资产侧提供静态壳、带名字的独立子件、挂点和材质数据。运行时由 [KineticAndWaterDriver](../../src/core/asset_runtime/KineticAndWaterDriver.js) 和 [MaterialChannels](../../src/core/asset_runtime/MaterialChannels.js) 共享时钟、着色器及释放逻辑。先读 [00](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v32)。

## 描述示例

机构、软布、玻璃数组与水景对象可放在条目上或 buildVisual 返回的句柄上。句柄同名字段优先。位置为父组局部米，角度用弧度，旋转欧拉顺序 XYZ，时间用秒，钟面周期用世界小时。

~~~js
const movingHarbour = {
  kineticParts:[
    {node:'wheel',mode:'rotate',axis:[1,0,0],speed:0.68},
    {node:'drum',mode:'gear',axis:[1,0,0],source:'wheel',ratio:-0.5},
    {node:'sign',mode:'oscillate',axis:[0,0,1],pivot:[0,3,1],speed:1.6,amplitude:0.13},
    {node:'minute',mode:'clock',axis:[0,0,1],periodHours:1},
    {node:'hour',mode:'clock',axis:[0,0,1],periodHours:12},
    {node:'bridge',mode:'actuator',axis:[1,0,0],amplitude:-1.1,speed:3}
  ],
  clothParts:[{position:[-1,4,0],size:[1.4,2],tint:0x903737,pin:'left',amplitude:0.14}],
  glassPanes:[{position:[2,3,1],size:[1.1,1.8],rotation:[0,Math.PI/2,0],tint:0x90c0cf,opacity:0.4}]
}
~~~

## 四项分验

1. **机构**。node 对应唯一子组或命名网格。轴非零，缺省 pivot 为子件原点。新制连续旋转用 `mode:'rotate'` 且省略 `amplitude`，角速度用 `speed`（弧度/秒，允许负值反转）；限幅往复统一用 `mode:'oscillate'`。旧非风驱 `rotate`（含 `wind:false`）只在共同驱动入口经 `inspectSurfaceSpec` 规范化一次，绝不按节点名推断：省略 `amplitude` 或 `amplitude >= π` 保持 `phase + speed * t`（后者记录 `legacy_full_turn_amplitude` 告警）；显式 `0 <= amplitude < π` 归一为 `oscillate` 并按 `amplitude * sin(phase + speed * t)` 往复，显式 `0` 即锁定（记录 `legacy_bounded_rotate` 兼容提示）；负幅度、非正或溢出周期 `periodSec` 及非有限参数均拒绝绑定，旧负速度保留。仅在缺少 `speed` 时将正 `periodSec` 换算为 `2π / periodSec`（记录 `legacy_period_sec`）；两者同时存在时以 `speed` 为准并记录 `conflicting_rotation_period` 告警（若 `periodSec` 本身非法仍拒绝）。风驱（`mode:'wind'` 或 `mode:'rotate'` 且 `wind:true`）、`gear`、`clock` 与 `actuator` 语义不变；其他模式上的 `periodSec` 不改写运行时行为并记录 `unsupported_kinetic_field` 告警。先声明主动件，再声明从动件，外啮合 ratio 取负的主动齿数除以从动齿数。检查半周、整周、背面及相邻件间隙。钟针绑定姿态指十二点，每个可见钟面各有时分针。吊桥与吊机用 `binding.setOpen('bridge',true)`，speed 为阻尼速率，通行与占用交世界逻辑另判。各场景与预览器各自持有独立的 `KineticAndWaterDriver` 实例与时钟，禁止共享有状态驱动。
2. **软布**。size 为宽和高，局部 XY 平面、+Z 起伏。顶边固定用 top，旗杆固定用 left。挂毯、床单取 0.005–0.025 m，帘幕 0.03–0.08 m，户外旗 0.08–0.25 m。按最大偏移 1.28 倍振幅留墙距。倾斜遮棚用 rotation。多边钉固、撕裂和碰撞需要另验，当前只支持单边。
3. **窗**。先切透墙，再建独立窗台和体素窗棂。每格一张有色薄面，与窗框错开 ≥0.01 m。禁止背后留不透明墙、叠多层透明面或每窗加灯。正午、黄昏、午夜各看一次。玻璃关闭深度写入和投影，保留深度测试。旧建筑的 emissive_glass 独立缓冲会接入同一窗材质，勿再重复声明。
4. **水**。局部池按下方 v2 声明内缘、池底、水位和流路。按实物选择静水、下浇、上喷或跌水，远档重测喷口与池沿。大世界河床、水深、航线和浮力归世界系统。

同次绑定窗与布各一批，水按 pool、jet、pour、cascade 各合一批。动态通道会增加实际绘制，禁止按每块布或每扇窗创建材质。近处连续取样，中距约 12 Hz，95 m 起停更或随档隐藏。卸载调用 binding.dispose，保留共享材质至世界退出。按 [架构验收](../ASSET_NEXTGEN_ARCHITECTURE_AND_PERF.md) 提交日夜、机构行程、远近切换与资源计数。

## 窗、布与水的逐面验收

先按每层房间用途划分入口、通道、窗洞和实墙，再选玻璃、木扇、百叶、铁栅或敞口。库房、闸室与店铺的采光和通风需求各异。逐层检查正背左右四面，避免整排复制同一窗墙。换窗扇、门、帘或招牌时保留宿主开口和挂点，若可开合或移除，再按 [16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 单独交互动件。窗洞不得占用门洞或开启行程。温室每个可用分间都要有通路，逐片检查顶盖与斜面交接，屋脊、拱肋和窗棂无法代替缺失的覆盖面。

1. 新件用 `rotation:[rx,ry,rz]` 和 `tint:0xRRGGBB`。薄片原点在中心，宽沿局部 X，高沿局部 Y，法向为局部 +Z。正面、背面、右侧、左侧的竖直窗分别可用 Y 角 0、π、π/2、−π/2。斜窗按实际边框定角。玻璃 `opacity` 取 0 至 1，省略时用共享材质默认值。抽查实例矩阵变换后的四角与洞框、开门范围和背墙，切到室内看反面。仅有正确法向无法证明洞已切透。
2. 布面按实际横梁或旗杆核对固定边两个端点。顶边固定时端点在局部 `[±w/2,h/2,0]`，左边固定时在 `[-w/2,±h/2,0]`，先旋转再加中心。侧旗即使面平行墙，也可能把固定边放在远离杆的一端。缺少旋转时驱动沿用 XY 平面，不按建筑中心猜朝向。须补齐缺失的挂点、方向和偏移，再验最大摆幅。
3. 每个 LOD 调用 [inspectSurfaceSpec](../../src/core/asset_runtime/SurfaceSpec.js) 并传入 `featureSpec(handle,entry)`。用 `normalized` 量实际姿态，按 `findings` 的通道、下标和字段定位原始声明。运行时也可看 `binding.surfaceFindings`。`error` 必须修正，`warning` 包括无符号轴无法确定旗杆侧、未消费字段（如 `trimColor` 及非旧 `rotate` 上的 `periodSec`）、整周旋转幅度告警（`legacy_full_turn_amplitude`）与速度周期冲突（`conflicting_rotation_period`），须逐条核实。`compat` 记录旧写法，返工时转为标准字段。表面旧键保持兼容提示：`rotationY` 和 `rotY` 是弧度，`axis:'x'|'z'` 表示墙法向，`color` 对应主色，`pinnedEdge` 对应固定边；机构旧键提示包括 `legacy_bounded_rotate` 与 `legacy_period_sec`。方向或颜色声明冲突、以及机构非法幅度/周期/非有限参数会拒绝绑定。合法默认值仍须检查现场。
4. 旧水面按同一份 [测量逻辑](../../src/core/water/LegacyWaterSurvey.js) 恢复四位小数的 ±1.5708 弧度，保留滚转和池边轮廓。新水景直接交下方 v2 数据。另查 `resolveFixtureWater(handle,spec)` 的 `survey.findings` 与实际 `layout`。倾斜水面会留下 `surface_tilted` 且不出水，缺池底证据和方向不明的喷口也须复核。实测流路与声明数量逐项对照，不能凭有水景字段签收。

## 局部水景二审与新交接

新喷泉、洗手台与饮水池在当档句柄的 `waterLayout` 填[水景 v2](../../src/core/water/WaterLayout.js)。参照[泉廊](../../src/dev/ArcadeStudy.js)和[双档测试](../../tests/turn14-integration.test.js)。原 `waterFeatures` 的 surface、jet、cascade 由 [FixtureLayout](../../src/core/water/FixtureLayout.js) 适配到同一套几何和着色器，保留旧测量结论。方向不明的出水口交明确的源头与收水池。旧件迁移时一起去掉烘焙水层。示例是一处偏心落水的池子，尺寸为该例的局部米。

~~~json
{
  "version": 2,
  "pools": [
    {"id":"stone","outlineXZ":[[-0.8,-0.4],[0.8,-0.4],[0.8,0.4],[-0.8,0.4]],"bottomY":0.32,"levelY":0.51,"rimY":0.61,"waveM":0.015}
  ],
  "flows": [
    {"id":"tap","kind":"pour","source":[0.25,0.9,-0.23],"receiver":"stone","landingXZ":[0.25,-0.06],"widthM":0.04}
  ]
}
~~~

取实建网格占用中心，围着池内壁依次写凸多边形顶点，凹池可拆同水位连续片。保留真实内腔。落点 Y 由收水池计算。向下的龙头为 pour，冲高回落的 jet 加绝对最高点 apexY，跌水 cascade 给横向单位向量 spanXZ。widthM 是水柱直径或帘宽。水面在池底以上，波峰在池沿以下。源头和收水池、重力与横向跨度共同决定流线，不能只用一块旋转矩形模拟瀑布。水系地形和浮叶共享世界水位，设施旁单只描述局部受约束水景。

交件时逐档测实物。正面看出口接合，侧逆光看柱体、帘厚、收束与落水，俯视看偏心冲击圈和池边。相同机位录连续帧与暂停，重进时无双层。另拍旋转后的现场、低档、夜景，记录新增批次、可见顶点、帧时和卸载后留存。低档先减水滴与细纹，仍保留水形。几何审批与流动质感各签一次，原有 water.png 继续提交。

## 旧水路兼容与重交

历史水面旋转保留四位小数的正负 1.5708 时按直角还原，其他真实倾斜继续拒绝。只给同心多层喷泉修剪池角，瀑布池不套该轮廓。若推测流线越界，保留独立合法池面并记录 legacy_flow_rejected。新交件一律给显式 v2，逐档验证落点、半径和出口。水面能加载仍要复查喷口，交付按 [20](20_LOCAL_ASSET_REVIEW.md) 执行。
