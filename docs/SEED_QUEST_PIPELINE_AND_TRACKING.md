# 从故事稿到玩家日志

## Session 3 从选稿到改编

阶段 A 写手交[独立小说](SHORT_STORY_CRAFT_SKILL.md)，设定编辑另交旁单。[独立编辑](SHORT_STORY_SELECTION.md)选中后，按[录用与定级](world_bible/REGISTRY_AND_SESSION3.md)核对正文版本和代表路线。阶段 B 再扩写其他可能，按需填写 [中文拆解单](SEED_QUEST_SCRIPT_TEMPLATE.md)，所有选项都写清下一场，失败也要有去处。角色声纹、三句话、处境和没人插手的结果供审稿人核对动机。审稿人遮名盲读并朗读，运行 `npm run eng:quest-scripts`。命令递归检查 `docs/quest_scripts/**/*.story.md`，也可在 `--` 后给单个文件或目录。缺卡、缺结局、分号、低龄闹剧、私有触发词或无替代物的申请会拦下。对白和结局回应合计的句号数除以逗号数超过 1.8，或单行至少三个句号且超过该比例，也须复核。没有逗号时分母按一计。

改编稿通过编辑复核后，结构化作者逐字移录到 [StoryBuilder](../src/domain/quests/seed/StoryBuilder.js)，再选数值、模型和奖励。检查器不替作者猜测剧情，也不自动改句子。如需调整文字，先修订对应的改编稿。按 [原稿](quest_scripts/examples/splitjaw_contract.story.md) 与 [pack12](../src/content/quest_packs/seed_v3_exemplars_pack12.js) 的对应关系逐篇加回归测试。

| 故事稿 | 入包位置 |
|---|---|
| 中文设定和同名旁单 | 旁单 questIds 交给对应章节，各章 worldRefs 并集覆盖全文，物品检定、交锋个体和专属需求直接引用 |
| 标题、发现、来信、指引 | title、trigger、discoverySpec，来信原句进入 sourceSummaryZh |
| 布伦、旧靴、求救信 | actor 与 terms、witness 两拍，分别保留目标、手札、物证、台词及按钮 |
| 威吓、欺瞒、潜行 | 成功分别到 witness、rescue、rescue，失败都到 ravine，数值由关卡作者配 |
| 南沟口 | combatBeat，胜到 kill，败到 rout，牧车放在该场景 |
| 猎获、救人、退守 | kill、rescue、rout，各自录入回应和余波，按得失分配奖励与当地影响 |

运行 `npm run eng:quests`、`npm run eng:quest-assets`、`node --test tests/seed-quest*.test.js`。[对照测试](../tests/seed-quest-discovery-tracking.test.js)核对示例的玩家台词、选项去向、文案和结局。新稿要添加各自的对照用例。

## 专属模型交接

先给任务物证立设定卡，专属模型请求与卡的 request、场景来源同步登记。只有当轮廓、动作或材质承载了具体证据，才在剧本末尾申请模型。结构化作者查现有目录，给 `story` 增加 `customAssetRequests`，每项包含以下字段。

| 字段 | 要求 |
|---|---|
| assetId、targetPackId | 计划交付的唯一条目和目标包，目标包可尚未创建 |
| category、nameZh | 使用[八类枚举](../src/domain/quests/seed/QuestAssets.js)及中文名称 |
| dimensionsMeters、placement | 宽、高、深各 0.01–200 米，取 dry、quay 或 slope，与场景一致 |
| styleBriefZh、dynamicHints | 用 12–500 字描述材质与轮廓。可选提示以 kineticParts、clothParts、glassPanes、waterFeatures、articulations、motionProfile 为键，值写中文要求 |
| fallbackAssetId、fallbackPackId | 启用的真实包内能构建的模型，禁止自指。原型交付后也要保留 |

在场景中追加 `requestedProp(request, x, z, 'clue')`，默认种类为 prop。普通字段始终指向替代物，customAssetRef 指向申请。不要改写已发布的场景或任务 ID。分配足够的占地和 NPC 通道，坡面、码头按申请尺寸采样。战斗布景跟随场景卸载，战术单位的行为仍由战斗系统决定。

[导出队列](voxel_v3/QUEST_CUSTOM_ASSET_REQUESTS.json)每项保留用途与状态。相同申请合并，规格冲突、缺失引用或错误替代物阻止导出。Session 2 按 [V3.2 规范索引](voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md) 制作，在自己的交付窗口登记目标包和条目，再跑两道门禁。只有目标包与条目同时匹配才是 fulfilled，pending 不阻塞任务。状态依据目录，视觉验收另做。游戏不读取导出文件，[场景加载器](../src/app/SeedQuestScene.js)在下次挂载时尝试精确克隆，缺包、缺条目、加载或构建失败都回退。调试时查看 `seedQuestRuntime.assetDiagnostics()` 中的 requestedAssetId、resolvedAssetId、usingFallback。

## 发现、接取和追踪

世界分配、系列前置、时间、行为和私有检定先于发现。用 `discoverySpec.mode` 选择来源，可加 sourceSummaryZh 作为已知消息。没有声明的旧包保留直接开启，稀有隐藏剧情默认模糊指引。

| 来源 | 首次入册 | 玩家如何继续 |
|---|---|---|
| board_notice、npc_hail、courier_followup | offered | 接受、暂缓或婉拒，北隘等紧急事件不走这条路 |
| rumor_overhear | lead | 追查来源，可由事件升级为委托 |
| object_inspect | lead | 现场调用 inspectObject，或已有查看物证行为，onInspect 可选 active |
| ambush_encounter、environmental_event | active | 遭遇或紧急事件即刻生效 |
| hidden_unique_trigger | active | 仅在发现后展示当前目标，强制 fuzzy_mystery |

告示、招呼和来信默认可拒绝，指定 canDecline 可关闭。暂缓保留原栏和来源，不开计时、不占活动位。拒绝后默认不再投递，可配置 reofferHours（1–8760 游戏小时），届时重新核验原触发条件，复用同一个机会。接受时才计算限时，世界窗口仍按真实时钟关闭。手动记录与投递也要通过导演的资格检查。

**第十二包的双入口**。首次探索拿到的消息可以先于现场物证，previewMode 指定预告来源。猎狼走告示，王庭走招呼，第二张拘票走信差，沉船走传闻。白隼号和北隘分别是隐藏发现与紧急事件。现场直接触发的旧调用仍从原拍开始，探索端由 [Telemetry](../src/app/SeedQuestTelemetry.js) 标记 previewDiscovery。告示和来信通过日志投递，不要求地图额外生成一块告示牌或一名信差。

在游戏中按 **J** 或点日志，进入任务与声望。已发现内容分为正在追踪、进行中、待接委托、线索和往事。只挂载一个可对话或战斗的前台场景，其余已接任务保留进度、地点与时钟。切换追踪时切换场景，正在交谈或交战时不强拆。第一条自动追踪，手动取消后可留空。被追踪目标完成或过期时，按最近期限、系列、独立任务顺序补位。归档区区分 completed、expired、declined。

- `seedQuestRuntime` 提供 recordLead、offerQuest、inspectObject、acceptQuest、declineQuest、deferQuest、promoteLeadToActive、listJournalByCategory、trackQuest、untrackQuest、cycleTrackedQuest 和 getTrackedQuestHud。输入任务 ID，首个接口另接收中文来源摘要。任务进度仍按实例独立结算。
- `exact_anchor` 只在已定位且同区域时显示坐标和距离，`region_hint` 只指向区域，`fuzzy_mystery` 留下调查提示。当前拍目标不能直接写谜底或坐标。未发现节点、抽取参数、战斗数据和结局条件不得交给 HUD。
- [任务服务](../src/domain/quests/QuestService.js)保存进度与公开日志，[导演和绑定器](../src/domain/quests/seed/QuestWorldBinder.js)保存私有场景、待接蓝图和拒绝冷却。按原有顺序先恢复服务再恢复导演，旧档 active 和 pausedLocal 会迁移。已过期任务只结算一次，不能领完成奖励。
