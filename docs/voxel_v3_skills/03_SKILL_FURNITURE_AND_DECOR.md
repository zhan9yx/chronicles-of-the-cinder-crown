# 家具与陈设制作与验收

先按 [16](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 区分固定纹饰、活动件与独立可取物。空架和空柜应能单独成立，满载场景由布置与库存合成。

`furnishings_and_interiors` 以 1.75 m 人像为尺。格距上限 0.020 m。实际 X×Y×Z 至少 32×28×32 格。可见基色 ≥18 种，LOD0 ≤250,000 顶点、≤4 次绘制。最长边 0.35–4 m。床的 Z 向长度 ≥1.8 m。

参照 `cultures/emerald_bough_starlight_sanctum/wisteria.js`。睡眠面置于角色可坐下的高度，前方留出抽屉与站立空间。先搭床架、四柱与拱梁，后铺带绗缝点的垫面、双枕与折毯。timber 沿横梁，silk 沿帘褶，metal 描环扣。用 lathe 改变柱截面，strand 将花藤逐格绕柱。

图 6 中同一立柱上的横条可通过整床 BFS。必须用 drape 对相邻两行、相邻两列同时补格。检查四个帘角连到顶梁，掀开视角看褶皱背面。拒收只靠顶梁连接的间隔横片。

## 生产接法

路径相对 `src/content/packs/`，共享内核相对仓库根。用 [核心规范](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 的 API。在现有工厂中仅替换命中 ID 的描述符。下面的尺寸属于样板，其他 ID 要重新量取。

```js
return upgrade(entry, wisteria, .018, [100, 132, 132])
```

## 验证

```sh
node scripts/engineering/check-voxel-v3-admission.mjs --entry c4_eb_furn_moss_canopy_cradle_daybed --strict-v3
npm run eng:packs
```

- `c4_eb_furn_moss_canopy_cradle_daybed` 实测 1.8×2.376×2.376 m，100×132×132 格。

<a id="v31"></a>
## V3.1 摆设目录与交互

按 [furniture](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 控制 LOD0 / LOD1 目标 30000 / 10000 顶点。使用 InteriorAssetCatalogIndex 读取的 `entry.furnishingMeta`，保留已有完整 socket、collider 和功能字段。下例在原插槽上更新接近点，局部坐标单位为米。

~~~js
const furnishingMeta = {
  ...oldMeta, role:'desk', interactionType:'read', wallAffinity:true,
  surfaceTopY:.84, supportRects:[{x:-.24,z:0,hx:.25,hz:.2}],
  interactionSockets:oldMeta.interactionSockets.map(socket=>({
    ...socket, approachLocal:{...socket.approachLocal,position:{x:0,y:0,z:.82}}
  }))
}
~~~

- 椅面 seatY 约 0.45 m，容许 0.38–0.52 m，普通餐桌 tableY 即 surfaceTopY 为 0.78–0.85 m。桌、书桌、柜台、工作台、陈列架必须显式给出裸面高度和至少一个完整落入 XZ 边界的正半径矩形。逐格核对下方实心、上方 ≥0.25 m 净空。多层架只声明选中的承托层。检查盘、杯和账册底面实际贴合。
- 正面 +Z。每个站位 z ≥ 深度/2 + 0.30 m，横向偏移 ≤ 半宽 + 0.30 m。清空站位周围半径 0.30 m，复核 approachLocal、contactLocal、exitLocal 和朝向。功能按 sit、sleep、craft、trade、store、read 或 tailor 选，落实原 actionId，逐个按 F 并走回入口。门扇、采光通道及楼梯井不得被占。
- 铺地毯沿 XZ 展开，高 ≤0.08 m 且 ≤短边 15%。存放卷毯声明 `rugState:'rolled'`，使用独立 ID 和 storage 角色，勿混入铺地候选。Tier A 家具最少 28 格厚与内核最小 0.005 m 格距意味着单层薄毯不能同时满足两档。不得借空画布充数，保留符合 Tier A 的独立展示态，将铺地形态作为明确标识的运行时变体并另验。
