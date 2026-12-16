/**
 * @file src/content/packs/relics_artifacts/music_arts_and_collectibles/mastercraftPart2.js
 * Wave 16 Carbon-08 慢生活文化乐器与茶咖香道雅器包后半卷全量 V3 精雕模块（Part 2 of 2，18 项 -> 整包 36/36 收官）：
 *   - A 组 12 件各族慢生活可演奏乐器（weapon_tool，vs <= 0.010m，跨度 >= 16x48x8，0 DISCONNECTED）：
 *     白桦木排箫、草原马头琴、矮人低音号、椰壳拨弦琴、便携管风琴、银铃手摇鼓、
 *     晶弦暗竖琴、欢快木短笛、牛角长战号、发条手摇琴、梨木曲琵琶、青铜编钟架
 *   - B 组 6 件茶咖甜点与香道棋筹雅器（prop / relic，vs <= 0.008m，跨度 >= 24x12x20，max <= 1.18m，<= 3 DC）：
 *     黄铜虹吸壶、银托冰茶组、双耳铜暖壶、绘金点心架、铁艺香薰炉、竹筹记分盘
 */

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

export { MASTER };

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_gem';

/* ==========================================================================
 * 公共几何、无间隙悬垂焊接与收藏展座辅助函数
 * ========================================================================== */

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function coarsePaint(kind, hex, step = 2) {
  const fn = paint(kind, hex);
  return (x, y, z) =>
    fn(
      Math.floor(x / step) * step,
      Math.floor(y / step) * step,
      Math.floor(z / step) * step
    );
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

function buildCollectorPlinth(g, x0, x1, z0, z1, woodDark, woodMid, brass, velvet) {
  g.box(x0 + 2, 0, z0 + 2, x1 - 2, 3, z1 - 2, woodDark);
  for (const fx of [x0, x1 - 5]) {
    for (const fz of [z0, z1 - 5]) {
      g.box(fx, 0, fz, fx + 5, 4, fz + 5, woodDark);
      g.box(fx, 1, fz, fx + 5, 2, fz + 5, brass, MAT_METAL);
    }
  }
  g.box(x0 + 1, 4, z0 + 1, x1 - 1, 7, z1 - 1, woodMid);
  if (velvet) {
    g.box(x0 + 4, 7, z0 + 4, x1 - 4, 8, z1 - 4, velvet);
  }
  const midX = Math.round((x0 + x1) * 0.5);
  g.box(midX - 6, 3, z1 - 1, midX + 6, 5, z1, brass, MAT_METAL);
}

function sweepTube(g, pts, colorFn, mat = MAT_MATTE) {
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 2.0));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const r = a[3] + (b[3] - a[3]) * t;
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t,
        r,
        r,
        r,
        colorFn,
        mat
      );
    }
  }
}

function finalizeCollectible(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

/* ==========================================================================
 * A 组：12 件各族慢生活可演奏乐器（category: weapon_tool，vs <= 0.010m，跨度 >= 16x48x8）
 * ========================================================================== */

// 1. 白桦木排箫 (c11_col_birch_carved_panpipes)
function buildBirchCarvedPanpipes(id, ctx) {
  const g = grid(70, 80, 36, 0.0062);
  const walnutDark = paint('timber', 0x3b2418);
  const walnutMid = paint('timber', 0x613d28);
  const emeraldVelvet = paint('silk', 0x245e49);
  const birchCream = paint('plaster', 0xe8e0cf);
  const birchBark = paint('timber', 0xc7bba4);
  const bambooBand = paint('thatch', 0x6c8a52);
  const beeswax = paint('glaze', 0xdfa63c);
  const celadonJade = paint('glaze', 0x7fc4ad);
  const coralSilk = paint('silk', 0xb83734);
  const brass = coarsePaint('metal', 0xd6a442, 2);

  buildCollectorPlinth(g, 6, 63, 6, 29, walnutDark, walnutMid, brass, emeraldVelvet);

  // 左右雕花胡桃木音架立柱（y = 8..44）
  for (const [px, topY] of [[11, 36], [57, 46]]) {
    g.box(px - 1, 8, 15, px + 2, topY, 20, walnutDark);
    g.ellipsoid(px, topY + 1, 17.5, 2.4, 2.2, 2.4, celadonJade);
  }

  // 十二支长短递进的中空白桦木排箫音管（x = 14..55，最高达 y = 74 >= 48）
  for (let i = 0; i < 12; i += 1) {
    const cx = 15 + i * 3.5;
    const botY = 14 + Math.floor(i * 0.7);
    const topY = 44 + Math.round(i * 2.7);
    const pipeCol = (i & 1) === 0 ? birchCream : birchBark;
    for (let y = botY; y <= topY; y += 1) {
      const rOuter = 2.0;
      const rInner = y >= topY - 4 ? 0.9 : 0;
      for (let dz = -2; dz <= 2; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const d = Math.hypot(dx, dz);
          if (d > rOuter || (rInner > 0 && d < rInner)) continue;
          const isWax = y <= botY + 2;
          g.set(
            Math.round(cx + dx),
            y,
            18 + dz,
            isWax ? beeswax(cx + dx, y, 18 + dz) : pipeCol(cx + dx, y, 18 + dz),
            MAT_MATTE
          );
        }
      }
    }
  }

  // 双道翠竹藤丝横束夹板与青玉饰扣（y = 28..31 与 y = 41..44，将 12 管与左右立架焊为单连通整体）
  g.box(10, 28, 14, 59, 31, 21, bambooBand);
  g.box(22, 41, 14, 59, 44, 21, bambooBand);
  for (const jx of [18, 34, 50]) {
    g.box(jx - 1, 29, 21, jx + 1, 30, 22, celadonJade);
  }
  g.box(38, 42, 21, 41, 43, 22, celadonJade);

  // 侧悬珊瑚红编织丝穗（drape + weldLatestDrape）
  drape(
    g,
    2,
    18,
    (iu, iv) => [
      clampInt(9 + iu, 4, 65),
      clampInt(28 - iv, 8, 29),
      clampInt(18 + Math.sin((iv / 18) * Math.PI) * 1.6, 6, 30),
    ],
    coralSilk,
    MAT_MATTE
  );
  weldLatestDrape(g, 2, 18, [1, 0, 0], coralSilk, MAT_MATTE);

  return finalizeCollectible(id, g, ctx);
}

// 2. 草原马头琴 (c11_col_steppe_horsehead_fiddle)
function buildSteppeHorseheadFiddle(id, ctx) {
  const g = grid(62, 118, 38, 0.0076);
  const cx = 30;
  const cz = 18;

  const walnutDark = paint('timber', 0x3a2317);
  const pearwood = paint('timber', 0x7c4b2b);
  const crimsonVelvet = paint('silk', 0x821e28);
  const sheepskin = paint('plaster', 0xebe2ce);
  const cinnabar = paint('silk', 0xb8352f);
  const ebony = paint('timber', 0x201c1a);
  const bambooBow = paint('thatch', 0x8fa15c);
  const brass = coarsePaint('metal', 0xdca844, 2);
  const veinsilver = paint('metal', 0xd8e3ee);

  buildCollectorPlinth(g, 8, 53, 6, 31, walnutDark, pearwood, brass, crimsonVelvet);
  // 托琴木鞍座（y = 8..16）
  g.box(cx - 10, 8, cz - 4, cx - 7, 16, cz + 4, walnutDark);
  g.box(cx + 7, 8, cz - 4, cx + 10, 16, cz + 4, walnutDark);
  g.box(cx - 2, 8, cz - 3, cx + 2, 14, cz + 2, walnutDark);

  // 梯形胡桃梨木共鸣琴箱（y = 13..45，下宽上窄）配蒙羊皮彩绘云纹面板（z = cz + 4）
  for (let y = 13; y <= 45; y += 1) {
    const t = (y - 13) / 32;
    const halfW = Math.round(13.5 - t * 4.5);
    g.box(cx - halfW, y, cz - 4, cx + halfW, y, cz + 4, pearwood);
    if (y >= 15 && y <= 43) {
      g.box(
        cx - halfW + 2,
        y,
        cz + 4,
        cx + halfW - 2,
        y,
        cz + 4,
        (x, py) => ((Math.abs(x - cx) >= halfW - 4 && (py <= 19 || py >= 39)) ? cinnabar(x, py, cz + 4) : sheepskin(x, py, cz + 4))
      );
    }
  }
  // 面板音孔与乌木琴码（y = 26..28, z = cz + 5..6）
  for (const s of [-1, 1]) {
    g.box(cx + s * 6, 22, cz + 4, cx + s * 6, 34, cz + 4, ebony);
  }
  g.box(cx - 4, 26, cz + 4, cx + 4, 28, cz + 6, ebony);

  // 修长无品胡桃木琴杆（y = 45..90）与双股绷紧银色马尾主弦
  g.box(cx - 2, 45, cz - 1, cx + 2, 90, cz + 2, walnutDark);
  for (const sx of [cx - 1, cx + 1]) {
    g.box(sx, 16, cz + 6, sx, 90, cz + 6, veinsilver, MAT_METAL);
  }
  g.box(cx - 2, 89, cz + 2, cx + 2, 91, cz + 6, ebony);

  // 琴首立体精雕昂首骏马（y = 90..113：曲颈、前伸马吻、立耳与飘扬鎏金马鬃）+ 左右双调音弦轴
  sweepTube(
    g,
    [
      [cx, 90, cz, 3.2],
      [cx, 98, cz - 1, 3.6],
      [cx, 105, cz + 2, 3.4],
      [cx, 102, cz + 8, 2.5],
    ],
    walnutDark
  );
  // 双立耳与飞扬金鬃
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 2, 106, cz + 1], [cx + s * 3, 113, cz]], walnutDark, 1.1);
    g.box(cx + s * 6, 86, cz, cx + s * 2, 88, cz + 1, brass, MAT_METAL);
    g.box(cx + s * 6, 92, cz, cx + s * 2, 94, cz + 1, brass, MAT_METAL);
  }
  strand(g, [[cx, 92, cz - 4], [cx, 101, cz - 5], [cx, 109, cz - 2]], brass, 1.5, MAT_METAL);

  // 斜搭于琴码与右下琴托之间的弯竹马尾拉弓（与琴弦琴箱严密 6-连通）
  strand(
    g,
    [
      [10, 14, cz + 8],
      [cx, 27, cz + 8],
      [52, 36, cz + 6],
    ],
    bambooBow,
    1.2
  );
  strand(g, [[11, 13, cz + 7], [cx, 26, cz + 6], [51, 35, cz + 5]], sheepskin, 0.7);

  return finalizeCollectible(id, g, ctx);
}

// 3. 矮人低音号 (c11_col_dwarf_brass_basshorn)
function buildDwarfBrassBasshorn(id, ctx) {
  const g = grid(72, 104, 48, 0.0074);
  const walnutDark = paint('timber', 0x3b2418);
  const walnutMid = paint('timber', 0x623e29);
  const cobaltVelvet = paint('silk', 0x1f3d73);
  const brass = coarsePaint('metal', 0xdca842, 2);
  const copper = coarsePaint('metal', 0xbd6738, 2);
  const veinsilver = paint('metal', 0xdce6f0);
  const pearlCap = paint('plaster', 0xf5f2ea);
  const darkThroat = paint('ashlar', 0x1c1e24);

  buildCollectorPlinth(g, 8, 63, 8, 39, walnutDark, walnutMid, brass, cobaltVelvet);
  // 胡桃木双托架承托大号底弯管（y = 8..18）
  g.box(20, 8, 20, 50, 15, 27, walnutDark);

  // 粗壮双回路盘旋冷锻黄铜主音管（y = 13..70）
  sweepTube(
    g,
    [
      [44, 68, 23, 6.2],
      [48, 42, 23, 5.4],
      [44, 17, 23, 4.8],
      [27, 16, 23, 4.4],
      [21, 34, 23, 3.8],
      [25, 58, 23, 3.5],
      [37, 60, 23, 3.4],
    ],
    brass,
    MAT_METAL
  );
  // 内圈紫铜副调音回路与三枚纹银活塞按键组（x = 30, 35, 40, y = 30..50, z = 25..31）
  sweepTube(
    g,
    [
      [27, 30, 27, 2.6],
      [35, 26, 28, 2.6],
      [42, 32, 27, 2.6],
    ],
    copper,
    MAT_METAL
  );
  g.box(28, 34, 22, 42, 42, 29, copper, MAT_METAL);
  for (const vx of [30, 35, 40]) {
    g.box(vx - 1, 34, 28, vx + 1, 49, 30, veinsilver, MAT_METAL);
    g.ellipsoid(vx, 50, 29, 1.8, 1.1, 1.8, pearlCap);
  }

  // 左侧伸出的纹银吹嘴弯管（x = 11..22, y = 44..50）
  sweepTube(g, [[22, 44, 25, 1.8], [14, 48, 29, 1.6], [11, 49, 31, 2.4]], veinsilver, MAT_METAL);

  // 顶部高耸外翻宽口紫铜镶金大喇叭口（cx = 44, cz = 23, y = 66..97）
  for (let y = 66; y <= 97; y += 1) {
    const t = (y - 66) / 31;
    const rOuter = 6.2 + Math.pow(t, 1.65) * 12.5;
    const rInner = y <= 72 ? 0 : Math.max(0, rOuter - 2.4);
    const ir = Math.ceil(rOuter + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const r = Math.hypot(dx, dz);
        if (r > rOuter || (rInner > 0 && r < rInner)) continue;
        const col = y >= 94 ? brass : y <= 73 && r < 4.2 ? darkThroat : copper;
        const mat = col === darkThroat ? MAT_MATTE : MAT_METAL;
        g.set(44 + dx, y, 23 + dz, col(44 + dx, y, 23 + dz), mat);
      }
    }
  }

  return finalizeCollectible(id, g, ctx);
}

// 4. 椰壳拨弦琴 (c11_col_island_cocoshell_lute)
function buildIslandCocoshellLute(id, ctx) {
  const g = grid(56, 106, 36, 0.0068);
  const cx = 28;
  const cz = 18;

  const teakDark = paint('timber', 0x3e2618);
  const cocoShell = paint('timber', 0x5c3822);
  const pearwood = paint('timber', 0x875432);
  const seaTealVelvet = paint('silk', 0x1f666b);
  const wutongBoard = paint('plaster', 0xe8dec8);
  const coralHead = paint('silk', 0xc43e36);
  const abaloneCyan = paint('glaze', 0x5eead4);
  const ebony = paint('timber', 0x1e1a18);
  const brass = coarsePaint('metal', 0xdca944, 2);

  buildCollectorPlinth(g, 8, 47, 6, 29, teakDark, pearwood, brass, seaTealVelvet);
  g.box(cx - 8, 8, cz - 3, cx + 8, 14, cz + 3, teakDark);

  // 浑圆雕花老椰壳半圆共鸣腹（cy = 28, y = 12..45, z = cz - 8 .. cz + 3）配浅色桐木面板
  for (let y = 12; y <= 45; y += 1) {
    const ny = (y - 28.5) / 16.5;
    const scale = Math.sqrt(Math.max(0.06, 1 - ny * ny));
    const rx = 13.5 * scale;
    for (let dz = -9; dz <= 4; dz += 1) {
      const nz = (dz - 3) / 11.5;
      const maxDx = rx * Math.sqrt(Math.max(0, 1 - nz * nz));
      const irx = Math.floor(maxDx);
      for (let dx = -irx; dx <= irx; dx += 1) {
        const isFront = dz >= 3;
        const distHole = Math.hypot(dx, y - 30);
        if (isFront && distHole < 3.2) continue;
        const isRosette = isFront && distHole >= 3.2 && distHole <= 4.8;
        const col = isRosette ? abaloneCyan : isFront ? wutongBoard : ((dx + y) % 7 === 0 ? teakDark : cocoShell);
        const mat = isRosette ? MAT_GLOW : MAT_MATTE;
        g.set(cx + dx, y, cz + dz, col(cx + dx, y, cz + dz), mat);
      }
    }
  }
  // 音孔深腔背衬与乌木系弦琴码（y = 20..22, z = cz + 4..5）
  g.box(cx - 4, 26, cz + 1, cx + 4, 34, cz + 2, ebony);
  g.box(cx - 5, 20, cz + 4, cx + 5, 22, cz + 5, teakDark);

  // 嵌彩贝品丝梨木琴颈（y = 45..86）与四根蚕丝金弦
  g.box(cx - 3, 44, cz, cx + 3, 86, cz + 3, pearwood);
  for (const fy of [50, 56, 62, 68, 74, 80]) {
    g.box(cx - 3, fy, cz + 4, cx + 3, fy, cz + 4, abaloneCyan, MAT_GLOW);
  }
  for (const sx of [cx - 2, cx - 1, cx + 1, cx + 2]) {
    g.box(sx, 21, cz + 5, sx, 87, cz + 5, brass, MAT_METAL);
  }

  // 海鸟展翼造型珊瑚红雕花琴头与四枚白贝弦轸（y = 86..101）
  g.box(cx - 4, 86, cz - 1, cx + 4, 98, cz + 4, coralHead);
  g.ellipsoid(cx, 100, cz + 1, 2.5, 2.2, 2.2, coralHead);
  for (const s of [-1, 1]) {
    for (const py of [89, 95]) {
      g.box(cx + s * 7, py, cz + 1, cx + s * 4, py + 1, cz + 2, wutongBoard);
    }
  }

  return finalizeCollectible(id, g, ctx);
}

// 5. 便携管风琴 (c11_col_crown_reed_portative)
function buildCrownReedPortative(id, ctx) {
  const g = grid(76, 98, 46, 0.0072);
  const walnutDark = paint('timber', 0x3b2418);
  const walnutMid = paint('timber', 0x67412b);
  const crimsonVelvet = paint('silk', 0x801c26);
  const sheepskin = paint('plaster', 0xe6dcc6);
  const leatherFold = paint('timber', 0x4d3728);
  const ivoryKey = paint('plaster', 0xf7f4ec);
  const ebonyKey = paint('timber', 0x1d1a18);
  const brass = coarsePaint('metal', 0xdfb046, 2);
  const veinsilver = paint('metal', 0xd8e3ee);

  buildCollectorPlinth(g, 6, 69, 6, 39, walnutDark, walnutMid, brass, crimsonVelvet);

  // 圣堂雕花胡桃木风箱底座（x = 12..63, y = 8..32, z = 18..30）与两侧哥特尖塔立柱
  g.box(12, 8, 18, 63, 32, 30, walnutMid);
  g.box(10, 8, 17, 14, 68, 30, walnutDark);
  g.box(61, 8, 17, 65, 84, 30, walnutDark);
  lathe(g, 12, 23, [[68, 2.5], [73, 1.0]], brass, MAT_METAL);
  lathe(g, 63, 23, [[84, 2.5], [89, 1.0]], brass, MAT_METAL);

  // 后置五折羊皮手鼓风箱（x = 16..59, y = 10..34, z = 8..18）配黄铜提手
  for (let fold = 0; fold < 5; fold += 1) {
    const fy = 11 + fold * 4;
    g.box(16, fy, 9, 59, fy + 1, 18, sheepskin);
    g.box(18, fy + 2, 11, 57, fy + 3, 18, leatherFold);
  }
  g.box(15, 31, 8, 60, 33, 18, walnutDark);
  g.box(34, 33, 8, 41, 37, 10, brass, MAT_METAL);

  // 前挑象牙白键与乌木黑键单排键盘（x = 15..60, y = 20..24, z = 30..37）
  g.box(14, 18, 30, 61, 21, 37, walnutDark);
  g.box(16, 21, 30, 59, 23, 36, ivoryKey);
  for (let kx = 18; kx <= 56; kx += 3) {
    g.box(kx, 21, 30, kx, 23, 36, leatherFold);
    if (kx % 6 !== 0) {
      g.box(kx - 1, 23, 30, kx, 24, 33, ebonyKey);
    }
  }

  // 横向雕花稳管木梁（y = 50..53）与双排 12 支阶梯递进纹银黄铜发音管簇（y = 32..93）
  g.box(13, 50, 20, 62, 53, 27, walnutDark);
  for (let i = 0; i < 12; i += 1) {
    const px = 17 + i * 3.8;
    const topY = 55 + Math.round(i * 3.4);
    const matCol = (i & 1) === 0 ? veinsilver : brass;
    lathe(g, px, 23, [[32, 1.2], [37, 1.8], [topY, 1.8]], matCol, MAT_METAL);
    // 音管唇口发音窗
    g.box(Math.round(px) - 1, 38, 25, Math.round(px) + 1, 40, 25, ebonyKey);
  }

  return finalizeCollectible(id, g, ctx);
}

// 6. 银铃手摇鼓 (c11_col_silverbell_hand_tambour)
function buildSilverbellHandTambour(id, ctx) {
  const g = grid(68, 84, 36, 0.0062);
  const cx = 34;
  const cy = 50;
  const cz = 18;

  const walnutDark = paint('timber', 0x3b2317);
  const rosewood = paint('timber', 0x6b2822);
  const cobaltVelvet = paint('silk', 0x1e3c72);
  const crimsonFrame = paint('timber', 0xa62c2b);
  const sheepskin = paint('plaster', 0xf2ead8);
  const goldPaint = coarsePaint('metal', 0xe8b647, 2);
  const veinsilver = paint('metal', 0xdde7f2);
  const amethystRibbon = paint('silk', 0x7c4ba8);
  const tealRibbon = paint('silk', 0x2f858a);

  buildCollectorPlinth(g, 8, 59, 6, 29, walnutDark, rosewood, goldPaint, cobaltVelvet);
  // 雕花托鼓弧形立座（y = 8..28，与鼓底严密衔接）
  g.box(cx - 9, 8, cz - 4, cx + 9, 28, cz + 4, walnutDark);

  // 竖立八角彩漆红木鼓框（中心 cy = 50，外径 25，y = 25..75 -> Y 跨度 >= 76 >= 48）与紧绷雪白羊皮鼓面
  for (let dy = -26; dy <= 26; dy += 1) {
    for (let dx = -26; dx <= 26; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) * 0.7071);
      if (oct > 25.0) continue;
      if (oct >= 20.5) {
        g.box(cx + dx, cy + dy, cz - 4, cx + dx, cy + dy, cz + 4, crimsonFrame);
      } else {
        // 鼓面鎏金新月与星芒彩绘
        const dMoon1 = Math.hypot(dx + 2, dy - 1);
        const dMoon2 = Math.hypot(dx - 3, dy - 3);
        const isMoon = dMoon1 <= 11.5 && dMoon2 >= 9.5;
        const isStar = Math.hypot(dx - 6, dy - 5) <= 2.6;
        const col = isMoon || isStar ? goldPaint : sheepskin;
        const mat = isMoon || isStar ? MAT_METAL : MAT_MATTE;
        g.box(cx + dx, cy + dy, cz + 1, cx + dx, cy + dy, cz + 3, col, mat);
      }
    }
  }

  // 鼓框四周六个镂空铃槽内嵌双片纹银响铃（MAT_METAL）
  const jingleAngles = [0, 35, 145, 180, -25, -155];
  for (const deg of jingleAngles) {
    const rad = (deg * Math.PI) / 180;
    const jx = Math.round(cx + Math.cos(rad) * 23.0);
    const jy = Math.round(cy + Math.sin(rad) * 23.0);
    g.clearBox(jx - 2, jy - 2, cz - 3, jx + 2, jy + 2, cz + 3);
    g.box(jx - 1, jy - 2, cz - 2, jx + 1, jy + 2, cz - 1, veinsilver, MAT_METAL);
    g.box(jx - 1, jy - 2, cz + 1, jx + 1, jy + 2, cz + 2, veinsilver, MAT_METAL);
  }

  // 鼓侧飘落紫晶与碧青双色舞乐丝带（drape + weldLatestDrape）
  drape(
    g,
    3,
    24,
    (iu, iv) => [
      clampInt(cx + 18 + Math.sin((iv / 24) * Math.PI) * 3 + iu, 6, 62),
      clampInt(34 - iv, 9, 36),
      clampInt(cz + 2 + Math.cos((iv / 24) * Math.PI) * 2, 6, 30),
    ],
    (x, y, z) => (y % 5 === 0 ? tealRibbon(x, y, z) : amethystRibbon(x, y, z)),
    MAT_MATTE
  );
  weldLatestDrape(g, 3, 24, [-1, 0, 0], amethystRibbon, MAT_MATTE);

  return finalizeCollectible(id, g, ctx);
}

// 7. 晶弦暗竖琴 (c11_col_darkcrystal_string_harp)
function buildDarkcrystalStringHarp(id, ctx) {
  const g = grid(66, 110, 36, 0.0074);
  const cz = 18;

  const ebony = paint('timber', 0x1e1a22);
  const obsidian = paint('ashlar', 0x2b2636);
  const amethystVelvet = paint('silk', 0x4c2873);
  const veinsilver = paint('metal', 0xd6e2f0);
  const darkSilver = coarsePaint('metal', 0x7c8a9e, 2);

  buildCollectorPlinth(g, 8, 57, 6, 29, ebony, obsidian, veinsilver, amethystVelvet);

  // 乌木黑曜石竖琴共鸣底座（x = 14..51, y = 8..20）
  g.box(14, 8, cz - 5, 51, 18, cz + 5, ebony);

  // 左侧天鹅颈曲臂前柱（x = 13..19, y = 16..96）内嵌紫萤发光晶棱与紫晶尖顶冠（y = 95..105）
  sweepTube(
    g,
    [
      [19, 16, cz, 3.6],
      [14, 46, cz, 3.2],
      [15, 76, cz, 3.2],
      [20, 95, cz, 3.5],
    ],
    ebony
  );
  for (const gy of [32, 52, 72]) {
    g.ellipsoid(14, gy, cz, 2.0, 4.0, 4.0, 0xb565ff, MAT_GLOW);
  }
  lathe(g, 20, cz, [[95, 4.2], [100, 2.8], [105, 1.0]], 0xc078ff, MAT_GLOW);

  // 右侧斜扬纹银乌木共鸣音箱（x = 38..53, y = 16..78）与顶部S形谐音横梁（y = 78..96）
  sweepTube(
    g,
    [
      [40, 16, cz, 4.4],
      [46, 48, cz, 3.8],
      [51, 78, cz, 3.2],
    ],
    ebony
  );
  sweepTube(
    g,
    [
      [20, 95, cz, 3.0],
      [35, 84, cz, 2.8],
      [51, 78, cz, 3.0],
    ],
    darkSilver,
    MAT_METAL
  );

  // 七根自发光青晶与紫晶竖琴琴弦（连接底部共鸣箱与顶部S形横梁）
  const stringXs = [23, 27, 31, 35, 39, 43, 47];
  for (let i = 0; i < stringXs.length; i += 1) {
    const sx = stringXs[i];
    const topY = Math.round(93 - i * 2.3);
    const botY = Math.round(18 + Math.max(0, i - 2) * 8);
    const isCyan = (i & 1) === 1;
    g.box(sx, botY, cz, sx, topY, cz, isCyan ? 0x5ef2e4 : 0xd596ff, MAT_GLOW);
    g.box(sx, topY, cz - 2, sx, topY + 2, cz + 2, veinsilver, MAT_METAL);
  }

  return finalizeCollectible(id, g, ctx);
}

// 8. 欢快木短笛 (c11_col_halfling_merry_piccolo)
function buildHalflingMerryPiccolo(id, ctx) {
  const g = grid(84, 68, 40, 0.0058);
  const walnutDark = paint('timber', 0x3b2418);
  const cherryWood = paint('timber', 0x8c462b);
  const boxwood = paint('timber', 0xc99252);
  const emeraldVelvet = paint('silk', 0x235c46);
  const parchment = paint('plaster', 0xf0e8d5);
  const inkLine = paint('timber', 0x2b2522);
  const ivoryCap = paint('plaster', 0xf7f4eb);
  const coralPom = paint('silk', 0xc43c35);
  const brass = coarsePaint('metal', 0xe0b046, 2);
  const veinsilver = paint('metal', 0xdce6f2);

  buildCollectorPlinth(g, 6, 77, 6, 33, walnutDark, cherryWood, brass, emeraldVelvet);

  // 后侧樱桃木雕花乐谱立架与摊开五线谱羊皮卷（y = 8..62，确保整体高度 Y >= 60 >= 48 且单连通！）
  g.box(40, 8, 12, 44, 42, 16, walnutDark);
  for (let row = 0; row <= 22; row += 1) {
    const py = 36 + row;
    const pz = 18 - Math.floor(row * 0.35);
    g.box(20, py, pz, 64, py, pz + 1, row === 0 || row === 22 ? cherryWood : parchment);
    if (row >= 4 && row <= 18 && row % 4 === 0) {
      g.box(24, py, pz + 2, 60, py, pz + 2, (x) => (x === 42 ? cherryWood(x, py, pz) : inkLine(x, py, pz)));
    }
  }
  g.box(41, 59, 9, 43, 63, 11, brass, MAT_METAL);

  // 前侧双Y形黄铜包边托笛立柱（x = 22 & x = 62, y = 8..28）
  for (const sx of [22, 62]) {
    g.box(sx - 1, 8, 22, sx + 1, 26, 25, walnutDark);
    g.box(sx - 2, 24, 21, sx + 2, 27, 26, brass, MAT_METAL);
  }

  // 横置蜜色黄杨木六孔短笛主体（x = 8..75, cy = 28, cz = 23）
  for (let x = 8; x <= 75; x += 1) {
    const isCap = x <= 11;
    const isFerrule = Math.abs(x - 25) <= 1 || Math.abs(x - 46) <= 1 || x >= 73;
    const rOuter = isFerrule ? 3.5 : 3.0;
    const rInner = x >= 72 ? 1.5 : 0;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dy = -4; dy <= 4; dy += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rOuter || (rInner > 0 && d < rInner)) continue;
        const col = isCap ? ivoryCap : isFerrule ? brass : boxwood;
        const mat = isFerrule ? MAT_METAL : MAT_MATTE;
        g.set(x, 28 + dy, 23 + dz, col(x, 28 + dy, 23 + dz), mat);
      }
    }
  }
  // 吹孔与六枚音孔 + 顶部纹银联动按键长杆
  for (const hx of [17, 34, 39, 44, 52, 57, 62]) {
    g.box(hx, 30, 23, hx + 1, 31, 24, inkLine);
  }
  g.box(32, 31, 21, 66, 32, 21, veinsilver, MAT_METAL);
  for (const kx of [36, 49, 60]) {
    g.box(kx, 31, 22, kx + 1, 32, 24, veinsilver, MAT_METAL);
  }

  // 笛首麦穗金与珊瑚红双绒球穗带（drape）
  drape(
    g,
    2,
    17,
    (iu, iv) => [
      clampInt(9 + iu, 5, 78),
      clampInt(26 - iv, 8, 27),
      clampInt(23 + Math.sin((iv / 17) * Math.PI) * 1.5, 8, 34),
    ],
    coralPom,
    MAT_MATTE
  );
  weldLatestDrape(g, 2, 17, [1, 0, 0], coralPom, MAT_MATTE);

  return finalizeCollectible(id, g, ctx);
}

// 9. 牛角长战号 (c11_col_ironthorn_oxhorn_bugle)
function buildIronthornOxhornBugle(id, ctx) {
  const g = grid(86, 74, 36, 0.0068);
  const cz = 18;

  const darkPine = paint('timber', 0x38251a);
  const pineMid = paint('timber', 0x5e3e2b);
  const crimsonVelvet = paint('silk', 0x7d1c24);
  const oxHornPale = paint('plaster', 0xe6decb);
  const oxHornDark = paint('timber', 0x5c5046);
  const leatherSling = paint('silk', 0xa6332e);
  const darkIron = coarsePaint('metal', 0x3b434f, 2);
  const bronzePatina = coarsePaint('metal', 0x5b8a72, 2);
  const copper = coarsePaint('metal', 0xc26a3b, 2);
  const brass = coarsePaint('metal', 0xdca944, 2);

  buildCollectorPlinth(g, 6, 79, 6, 29, darkPine, pineMid, brass, crimsonVelvet);

  // 两座铁荆锻铁托号高叉架（x = 25 & x = 57, y = 8..36）
  for (const [sx, topY] of [[25, 32], [57, 36]]) {
    g.box(sx - 2, 8, cz - 3, sx + 2, topY, cz + 3, darkIron, MAT_METAL);
  }

  // 巨角山牛新月弯弧战号号身（从 x=10,y=58 吹嘴下弯至 y=31 再昂首扩口至 x=74,y=62 -> Y >= 66 >= 48！）
  for (let step = 0; step <= 72; step += 1) {
    const t = step / 72;
    const u = t * 2 - 1; // -1..1
    const hx = 11 + t * 63;
    const hy = 31 + u * u * 27 + t * 5;
    const hz = cz + Math.sin(t * Math.PI) * 2.0;
    const rOuter = 1.8 + Math.pow(t, 1.45) * 9.6;
    const rInner = t > 0.86 ? Math.max(0, rOuter - 2.2) : 0;

    const isMouthpiece = step <= 5;
    const isBand = Math.abs(step - 24) <= 2 || Math.abs(step - 48) <= 2 || step >= 68;
    const ir = Math.ceil(rOuter + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rOuter || (rInner > 0 && d < rInner)) continue;
        const col = isMouthpiece
          ? brass
          : isBand
            ? (step >= 68 ? copper : bronzePatina)
            : (t > 0.58 ? oxHornDark : oxHornPale);
        const mat = isMouthpiece || isBand ? MAT_METAL : MAT_MATTE;
        g.set(Math.round(hx), Math.round(hy + dy), Math.round(hz + dz), col(hx, hy + dy, hz + dz), mat);
      }
    }
  }

  // 悬挂于两道青铜箍之间的编织红皮背带（drape）
  drape(
    g,
    24,
    2,
    (iu, iv) => {
      const u = (iu / 24) * 2 - 1;
      const px = clampInt(43 + u * 16, 10, 75);
      const py = clampInt(14 + Math.round(u * u * 18) + iv, 9, 36);
      return [px, py, cz + 4];
    },
    leatherSling,
    MAT_MATTE
  );
  weldLatestDrape(g, 24, 2, [0, 0, -1], leatherSling, MAT_MATTE);

  return finalizeCollectible(id, g, ctx);
}

// 10. 发条手摇琴 (c11_col_clockwork_hurdy_gurdy)
function buildClockworkHurdyGurdy(id, ctx) {
  const g = grid(90, 66, 44, 0.0068);
  const cz = 22;

  const walnutDark = paint('timber', 0x3a2317);
  const pearwood = paint('timber', 0x87512e);
  const spruceTop = paint('plaster', 0xeadec6);
  const cobaltVelvet = paint('silk', 0x1e3b70);
  const ebony = paint('timber', 0x1d1a18);
  const ivoryKey = paint('plaster', 0xf7f4ec);
  const coralKnob = paint('silk', 0xc43a32);
  const brass = coarsePaint('metal', 0xdfb046, 2);
  const copper = coarsePaint('metal', 0xbd6738, 2);
  const veinsilver = paint('metal', 0xdbe5f0);

  buildCollectorPlinth(g, 6, 83, 8, 35, walnutDark, pearwood, brass, cobaltVelvet);

  // 斜倾式展示高木架（左低右高抬升收腰葫芦形琴体至 y = 16..58，满足 Y >= 56 >= 48 且立体展示轮盘与齿轮）
  g.box(20, 8, cz - 5, 25, 22, cz + 5, walnutDark);
  g.box(60, 8, cz - 6, 66, 32, cz + 6, walnutDark);

  // 8字收腰梨木共鸣琴箱（x = 18..69，随 x 抬升斜置）
  for (let x = 18; x <= 69; x += 1) {
    const t = (x - 18) / 51;
    const baseY = Math.round(18 + t * 14);
    // 8字葫芦收腰曲线
    const waist = t < 0.42 ? Math.sin((t / 0.42) * Math.PI) * 9.5 + 4.5 : Math.sin(((t - 0.42) / 0.58) * Math.PI) * 12.0 + 4.5;
    const halfZ = Math.round(Math.max(5.5, waist));
    g.box(x, baseY, cz - halfZ, x, baseY + 11, cz + halfZ, pearwood);
    g.box(x, baseY + 12, cz - halfZ + 1, x, baseY + 12, cz + halfZ - 1, spruceTop);
  }

  // 左端雕花弦轴箱（x = 8..18）配四枚黄铜弦轸
  g.box(8, 22, cz - 4, 18, 31, cz + 4, walnutDark);
  for (const px of [10, 14]) {
    g.box(px, 31, cz - 5, px + 1, 35, cz + 5, brass, MAT_METAL);
  }

  // 中央乌木按键箱（x = 25..47）与前侧突出的 7 枚象牙木栓琴键
  for (let x = 25; x <= 47; x += 1) {
    const baseY = Math.round(18 + ((x - 18) / 51) * 14) + 13;
    g.box(x, baseY, cz - 4, x, baseY + 6, cz + 4, ebony);
    if ((x - 26) % 3 === 0) {
      g.box(x, baseY + 2, cz + 4, x + 1, baseY + 4, cz + 7, ivoryKey);
    }
  }

  // 右侧外露松香擦弦大木轮、黄铜半圆护罩与啮合双发条齿轮（x = 50..64, y = 40..56）
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dz = -8; dz <= 8; dz += 1) {
      if (Math.hypot(dy, dz) <= 7.8) {
        g.box(54, 43 + dy, cz + dz, 56, 43 + dy, cz + dz, copper, MAT_METAL);
      }
    }
  }
  // 护轮黄铜拱罩与外露发条齿轮
  for (let dz = -9; dz <= 9; dz += 1) {
    const archY = 51 + Math.round(Math.sqrt(Math.max(0, 81 - dz * dz)) * 0.65);
    g.box(52, archY - 1, cz + dz, 58, archY, cz + dz, brass, MAT_METAL);
  }
  lathe(g, 62, cz + 9, [[38, 4.5], [40, 4.5]], brass, MAT_METAL);
  g.box(16, 33, cz - 6, 56, 44, cz - 6, veinsilver, MAT_METAL);

  // 尾部S形黄铜手摇曲柄与珊瑚红握球（x = 69..82, y = 37..54）
  sweepTube(
    g,
    [
      [69, 38, cz, 1.8],
      [75, 38, cz, 1.6],
      [76, 51, cz, 1.6],
      [82, 51, cz, 2.5],
    ],
    brass,
    MAT_METAL
  );
  g.ellipsoid(82, 51, cz, 2.8, 2.8, 2.8, coralKnob);

  return finalizeCollectible(id, g, ctx);
}

// 11. 梨木曲琵琶 (c11_col_pearwood_bentneck_pipa)
function buildPearwoodBentneckPipa(id, ctx) {
  const g = grid(58, 118, 36, 0.0074);
  const cx = 29;
  const cz = 19;

  const walnutDark = paint('timber', 0x3a2216);
  const huanghuali = paint('timber', 0x7d4527);
  const wutongBoard = paint('plaster', 0xede3cd);
  const crimsonVelvet = paint('silk', 0x801c26);
  const peonyGuard = paint('silk', 0xb3322e);
  const celadonJade = paint('glaze', 0x88c4ae);
  const ebony = paint('timber', 0x1e1a18);
  const brass = coarsePaint('metal', 0xe0b046, 2);
  const veinsilver = paint('metal', 0xdce6f2);

  buildCollectorPlinth(g, 8, 50, 6, 30, walnutDark, huanghuali, brass, crimsonVelvet);
  // 竖立琵琶托架与后背扶柱（y = 8..58）
  g.box(cx - 9, 8, cz - 3, cx + 9, 14, cz + 3, walnutDark);
  g.box(cx - 2, 8, cz - 6, cx + 2, 56, cz - 3, walnutDark);

  // 经典半梨形水波纹老花梨木背板与梧桐木平直面板（y = 12..68）
  for (let y = 12; y <= 68; y += 1) {
    const t = (y - 12) / 56;
    const halfW = Math.sin(Math.pow(t, 0.68) * Math.PI) * 15.6 + (1 - t) * 2.2;
    const depthBack = Math.sin(Math.pow(t, 0.72) * Math.PI) * 6.5 + 1.5;
    const irx = Math.floor(halfW);
    for (let dx = -irx; dx <= irx; dx += 1) {
      const u = dx / Math.max(1, halfW);
      const zBack = Math.round(cz + 2 - depthBack * Math.sqrt(Math.max(0, 1 - u * u)));
      g.box(cx + dx, y, zBack, cx + dx, y, cz + 1, huanghuali);
      const isPeony = y >= 24 && y <= 36 && Math.abs(dx) >= 4 && Math.abs(dx) <= 11;
      g.set(cx + dx, y, cz + 2, isPeony ? peonyGuard(cx + dx, y, cz + 2) : wutongBoard(cx + dx, y, cz + 2));
    }
  }
  // 乌木覆手缚弦座（y = 19..22, z = cz + 3..4）
  g.box(cx - 6, 19, cz + 3, cx + 6, 22, cz + 4, ebony);

  // 琴颈（y = 68..90）、白玉四相与十二青玉音品（y = 36..88）及四根缠丝弦
  g.box(cx - 3, 66, cz - 1, cx + 3, 90, cz + 2, huanghuali);
  for (let fy = 38; fy <= 86; fy += 4) {
    const fw = fy < 66 ? 3 : 2;
    g.box(cx - fw, fy, cz + 3, cx + fw, fy, cz + 3, celadonJade);
  }
  for (const sx of [cx - 2, cx - 1, cx + 1, cx + 2]) {
    g.box(sx, 22, cz + 4, sx, 90, cz + 4, sx < cx ? veinsilver : brass, MAT_METAL);
  }

  // 曲项向后如意凤尾轸槽（y = 90..112, z = cz + 1 -> cz - 8）与四支修长雕棱黄杨金弦轸
  sweepTube(
    g,
    [
      [cx, 90, cz + 1, 3.2],
      [cx, 100, cz - 4, 2.8],
      [cx, 110, cz - 8, 2.4],
    ],
    walnutDark
  );
  for (const [py, pz, s] of [
    [95, cz - 2, -1],
    [98, cz - 3, 1],
    [103, cz - 5, -1],
    [106, cz - 7, 1],
  ]) {
    g.box(cx + (s < 0 ? -10 : 2), py, pz, cx + (s < 0 ? -2 : 10), py + 1, pz + 1, brass, MAT_METAL);
  }

  return finalizeCollectible(id, g, ctx);
}

// 12. 青铜编钟架 (c11_col_bronze_chime_bellrack)
function buildBronzeChimeBellrack(id, ctx) {
  const g = grid(100, 92, 38, 0.0076);
  const cz = 19;

  const walnutDark = paint('timber', 0x382216);
  const crimsonLacquer = paint('timber', 0x9e2825);
  const crimsonVelvet = paint('silk', 0x781a22);
  const bronzePatina = coarsePaint('metal', 0x56876d, 2);
  const ancientBronze = coarsePaint('metal', 0x8f7440, 2);
  const copper = coarsePaint('metal', 0xb86538, 2);
  const giltGold = coarsePaint('metal', 0xe6b547, 2);

  buildCollectorPlinth(g, 5, 94, 6, 31, walnutDark, crimsonLacquer, giltGold, crimsonVelvet);

  // 左右两尊青铜镇兽柱础（y = 8..18）与高耸双层朱漆硬木立柱（x = 12..16 & x = 83..87, y = 18..82）
  for (const px of [14, 85]) {
    g.box(px - 4, 8, cz - 6, px + 4, 17, cz + 6, bronzePatina, MAT_METAL);
    g.box(px - 2, 17, cz - 2, px + 2, 82, cz + 2, walnutDark);
  }

  // 下层（y = 47..51）与上层（y = 77..81）朱漆彩绘雕龙横梁 + 两端昂首鎏金龙头梁首
  for (const by of [47, 77]) {
    g.box(8, by, cz - 3, 91, by + 4, cz + 3, crimsonLacquer);
    g.box(10, by + 2, cz - 3, 89, by + 2, cz + 3, giltGold, MAT_METAL);
    for (const ex of [6, 91]) {
      g.box(ex, by + 1, cz - 2, ex + 2, by + 7, cz + 2, giltGold, MAT_METAL);
    }
  }

  // 下层四枚大型合瓦形古青铜编钟（y = 20..44）+ 实心鎏金甬柱吊钩（y = 44..47，100% 6-邻接焊入下横梁！）
  const lowerXs = [26, 42, 58, 74];
  for (let i = 0; i < lowerXs.length; i += 1) {
    const bx = lowerXs[i];
    const bellCol = (i & 1) === 0 ? bronzePatina : ancientBronze;
    // 实心吊钩与钟甬（y = 40..47 直接连入 y = 47 横梁！）
    g.box(bx - 1, 40, cz - 1, bx + 1, 47, cz + 1, giltGold, MAT_METAL);
    for (let y = 20 + i; y <= 40; y += 1) {
      const t = (y - (20 + i)) / (20 - i);
      const rx = Math.round(5.8 - t * 1.4);
      const rz = Math.round(4.0 - t * 0.8);
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          // 扁圆合瓦形钟腔（下部挖空内腔）
          if (Math.hypot(dx / rx, dz / rz) > 1.05) continue;
          if (y <= 35 && Math.abs(dx) <= rx - 2 && Math.abs(dz) <= rz - 2) continue;
          const isMeiStud = y >= 28 && y <= 36 && (y % 3 === 0) && Math.abs(dx) >= 2 && Math.abs(dz) === rz;
          g.set(bx + dx, y, cz + dz, (isMeiStud ? giltGold : bellCol)(bx + dx, y, cz + dz), MAT_METAL);
        }
      }
    }
  }

  // 上层五枚大小递进青铜编钟（y = 55..74）+ 实心鎏金吊钩（y = 73..77 直接焊入上横梁！）
  const upperXs = [24, 37, 50, 63, 76];
  for (let i = 0; i < upperXs.length; i += 1) {
    const bx = upperXs[i];
    const bellCol = i % 3 === 0 ? copper : (i & 1) === 0 ? bronzePatina : ancientBronze;
    g.box(bx - 1, 71, cz - 1, bx + 1, 77, cz + 1, giltGold, MAT_METAL);
    const botY = 55 + i;
    for (let y = botY; y <= 71; y += 1) {
      const rx = 4;
      const rz = 3;
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          if (Math.hypot(dx / 4.2, dz / 3.2) > 1.05) continue;
          if (y <= 67 && Math.abs(dx) <= 2 && Math.abs(dz) <= 1) continue;
          g.set(bx + dx, y, cz + dz, bellCol(bx + dx, y, cz + dz), MAT_METAL);
        }
      }
    }
  }

  // 前台红木槌托与成对编钟木槌（y = 8..14, z = 25..28，与底盘严密单连通）
  for (const tx of [36, 62]) {
    g.box(tx - 1, 8, 25, tx + 1, 11, 27, walnutDark);
  }
  g.box(32, 11, 26, 66, 12, 27, crimsonLacquer);
  g.ellipsoid(32, 12, 26.5, 2.2, 2.0, 2.0, giltGold, MAT_METAL);
  g.ellipsoid(66, 12, 26.5, 2.2, 2.0, 2.0, giltGold, MAT_METAL);

  return finalizeCollectible(id, g, ctx);
}

/* ==========================================================================
 * B 组：6 件茶咖甜点与香道棋筹雅器（prop / relic，vs <= 0.008m，max <= 1.18m，<= 3 DC）
 * ========================================================================== */

// 13. 黄铜虹吸壶 (c11_col_brass_siphon_brewer)
function buildBrassSiphonBrewer(id, ctx) {
  const g = grid(78, 116, 66, 0.0056);
  const cx = 42;
  const cz = 33;

  const walnutDark = paint('timber', 0x3b2418);
  const walnutMid = paint('timber', 0x67402a);
  const cobaltVelvet = paint('silk', 0x1e3b72);
  const coffeeDark = paint('glaze', 0x361e14);
  const coffeeAmber = paint('glaze', 0x9e5424);
  const cremaGold = paint('plaster', 0xe6be82);
  const clearGlass = paint('glaze', 0xa8e6ec);
  const brass = coarsePaint('metal', 0xdfb046, 2);
  const copper = coarsePaint('metal', 0xbd6738, 2);

  buildCollectorPlinth(g, 6, 71, 6, 59, walnutDark, walnutMid, brass, cobaltVelvet);

  // 1. 底部锤纹红铜酒精灯（cx = 42, y = 8..24）与幽蓝琥珀双色火苗（y = 24..31，直接触接下球壶底）
  lathe(g, cx, cz, [[8, 12.5], [12, 13.8], [18, 12.0], [22, 5.2], [24, 3.4]], copper, MAT_METAL);
  g.ellipsoid(cx, 28, cz, 2.6, 4.2, 2.6, 0x5ef2e4, MAT_GLOW);
  g.ellipsoid(cx, 30, cz, 1.8, 2.8, 1.8, 0xffbe46, MAT_GLOW);

  // 2. 左侧车削黄铜高立柱支架（x = 18, y = 8..88）、胡桃木防烫侧握把与中腰抱箍（y = 55..60）
  lathe(g, 19, cz, [[8, 6.2], [13, 3.2], [86, 2.6], [90, 3.6], [92, 1.4]], brass, MAT_METAL);
  g.box(19, 56, cz - 3, cx - 8, 59, cz + 3, brass, MAT_METAL);
  strand(g, [[17, 57, cz], [9, 57, cz]], walnutDark, 2.6);

  // 3. 下层球形耐热玻璃咖啡壶（y = 31..57，下半深琥珀咖啡液，上半透亮青玻璃）
  for (let y = 31; y <= 57; y += 1) {
    const u = (y - 44) / 13.5;
    const r = y >= 55 ? 7.6 : 5.0 + Math.sqrt(Math.max(0.05, 1 - u * u)) * 11.2;
    const col = y <= 43 ? coffeeDark : y <= 46 ? coffeeAmber : clearGlass;
    g.ellipsoid(cx, y, cz, r, 1.0, r, col);
  }
  lathe(g, cx, cz, [[55, 8.8], [59, 8.8]], brass, MAT_METAL);

  // 4. 上层郁金香形玻璃萃取漏斗（y = 59..98，内含翻涌金褐油脂咖啡液）与黄铜圆穹壶盖（y = 98..110）
  for (let y = 59; y <= 98; y += 1) {
    const t = (y - 59) / 39;
    const r = 7.2 + Math.sin(t * Math.PI * 0.78) * 7.8;
    const col = y <= 76 ? coffeeAmber : y <= 79 ? cremaGold : clearGlass;
    g.ellipsoid(cx, y, cz, r, 1.0, r, col);
  }
  lathe(g, cx, cz, [[98, 13.2], [101, 10.5], [105, 4.2], [109, 2.2], [111, 1.0]], brass, MAT_METAL);

  // 5. 底座前侧搁置黄铜量豆长柄勺（y = 8..12）
  g.ellipsoid(56, 10, 48, 3.8, 2.0, 3.8, copper, MAT_METAL);
  strand(g, [[53, 10, 48], [38, 9, 49]], brass, 1.1, MAT_METAL);

  return finalizeCollectible(id, g, ctx);
}

// 14. 银托冰茶组 (c11_col_silver_iced_tea_decanter)
function buildSilverIcedTeaDecanter(id, ctx) {
  const g = grid(100, 100, 74, 0.0056);
  const walnutDark = paint('timber', 0x382317);
  const walnutMid = paint('timber', 0x5e3c28);
  const seaTealVelvet = paint('silk', 0x1e6368);
  const veinsilver = coarsePaint('metal', 0xdce6f2, 2);
  const silverRim = coarsePaint('metal', 0xb7c6d6, 2);
  const crystalGlass = paint('glaze', 0xb8eff5);
  const icedTeaAmber = paint('glaze', 0xc46b24);
  const lemonGold = paint('plaster', 0xf7d44c);
  const mintGreen = paint('thatch', 0x3ca365);

  buildCollectorPlinth(g, 5, 94, 6, 67, walnutDark, walnutMid, veinsilver, seaTealVelvet);

  // 錾花八角纹银围栏奉茶大托盘（x = 10..89, z = 12..61, y = 8..13，将醒酒壶与双高脚杯连为单连通整体）
  g.box(10, 8, 12, 89, 10, 61, veinsilver, MAT_METAL);
  g.box(10, 10, 12, 89, 13, 14, silverRim, MAT_METAL);
  g.box(10, 10, 59, 89, 13, 61, silverRim, MAT_METAL);
  g.box(10, 10, 12, 12, 13, 61, silverRim, MAT_METAL);
  g.box(87, 10, 12, 89, 13, 61, silverRim, MAT_METAL);

  // 左侧高挑收腰冰裂纹水晶冷泡茶壶（cx = 35, cz = 36, y = 10..92）配纹银高弧把手
  const jx = 35;
  const jz = 36;
  for (let y = 10; y <= 90; y += 1) {
    const t = (y - 10) / 80;
    const r =
      t < 0.55
        ? 10.5 + Math.sin((t / 0.55) * Math.PI) * 5.6
        : 7.4 + Math.pow((t - 0.55) / 0.45, 1.5) * 4.8;
    const col =
      y <= 12
        ? veinsilver
        : y <= 54
          ? icedTeaAmber
          : y <= 58
            ? ((y + jx) % 2 === 0 ? lemonGold : mintGreen)
            : crystalGlass;
    const mat = y <= 12 ? MAT_METAL : MAT_MATTE;
    g.ellipsoid(jx, y, jz, r, 1.0, r, col, mat);
  }
  // 壶口斜导流嘴与纹银弯把（x = 14..26, y = 34..78）
  sweepTube(
    g,
    [
      [jx - 8, 76, jz, 1.9],
      [16, 68, jz, 1.8],
      [15, 48, jz, 1.8],
      [jx - 13, 36, jz, 2.0],
    ],
    veinsilver,
    MAT_METAL
  );
  g.ellipsoid(jx + 10, 89, jz, 4.2, 2.8, 1.6, lemonGold);

  // 右侧两只高脚水晶冰茶杯（插柠檬金片与薄荷嫩叶，y = 10..56）+ 银碟柠檬角
  for (const [gx, gz] of [[68, 27], [73, 46]]) {
    lathe(
      g,
      gx,
      gz,
      [
        [10, 6.2],
        [12, 2.2],
        [28, 1.6],
        [33, 6.5],
        [52, 8.2],
      ],
      (x, y, z) => (y <= 12 ? veinsilver(x, y, z) : y >= 34 && y <= 46 ? icedTeaAmber(x, y, z) : crystalGlass(x, y, z)),
      MAT_MATTE
    );
    g.ellipsoid(gx + 7, 52, gz, 3.2, 3.2, 1.3, lemonGold);
    g.ellipsoid(gx - 2, 48, gz + 1, 2.6, 1.4, 1.8, mintGreen);
  }

  return finalizeCollectible(id, g, ctx);
}

// 15. 双耳铜暖壶 (c11_col_twinlug_copper_warmer)
function buildTwinlugCopperWarmer(id, ctx) {
  const g = grid(92, 112, 76, 0.0056);
  const cx = 46;
  const cz = 36;

  const walnutDark = paint('timber', 0x3b2317);
  const walnutMid = paint('timber', 0x66402b);
  const crimsonVelvet = paint('silk', 0x7d1c24);
  const darkIron = coarsePaint('metal', 0x323842, 2);
  const redCopper = coarsePaint('metal', 0xc26538, 2);
  const brass = coarsePaint('metal', 0xe2b247, 2);
  const porcelain = paint('plaster', 0xf2eee4);

  buildCollectorPlinth(g, 8, 83, 6, 69, walnutDark, walnutMid, brass, crimsonVelvet);

  // 1. 镂空黑铁八角通风炭火底座（y = 8..30）内燃赤金无烟炭芯（MAT_GLOW）
  lathe(g, cx, cz, [[8, 16.5], [12, 13.5], [28, 12.0], [30, 14.5]], darkIron, MAT_METAL);
  g.clearBox(cx - 5, 14, cz - 16, cx + 5, 23, cz + 16);
  g.clearBox(cx - 16, 14, cz - 5, cx + 16, 23, cz + 5);
  g.ellipsoid(cx, 18, cz, 8.5, 5.0, 8.5, 0xff7e24, MAT_GLOW);

  // 2. 槌目纹高腹紫铜暖酒茶瓮主体（y = 30..82）配黄铜腰箍与阶梯排烟顶冠（y = 82..106）
  lathe(
    g,
    cx,
    cz,
    [
      [30, 12.0],
      [38, 18.5],
      [54, 21.5],
      [68, 19.5],
      [78, 13.0],
      [82, 15.2],
    ],
    (x, y, z) => (y >= 53 && y <= 57 ? brass(x, y, z) : redCopper(x, y, z)),
    MAT_METAL
  );
  lathe(
    g,
    cx,
    cz,
    [
      [82, 13.5],
      [88, 9.5],
      [98, 6.2],
      [103, 7.6],
      [106, 4.0],
    ],
    brass,
    MAT_METAL
  );

  // 3. 左右对称高弯卷草黄铜双耳提把（x = 12..27 与 x = 65..80, y = 48..78）
  for (const s of [-1, 1]) {
    sweepTube(
      g,
      [
        [cx + s * 19, 68, cz, 2.2],
        [cx + s * 31, 75, cz, 2.2],
        [cx + s * 32, 58, cz, 2.0],
        [cx + s * 20, 50, cz, 2.2],
      ],
      brass,
      MAT_METAL
    );
    g.ellipsoid(cx + s * 32, 66, cz, 2.4, 4.5, 2.8, walnutDark);
  }

  // 4. 正面雕花黄铜龙头开关（z = cz + 19 .. cz + 28, y = 38..48）与下方接酒白瓷小盏（y = 8..20）
  sweepTube(
    g,
    [
      [cx, 42, cz + 18, 2.4],
      [cx, 43, cz + 25, 2.0],
      [cx, 37, cz + 26, 1.6],
    ],
    brass,
    MAT_METAL
  );
  g.box(cx - 3, 45, cz + 22, cx + 3, 47, cz + 24, brass, MAT_METAL);
  lathe(g, cx, cz + 25, [[8, 4.2], [13, 5.8], [18, 6.6]], porcelain);

  return finalizeCollectible(id, g, ctx);
}

// 16. 绘金点心架 (c11_col_gilt_tiered_pastry_stand)
function buildGiltTieredPastryStand(id, ctx) {
  const g = grid(88, 114, 88, 0.0056);
  const cx = 44;
  const cz = 44;

  const walnutDark = paint('timber', 0x3b2317);
  const walnutMid = paint('timber', 0x633e29);
  const cobaltVelvet = paint('silk', 0x1e3b73);
  const porcelainWhite = paint('plaster', 0xf5f2ea);
  const celadonJade = paint('glaze', 0x90c7b2);
  const cobaltBlue = paint('glaze', 0x2b569e);
  const raspberryRed = paint('silk', 0xc9344c);
  const pistachioGreen = paint('thatch', 0x76b865);
  const lemonIcing = paint('plaster', 0xf5d456);
  const pastryCrust = paint('timber', 0xc98c4a);
  const lilacMacaron = paint('silk', 0x9b6ec2);
  const giltGold = coarsePaint('metal', 0xe8b848, 2);

  buildCollectorPlinth(g, 8, 79, 8, 79, walnutDark, walnutMid, giltGold, cobaltVelvet);

  // 中轴车削鎏金立柱（y = 8..98）与顶端心形提环（y = 97..110）
  lathe(g, cx, cz, [[8, 8.5], [13, 3.2], [96, 2.2]], giltGold, MAT_METAL);
  for (let deg = 0; deg < 360; deg += 8) {
    const rad = (deg * Math.PI) / 180;
    const px = Math.round(cx + Math.cos(rad) * 6.0);
    const py = Math.round(103 + Math.sin(rad) * 6.0);
    g.ellipsoid(px, py, cz, 1.5, 1.5, 1.5, giltGold, MAT_METAL);
  }

  // 三层描金边青花白瓷与粉青瓷圆盘（y = 26, 56, 84；半径递减 33, 25, 17）及满盘精致茶点
  const tiers = [
    { py: 26, rad: 32, plateCol: porcelainWhite, rimAccent: cobaltBlue },
    { py: 56, rad: 24, plateCol: celadonJade, rimAccent: porcelainWhite },
    { py: 84, rad: 16, plateCol: porcelainWhite, rimAccent: cobaltBlue },
  ];
  for (const [ti, tier] of tiers.entries()) {
    for (let dy = 0; dy <= 3; dy += 1) {
      const rOuter = tier.rad + dy * 0.8;
      const ir = Math.ceil(rOuter + 1);
      for (let dz = -ir; dz <= ir; dz += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const r = Math.hypot(dx, dz);
          if (r > rOuter) continue;
          const isGoldEdge = dy === 3 && r >= rOuter - 1.6;
          const isBlueFloral = dy >= 2 && r >= rOuter - 4.2 && r < rOuter - 1.6 && ((dx + dz) % 5 === 0);
          const col = isGoldEdge ? giltGold : isBlueFloral ? tier.rimAccent : tier.plateCol;
          const mat = isGoldEdge ? MAT_METAL : MAT_MATTE;
          g.set(cx + dx, tier.py + dy, cz + dz, col(cx + dx, tier.py + dy, cz + dz), mat);
        }
      }
    }

    // 每层环绕摆放立体西点（底层：6 枚覆盆子酥塔与司康；中层：6 枚开心果与紫罗兰马卡龙；顶层：4 枚柠檬糖霜方糕）
    const count = ti === 2 ? 4 : 6;
    const ringR = tier.rad * 0.58;
    for (let k = 0; k < count; k += 1) {
      const a = (k / count) * Math.PI * 2 + ti * 0.4;
      const px = Math.round(cx + Math.cos(a) * ringR);
      const pz = Math.round(cz + Math.sin(a) * ringR);
      const baseTop = tier.py + 3;
      if (ti === 0) {
        lathe(g, px, pz, [[baseTop, 4.2], [baseTop + 4, 4.8]], pastryCrust);
        g.ellipsoid(px, baseTop + 6, pz, 3.4, 2.4, 3.4, (k & 1) === 0 ? raspberryRed : porcelainWhite);
      } else if (ti === 1) {
        const macCol = (k & 1) === 0 ? pistachioGreen : lilacMacaron;
        g.ellipsoid(px, baseTop + 2, pz, 3.8, 1.5, 3.8, macCol);
        g.ellipsoid(px, baseTop + 4, pz, 3.5, 1.2, 3.5, porcelainWhite);
        g.ellipsoid(px, baseTop + 5, pz, 3.8, 1.5, 3.8, macCol);
      } else {
        g.box(px - 3, baseTop, pz - 3, px + 3, baseTop + 5, pz + 3, lemonIcing);
        g.ellipsoid(px, baseTop + 6, pz, 1.6, 1.4, 1.6, raspberryRed);
      }
    }
  }

  return finalizeCollectible(id, g, ctx);
}

// 17. 铁艺香薰炉 (c11_col_wroughtiron_incense_stove)
function buildWroughtironIncenseStove(id, ctx) {
  const g = grid(84, 102, 74, 0.0055);
  const cx = 36;
  const cz = 37;

  const rosewoodDark = paint('timber', 0x382019);
  const rosewoodMid = paint('timber', 0x63372a);
  const emeraldVelvet = paint('silk', 0x225c47);
  const wroughtIron = coarsePaint('metal', 0x2d333d, 2);
  const bronzePatina = coarsePaint('metal', 0x588a70, 2);
  const copperBowl = coarsePaint('metal', 0xb86236, 2);
  const giltGold = coarsePaint('metal', 0xe5b547, 2);
  const celadonBox = paint('glaze', 0x88c4ae);

  buildCollectorPlinth(g, 6, 77, 8, 65, rosewoodDark, rosewoodMid, giltGold, emeraldVelvet);

  // 1. 四只S形锻铁卷草兽足（y = 8..25）托起香炉底盘
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      sweepTube(
        g,
        [
          [cx + sx * 14, 9, cz + sz * 14, 2.5],
          [cx + sx * 16, 17, cz + sz * 16, 2.2],
          [cx + sx * 11, 25, cz + sz * 11, 2.6],
        ],
        wroughtIron,
        MAT_METAL
      );
    }
  }

  // 2. 黑铁锻打镂空藤蔓鼓腹炉膛（y = 23..58）与内层煨燃雪松龙涎香红泥炭火芯（MAT_GLOW）
  lathe(
    g,
    cx,
    cz,
    [
      [23, 12.5],
      [32, 19.5],
      [45, 20.2],
      [55, 15.8],
      [58, 17.2],
    ],
    (x, y, z) => (y >= 55 ? copperBowl(x, y, z) : wroughtIron(x, y, z)),
    MAT_METAL
  );
  // 十字八窗镂空藤蔓透火格与内部暖琥珀香炭芯
  for (let deg = 0; deg < 360; deg += 45) {
    const rad = (deg * Math.PI) / 180;
    const vx = Math.round(cx + Math.cos(rad) * 18);
    const vz = Math.round(cz + Math.sin(rad) * 18);
    g.clearBox(vx - 3, 35, vz - 3, vx + 3, 47, vz + 3);
  }
  g.ellipsoid(cx, 40, cz, 13.5, 9.5, 13.5, 0xff9230, MAT_GLOW);

  // 左右如意云纹锻铁双耳（x = cx ± 24, y = 38..54）
  for (const s of [-1, 1]) {
    sweepTube(
      g,
      [
        [cx + s * 18, 52, cz, 2.0],
        [cx + s * 25, 54, cz, 2.0],
        [cx + s * 24, 41, cz, 1.8],
        [cx + s * 19, 39, cz, 2.0],
      ],
      wroughtIron,
      MAT_METAL
    );
  }

  // 3. 青铜绿锈镂花莲瓣高穹炉盖（y = 58..86）与鎏金莲苞宝顶（y = 86..97）
  for (let y = 58; y <= 86; y += 1) {
    const t = (y - 58) / 28;
    const rOuter = 16.2 * Math.cos(t * Math.PI * 0.46) + 1.5;
    const rInner = Math.max(0, rOuter - 2.6);
    const ir = Math.ceil(rOuter + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > rOuter || d < rInner) continue;
        const ang = Math.atan2(dz, dx);
        // 镂空透香花窗
        if (y >= 64 && y <= 78 && (y % 5 <= 1) && Math.cos(ang * 8) > 0.55) continue;
        g.set(cx + dx, y, cz + dz, bronzePatina(cx + dx, y, cz + dz), MAT_METAL);
      }
    }
  }
  lathe(g, cx, cz, [[86, 4.6], [91, 5.4], [95, 2.4], [97, 1.0]], giltGold, MAT_METAL);

  // 4. 底盘右侧配放粉青瓷合香丸小圆盒（cx = 65, cz = 37, y = 8..22）
  lathe(g, 65, 37, [[8, 6.8], [15, 7.6], [19, 6.4]], celadonBox);
  lathe(g, 65, 37, [[19, 2.0], [22, 1.4]], giltGold, MAT_METAL);

  return finalizeCollectible(id, g, ctx);
}

// 18. 竹筹记分盘 (c11_col_bamboo_tally_chip_tray)
function buildBambooTallyChipTray(id, ctx) {
  const g = grid(104, 58, 86, 0.0056);
  const rosewoodDark = paint('timber', 0x382018);
  const rosewoodMid = paint('timber', 0x623928);
  const crimsonVelvet = paint('silk', 0x7a1a22);
  const spottedBamboo = paint('timber', 0x6c7d47);
  const paleBamboo = paint('thatch', 0x9cb068);
  const vermilionChip = paint('silk', 0xc9352e);
  const celadonJade = paint('glaze', 0x82c4ad);
  const ivoryBone = paint('plaster', 0xf2ece0);
  const ebonyDot = paint('timber', 0x1d1a18);
  const brass = coarsePaint('metal', 0xe2b246, 2);

  buildCollectorPlinth(g, 5, 98, 6, 79, rosewoodDark, rosewoodMid, brass, crimsonVelvet);

  // 1. 紫竹雕节四格挖槽筹码收纳匣（x = 10..93, z = 12..73, y = 8..23）
  g.box(10, 8, 12, 93, 12, 73, spottedBamboo);
  // 外框四壁与十字分格竹隔梁
  g.box(10, 12, 12, 93, 23, 15, paleBamboo);
  g.box(10, 12, 70, 93, 23, 73, paleBamboo);
  g.box(10, 12, 12, 13, 23, 73, paleBamboo);
  g.box(90, 12, 12, 93, 23, 73, paleBamboo);
  g.box(50, 12, 15, 53, 22, 70, spottedBamboo);
  g.box(13, 12, 41, 90, 22, 44, spottedBamboo);
  // 四角黄铜包角护件
  for (const bx of [10, 90]) {
    for (const bz of [12, 70]) {
      g.box(bx, 12, bz, bx + 3, 24, bz + 3, brass, MAT_METAL);
    }
  }

  // 2. 四格内整齐码放与斜叠的四色刻花记分长筹（朱漆、青玉、白骨、黄铜）
  const compartments = [
    { x0: 16, x1: 46, z0: 18, z1: 38, col: vermilionChip, mat: MAT_MATTE },
    { x0: 16, x1: 46, z0: 47, z1: 67, col: celadonJade, mat: MAT_MATTE },
    { x0: 56, x1: 86, z0: 18, z1: 38, col: ivoryBone, mat: MAT_MATTE },
    { x0: 56, x1: 86, z0: 47, z1: 67, col: brass, mat: MAT_METAL },
  ];
  for (const c of compartments) {
    for (let row = 0; row < 4; row += 1) {
      const czBar = c.z0 + 2 + row * 4;
      g.box(c.x0, 13, czBar, c.x1, 17 + (row % 2) * 2, czBar + 2, c.col, c.mat);
      // 筹面点数刻痕
      g.set(c.x0 + 8, 18 + (row % 2), czBar + 1, ebonyDot(c.x0, 18, czBar), MAT_MATTE);
      g.set(c.x0 + 18, 18 + (row % 2), czBar + 1, ebonyDot(c.x0, 18, czBar), MAT_MATTE);
    }
  }

  // 3. 后排紫竹牌坊式博戏记分高屏架（z = 12..18, y = 23..48）托立青玉庄家瑞兽大印与双枚骨骰
  g.box(28, 23, 12, 32, 46, 16, spottedBamboo);
  g.box(71, 23, 12, 75, 46, 16, spottedBamboo);
  g.box(25, 44, 11, 78, 48, 17, paleBamboo);
  // 中央庄家青玉镇席印章与双枚象牙骨骰（y = 22..40）
  g.box(33, 22, 12, 70, 26, 19, spottedBamboo);
  g.box(46, 26, 13, 57, 36, 19, celadonJade);
  lathe(g, 51.5, 16, [[36, 3.6], [41, 2.2]], brass, MAT_METAL);
  for (const dxDie of [37, 63]) {
    g.box(dxDie, 26, 14, dxDie + 4, 30, 18, ivoryBone);
    g.set(dxDie + 2, 31, 16, vermilionChip(dxDie, 31, 16), MAT_MATTE);
  }

  return finalizeCollectible(id, g, ctx);
}

/* ==========================================================================
 * Part 2 后 18 项乐器与茶咖香炉雅器 V3 注册表与升级适配器
 * ========================================================================== */

export const PART2_COLLECTIBLE_SCULPT_SPECS = Object.freeze({
  // A 组：12 件各族慢生活乐器
  c11_col_birch_carved_panpipes: Object.freeze({
    vs: 0.0062,
    span: [58, 75, 24],
    build: buildBirchCarvedPanpipes,
  }),
  c11_col_steppe_horsehead_fiddle: Object.freeze({
    vs: 0.0076,
    span: [46, 115, 26],
    build: buildSteppeHorseheadFiddle,
  }),
  c11_col_dwarf_brass_basshorn: Object.freeze({
    vs: 0.0074,
    span: [56, 98, 37],
    build: buildDwarfBrassBasshorn,
  }),
  c11_col_island_cocoshell_lute: Object.freeze({
    vs: 0.0068,
    span: [40, 103, 24],
    build: buildIslandCocoshellLute,
  }),
  c11_col_crown_reed_portative: Object.freeze({
    vs: 0.0072,
    span: [64, 93, 34],
    build: buildCrownReedPortative,
  }),
  c11_col_silverbell_hand_tambour: Object.freeze({
    vs: 0.0062,
    span: [52, 76, 24],
    build: buildSilverbellHandTambour,
  }),
  c11_col_darkcrystal_string_harp: Object.freeze({
    vs: 0.0074,
    span: [50, 106, 24],
    build: buildDarkcrystalStringHarp,
  }),
  c11_col_halfling_merry_piccolo: Object.freeze({
    vs: 0.0058,
    span: [72, 64, 28],
    build: buildHalflingMerryPiccolo,
  }),
  c11_col_ironthorn_oxhorn_bugle: Object.freeze({
    vs: 0.0068,
    span: [74, 74, 24],
    build: buildIronthornOxhornBugle,
  }),
  c11_col_clockwork_hurdy_gurdy: Object.freeze({
    vs: 0.0068,
    span: [79, 54, 33],
    build: buildClockworkHurdyGurdy,
  }),
  c11_col_pearwood_bentneck_pipa: Object.freeze({
    vs: 0.0074,
    span: [43, 113, 25],
    build: buildPearwoodBentneckPipa,
  }),
  c11_col_bronze_chime_bellrack: Object.freeze({
    vs: 0.0076,
    span: [90, 85, 26],
    build: buildBronzeChimeBellrack,
  }),

  // B 组：6 件茶咖甜点与香道雅器
  c11_col_brass_siphon_brewer: Object.freeze({
    vs: 0.0056,
    span: [66, 112, 54],
    build: buildBrassSiphonBrewer,
  }),
  c11_col_silver_iced_tea_decanter: Object.freeze({
    vs: 0.0056,
    span: [90, 92, 62],
    build: buildSilverIcedTeaDecanter,
  }),
  c11_col_twinlug_copper_warmer: Object.freeze({
    vs: 0.0056,
    span: [76, 107, 64],
    build: buildTwinlugCopperWarmer,
  }),
  c11_col_gilt_tiered_pastry_stand: Object.freeze({
    vs: 0.0056,
    span: [72, 111, 72],
    build: buildGiltTieredPastryStand,
  }),
  c11_col_wroughtiron_incense_stove: Object.freeze({
    vs: 0.0055,
    span: [72, 98, 58],
    build: buildWroughtironIncenseStove,
  }),
  c11_col_bamboo_tally_chip_tray: Object.freeze({
    vs: 0.0056,
    span: [94, 49, 74],
    build: buildBambooTallyChipTray,
  }),
});

const INSTRUMENT_SOCKET_BONE_MAP = Object.freeze({
  'grip.R': 'hand.R',
  'grip.L': 'hand.L',
  'back.high': 'chest',
  'back.low': 'spine',
  'belt.L': 'pelvis',
  'belt.R': 'pelvis',
});

function roundSocket6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

function roundSocket3(n) {
  const v = Math.round(Number(n) * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
}

function eulerToInstrumentQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);

  const qx = sx * cy * cz + cx * sy * sz;
  const qy = cx * sy * cz - sx * cy * sz;
  const qz = cx * cy * sz + sx * sy * cz;
  const qw = cx * cy * cz - sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;
  return Object.freeze({
    x: roundSocket6(qx / len),
    y: roundSocket6(qy / len),
    z: roundSocket6(qz / len),
    w: roundSocket6(qw / len),
  });
}

function composeInstrumentColMajorMat4(pos, quat, scale = { x: 1, y: 1, z: 1 }) {
  const { x, y, z, w } = quat;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = z * z2;

  return Object.freeze([
    roundSocket6((1 - (yy + zz)) * scale.x),
    roundSocket6((xy + wz) * scale.x),
    roundSocket6((xz - wy) * scale.x),
    0,
    roundSocket6((xy - wz) * scale.y),
    roundSocket6((1 - (xx + zz)) * scale.y),
    roundSocket6((yz + wx) * scale.y),
    0,
    roundSocket6((xz + wy) * scale.z),
    roundSocket6((yz - wx) * scale.z),
    roundSocket6((1 - (xx + yy)) * scale.z),
    0,
    roundSocket6(pos.x),
    roundSocket6(pos.y),
    roundSocket6(pos.z),
    1,
  ]);
}

function createInstrumentRigSocket(socketId, parentBoneId, pos, eulerRad = [0, 0, 0]) {
  const position = Object.freeze({
    x: roundSocket3(pos.x),
    y: roundSocket3(pos.y),
    z: roundSocket3(pos.z),
  });
  const rotation = eulerToInstrumentQuat(eulerRad[0] ?? 0, eulerRad[1] ?? 0, eulerRad[2] ?? 0);
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  const localMatrix = composeInstrumentColMajorMat4(position, rotation, scale);
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix,
  });
}

function buildW08InstrumentAttachment(id, bounds, cfg) {
  const primaryBone = INSTRUMENT_SOCKET_BONE_MAP[cfg.primarySocket] || 'hand.R';
  const primaryGrip = createInstrumentRigSocket(
    cfg.primarySocket,
    primaryBone,
    cfg.primaryPos,
    cfg.primaryEuler
  );
  const secondaryBone = INSTRUMENT_SOCKET_BONE_MAP[cfg.secondarySocket] || 'hand.L';
  const secondaryGrip = createInstrumentRigSocket(
    cfg.secondarySocket,
    secondaryBone,
    cfg.secondaryPos,
    cfg.secondaryEuler
  );
  const stowBone = INSTRUMENT_SOCKET_BONE_MAP[cfg.stowSocket] || 'chest';
  const stowGrip = createInstrumentRigSocket(
    cfg.stowSocket,
    stowBone,
    cfg.stowPos,
    cfg.stowEuler
  );

  const clearanceCollider = Object.freeze({
    id: `${id}_clearance_aabb`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: id,
    floorId: 0,
    revision: 1,
    tag: 'attachment_clearance',
    bounds: Object.freeze({
      min: Object.freeze({
        x: roundSocket3(bounds.min.x - 0.02),
        y: roundSocket3(bounds.min.y),
        z: roundSocket3(bounds.min.z - 0.02),
      }),
      max: Object.freeze({
        x: roundSocket3(bounds.max.x + 0.02),
        y: roundSocket3(bounds.max.y + 0.02),
        z: roundSocket3(bounds.max.z + 0.02),
      }),
    }),
  });

  const attachmentProfile = Object.freeze({
    primarySocket: cfg.primarySocket,
    primaryGrip,
    secondarySocket: cfg.secondarySocket,
    secondaryGrip,
    stowSocket: cfg.stowSocket,
    stowGrip,
    inheritScale: false,
    clearanceShapes: Object.freeze([clearanceCollider]),
    exclusiveChannels: Object.freeze(['hand_r_tool', 'hand_l_tool']),
  });

  const gripSockets = Object.freeze([primaryGrip, secondaryGrip, stowGrip]);
  return { attachmentProfile, gripSockets };
}

// W08 Carbon-07 (6) + W09 Carbon-02 (6) = all 12 playable cultural musical instruments avatar socket specs
const INSTRUMENT_ATTACHMENT_SPECS = Object.freeze({
  // W08 Carbon-07 (preserved verbatim)
  c11_col_birch_carved_panpipes: Object.freeze({
    primarySocket: 'grip.R',
    primaryPos: { x: 0.092, y: 0.215, z: 0.012 },
    primaryEuler: [0.06, 0, -0.05],
    secondarySocket: 'grip.L',
    secondaryPos: { x: -0.092, y: 0.195, z: 0.012 },
    secondaryEuler: [0.06, 0, 0.05],
    stowSocket: 'belt.R',
    stowPos: { x: 0, y: 0.232, z: -0.042 },
    stowEuler: [0, 1.570796, 0.18],
  }),
  c11_col_bronze_chime_bellrack: Object.freeze({
    primarySocket: 'grip.R',
    primaryPos: { x: 0.145, y: 0.115, z: 0.056 },
    primaryEuler: [-0.22, 0, 0],
    secondarySocket: 'grip.L',
    secondaryPos: { x: -0.145, y: 0.115, z: 0.056 },
    secondaryEuler: [-0.22, 0, 0],
    stowSocket: 'back.high',
    stowPos: { x: 0, y: 0.345, z: -0.052 },
    stowEuler: [0, 0, 0],
  }),
  c11_col_clockwork_hurdy_gurdy: Object.freeze({
    primarySocket: 'grip.L',
    primaryPos: { x: -0.058, y: 0.228, z: 0.036 },
    primaryEuler: [0.12, 0.18, 0],
    secondarySocket: 'grip.R',
    secondaryPos: { x: 0.218, y: 0.312, z: 0 },
    secondaryEuler: [0, -0.35, 0.24],
    stowSocket: 'back.low',
    stowPos: { x: 0, y: 0.195, z: -0.068 },
    stowEuler: [0, 0, 0.32],
  }),
  c11_col_crown_reed_portative: Object.freeze({
    primarySocket: 'grip.L',
    primaryPos: { x: -0.064, y: 0.242, z: -0.068 },
    primaryEuler: [0.18, 0, 0.08],
    secondarySocket: 'grip.R',
    secondaryPos: { x: 0.048, y: 0.186, z: 0.076 },
    secondaryEuler: [-0.24, 0, 0],
    stowSocket: 'back.high',
    stowPos: { x: 0, y: 0.335, z: -0.078 },
    stowEuler: [0, 0, 0],
  }),
  c11_col_darkcrystal_string_harp: Object.freeze({
    primarySocket: 'grip.L',
    primaryPos: { x: 0.108, y: 0.355, z: -0.012 },
    primaryEuler: [0.08, -0.2, -0.14],
    secondarySocket: 'grip.R',
    secondaryPos: { x: 0.012, y: 0.415, z: 0.024 },
    secondaryEuler: [0, 0.26, 0],
    stowSocket: 'back.high',
    stowPos: { x: 0, y: 0.395, z: -0.048 },
    stowEuler: [0, 0, 0.22],
  }),
  c11_col_dwarf_brass_basshorn: Object.freeze({
    primarySocket: 'grip.R',
    primaryPos: { x: 0.016, y: 0.312, z: 0.042 },
    primaryEuler: [-0.15, 0.22, 0],
    secondarySocket: 'grip.L',
    secondaryPos: { x: -0.114, y: 0.285, z: 0.008 },
    secondaryEuler: [0.1, -0.2, 0.12],
    stowSocket: 'back.high',
    stowPos: { x: 0, y: 0.362, z: -0.076 },
    stowEuler: [0, 0, 0.18],
  }),

  // W09 Carbon-02 remaining 6 playable cultural musical instruments
  c11_col_halfling_merry_piccolo: Object.freeze({
    primarySocket: 'grip.L',
    primaryPos: { x: -0.056, y: 0.162, z: 0.018 },
    primaryEuler: [0.05, 0, 1.570796],
    secondarySocket: 'grip.R',
    secondaryPos: { x: 0.088, y: 0.162, z: 0.018 },
    secondaryEuler: [0.05, 0, 1.570796],
    stowSocket: 'belt.L',
    stowPos: { x: 0, y: 0.162, z: -0.042 },
    stowEuler: [0, 0, 0.24],
  }),
  c11_col_ironthorn_oxhorn_bugle: Object.freeze({
    primarySocket: 'grip.R',
    primaryPos: { x: -0.024, y: 0.222, z: 0.008 },
    primaryEuler: [-0.14, 0.18, 0.22],
    secondarySocket: 'grip.L',
    secondaryPos: { x: 0.096, y: 0.258, z: 0.012 },
    secondaryEuler: [-0.1, -0.16, -0.18],
    stowSocket: 'belt.R',
    stowPos: { x: 0, y: 0.215, z: -0.046 },
    stowEuler: [0, 1.570796, 0.2],
  }),
  c11_col_island_cocoshell_lute: Object.freeze({
    primarySocket: 'grip.L',
    primaryPos: { x: 0, y: 0.468, z: -0.008 },
    primaryEuler: [0.12, -0.18, -0.45],
    secondarySocket: 'grip.R',
    secondaryPos: { x: 0.024, y: 0.236, z: 0.032 },
    secondaryEuler: [-0.16, 0.2, 0.35],
    stowSocket: 'back.high',
    stowPos: { x: 0, y: 0.345, z: -0.046 },
    stowEuler: [0, 0, 0.26],
  }),
  c11_col_pearwood_bentneck_pipa: Object.freeze({
    primarySocket: 'grip.L',
    primaryPos: { x: 0, y: 0.555, z: 0.008 },
    primaryEuler: [0.08, -0.15, -0.18],
    secondarySocket: 'grip.R',
    secondaryPos: { x: 0.032, y: 0.268, z: 0.034 },
    secondaryEuler: [-0.14, 0.22, 0.16],
    stowSocket: 'back.high',
    stowPos: { x: 0, y: 0.415, z: -0.052 },
    stowEuler: [0, 0, 0.2],
  }),
  c11_col_silverbell_hand_tambour: Object.freeze({
    primarySocket: 'grip.L',
    primaryPos: { x: -0.118, y: 0.248, z: 0 },
    primaryEuler: [0.08, 0.2, 0],
    secondarySocket: 'grip.R',
    secondaryPos: { x: 0.036, y: 0.268, z: 0.024 },
    secondaryEuler: [-0.18, -0.24, 0],
    stowSocket: 'belt.L',
    stowPos: { x: 0, y: 0.245, z: -0.042 },
    stowEuler: [0, 1.570796, 0.12],
  }),
  c11_col_steppe_horsehead_fiddle: Object.freeze({
    primarySocket: 'grip.L',
    primaryPos: { x: 0, y: 0.535, z: -0.008 },
    primaryEuler: [0.06, -0.16, -0.08],
    secondarySocket: 'grip.R',
    secondaryPos: { x: 0.078, y: 0.328, z: 0.034 },
    secondaryEuler: [0, 0.25, 0.12],
    stowSocket: 'back.high',
    stowPos: { x: 0, y: 0.435, z: -0.054 },
    stowEuler: [0, 0, 0.18],
  }),
});

export function upgradeCollectiblePart2Entry(entry, rawSpec, makeSocketsFn) {
  if (!entry || entry.craftTier === MASTER) return entry;
  const sculpt = PART2_COLLECTIBLE_SCULPT_SPECS[entry.id];
  if (!sculpt) return entry;

  const [w, h, d] = sculpt.span.map((n) => +(n * sculpt.vs).toFixed(5));
  const nextBounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: 0, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: h, z: d / 2 }),
  });
  const nextSockets =
    typeof makeSocketsFn === 'function' && rawSpec
      ? makeSocketsFn(rawSpec, nextBounds)
      : entry.interactionSockets;

  const attachCfg = INSTRUMENT_ATTACHMENT_SPECS[entry.id];
  if (!attachCfg) {
    return upgrade(entry, sculpt.build, sculpt.vs, sculpt.span, {
      interactionSockets: nextSockets,
    });
  }

  const { attachmentProfile, gripSockets } = buildW08InstrumentAttachment(
    entry.id,
    nextBounds,
    attachCfg
  );
  const baseCreateInstance = entry.createInstance;
  function createInstance() {
    const inst = baseCreateInstance();
    inst.attachmentProfile = attachmentProfile;
    inst.gripSockets = gripSockets;
    return inst;
  }

  return upgrade(entry, sculpt.build, sculpt.vs, sculpt.span, {
    interactionSockets: nextSockets,
    attachmentProfile,
    gripSockets,
    createInstance,
  });
}
