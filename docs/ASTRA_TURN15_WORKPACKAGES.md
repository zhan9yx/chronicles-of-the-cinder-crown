# Turn 15 并行工单

[总控入口](PRODUCTION_WORKFLOW.md) · [诊断](TURN15_WORLD_REVIEW.md) · [派发源](engineering/astra_turn15_fleet.json) · [复验对象](review_annotations/batch_20261216_02_review.json) · [巨构 Skill](voxel_v3_skills/19_COMPLEX_BUILDINGS_AND_PRECINCTS.md)

## Turn 16 落地状态

A–P 的 32 个实现文件与 16 套独立测试均已收齐。Astra 在同一会话内直接派出四条工作线并合流。下方保留原始写锁、接口和独立开发说明，验收从[总控接入表](PRODUCTION_WORKFLOW.md)与 `tests/turn16-*.test.js` 开始。已有文件用 `npm run eng:fleet -- --wave all` 复核归属。空目录预检和单席干净树检查仅用于首次派发。

## 原始开工与交付

主控先收下本轮工作树，所有隔离工作树从含下列协议和两份研究布局的**同一新基线**起步。仅有 be8a991 的分支缺协议。模型统一为 `gpt-6.3-astra`，`reasoningEffort=xhigh`。先读 AGENTS、CLAUDE 和总控 §0。每席限下表两份新模块和一套测试。导出顺序与文件顺序相同。仅导入同步基线和本席文件，跨席输入用下述结构的本地夹具，拒绝执行素材回调。既有入口、资源绑定、授权、存档迁移、包、文档、画廊、依赖与 npm 均由后续合流席维护。封存契约、展馆标记、扫描器产物和在途云端模块只读。

16 席表示写锁总数。实施时由 Astra 在会话内按 AGENTS §2 分波直派，建议每波最多四席，合流者串行跑重型全库门禁。前一波的输出只用来复核接口，不作为后续席位的导入依赖。

| 波次 | 可并行席位 | 主控收件时核对 |
|---|---|---|
| 1 | A、B、D、K | 三项 P0 的足相、口鼻、挥击与约束顺序，建筑地址与邻面 |
| 2 | C、E、F、O | 人形与胶体接触、承接截面，站址及变更引用 |
| 3 | G、H、I、L | 骑乘、餐食和软区对接原服务，真实门户与往返路径 |
| 4 | J、M、N、P | 姿态独立复量，加载释放、实例批次与整场证据 |

```sh
npm run eng:fleet -- --wave 15 --preflight
npm run eng:fleet -- --wave 15 --json
# 以下在每席独立干净工作树内运行，ID 取派发记录
ID=WP-15A
npm run eng:fleet -- --wave 15 --seat "$ID" --complete
node --input-type=module - "$ID" <<'JS'
import fleet from './docs/engineering/astra_turn15_fleet.json' with {type:'json'};
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
const {files,test,exports:names}=fleet.find(s=>s.id===process.argv[2]);
const paths=[...files,test];
for(const [i,f] of files.entries()) if(typeof (await import('./'+f))[names[i]]!=='function') throw Error(f);
for(const f of paths) if(/[ \t]+$/m.test(readFileSync(f,'utf8'))) throw Error(f);
for(const args of [['--test',test], ...['copy-and-ip','astra-standards'].map(k=>
  ['scripts/engineering/check-'+k+'.mjs','--strict',...paths])])
  execFileSync(process.execPath,args,{stdio:'inherit'});
JS
git diff --check
```

预检仅派发前一次。合流后跑 `npm run eng:fleet -- --wave all`。分波监看只对已派席位调用 check-astra-fleet 的 `pulse(row, Date.now(), 1200000)`，全员派过后再用 `--wave 15 --pulses DIR --minutes 20` 查整单。阻塞只交失败输入、复现命令与缺口，不扩写锁。测试至少含下列失败和恢复情形。通过本席不改变二审状态。

| ID | 工作 | 仅写这两份实现 | 独占测试与命令 |
|---|---|---|---|
| WP-15A | 支撑相与足底约束 | `src/core/creature_motion/SupportTargets.js` `src/core/creature_motion/ContactSolve.js` | `node --test tests/contact-support.test.js` |
| WP-15B | 四足步序与换速 | `src/core/creature_motion/GaitLibrary.js` `src/core/creature_motion/StrideClock.js` | `node --test tests/species-gaits.test.js` |
| WP-15C | 人形摆臂与姿态转换 | `src/core/creature_motion/BipedSwing.js` `src/core/creature_motion/PostureCycle.js` | `node --test tests/biped-posture.test.js` |
| WP-15D | 取食可达与重型起身挥击 | `src/core/creature_motion/ForagePose.js` `src/core/creature_motion/HeavyStrike.js` | `node --test tests/forage-heavy.test.js` |
| WP-15E | 胶体着地与压缩包络 | `src/core/creature_motion/GelCycle.js` `src/core/creature_motion/GelEnvelope.js` | `node --test tests/gel-contact.test.js` |
| WP-15F | 体形截面、承接与视线 | `scripts/engineering/lib/body-sections.mjs` `scripts/engineering/lib/feature-exposure.mjs` | `node --test tests/form-exposure.test.js` |
| WP-15G | 骑乘许可与鞍位跟随 | `src/world/riding/RidePolicy.js` `src/world/riding/RiderFrame.js` | `node --test tests/rider-fit.test.js` |
| WP-15H | 餐食绑定与幂等用餐 | `src/domain/dining/MealBinding.js` `src/domain/dining/ServingTransfer.js` | `node --test tests/serving-transfer.test.js` |
| WP-15I | 服饰软区与动态等级 | `src/avatar/DrapeZones.js` `src/avatar/DrapeCadence.js` | `node --test tests/drape-zones.test.js` |
| WP-15J | 跨驱动姿态验收 | `scripts/engineering/lib/stance-audit.mjs` `scripts/engineering/lib/motion-evidence.mjs` | `node --test tests/stance-audit.test.js` |
| WP-15K | 群体分区索引与接边候选 | `src/world/complex/CellIndex.js` `src/world/complex/BoundaryPairs.js` | `node --test tests/complex-index.test.js` |
| WP-15L | 实建门洞与全局通达 | `src/world/complex/PortalProof.js` `src/world/complex/RouteGraph.js` | `node --test tests/complex-travel.test.js` |
| WP-15M | 工作集与流式租约 | `src/world/complex/Residency.js` `src/world/complex/CellLeases.js` | `node --test tests/complex-residency.test.js` |
| WP-15N | 空间合批与远景成本 | `src/core/asset_runtime/complex/BatchPlan.js` `src/core/asset_runtime/complex/ProxyCost.js` | `node --test tests/complex-batches.test.js` |
| WP-15O | 选址基础与持久差量 | `src/world/complex/SiteFit.js` `src/world/complex/SiteChanges.js` | `node --test tests/complex-site.test.js` |
| WP-15P | 群体交付与复审 | `scripts/engineering/lib/complex-evidence.mjs` `scripts/engineering/check-complex-review.mjs` | `node --test tests/complex-evidence.test.js` |

## 共享数据边界

- 姿态读取 [MotionFit](../src/core/creature_motion/MotionFit.js) 和 Skill 11。世界米、秒、弧度，右手系 +Y 上、+Z 前。point 与法向均为三元组，矩阵为列主序刚体 16 数组。一次模拟采样给所有表现端。角色位移、伤害、物品账本留在原系统。
- 姿态中间值 `Pose={mainDelta:[x,y,z],rotation:{[bone]:[rx,ry,rz]}}`，相对绑定姿态的**目标**。主控按基础步态、动作覆盖、末端约束顺序合成，每骨每轴只有一个最终写者，写前做限幅预测，最终仍走 commitJoint。不得累加上帧结果。支撑行 `{id,stance,weight,at,normal}` 中 id 对应 contacts，at 为世界面接触点，法向朝外，weight 在 0..1。丢失采样给 unverified。证据统一 `{status:'passed'|'failed'|'unverified',findings:[{code,subjectId,at,measured}]}`，at 为局部米，测量为数或数值字典。缺语义锚的指标不能报通过。
- 建筑共用 [ComplexPlan](../src/world/architecture/ComplexPlan.js) 与 [两份布局](voxel_v3/complex_studies.json)。Plan=readComplexPlan(raw)，Cell=complexCell(plan,group,index,{siteId,seed,pin})。空间局部米，AABB 为 `{minM,maxM}` 半开，世界变换由场地提供。逻辑 Cell ID 贯穿所有服务。资源键另含模块 ID、内容摘要、布局版本、材质通道、LOD。不得拿楼层显示编号当存储键。
- 非法声明抛 TypeError 或 RangeError。运行期业务拒绝给 `{ok:false,reason}`，成功给 `{ok:true,...}`。只读输入、确定性排序、失败不发布半状态，释放幂等。只在调用端注入可信能力。不在模块顶层分配 GPU、读取磁盘、开定时器、写真实存档。

### WP-15A 支撑相与足底约束

`resolveSupportTargets({fit,phase,worldByBone,sampleGround,previous}) → {supports,next}`。phase 为 B 的 feet，sampleGround(point) 给 {at,normal} 或 null。新承重才固定切向坐标，换脚平滑移交。`solveGroundPose({fit,pose,joints,actorWorld,supports}) → {pose,residuals}`，joints 为含 pivotLocal/limits/parentId 的绑定字典。沿连续链求屈曲与足底朝向。只动主根及局部转角，超伸报残差。测双档、四足全支撑呼吸、两节内嵌足、坡面、腾空、瞬移重置、严格限幅和重复采样。

### WP-15B 四足步序与换速

`sampleGait({fit,clip,phase,speedMps,strideM,lead}) → {pose,feet:[{id,stance,weight}]}`，phase 归一化，lead=L/R。马慢行四拍、快步对角、疾驰领肢与悬空，犬科收展，重型承重更久。`advanceStride({cycle,distanceM,strideM,clip,previousClip}) → {cycle,phase}`，累计有符号路程，不依赖帧率。测急停倒行、变速、不同步长、35/95 m 恢复、野猪参照，拒绝用调频替代落足顺序。

### WP-15C 人形摆臂与姿态转换

`sampleBipedSwing({fit,phase,speedMps,occupiedHands}) → {pose,feet}`，同侧手臂与大腿反向，持物手约束独立。`samplePosture({fit,key,stage,u,surface,pose}) → {pose,supports}`，key=crouch/sit/lie_down，stage=enter/hold/exit，u 在 0..1，surface={at,normal,forward}。测骷髅左右臂、空手和占手、座面高度差、缺床拒绝、过渡两端连续、被打断回站。只采样，不创建座位租约。

### WP-15D 取食与沉重挥击

`solveForage({fit,joints,pose,actorWorld,target,normal}) → {pose,residualM,reachable}`，用 muzzle 到食物的距离，允许屈膝与胸部移重，超出关节范围如实拒绝。`sampleHeavyStrike({fit,side,elapsed,dna,pose}) → {pose,feet,stage}`，后足承力、抬胸、挥下、回撑，与现有 windup/strike/recovery 同时钟。测左右镜像、过低草面、错误口鼻锚、零时刻、极限和重放。不得按资产名判断物种。

### WP-15E 胶体

`sampleGelCycle({phase,heightM,clip,contact,normal}) → {offsetM,scale,stage}`，底部为缩放枢轴，位移沿法向，空中与接地连续。`measureGelEnvelope({vertices,world,plane,cycle,shader}) → {minDistanceM,maxDistanceM,volumeRatio}`，vertices 为 xyz 浮点缓冲，plane={at,normal}，shader={time,phase,baseY,heightM} 对照 SpecialMaterialChannels。测多尺寸、双叶、侧倾、着地极值、核和外膜、失去地面。向主控交代需要屏蔽哪些原悬浮项，独立漂浮体不受影响。

### WP-15F 立体与表面可读性

`surveySections({grid,axis,range,regions,exclude})` 和 `measureExposure({grid,regions,views})` 均返回证据。grid 为 BuildingSurvey 同形只读 solid 探针，axis=0/1/2，range 为首尾格闭区间，regions 为 {id,cells:[[x,y,z]]} 数组，exclude 为排除的支架格集合数组，views 为局部视线单位向量。测截面收腰、连续承接面积、底座假连、遮眼与后画脸盘、两档小体形。无遮挡实格只证明可见，审美留人工。

### WP-15G 骑乘与背负

`checkRide({actorId,mountId,policy,bond,seat,loadKg,occupied,exitClear})` 校验主机许可 policy={allowed,maxKg,requiresBond}、bond={ownerId,trusted}，seat 是通过的鞍锚。`resolveRiderFrame({seat,boneWorld,pelvisLocal}) → {world}` 输出乘员刚体变换。测陪伴口不能替代鞍、许可马、普通熊拒绝、许可熊、超载、占位、无安全落脚、缩放剥离、丢骨。只给意图与矩阵，AnimalBonds 和原坐骑控制器的状态归主控收口。

### WP-15H 餐食与份额

`readMealBinding(spec,{hasRecipe,hasItem})` 读 Skill 16 的 servingSpec。`commitServing({binding,command,state,transact})`，command={actorId,commandId,dishUid,expectedRevision}，state={dishUid,revision,remaining,receipts}。主机 transact(plan) 原子提交库存、席位、效果和回执，返回 {ok,receipt} 或失败。plan 含 command、recipeId、remainingAfter、returnItemId、revision。测多席末份、同命令异载荷、失败重试、满包、归还餐具仅一次、重连。单一库存来源，不调用第二条加成路径。

### WP-15I 衣物

`compileDrapeZones({hints,panels,boneMap}) → {zones}`，hints 为 hybridRenderHints，panels 为带 zoneId 的既有 clothPanels，boneMap 显式旧名到标准 socketId。无面板、钉边或映射给缺口。`selectDrapeMode({distanceM,previous,paused,visible}) → {mode,reset}` 输出 near/wind/frozen 与历史重置。测披风、衣摆、硬扣、换装、双人不同染色、暂停与门槛抖动。复用 WearableMounts 的步进与释放，不新建物理循环。

### WP-15J 动作实测

`auditStances({fit,frames,cellM})` 输入 {time,clip,lod,supports,worldByBone} 序列，独立算足心、法向、悬空、切向漂移与命名动作证据。`reviewMotion({reports,required,drivers})` 校验每个 clip × 两档 × legacy/DNA/clone 的适用组合和缺项，返回证据。沿用 inspect-pose-contact 的顶点量测，测试双端异相、缺相、伪造静帧、故意穿地、正常腾空和别名去重。接地与接缝分开裁定。

### WP-15K 空间索引

`indexComplex(plan,{siteId,seed,pins}) → {query(box),get(group,index)}`，pins 是稳定 ID 到模块名的字典。按组计算交集整数范围，按 ID 输出 Cell。限制单次查询规模，不能预展开全部楼层。`pairBoundaries(cells) → [{a,b,axis,atM,spanM}]`，a/b 为低侧、高侧 ID，atM 为切面标量，spanM 为交叠面两轴的 [min,max] 数组。测试负坐标、旋转、不等跨 1:N、点线接触、跨层、重复加载和百万逻辑格的局部查询。

### WP-15L 联通证明

`verifyPortal({pair,left,right,profile})`，两侧实测 {cellId,port,at,normal,widthM,clearHeightM,walkCells,open}，walkCells 为世界米步点。依据实高、胶囊、踏步、对向和碰撞证据产生 `{status,edge:{from,to},findings}`，端点键为 JSON.stringify([cellId,port])。`traceComplex({streets,targets,edges,closed})` 输入端点键与已验有向边，输出证据及双向路径。房内边来自现有实格测量。测环路、单向陷阱、无障碍、封梯、跨区拼缝缺样和卸载，拒绝邻接直接当路。

### WP-15M 常驻与释放

`planResidency({cells,distances,visible,occupied,pinned,previous,caps}) → {requests,blocked}`，distances 为 ID 到最近表面米数，后四项分别为可见、占用、强留 ID 数组与前次请求，caps={near,mid,far}。请求行 {id,module,lod,interior}。先保脚下、下一步和撤离口，过载报 blocked。`createCellLeases({acquire}) → {sync(requests),dispose()}`，acquire(request) 异步返回 {root,release}，沿用 PrototypeLease/ZoneRequests 失效语义。测瞬移、慢返回、失败、共享借用、跨门防抖与末租约。

### WP-15N 合批

`planComplexBatches({cells,lodById,library,sectorM}) → {batches,dynamic}`，library 为模块名到三档 {geometry,channel,digest,dynamic} 的 Map，按空间段和材质档分批，产出可供 assembleMonument 使用的局部 bays，保留 instanceId 反查。`measureProxyCost({roots,caps}) → {cost,exceeded}` 复用 measureRenderCost，统计当前可见档、多批共用缓冲、透明双遍与阴影，另列常驻字节。测试重复一千跨、旋转步进、活动门分离、远档缺失、隐层与两翼共享释放。

### WP-15O 地基与恢复

`surveyComplexSite({plan,transform,sample,protectedAreas})`，transform={at,turn}，sample(x,z) 返回 {heightM,waterY,material}，protectedAreas 为世界 AABB。分区采地基、道路和保留地，缺数据不给绿灯。`restoreSiteChanges({plan,siteId,seed,snapshot})`，snapshot={siteId,planId,revision,changes:[{group,index,pin,roomId,revision,serviceRefs}]}，仅返回核对后的稀疏变更，原账本保持独立。测错址、旧版本、变体失效、重复房间、超大基地内部水洼、未采样区和恢复失败保全。

### WP-15P 整体验收

`checkComplexEvidence({plan,surveys,journeys,costs,captures})` 产出证据。surveys 为按模块摘要及接边定位的双档记录，journeys 包含端点、往返、驻留切换与读档，costs 为档位、整帧实测与 caps，captures 为已有二审格式。`inspectComplexReview({spec,evidence,strict})` 复用 readComplexPlan 与已有证据核验，CLI 支持 --plan FILE --evidence DIR --strict --json。测两研究布局只有结构证据时严格失败、重用贴图、漏层、误用单模块开销、缺近景、错误版本与真实小夹具通过。正式 npm 登记归主控。

## 合流顺序

1. 主控先在 `FamilyVisuals.js`、`PackWorldHydrator.js`、`assetViewerApp.js` 和 `scripts/engineering/lib/v3-measure.mjs` 的构建上下文随 motionProfile 透传 entry.motionFit。当前入口是 `rig(...,ctx,{motionFit})`。用同一件在四端实建并比对两档、克隆和显式覆盖值，旧条目缺声明仍能加载。再接 A–E 到两条 animate 路径及 bindMotion，J 和 F 以原档数据量差，保留口腔、接缝、空行动作与 31 个旧键。接入画廊去重和姿态状态条后再开对应资产量产。
2. G、H、I 经独立的权限、餐桌和服装服务回到现有会话与存档，客户端只持表现。两人争位、争餐、换装与恢复跨域回归归主控。
3. K/O 固定地址与选址，L 测实建，M/N 只在已批准区域申请资源。P 看整场回放。先过三间两层和门楼转角，再推广全址。完整建筑群与商用服务均须主控端到端测试，工单独立全绿不能代替。
