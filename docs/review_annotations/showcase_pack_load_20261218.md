# 展馆资源包无法加载：根因、修复与复验（2026-12-18）

> 用户反馈：“展馆里好多资源包都无法加载”。本页记录复现过程、根因、修复与残留问题，供主控与 Astra 交接。

## 1. 复现结论

- **源码与当前构建本身没问题**：在 `befe693d` 下，`npm run build:pages` 产物、线上 `gh-pages`（`30f63e72`）以及 Vite 开发服三处，107/107 个启用包都能完成描述符导入，Chromium 和 WebKit 结果一致。冷启动逐包点选首件，107/107 渲染成功；全目录 2,759 件逐件渲染，也没有一个包加载失败。
- **出问题的是跨部署的旧标签页**：用 `2c17f052`（15:07 部署）启动 `asset-viewer.html`，在页面打开期间把服务端切换为 `30f63e72`（15:55 部署）后，**87/104** 个包报 `TypeError: Failed to fetch dynamically imported module: …/assets/<旧哈希>.js`，状态栏显示 `素材包未加载 <包名>`。
- **根因**：每次 `build:pages` 都会重命名约 40% 的内容哈希分包（相邻两次部署 283 个文件中只有 160 个同名），而 `gh-pages` 每次部署都会删掉旧文件。12-18 当天共部署 6 次。部署前已打开的标签页，以及 GitHub Pages 按 `max-age=600` 缓存的旧 HTML，都还指向已经删除的分包。所有尚未加载的包都会 404，正好对应“好多资源包都无法加载”。
- **附带缺陷**：`_hydrateAndRenderEntry` 只有在 `needsLoad` 时才清除状态栏。某个包失败后，再点一个已加载包里的展品，失败提示会一直留在状态栏上。

## 2. 修复

| 层 | 文件 | 做法 |
|---|---|---|
| 客户端 | `src/dev/showcase/StaleDeployRecovery.js`（新） | 监听 Vite `vite:preloadError`，并在两处包加载 `catch` 中识别 Chromium、Firefox、WebKit 三种分包缺失报错。随后用 `cache: 'no-store'` 重新拉取当前 HTML，比对入口脚本与 `cc-catalog-hash` 指纹。只有确认已有新部署时才刷新一次（`sessionStorage` 防循环），刷新前把当前展品写进 `?asset=`。开发服和离线时不会触发。 |
| 客户端 | `src/dev/assetViewerApp.js` | 安装上述恢复逻辑。包加载提示改由 `_setPackStatus` 和 `_clearPackStatus` 管理：新选择会清掉上一个选择留下的提示，不再残留。 |
| 部署 | `scripts/build/carry-forward-pages-assets.mjs`（新，可选） | 发布前把上一版 `gh-pages` 中缺失的 `assets/*` 带入 `dist-pages/assets/`，默认保留最近 2 次部署（每代约 +58 MB）。旧标签页因此可以直接继续用，不必刷新。用法：`node scripts/build/carry-forward-pages-assets.mjs --previous <gh-pages 检出目录>` |

## 3. 复验

- `tests/showcase-all-packs-load.test.js`：8/8 通过。覆盖 107 包描述符、`dist-pages` 分包引用与包 loader 完整性、三浏览器报错识别、新部署刷新一次并保留展品、同版本、开发服和无关错误不刷新、`vite:preloadError` 触发、保留代数与淘汰。
- 修复后构建（Playwright 无头 Chromium + WebKit，静态服务）：107/107 包加载，控制台 0 错误，0 失败请求。冷启动首件渲染 107/107。
- 跨部署场景（修复后构建 → 切到 `30f63e72`）：第一次点选未加载包时 404，随即自动刷新一次，URL 保留 `asset=c1_rural_shanty_thatch_lean_to_hovel`。刷新后 107/107 加载，状态栏为空。
- 带入旧分包场景（`2c17f052` 标签页 → `30f63e72` + carry-forward）：0/104 失败（修复前为 87/104）。

## 4. 残留：55 件展品渲染为包围盒（不属于包加载失败，已转交 Astra）

全目录逐件渲染中，有 55 件（分属 20 个包）的包本身已加载，但 `KineticAndWaterDriver.bind`（`src/core/asset_runtime/**`，属 Astra 核心）拒绝了它们的动件元数据，画廊只能回落到包围盒：

- `Gear driver must precede <node>`（15 件，如 `c1_lab_dwarven_runic_ward_stone_lodge`、`c8_dwb_mech_hydro_floodgate_arch`）；
- `Missing movable child <node>`（31 件，如 `c6_lab_pendulum_blade_slot`、`c11_trp_chain_winch_drop_gate`）；
- `RangeError: Invalid motion parameter`（5 件，如 `c1_settle_planner_crossroad_market_town`、`c9_fpt_bronze_tide_clock_arch`）；
- `Ambiguous or missing wind child <node>`（4 件，如 `c1_settle_landmark_octagonal_coastal_lighthouse`）。

复现方法：在 `asset-viewer.html?asset=<id>` 打开，检查器会显示构建错误。按 CLAUDE.md §2.4 与 §3，本分支没有修改核心层或 `src/content/packs/**`。
