# 植被与地貌制作与验收

`flora_and_landforms` 以 1.75 m 人像为尺。格距上限 0.050 m。实际 X×Y×Z 至少 24×22×20 格。可见基色 ≥12 种，LOD0 ≤400,000 顶点、≤4 次绘制。乔木高 ≥2.5 m，X 和 Z 跨度均 ≥高度的 60%。地貌按世界尺寸标注。

参照 `flora/cherry.js`。根部放射分叉，树干至少有两次转折。先用 strand 画粗枝，再在分叉末端铺不同高低的相交花冠。每簇留侧向天光，树皮沿生长方向断续变化，花冠按高度和邻簇分组调粉色。落瓣只允许贴地。地貌分出基岩、侵蚀面、沉积层，先校准地平面再定高度。

图 2 的窄高方塔与图 6 的悬片分别提示杆状树和浮冠风险。拒收一根直杆顶一个球，以及通过增大空画布达标的树。检查树冠投影和树干旁的人像。

## 生产接法

路径相对 `src/content/packs/`，共享内核相对仓库根。用 [核心规范](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 的 API。在现有工厂中仅替换命中 ID 的描述符。下面的尺寸属于样板，其他 ID 要重新量取。

```js
return upgrade(entry, cherry, .04, [164, 145, 146])
```

## 验证

```sh
node scripts/engineering/check-voxel-v3-admission.mjs --entry c1_flora_spring_blossom_cherry_tree --strict-v3
npm run eng:packs
```

- `c1_flora_spring_blossom_cherry_tree` 实测 6.56×5.8×5.84 m，164×145×146 格。

<a id="v31"></a>
## V3.1 根系和冠层负空间

按 [flora](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 的实例预算工作。LOD0 / LOD1 目标 35000 / 12000 顶点，各 1 批。先删冠内不可见叶片，再合并远景叶簇，保留疏密和主枝。交同坡 20 株群植远景及单株灰色正侧投影。

乔木紧包围盒上部 60% 的正投影留空 ≥15%。高度 25% 处树干横向占比不足 9% 时，冠层留空至少 32%，并附分叉侧视。单球冠或直杆无分枝仍须人工退回。乔木、岩块、崖体以实际地表为零，根张、基岩 minY ≤−0.15 m，描述符和网格同步偏移，12% 正反坡检查根盘外缘。落瓣与水生漂浮物不用于充当根系。

## 从展件提取可生成的种型

单株是画法样本。选三项最能认出该种的特征，例如枫叶裂片、枝序和秋色层次。再给树龄、生境、干径、第一轮枝高、主枝角度与数量、叶隙和密度的合理范围，注明哪些量一起变化。低垂雪松保留近地枝，密林成树可以抬高下枝。以 1.8 m 人像和同段路径作复核，按实际肩宽和头顶通过，不给整个物种套同一枝高。不同种子要能看出分枝与轮廓的区别，同种换档能认回同一株。

- 交平地、正反坡、两种底土和同坡群植。根盘沿地形扎入，泥、落叶、青苔按地点覆在实际地表，底土在场景中取样。倒木分别检查两端断面外圈贴合与空心深度，保留通透内腔。菌簇有附着面。
- 芦苇根跟河床、荷叶跟同一水面。交涨落两刻和两种风向，根部固定，梢端按长度与柔性偏转。固体树干、可穿芦苇、触发荆棘用不同策略。采集交植株身份、成熟条件、耐久、产物来源与再生，按 [16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 实测。
- 海拱、雅丹、叠瀑交的是全尺寸地形剖面与生成规律。标真人、河宽、步行距离、孔径、风向、地层、入水口与出水口。由同一个世界种子决定位置、体积、珊瑚和可站立面。用至少两个种子、相邻区正反加载、远近和岸下机位验边、验水、验行走。便于展出的缩景只作造型参考。

[PlantStand](../../src/world/botany/PlantStand.js) 在分龄树林与实例草场之间按区块布点。蓍草、黑莓、香蒲、倒木、枫树和云杉各有产物，浮叶与树桩保留环境用途。黑莓采后仍有枝条，倒木采尽才撤实体。交代物候、来源卡、再生周期与末次采收后的碰撞。按[植被联调](../../tests/turn14-plant-world.test.js)查同种不同龄、双人争采、背包满、重进区和读档。

[WonderWorld](../../src/world/wonders/WonderWorld.js) 负责海拱、雅丹和叠瀑选址。复验记录种子、生成器版本、地点 ID 和跨区路径。被保护区拒绝的样本记原因，换合规落点重测。旧存档与新开世界分开验。

<a id="hybrid-runtime"></a>
## 混合植物运行时规范与可执行示例

本节对应 [Turn 19 方案](../TURN19_SEED_PLAN.md) 与 [Turn 20 方案 §3.2、§3.7](../TURN20_SEED_AND_NPC_AI_PLAN.md)。上述地貌与实体展件旧规范保持有效；**134 件 flora 资产不在本轮重发或修改**，须待本规范、可执行示例及独立复核签收后再单独分派。

### 旧资产展件与新运行时证据区分

| 维度 | 旧资产 / 静态展件（`src/content/packs/flora/`） | 混合植物运行时批次（[PlantBatch](../../src/world/botany/PlantBatch.js)） |
|---|---|---|
| 预算口径 | 单株 LOD0 ≤400,000 顶点、≤4 次绘制；[V3.1](#v31) 目标 LOD0 / LOD1 为 35,000 / 12,000 顶点、各 1 批 | 跨区块与全档位按 `solid`、`foliage`、`blade` 三组实例银行合并，**最多 3 次颜色绘制**（`stats.drawCalls <= 3`） |
| 几何模板 | 作者体素构网，目录仅返回惰性外观描述符，不自动授予碰撞、风摆或采集 | `solid` 盒体 12 三角；`foliage` 三相交片（1 水平 + 2 沿枝轴倾 0.26 rad）6 三角 / 12 顶点（浮叶折叠后两片）；`blade` 弧形收尖窄带 5 三角 / 7 顶点 |
| 身份与形态 | 固定模型 ID；换龄或变体依赖独立构建 | 由 `siteKey`、`profileId`、`version` 与生态随机流生成 `shapeSeed`，同株跨年龄、跨 LOD 与换加载顺序保持稳定 |
| 准入证据 | `check-voxel-v3-admission.mjs --strict-v3` 与 [Skill 20](20_LOCAL_ASSET_REVIEW.md) 双档实建、实拍与独立签收 | [turn20-plant-admission.test.js](../../tests/turn20-plant-admission.test.js)、[turn19-plant-development.test.js](../../tests/turn19-plant-development.test.js)、[turn19-foliage-lod.test.js](../../tests/turn19-foliage-lod.test.js) 与 [turn19-living-stand.test.js](../../tests/turn19-living-stand.test.js) |
| 未验项边界 | 门禁通过不代表视觉获批 | 无头测试只验结构、确定性、着色器注入与容量；`stats.overdraw` 与 `stats.gpuTimeMs` 保持 `'unknown'` |

<a id="hybrid-profiles"></a>
### `compilePlantProfile` 五字段与可执行示例

[PlantDevelopment](../../src/world/botany/PlantDevelopment.js) 的 `compilePlantProfile(spec)` 仅接受精确 5 个顶层自有可枚举数据字段：`profileId`（去空白非空字符串，≤256 字节）、`version`（正安全整数）、`secondsPerAge`（正有限秒数）、`form`（`tree`、`shrub`、`reed`、`floating`、`log`、`stump` 之一）、`stages`（1–64 个阶段，首阶段 `minAge` 必须为 `0`，后续严格递增）。

各阶段沿用 [PlantHabit](../../src/world/botany/PlantHabit.js) 的闭区间 `[min, max]`：`heightM`、`radiusM`、`branchCount`、`leafDensity`（0–1）、`flex`（0–1）。`form` 为 `tree` 时**必填** `firstBranchM`（满足 `firstBranchM[1] <= heightM[0] - 0.001`）；非 `tree` 须省略或填 `[0, 0]`。下列三个 JSON 配置块与校验脚本均由 [turn20-plant-admission.test.js](../../tests/turn20-plant-admission.test.js) 直接读取并执行。

#### 乔木示例：红枫（`maple`，`form: "tree"`）

树干与粗枝进 `solid` 银行并承担实体碰撞，细叶进 `foliage` 银行并沿枝轴基向量定向（不做相机公告牌朝向）。

<!-- skill05:maple-profile -->
```json
{
  "profileId": "skill05_crimson_maple",
  "version": 1,
  "secondsPerAge": 86400,
  "form": "tree",
  "stages": [
    {
      "minAge": 0,
      "heightM": [1.8, 2.2],
      "radiusM": [0.65, 0.85],
      "firstBranchM": [0.65, 0.9],
      "branchCount": [4, 6],
      "leafDensity": [0.55, 0.7],
      "flex": [0.22, 0.3]
    },
    {
      "minAge": 1,
      "heightM": [4.6, 5.4],
      "radiusM": [1.7, 2.1],
      "firstBranchM": [1.6, 2.1],
      "branchCount": [8, 10],
      "leafDensity": [0.78, 0.9],
      "flex": [0.14, 0.19]
    },
    {
      "minAge": 2,
      "heightM": [7.8, 9.0],
      "radiusM": [2.8, 3.4],
      "firstBranchM": [2.5, 3.2],
      "branchCount": [11, 14],
      "leafDensity": [0.85, 0.96],
      "flex": [0.09, 0.13]
    }
  ]
}
```

#### 草本水岸示例：香蒲（`cattail`，`form: "reed"`）

基生叶与叶片进 `blade` 窄带草银行（锚定于贴合后的根基 `y = 0`），碰撞策略为 `passable`，可在水岸湿带（水深 `-0.105` 至 `0.28` m，见 [RootContact](../../src/world/botany/RootContact.js)）穿行压弯并按模拟时间回弹。

<!-- skill05:cattail-profile -->
```json
{
  "profileId": "skill05_marsh_cattail",
  "version": 1,
  "secondsPerAge": 43200,
  "form": "reed",
  "stages": [
    {
      "minAge": 0,
      "heightM": [0.75, 0.95],
      "radiusM": [0.35, 0.45],
      "branchCount": [6, 9],
      "leafDensity": [0.6, 0.75],
      "flex": [0.7, 0.85]
    },
    {
      "minAge": 1,
      "heightM": [1.35, 1.75],
      "radiusM": [0.55, 0.72],
      "branchCount": [10, 14],
      "leafDensity": [0.82, 0.96],
      "flex": [0.72, 0.92]
    }
  ]
}
```

#### 草本旱地示例：蓍草（`yarrow`，`form: "shrub"`）

用于检验旱地坡面草本落根、无阻挡 `passable` 策略、`foliage` 灌草交叉片与 `herb` 采收来源。

<!-- skill05:yarrow-profile -->
```json
{
  "profileId": "skill05_meadow_yarrow",
  "version": 1,
  "secondsPerAge": 43200,
  "form": "shrub",
  "stages": [
    {
      "minAge": 0,
      "heightM": [0.28, 0.4],
      "radiusM": [0.18, 0.26],
      "branchCount": [4, 6],
      "leafDensity": [0.52, 0.68],
      "flex": [0.6, 0.8]
    },
    {
      "minAge": 1,
      "heightM": [0.48, 0.66],
      "radiusM": [0.28, 0.38],
      "branchCount": [7, 10],
      "leafDensity": [0.75, 0.92],
      "flex": [0.55, 0.85]
    }
  ]
}
```

#### 可执行最小验证例程

下面的函数体演示如何用同一 `siteKey` 比较幼株与成熟株、接入混合批次与模拟时间回弹（测试脚本直接传入真实模块导出与上述编译后的配置执行）：

<!-- skill05:verify-snippet -->
```js
export function runSkill05Sample({
  Group,
  compilePlantProfile,
  plantDevelopment,
  buildPlant,
  bindPlantBatch,
  mapleSpec,
  cattailSpec,
  siteKeyMaple,
  siteKeyCattail,
  worldSeed,
  worldId,
  drySlope,
  wetBank,
  habitat,
}) {
  const mapleProfile = compilePlantProfile(mapleSpec);
  const cattailProfile = compilePlantProfile(cattailSpec);
  if (mapleProfile.ok === false || cattailProfile.ok === false) {
    throw new Error('Profile compilation failed');
  }
  const saplingDev = plantDevelopment(mapleProfile, {
    siteKey: siteKeyMaple,
    initialAge: 0,
    originSec: 0,
    gameSec: 0,
    habitat,
  });
  const matureDev = plantDevelopment(mapleProfile, {
    siteKey: siteKeyMaple,
    initialAge: 0,
    originSec: 0,
    gameSec: mapleProfile.secondsPerAge,
    habitat,
  });
  const reedDev = plantDevelopment(cattailProfile, {
    siteKey: siteKeyCattail,
    initialAge: 0,
    originSec: 0,
    gameSec: cattailProfile.secondsPerAge,
    habitat,
  });
  const sapling = buildPlant(worldSeed, worldId, {
    regionId: '0,0',
    placementId: 'skill05_maple',
    species: 'maple',
    at: [6, 0, 6],
    yaw: 0.3,
    habitat,
    development: { ...saplingDev, profile: mapleProfile },
  }, drySlope);
  const mature = buildPlant(worldSeed, worldId, {
    regionId: '0,0',
    placementId: 'skill05_maple',
    species: 'maple',
    at: [6, 0, 6],
    yaw: 0.3,
    habitat,
    development: { ...matureDev, profile: mapleProfile },
  }, drySlope);
  const reed = buildPlant(worldSeed, worldId, {
    regionId: '0,0',
    placementId: 'skill05_cattail',
    species: 'cattail',
    at: [9, 0, 6],
    yaw: -0.2,
    habitat,
    development: { ...reedDev, profile: cattailProfile },
  }, wetBank);
  if (!sapling.ok || !mature.ok || !reed.ok) {
    throw new Error('Plant build failed');
  }
  const root = new Group();
  const batch = bindPlantBatch(root, { hybrid: { enabled: true, tier: 'HIGH' } });
  try {
    batch.sync([
      { plant: mature, lod: 0, stage: 'ready', visible: true },
      { plant: reed, lod: 0, stage: 'ready', visible: true },
    ]);
    batch.update({
      seconds: 0,
      wind: [2, 0, 0.5],
      focus: { x: 9, y: 0, z: 6 },
      brushes: [{ key: 'walker', position: { x: 9, y: 0, z: 6 }, radiusM: 1.0, strength01: 1.0 }],
    });
    const whileInside = batch.stats;
    batch.update({
      seconds: 0.2,
      wind: [2, 0, 0.5],
      focus: { x: 9, y: 0, z: 6 },
      brushes: [],
    });
    const rebounding = batch.stats;
    batch.update({
      seconds: 5.0,
      wind: [2, 0, 0.5],
      focus: { x: 9, y: 0, z: 6 },
      brushes: [],
    });
    const settled = batch.stats;
    return { saplingDev, matureDev, sapling, mature, reed, whileInside, rebounding, settled };
  } finally {
    batch.dispose();
  }
}
```

### 风根固定、穿行回弹与受限近邻笔刷

- **根颈锁定**：[PlantWind](../../src/world/botany/PlantWind.js) 将所有实测根端最高局部高度写入 `aPlantWind.y`（固定根颈），所有满足 `localPoint.y <= aPlantWind.y` 的顶点及刚体部件（`log`、`stump` 或 `brushResponse <= 0` 的树干/粗枝）在风摆与刷动中的位移恒为 `(0, 0, 0)`。坡面上每条根端须由 [RootContact](../../src/world/botany/RootContact.js) 逐点贴合实际地表，不得平整地形。
- **穿行与回弹**：`PLANT_BRUSH_SHADER` 在顶点着色器中按角色距离与高度衰减产生水平推离与轻微下垂（最大推离 `min(span * 0.72, 1.25)` m），离开后按 `exp(-dt * reboundRate)`（默认 `reboundRate = 6.0`）随模拟时间指数衰减，低于 `1e-4` 释放槽位；零 GPU 回读、不改写实体骨架或碰撞。
- **质量档位容量**：`LOW` = 2、`MEDIUM` = 4、`HIGH` = 8（编译期上限 `PLANT_BRUSH_CAPACITY = 8`）。`selectPlantBrushes` 按同 `domainId` 过滤、按距 `focus` 的欧氏距离升序再按 `key` 码点升序截断。
- **可选 `plants.nearbyActors`**：[PlantWorld](../../src/app/PlantWorld.js) 在构造时读取可选只读函数 `options.nearbyActors`，调用签名为 `nearbyActors({ center, domainId, floorId, limit })`（与 `WildernessStream.listActors` 一致）。**仅在默认笔刷收集分支合并**（若配置了自定义 `brushes`，自定义回调保持最高优先级且不调用 `nearbyActors`）。每条结果只允许精确四字段 `{ key, position, domainId, floorId }`，须与当前 `domainId`、`floorId` 一致，按既有默认半径与强度投影，并与玩家、队伍及已有可见角色按 `(domainId, key)` 去重。**默认玩家拨草始终保留且不重复计量**；严禁读取完整群体快照或接受带多余私有字段、getter 或 Promise 的条目。

### 颜色、深度与距离三通道一致

混合模式下，每个银行的三个材质必须保持一致（参见 [PlantBatch](../../src/world/botany/PlantBatch.js)）：

1. **颜色通道**：`MeshLambertMaterial`（裁剪银行启用 `DoubleSide`、`alphaTest` 默认 `0.45`、`transparent: false`、`depthWrite: true`、`forceSinglePass = true`）。
2. **深度阴影通道**：`customDepthMaterial` 为 `MeshDepthMaterial`（`RGBADepthPacking`，裁剪银行同步 `DoubleSide` 与同一 `alphaTest`）。
3. **点光距离阴影通道**：`customDistanceMaterial` 为 `MeshDistanceMaterial`（裁剪银行同步 `DoubleSide` 与同一 `alphaTest`）。

三通道必须共享同一套 `PLANT_CUTOUT_GLSL`（`userData.plantCutout.shaderId === 'plant_foliage_cutout_v1'`）、同一 `alphaTest`、同一顶点别名属性 `aPlantUv`（避免深度/距离着色器依赖 `USE_UV`）、同一风摆与刷动变形片段以及同一组 uniforms（`uPlantSeconds`、`uPlantWind`、`uPlantBrushPosRadius`、`uPlantBrushState`、`uPlantBrushCount`）。

### 碰撞、空间修订与产出

- **永久骨架碰撞**：[PlantCollision](../../src/world/botany/PlantCollision.js) 只从 `skeleton(1)` 永久骨架生成世界空间 OBB 碰撞体，与渲染 LOD 和风摆/刷动完全无关。`passable` 生成 0 个碰撞体（`yarrow`、`cattail`、`lily`）；`slow` 生成触发器 `flora_slow`（`layerMask = 2`，`bramble` `speedScale = 0.6`，同株多簇只乘一次）；`solid` 生成实体 `flora_solid`（`layerMask = 1`，`maple`、`spruce`、`stump`、`log`）。
- **空间修订失效**：[PlantWorld](../../src/app/PlantWorld.js) 在变阶交换碰撞体、显隐切换（如砍伐/再生）或卸载带碰撞植株时，通过 `SpatialEvidence.invalidate('plant_stage_changed' | 'plant_unmounted')`（见 [SpatialEvidence](../../src/app/SpatialEvidence.js)）同步作废视线缓存、扫掠探针与过期路径。变阶若与邻近实体重叠，须保留此前合法阶段，不得强行穿模升阶。
- **单一产出与租约**：采集仍唯一归 [PlantSource](../../src/world/botany/PlantSource.js) 与 `PortLease`（经 [AtomicWorld](../../src/app/AtomicWorld.js) 与 [Skill 16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)）管辖。跨阶段切换必须复用原有 `site`、`source`、`host` 与 `shapeSeed`，不得刷新 `remaining`、`readyAtMs` 或 `durability`。`perennial` 植株（`bramble`、`spruce`）采空后仍保留枝干与碰撞，非多年生或 `requiresCut` 植株（`maple`、`log`）采尽才撤除实体。混合网格与装饰层永远不生成库存，也不得为交互层补种第二株。

### 联机能力协商与换代清场

- 依据 [Turn 20 方案 §3.2](../TURN20_SEED_AND_NPC_AI_PLAN.md)，植物发育通过既有 `clientCapabilities` 与 `protocolCapabilities.supportedFeatureIds` 传递唯一受限标识 `plant_dev_v1_<version>_<digest>`（`digest` 为 [PlantWorld](../../src/app/PlantWorld.js) `computeDeterministicHash128` 产出的 32 位小写十六进制字符串），**不新增**协议消息、描述符字段或合同字段。
- [PlantWorld](../../src/app/PlantWorld.js) 与 [AtomicWorld](../../src/app/AtomicWorld.js) 从 [HostAuthoritativeSession](../../src/network/HostAuthoritativeSession.js) 的只读 `plantDevelopmentAgreement()` 读取已锁定约定（离线、已销毁、未锁定、旧房或重连中为 `null`；否则为深度冻结的五键 `{ worldId, roomId, epoch, version, digest }`）。**生产环境严禁以本地 `negotiated: true` 或游离 `plantDevelopmentVersion` 冒充对端同意**（`negotiated: false` 或返回非真的回调仍可作为本地显式禁用）。
- 未协商、未锁定或协议失配时，主机与访客均退回旧路径，主机 `publicScene()` 不发射 `development`，访客**没有任何阶段镜像**。跨 `version`、跨 `digest`、跨 `roomId`、跨 `worldId` 或跨 `epoch` 切换时立即清场（`clear()` / `resetRoom()`），绝不保留旧代次阶段。掉线期间撤除阶段镜像；仅在同摘要、同房间约定重新建立后恢复镜像；同连接丢帧补快照（`catchup`）保持 `epoch` 与约定不变，不重复清场或撤租。
- 单机与无 `roomId` 的非联机夹具保留原 API，无 `development` 的旧存档保持旧路径不自动升级。

### 性能边界与拒绝条件

- **性能边界**：混合批次按距离切换 4 档（近 `<18` m `LOD0`、中 `<34` m `LOD1`、远 `<54` m `LOD2` 合并叶簇并剔除小于 `cullTinyRadiusM` 的微簇、更远 `LOD3` 剔除）；旧盒体路径保留 2 档（`<18` m `LOD0`、其余 `LOD1`）。相同 `surfaceFrame` / 笔刷帧跳过上传；反复 `sync` 与 `dispose` 后 `liveGeometries === 0` 且 `liveMaterials === 0`。`overdrawRequiresHardwareCheck` 在存在混合叶卡或窄带时为 `true`，须在真机或同设备同机位对照盒体与混合方案的 CPU 分位数、GPU 时间、过绘、显存与回收后再决定是否默认开启，**不得从无头测试推断 60 FPS 或默认提档**。
- **拒绝条件（任一命中即拒收）**：
  1. `compilePlantProfile` 出现未知字段、getter、危险键、非递增 `minAge`、`tree` 缺 `firstBranchM` 或 `firstBranchM[1] > heightM[0] - 0.001`。
  2. 同一 `siteKey` 下换年龄、换 LOD 或换加载顺序导致 `shapeSeed` 漂移，或换世界种子后形态完全锁死不变。
  3. 坡面根端悬空、水岸深度越界（`reed` 超出 `[-0.105, 0.28]` m、`floating` 超出 `[0.04, 0.35]` m 或跨池水位差 `>0.02` m）、或根颈以下顶点在风摆/刷动中产生非零位移。
  4. 树干/粗枝随刷动发生漂移，或细叶改为面向相机公告牌朝向而非沿枝轴定向；`LOD2` 远距未减少实例或 `LOD3` 未剔除。
  5. 颜色、深度、距离三通道任一缺少 `plant_foliage_cutout_v1`、`alphaTest` 不一致、未共享 `uPlantSeconds` / `uPlantWind` / `uPlantBrush*` 或缺失变形片段。
  6. 混合批次超过 3 次颜色绘制、超过 `LOW/MEDIUM/HIGH` 的 2/4/8 笔刷上限、`nearbyActors` 泄露多余私有字段/跨域跨层角色、或覆盖/重复计量默认玩家拨草。
  7. 变阶时改写 `shapeSeed`、丢失或刷新 `PlantSource` 采收状态、穿模忽略阻塞碰撞体、或未通知 `SpatialEvidence` 失效。
  8. 未协商客户端出现阶段镜像、靠本地 `negotiated: true` 绕过 `plantDevelopmentAgreement()`、摘要非 32 位小写十六进制、跨版本/跨代次未清场、或未重新协商即恢复旧阶段。
