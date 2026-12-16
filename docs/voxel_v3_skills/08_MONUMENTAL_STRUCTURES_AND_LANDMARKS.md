# 08 巨构与地标拼装 V3.2

每个封闭分翼按 [15](15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 单独交实网格、四面与近人尺度证据。主控另验整座剪影、接缝和实例化成本。开放桥跨按本页检查通航和支撑，不能用空墙带冒充通过。

适用皇宫、王座厅、大教堂、深井塔门、公会总部、城塞、跨水桥和船坞。先读 [00](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v32)、[01](01_SKILL_BUILDINGS_AND_INTERIORS.md)。保留原有包 ID、碰撞、脚底中心和画廊入口。

## 从通路开始

1. 先画地面层、视线和轮廓。标 1.75 m 行人、最大车辆、队伍转身、登高平台、服务入口和疏散路。建议步行主门净宽 ≥3 m、仪式门 ≥6 m、跨距 4–8 m。主殿留真正挑空。远处应能通过主体宽高、塔群轮廓和负空间认出地点。
2. 分东翼、西翼、前庭、主塔等可独立卸载的段。每段设局部原点，+Y 向上、+Z 向外、以米和弧度计。对齐相邻段柱心、拱脚、墙端、檐口与地面。接缝误差 ≤1 格，勿叠放共面墙。长桥按桥墩分段，独立取地基样点，复查净空、水位和通航线。
3. 在 **每个局部网格** 内遵守 256 格轴上限。柱、跨、飞扶壁、垛口用同模块重复；端头、转折、门户、破损、排水做独立件。巨构总尺寸来自拼装坐标。面向广场的一侧和背街一侧要有不同功能。
4. 每个模块交三档同原点、同外包络的彩色几何。近档保留窗棂、铰链座和石缝，中档去室内面及近看装饰，远档保留拱洞、桥下通道、主塔和屋脊。整段按 [Tier B 地标](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 复核，LOD2 目标 ≤8,000 顶点。计入全部实例，附一次主颜色遍批次数。

## 交付接口

资产侧只交描述与模块构造器。世界侧把同名模块缓存为 `Map<string, Array<{geometry,channel?}>>`，每项按 LOD0、1、2 排列，geometry 带 position、normal、color。静态模块用 opaque_voxel，发光饰件可用 emissive_glow。通过 [assembleMonument](../../src/core/asset_runtime/MonumentalModularAssembler.js) 挂载。

~~~js
const westCourt = {
  id:'west_court', entrance:[0,0,3],
  bays:[
    {module:'arcade',position:[-12,0,0],count:5,step:[6,0,0]},
    {module:'spire',position:[18,0,0]},
    {module:'arcade',position:[18,0,-6],count:4,step:[6,0,0],yaw:Math.PI/2}
  ],
  surfaces:{clothParts:[{position:[18,8,3.4],size:[2.5,6],pin:'top'}]}
}
~~~

`step` 沿模块本地轴，经 yaw 旋转后累加。scale 可选且各轴为正，tint 仅作局部色差。相同模块在一个段的同档共用一次实例绘制。活动件须有可寻址子节点，禁止把可开吊桥并入静态跨。窗布水按 [09](09_KINETICS_CLOTH_GLASS_AND_WATER.md) 单独交付。

世界侧传入 `{driver,budget,createInterior}`。可选同步工厂只在入口附近返回 `{root,dispose}`。室内房间另交 shellSpec 和入口，按建筑系统负责异步配家具，勿对同一间房启用两个工厂。段退出调用句柄 dispose，模块库所有者在最后一个使用者退出后释放三档几何。

## 拒收与截图

- 拒收单巨网格、按比例放大的普通民宅、重复柱穿门、LOD 切换后入口封死、远档仍含室内家具、卸载一翼导致邻翼丢几何。
- 交近门内外、侧翼、95 m 轮廓、跨水桥底及一次进退回放。列模块数、实例数、各档批次、唯一缓冲字节、顶点乘实例数。用 [buildPalaceGate](../../src/core/asset_runtime/NextGenExemplarBuilders.js) 复核 22 跨、2 塔、10 窗、2 旗。示范只验证组合能力，美术细度仍走 01。

## 跨模块的真实接触

每个塔脚、外檐、屋饰和跨楼连接件给局部承托面与法向，逐段量空隙和穿入。斜屋面用沿坡底座，或从立柱追溯到真实承重座。标清设计悬挑、通风孔和下方可走区，接触应覆盖实际受力段。近档沿接缝绕一圈，再从内部反看，远档重新量。楼层变更时按 [01](01_SKILL_BUILDINGS_AND_INTERIORS.md) 复验入口与往返，分区卸载重进仍要有支撑和可达目标。船坞吊架另验完整扫掠和控制器复位。

## 从一段扩到整址

单段 bays 用本地 step。多层重复、多个街口或跨区进出转 [19](19_COMPLEX_BUILDINGS_AND_PRECINCTS.md)，站址 repeat 取站址固定轴。把单段的几何库交给分区批次，门扇和可入住空间独立寻址。只在小段内用单入口工厂，全址按可见段、跨区连通与常驻成本验收。
