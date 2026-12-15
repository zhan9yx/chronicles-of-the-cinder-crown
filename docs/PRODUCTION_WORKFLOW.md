# 总控执行单 · 先验证玩法，再扩充素材

**主控按批次固定基线。** [Turn 10 的 A–J](ASTRA_TURN10_WORKPACKAGES.md) 保留在途写锁。同步 10B 后先跑 `npm run eng:fleet -- --wave 10b --preflight`，再从[新增十二席 K–V](ASTRA_TURN10B_WORKPACKAGES.md)派工。两批通过依赖注入独测，共享入口由主控按[全仓拆解决策](PROJECT_ARCHITECTURE_AUDIT.md)接入。Session 2 继续原波，锁住在途 ID 和文件。已验设定目录交 Session 3 开写，一名编辑管理氢模型的缺口清单。提交与推送由主控统一处理。

## 谁能写哪里

| 负责人 | 单一写入范围 | 交给下一环 |
|---|---|---|
| 主控与 Astra 合流席 | 共享入口、旧服务接线、存档迁移、主线测试与发版 | 基线版本、接口、写锁、验真日志、收件状态 |
| Astra A–J、K–V | [十席表](engineering/astra_turn10_fleet.json) 与 [十二席表](engineering/astra_turn10b_fleet.json)，各两份模块及一套测试 | 只使用本批基线和自己的文件，禁止依赖两批其他席的新文件 |
| Session 2 | 已获锁的素材文件与指定 ID。公共入口另指定一人 | 模型、纯数据声明、近远档与交互证据。禁写 AI、账户、剧情和引擎 |
| 生物专场 | 原素材席移交后的指定包，独立对话管理一族的完整交付 | 成体、形态、职阶、地域、装备与动作覆盖表，沿用 Session 2 工艺 |
| 设定编辑与氢模型 | 独占隔离分支中获批的 00/10/20/30 词条，每份文件只由一人合并 | 别名、可见线索、反例、栖地、来源与未接入项。40 层特例由编剧提案、编辑入库 |
| Session 3 | 认领的试读正文、旁单、脚本与任务文件 | 已登记事实、失败路径、可获得性、缺模请求与已核实替代品 |

所有人随工单记录 `base / owner / packId / assetId / writePaths / dependsOn / state / evidence`。按包、路径和共享生成器加锁，包含大小写与 Unicode 归一后的同名路径。一个文件有多件时串行接力，只有主控预先拆出无共享写入的独立模块才可并行。不得并发改 manifest、索引、公共模板或同一个导出文件。冻结契约和 pilot 目录始终排除。两批代码席与十个美术席分别排班。

## 素材主线与放行条件

新旧件共用 [18 构件与接入](voxel_v3_skills/18_REUSABLE_COMPONENTS_AND_ASSET_INTAKE.md)。每个合并点由主控生成一份 `eng:routes -- --json`，各席复用目录和单包预览链接，标明正式消费入口及实测状态。目录发现、世界选用、交互权限和实际获取须分别验真。

| 次序 | 任务 | 收件与下一步 |
|---|---|---|
| 在途 | [W03 收尾](voxel_v3/SESSION2_FINAL_POLISH_DISPATCH.md) → [LA01](voxel_v3/SESSION2_LARGE_BUILDING_DISPATCH.md) → W04–W13 | 沿用原 ID、负责人和检查点。LA01 十栋按十个独立模块执行。原大单在原席内拆成连续小批，逐件验收，禁止用新扫描表覆盖在途工单 |
| 收敛 | W13 合入后，在同一快照复扫全部包，加入 WP-F 几何证据、主线实测和人工复核 | 先处理构建失败、P0 和确认的 P1。可与下阶段同件合修的明确指定唯一负责人和关闭条件，未验通过前隔离该件。单纯疑点留到对应专场。保留误报复现资料，修正检测后复跑 |
| 优先一 | **独立生物专场**，先哥布林、狼、狗，再按 [17 的三列](voxel_v3_skills/17_CREATURE_FAMILIES_AND_VARIANTS.md) 推进其余 27 类 | 每类先查实模与旧档，能复用就增补。Astra 先提供生成、行为、动作选型和可测夹具。先在同一族内验完全部计划变体，再放行该族。无卡或无行为时先做无依赖工单 |
| 优先二 | **Session 2 拆件专波**，用 [16](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 先做三架、一柜、一台，再按触达量排货摊、箱柜、桌面、餐具和载具 | 有旧雕刻就提取保留，按需补背面、内腔和挂点。验证人和 NPC 争用、拿空、换货、读档与旧档迁移。并行期间不再开另一个写同包的拆件会话 |
| 优先三 | 新房、店具、公共设施和更多构件 | 单栋先交空壳和分层设计，再交室内布置、可替换货物及动态材料。按 [15](voxel_v3_skills/15_LARGE_BUILDING_DETAIL_AND_REVIEW.md) 一次验齐近中远、四面、夜景、净空和性能。无空位与操作图不做复制模板 |

AI 与交互开发、编辑和审图可提前并行。上述顺序约束批量生产。生物需要的最小穿戴和陈列样板可提前做，避免整条生物线等拆件波。沿用旧版的条目须保留 ID、预算版和存档身份。库存、权限、掉落、刷点、阵营和成长均归主机。建模席与剧情席只交数据。

### 每席上限

[两套排程器共用限制](../scripts/engineering/lib/production-load.mjs)。每个微批最多十个写入席，每席按最复杂一件定上限，不能混批稀释。

| 每席每批 | 可接工作 |
|---|---|
| 1 | 任一建筑或独立大模块、一只生物或一件变体、一套穿戴、家具、车船、机构、骨架、混合材质、交互拆件、P0 或其他复杂件 |
| 2 | 同包普通植被，任一带活动件就改为 1 |
| 4 | 同包简单小物，均无动态和交互、无 P0、单件近档不超过 60,000 顶点。若涉及工艺升级仍按 1 |

上限是派工约束。一个席次只做一个可验收单元，跨多个席次的族群由一名负责人统一收件。同包有锁就把余席转作只读复核、脚本验真或下一批备料。首轮生物建议 01–03 分别持哥布林、狼、狗的基础模型锁，04–06 各复核一个族的现模和动作极限，07–09 分别复核地域、阶级和装束组合，10 收同机位证据。遇同路径只留一名作者。下一微批再把空闲席移到已隔离的变体文件。不能让一人同一批雕完一族。

## 按合并点查历史，避免重复返工

下面是本地 `83bca46` 的实测，**不是云端 W13 后的任务量**。101 包共 2,663 件，双档无构建错误。按每件最高等级计，P0 有 71 件，P1 有 764 件，P2 有 635 件。150 件引擎或数据分流不派体素返修。交互探针提出 262 个疑点，与 P0/P1 重合 135 件，去重 962 件待对照。扫描器按新负载上限推演出的 85 组只反映旧快照与文件锁，不能追加 85 波。详见 [ID 基线](voxel_v3/turn10_debt_83bca46.json)。

- 交互线索可重叠。陈列 63、工位 72、储物用途 19、表面 40、餐饮组合 46、开合 14、货运 16、分屉复核 3。旧资产中能同时读到活动件和容量的有 3 件。尚无正式包声明新协议。缺声明和有名字都不能证明焊死。声明与用途无关也不能消掉原疑点。
- 实体生物候选 303 件，其中 18 件入口同时提供 `motionProfile` 和 `availableActions`。老骨架可能自带动作，需读实际句柄。不要把其余条目直接判为无动画。先做相同物种的旧件归并，再补缺失基类。

| 先复核的真实构件 | 当前证据与保留内容 | 交付验证 |
|---|---|---|
| [双剑雕花架](../src/content/packs/furnishings/hub_social_exhibits_and_life/mastercraftPart1.js#L227) | 托架、两层展品和小瓶画进同一格网。保留支撑和纹饰 | 独立取走两层物件，瓶子按是否可拿确定身份，背面完整 |
| [纹章陈列架](../src/content/packs/cultures/morningstar_harvest_tourney/mastercraftPart1.js#L659) | 柱架、底屉、陈列件共绘 | 取下后穿戴无底座，开屉不带动陈列 |
| [黑铁军械架](../src/content/packs/cultures/ironthorn_frostpass_garrison/mastercraftPart1.js#L813) | 横梁、长位、圆位和双屉共绘 | 五长位与三圆位独立，双屉不串货。实测相邻净空 |

### 在同一干净收件树执行

~~~sh
set -eu
export GIT_TERMINAL_PROMPT=0 GIT_OPTIONAL_LOCKS=0 GIT_PAGER=cat
out=$(mktemp -d)
git rev-parse HEAD > "$out/base"
npm run --silent eng:v3-scan -- --all-v3 --json > "$out/scan.json"
npm run --silent eng:atoms -- --json > "$out/atoms.json"
test "$(git rev-parse HEAD)" = "$(cat "$out/base")"
npm run --silent eng:debt -- --scan "$out/scan.json" --atoms "$out/atoms.json" \
  --previous docs/voxel_v3/turn10_debt_83bca46.json --json > "$out/review.json"
npm run --silent eng:debt -- --scan "$out/scan.json" --atoms "$out/atoms.json" --snapshot > "$out/snapshot.json"
echo "$out"
~~~

后续用上次已验的 `snapshot.json` 作 `--previous`。`entered` 是新进入该级，`left` 包括降级、升级与消警，`missing` 是旧 ID 消失，三者逐项查证。`queue` 中按包和 ID 归并缺陷、信号、写集与席位上限。按 [16 的六种处理结论](voxel_v3_skills/16_ATOMIC_ASSETS_AND_INTERACTION_PORTS.md) 记录证据和接手人。关单需原 ID 双档重测和目检。仅有 P2 可带同件处理，纯手工疑点由审图签收。禁止靠改名、删件、空声明、缩小尺寸或刷色消警。

执行 `eng:debt` 时追加 `--strict` 用于存量清零验收，P0、P1 或带前表比对的缺件都会返回非零。普通报告成功只表示两份清单可核对。人工疑点不会自动阻断，也不会自动获批。构建错误、筛过的报告、分流或 ID 不一致先修输入。WP-F 交付后按 ID 附加几何证据，不从置信度直接派重画。

## 词条与剧情不等建模

**继续用氢模型，但按缺口定向扩充。** 首版 65 张卡对首批 30 类命中 7 张、5 个行为键、2 个实模绑定。`2b8a439` 已有 246 张卡，命中 26 张、5 个行为键、18 个实模绑定，全部 50 对卡片资产引用均在当前可用目录中。另列 23 个旧模参考，可能与卡片绑定重合。以上只说明数据可对照，合流后仍需重新跑世界与玩法门禁。

1. 先补麻雀、驴、猪、鸭。复用 `cave_spider`、`wild_boar`、`red_fox`、`brook_fish`、`hound`，其中溪鳟和猎犬先作为本批代表。优先补其他目标的别名、活动地点、可观察行为、反例、物产、取得事件和替代来源。无有效 `SPECIES` 行为键就暂缺 `species` 字段，主控接线后再由编辑补。每轮检查重复词和反向来源，避免为颜色、地名或职阶另造物种。
2. Session 3 同步已审版本后，按 [设定与试读](world_bible/REGISTRY_AND_SESSION3.md) 先查卡再写，缺词递交编辑，其他篇继续。沿用 [v3.3](SEED_QUEST_AUTHORING_SKILL.md) 自然中文和零分号，体量按全稿汉字、单线汉字、单线场景三者同时达标。micro 需完整事件，short 1,800 / 900 / 2，medium 4,500 / 2,400 / 4，long 10,000 / 5,200 / 7。
3. 每个必经条件要能追到已接入的生产者和结果。登记掉落不等于已能拾取，模型有门也不等于可开。未验证的拿取、驯服、掉落或机关只作观察或有替代的支线。真需专模才提任务资产请求，附真实替代品。批准后按既有双阶段流程转包，保留原句。以 `eng:world`、`eng:quest-scripts`、`eng:quests` 与请求清单交叉验收。

## 过夜监看与交接

按已启用批次选 `--wave 10`、`--wave 10b` 或 `--wave all`。各席在工作树外的同一个收件目录提供各自的状态文件，两批齐开时为 `WP-A.json` 至 `WP-V.json`。主控可为各云端会话和编辑另写 `Session2.json`、`Session3.json`、`Registry.json`，仅记录真实收到的证据。文件先写临时名再原子替换，样例时间要替换为实际进展时刻。

~~~json
{"state":"working","progressAtMs":1797379200000,"evidence":"已验上屉存取与读档，下屉隔离测试中"}
~~~

~~~sh
npm run --silent eng:fleet -- --wave all --pulses "$PULSE_DIR" --include Session2,Session3,Registry --minutes 20
~~~

此命令做一次快照，接到主控现有 watchdog 后每五分钟轮询。`working` 只有新增测试、可审差异、实拍或收件才刷新，20 分钟无进展、缺件、非法或 `blocked` 返回 2。`review` 待主控验收，`accepted` 仅由主控写。先核日志和版本，保留未收差异，释放已确认移交的锁，派无冲突任务。确认旧席停止写入后才可以同基线替换。禁止重复并发写同一路径、自动清树、跳过失败或以推送成功作开工条件。监看工具不启动会话、不发消息、不提交。

W03、06、09、12、13 交累计 ZIP，LA01 另留独立检查点，依[原导出规则](voxel_v3/SESSION2_LARGE_BUILDING_DISPATCH.md)校验归档。新专场每三批及末批交一次。归档列基线、变更清单、未跟踪新文件、删除记录、测试、截图和未结项。收件锁定后继续无冲突任务，无需等待发布。

## 合流门禁

- 每席只跑其写集、独占测试和两项严格检查。主控复核首批样板、空满、远近、跨区、争用、存读和回放，再按 [A–J 原接口](ASTRA_TURN10_WORKPACKAGES.md) 和 [K–V 交叉验收](ASTRA_TURN10B_WORKPACKAGES.md) 接入。旧档未迁移前保留旧路径，不许双记账。
- 单件跑 `eng:v3-admission -- --entry ID --strict-v3`、`eng:v3-scan -- --entry ID --json`。新交互或生物件另跑 `eng:atoms -- --entry ID --require host`，物品用 `item`，生物用 `family`。大建筑还需 `eng:architecture -- --strict` 与 `--review captures`。普通基线模式不能代替严检。
- 合并点跑 `eng:health`、`eng:fleet -- --wave all`、`eng:routes`、`eng:contracts`、`eng:packs`、`eng:world`、`eng:quest-scripts`、`eng:quests`、`eng:atoms`，更新任务资产请求报告，检查变更。全体改动和新增代码跑 Copy/IP、Astra `--strict`。运行 `node --test tests/*.test.js` 与经济、库存、联机和新增集成套件，`npm run build`、`npm run build:pages`、`git diff --check`。发版前另验实机帧时与完整同屏。禁止把本地测试当成已发布记录。
