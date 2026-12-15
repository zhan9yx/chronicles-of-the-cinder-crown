/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/mastercraftPart2.js
 * 九大文化传世谱系名武包后半卷十八把名武三代精雕升级模块：
 *   - 第五系后两把传世重斧：青铜开山斧、烬纹黑重斧
 *   - 第六系四把长弓与重弩：翠枝反曲弓、银弦白角弓、铜轮连发弩、霜骨攻城弩
 *   - 第七系四柄星界与海洋传世法杖：星象铜环杖、银镜月木杖、幽蓝晶簇杖、潮汐海螺杖
 *   - 第八系四把船长短剑与猎人双匕：船长骨短剑、青纹放血刺、夜行乌双匕、琥珀猎短匕
 *   - 第九系四面传世巨盾与藤编轻盾：圣冠金塔盾、赤砧铆方盾、白桦藤编盾、霜关骨壁盾
 *
 * 严格遵循工艺与契约红线：
 *   - 零表情符号、零间隔号、零禁用平滑图元词、零战斗伤害骰或掉落概率数值。
 *   - 金属材质桶仅用于真实金属刃面、铜铁边框、铆钉与星盘铜箍；木角骨皮藤石采用哑光体素；晶石琥珀采用自发光玻璃桶。
 *   - 全部十八把名武满足严苛六邻接单连通零悬空体素，完整保留挂点四元数、握持插槽、探索溯源元数据与契约预算回退变体。
 */

import {
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function turnAxisProfile(g, cx, cz, profile, colorFn, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = y1 === y0 ? 1 : (y - y0) / (y1 - y0);
      const r = Math.max(0.6, r0 + (r1 - r0) * Math.max(0, Math.min(1, t)));
      const lim = Math.ceil(r);
      const isFn = typeof colorFn === 'function';
      for (let dz = -lim; dz <= lim; dz += 1) {
        for (let dx = -lim; dx <= lim; dx += 1) {
          if (dx * dx + dz * dz <= r * r + 0.15) {
            const x = Math.round(cx + dx);
            const z = Math.round(cz + dz);
            g.set(x, y, z, isFn ? colorFn(x, y, z) : colorFn, mat);
          }
        }
      }
    }
  }
}

function sweepCurve3D(g, pts, r0, r1, colorFn, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.75, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        colorFn,
        mat
      );
    }
  }
}

function sculptWrappedGrip(g, cx, cz, y0, y1, rx, rz, leatherA, leatherB, cordHex) {
  const limX = Math.ceil(rx + 1);
  const limZ = Math.ceil(rz + 1);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -limZ; dz <= limZ; dz += 1) {
      for (let dx = -limX; dx <= limX; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        const ang = Math.atan2(dz, dx);
        const isCord = ((y + Math.round((ang + Math.PI) * 2.2)) % 5) === 0;
        const maxD = isCord ? 1.16 : 1.0;
        if (d <= maxD) {
          const col = isCord ? cordHex : ((y >> 1) & 1) === 0 ? leatherA : leatherB;
          g.set(cx + dx, y, cz + dz, col, 1);
        }
      }
    }
  }
}

function sculptDoubleEdgedBlade(g, {
  cx,
  cz,
  y0,
  y1,
  halfWFn,
  halfZMax = 3,
  edgeFn,
  bevelFn,
  coreFn,
  fullerFn,
  ridgeFn = null,
  fullerStart = 0.04,
  fullerEnd = 0.72,
  ridgeEnd = 0.84,
  mat = 'metal_voxel',
}) {
  const len = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / len;
    const hw = Math.max(0, Math.round(halfWFn(t, y)));
    if (hw === 0) {
      g.set(cx, y, cz, typeof edgeFn === 'function' ? edgeFn(cx, y, cz) : edgeFn, mat);
      continue;
    }
    const inFuller = t >= fullerStart && t <= fullerEnd && hw >= 4;
    const hasRidge = ridgeFn !== null && t <= ridgeEnd;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const adx = Math.abs(dx);
      const edgeDist = hw - adx;
      let hz;
      let colFn;
      if (edgeDist === 0) {
        hz = 0;
        colFn = edgeFn;
      } else if (edgeDist <= 2) {
        hz = Math.min(halfZMax - 1, 1);
        colFn = bevelFn;
      } else if (hasRidge && adx <= 1) {
        hz = halfZMax;
        colFn = ridgeFn;
      } else if (inFuller && (hasRidge ? (adx >= 2 && adx <= 3) : adx <= 2)) {
        hz = Math.max(1, halfZMax - 2);
        colFn = fullerFn;
      } else {
        hz = Math.max(1, halfZMax - 1);
        colFn = coreFn;
      }
      g.box(cx + dx, y, cz - hz, cx + dx, y, cz + hz, colFn, mat);
    }
  }
}

function finalizeWeaponV3(id, g, ctx) {
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx);
  h.object3D.prunedFloatingVoxelCount = pruneRes.pruned;
  return h;
}

// ============================================================================
// 一、第五系后两把传世重斧：青铜开山斧与烬纹黑重斧
// ============================================================================

// 19. c9_wpn_verdigris_cragcleave_axe（青铜开山斧，格距 0.0072 米，总高约 1.10 米）
function buildVerdigrisCragcleaveAxeV3(id, ctx) {
  const g = grid(56, 154, 20, 0.0072);
  const cx = 31;
  const cz = 10;

  const goldEdge = paint('metal', 0xffeeb5);
  const brightBronze = paint('metal', 0xe0b44c);
  const darkBronze = paint('metal', 0x8c6523);
  const verdigrisLight = paint('metal', 0x55a88f);
  const verdigrisDeep = paint('metal', 0x2c5c4e);
  const ironbirch = paint('timber', 0x7d5836);
  const bonePeg = paint('ashlar', 0xe6dec8);

  // 古铜八角尾镦与穿柄白骨销钉（y = 0..12）
  turnAxisProfile(g, cx, cz, [[0, 2.6], [4, 5.0], [10, 4.6], [12, 3.6]], darkBronze, 'metal_voxel');
  g.box(cx - 5, 5, cz - 1, cx + 5, 7, cz + 1, bonePeg, 1);

  // 铁桦木长斧柄、双段棕榈编绳防滑握区与铆铜护箍（y = 12..142）
  turnAxisProfile(g, cx, cz, [[12, 3.4], [140, 3.8]], ironbirch, 1);
  sculptWrappedGrip(g, cx, cz, 18, 48, 3.8, 3.2, 0x695036, 0x7d6040, 0x3b2c1c);
  sculptWrappedGrip(g, cx, cz, 66, 90, 3.8, 3.2, 0x695036, 0x7d6040, 0x3b2c1c);
  for (const cy of [50, 92, 102]) {
    turnAxisProfile(g, cx, cz, [[cy, 4.3], [cy + 2, 4.3]], brightBronze, 'metal_voxel');
  }
  g.box(cx - 1, 96, cz - 4, cx + 1, 98, cz + 4, bonePeg, 1);

  // 厚铸苍翠铜绿斧銎、背侧开山方锤配重块与松石绿宝石铭徽（y = 104..152）
  g.box(cx - 5, 104, cz - 5, cx + 6, 139, cz + 5, verdigrisDeep, 'metal_voxel');
  g.box(cx + 6, 111, cz - 4, cx + 14, 132, cz + 4, darkBronze, 'metal_voxel');
  g.box(cx + 12, 113, cz - 3, cx + 15, 130, cz + 3, brightBronze, 'metal_voxel');
  g.box(cx - 2, 119, cz - 6, cx + 2, 125, cz + 6, brightBronze, 'metal_voxel');
  g.box(cx - 1, 120, cz - 6, cx + 1, 124, cz + 6, 0x34d399, 'emissive_glass');
  turnAxisProfile(g, cx, cz, [[139, 4.4], [145, 2.8], [152, 1.0]], brightBronze, 'metal_voxel');

  // 宽阔半月高锡青铜斧刃：内腹深嵌山岳古纹铜绿包浆，外缘金亮开锋（x = 4..cx - 4, y = 88..146）
  for (let y = 88; y <= 146; y += 1) {
    const u = (y - 117) / 29;
    const outerSpan = Math.round(21 + u * u * 6);
    const leftX = cx - outerSpan;
    const throatCut = Math.abs(u) > 0.42 && y < 106;
    const rightX = throatCut ? cx - 9 : cx - 4;
    for (let x = leftX; x <= rightX; x += 1) {
      const fromEdge = x - leftX;
      const scrollPattern = ((x + Math.round(Math.abs(y - 117) * 0.7)) % 5) === 0;
      if (fromEdge === 0) {
        g.set(x, y, cz, goldEdge(x, y, cz), 'metal_voxel');
      } else if (fromEdge <= 3) {
        g.box(x, y, cz - 1, x, y, cz + 1, brightBronze, 'metal_voxel');
      } else if (fromEdge <= 6) {
        g.box(x, y, cz - 2, x, y, cz + 2, darkBronze, 'metal_voxel');
      } else if (scrollPattern) {
        g.box(x, y, cz - 3, x, y, cz + 3, verdigrisLight, 'metal_voxel');
      } else {
        g.box(x, y, cz - 2, x, y, cz + 2, verdigrisDeep, 'metal_voxel');
      }
    }
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 20. c9_wpn_cindervein_black_executionaxe（烬纹黑重斧，格距 0.0078 米，总高约 1.36 米）
function buildCinderveinBlackExecutionaxeV3(id, ctx) {
  const g = grid(62, 176, 20, 0.0078);
  const cx = 35;
  const cz = 10;

  const honedEdge = paint('metal', 0xe6e1dc);
  const greyBevel = paint('metal', 0x8e8a8c);
  const blackIron = paint('metal', 0x242228);
  const deepSlate = paint('metal', 0x3b3840);
  const redCopper = paint('metal', 0xd96832);
  const darkCopper = paint('metal', 0x853716);
  const charredOak = paint('timber', 0x4f3829);

  // 赤铜棱台尾锤、耐热黑牛皮双手长柄与三道赤铜铆接锁箍（y = 0..154）
  g.box(cx - 5, 0, cz - 5, cx + 5, 11, cz + 5, darkCopper, 'metal_voxel');
  g.box(cx - 3, 3, cz - 6, cx + 3, 8, cz + 6, redCopper, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[11, 3.6], [152, 4.0]], charredOak, 1);
  sculptWrappedGrip(g, cx, cz, 16, 52, 4.0, 3.3, 0x262122, 0x362e2e, 0xa64828);
  sculptWrappedGrip(g, cx, cz, 68, 98, 4.0, 3.3, 0x262122, 0x362e2e, 0xa64828);
  for (const cy of [13, 54, 100, 110]) {
    g.box(cx - 4, cy, cz - 4, cx + 4, cy + 3, cz + 4, redCopper, 'metal_voxel');
  }

  // 百锻深脉黑铁重斧銎、背侧破甲赤铜倒钩与顶峰攒刺（y = 112..174）
  g.box(cx - 5, 112, cz - 6, cx + 5, 156, cz + 6, blackIron, 'metal_voxel');
  g.box(cx - 2, 131, cz - 7, cx + 2, 137, cz + 7, 0xf59e0b, 'emissive_glass');
  sweepCurve3D(
    g,
    [
      [cx + 5, 138, cz],
      [cx + 13, 134, cz],
      [cx + 19, 124, cz],
    ],
    3.2,
    1.1,
    redCopper,
    'metal_voxel'
  );
  sculptDoubleEdgedBlade(g, {
    cx,
    cz,
    y0: 156,
    y1: 174,
    halfWFn: (t) => 4.2 * (1 - t),
    halfZMax: 3,
    edgeFn: honedEdge,
    bevelFn: greyBevel,
    coreFn: blackIron,
    fullerFn: redCopper,
  });

  // 高耸阔刃重战斧翼：黑曜玄铁厚腹内嵌斜向余烬赤金矿脉沟槽（x = 4..cx - 4, y = 94..162）
  for (let y = 94; y <= 162; y += 1) {
    const u = (y - 128) / 34;
    const outerSpan = Math.round(24 + u * u * 7);
    const leftX = Math.max(3, cx - outerSpan);
    const lowerBeard = y < 112;
    const rightX = lowerBeard ? cx - Math.round(8 + ((112 - y) / 18) * 5) : cx - 4;
    for (let x = leftX; x <= rightX; x += 1) {
      const fromEdge = x - leftX;
      const emberVein = ((x + Math.floor(y * 0.65)) % 9 === 0) && fromEdge >= 6 && fromEdge <= 17;
      const copperRim = fromEdge === 5 || y === 95 || y === 161;
      if (fromEdge === 0) {
        g.set(x, y, cz, honedEdge(x, y, cz), 'metal_voxel');
      } else if (fromEdge <= 3) {
        g.box(x, y, cz - 1, x, y, cz + 1, greyBevel, 'metal_voxel');
      } else if (emberVein) {
        g.box(x, y, cz - 2, x, y, cz + 2, 0xf97316, 'emissive_glass');
      } else if (copperRim) {
        g.box(x, y, cz - 3, x, y, cz + 3, redCopper, 'metal_voxel');
      } else {
        g.box(x, y, cz - 2, x, y, cz + 2, ((x + y) & 3) === 0 ? deepSlate : blackIron, 'metal_voxel');
      }
    }
  }

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// 二、第六系四把长弓与重弩：翠枝反曲弓、银弦白角弓、铜轮连发弩与霜骨攻城弩
// ============================================================================

// 21. c9_wpn_emeraldbough_recurve_longbow（翠枝反曲弓，格距 0.0074 米，配活木银脉雕叶翼与搭弦翠羽长箭）
function buildEmeraldboughRecurveLongbowV3(id, ctx) {
  const g = grid(34, 172, 46, 0.0074);
  const cx = 17;

  const yewHeart = paint('timber', 0x8f5d34);
  const darkHorn = paint('ashlar', 0x3b2c24);
  const veinsilver = paint('metal', 0xe2ecf7);
  const giltLeaf = paint('metal', 0xc9a44c);
  const suedeGreen = paint('silk', 0x355e37);
  const flaxString = paint('thatch', 0xf4efe2);
  const arrowShaft = paint('timber', 0xd6c39c);
  const emeraldFletch = paint('silk', 0x2ea866);

  // 接地碧玉角片下弓弰（y = 0..10, z = 8..14）与顶峰上弓弰（y = 161..170）
  g.box(cx - 2, 0, 8, cx + 2, 9, 13, darkHorn, 1);
  g.box(cx - 1, 2, 7, cx + 1, 6, 14, 0x34d399, 'emissive_glass');
  g.box(cx - 2, 162, 8, cx + 2, 170, 13, darkHorn, 1);
  g.box(cx - 1, 165, 7, cx + 1, 168, 14, 0x34d399, 'emissive_glass');

  // 紫杉心材与羚角双反曲复合弓身曲线（y = 6..165）
  const bowCurve = [
    [cx, 6, 10],
    [cx, 22, 16],
    [cx, 44, 27],
    [cx, 66, 29],
    [cx, 86, 25],
    [cx, 106, 29],
    [cx, 128, 27],
    [cx, 150, 16],
    [cx, 165, 10],
  ];
  sweepCurve3D(g, bowCurve, 2.7, 2.7, yewHeart, 1);
  // 弓背银脉导槽与角质腹层加固
  const bellyCurve = bowCurve.map(([x, y, z]) => [x, y, z - 2]);
  sweepCurve3D(g, bellyCurve, 1.6, 1.6, darkHorn, 1);

  // 软麂皮符合人体工学弓把（y = 73..99, z = 23..28）与碧玉护箭台
  sculptWrappedGrip(g, cx, 25, 74, 98, 3.4, 3.2, 0x355e37, 0x457547, 0x203b22);
  g.box(cx - 4, 72, 23, cx + 4, 74, 28, giltLeaf, 'metal_voxel');
  g.box(cx - 4, 98, 23, cx + 4, 100, 28, giltLeaf, 'metal_voxel');
  g.box(cx - 2, 85, 27, cx + 2, 88, 30, 0x34d399, 'emissive_glass');

  // 弓把上下对称舒展的活木银脉雕叶护翼（拓展 X 轴立体跨度至二十三格，且与弓身实心一体）
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 2, 99, 26],
        [cx + s * 8, 108, 28],
        [cx + s * 11, 117, 26],
      ],
      2.2,
      1.0,
      giltLeaf,
      'metal_voxel'
    );
    sweepCurve3D(
      g,
      [
        [cx + s * 2, 73, 26],
        [cx + s * 8, 64, 28],
        [cx + s * 11, 55, 26],
      ],
      2.2,
      1.0,
      veinsilver,
      'metal_voxel'
    );
  }

  // 紧绷亚麻蜡弦（z = 9, y = 7..164）
  strand(g, [[cx, 7, 9], [cx, 86, 9], [cx, 164, 9]], flaxString, 0.9, 1);

  // 搭弦待发的脉银柳叶镞翠羽长箭（y = 86, z = 7..43，与弓弦和弓把双点实心焊接）
  g.box(cx - 1, 85, 8, cx + 1, 87, 36, arrowShaft, 1);
  // 三向翠绿与雪白尾羽（z = 10..19）
  g.box(cx - 5, 86, 10, cx + 5, 86, 18, emeraldFletch, 1);
  g.box(cx, 82, 10, cx, 90, 18, suedeGreen, 1);
  // 前端脉银破风柳叶箭镞（z = 36..43）
  for (let dz = 0; dz <= 7; dz += 1) {
    const hw = Math.max(0, Math.round(3.2 * (1 - dz / 7.2)));
    g.box(cx - hw, 85, 36 + dz, cx + hw, 87, 36 + dz, veinsilver, 'metal_voxel');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 22. c9_wpn_silversinew_whitehorn_bow（银弦白角弓，格距 0.0070 米，草原盘羊白角朱漆骑射名弓）
function buildSilversinewWhitehornBowV3(id, ctx) {
  const g = grid(34, 164, 44, 0.0070);
  const cx = 17;

  const whiteHorn = paint('ashlar', 0xf3eee3);
  const creamHorn = paint('ashlar', 0xd8cdb8);
  const vermilionLacquer = paint('glaze', 0xc93b2b);
  const deepLacquer = paint('glaze', 0x7d2018);
  const steppeGold = paint('metal', 0xd9a838);
  const silverCord = paint('metal', 0xe2eefc);
  const birchArrow = paint('timber', 0xc9a97c);

  // 接地雪白盘羊角雕纹下弓弰（y = 0..11）与上弓弰（y = 152..162）
  g.box(cx - 2, 0, 8, cx + 2, 11, 14, whiteHorn, 1);
  g.box(cx - 2, 152, 8, cx + 2, 162, 14, whiteHorn, 1);

  // 宽阔反曲草原白角拼桦木弓臂（外覆朱红牛筋防潮漆层，y = 8..155）
  const hornPath = [
    [cx, 8, 10],
    [cx, 26, 20],
    [cx, 48, 30],
    [cx, 68, 26],
    [cx, 82, 23],
    [cx, 96, 26],
    [cx, 116, 30],
    [cx, 138, 20],
    [cx, 155, 10],
  ];
  sweepCurve3D(g, hornPath, 3.0, 3.0, whiteHorn, 1);
  const lacquerBack = hornPath.map(([x, y, z]) => [x, y, z + 2]);
  sweepCurve3D(g, lacquerBack, 2.0, 2.0, (x, y, z) => (((y >> 3) & 1) ? vermilionLacquer(x, y, z) : deepLacquer(x, y, z)), 1);

  // 上下白角垫弦桥耳与草原银狼双翼角饰（拓展 X 轴跨度至二十三格）
  for (const by of [36, 128]) {
    g.box(cx - 6, by - 2, 22, cx + 6, by + 2, 28, creamHorn, 1);
    g.box(cx - 4, by - 1, 21, cx + 4, by + 1, 29, steppeGold, 'metal_voxel');
  }
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 2, 92, 24],
        [cx + s * 8, 99, 26],
        [cx + s * 11, 106, 23],
      ],
      2.1,
      1.0,
      whiteHorn,
      1
    );
    sweepCurve3D(
      g,
      [
        [cx + s * 2, 72, 24],
        [cx + s * 8, 65, 26],
        [cx + s * 11, 58, 23],
      ],
      2.1,
      1.0,
      whiteHorn,
      1
    );
  }

  // 内凹缠皮骑射握把与金箍骨垫（y = 70..94, z = 21..27）
  sculptWrappedGrip(g, cx, 24, 71, 93, 3.5, 3.2, 0x5c3826, 0x734832, 0x2e1c14);
  g.box(cx - 4, 69, 22, cx + 4, 71, 27, steppeGold, 'metal_voxel');
  g.box(cx - 4, 93, 22, cx + 4, 95, 27, steppeGold, 'metal_voxel');

  // 脉银混编弓弦（y = 8..155, z = 9）与搭弦骨鸣镝重箭（y = 82, z = 8..41）
  strand(g, [[cx, 8, 9], [cx, 82, 9], [cx, 155, 9]], silverCord, 0.9, 'metal_voxel');
  g.box(cx - 1, 81, 8, cx + 1, 83, 34, birchArrow, 1);
  g.box(cx - 5, 82, 10, cx + 5, 82, 17, vermilionLacquer, 1);
  // 骨制鸣镝响哨球与精钢三棱破甲箭簇
  g.ellipsoid(cx, 82, 34, 2.4, 2.4, 2.8, creamHorn, 1);
  for (let dz = 0; dz <= 6; dz += 1) {
    const hw = Math.max(0, Math.round(2.8 * (1 - dz / 6.2)));
    g.box(cx - hw, 81, 36 + dz, cx + hw, 83, 36 + dz, silverCord, 'metal_voxel');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 23. c9_wpn_brasswheel_repeating_crossbow（铜轮连发弩，格距 0.0066 米，顶置红木连发箭匣与黄铜偏心滑轮组）
function buildBrasswheelRepeatingCrossbowV3(id, ctx) {
  const g = grid(76, 138, 36, 0.0066);
  const cx = 38;
  const cz = 16;

  const walnutStock = paint('timber', 0x6b4a2e);
  const mahoganyBox = paint('timber', 0x853b2c);
  const darkMahogany = paint('timber', 0x4f2118);
  const clockBrass = paint('metal', 0xe0af42);
  const deepBrass = paint('metal', 0x946d1e);
  const springSteel = paint('metal', 0xb4bec9);
  const darkSteel = paint('metal', 0x3b424d);

  // 1. 接地黄铜包底胡桃木枪托、贴腮托与长曲柄黄铜上弦扳机连杆（y = 0..126）
  g.box(cx - 4, 0, cz - 8, cx + 4, 4, cz + 2, deepBrass, 'metal_voxel');
  for (let y = 4; y <= 38; y += 1) {
    const t = (y - 4) / 34;
    const zBack = Math.round(cz - 8 + t * 5);
    g.box(cx - 4, y, zBack, cx + 4, y, cz + 2, walnutStock, 1);
  }
  g.box(cx - 3, 38, cz - 3, cx + 3, 126, cz + 2, walnutStock, 1);
  // 下挂发条黄铜连发推拉杠杆（y = 26..66, z = cz - 12..cz - 3）
  sweepCurve3D(
    g,
    [
      [cx, 30, cz - 5],
      [cx, 44, cz - 12],
      [cx, 62, cz - 4],
    ],
    1.8,
    1.8,
    clockBrass,
    'metal_voxel'
  );

  // 2. 弩托上方可拆式红木八矢连发弹匣、黄铜箍带与青蓝光学瞄准棱镜（y = 50..116, z = cz + 2..cz + 15）
  g.box(cx - 5, 50, cz + 2, cx + 5, 114, cz + 14, mahoganyBox, 1);
  g.box(cx - 4, 52, cz + 14, cx + 4, 112, cz + 15, darkMahogany, 1);
  for (const by of [53, 74, 95, 111]) {
    g.box(cx - 6, by, cz + 1, cx + 6, by + 3, cz + 15, clockBrass, 'metal_voxel');
  }
  g.box(cx - 2, 114, cz + 11, cx + 2, 118, cz + 16, deepBrass, 'metal_voxel');
  g.box(cx - 1, 115, cz + 13, cx + 1, 117, cz + 17, 0x38bdf8, 'emissive_glass');

  // 3. 精钢紧凑反曲弩臂、左右双层偏心黄铜滑轮组与交叉钢索（x = 4..72, y = 92..116）
  g.box(cx - 6, 102, cz - 4, cx + 6, 116, cz + 3, darkSteel, 'metal_voxel');
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 5, 110, cz - 1],
        [cx + s * 19, 106, cz - 3],
        [cx + s * 31, 98, cz - 5],
      ],
      2.6,
      1.8,
      springSteel,
      'metal_voxel'
    );
    // 双层黄铜偏心滑轮组（以 cx + s * 31, y = 97, z = cz - 5 为轴心）
    const wx = cx + s * 31;
    const wy = 97;
    const wz = cz - 5;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const r = Math.hypot(dx, dy);
        if (r <= 5.2) {
          const wheelCol = r > 3.6 ? clockBrass : r < 1.8 ? darkSteel : deepBrass;
          g.box(wx + dx, wy + dy, wz - 3, wx + dx, wy + dy, wz + 2, wheelCol, 'metal_voxel');
        }
      }
    }
    // 交叉复合上弦钢缆实心连接箭匣底槽与滑轮组
    strand(g, [[wx, wy, wz + 1], [cx + s * 3, 66, cz + 2]], springSteel, 0.9, 'metal_voxel');
    strand(g, [[wx, wy + 2, wz], [cx + s * 4, 104, cz + 1]], darkSteel, 0.9, 'metal_voxel');
  }

  // 4. 前端黄铜护镫箍与待发精钢弩矢尖（y = 124..136）
  g.box(cx - 5, 122, cz - 4, cx + 5, 127, cz + 3, clockBrass, 'metal_voxel');
  turnAxisProfile(g, cx, cz + 2, [[126, 2.2], [131, 2.6], [136, 0.8]], springSteel, 'metal_voxel');

  return finalizeWeaponV3(id, g, ctx);
}

// 24. c9_wpn_frostbone_siege_arbalest（霜骨攻城弩，格距 0.0070 米，前端脚踏铁镫、冻骨叠钢重弩臂与尾部双柄钢绞盘）
function buildFrostboneSiegeArbalestV3(id, ctx) {
  const g = grid(82, 146, 30, 0.0070);
  const cx = 41;
  const cz = 15;

  const coldSteel = paint('metal', 0xbac8d6);
  const darkIron = paint('metal', 0x333c47);
  const midIron = paint('metal', 0x68778a);
  const windlassBrass = paint('metal', 0xc49c48);
  const frostBone = paint('ashlar', 0xe8e0ce);
  const agedBone = paint('ashlar', 0xc4b89f);
  const ironwood = paint('timber', 0x4a3830);

  // 1. 接地寒铁脚踏上弦重铁镫（y = 0..20, x = cx - 12..cx + 12）
  g.box(cx - 11, 0, cz - 2, cx + 11, 3, cz + 2, darkIron, 'metal_voxel');
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 11, 2, cz],
        [cx + s * 12, 11, cz],
        [cx + s * 5, 20, cz],
      ],
      2.0,
      2.2,
      midIron,
      'metal_voxel'
    );
  }

  // 2. 铁木重弩身与两侧巨兽冻骨浮雕护托（y = 18..138, z = cz - 4..cz + 4）
  g.box(cx - 4, 18, cz - 4, cx + 4, 138, cz + 3, ironwood, 1);
  g.box(cx - 6, 34, cz - 3, cx - 4, 116, cz + 3, frostBone, 1);
  g.box(cx + 4, 34, cz - 3, cx + 6, 116, cz + 3, frostBone, 1);
  // 白骨导箭槽与寒晶测距仪（z = cz + 4..7）
  g.box(cx - 2, 22, cz + 3, cx + 2, 118, cz + 4, agedBone, 1);
  g.box(cx - 3, 86, cz + 4, cx + 3, 94, cz + 7, windlassBrass, 'metal_voxel');
  g.box(cx - 1, 88, cz + 6, cx + 1, 92, cz + 9, 0x38bdf8, 'emissive_glass');

  // 3. 巨兽冻骨包覆寒铁叠片攻城弩臂（x = 4..78, y = 34..58）与双股粗钢弦
  g.box(cx - 8, 32, cz - 5, cx + 8, 46, cz + 4, darkIron, 'metal_voxel');
  for (const s of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx + s * 7, 38, cz],
        [cx + s * 22, 43, cz - 2],
        [cx + s * 36, 53, cz - 4],
      ],
      3.4,
      2.2,
      coldSteel,
      'metal_voxel'
    );
    // 弩臂外侧镶拼巨兽冻骨加强肋与骨弰翼尖
    sweepCurve3D(
      g,
      [
        [cx + s * 8, 36, cz + 2],
        [cx + s * 22, 41, cz],
        [cx + s * 37, 52, cz - 2],
      ],
      2.2,
      1.8,
      frostBone,
      1
    );
    strand(g, [[cx + s * 36, 54, cz - 2], [cx + s * 3, 94, cz + 4]], coldSteel, 1.1, 'metal_voxel');
  }

  // 4. 尾部精钢棘齿绞盘箱与左右对称双黄铜摇柄（y = 108..128, x = cx - 21..cx + 21）
  g.box(cx - 7, 110, cz - 6, cx + 7, 126, cz + 5, darkIron, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[114, 7.5], [122, 7.5]], midIron, 'metal_voxel');
  g.box(cx - 19, 117, cz - 2, cx + 19, 120, cz + 2, windlassBrass, 'metal_voxel');
  g.box(cx - 21, 116, cz - 9, cx - 18, 121, cz + 1, windlassBrass, 'metal_voxel');
  g.box(cx + 18, 116, cz - 1, cx + 21, 121, cz + 9, windlassBrass, 'metal_voxel');

  // 5. 导槽内上膛的重型四棱破甲铁矢（自导槽 y = 20..94 伸出弩首铁镫上方，或者置于弩槽 y = 20..94 并于尾部托底至 y = 144）
  // 弩首在 y = 0（铁镫接地），弩托尾端在 y = 138..144（白骨镶铁抵肩托板）
  g.box(cx - 5, 136, cz - 6, cx + 5, 144, cz + 4, frostBone, 1);
  g.box(cx - 6, 141, cz - 6, cx + 6, 145, cz + 4, darkIron, 'metal_voxel');
  // 槽内重型破甲铁矢（矢尖指向 y = 14，矢羽位于 y = 90）
  turnAxisProfile(g, cx, cz + 5, [[14, 1.0], [24, 3.0], [30, 1.8], [90, 1.6]], coldSteel, 'metal_voxel');

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// 三、第七系四柄星界与海洋传世法杖
// ============================================================================

// 25. c9_wpn_astrolabe_brasshoop_staff（星象铜环杖，格距 0.0084 米，三层正交斜交黄铜浑天星环以轴销严密六邻接贯通青金石星核）
function buildAstrolabeBrasshoopStaffV3(id, ctx) {
  const g = grid(44, 176, 40, 0.0084);
  const cx = 22;
  const cz = 20;

  const brightBrass = paint('metal', 0xf2cf66);
  const antiqueBrass = paint('metal', 0xc99c38);
  const darkBrass = paint('metal', 0x7d5c1c);
  const veinsilver = paint('metal', 0xd8e4f2);
  const ebonyWood = paint('timber', 0x2c2420);

  // 1. 黄铜八角星盘底镦与镶嵌脉银星点的乌木长杖杆（y = 0..124）
  turnAxisProfile(g, cx, cz, [[0, 1.8], [5, 4.4], [14, 3.6]], darkBrass, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[14, 3.2], [120, 3.4]], ebonyWood, 1);
  sculptWrappedGrip(g, cx, cz, 48, 86, 3.7, 3.7, 0x362c47, 0x46395c, 0x1e1829);
  for (const sy of [28, 46, 88, 104]) {
    turnAxisProfile(g, cx, cz, [[sy, 3.9], [sy + 2, 3.9]], veinsilver, 'metal_voxel');
  }
  // 杖颈黄铜莲座托架（y = 116..127）
  turnAxisProfile(g, cx, cz, [[116, 4.2], [122, 6.8], [126, 5.2]], antiqueBrass, 'metal_voxel');

  // 2. 三层交错黄铜与脉银浑天仪刻度星环（球心 cy = 144, 外环半径 18, 正交子午银环半径 15, 斜交黄道铜环半径 12.5）
  const cy = 144;
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const c = Math.cos(rad);
    const s = Math.sin(rad);

    // 外层黄铜赤道刻度大环（XY 平面）
    const ox = clampInt(cx + c * 18, 2, 41);
    const oy = clampInt(cy + s * 18, 124, 165);
    const tickCol = deg % 30 === 0 ? veinsilver : brightBrass;
    g.box(ox - 1, oy - 1, cz - 2, ox + 1, oy + 1, cz + 2, tickCol, 'metal_voxel');

    // 中层正交脉银子午环（YZ 平面）
    const my = clampInt(cy + s * 15, 127, 162);
    const mz = clampInt(cz + c * 15, 3, 37);
    g.box(cx - 2, my - 1, mz - 1, cx + 2, my + 1, mz + 1, veinsilver, 'metal_voxel');

    // 内层斜交黄道铜环（倾斜四十五度三维大圆）
    const tx = clampInt(cx + c * 12.5, 5, 39);
    const ty = clampInt(cy + s * 9.0, 131, 157);
    const tz = clampInt(cz + s * 9.0, 7, 33);
    g.box(tx - 1, ty - 1, tz - 1, tx + 1, ty + 1, tz + 1, antiqueBrass, 'metal_voxel');
  }

  // 3. 严密六邻接贯通三轴的黄铜与脉银枢轴销针 + 中心悬浮青金石发光星晶核 + 顶峰观星银针（y = 124..175）
  g.box(cx - 19, cy - 1, cz - 1, cx + 19, cy + 1, cz + 1, darkBrass, 'metal_voxel');
  g.box(cx - 1, cy - 1, cz - 16, cx + 1, cy + 1, cz + 16, veinsilver, 'metal_voxel');
  g.box(cx - 1, 124, cz - 1, cx + 1, 175, cz + 1, veinsilver, 'metal_voxel');
  // 中心八面体青金石发光星核（半径 5.4）
  g.ellipsoid(cx, cy, cz, 5.4, 5.4, 5.4, 0x3b82f6, 'emissive_glass');
  g.box(cx - 6, cy - 1, cz - 1, cx + 6, cy + 1, cz + 1, brightBrass, 'metal_voxel');
  // 杖顶四芒北极星针徽（y = 166..175）
  g.box(cx - 4, 169, cz - 1, cx + 4, 171, cz + 1, brightBrass, 'metal_voxel');
  g.box(cx - 1, 169, cz - 4, cx + 1, 171, cz + 4, brightBrass, 'metal_voxel');

  return finalizeWeaponV3(id, g, ctx);
}

// 26. c9_wpn_silvermirror_moonwood_staff（银镜月木杖，格距 0.0084 米，月白曲木新月托架镶嵌高反射脉银明镜与垂挂银丝流苏）
function buildSilvermirrorMoonwoodStaffV3(id, ctx) {
  const g = grid(42, 172, 24, 0.0084);
  const cx = 21;
  const cz = 12;

  const mirrorBright = paint('metal', 0xf7fbff);
  const veinsilver = paint('metal', 0xd0e0f2);
  const darkSilver = paint('metal', 0x677c96);
  const paleGold = paint('metal', 0xd4be7a);
  const moonwood = paint('timber', 0xeae5da);
  const moonwoodShade = paint('timber', 0xc8c0b0);
  const silkTassel = paint('silk', 0xcbd5e1);

  // 1. 鎏金铜底镦与旋刻银丝螺旋槽的银白月桂木长杖身（y = 0..120）
  turnAxisProfile(g, cx, cz, [[0, 1.6], [5, 4.2], [14, 3.4]], paleGold, 'metal_voxel');
  for (let y = 14; y <= 118; y += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        if (dx * dx + dz * dz > 11.2) continue;
        const spiral = ((y + Math.round(Math.atan2(dz, dx) * 3)) % 9) === 0;
        const col = spiral ? paleGold(cx + dx, y, cz + dz) : moonwood(cx + dx, y, cz + dz);
        g.set(cx + dx, y, cz + dz, col, spiral ? 'metal_voxel' : 1);
      }
    }
  }
  sculptWrappedGrip(g, cx, cz, 46, 84, 3.8, 3.8, 0x6e7280, 0x838899, 0x3e414d);
  // 杖颈弦月鎏金莲托（y = 114..123, z = cz - 5..cz + 5，确保 Z 轴饱满立体度）
  g.ellipsoid(cx, 119, cz, 6.5, 4.2, 5.5, paleGold, 'metal_voxel');

  // 2. 杖首弯作优美不对称新月曲木托架（环抱左外弧至顶峰弦月尖角 y = 120..170）
  const crescentPts = [
    [cx + 3, 120, cz],
    [cx - 6, 123, cz],
    [cx - 14, 133, cz],
    [cx - 16, 145, cz],
    [cx - 12, 158, cz],
    [cx - 2, 167, cz],
    [cx + 8, 170, cz],
  ];
  sweepCurve3D(g, crescentPts, 3.6, 1.5, moonwood, 1);
  sweepCurve3D(
    g,
    crescentPts.map(([x, y, z]) => [x - 1, y, z]),
    2.2,
    1.0,
    paleGold,
    'metal_voxel'
  );

  // 3. 新月怀中稳固嵌接的高反射倒角脉银明镜圆盘与月长石宝珠圈（镜心 cx + 1, y = 143, 半径 11）
  const mx = cx + 1;
  const my = 143;
  for (let dy = -12; dy <= 12; dy += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 11.6) continue;
      if (r >= 9.6) {
        g.box(mx + dx, my + dy, cz - 3, mx + dx, my + dy, cz + 3, darkSilver, 'metal_voxel');
      } else {
        const sheen = (dx + dy >= -2 && dx + dy <= 5) ? mirrorBright : veinsilver;
        g.box(mx + dx, my + dy, cz - 2, mx + dx, my + dy, cz + 2, sheen, 'metal_voxel');
      }
    }
  }
  // 镜框上下左右四颗澄澈发光月长石与底部衔接柱（实心连接杖颈托座）
  g.box(cx - 3, 120, cz - 3, cx + 4, 133, cz + 3, moonwoodShade, 1);
  for (const [gx, gy] of [[mx, my + 10], [mx, my - 10], [mx + 10, my], [mx - 10, my]]) {
    g.box(gx - 1, gy - 1, cz - 4, gx + 1, gy + 1, cz + 4, 0x93c5fd, 'emissive_glass');
  }

  // 4. 右侧鎏金挂耳垂落的银丝月珠流苏（实心贴合右托臂与杖颈，零悬空体素）
  sweepCurve3D(
    g,
    [
      [cx + 9, 134, cz],
      [cx + 13, 126, cz],
      [cx + 13, 104, cz],
      [cx + 4, 102, cz],
    ],
    2.0,
    1.6,
    silkTassel,
    1
  );
  g.ellipsoid(cx + 13, 118, cz, 2.6, 2.6, 2.6, 0xbae6fd, 'emissive_glass');

  return finalizeWeaponV3(id, g, ctx);
}

// 27. c9_wpn_azurecluster_geode_staff（幽蓝晶簇杖，格距 0.0084 米，剖开玄武岩晶洞与盘根老藤包拢七簇璀璨幽蓝萤石棱晶）
function buildAzureclusterGeodeStaffV3(id, ctx) {
  const g = grid(40, 170, 34, 0.0084);
  const cx = 20;
  const cz = 17;

  const bogRoot = paint('timber', 0x543826);
  const darkBark = paint('timber', 0x362317);
  const basaltShell = paint('ashlar', 0x2b313d);
  const geodeQuartz = paint('glaze', 0x67e8f9);
  const redCopper = paint('metal', 0xc97848);
  const boneTally = paint('ashlar', 0xe6dcc4);

  // 1. 兽骨护底与自然微曲盘拧的雾沼老藤木杖杆（y = 0..118）
  turnAxisProfile(g, cx, cz, [[0, 1.8], [5, 4.2], [13, 3.4]], boneTally, 1);
  const rootShaft = [
    [cx, 12, cz],
    [cx - 2, 40, cz + 1],
    [cx + 1, 74, cz - 1],
    [cx - 1, 102, cz],
    [cx, 118, cz],
  ];
  sweepCurve3D(g, rootShaft, 3.5, 3.9, bogRoot, 1);
  sculptWrappedGrip(g, cx, cz, 46, 82, 3.9, 3.9, 0x3d5236, 0x4d6644, 0x283623);

  // 紫铜丝密缠束颈与侧挂药师骨牌（上下双铜环实心焊接杖身，y = 94..116）
  for (let y = 96; y <= 115; y += 3) {
    turnAxisProfile(g, cx, cz, [[y, 4.4], [y + 1, 4.4]], redCopper, 'metal_voxel');
  }
  g.box(cx + 3, 110, cz - 1, cx + 10, 112, cz + 1, redCopper, 'metal_voxel');
  g.box(cx + 3, 96, cz - 1, cx + 10, 98, cz + 1, redCopper, 'metal_voxel');
  g.box(cx + 8, 96, cz - 2, cx + 11, 111, cz + 2, boneTally, 1);

  // 2. 剖开半月形玄武岩原石晶洞外壳（后背与两侧包裹，正前方敞开显露晶洞内壁，y = 115..154）
  for (let y = 115; y <= 154; y += 1) {
    const wy = (y - 134) / 20;
    for (let dz = -13; dz <= 10; dz += 1) {
      for (let dx = -14; dx <= 14; dx += 1) {
        const ell = Math.hypot(dx / 13.5, wy, dz / 12.0);
        if (ell > 1.05 || ell < 0.72) continue;
        // 正前方 +Z 剖开晶洞窗口（dz > 2 且 Math.abs(dx) < 10）
        if (dz > 2 && Math.abs(dx) < 10 && y > 121) continue;
        const fn = ell < 0.84 ? geodeQuartz : basaltShell;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), 1);
      }
    }
  }
  // 四道苍劲老藤木爪环抱晶洞外壁（y = 114..148）
  for (const [ox, oz] of [[-13, -3], [13, -3], [-8, 8], [8, 8]]) {
    sweepCurve3D(
      g,
      [
        [cx, 114, cz],
        [cx + ox, 128, cz + oz],
        [cx + Math.round(ox * 0.85), 146, cz + Math.round(oz * 0.85)],
      ],
      2.4,
      1.3,
      darkBark,
      1
    );
  }

  // 3. 晶洞中心迸发生长的七支六方斜切幽蓝萤石发光晶簇（直刺 y = 168，严格实心扎根晶洞底床）
  g.ellipsoid(cx, 124, cz, 9.5, 5.5, 8.5, geodeQuartz, 1);
  const crystalSpires = [
    { tip: [cx, 168, cz + 1], r0: 4.4, col: 0x38bdf8 },
    { tip: [cx - 9, 159, cz + 3], r0: 3.3, col: 0x2563eb },
    { tip: [cx + 9, 161, cz + 2], r0: 3.3, col: 0x60a5fa },
    { tip: [cx - 5, 154, cz + 9], r0: 2.8, col: 0x67e8f9 },
    { tip: [cx + 6, 152, cz + 9], r0: 2.8, col: 0x38bdf8 },
    { tip: [cx - 12, 146, cz - 2], r0: 2.6, col: 0x1d4ed8 },
    { tip: [cx + 12, 148, cz - 1], r0: 2.6, col: 0x22d3ee },
  ];
  for (const sp of crystalSpires) {
    sweepCurve3D(g, [[cx, 124, cz], sp.tip], sp.r0, 0.9, sp.col, 'emissive_glass');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 28. c9_wpn_tidalshell_nautilus_staff（潮汐海螺杖，格距 0.0082 米，斐波那契螺旋珍珠母鹦鹉螺冠顶与红珊瑚盘绕长杖）
function buildTidalshellNautilusStaffV3(id, ctx) {
  const g = grid(46, 168, 28, 0.0082);
  const cx = 23;
  const cz = 14;

  const driftIronwood = paint('timber', 0x5c4230);
  const nacreCream = paint('glaze', 0xfff5eb);
  const nautilusFlame = paint('glaze', 0xd47a55);
  const verdigrisBronze = paint('metal', 0x4ca396);
  const seaBrass = paint('metal', 0xc99c3e);
  const redCoral = paint('ashlar', 0xd9443b);

  // 1. 黄铜礁石尖底镦、漂流铁木杖杆、青铜浪花箍与螺旋攀附的红珊瑚枝藤（y = 0..118）
  turnAxisProfile(g, cx, cz, [[0, 1.5], [6, 4.2], [14, 3.4]], seaBrass, 'metal_voxel');
  turnAxisProfile(g, cx, cz, [[14, 3.2], [116, 3.6], [126, 5.6], [135, 6.2]], driftIronwood, 1);
  sculptWrappedGrip(g, cx, cz, 44, 82, 3.8, 3.8, 0x2f525c, 0x3d6875, 0x1c3238);
  for (const wy of [42, 84, 111]) {
    turnAxisProfile(g, cx, cz, [[wy, 4.4], [wy + 3, 4.4]], verdigrisBronze, 'metal_voxel');
  }
  // 沿杖身上段螺旋盘绕的红珊瑚藤（y = 85..116）
  const vinePts = [];
  for (let s = 0; s <= 12; s += 1) {
    const u = s / 12;
    const ang = u * Math.PI * 2.5;
    vinePts.push([
      cx + Math.round(Math.cos(ang) * 3.8),
      Math.round(86 + u * 30),
      cz + Math.round(Math.sin(ang) * 3.8),
    ]);
  }
  sweepCurve3D(g, vinePts, 1.5, 1.8, redCoral, 1);

  // 2. 杖首大型螺旋珍珠母鹦鹉螺壳冠顶（中心 cy = 140，对数螺线虎斑腔室与潮汐碧珠发光螺口，y = 115..165）
  const cy = 140;
  turnAxisProfile(g, cx, cz, [[116, 4.8], [124, 6.8], [133, 6.4]], verdigrisBronze, 'metal_voxel');
  const whorlPts = [];
  for (let s = 0; s <= 28; s += 1) {
    const theta = (s / 28) * Math.PI * 2.35;
    const rad = 14.5 - (s / 28) * 11.2;
    whorlPts.push([
      cx - Math.round(Math.cos(theta) * rad),
      cy + Math.round(Math.sin(theta) * rad),
      cz,
    ]);
  }
  for (let i = 1; i < whorlPts.length; i += 1) {
    const t = i / whorlPts.length;
    const rWhorl = 7.2 * (1 - t * 0.58);
    const stripeFn = (x, y, z) => (((i + ((x + y) >> 2)) % 3 === 0) ? nautilusFlame(x, y, z) : nacreCream(x, y, z));
    sweepCurve3D(g, [whorlPts[i - 1], whorlPts[i]], rWhorl, rWhorl * 0.96, stripeFn, 1);
  }
  // 螺心实心珍珠母隔板与螺口潮汐发光海渊珠（x = cx + 4..cx + 11, y = 132..145）
  g.ellipsoid(cx, cy, cz, 8.5, 8.5, 5.0, nacreCream, 1);
  g.ellipsoid(cx + 6, cy - 2, cz + 2, 4.6, 5.2, 4.2, 0x2dd4bf, 'emissive_glass');

  // 3. 螺壳两侧分叉生长的红珊瑚枝角（实心扎根螺背，拓展 X 轴至四十格）
  sweepCurve3D(g, [[cx - 12, 138, cz], [cx - 18, 148, cz + 2], [cx - 20, 158, cz]], 2.4, 1.1, redCoral, 1);
  sweepCurve3D(g, [[cx - 16, 146, cz + 1], [cx - 19, 152, cz - 3]], 1.7, 0.9, redCoral, 1);
  sweepCurve3D(g, [[cx + 10, 145, cz], [cx + 17, 154, cz - 2], [cx + 19, 163, cz]], 2.2, 1.0, redCoral, 1);

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// 四、第八系四把船长短剑与猎人双匕
// ============================================================================

// 29. c9_wpn_captain_whalebone_dirk（船长骨短剑，格距 0.0056 米，精雕鲸骨绳纹柄、黄铜海锚反曲护手与双血槽海战短剑）
function buildCaptainWhaleboneDirkV3(id, ctx) {
  const g = grid(36, 118, 18, 0.0056);
  const cx = 18;
  const cz = 9;

  const navalEdge = paint('metal', 0xf4f8fc);
  const navalBevel = paint('metal', 0xcad6e3);
  const navalCore = paint('metal', 0x7f8fa3);
  const fullerSteel = paint('metal', 0x465261);
  const anchorBrass = paint('metal', 0xe0b246);
  const deepBrass = paint('metal', 0x946f1e);
  const whalebone = paint('ashlar', 0xf2ebd9);
  const boneCarve = paint('ashlar', 0xc9bea6);

  // 黄铜绞盘锚帽柄首与海蓝宝石（y = 0..10）
  turnAxisProfile(g, cx, cz, [[0, 2.2], [4, 4.8], [9, 4.2], [11, 3.4]], anchorBrass, 'metal_voxel');
  g.box(cx - 1, 4, cz - 5, cx + 1, 7, cz + 5, 0x3b82f6, 'emissive_glass');

  // 精雕螺旋缆绳防滑纹白鲸骨剑柄（y = 11..35）
  for (let y = 11; y <= 35; y += 1) {
    const swell = 1 + Math.sin(((y - 11) / 24) * Math.PI) * 0.22;
    const rx = 3.6 * swell;
    const rz = 3.0 * swell;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        const flute = ((y + dx + dz) % 4) === 0;
        const fn = flute ? boneCarve : whalebone;
        g.set(cx + dx, y, cz + dz, fn(cx + dx, y, cz + dz), 1);
      }
    }
  }

  // 黄铜罗盘海锚反曲护手（左翼下弯锚爪、右翼上扬锚爪，x = 3..33, z = cz - 5..cz + 5）
  g.box(cx - 4, 35, cz - 5, cx + 4, 41, cz + 5, anchorBrass, 'metal_voxel');
  g.box(cx - 1, 37, cz - 6, cx + 1, 39, cz + 6, 0x60a5fa, 'emissive_glass');
  sweepCurve3D(g, [[cx - 3, 38, cz], [cx - 11, 37, cz], [cx - 15, 31, cz]], 2.4, 1.4, anchorBrass, 'metal_voxel');
  sweepCurve3D(g, [[cx + 3, 38, cz], [cx + 11, 39, cz], [cx + 15, 45, cz]], 2.4, 1.4, deepBrass, 'metal_voxel');

  // 宽血槽精钢双刃海战短剑身（y = 41..116）
  sculptDoubleEdgedBlade(g, {
    cx,
    cz,
    y0: 41,
    y1: 116,
    halfWFn: (t) => (t < 0.65 ? 6.5 - t * 1.8 : 5.3 * (1 - (t - 0.65) / 0.35)),
    halfZMax: 3,
    edgeFn: navalEdge,
    bevelFn: navalBevel,
    coreFn: navalCore,
    fullerFn: fullerSteel,
    ridgeFn: navalBevel,
  });

  return finalizeWeaponV3(id, g, ctx);
}

// 30. c9_wpn_verdant_fuller_stiletto（青纹放血刺，格距 0.0056 米，十字镂花护手盘与青钢四棱导槽破甲细刺）
function buildVerdantFullerStilettoV3(id, ctx) {
  const g = grid(34, 124, 24, 0.0056);
  const cx = 17;
  const cz = 12;

  const needleEdge = paint('metal', 0xdff5f0);
  const verdantLight = paint('metal', 0x8eb8b0);
  const verdantCore = paint('metal', 0x436b64);
  const grooveDark = paint('metal', 0x1e3330);
  const giltBrass = paint('metal', 0xd6a644);
  const antiqueBrass = paint('metal', 0x87641e);

  // 八角棱锤形黄铜柄首与黑鲨皮金丝细握柄（y = 0..35）
  turnAxisProfile(g, cx, cz, [[0, 1.5], [5, 4.6], [10, 3.2]], giltBrass, 'metal_voxel');
  sculptWrappedGrip(g, cx, cz, 10, 35, 3.3, 3.3, 0x2a2e33, 0x1c1f24, 0xd6a644);

  // 十字雕花黄铜细护手与前后对称护指侧环（x = 3..31, z = 4..20, y = 35..42）
  g.box(cx - 4, 35, cz - 4, cx + 4, 41, cz + 4, giltBrass, 'metal_voxel');
  sweepCurve3D(g, [[cx - 14, 38, cz], [cx, 38, cz], [cx + 14, 38, cz]], 2.0, 2.0, giltBrass, 'metal_voxel');
  g.ellipsoid(cx - 14, 38, cz, 2.4, 2.4, 2.4, antiqueBrass, 'metal_voxel');
  g.ellipsoid(cx + 14, 38, cz, 2.4, 2.4, 2.4, antiqueBrass, 'metal_voxel');
  // 前后镂空雕花侧护手弧（z = cz - 8..cz + 8）
  for (const sz of [-1, 1]) {
    sweepCurve3D(
      g,
      [
        [cx - 7, 38, cz + sz * 2],
        [cx, 38, cz + sz * 8],
        [cx + 7, 38, cz + sz * 2],
      ],
      1.6,
      1.6,
      antiqueBrass,
      'metal_voxel'
    );
  }
  g.box(cx - 1, 37, cz - 5, cx + 1, 40, cz + 5, 0x10b981, 'emissive_glass');

  // 三棱至十字立脊青钢破甲窄刺（y = 41..122，带深邃放血导流凹槽）
  for (let y = 41; y <= 122; y += 1) {
    const t = (y - 41) / 81;
    const span = Math.max(0, Math.round(4.6 * (1 - Math.pow(t, 1.15))));
    if (span === 0) {
      g.set(cx, y, cz, needleEdge(cx, y, cz), 'metal_voxel');
      continue;
    }
    // X 向与 Z 向正交高刚度破甲立脊
    g.box(cx - span, y, cz, cx + span, y, cz, (x, py, z) =>
      Math.abs(x - cx) === span ? needleEdge(x, py, z) : verdantLight(x, py, z),
    'metal_voxel');
    g.box(cx, y, cz - span, cx, y, cz + span, (x, py, z) =>
      Math.abs(z - cz) === span ? needleEdge(x, py, z) : verdantLight(x, py, z),
    'metal_voxel');
    // 棱间青黑淬火导血沟槽核心
    const coreR = Math.max(1, span - 2);
    const colFn = (y % 4 === 0 && t < 0.75) ? grooveDark : verdantCore;
    g.box(cx - coreR, y, cz - coreR, cx + coreR, y, cz + coreR, colFn, 'metal_voxel');
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 31. c9_wpn_nightstalk_raven_twindaggers（夜行乌双匕，格距 0.0058 米，依托暗紫皮鞘鹿角展示刀架实现严密六邻接单连通）
function buildNightstalkRavenTwindaggersV3(id, ctx) {
  const g = grid(48, 114, 20, 0.0058);
  const cz = 10;

  const silverEdge = paint('metal', 0xc4cce0);
  const ravenLight = paint('metal', 0x62687a);
  const ravenMatte = paint('metal', 0x272a36);
  const ravenDeep = paint('metal', 0x171922);
  const violetMetal = paint('metal', 0x7c6d8c);
  const paleAntler = paint('ashlar', 0xe3dac6);
  const darkSlate = paint('ashlar', 0x232530);
  const violetSheath = paint('silk', 0x3f2247);

  // 1. 接地黑岩与精雕白鹿角双联皮鞘展示刀托（y = 0..16, x = 4..43, z = cz - 6..cz + 6，确保双匕稳固单连通）
  g.box(4, 0, cz - 6, 43, 5, cz + 6, darkSlate, 1);
  g.box(7, 5, cz - 4, 40, 10, cz + 4, paleAntler, 1);
  // 中央铁棘夜哨紫晶鸦眼徽记（x = 22..25, y = 5..13）
  g.box(21, 5, cz - 5, 26, 13, cz + 5, violetMetal, 'metal_voxel');
  g.box(23, 7, cz - 6, 24, 11, cz + 6, 0xa855f7, 'emissive_glass');

  const lx = 14;
  const rx = 33;
  for (const bx of [lx, rx]) {
    // 暗紫消音皮鞘口箍（y = 8..16）紧紧包裹双匕柄首
    turnAxisProfile(g, bx, cz, [[8, 5.0], [16, 4.4]], violetSheath, 1);
    // 鸦喙尾铆与白鹿角贴片缠暗紫皮绳握柄（y = 14..38）
    sculptWrappedGrip(g, bx, cz, 15, 37, 3.6, 3.0, 0xd8ceb8, 0x4c2a52, 0x26132b);
    // 鸦羽展翼护手（y = 37..42）
    g.box(bx - 7, 37, cz - 3, bx + 7, 41, cz + 3, violetMetal, 'metal_voxel');
  }

  // 2. 左匕（lx = 14）：微曲鸦羽消光劈削主匕（y = 41..112）
  for (let y = 41; y <= 112; y += 1) {
    const t = (y - 41) / 71;
    const curveX = lx - Math.round(Math.pow(Math.min(t, 0.96), 1.8) * 4.5);
    const hw = Math.max(0, Math.round(4.8 * (1 - Math.pow(t, 1.35))));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const px = curveX + dx;
      if (dx === -hw) {
        g.set(px, y, cz, silverEdge(px, y, cz), 'metal_voxel');
      } else if (dx <= -hw + 2) {
        g.box(px, y, cz - 1, px, y, cz + 1, ravenLight, 'metal_voxel');
      } else {
        g.box(px, y, cz - 2, px, y, cz + 2, ((y >> 2) & 1) ? ravenMatte : ravenDeep, 'metal_voxel');
      }
    }
  }

  // 3. 右匕（rx = 33）：外脊带四道深锁刃缺口的破剑卡刃副匕（y = 41..106）
  for (let y = 41; y <= 106; y += 1) {
    const t = (y - 41) / 65;
    const hw = Math.max(0, Math.round(4.6 * (1 - Math.pow(t, 1.4))));
    const inBreakerNotch =
      (y >= 52 && y <= 55) ||
      (y >= 63 && y <= 66) ||
      (y >= 74 && y <= 77) ||
      (y >= 85 && y <= 88);
    const maxDx = inBreakerNotch ? Math.max(0, hw - 3) : hw;
    for (let dx = -hw; dx <= maxDx; dx += 1) {
      const px = rx + dx;
      if (dx === -hw) {
        g.set(px, y, cz, silverEdge(px, y, cz), 'metal_voxel');
      } else if (dx === maxDx && !inBreakerNotch) {
        g.box(px, y, cz - 1, px, y, cz + 1, ravenLight, 'metal_voxel');
      } else {
        g.box(px, y, cz - 2, px, y, cz + 2, ravenMatte, 'metal_voxel');
      }
    }
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 32. c9_wpn_amberinlay_hunter_dagger（琥珀猎短匕，格距 0.0056 米，胡桃木鹿角刀托、双琥珀嵌柄与大马士革锯背猎刃）
function buildAmberinlayHunterDaggerV3(id, ctx) {
  const g = grid(34, 110, 18, 0.0056);
  const cx = 17;
  const cz = 9;

  const keenEdge = paint('metal', 0xf2f0eb);
  const damascusLight = paint('metal', 0xc4c0ba);
  const damascusDark = paint('metal', 0x5c5854);
  const bolsterBrass = paint('metal', 0xd4a244);
  const deepBrass = paint('metal', 0x87621d);
  const rosewood = paint('timber', 0x7c3b28);
  const stagAntler = paint('ashlar', 0xdfd5c0);
  const walnutStand = paint('timber', 0x4f3320);

  // 1. 精致胡桃木与白鹿角林匠陈列刀托（y = 0..10, x = 5..29, z = cz - 6..cz + 6，稳托柄首且丰富三维体量）
  g.box(5, 0, cz - 6, 29, 4, cz + 6, walnutStand, 1);
  g.box(8, 4, cz - 4, 26, 8, cz + 4, stagAntler, 1);

  // 2. 黄铜包镶整颗金澄松脂琥珀柄首（y = 7..16）与贴合掌心的鹿角拼花梨木曲柄（y = 16..42）
  turnAxisProfile(g, cx, cz, [[7, 4.4], [11, 5.0], [16, 3.8]], bolsterBrass, 'metal_voxel');
  g.ellipsoid(cx, 11, cz, 3.6, 3.2, 4.8, 0xf59e0b, 'emissive_glass');

  for (let y = 16; y <= 41; y += 1) {
    const curve = Math.round(Math.sin(((y - 16) / 25) * Math.PI) * 1.5);
    const rx = 4.0;
    const rz = 3.2;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        const px = cx + curve + dx;
        const fn = dx > 1 ? stagAntler : rosewood;
        g.set(px, y, cz + dz, fn(px, y, cz + dz), 1);
      }
    }
  }
  // 柄心第二颗琥珀铆钉与护指黄铜护手（y = 28, y = 41..46）
  g.box(cx - 1, 27, cz - 4, cx + 2, 30, cz + 4, 0xfbbf24, 'emissive_glass');
  g.box(cx - 12, 41, cz - 4, cx + 11, 46, cz + 4, bolsterBrass, 'metal_voxel');
  g.box(cx - 3, 42, cz - 5, cx + 3, 45, cz + 5, deepBrass, 'metal_voxel');

  // 3. 宽腹折叠花纹钢剥皮猎刀刃（y = 46..108，前腹弧刃锋锐，后背刻六枚剥皮锯齿）
  for (let y = 46; y <= 108; y += 1) {
    const t = (y - 46) / 62;
    const bellyLeft = cx - Math.round(t < 0.65 ? 7.5 + Math.sin(t * Math.PI) * 1.6 : 8.5 * (1 - (t - 0.65) / 0.35));
    const sawTooth = y >= 54 && y <= 88 && (y % 6 < 3);
    const spineRight = cx + Math.round((t < 0.72 ? 5.5 : 5.5 * (1 - (t - 0.72) / 0.28)) - (sawTooth ? 2 : 0));
    for (let x = bellyLeft; x <= spineRight; x += 1) {
      const fromEdge = x - bellyLeft;
      const waveFold = ((x + Math.round(Math.sin(y * 0.28) * 3)) % 4 === 0);
      if (fromEdge === 0) {
        g.set(x, y, cz, keenEdge(x, y, cz), 'metal_voxel');
      } else if (fromEdge <= 2) {
        g.box(x, y, cz - 1, x, y, cz + 1, damascusLight, 'metal_voxel');
      } else {
        g.box(x, y, cz - 2, x, y, cz + 2, waveFold ? damascusLight : damascusDark, 'metal_voxel');
      }
    }
  }

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// 五、第九系四面传世巨盾与藤编轻盾
// ============================================================================

// 33. c9_wpn_holycrest_gilt_towershield（圣冠金塔盾，格距 0.0082 米，白橡木衬底厚钢拱形全身塔盾配鎏金圣冠日轮高浮雕）
function buildHolycrestGiltTowershieldV3(id, ctx) {
  const g = grid(54, 124, 24, 0.0082);
  const cx = 27;
  const cz = 12;

  const brightPlatinum = paint('metal', 0xf4f7fc);
  const plateSteel = paint('metal', 0xc4cfde);
  const darkSteel = paint('metal', 0x525d6e);
  const royalGilt = paint('metal', 0xebc048);
  const deepGilt = paint('metal', 0x9e7620);
  const whiteOak = paint('timber', 0x94724a);
  const strapLeather = paint('silk', 0x5e3824);

  // 1. 三枚接地驻防精钢底齿（y = 0..8）
  for (const sx of [cx - 15, cx, cx + 15]) {
    g.box(sx - 2, 0, cz, sx + 2, 8, cz + 3, darkSteel, 'metal_voxel');
  }

  // 2. 拱顶圣堂轮廓凸面多层橡木与厚钢全身塔盾（y = 7..121, x = cx - 22..cx + 22）
  for (let y = 7; y <= 121; y += 1) {
    let halfW = 22;
    if (y < 18) halfW = 16 + Math.round(((y - 7) / 11) * 6);
    if (y > 103) halfW = Math.max(8, Math.round(22 * Math.cos(((y - 103) / 19) * 1.15)));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const archZ = cz + Math.round((1 - (dx * dx) / (23 * 23)) * 4);
      // 窥视横缝开槽（y = 95..97, Math.abs(dx) <= 11）
      if (y >= 95 && y <= 97 && Math.abs(dx) <= 11) continue;

      const onBorder = Math.abs(dx) >= halfW - 2 || y <= 10 || y >= 118;
      const isCenterSpine = Math.abs(dx) <= 1;
      // 背层白橡木胎（archZ - 3..archZ - 1）与前层厚钢鎏金包边（archZ..archZ + 1）
      g.box(cx + dx, y, archZ - 3, cx + dx, y, archZ - 1, whiteOak, 1);
      const faceCol = onBorder ? royalGilt : isCenterSpine ? brightPlatinum : plateSteel;
      g.box(cx + dx, y, archZ, cx + dx, y, archZ + 1, faceCol, 'metal_voxel');
    }
  }
  // 窥视横缝上下鎏金护眉棱
  g.box(cx - 13, 98, cz + 3, cx + 13, 100, cz + 6, royalGilt, 'metal_voxel');
  g.box(cx - 13, 93, cz + 3, cx + 13, 94, cz + 6, deepGilt, 'metal_voxel');

  // 3. 正面高浮雕晨星八芒日轮与五尖圣冠徽章（y = 44..86, z = cz + 5..8）
  for (let deg = 0; deg < 360; deg += 45) {
    const rad = (deg * Math.PI) / 180;
    strand(
      g,
      [
        [cx, 62, cz + 5],
        [cx + Math.round(Math.cos(rad) * 13), 62 + Math.round(Math.sin(rad) * 15), cz + 6],
      ],
      royalGilt,
      1.5,
      'metal_voxel'
    );
  }
  g.box(cx - 9, 70, cz + 5, cx + 9, 75, cz + 7, royalGilt, 'metal_voxel');
  for (const px of [-8, -4, 0, 4, 8]) {
    g.box(cx + px - 1, 75, cz + 5, cx + px + 1, 82 + (px === 0 ? 3 : 0), cz + 7, brightPlatinum, 'metal_voxel');
  }
  g.ellipsoid(cx, 62, cz + 6, 4.5, 5.2, 2.5, 0xe11d48, 'emissive_glass');

  // 4. 盾背双层牛皮臂箍与精钢握把（z = cz - 7..cz + 1, y = 46..84）
  for (const sy of [50, 76]) {
    sweepCurve3D(
      g,
      [
        [cx - 10, sy, cz + 1],
        [cx - 8, sy, cz - 6],
        [cx + 8, sy, cz - 6],
        [cx + 10, sy, cz + 1],
      ],
      2.0,
      2.0,
      strapLeather,
      1
    );
  }
  g.box(cx - 1, 49, cz - 6, cx + 1, 77, cz - 4, darkSteel, 'metal_voxel');

  return finalizeWeaponV3(id, g, ctx);
}

// 34. c9_wpn_redanvil_riveted_pavise（赤砧铆方盾，格距 0.0082 米，矮人双层锻铁赤铜包边驻地方盾与立体铁砧盾脐）
function buildRedanvilRivetedPaviseV3(id, ctx) {
  const g = grid(56, 116, 24, 0.0082);
  const cx = 28;
  const cz = 12;

  const anvilBright = paint('metal', 0xd8dce3);
  const forgedIron = paint('metal', 0x5c626e);
  const darkIron = paint('metal', 0x2c3038);
  const redCopper = paint('metal', 0xc95e36);
  const deepCopper = paint('metal', 0x82361a);
  const rivetBrass = paint('metal', 0xf0c24c);
  const oakBacking = paint('timber', 0x7d5c3c);
  const heavyStrap = paint('silk', 0x4d3022);

  // 1. 左右接地坑道驻防破岩铁齿（y = 0..8）
  for (const sx of [cx - 14, cx + 14]) {
    g.box(sx - 3, 0, cz, sx + 3, 8, cz + 3, darkIron, 'metal_voxel');
  }

  // 2. 双层锻铁与赤铜宽边框重铆驻地方盾（y = 7..113, x = cx - 23..cx + 23，右上角开架枪弩凹槽）
  for (let y = 7; y <= 113; y += 1) {
    const halfW = (y < 13 || y > 108) ? 20 : 23;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      // 右上角坑道弩枪架射缺口（dx >= 10 && dx <= 17 && y >= 102）
      if (dx >= 10 && dx <= 17 && y >= 102) continue;

      const archZ = cz + Math.round((1 - (dx * dx) / (24 * 24)) * 4);
      const onCopperFrame = Math.abs(dx) >= halfW - 3 || y <= 12 || y >= 108;
      const onCrossBand = Math.abs(y - 60) <= 2 || Math.abs(dx) <= 2;

      g.box(cx + dx, y, archZ - 3, cx + dx, y, archZ - 1, oakBacking, 1);
      const faceFn = onCopperFrame ? redCopper : onCrossBand ? deepCopper : forgedIron;
      g.box(cx + dx, y, archZ, cx + dx, y, archZ + 1, faceFn, 'metal_voxel');
    }
  }
  // 边框一周凸起黄铜圆铆钉与矮人炉火符文灯条
  for (let y = 16; y <= 104; y += 11) {
    for (const dx of [-21, 21]) {
      const rz = cz + 2;
      g.box(cx + dx - 1, y - 1, rz, cx + dx + 1, y + 1, rz + 1, rivetBrass, 'metal_voxel');
    }
  }
  g.box(cx - 14, 92, cz + 4, cx + 6, 94, cz + 6, 0xf59e0b, 'emissive_glass');

  // 3. 盾心高耸立体双角矮人铁砧盾脐（y = 46..74, x = cx - 12..cx + 13, z = cz + 4..9）
  g.box(cx - 9, 46, cz + 4, cx + 9, 53, cz + 7, deepCopper, 'metal_voxel');
  g.box(cx - 6, 53, cz + 4, cx + 6, 63, cz + 8, darkIron, 'metal_voxel');
  g.box(cx - 11, 63, cz + 4, cx + 8, 71, cz + 9, anvilBright, 'metal_voxel');
  // 铁砧右侧锥形砧角与中心炉火宝石印
  sweepCurve3D(g, [[cx + 8, 67, cz + 6], [cx + 15, 67, cz + 6]], 3.4, 1.2, anvilBright, 'metal_voxel');
  g.box(cx - 2, 56, cz + 8, cx + 2, 60, cz + 10, 0xfbbf24, 'emissive_glass');

  // 4. 盾背重型交叉牛皮臂箍与驻地斜撑铁扣（z = cz - 7..cz + 1）
  for (const sy of [46, 74]) {
    sweepCurve3D(
      g,
      [
        [cx - 11, sy, cz + 1],
        [cx - 8, sy, cz - 6],
        [cx + 8, sy, cz - 6],
        [cx + 11, sy, cz + 1],
      ],
      2.2,
      2.2,
      heavyStrap,
      1
    );
  }
  g.box(cx - 2, 45, cz - 6, cx + 2, 75, cz - 4, darkIron, 'metal_voxel');

  return finalizeWeaponV3(id, g, ctx);
}

// 35. c9_wpn_whitebirch_rattan_targe（白桦藤编盾，格距 0.0068 米，白桦木心与山藤同心编织八角猎盾配林匠木盾座）
function buildWhitebirchRattanTargeV3(id, ctx) {
  const g = grid(78, 90, 22, 0.0068);
  const cx = 39;
  const cy = 50;
  const cz = 11;

  const whiteBirch = paint('timber', 0xeee7d5);
  const oiledRattan = paint('thatch', 0xa6824e);
  const darkRattan = paint('thatch', 0x6e512b);
  const bronzeRim = paint('metal', 0xb88c3e);
  const deepBronze = paint('metal', 0x73541e);
  const veinsilver = paint('metal', 0xe6f4ee);
  const greenStrap = paint('silk', 0x3b5732);

  // 1. 接地精雕白桦与青铜林匠盾托底座（y = 0..16, x = cx - 18..cx + 18, z = cz - 6..cz + 6，稳托圆盾下缘使总高逾八十六格）
  g.box(cx - 18, 0, cz - 6, cx + 18, 5, cz + 6, darkRattan, 1);
  g.box(cx - 14, 5, cz - 4, cx + 14, 15, cz + 5, whiteBirch, 1);
  g.box(cx - 16, 4, cz - 5, cx + 16, 7, cz + 5, deepBronze, 'metal_voxel');

  // 2. 饱满穹顶八角同心交织白桦木片与浸油山藤猎盾（半径 36 格，y = 13..87, x = 3..75）
  for (let dy = -37; dy <= 37; dy += 1) {
    for (let dx = -37; dx <= 37; dx += 1) {
      // 八角微弧轮廓度量
      const octR = Math.max(
        Math.hypot(dx, dy),
        (Math.abs(dx) + Math.abs(dy)) * 0.75
      );
      if (octR > 36.5) continue;

      const domeZ = cz + Math.round((1 - (octR * octR) / (37 * 37)) * 4.5);
      const px = cx + dx;
      const py = cy + dy;

      if (octR >= 33.2) {
        // 外箍青铜铆接护边
        const isStud = ((dx + dy) % 7 === 0);
        g.box(px, py, domeZ - 2, px, py, domeZ + 1, isStud ? veinsilver : bronzeRim, 'metal_voxel');
      } else {
        // 白桦背板与正面同心交织山藤席纹
        g.box(px, py, domeZ - 2, px, py, domeZ - 1, whiteBirch, 1);
        const band = Math.floor(octR / 5.5);
        const basketWeave = (((dx >> 1) + (dy >> 1)) & 1) === 0;
        const faceFn = (band & 1) === 0
          ? (basketWeave ? oiledRattan : darkRattan)
          : whiteBirch;
        g.box(px, py, domeZ, px, py, domeZ + 1, faceFn, 1);
      }
    }
  }

  // 3. 盾心凸起脉银四叶花冠盾帽与翠绿宝石（z = cz + 5..9）
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 8.2) {
        g.box(cx + dx, cy + dy, cz + 5, cx + dx, cy + dy, cz + (r < 4.5 ? 8 : 6), veinsilver, 'metal_voxel');
      }
    }
  }
  g.ellipsoid(cx, cy, cz + 8, 2.8, 2.8, 2.0, 0x34d399, 'emissive_glass');

  // 4. 盾背翠绿熟皮双臂带（z = cz - 6..cz + 2）
  for (const ox of [-9, 9]) {
    sweepCurve3D(
      g,
      [
        [cx + ox, cy - 12, cz + 2],
        [cx + ox, cy - 8, cz - 5],
        [cx + ox, cy + 8, cz - 5],
        [cx + ox, cy + 12, cz + 2],
      ],
      1.9,
      1.9,
      greenStrap,
      1
    );
  }

  return finalizeWeaponV3(id, g, ctx);
}

// 36. c9_wpn_frostpass_bonewall_shield（霜关骨壁盾，格距 0.0082 米，五根巨兽粗肋骨拼嵌寒铁底板与顶缘外倾防攀骨刺）
function buildFrostpassBonewallShieldV3(id, ctx) {
  const g = grid(54, 118, 26, 0.0082);
  const cx = 27;
  const cz = 13;

  const frostSteel = paint('metal', 0xbac6d4);
  const coldIron = paint('metal', 0x566373);
  const blackIron = paint('metal', 0x28303a);
  const beastBone = paint('ashlar', 0xf0e8d5);
  const agedBone = paint('ashlar', 0xb8aa90);
  const woolFelt = paint('thatch', 0x6e6259);
  const winterHide = paint('silk', 0x3b332e);

  // 1. 双齿接地破冰寒铁底钉（y = 0..8）
  for (const sx of [cx - 13, cx + 13]) {
    g.box(sx - 2, 0, cz, sx + 2, 8, cz + 3, blackIron, 'metal_voxel');
  }

  // 2. 背衬厚毛毡缓冲垫的弧面寒铁底盾与三道横向黑铁铆箍（y = 7..105, x = cx - 22..cx + 22）
  for (let y = 7; y <= 105; y += 1) {
    const halfW = y < 15 ? 16 + Math.round(((y - 7) / 8) * 6) : 22;
    const isIronHoop = Math.abs(y - 26) <= 2 || Math.abs(y - 56) <= 2 || Math.abs(y - 86) <= 2;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const archZ = cz + Math.round((1 - (dx * dx) / (23 * 23)) * 4);
      const onRim = Math.abs(dx) >= halfW - 2 || y <= 10 || y >= 102;
      g.box(cx + dx, y, archZ - 3, cx + dx, y, archZ - 1, woolFelt, 1);
      g.box(cx + dx, y, archZ, cx + dx, y, archZ + 1, (onRim || isIronHoop) ? blackIron : coldIron, 'metal_voxel');
    }
  }

  // 3. 正面纵向铆接五根粗壮荒原巨兽宽肋骨立柱，顶缘伸出五枚外倾锋锐防攀骨刺（y = 10..116）
  for (const offX of [-16, -8, 0, 8, 16]) {
    const rx = cx + offX;
    const baseZ = cz + Math.round((1 - (offX * offX) / (23 * 23)) * 4) + 2;
    for (let y = 11; y <= 104; y += 1) {
      const clampedByStrap = Math.abs(y - 26) <= 2 || Math.abs(y - 56) <= 2 || Math.abs(y - 86) <= 2;
      if (clampedByStrap) {
        g.box(rx - 3, y, baseZ - 1, rx + 3, y, baseZ + 2, frostSteel, 'metal_voxel');
      } else {
        const boneFn = Math.abs(offX) === 0 ? beastBone : agedBone;
        g.box(rx - 2, y, baseZ - 1, rx + 2, y, baseZ + 2, boneFn, 1);
      }
    }
    // 顶部向外上方斜刺的防攀越巨兽骨尖（y = 103..116）
    const spikeTop = offX === 0 ? 116 : Math.abs(offX) === 8 ? 114 : 111;
    sweepCurve3D(
      g,
      [
        [rx, 103, baseZ],
        [rx, spikeTop, baseZ + 4],
      ],
      2.6,
      0.9,
      beastBone,
      1
    );
  }
  // 盾心寒铁护座与冰蓝符文护心晶（y = 53..59, z = cz + 7..9）
  g.box(cx - 4, 52, cz + 5, cx + 4, 60, cz + 8, blackIron, 'metal_voxel');
  g.box(cx - 2, 54, cz + 7, cx + 2, 58, cz + 10, 0x38bdf8, 'emissive_glass');

  // 4. 盾背防寒厚皮臂带与寒铁握把（z = cz - 8..cz + 1）
  for (const sy of [44, 72]) {
    sweepCurve3D(
      g,
      [
        [cx - 10, sy, cz + 1],
        [cx - 8, sy, cz - 7],
        [cx + 8, sy, cz - 7],
        [cx + 10, sy, cz + 1],
      ],
      2.1,
      2.1,
      winterHide,
      1
    );
  }
  g.box(cx - 1, 43, cz - 7, cx + 1, 73, cz - 5, frostSteel, 'metal_voxel');

  return finalizeWeaponV3(id, g, ctx);
}

// ============================================================================
// 六、后半卷十八把名武规格注册表、实测紧包络缓存与无损升级适配器
// ============================================================================

export const PART2_PROVENANCE_WEAPON_SPECS = Object.freeze({
  c9_wpn_verdigris_cragcleave_axe: Object.freeze({ vs: 0.0072, build: buildVerdigrisCragcleaveAxeV3 }),
  c9_wpn_cindervein_black_executionaxe: Object.freeze({ vs: 0.0078, build: buildCinderveinBlackExecutionaxeV3 }),
  c9_wpn_emeraldbough_recurve_longbow: Object.freeze({ vs: 0.0074, build: buildEmeraldboughRecurveLongbowV3 }),
  c9_wpn_silversinew_whitehorn_bow: Object.freeze({ vs: 0.0070, build: buildSilversinewWhitehornBowV3 }),
  c9_wpn_brasswheel_repeating_crossbow: Object.freeze({ vs: 0.0066, build: buildBrasswheelRepeatingCrossbowV3 }),
  c9_wpn_frostbone_siege_arbalest: Object.freeze({ vs: 0.0070, build: buildFrostboneSiegeArbalestV3 }),
  c9_wpn_astrolabe_brasshoop_staff: Object.freeze({ vs: 0.0084, build: buildAstrolabeBrasshoopStaffV3 }),
  c9_wpn_silvermirror_moonwood_staff: Object.freeze({ vs: 0.0084, build: buildSilvermirrorMoonwoodStaffV3 }),
  c9_wpn_azurecluster_geode_staff: Object.freeze({ vs: 0.0084, build: buildAzureclusterGeodeStaffV3 }),
  c9_wpn_tidalshell_nautilus_staff: Object.freeze({ vs: 0.0082, build: buildTidalshellNautilusStaffV3 }),
  c9_wpn_captain_whalebone_dirk: Object.freeze({ vs: 0.0056, build: buildCaptainWhaleboneDirkV3 }),
  c9_wpn_verdant_fuller_stiletto: Object.freeze({ vs: 0.0056, build: buildVerdantFullerStilettoV3 }),
  c9_wpn_nightstalk_raven_twindaggers: Object.freeze({ vs: 0.0058, build: buildNightstalkRavenTwindaggersV3 }),
  c9_wpn_amberinlay_hunter_dagger: Object.freeze({ vs: 0.0056, build: buildAmberinlayHunterDaggerV3 }),
  c9_wpn_holycrest_gilt_towershield: Object.freeze({ vs: 0.0082, build: buildHolycrestGiltTowershieldV3 }),
  c9_wpn_redanvil_riveted_pavise: Object.freeze({ vs: 0.0082, build: buildRedanvilRivetedPaviseV3 }),
  c9_wpn_whitebirch_rattan_targe: Object.freeze({ vs: 0.0068, build: buildWhitebirchRattanTargeV3 }),
  c9_wpn_frostpass_bonewall_shield: Object.freeze({ vs: 0.0082, build: buildFrostpassBonewallShieldV3 }),
});

export const PART2_PROVENANCE_MEASURED_SPANS = Object.freeze({
  "c9_wpn_verdigris_cragcleave_axe": [
    43,
    153,
    13
  ],
  "c9_wpn_cindervein_black_executionaxe": [
    52,
    175,
    15
  ],
  "c9_wpn_emeraldbough_recurve_longbow": [
    25,
    171,
    37
  ],
  "c9_wpn_silversinew_whitehorn_bow": [
    25,
    163,
    36
  ],
  "c9_wpn_brasswheel_repeating_crossbow": [
    73,
    137,
    31
  ],
  "c9_wpn_frostbone_siege_arbalest": [
    77,
    146,
    19
  ],
  "c9_wpn_astrolabe_brasshoop_staff": [
    39,
    176,
    33
  ],
  "c9_wpn_silvermirror_moonwood_staff": [
    34,
    172,
    11
  ],
  "c9_wpn_azurecluster_geode_staff": [
    29,
    169,
    22
  ],
  "c9_wpn_tidalshell_nautilus_staff": [
    43,
    165,
    15
  ],
  "c9_wpn_captain_whalebone_dirk": [
    33,
    117,
    13
  ],
  "c9_wpn_verdant_fuller_stiletto": [
    33,
    123,
    19
  ],
  "c9_wpn_nightstalk_raven_twindaggers": [
    40,
    113,
    13
  ],
  "c9_wpn_amberinlay_hunter_dagger": [
    25,
    109,
    13
  ],
  "c9_wpn_holycrest_gilt_towershield": [
    45,
    122,
    17
  ],
  "c9_wpn_redanvil_riveted_pavise": [
    47,
    114,
    19
  ],
  "c9_wpn_whitebirch_rattan_targe": [
    73,
    87,
    17
  ],
  "c9_wpn_frostpass_bonewall_shield": [
    45,
    117,
    20
  ]
});

const _part2SpanCache = new Map();

function resolvePart2WeaponSpan(id, spec) {
  if (PART2_PROVENANCE_MEASURED_SPANS[id]) return PART2_PROVENANCE_MEASURED_SPANS[id];
  if (_part2SpanCache.has(id)) return _part2SpanCache.get(id);
  const h = spec.build(id, {});
  const b = h.bounds;
  const span = Object.freeze([
    Math.round((b.max.x - b.min.x) / spec.vs),
    Math.round((b.max.y - b.min.y) / spec.vs),
    Math.round((b.max.z - b.min.z) / spec.vs),
  ]);
  h.dispose();
  _part2SpanCache.set(id, span);
  return span;
}

export function upgradePart2ProvenanceWeaponEntry(entry) {
  const spec = PART2_PROVENANCE_WEAPON_SPECS[entry.id];
  if (!spec) return entry;
  const span = resolvePart2WeaponSpan(entry.id, spec);
  return upgrade(entry, spec.build, spec.vs, span);
}
