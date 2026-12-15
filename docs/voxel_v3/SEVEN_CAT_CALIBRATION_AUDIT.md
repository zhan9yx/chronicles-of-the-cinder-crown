# 7 类、13 张 WebGL2 截图校准

**外观结论**　1 件通过，4 件局部完善，8 件重做。重做指表中指出的部件或放置方式。13 个样本不能用于估算 2,661 件的美术合格率。图像来自本机 `/tmp/calibration_7cat/01…13`，按原编号记录。下表链接指向当时的构建代码。绑定尺寸、孔数、动作骨链来自逐件检查，单张图片无法验证动画、碰撞、夜景或存档。

| 图与对象 | 目检 | 图像证据、源码校验与验收动作 |
|---|---|---|
| 01 [双钟塔圣殿](../../src/content/packs/buildings_civic/mastercraftPart1.js#L658) | REWORK | 双塔、钟室、侧扶壁可辨。方形铺装截断地面，正门圆窗像整枚黄牌。源码把玫瑰窗雕成 emissive_glass 椭球。切透墙，保留窗棂，拆薄玻璃、勒脚、可实例化跨间和按需内装。396,096 / 172,004 顶点，世界两档代理仍有 69,836 / 10,684。 |
| 02 [沙漠玫瑰石簇](../../src/content/packs/biomes/desert_oasis_and_volcanic_landforms/mastercraftPart1.js#L87) | REWORK | 花瓣有纵深，但整圈白边与同心台阶酷似盘碟。归一化半径铺满底层，椭圆 IoU 0.991。保留晶瓣，改成局部断岩和不等厚砂壳。73,952 / 19,900 仅 P2 成本。 |
| 03 [丹枫](../../src/content/packs/flora/mastercraftPart1.js#L298) | REWORK | 根下彩色圆垫，枝端一叠平行金红薄盘。底层 IoU 0.972，叶冠宽薄柱 6,186 / 13,152，集中在四个高度带。拆圆盘，根张下埋至少 0.15 m，冠簇沿枝梢错层、偏心、留天光。 |
| 04 [冰镇果饮摊](../../src/content/packs/cultures/seasonal_festivals_and_fairs/mastercraftPart1.js#L1606) | MINOR POLISH | 双色棚、冰槽、瓜果和瓶组层次完整。保留主体，标裸台面 surfaceTopY 和 supportRects。实测棚面投影有密集小孔，复查俯视逆光，改连续软篷，避免重雕水果。 |
| 05 [金甲巨蝎](../../src/content/packs/monsters/mh_apex_monsters_and_gear/apexMonsterSpecs.js#L2221) | PASS | 双螯有负空间，腹甲、八足和弯尾可辨。原规则把前螯算作足底。改查末端后八足高度差为 0。保留雕刻，补物种动作，成本仅 P2。 |
| 06 [双桅商船](../../src/content/packs/cultures/greyharbor_shipyard_admiralty/admiraltyVoxelMesher.js#L3112) | REWORK | 横帆、三角帆均漏光，水下大块青棕棋盘和刀片状船底破坏船型。四片帆各 187–273 个封闭小孔。实体长宽 5.348 / 1.581 m，声明 16.56 / 5.52 m。重校船腹、龙骨、水线与甲板，改连贯板缝、实帆或 clothParts。 |
| 07 [熔核重铠](../../src/content/packs/weapons_tools/mh_monster_forged_gear/mastercraftPart2.js#L1325) | MINOR POLISH | 轮廓近直筒，肩部同心圈，脚下双层厚台抢眼。把展架限于展示用途，按肩、腰和髋的穿戴体积试装。扫描只有 P2 成本与盖印，人工以 V 单列，不能凭底座猜测实际穿戴失效。 |
| 08 [近海座头鲸](../../src/content/packs/fauna/mastercraftPart2.js#L740) | REWORK | 吻部和尾柄之间像五个圆囊串联。绑定长 7.875 m，三处谷峰比 0.714 / 0.742 / 0.756。按五节共截面放样、凹眼、腹褶、长胸鳍与横向缺口尾鳍重建，参照 16.03 m 样板。 |
| 09 [赤鳞飞龙](../../src/content/packs/monsters/mh_monster_ecology_parts/mastercraftPart2.js#L1405) | REWORK | 肩颈低于人像，左右各两段板翼，旧工具栏只有五态。绑定宽 2.856 m、高 1.464 m。保留红鳞色系，校准成体展翼，换四段翼、分节尾、可动颌与多击动作。 |
| 10 [丹枫劲风幕](../../src/content/packs/weather_curtains/mastercraftPart1.js#L623) | REWORK | 风带固化成粗螺旋，圆石台和底座清晰可见，LOD0 为 383,468 顶点。转交粒子与雾效系统，禁止生成静态世界实例，分流后不派 Carbon。 |
| 11 [风车磨坊](../../src/content/packs/buildings_civic/guild_and_frontier_halls/mastercraftPart1.js#L722) | REWORK | 左叶片在画面中被坡屋顶截住，另有平铺底板和黄窗。四桨转盘半径 46 格，近轴厚实格筛查给出 0.206 m 净距和 139 个侧向投影样本，重叠样本 0。按 P1 外移轴或退檐，转一整圈复测。没有直接证据证明实体已经相交。 |
| 12 [喷泉中庭合院](../../src/content/packs/settlement_layouts/world_event_and_estate_blueprints/mastercraftPart1.js#L1091) | MINOR POLISH | 院墙围合、门廊和窗盒成立，前墙挡住大半水池。源码将三级池水标作 MAT_GLASS、喷口标作 MAT_LAMP。分离 surface、jet、落水和窗，复拍高位及夜间。仍须处理 P0 成本及房壳，不能按规划模板分流。 |
| 13 [百草药柜](../../src/content/packs/furnishings/mastercraftPart1.js#L320) | MINOR POLISH | 5 × 4 药斗、秤、研钵、玻璃瓶与吊药可读。保留实体，拆 20 个独立滑轨组并绑定储物、接近点与未占用台面。逐斗测试开闭和读档。 |

旧展台人像实际为 1.75 m，新版生物页按 1.80 m 显示。上表尺度取网格，未按截图像素反推。旧预览材质先匹配 emissive，导致 emissive_glass 看似实心。现在玻璃走透明路径且不投影。世界已有独立玻璃缓冲替换，仍须实际开洞与拆窗。新样板仅在开发预览显式请求时加载，未替换上述旧包。已测原准入器、骨架矩阵和预览按钮，当前沙箱未能重新启动浏览器拍摄新版。

## 自动检查能证明什么

- [自然底盘、树冠与帆面](../../scripts/engineering/lib/v3-visual.mjs) 先限定天然用途，排除盘器和陈列台。底片短轴 ≥16 格、轴比 ≥0.8、覆盖 ≥13%、椭圆 IoU ≥0.94、上方残留 ≤52%。冠部从 38% 高处起查横纵比 ≥2.5 的宽薄柱，至少三个分离高度带、占比 ≥32%。逐张 drape 投影，排除与边界连通的空隙，至少 16 个面积 ≤12 格的孔、空占比 ≥12% 才报。斜帆或未留采样点的布面仍需目检。
- [骨架与轴线](../../scripts/engineering/lib/v3-anatomy.mjs) 在统一绑定格系合并水生型头、颌、脊柱、尾部的纵向包络，剔除鳍。至少两处独立收腰才报。按连续父链计翼段，排除常见昆虫薄翼。体型规则只覆盖有明确物种和成年证据的座头鲸与飞龙，其他生物仍按 [04 量尺](../voxel_v3_skills/04_CREATURES_FAUNA_AND_SKELETAL_RIGGING.md) 复审。
- [转子](../../scripts/engineering/lib/v3-kinetics.mjs) 只拟合四片可识别的正向风车，检查外圈静态厚体素。低于 0.30 m 或扫掠重叠为 P1，仅投影遮挡为 P2。净距为格心抽样估计，斜轴、复杂传动须另交整周回放。船体配色、重铠造型、窗后实墙、喷水和抽屉是否能动不由静态几何代判。
- 新增七类信号命中 **168 件去重资产**。底盘 73、扁冠 2、穿孔 7、串珠 21、尺度 5、短翼链 65、净空 2。同件可多报。树木接坡、家具净空、挂点、房壳、镜像、首层轮廓等原规则保留。

## 预算、误报与真实风险

自由港 31 栋在 [实物回归](../../tests/asset-nextgen-runtime.test.js) 中从 6,316,100 顶点、88 批降到 898,812 顶点、34 批，降幅 85.8% / 61.4%。均衡档同时受 900,000 顶点、88 批、36 个阴影网格和 160 MiB 缓冲限制。此结果是建筑主颜色遍提交量，不能外推整帧 60 FPS，也不能给所有道具、植被和生物直接套用 85.8% 折扣。冷构建、同时可见数、未注册对象与透明过绘仍需实机测量。

[预算代码](../../scripts/engineering/lib/v3-budget.mjs) 与 [阈值表](../voxel_v3_skills/00_CORE_VOXEL_V3_AND_ADMISSION_STANDARD.md#v31) 分开记录画廊 LOD0/1 和 398 件建筑经 [运行时同一算法](../../src/core/asset_runtime/PackAssetRuntime.js) 生成的两档候选外壳。只在世界按 streamShell 注册时才用这些代理。近档顶点独自越过 P1 线先记 P2，有远档或代理压力才升 P1。极端近档、昂贵远档和批次分别保留上限。48 件 P0 都是预算风险，其中 45 件过近档硬线、4 件过画廊远档硬线、4 件过世界最远代理硬线，三组有交集。62 件只因预算进入必修，需要实测同屏数量，禁止盲删识别特征。

| 单件预算记录 | 原记录 | 本轮 P0 | P1 | P2 |
|---|---:|---:|---:|---:|
| 建筑 | 386 | 38 | 37 | 116 |
| 道具 | 738 | 0 | 31 | 201 |
| 植被地貌 | 392 | 6 | 14 | 92 |
| 家具 | 237 | 3 | 3 | 18 |
| 生物 | 241 | 1 | 6 | 44 |
| 载具 | 45 | 0 | 4 | 12 |
| 装备 | 471 | 0 | 12 | 59 |

| 全量口径 | [校准前](ALL_WAVES_REMEDIATION_PLAN.md) | [校准后](FINAL_CALIBRATED_REMEDIATION_PLAN.md) |
|---|---:|---:|
| 双档成功 / 跳过 | 2,661 / 0 | 2,661 / 0 |
| 有记录资产 | 2,542 | 1,501，含 150 件纯分流 |
| P0 / P1 / P2 记录 | 608 / 2,220 / 1,196 | 48 / 1,431 / 997 |
| 按最高级去重 P0 / P1 / P2 | 608 / 1,288 / 646 | 48 / 820 / 633 |
| 总记录 | 4,024 | 2,476，其中 2,326 条实物风险 |
| 必修与基础分波 | 1,896 件 / 31 波 | 868 件 / 17 波 |

必修少 1,028 件（54.2%），基础分波少 14 波（45.2%）。按 ID 交集核对，保留 775 件，移出 1,121 件，新纳入 93 件。实际只执行 [统一 13 波](SESSION2_FINAL_POLISH_DISPATCH.md)，通过包内合并与均衡拆分覆盖必修、专项能力、人工加单和新任务件。详见 [全包分流](PACK_GRANULARITY_DISPOSITION_AUDIT.md)。
