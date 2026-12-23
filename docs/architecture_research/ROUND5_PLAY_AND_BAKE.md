# Round 5 本地运行与验收

## 现有桌面工作区更新

先保留已有 seed_world 与 rich-world 烘焙目录，在仓库根运行以下命令。Windows 需安装本机 Rust 工具链、Node 及项目依赖。macOS 的 dylib 不能供 Windows 加载。

```sh
npm run godot:bake-round5
node scripts/export/round5-armory.mjs --check
node scripts/export/round5-trophy.mjs --check
cargo build --release --locked --manifest-path rust/Cargo.toml -p seed_gdext
```

增量烘焙会合并本地 catalog_manifest，校验武器、狩猎来源、掉落、装备、食物及城野补充资产的 GLB、CVOX 和侧车，另生成分骨护甲。烘焙产物不随 Git 分发。空目录在上述步骤前先运行 `node scripts/export/bake-catalog.mjs --bundle seed_world --out godot/assets/catalog` 和 `npm run godot:bake-rich-world`。已有目录不用重跑基础包。

Windows x64 在上述构建成功后关闭旧游戏进程，在仓库根目录用 PowerShell 同步调试库。Godot 编辑器默认加载这个路径，如仍留着旧 DLL，就无法识别新接口。

```powershell
New-Item -ItemType Directory -Force rust/target/debug | Out-Null
Copy-Item -Force rust/target/release/seed_gdext.dll rust/target/debug/seed_gdext.dll
Get-FileHash rust/target/release/seed_gdext.dll,rust/target/debug/seed_gdext.dll -Algorithm SHA256
godot --headless --path godot --import --quit
godot --headless --path godot --script res://tests/headless_round5_live.gd
```

## 资产覆盖口径

下表是本轮工作区烘焙后按注册 ID 取交集的结果。第二列来自 full_catalog_registry，第三列要求同一 ID 同时有 catalog_manifest 记录、GLB 和 meta.json。最后一列另要求原始 CVOX。场景抽样、地形承重、装备槽位和库存所有权仍各有条件，表中数量不代表同屏实例数。叙事和天气还可以走非 GLB 路径。

| 类别 | 注册 | 模型与侧车 | 含原始体素 |
|---|---:|---:|---:|
| building | 388 | 74 | 60 |
| complex | 71 | 29 | 13 |
| biome_wonder | 223 | 38 | 38 |
| flora | 137 | 49 | 49 |
| prop | 385 | 115 | 115 |
| furnishing | 252 | 148 | 148 |
| relic | 219 | 100 | 100 |
| weapon_tool | 190 | 190 | 190 |
| dish_tableware | 182 | 20 | 20 |
| creature | 214 | 116 | 116 |
| fauna | 120 | 19 | 19 |
| pet | 77 | 1 | 1 |
| garment | 287 | 37 | 37 |
| vessel | 39 | 8 | 8 |
| weather_curtain | 42 | 0 | 0 |
| narrative | 76 | 0 | 0 |
| 合计 | 2902 | 944 | 914 |

## 玩家路径

1. 按 B 打开猎获行囊，切到武库。试用不增加持有数量。选择单手剑或单手斧后可另选盾牌配到左手。用快捷栏 2 切到水桶，按 1 返回武器。
2. 左键攻击，右键格挡或瞄准。弓需按住左键蓄力再释放。弩按 R 装填，左键发射。靠近铁砧按 E 使用常规锻造配方，以铁矿和木料补充长箭或弩矢。
3. 到荒野营地按 B，在锻造或烹饪配方选择目标来源并接取委托。同一时间只保留一个目标。沿提示到林地、山脊或港湾浅滩，击败目标后在掉落位置附近按 E 拾取。
4. 以苔背岩熊为例，靠近锻造台按 B 制作岩熊重盾并在行囊装备，靠近炉灶按 B 制作卤肉拼盘钵并食用。离开工位后无法远程扣料。F5/F9 保存和恢复未拾取物、库存、装备、委托及弹药。
5. 武库中乐器和生活工具仅提供持握试用。护甲若缺少合规分骨数据，会提示只启用属性。通用素材尚未签收时用材料名称和层级展示，不能把临时展示记为已入库模型。

## 增量资产接入

完成常规包注册后运行 `node scripts/export/build-full-catalog-registry.mjs` 和 `node scripts/export/round5-trophy.mjs`，再执行上述增量烘焙。Wave-28A 通过精确 ID、包 ID 与类别核对后才从 pending 变为 catalog。新增武器需先完成抓点校准并重生成 armory_v1.json。目录注册、烘焙成功、真实挂载和玩家可获得应分别记账。

## 回归入口

```sh
godot --headless --path godot --script res://tests/headless_round5_live.gd
godot --headless --path godot --script res://tests/headless_round5_contracts.gd -- --exercise-all
godot --headless --path godot --script res://tests/headless_round5_fp.gd -- --all
godot --headless --path godot --script res://tests/headless_round5_third.gd -- --all
godot --headless --path godot --fixed-fps 60 --script res://tests/headless_round5_frames.gd
```

最后一项计量主场景的 CPU 回调、跨区加载和碰撞就绪情况。Windows 的渲染线程、显存和 GPU 帧时需要另行在目标显卡上测量。
