# 家具与陈设制作与验收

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
