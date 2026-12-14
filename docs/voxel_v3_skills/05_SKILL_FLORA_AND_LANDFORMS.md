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
