# Gemini Web Session 2 体素改造交接

开工前先查 [18 固定构件与素材接入](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md)。复用结构与材质，独立交付可取物件。收件时核对单包预览、精确引用和实际使用位置。

执行顺序与工作量见[总控执行单](PRODUCTION_WORKFLOW.md)。在途工单保留写锁，W13 后复扫，再按[生物基类](voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md)、[原子拆件](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md)、新房与构件依次放行。

当前按 [精修总表](voxel_v3/SESSION2_FINAL_POLISH_DISPATCH.md) 与 [LA01 大建筑专波](voxel_v3/SESSION2_LARGE_BUILDING_DISPATCH.md) 执行。大建筑按 [15 首交验收](voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 一席一栋。以下为早期改造档案。

第一阶段已经交付 11 个生产样板。下一阶段在 [分轮表](voxel_v3_waves/wave_schedule.json) 逐项完成其余 2,650 条，遇到金样时只复测，不覆盖。完整名单含 100 包、2,661 项、160 个任务。按条目选 Skill，primary 只用于安排顺序。

## 轮次

| 轮 | 任务 | 条目 | 主要类别 |
|---|---:|---:|---|
| 01 | 10 | 152 | 建筑与室内结构 10 |
| 02 | 10 | 195 | 建筑与室内结构 10 |
| 03 | 10 | 175 | 建筑与室内结构 1、餐饮与小型遗物 9 |
| 04 | 10 | 181 | 餐饮与小型遗物 10 |
| 05 | 10 | 163 | 餐饮与小型遗物 10 |
| 06 | 10 | 172 | 餐饮与小型遗物 10 |
| 07 | 10 | 168 | 家具与陈设 8、生物与骨骼 2 |
| 08 | 10 | 163 | 家具与陈设 5、生物与骨骼 5 |
| 09 | 10 | 171 | 生物与骨骼 10 |
| 10 | 10 | 174 | 生物与骨骼 3、植被与地貌 7 |
| 11 | 10 | 170 | 植被与地貌 10 |
| 12 | 10 | 166 | 植被与地貌 8、装备与服饰 2 |
| 13 | 10 | 165 | 装备与服饰 10 |
| 14 | 10 | 120 | 装备与服饰 10 |
| 15 | 10 | 136 | 载具与机构 1、装备与服饰 9 |
| 16 | 10 | 190 | 装备与服饰 9、载具与机构 1 |

## 每轮启动

由协调者在干净的集成分支执行。将 W 改成上表的轮号。远程操作只在 Session 2 已获发布授权时执行。

```sh
git pull origin main
export W=1
cat docs/SESSION2_VOXEL_V3_REFACTOR_MASTER_GUIDE.md
cat docs/voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md
node scripts/engineering/plan-voxel-v3-waves.mjs
node -e 'const w=require("./docs/voxel_v3_waves/wave_schedule.json").waves[+process.env.W-1];console.log(JSON.stringify(w,null,2))'
```

把 assignments 的十个对象原样分给十个并行 Carbon，各用独立工作树。每人只接一个 packId，最多 25 个 ID，仅读写自己任务中的 writePaths 清单所允许的文件，其他路径只读。上级目录授权不递归。单包超过 25 条分跨轮次的 part。52 条和 54 条各分三轮。角色、物品、船只在同包时分别读下表对应文档。禁止改合同、清单、共享内核、其他人的文件和两个 pilot 目录。需要公共变更时交协调者单独处理。

| byCategory | Skill | 金样生产 ID |
|---|---|---|
| `buildings_and_architecture` | [建筑与室内结构](voxel_v3_skills/01_SKILL_BUILDINGS_AND_INTERIORS.md) | `c1_rural_shanty_thatch_lean_to_hovel`、`c1_rural_emeraldbough_apiary_curved_lodge`、`c1_lab_monster_chef_ironpot_safehouse` |
| `small_props_culinary_relics` | [餐饮与小型遗物](voxel_v3_skills/02_SKILL_SMALL_PROPS_FOOD_AND_RELICS.md) | `c2_dish_feast_greyharbor_seafood_paella_pan`、`c2_relic_ss_golden_kingdom_sunken_scepter` |
| `furnishings_and_interiors` | [家具与陈设](voxel_v3_skills/03_SKILL_FURNITURE_AND_DECOR.md) | `c4_eb_furn_moss_canopy_cradle_daybed` |
| `creatures_fauna_and_pets` | [生物与骨骼](voxel_v3_skills/04_SKILL_CREATURES_RIGGING_AND_ANIMATION.md) | `c7_apex_frostwing_icedrake`、`c10_amb_forest_sika_deer` |
| `flora_and_landforms` | [植被与地貌](voxel_v3_skills/05_SKILL_FLORA_AND_LANDFORMS.md) | `c1_flora_spring_blossom_cherry_tree` |
| `weapons_tools_and_wardrobe` | [装备与服饰](voxel_v3_skills/06_SKILL_WEAPONS_TOOLS_AND_WARDROBE.md) | `c6_mhg_wep_frosthorn_greatsword` |
| `vehicles_ships_and_mechanisms` | [载具与机构](voxel_v3_skills/07_SKILL_VEHICLES_SHIPS_AND_MECHANISMS.md) | `c11_veh_arched_merchant_wagon` |

## 发给每个 Carbon 的工作指令

> 先读本指南、自己的任务 JSON、核心准入表、byCategory 的每个 Skill 和金样实现。先构建旧件记录 LOD0 与人体尺度。仅在分配文件中改造指定 ID，保留兼容版本、导出、注册、图标和交互。保持材质结构、负空间和近远景辨识度。用画廊检查外观、剖切或全部运动状态。不要把第一件复制成整个包，不将未通过条目标成通过。提交时只含自己的路径，回传提交 SHA、逐件结果、问题和前后对照。禁止并行推送 main。

把 A 改为分配编号。以下命令在同一 shell 运行，先检查本轮，再运行整包。命令中的 PACK 来自已分配的任务。

```sh
export W=1 A=Carbon-01
assignment() {
  node -e 'const t=require("./docs/voxel_v3_waves/wave_schedule.json").waves[+process.env.W-1].assignments.find(a=>a.agent===process.env.A);console.log(process.argv[1]==="ids"?Object.values(t.byCategory).flat().join("\n"):process.argv[1]==="paths"?t.writePaths.join("\n"):t.packId)' "$1"
}
PACK=$(assignment pack)
assignment ids | while IFS= read -r id; do
  node scripts/engineering/check-voxel-v3-admission.mjs --pack "$PACK" --entry "$id" --strict-v3 || exit 1
done
node scripts/engineering/check-voxel-v3-admission.mjs --pack "$PACK" --strict-v3 --json > "/tmp/v3-$W-$A.json"
npm run eng:packs
git diff --check
git status --short
```

每个 part 都跑整包。前置 part 只允许同包后续 part 中仍未改造的 ID 失败。对照失败列表与剩余 ID，金样、已交付 part 或本轮 ID 有任何失败均退回。最后一个 part 必须整包零失败。未完成的包只报告阶段进度。零几何的 narrative、区域索引和配方保留原数据能力。需要展示件时加独立的 V3 视觉路径，不能把零几何计作通过。非住宅设施需先确定确切用途。若当前住宅验证不适用，先记录失败并由协调者增加相应结构的专用测试，不得套住宅壳或静默跳过。

## 合并、发布与回执

每人确认变更后执行下列命令。独立工作树内同一文件不应夹带无关改动。

```sh
assignment paths | while IFS= read -r file; do
  if test -f "$file"; then git add -- "$file"; fi
done
git diff --cached --check
git diff --cached --stat
git commit -m "voxel v3 wave $W $A $PACK"
git rev-parse HEAD
```

协调者按 Carbon-01 至 10 的顺序将通过复核的十个提交 SHA 每行一个写入 `/tmp/v3-$W-shas`。同一仓库的工作树共享提交对象。在集成分支执行以下整轮验证。复查所有本轮最后一个 part 的整包报告，确认当前分支就是获准更新的 main，只有全部满足后才推送一次。

```sh
set -e
test "$(wc -l < "/tmp/v3-$W-shas" | tr -d ' ')" = 10
git cherry-pick $(cat "/tmp/v3-$W-shas")
node scripts/engineering/plan-voxel-v3-waves.mjs
node scripts/engineering/check-voxel-v3-admission.mjs --exemplars --strict-v3
node --test tests/voxel-v3.test.js
npm run eng:contracts
npm run eng:packs
npm run eng:copy-ip
npm run eng:astra-standards
npm run build:pages
git push origin main
git rev-parse HEAD
```

回执应含轮次、10 个 SHA、合并 SHA、按包本轮通过数与累计通过数、遗留 ID、最高 LOD0/1 顶点及绘制数、剖切和运动的实测记录、六项门禁结果及推送回执。发现冲突先停并比对 writePaths，禁止强推。最后跑 `node scripts/engineering/check-voxel-v3-admission.mjs --strict-v3 --json`，保留全部失败行。排期完整性和模型验收率分别报告。

需要调整计划时，由协调者在独立变更中运行 `node scripts/engineering/plan-voxel-v3-waves.mjs --write`，审查差异并重新校验。正常执行期间不重排已分派 ID。
