# Session 2 执行单 · LA01 大建筑精雕

**W02、W03 正常进行。W03 收件留档后插入 LA01，一次十席并行，随后继续 W04–W13。** 这次集中处理 W01 Carbon-09 原十栋。后续大建筑直接在原任务内执行 [15 首交验收](../voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md)，不再预留第二轮补细节。此文覆盖[原总表](SESSION2_FINAL_POLISH_DISPATCH.md)的大楼并件和等待规则，原 ID、原席位与禁放清单保留。主控同步工具后派发，本文不代表云端已开工。

## 为什么单独做

用户图里的喷泉中庭合院有三层水景、回廊和入口，但长墙缺少足够的进深，檐下与场地边缘也缺能读出用途的构件。W01 共用两层壳，16×20 格成块的微小明暗变化不产生承重节点和视差，旧四角花坛又已撤掉。画廊先前还漏挂了声明的玻璃和水面。前者要雕，后者由画廊统一接管，禁止补一层假水假窗。

在 5a82e25 的实网格上测得合院墙带共 217.632 m²，前、后、左、右最大低起伏方区边长依次为 2.313、6.125、3.813、1.938 m。背墙起伏覆盖 2.5%，色差覆盖却有 31%。原网格 78,956 / 48,272 顶点，近景 3 批，15 扇窗、2 个池面、4 道跌水和 1 道水柱挂齐为 79,058 顶点、6 批。这里有预算做真正的结构，不追求把预算用满。实机帧时另交。

## 十席边界和交付

运行 `npm run --silent eng:architecture -- --dispatch` 取精确路径。全部在 `src/content/packs/settlement_layouts/world_event_and_estate_blueprints/` 下，每席只写 `la01_<下表后缀>.js`，目标 ID 为 `c9_blp_<后缀>`。各模块独立导出 `build(id,ctx)`，按旧描述符交回 handle，另导出实测 `spec`，含原表需要的 plan、origin、span、treads 和入口尺寸。不得互相导入或反向导入 mastercraftPart 文件。开工前主控统一准备只读公共构件与测试入口，只有主控可改 mastercraftPart1.js（01–07）和 mastercraftPart2.js（08–10）的路由、测量与碰撞映射。仍由原入口保留 contractBudget、释放和 shellSpec。共享代码抽取由主控先做等价性测试，提交前禁止十人同时改工厂。

| Carbon | ID 及文件后缀 | 当席必须看见的功能与结构 |
|---|---|---|
| 01 | vineyard_estate_manor | 葡萄架斜撑接柱脚、压榨卸货口、后坡酒窖门与车辙。分开主人入口和运桶坡道。 |
| 02 | windmill_granary_estate | 粮袋吊台、挑梁、卸粮溜槽、粮仓百叶。保留 11 窗及转子，整周测檐口净空。 |
| 03 | fountain_atrium_courtyard | 主入口门套、侧廊石拱和柱脚分级，背墙做检修廊与引水口。恢复有树冠的角隅种植池或同等遮阴座区，留轮椅和行人转身位。保全 15 窗、7 水、池口与屋顶视线。 |
| 04 | seaview_tavern_branch | 观海退台、抗风斜撑、送货栈门与排水沟。保留 15 窗、5 布，检查风向和室内采光。 |
| 05 | waterwheel_smithy_branch | 受水槽、轮窝、轴承与传动间对齐，炉烟口穿屋，用水痕和烟灰区分湿侧与热侧。留出轮周净空。 |
| 06 | glasshouse_tea_parlor | 温室退台、通风脊、檐沟入蓄水罐，茶座有遮荫。至少 16 片真玻璃，侧街仍能看进架间。 |
| 07 | antiquarian_tome_branch | 靠背阴侧开高窗、挑檐防雨、干燥抬脚与装书门，阅览凸窗与后库不同。 |
| 08 | redredged_canal_watermill | 新旧驳岸错台、闸槽、旁通泄水和检修栈道。保留水轮，水下基础落到底。 |
| 09 | lantern_gala_tavern | 挂灯梁、绳扣、可收幕、后勤楼梯和侧巷出入口。保留 12 窗、5 布，夜间检查灯光层次。 |
| 10 | pennant_guild_exchange | 人行阶与货运坡道分流，议价回廊、封印柜台、侧面货栈与旗座。保留 14 窗、5 布，四面重测。 |

每位先做一处完工开间，由下一席按 01→02→…→10→01 交叉复核，随后同席做完整栋并收口。安排工作量以用途、开间数和四面实拍为准，先保证完整制作与审图时间。相邻十栋不能共用一套体块只改颜色。跨 256 格或有独立翼的建筑拆到下个空闲席，各分翼独立文件，主控验整座。历史每席最多 12 件清单只表示欠项归属，不能直接用于大楼并件。新的扫描排期和精修排期对 medium_building、major_landmark 或墙带总投影 ≥120 m² 的条目自动独占一席。同包共享文件仍按波互斥。以本轮全量结果做容量演算，若把全部工单从头重排，会得到 41 组十席，其中 310 席独做建筑。这是并件成本对照，不追加 41 波，也不覆盖云端在跑的总表。

## 余项归属

全量 2,663 件双档构建零错误。398 件建筑分类中，5 个布局沙盘已分流，393 件实物有 227 份可测墙带，166 件缺通用墙带证据，含开放结构，不能据此判优。新规则报 23 件 P1、176 件 P2。LA01 含 9 件 P1 和水磨 1 件 P2。其余 P2 随原工单实拍复看，不整批重派。另 14 件 P1 落位如下，主控按文件锁串行领下一栋，禁止并发改共享文件。

- W01-02 的 `c1_civic_astral_orrery_alchemical_spire`、`c1_civic_greyharbor_gantry_drydock_shipyard` 归原包复核，最迟在 W07-03 同包交接前关闭。W01-05 的 `c6_guild_` 前缀六件 `alchemist_retort_workshop`、`bounty_board_hall`、`caravan_customs_hall`、`cellar_brewhouse_hall`、`frontier_camp_cabin`、`stone_windmill_gristmill` 由原包负责人列入 W04 起空闲席队列。每席一次一件，先确认当前包无锁再领取，逐项关闭。
- W04-04 原单 `c9_dws_enc_cliffwall_cantilever_lodge`、`c9_dws_enc_geode_scriptorium_vault`，W05-07 原单 `c4_mf_prem_alembic_elixir_apothecarion`，W07-03 原单 `c1_civic_brocade_silk_couture_atelier`，W12-01 原单 `c9_dws_enc_sanctum_bronze_vaulthouse`，W12-08 原单 `c9_blp_wheatsheaf_festive_hall`。直接并入该栋首交验收。
- 另请原生物席复核包内座头鲸、赤鳞飞龙。双档关节姿态探针通过，口腔探针仍报透空、下颚后缘拉裂，飞龙另报内雕不足。按 04、11 对**包内 ID** 实拍张口与闭口，核对语义材质和几何再判。核心样板的截图不能代替包内版本。此项不占 LA01 建筑席。

## 不等待提交

1. 每席做完或遇共享依赖即交模块、测量、收件状态和证据目录。主控滚动接线，冲突件标明阻塞路径和所有人，先排其他无锁任务。严检失败留在本席修正，不得把待审件标成完成。权限、凭据、提交和推送都不参与排队，不弹窗、不远程操作、不清工作树。
2. 按 [15](../voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 逐件验收。全十栋接齐后主控跑 `npm run eng:architecture -- --strict` 和 `npm run eng:architecture -- --review captures`，再跑 eng:contracts、eng:packs、eng:quests、eng:world、eng:quest-assets、两项严格检查、相关测试、两种 build 与 git diff --check。截图与回执随交付物保存。未通过不得发布。主控锁定变更后，其他席继续无冲突工单。
3. W03、06、09、12、13 仍按 [原 ZIP 流程](SESSION2_FINAL_POLISH_DISPATCH.md) 留累计包，另留 LA01 独立检查点。若 W03 尚未合入，必须从同一干净基线出累计包并注明已包含 W03。以下只打包 LA01 文件，在独立工作树根执行，证据目录另附。失败就保存日志、排查当前件，不让其他席等待。

~~~sh
set -eu
export GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 GIT_PAGER=cat
git --no-pager -c core.fsmonitor=false status --short --untracked-files=all
git diff --check HEAD
out="$PWD/../session2-LA01.zip"
test ! -e "$out"
list=$(mktemp)
npm run --silent eng:architecture -- --dispatch | node --input-type=module -e '
import { readFileSync } from "node:fs"
const rows=JSON.parse(readFileSync(0,"utf8"))
console.log([...new Set(rows.flatMap(x=>[x.module,x.coordinator]))].sort().join("\n"))' > "$list"
test "$(wc -l < "$list")" -eq 12
while IFS= read -r file; do test -s "$file"; done < "$list"
zip -q -X "$out" -@ < "$list"
unzip -tq "$out"
shasum -a 256 "$out"
~~~
