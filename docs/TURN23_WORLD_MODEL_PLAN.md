# Turn 23 The Seed 世界模型实施方案

## 1. 目标、交付与责任

基于 `e88e5f57` 加 WP-22AK 待合改动。先合入、锁定实际 SHA，再取分支。本文件是实施契约，以下方法除标明已有者外均为拟增接口。现状证据见[总控 AK](PRODUCTION_WORKFLOW.md#turn-22ak)。[逐席派工表](engineering/astra_turn23_fleet.json)给出精确文件、先决席、示范、命令与写权。表内短号均指 WP-23 同名席，路径相对仓库根。

**要交付的游玩结果。** 玩家能从设置主动开启新单机的居民和生态，进入世界遇见居民、谈话、吃饭、即时作战并读档。另开协商成功的房间，两人争取同一名居民、结算个人报价，在断线后恢复到同一公开世界。宾客不可写主机世界，回单机时库存、招募和私密对话不串档。优先打通这条路径，性能与装载并行。建筑、主城和素材生产均不占本轮实现席。

| 波 | 席数 | 交付 |
|---|---:|---|
| 1 | 18 | A–K 启动、协议、区域、战斗、传输、渲染输入、回归与指标，L–R 七包 |
| 2 | 16 | S–AA 设置、能力协商、公开流、战线、HUD、天空雨幕、居民资格、回环探针，AB–AH 七包 |
| 3 | 13 | AI–AN 仲裁、个人交易、大气、预览、会话控制、招募与遭遇，AO–AU 七包 |
| 4 | 3 | AV 主机，AW 应用与面板，AX 通用入库精度门禁 |
| 5 | 2 | AY 真回环与长时恢复，AZ 主循环和生命周期 |
| 6 | 1 | BA 单线程 Astra 只接最终入口、验证调用和记录结论 |

宿主在隔离 share 中按波派 52 个本地 Neon 席，不设四席上限。波内通过下列固定窄接口与夹具并行，不等待同波代码。只读引用后来才修改的文件时以当前合入版为准。前波合入且宿主核完锁差、变更摘要、针对性测试、双严检才开下一波。遇阻给出路径、行号、输入和实际拒因，退原锁，禁止顺手越锁。宿主按席保存基线、本次结果、导出名到非测试调用点以及反例。Astra 看摘要与必要接口，不逐行重审。锁文件列出可写上界，无修改需求不产生空 diff。重型测试、构建和硬件采样归宿主统一串行。

**共用规则。** 外部输入只读自有可枚举数据字段。限定普通记录、稠密有限数组和规范 ID，拒绝 getter、危险键、循环、超限、隐式数值转换和不明版本。不改 `src/contracts/**`、`dispatchedAnnotations.json`、manifest、路由旁单或全局配置。可失败读写返回 `{ok:false,reason}`，已存在的错误码和异常契约沿用，不在边界吞错重试。跨域写只许同步准备，有效期内提交一次。未应用步骤用 abort，已应用步骤逆序 rollback，清理失败和原错并报。公开视图与私有保存点分离，资源借用者只撤订。跨文件接口必须有真实生产调用或明确的下游席和触发时机，终审只被测试引用即退回。

## 2. 新世界、默认策略与主循环（A、S、AM、AZ、BA）

当前浏览器入口 `src/main.js` 直接 `new CinderCrownSteamApp()`，构造器能接 `worldPorts`。现有 `SeedSession` 已负责配置、保存及兼容判定。保持一个解释器和一个会话时钟。

1. A 实现 `resolveWorldLaunch({mode,saved,requested,capabilities})`。mode 为 new、restore 或 room。返回 `{ok:true,seed,local,blocked:[{key,reason}]}`。seed 仅由既有配置挑选，未配置保持 undefined，不在存档写空对象。local 只含本次许可和可用性，服务、函数、模型地址均不入存档。能力来自应用实装、主机协商和已核验依赖，URL、档案、客户端提交的同名布尔量无授权作用。错误类型或身份冲突拒绝整个请求，单项不可用需显示原因，不能静默降档后覆盖存档。
2. S 让标题和设置都有可见入口。`createWorldOptionsView({read,apply,revoke,close})` 展示当前值、生效范围和拒因。首批只给新单机选择现有 `residents/ecology/tactics/dormant` 及独立本机对话许可。明确显示 trace、成长子项、联机、表面、植物、Worker 的当前状态和依赖。存档恢复以原世界为准，绝不因勾选自动滚人口或启用成长。旧档若申请迁移，先走原兼容 review 和显式确认接口，缺已验证映射则只读原配置或拒绝，不能重建分支偷换存档。房间功能另按 §3 协商。
3. AM 的 `createSessionPlayControls(game,deps)` 返回 `openOptions/prepareLaunch/bind/tick/revoke/dispose`。prepareLaunch 生成候选 `{ok,ports,abort}`，不覆盖外部注入。BA 在真实新建、读档和建房前接入，先跑 `validateSeedEntry` 及原世界预检，再交换当前选项。失败保留原会话和 UI。无明确选项时沿用旧传参，恢复时不可令上个单机的开关污染下个档。网络实验入口沿用显式尝试路径，不能靠存档或打开面板自动连线。
4. AZ 的 `bindWorldPlaySession(game,controls)` 按 sessionId、worldId、actorId、roomId、epoch 绑定，返回 `refresh(frame)/openResident()/dispose()`。英雄和场景未就绪时不安装写端。切换顺序为使旧租约失效、取消 HTTP/输入/订阅、清空临时视图、按新权威重建。BA 在主入口负责实际持有和释放，在线互动键只进 AW，离线仍进原 `residents.open()`。从标题、死亡读档、切区、退房到退出重复进入，监听与定时器必须回到基线。
5. 原 `SessionFrame.begin → 移动/地形 → finish` 保持。finish 仅在同代同 frameId 消费一次票据，原 `tickUnifiedWorld` 后刷新显示。模拟用原时钟，暂停/过场/地下按原调度，联网只由主机 gameplay tick 写入，禁止在 UI 或补帧再 tick、扣费、抽 RNG。测首尾错配、重放、乱序、前台恢复、房间角色切换和相同总步长拆帧。

**开关验收。** 先提供可用入口，保留省略等于关闭。显式打开要看得到实际差异和失败原因。任何拟改默认值须另交新旧档回放、迁移与可撤销性、真实设备帧时和内存、失败降级、线上兼容及实玩证据。未齐保持关闭。网络、LLM 和涉及个人数据的许可必须主动选择。默认不发请求、不搜模型、不进房、不挂站址。扩展包双闸维持 false。

## 3. 房主居民、长期同步与恢复（B、K、T、U、Z、AA、AI、AJ、AN、AV、AW、AY）

### 3.1 一份协议，一次裁决

- B 定义 `RESIDENT_FEATURE='resident_actions_v1'`。复用 `COMMAND_SUBMIT/RESULT`、`PEER_SYNC_FRAME`、现有重连与补帧信封。命令走 `session.submitCommand('resident/interact',payload,options)`，原信封负责 commandId、发送者、序号与鉴权。使用现有可扩展字段；若冻结校验器不能承载，保留拒绝、返回证据，禁止私扩协议、复用无关区域操作或原样广播私有对象。
- `readResidentIntent(raw)` 产规范 `{v:1,npcId,verb,expectedRevision,...}`。talk、recruit、leave、fight 不接受结算量。trade 按 `action:'quote'|'accept'` 分开，询价仅选目录行、方向和正整数数量，确认只带 quoteId。不得携带身份、价格、命中、友好度、任务结果、职业、掉落、AI 文本或授权。额外字段、错版本、非法组合与危险嵌套都拒绝。
- T 的 `residentAgreement(peerId)` 取握手版本、双方 supportedFeatureIds、已准入身份、正确 world/room/epoch 与主机服务能力的交集。无端口不宣称，失效先停写再清视图。旧客仍可走原兼容房间，不能接收新字段或以旧入口绕过。能力变化须重新协商。房主本地操作也走相同仲裁，禁直接调用原单机 act。
- AI 的 `createRoomResidents({admission,authority,stream,clock})` 提供 `prepare(envelope,peer)/project(peer,cursor)/invalidate(scope)/dispose()`。AV 在原主机仲裁串行段内调用。去重键包含世界、房间代、已认证角色和 commandId，另存规范输入摘要。相同重放返回原私有收据，不再检查已变化的 NPC 后重扣。异载冲突拒绝，裁剪后用序号水位拒旧命令，不能把重连当成新账。网络断开不撤销已提交事实。
- 新写先核身份、范围、订阅和当前修订，再同步准备 `{ok:true,commit,rollback,abort,publicRows,privateResult}`。提交点前完成可失败的校验与投影，commit 复检基础修订，成功只发布一次。二次发送仅重发投影。原服务保存点、会话 revision、去重和公开行须一致。失败注入覆盖准备末尾、扣款后、登记后、发送前后。传输失败走补帧，不回滚已提交世界。发送者才见确认、价格、余额及错误细节，旁观者只能看到公开变化。

### 3.2 领域端口与交互

| 席 | 生产接口与状态 | 拒收与复测 |
|---|---|---|
| Z | `ResidentInteractions.bindRoomAuthority(ports)` 返回可撤销的 `read/prepare/sample/dispose`。以主机实体、位置、视线、楼层、任务保护、状态与 NPC 修订读取 eligibility。复用单机规则与确定性谈话，房间工作集与离线实体分开 | 房间直调 act、个人交易旧入口仍拒。不能把访客替换成 party[0]。验证失联、墙后、离层、已死亡、过期、任务锁。LivingNpcEngine 已支持 wrappedTarget 与 useDefaultPolicyExtras，先测后判，不重写 |
| AJ | `createResidentTradePort(services)` 依原价目、库存、账簿和交易协调器实现 quote、prepare、invalidate、dispose。私有报价绑定世界、买卖双方、NPC、物品与数量、币值、库存版本、过期时间，沿原货币精度与时限 | 两客抢最后一件只能一人成功。余额、货物、关系、回执原子提交，背包满、过期、错人、改价、额度或回滚能力不足均零变化。地区市场继续走原入口，禁报价造货 |
| AN | `createResidentPartyPort(services)` 提供 prepareRecruit、prepareLeave、prepareFight、disconnect、resume、dispose。按实际招募资格、同伴上限和阵营预留席位，记录来源、归属、位置和撤销信息。提交后移除原场景实体，主机遭遇只建一次 | 抢占、满席、战斗锁、任务保护均拒。按既有 reconnect vault 保席，重连复归，超时或离队归位一次，已死亡不能复制。4 人连接上限与 24 单位战斗容量分别检查。仅房间内有效，不写单机队伍或永久护照 |
| AW | `createRoomResidentBinding(game,{session,residents,services})` 返回 `open/refresh/dispose`。host 组装 Z、AJ、AN，guest 只用已验公开页。使用 `session.bindResidents(binding) → off`、`residentState()`、`submitCommand` 三口，AV 与 AW 以同一接口夹具并行 | 聊天、确认报价、招募/离队和交战显示等待、成功、拒因，回包前不改本地钱物。未准入、失焦、重连中禁止提交，无服务则明确禁用对应动词。禁止切回单机点击 |
| AV | 原 `createMultiplayerRuntime` 注入可选居民绑定，HostAuthoritativeSession 独占准入、执行、回执投影、补帧和撤订。房主只按现有时钟采样一次，宾客不跑脑、不获私账 | 保持原多人、任务、植物、Raid、单机保护和战线禁写。禁用时包结构逐字段不变。断线期间禁写，旧重连凭据和旧回包无效 |

### 3.3 水位和真实断线

U 的 `createResidentStream({scope,limits,visible})` 提供 `publish(tick,rows)/page(peer,cursor)/apply(page)/reset(scope)/dispose()`。scope 至少含 worldId、roomId、epoch 与完整区域键。B 的 `readResidentPage` 校验 `{v,scope,kind,base,revision,tick,rows,removed,...}`，kind 区分完整投影和连续差量。行按 npcId 稳定排序，仅含 id、公开状态、位置、必要动作和修订。不得含护照、隐藏关系、完整背包、报价、记忆或日志。主机维护有界环与每订阅可见集，记录进入、变化、移除，沉默帧不伪造变化。不得让过滤掉的私有操作形成公开缺页。水位独立于战线和区域 store 修订号。

沿原网络预算限制行数、页字节、积压与历史，配置不足拒启动该能力。完整快照分片需同一基准、编号、总片数和一致性摘要，收齐再原子交换。不动当前可见集直至校验成功。重复无副作用，缺页、改哈希、异代、超窗或订阅变更申请新快照。重连先验证原 vault、主体和订阅，再恢复 checkpoint、追尾、比摘要，成功后才开放命令。时钟回退不得复活已删居民。长期验收比较主机对该客的投影和客端结果，不能拿整个主机私有哈希比对。

K 负责 TransportLayer 的代际、单个在途连接、重试与释放。主动退出、认证拒绝、瞬断、销毁分开处理，旧 socket 的 close/message 永不推进新代。AA 用 `startLocalRelayServer({host:'127.0.0.1',port:0})` 和 `forceDisconnectPeer` 验真实 socket 关闭及重拨。AY 再跑生产会话、双客和真实应用桥。短自检、`--loopback`、宿主 `--soak` 分开列证。长测跨至少两次历史裁剪，包含换区、重复请求、丢确认、失效令牌、主动退房与无幽灵席；列收发计数、水位、摘要、内存趋势和资源回收，不打印令牌。真回环不代签用户设备物理断网。

## 4. 区域隐私与战线读档（C、V）

AK 复现共享区域补帧操作顶层含贡献者 passportId。payload 不含护照，整帧未见领奖凭据或日志，三者要分别断言。禁仅检查 payload 后宣称完成。

- C 在 `RegionDeltaStore` 增实例 `readContinuity(regionKey,{epoch,revision,stateHash})`。校验完整世界、域、层和区域，借现有 revisionHashHistory 校验同点或连续后继。回冻结 `{ok,continuous,reason,epoch,revision,stateHash}`。不得 ensure、补历史、返回 Map 或触发订阅。哈希冲突、跨 epoch、历史裁剪和冷存储分别给因，无法证明就不续写。
- 比较贡献者、另一参与者、无关订阅者和退订者的首发、追尾、压缩 checkpoint 与 reconnect。可选身份字段在对外复制处按可见性省略，保持原 opId、revision、事实、承诺与验证链，原始 store 不变。不可把不可见身份拼进字符串、ID 或调试字段。不得无差别删除其他域公开玩法需要的 actor。若原协议要求保留归属，V 在 `WarfrontTransaction` 新写入端仅留必要公开事实，私有归属留原收据；历史帧无安全投影时拒发，不篡改原哈希。
- V 让 `WarfrontSlice.js:809` 只借上述读口，去掉 `store._regions` 依赖。缺口、冷档和不可验证区保留待恢复片并停写。对 `validateWarfrontRegionPort(port,expected)`，省略和空普通对象等价，只有显式字段才要求匹配。显式无效值不视为省略。重放同命令不再增贡献、发奖或跳过锚点。房间战线继续禁写，另待共享版本流和隐私验收。

## 5. 战斗操作可达性（D、W、AM、BA）

1. D 的 `createEncounterControls({read,submit,move,switchMode})` 暴露 `snapshot/selectSkill/target/confirm/cancel/changeMode/dispose`。read 给出 sessionId、encounter epoch、mode、当前可控 actor、技能、目标及部位、可走点、ready 结果与 busy。snapshot 只为界面，不能把界面传来的阵营、消耗或伤害当实参。草稿状态依次为空、已选技能、目标就绪、提交中、已接受或明确拒绝。允许重新选目标，取消只清未提交草稿。战斗结束、切角色和世界换代清空。
2. W 的 `hud.bindEncounterControls(controls|null)` 挂操作条、当前目标、冷却、暂停、拒因和取消。按已有焦点管理与意图优先级注册，不抢打字、弹窗、拖动和快捷键。切换 TURN_BASED、REALTIME、ACTIVE_PAUSE 走原 switchMode，沿用 Shift+Y/P。轮次过渡、busy、死亡、离线失权均不可强切。禁 UI 创建战斗时钟。
3. AM 注入实际回调。BA 把确认接到 `main.js::_performCombatOrExploreAction` 中 `battle.play(actor,def,targetUnit,targetPoint,resolveImpact,present)` 的原结算路径，保留影响和演出回调。只在一次成功调度中分配 commandId，不能先 submit 又 play。复检 `HybridEncounter.ready`、目标和资源。部位、组合等只有在该生产路径可透传时才可选，否则显示不可用，不把部位静默改成全身。移动使用原校验，排队动作不抢发动画。房间保留 OnlineCombatView 和主机权威，未支持的实时命令禁用。
4. 反例包括无人选中、目标同帧死亡、释放后点击、双击、重入、暂停排队再恢复、冲突按键和抢占模态。成功需验原战斗队列、资源、命中事件与伤害只变一次，并有 HUD 反馈。仅按钮变色拒收。

## 6. 本机对话（E、S、AM）

- 保持 `LocalNpcLlmAdapter.suggest` 立即返回确定性台词，候选仅供下一次展示。配置从本机设置经 AM 注入既有 `worldPorts.llm`，已显式关闭 dialogue 时不能被新设置偷偷覆盖。模型选择、量化和分发不在本轮。E 首条可运行链路采用现有允许的 ollama 本机接口，用户指定已安装的模型名。其他提供方没有实际解析器时禁用并给原因。
- `createLocalDialogueTransport({fetchImpl,provider,endpoint,model})` 返回 `transport({provider,endpoint,body,signal,redirect,onFirstToken}) → Promise<string>`，最终解析值为 JSON 文本。对照原始和解析 URL，仅允许回环字面量、显式合法端口、固定提供方路径（首条 /api/generate）。禁 userinfo、别名改写、查询、片段、跳转和跨地址重试。只 POST，redirect 为 error，credentials 为 omit，禁止缓存与引用来源。页面策略或 CORS 不允许时回规则台词，不放宽宿主安全设置。
- 调用前复核开关、会话和终止信号。只传经原适配器筛选的风格、准许事实、记忆与回退句，删除玩家原文和可识别身份。请求体原输入限 550 字符。包装固定模板、模型名、结构化 JSON 请求及非流式模式，分块限量读取外壳，首个有效非空模型内容才通知一次。检查 HTTP 状态、内容类型、终态、截断、异常外壳和回复上限 1024 字符，禁止透传工具或任意字段。最终 `{lineZh,intent}` 仍过原前缀、42 字、事实及意图库校验。
- 沿原首内容 600 毫秒、总计 1400 毫秒与性能门槛，不重复设延长超时。战斗、在线、忙碌、切人、撤销、退场时主动 abort 并取消读流，失效代零展示。保留 beginSession/endSession、peek/take 与 invalidate 语义。请求失败不改变 NPC 决定、奖励、关系或 RNG。测试临时回环 HTTP 正常、超限、重定向、慢响应、断流、撤销；无模型真机数据只能签传输。

## 7. 表面帧和真实预览（F、J、X、Y、AK、AL）

F 的 `projectAtmosphereInputs(frame,options)` 从已验证 SurfaceFrame 读 tick、seconds、tier、sunDirection、ambientC、heatC、wind.x/z、rain01、shelter01，输出冻结投影和逐项许可。不开启不改变旧输入、材质、序列化或质量选择。不生成第二时钟。AK 从 AtmosphereAndWeather3D 原帧消费点调用，按同 tick 和配置代去重，调用 X、Y，逐项报告 `{id,enabled,applied,reason}`。BA 只传本机显式选项，未配置保持旧分支。

| 原缺口 | 生效判据 | 拒收 |
|---|---|---|
| atmosphere_thermal_uniform | AK 绑定真实大气材质，独立传 ambientC、heatC，显式启用才影响着色 | 仅赋 JS 字段、改变角色体温或给实验调色定案 |
| sky_cloud_wind_vector | X 的 applySkyInputs 将世界水平风映入云层平流，静风、反向和暂停可测 | 方向丢失、重复积分、相机移动改变风向 |
| sky_dome_secondary_rainbow_toggle | X 独立切换副虹，保留主虹与原天气约束 | 复制主虹开关、无条件开启、未挂 shader |
| volumetric_curtain_shader_tier | Y 的 applyCurtainInputs 选择真实着色分支并反馈生效档，复用有限变体 | 仅改实例、每帧重编、降档不释放 |

缺材质、无能力、无参数、上下文丢失保留 gap，撤销恢复原值。验 uniform 对应的真实 shader 使用、重复帧幂等、无头拒绝和释放。GPU 编译、过绘、色彩满意度另验，禁止用假材质或源码匹配代签。

J 针对 `PlayerPerspective.js:341`，有真实表情绑定且明确开启时允许无穿戴第三人称头部可见；进入第一人称、换角和撤销时恢复遮挡与原模型，禁止双人影。AL 以既有 42 天气和 17 表情为回归，先核余 91 中四个 wardrobe_ui 的真实入口、槽、样本与染区证据。仅对有运行时操作的条目提供 `hasLiveWardrobeAdapter(entry,system)` 和 `buildWardrobePreview(entry,ctx) → {update,dispose}`。交互必须改变可观察试穿状态，可逆，不读写玩家正式衣橱。逐 ID 输出可用数 n、拒因和释放，实时为 59+n，隐藏为 91−n。72 故事、9 政体、5 布局、1 海遇继续隐藏。不能为了减数把文字、图标或占位网格当作可玩。

## 8. 尾项与确定性门禁（G、H、I、AX）

- G 对照 CreatureActions.actionDefaults 修 `BodyBindings.js:49–56,416–433,2906`。serpentine 与 floating_ethereal 缺省不借游泳、潜水或冲锋。保留 serpentine_aquatic、slime_elemental 和显式合法技能。将 `tests/turn21-motion-composition.test.js:281,536,1053,1199` 的历史夹具改成真实运行时挂点、场景根和实测惊跳，另保留伪挂点、脱根、不可达与脚漂反例。不得放宽 1 毫米限制。
- H 先独立复现 `tests/turn20-meal-commit.test.js:717–740`、`tests/turn21-life-receipts.test.js:717–731`。空库存、空成品、仅配方应拒。成功夹具要真的有可扣的一份。分列合法旧容器、真库存、重放、回滚、回执与职业进度。若实际违反新契约，退生产原锁，不能通过改期望掩盖。
- I 的 `runWorldSample({caseId,seed,iterations,...})` 对 VoxelCraftKernel、VoxelMesherAndShaders、MicroVoxelDioramaBuilder 以及 24 单位 AI 分入口记录。输出运行版本、设备、种子、输入摘要、冷启动、预热、样本数、CPU 分位数、面/顶点/字节、决策次数和结果摘要。区分 observed、estimated、unknown，缺 GPU 数据不能报 0。相同输入复跑后才比较；拓扑、光照、单位或采样阶段不同标不可比。保留各预算模块的作用域，禁止合并算法和修改默认预算。
- AX 提供通用只读入库检查，输入原版和候选两份独立实测记录，键为 entry.id、LOD、计量版本及同尺度。核 voxelSizeMeters、边界、顶点、distinctColors、浮雕与 paint 证据。缺件、错 ID、重复、缺真值、变粗、已证细节丢失均阻断。顶点或颜色减少时报告绝对数和比例，需同等精细度的可复核证据才允许另审，禁止全局豁免。用小夹具覆盖 0.0625 到 0.1、顶点减少 71%、正常增量和错配。只加检查，不改造型、派发或回切任何建筑。

## 9. A9 冷启动余账（21 席）

沿用 [Turn 22 §3.3](TURN22_CORE_ENGINE_CONSOLIDATION_PLAN.md) 与既有探针。下列 389 是历史探针的调用次数上界，不是条目数或本次实测。仅迁移引擎装载逻辑，冻结类别也只允许描述符、工厂、元数据和缓存调整。精确文件以 JSON 为准。

| 波 | 席 | manifest 中的真实 packId | 历史次数 |
|---|---|---|---:|
| 1 | L | `pack_c1_flora_instanced_botany` | 28 |
| 1 | M | `pack_c2_monsters_isekai_ecology` | 14 |
| 1 | N | `pack_c2_wardrobe_fashion_dyes` | 35 |
| 1 | O | `pack_c2_quests_factions_contracts` | 6 |
| 1 | P | `pack_c3_culture_commonwealth_copperanvil` | 13 |
| 1 | Q | `pack_c3_culture_mistfen_apothecary_coven` | 12 |
| 1 | R | `pack_c4_culture_greyharbor_shipyard_admiralty` | 12 |
| 2 | AB | `pack_c4_culture_astral_order_scriptorium_sanctuary` | 12 |
| 2 | AC | `pack_c4_culture_pelagic_coral_sanctuary_regatta` | 12 |
| 2 | AD | `pack_c6_random_encounters_and_copy_audit` | 16 |
| 2 | AE | `pack_c7_legacy_wardrobe_zone_meta` | 20 |
| 2 | AF | `pack_c7_seasonal_crops_orchards_fish` | 54 |
| 2 | AG | `pack_c7_deepwell_biomes_and_living_npcs` | 1 |
| 2 | AH | `pack_c8_guild_commissions_and_chronicles` | 12 |
| 3 | AO | `pack_c9_rare_encounter_clue_sites` | 4 |
| 3 | AP | `pack_c9_signature_relics_and_garments` | 32 |
| 3 | AQ | `pack_c9_world_event_and_estate_blueprints` | 10 |
| 3 | AR | `pack_c10_temperate_and_birch_forests` | 36 |
| 3 | AS | `pack_c10_underdark_fungi_and_crystals` | 8 |
| 3 | AT | `pack_c11_artisan_workshops_and_machines` | 4 |
| 3 | AU | `pack_c11_mh_ecosystem_mid_tier_beasts` | 48 |

1. 以本席基线冷进程执行 `node scripts/engineering/check-pack-imports.mjs --pack ID --json`，保留 import、register、load 的次数及首个触发栈。区分实际触发点和构网实现。先取原基础工厂和最终覆写真实数据，再改。需要时对单件显式 `--measure --id ENTRY`，批量实测由宿主串行供数。原始顺序、真实 ID、单位、LOD、有效条目与覆写对应关系必须保留。
2. 纯解析字段从规格计算，其余生成同目录 `descriptorMetrics.json`，采用前轮 `{version:1,packId,rows:[{id,inputDigest,metrics}]}`，按真实 ID 排序。遵循现有摘要算法，排除自引用，源或测量版本改变需更新摘要并复测，不能只刷新摘要。按原工厂分别留 bounds、布局、碰撞、挂点、预算与交互契约。旧描述符缺行或过期拒签，不能借新造型顶替旧数据。
3. import/register/load 和枚举均零构网。保留同步描述和懒实建。每次 buildVisual 只触发所选 ID，缓存不可变基础数据，实例句柄、骨架、计时器与 scope 独立。失败逆序释放，不留半成品；dispose 后重建可用。禁止顶层预编译、全表 getter、用空数组或占位统计通过。AQ 的 10 个 la01 调用由两份 mastercraftPart 中 cfg.build 探针触发，保持实际 la01 文件只读。
4. 逐席验证异常恢复、缺行、错摘要、真实目标双档、基础与最终覆盖、重复构建释放。执行派工表中的单包 `--require-metrics`，每阶段次数和违规均为零。宿主统一冷复验 21 个与前轮 9 个，按调用栈去重。若实际调用超出锁，列精确源位置，不跨目录顺手改。包 Worker、资产风格、姿态和库存内容均不在此项内。

## 10. BA 集成验收与未排事项

BA 只持主入口、UnifiedWorldRuntime、WorldSystemBinding、集成测试及总控。由构造器和真实标题菜单进入，确保不开启无副作用，设置确认后 AM、AZ 可达；A9 各包由原加载链消费。AZ 管理有效帧，AV 和 AW 只在协商后接管互动键。先处理会话失效，再卸 UI 与协议，再释放领域服务。新具名导出逐项列到生产结果和失败证据，不能以只转发、手调或单测代签。

- 旧档对照开关省略及显式关闭的种子抽取、时钟、库存、战斗和序列化结果。新单机从菜单进入，居民谈话、买卖、入队、热餐、切即时、暂停、释放技能、回合切回、长休、换区、保存重载、退标题。记录每步指令、修订、余额、效果与订阅数，含一次无效目标与撤销本机许可。
- 房间从真实入口建房和加入。至少两名角色竞争交易和招募，第三方只能见公开变化；跨区、断线前提交、确认丢失、恢复后重传，验物品、余额、席位和私有回执均一次。回单机无串档，两端退出后无订阅和后台请求。不能用直接改房间字段代替全流程。
- 宿主串行跑原 unified-world、Turn 18–23、根测试、contracts、health、world、quests、quest-scripts、packs、routes、atoms、动作盘点差集、冷包、网络长测、双构建与两份产物的 `inspect-world-cost.mjs --check-worker-imports`。列历史红项、新失败、不可测和默认仍关。实机键鼠与手柄、物理断网重连、GPU 帧时和过绘、真实本机模型、长时间内存另列证据。

**明确延后。** 真 3D 水体等待 water-lab.html 选择，气象调参与大水景大布料等待 material-lab.html 和 water-lab.html 反馈。宏大主城、CX 整址及 `PrototypeLibrary.js:2653` 的 X 法向缝后续同锁处理，需按 `BoundaryPairs.js:55` 的 Y/Z 顺序验证，不得先放行。285 栋覆盖是否回切待用户决定。Delay 维持 flora 134、weather_curtain 42、biome_wonder 218、garment 287、vessel 41，共 722。扩展包 29/38 仍阻断。素材返工、经济全链、跨区大战、流体和火势、远程 LLM、生成式玩法决策及广域长期演化均未排入。
