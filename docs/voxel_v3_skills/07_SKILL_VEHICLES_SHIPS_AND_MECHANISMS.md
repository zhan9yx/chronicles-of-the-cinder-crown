# 载具与机构制作与验收

`vehicles_ships_and_mechanisms` 以 1.75 m 人像为尺。格距上限 0.040 m。实际 X×Y×Z 至少 42×36×64 格。可见基色 ≥18 种，LOD0 ≤180,000 顶点、≤10 次绘制。最长边 ≥1.5 m。商车宽、高均 ≥1.5 m，深 ≥2.5 m。

参照 `maritime/carriages_ships_and_airships/merchantWagon.js`。先以座凳和车厢丈量人体净空。轮心在轴线上，各轮独立网格与局部枢轴。车体为 root，四个 wheel_ 子节点绕局部 X 旋转。连续检查 0.13 至 0.74 秒的轮心和角度，四轮都必须转动，暂停时角度保持。

木板按车身分段，iron 轮缘与木辐条分色。drape 画连续拱篷，strand 补缝线和篷骨。货箱和木桶从车尾可见。船体先标水线再分甲板、舱口和机构，独立运动部件必须与父级接合。

图 1 的错误基准高度会让轮胎离地，图 6 的横片问题会让篷布断开。旧商车全长 1.088 m，不能只改画廊缩放来掩盖尺寸。

## 生产接法

路径相对 `src/content/packs/`，共享内核相对仓库根。用 [核心规范](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 的 API。在现有工厂中仅替换命中 ID 的描述符。下面的尺寸属于样板，其他 ID 要重新量取。

```js
return upgrade(entry, merchantWagon, .032, [69, 80, 120])
```

## 验证

```sh
node scripts/engineering/check-voxel-v3-admission.mjs --entry c11_veh_arched_merchant_wagon --strict-v3
npm run eng:packs
```

- `c11_veh_arched_merchant_wagon` 实测 2.208×2.56×3.84 m，69×80×120 格。

<a id="v31"></a>
## V3.1 轮轴、水线和传动

[vehicle](00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 目标为 LOD0 70000 顶点、6 批，LOD1 25000 顶点、4 批。按 1.75 m 人像量取门口、座面、踏板、舱口与甲板。直路净宽至少为车宽加 0.6 m，转弯另验扫掠范围。远景保留轮缘、帆面和传动主轮。

- 陆地载具最低点与零高误差 ≤0.01 m，四轮商车轮缘离地 ≤0.04 m，逐轮检查绕轴旋转和暂停。正交侧视核查轮心与轴线重合，轴端随底盘运动，滚动不漂移。
- 既有 vessel 类也包括陆空载具。按 seafaring / rivercraft 标签及船名核对船只，airship 等飞行标签不查水线。船只标 `vehicleMeta.waterlineY`，水线严格位于最低和最高点之间，交纵剖与靠岸图。水下船底、甲板、舱口、桅根要连通，帆角受索具约束。检查吃水、岸边落脚点与底部净空。
- 齿轮、钟塔、风车、绞盘列 P2 逐件复核。画出轴线与节圆，确认外啮合轮相切反向，轴、轮、帆布和从动件都有支撑。每块可见钟面要有同一读数的两根指针。静态纹章明确标注。逐帧检查穿插和悬空，不用规则命中替代目检。
