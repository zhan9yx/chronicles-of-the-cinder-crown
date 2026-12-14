# 《烬冠之门》去 AI 味文案与外部 IP 清洗全仓审计报告（只读）

> 扫描范围：`/Users/yixuan.zhang/Documents/gadgets/dod` 下 `src/`（344 个 JS 文件）、`docs/`、`index.html`。
> 审计日期：2026-12-14（基线 `HEAD = 556b832`）
> 结论先行：**当前文案与世界观呈现严重的“工程 PRD 说明书直出 + 日漫/D&D 同人缝合”双症候**。玩家进入游戏前 10 分钟（标题页 → 创角 → 出生峡谷 HUD/铁匠铺/公会）就会连续撞见 `V20 契约架构`、`剑湾人类`、`星界吉斯`、`艾恩葛朗特百层裂隙`、`欠发达乡村`、`微体素佳肴`、`uSnowAccumulation` 等硬伤；且全仓存在《迷宫饭》主角四人团整建制照搬、SAO 原版层主直抄、《记录的地平线》喵太班长直呼、以及大量 D&D 非 SRD 专有名词，**正式发布前必须彻底清洗与重写**。

---

## 第一部分：全仓“AI 味太重 / 不像人话”文案病灶审计

全仓 `src/` 字符串静态量化摸底：
- 含中文（≥2 汉字）字符串字面量总计超 **42,000 条**，核心文案体量集中在叙事/世界/任务/烹饪/遭遇 15 个巨型文件（单文件最高近 10 万汉字）。
- 非整句超长定语命名（`name/nameZh/title/labelZh` ≥15 汉字）：**1,387 处**（核心命名字段 ≥14 汉字 **877 处**）。
- 超长括号/方括号气泡堆砌（`【...】`/`（...）`）：**927 处**；强行书名号/冒号文艺标题：**761 处**。
- 引擎/开发/系统黑话裸露进中文文案（微体素、三维、欠发达、面板、NPC、V11/V20、实景等）：**545 处**，其中原始代码标识符/Shader 变量名直接泄漏进文本 **53 处**。
- 现代科技术语/公制单位/政经公文词侵入中世纪奇幻：**240 处**。

### 一、TOP 6 典型“AI 味”语言病灶与《博德之门3 / 天国：拯救》风格重写示范

#### 病灶 1：超长定语堆砌套娃名（把美术需求/建筑蓝图直接当名字）
- **源码摘录**：
  1. `src/world/NeutralFactionsAndEnclaves3D.js:2724`：`nameZh: '直通地下迷宫层的黄铜齿轮升降吊篮竖井架与未鉴定遗物勘验台'`（28字）
  2. `src/world/NeutralFactionsAndEnclaves3D.js:2712`：`nameZh: '微体素玻璃木骨曼德拉草隔音培育温室与巴罗梅茨果藤花架'`（26字）
  3. `src/systems/AdventurersGuildSystem.js:10503`：`nameZh: '鸦冠设防边城涌泉广场总会长授勋外柜台'`（18字）
  4. `src/rules/WeaponBuildsAndSmithingSystem.js:7633`：`nameZh: '碎石水车峡谷杜尔甘百兵炉火铁匠工坊'`（17字）；`7584`：`nameZh: '欠发达乡村露天草棚铁匠摊（原木茅草斜棚与野石矮炉）'`（23字）
  5. `src/systems/LogHorizonEncountersAndWorldEvents.js:17337`：`nameZh: '活火山熔岩河八十六米玄武岩天梁巨神战场'`（19字）
- **自然人话重写示范**：
  - 升降吊篮竖井架 → **下井绞盘** / **旧井验货台**
  - 曼德拉草隔音温室 → **哑铃花房** / **羊绒暖棚**
  - 总会长授勋外柜台 → **授勋案**（副标：涌泉广场）
  - 碎石水车峡谷杜尔甘百兵炉火铁匠工坊 → **老杜打铁棚** / **水车铁铺**
  - 欠发达乡村露天草棚铁匠摊 → **村口草棚铁摊**
  - 活火山熔岩河八十六米玄武岩天梁巨神战场 → **断脊石桥** / **焦梁战场**

#### 病灶 2：引擎/代码腔与研发黑话裸奔（直接击穿第四面墙）
- **源码摘录**：
  1. `src/ui/hud/TitleMenuView.js:203`：`典藏正式版 | V20 契约架构`
  2. `src/ui/V11ExpansionPanelsUI.js:1564`：`六角雪晶实时增厚屋脊与地表积雪层（uSnowAccumulation），冰霜法术伤害 +15%`
  3. `src/main.js:6885`：`'地域多态垂钓栈桥渔屋'`；`26438`：`'侍者已将微体素佳肴与器皿端上餐桌，热气正袅袅升腾'`；`1878`：`'V11 存档 JSON 已生成供跨设备备份与迁移'`
  4. `src/narrative/BooksRumorsAndBounties.js:1127`：`黑曜铁冠审判祭司（cinder_obsidian_inquisitor）`（1127–1225 连出 6 条蛇形怪物 ID）
  5. `src/world/WildernessFaunaAndEcology3D.js:13250`：`可尝试远距执行【study_monster_ecology】撰写魔物生态观察笔记以洞察其弱点！`（另见 `LeasablePremisesAndShopkeeping3D.js:141,171,826,887`、`PelagicEightIslandsRegistry.js:56`）

#### 病灶 3：现代政经公文、工科教材与公制单位乱入中世纪奇幻
- **源码摘录**：
  1. `src/ui/DiegeticHudController.js:553`：`欠发达泥路边村`（同见 `CartographicAtlasAndPortraits.js:818`、`main.js:21384,21497`）
  2. `src/ui/CartographicAtlasAndPortraits.js:994`：`《史莱姆净水渠工程：从下水道害兽到王都环保功臣》`
  3. `src/world/SpecializedCivicAndCommercialBuildings3D.js:589`：`nameZh: '阳光花房钢化玻璃板与红铜槽件'`
  4. `src/narrative/BooksRumorsAndBounties.js:2451`：`掌握三十七度水银偏振折光角与鸡蛇兽冠羽蓄力征兆`（同见 `MultiStageQuestChainsA.js:4433` `弯曲积分号与角度偏导数`、`WorldLoreAndDialogue.js:3519` `非欧曲率积分算符`）
  5. `src/main.js:18700`：`直径 92m 双层残破大理石帝国角斗场与攻城破龙弩炮 [E]`；`16258`：`海拔 +${isl.deckY.toFixed(1)}m 浮空遗迹仙岛`

#### 病灶 4：说明书/PRD 腔假对话与“系统导购员”NPC
- **源码摘录**：
  1. `src/data/WorldLoreAndDialogue.js:1562`：`王室典籍馆与星象司正式接入大陆共研灵网！自此阁下勘验古机关、破译奥术铭文与历史卷宗时皆获灵脉算力加持。`
  2. `src/data/WorldLoreAndDialogue.js:1505`：`王领司库已为您敞开《鸦冠晨曦金玺王庭圣徽》请领特权！`
  3. `src/systems/WardrobeFashionAndDyeSystem3D.js:199,234,237`：`大中城市【锦绣绸缎成衣庄】实体柜台选购`、`吟游巡演/远洋登岛/租铺掌柜里程碑当面获赠`、`由受助NPC当面赠予纪念服饰`
  4. `src/systems/InteractiveNpcDialogueDirector.js:323`：`想给时装换新色？用山茶与蓝靛调染，雨天也不掉色。`（及 `234/308/382/456` 模板化“犬子/小女/侄子/师妹”闲聊槽位）
  5. `src/quests/MultiStageQuestChainsB.js:8863`：48字选项直接把结局剧透完

#### 病灶 5：强行四字工整截断、套壳《书名号》与高频陈词滥调
- **源码摘录**：
  1. `src/ui/hud/TitleMenuView.js:144`：`冬至裂冠坠渊后，碎石水车仍在晨雾中转动，等待旅人亲手揭开灰烬王座的宿命卷宗。`
  2. `src/systems/CharacterCreationAndFaceMorph3D.js:246-252,265,270`：`荒原半兽`、`河谷半身`、`星界吉斯`、`辉光阿斯`、`雪峰歌利`、`暗影游荡`、`林野德鲁`
  3. `src/data/WorldLoreAndDialogue.js:198`：`齿轮咬合旧纪元之谜，测锤敲响沉睡之真知。`
  4. `src/ui/CartographicAtlasAndPortraits.js:2675`：`白玉柱廊与赤铜星轨交相辉映`
  5. `src/quests/MultiStageQuestChainsB.js:90,99,108`：`《四国税库活锁宝箱怪铜铃契》`、`《薇薇安双层蜂蜡绵羊隔音冠》`、`《托比亚斯偏振水银破石镜盾》`

#### 病灶 6：二次元“异世界”破壁口吻 + 数值气泡超载提示
- **源码摘录**：
  1. `src/data/WorldLoreAndDialogue.js:6731`：`在异世界古籍里这叫双圣冠吉兆！`；`7333`：`所谓《迷宫饭》的终极奥义...`
  2. `src/quests/MultiStageQuestChainsA.js:4423`：`揭开《烬冠之门》世界裂隙源于三百年前跨界强行召唤的震撼真相。`
  3. `src/rules/expansions/ExpandedGrimoireSpells.js:2568`：`异世界冒险者人人必修的生活戏法...将半径 3.0m 内的污浊酸滩...净化为甘冽清泉（water）`
  4. `src/main.js:6766`、`20711`：交互气泡塞满管道符与数值百分比
  5. `src/rules/ProgressionLootAndMerchants.js:1387`：`《异界奇食谱·迷宫炎龙厚切白兰地烈焰炙烤》`；`825`：`《SSS阶神代山铜级·炎龙炉心真魔核》`

---

### 二、重灾区文件排行榜（P0 / P1 / P2）

| 优先级 | 文件路径 | 中文字符串数 | 约汉字量 | 玩家触达时机 | 核心病灶与重写要点 |
| :--- | :--- | ---: | ---: | :--- | :--- |
| **P0** | `src/ui/hud/TitleMenuView.js` | 14 | 107 | **0 分钟（首屏）** | 题词陈词滥调、`V20 契约架构` 裸露 |
| **P0** | `src/systems/CharacterCreationAndFaceMorph3D.js` | 292 | 1,679 | **1–5 分钟（创角）** | `剑湾人类`、`卓尔幽岩`、`星界吉斯`、四字截断残废词 |
| **P0** | `src/rules/expansions/PlayableRacesAndMorphs.js` | 263 | 4,387 | **1–5 分钟（创角）** | 密集 D&D/FR 专名（科米尔/扎瑞尔/阿斯摩蒂尔斯/图纳拉斯/夺心魔） |
| **P0** | `src/rules/expansions/ClassesSubclassesAndFeats.js` | 779 | 13,197 | **1–5 分钟（创角/升级）** | `博德之门` 直呼、大量中英并排职业名、`Lv.6` 代码腔 |
| **P0** | `src/main.js` | 1,240 | 12,885 | **5–30 分钟（全域交互）** | 出生装备`剑湾镶钉旅甲`、交互气泡塞满 `艾恩葛朗特`/`记录的地平线`/`《迷宫饭》`/`SAO`/`微体素`/`欠发达` |
| **P0** | `src/ui/DiegeticHudController.js` | 1,706 | 12,077 | **5–30 分钟（常驻 HUD）** | 侧栏提示出现 `艾恩葛朗特百层裂隙`、`陆行鸟`、`剑湾十八聚落`、`欠发达泥路边村` |
| **P0** | `src/ui/maps/MapDomainResolver.js` | 68 | 365 | **10 分钟（开图）** | 地图标题叫 `剑湾四国山河舆图`、`幽暗地域迷宫楼层拓扑图` |
| **P0** | `src/systems/InteractiveNpcDialogueDirector.js` | 956 | 18,645 | **10–30 分钟（对话）** | 去除“时装”/“秘银”，打散四人克隆的“犬子/小女/侄子/师妹”模板与导购谣言 |
| **P0** | `src/systems/AdventurersGuildSystem.js` | 1,447 | 24,348 | **15–30 分钟（公会）** | 大楼副标像建筑图纸、悬赏标题 20+ 字套娃 |
| **P0** | `src/rules/WeaponBuildsAndSmithingSystem.js` | 1,446 | 18,713 | **15–30 分钟（铁铺）** | `欠发达乡村露天草棚铁匠摊`、17–25 字工坊名、`剑湾矿脉` |
| **P0** | `src/systems/WardrobeFashionAndDyeSystem3D.js` | 379 | 4,777 | **20–30 分钟（衣橱）** | `nameZh` 直接写 PRD 句（`受助NPC`、`实体柜台选购`） |
| **P1** | `src/systems/LogHorizonEncountersAndWorldEvents.js` | 2,815 | **99,544** | **30–90 分钟** | 全仓字数第 1；超长选项/标题（28–36字）、公制米数地名 |
| **P1** | `src/data/WorldLoreAndDialogue.js` | 3,261 | **91,651** | **30–90 分钟** | 迷宫饭四人团主战场、外交“共研灵网/算力”腔 |
| **P1** | `src/quests/MultiStageQuestChainsA.js` & `B.js` | 3,396 | **92,786** | **30–120 分钟** | 749 处 12+ 字长选项/标题、直呼《烬冠之门》、吉斯洋基支线 |
| **P1** | `src/systems/FishingAndCookingSystem.js` | 2,244 | 35,478 | **20–90 分钟** | 亚丝娜/喵太/艾恩葛朗特/圆桌外交/迷宫饭风/博德王城集中重灾区 |
| **P1** | `src/dungeons/ProceduralAincradLabyrinth3D.js` | 535 | 8,570 | **30–90 分钟** | SAO 重灾区（伊尔方格/闪耀魔眼/骸骨猎杀者/黑铁宫/水平四方斩） |
| **P1** | `src/ui/V11ExpansionPanelsUI.js` | 998 | 8,638 | **30–90 分钟** | `uSnowAccumulation` 泄漏、`微体素双彩虹`、`《迷宫饭》料理` |
| **P1** | `src/ui/CartographicAtlasAndPortraits.js` | 2,148 | 21,915 | **30–90 分钟** | `原生欠发达聚落`、`王都环保功臣`、`剑湾魔网潮汐` |
| **P1** | `src/rules/ProgressionLootAndMerchants.js` & `CombatMathAndAffixLootV10.js` | 1,174 | 18,681 | **30–90 分钟** | `D&D 5e` 显式写入难度说明、`SSS阶神代山铜级` |
| **P1** | `src/systems/LeasablePremisesAndShopkeeping3D.js` | 324 | 4,883 | **60+ 分钟** | 夹杂 `微体素`、`三维试衣人台` |
| **P2** | `src/narrative/BooksRumorsAndBounties.js`、`EmergentQuestsAndLore.js`、`LivingWorldAndEndings.js` | 5,002 | **148,033** | **中后期探索/书籍/结局** | 合计 14.8 万字；含 `范里希腾`/`眼魔解剖`/`银月城`/6 条蛇形怪物 ID 泄漏 |
| **P2** | `src/world/*`（6 个核心世界模块） | 2,732 | 41,055 | **中后期探索** | 超长设施名重灾区（20–29字）、`钢化玻璃板`、`三维灵兽巢穴` |
| **P2** | `src/content/packs/*`、`ExpandedGrimoireSpells.js`、`InteractivePuzzlesAndTraps.js` | ~1,900 | ~42,000 | **全图谱** | `微体素花瓣/雨丝`、`拓扑模板`、`魔索布莱城`/`图纳拉斯`/`哈达之饥` |
| **良** | `src/systems/PetCompanionsAndBonding3D.js`、`BardicMusicAndInstruments3D.js` | 332 | 4,746 | 中前期生活系统 | 全仓文案最自然像人话的两个模块，仅需微调个别梗与技术词 |

---

## 第二部分：外部 IP 专有名词与参考残留全仓扫描（IP 清洗清单）

- `index.html`：0 处外部 IP 残留。
- **A 类红线（D&D / FR / BG3 非 SRD 专名）**：
  - `Sword Coast / 剑湾`（46 文件 / 363 行，173 可见行）
  - `Baldur / BG3 / 博德之门 / 博德王城`（22 文件 / 346 行，4 可见行 + 342 内部标识）
  - `Githyanki / 吉斯洋基`（14 文件 / 64 行，27 可见行，含整条支线）
  - `Tu'narath / 图纳拉斯`（3/4）、`Mind Flayer / 夺心魔 / Elder Brain`（3/6）、`Beholder / 眼魔`（7/36）、`Underdark / 幽暗地域`（35/83）、`Menzoberranzan / 魔索布莱城`（1/1）、`Van Richten / 范里希腾`（1/2）、`Silverymoon / 银月城`（7/19）、`Cormyr / Dalelands / Calimshan`（2/6）、`Asmodeus / Mephistopheles / Zariel / Avernus`（2/14）、`Agathys / Hadar`（6/11）、`Svirfneblin`（1/1）、显式 `D&D 5e` 直呼（39/129）。
- **B 类红线（日漫 / JRPG 直呼名与人设整建制克隆）**：
  - `SAO / Aincrad / 艾恩葛朗特 / 亚丝娜 / 伊尔方格 / 闪耀魔眼 / Skull Reaper / 黑铁宫 / 水平四方斩 / 星爆十六连击`（35+ 文件 / 349 行）
  - `Dungeon Meshi / 迷宫饭` 直呼（40 文件 / 397 行）+ 主角四人团整建制克隆 `莱奥/莱欧斯`、`森西/先西`、`玛露`、`奇尔`（25+ 文件 / 350+ 行）
  - `Log Horizon / 记录的地平线 / 喵太班长 / 新月同盟 / 圆桌美食外交`（15 文件 / 115 行）
  - `Chocobo / 陆行鸟`（7 文件 / 12 行）
  - `Metal King Slime / 金属史莱姆王`（9 文件 / 52 行）
  - `魔王军第七干部杜拉汉`（23 文件 / 91 行）
- **C 类高风险/商标边界词**：
  - `Mithril / 秘银`（托尔金受保护商标词，73 文件 / 842 行，714 可见行 → 英文必须清，建议中英统一改原创高阶金属如 **霜银 / 星银**）
  - `Drow / 卓尔`（19/118）、`Duergar / 灰矮人`（20/137）、`Myconid / 蕈人`（47/280）、`Owlbear / 枭熊`（10/93）、非基础公有奇幻种族名（`Tabaxi/Goliath/Firbolg` 等）
  - 元叙事破壁词 `Isekai / 异世界`（54/258，玩家可见文案中应避免角色自称“异世界”）
- **D 类（含 IP 名核心文件与内部符号）**：
  1. `src/dungeons/ProceduralAincradLabyrinth3D.js`
  2. `src/systems/LogHorizonEncountersAndWorldEvents.js`
  3. `src/systems/SwordCoastTradeAndCaravanSystem.js`
  4. `src/rules/DnD5eCombatAndSpells.js`
  5. 内部 `BG3CameraController` / `bg3-*` CSS（342 行）与 `DUNGEON_MESHI_*` 常量（351 行）。
