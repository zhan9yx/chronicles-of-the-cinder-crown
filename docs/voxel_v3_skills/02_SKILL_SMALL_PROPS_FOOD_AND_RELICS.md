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

<a id="v31"></a>
## V3.1 桌面与手持物

按 [small_prop](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 复测。LOD0 / LOD1 目标 12000 / 4000 顶点，各 1 批。近景保留边沿、器壁、把手和食材交界，远景合并碎粒。有效色不足 16 或单色超过 82% 记 P1。有效色需至少 3 格且占可见格 0.03% 以上。陶胎哑光、釉层亮边、金属扣、木纹与布褶分开处理，禁止随机散色凑数。

- 以 1.75 m 人像和掌宽约 0.09 m 对照。杯盏通常宽 0.06–0.16 m，单人盘约 0.16–0.35 m。餐具最长边 ≤0.90 m，其余 ≤1.20 m，最大水平跨度 ≥0.06 m。缩至正常桌面距离仍能辨出对象。
- 平底 minY=0，偏差超过 0.001 m 记 P1。俯视确认支撑点包住重心投影，再把足印放进桌面 supportRects，检查柜顶净高和手柄悬挑。斜底或圆底补接触座。另交桌面平视与持物对照。

## 交付时演示用途

先决定整份移走、多人分取或固定陈列。餐具回收时雕完整空盘和接触面，按份分组交满盘、取走一份、末份与空器状态。只有整体消费且不回收器皿时才合为一件。餐食配方、物品和回执走 [16 的 servingSpec](16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md#serving)，保留原食材雕刻。标本与可拾取部件去掉陈列架，再从背面、底部和侧逆光看切面是否有多层搭接。
