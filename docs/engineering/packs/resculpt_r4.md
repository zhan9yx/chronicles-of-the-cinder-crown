# Track C — Resculpt Wave R4 工程交付总结与全库 100 包收官总账（11 包 / 266 项主城地标、王都广场、故乡聚落、领地城建与战线奇观 V2 零噪点坡屋顶精雕）

## 1. 基线与 Wave R4 精雕总览

- **基线提交**：`track/web-asset-factory` @ `1a7625a`（Wave R1 24 包 / 830 项、Wave R2 50 包 / 1,121 项与 Wave R3 15 包 / 444 项资产 V2 微体素精雕已合入）
- **交付范围**：Wave R4 收官覆盖全库最后 **11 个大型建筑与聚落地标资产包**——`buildings_civic`（5 包：大自由港九区地标、四大王都核心广场、公会与边疆大厅、战线灾变布景工程、王都与港口市政地标）、`buildings_rural`（3 包：十七种族故乡出生聚落 A/B、乡村复合建筑与工坊体块）与 `settlement_layouts`（3 包：领地买地建城 1-3 级升级套件、世界事件与庄园蓝图、九大政体聚落规划器与市政地标），合计严格 **11 个资产包 / 266 项可构建 3D 微体素资产**，100% 升级至 `VoxelCraftKernel` V2 零噪点管线（`craftTier: 'v2_sculpted'`，`hasBakedAO: true`）
- **Wave R4 门禁总账**：
  - `check-asset-craft.mjs --sample 0 --strict-v2`（11 包逐包全量构建实测）：**`packs=11, sampled=266, v2_sculpted=266/266 (100%), bakedAO=266/266 (100%), craftPass=266/266 (100%), issues=0`**
  - 11 套专属单元测试（共 **55 项子测试**）及 `round_c5_integration.test.js` 10 层立面浮雕门禁：**`pass 55 / fail 0`**（四大王都与自由港 `GrandHubTopologySpec` 对齐、领地 1-3 级单调递增链、4 档繁荣与战损态、门洞净宽 `>= 1.6m`、沉降防浮空基座 `<= -2.0m`、6-BFS 零悬空体素、三角面 100% 朝外绕序及 `ResourceScope` 零泄漏释放 100% 向后兼容）
  - `check-copy-and-ip.mjs --strict`（Wave R4 修改文件与本报告静态扫描）：**`errors=0, warnings=0, strict=true`**

## 2. Wave R4 建筑去噪减面与全高尖屋脊焦点样本对比

针对前期建筑视觉审计定位的 `hashVoxel3` / `hashCoords3` 伪随机棋盘格麻点墙面（导致单栋建筑膨胀至 1.5 万至 8.5 万顶点）、`roofSteps=6` 强行截断造成的梯形削顶平房化、粗体素 `0.25 - 0.27m` 方块感以及平面贴纸假窗痛点，Wave R4 核心建筑样本重塑前后实测对比如下：

| 审计编号与资产 | 所属包 | 重塑前 V1 (`49b3a52`) 实测 | 重塑后 V2 (`v2_sculpted` + 26 邻域 AO) 实测 | 关键建筑结构与减噪突破 |
| :--- | :--- | :--- | :--- | :--- |
| `#3` 白桦农舍 (`c6_homeland_human_birch_farmhouse`) | `pack_c6_homeland_spawns_villages` | `0.260m` / `15,664v` (`7,832t`, `3` DC) / `11.360x11.190x12.680m`（随机杂色碎块墙面） | `0.120m` / `9,192v` (`4,596t`, `3` DC) / `8.400x8.760x9.480m`（顶点数下降 `41.32%`） | 体素粒度收细逾一倍至 `0.120m`，彻底清除随机墙面噪点使贪心合批效率翻倍，重塑全高人字木瓦坡顶、砖砌烟囱、2 体素内凹十字木棂窗与花箱 |
| `#4` 悬赏大厅 (`c6_guild_bounty_board_hall`) | `pack_c6_guild_and_frontier_halls` | `0.250m` / `4,924v` (`2,462t`, `5` DC) / `12.500x11.750x10.750m`（`roofSteps=6` 削平平顶） | `0.120m` / `13,432v` (`6,716t`, `5` DC) / `12.960x13.440x11.280m`（屋脊拔高至 `+11.16m`） | 废除屋顶步数截断上限，以 `sculptPitchedGableRoof` 构建全高陡坡尖屋脊与山墙挑檐，补齐门廊立柱、双侧悬赏木榜、内凹发光十字窗与角隅隅石 |
| 扩展审计：晨冠双塔大圣堂 (`c1_civic_dawn_crown_twin_belfry_sanctuary`) | `pack_c1_buildings_civic_landmarks` | `0.250m` / `85,984v` (`42,992t`, `3` DC)（全库最重碎块墙面与锯齿圆塔） | `0.125m` / `17,024v` (`8,512t`, `3` DC)（顶点数下降 `80.20%`） | 以规整双盒切角八棱塔身与实心山墙楔体替代逐格杂色与锯齿圆环，完整保留双钟楼悬钟、飞扶壁、十字彩窗与 `-3.25m` 沉降石基 |
| 扩展审计：晨星阶拱皇家拍卖厅 (`c1_civic_morningstar_stepped_vault_auction_hall`) | `pack_c1_buildings_civic_landmarks` | `0.250m` / `72,984v` (`36,492t`, `3` DC)（棋盘格石墙与多层碎齿穹顶） | `0.125m` / `17,552v` (`8,776t`, `3` DC)（顶点数下降 `75.95%`） | 在粒度提升一倍的前提下将顶点数压入 `18,000v` 红线内，保留六柱科林斯式门廊、双翼金库与中央八角阶拱采光穹顶 |

## 3. Wave R4 全部 11 包 `check-asset-craft` 全量实测总表（266/266 PASS）

以下数据由 `scripts/engineering/check-asset-craft.mjs --pack <packId> --sample 0 --strict-v2` 对 Wave R4 全部 11 个建筑包逐项构建实测得出：

| 序号 | 包 ID (`packId`) | 归属域 (`domain`) | 注册条目 | `v2_sculpted` / `sampled` | `voxelSizeMeters` 范围 | LOD0 实测顶点区间 | 违规数 (`issues`) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| 1 | `pack_c9_grand_freeport_landmarks` | `buildings_civic` | 24 | `24/24` | `0.125m` | `10,420 - 13,092v` | `0` |
| 2 | `pack_c9_grand_capital_core_plazas` | `buildings_civic` | 24 | `24/24` | `0.125m` | `9,244 - 13,764v` | `0` |
| 3 | `pack_c6_guild_and_frontier_halls` | `buildings_civic` | 24 | `24/24` | `0.015 - 0.120m` | `4,224 - 13,432v` | `0` |
| 4 | `pack_c6_homeland_spawns_villages` | `buildings_rural` | 28 | `28/28` | `0.035 - 0.120m` | `2,556 - 11,200v` | `0` |
| 5 | `pack_c7_homeland_micro_villages_b` | `buildings_rural` | 24 | `24/24` | `0.015 - 0.120m` | `4,172 - 12,424v` | `0` |
| 6 | `pack_c7_territory_town_building_kits` | `settlement_layouts` | 30 | `30/30` | `0.100m` | `4,980 - 15,772v` | `0` |
| 7 | `pack_c9_world_event_and_estate_blueprints` | `settlement_layouts` | 28 | `28/28` | `0.115m` | `9,432 - 13,336v` | `0` |
| 8 | `pack_c8_warfront_and_calamity_setpieces` | `buildings_civic` | 24 | `24/24` | `0.036 - 0.125m` | `2,688 - 16,828v` | `0` |
| 9 | `pack_c1_buildings_rural_massing` | `buildings_rural` | 20 | `20/20` | `0.018 - 0.125m` | `4,096 - 11,820v` | `0` |
| 10 | `pack_c1_buildings_civic_landmarks` | `buildings_civic` | 20 | `20/20` | `0.125m` | `8,292 - 17,552v` | `0` |
| 11 | `pack_c1_settlement_layouts_landmarks` | `settlement_layouts` | 20 | `20/20` | `0.075 - 0.125m` | `2,884 - 12,856v` | `0` |

## 4. 全库 R1-R4 四波次 100 包总览（2,661 项注册条目 / 2,585 项 3D 资产 100% V2 收官）

至此，`src/content/packs/manifest.json` 注册的全部 **100 个资产包（2,661 项条目）** 完成跨四波次的 `VoxelCraftKernel` V2 精雕重构，且与 `49b3a52` 基线保持 **100% 零 `packId`、零 `entry.id`、零 `i18nKey` / `i18nLoreKey`、零 `iconRecipe.recipeId` 漂移**：

| 波次 | 主题覆盖范围 | 包数量 | 注册总条目 | 可构建 3D 采样数 | `v2_sculpted` 达标率 | `bakedAO` 达标率 | 门禁违规 (`issues`) |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Wave R1 | 有机生态、水产农作、森林植被、巨型魔物、坐骑伴宠与地表古迹 | 24 | 830 | 830 | `830 / 830 (100%)` | `830 / 830 (100%)` | `0` |
| Wave R2 | 锻造兵械、Route C 软布服饰、美食餐具、舟车、叙事线索与九大政体文化 | 50 | 1,121 | 1,089 | `1,089 / 1,089 (100%)` | `1,089 / 1,089 (100%)` | `0` |
| Wave R3 | 室内家具陈设、可租商铺与工匠机具、深井迷宫六大岩层、官道农田与市井街区 | 15 | 444 | 400 | `400 / 400 (100%)` | `400 / 400 (100%)` | `0` |
| Wave R4 | 大自由港与四大王都广场、公会大厅、十七族故乡、领地城建与城乡建筑地标 | 11 | 266 | 266 | `266 / 266 (100%)` | `266 / 266 (100%)` | `0` |
| **全库总计** | **Track C 全域 18 个资产域（零契约漂移）** | **100** | **2,661** | **2,585** | **`2,585 / 2,585 (100%)`** | **`2,585 / 2,585 (100%)`** | **`0`** |

注：其余 `76` 项条目（Wave R2 `32` 项、Wave R3 `44` 项）为纯叙事文本委托、服装区域元数据及深井原住民日程与首领阶段机制纯数据描述符，不生成 3D 网格，契约字段 100% 守恒。

## 5. 全库 12 大审计焦点样本（`#1` 至 `#12`）重构前后完整实测总表

以下为 `49b3a52` 基线与 V2 收官 `HEAD` 上全部 12 个跨品类焦点样本在 `lodLevel: 0` 下的实时几何构建实测对照（尺寸格式为 `W x H x D`，单位米）：

| 编号与样本资产 | `49b3a52` 基线 (`vs` / 顶点 / 三角 / DC) | `49b3a52` 尺寸 (`WxHxD`) | V2 `HEAD` (`vs` / 顶点 / 三角 / DC) | V2 `HEAD` 尺寸 (`WxHxD`) |
| :--- | :--- | :--- | :--- | :--- |
| `#1` 红点溪鳟 (`c7_life_redspot_brook_trout`) | `0.035m` / `388v` / `194t` / `2` DC | `0.175x0.350x0.595m` | `0.012m` / `1,704v` / `852t` / `1` DC | `0.108x0.120x0.324m` |
| `#2` 金须河鲤 (`c7_life_goldwhisker_river_carp`) | `0.040m` / `420v` / `210t` / `2` DC | `0.200x0.480x0.720m` | `0.013m` / `2,168v` / `1,084t` / `1` DC | `0.143x0.143x0.416m` |
| `#3` 白桦农舍 (`c6_homeland_human_birch_farmhouse`) | `0.260m` / `15,664v` / `7,832t` / `3` DC | `11.360x11.190x12.680m` | `0.120m` / `9,192v` / `4,596t` / `3` DC | `8.400x8.760x9.480m` |
| `#4` 悬赏大厅 (`c6_guild_bounty_board_hall`) | `0.250m` / `4,924v` / `2,462t` / `5` DC | `12.500x11.750x10.750m` | `0.120m` / `13,432v` / `6,716t` / `5` DC | `12.960x13.440x11.280m` |
| `#5` 岩背巨蜥 (`c6_mhe_cragback_lizard`) | `0.110m` / `1,000v` / `500t` / `3` DC | `1.760x1.210x2.970m` | `0.068m` / `6,516v` / `3,258t` / `3` DC | `1.496x0.952x2.516m` |
| `#6` 霜翼冰脊龙 (`c7_apex_frostwing_icedrake`) | `0.140m` / `1,276v` / `638t` / `3` DC | `3.640x2.940x3.500m` | `0.072m` / `7,552v` / `3,776t` / `3` DC | `6.696x3.168x4.896m` |
| `#7` 霜角大剑 (`c6_mhg_wep_frosthorn_greatsword`) | `0.025m` / `504v` / `252t` / `2` DC | `0.375x1.400x0.175m` | `0.016m` / `2,544v` / `1,272t` / `2` DC | `0.384x1.392x0.112m` |
| `#8` 橡木算盘账房掌柜台 (`c1_furn_oak_abacus_shop_counter`) | `0.060m` / `992v` / `496t` / `2` DC | `2.160x1.200x0.720m` | `0.030m` / `4,468v` / `2,234t` / `2` DC | `2.160x1.200x0.720m` |
| `#9` 柳编鱼篓 (`c6_home_willow_fish_creel`) | `0.060m` / `444v` / `222t` / `2` DC | `0.780x0.900x0.660m` | `0.018m` / `1,992v` / `996t` / `2` DC | `0.342x0.378x0.270m` |
| `#10` 烟熏鲑鱼盘 (`c6_feast_smoked_salmon_platter`) | `0.020m` / `844v` (双计 `1,688v`) / `422t` / `1` DC | `0.400x0.140x0.200m` | `0.014m` / `2,236v` / `1,118t` / `1` DC | `0.392x0.112x0.196m` |
| `#11` 绯绒长披风 (`c7_cloth_cape_crimson_velvet`) | `0.032m` / `2,276v` (双计 `4,552v`) / `1,138t` / `2` DC | `0.608x0.960x0.320m` | `0.024m` / `1,540v` / `770t` / `2` DC | `0.600x0.960x0.144m` |
| `#12` 灰鬃鞍马 (`c6_mnt_dapple_saddle_horse`) | `0.090m` / `908v` / `454t` / `2` DC | `0.810x1.980x1.980m` | `0.052m` / `4,140v` / `2,070t` / `2` DC | `0.572x1.352x1.404m` |
