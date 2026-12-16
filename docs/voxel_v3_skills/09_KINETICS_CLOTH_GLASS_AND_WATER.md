# 09 机构、布、玻璃与水 V3.2

普通包与画廊通过同一份 featureSpec 绑定。构建句柄优先，其次读取条目，显式空数组关闭该档。旋转件保留独立命名缓冲，禁止一份挂点再烘焙一层假表面。按 [15](15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 切换夜间、剖切、水景与暂停，记录含实例批次。

资产侧提供静态壳、带名字的独立子件、挂点和材质数据。运行时由 [KineticAndWaterDriver](../../src/core/asset_runtime/KineticAndWaterDriver.js) 和 [MaterialChannels](../../src/core/asset_runtime/MaterialChannels.js) 共享时钟、着色器及释放逻辑。先读 [00](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v32)。

## 描述示例

四个数组可放在条目上或 buildVisual 返回的句柄上。句柄同名字段优先。位置为父组局部米，角度用弧度，旋转欧拉顺序 XYZ，时间用秒，钟面周期用世界小时。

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
  glassPanes:[{position:[2,3,1],size:[1.1,1.8],tint:0x90c0cf}],
  waterFeatures:[
    {kind:'surface',position:[0,0.6,4],size:[3,3]},
    {kind:'jet',position:[0,1.2,4],size:[0.12,1.2]},
    {kind:'cascade',position:[0,1.1,4.2],size:[0.6,1]}
  ]
}
~~~

## 四项分验

1. **机构**。node 对应唯一子组或命名网格。轴非零，缺省 pivot 为子件原点。先声明主动件，再声明从动件，外啮合 ratio 取负的主动齿数除以从动齿数。检查半周、整周、背面及相邻件间隙。钟针绑定姿态指十二点，每个可见钟面各有时分针。吊桥与吊机用 `binding.setOpen('bridge',true)`，speed 为阻尼速率，通行与占用交世界逻辑另判。
2. **软布**。size 为宽和高，局部 XY 平面、+Z 起伏。顶边固定用 top，旗杆固定用 left。挂毯、床单取 0.005–0.025 m，帘幕 0.03–0.08 m，户外旗 0.08–0.25 m。按最大偏移 1.28 倍振幅留墙距。倾斜遮棚用 rotation。多边钉固、撕裂和碰撞需要另验，当前只支持单边。
3. **窗**。先切透墙，再建独立窗台和体素窗棂。每格一张有色薄面，与窗框错开 ≥0.01 m。禁止背后留不透明墙、叠多层透明面或每窗加灯。正午、黄昏、午夜各看一次。玻璃关闭深度写入和投影，保留深度测试。旧建筑的 emissive_glass 独立缓冲会接入同一窗材质，勿再重复声明。
4. **水**。surface 为水平矩形，jet 为直径与高度，cascade 为垂直水帘。锚点在中心，默认水面法线向上。运河按段覆盖，喷口、池缘、落点水位须对齐。保持面间不相交，禁止用不透明蓝块填池。水纹和天光近似反射由共享着色器计算，玩法中的水深、航线和浮力仍由世界系统负责。

同次绑定每类板面一批，水柱单列一批。动态通道会增加实际绘制，禁止按每块布或每扇窗创建材质。近处连续取样，中距约 12 Hz，95 m 起停更或随档隐藏。卸载调用 binding.dispose，保留共享材质至世界退出。按 [架构验收](../ASSET_NEXTGEN_ARCHITECTURE_AND_PERF.md) 提交日夜、机构行程、远近切换与资源计数。

## 局部水景二审与新交接

上文三个旧 kind 用于复现现有包。新喷泉、洗手台与饮水池在旁附稿给出[水景 v2](../../src/core/water/WaterLayout.js)输入。Turn 13 可校验声明，A/B 实现和主控接线后才允许用新表现替换旧水。示例是一处偏心落水的池子，尺寸为该例的局部米。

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
