# 餐饮与小型遗物制作与验收

`small_props_culinary_relics` 以 1.75 m 人像为尺。格距上限 0.008 m。实际 X×Y×Z 至少 24×12×20 格。可见基色 ≥16 种，LOD0 ≤80,000 顶点、≤3 次绘制。最长边 ≤1.2 m，横向最大跨度 ≥0.06 m。餐盘最长边 ≤0.9 m。

参照 `culinary_tableware/paella.js` 和 `relics_artifacts/wheatScepter.js`。先定可手持体积，算出局部格数，再做材质界面。

- 海鲜饭以 lathe 在同一网格刻出锅底、锅边和米床，strand 接通双耳。四象限分别放虾卷和张开的贝壳，两对角加柠檬。glaze 只用于熟食，metal 留给锅和铆钉。俯视与低角度都需读出开口。
- 权杖以轴向半径表区分基座、柄和收口。六组麦粒绕红宝石生长，金属高光沿环连续，丝绒用 silk 压暗。用 relief 框住铭牌，放大检查粒与柄的接触。

图 4 以单色层饼代替食材、图 5 以一个黄块代替麦穗均拒收。

## 生产接法

路径相对 `src/content/packs/`，共享内核相对仓库根。用 [核心规范](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 的 API。在现有工厂中仅替换命中 ID 的描述符。下面的尺寸属于样板，其他 ID 要重新量取。

```js
return upgrade(entry, paella, .006, [67, 21, 53])
```

## 验证

```sh
node scripts/engineering/check-voxel-v3-admission.mjs --entry c2_dish_feast_greyharbor_seafood_paella_pan --strict-v3
node scripts/engineering/check-voxel-v3-admission.mjs --entry c2_relic_ss_golden_kingdom_sunken_scepter --strict-v3
npm run eng:packs
```

- `c2_dish_feast_greyharbor_seafood_paella_pan` 实测 0.402×0.126×0.318 m，67×21×53 格。
- `c2_relic_ss_golden_kingdom_sunken_scepter` 实测 0.288×0.972×0.252 m，48×162×42 格。
