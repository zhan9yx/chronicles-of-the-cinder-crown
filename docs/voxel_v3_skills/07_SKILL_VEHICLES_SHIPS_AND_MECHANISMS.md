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
