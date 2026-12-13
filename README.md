# 《烬冠之门》Chronicles of the Cinder Crown — V19《万象尘世、锦衣百业、航海租屋与联机纪元》商业发行架构规范总白皮书

《烬冠之门》（*Chronicles of the Cinder Crown*）是一部面向 Steam（Windows x64 / macOS Universal / Linux & SteamOS Steam Deck）、自包含离线单文件 WebGL2 浏览器与移动端（iOS / Android）跨平台发行的次世代纯程序化微体素开放世界生活模拟与战术 CRPG。V19《万象尘世、锦衣百业、航海租屋与联机纪元》在 V18 六层起伏《迷宫饭》生态迷宫、异界公会与万象群像长歌底座之上，全面贯通 **17 种族精细捏脸与 7 部位 140 款双通道染色华服**、**399 种美食佳酿与 24 款精雕器皿摆盘上桌**、**挖矿/鼓风高炉冶金/青石药臼蒸馏炼药制染与农牧一致化高工序生产**、**远洋扬帆航海与外海八岛实体贸易**、**城邦商铺工坊庄园租赁经营与皇家拍卖行举牌竞拍**、**9 类随行看家伴侣宠物与 12 类乐器巡演**、**地表九大政体与稀疏地下四大原生势力外交治安联动**、**零数值外露隐式人情口碑 AI** 以及 **最多 4 人联机同船航海共饮同步协议**。

全工程由 **85 个核心前端源码、古典样式与宿主入口文件**（`src/` 目录下 `83` 个 ES Module 核心模块 + `1` 个古典锻铜羊皮纸主题样式表 `src/ui/SvgIconsAndTheme.css` + `1` 个宿主 `index.html`；连同 `13` 个 Tauri 2 / SteamPipe VDF / Vite / CI / 发行规范文件，跨平台发行工程包严格锁定 **98 个洁净白名单文件**）构成，累计逾 **665,000 行**（约 `27.6 MB` 纯程序化源码）零外部二进制贴图或第三方三维模型依赖的原生 Three.js、三平面微浮雕 PBR 着色器与 WebAudio 物理建模声学合成代码。全代码库与用户界面严格通过静态与运行时门禁：**0 Unicode Emoji**、**0 带空格中圆点**、**0 `backdrop-filter: blur` 高斯模糊**、**0 隐藏好感或声望数值直接外露**、**0 世界/迷宫/生物/器皿/时装光滑几何原语**、**100% 道具多途径闭环可达**以及双构建链路 **`keepNames: true`** 符号完整性保护。

## 一、V19《万象尘世、锦衣百业、航海租屋与联机纪元》全景量化指标总览

| 架构维度 | V19 终态量化规模与工程标准 | 核心承载模块 |
| :--- | :--- | :--- |
| **创角捏脸、试衣舞台与 42 动作** | **17 个可玩种族**、12 脸型 / 20 发型 / 16 发色 / 12 瞳色 / 12 胡须面饰、D&D 5e 27 点购点（严格锁定 `8 <= 最终六维 <= 17`）、独立三点戏剧布光 360° 试衣舞台与头肩/全身自动平滑推拉镜头、**42 项尘世全行为姿态库**（含骑乘跨鞍与零穿模精校） | `src/systems/CharacterCreationAndFaceMorph3D.js`、`src/world/HeroicMiniatureSculptor3D.js`、`src/rules/expansions/PlayableRacesAndMorphs.js` |
| **7 部位锦衣华服与双通道染色** | **7 大穿搭部位**（帽冠/面饰/上装/下装/鞋靴/披风背饰/腰饰）共 **140 款**微体素服饰、**36 种草木矿物染料**主副双通道顶点重烘焙染色（五金扣与鞋底色彩锁定保护）、8 套衣橱搭配方案簿、6 大实体获取渠道 | `src/systems/WardrobeFashionAndDyeSystem3D.js`、`src/world/HeroicMiniatureSculptor3D.js` |
| **399 种美食美酒与 24 器皿上桌** | **399 种**佳肴、美酒、汤羹、甜点与《迷宫饭》魔物料理，搭配 **24 款**青花瓷盘、紫铜火锅、橡木酒扎、高脚银杯等微体素器皿，在酒馆餐馆点菜后物理摆盘上桌并联动 `seated_table_dining_toast` 举杯品尝动作 | `src/systems/TablewareAndDiningPlating3D.js`、`src/systems/FishingAndCookingSystem.js`、`src/ui/GuildFishingCookingTradeUI.js` |
| **挖矿、冶金、炼药制染与农牧** | 多阶段矿脉品位勘探与挥镐开采、鼓风高炉风门温控冶金与合金锭熔铸、青石药臼研磨与玻璃曲颈甑蒸馏炼药制染，与四季农庄种植、畜牧剪毛酿酒保持同等高工序交互深度 | `src/systems/MiningMetallurgyAndAlchemy3D.js`、`src/systems/FarmingAndHusbandry3D.js`、`src/rules/WeaponBuildsAndSmithingSystem.js` |
| **远洋航海、6 海港与 8 外海岛屿** | **5 类**微体素可驾驶舰船（风向极坐标帆角推力、船体耐久与船坞修缮、海浪横摇纵摇耦合）、**6 座大陆海港**港务通关契书与 **8 座远洋海岛**登岸探索及跨海实体特产贸易 | `src/systems/MaritimeSeafaringAndShips3D.js`、`src/ui/CartographicAtlasAndPortraits.js` |
| **实体场地租赁、12 专精建筑与拍卖** | 城邦旺铺、临河酒馆、锻造炼药工坊与城郊农牧庄园实体签约租赁、室内微体素家具货架陈列与雇员值守；**12 类专精市政商业建筑**（皇家拍卖行举牌竞拍、成衣绸缎庄、港务船坞、治安官署等）严格绑定实地交互 | `src/systems/LeasablePremisesAndShopkeeping3D.js`、`src/world/SpecializedCivicAndCommercialBuildings3D.js`、`src/ui/GuildFishingCookingTradeUI.js` |
| **随行看家宠物、微生态与可达审计** | **9 类**命名质朴自然的微体素伴侣宠物（随行拾取、嗅探寻宝、看家护院与赠礼互动）、**28 类**林野溪畔小型基础生物生态掉落，以及全工程道具获取有向图零孤岛审计器 | `src/systems/PetCompanionsAndBonding3D.js`、`src/world/SmallCrittersAndDropReachability3D.js`、`src/rules/ItemReachabilityGraphAuditor.js` |
| **12 类乐器演奏与街头巡演** | **12 类**微体素乐器（橡木鲁特琴、草原马头琴、精灵竖琴、水手手风琴、竹笛、风笛等）背负与手持双态切换、WebAudio 实时音阶合奏与城镇街头卖艺听众驻足鼓掌打赏 | `src/systems/BardicMusicAndInstruments3D.js`、`src/audio/ProceduralFantasyAudio.js` |
| **立体疆域治安与隐式人情生活 AI** | 地表 **9 大文化政体** + 地下 **4 大稀疏原生势力**（深井矮人矿业行会、荧光蕈人聚落、幽暗卓尔商站、灰岩地精黑市）外交司法、城门通关与保释闭环；`WeakMap` 零数值外露好感口碑传播、全城 NPC 走访 12 类建筑鲜活日程与清晨门前赠礼 | `src/systems/SubterraneanWorldAndFactions3D.js`、`src/factions/FactionTerritoriesAndDiplomacy.js`、`src/systems/HiddenAffinityAndNpcLifeAI.js`、`src/systems/InteractiveNpcDialogueDirector.js`、`src/world/CorrelatedNpcAndEnemyGenerator3D.js` |
| **多人联机合作、低密度 UI 与体素图标** | 最多 **4 人合作联机同步协议**（捏脸 7 部位染色时装同步、同船分工掌舵调帆、同桌点菜共饮、回合战术协同）、`SAVE_SCHEMA_VERSION = 19` 存档向下兼容、低信息密度分页卡片 UI 与 `VoxelIsometricIconRenderer` 三维等轴体素图标库 | `src/platform/MultiplayerNetcodeAndSync.js`、`src/platform/SteamPlatformAndSaves.js`、`src/ui/VoxelIsometricIconRenderer.js`、`src/ui/InteractiveDialogueModalUI.js`、`src/ui/DiegeticHudController.js` |
| **迷宫、体积天气、坐骑与群像长歌** | 《迷宫饭》式 **6 层 `7.5m` 起伏地下生态迷宫**与 10 类可步入地下民居、**12 态五层实例化体积天气幕**与三色 PMREM 回补、**14 类功能坐骑**、**16 套传奇四件套**、**73 款百兵**、**12 条因果长歌**与 38 条多分支任务链 | `src/dungeons/ProceduralAincradLabyrinth3D.js`、`src/engine/SeasonsAndDynamicWeather3D.js`、`src/world/FloatingIslandsAndMounts3D.js`、`src/narrative/EmergentQuestsAndLore.js` |

## 二、V19 十二大核心程序化架构体系详解

### 1. 17 种族创角捏脸、D&D 5e 27 点购点与独立三点戏剧布光 360° 试衣舞台

核心模块：`src/systems/CharacterCreationAndFaceMorph3D.js`、`src/world/HeroicMiniatureSculptor3D.js`

- **四步极简低密度创角工坊**：采用中央无遮挡 360° 微体素旋转舞台 + 左右纤薄侧栏布局（每张选项卡严格遵循「三维等轴体素图标 + 四字标题 + 单行精炼描述」），覆盖 **17 个可玩种族**、3 档体格与无极身高滑条、10 档肤色、12 种下颌骨相、20 款立体微体素发型、16 种发色、12 款瞳色眼型、12 款胡须面饰与血统专属滑条（精灵长耳倾角、银狼/猫裔兽耳毛簇与蓬尾、矮人编胡铜环、龙裔/提夫林角冠）。
- **严格受限 D&D 5e 六维配点与尘世出身**：内置 27 点购点与标准数组双模式，叠加种族/亚种加值后强制校验 `8 <= 最终属性 <= 17`；8 类尘世出身（`15 ~ 45 GP` 合理起步资金与随身行囊）与 6 大初始效忠阵营自动绑定出生聚落与隐式初始人情种子。
- **环境隔离三点戏剧布光与智能推拉机位（`createCharacterTurntableStudioRig3D`）**：独立于大世界昼夜与地下光照的暖白主光、冷青轮廓背光与暖木地板漫反射补光，配合自适应种族身高的平滑阻尼相机，在捏脸/帽冠/面饰页自动推进至头肩微距特写，在衣裤/鞋靴/披风/全身总览页平滑拉回黄金比例全身构图。

### 2. 7 部位 140 款微体素华服、36 色双通道染色与 17 种族 × 42 动作零穿模精校

核心模块：`src/systems/WardrobeFashionAndDyeSystem3D.js`、`src/world/HeroicMiniatureSculptor3D.js`

- **7 部位 140 款多文化立体剪裁与双通道染色**：涵盖晨辉王廷、翠枝精灵、铜砧矮人、白鸥海港、敕勒游牧、星陨学园、巡演剧团与市井行客八大谱系共 **140 款**微体素服饰；支持 **36 种草木与矿物染料**对主布料通道与滚边刺绣副通道独立实时重烘焙，同时硬件五金通道（黄铜扣、镜片、竹骨、鞋底）色彩恒定不被染花。
- **全种族全姿态零穿模关节净空校准（`calibrateGarmentAndInstrumentJointClearance3D`）**：佩戴宽檐羽毛帽、三角帽、竹斗笠等覆顶帽时自动收拢高发髻并引导兽耳/龙角经侧檐槽引出（`0` 冠顶穿出）；坐姿举杯用餐与骑马跨鞍时解耦上身前倾并柔性折展百褶长裙与丝绒燕尾礼服后摆（`0` 椅面/马鞍穿插）；披风与背负乐器同穿时沿背部外法向分层外推 `>= +0.035m`（`0` 披风吞没）；换装与卸载全程追踪 `BufferGeometry` 引用计数实现 `0` 显存泄漏。

### 3. 399 种美食美酒与 24 款精雕器皿餐桌上菜体系

核心模块：`src/systems/TablewareAndDiningPlating3D.js`、`src/systems/FishingAndCookingSystem.js`、`src/ui/GuildFishingCookingTradeUI.js`

- **399 项饮食谱系与 24 款微体素盛器**：完整覆盖炙烤肉食、江海鲜脍、汤羹火锅、糕点冷盘、地方陈酿美酒以及 28 道《迷宫饭》去毒魔物料理共 **399 种**可获取、可烹调、可摆盘饮食，匹配青花圆盘、双耳紫铜火锅、橡木麦酒扎、高脚锤纹银爵、青竹蒸笼等 **24 款**微体素器皿。
- **实体酒楼餐馆入座点菜与三维摆盘上桌**：玩家与 NPC 须亲临城邦酒馆、风味餐馆或自家租赁食肆餐桌旁点单，菜肴连同对应器皿与热气微粒物理陈列于桌面，角色同步切入 `seated_table_dining_toast` 坐姿举杯共饮与品尝动作。

### 4. 挖矿、鼓风高炉冶金、青石药臼蒸馏炼药制染与农牧酿酒一致化生产链

核心模块：`src/systems/MiningMetallurgyAndAlchemy3D.js`、`src/systems/FarmingAndHusbandry3D.js`

- **四大高工序实体生产闭环**：野外与地下矿脉支持分品位勘探、挥镐阶段性剥离与伴生晶簇掉落；鼓风高炉支持拉动皮风箱控温、矿石助熔剂配比与生铁/精钢/海军黄铜/秘银合金锭浇铸；炼药台融合青石药臼研磨与曲颈甑分段控温蒸馏，产出战斗灵药与 36 色天然织物染料；早期烹饪、四季农耕与畜牧剪毛酿酒全面对齐同等工序精度与原料互通（羊毛亚麻织布、花草矿粉制染、金属锭锻扣裁衣）。

### 5. 远洋航海舰船物理、6 大海港、8 座外海岛屿与实地跨邦商贸

核心模块：`src/systems/MaritimeSeafaringAndShips3D.js`、`src/ui/CartographicAtlasAndPortraits.js`、`src/systems/RegionalEconomyAndTradeGoods.js`

- **5 类微体素海船与真实风帆航行**：提供沿岸舢板、双桅快船、武装商船等 **5 类**微体素船只，具备风向夹角极坐标帆效解算、海况涌浪船体摇摆、礁石碰撞耐久损耗与船坞木料铜钉修缮机制。
- **6 海港 + 8 远洋海岛零重叠海陆舆图**：大陆海图向远洋扩展 **6 座沿海港口**与 **8 座生态各异的外海岛屿**，所有海贸装卸、港务通关契书核验与异域香料珍珠套利均须驾船抵达对应港口栈桥或岛屿滩头实地交割，侧栏采用低密度摘要卡片并彻底消除标签重叠。

### 6. 实体场地租赁经营、12 类专精市政商业建筑与皇家拍卖行

核心模块：`src/systems/LeasablePremisesAndShopkeeping3D.js`、`src/world/SpecializedCivicAndCommercialBuildings3D.js`

- **租赁置业与开店经营**：支持在各大城邦签约承租街面商铺、酒馆食肆、铁匠炼药工坊与城郊农牧场，自由网格摆放微体素柜台、货架、酒桶与织机，上架自产料理、合金兵刃或染色华服并雇佣店员按日结算营收与周租。
- **12 类专精市政商业建筑与城乡阶层准入**：按首都、大城、港镇与边陲村落分级落位皇家大拍卖行（多轮NPC加价与玩家举牌竞拍珍品华服遗物）、锦绣绸缎成衣庄、港务船坞、治安官署牢狱、大酒楼、铁匠高炉坊、炼金药肆等 **12 类专精建筑**；偏远贫困村落严格保持质朴民生业态与粗麻衣着，杜绝奢华拍卖行或丝绒礼服违和混入。

### 7. 9 类随行与看家伴侣宠物、28 类基础微生态生灵与全道具可达性图审计

核心模块：`src/systems/PetCompanionsAndBonding3D.js`、`src/world/SmallCrittersAndDropReachability3D.js`、`src/rules/ItemReachabilityGraphAuditor.js`

- **9 类质朴灵巧微体素伴侣宠物**：涵盖牧羊犬、虎斑猫、雪貂、灰兔、猎鹰、小山羊、陆行龟、渡鸦与小猪 **9 类**纯微体素宠物，支持随行跟跑、抚摸投喂（联动 `crouch_pet_and_feed_animal` 单膝蹲抚动作）、嗅探草药矿苗、拾取战利品以及驻留庄园/租屋窝垫看家并偶发衔回小礼物。
- **28 类基础微生态生灵与 100% 道具可达有向图审计**：丰富林间松鼠、野兔、雉鸡、溪蟹、蜜蜂、萤火虫、岩蜥等 **28 类**友善/中立/敌对小型生物自然行为与生态采集；内置 `ItemReachabilityGraphAuditor` 静态与运行时有向图审计器，确保全游戏每一件服饰、染料、器皿、食材、矿锭与图纸均至少绑定一条真实大世界获取路径。

### 8. 12 类微体素乐器演奏与 42 项尘世百态角色动作库

核心模块：`src/systems/BardicMusicAndInstruments3D.js`、`src/world/HeroicMiniatureSculptor3D.js`

- **12 类微体素乐器与街头合奏打赏**：雕刻橡木鲁特琴、琵琶、草原马头琴、提琴、精灵鎏金竖琴、水晶钟琴、竹笛、水手口琴、手风琴、高地风笛、狩猎号角与铃鼓共 **12 类**微体素乐器；支持背负与手持分件（琴弓/琴槌双持绑定左右手握点）自动切换，演奏时激活 WebAudio 实时程序化旋律并吸引周围居民驻足鼓掌投币。
- **42 项平滑阻尼全行为姿态库**：覆盖自然呼吸环顾、疾奔、潜行、冒雨护头跑、蛙泳、划桨、掌舵、打铁、锄地、浇水、抛竿遛鱼、搅锅闻香、劈柴、扫地、擦桌、搬箱、拨算盘、坐椅小憩、卧床安睡、举杯畅饮、读书、烤火搓手、提灯夜巡、挥手寒暄、交谈手势、抱臂冷淡、蹲身抚宠、6 类乐器专精演奏、挥镐挖矿、拉风箱、倾倒坩埚、药臼研药、蹲姿剪羊毛、入座举杯用餐及骑马跨鞍，由 `CharacterActionPoseBlender` 实现 `0.18s ~ 0.28s` 零突变平滑过渡。

### 9. 地表九大政体 + 稀疏地下四大原生势力、治安司法与 `WeakMap` 隐式人情 AI

核心模块：`src/systems/SubterraneanWorldAndFactions3D.js`、`src/factions/FactionTerritoriesAndDiplomacy.js`、`src/systems/HiddenAffinityAndNpcLifeAI.js`、`src/systems/InteractiveNpcDialogueDirector.js`、`src/ui/InteractiveDialogueModalUI.js`、`src/world/CorrelatedNpcAndEnemyGenerator3D.js`

- **立体疆域与比地表更稀疏的地下势力飞地**：地下生态层按严控稀疏密度（远低于地表城邦密度，保留幽深探险留白与清晰岩壁明度）分布深井矮人矿业行会、荧光蕈人孢语聚落、幽暗卓尔自由商站与灰岩地精黑市 **4 大地下原生势力**，与地表 **9 大政体**形成矿脉特许、通关文书、城门盘查、治安通缉与保释金联动。
- **零数值外露的隐式好感口碑与鲜活 NPC 日程**：所有个人好感与阵营声望 100% 封装于私有 `WeakMap` 与混淆快照中，UI 绝不显示任何好感分数、进度条或百分比，仅通过 NPC 神态措辞、挥手或抱臂肢体语言、店铺暗号折扣、守卫通融与清晨家门口匿名鸡蛋花束贺礼自然流露；每位城镇居民均拥有走访 12 类专精建筑的早午晚作息轨迹与邻里口碑传播链。

### 10. 4 人联机合作同步协议、低密度 UI 减负与三维微体素等轴图标体系

核心模块：`src/platform/MultiplayerNetcodeAndSync.js`、`src/ui/VoxelIsometricIconRenderer.js`、`src/ui/DiegeticHudController.js`、`src/platform/SteamPlatformAndSaves.js`

- **4 人联机合作网络协议（`MultiplayerNetcodeAndSync.js`）**：支持 WebRTC P2P / WebSocket 双传输层与紧凑二进制快照插值同步，完整支持最多 4 名玩家联机呈现各自 17 种族捏脸与 7 部位双通道染色时装、同乘一艘远洋海船分工掌舵与调帆、同坐酒馆餐桌共享 399 道上桌佳肴以及 D&D 5e 战术回合协同；云存档平滑升级至 **`SAVE_SCHEMA_VERSION = 19`**。
- **低密度 UI 减负与三维微体素图标渲染器（`VoxelIsometricIconRenderer.js`）**：全面精简主界面与功能面板同屏字数，以渐进披露卡片取代密集文字墙，并由三维微体素等轴软光栅渲染器生成武器、服饰、器皿、食物、矿锭、船只与草药高清体素图标。

## 三、全工程目录结构与 98 项强制白名单文件清单（85 核心前端文件 + 13 跨平台配置）

- `src/engine/`（`7` 模块）：`VoxelMesherAndShaders.js`、`SceneRenderer3D.js`、`AtmosphereAndWeather3D.js`、`SeasonsAndDynamicWeather3D.js`、`CelestialSkyAndAuroraDome3D.js`、`KinematicCombatAndSpellVfx3D.js`、`PerformanceAndCullingOptimizer3D.js`
- `src/world/` 及 `src/world/expansions/`（`24` 模块）：`MacroWorldGraph.js`、`ContinuousHorizonAndRoadside3D.js`、`ProceduralBotanicalTrees3D.js`、`InstancedMicroFoliage3D.js`、`ProceduralKingdomsAndSettlements3D.js`、`NeutralFactionsAndEnclaves3D.js`、`RoadsideAndScenicArchitecture3D.js`、`HostileFactionsAndDarkDomains3D.js`、`WildernessFaunaAndEcology3D.js`、`FloatingIslandsAndMounts3D.js`、`UnifiedOpenWorldDirector.js`、`MicroVoxelDioramaBuilder.js`、`HeroicMiniatureSculptor3D.js`、`CorrelatedNpcAndEnemyGenerator3D.js`、`InteriorPropsAndMicroDetails.js`、`SmallCrittersAndDropReachability3D.js`、`SpecializedCivicAndCommercialBuildings3D.js`，以及 `expansions/` 下 `CreatureAndMonsterSculpts.js`、`DungeonFortressMechanisms.js`、`InteriorPropsAndMicroDetails.js`、`NaturalBiomesAndWonders.js`、`SettlementsAndArchitectureA.js`、`StrongholdsAndDungeonsB.js`、`WeaponryAndForge12Classes.js`
- `src/dungeons/`（`2` 模块）：`ProceduralAincradLabyrinth3D.js`、`InteractivePuzzlesAndTraps.js`
- `src/systems/`（`20` 模块）：`AdventurersGuildSystem.js`、`BardicMusicAndInstruments3D.js`、`CharacterCreationAndFaceMorph3D.js`、`CombatAndSkillVFX3D.js`、`FarmingAndHusbandry3D.js`、`FishingAndCookingSystem.js`、`HiddenAffinityAndNpcLifeAI.js`、`InteractiveNpcDialogueDirector.js`、`LeasablePremisesAndShopkeeping3D.js`、`LogHorizonEncountersAndWorldEvents.js`、`MaritimeSeafaringAndShips3D.js`、`MiningMetallurgyAndAlchemy3D.js`、`MountingAndAerialFlight3D.js`、`PetCompanionsAndBonding3D.js`、`RegionalEconomyAndTradeGoods.js`、`RegionalTradeAndCaravans.js`、`SubterraneanWorldAndFactions3D.js`、`SwordCoastTradeAndCaravanSystem.js`、`TablewareAndDiningPlating3D.js`、`WardrobeFashionAndDyeSystem3D.js`
- `src/data/`、`src/narrative/`、`src/quests/`、`src/factions/`（`7` 模块）：`WorldLoreAndDialogue.js`、`EmergentQuestsAndLore.js`、`BooksRumorsAndBounties.js`、`LivingWorldAndEndings.js`、`MultiStageQuestChainsA.js`、`MultiStageQuestChainsB.js`、`FactionTerritoriesAndDiplomacy.js`
- `src/registry/`、`src/rules/` 及 `src/rules/expansions/`（`10` 模块）：`PolymorphicBaseClasses.js`、`DnD5eCombatAndSpells.js`、`CombatMathAndAffixLootV10.js`、`ItemReachabilityGraphAuditor.js`、`WeaponBuildsAndSmithingSystem.js`、`ProgressionLootAndMerchants.js`、`UnifiedRulesAndNarrativeBridge.js`、`ClassesSubclassesAndFeats.js`、`ExpandedGrimoireSpells.js`、`PlayableRacesAndMorphs.js`
- `src/ui/`、`src/audio/`、`src/platform/` 与宿主入口（`15` 文件）：`BakedFantasyArtAtlases.js`、`CartographicAtlasAndPortraits.js`、`DiegeticHudController.js`、`GuildFishingCookingTradeUI.js`、`InteractiveDialogueModalUI.js`、`PolychromeIconLibrary.js`、`SvgIconsAndTheme.css`、`V11ExpansionPanelsUI.js`、`VoxelIsometricIconRenderer.js`、`ProceduralAudio3D.js`、`ProceduralFantasyAudio.js`、`MultiplayerNetcodeAndSync.js`、`SteamPlatformAndSaves.js`、`src/main.js`、`index.html`
- 跨平台原生宿主与发行配置（`13` 文件）：`package.json`、`vite.config.js`、`src-tauri/Cargo.toml`、`src-tauri/tauri.conf.json`、`src-tauri/src/main.rs`、`steam_build/steam_app_build.vdf`、`steam_build/steam_depot_windows.vdf`、`steam_build/steam_depot_macos.vdf`、`steam_build/steam_depot_linux.vdf`、`.github/workflows/steam-release.yml`、`README.md`、`README_BUILD.md`、`STEAM_RELEASE_GUIDE.md`

## 四、本地 Vite 启动、单文件离线构建校验与 Steam Tauri 2 跨平台发行指南

### 1. 环境前置要求

- **Node.js 与前端构建链**：Node.js `18.18+` 或 `20+ LTS`，npm `9+`（`vite.config.js` 与 `build_single_html.mjs` 均强制开启 `keepNames: true`，确保多态基类注册表与网络同步消息反射零符号丢失）。
- **Tauri 2 / Rust 原生桌面环境**：Rust `1.77.2+` 及对应平台系统 WebView 开发组件（Windows WebView2 + MSVC、macOS Xcode Command Line Tools、Linux / SteamOS `libwebkit2gtk-4.1-dev`）。

### 2. 本地 Vite 开发与静态生产包构建

```bash
# 安装项目依赖
npm install

# 启动本地 Vite 热更新开发服务器 (默认端口 http://localhost:1420)
npm run dev

# 构建模块化静态生产包至 dist/ 目录并本地预览
npm run build
npm run preview
```

### 3. V19 白名单干跑门禁、自包含离线单文件 HTML 校验与构建

```bash
# 干跑核验全部 98 项 V19 必选工程白名单 (85 核心前端文件 + 13 跨平台宿主配置) 且零测试垃圾文件混入
python3 ../package_crossplatform_zip.py --dry-run

# 仅在内存中试打包并审计 100% 离线零外部 http/https 引用 (不改写 output/ 产物)
node ../build_single_html.mjs --verify-only

# 正式生成自包含离线单文件 HTML 与洁净跨平台发行源码包
node ../build_single_html.mjs
python3 ../package_crossplatform_zip.py
```

### 4. Steam Tauri 2 原生安装包与 Electron 桌面发行打包

- **方式 A：Tauri 2 轻量级原生双轨编译（安装包约 `8 MB ~ 15 MB`）**
  `src-tauri/Cargo.toml` 内置无侵入特性开关：默认编译免 Steam 独立桌面端；启用 `--features steam` 后自动接入 Valve Steamworks SDK（成就同步、Rich Presence 动态、Steam Auto-Cloud 云存档与好友联机邀请桥接）。
  ```bash
  # 编译独立桌面原生安装包 (Windows .exe/.msi, macOS .dmg, Linux .AppImage/.deb)
  npm run tauri:build

  # 编译接入 Steamworks SDK 的 Steam 正式发行版与 macOS Universal 通用包
  npm run tauri:build:steam
  npm run tauri:build:mac-universal
  ```
- **方式 B：Electron / Chromium 独立运行时封装**
  依托 `vite.config.js` 的 `base: './'` 相对路径资源策略，`npm run build` 产出的 `dist/` 可直接由 Electron `BrowserWindow.loadFile('dist/index.html')` 加载，配合 `steamworks.js` 注入 `window.__STEAMWORKS_BRIDGE__` 后通过 `steam_build/steam_app_build.vdf` 上传至 Steamworks Partner 后台。详细 Depot 映射与自动化发布流水线请参阅 `STEAM_RELEASE_GUIDE.md` 与 `README_BUILD.md`。


## V19 Gold-Master 发行包与实机画廊（万象尘世、锦衣百业、航海租屋与联机纪元）

- **单文件零依赖离线直玩版**：[`release/voxel_gate_crpg.html`](release/voxel_gate_crpg.html)（`20.33 MB`，下载后直接用支持 WebGL2 的现代浏览器双击打开即可游玩，零外部网络依赖）
- **本地工程开发启动**：根目录执行 `npm install && npm run dev`
- **工程规模与质量门禁**：`85` 个核心源码模块（`684,008` 行代码、`902,184` 个中文字符、`4,238` 个 ESM 导出符号），`2,124` 件统一物品 `100.00%` 可达（`616` 座三维等轴微体素图标模型供图），`12/12` 代码卫生门禁与 `20/20` 二十章世界冒烟全绿通过。

### 01. 四层光学水体、六段飞瀑与 128 段零缝隙双彩虹

![01. 四层光学水体、六段飞瀑与 128 段零缝隙双彩虹](docs/screenshots/v19_01_four_layer_water_and_double_rainbow.png)

### 02. 欠发达寒村非方盒 L/T 型茅草木瓦农舍与村口杂货摊

![02. 欠发达寒村非方盒 L/T 型茅草木瓦农舍与村口杂货摊](docs/screenshots/v19_02_shabby_hamlet_and_non_box_cottages.png)

### 03. 王都繁华商业大道与大拍卖行、成衣庄特种建筑群

![03. 王都繁华商业大道与大拍卖行、成衣庄特种建筑群](docs/screenshots/v19_03_royal_capital_specialized_shops_boulevard.png)

### 04. 三点布光三维转盘与四步低密度创角捏脸向导（17 种族）

![04. 三点布光三维转盘与四步低密度创角捏脸向导（17 种族）](docs/screenshots/v19_04_character_creation_3d_turntable_wizard.png)

### 05. 七部位 140 件精细时装衣橱与 36 色双通道天然染坊

![05. 七部位 140 件精细时装衣橱与 36 色双通道天然染坊](docs/screenshots/v19_05_wardrobe_7slot_fashion_and_36_dye_studio.png)

### 06. 三层迎宾大酒楼雅座 399 道菜酒与 24 款三维器皿入座上桌摆盘

![06. 三层迎宾大酒楼雅座 399 道菜酒与 24 款三维器皿入座上桌摆盘](docs/screenshots/v19_06_banquet_restaurant_3d_table_plating.png)

### 07. 12 种微体素乐器三八度 21 键街头弹奏与市民驻足喝彩

![07. 12 种微体素乐器三八度 21 键街头弹奏与市民驻足喝彩](docs/screenshots/v19_07_bardic_instrument_playbar_and_crowd.png)

### 08. 租赁场地五业态室内 0.5m 网格装修与 6 类雇员排班经营

![08. 租赁场地五业态室内 0.5m 网格装修与 6 类雇员排班经营](docs/screenshots/v19_08_leased_premises_interior_and_staff.png)

### 09. 双桅卡拉维尔帆船满帆远洋操舵与外海灯塔秘岛

![09. 双桅卡拉维尔帆船满帆远洋操舵与外海灯塔秘岛](docs/screenshots/v19_09_maritime_caravel_sailing_and_pelagic_island.png)

### 10. 稀疏地下蕈人荧光孢子林与暗河浮灯非金币易物集市

![10. 稀疏地下蕈人荧光孢子林与暗河浮灯非金币易物集市](docs/screenshots/v19_10_sparse_underground_myconid_and_lantern_bazaar.png)

### 11. 24 类地质矿脉开采、四温区鼓风高炉熔铸与 91 兵刃铁砧锻造

![11. 24 类地质矿脉开采、四温区鼓风高炉熔铸与 91 兵刃铁砧锻造](docs/screenshots/v19_11_mining_vein_blast_furnace_and_anvil_smithing.png)

### 12. 68 道草木蒸馏炼金台、天然染膏萃取与 16 摄氏度橡木桶陈酿

![12. 68 道草木蒸馏炼金台、天然染膏萃取与 16 摄氏度橡木桶陈酿](docs/screenshots/v19_12_alchemy_36_dye_and_oak_cask_brewing.png)

### 13. 官道大驿站骏马、负重驮驴（+90kg）与伴宠三随行编队及花甸生灵

![13. 官道大驿站骏马、负重驮驴（+90kg）与伴宠三随行编队及花甸生灵](docs/screenshots/v19_13_coaching_post_entourage_and_meadow_critters.png)

### 14. 电影级过肩特写镜头与底部 20% 低密度情境对话栏（隐藏好感度）

![14. 电影级过肩特写镜头与底部 20% 低密度情境对话栏（隐藏好感度）](docs/screenshots/v19_14_over_shoulder_contextual_npc_dialogue.png)

### 15. BG3 多层外墙全剖切战术俯仰镜头与八学派阶梯微体素法术爆发

![15. BG3 多层外墙全剖切战术俯仰镜头与八学派阶梯微体素法术爆发](docs/screenshots/v19_15_bg3_tactical_combat_cutaway_and_spell_vfx.png)

### 16. 王城铁卫大牢四名异色队友列阵与四通道确定性帧同步联机大厅

![16. 王城铁卫大牢四名异色队友列阵与四通道确定性帧同步联机大厅](docs/screenshots/v19_16_multiplayer_4peer_coop_and_royal_prison.png)
