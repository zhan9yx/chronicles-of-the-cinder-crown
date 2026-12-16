# Session 4 (P3+P4) 野外中立与村镇家畜禽生物族群 QA 验收报告

- **包标识 (`packId`)**：`pack_fauna_creature_families_wildlife`
- **包目录**：`src/content/packs/fauna/creature_families_wildlife/`
- **自动化测试**：`tests/creature-families-wildlife-pack.test.js`
- **覆盖范围**：P3 野外中立生物（7 族群 / 28 外观）+ P4 村镇家畜禽类（7 族群 / 16 外观）= **14/14 族群、44/44 外观（`missing: []`）**
- **仓库零冲突状态**：`src/content/packs/manifest.json` 及仓库内所有既有 tracked 文件 **0 新增改动**

---

## 一、14 族群逐项实测指标总表（LOD0 + LOD1 全外观）

| 批次 | 族群 ID | 中文名 | 生态骨架 (`archetype`) | 外观数 | 骨骼数 | LOD0 顶点数范围 | DrawCalls | `footGap` / `minY` | 代表尺寸 `[W, H, L]` (m) | 专项探针验收 |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| P3 | `deer` | 林地梅花鹿 | `quadruped` | 4 | 22 | 37,836 - 39,920 | 21 | `0 / 0` | `[0.575, 2.000, 1.850]` | `oral: 0`, `pinches: 0`, `posed(LOD0/1): 0` |
| P3 | `hare` | 草坡野兔 | `quadruped` | 4 | 21 | 39,896 - 41,368 | 20 | `0 / 0` | `[0.276, 0.570, 0.627]` | `oral: 0`, `pinches: 0`, `posed(LOD0/1): 0` |
| P3 | `red_fox` | 林缘赤狐 | `quadruped` | 4 | 22 | 23,224 - 26,160 | 21 | `0 / 0` | `[0.240, 0.688, 1.248]` | `oral: 0`, `pinches: 0`, `posed(LOD0/1): 0` |
| P3 | `sparrow` | 檐下麻雀 | `avian_winged` | 4 | 19 | 22,568 - 23,636 | 18 | `0 / 0` | `[0.371, 0.210, 0.308]` | `wings: [4, 4]`, `oral: 0`, `posed(LOD0/1): 0` |
| P3 | `frog` | 芦岸青蛙 | `quadruped` | 4 | 17 | 30,692 - 31,348 | 16 | `0 / 0` | `[0.306, 0.150, 0.286]` | `oral: 0`, `pinches: 0`, `posed(LOD0/1): 0` |
| P3 | `brook_fish` | 溪流斑鳟 | `aquatic` | 4 | 9 | 31,124 - 31,368 | 8 | `0 / 0` | `[0.222, 0.222, 0.480]` | `axialPinches < 2`, `oral: 0`, `posed(LOD0/1): 0` |
| P3 | `sand_crab` | 潮滩沙蟹 | `crustacean_arachnid` | 4 | 22 | 24,580 - 25,908 | 21 | `0 / 0` | `[0.425, 0.115, 0.245]` | 八足贴地 + 双螯悬抬, `posed(LOD0/1): 0` |
| P4 | `donkey` | 村镇毛驴 | `quadruped` | 2 | 22 | 41,884 - 42,724 | 21 | `0 / 0` | `[0.525, 1.701, 1.743]` | `oral: 0`, `pinches: 0`, `posed(LOD0/1): 0` |
| P4 | `cattle` | 牧场黄牛 | `quadruped` | 2 | 20 | 50,408 - 52,192 | 19 | `0 / 0` | `[0.825, 1.450, 1.800]` | `oral: 0`, `pinches: 0`, `posed(LOD0/1): 0` |
| P4 | `sheep` | 牧场绵羊 | `quadruped` | 4 | 21 | 29,828 - 38,636 | 20 | `0 / 0` | `[0.589, 0.912, 1.140]` | 含 `deep_fleece` 区域变体, `oral: 0`, `posed: 0` |
| P4 | `goat` | 岩坡山羊 | `quadruped` | 2 | 21 | 41,388 - 44,368 | 20 | `0 / 0` | `[0.560, 1.365, 1.365]` | `oral: 0`, `pinches: 0`, `posed(LOD0/1): 0` |
| P4 | `pig` | 农舍家猪 | `quadruped` | 2 | 21 | 45,580 - 46,760 | 20 | `0 / 0` | `[0.486, 0.738, 1.332]` | `oral: 0`, `pinches: 0`, `posed(LOD0/1): 0` |
| P4 | `chicken` | 庭院家鸡 | `avian_winged` | 2 | 17 | 24,784 - 27,400 | 16 | `0 / 0` | `[0.540, 0.460, 0.529]` | `wings: [4, 4]`, `oral: 0`, `posed(LOD0/1): 0` |
| P4 | `duck` | 池畔家鸭 | `avian_winged` | 2 | 18 | 19,724 - 20,380 | 17 | `0 / 0` | `[0.265, 0.380, 0.632]` | `wings: [4, 4]`, `oral: 0`, `posed(LOD0/1): 0` |

---

## 二、全量本地工程门禁验收结果

1. **`node --test tests/creature-families-wildlife-pack.test.js`**：**PASS（4/4 用例全绿）**
   - 校验 14/14 族群与 44/44 外观完整覆盖（`missing: []`）；
   - 校验全部 44 组外观在 LOD0 与 LOD1 双档下通过 `checkFamilyModel`、骨架最低骨数与 6-连通性校验、非水生生物 `footGap === 0` 且 `minY === 0`、5 组动作切片有限且互斥、LOD0 口腔/收腰/折翼/姿态探针 0 报错、LOD1 `posedJointGapAudit` 0 报错；
   - 校验全部新增包源码、测试与 QA 报告中带空格中点（` \u00b7 `）出现次数为 0。
2. **`node scripts/engineering/check-copy-and-ip.mjs --strict`**：针对全部 16 个新增源码与测试文件扫描通过，`errors=0, warnings=0`。
3. **`node scripts/engineering/check-astra-standards.mjs --strict`**：针对全部 16 个新增源码与测试文件扫描通过，`errors=0, warnings=0`。
4. **零冲突核验（`git diff --stat`）**：输出为空，所有既有 tracked 文件（含 `src/content/packs/manifest.json` 及既有 LA01 文件）保持 0 改动。

---

## 三、本地合入用 `src/content/packs/manifest.json` 注册片段

解包并将新增文件合入本地仓库后，在 `src/content/packs/manifest.json` 的 `"packs"` 数组末尾追加以下 1 条标准注册项即可启用本包：

```json
{
  "packId": "pack_fauna_creature_families_wildlife",
  "domain": "fauna",
  "packVersion": "1.0.0",
  "modulePath": "./fauna/creature_families_wildlife/index.js",
  "baseClassesUsed": [
    "NaturalFaunaSizeTierArchetypeBase"
  ],
  "polityIds": [
    "kingdom_morningstar",
    "commonwealth_copperanvil",
    "concord_emerald_bough",
    "marches_ironthorn",
    "neutral_steppe_nomad_khanate",
    "kingdom_greyharbor_south",
    "neutral_astral_monastic_order",
    "neutral_mistfen_apothecary_coven",
    "neutral_clockwork_relic_expedition"
  ],
  "enabled": true
}
```
