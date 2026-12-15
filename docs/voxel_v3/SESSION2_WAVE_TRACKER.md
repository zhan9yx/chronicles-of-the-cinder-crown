# Session 2 Voxel V3 全量重构波次追踪表

- **执行端**：Gemini Web Session 2（`https://gemini.google.com/u/1/app/dfb4d6851cbc3290`）
- **基线提交**：`efc805e`（Voxel V3 内核 + 11 金标 + 8 类别 Skill + 自动化强准入门禁 + 16 轮排期表）、`a707c53`（本地 MLX 3D 对比入馆）、`f3a07ef`（Astra 四大世界系统落地）、`e47a8f8` / `42fa1d9`（全 7 类 V3.1 扫描器 + BG3/FF14/香格里拉任务语体 v2.1）
- **总规模**：100 个素材包、2,661 条资产（其中 Phase 1 已交付 11 件金标，Session 2 改造其余 2,650 条），拆分为 **16 轮 × 10 并行 Carbon = 160 任务**，每 Carbon 每轮 ≤1 包且 ≤25 条、同轮零文件冲突。
- **准入与质检命令**：
  - Tier A 准入：`node scripts/engineering/check-voxel-v3-admission.mjs --pack <packId> --strict-v3` + `npm run eng:packs`
  - Tier B V3.1 全 7 类高速复核：`npm run eng:v3-scan -- --all-v3 --fast`

## 实时进度总览（已上线 **1,717 / 2,661 = 64.5%** 全 7 类 V3 资产）

| 阶段 / 轮次 | 任务数 | 条目数 | 主要类别 | 状态 | 合并提交 SHA | 复核备注 |
|---|---:|---:|---|---|---|---|
| Phase 1（Astra 金标） | 11 金标 | 11 | 全 7 类示范件 | 已合入并上线 | `efc805e` | 11/11 严格准入 PASS，66/66 回归 PASS |
| Wave 01 | 10 | 152 | 建筑与室内结构 10 | 已合入并上线 | `7046c3a` | 152/152 PASS，新增非住宅结构准入校验 (`0633ab0`) |
| Wave 02 | 10 | 195 | 建筑与室内结构 10 | 已合入并上线 | `cdb944a` | 195/195 PASS |
| Wave 03 | 10 | 175 | 建筑 1 + 餐饮与遗物 9 | 已合入并上线 | `91d412d` | 175/175 PASS，1 整包 100% V3 |
| Wave 04 | 10 | 181 | 餐饮与小型遗物 10 | 已合入并上线 | `28b2e19` | 181/181 PASS |
| Wave 05 | 10 | 163 | 餐饮与小型遗物 10 | 已合入并上线 | `a5fbdf0` | 163/163 PASS，7 整包 100% V3 |
| Wave 06 | 10 | 172 | 餐饮与小型遗物 10 | 已合入并上线 | `da21882` | 172/172 PASS，10 整包 100% V3 |
| Wave 07 | 10 | 168 | 家具 8 + 生物骨骼 2 | 已合入并上线 | `e669296` | 168/168 PASS，3 整包 100% V3；已同步 V3 家具索引与长桌承托面 |
| Wave 08 | 10 | 163 | 家具 5 + 生物骨骼 5 | 已合入并上线 | `a0ea661` | 163/163 PASS，5 整包 100% V3 |
| Wave 09 | 10 | 171 | 生物与骨骼 10 | 已合入并上线 | `0a0b552` | 171/171 PASS，9 整包 100% V3 |
| Wave 10 | 10 | 174 | 生物骨骼 3 + 植被地貌 7 | 已合入并上线 | `579775c` | 174/174 PASS，4 整包 100% V3；累计 1,717 件全 7 类 V3 上线 |
| Wave 11 | 10 | 170 | 植被与地貌 10 | 9/10 已落盘，收官中 | 待出包 | 前 9 席均 100% 整包 V3 就绪，正冲刺 Wave 11–13 吐卡 |
| Wave 12 | 10 | 166 | 植被地貌 8 + 装备服饰 2 | Carbon-01 已就绪，推进中 | 待出包 | `0341b13` (40/40 PASS) 已就绪 |
| Wave 13 | 10 | 165 | 装备与服饰 10 | 排期冲刺中（本轮截止并吐卡） | 待出包 | 完成后导出 `waves11-13` 交付包 |
| Wave 14 | 10 | 120 | 装备与服饰 10 | 待下一轮冲刺 | — | — |
| Wave 15 | 10 | 136 | 装备服饰 9 + 载具机构 1 | 待下一轮冲刺 | — | — |
| Wave 16 | 10 | 190 | 装备服饰 9 + 载具机构 1 | 待下一轮冲刺 | — | — |

## Waves 01–10 全 7 类 V3.1 高速扫描速览（`11.15s`，1,717 件）

详见 [WAVE01_10_FAST_SCAN_SUMMARY.md](WAVE01_10_FAST_SCAN_SUMMARY.md)：

| 资产类别 | 已扫 V3 件数 | P0 阻断 | P1 必修 | P2 打磨 | 关键观察 |
|---|---:|---:|---:|---:|---|
| `creatures_fauna_and_pets` | 310 | 1 | 21 | 144 | 表现极稳（149 件零记录，仅 1 件 P0） |
| `vehicles_ships_and_mechanisms` | 20 | 0 | 13 | 10 | 0 P0 阻断 |
| `furnishings_and_interiors` | 213 | 15 | 232 | 130 | 主要缺 `surfaceTopY` / 预算超标 |
| `small_props_culinary_relics` | 660 | 194 | 340 | 235 | 单件道具顶点偏高为主 |
| `flora_and_landforms` | 125 | 45 | 63 | 84 | 坡地根系埋深与树冠预算复核 |
| `buildings_and_architecture` | 364 | 122 | 850 | 110 | 整城顶点预算、坡地地基与内饰解耦 |
| `weapons_tools_and_wardrobe` | 25 | 5 | 21 | 12 | 首批装备服饰已入场（主力在 Wave 12–16） |

## 自动守望记录

- `2026-12-15 01:55`：完成 `origin/main`（`a707c53`）与 `gh-pages`（`060b1ef`）推送，向 Session 2 投递 Wave 01 ~ 16 启动指令。
- `2026-12-15 10:28`：验真合入 `voxel-v3-waves01-02-08640a1-to-cdb944a.zip`（355 件 V3 上线 `gh-pages` `151bb27`）。
- `2026-12-15 14:35`：验真并 0 冲突合入 `voxel-v3-waves03-10-cdb944a-to-579775c.zip`（80 提交、+1,367 件，累计 **1,717 件全 7 类 V3 资产**）；适配 Wave 07 新 V3 家具尺寸与长桌承托面、同步 58 条 `FixedHubSitePlans.js` 边界、全量门禁与 44/44 回归全绿，已部署最新在线画廊并通知 Session 2 冲刺 Waves 11–13。
- **在线预览入口**：
  - 门户：`https://zhan9yx.github.io/chronicles-of-the-cinder-crown/`
  - Voxel V3 画廊（**1,717 件全 7 类实时上线**，含剖切与骨骼动画）：`https://zhan9yx.github.io/chronicles-of-the-cinder-crown/asset-viewer.html?craft=v3&spin=0`
  - 3D 混合展厅（7 代码 3D + 3 本地 MLX 图生 3D）：`https://zhan9yx.github.io/chronicles-of-the-cinder-crown/3d-pilot-viewer.html`
