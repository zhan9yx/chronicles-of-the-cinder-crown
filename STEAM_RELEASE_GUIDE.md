# 《烬冠之门》(Chronicles of the Cinder Crown) Steamworks 接入、Steam Deck 适配与 SteamPipe 发行全流程指南

本文档面向《烬冠之门》工程与发行团队，完整覆盖从本地单机/Steam 双轨原生编译、Steamworks AppID 与 18 项官方成就后台配置、Steam Cloud 自动云存档路径映射、Steam Deck 掌机控制器布局模板到 SteamPipe (`steamcmd`) 正式上传发行的标准作业流程。

## 一、架构总览与双模式原生构建

本项目在 `src-tauri/` 原生宿主层与 `src/platform/SteamPlatformAndSaves.js` 前端平台层之间建立了无侵入式双轨桥接：

1. **独立桌面模式（默认无外部 DLL 依赖）**
   - `src-tauri/Cargo.toml` 默认 `default = []` 不强制链接 Steamworks 动态库，确保任何开发机在未安装 Valve Steamworks SDK 的情况下执行 `npm install && npm run tauri:build` 均可零报错直接产出原生安装包。
   - 多槽位存档（`slot_1`、`slot_2`、`slot_3`、`autosave`、`quicksave`）自动以原子写入方式（`.json.tmp` 重命名覆盖）落盘至系统应用数据目录 `app_data_dir/saves/*.json`，在纯 Web/Canvas 环境则自动无缝回退至 `try/catch` 保护的 `localStorage` 与内存双层缓存。

2. **Steam 正式发行模式（`--features steam`）**
   - 启用 Cargo `steam` 特性后，Rust 宿主通过 `steamworks` crate 调用 `steamworks::Client::init_app(AppId)`，打通前端 `AchievementManager.unlock(achId)` 成就解锁与 `AchievementManager.setRichPresence(statusText)` 好友状态同步。

### 本地编译指令速查

在项目根目录执行：

```bash
# 1. 安装前端与 Tauri CLI 依赖
npm install

# 2. 校验前端平台层语法并构建静态资源包 (dist/)
node --check src/platform/SteamPlatformAndSaves.js
npm run build

# 3. 编译独立桌面端原生版本（无需 Steamworks SDK 动态库）
npm run tauri:build

# 4. 编译启用 Steamworks SDK 的 Steam 发行版本
npm run tauri:build:steam

# 5. 在 macOS 上编译同时支持 Apple Silicon 与 Intel 的通用架构 Steam 版本
npm run tauri:build:mac-universal
```

### 本地开发联调 `steam_appid.txt` 配置

在未通过 Steam 客户端直接启动游戏、而是在终端运行 `npm run tauri:dev:steam` 时，请在 `src-tauri/` 目录旁放置临时文件 `steam_appid.txt`（注意：打包上传至 SteamPipe 时，各平台 `.vdf` 已自动排除该文件）：

```text
3289410
```

也可在启动时通过环境变量覆盖 AppID（例如在尚未分配正式 AppID 前使用 Valve 测试 ID `480` 进行接口冒烟验证）：

```bash
STEAM_APP_ID=480 npm run tauri:dev:steam
```

### 各平台 Steamworks 动态库随包放置规范

当以 `--features steam` 编译并发往 SteamPipe 时，请将 Valve 官方 SDK `redistributable_bin/` 下对应平台的运行时动态库与可执行文件置于同一目录：

| 目标平台 | 可执行文件位置 | 需随包放置的动态库 |
| :--- | :--- | :--- |
| Windows x64 | `steam_content/windows/cinder-crown-crpg.exe` | `redistributable_bin/win64/steam_api64.dll` |
| macOS Universal | `steam_content/macos/烬冠之门.app/Contents/MacOS/烬冠之门` | `redistributable_bin/osx/libsteam_api.dylib` |
| Linux x64 / SteamOS | `steam_content/linux/cinder-crown-crpg` | `redistributable_bin/linux64/libsteam_api.so` |

## 二、Steamworks 合作伙伴后台配置（AppID、成就与好友动态）

### 1. 应用与 Depot 基础映射

在 Steamworks Partner 后台（`SteamPipe -> Depots`）按以下编号（请将示例基准号 `3289410` 替换为团队正式获批的 AppID）建立三个操作系统仓库并绑定启动项：

| 仓库类型 | 示例 ID | 绑定操作系统 | 启动项可执行路径 (Launch Option) |
| :--- | :--- | :--- | :--- |
| 主应用 AppID | `3289410` | 全平台根配置 | - |
| Windows Depot | `3289411` | Windows (64-bit) | `cinder-crown-crpg.exe` |
| macOS Depot | `3289412` | macOS (Universal) | `烬冠之门.app` |
| Linux Depot | `3289413` | Linux + SteamOS | `launch-cinder-crown.sh` |

### 2. 18 项官方 Steam 成就注册表

在 Steamworks 后台 `Stats & Achievements -> Achievements` 中按下列 API Name 逐项录入（与 `src/platform/SteamPlatformAndSaves.js` 中的 `STEAM_ACHIEVEMENTS` 严格一一对应）：

| 序号 | Steamworks API Name | 中文标题 | 成就纪事描述 | 隐藏成就 |
| :--- | :--- | :--- | :--- | :--- |
| 01 | `ACH_FIRST_CLUE` | 初探暗渠 | 在碎石水车峡谷搜获第一件现场物证，揭开冷铁货契延误背后的暗流。 | 否 |
| 02 | `ACH_CLIFF_SHOVE` | 断崖坠星 | 借战术推撞之力，将敌手自双层断崖石拱桥或霜松高台推入深谷。 | 否 |
| 03 | `ACH_DEDUCE_CROWN` | 裂冠真名 | 在推演卷宗板上串联关键物证锁链，拼合裂冠秘铸司潜藏的阴谋全貌。 | 否 |
| 04 | `ACH_HIGH_GROUND_ACE` | 居高临下 | 占据高地优势发动远程箭矢或奥术射线打击，累计十次精准命中目标。 | 否 |
| 05 | `ACH_BARREL_CHAIN` | 火油连环 | 引燃火油桶或油脂地表触发连环爆燃，单次行动波及三名以上敌军。 | 否 |
| 06 | `ACH_REFORGE_MASTER` | 秘银重铸 | 在峡谷冷铁锻坊引燃炉火，以秘银矿脉重铸一件传世兵刃或甲胄。 | 否 |
| 07 | `ACH_FULL_PARTY` | 灰烬同盟 | 集结峡谷中的志同道合者，组建满编四人远征小队共赴深渊。 | 否 |
| 08 | `ACH_SANCTUM_VICTOR` | 圣堂破冕 | 踏入裂冠深渊圣堂击败终幕首领，令失控的余烬冠冕重归寂静。 | 是 |
| 09 | `ACH_NAT_TWENTY` | 命运天成 | 在二十面骰属性检定或战斗攻击检定中掷出天然二十点大成功。 | 否 |
| 10 | `ACH_DIP_BLADE` | 淬火锋芒 | 利用附赠动作将武器浸入火盆或毒液地表，并以附魔锋刃击倒强敌。 | 否 |
| 11 | `ACH_ABBEY_KEEPER` | 沉钟守夜 | 勘破沉钟修道院藏经阁与古冢石室的不死迷雾，履行守夜派的古老誓约。 | 否 |
| 12 | `ACH_FROST_FREEZE` | 寒渊凝滞 | 在黑水浅滩或分水铁闸以寒霜法术冻结水面，令踏足其上的敌军失衡倒地。 | 否 |
| 13 | `ACH_LIGHTNING_CONDUCT` | 雷鸣暗渠 | 向积水洼地或泻槽水脉导入电弧法术，借导电激流重创潜伏之敌。 | 否 |
| 14 | `ACH_SHADOW_INFILTRATOR` | 雾林潜影 | 在未被敌方哨卫识破的隐匿姿态下，悄然潜越雾林烧炭窑或南峡哨卡。 | 否 |
| 15 | `ACH_MISTY_VANGUARD` | 迷踪掠影 | 施展迷踪步跨越断崖裂隙，在单回合内夺取制高点并完成奇袭。 | 否 |
| 16 | `ACH_CAMPFIRE_CHRONICLER` | 篝火纪事 | 在荒野篝火旁完成休整，倾听同伴追忆往昔断誓与星灰旧事。 | 否 |
| 17 | `ACH_FEAT_ASCENDANT` | 传奇专长 | 在战役历练中晋升角色等级，习得一项五版核心战术专长。 | 否 |
| 18 | `ACH_WAYFARER_ATLAS` | 峡谷全图志 | 踏足自碎石水车泻槽至裂冠深渊圣堂的全部十六处地标锚点。 | 否 |

### 3. Steam 好友动态 (Rich Presence) 本地化配置

`src-tauri/src/main.rs` 中的 `steam_set_rich_presence` 会同时写入 `steam_display = "#Status_Generic"` 与动态变量 `status`。请在 Steamworks 后台 `Community -> Rich Presence` 上传如下本地化字典文件：

```vdf
"lang"
{
	"schinese"
	{
		"tokens"
		{
			"#Status_Generic"	"%status%"
		}
	}
	"english"
	{
		"tokens"
		{
			"#Status_Generic"	"%status%"
		}
	}
}
```

配置完成后，Steam 好友列表即可实时显示诸如 `碎石水车峡谷驿 · 现场勘查` 或 `裂冠深渊圣堂 · 战术交锋` 的精确战役状态。

## 三、Steam Cloud 自动云存档 (Auto-Cloud) 配置规范

Tauri 2 基于应用唯一标识符 `com.cindercrown.chronicles` 将全部五个标准卷宗（`slot_1.json`、`slot_2.json`、`slot_3.json`、`autosave.json`、`quicksave.json`）存储在操作系统的用户数据目录中，天然与游戏安装目录隔离，契合 Steam Auto-Cloud 跨设备同步最佳实践。

在 Steamworks 后台 `Application -> Steam Cloud` 中：
1. 将 **Byte quota per user** 设为 `50 MB`，**Number of files allowed per user** 设为 `64`。
2. 在 **Auto-Cloud Configuration** 添加以下三条跨平台根路径映射：

| 操作系统 | Steam Auto-Cloud Root 类型 | 子目录 (Subdirectory) | 文件匹配掩码 (Pattern) | 递归 |
| :--- | :--- | :--- | :--- | :--- |
| Windows | `WinAppDataRoaming` | `com.cindercrown.chronicles/saves` | `*.json` | 否 |
| macOS | `MacAppSupport` | `com.cindercrown.chronicles/saves` | `*.json` | 否 |
| Linux / SteamOS | `LinuxXdgDataHome` | `com.cindercrown.chronicles/saves` | `*.json` | 否 |

3. 同时在 **Root Overrides** 中配置跨系统路径等价转换（将 Windows 的 `WinAppDataRoaming` 映射至 macOS 的 `MacAppSupport` 与 Linux/Steam Deck 的 `LinuxXdgDataHome`），确保玩家在 Windows 台式机按 `F5` 速存后，拿起 Steam Deck 掌机按 `F9` 即可直接载入同一份完整战役快照（包含角色属性、小队阵容、装备栏、金币秘银、世界界铭种子、坐标、已击败敌人、已开启宝箱、支线进度、推演线索板与累计游玩秒数）。

## 四、Steam Deck 掌机认证与控制器布局模板

### 1. 视口与渲染规范
- `src-tauri/tauri.conf.json` 默认窗口分辨率已设为 Steam Deck 原生 `1280 x 800`（`16:10` 比例），最小视口兼容 `1024 x 640`，并暴露 `toggle_fullscreen` 原生命令以支持掌机游戏模式无缝全屏。
- 全部矢量 SVG 图标与黄铜古典界面完全不依赖任何系统 Emoji 字体，在 SteamOS Linux WebKitGTK 与 Proton 环境下均可保持像素级一致的锐利边缘。

### 2. Steam Input 官方布局模板推荐
- 在 Steamworks 后台 `Application -> Steam Input` 中，将默认控制器模板设为 **Gamepad With Joystick Trackpad（带摇杆触控板的标准手柄）**，从而使 `SteamDeckGamepadController` 通过 W3C 标准 `navigator.getGamepads()` 直接接管全部轴与按键：

| 物理输入控制 | 标准 Gamepad 索引 | 《烬冠之门》战术动作绑定 |
| :--- | :--- | :--- |
| 左摇杆 (Left Stick) | `axes[0], axes[1]` | 自由探索时平滑直控领队移动；战斗回合中平移战术瞄准游标（内置 `0.16` 径向死区滤除微漂移） |
| 右摇杆 (Right Stick) | `axes[2], axes[3]` | 360 度微体素三维镜头水平环绕旋转 (Yaw) 与俯仰/缩放调节 (Pitch / Zoom) |
| 肩键 `LB` / `RB` | `buttons[4], buttons[5]` | 向前 / 向后循环切换当前主控小队成员 |
| 十字键 `左` / `右` | `buttons[14], buttons[15]` | 在底部 `1..18` 号法术与战术动作栏之间循环选定（支持长按连发） |
| `A` 键（底部主按键） | `buttons[0]` | 与最近的 NPC、地标物证或宝箱交互；或在已预备法术时确认施放 |
| `B` 键（右侧返回键） | `buttons[1]` | 取消当前预备法术瞄准，或关闭打开的推演法典与对话卷轴 |
| `X` 键（左侧功能键） | `buttons[2]` | 快速战术检视目标豁免/护甲属性，或折叠/展开战斗检定日志 |
| `Y` 键（顶部战术键） | `buttons[3]` | 战斗中结束当前单位回合；非战斗探索状态下发起小队短休整备 |
| `View / Select` 键 | `buttons[8]` | 一键开启或收起【推演卷宗板与峡谷大地图法典】 |
| `Menu / Start` 键 | `buttons[9]` | 开启或收起【系统设置、多槽位卷宗存取与 JSON 导入导出菜单】 |

## 五、SteamPipe 本地组装与 `steamcmd` 正式上传步骤

### 1. 目录拓扑要求
`steam_build/steam_app_build.vdf` 默认读取项目根目录同级或工作区内的 `../steam_content/` 并输出增量清单至 `../steam_output/`：

```text
v7_project/
├── steam_build/
│   ├── steam_app_build.vdf
│   ├── steam_depot_windows.vdf
│   ├── steam_depot_macos.vdf
│   └── steam_depot_linux.vdf
├── steam_content/
│   ├── windows/
│   │   ├── cinder-crown-crpg.exe
│   │   └── steam_api64.dll
│   ├── macos/
│   │   └── 烬冠之门.app/
│   └── linux/
│       ├── cinder-crown-crpg
│       ├── libsteam_api.so
│       └── launch-cinder-crown.sh
└── steam_output/
```

### 2. 手动执行 SteamCMD 上传
确认 `steam_app_build.vdf` 与三个平台 Depot VDF 中的 `AppID` / `DepotID` 已替换为正式编号后，执行：

```bash
cd steam_build
steamcmd +login <你的Steamworks发布账号> +run_app_build "$PWD/steam_app_build.vdf" +quit
```

### 3. GitHub Actions 自动化矩阵构建与发布
项目已内置 `.github/workflows/steam-release.yml`：
1. 推送符合语义化规范的版本标签（例如 `git tag v1.0.0 && git push origin v1.0.0`），或在 GitHub Actions 页面手动触发 `Steam Multi-Platform Release Pipeline`。
2. 如需在云端流水线启用 `--features steam` 并自动直传 SteamPipe，请在 GitHub 仓库 `Settings -> Secrets and variables -> Actions` 中配置：
   - `STEAMWORKS_SDK_ZIP_B64`：Valve 官方 Steamworks SDK 压缩包的 Base64 编码字符串。
   - `STEAM_USERNAME`：具备 Build Upload 权限的专用发布账号用户名。
   - `STEAM_CONFIG_VDF_B64`：已完成一次 Steam Guard 授权后的本地 `config.vdf` Base64 编码字符串。
3. 上传完成后，登录 Steamworks Partner 后台 `SteamPipe -> Builds`，将最新 Build ID 切换至 `beta` 分支在 PC 与 Steam Deck 真机完成云存档同步与成就弹窗终验，随后切换至 `default` 分支正式上线。
