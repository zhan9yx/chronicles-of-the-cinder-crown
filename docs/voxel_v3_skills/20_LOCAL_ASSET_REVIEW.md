# 20 单轮生产与本地氢模型交付前复审

每件新作、返工、改路由后的旧作，先由作者实际使用，再由本地 Hydrogen 复核实拍，最后由独立复验人签收。三份证据缺一，保留待验，主控不送用户目检。云端仅用 Gemini Neon，遇身份验证立即停手。审核用本地模型，云端 Hydrogen 不接单。

## 派工与收件

主控先锁定基线和写入路径，从真实目录取 packId 与 entry.id，去掉引擎分流件并检查跨会话互斥。逐会话一次发完全部 ID、波序、负责人、验收标准、失败处置和停止条件。以提示内的逐条清单为准，作者不从扫描报告另挑或补位。每波最多四个写席，各席只写独立新模块、路由旁单和证据。单件复杂工作独占一席，含建筑、交互、混合材质、生物、穿戴、机构、P0、批注返工。普通同包静态植被最多二件，同包静态简单小物最多四件且各不超过六万近档顶点。先做一件走通再复用，出现共性失败暂停该配方，先修首件。

下面用书店的真实 ID 演示文件形状。派单前用当次真实负责人和队列替换示例。计划由主控独立保存，不能让作者从出货结果反推。

~~~json
{"session":"S4","waves":[{"id":"A","entries":[{"id":"c5_prem_antiquarian_vellum_bookshop","owner":"neon01","packId":"pack_c1_premises_leasable_blueprints"}]}]}
~~~

~~~json
{"session":"S4","waves":[{"id":"A","ids":["c5_prem_antiquarian_vellum_bookshop"]}]}
~~~

每波本地比对已完成的整波前缀。拒绝跨波挪用、部分波次、重号、漏件或越界。通过即自行转下波，遇上限只交连续完整波，另列未完 ID 和原因。全部波次统一一次性做完后，打包前必须单独再开一轮子代理对本轮全部产出做交叉复查；发现问题不要提问是否修复，直接修复并复验通过。全回合只交一个合并 ZIP、一张下载卡，附逐文件清单、件数、文件数、字节和 SHA-256。禁用 Watchdog。主控收到归档先验摘要与写集，隔离接线后再做下列实建。脚本从当前工作树读取正式目录，单独放在压缩包中的 JS 尚未被验证。

~~~sh
node scripts/engineering/check-asset-delivery.mjs --plan "$PLAN" --manifest "$MANIFEST" --match
node --max-old-space-size=6000 scripts/engineering/check-asset-delivery.mjs --plan "$PLAN" --manifest "$MANIFEST" --evidence "$OUT" --prepare
~~~

第一步只验队列。第二步复核包归属、分流、席位上限和双档，生成 built/ID.json 及 inspection.json。即使有阻断也留诊断，返回 1 时先修再生成。单件仍须按 00、15、16 等跑相应工程门禁。新包顶层只声明数据和构建器，调用 build 放在受理后的实际构建阶段。

## 交给本地 Hydrogen 的检查任务

提供 inspection.json 中对应的 queue.items 与 assets、同一构建的双档 PNG、全过程录像、功能清单、局部坐标测量和作者自检。按下表逐一出结论。对每个 requiredChecks 写出观察到的部位、方向、时间段和通过理由或返工建议，缺图记待验。先指出画面里能操作、会改变状态的东西，再同作者清单比对，可发现漏报功能。

| 检查 | 人物实际做什么 | 返工依据 |
|---|---|---|
| 建筑 | 逐外立面看窗，绕至背面，开每扇门，从街上经楼梯到各层、侧翼和阳台，转身返回。替换窗芯、饰面和招牌再走一遍 | 洞口堵塞、玻璃挡路、站不下、顶冠悬空、楼梯到墙、窗面偏转，标局部米制坐标与档位 |
| 功能 | 所有可见门闸、钟铃、吊机、货位、抽屉、座位和水口逐一指出节点、控制、时源、碰撞、反馈与读档。测拒绝占用、恢复和同屏他人操作 | 静态仿件、控制与节点分离、不会停、货物焊死。确属装饰需说明用途和可辨识差异 |
| 生物和穿戴 | 慢放落脚、取食、警觉、休息、跑动、攻击和恢复。跟踪真实接触点。穿戴件在人体转身、行走时看内外层和固定边 | 头代手、打滑、穿模、重复待机、支架残留、布边脱落。不同骨架和装备各取证 |
| 环境与餐桌 | 快进整点，静风转阵风，切换冷热环境、暂停、吃一份、撤盘、过期与读档 | 时钟偏差、旗杆反侧、层叠水面、蒸汽跟随空盘、过期后效果残留 |

## 归档与签收

1. 以下路径相对 OUT。current.json 为数组，每项写 targetId、owner、base、generatorVersion、assetPath（built/ID.json），有布局版本另写 layoutVersion。建筑还复制 inspection.json 对应的完整 architecture 实测行，并在 captures/ID/ 放 Skill 15 所需八视图与 review.json。
2. receipts.json 为数组。逐项用队列的 annotationId、targetId、assetDigest、owner，写入同版 base、generatorVersion、可选 layoutVersion、独立 reviewer 和 decision。checks 每条含 seat、code、at（三维米）、measured（有限数或数值对象）、status。通过值为 passed。覆盖全部 seats 和 requiredChecks，含每个 use_端口。相同场景和设备下 captures 每张写 scene、device、view、lod、subjects、path、sha256，动态加 action 和 timeMs。双档同视角，至少一张目标及对照同屏。建筑八视图和水景附图也须列入 captures，交同一次模型复审。每个 requiredSequences 动作固定视角，双档各至少三个不同时间点。沿用旧批证据时归档 previous.json 核重。
3. 原样保存本地模型输出，回执 hydrogen 记录其 path 和 sha256。输出 JSON 应含 runtime 为 local、实际 model（gemini-4-hydrogen-medium、gemini-4-hydrogen-flash 或 flash）、runId、targetId、assetDigest、reviewer、decision、frames（所有本件 PNG 的 SHA-256 集合）、observations（按检查码索引的逐项文字）。缺证、拒收或模型不可用时保持待验。主控核对原始运行记录，脚本能检查文件一致性，无法独立认证模型身份。
4. 双方都认可才记 approved。审核者核对 reviewDigest 后将其写入 signoff。计算方式为对 JSON.stringify([queue.batchId, queue.sourceSha256, item, receiptWithoutSignoff]) 的 UTF-8 字节取 SHA-256。item 取 inspection.json 原对象，保留字段顺序。变更构建、证据或回执，新的签收必须重新审阅。

~~~sh
node --max-old-space-size=6000 scripts/engineering/check-asset-delivery.mjs --plan "$PLAN" --manifest "$MANIFEST" --evidence "$OUT"
~~~

最终命令重新实建，检查阻断、构建摘要、双档证据、模型输出和签收。只有返回 0 才可送用户。另有展馆批注的，按原 batchId 与原任务单再做 eng:review 的批次签收，单独计算签章。操作教程和拒收用例见 [交付测试](../../tests/turn17-intake.test.js) 与 [审批测试](../../tests/world-review.test.js)。
