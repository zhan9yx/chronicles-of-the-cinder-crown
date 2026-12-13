# 《烬冠之门》Chronicles of the Cinder Crown — V10 Steam 1.0 Commercial Flagship Edition

本项目为可直接打包上线 Steam（Windows / macOS / SteamOS & Steam Deck）与离线 WebGL2 浏览器的次世代微体素开放世界 CRPG + 日系王道冒险者公会/生活模拟融合商业级工程（全工程 `43` 个核心源码模块、逾 `134,600` 行零外部运行时资源依赖原生 Three.js + GLSL 代码，严格遵循 **0 Unicode Emoji** 奇幻美术标准）。

## V10 Steam 1.0 核心玩法与技术架构总览

1. **深度 D&D 5e × JRPG 数值与韧性破防机制（`src/rules/CombatMathAndAffixLootV10.js`, `DnD5eCombatAndSpells.js`）**
   - 完整 `Lv.1 ~ Lv.12` 升级曲线、`1 ~ 6 环` 高阶法术位、四档战役难度（故事 / 平衡 / 战术大师 / 荣耀铁人）、借机攻击、高低差与夹击优势。
   - **弱点属性与护甲架势破防（`Poise & BREAK!`）**：命中弱点属性造成双倍削韧，击空架势触发 `BREAK! 破防失衡`（金色圣盾崩碎 3D 特效、眩晕跳过回合并承受暴击易伤）。
   - **5 阶地域因果随机词缀装备、6 套三件套共鸣、16 方战斗炼金与 12 种元素符文石锻镶**。
2. **三段式运动学打击感、3D 弧形刀光与 22 种零 GC 对象池法术奇观（`src/engine/KinematicCombatAndSpellVfx3D.js`）**
   - 蓄力侧身、踏步突进斩击、`55ms` 命中顿帧（Hit-Stop）、抛物线实体羽箭、双手浮空双层旋转六芒星咏唱，以及挥竿抛线、咬钩角力、铁锅掌勺、公会捶胸行礼等生活动作。
   - 参数化曲面 **3D 新月弧形刀光剑气（6 种元素刀弧）** 与 **22 种多阶段预分配对象池法术特效**（三环火球蘑菇火云+震屏、3D 分叉锯齿连环雷霆、破土六棱寒冰尖刺、神圣光柱与公转符文圣剑、碎盾破防迸射）。
3. **全场景渲染性能优化与四级距离骨骼 LOD（`src/engine/PerformanceAndCullingOptimizer3D.js`, `VoxelMesherAndShaders.js`）**
   - 贪婪网格化 `TypedArray` 复用工作池、亚体素微浮雕与高阶 Voronoi 水体焦散距离自适应着色器 LOD。
   - 零分配视锥球体裁剪 + **四级距离骨骼动画降频调度（`60Hz / 20Hz / 6Hz / >105m 休眠零 DrawCall`）**、`24Hz` 球体预筛射线拾取、动态分辨率帧率守护与 **`[F3]` 锻铜实时帧率遥测铭牌**。
4. **因果关联多体型种族 NPC、35 类敌对变体与 40 种野外生态生物/日系魔物（`CorrelatedNpcAndEnemyGenerator3D.js`, `WildernessFaunaAndEcology3D.js`）**
   - 真实种族解剖体型缩放（`0.66x` 半身人/侏儒/狗头人、`0.80x` 壮硕矮人、`1.04x` 修长精灵、`1.14x~1.26x` 半兽人/龙裔/大地精/熊地精/豺狼人）与 `69` 套职业/敌军 `0.042m` 精雕微缩服饰。
   - 栖息于 12 大自然生态群系的 `85` 只动态生态生物：金秋叉角赤鹿、梅花牝鹿、獠牙野猪、蓬尾赤狐、霜原雪兔、高山盘羊、浮水绿头野鸭、单腿捕鱼白鹭、水下 `0.25m` 8 字游弋 3D 虹鳟金鲤鱼群，以及日系王道**翠露/红莲/秘银皇冠金属史莱姆**、伪装宝箱怪、灰港巨型河蟹、狮鹫巡天兽与苔背古树巨陆龟（支持德鲁伊/游侠自然交谈投喂或远程狩猎采集食材）。
5. **12 区域动态供需贸易、跨城套利与商队押运（`src/systems/RegionalTradeAndCaravans.js`）**
   - `12` 座区域特色交易所、`28` 种地域大宗特产（原产丰饶 `0.62x~0.78x` 低价进货 -> 紧缺高需 `1.32x~1.68x` 高价套利）、`16` 类《剑湾商情风闻》动态涨跌事件、双向全品类买卖、`D20` 游说/威吓议价与跨城行商押运契约。
6. **河畔 3D 交互垂钓与沸腾铁锅料理研发（`src/systems/FishingAndCookingSystem.js`）**
   - `16` 座 3D 河畔垂钓木栈桥、`6` 种鱼饵拟饵、3D 悬链弯曲鱼线与红白浮漂水花、高频零闪烁动态张力角力小游戏（含 `D20` 巧手速钓）、`28` 种剑湾鱼类生态图鉴（含金冠尺寸记录与四大传说鱼王）。
   - `12` 口冒热气微粒的 3D 沸腾铸铁大锅、`32` 种生鲜食材、**三槽自由投料研发未知食谱** + `36` 道剑湾传世食谱、三星大成功皇家料理、全队属性饱腹增益与同伴挚爱料理好感共鸣。
7. **日系王道【灰星冒险者公会】体系（`src/systems/AdventurersGuildSystem.js`）**
   - `F (黑铁) -> SS (烬冠传奇)` 八阶冒险者铭牌与阶级晋升试炼，看板娘**艾莉西亚·星羽**、总会长**雷恩哈特·断钢**、魔物料理长**巴尔托·金杓**，3D 实景公会放榜木亭与总堂柜台，`42` 项六大类火漆悬赏委托 + 每日动态刷新、`6` 名可招募第 5 席随行作战佣兵、`5` 条远征派遣路线与十大劲敌冒险团风云榜。
8. **Steamworks 1.0 发行级集成（`src/platform/SteamPlatformAndSaves.js`）**
   - **30 项 Steam 正式成就**、V10 原子化 5 槽位云存档（100% 向后兼容旧档 + JSON 导入导出）、`F5/F9` 快速存取档、Steam Deck 原生手柄交互与 Windows / macOS / Linux (SteamOS) SteamPipe 构建脚本。

---

## 一、环境前置要求

1. **Web 开发与构建**
   - Node.js `18.18+` 或 `20+`（推荐 LTS）
   - npm `9+` 或 pnpm `9+`
2. **Tauri 2 桌面端原生打包**
   - Rust 工具链 `1.77.2+`（可通过 `rustup` 安装）
   - **macOS**：Xcode Command Line Tools（`xcode-select --install`）
   - **Windows**：Microsoft C++ 生成工具（Visual Studio 2022 Desktop C++）与系统内置 WebView2
   - **Linux (Ubuntu/Debian)**：
     ```bash
     sudo apt update
     sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
     ```
3. **iOS / Android 移动端打包（Capacitor）**
   - **iOS / iPadOS**：macOS + Xcode `15+` + CocoaPods
   - **Android**：Android Studio + JDK `17` + Android SDK `API 34+`

---

## 二、Web 本地开发与生产构建

在项目根目录执行以下命令：

```bash
# 1. 安装依赖
npm install

# 2. 启动本地热更新开发服务器（默认监听 http://localhost:1420）
npm run dev

# 3. 输出静态生产包至 dist/ 目录
npm run build

# 4. 本地预览生产构建产物
npm run preview
```

---

## 三、桌面端原生安装包构建（Tauri 2）

Tauri 2 直接复用各操作系统底层高性能原生渲染内核（macOS WKWebView Metal、Windows Edge WebView2 DirectX、Linux WebKitGTK），安装包体积通常仅 **6 MB – 12 MB**，且自带原生本地卷宗存档命令（`save_chronicle_slot` / `load_chronicle_slot`）。

### 1. 准备应用图标
首次执行正式打包前，只需准备一张 `1024x1024` 的 PNG 图标（例如 `app-icon.png`），运行官方图标生成命令即可自动填充 `src-tauri/icons/` 所需的 `.icns`、`.ico` 与多分辨率 PNG：

```bash
npx tauri icon ./app-icon.png
```

### 2. 桌面开发联调模式
```bash
npm run tauri dev
```

### 3. 编译各平台正式安装包
```bash
npm run tauri build
```

构建完成后，原生安装包位于 `src-tauri/target/release/bundle/`：
- **macOS (`.dmg` / `.app`)**
  - 产物路径：`src-tauri/target/release/bundle/dmg/烬冠之门_1.0.0_aarch64.dmg`
  - 若需同时支持 Apple Silicon 与 Intel Mac，可执行：
    ```bash
    npx tauri build --target universal-apple-darwin
    ```
- **Windows (`.exe` NSIS 安装器 / `.msi`)**
  - 产物路径：
    - `src-tauri/target/release/bundle/nsis/烬冠之门_1.0.0_x64-setup.exe`
    - `src-tauri/target/release/bundle/msi/烬冠之门_1.0.0_x64_en-US.msi`
- **Linux (`.AppImage` / `.deb`)**
  - 产物路径：
    - `src-tauri/target/release/bundle/appimage/烬冠之门_1.0.0_amd64.AppImage`
    - `src-tauri/target/release/bundle/deb/烬冠之门_1.0.0_amd64.deb`

---

## 四、iOS 与 Android 原生移动端打包（Capacitor 6）

本项目的 UI 样式表（`src/ui/SvgIconsAndTheme.css`）已原生适配 `100dvh` 动态视口、`env(safe-area-inset-*)` 刘海/灵动岛安全边距与触控防误触策略（`touch-action: manipulation`），可直接封装至 iPhone、iPad 与 Android 平板/手机运行。

### 1. 初始化并添加原生移动平台
```bash
# 首次初始化 Capacitor 配置（若尚未生成 capacitor.config.json）
npm run cap:init

# 添加 iOS 与 Android 原生工程
npx cap add ios
npx cap add android
```

### 2. 同步前端生产资源至原生工程
每次修改前端代码后，运行同步指令自动编译 `dist/` 并拷贝至原生容器：
```bash
npm run cap:sync
```

### 3. 编译签名与真机部署
- **iOS / iPadOS (`.ipa`)**：
  1. 执行 `npm run cap:ios` 打开 Xcode 工程。
  2. 在 `Signing & Capabilities` 中选择你的 Apple Developer Team。
  3. 建议在 `Info.plist` 中锁定横屏模式（`UIInterfaceOrientationLandscapeLeft` 与 `UIInterfaceOrientationLandscapeRight`），以获得最佳 BG3 底部战术动作盘体验。
  4. 连接 iPhone / iPad 点击 **Run**，或选择 `Product -> Archive` 导出 `.ipa`。
- **Android (`.apk` / `.aab`)**：
  1. 执行 `npm run cap:android` 打开 Android Studio。
  2. 在 `AndroidManifest.xml` 的 `MainActivity` 上配置 `android:screenOrientation="sensorLandscape"` 与硬件加速 `android:hardwareAccelerated="true"`。
  3. 通过 `Build -> Generate Signed Bundle / APK` 导出可安装的 `.apk` 或上架用的 `.aab`。
