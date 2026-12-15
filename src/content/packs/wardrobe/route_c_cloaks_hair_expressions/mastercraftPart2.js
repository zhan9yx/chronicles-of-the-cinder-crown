/**
 * @file src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js
 * 旅人披风行囊与立体表情发型包后半卷十八项微体素第三代精雕升级模块
 * 覆盖两件远行背囊行具、四件成对耳饰与种族角饰、四件战术与神秘面具眼罩，
 * 以及八款高辨识度三维立体分缕层次发型簇，与前半卷十八项合璧达成整包三十六项全量收官。
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { parseDyeHex } from './routeCVoxelMesher.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';

let _routeCPart2ScopeSeq = 0;

function clampCoord(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function qPaint(kind, baseHex, qx = 2, qy = 2, qz = 2) {
  const fn = paint(kind, baseHex);
  return (x, y, z) =>
    fn(
      Math.floor(x / qx) * qx,
      Math.floor(y / qy) * qy,
      Math.floor(z / qz) * qz
    );
}

function resolveGarmentDyes(ctx, defaultPri, defaultSec) {
  const rawPri = ctx?.primaryDyeHex ?? ctx?.dyePrimary;
  const rawSec = ctx?.secondaryDyeHex ?? ctx?.dyeAccent ?? ctx?.dyeSecondary;
  return {
    priHex: parseDyeHex(rawPri, defaultPri),
    secHex: parseDyeHex(rawSec, defaultSec),
  };
}

function coordsOfIdx(g, idx) {
  const x = idx % g.dimX;
  const z = Math.floor(idx / g.dimX) % g.dimZ;
  const y = Math.floor(idx / g._strideY);
  return [x, y, z];
}

function bridge6(g, ax, ay, az, bx, by, bz, colorFn, mat = MAT_MATTE) {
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

function weldDrapeSheet(g, uSteps, vSteps, liningOffset, liningColorFn, mat = MAT_MATTE) {
  const sheets = g.drapes;
  if (!sheets || sheets.length === 0) return;
  const sheet = sheets[sheets.length - 1];
  const cols = uSteps + 1;
  const rows = vSteps + 1;
  if (sheet.length !== cols * rows) return;

  for (let iv = 0; iv < rows; iv += 1) {
    for (let iu = 0; iu < cols; iu += 1) {
      const [x, y, z] = coordsOfIdx(g, sheet[iv * cols + iu]);
      if (iu + 1 < cols) {
        const [nx, ny, nz] = coordsOfIdx(g, sheet[iv * cols + iu + 1]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridge6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
      if (iv + 1 < rows) {
        const [nx, ny, nz] = coordsOfIdx(g, sheet[(iv + 1) * cols + iu]);
        if (Math.abs(nx - x) + Math.abs(ny - y) + Math.abs(nz - z) > 1) {
          bridge6(g, x, y, z, nx, ny, nz, liningColorFn, mat);
        }
      }
    }
  }

  if (!liningOffset) return;
  const [ox, oy, oz] = liningOffset;
  for (let i = 0; i < sheet.length; i += 1) {
    const [x, y, z] = coordsOfIdx(g, sheet[i]);
    const lx = clampCoord(x + ox, 1, g.dimX - 2);
    const ly = clampCoord(y + oy, 1, g.dimY - 2);
    const lz = clampCoord(z + oz, 1, g.dimZ - 2);
    if (!g.isSolid(lx, ly, lz)) {
      const c = typeof liningColorFn === 'function' ? liningColorFn(lx, ly, lz) : liningColorFn;
      g.set(lx, ly, lz, c, mat);
    }
  }
}

/* 逐层椭球堆叠旋成立柱与头模底座，全固定通道保持染色恒定 */
function turnStack(g, cx, cz, profile, colorFn, mat = MAT_MATTE) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = hi === lo ? 0 : (y - y0) / (y1 - y0);
      const r = r0 + (r1 - r0) * t;
      if (r >= 0.45) {
        g.ellipsoid(cx, y, cz, r, 0.6, r, colorFn, mat);
      }
    }
  }
}

function stampBevelBase(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_METAL) {
  for (let y = y0; y <= y1; y += 1) {
    const topDist = y1 - y;
    const inset = topDist < bevel ? bevel - topDist : 0;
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

/**
 * 雕刻恒定五金通道的胡桃木工坊头颈模座（MAT_METAL 固定通道，不受主副染色影响），
 * 令面具、眼罩与八款立体发型自然贴合真实头颅曲率并满足 Y >= 68 格高辨识度轮廓。
 */
function sculptMannequinHeadBust(g, cx, cz, opts = {}) {
  const woodDark = qPaint('timber', opts.woodHex ?? 0x3a2619, 2, 2, 2);
  const brassTrim = paint('metal', opts.brassHex ?? 0xc89a46);
  const yTop = opts.yTop ?? 62;
  const headCenterY = yTop - 16;

  stampBevelBase(g, cx - 15, 0, cz - 14, cx + 15, 5, cz + 14, 3, woodDark, MAT_METAL);
  g.box(cx - 8, 2, cz + 13, cx + 8, 4, cz + 15, brassTrim, MAT_METAL);
  turnStack(
    g,
    cx,
    cz - 1,
    [
      [5, 11.2],
      [10, 7.6],
      [22, 6.4],
      [headCenterY - 6, 7.6],
    ],
    woodDark,
    MAT_METAL
  );
  /* 雕塑无五官光洁胡桃木头模核（留足外部发丝与面具包裹厚度） */
  g.ellipsoid(cx, headCenterY, cz, 11.2, 14.5, 12.2, woodDark, MAT_METAL);
  /* 下颌微收轮廓 */
  g.ellipsoid(cx, headCenterY - 8, cz + 4, 7.2, 6.8, 7.5, woodDark, MAT_METAL);
}

/**
 * 雕刻多层立体发壳基底（含发旋高光、发缝分界线与自然阴影过渡）
 */
function sculptLayeredHairCranium(g, cx, cz, opts) {
  const {
    yBase = 36,
    yCrown = 74,
    rx = 13.8,
    rz = 14.8,
    partXOffset = 0,
    hairBaseFn,
    hairLightFn,
    hairDarkFn,
    openFaceZ = 7.5,
  } = opts;

  const cy = Math.round((yBase + yCrown) * 0.5) - 2;
  const ry = (yCrown - yBase) * 0.56;

  for (let y = yBase; y <= yCrown; y += 1) {
    const ny = (y - cy) / ry;
    for (let dz = -Math.ceil(rz) - 2; dz <= Math.ceil(rz) + 2; dz += 1) {
      for (let dx = -Math.ceil(rx) - 2; dx <= Math.ceil(rx) + 2; dx += 1) {
        /* 留出正脸面颊空间 */
        if (dz > openFaceZ && y < yCrown - 12 && Math.abs(dx) < rx * 0.68) continue;
        const angle = Math.atan2(dz, dx);
        const strandRib = Math.sin(angle * 14) * 0.55;
        const d = Math.hypot(dx / (rx + strandRib), ny, dz / (rz + strandRib));
        if (d > 1.0 || d < 0.72) continue;

        const isPartGroove = y >= yCrown - 9 && Math.abs(dx - partXOffset) <= 1 && dz >= -4;
        const isHaloBand = y >= yCrown - 13 && y <= yCrown - 6 && ((Math.floor(angle * 7) & 1) === 0);
        const col = isPartGroove
          ? hairDarkFn
          : isHaloBand
            ? hairLightFn
            : y < yBase + 8
              ? hairDarkFn
              : hairBaseFn;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), MAT_MATTE);
      }
    }
  }
}

function finalizePart2Garment(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ============================================================================
 * 第一组：两件远行背囊行具（c6_rc_pack_oxhide_rucksack, c6_rc_pack_march_bedroll）
 * ========================================================================== */

/**
 * 19. c6_rc_pack_oxhide_rucksack（牛皮背囊）
 * 头层厚牛皮方正远行探险背囊：底部镶黄铜防磨滑轨，正面双风琴副袋，上部琥珀皮防雨翻盖配双道黄铜针扣束带，
 * 背侧人体工学加厚双肩带，左挂锡口扁皮水壶，右绑盘卷登山麻绳。
 */
function buildPackOxhideRucksack(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x664229, 0x996b3d);
  const vs = 0.0074;
  const g = grid(76, 86, 54, vs);
  const cx = 38;
  const cz = 27;

  const oxhideMain = qPaint('fur', priHex, 2, 2, 2);
  const oxhideDark = qPaint('fur', shadeColorHex(priHex, 0.76), 2, 2, 2);
  const flapLeather = qPaint('timber', secHex, 2, 2, 2);
  const ropeHemp = qPaint('thatch', shadeColorHex(secHex, 1.18), 2, 2, 2);
  const agedBrass = paint('metal', 0xd4a448);
  const pewterMetal = paint('metal', 0xbac6d4);

  /* 1. 底部防潮硬革托底与双道黄铜防磨护角（y = 0..6） */
  stampBevelBase(g, 18, 0, 15, 58, 5, 39, 2, oxhideDark, MAT_MATTE);
  for (const bx of [21, 53]) {
    g.box(bx, 0, 16, bx + 2, 3, 38, agedBrass, MAT_METAL);
  }

  /* 2. 饱满方正风琴褶厚牛皮主仓（x = 17..59, y = 5..64, z = 15..39） */
  for (let y = 5; y <= 64; y += 1) {
    const t = (y - 5) / 59;
    const bulgeX = Math.round(Math.sin(t * Math.PI) * 2.0);
    const bulgeZ = Math.round(Math.sin(t * Math.PI) * 1.5);
    g.box(18 - bulgeX, y, 16 - bulgeZ, 58 + bulgeX, y, 38 + bulgeZ, oxhideMain, MAT_MATTE);
    if (y >= 10 && y <= 58) {
      g.clearBox(22, y, 20, 54, y, 34);
    }
  }
  /* 正面（+Z）左右双风琴外挂干粮副袋与小铜扣（y = 10..34, z = 38..45） */
  for (const px0 of [20, 41]) {
    stampBevelBase(g, px0, 10, 38, px0 + 15, 33, 44, 2, oxhideDark, MAT_MATTE);
    g.box(px0 - 1, 27, 38, px0 + 16, 34, 45, flapLeather, MAT_MATTE);
    g.box(px0 + 6, 22, 44, px0 + 9, 28, 46, agedBrass, MAT_METAL);
  }

  /* 3. 弧形包覆防雨大顶盖（drape + weldDrapeSheet, y = 46..74）与双道黄铜日字针扣压带 */
  drape(
    g,
    24,
    20,
    (iu, iv) => {
      const u = iu / 24;
      const v = iv / 20;
      const px = clampCoord(17 + u * 42, 14, 62);
      const archY = 66 + Math.sin(v * Math.PI * 0.68) * 7 - Math.pow(Math.max(0, v - 0.45) * 1.8, 1.5) * 20;
      const pz = clampCoord(15 + v * 27, 13, 45);
      return [px, clampCoord(archY, 44, 75), pz];
    },
    flapLeather,
    MAT_MATTE
  );
  weldDrapeSheet(g, 24, 20, [0, -1, 0], oxhideDark, MAT_MATTE);

  /* 正面两条贯通上下的加厚副色皮压带与黄铜针扣（x = 27, 48） */
  for (const sx of [27, 48]) {
    strand(
      g,
      [
        [sx, 71, 26],
        [sx, 68, 39],
        [sx, 50, 42],
        [sx, 35, 41],
      ],
      flapLeather,
      1.5,
      MAT_MATTE
    );
    g.box(sx - 2, 43, 41, sx + 2, 49, 44, agedBrass, MAT_METAL);
  }
  /* 顶部提手皮环与双铜铆钉（y = 72..79） */
  strand(g, [[cx - 7, 71, 22], [cx, 78, 22], [cx + 7, 71, 22]], oxhideDark, 1.6, MAT_MATTE);
  g.box(cx - 8, 70, 21, cx - 6, 72, 23, agedBrass, MAT_METAL);
  g.box(cx + 6, 70, 21, cx + 8, 72, 23, agedBrass, MAT_METAL);

  /* 4. 背负侧（-Z）S形加厚减压双肩带与胸前横扣带（z = 7..16, y = 12..64） */
  for (const s of [-1, 1]) {
    const bx = cx + s * 10;
    strand(
      g,
      [
        [cx + s * 8, 62, 16],
        [bx + s * 2, 54, 10],
        [bx + s * 3, 34, 8],
        [bx + s * 2, 14, 12],
        [cx + s * 11, 10, 16],
      ],
      flapLeather,
      2.2,
      MAT_MATTE
    );
    g.box(bx + s * 1, 24, 7, bx + s * 4, 28, 10, agedBrass, MAT_METAL);
  }
  strand(g, [[cx - 11, 42, 9], [cx, 42, 8], [cx + 11, 42, 9]], oxhideDark, 1.2, MAT_MATTE);
  g.box(cx - 2, 41, 7, cx + 2, 43, 9, agedBrass, MAT_METAL);

  /* 5. 左侧插袋锡口扁肚牛皮行军水壶（x = 9..17, y = 12..40）与右侧外挂盘卷麻绳（x = 59..67, y = 18..48） */
  g.box(12, 10, 21, 18, 26, 33, oxhideDark, MAT_MATTE);
  for (let y = 14; y <= 35; y += 1) {
    const t = (y - 14) / 21;
    const rz = 5.5 * Math.sin(t * Math.PI * 0.88) + 2.0;
    g.ellipsoid(13, y, 27, 3.2, 1.1, rz, flapLeather, MAT_MATTE);
  }
  g.box(12, 35, 25, 15, 40, 29, pewterMetal, MAT_METAL);

  /* 右侧皮扣绑扎的立体登山麻绳卷 */
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const ry = Math.round(33 + Math.sin(rad) * 11);
    const rz = Math.round(27 + Math.cos(rad) * 7.5);
    g.ellipsoid(61, ry, rz, 2.6, 2.2, 2.2, ropeHemp, MAT_MATTE);
  }
  g.box(58, 42, 24, 64, 45, 30, oxhideDark, MAT_MATTE);
  g.box(63, 42, 26, 65, 45, 28, agedBrass, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 20. c6_rc_pack_march_bedroll（行军卷包）
 * 铁荆边塞斥候外骨骼木架行军卷包：包铁胡桃木背架底座、交叉绑绳野战油帆布主包、
 * 顶部横捆厚羊毛防潮毯卷、背部斜挂黑铁行军煎锅与侧插短柄营斧。
 */
function buildPackMarchBedroll(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x485240, 0xc2b08c);
  const vs = 0.0074;
  const g = grid(82, 84, 52, vs);
  const cx = 41;
  const cz = 26;

  const drabCanvas = qPaint('silk', priHex, 2, 2, 2);
  const canvasShadow = qPaint('silk', shadeColorHex(priHex, 0.76), 2, 2, 2);
  const oatBlanket = qPaint('plaster', secHex, 2, 2, 2);
  const blanketStripe = qPaint('silk', shadeColorHex(secHex, 0.75), 2, 2, 2);
  const ashFrame = qPaint('timber', 0x5c3d24, 2, 2, 2);
  const leatherStrap = qPaint('fur', 0x4a2f1d, 2, 2, 2);
  const blackIron = paint('metal', 0x3b424d);
  const brassStud = paint('metal', 0xcfa044);

  /* 1. 外置榫卯白蜡木背负木架（左右立柱连接包铁接地底脚，x = 22, 60, y = 0..76, z = 17..21） */
  for (const fx of [22, 60]) {
    g.box(fx - 2, 0, 17, fx + 2, 4, 23, blackIron, MAT_METAL);
    g.box(fx - 2, 4, 17, fx + 2, 74, 20, ashFrame, MAT_METAL);
  }
  for (const hy of [6, 28, 52, 71]) {
    g.box(20, hy, 17, 62, hy + 3, 20, ashFrame, MAT_METAL);
  }
  /* 连接左右底脚的横向托物铁木底盘（确保整体单连通稳固接地） */
  g.box(20, 0, 18, 62, 3, 35, ashFrame, MAT_METAL);

  /* 2. 野战防雨帆布主行囊（x = 20..62, y = 4..56, z = 20..38）与交叉收紧绳网 */
  for (let y = 4; y <= 55; y += 1) {
    g.box(20, y, 20, 62, y, 37, y >= 46 ? canvasShadow : drabCanvas, MAT_MATTE);
    if (y >= 9 && y <= 50) {
      g.clearBox(24, y, 24, 58, y, 33);
    }
  }
  drape(
    g,
    22,
    16,
    (iu, iv) => [
      20 + Math.round((iu / 22) * 42),
      56 - iv,
      38 + Math.round(Math.sin((iv / 16) * Math.PI) * 1.5),
    ],
    drabCanvas,
    MAT_MATTE
  );
  weldDrapeSheet(g, 22, 16, [0, 0, -1], canvasShadow, MAT_MATTE);

  /* 正面交叉绑包绳与黑铁挂环 */
  strand(g, [[26, 12, 38], [cx, 24, 39], [56, 36, 38]], oatBlanket, 1.1, MAT_MATTE);
  strand(g, [[56, 12, 38], [cx, 24, 39], [26, 36, 38]], oatBlanket, 1.1, MAT_MATTE);

  /* 3. 包顶横捆的宽幅螺旋防潮羊毛大毯卷（x = 11..71, y = 55..76, z = 18..36） */
  for (let x = 11; x <= 71; x += 1) {
    const isEndSpiral = x <= 13 || x >= 69;
    const isStrap = Math.abs(x - 27) <= 2 || Math.abs(x - 55) <= 2;
    for (let dz = -10; dz <= 10; dz += 1) {
      for (let dy = -10; dy <= 10; dy += 1) {
        const r = Math.hypot(dy, dz);
        if (r > 9.8) continue;
        let col = oatBlanket;
        let mat = MAT_MATTE;
        if (isStrap && r >= 8.2) {
          col = leatherStrap;
        } else if (isEndSpiral && Math.floor(r) % 3 === 0) {
          col = blanketStripe;
        } else if (((x + dy) % 13 === 0) && r >= 8.0) {
          col = blanketStripe;
        }
        g.set(x, 65 + dy, 27 + dz, col(x, 65 + dy, 27 + dz), mat);
      }
    }
  }
  /* 毯卷正面双枚黑铁方扣 */
  for (const bx of [27, 55]) {
    g.box(bx - 2, 62, 36, bx + 2, 68, 38, blackIron, MAT_METAL);
    g.set(bx, 65, 38, brassStud(bx, 65, 38), MAT_METAL);
  }

  /* 4. 背架前侧（-Z）织物帆布加垫背带（z = 8..17） */
  for (const s of [-1, 1]) {
    const sx = cx + s * 12;
    strand(
      g,
      [
        [sx, 60, 17],
        [sx + s * 2, 48, 10],
        [sx + s * 2, 26, 9],
        [sx, 10, 17],
      ],
      drabCanvas,
      2.1,
      MAT_MATTE
    );
  }

  /* 5. 正面外挂黑铁行军平底煎锅（x = 33..51, y = 10..38, z = 38..42）与右侧开路短手斧 */
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 9.0) continue;
      g.box(cx + dx, 22 + dy, 39, cx + dx, 22 + dy, d >= 7.2 ? 42 : 40, blackIron, MAT_METAL);
    }
  }
  g.box(cx - 1, 31, 39, cx + 1, 46, 41, blackIron, MAT_METAL);

  /* 右侧皮套插挂营地木柄铁手斧（x = 62..69, y = 10..46） */
  g.box(63, 10, 26, 65, 44, 29, ashFrame, MAT_METAL);
  g.box(62, 24, 25, 66, 28, 30, brassStud, MAT_METAL);
  g.box(63, 36, 27, 70, 45, 34, blackIron, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/* ============================================================================
 * 第二组：四件成对耳饰与种族角饰（依托精致首饰立架/角座达成 6-邻接单连通且 Y >= 64）
 * ========================================================================== */

/**
 * 21. c6_rc_ear_brass_drop（铜扣耳坠）
 * 乌木镶铜T型首饰立架单连通悬吊成对南洋歌者黄铜耳夹：
 * 上部为打磨黄铜弯月耳夹，中部为金肋包裹的可染主色珊瑚丝线灯笼珠，下部垂落副色细丝流苏。
 */
function buildEarBrassDrop(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xb83b32, 0xe6d6b5);
  const vs = 0.005;
  const g = grid(74, 78, 38, vs);
  const cx = 37;
  const cz = 19;

  const coralBead = qPaint('silk', priHex, 2, 2, 2);
  const silkTassel = qPaint('silk', secHex, 2, 2, 2);
  const tasselShadow = qPaint('silk', shadeColorHex(secHex, 0.78), 2, 2, 2);
  const walnutStand = qPaint('timber', 0x382316, 2, 2, 2);
  const burnishedBrass = paint('metal', 0xd9a948);
  const starGold = paint('metal', 0xf0c75e);

  /* 1. 恒定通道乌木镶黄铜T型首饰展示立架（y = 0..72） */
  stampBevelBase(g, 18, 0, 9, 56, 5, 29, 3, walnutStand, MAT_METAL);
  turnStack(
    g,
    cx,
    cz,
    [
      [5, 9.0],
      [9, 3.6],
      [36, 2.8],
      [40, 4.2],
      [68, 2.6],
      [72, 4.0],
    ],
    walnutStand,
    MAT_METAL
  );
  /* 顶部对称T型雕花挂耳横杠（x = 12..62, y = 67..70） */
  g.box(13, 67, cz - 1, 61, 70, cz + 1, walnutStand, MAT_METAL);
  g.ellipsoid(12, 68.5, cz, 2.4, 2.8, 2.4, burnishedBrass, MAT_METAL);
  g.ellipsoid(62, 68.5, cz, 2.4, 2.8, 2.4, burnishedBrass, MAT_METAL);

  /* 2. 左右成对悬吊的黄铜耳夹、主色珊瑚丝缠宝珠与副色扇形丝线流苏（ex = 19, 55） */
  for (const ex of [19, 55]) {
    /* 咬合横杠的黄铜弯月耳夹与金连环（y = 54..70） */
    g.box(ex - 2, 64, cz - 2, ex + 2, 71, cz + 2, burnishedBrass, MAT_METAL);
    strand(
      g,
      [
        [ex, 64, cz + 2],
        [ex, 59, cz + 4],
        [ex, 55, cz + 1],
      ],
      starGold,
      1.3,
      MAT_METAL
    );

    /* 主色可染珊瑚丝线编结灯笼珠配四角金丝棱（y = 39..54） */
    for (let y = 39; y <= 54; y += 1) {
      const t = (y - 39) / 15;
      const r = 5.4 * Math.sin(t * Math.PI * 0.88) + 1.8;
      const isCap = y <= 40 || y >= 53;
      g.ellipsoid(ex, y, cz, r, 1.0, r, isCap ? starGold : coralBead, isCap ? MAT_METAL : MAT_MATTE);
    }
    for (const [rx, rz] of [
      [-5, 0],
      [5, 0],
      [0, -5],
      [0, 5],
    ]) {
      strand(g, [[ex, 53, cz], [ex + rx, 46, cz + rz], [ex, 40, cz]], burnishedBrass, 0.8, MAT_METAL);
    }

    /* 下悬副色可染双层扇形细丝流苏与底部小金珠（drape + weldDrapeSheet, y = 14..39） */
    drape(
      g,
      8,
      24,
      (iu, iv) => {
        const u = (iu - 4) / 4;
        const v = iv / 24;
        const spread = (2.2 + v * 5.2) * u;
        return [
          clampCoord(ex + spread, 4, 69),
          clampCoord(39 - iv, 12, 42),
          clampCoord(cz + Math.sin(u * Math.PI) * 1.6, 6, 31),
        ];
      },
      (x, y, z) => (y <= 18 ? tasselShadow(x, y, z) : silkTassel(x, y, z)),
      MAT_MATTE
    );
    weldDrapeSheet(g, 8, 24, [0, 0, -1], tasselShadow, MAT_MATTE);

    for (const bxOff of [-4, 0, 4]) {
      g.ellipsoid(ex + bxOff, 14, cz, 1.3, 1.5, 1.3, starGold, MAT_METAL);
    }
  }

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 22. c6_rc_ear_cyan_crystal_stud（青晶耳钉）
 * 雕花黑檀拱门首饰座托举双面可染绒布耳饰衬牌（Y >= 68 格单连通）：
 * 纯银四爪高托镶嵌切面青晶矿石耳钉对，背面完整呈现纯银耳针、防敏软绸垫与银蝴蝶耳堵。
 */
function buildEarCyanCrystalStud(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2c6e6a, 0xc8d9d5);
  const vs = 0.005;
  const g = grid(74, 74, 42, vs);
  const cx = 37;
  const cz = 21;

  const velvetPad = qPaint('silk', priHex, 2, 2, 2);
  const ribbonCord = qPaint('silk', secHex, 2, 2, 2);
  const ebonyStand = qPaint('timber', 0x261e24, 2, 2, 2);
  const sterlingSilver = paint('metal', 0xdbe4ef);
  const cyanCrystal = paint('glaze', 0x45d9cc);
  const crystalCore = paint('glaze', 0xb8fff6);

  /* 1. 雕花黑檀首饰展示底座与双联银边拱形耳牌立架（y = 0..68） */
  stampBevelBase(g, 14, 0, 10, 60, 6, 32, 3, ebonyStand, MAT_METAL);
  g.box(24, 6, 17, 50, 14, 25, ebonyStand, MAT_METAL);
  strand(g, [[27, 14, 20], [22, 28, 20]], ebonyStand, 2.6, MAT_METAL);
  strand(g, [[47, 14, 20], [52, 28, 20]], ebonyStand, 2.6, MAT_METAL);
  /* 拱顶纯银联结横桥（y = 62..68） */
  strand(g, [[22, 60, 19], [cx, 67, 19], [52, 60, 19]], sterlingSilver, 1.8, MAT_METAL);

  /* 2. 左右对称主色可染丝绒衬牌、副色丝带垂结与纯银四爪切面青晶耳钉（sx = 22, 52） */
  for (const sx of [22, 52]) {
    /* 椭圆形包银边主色丝绒耳饰托牌（y = 26..61, z = 18..21） */
    for (let dy = -17; dy <= 17; dy += 1) {
      for (let dx = -10; dx <= 10; dx += 1) {
        const norm = Math.hypot(dx / 10.2, dy / 17.2);
        if (norm > 1.0) continue;
        const onFrame = norm >= 0.83;
        g.box(
          sx + dx,
          44 + dy,
          18,
          sx + dx,
          44 + dy,
          20,
          onFrame ? ebonyStand : velvetPad,
          onFrame ? MAT_METAL : MAT_MATTE
        );
      }
    }

    /* 正面（+Z, z = 21..29）：纯银四爪皇冠戒托与八角阶梯切面青晶主石 */
    g.ellipsoid(sx, 44, 22, 5.8, 5.8, 2.2, sterlingSilver, MAT_METAL);
    for (let dz = 23; dz <= 28; dz += 1) {
      const r = 6.2 - (dz - 23) * 0.85;
      for (let dy = -6; dy <= 6; dy += 1) {
        for (let dx = -6; dx <= 6; dx += 1) {
          const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.72);
          if (oct > r) continue;
          const cFn = dz >= 27 && oct <= 2.2 ? crystalCore : cyanCrystal;
          g.set(sx + dx, 44 + dy, dz, cFn(sx + dx, 44 + dy, dz), MAT_METAL);
        }
      }
    }
    /* 四角包镶纯银鹰爪扣抱紧青晶棱角 */
    for (const [cxOff, cyOff] of [
      [-4, -4],
      [4, -4],
      [-4, 4],
      [4, 4],
    ]) {
      g.box(sx + cxOff, 44 + cyOff, 21, sx + cxOff, 44 + cyOff, 27, sterlingSilver, MAT_METAL);
    }

    /* 背面（-Z, z = 12..18）：穿透衬牌的防敏副色软绸耳垫、纯银耳针与蝴蝶银耳堵 */
    g.ellipsoid(sx, 44, 17, 4.2, 4.2, 1.2, ribbonCord, MAT_MATTE);
    g.box(sx, 44, 11, sx, 44, 18, sterlingSilver, MAT_METAL);
    g.ellipsoid(sx - 1.5, 44, 13, 1.6, 2.4, 1.2, sterlingSilver, MAT_METAL);
    g.ellipsoid(sx + 1.5, 44, 13, 1.6, 2.4, 1.2, sterlingSilver, MAT_METAL);

    /* 衬牌下缘系挂的副色丝带垂尾（drape + weldDrapeSheet, y = 10..28） */
    drape(
      g,
      4,
      16,
      (iu, iv) => [sx - 2 + iu, 27 - iv, 21 + Math.round(Math.sin((iv / 16) * Math.PI) * 1.4)],
      ribbonCord,
      MAT_MATTE
    );
    weldDrapeSheet(g, 4, 16, [0, 0, -1], velvetPad, MAT_MATTE);
  }

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 23. c6_rc_horn_carved_cuff（刻纹角箍）
 * 铁木额冠角座托起一对弯曲黑曜角模（Y >= 74 格单连通）：
 * 中段紧锁开口刻纹黄铜套箍、外露主色可染软革防滑衬边、侧边拧紧螺扣，并悬垂副色编织金穗坠绳。
 */
function buildHornCarvedCuff(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x7d2929, 0xd4a64a);
  const vs = 0.0056;
  const g = grid(80, 82, 52, vs);
  const cx = 40;
  const cz = 25;

  const cuffLeather = qPaint('fur', priHex, 2, 2, 2);
  const cordDrop = qPaint('silk', secHex, 2, 2, 2);
  const darkWood = qPaint('timber', 0x302118, 2, 2, 2);
  const hornCore = qPaint('ashlar', 0x3c3735, 2, 2, 2);
  const engravedBrass = paint('metal', 0xd8a848);
  const bronzeShadow = paint('metal', 0x997033);

  /* 1. 铁木雕花额座与左右昂扬反曲的仿真角模（y = 0..78） */
  stampBevelBase(g, 16, 0, 12, 64, 6, 38, 3, darkWood, MAT_METAL);
  stampBevelBase(g, 22, 6, 16, 58, 12, 34, 2, darkWood, MAT_METAL);

  for (const s of [-1, 1]) {
    const hornPts = [];
    for (let k = 0; k <= 24; k += 1) {
      const t = k / 24;
      const hx = cx + s * (10 + Math.sin(t * Math.PI * 0.72) * 18);
      const hy = 11 + t * 65;
      const hz = cz - Math.sin(t * Math.PI) * 5 + Math.pow(t, 1.8) * 9;
      hornPts.push([hx, hy, hz, 6.4 * (1 - t * 0.72)]);
    }

    for (let k = 0; k < hornPts.length; k += 1) {
      const [hx, hy, hz, hr] = hornPts[k];
      g.ellipsoid(hx, hy, hz, hr, hr * 0.9, hr, hornCore, MAT_METAL);

      /* 2. 角身中段（k = 7..15, y = 30..53）：主色防滑软革内衬套与上下双道浮雕黄铜刻纹角箍 */
      if (k >= 7 && k <= 15) {
        const isLeatherLip = k === 7 || k === 11 || k === 15;
        const isEngravedGroove = k === 9 || k === 13;
        const cuffR = hr + (isLeatherLip ? 1.3 : 1.9);
        const cFn = isLeatherLip ? cuffLeather : isEngravedGroove ? bronzeShadow : engravedBrass;
        const mat = isLeatherLip ? MAT_MATTE : MAT_METAL;
        g.ellipsoid(hx, hy, hz, cuffR, cuffR * 0.85, cuffR, cFn, mat);

        /* 外侧拧紧黄铜螺母锁扣 */
        if (k === 10 || k === 13) {
          g.box(
            Math.round(hx + s * (cuffR + 0.5)),
            Math.round(hy - 1),
            Math.round(hz - 1),
            Math.round(hx + s * (cuffR + 2.2)),
            Math.round(hy + 1),
            Math.round(hz + 1),
            engravedBrass,
            MAT_METAL
          );
        }
      }
    }

    /* 3. 从角箍下沿铜环垂落至底座的副色编织穗带（drape + weldDrapeSheet, y = 11..34） */
    const [ax, ay, az] = hornPts[8];
    drape(
      g,
      3,
      22,
      (iu, iv) => [
        clampCoord(ax + s * (3 + iu) - s * Math.round((iv / 22) * 5), 6, 73),
        clampCoord(Math.round(ay) - iv, 11, 40),
        clampCoord(Math.round(az) + 3 + Math.round(Math.sin((iv / 22) * Math.PI) * 1.5), 8, 43),
      ],
      cordDrop,
      MAT_MATTE
    );
    weldDrapeSheet(g, 3, 22, [-s, 0, 0], cuffLeather, MAT_MATTE);
    g.ellipsoid(Math.round(ax + s * 4), Math.round(ay - 9), Math.round(az + 4), 1.8, 2.0, 1.8, engravedBrass, MAT_METAL);
  }

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 24. c6_rc_horn_twin_buckle_trim（双扣角饰）
 * 游牧风双皮扣银链额绳角环对：依托双角展示座，每支弯角环抱上下两道主色缝线皮扣带与纯银方扣，
 * 双角之间横悬一条自然垂弧的副色绿松石编织额绳与纯银眉心坠珠。
 */
function buildHornTwinBuckleTrim(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x453024, 0x3b857e);
  const vs = 0.0056;
  const g = grid(82, 82, 52, vs);
  const cx = 41;
  const cz = 25;

  const strapHide = qPaint('fur', priHex, 2, 2, 2);
  const hideDark = qPaint('fur', shadeColorHex(priHex, 0.76), 2, 2, 2);
  const browCord = qPaint('silk', secHex, 2, 2, 2);
  const walnutMount = qPaint('timber', 0x342419, 2, 2, 2);
  const hornBone = qPaint('ashlar', 0x453f3c, 2, 2, 2);
  const sterlingSilver = paint('metal', 0xdbe3ed);

  /* 1. 额骨角模底座与成对后掠游牧弯角模（y = 0..78） */
  stampBevelBase(g, 16, 0, 12, 66, 6, 38, 3, walnutMount, MAT_METAL);
  stampBevelBase(g, 23, 6, 16, 59, 13, 34, 2, walnutMount, MAT_METAL);

  let leftBridgeAnchor = [22, 39, 29];
  let rightBridgeAnchor = [60, 39, 29];

  for (const s of [-1, 1]) {
    const pts = [];
    for (let k = 0; k <= 24; k += 1) {
      const t = k / 24;
      const hx = cx + s * (11 + Math.sin(t * Math.PI * 0.68) * 19);
      const hy = 12 + t * 64;
      const hz = cz + 2 - Math.sin(t * Math.PI * 0.8) * 6 + t * 4;
      pts.push([hx, hy, hz, 6.2 * (1 - t * 0.70)]);
    }

    for (let k = 0; k < pts.length; k += 1) {
      const [hx, hy, hz, hr] = pts[k];
      g.ellipsoid(hx, hy, hz, hr, hr * 0.9, hr, hornBone, MAT_METAL);

      /* 上下两道主色鞍革角箍皮扣带（k = 7..9 与 k = 13..15）与纵向连接背皮条 */
      const inLowerStrap = k >= 7 && k <= 9;
      const inUpperStrap = k >= 13 && k <= 15;
      if (inLowerStrap || inUpperStrap) {
        const sr = hr + 1.8;
        g.ellipsoid(hx, hy, hz, sr, sr * 0.85, sr, strapHide, MAT_MATTE);
        if (k === 8 || k === 14) {
          g.box(
            Math.round(hx - 2),
            Math.round(hy - 2),
            Math.round(hz + sr - 1),
            Math.round(hx + 2),
            Math.round(hy + 2),
            Math.round(hz + sr + 1),
            sterlingSilver,
            MAT_METAL
          );
        }
      } else if (k >= 10 && k <= 12) {
        g.box(
          Math.round(hx - 2),
          Math.round(hy - 2),
          Math.round(hz - hr - 1),
          Math.round(hx + 2),
          Math.round(hy + 2),
          Math.round(hz + hr + 1),
          hideDark,
          MAT_MATTE
        );
      }
    }

    const [bx, by, bz, br] = pts[9];
    if (s < 0) leftBridgeAnchor = [Math.round(bx + 2), Math.round(by), Math.round(bz + br)];
    else rightBridgeAnchor = [Math.round(bx - 2), Math.round(by), Math.round(bz + br)];

    /* 外侧垂挂小皮穗与银珠 */
    strand(
      g,
      [
        [Math.round(bx + s * br), Math.round(by), Math.round(bz + 2)],
        [Math.round(bx + s * (br + 2)), Math.round(by - 14), Math.round(bz + 3)],
      ],
      browCord,
      1.1,
      MAT_MATTE
    );
    g.ellipsoid(Math.round(bx + s * (br + 2)), Math.round(by - 15), Math.round(bz + 3), 1.6, 1.8, 1.6, sterlingSilver, MAT_METAL);
  }

  /* 2. 横跨双角之间的悬链线副色绿松石编织额绳与眉心纯银菱形坠牌（drape + weldDrapeSheet） */
  drape(
    g,
    24,
    4,
    (iu, iv) => {
      const u = iu / 24;
      const sag = Math.sin(u * Math.PI) * 11;
      const px = Math.round(leftBridgeAnchor[0] + (rightBridgeAnchor[0] - leftBridgeAnchor[0]) * u);
      const py = Math.round(leftBridgeAnchor[1] - sag - iv);
      const pz = Math.round(leftBridgeAnchor[2] + Math.sin(u * Math.PI) * 3);
      return [px, py, pz];
    },
    browCord,
    MAT_MATTE
  );
  weldDrapeSheet(g, 24, 4, [0, 0, -1], strapHide, MAT_MATTE);

  /* 眉心纯银坠牌与连接底座的支撑银链（保证绝对无孤立块） */
  stampBevelBase(g, cx - 3, 18, cz + 6, cx + 3, 27, cz + 9, 1, sterlingSilver, MAT_METAL);
  strand(g, [[cx, 18, cz + 7], [cx, 13, cz + 6]], sterlingSilver, 1.0, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/* ============================================================================
 * 第三组：四件战术与神秘面具眼罩（依托胡桃木雕塑头模座实现三维贴合与 Y >= 70）
 * ========================================================================== */

/**
 * 25. c6_rc_mask_half_carved_wood（半脸木面）
 * 翠枝林间守夜人椴木浮雕林鸮半脸护面：覆盖眉弓、颧骨与鼻梁，留出杏仁宽阔眼孔与下半脸，
 * 眉宇雕出上扬副色金赭羽眉纹，脑后系紧可调绑带。
 */
function buildMaskHalfCarvedWood(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4b5e44, 0xd4a454);
  const vs = 0.0054;
  const g = grid(68, 78, 62, vs);
  const cx = 34;
  const cz = 30;

  const mossWood = qPaint('timber', priHex, 2, 2, 2);
  const woodShadow = qPaint('timber', shadeColorHex(priHex, 0.74), 2, 2, 2);
  const ochrePaint = qPaint('silk', secHex, 2, 2, 2);
  const agedBrass = paint('metal', 0xc99b46);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 64 });

  /* 1. 贴合头模上半脸的弧形雕木面壳（y = 38..66, 露空下半脸下颌） */
  for (let y = 38; y <= 66; y += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      /* 下缘呈优雅W形林鸮护颊与鼻尖弧线 */
      const lowerEdge = 41 + Math.round(Math.abs(Math.abs(dx) - 6) * 0.55) - (Math.abs(dx) <= 2 ? 4 : 0);
      const upperEdge = 63 + Math.round(Math.max(0, Math.abs(dx) - 4) * 0.35);
      if (y < lowerEdge || y > upperEdge) continue;

      /* 左右宽阔杏仁形镂空眼孔（dx = -7..-3 与 +3..+7, y = 47..53） */
      const inEye = y >= 47 && y <= 53 && Math.abs(dx) >= 3 && Math.abs(dx) <= 8;
      if (inEye) continue;

      const curveZ = Math.round(cz + 13 - (dx * dx) / 22 - Math.pow((y - 50) / 16, 2) * 2.5);
      const isFeatherBrow = y >= 55 && y <= 59 && Math.abs(dx) >= 3 && Math.abs(dx) <= 13;
      const isCheekGroove = y >= 43 && y <= 45 && Math.abs(dx) >= 6;
      const cFn = isFeatherBrow ? ochrePaint : isCheekGroove ? woodShadow : mossWood;
      g.box(cx + dx, y, curveZ - 1, cx + dx, y, curveZ + 1, cFn, MAT_MATTE);
    }
  }

  /* 中央立体棱雕林鸮钩鼻梁与眉心黄铜铆钉（x = cx - 2..cx + 2, y = 37..57） */
  for (let y = 37; y <= 57; y += 1) {
    const beakZ = cz + 14 + Math.round(Math.sin(((y - 37) / 20) * Math.PI) * 3.0);
    g.box(cx - 1, y, cz + 12, cx + 1, y, beakZ, y >= 54 ? ochrePaint : mossWood, MAT_MATTE);
  }
  g.box(cx - 1, 56, cz + 15, cx + 1, 58, cz + 16, agedBrass, MAT_METAL);

  /* 左右上扬雕木羽耳尖角（拉升纵向跨度至 y = 72） */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 11, 59, cz + 8],
        [cx + s * 15, 66, cz + 6],
        [cx + s * 16, 72, cz + 3],
      ],
      ochrePaint,
      1.8,
      MAT_MATTE
    );
    g.set(cx + s * 11, 50, cz + 11, agedBrass(cx, 50, cz), MAT_METAL);
  }

  /* 2. 环绕头模耳后系结的副色编织绑带与垂尾（y = 46..52） */
  for (let deg = 25; deg <= 335; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    if (Math.cos(rad) > 0.35) continue;
    const sx = Math.round(cx + Math.sin(rad) * 12.2);
    const sz = Math.round(cz + Math.cos(rad) * 13.0);
    g.box(sx - 1, 48, sz - 1, sx + 1, 51, sz + 1, ochrePaint, MAT_MATTE);
  }
  g.box(cx - 2, 48, cz - 14, cx + 2, 51, cz - 12, agedBrass, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 26. c6_rc_mask_crowbeak_leather（鸦喙皮面）
 * 雾沼药师缝制厚油革长喙防瘴面具：主色油革全脸包覆并向前延伸下弯香草炭滤鸦喙，
 * 喙脊嵌黄铜铆钉与透气滤孔，双目配黄铜框水晶防雾圆镜片，头顶与脑后交叉副色皮扣带。
 */
function buildMaskCrowbeakLeather(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x2f3136, 0x6e563d);
  const vs = 0.0056;
  const g = grid(68, 78, 76, vs);
  const cx = 34;
  const cz = 27;

  const ravenLeather = qPaint('fur', priHex, 2, 2, 2);
  const leatherSeam = qPaint('fur', shadeColorHex(priHex, 1.25), 2, 2, 2);
  const buckleStrap = qPaint('timber', secHex, 2, 2, 2);
  const brassRivet = paint('metal', 0xd1a146);
  const crystalLens = paint('glaze', 0x9be7f2);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 64 });

  /* 1. 包覆头模面部的油革面罩壳体（y = 32..66） */
  for (let y = 32; y <= 65; y += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const curveZ = Math.round(cz + 13 - (dx * dx) / 20 - Math.pow((y - 48) / 18, 2) * 3);
      g.box(cx + dx, y, curveZ - 2, cx + dx, y, curveZ, ravenLeather, MAT_MATTE);
    }
  }

  /* 2. 向前突出并优雅下弯的填香草长鸦喙滤毒嘴（z = cz + 12 .. cz + 42, y = 24..51） */
  for (let step = 0; step <= 30; step += 1) {
    const t = step / 30;
    const bz = cz + 12 + step;
    const by = Math.round(45 - Math.pow(t, 1.55) * 18);
    const rx = Math.max(1.2, 8.8 * (1 - Math.pow(t, 0.85) * 0.84));
    const ry = Math.max(1.4, 7.6 * (1 - Math.pow(t, 0.88) * 0.80));
    g.ellipsoid(cx, by, bz, rx, ry, 1.3, t > 0.82 ? buckleStrap : ravenLeather, MAT_MATTE);
    /* 喙背中央缝合脊线与每隔 5 格的黄铜加固铆钉 */
    g.set(cx, Math.round(by + ry), bz, leatherSeam(cx, by, bz), MAT_MATTE);
    if (step >= 3 && step <= 25 && step % 5 === 0) {
      g.set(cx, Math.round(by + ry + 1), bz, brassRivet(cx, by, bz), MAT_METAL);
      /* 两侧香草滤气小孔色点 */
      g.set(Math.round(cx - rx), by - 1, bz, brassRivet(cx, by, bz), MAT_METAL);
      g.set(Math.round(cx + rx), by - 1, bz, brassRivet(cx, by, bz), MAT_METAL);
    }
  }

  /* 3. 左右镶黄铜外框的防雾浅青水晶护目镜（y = 48..58, z = cz + 12..16） */
  for (const s of [-1, 1]) {
    const lx = cx + s * 6;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > 5.0) continue;
        const onRim = d >= 3.6;
        g.box(
          lx + dx,
          53 + dy,
          cz + 12,
          lx + dx,
          53 + dy,
          cz + (onRim ? 16 : 15),
          onRim ? brassRivet : crystalLens,
          MAT_METAL
        );
      }
    }
  }

  /* 4. 越过头顶（拉升至 y = 70）与环抱后脑的副色十字皮扣固定带 */
  for (let deg = -80; deg <= 80; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const ty = Math.round(52 + Math.cos(rad) * 17);
    const tz = Math.round(cz + Math.sin(rad) * 14);
    g.box(cx - 2, ty, tz - 1, cx + 2, ty + 1, tz + 1, buckleStrap, MAT_MATTE);
  }
  for (let deg = 30; deg <= 330; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    if (Math.cos(rad) > 0.35) continue;
    const sx = Math.round(cx + Math.sin(rad) * 12.4);
    const sz = Math.round(cz + Math.cos(rad) * 13.2);
    g.box(sx - 1, 48, sz - 1, sx + 1, 52, sz + 1, buckleStrap, MAT_MATTE);
  }
  g.box(cx - 3, 48, cz - 15, cx + 3, 53, cz - 13, brassRivet, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 27. c6_rc_mask_ironmesh_guard（铁网护面）
 * 铁荆斥候冲孔黑铁菱格网下半脸护颚：恒定黑铁透气菱网与护鼻中脊梁，
 * 外围包覆主色吸汗软牛皮护腮垫，颧骨配黄铜耳铰与双道副色脑后束紧皮带。
 */
function buildMaskIronmeshGuard(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4a392c, 0x9c7e58);
  const vs = 0.0054;
  const g = grid(68, 76, 62, vs);
  const cx = 34;
  const cz = 30;

  const jawLeather = qPaint('fur', priHex, 2, 2, 2);
  const cinchStrap = qPaint('timber', secHex, 2, 2, 2);
  const darkIronMesh = paint('metal', 0x3b424d);
  const ironHighlight = paint('metal', 0x6c788a);
  const brassHinge = paint('metal', 0xcf9f44);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 64 });

  /* 1. 下半脸折角锻铁冲孔透气护网与主色加厚软皮包边（y = 26..51） */
  for (let y = 26; y <= 51; y += 1) {
    for (let dx = -13; dx <= 13; dx += 1) {
      const upperLine = 46 + (Math.abs(dx) <= 3 ? 5 : -Math.floor((Math.abs(dx) - 3) * 0.35));
      const lowerLine = 27 + Math.floor(Math.abs(dx) * 0.45);
      if (y > upperLine || y < lowerLine) continue;

      const frontZ = cz + 15 - Math.floor(Math.abs(dx) * 0.45);
      const isBorderPad =
        y <= lowerLine + 2 ||
        y >= upperLine - 2 ||
        Math.abs(dx) >= 11;
      const isCenterKeel = Math.abs(dx) <= 1;

      if (isBorderPad) {
        g.box(cx + dx, y, frontZ - 2, cx + dx, y, frontZ, jawLeather, MAT_MATTE);
      } else if (isCenterKeel) {
        g.box(cx + dx, y, frontZ - 1, cx + dx, y, frontZ + 1, ironHighlight, MAT_METAL);
      } else {
        /* 冲孔菱格铁网凹凸肌理 */
        const meshCross = ((dx + y) & 1) === 0;
        g.box(
          cx + dx,
          y,
          frontZ - 1,
          cx + dx,
          y,
          frontZ + (meshCross ? 0 : -1),
          meshCross ? ironHighlight : darkIronMesh,
          MAT_METAL
        );
      }
    }
  }

  /* 左右颧骨黄铜铆接铰链扣板 */
  for (const s of [-1, 1]) {
    g.box(cx + s * 12 - 1, 40, cz + 7, cx + s * 12 + 1, 46, cz + 11, brassHinge, MAT_METAL);
  }

  /* 2. 上下双道环抱耳后及头顶的副色快拆束紧皮带（拉升至 y = 69） */
  for (const strapY of [36, 45]) {
    for (let deg = 35; deg <= 325; deg += 5) {
      const rad = (deg * Math.PI) / 180;
      if (Math.cos(rad) > 0.3) continue;
      const sx = Math.round(cx + Math.sin(rad) * 12.2);
      const sz = Math.round(cz + Math.cos(rad) * 13.0);
      g.box(sx - 1, strapY, sz - 1, sx + 1, strapY + 2, sz + 1, cinchStrap, MAT_MATTE);
    }
  }
  /* 头顶防滑吊带与后脑双铁扣 */
  for (let deg = -85; deg <= 85; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const sx = Math.round(cx + Math.sin(rad) * 12.2);
    const sy = Math.round(46 + Math.cos(rad) * 21);
    g.box(sx - 1, sy, cz - 2, sx + 1, sy + 1, cz + 1, cinchStrap, MAT_MATTE);
  }
  g.box(cx - 3, 35, cz - 15, cx + 3, 48, cz - 13, darkIronMesh, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 28. c6_rc_face_angled_eyepatch（斜系眼罩）
 * 灰港老练瞭望员微拱软牛皮斜系单眼罩：右眼微凸主色软革护罩、副色细密滚边缝线、
 * 中央压印纯银海星罗盘徽记，斜向皮革系带自右眉越过左颧绕向脑后黄铜扣。
 */
function buildFaceAngledEyepatch(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x362720, 0x99382e);
  const vs = 0.0054;
  const g = grid(66, 76, 62, vs);
  const cx = 33;
  const cz = 30;

  const patchHide = qPaint('fur', priHex, 2, 2, 2);
  const stitchEdge = qPaint('silk', secHex, 2, 2, 2);
  const strapTan = qPaint('silk', shadeColorHex(secHex, 0.85), 2, 2, 2);
  const silverCrest = paint('metal', 0xdbe4ef);
  const agedBrass = paint('metal', 0xc99a45);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 66 });

  /* 1. 右眼微拱盾形牛皮眼罩主体（中心 ex = cx + 5, ey = 50, z = cz + 12..16）与副色滚边 */
  const ex = cx + 5;
  const ey = 50;
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const shield = Math.hypot(dx / 6.2, (dy + (dy < 0 ? Math.abs(dx) * 0.25 : 0)) / 6.8);
      if (shield > 1.0) continue;
      const domeZ = cz + 13 + Math.round((1 - shield) * 2.4);
      const onRim = shield >= 0.78;
      g.box(ex + dx, ey + dy, cz + 11, ex + dx, ey + dy, domeZ, onRim ? stitchEdge : patchHide, MAT_MATTE);
    }
  }
  /* 眼罩正面纯银罗盘星徽与黄铜边环 */
  g.box(ex - 2, ey - 1, cz + 15, ex + 2, ey + 1, cz + 16, silverCrest, MAT_METAL);
  g.box(ex - 1, ey - 2, cz + 15, ex + 1, ey + 2, cz + 16, silverCrest, MAT_METAL);
  g.set(ex, ey, cz + 16, agedBrass(ex, ey, cz + 16), MAT_METAL);

  /* 2. 经典斜跨额角至左颊并环绕后脑的贴合皮系带与脑后黄铜调紧扣 */
  for (let deg = 0; deg < 360; deg += 3) {
    const rad = (deg * Math.PI) / 180;
    /* 斜平面倾角：右侧（+sin）偏高（y = 55），左侧（-sin）偏低（y = 44） */
    const tiltY = Math.round(49.5 + Math.sin(rad + 0.45) * 6.5);
    const rx = 11.8;
    const rz = 12.8;
    const sx = Math.round(cx + Math.sin(rad) * rx);
    const sz = Math.round(cz + Math.cos(rad) * rz);
    g.box(sx - 1, tiltY - 1, sz - 1, sx + 1, tiltY + 1, sz + 1, strapTan, MAT_MATTE);
  }
  g.box(cx - 4, 46, cz - 14, cx, 51, cz - 12, agedBrass, MAT_METAL);

  /* 脑后多余皮带短垂尾 */
  drape(
    g,
    2,
    14,
    (iu, iv) => [cx - 3 + iu, 46 - iv, cz - 14 - Math.round(Math.sin((iv / 14) * Math.PI))],
    stitchEdge,
    MAT_MATTE
  );
  weldDrapeSheet(g, 2, 14, [0, 0, 1], strapTan, MAT_MATTE);

  return finalizePart2Garment(id, g, ctx);
}

/* ============================================================================
 * 第四组：八款高辨识度三维立体分缕层次发型簇（c6_rc_hair_*）
 * ========================================================================== */

/**
 * 29. c6_rc_hair_high_ponytail（高束马尾）
 * 饱满立体头顶发壳配轻盈碎刘海与鬓角修颜发绺，后脑高位以副色绯红发带及黄铜发箍高束，
 * 向后喷涌垂落富有S形动感弧度的分层长马尾发束。
 */
function buildHairHighPonytail(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x4f3222, 0xa6342e);
  const vs = 0.0058;
  const g = grid(66, 94, 78, vs);
  const cx = 33;
  const cz = 43;

  const hairMain = qPaint('fur', priHex, 2, 2, 2);
  const hairLight = qPaint('silk', shadeColorHex(priHex, 1.24), 2, 2, 2);
  const hairDark = qPaint('fur', shadeColorHex(priHex, 0.72), 2, 2, 2);
  const ribbonSilk = qPaint('silk', secHex, 2, 2, 2);
  const brassCuff = paint('metal', 0xd6a646);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 68 });
  sculptLayeredHairCranium(g, cx, cz, {
    yBase: 40,
    yCrown: 78,
    rx: 13.5,
    rz: 14.5,
    partXOffset: 0,
    hairBaseFn: hairMain,
    hairLightFn: hairLight,
    hairDarkFn: hairDark,
  });

  /* 额前空气感三缕碎刘海与双鬓垂绺 */
  for (const bxOff of [-5, 0, 5]) {
    strand(
      g,
      [
        [cx + bxOff, 71, cz + 12],
        [cx + bxOff + (bxOff < 0 ? -1 : 1), 62, cz + 15],
        [cx + bxOff, 54, cz + 15],
      ],
      hairLight,
      2.2,
      MAT_MATTE
    );
  }
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 12, 62, cz + 6],
        [cx + s * 13, 46, cz + 8],
        [cx + s * 11, 34, cz + 9],
      ],
      hairMain,
      2.0,
      MAT_MATTE
    );
  }

  /* 后脑高位收拢发根桥接球、黄铜束发箍与副色蝴蝶丝带结（与头壳深层咬合零断连） */
  g.ellipsoid(cx, 71, cz - 10, 5.6, 5.4, 5.6, hairMain, MAT_MATTE);
  g.ellipsoid(cx, 73, cz - 14, 4.6, 4.6, 3.8, ribbonSilk, MAT_MATTE);
  g.ellipsoid(cx, 74, cz - 16, 4.0, 4.0, 2.8, brassCuff, MAT_METAL);
  for (const s of [-1, 1]) {
    drape(
      g,
      3,
      22,
      (iu, iv) => [
        cx + s * (2 + iu + Math.round(iv * 0.16)),
        72 - iv,
        cz - 14 - Math.round(iv * 0.22),
      ],
      ribbonSilk,
      MAT_MATTE
    );
    weldDrapeSheet(g, 3, 22, [-s, 0, 0], hairDark, MAT_MATTE);
  }

  /* 高拱喷涌并呈S形垂至后颈以下的立体多缕长马尾（y = 14..86, z = 7..cz - 16） */
  for (const [xOff, rScale, colFn] of [
    [0, 1.0, hairLight],
    [-3.5, 0.82, hairMain],
    [3.5, 0.82, hairMain],
    [0, 0.75, hairDark],
  ]) {
    const pts = [];
    for (let k = 0; k <= 18; k += 1) {
      const t = k / 18;
      const py = Math.round(76 + Math.sin(t * Math.PI * 0.45) * 10 - Math.pow(t, 1.25) * 68);
      const pz = Math.round(cz - 17 - Math.sin(t * Math.PI * 0.85) * 16 - t * 4);
      const px = Math.round(cx + xOff * (0.6 + t * 0.9));
      pts.push([px, py, pz, (4.8 * (1 - Math.pow(t, 1.6) * 0.72)) * rScale]);
    }
    for (let k = 0; k < pts.length; k += 1) {
      const [px, py, pz, pr] = pts[k];
      g.ellipsoid(px, py, pz, pr, pr * 0.9, pr, colFn, MAT_MATTE);
    }
  }

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 30. c6_rc_hair_twin_braids（双编麻花）
 * 清晰中分发缝头顶发壳配八字柔顺刘海，双耳后方垂落两条颗粒饱满的三股交织立体麻花长辫，
 * 发尾系紧副色蔚蓝绸带与纯银圆珠。
 */
function buildHairTwinBraids(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xb88b4a, 0x355c8c);
  const vs = 0.0058;
  const g = grid(76, 92, 62, vs);
  const cx = 38;
  const cz = 31;

  const wheatHair = qPaint('fur', priHex, 2, 2, 2);
  const wheatLight = qPaint('silk', shadeColorHex(priHex, 1.2), 2, 2, 2);
  const wheatDark = qPaint('fur', shadeColorHex(priHex, 0.74), 2, 2, 2);
  const azureRibbon = qPaint('silk', secHex, 2, 2, 2);
  const silverBead = paint('metal', 0xdce4ee);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 68 });
  sculptLayeredHairCranium(g, cx, cz, {
    yBase: 40,
    yCrown: 78,
    rx: 13.8,
    rz: 14.5,
    partXOffset: 0,
    hairBaseFn: wheatHair,
    hairLightFn: wheatLight,
    hairDarkFn: wheatDark,
  });

  /* 中分八字柔顺弧形刘海 */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 2, 74, cz + 11],
        [cx + s * 8, 66, cz + 14],
        [cx + s * 12, 54, cz + 12],
      ],
      wheatLight,
      2.5,
      MAT_MATTE
    );
  }

  /* 左右双侧三股立体交错麻花长辫（y = 8..54） */
  for (const s of [-1, 1]) {
    const baseX = cx + s * 14;
    for (let knot = 0; knot <= 13; knot += 1) {
      const t = knot / 13;
      const ky = Math.round(52 - t * 34);
      const kz = Math.round(cz - 2 + t * 7);
      const kx = Math.round(baseX + s * Math.sin(t * Math.PI) * 2.5);
      const lobeSign = (knot & 1) ? 1 : -1;
      const r = 4.0 * (1 - t * 0.35);
      /* 左右交叠股瓣营造真实三股编发凹凸感 */
      g.ellipsoid(kx + lobeSign * 1.4, ky, kz, r, r * 0.85, r, lobeSign > 0 ? wheatLight : wheatHair, MAT_MATTE);
      g.ellipsoid(kx - lobeSign * 1.2, ky - 1, kz - 0.8, r * 0.9, r * 0.8, r * 0.9, wheatDark, MAT_MATTE);
    }

    /* 辫梢副色蔚蓝绸结、纯银坠珠与松散穗尖（y = 8..19，内侧轻搭模座底座确保单连通） */
    const tipX = baseX + s * 1;
    const tipZ = cz + 5;
    g.ellipsoid(tipX, 17, tipZ, 3.6, 2.2, 3.6, azureRibbon, MAT_MATTE);
    g.ellipsoid(tipX + s * 2, 17, tipZ + 2, 1.6, 1.6, 1.6, silverBead, MAT_METAL);
    strand(g, [[tipX, 16, tipZ], [tipX - s * 2, 8, tipZ - 1]], wheatLight, 2.4, MAT_MATTE);
    /* 丝带垂尾连接肩座侧面增强稳固度 */
    drape(
      g,
      2,
      10,
      (iu, iv) => [tipX - s * Math.round((iv / 10) * 6), 17 - iv, tipZ - 1 + iu],
      azureRibbon,
      MAT_MATTE
    );
    weldDrapeSheet(g, 2, 10, [-s, 0, 0], wheatDark, MAT_MATTE);
  }

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 31. c6_rc_hair_wavy_short（微卷短发）
 * 齐颌蓬松少年感微卷波波短发：多层次S形外翻卷翘发束环绕两鬓与后颈，
 * 头顶嵌入副色翠绿编织发箍，右鬓别一枚精致黄铜双股一字发夹。
 */
function buildHairWavyShort(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x7d3b27, 0x3b7a62);
  const vs = 0.0054;
  const g = grid(70, 80, 64, vs);
  const cx = 35;
  const cz = 32;

  const auburnMain = qPaint('fur', priHex, 2, 2, 2);
  const auburnLight = qPaint('silk', shadeColorHex(priHex, 1.24), 2, 2, 2);
  const auburnDark = qPaint('fur', shadeColorHex(priHex, 0.72), 2, 2, 2);
  const emeraldBand = qPaint('silk', secHex, 2, 2, 2);
  const brassClip = paint('metal', 0xd6a646);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 64 });
  sculptLayeredHairCranium(g, cx, cz, {
    yBase: 36,
    yCrown: 74,
    rx: 14.2,
    rz: 15.0,
    partXOffset: -4,
    hairBaseFn: auburnMain,
    hairLightFn: auburnLight,
    hairDarkFn: auburnDark,
  });

  /* 环绕两侧与脑后的十束S形蓬松微卷发绺（y = 32..68） */
  for (let deg = 35; deg <= 325; deg += 26) {
    const rad = (deg * Math.PI) / 180;
    const pts = [];
    for (let k = 0; k <= 10; k += 1) {
      const t = k / 10;
      const wave = Math.sin(t * Math.PI * 2.2) * 2.4;
      const r = 13.8 + wave + (t > 0.75 ? (t - 0.75) * 8 : 0);
      const lx = Math.round(cx + Math.sin(rad) * r);
      const lz = Math.round(cz + Math.cos(rad) * (r * 1.04));
      const ly = Math.round(64 - t * 30);
      pts.push([lx, ly, lz]);
    }
    strand(g, pts, (deg % 52 === 0) ? auburnLight : auburnMain, 2.3, MAT_MATTE);
  }

  /* 微卷轻盈斜刘海 */
  strand(
    g,
    [
      [cx - 4, 71, cz + 12],
      [cx + 3, 64, cz + 15],
      [cx + 8, 56, cz + 15],
    ],
    auburnLight,
    2.4,
    MAT_MATTE
  );

  /* 穿过蓬松卷发顶部的副色翠绿编织发带与鬓边黄铜发夹 */
  for (let deg = -82; deg <= 82; deg += 4) {
    const rad = (deg * Math.PI) / 180;
    const bx = Math.round(cx + Math.sin(rad) * 14.8);
    const by = Math.round(52 + Math.cos(rad) * 22.8);
    g.box(bx - 1, by - 1, cz + 1, bx + 1, by + 1, cz + 4, emeraldBand, MAT_MATTE);
  }
  g.box(cx + 12, 54, cz + 8, cx + 16, 56, cz + 12, brassClip, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 32. c6_rc_hair_shoulder_long（披肩长发）
 * 半拢式柔顺分层披肩银长发：脑后上层发绺收拢于纯银雕花发扣与副色青瓷丝带结，
 * 下层长发如瀑布般分缕披覆肩背，两鬓垂落修长精灵感鬓发。
 */
function buildHairShoulderLong(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0xcfd6de, 0x588a78);
  const vs = 0.0058;
  const g = grid(74, 94, 66, vs);
  const cx = 37;
  const cz = 34;

  const silverHair = qPaint('silk', priHex, 2, 2, 2);
  const hairHighlight = qPaint('silk', shadeColorHex(priHex, 1.15), 2, 2, 2);
  const hairShadow = qPaint('fur', shadeColorHex(priHex, 0.76), 2, 2, 2);
  const celadonRibbon = qPaint('silk', secHex, 2, 2, 2);
  const silverBarrette = paint('metal', 0xe2ebf5);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 68 });
  sculptLayeredHairCranium(g, cx, cz, {
    yBase: 40,
    yCrown: 78,
    rx: 13.8,
    rz: 14.6,
    partXOffset: 0,
    hairBaseFn: silverHair,
    hairLightFn: hairHighlight,
    hairDarkFn: hairShadow,
  });

  /* 1. 披覆后背与双肩的多褶分层长发帘（drape + weldDrapeSheet, y = 10..68） */
  drape(
    g,
    30,
    46,
    (iu, iv) => {
      const u = (iu / 30) * 2 - 1;
      const t = iv / 46;
      const theta = u * 1.35;
      const radX = 13.5 + t * 6.5;
      const radZ = 14.0 + Math.sin(t * Math.PI) * 3.0 + Math.cos(u * Math.PI * 5) * 1.4;
      /* V形碎发层次尾端 */
      const vDrop = (1 - Math.abs(u)) * 7;
      const px = clampCoord(cx + Math.sin(theta) * radX, 4, 69);
      const pz = clampCoord(cz - Math.cos(theta) * radZ, 4, 60);
      const py = clampCoord(64 - t * 47 - vDrop * t, 8, 70);
      return [px, py, pz];
    },
    (x, y, z) => (((x >> 2) & 1) ? silverHair(x, y, z) : hairHighlight(x, y, z)),
    MAT_MATTE
  );
  weldDrapeSheet(g, 30, 46, [0, 0, 1], hairShadow, MAT_MATTE);

  /* 2. 两鬓垂至锁骨前方的修颜长发丝（y = 18..68） */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 11, 68, cz + 9],
        [cx + s * 13, 50, cz + 12],
        [cx + s * 12, 32, cz + 13],
        [cx + s * 10, 18, cz + 11],
      ],
      hairHighlight,
      2.2,
      MAT_MATTE
    );
    /* 与颈座轻触连接防止发尖悬空 */
    strand(g, [[cx + s * 10, 18, cz + 11], [cx + s * 7, 16, cz + 6]], hairShadow, 1.4, MAT_MATTE);
  }

  /* 3. 后脑半拢发束、纯银雕花横夹与垂落青瓷色长丝带（y = 26..60, z = cz - 17） */
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 12, 62, cz - 4], [cx + s * 5, 57, cz - 15], [cx, 56, cz - 16]], hairHighlight, 2.0, MAT_MATTE);
  }
  g.box(cx - 5, 54, cz - 18, cx + 5, 58, cz - 16, silverBarrette, MAT_METAL);
  for (const s of [-1, 1]) {
    drape(
      g,
      3,
      28,
      (iu, iv) => [cx + s * (2 + iu + Math.round(iv * 0.15)), 54 - iv, cz - 18 - Math.round(Math.sin((iv / 28) * Math.PI) * 1.5)],
      celadonRibbon,
      MAT_MATTE
    );
    weldDrapeSheet(g, 3, 28, [0, 0, 1], silverHair, MAT_MATTE);
  }

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 33. c6_rc_hair_wolftail_shag（狼尾碎发）
 * 边塞游侠上短下长不羁狼尾碎发：头顶蓬松碎刺发束，两侧外翘羽毛感碎鬓，
 * 后颈以副色铁锈红窄皮绳与黑铁方扣低束一簇劲挺外翻狼尾。
 */
function buildHairWolftailShag(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x262930, 0x85442b);
  const vs = 0.0056;
  const g = grid(70, 88, 70, vs);
  const cx = 35;
  const cz = 36;

  const ravenShag = qPaint('fur', priHex, 2, 2, 2);
  const shagTip = qPaint('silk', shadeColorHex(priHex, 1.32), 2, 2, 2);
  const shagDeep = qPaint('fur', shadeColorHex(priHex, 0.72), 2, 2, 2);
  const rustCord = qPaint('fur', secHex, 2, 2, 2);
  const darkIronBuckle = paint('metal', 0x454d59);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 64 });
  sculptLayeredHairCranium(g, cx, cz, {
    yBase: 36,
    yCrown: 74,
    rx: 13.6,
    rz: 14.5,
    partXOffset: 3,
    hairBaseFn: ravenShag,
    hairLightFn: shagTip,
    hairDarkFn: shagDeep,
  });

  /* 1. 头顶打薄蓬松刺状碎发簇（拉升至 y = 82）与野生感锯齿碎刘海 */
  for (const [dx, dz, dh] of [
    [-5, -2, 7],
    [2, 0, 8],
    [6, -4, 6],
    [-2, -7, 7],
    [0, 5, 5],
  ]) {
    strand(
      g,
      [
        [cx + dx, 72, cz + dz],
        [cx + dx + (dx < 0 ? -2 : 2), 74 + dh, cz + dz - 3],
      ],
      shagTip,
      2.2,
      MAT_MATTE
    );
  }
  for (const bx of [-7, -2, 3, 8]) {
    strand(g, [[cx + bx, 70, cz + 11], [cx + bx - 1, 56 + (Math.abs(bx) % 3) * 2, cz + 15]], ravenShag, 1.9, MAT_MATTE);
  }

  /* 2. 耳下与下颌两侧向外潇洒飞翘的三层羽毛碎发尖（x = 12..58, y = 30..56） */
  for (const s of [-1, 1]) {
    for (const [yStart, flareX, zOff] of [
      [56, 19, 6],
      [48, 21, 1],
      [40, 20, -5],
    ]) {
      strand(
        g,
        [
          [cx + s * 12, yStart, cz + zOff],
          [cx + s * 16, yStart - 7, cz + zOff - 1],
          [cx + s * flareX, yStart - 10, cz + zOff - 3],
        ],
        shagTip,
        2.0,
        MAT_MATTE
      );
    }
  }

  /* 3. 后颈渐变收束狼尾根部、副色铁锈红缠绳结带、黑铁方扣与三叉劲挺外翻狼尾 */
  strand(
    g,
    [
      [cx, 44, cz - 10],
      [cx, 36, cz - 14],
    ],
    shagDeep,
    4.6,
    MAT_MATTE
  );
  for (const [xSpread, yEnd, zEnd] of [
    [0, 12, 10],
    [-6, 15, 12],
    [6, 15, 12],
  ]) {
    strand(
      g,
      [
        [cx, 36, cz - 14],
        [cx + Math.round(xSpread * 0.5), 23, cz - 20],
        [cx + xSpread, yEnd, zEnd],
      ],
      xSpread === 0 ? shagTip : ravenShag,
      2.5,
      MAT_MATTE
    );
  }
  /* 外层包裹可见副色皮绳圈、双侧挑染发尾与黑铁固定方扣 */
  g.ellipsoid(cx, 36, cz - 14, 5.4, 2.8, 4.2, rustCord, MAT_MATTE);
  strand(g, [[cx - 4, 35, cz - 15], [cx - 8, 25, cz - 18]], rustCord, 1.4, MAT_MATTE);
  strand(g, [[cx + 4, 35, cz - 15], [cx + 8, 25, cz - 18]], rustCord, 1.4, MAT_MATTE);
  g.box(cx - 2, 34, cz - 19, cx + 2, 38, cz - 17, darkIronBuckle, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 34. c6_rc_hair_woodpin_updo（木簪盘发）
 * 端庄乌黑光泽挽发配饱满八字盘发髻：发髻根部缠绕副色梅紫细丝带，
 * 横向贯穿一支长雕花檀木发簪，簪首镶嵌纯银莲托与青晶灯坠。
 */
function buildHairWoodpinUpdo(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x222026, 0x7d3b5e);
  const vs = 0.0054;
  const g = grid(74, 82, 66, vs);
  const cx = 37;
  const cz = 34;

  const ebonyHair = qPaint('silk', priHex, 2, 2, 2);
  const glossSheen = qPaint('silk', shadeColorHex(priHex, 1.45), 2, 2, 2);
  const hairDeep = qPaint('fur', shadeColorHex(priHex, 0.75), 2, 2, 2);
  const plumRibbon = qPaint('silk', secHex, 2, 2, 2);
  const carvedSandalwood = qPaint('timber', 0x7c4f30, 2, 2, 2);
  const silverMount = paint('metal', 0xdbe4ef);
  const cyanJewel = paint('glaze', 0x4fd1c5);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 64 });
  sculptLayeredHairCranium(g, cx, cz, {
    yBase: 36,
    yCrown: 74,
    rx: 13.5,
    rz: 14.4,
    partXOffset: 0,
    hairBaseFn: ebonyHair,
    hairLightFn: glossSheen,
    hairDarkFn: hairDeep,
  });

  /* 温婉斜梳鬓发与耳前微卷细丝 */
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 3, 72, cz + 12],
        [cx + s * 10, 65, cz + 13],
        [cx + s * 13, 52, cz + 9],
        [cx + s * 12, 38, cz + 10],
      ],
      glossSheen,
      2.1,
      MAT_MATTE
    );
  }

  /* 脑后饱满双环盘绕大发髻（y = 48..70, z = 10..21）与副色梅紫缠髻织带 */
  for (let deg = 0; deg < 360; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    const bx = cx + Math.cos(rad) * 7.2;
    const by = 59 + Math.sin(rad) * 6.4;
    g.ellipsoid(bx, by, cz - 16, 3.6, 3.6, 3.4, (deg % 36 < 18) ? glossSheen : ebonyHair, MAT_MATTE);
    /* 外圈副色梅紫丝带护圈 */
    const rx = Math.round(cx + Math.cos(rad) * 9.2);
    const ry = Math.round(59 + Math.sin(rad) * 8.2);
    g.box(rx - 1, ry - 1, cz - 15, rx + 1, ry + 1, cz - 13, plumRibbon, MAT_MATTE);
  }
  g.ellipsoid(cx, 59, cz - 17, 4.5, 4.0, 3.2, ebonyHair, MAT_MATTE);

  /* 丝带短垂穗 */
  drape(
    g,
    4,
    20,
    (iu, iv) => [cx - 2 + iu, 51 - iv, cz - 15 - Math.round(Math.sin((iv / 20) * Math.PI))],
    plumRibbon,
    MAT_MATTE
  );
  weldDrapeSheet(g, 4, 20, [0, 0, 1], ebonyHair, MAT_MATTE);

  /* 横穿发髻的恒定雕花檀木长发簪与青晶银托簪首（x = 10..64, y = 56..63, z = cz - 17） */
  strand(g, [[11, 56, cz - 17], [cx, 59, cz - 17], [60, 62, cz - 17]], carvedSandalwood, 1.4, MAT_METAL);
  g.ellipsoid(61, 62, cz - 17, 2.4, 2.4, 2.4, silverMount, MAT_METAL);
  g.ellipsoid(64, 63, cz - 17, 2.6, 2.6, 2.6, cyanJewel, MAT_METAL);
  /* 簪首垂挂单连通纯银短坠珠 */
  g.box(64, 56, cz - 17, 64, 62, cz - 17, silverMount, MAT_METAL);
  g.ellipsoid(64, 55, cz - 17, 1.5, 1.8, 1.5, cyanJewel, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 35. c6_rc_hair_sidepart_fringe（侧分刘海）
 * 三七斜分干练层次短发：右侧清晰斜发缝，大片立体弧形碎刘海自然斜扫过前额，
 * 右鬓点缀副色象牙丝带结与双道星金一字发卡，后颈修出利落渐变发脚。
 */
function buildHairSidepartFringe(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x3b2a22, 0xd9c79e);
  const vs = 0.0054;
  const g = grid(66, 80, 64, vs);
  const cx = 33;
  const cz = 32;

  const espressoHair = qPaint('fur', priHex, 2, 2, 2);
  const hairSheen = qPaint('silk', shadeColorHex(priHex, 1.28), 2, 2, 2);
  const hairShadow = qPaint('fur', shadeColorHex(priHex, 0.72), 2, 2, 2);
  const ivoryRibbon = qPaint('silk', secHex, 2, 2, 2);
  const starGold = paint('metal', 0xe0b24c);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 64 });
  sculptLayeredHairCranium(g, cx, cz, {
    yBase: 34,
    yCrown: 74,
    rx: 13.6,
    rz: 14.5,
    partXOffset: -6,
    hairBaseFn: espressoHair,
    hairLightFn: hairSheen,
    hairDarkFn: hairShadow,
  });

  /* 三七斜扫立体大片弧形刘海（drape + weldDrapeSheet, 从 x = cx - 6 斜扫至 cx + 12, y = 51..72） */
  drape(
    g,
    18,
    16,
    (iu, iv) => {
      const u = iu / 18;
      const v = iv / 16;
      const px = clampCoord(cx - 6 + u * 19, 12, 54);
      /* 斜切不对称刘海下缘：左侧高，向右侧眼角斜垂修饰脸型 */
      const maxDrop = 7 + u * 12;
      const py = clampCoord(71 - v * maxDrop, 48, 73);
      const pz = clampCoord(cz + 14.8 - Math.pow((px - cx) / 13, 2) * 3.2, 20, 50);
      return [px, py, pz];
    },
    (x, y, z) => (((x + y) % 5 === 0) ? hairSheen(x, y, z) : espressoHair(x, y, z)),
    MAT_MATTE
  );
  weldDrapeSheet(g, 18, 16, [0, 0, -1], hairShadow, MAT_MATTE);

  /* 后颈与两鬓层次收拢碎发尾 */
  for (let dx = -9; dx <= 9; dx += 3) {
    strand(g, [[cx + dx, 40, cz - 13], [cx + dx, 29, cz - 12]], hairShadow, 1.8, MAT_MATTE);
  }
  strand(g, [[cx + 12, 60, cz + 7], [cx + 13, 40, cz + 9]], espressoHair, 2.1, MAT_MATTE);

  /* 分缝侧（cx - 12）鬓角别着的副色象牙丝带蝴蝶小片与双道星金发夹 */
  g.box(cx - 15, 55, cz + 5, cx - 12, 61, cz + 10, ivoryRibbon, MAT_MATTE);
  g.box(cx - 16, 58, cz + 6, cx - 12, 59, cz + 11, starGold, MAT_METAL);
  g.box(cx - 16, 55, cz + 5, cx - 12, 56, cz + 10, starGold, MAT_METAL);

  return finalizePart2Garment(id, g, ctx);
}

/**
 * 36. c6_rc_hair_fluffy_curled_bun（蓬松卷髻）
 * 俏皮双侧高挽蓬松卷云丸子双髻：中分发壳两侧耸立螺旋纹理饱满双圆发团，
 * 发根缠绕副色琥珀发圈、垂落双飘带并缀有星金小铃珠，脸颊两侧垂下弹性螺旋卷发绺。
 */
function buildHairFluffyCurledBun(id, ctx) {
  const { priHex, secHex } = resolveGarmentDyes(ctx, 0x9e5230, 0xe3b354);
  const vs = 0.0054;
  const g = grid(84, 84, 62, vs);
  const cx = 42;
  const cz = 31;

  const gingerHair = qPaint('fur', priHex, 2, 2, 2);
  const gingerLight = qPaint('silk', shadeColorHex(priHex, 1.22), 2, 2, 2);
  const gingerDark = qPaint('fur', shadeColorHex(priHex, 0.74), 2, 2, 2);
  const amberRibbon = qPaint('silk', secHex, 2, 2, 2);
  const goldBead = paint('metal', 0xe6b84c);

  sculptMannequinHeadBust(g, cx, cz, { yTop: 64 });
  sculptLayeredHairCranium(g, cx, cz, {
    yBase: 36,
    yCrown: 73,
    rx: 13.6,
    rz: 14.4,
    partXOffset: 0,
    hairBaseFn: gingerHair,
    hairLightFn: gingerLight,
    hairDarkFn: gingerDark,
  });

  /* 额前甜美微卷齐眉碎刘海 */
  for (const bx of [-6, -2, 2, 6]) {
    strand(g, [[cx + bx, 70, cz + 11], [cx + bx, 59, cz + 15]], gingerLight, 2.1, MAT_MATTE);
  }

  /* 左右双侧高挽蓬松螺旋卷云大丸子发髻（bx = cx ± 16, by = 69, bz = cz - 2） */
  for (const s of [-1, 1]) {
    const bx = cx + s * 16;
    const by = 69;
    const bz = cz - 2;

    /* 副色琥珀发圈底座连接头壳与丸子髻 */
    g.ellipsoid(cx + s * 12, 66, bz, 4.5, 4.5, 4.5, amberRibbon, MAT_MATTE);

    /* 蓬松卷云丸子团（叠加螺旋发瓣增强饱满软弹质感，最高达 y = 78） */
    g.ellipsoid(bx, by, bz, 7.6, 7.8, 7.6, gingerHair, MAT_MATTE);
    for (let deg = 0; deg < 360; deg += 45) {
      const rad = (deg * Math.PI) / 180;
      g.ellipsoid(
        bx + s * 2 + Math.cos(rad) * 3.8,
        by + Math.sin(rad) * 3.8,
        bz + Math.sin(rad * 2) * 2.5,
        3.2,
        3.2,
        3.2,
        (deg % 90 === 0) ? gingerLight : gingerHair,
        MAT_MATTE
      );
    }

    /* 发髻下方星金铃铛珠扣与副色飘带（drape + weldDrapeSheet） */
    g.ellipsoid(cx + s * 14, 61, bz + 4, 2.0, 2.0, 2.0, goldBead, MAT_METAL);
    drape(
      g,
      3,
      24,
      (iu, iv) => [
        clampCoord(cx + s * (15 + iu), 4, 79),
        62 - iv,
        bz - 1 + Math.round(Math.sin((iv / 24) * Math.PI) * 2),
      ],
      amberRibbon,
      MAT_MATTE
    );
    weldDrapeSheet(g, 3, 24, [-s, 0, 0], gingerDark, MAT_MATTE);

    /* 两颊垂落的螺旋微卷龙须鬓发绺 */
    strand(
      g,
      [
        [cx + s * 12, 60, cz + 8],
        [cx + s * 14, 48, cz + 11],
        [cx + s * 12, 36, cz + 12],
        [cx + s * 13, 28, cz + 10],
      ],
      gingerLight,
      1.9,
      MAT_MATTE
    );
  }

  return finalizePart2Garment(id, g, ctx);
}

/* ============================================================================
 * PART 2 第三代规格注册表与契约升级包装器（后十八项 -> 整包 36/36 满贯收官）
 * ========================================================================== */

export const PART2_ROUTE_C_SPECS = Object.freeze({
  // 2 件远行背囊行具
  c6_rc_pack_oxhide_rucksack: { vs: 0.0074, span: [56, 80, 41], build: buildPackOxhideRucksack },
  c6_rc_pack_march_bedroll: { vs: 0.0074, span: [61, 75, 36], build: buildPackMarchBedroll },

  // 4 件耳饰与种族角饰
  c6_rc_ear_brass_drop: { vs: 0.005, span: [55, 73, 21], build: buildEarBrassDrop },
  c6_rc_ear_cyan_crystal_stud: { vs: 0.005, span: [51, 69, 23], build: buildEarCyanCrystalStud },
  c6_rc_horn_carved_cuff: { vs: 0.0056, span: [71, 78, 27], build: buildHornCarvedCuff },
  c6_rc_horn_twin_buckle_trim: { vs: 0.0056, span: [69, 78, 27], build: buildHornTwinBuckleTrim },

  // 4 件战术与神秘面具眼罩
  c6_rc_mask_half_carved_wood: { vs: 0.0054, span: [35, 74, 32], build: buildMaskHalfCarvedWood },
  c6_rc_mask_crowbeak_leather: { vs: 0.0056, span: [31, 71, 59], build: buildMaskCrowbeakLeather },
  c6_rc_mask_ironmesh_guard: { vs: 0.0054, span: [31, 69, 32], build: buildMaskIronmeshGuard },
  c6_rc_face_angled_eyepatch: { vs: 0.0054, span: [31, 65, 32], build: buildFaceAngledEyepatch },

  // 8 款三维立体层次发型簇
  c6_rc_hair_high_ponytail: { vs: 0.0058, span: [31, 81, 56], build: buildHairHighPonytail },
  c6_rc_hair_twin_braids: { vs: 0.0058, span: [42, 79, 31], build: buildHairTwinBraids },
  c6_rc_hair_wavy_short: { vs: 0.0054, span: [39, 77, 38], build: buildHairWavyShort },
  c6_rc_hair_shoulder_long: { vs: 0.0058, span: [41, 79, 36], build: buildHairShoulderLong },
  c6_rc_hair_wolftail_shag: { vs: 0.0056, span: [47, 85, 45], build: buildHairWolftailShag },
  c6_rc_hair_woodpin_updo: { vs: 0.0054, span: [57, 75, 36], build: buildHairWoodpinUpdo },
  c6_rc_hair_sidepart_fringe: { vs: 0.0054, span: [32, 75, 30], build: buildHairSidepartFringe },
  c6_rc_hair_fluffy_curled_bun: { vs: 0.0054, span: [50, 77, 32], build: buildHairFluffyCurledBun },
});

export const PART2_ROUTE_C_IDS = Object.freeze(Object.keys(PART2_ROUTE_C_SPECS));

export function buildRouteCPart2V3(id, ctx = {}) {
  const cfg = PART2_ROUTE_C_SPECS[id];
  if (!cfg) {
    throw new Error(`Unknown Route C Part 2 V3 garment id: ${id}`);
  }
  return cfg.build(id, ctx);
}

export function upgradeRouteCPart2Entry(entry, spec) {
  const cfg = PART2_ROUTE_C_SPECS[entry.id];
  if (!cfg) {
    return entry;
  }

  return upgrade(entry, buildRouteCPart2V3, cfg.vs, cfg.span, {
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = buildRouteCPart2V3(entry.id, ctx);
      const obj = handle.object3D;
      obj.isGroup = true;
      obj.slot = spec.slot;
      obj.shellLayer = spec.shellLayer;
      obj.shellOffsetMeters = spec.shellOffsetMeters;
      obj.domain = 'wardrobe';
      obj.category = 'garment';
      obj.hybridRenderHints = entry.hybridRenderHints;
      obj.voxelStats = {
        voxelSizeMeters: cfg.vs,
        solidVoxels: handle.stats.solidVoxels,
        vertexCount: handle.stats.vertexCount,
        triangleCount: handle.stats.triangleCount,
        quadCount: handle.stats.quadCount,
        drawCalls: handle.stats.drawCalls,
        hasBakedAO: true,
        boundsMinY: handle.bounds.min.y,
        boundsMaxY: handle.bounds.max.y,
      };
      if (Array.isArray(obj.buffers)) {
        obj.mesh = {
          geometryMode: 'greedy_micro_voxel',
          usesSmoothPrimitives: false,
          hasBakedAO: true,
          voxelSizeMeters: cfg.vs,
          totalVertices: handle.stats.vertexCount,
          drawCallCount: handle.stats.drawCalls,
          subMeshes: obj.buffers.map((buf) => ({
            materialKey: buf.materialKey,
            channelRole: buf.materialKey === MAT_METAL ? 'fixed_trim' : 'dyeable_primary_secondary',
            vertexCount: buf.vertexCount,
            colors: buf.colors,
          })),
        };
      }
      obj.userData = {
        ...obj.userData,
        assetId: entry.id,
        slot: spec.slot,
        shellLayer: spec.shellLayer,
        shellOffsetMeters: spec.shellOffsetMeters,
        hybridRenderHints: entry.hybridRenderHints,
        voxelStats: obj.voxelStats,
        hasBakedAO: true,
      };

      if (ctx.scope) {
        _routeCPart2ScopeSeq += 1;
        const handleId = `v3_p2_${entry.id}_${_routeCPart2ScopeSeq}`;
        let tracked = null;
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.track === 'function') {
          tracked = ctx.scope.track(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          const raw = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(raw);
          handle.dispose = () => {
            cancel?.();
            raw();
          };
        }
        if (tracked) {
          const raw = handle.dispose.bind(handle);
          handle.dispose = () => {
            raw();
            const t = tracked;
            tracked = null;
            if (t && !t.disposed && typeof t.dispose === 'function') {
              t.dispose();
            }
          };
        }
      }

      return handle;
    },
  });
}
