/**
 * @file src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js
 * Wave 16 Carbon-05 传世圣物与礼仪华服包后半卷全量 V3 精雕模块（Part 2 of 2，16 件传世华服冠饰 -> 整包 32/32 收官）：
 *   - 2 件传世披风：赤砧铜鳞披、幽晶探险氅（vs = 0.0096m）
 *   - 6 件宫廷与行会传世礼服裙装：圣冠绣礼衣、林织流光裙、商会燕尾服、浪纹百褶裙、金扣锻师袍、边塞毛猎装（vs = 0.0084m - 0.0090m）
 *   - 4 顶传世冠冕与礼帽（配礼仪头胸座）：白桦银叶冠、圣冠金礼帽、铜砧护目冠、霜关角皮冠（vs = 0.0056m - 0.0062m）
 *   - 4 件传世围巾披肩与荣耀腰绶：星辉长围巾、月露绒披肩、罗盘腰挂带、勋章礼绶带（vs = 0.0068m - 0.0074m）
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  lathe,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { parseDyeHex } from './signatureVoxelMesher.js';

export { MASTER };

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';

/* ==========================================================================
 * 公共几何、双通道染色解析、无间隙褶皱悬垂与礼仪头胸展座辅助函数
 * ========================================================================== */

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
}

function coordsOfIndex(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridgeManhattan6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_MATTE) {
  let x = ax;
  let y = ay;
  let z = az;
  while (x !== bx || y !== by || z !== bz) {
    if (x !== bx) x += bx > x ? 1 : -1;
    else if (y !== by) y += by > y ? 1 : -1;
    else if (z !== bz) z += bz > z ? 1 : -1;
    if (!g.isSolid(x, y, z)) {
      const c = typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn;
      g.set(x, y, z, c, mat);
    }
  }
}

function weldLatestDrape(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_MATTE) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIndex(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIndex(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridgeManhattan6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIndex(g, sheet[i]);
    const lx = clampInt(x + ox, 1, g.dimX - 2);
    const ly = clampInt(y + oy, 1, g.dimY - 2);
    const lz = clampInt(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

function stampChamferPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_MATTE) {
  for (let y = y0; y <= y1; y += 1) {
    const dyTop = y1 - y;
    const inset = dyTop < bevel ? bevel - dyTop : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function stampPleatedCapeDrapes(g, cfg) {
  const {
    cx,
    yTop,
    yBottom,
    uSteps,
    vSteps,
    topHalfW,
    hemHalfW,
    zShoulder,
    zBillow,
    folds,
    foldAmpTop,
    foldAmpHem,
    hemDropFn,
    outerColorFn,
    liningColorFn,
  } = cfg;

  const before = new Uint8Array(g.cells.length);
  for (let i = 0; i < g.cells.length; i += 1) {
    if (g.cells[i] !== 0) before[i] = 1;
  }

  drape(
    g,
    uSteps,
    vSteps,
    (iu, iv) => {
      const u = (iu / uSteps) * 2 - 1;
      const v = iv / vSteps;
      const halfW = topHalfW + (hemHalfW - topHalfW) * Math.pow(v, 0.88);
      const yHemHere = hemDropFn ? yBottom + hemDropFn(u) : yBottom;
      const py = clampInt(yTop - (yTop - yHemHere) * v, 3, g.dimY - 4);

      const wrapCurve = (1 - Math.abs(u) * Math.abs(u)) * (3.6 - 1.6 * v);
      const pleatWave = Math.cos(u * Math.PI * folds);
      const amp = foldAmpTop + (foldAmpHem - foldAmpTop) * v;
      const swoopZ =
        zShoulder -
        wrapCurve -
        zBillow * Math.pow(v, 1.22) +
        pleatWave * amp;

      const px = clampInt(cx + u * halfW, 3, g.dimX - 4);
      const pz = clampInt(swoopZ, 3, g.dimZ - 5);
      return [px, py, pz];
    },
    (x, y, z) => {
      const uApprox = (x - cx) / Math.max(8, hemHalfW * 0.85);
      const crest = Math.round((0.5 + 0.5 * Math.cos(uApprox * Math.PI * folds)) * 3) / 3;
      return shadeColorHex(outerColorFn(x, y, z), 0.76 + 0.26 * crest);
    },
    MAT_MATTE
  );

  weldLatestDrape(g, uSteps, vSteps, null, liningColorFn, MAT_MATTE);

  const newlyStamped = [];
  for (let y = 2; y < g.dimY - 2; y += 1) {
    for (let z = 2; z < g.dimZ - 3; z += 1) {
      for (let x = 2; x < g.dimX - 2; x += 1) {
        const idx = g._idx(x, y, z);
        if (g.cells[idx] !== 0 && !before[idx]) {
          newlyStamped.push([x, y, z]);
        }
      }
    }
  }
  for (const [x, y, z] of newlyStamped) {
    if (!g.isSolid(x, y, z + 1)) {
      const uApprox = (x - cx) / Math.max(8, hemHalfW * 0.85);
      const crest = Math.round((0.5 + 0.5 * Math.cos(uApprox * Math.PI * folds)) * 3) / 3;
      g.set(
        x,
        y,
        z + 1,
        shadeColorHex(liningColorFn(x, y, z + 1), 0.74 + 0.24 * crest),
        MAT_MATTE
      );
    }
  }
}

// 通用工坊木雕胸衣人台（y = 0..topY，全部采用固定五金与木材纹理，不随服饰染色而变色）
function sculptAtelierTorsoStand(g, cx, cz, woodCol, metalCol, topY = 114) {
  lathe(g, cx, cz, [[0, 12.5], [3, 11.2], [7, 5.2], [14, 3.0], [54, 2.4], [topY - 6, 2.2]], woodCol);
  for (let k = 0; k < 4; k += 1) {
    const a = (k * Math.PI) / 2 + Math.PI / 4;
    strand(
      g,
      [
        [cx, 11, cz],
        [Math.round(cx + Math.cos(a) * 10), 4, Math.round(cz + Math.sin(a) * 10)],
        [Math.round(cx + Math.cos(a) * 14), 1, Math.round(cz + Math.sin(a) * 14)],
      ],
      woodCol,
      1.7,
      MAT_MATTE
    );
    g.ellipsoid(
      Math.round(cx + Math.cos(a) * 14),
      1,
      Math.round(cz + Math.sin(a) * 14),
      1.9,
      1.1,
      1.9,
      metalCol,
      MAT_METAL
    );
  }
  lathe(g, cx, cz, [[48, 3.4], [51, 3.4]], metalCol, MAT_METAL);
  lathe(g, cx, cz, [[topY - 6, 2.6], [topY - 2, 3.8], [topY + 2, 1.4]], metalCol, MAT_METAL);
}

// 通用头冠与礼帽精雕头颈胸托（y = 0..56，单连通承托各类冠冕礼帽护目镜并确保 Y >= 48）
function sculptMillineryHeadBust(g, cx, cz, baseCol, bustCol, trimCol) {
  stampChamferPlinth(g, cx - 13, 0, cz - 12, cx + 13, 5, cz + 12, 3, baseCol);
  lathe(g, cx, cz, [[5, 9.5], [9, 6.2], [14, 4.8]], trimCol, MAT_METAL);
  // 肩胸雕塑托座（y = 14..26）
  for (let y = 14; y <= 26; y += 1) {
    const t = (y - 14) / 12;
    const rx = 6.5 + Math.sin(t * Math.PI * 0.75) * 6.8;
    const rz = 5.0 + Math.sin(t * Math.PI * 0.75) * 3.8;
    g.ellipsoid(cx, y, cz, rx, 1.1, rz, bustCol);
  }
  // 修长颈柱与立体头模（y = 26..54，中心头部椭圆半径 rx = 8.4, rz = 9.6）
  lathe(g, cx, cz, [[26, 4.8], [33, 4.4], [36, 5.2]], bustCol);
  for (let y = 35; y <= 54; y += 1) {
    const u = (y - 44.5) / 10.5;
    const scale = Math.sqrt(Math.max(0.12, 1 - u * u * 0.86));
    const rx = 8.4 * scale;
    const rz = 9.5 * scale;
    const zNose = y >= 41 && y <= 46 ? 0.8 : 0;
    g.ellipsoid(cx, y, cz + zNose * 0.4, rx, 1.1, rz, bustCol);
  }
}

function finalizeExhibit(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ==========================================================================
 * 一、传世披风（2 件，cloak_backpiece，vs = 0.0096m）
 * ========================================================================== */

/**
 * 1. 赤砧铜鳞披 (c9_sig_cloak_copperanvil_scales)
 * 锻铁八角赤岩铁砧展架，阻燃赤褐重帆布六折风箱大披风（主色 pri，炭灰耐火底边 sec），
 * 肩背四层交错铆接抛光红铜与黄铜鱼鳞甲片，立式挡火护领配双枚铁砧铜锤胸扣与锻铁锁链。
 */
function buildCloakCopperanvilScales(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x7d3627, 0x3f434a);
  const g = grid(74, 134, 46, 0.0096);
  const cx = 37;
  const cz = 26;

  const basalt = paint('ashlar', 0x2f333b);
  const darkIron = paint('metal', 0x3a414c);
  const redCopper = paint('metal', 0xc4673b);
  const burnishedBrass = paint('metal', 0xdca546);
  const emberCanvas = paint('silk', priHex);
  const canvasLining = paint('silk', shadeColorHex(priHex, 0.68));
  const charcoalBorder = paint('silk', secHex);

  // 八角铁砧造型石铁展座与立柱（y = 0..126）
  stampChamferPlinth(g, cx - 15, 0, cz - 13, cx + 15, 6, cz + 13, 4, basalt);
  stampChamferPlinth(g, cx - 10, 6, cz - 8, cx + 10, 11, cz + 8, 2, darkIron, MAT_METAL);
  g.box(cx - 2, 11, cz - 2, cx + 2, 122, cz + 2, darkIron, MAT_METAL);
  for (const ry of [38, 72, 122]) {
    g.box(cx - 3, ry, cz - 3, cx + 3, ry + 3, cz + 3, redCopper, MAT_METAL);
  }
  // 肩梁横担（y = 104..109）
  for (let dx = -18; dx <= 18; dx += 1) {
    const drop = Math.round((dx * dx) / 95);
    g.ellipsoid(cx + dx, 108 - drop, cz, 2.3, 2.5, 3.2, emberCanvas);
  }

  // 六道风箱折棱阻燃帆布重披风（y = 14..108）
  stampPleatedCapeDrapes(g, {
    cx,
    yTop: 108,
    yBottom: 14,
    uSteps: 46,
    vSteps: 70,
    topHalfW: 18,
    hemHalfW: 29,
    zShoulder: cz - 1,
    zBillow: 8.2,
    folds: 6,
    foldAmpTop: 0.9,
    foldAmpHem: 2.4,
    hemDropFn: (u) => Math.round(Math.abs(u) * -2),
    outerColorFn: (x, y, z) => {
      if (y <= 21 || Math.abs(x - cx) >= 27) return charcoalBorder(x, y, z);
      return emberCanvas(x, y, z);
    },
    liningColorFn: canvasLining,
  });

  // 肩背四排交错铆接锻打红铜与黄铜鱼鳞甲片（y = 75..107）
  const scaleTiers = [
    { yTop: 106, count: 9, spread: 17, zOff: -2, col: burnishedBrass },
    { yTop: 98, count: 10, spread: 19, zOff: -4, col: redCopper },
    { yTop: 89, count: 11, spread: 21, zOff: -6, col: burnishedBrass },
    { yTop: 80, count: 12, spread: 22, zOff: -8, col: redCopper },
  ];
  for (const tier of scaleTiers) {
    for (let i = 0; i < tier.count; i += 1) {
      const u = (i / (tier.count - 1)) * 2 - 1;
      const sx = Math.round(cx + u * tier.spread);
      const sz = cz + tier.zOff - Math.round((1 - u * u) * 2.2);
      for (let dy = 0; dy <= 7; dy += 1) {
        const hw = dy >= 6 ? 1 : 2;
        g.box(sx - hw, tier.yTop - dy, sz, sx + hw, tier.yTop - dy, sz + 1, tier.col, MAT_METAL);
      }
      g.set(sx, tier.yTop - 1, sz - 1, darkIron(sx, tier.yTop - 1, sz - 1), MAT_METAL);
    }
  }

  // 耐火炭灰滚边立领（y = 109..118）与胸前双砧铁链横扣
  for (let deg = 25; deg <= 335; deg += 5) {
    if (deg > 60 && deg < 120) continue;
    const rad = (deg * Math.PI) / 180;
    for (let h = 0; h <= 8; h += 1) {
      const px = Math.round(cx + Math.cos(rad) * (6.8 + h * 0.2));
      const pz = Math.round(cz + Math.sin(rad) * 5.4);
      const py = 109 + h;
      g.box(px, py, pz, px + 1, py, pz + 1, h >= 6 ? redCopper : charcoalBorder, h >= 6 ? MAT_METAL : MAT_MATTE);
    }
  }
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 13, 108, cz], [cx + s * 9, 102, cz + 6]], charcoalBorder, 1.9);
    g.box(cx + s * 9 - 2, 100, cz + 6, cx + s * 9 + 2, 104, cz + 8, redCopper, MAT_METAL);
  }
  strand(
    g,
    [
      [cx - 8, 102, cz + 7],
      [cx, 97, cz + 8],
      [cx + 8, 102, cz + 7],
    ],
    darkIron,
    1.1,
    MAT_METAL
  );

  return finalizeExhibit(id, g, ctx);
}

/**
 * 2. 幽晶探险氅 (c9_sig_cloak_deepcrystal_explorer)
 * 发条勘探队黄铜齿轮黑板岩三角展架，墨绿防潮油蜡长斗篷（主色 pri，青灰防水滚边 sec），
 * 底摆镶嵌一圈幽暗发光青晶定位碎粒，肩披斜扣防雨短肩衣与深井风帽，右肩悬微光幽晶小提灯扣。
 */
function buildCloakDeepcrystalExplorer(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x284742, 0x527d7a);
  const g = grid(74, 136, 46, 0.0096);
  const cx = 37;
  const cz = 26;

  const deepSlate = paint('ashlar', 0x262e36);
  const agedBrass = paint('metal', 0xc79a44);
  const darkIron = paint('metal', 0x3b444f);
  const oilcloth = paint('silk', priHex);
  const oilLining = paint('silk', shadeColorHex(priHex, 0.66));
  const tealPiping = paint('silk', secHex);
  const leatherStrap = paint('timber', 0x4f3524);

  // 勘探队黄铜三脚立架（y = 0..124）
  sculptAtelierTorsoStand(g, cx, cz, deepSlate, agedBrass, 122);

  // 五折利落收摆油蜡探险长氅（y = 15..108）
  for (let dx = -17; dx <= 17; dx += 1) {
    const drop = Math.round((dx * dx) / 95);
    g.ellipsoid(cx + dx, 108 - drop, cz, 2.2, 2.4, 3.0, tealPiping);
  }
  stampPleatedCapeDrapes(g, {
    cx,
    yTop: 108,
    yBottom: 15,
    uSteps: 44,
    vSteps: 70,
    topHalfW: 17,
    hemHalfW: 27,
    zShoulder: cz - 1,
    zBillow: 7.8,
    folds: 5,
    foldAmpTop: 0.7,
    foldAmpHem: 2.1,
    hemDropFn: (u) => Math.round((1 - u * u) * -2),
    outerColorFn: (x, y, z) => {
      if (y <= 20 || Math.abs(x - cx) >= 25) return tealPiping(x, y, z);
      return oilcloth(x, y, z);
    },
    liningColorFn: oilLining,
  });

  // 底摆镶嵌 9 枚微光青晶辨位碎粒（嵌于背摆外侧，严密贴合油蜡边）
  for (let k = -4; k <= 4; k += 1) {
    const gx = cx + k * 6;
    for (let z = 4; z <= cz; z += 1) {
      if (g.isSolid(gx, 18, z)) {
        g.box(gx, 17, Math.max(2, z - 1), gx + 1, 19, z, 0x5ef2db, MAT_GLOW);
        break;
      }
    }
  }

  // 防雨双层勘探短披肩（y = 88..109）与深井防滴水尖风帽（y = 109..132）
  stampPleatedCapeDrapes(g, {
    cx,
    yTop: 108,
    yBottom: 88,
    uSteps: 32,
    vSteps: 20,
    topHalfW: 17,
    hemHalfW: 22,
    zShoulder: cz + 1,
    zBillow: 4.5,
    folds: 7,
    foldAmpTop: 0.4,
    foldAmpHem: 1.2,
    outerColorFn: (x, y, z) => (y <= 90 ? oilcloth(x, y, z) : tealPiping(x, y, z)),
    liningColorFn: oilcloth,
  });

  for (let h = 0; h <= 22; h += 1) {
    const t = h / 22;
    const py = 109 + h;
    const rx = Math.max(1.5, 8.6 * (1 - Math.pow(t, 1.5)));
    const rz = Math.max(1.6, 7.6 * (1 - Math.pow(t, 1.4)));
    const zShift = -Math.round(Math.pow(t, 1.5) * 5);
    for (let deg = -20; deg <= 200; deg += 7) {
      const rad = (deg * Math.PI) / 180;
      const hx = Math.round(cx + Math.cos(rad) * rx);
      const hz = Math.round(cz + zShift - Math.sin(rad) * rz);
      g.ellipsoid(hx, py, hz, 1.4, 1.3, 1.4, deg <= -5 || deg >= 185 ? tealPiping : oilcloth);
    }
  }

  // 胸前斜扣防水皮带与右肩悬挂黄铜护笼幽晶小提灯（x = cx + 10, y = 92..104, z = cz + 7）
  strand(g, [[cx - 11, 106, cz + 4], [cx, 101, cz + 6], [cx + 11, 105, cz + 5]], leatherStrap, 1.7);
  g.box(cx - 2, 100, cz + 6, cx + 2, 103, cz + 8, agedBrass, MAT_METAL);
  g.box(cx + 9, 100, cz + 6, cx + 11, 105, cz + 8, darkIron, MAT_METAL);
  lathe(g, cx + 10, cz + 7, [[92, 2.2], [95, 3.0], [99, 2.2]], 0x62f5df, MAT_GLOW);
  lathe(g, cx + 10, cz + 7, [[91, 2.6], [92, 2.8], [99, 2.8], [101, 1.8]], agedBrass, MAT_METAL);

  return finalizeExhibit(id, g, ctx);
}

/* ==========================================================================
 * 二、宫廷与行会传世礼服裙装（6 件，upper_outfit / lower_outfit，vs <= 0.0090m）
 * ========================================================================== */

/**
 * 3. 圣冠绣礼衣 (c9_sig_upper_dawncrest_regalia)
 * 白蜡木鎏金宫廷礼服人台，象牙白提花重锦缎收腰礼衣（主色 pri），金缎立领、盘金翻驳领与麦穗日轮胸绣（副色 sec），
 * 双排六枚青纹银礼扣、编金肩章穗带与后摆双分叉垂顺宫廷燕尾（drape）。
 */
function buildUpperDawncrestRegalia(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xe6dfd0, 0xc99638);
  const g = grid(68, 122, 42, 0.0088);
  const cx = 34;
  const cz = 21;

  const whiteAsh = paint('timber', 0x9e8466);
  const royalGold = paint('metal', 0xe2b24a);
  const veinsilver = paint('metal', 0xc9d8e8);
  const ivoryBrocade = paint('silk', priHex);
  const brocadeShade = paint('silk', shadeColorHex(priHex, 0.78));
  const heraldicGold = paint('silk', secHex);

  sculptAtelierTorsoStand(g, cx, cz, whiteAsh, royalGold, 118);

  // 立体剪裁收腰宫廷礼服胸腹躯干（y = 54..105）与高耸金缎立领（y = 105..113）
  for (let y = 54; y <= 105; y += 1) {
    const t = (y - 54) / 51;
    const waistPinch = Math.sin(t * Math.PI);
    const rx = 11.2 - (1 - t) * 1.4 + (t > 0.55 ? (t - 0.55) * 9.5 : -waistPinch * 1.6);
    const rz = 7.4 + (t > 0.5 ? (t - 0.5) * 2.4 : 0);
    g.ellipsoid(cx, y, cz, rx, 1.1, rz, y <= 57 ? heraldicGold : ivoryBrocade);
  }
  // 立领
  for (let deg = 0; deg < 360; deg += 6) {
    if (deg > 68 && deg < 112) continue;
    const rad = (deg * Math.PI) / 180;
    for (let y = 105; y <= 112; y += 1) {
      g.ellipsoid(
        cx + Math.cos(rad) * 6.4,
        y,
        cz + Math.sin(rad) * 5.4,
        1.3,
        1.0,
        1.3,
        y >= 111 ? royalGold : heraldicGold,
        y >= 111 ? MAT_METAL : MAT_MATTE
      );
    }
  }

  // 双肩垂袖（y = 58..104）配盘金翻折袖口与鎏金编穗肩章
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 14, 102, cz],
        [cx + s * 18, 82, cz + 1],
        [cx + s * 19, 60, cz + 2],
      ],
      ivoryBrocade,
      3.8
    );
    lathe(g, cx + s * 19, cz + 2, [[58, 4.4], [64, 4.2]], heraldicGold);
    // 宫廷肩章与垂金穗
    g.box(cx + s * 11, 104, cz - 3, cx + s * 18, 107, cz + 3, heraldicGold);
    g.box(cx + s * 17, 99, cz - 2, cx + s * 19, 104, cz + 2, royalGold, MAT_METAL);
  }

  // 前胸盘金翻驳领、晨星麦穗纹刺绣与双排青纹银礼扣
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 5, 104, cz + 7],
        [cx + s * 7, 88, cz + 8],
        [cx + s * 4, 70, cz + 8],
      ],
      heraldicGold,
      1.6
    );
    for (const by of [68, 76, 84, 92]) {
      g.box(cx + s * 4, by, cz + 8, cx + s * 5, by + 1, cz + 9, veinsilver, MAT_METAL);
    }
  }
  // 胸心晨星日轮金徽
  g.ellipsoid(cx, 91, cz + 8, 2.4, 2.4, 1.2, royalGold, MAT_METAL);

  // 后腰双开衩垂顺宫廷礼服燕尾裙摆（左右两幅对称 drape，y = 18..58）
  for (const s of [-1, 1]) {
    const uSteps = 12;
    const vSteps = 36;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = iu / uSteps; // 0..1 from center slit outward
        const v = iv / vSteps;
        const px = clampInt(cx + s * (2 + u * (10 + v * 5)), 6, 62);
        const py = clampInt(57 - Math.round(v * (38 - u * 4)), 16, 58);
        const pz = clampInt(cz - 6 - v * 5.5 + Math.cos(u * Math.PI * 2) * 1.4, 5, 36);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 22 || Math.abs(x - cx) <= 3 ? heraldicGold(x, y, z) : ivoryBrocade(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, 1], brocadeShade, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 4. 林织流光裙 (c9_sig_lower_forestweave_shimmer_skirt)
 * 翠枝心木苔石裙装腰台，高束香槟丝藤编织腰封（副色 sec）配发光翠林琥珀腰扣，
 * 内衬香槟流光蚕纱底裙（drape），外覆四片叶脉丝翠绿渐变花瓣分片长裙（主色 pri + 叶缘流光金纱边 sec）。
 */
function buildLowerForestweaveShimmerSkirt(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x35755a, 0xd9cfa8);
  const g = grid(68, 106, 52, 0.0084);
  const cx = 34;
  const cz = 26;

  const heartwood = paint('timber', 0x543a26);
  const mossStone = paint('ashlar', 0x455947);
  const goldVine = paint('metal', 0xd6a844);
  const canopySilk = paint('silk', priHex);
  const deepCanopy = paint('silk', shadeColorHex(priHex, 0.72));
  const shimmerGauze = paint('silk', secHex);

  // 苔石圆底座与心木高挑裙架（y = 0..98）
  lathe(g, cx, cz, [[0, 13.5], [4, 12.2], [8, 6.0]], mossStone);
  lathe(g, cx, cz, [[8, 3.0], [72, 2.4], [84, 9.5], [93, 10.5], [98, 2.5]], heartwood);

  // 编织藤纹高腰封（y = 83..93）与正面发光翠珀藤花扣
  for (let y = 83; y <= 93; y += 1) {
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = Math.round(cx + Math.cos(rad) * 11.5);
      const pz = Math.round(cz + Math.sin(rad) * 9.2);
      const col = y === 84 || y === 92 ? goldVine : ((deg + y * 5) % 12 === 0 ? canopySilk : shimmerGauze);
      g.ellipsoid(px, y, pz, 1.3, 1.0, 1.3, col, y === 84 || y === 92 ? MAT_METAL : MAT_MATTE);
    }
  }
  g.ellipsoid(cx, 88, cz + 10, 2.8, 2.4, 1.5, goldVine, MAT_METAL);
  g.ellipsoid(cx, 88, cz + 11, 1.6, 1.5, 1.2, 0xffc84a, MAT_GLOW);

  // 内层实心香槟蚕纱衬裙锥体（消除隐藏内腔冗余面，y = 18..84）
  for (let y = 18; y <= 84; y += 1) {
    const v = (84 - y) / 66;
    const baseRx = 10.4 + Math.pow(v, 0.85) * 9.8;
    const baseRz = 8.4 + Math.pow(v, 0.85) * 8.0;
    g.ellipsoid(cx, y, cz, baseRx, 1.0, baseRz, y <= 21 ? canopySilk : shimmerGauze);
  }

  // 外层四片叶脉丝花瓣层叠流光裙片（前后左右四幅尖瓣 drape，y = 20..85）
  for (let pIdx = 0; pIdx < 4; pIdx += 1) {
    const baseAng = (pIdx * Math.PI) / 2 + Math.PI / 4;
    const uSteps = 16;
    const vSteps = 38;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1; // -1..1 across petal width
        const v = iv / vSteps;
        const angSpan = 0.66 * (1 - v * 0.24);
        const ang = baseAng + u * angSpan;
        const rx = 10.5 + Math.pow(v, 0.85) * 10.1 + (1 - u * u) * 0.9;
        const rz = 8.5 + Math.pow(v, 0.85) * 8.3 + (1 - u * u) * 0.8;
        const leafTipDrop = Math.round((1 - u * u) * 9);
        const py = clampInt(84 - Math.round(v * (53 + leafTipDrop)), 18, 85);
        const px = clampInt(cx + Math.cos(ang) * rx, 4, 63);
        const pz = clampInt(cz + Math.sin(ang) * rz, 4, 47);
        return [px, py, pz];
      },
      (x, y, z) => {
        // 叶片边缘与中央叶脉呈现香槟流光丝色
        const dx = x - cx;
        const dz = z - cz;
        const localAng = Math.abs((((Math.atan2(dz, dx) - baseAng + Math.PI * 3) % (Math.PI * 2)) - Math.PI));
        if (localAng <= 0.06 || localAng >= 0.50 || y <= 24) return shimmerGauze(x, y, z);
        return y < 44 ? deepCanopy(x, y, z) : canopySilk(x, y, z);
      },
      MAT_MATTE
    );
    const inX = -Math.round(Math.cos(baseAng));
    const inZ = -Math.round(Math.sin(baseAng));
    weldLatestDrape(g, uSteps, vSteps, [inX, 0, inZ], deepCanopy, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 5. 商会燕尾服 (c9_sig_upper_syndicate_tailcoat)
 * 黑胡桃木配黄铜自由港豪商人台，深海蓝天鹅绒修身燕尾礼服（主色 pri），
 * 内搭织金马甲与金缎大枪驳领（副色 sec），马甲横垂弧形纯金怀表链，后摆剪裁笔挺双叉长燕尾（drape）。
 */
function buildUpperSyndicateTailcoat(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x233654, 0xcfa349);
  const g = grid(68, 120, 42, 0.0088);
  const cx = 34;
  const cz = 21;

  const darkWalnut = paint('timber', 0x3d2619);
  const polishedBrass = paint('metal', 0xdfb048);
  const veinsilver = paint('metal', 0xcfdbe8);
  const crispShirt = paint('plaster', 0xefeae0);
  const navyVelvet = paint('silk', priHex);
  const deepNavy = paint('silk', shadeColorHex(priHex, 0.72));
  const gildedSatin = paint('silk', secHex);

  sculptAtelierTorsoStand(g, cx, cz, darkWalnut, polishedBrass, 116);

  // 修身丝绒礼服上身躯干（y = 56..104），前腰短裁露出织金马甲与白衬衫领结
  for (let y = 56; y <= 104; y += 1) {
    const t = (y - 56) / 48;
    const rx = 10.6 + (t > 0.45 ? (t - 0.45) * 9.8 : (0.45 - t) * 1.0);
    const rz = 7.2 + (t > 0.5 ? (t - 0.5) * 2.2 : 0);
    g.ellipsoid(cx, y, cz, rx, 1.1, rz, navyVelvet);
  }
  // 正面 V 字白礼服衬衫、领结与织金马甲下摆尖角（z = cz + 6 .. cz + 8）
  for (let y = 55; y <= 103; y += 1) {
    const halfV = y >= 82 ? Math.round((y - 82) * 0.35) + 2 : 5;
    const col = y >= 90 ? crispShirt : gildedSatin;
    g.box(cx - halfV, y, cz + 6, cx + halfV, y, cz + 8, col);
  }
  g.box(cx - 3, 101, cz + 8, cx + 3, 103, cz + 9, gildedSatin);

  // 宽阔织金缎面枪驳领（peaked lapels）与双排黄铜礼扣
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 4, 103, cz + 8],
        [cx + s * 9, 92, cz + 8],
        [cx + s * 6, 72, cz + 8],
      ],
      gildedSatin,
      1.7
    );
    for (const by of [66, 74, 82]) {
      g.set(cx + s * 6, by, cz + 9, polishedBrass(cx, by, cz + 9), MAT_METAL);
    }
  }
  // 豪商纯金怀表弧链（横跨马甲腹部）与青纹银领针
  strand(
    g,
    [
      [cx - 5, 65, cz + 9],
      [cx - 2, 61, cz + 9],
      [cx + 1, 66, cz + 9],
      [cx + 5, 63, cz + 9],
    ],
    polishedBrass,
    0.9,
    MAT_METAL
  );
  g.set(cx, 96, cz + 9, veinsilver(cx, 96, cz + 9), MAT_METAL);

  // 笔挺礼服双袖与金袖扣
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 14, 101, cz],
        [cx + s * 18, 80, cz + 1],
        [cx + s * 18, 59, cz + 2],
      ],
      navyVelvet,
      3.6
    );
    lathe(g, cx + s * 18, cz + 2, [[57, 3.8], [60, 3.8]], crispShirt);
    g.set(cx + s * 21, 60, cz + 2, polishedBrass(cx, 60, cz), MAT_METAL);
  }

  // 后摆经典修长双叉绅士燕尾（左右两片笔挺狭长燕尾 drape，y = 16..58）
  for (const s of [-1, 1]) {
    const uSteps = 10;
    const vSteps = 38;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = iu / uSteps;
        const v = iv / vSteps;
        const width = 8.5 * (1 - v * 0.28);
        const px = clampInt(cx + s * (2.0 + u * width), 6, 62);
        const py = clampInt(57 - Math.round(v * 40), 15, 58);
        const pz = clampInt(cz - 6 - v * 4.8 + Math.sin(u * Math.PI) * 1.2, 5, 36);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 19 ? gildedSatin(x, y, z) : navyVelvet(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, 1], deepNavy, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 6. 浪纹百褶裙 (c9_sig_lower_wavecrest_pleated_skirt)
 * 灰港柚木配黄铜锚饰裙台，深海靛青细麻二十四道风琴百褶长裙（主色 pri），
 * 底摆翻卷双层海浪白纱滚边（副色 sec），高束航海皮扣腰封配黄铜船锚侧扣与飘带（drape）。
 */
function buildLowerWavecrestPleatedSkirt(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2a4f7c, 0xe6e4da);
  const g = grid(68, 104, 52, 0.0084);
  const cx = 34;
  const cz = 26;

  const teakWood = paint('timber', 0x614128);
  const agedBrass = paint('metal', 0xd6a642);
  const veinsilver = paint('metal', 0xc9d7e6);
  const indigoLinen = paint('silk', priHex);
  const deepIndigo = paint('silk', shadeColorHex(priHex, 0.70));
  const seafoamWhite = paint('silk', secHex);

  lathe(g, cx, cz, [[0, 13.0], [4, 11.5], [9, 4.5], [72, 2.4], [83, 9.5], [92, 10.2], [96, 2.4]], teakWood);

  // 高束双色航海腰封（y = 82..91）与正面黄铜船锚扣
  for (let y = 82; y <= 91; y += 1) {
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = Math.round(cx + Math.cos(rad) * 11.2);
      const pz = Math.round(cz + Math.sin(rad) * 9.0);
      const col = y === 86 || y === 87 ? seafoamWhite : indigoLinen;
      g.ellipsoid(px, y, pz, 1.3, 1.0, 1.3, col);
    }
  }
  g.box(cx - 3, 84, cz + 9, cx + 3, 89, cz + 11, agedBrass, MAT_METAL);
  g.box(cx, 83, cz + 11, cx, 90, cz + 12, veinsilver, MAT_METAL);

  // 十六道锐利实心内芯风琴百褶裙体（y = 17..83，消除内壁隐藏面）配底缘翻卷白海浪刺绣纹
  for (let y = 17; y <= 83; y += 1) {
    const v = (83 - y) / 66;
    const baseRx = 10.6 + Math.pow(v, 0.90) * 11.8;
    const baseRz = 8.6 + Math.pow(v, 0.90) * 9.8;
    const pleatAmp = 0.4 + v * 1.9;
    const irx = Math.ceil(baseRx + pleatAmp + 1);
    const irz = Math.ceil(baseRz + pleatAmp + 1);
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const pleat = Math.cos(ang * 16);
        const rx = baseRx + pleat * pleatAmp;
        const rz = baseRz + pleat * pleatAmp;
        if (Math.hypot(dx / rx, dz / rz) > 1.0) continue;
        const waveCrestY = 24 + Math.round(Math.sin(ang * 8) * 2.2);
        const isFoam = y <= 19 || Math.abs(y - waveCrestY) <= 1;
        const col = isFoam ? seafoamWhite : pleat < -0.2 ? deepIndigo : indigoLinen;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_MATTE);
      }
    }
  }

  // 前后风琴百褶垂面加固 drape（确保具备真实悬垂布料拓扑且 0 DRAPE_GAP）
  for (const dirZ of [-1, 1]) {
    const uSteps = 22;
    const vSteps = 36;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1;
        const v = iv / vSteps;
        const ang = (dirZ === 1 ? Math.PI / 2 : -Math.PI / 2) + u * 0.68;
        const pleat = Math.cos(ang * 16) * (0.4 + v * 1.8);
        const rx = 10.6 + Math.pow(v, 0.90) * 11.8 + pleat;
        const rz = 8.6 + Math.pow(v, 0.90) * 9.8 + pleat;
        const px = clampInt(cx + Math.cos(ang) * rx, 4, 63);
        const pz = clampInt(cz + Math.sin(ang) * rz, 4, 47);
        const py = clampInt(82 - Math.round(v * 64), 17, 83);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 19 || y === 24 ? seafoamWhite(x, y, z) : indigoLinen(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, -dirZ], deepIndigo, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 7. 金扣锻师袍 (c9_sig_upper_goldbuckle_forgemaster_robe)
 * 玄武岩青铜矮人宗师礼袍架，焦茶色厚绒交领长外袍（主色 pri）配火纹赭金几何滚边（副色 sec），
 * 胸前横扣三枚锻金齿轮方搭扣，宽幅青铜铆钉宗师腰带与两侧高开衩厚重锻师下摆（drape）。
 */
function buildUpperGoldbuckleForgemasterRobe(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x543828, 0xc47d34);
  const g = grid(70, 120, 44, 0.0090);
  const cx = 35;
  const cz = 22;

  const basalt = paint('ashlar', 0x30353d);
  const forgedGold = paint('metal', 0xe6b447);
  const warmBronze = paint('metal', 0xb87d3e);
  const umberWool = paint('silk', priHex);
  const darkUmber = paint('silk', shadeColorHex(priHex, 0.70));
  const ochreTrim = paint('silk', secHex);

  stampChamferPlinth(g, cx - 15, 0, cz - 13, cx + 15, 6, cz + 13, 4, basalt);
  lathe(g, cx, cz, [[6, 5.5], [14, 3.2], [108, 2.6], [115, 3.6], [118, 1.4]], warmBronze, MAT_METAL);

  // 宽肩敦实矮人宗师交领胸袍（y = 60..105）与护颈厚立领（y = 105..111）
  for (let y = 60; y <= 105; y += 1) {
    const t = (y - 60) / 45;
    const rx = 12.2 + t * 4.2;
    const rz = 8.0 + t * 1.6;
    g.ellipsoid(cx, y, cz, rx, 1.1, rz, y <= 65 ? warmBronze : umberWool, y <= 65 ? MAT_METAL : MAT_MATTE);
  }
  for (let deg = 15; deg <= 345; deg += 5) {
    if (deg > 65 && deg < 115) continue;
    const rad = (deg * Math.PI) / 180;
    for (let y = 105; y <= 110; y += 1) {
      g.ellipsoid(cx + Math.cos(rad) * 7.2, y, cz + Math.sin(rad) * 5.8, 1.4, 1.0, 1.4, ochreTrim);
    }
  }

  // 交领斜襟火纹滚边与胸前横扣三枚锻金齿轮方搭扣（y = 74, 84, 94）
  strand(g, [[cx - 6, 105, cz + 8], [cx + 7, 66, cz + 8]], ochreTrim, 1.8);
  for (const by of [73, 83, 93]) {
    g.box(cx - 5, by - 1, cz + 8, cx + 5, by + 2, cz + 10, forgedGold, MAT_METAL);
    g.box(cx - 2, by, cz + 10, cx + 2, by + 1, cz + 11, warmBronze, MAT_METAL);
  }
  // 青铜铆钉宽腰封正中巨型锻金方扣（y = 59..66）
  g.box(cx - 5, 59, cz + 8, cx + 5, 66, cz + 11, forgedGold, MAT_METAL);

  // 卷边宽大抡锤重袖（y = 64..103）
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 16, 101, cz],
        [cx + s * 21, 82, cz + 1],
        [cx + s * 21, 66, cz + 2],
      ],
      umberWool,
      4.4
    );
    lathe(g, cx + s * 21, cz + 2, [[64, 5.0], [70, 4.8]], ochreTrim);
  }

  // 前后两侧高开衩厚绒锻师长袍下摆（前后两幅厚重 drape，y = 16..61）
  for (const dirZ of [-1, 1]) {
    const uSteps = 26;
    const vSteps = 40;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1;
        const v = iv / vSteps;
        const halfW = 12.0 + v * 5.2;
        const px = clampInt(cx + u * halfW, 5, 64);
        const py = clampInt(60 - Math.round(v * 43), 15, 61);
        const curveZ = cz + dirZ * (7.8 + v * 3.8 - u * u * 3.0) + Math.cos(u * Math.PI * 3) * 1.1;
        return [px, py, clampInt(curveZ, 5, 39)];
      },
      (x, y, z) => {
        if (y <= 21 || Math.abs(x - cx) >= 14) return ochreTrim(x, y, z);
        return umberWool(x, y, z);
      },
      MAT_MATTE
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, -dirZ], darkUmber, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 8. 边塞毛猎装 (c9_sig_upper_frontier_fur_huntcoat)
 * 荒原落叶松配兽角游骑展架，鞣制赭黄鹿皮收腰长猎装（主色 pri），
 * 浓密深棕紫貂毛大翻领、貂毛护腕袖口与貂毛镶边骑射分叉下摆（副色 sec + drape），配铜铆猎带与骨角扣。
 */
function buildUpperFrontierFurHuntcoat(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x8f663e, 0x453226);
  const g = grid(70, 120, 44, 0.0090);
  const cx = 35;
  const cz = 22;

  const steppeLarch = paint('timber', 0x4a3423);
  const brass = paint('metal', 0xcca048);
  const carvedHorn = paint('plaster', 0xe6decb);
  const buckskin = paint('silk', priHex);
  const buckskinDark = paint('silk', shadeColorHex(priHex, 0.74));
  const sableFur = paint('fur', secHex);

  sculptAtelierTorsoStand(g, cx, cz, steppeLarch, brass, 116);

  // 收腰鹿皮猎装躯干（y = 58..104）与蓬松浓密紫貂毛青果大翻领（y = 92..111）
  for (let y = 58; y <= 104; y += 1) {
    const t = (y - 58) / 46;
    const rx = 11.2 + (t > 0.4 ? (t - 0.4) * 8.5 : (0.4 - t) * 1.4);
    const rz = 7.4 + (t > 0.5 ? (t - 0.5) * 2.0 : 0);
    g.ellipsoid(cx, y, cz, rx, 1.1, rz, buckskin);
  }
  // 蓬松紫貂毛防风大领圈与胸前交叠毛领
  for (let deg = -35; deg <= 215; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 8.4);
    const pz = Math.round(cz - Math.sin(rad) * 6.8);
    g.ellipsoid(px, 107, pz, 2.8, 3.6, 2.8, sableFur);
  }
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 8, 105, cz + 5], [cx + s * 4, 88, cz + 8], [cx, 78, cz + 8]], sableFur, 2.4);
  }

  // 骨角横扣与铜铆宽皮猎带（y = 58..64）+ 侧胯箭壶猎囊
  for (const by of [76, 85, 94]) {
    g.box(cx - 4, by, cz + 8, cx + 4, by + 1, cz + 9, carvedHorn);
  }
  for (let deg = 0; deg < 360; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 12.0);
    const pz = Math.round(cz + Math.sin(rad) * 8.2);
    g.box(px, 59, pz, px + 1, 63, pz + 1, steppeLarch);
    if (deg % 24 === 0) g.set(px, 61, pz + (pz >= cz ? 1 : -1), brass(px, 61, pz), MAT_METAL);
  }
  g.box(cx + 12, 50, cz - 2, cx + 16, 60, cz + 5, steppeLarch);

  // 猎装长袖与浓密貂毛翻袖口
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 15, 101, cz],
        [cx + s * 19, 81, cz + 1],
        [cx + s * 20, 62, cz + 2],
      ],
      buckskin,
      3.8
    );
    lathe(g, cx + s * 20, cz + 2, [[59, 4.8], [66, 4.6]], sableFur);
  }

  // 镶深棕貂毛厚边的骑射分叉下摆（前后四片 drape，y = 18..60）
  for (const dirZ of [-1, 1]) {
    const uSteps = 26;
    const vSteps = 38;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1;
        const v = iv / vSteps;
        const halfW = 11.5 + v * 6.5;
        const px = clampInt(cx + u * halfW, 5, 64);
        const py = clampInt(59 - Math.round(v * 40), 17, 60);
        const pz = clampInt(cz + dirZ * (7.6 + v * 4.6 - u * u * 3.2), 5, 39);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 24 || Math.abs(x - cx) <= 2 ? sableFur(x, y, z) : buckskin(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, -dirZ], buckskinDark, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

/* ==========================================================================
 * 三、传世冠冕与礼帽（4 顶，配精雕礼仪头胸座确保 Y >= 48 且单连通 0 DISCONNECTED）
 * ========================================================================== */

/**
 * 9. 白桦银叶冠 (c9_sig_crown_whitebirch_silverleaf)
 * vs = 0.0056m：苔石浅白蜡木精灵礼仪头胸托，青纹银细枝交织白桦银叶镂空头冠（主色 pri），
 * 额心耸立五枚白桦银叶尖峰并嵌澄净翠绿林珀（MAT_GLOW），冠后垂落双条春柳绿丝绦（副色 sec，drape）。
 */
function buildCrownWhitebirchSilverleaf(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xcfd9d2, 0x6ba883);
  const g = grid(52, 74, 52, 0.0056);
  const cx = 26;
  const cz = 26;

  const mossStone = paint('ashlar', 0x455849);
  const paleAsh = paint('timber', 0x8f7e6a);
  const veinsilver = paint('metal', 0xd8e4ee);
  const silverLeaf = paint('silk', priHex);
  const willowRibbon = paint('silk', secHex);

  sculptMillineryHeadBust(g, cx, cz, mossStone, paleAsh, veinsilver);

  // 交织双股白桦银枝冠圈（环绕头模 y = 47..53，半径 rx = 9.0, rz = 10.2）
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const waveA = Math.sin(rad * 6) * 1.4;
    const waveB = -Math.sin(rad * 6) * 1.4;
    for (const wy of [waveA, waveB]) {
      const px = Math.round(cx + Math.cos(rad) * 9.0);
      const pz = Math.round(cz + Math.sin(rad) * 10.2);
      const py = Math.round(50 + wy);
      g.ellipsoid(px, py, pz, 1.2, 1.1, 1.2, silverLeaf);
    }
    // 冠侧斜生白桦银叶片
    if (deg % 30 === 0) {
      const lx = Math.round(cx + Math.cos(rad) * 9.6);
      const lz = Math.round(cz + Math.sin(rad) * 10.8);
      g.box(lx - 1, 51, lz - 1, lx + 1, 55, lz + 1, silverLeaf);
    }
  }

  // 额前五峰白桦银叶冠冕（z = cz + 10）与中央澄净翠绿林珀露珠宝石
  for (const [dx, peakH] of [[-7, 58], [-4, 62], [0, 68], [4, 62], [7, 58]]) {
    strand(
      g,
      [
        [cx + dx, 50, cz + 10],
        [cx + dx, Math.floor((50 + peakH) / 2), cz + 11],
        [cx + dx, peakH, cz + 10],
      ],
      dx === 0 ? veinsilver : silverLeaf,
      1.3,
      dx === 0 ? MAT_METAL : MAT_MATTE
    );
  }
  g.ellipsoid(cx, 55, cz + 12, 2.2, 2.8, 1.5, 0x52f29c, MAT_GLOW);

  // 冠后垂落两条春柳浅绿丝绦（drape + weldLatestDrape，y = 12..49, z = cz - 11 .. cz - 14）
  for (const s of [-1, 1]) {
    drape(
      g,
      4,
      34,
      (iu, iv) => {
        const v = iv / 34;
        const px = clampInt(cx + s * (3 + v * 3) - 2 + iu, 6, 46);
        const py = clampInt(49 - iv, 12, 50);
        const pz = clampInt(cz - 10 - Math.sin(v * Math.PI * 1.5) * 2.4, 4, 46);
        return [px, py, pz];
      },
      willowRibbon,
      MAT_MATTE
    );
    weldLatestDrape(g, 4, 34, [0, 0, 1], willowRibbon, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 10. 圣冠金礼帽 (c9_sig_hat_dawncrest_gilded_shako)
 * vs = 0.0062m：桃花心木鎏金仪仗头胸座，深红硬挺毛毡高筒平顶军礼帽（主色 pri），
 * 乌木漆皮前帽舌、盘绕双股金绳与晨星日轮金徽，帽侧斜插高耸摇曳天鹅白长翎羽（副色 sec）。
 */
function buildHatDawncrestGildedShako(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x85222c, 0xe8e4d8);
  const g = grid(56, 94, 56, 0.0062);
  const cx = 28;
  const cz = 27;

  const mahogany = paint('timber', 0x4a251b);
  const bustWood = paint('timber', 0x7d5a42);
  const paradeGold = paint('metal', 0xe5b548);
  const lacquerVisor = paint('glaze', 0x1e2026);
  const cardinalFelt = paint('silk', priHex);
  const swanPlume = paint('feather', secHex);

  sculptMillineryHeadBust(g, cx, cz, mahogany, bustWood, paradeGold);

  // 高筒微外扩硬挺毛毡军礼帽筒身（y = 47..71，顶面微宽于帽口，经典仪仗 Shako 廓形）
  for (let y = 47; y <= 71; y += 1) {
    const t = (y - 47) / 24;
    const rx = 9.0 + t * 1.8;
    const rz = 10.0 + t * 1.8;
    const rInner = y >= 69 ? 0 : rx - 2.4;
    const ir = Math.ceil(rz + 2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0 || (rInner > 0 && d < rInner / rx)) continue;
        const isGoldBand = y <= 48 || y >= 70;
        g.set(
          cx + dx,
          y,
          cz + dz,
          isGoldBand ? paradeGold(cx + dx, y, cz + dz) : cardinalFelt(cx + dx, y, cz + dz),
          isGoldBand ? MAT_METAL : MAT_MATTE
        );
      }
    }
  }

  // 乌木黑亮前遮阳硬帽舌（y = 45..48, z = cz + 9 .. cz + 16）
  for (let dz = 9; dz <= 16; dz += 1) {
    const halfW = Math.round(9.2 * Math.sqrt(Math.max(0.15, 1 - Math.pow((dz - 9) / 8, 2))));
    const py = 47 - Math.floor((dz - 9) / 3);
    g.box(cx - halfW, py, cz + dz, cx + halfW, py + 1, cz + dz, lacquerVisor);
  }

  // 正面晨星八芒金徽与帽墙双股垂弧鎏金绶绳
  g.ellipsoid(cx, 60, cz + 12, 3.6, 4.2, 1.5, paradeGold, MAT_METAL);
  strand(
    g,
    [
      [cx - 10, 66, cz + 3],
      [cx - 6, 54, cz + 11],
      [cx, 52, cz + 12],
      [cx + 6, 54, cz + 11],
      [cx + 10, 66, cz + 3],
    ],
    paradeGold,
    1.1,
    MAT_METAL
  );

  // 右侧黄铜翎管与高耸微弯天鹅白仪仗长翎羽（y = 58..90，副色 sec）
  g.box(cx + 10, 56, cz - 1, cx + 12, 63, cz + 2, paradeGold, MAT_METAL);
  for (let s = 0; s <= 28; s += 1) {
    const t = s / 28;
    const px = cx + 11 + Math.round(Math.sin(t * Math.PI * 0.85) * 4.5);
    const py = 62 + s;
    const pz = cz - Math.round(t * t * 6.5);
    const radX = 1.2 + Math.sin(t * Math.PI) * 2.2;
    const radZ = 1.4 + Math.sin(t * Math.PI) * 2.8;
    g.ellipsoid(px, py, pz, radX, 1.2, radZ, swanPlume);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 11. 铜砧护目冠 (c9_sig_face_copperanvil_visor_crest)
 * vs = 0.0056m：黑板岩胡桃木钟表宗师头胸托，铆接熟铜额箍主带（主色 pri），
 * 正面嵌双枚黄铜镜筒茶晶发光精密护目透镜与右上翻折副倍镜，脑后垂落双条耐热暗红编织尾带（副色 sec，drape）。
 */
function buildFaceCopperanvilVisorCrest(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x8c5630, 0x99332b);
  const g = grid(52, 66, 54, 0.0056);
  const cx = 26;
  const cz = 26;

  const darkSlate = paint('ashlar', 0x2c323b);
  const walnutBust = paint('timber', 0x614430);
  const agedBrass = paint('metal', 0xdca846);
  const darkIron = paint('metal', 0x3b424d);
  const copperBand = paint('silk', priHex);
  const crimsonTie = paint('silk', secHex);

  sculptMillineryHeadBust(g, cx, cz, darkSlate, walnutBust, agedBrass);

  // 铆接熟铜宽额箍与头顶加固拱梁（y = 43..50 + 拱顶 y = 55）
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 8.8);
    const pz = Math.round(cz + Math.sin(rad) * 10.0);
    g.box(px, 44, pz, px + 1, 49, pz + 1, copperBand);
    if (deg % 36 === 0) {
      g.set(px, 47, pz, agedBrass(px, 47, pz), MAT_METAL);
    }
  }
  // 横跨头顶的铜匠稳定头梁与齿轮太阳穴铰链
  for (let s = -9; s <= 9; s += 1) {
    const py = 55 - Math.round((s * s) / 14);
    g.box(cx + s, py, cz - 1, cx + s, py + 1, cz + 1, copperBand);
  }
  for (const s of [-1, 1]) {
    g.box(cx + s * 9 - 1, 44, cz - 1, cx + s * 9 + 1, 50, cz + 3, agedBrass, MAT_METAL);
  }

  // 正面双筒黄铜对焦护目镜圈 + 琥珀茶晶透光镜片（中心 x = cx - 4 & cx + 4, y = 46, z = cz + 10..13）
  g.box(cx - 2, 46, cz + 10, cx + 2, 48, cz + 12, darkIron, MAT_METAL);
  for (const s of [-1, 1]) {
    const lx = cx + s * 4;
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const r = Math.hypot(dx, dy);
        if (r > 3.4) continue;
        const isRim = r >= 2.2;
        g.box(
          lx + dx,
          46 + dy,
          cz + 10,
          lx + dx,
          46 + dy,
          cz + (isRim ? 13 : 12),
          isRim ? agedBrass : 0xffbe4f,
          isRim ? MAT_METAL : MAT_GLOW
        );
      }
    }
  }
  // 右额上方可翻折第三枚精密微雕放大副镜（x = cx + 5, y = 52, z = cz + 10..12）
  g.box(cx + 4, 49, cz + 10, cx + 6, 54, cz + 12, agedBrass, MAT_METAL);
  g.ellipsoid(cx + 5, 53, cz + 12, 2.0, 2.0, 1.2, 0x62f2e0, MAT_GLOW);

  // 脑后打结并飘垂的两条耐热暗红编织尾绳（drape + weldLatestDrape，y = 14..45）
  g.box(cx - 3, 44, cz - 12, cx + 3, 48, cz - 10, crimsonTie);
  for (const s of [-1, 1]) {
    drape(
      g,
      3,
      28,
      (iu, iv) => {
        const v = iv / 28;
        const px = clampInt(cx + s * (2 + v * 4) - 1 + iu, 6, 46);
        const py = clampInt(44 - iv, 14, 45);
        const pz = clampInt(cz - 11 - Math.sin(v * Math.PI) * 2.2, 4, 46);
        return [px, py, pz];
      },
      crimsonTie,
      MAT_MATTE
    );
    weldLatestDrape(g, 3, 28, [0, 0, 1], crimsonTie, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 12. 霜关角皮冠 (c9_sig_hat_frostgate_antler_cap)
 * vs = 0.0062m：黑松锻铁北关守将头胸托，厚实炭灰狐毛护耳御寒冬冠（主色 pri），
 * 两侧对称耸立符纹浅雕岩羊/幼鹿弯角，长垂护耳下缀绯红绒线编结流苏（副色 sec，drape）。
 */
function buildHatFrostgateAntlerCap(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x454b54, 0xa83232);
  const g = grid(62, 86, 54, 0.0062);
  const cx = 31;
  const cz = 27;

  const darkPine = paint('timber', 0x3b281c);
  const pineBust = paint('timber', 0x694b35);
  const frostIron = paint('metal', 0x4f5b6b);
  const brass = paint('metal', 0xd6a444);
  const carvedHorn = paint('plaster', 0xe6dfd0);
  const hornGroove = paint('timber', 0xa8987e);
  const foxPelt = paint('fur', priHex);
  const crimsonTassel = paint('silk', secHex);

  sculptMillineryHeadBust(g, cx, cz, darkPine, pineBust, frostIron);

  // 厚狐皮圆穹冬冠顶（y = 45..64）与加厚翻毛护额前檐（y = 46..54, z = cz + 8 .. cz + 12）
  for (let y = 45; y <= 64; y += 1) {
    const t = (y - 45) / 19;
    const scale = Math.cos(t * Math.PI * 0.46);
    g.ellipsoid(cx, y, cz, 10.6 * scale + 1.2, 1.3, 11.4 * scale + 1.2, foxPelt);
  }
  for (let deg = 35; deg <= 145; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(cx + Math.cos(rad) * 9.8, 49, cz + Math.sin(rad) * 11.2, 2.4, 3.4, 2.4, foxPelt);
  }
  // 额心铁荆黄铜守将盾徽
  g.box(cx - 2, 50, cz + 12, cx + 2, 55, cz + 14, brass, MAT_METAL);

  // 左右长垂厚狐毛护耳（y = 30..47）与下端绯红编绒长流苏（drape，y = 14..32）
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 10, 47, cz + 1],
        [cx + s * 11, 38, cz + 2],
        [cx + s * 10, 30, cz + 3],
      ],
      foxPelt,
      2.6
    );
    drape(
      g,
      3,
      16,
      (iu, iv) => [
        clampInt(cx + s * 10 - 1 + iu, 4, 57),
        clampInt(30 - iv, 13, 31),
        clampInt(cz + 2 + Math.sin((iv / 16) * Math.PI) * 1.3, 6, 48),
      ],
      crimsonTassel,
      MAT_MATTE
    );
    weldLatestDrape(g, 3, 16, [-s, 0, 0], crimsonTassel, MAT_MATTE);
  }

  // 冠侧黄铜角座与对称高扬分叉雕纹兽角（x = cx ± 11..24, y = 50..80）
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * 10, 52, cz, 2.5, 2.5, 2.5, brass, MAT_METAL);
    // 主弯角干
    for (let step = 0; step <= 26; step += 1) {
      const t = step / 26;
      const hx = cx + s * (10 + Math.sin(t * Math.PI * 0.72) * 12.5);
      const hy = 52 + Math.round(Math.pow(t, 0.85) * 27);
      const hz = cz - Math.round(Math.sin(t * Math.PI) * 3.5);
      const rad = 2.5 * (1 - t * 0.62);
      g.ellipsoid(hx, hy, hz, rad, rad, rad, step % 4 === 0 ? hornGroove : carvedHorn);
    }
    // 前向幼鹿分叉副角尖
    strand(
      g,
      [
        [cx + s * 18, 63, cz - 2],
        [cx + s * 20, 71, cz + 4],
        [cx + s * 18, 76, cz + 7],
      ],
      carvedHorn,
      1.3
    );
  }

  return finalizeExhibit(id, g, ctx);
}

/* ==========================================================================
 * 四、传世围巾披肩与荣耀腰绶（4 件，vs = 0.0068m - 0.0074m）
 * ========================================================================== */

/**
 * 13. 星辉长围巾 (c9_sig_scarf_starlight_longwrap)
 * vs = 0.0072m：嵌银白桦司辰颈肩立架，夜蓝细山羊绒双圈厚绕围脖（主色 pri，点缀银白星图亮丝 sec），
 * 一长一短两幅加长羊绒巾尾分别从左胸前与右肩后潇洒垂落（双面 drape），尾端织银丝流苏并坠星形金坠。
 */
function buildScarfStarlightLongwrap(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x26385e, 0xd8dfe8);
  const g = grid(60, 102, 44, 0.0072);
  const cx = 30;
  const cz = 22;

  const whiteBirch = paint('plaster', 0xdcd7cc);
  const starSilver = paint('metal', 0xd4e0ee);
  const starGold = paint('metal', 0xe5b84b);
  const nightCashmere = paint('silk', priHex);
  const deepCashmere = paint('silk', shadeColorHex(priHex, 0.72));
  const silverFringe = paint('silk', secHex);

  sculptAtelierTorsoStand(g, cx, cz, whiteBirch, starSilver, 96);
  // 简约肩颈横托（y = 74..79）
  for (let dx = -13; dx <= 13; dx += 1) {
    g.ellipsoid(cx + dx, 77 - Math.round((dx * dx) / 70), cz, 2.2, 2.4, 3.2, whiteBirch);
  }

  // 双圈蓬松环绕山羊绒大围脖（y = 75..90）
  for (const [baseY, rx, rz] of [[78, 10.5, 8.8], [84, 9.2, 7.8]]) {
    for (let deg = 0; deg < 360; deg += 4) {
      const rad = (deg * Math.PI) / 180;
      const px = Math.round(cx + Math.cos(rad) * rx);
      const pz = Math.round(cz + Math.sin(rad) * rz);
      const py = baseY + Math.round(Math.sin(rad * 2) * 1.4);
      const isFleck = (deg + baseY * 7) % 28 === 0;
      g.ellipsoid(px, py, pz, 2.4, 2.5, 2.4, isFleck ? silverFringe : nightCashmere);
    }
  }

  // 左前胸垂落星图长巾主尾（y = 14..78, z = cz + 6 .. cz + 10）与右后背飘垂副尾（y = 20..78, z = cz - 7 .. cz - 11）
  const tails = [
    { sideX: -5, dirZ: 1, yBot: 15, vSteps: 56 },
    { sideX: 6, dirZ: -1, yBot: 21, vSteps: 50 },
  ];
  for (const tail of tails) {
    const uSteps = 10;
    drape(
      g,
      uSteps,
      tail.vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1;
        const v = iv / tail.vSteps;
        const sway = Math.sin(v * Math.PI * 1.3) * 2.4 * tail.dirZ;
        const px = clampInt(cx + tail.sideX + u * (4.5 + v * 1.8) + sway * 0.4, 6, 54);
        const py = clampInt(77 - Math.round(v * (77 - tail.yBot)), 13, 78);
        const pz = clampInt(cz + tail.dirZ * (7.2 + Math.sin(v * Math.PI) * 2.5) + Math.cos(u * Math.PI) * 1.1, 5, 39);
        return [px, py, pz];
      },
      (x, y, z) => {
        if (y <= tail.yBot + 5) return silverFringe(x, y, z);
        if ((x * 7 + y * 11 + z * 5) % 29 === 0) return silverFringe(x, y, z);
        return nightCashmere(x, y, z);
      },
      MAT_MATTE
    );
    weldLatestDrape(g, uSteps, tail.vSteps, [0, 0, -tail.dirZ], deepCashmere, MAT_MATTE);

    // 巾尾坠小巧四角星形金坠
    const tipX = cx + tail.sideX;
    const tipZ = cz + tail.dirZ * 7;
    g.box(tipX - 1, tail.yBot - 2, tipZ, tipX + 1, tail.yBot, tipZ + 1, starGold, MAT_METAL);
  }

  return finalizeExhibit(id, g, ctx);
}

/**
 * 14. 月露绒披肩 (c9_sig_shawl_moondew_velvet)
 * vs = 0.0074m：樟木青瓷沙龙肩台，淡紫灰天鹅绒对称垂角贵妇晚礼披肩（主色 pri），
 * 下缘全圈编缀月雾珍珠白丝穗滚边（副色 sec），领前扣圆润发光月露白珠银盘扣胸针。
 */
function buildShawlMoondewVelvet(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x625675, 0xdfd8e6);
  const g = grid(68, 96, 46, 0.0074);
  const cx = 34;
  const cz = 23;

  const camphorWood = paint('timber', 0x573c28);
  const veinsilver = paint('metal', 0xd6e2ee);
  const celadon = paint('glaze', 0x8cc2ad);
  const lilacVelvet = paint('silk', priHex);
  const deepVelvet = paint('silk', shadeColorHex(priHex, 0.72));
  const pearlTassel = paint('silk', secHex);

  sculptAtelierTorsoStand(g, cx, cz, camphorWood, veinsilver, 90);
  lathe(g, cx, cz, [[42, 3.8], [46, 3.8]], celadon);

  // 圆润包肩天鹅绒肩托（y = 72..80）
  for (let dx = -19; dx <= 19; dx += 1) {
    const drop = Math.round((dx * dx) / 65);
    g.ellipsoid(cx + dx, 79 - drop, cz, 2.6, 2.6, 5.2, lilacVelvet);
  }

  // 背部弧形大垂角天鹅绒披肩（y = 22..79）+ 正面左右对称交叠垂角前襟（drape）
  const uBack = 38;
  const vBack = 52;
  drape(
    g,
    uBack,
    vBack,
    (iu, iv) => {
      const u = (iu / uBack) * 2 - 1;
      const v = iv / vBack;
      const halfW = 19.5 * (1 - Math.pow(v, 1.25) * 0.72) + 3.0;
      const pointDrop = Math.round((1 - u * u) * 14);
      const py = clampInt(78 - Math.round(v * (42 + pointDrop)), 18, 79);
      const px = clampInt(cx + u * halfW, 5, 63);
      const pz = clampInt(cz - 5 - v * 5.2 + Math.cos(u * Math.PI * 4) * 1.3, 5, 41);
      return [px, py, pz];
    },
    (x, y, z) => {
      const uApprox = Math.abs((x - cx) / 21);
      const hemLine = 24 + Math.round(uApprox * uApprox * 16);
      return y <= hemLine ? pearlTassel(x, y, z) : lilacVelvet(x, y, z);
    },
    MAT_MATTE
  );
  weldLatestDrape(g, uBack, vBack, [0, 0, 1], deepVelvet, MAT_MATTE);

  // 正面双肩垂落对称菱角前披襟（y = 30..79）
  for (const s of [-1, 1]) {
    const uFront = 14;
    const vFront = 42;
    drape(
      g,
      uFront,
      vFront,
      (iu, iv) => {
        const u = iu / uFront; // 0 (center chest) .. 1 (outer arm)
        const v = iv / vFront;
        const px = clampInt(cx + s * (1 + u * (18 - v * 7)), 5, 63);
        const tipDrop = Math.round((1 - Math.abs(u - 0.35)) * 10);
        const py = clampInt(78 - Math.round(v * (38 + tipDrop)), 24, 79);
        const pz = clampInt(cz + 4 + (1 - u) * 3.5 + Math.sin(v * Math.PI) * 1.8, 6, 41);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 35 ? pearlTassel(x, y, z) : lilacVelvet(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrape(g, uFront, vFront, [0, 0, -1], deepVelvet, MAT_MATTE);
  }

  // 领前银丝如意盘扣与圆润月露发光白珍珠胸针
  g.box(cx - 4, 72, cz + 7, cx + 4, 75, cz + 9, veinsilver, MAT_METAL);
  g.ellipsoid(cx, 73, cz + 9, 2.2, 2.2, 1.6, 0xf6f4ff, MAT_GLOW);

  return finalizeExhibit(id, g, ctx);
}

/**
 * 15. 罗盘腰挂带 (c9_sig_waist_compass_utility_sash)
 * vs = 0.0068m：柚木黄铜海图师腰台，压花胡桃厚牛皮斜挎腰封（主色 pri）叠衬青碧航海织带（副色 sec），
 * 右胯悬挂开盖黄铜方位星盘罗盘（带发光青晶指针），左胯斜挂皮盖海图卷筒，垂落双幅航海长彩绶（drape）。
 */
function buildWaistCompassUtilitySash(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x69452c, 0x2f757a);
  const g = grid(62, 92, 42, 0.0068);
  const cx = 31;
  const cz = 21;

  const teakStand = paint('timber', 0x4d3320);
  const chartParchment = paint('plaster', 0xe8dfc8);
  const agedBrass = paint('metal', 0xdca844);
  const veinsilver = paint('metal', 0xcfdbe8);
  const walnutLeather = paint('silk', priHex);
  const tealRibbon = paint('silk', secHex);
  const deepTeal = paint('silk', shadeColorHex(secHex, 0.72));

  sculptAtelierTorsoStand(g, cx, cz, teakStand, agedBrass, 86);
  // 腰胯支撑木模（y = 63..76）
  for (let y = 63; y <= 76; y += 1) {
    g.ellipsoid(cx, y, cz, 12.6, 1.0, 8.2, teakStand);
  }

  // 双层航海织带腰封（sec）与斜压胡桃厚牛皮主带（pri）+ 正面八芒方位金扣
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 13.6);
    const pz = Math.round(cz + Math.sin(rad) * 9.2);
    for (let y = 65; y <= 75; y += 1) {
      const isLeather = Math.abs(y - (70 + Math.round(Math.cos(rad) * 2))) <= 2;
      g.box(px, y, pz, px + 1, y, pz + 1, isLeather ? walnutLeather : tealRibbon);
    }
  }
  g.ellipsoid(cx, 70, cz + 10, 3.2, 3.2, 1.6, agedBrass, MAT_METAL);

  // 右胯（x = cx + 15）悬挂精雕黄铜方位星盘罗盘（带青晶发光磁针）
  g.box(cx + 13, 63, cz - 1, cx + 15, 68, cz + 2, walnutLeather);
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const r = Math.hypot(dy, dz);
      if (r > 5.2) continue;
      const isRim = r >= 3.6;
      g.box(
        cx + 15,
        58 + dy,
        cz + dz,
        cx + 17,
        58 + dy,
        cz + dz,
        isRim ? agedBrass : r <= 1.5 ? 0x5ef2e2 : veinsilver,
        isRim || r > 1.5 ? MAT_METAL : MAT_GLOW
      );
    }
  }

  // 左胯（x = cx - 15）斜挂黄铜箍海图羊皮卷筒
  strand(
    g,
    [
      [cx - 14, 65, cz - 4],
      [cx - 16, 58, cz],
      [cx - 15, 51, cz + 5],
    ],
    walnutLeather,
    2.6
  );
  g.ellipsoid(cx - 15, 51, cz + 5, 2.8, 2.0, 2.8, agedBrass, MAT_METAL);
  g.ellipsoid(cx - 14, 65, cz - 4, 2.4, 1.8, 2.4, chartParchment);

  // 两侧飘垂长幅双色航海领航彩绶（drape + weldLatestDrape，y = 14..66）
  for (const [s, colMain, colEdge] of [[-1, tealRibbon, walnutLeather], [1, walnutLeather, tealRibbon]]) {
    const uSteps = 7;
    const vSteps = 48;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1;
        const v = iv / vSteps;
        const px = clampInt(cx + s * (7 + v * 5) + u * 3.2, 5, 57);
        const py = clampInt(65 - Math.round(v * 50), 13, 66);
        const pz = clampInt(cz + 7 + Math.sin(v * Math.PI * 1.4) * 2.4, 5, 37);
        return [px, py, pz];
      },
      (x, y, z) => (y <= 19 || iuFlag(x, cx) ? colEdge(x, y, z) : colMain(x, y, z)),
      MAT_MATTE
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, -1], deepTeal, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

function iuFlag(x, cx) {
  return Math.abs(x - cx) % 6 === 0;
}

/**
 * 16. 勋章礼绶带 (c9_sig_waist_medal_honor_sash)
 * vs = 0.0068m：白橡大理石骑士团礼绶座，朱红与灿金双色斜纹锦缎宽腰封（主色 pri + 副色 sec），
 * 正侧别有三枚立体珐琅功勋章（青金十字星章、翠玉桂冠章、晨星金盾章），侧结花团并垂一对长幅金穗礼绶（drape）。
 */
function buildWaistMedalHonorSash(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xa1282c, 0xdfb144);
  const g = grid(62, 92, 42, 0.0068);
  const cx = 31;
  const cz = 21;

  const marbleBase = paint('plaster', 0xdcd8ce);
  const whiteOak = paint('timber', 0x785b3f);
  const championGold = paint('metal', 0xebb944);
  const veinsilver = paint('metal', 0xd8e4f0);
  const vermilionSilk = paint('silk', priHex);
  const deepVermilion = paint('silk', shadeColorHex(priHex, 0.72));
  const goldBrocade = paint('silk', secHex);

  stampChamferPlinth(g, cx - 14, 0, cz - 12, cx + 14, 5, cz + 12, 3, marbleBase);
  lathe(g, cx, cz, [[5, 6.0], [12, 3.0], [63, 2.4], [83, 2.2], [87, 3.4], [89, 1.2]], whiteOak);
  for (let y = 64; y <= 77; y += 1) {
    g.ellipsoid(cx, y, cz, 12.8, 1.0, 8.2, whiteOak);
  }

  // 朱红与灿金斜纹锦缎宽礼仪腰封（y = 64..77）
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 13.8);
    const pz = Math.round(cz + Math.sin(rad) * 9.3);
    for (let y = 64; y <= 77; y += 1) {
      const stripe = ((Math.floor(deg / 12) + y) % 5) === 0 || y === 64 || y === 77;
      g.box(px, y, pz, px + 1, y, pz + 1, stripe ? goldBrocade : vermilionSilk);
    }
  }

  // 正前偏左并列三枚立体珐琅功勋奖章（青金石星十字章、翠玉荣光章、银星金盾章）
  const medals = [
    { mx: cx - 5, my: 71, gemHex: 0x3b82f6 },
    { mx: cx, my: 72, gemHex: 0x34d399 },
    { mx: cx + 5, my: 71, gemHex: 0xfbbf24 },
  ];
  for (const m of medals) {
    g.box(m.mx - 1, m.my + 2, cz + 10, m.mx + 1, m.my + 4, cz + 11, goldBrocade);
    g.ellipsoid(m.mx, m.my - 1, cz + 11, 2.2, 2.4, 1.3, m.mx === cx ? championGold : veinsilver, MAT_METAL);
    g.set(m.mx, m.my - 1, cz + 12, m.gemHex, MAT_GLOW);
  }

  // 右胯礼仪绶带大花结（rosette knot）与成对垂地金穗荣耀长礼绶（drape + weldLatestDrape，y = 13..65）
  g.ellipsoid(cx + 12, 66, cz + 7, 3.8, 3.8, 2.8, goldBrocade);
  g.ellipsoid(cx + 12, 66, cz + 9, 2.0, 2.0, 1.5, championGold, MAT_METAL);

  for (const [idx, offX] of [[0, 6], [1, 13]]) {
    const uSteps = 8;
    const vSteps = 50;
    drape(
      g,
      uSteps,
      vSteps,
      (iu, iv) => {
        const u = (iu / uSteps) * 2 - 1;
        const v = iv / vSteps;
        const px = clampInt(cx + offX + (idx === 0 ? -v * 3 : v * 4) + u * (3.6 + v * 1.4), 5, 57);
        const py = clampInt(65 - Math.round(v * (idx === 0 ? 48 : 52)), 12, 66);
        const pz = clampInt(cz + (idx === 0 ? 8 : 5) + Math.sin(v * Math.PI) * 2.2, 5, 38);
        return [px, py, pz];
      },
      (x, y, z) => {
        if (y <= (idx === 0 ? 21 : 17)) return goldBrocade(x, y, z);
        return idx === 0 ? vermilionSilk(x, y, z) : ((x + y) % 5 === 0 ? vermilionSilk(x, y, z) : goldBrocade(x, y, z));
      },
      MAT_MATTE
    );
    weldLatestDrape(g, uSteps, vSteps, [0, 0, -1], deepVermilion, MAT_MATTE);
  }

  return finalizeExhibit(id, g, ctx);
}

/* ==========================================================================
 * 五、Part 2 后 16 件传世华服冠饰 V3 注册表与无损升级入口
 * ========================================================================== */

export const PART2_MASTERCRAFT_SPECS = Object.freeze({
  // 2 件传世披风
  c9_sig_cloak_copperanvil_scales: {
    build: buildCloakCopperanvilScales,
    vs: 0.0096,
    span: [59, 126, 28],
  },
  c9_sig_cloak_deepcrystal_explorer: {
    build: buildCloakDeepcrystalExplorer,
    vs: 0.0096,
    span: [55, 133, 26],
  },

  // 6 件宫廷与行会传世礼服裙装
  c9_sig_upper_dawncrest_regalia: {
    build: buildUpperDawncrestRegalia,
    vs: 0.0088,
    span: [47, 121, 26],
  },
  c9_sig_lower_forestweave_shimmer_skirt: {
    build: buildLowerForestweaveShimmerSkirt,
    vs: 0.0084,
    span: [41, 99, 33],
  },
  c9_sig_upper_syndicate_tailcoat: {
    build: buildUpperSyndicateTailcoat,
    vs: 0.0088,
    span: [43, 119, 25],
  },
  c9_sig_lower_wavecrest_pleated_skirt: {
    build: buildLowerWavecrestPleatedSkirt,
    vs: 0.0084,
    span: [49, 97, 43],
  },
  c9_sig_upper_goldbuckle_forgemaster_robe: {
    build: buildUpperGoldbuckleForgemasterRobe,
    vs: 0.0090,
    span: [53, 119, 27],
  },
  c9_sig_upper_frontier_fur_huntcoat: {
    build: buildUpperFrontierFurHuntcoat,
    vs: 0.0090,
    span: [49, 119, 25],
  },

  // 4 顶传世冠冕与礼帽
  c9_sig_crown_whitebirch_silverleaf: {
    build: buildCrownWhitebirchSilverleaf,
    vs: 0.0056,
    span: [27, 70, 26],
  },
  c9_sig_hat_dawncrest_gilded_shako: {
    build: buildHatDawncrestGildedShako,
    vs: 0.0062,
    span: [32, 92, 29],
  },
  c9_sig_face_copperanvil_visor_crest: {
    build: buildFaceCopperanvilVisorCrest,
    vs: 0.0056,
    span: [27, 57, 27],
  },
  c9_sig_hat_frostgate_antler_cap: {
    build: buildHatFrostgateAntlerCap,
    vs: 0.0062,
    span: [47, 80, 27],
  },

  // 4 件传世围巾披肩与荣耀腰绶
  c9_sig_scarf_starlight_longwrap: {
    build: buildScarfStarlightLongwrap,
    vs: 0.0072,
    span: [31, 99, 25],
  },
  c9_sig_shawl_moondew_velvet: {
    build: buildShawlMoondewVelvet,
    vs: 0.0074,
    span: [46, 93, 25],
  },
  c9_sig_waist_compass_utility_sash: {
    build: buildWaistCompassUtilitySash,
    vs: 0.0068,
    span: [36, 89, 25],
  },
  c9_sig_waist_medal_honor_sash: {
    build: buildWaistMedalHonorSash,
    vs: 0.0068,
    span: [37, 90, 25],
  },
});

export function upgradeSignaturePart2Entry(entry) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const cfg = PART2_MASTERCRAFT_SPECS[entry.id];
  if (!cfg) return entry;
  return upgrade(entry, cfg.build, cfg.vs, cfg.span);
}
