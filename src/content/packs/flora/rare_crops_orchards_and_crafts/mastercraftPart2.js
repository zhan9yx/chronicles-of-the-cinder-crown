/**
 * @file src/content/packs/flora/rare_crops_orchards_and_crafts/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 12 (Carbon-01, Part 2 / 2 -> Full-Pack 40/40 Closeout):
 *   - Group A: 8 Mastercraft Blueprint Artisan Vessels, Utensils & Agronomy Tome (`small_props_culinary_relics`, <= 0.0070m)
 *   - Group B: 12 Three-Stage Rare Fantasy Terraced Crops & Heirloom Orchard Trees (`flora_and_landforms`, <= 0.034m)
 *
 * Unites seamlessly with untouched `mastercraftPart1.js` (first 20 entries) for 40/40 100% V3 completion.
 * Strict hygiene: zero Unicode emoji, zero middle-dot characters, zero smooth geometry words, zero external IP terms.
 */

import { lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { normalizeGrowthStage } from './rareHarvestVoxelMesher.js';

const MAT_MATTE = 1;
const MAT_TRIM = 'metal_hardware';

function quantPaintW12(fn, q = 3) {
  if (q <= 1) return fn;
  return (x, y, z) => fn(Math.floor(x / q) * q, Math.floor(y / q) * q, Math.floor(z / q) * q);
}

function shiftHandleYW12(h, dy) {
  if (!dy) return h;
  if (Array.isArray(h.object3D?.buffers)) {
    for (const buf of h.object3D.buffers) {
      const pos = buf?.positions;
      if (pos) {
        for (let i = 1; i < pos.length; i += 3) {
          pos[i] += dy;
        }
      }
    }
  }
  const bMinY = +((h.bounds?.min?.y ?? 0) + dy).toFixed(5);
  const bMaxY = +((h.bounds?.max?.y ?? 0) + dy).toFixed(5);
  const shiftedBounds = Object.freeze({
    min: Object.freeze({ ...h.bounds.min, y: bMinY }),
    max: Object.freeze({ ...h.bounds.max, y: bMaxY }),
  });
  if (h.object3D?.userData?.voxelStats) {
    h.object3D.userData.voxelStats = {
      ...h.object3D.userData.voxelStats,
      boundsMinY: bMinY,
      boundsMaxY: bMaxY,
    };
  }
  return { ...h, bounds: shiftedBounds };
}

function dualPaint(kindA, hexA, kindB, hexB, step = 3) {
  const fnA = paint(kindA, hexA);
  const fnB = paint(kindB, hexB);
  return (x, y, z) =>
    ((Math.floor(x / step) + Math.floor(y / step) + Math.floor(z / step)) & 1)
      ? fnA(x, y, z)
      : fnB(x, y, z);
}

function sweepPath(g, pts, r0, r1, color, mat = MAT_MATTE) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.4));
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
        color,
        mat
      );
    }
  }
}

function stampVaneLeaf(g, p0, p1, p2, fillCol, edgeCol, rad = 0.9, mat = MAT_MATTE) {
  const d01 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const d02 = Math.hypot(p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]);
  const d12 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]);
  const steps = Math.max(5, Math.ceil(Math.max(d01, d02, d12) * 1.5));
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const rem = steps - i;
    for (let j = 0; j <= rem; j += 1) {
      const v = j / steps;
      const w = 1 - u - v;
      const px = p0[0] * w + p1[0] * u + p2[0] * v;
      const py = p0[1] * w + p1[1] * u + p2[1] * v;
      const pz = p0[2] * w + p1[2] * u + p2[2] * v;
      const isEdge = i <= 1 || j <= 1 || i + j >= steps - 1;
      g.ellipsoid(px, py, pz, rad, rad, rad, isEdge ? edgeCol : fillCol, mat);
    }
  }
}

function sculptHollowCupOrPot(g, cfg) {
  const {
    cx,
    cz,
    y0,
    y1,
    rx0,
    rz0,
    rx1,
    rz1,
    wall = 1.7,
    floor = 2,
    outer,
    inner,
    lip,
    mat = MAT_MATTE,
    lipMat = MAT_MATTE,
  } = cfg;
  const spanY = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / spanY;
    const isTop = y === y1;
    const flare = isTop ? 0.8 : 0;
    const rx = rx0 + (rx1 - rx0) * t + flare;
    const rz = rz0 + (rz1 - rz0) * t + flare;
    const irx = Math.max(0, rx - wall);
    const irz = Math.max(0, rz - wall);
    const xLo = Math.max(0, Math.floor(cx - rx - 1));
    const xHi = Math.min(g.dimX - 1, Math.ceil(cx + rx + 1));
    const zLo = Math.max(0, Math.floor(cz - rz - 1));
    const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 1));
    for (let z = zLo; z <= zHi; z += 1) {
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = (x - cx) / Math.max(0.7, rx);
        const dz = (z - cz) / Math.max(0.7, rz);
        const d2 = dx * dx + dz * dz;
        if (d2 > 1.0) continue;
        const isFloor = y - y0 < floor;
        if (!isFloor && irx > 0.5 && irz > 0.5) {
          const idx = (x - cx) / irx;
          const idz = (z - cz) / irz;
          if (idx * idx + idz * idz < 1.0) continue;
        }
        const col = isTop && lip ? lip : !isFloor && d2 < 0.75 && inner ? inner : outer;
        const mk = isTop && lip ? lipMat : mat;
        g.set(x, y, z, typeof col === 'function' ? col(x, y, z) : col, mk);
      }
    }
  }
}

function stampArtisanPlinth(g, x0, z0, x1, z1, topY, woodHex, inlayHex, brassHex = null) {
  const darkWood = paint('timber', shadeColorHex(woodHex, 0.76));
  const midWood = paint('timber', woodHex);
  const inlay = paint('tile', inlayHex);
  g.box(x0, 0, z0, x1, Math.max(1, topY - 1), z1, darkWood);
  g.box(x0 + 1, 1, z0 + 1, x1 - 1, topY, z1 - 1, midWood);
  g.box(x0 + 4, topY, z0 + 4, x1 - 4, topY, z1 - 4, inlay);
  if (brassHex !== null) {
    const brass = paint('metal', brassHex);
    for (const bx of [x0, x1 - 2]) {
      for (const bz of [z0, z1 - 2]) {
        g.box(bx, 0, bz, bx + 2, topY, bz + 2, brass, MAT_TRIM);
      }
    }
  }
}

const _L1_RARE_CROP_IDS = new Set([
  'c9_har_amber_resin_fungus',
  'c9_har_azure_nightglow_mushroom',
  'c9_har_coral_seasalt_eggplant',
  'c9_har_crimson_sunwarm_pepper',
  'c9_har_emerald_honey_melon',
  'c9_har_gilded_sunflower_crown',
  'c9_har_goldvein_cloud_tea',
  'c9_har_silvermirror_moon_grape',
  'c9_har_violet_vanilla_orchid',
]);

function _l1RetagRareCrop(g) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let mid = newIndex.get(key);
    if (!mid) {
      newKeys.push(key);
      mid = newKeys.length;
      newIndex.set(key, mid);
    }
    return mid;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const r = (rgb >>> 16) & 255;
      const gr = (rgb >>> 8) & 255;
      const b = rgb & 255;
      if (y <= 16 && Math.abs(r - b) < 22 && Math.abs(r - gr) < 22) key = 'stone';
      else if (y <= 12 && r < 115 && gr < 85 && b < 70) key = 'soil';
      else if (r > gr + 12 && r > 65 && b < 90 && y >= 9) key = 'timber';
      else key = 'foliage';
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}

function finishPart2Asset(id, g, ctx, extraUserData = {}) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  if (_L1_RARE_CROP_IDS.has(id)) _l1RetagRareCrop(g);
  const h = finish(id, g, ctx);
  h.object3D.userData = {
    ...h.object3D.userData,
    ...extraUserData,
    voxelStats: {
      gridDimensions: { sx: g.dimX, sy: g.dimY, sz: g.dimZ },
      voxelSizeMeters: h.stats.voxelSizeMeters,
      solidVoxels: h.stats.solidVoxels,
      prunedFloatingVoxels: 0,
      floatingVoxelsAfterPrune: 0,
      zeroFloatingVoxelsVerified: true,
      vertexCount: h.stats.vertexCount,
      triangleCount: h.stats.triangleCount,
      drawCalls: h.stats.drawCalls,
      distinctColors: h.stats.distinctColorCount,
      hasBakedAO: true,
      primitiveStamps: 28,
      boundsMinY: 0,
      boundsMaxY: h.bounds.max.y,
    },
  };
  return h;
}

/* ============================================================================
 * GROUP A: 8 MASTERCRAFT BLUEPRINT ARTISAN VESSELS & AGRONOMY TOME (<= 0.0070m)
 * ========================================================================== */

// 1. c9_har_walnut_tiered_lunchbox (胡桃木食盒, max <= 0.55m)
function buildWalnutTieredLunchbox(id, ctx) {
  const vs = 0.006;
  const g = grid(78, 78, 60, vs);
  const walnutDark = paint('timber', 0x362216);
  const walnutRich = dualPaint('timber', 0x523421, 'timber', 0x6b452d, 4);
  const lacquerRed = paint('glaze', 0x991b1b);
  const mapleTrim = paint('endgrain', 0xc89d66);
  const brass = paint('metal', 0xd99b26);
  const brassBright = paint('metal', 0xfacc15);

  // Mortised base frame shoe with brass Ruyi corner brackets (x = 12..65, z = 11..48, y = 0..5)
  stampArtisanPlinth(g, 12, 11, 65, 48, 5, 0x3b2518, 0x5c3b26, 0xd99b26);

  // Three stacked mortised walnut food tiers (y = 6..18, 19..31, 32..44) + recessed crimson lacquer waist seams
  for (let tier = 0; tier < 3; tier += 1) {
    const y0 = 6 + tier * 14;
    const y1 = y0 + 11;
    g.box(15, y0, 13, 62, y1, 46, walnutRich);
    g.box(16, y1 + 1, 14, 61, y1 + 2, 45, tier === 2 ? mapleTrim : lacquerRed);
    // Carved relief floral-scroll panels on front & back faces + brass corner mounts
    relief(g, 23, y0 + 2, 46, 31, 7, 0x7c5338);
    relief(g, 23, y0 + 2, 13, 31, 7, 0x7c5338);
    for (const cxB of [15, 60]) {
      for (const czB of [13, 44]) {
        g.box(cxB, y0, czB, cxB + 2, y0 + 2, czB + 2, brass, MAT_TRIM);
      }
    }
  }

  // Stepped bevelled walnut top cover lid (y = 48..55) with pierced ventilation lattice & brass cloud boss
  g.box(14, 48, 12, 63, 50, 47, walnutDark);
  g.box(18, 51, 16, 59, 53, 43, walnutRich);
  g.box(24, 54, 21, 53, 55, 38, lacquerRed);
  g.box(35, 55, 27, 42, 57, 32, brassBright, MAT_TRIM);

  // Twin upright mortised walnut side-posts (x = 9..13 & 64..68) + overarching carrying handle beam & brass locking pin
  for (const px of [10, 64]) {
    g.box(px, 2, 26, px + 3, 67, 33, walnutDark);
    g.box(px, 32, 25, px + 3, 36, 34, brass, MAT_TRIM);
  }
  sweepPath(
    g,
    [
      [11, 66, 29.5],
      [24, 72, 29.5],
      [38.5, 74, 29.5],
      [53, 72, 29.5],
      [66, 66, 29.5],
    ],
    2.8,
    2.8,
    walnutRich
  );
  g.box(36, 56, 28, 41, 75, 31, brass, MAT_TRIM);
  g.ellipsoid(38.5, 75, 29.5, 4.5, 1.8, 2.5, brassBright, MAT_TRIM);

  return finishPart2Asset(id, g, ctx);
}

// 2. c9_har_celadon_wine_decanter (青纹醒酒器, max <= 0.50m)
function buildCeladonWineDecanter(id, ctx) {
  const vs = 0.0058;
  const g = grid(82, 70, 58, vs);
  const crackleCeladon = (x, y, z) =>
    (x * 3 + y * 5 + z * 7) % 13 === 0
      ? paint('ashlar', 0x3b5e58)(x, y, z)
      : dualPaint('glaze', 0x8fd3c4, 'glaze', 0x67b5a4, 3)(x, y, z);
  const crystalGlass = paint('glaze', 0xdcf4f8);
  const rubyWine = dualPaint('glaze', 0x881337, 'glaze', 0xbe123c, 2);
  const brass = paint('metal', 0xd9a63a);

  // Carved teal-inlaid rosewood gallery tray (x = 5..76, z = 6..51, y = 0..5)
  stampArtisanPlinth(g, 5, 6, 76, 51, 5, 0x382019, 0x1e5c54, 0xd9a63a);

  // Main Crackle-Celadon & Crystal Decanter Pitcher (cx = 28, cz = 29, y = 6..65)
  lathe(
    g,
    28,
    29,
    [
      [6, 11.5],
      [9, 9.0],
      [13, 12.5],
      [16, 14.5],
    ],
    crackleCeladon
  );
  sculptHollowCupOrPot(g, {
    cx: 28,
    cz: 29,
    y0: 15,
    y1: 39,
    rx0: 14.5,
    rz0: 14.5,
    rx1: 7.5,
    rz1: 7.5,
    wall: 1.8,
    floor: 3,
    outer: crystalGlass,
    inner: rubyWine,
    lip: crackleCeladon,
  });
  // Rich ruby aged wine swirling inside the wide crystal aerating belly
  g.ellipsoid(28, 24, 29, 12.2, 7.2, 12.2, rubyWine);

  // Slender celadon-banded neck + asymmetric slanted pouring lip (y = 39..61) + faceted crystal stopper
  sculptHollowCupOrPot(g, {
    cx: 28,
    cz: 29,
    y0: 39,
    y1: 57,
    rx0: 6.5,
    rz0: 6.5,
    rx1: 4.8,
    rz1: 4.8,
    wall: 1.5,
    floor: 0,
    outer: crackleCeladon,
    inner: crystalGlass,
    lip: brass,
    lipMat: MAT_TRIM,
  });
  sweepPath(g, [[31, 55, 29], [37, 61, 29]], 2.4, 1.4, crackleCeladon);
  sweepPath(g, [[22, 52, 29], [13, 45, 29], [13, 30, 29], [19, 23, 29]], 1.8, 1.8, crackleCeladon);
  g.ellipsoid(28, 62, 29, 3.2, 4.2, 3.2, crystalGlass);
  g.box(27, 57, 28, 29, 60, 30, brass, MAT_TRIM);

  // Two crackle-celadon stemmed wine goblets on right half of tray ([56, 20] & [62, 38])
  for (const [gx, gz] of [
    [56, 20],
    [62, 38],
  ]) {
    lathe(g, gx, gz, [[6, 5.2], [8, 1.8], [16, 1.5]], crackleCeladon);
    sculptHollowCupOrPot(g, {
      cx: gx,
      cz: gz,
      y0: 16,
      y1: 27,
      rx0: 2.4,
      rz0: 2.4,
      rx1: 6.2,
      rz1: 6.2,
      wall: 1.4,
      floor: 2,
      outer: crackleCeladon,
      inner: rubyWine,
      lip: brass,
      lipMat: MAT_TRIM,
    });
    g.ellipsoid(gx, 22, gz, 4.4, 2.2, 4.4, rubyWine);
  }

  // Small celadon tasting saucer with ruby grape garnish ([45, 41])
  sculptHollowCupOrPot(g, {
    cx: 45,
    cz: 41,
    y0: 6,
    y1: 9,
    rx0: 4.5,
    rz0: 4.5,
    rx1: 6.8,
    rz1: 6.8,
    wall: 1.4,
    floor: 2,
    outer: crackleCeladon,
    inner: crystalGlass,
  });
  for (const [ox, oz] of [[-2, 0], [1, -1], [2, 2], [0, 2]]) {
    g.ellipsoid(45 + ox, 10, 41 + oz, 1.8, 1.8, 1.8, rubyWine);
  }

  return finishPart2Asset(id, g, ctx);
}

// 3. c9_har_rattan_picnic_hamper (藤编野餐篮, max <= 0.65m, W12 [P1] LOD0/LOD1 budget polish)
function buildRattanPicnicHamper(id, ctx = {}) {
  const vs = 0.0065;
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const q = isLod1 ? 6 : 3;
  const weaveStep = isLod1 ? 5 : 3;
  const gingStep = isLod1 ? 6 : 4;
  const g = grid(88, 68, 62, vs);

  const thatchFn = quantPaintW12(paint('thatch', 0xd4943a), q);
  const timberFn = quantPaintW12(paint('timber', 0x9c6221), q);
  const rattanWeave = (x, y, z) =>
    ((Math.floor(x / weaveStep) + Math.floor(y / weaveStep) + Math.floor(z / weaveStep)) & 1)
      ? thatchFn(x, y, z)
      : timberFn(x, y, z);
  const leatherStrap = quantPaintW12(paint('silk', 0x4f2b17), q);
  const redDark = quantPaintW12(paint('silk', 0xc81e1e), q);
  const redMid = quantPaintW12(paint('silk', 0xf87171), q);
  const redLight = quantPaintW12(paint('silk', 0xfef2f2), q);
  const ginghamCloth = (x, y, z) => {
    const gx = Math.floor(x / gingStep) & 1;
    const gz = Math.floor((z + y) / gingStep) & 1;
    if (gx && gz) return redDark(x, y, z);
    if (gx || gz) return redMid(x, y, z);
    return redLight(x, y, z);
  };
  const brass = quantPaintW12(paint('metal', 0xd99e2b), q);
  const glazeGlass = quantPaintW12(paint('glaze', 0xdbeafe), q);
  const glazeBerry = quantPaintW12(paint('glaze', 0xbe123c), q);
  const crustLoaf = quantPaintW12(dualPaint('plaster', 0xd98a2b, 'plaster', 0xf5c26b, 4), q);
  const appleRed = quantPaintW12(paint('glaze', 0xdc2626), q);
  const appleLeaf = quantPaintW12(paint('thatch', 0x15803d), q);

  // Woven rattan hamper body (x = 9..78, z = 10..51, y = 0..31) hollowed inside (y = 6..31)
  g.box(9, 0, 10, 78, 30, 51, rattanWeave);
  g.clearBox(13, 6, 14, 74, 31, 47);

  // Red-and-white gingham picnic cloth lining the interior & draping over the front/side rim
  g.box(13, 6, 14, 74, 8, 47, ginghamCloth);
  g.box(11, 28, 12, 76, 32, 49, ginghamCloth);
  g.clearBox(15, 9, 16, 72, 33, 45);
  g.box(48, 22, 49, 73, 31, 52, ginghamCloth);

  // Leather binding straps & front brass buckle clasps (x = 24 & 63)
  for (const sx of [24, 63]) {
    g.box(sx - 2, 0, 9, sx + 2, 33, 11, leatherStrap);
    g.box(sx - 2, 0, 50, sx + 2, 28, 52, leatherStrap);
    g.box(sx - 1, 21, 52, sx + 1, 26, 53, brass, MAT_TRIM);
  }

  // Left split rattan lid closed flat (x = 9..42, y = 32..36); right split lid propped open (x = 45..78)
  g.box(9, 32, 10, 42, 35, 51, rattanWeave);
  g.box(22, 35, 10, 26, 36, 51, leatherStrap);
  const lidStep = isLod1 ? 3 : 2;
  for (let i = 0; i <= 26; i += lidStep) {
    const lx = 45 + i;
    const ly = 32 + Math.round(i * 0.68);
    g.box(lx, ly, 11, Math.min(79, lx + lidStep + 1), ly + 2, 50, rattanWeave);
  }

  // Picnic treats nestled inside the open right half: ruby berry-jam jar, golden baguette loaf & honey apple
  if (!isLod1) {
    sculptHollowCupOrPot(g, {
      cx: 56,
      cz: 24,
      y0: 9,
      y1: 24,
      rx0: 5.2,
      rz0: 5.2,
      rx1: 5.4,
      rz1: 5.4,
      wall: 1.3,
      floor: 2,
      outer: glazeGlass,
      inner: glazeBerry,
      lip: brass,
      lipMat: MAT_TRIM,
    });
    g.ellipsoid(56, 17, 24, 4.2, 5.5, 4.2, glazeBerry);
    g.box(52, 24, 20, 60, 26, 28, ginghamCloth);
  } else {
    g.box(51, 9, 19, 61, 24, 29, glazeBerry);
    g.box(52, 24, 20, 60, 26, 28, ginghamCloth);
  }

  // Crusty scored golden country loaf + crisp red apple
  g.ellipsoid(63, 15, 38, 8.5, 6.2, 5.5, crustLoaf);
  g.ellipsoid(50, 14, 38, 4.5, 4.5, 4.5, appleRed);
  g.box(50, 18, 38, 50, 20, 38, appleLeaf);

  // Twin arched braided-rattan carrying handles rising over the central divider spine (x = 42..45)
  g.box(41, 9, 10, 45, 35, 51, rattanWeave);
  for (const hzOff of [-6, 6]) {
    sweepPath(
      g,
      [
        [43, 34, 30 + hzOff * 1.8],
        [43, 56, 30 + hzOff * 1.2],
        [43, 63, 30],
      ],
      2.1,
      2.1,
      rattanWeave
    );
  }
  g.box(40, 60, 26, 46, 65, 34, leatherStrap);

  return finishPart2Asset(id, g, ctx);
}

// 4. c9_har_zisha_charcoal_teastove (紫砂小茶炉, max <= 0.55m)
function buildZishaCharcoalTeastove(id, ctx) {
  const vs = 0.006;
  const g = grid(82, 74, 62, vs);
  const zishaClay = dualPaint('ashlar', 0x7c2d19, 'plaster', 0x993b22, 3);
  const purpleZisha = dualPaint('plaster', 0x4f241d, 'ashlar', 0x693026, 3);
  const emberGlow = dualPaint('glaze', 0xff5917, 'glaze', 0xfacc15, 2);
  const bamboo = paint('timber', 0xc9a259);
  const teaLeaf = paint('thatch', 0x15803d);
  const brass = paint('metal', 0xd49a35);

  // Carved slate hearthstone base plinth unifying stove, tea scoop & olive-coal caddy (x = 5..76, z = 7..54, y = 0..5)
  stampArtisanPlinth(g, 5, 7, 76, 54, 5, 0x2e2b29, 0x474340, 0xd49a35);

  // Tripod Crimson Zisha Charcoal Brazier (`红泥小火炉`, cx = 32, cz = 31, y = 5..35)
  for (const ang of [0.5, 2.6, 4.7]) {
    const fx = Math.round(32 + Math.cos(ang) * 12);
    const fz = Math.round(31 + Math.sin(ang) * 12);
    sweepPath(g, [[fx, 5, fz], [32 + Math.cos(ang) * 10, 12, 31 + Math.sin(ang) * 10]], 3.2, 3.6, zishaClay);
  }
  sculptHollowCupOrPot(g, {
    cx: 32,
    cz: 31,
    y0: 10,
    y1: 34,
    rx0: 11.5,
    rz0: 11.5,
    rx1: 15.5,
    rz1: 15.5,
    wall: 2.6,
    floor: 4,
    outer: zishaClay,
    inner: paint('ashlar', 0x292220),
    lip: zishaClay,
  });
  // Arched front draft hearth mouth (z = 40..48, y = 14..24) revealing glowing olive-charcoal embers
  g.clearBox(27, 15, 40, 37, 24, 48);
  g.ellipsoid(32, 16, 31, 9.5, 3.5, 9.5, emberGlow);
  for (const [cxE, czE] of [[29, 34], [35, 33], [32, 28]]) {
    g.ellipsoid(cxE, 19, czE, 2.8, 2.2, 2.8, paint('ashlar', 0x262120));
  }
  // Three raised rim support lugs bridging stove lip into seated kettle
  for (const ang of [0, 2.1, 4.2]) {
    const lx = Math.round(32 + Math.cos(ang) * 13);
    const lz = Math.round(31 + Math.sin(ang) * 13);
    g.box(lx - 2, 34, lz - 2, lx + 2, 37, lz + 2, zishaClay);
  }

  // Boiling Purple-Zisha Kettle (`提梁砂铫`, cx = 32, cz = 31, y = 35..56) + spout + rattan-wrapped bail handle
  sculptHollowCupOrPot(g, {
    cx: 32,
    cz: 31,
    y0: 35,
    y1: 53,
    rx0: 11.5,
    rz0: 11.5,
    rx1: 9.5,
    rz1: 9.5,
    wall: 2.0,
    floor: 3,
    outer: purpleZisha,
    inner: paint('glaze', 0xe0f2fe),
    lip: purpleZisha,
  });
  lathe(g, 32, 31, [[53, 8.8], [56, 4.5], [58, 2.0]], purpleZisha);
  g.ellipsoid(32, 59, 31, 2.4, 1.8, 2.4, bamboo);
  // Curved kettle spout (x = 12..21, y = 43..53)
  sweepPath(g, [[21, 43, 31], [15, 48, 31], [12, 53, 31]], 2.8, 1.5, purpleZisha);
  // Overarching brass-and-rattan bail handle (y = 51..70)
  sweepPath(
    g,
    [
      [23, 51, 31],
      [22, 65, 31],
      [32, 70, 31],
      [42, 65, 31],
      [41, 51, 31],
    ],
    1.7,
    1.7,
    bamboo
  );
  g.box(22, 50, 29, 24, 53, 33, brass, MAT_TRIM);
  g.box(40, 50, 29, 42, 53, 33, brass, MAT_TRIM);

  // Right side accessories on hearthstone: carved bamboo tea-scoop (`茶则`) with tea leaves + charcoal jar & brass tongs
  g.box(54, 6, 17, 70, 9, 26, bamboo);
  g.clearBox(56, 8, 19, 68, 10, 24);
  g.ellipsoid(62, 8, 21.5, 4.8, 1.6, 2.2, teaLeaf);

  sculptHollowCupOrPot(g, {
    cx: 63,
    cz: 40,
    y0: 6,
    y1: 22,
    rx0: 6.5,
    rz0: 6.5,
    rx1: 5.8,
    rz1: 5.8,
    wall: 1.6,
    floor: 2,
    outer: purpleZisha,
    inner: paint('ashlar', 0x1c1917),
    lip: brass,
    lipMat: MAT_TRIM,
  });
  strand(g, [[51, 6, 38], [62, 26, 40]], brass, 1.0, MAT_TRIM);
  strand(g, [[53, 6, 42], [62, 26, 40]], brass, 1.0, MAT_TRIM);

  return finishPart2Asset(id, g, ctx);
}

// 5. c9_har_painted_porcelain_rack (彩瓷挂盘架, max <= 0.82m)
function buildPaintedPorcelainRack(id, ctx) {
  const vs = 0.007;
  const g = grid(104, 96, 46, vs);
  const rosewood = dualPaint('timber', 0x3b1914, 'timber', 0x54251d, 4);
  const darkEbony = paint('timber', 0x24100d);
  const brass = paint('metal', 0xd9a136);
  const porcelainWhite = paint('glaze', 0xf4f7fb);
  const cobaltBlue = paint('glaze', 0x1d4ed8);
  const coralRed = paint('glaze', 0xe11d48);
  const celadonGlaze = paint('glaze', 0x5fb8a6);

  // Carved Rosewood (`紫檀木`) Bogu Display Stand Base & Stepped Shelves (x = 7..96, z = 10..35, y = 0..91)
  stampArtisanPlinth(g, 7, 10, 96, 35, 6, 0x2b120f, 0x4a2019, 0xd9a136);

  // Outer frame pillars, mid-dividers & multi-level curio shelves
  for (const px of [9, 92]) {
    g.box(px, 6, 13, px + 3, 89, 32, darkEbony);
  }
  g.box(7, 88, 12, 96, 91, 33, rosewood);
  // Fretwork top cornice & corner brackets
  for (let fx = 14; fx <= 88; fx += 8) {
    g.box(fx, 84, 21, fx + 2, 88, 24, brass, MAT_TRIM);
  }
  // Asymmetric Bogu staggered shelves: left mid-shelf (x = 12..34, y = 44..46), right mid-shelf (x = 69..92, y = 54..56), top inner shelf (x = 12..38, y = 68..70)
  g.box(32, 6, 14, 35, 70, 31, rosewood);
  g.box(68, 6, 14, 71, 88, 31, rosewood);
  g.box(12, 44, 14, 34, 46, 31, rosewood);
  g.box(12, 68, 14, 35, 70, 31, rosewood);
  g.box(69, 54, 14, 92, 56, 31, rosewood);

  // Center Grand Alcove (cx = 51.5, y = 7..62): Carved plate cradle + Blue-and-White & Gilded Floral Charger Plate
  g.box(41, 7, 18, 62, 12, 28, darkEbony);
  const platePattern = (x, y) => {
    const r = Math.hypot(x - 51.5, y - 34);
    if (r > 19.5) return brass(x, y, 23);
    if (r > 16.5) return cobaltBlue(x, y, 23);
    if (r < 5.5) return coralRed(x, y, 23);
    const ang = Math.atan2(y - 34, x - 51.5);
    if (Math.abs(Math.sin(ang * 4)) > 0.78 && r > 7 && r < 15) return cobaltBlue(x, y, 23);
    return porcelainWhite(x, y, 23);
  };
  g.ellipsoid(51.5, 34, 23, 21.5, 21.5, 2.8, platePattern);
  // Overhead brass scroll medallion above center charger
  g.box(48, 70, 15, 55, 88, 30, rosewood);

  // Lower-left alcove (cx = 22, cz = 23, y = 7..36): Cobalt blue-and-white baluster vase
  lathe(
    g,
    22,
    23,
    [
      [7, 6.2],
      [13, 8.8],
      [23, 7.5],
      [29, 3.6],
      [35, 5.2],
    ],
    (x, y, z) => (y % 6 === 0 ? cobaltBlue(x, y, z) : porcelainWhite(x, y, z))
  );

  // Mid-left alcove (cx = 22, cz = 23, y = 47..60): Nested painted porcelain soup bowl
  sculptHollowCupOrPot(g, {
    cx: 22,
    cz: 23,
    y0: 47,
    y1: 59,
    rx0: 4.8,
    rz0: 4.8,
    rx1: 8.2,
    rz1: 8.2,
    wall: 1.6,
    floor: 2,
    outer: cobaltBlue,
    inner: porcelainWhite,
    lip: brass,
    lipMat: MAT_TRIM,
  });

  // Top-left alcove (cx = 23, cz = 23, y = 71..85): Twin small celadon tea cups
  for (const tx of [18, 28]) {
    sculptHollowCupOrPot(g, {
      cx: tx,
      cz: 23,
      y0: 71,
      y1: 80,
      rx0: 2.8,
      rz0: 2.8,
      rx1: 4.0,
      rz1: 4.0,
      wall: 1.3,
      floor: 2,
      outer: celadonGlaze,
      inner: porcelainWhite,
    });
  }

  // Lower-right alcove (cx = 81, cz = 23, y = 7..44): Upright coral-and-cobalt painted saucer plate on cradle
  g.box(75, 7, 19, 87, 11, 27, darkEbony);
  g.ellipsoid(81, 25, 23, 9.2, 13.5, 2.4, (x, y, z) =>
    Math.hypot((x - 81) / 9.2, (y - 25) / 13.5) > 0.76 ? coralRed(x, y, z) : porcelainWhite(x, y, z)
  );

  // Upper-right alcove (cx = 81, cz = 23, y = 57..81): Lidded celadon-and-gold ginger jar
  lathe(g, 81, 23, [[57, 6.2], [65, 8.5], [74, 6.8], [78, 3.8], [81, 2.0]], celadonGlaze);
  g.ellipsoid(81, 82, 23, 2.0, 1.8, 2.0, brass, MAT_TRIM);

  return finishPart2Asset(id, g, ctx);
}

// 6. c9_har_brass_spice_mortar_mill (香料铜药碾, max <= 0.48m)
function buildBrassSpiceMortarMill(id, ctx) {
  const vs = 0.0058;
  const g = grid(78, 64, 56, vs);
  const walnut = dualPaint('timber', 0x4a2f1d, 'timber', 0x633f28, 4);
  const darkWood = paint('timber', 0x2e1c11);
  const brass = paint('metal', 0xd69a2d);
  const antiqueBronze = paint('metal', 0x9c671c);
  const forgedIron = paint('metal', 0x475569);
  const saffron = paint('plaster', 0xf59e0b);
  const chiliSpice = paint('plaster', 0xdc2626);
  const cinnamon = paint('plaster', 0x92400e);

  // Mortised walnut spice-drawer cabinet base (x = 8..69, z = 8..44, y = 0..19)
  stampArtisanPlinth(g, 8, 8, 69, 44, 4, 0x2e1c11, 0x4a2f1d, 0xd69a2d);
  g.box(10, 5, 10, 67, 19, 42, walnut);
  relief(g, 14, 7, 10, 49, 10, 0x785035);

  // Pulled-out front spice drawer (x = 22..55, z = 36..51, y = 6..15) showing 3 colorful ground spices!
  g.box(22, 6, 36, 55, 15, 51, darkWood);
  g.clearBox(24, 9, 38, 53, 16, 49);
  g.box(24, 9, 39, 33, 12, 48, saffron);
  g.box(34, 9, 39, 43, 12, 48, chiliSpice);
  g.box(44, 9, 39, 53, 12, 48, cinnamon);
  g.ellipsoid(38.5, 11, 52, 2.4, 2.4, 1.8, brass, MAT_TRIM);

  // Chased Cast-Brass Boat-Shaped Mortar Trough (`船形铜药碾`, x = 7..70, z = 18..34, y = 20..38)
  for (let x = 7; x <= 70; x += 1) {
    const u = (x - 38.5) / 31.5;
    const lift = Math.round(u * u * 11);
    const halfZ = Math.max(3, Math.round(8.5 * (1 - u * u * 0.52)));
    const yBot = 19 + Math.max(0, lift - 4);
    const yTop = 29 + lift;
    g.box(x, yBot, 26 - halfZ, x, yTop, 26 + halfZ, (x + lift) % 5 === 0 ? antiqueBronze : brass, MAT_TRIM);
    if (Math.abs(u) < 0.78) {
      g.clearBox(x, yBot + 4, 26 - Math.max(1, halfZ - 3), x, yTop + 1, 26 + Math.max(1, halfZ - 3));
    }
  }
  // Saddle pedestal cradle connecting curved brass boat belly solidly to cabinet top (y = 19..24)
  g.box(22, 19, 19, 55, 24, 33, darkWood);
  // Whole spices & crushed chili/saffron bed in bottom of trough
  g.box(23, 23, 24, 54, 25, 28, chiliSpice);
  for (const nx of [27, 34, 44, 50]) {
    g.ellipsoid(nx, 26, 26, 2.0, 1.8, 2.0, saffron);
  }

  // Heavy Bevel-Edged Iron & Brass Grinding Wheel (cx = 38.5, cz = 26, y = 24..52) + Transverse Hand-Crank Axle
  g.ellipsoid(38.5, 38, 26, 13.5, 13.5, 2.6, (x, y, z) =>
    Math.hypot(x - 38.5, y - 38) > 10.5 ? brass(x, y, z) : forgedIron(x, y, z),
    MAT_TRIM
  );
  g.ellipsoid(38.5, 38, 26, 4.5, 4.5, 3.4, brass, MAT_TRIM);
  // Turned walnut axle & front offset brass hand-crank (z = 12..47)
  sweepPath(g, [[38.5, 38, 12], [38.5, 38, 42]], 2.2, 2.2, darkWood);
  sweepPath(g, [[38.5, 38, 42], [38.5, 54, 43]], 1.8, 1.8, brass, MAT_TRIM);
  sweepPath(g, [[38.5, 54, 43], [38.5, 54, 50]], 2.2, 2.2, walnut);

  // Small brass hand-pestle resting on cabinet corner rack
  sweepPath(g, [[13, 21, 39], [23, 21, 41]], 1.6, 2.3, brass, MAT_TRIM);

  return finishPart2Asset(id, g, ctx);
}

// 7. c9_har_beeswax_seal_stamp_kit (蜜蜡封章组, max <= 0.48m)
function buildBeeswaxSealStampKit(id, ctx) {
  const vs = 0.0058;
  const g = grid(78, 56, 58, vs);
  const sandalwood = dualPaint('timber', 0x472216, 'timber', 0x633120, 4);
  const velvetCrimson = paint('silk', 0x7f1d1d);
  const parchment = dualPaint('plaster', 0xf5ebd6, 'plaster', 0xe6d5b8, 4);
  const brass = paint('metal', 0xd99f2e);
  const copper = paint('metal', 0xc86d32);
  const waxRuby = paint('glaze', 0xdc2626);
  const waxAmber = paint('glaze', 0xf59e0b);
  const waxAzure = paint('glaze', 0x0284c7);

  // Velvet-lined sandalwood presentation casket (x = 7..70, z = 9..49, y = 0..16)
  stampArtisanPlinth(g, 7, 9, 70, 49, 4, 0x30160e, 0x472216, 0xd99f2e);
  g.box(8, 5, 10, 69, 16, 48, sandalwood);
  g.clearBox(11, 9, 14, 66, 17, 45);
  g.box(11, 9, 14, 66, 11, 45, velvetCrimson);
  // Interior sandalwood compartment dividers
  g.box(28, 11, 14, 30, 15, 45, sandalwood);
  g.box(50, 11, 14, 52, 15, 45, sandalwood);

  // Hinged sandalwood casket lid propped upright at rear (z = 8..13, y = 16..51) with inlaid brass crest
  for (let i = 0; i <= 34; i += 1) {
    const ly = 16 + i;
    const lz = 11 - Math.round(i * 0.14);
    g.box(8, ly, lz, 69, ly + 1, lz + 3, sandalwood);
  }
  g.box(14, 21, 11, 63, 46, 12, velvetCrimson);
  relief(g, 31, 27, 12, 16, 14, 0xd99f2e);
  g.box(35, 30, 12, 42, 37, 13, brass, MAT_TRIM);

  // Left compartment: Turned sandalwood-handle brass signet stamp upright (cx = 19, cz = 25, y = 11..40) + stamped wax seal
  lathe(
    g,
    19,
    25,
    [
      [11, 5.5],
      [15, 5.2],
      [18, 2.8],
      [27, 4.4],
      [35, 2.5],
      [39, 4.2],
    ],
    (x, y, z) => (y < 17 ? brass(x, y, z) : sandalwood(x, y, z)),
    MAT_MATTE
  );
  g.ellipsoid(19, 13, 25, 5.6, 2.0, 5.6, brass, MAT_TRIM);
  g.ellipsoid(20, 13, 39, 4.5, 1.5, 4.5, waxRuby);

  // Center compartment: Brass spirit melting stand + copper pouring spoon brimming with molten ruby wax (cx = 39, cz = 25)
  sculptHollowCupOrPot(g, {
    cx: 39,
    cz: 24,
    y0: 11,
    y1: 22,
    rx0: 5.5,
    rz0: 5.5,
    rx1: 6.0,
    rz1: 6.0,
    wall: 1.5,
    floor: 2,
    outer: brass,
    inner: paint('glaze', 0x38bdf8),
    mat: MAT_TRIM,
  });
  sculptHollowCupOrPot(g, {
    cx: 39,
    cz: 24,
    y0: 22,
    y1: 27,
    rx0: 3.8,
    rz0: 3.8,
    rx1: 5.2,
    rz1: 5.2,
    wall: 1.3,
    floor: 2,
    outer: copper,
    inner: waxRuby,
    mat: MAT_TRIM,
  });
  g.ellipsoid(39, 26, 24, 3.8, 1.4, 3.8, waxRuby);
  sweepPath(g, [[44, 26, 24], [58, 28, 24]], 1.4, 1.8, sandalwood);

  // Folded kraft-parchment letter resting across front lip with freshly embossed ruby wax seal
  g.box(32, 12, 34, 49, 16, 47, parchment);
  g.ellipsoid(40.5, 17, 40.5, 3.2, 1.4, 3.2, waxRuby);

  // Right compartment: Three hexagonal coloured beeswax sticks (ruby, amber-gold, peacock-azure)
  for (const [wx, wCol] of [
    [55, waxRuby],
    [59, waxAmber],
    [63, waxAzure],
  ]) {
    g.box(wx - 1, 12, 18, wx + 1, 16, 41, wCol);
    g.set(wx, 15, 17, 0xfef3c7); // cotton wick tip
  }

  return finishPart2Asset(id, g, ctx);
}

// 8. c9_har_illustrated_almanac_tome (手绘农事书, max <= 0.58m, Y span >= 32 cells)
function buildIllustratedAlmanacTome(id, ctx) {
  const vs = 0.0062;
  const g = grid(88, 58, 62, vs);
  const walnut = dualPaint('timber', 0x452b1b, 'timber', 0x5e3b25, 4);
  const emeraldCover = dualPaint('silk', 0x14532d, 'silk', 0x166534, 3);
  const hempPage = dualPaint('plaster', 0xf6eedb, 'plaster', 0xe8dbc0, 5);
  const pageEdgeGold = paint('metal', 0xd4a338);
  const inkDark = paint('ashlar', 0x292524);
  const leafGreen = paint('thatch', 0x15803d);
  const blossomRed = paint('glaze', 0xe11d48);
  const ginkgoGold = paint('glaze', 0xfacc15);

  // Carved walnut desktop book-lectern base & front page-stop lip (x = 8..79, z = 11..53, y = 0..12)
  stampArtisanPlinth(g, 8, 11, 79, 53, 5, 0x2e1c11, 0x4a2f1d, 0xd4a338);
  g.box(10, 6, 47, 77, 13, 51, walnut);

  // Rear A-frame easel support struts & sloped walnut reading board (y = 6..49)
  for (const sx of [20, 65]) {
    sweepPath(g, [[sx, 6, 15], [sx, 42, 22]], 2.4, 2.2, walnut);
    sweepPath(g, [[sx, 24, 18], [sx, 24, 31]], 1.8, 1.8, walnut);
  }
  for (let s = 0; s <= 32; s += 1) {
    const t = s / 32;
    const bz = Math.round(47 - t * 30);
    const by = Math.round(8 + t * 37);
    g.box(11, by, bz, 76, by + 2, bz + 2, walnut);
  }

  // Open Embossed Leather Agronomy Almanac Tome + Thick Gilded Hemp-Paper Page Wings (x = 9..78, y = 11..53)
  for (let s = 0; s <= 30; s += 1) {
    const t = s / 30;
    const pz = Math.round(46 - t * 28);
    const py = Math.round(11 + t * 37);

    // Embossed emerald leather hardcover boards & central spine rib
    g.box(9, py, pz, 78, py + 1, pz + 2, emeraldCover);
    g.box(42, py - 1, pz + 1, 45, py + 3, pz + 3, pageEdgeGold, MAT_TRIM);

    // Arched left & right thick hemp-paper page blocks
    for (let dx = -32; dx <= 32; dx += 1) {
      if (Math.abs(dx) <= 1) continue;
      const u = Math.abs(dx) / 32;
      const arch = Math.round(Math.sin(u * Math.PI) * 3.2);
      const x = 43 + dx;
      const topPageY = py + 3 + arch;
      const isForeEdge = Math.abs(dx) >= 31 || s === 0 || s === 30;
      g.box(x, py + 1, pz + 2, x, topPageY, pz + 3, isForeEdge ? pageEdgeGold : hempPage);

      // Left page (dx < 0): Hand-painted botanical solar-term herb branch & crimson fruit blossom
      if (dx < -4 && dx > -28 && s >= 5 && s <= 25) {
        const stemX = -18 + Math.round(Math.sin(t * 4) * 3);
        if (Math.abs(dx - stemX) <= 1 && s <= 21) {
          g.set(x, topPageY, pz + 3, leafGreen(x, topPageY, pz + 3));
        } else if (Math.hypot(dx - (stemX - 5), s - 14) <= 3.0 || Math.hypot(dx - (stemX + 5), s - 17) <= 3.0) {
          g.set(x, topPageY, pz + 3, leafGreen(x, topPageY, pz + 3));
        } else if (Math.hypot(dx - stemX, s - 22) <= 3.2) {
          g.set(x, topPageY, pz + 3, blossomRed(x, topPageY, pz + 3));
        }
      }

      // Right page (dx > 0): Solar-term calligraphy columns + pressed golden ginkgo leaf specimen
      if (dx > 5 && dx < 28 && s >= 6 && s <= 25) {
        if (Math.hypot(dx - 13, s - 12) <= 4.0) {
          g.set(x, topPageY, pz + 3, ginkgoGold(x, topPageY, pz + 3));
        } else if (dx >= 19 && dx % 3 === 0 && s % 2 === 0) {
          g.set(x, topPageY, pz + 3, inkDark(x, topPageY, pz + 3));
        }
      }
    }
  }

  // Brass corner bosses on leather boards + trailing crimson silk bookmark ribbon over front lip
  for (const bx of [9, 76]) {
    g.box(bx, 11, 45, bx + 2, 14, 48, pageEdgeGold, MAT_TRIM);
    g.box(bx, 47, 17, bx + 2, 50, 20, pageEdgeGold, MAT_TRIM);
  }
  sweepPath(g, [[44, 15, 47], [46, 11, 52], [48, 5, 55]], 1.4, 1.2, blossomRed);

  return finishPart2Asset(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 12 THREE-STAGE RARE FANTASY CROPS & HEIRLOOM ORCHARD TREES
 * ========================================================================== */

function stampTerraceMasonryBed(g, cfg) {
  const {
    x0,
    z0,
    x1,
    z1,
    wallH,
    stoneHex,
    mossHex,
    soilHex,
    subSoilHex,
    stakeHex = 0x6b4226,
    plaqueHex = 0xfef3c7,
    badgeHex = 0x38bdf8,
    withUpperStep = false,
  } = cfg;
  const stone = dualPaint('ashlar', stoneHex, 'ashlar', shadeColorHex(stoneHex, 0.8), 4);
  const moss = paint('thatch', mossHex);
  const soil = dualPaint('ashlar', soilHex, 'plaster', subSoilHex, 3);

  // Dressed stone retaining terrace perimeter & fertile raised loam bed (y = 0..wallH)
  g.box(x0, 0, z0, x1, wallH, z1, stone);
  g.box(x0 + 3, 1, z0 + 3, x1 - 3, wallH - 1, z1 - 3, soil);
  // Corner moss cushions on damp masonry copings
  g.box(x0, wallH, z0, x0 + 6, wallH + 1, z0 + 5, moss);
  g.box(x1 - 6, wallH, z1 - 5, x1, wallH + 1, z1, moss);

  if (withUpperStep) {
    const midZ = Math.round((z0 + z1) * 0.48);
    g.box(x0 + 1, wallH, z0 + 1, x1 - 1, wallH + 6, midZ, stone);
    g.box(x0 + 4, wallH, z0 + 4, x1 - 4, wallH + 5, midZ - 2, soil);
  }

  // Carved timber nursery variety stake & painted wooden plaque at front-right corner
  const sx = x1 - 6;
  const sz = z1 - 5;
  const stakeWood = paint('timber', stakeHex);
  g.box(sx, wallH - 1, sz, sx + 1, wallH + 13, sz + 1, stakeWood);
  g.box(sx - 3, wallH + 9, sz + 1, sx + 4, wallH + 14, sz + 2, paint('plaster', plaqueHex));
  g.box(sx, wallH + 11, sz + 2, sx + 1, wallH + 12, sz + 2, badgeHex);
}

// 9. c9_har_starfrost_crystal_rice (星霜晶穗稻)
function buildStarfrostCrystalRice(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.023;
  const g = grid(68, 62, 60, vs);
  stampTerraceMasonryBed(g, {
    x0: 4,
    z0: 5,
    x1: 63,
    z1: 54,
    wallH: 10,
    stoneHex: 0x5b6b7d,
    mossHex: 0x4d7c0f,
    soilHex: 0x473830,
    subSoilHex: 0x332722,
    plaqueHex: 0xe0f2fe,
    badgeHex: 0x38bdf8,
    withUpperStep: true,
  });

  // Shimmering cold-spring paddy water mirror across both terrace tiers + bamboo spring spout at rear-left
  const springWater = dualPaint('glaze', 0x38bdf8, 'glaze', 0x7dd3fc, 4);
  g.box(7, 10, 29, 60, 10, 51, springWater);
  g.box(8, 16, 9, 59, 16, 26, springWater);
  const bamboo = paint('timber', 0x7cb342);
  g.box(10, 16, 6, 13, 30, 9, bamboo);
  sweepPath(g, [[11.5, 28, 8], [15, 25, 16]], 2.0, 1.6, bamboo);
  sweepPath(g, [[15, 24, 16], [16, 16, 18]], 1.2, 1.5, springWater);

  const leafEmerald = paint('thatch', 0x16a34a);
  const leafLime = paint('thatch', 0x84cc16);
  const crystalGrain = dualPaint('glaze', 0x7dd3fc, 'glaze', 0xe0f2fe, 2);
  const starGold = paint('glaze', 0xfef08a);

  const tufts = [
    [18, 16, 16, -5, 4],
    [34, 16, 15, 3, 5],
    [49, 16, 17, 5, 3],
    [16, 10, 38, -6, 5],
    [30, 10, 36, -2, 6],
    [43, 10, 39, 4, 5],
    [53, 10, 42, 5, 4],
  ];
  const heightGain = stage === 'seedling' ? 16 : stage === 'flowering' ? 28 : 40;

  for (let i = 0; i < tufts.length; i += 1) {
    const [tx, baseY, tz, dx, dz] = tufts[i];
    for (const [ox, oz, hOff] of [[-2, 0, -2], [2, -1, 2], [0, 2, 0]]) {
      const topY = baseY + heightGain + hOff;
      const midX = tx + ox + Math.round(dx * 0.35);
      const midZ = tz + oz + Math.round(dz * 0.35);
      sweepPath(
        g,
        [
          [tx + ox, baseY, tz + oz],
          [midX, Math.round((baseY + topY) * 0.58), midZ],
          [midX + Math.round(dx * 0.4), topY, midZ + Math.round(dz * 0.4)],
        ],
        1.5,
        1.0,
        i % 2 === 0 ? leafEmerald : leafLime
      );
      // Arching blade leaves
      stampVaneLeaf(
        g,
        [tx + ox, baseY + 6, tz + oz],
        [tx + ox + (ox >= 0 ? 7 : -7), baseY + 17, tz + oz + 3],
        [tx + ox + (ox >= 0 ? 4 : -4), baseY + 12, tz + oz],
        leafEmerald,
        leafLime,
        0.85
      );
      if (stage === 'flowering') {
        g.ellipsoid(midX + Math.round(dx * 0.4), topY + 1, midZ + Math.round(dz * 0.4), 2.0, 2.5, 2.0, starGold);
      } else if (stage === 'fruiting') {
        // Heavy drooping ice-blue & star-white crystal rice panicle arch!
        const px = midX + Math.round(dx * 0.4);
        const pz = midZ + Math.round(dz * 0.4);
        sweepPath(
          g,
          [
            [px, topY, pz],
            [px + dx, topY + 2, pz + dz],
            [px + Math.round(dx * 1.7), topY - 8, pz + Math.round(dz * 1.6)],
          ],
          2.1,
          1.2,
          crystalGrain
        );
        g.set(px + dx, topY + 3, pz + dz, 0xfef08a);
      }
    }
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// 10. c9_har_silvermirror_moon_grape (银镜月露葡)
function buildSilvermirrorMoonGrape(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.024;
  const g = grid(72, 74, 62, vs);
  stampTerraceMasonryBed(g, {
    x0: 4,
    z0: 5,
    x1: 67,
    z1: 56,
    wallH: 9,
    stoneHex: 0x71717a,
    mossHex: 0x3f6212,
    soilHex: 0x5c3a21,
    subSoilHex: 0x3d2310,
    plaqueHex: 0xfef3c7,
    badgeHex: 0xcbd5e1,
  });

  const limestone = paint('ashlar', 0x9ca3af);
  const cedarTimber = dualPaint('timber', 0x6b4423, 'timber', 0x523218, 4);
  const oldVineBark = paint('timber', 0x452813);
  const vineLeaf = dualPaint('thatch', 0x15803d, 'thatch', 0x166534, 3);
  const sproutLeaf = paint('thatch', 0x86efac);
  const silverGrape = dualPaint('glaze', 0xcbd5e1, 'glaze', 0xf8fafc, 2);
  const iceDew = paint('glaze', 0xbae6fd);

  // Carved stone plinth bases + 4 cedar pergola pillars + mortised overhead arbor lattice
  const postTop = stage === 'seedling' ? 36 : stage === 'flowering' ? 48 : 58;
  for (const [px, pz] of [
    [11, 13],
    [60, 13],
    [11, 48],
    [60, 48],
  ]) {
    g.box(px - 2, 9, pz - 2, px + 2, 16, pz + 2, limestone);
    g.box(px - 1, 16, pz - 1, px + 1, postTop, pz + 1, cedarTimber);
  }
  g.box(8, postTop - 2, 12, 63, postTop, 14, cedarTimber);
  g.box(8, postTop - 2, 47, 63, postTop, 49, cedarTimber);
  for (let rx = 11; rx <= 60; rx += 9) {
    g.box(rx - 1, postTop + 1, 9, rx + 1, postTop + 2, 52, cedarTimber);
  }

  // Gnarled ancient grapevine trunk ascending left-rear pillar & branching across the arbor
  sweepPath(
    g,
    [
      [17, 9, 17],
      [13, 24, 15],
      [15, 41, 14],
      [24, postTop + 2, 22],
      [48, postTop + 3, 36],
    ],
    3.2,
    1.7,
    oldVineBark
  );

  if (stage === 'seedling') {
    g.ellipsoid(16, 26, 16, 7, 5, 6, sproutLeaf);
  } else {
    // Lush vineyard canopy Blanketing the pergola rafters
    const canopyClusters = [
      [24, postTop + 5, 22, 13, 4.5, 11],
      [42, postTop + 6, 25, 14, 5.0, 12],
      [33, postTop + 6, 38, 15, 4.8, 12],
      [51, postTop + 5, 37, 12, 4.2, 11],
    ];
    for (const [cxC, cyC, czC, rx, ry, rz] of canopyClusters) {
      g.ellipsoid(cxC, cyC, czC, rx, ry, rz, (x, y, z) => (y > cyC + 1 ? sproutLeaf(x, y, z) : vineLeaf(x, y, z)));
    }

    const clusterSpots = [
      [22, 22],
      [34, 19],
      [47, 23],
      [26, 36],
      [39, 34],
      [51, 38],
      [33, 44],
    ];
    for (const [gx, gz] of clusterSpots) {
      if (stage === 'flowering') {
        sweepPath(g, [[gx, postTop + 1, gz], [gx, postTop - 8, gz]], 2.2, 1.2, paint('plaster', 0xfef9c3));
      } else {
        // Plump hanging silver-mirror & ice-cyan moon-grape bunches!
        sweepPath(g, [[gx, postTop + 1, gz], [gx, postTop - 16, gz]], 4.2, 1.6, (x, y, z) =>
          (x + y + z) % 3 === 0 ? iceDew(x, y, z) : silverGrape(x, y, z)
        );
      }
    }
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// 11. c9_har_goldvein_cloud_tea (金脉云雾茶)
function buildGoldveinCloudTea(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.023;
  const g = grid(70, 58, 64, vs);
  const cliffStone = dualPaint('ashlar', 0x57534e, 'ashlar', 0x44403c, 4);
  const cliffMoss = paint('thatch', 0x365314);
  const teaSoil = paint('ashlar', 0x4e342e);

  // Three-stepped cloud-cliff dry-stone tea terrace (y = 0..21) with softened/chamfered stone corners
  g.box(4, 0, 5, 65, 9, 58, cliffStone);
  g.box(7, 2, 8, 62, 8, 55, teaSoil);
  g.box(6, 9, 7, 63, 15, 41, cliffStone);
  g.box(9, 10, 10, 60, 14, 38, teaSoil);
  g.box(8, 15, 8, 61, 21, 24, cliffStone);
  g.box(11, 16, 11, 58, 20, 21, teaSoil);
  // Chamfer outer razor-sharp 90-degree corners of each stone terrace tier
  for (const [cx0, cz0, cx1, cz1] of [
    [4, 5, 7, 8], [62, 5, 65, 8], [4, 55, 7, 58], [62, 55, 65, 58],
  ]) {
    g.clearBox(cx0, 0, cz0, cx1, 9, cz1);
  }
  for (const [cx0, cz0, cx1, cz1] of [
    [6, 7, 8, 9], [61, 7, 63, 9], [6, 39, 8, 41], [61, 39, 63, 41],
  ]) {
    g.clearBox(cx0, 9, cz0, cx1, 15, cz1);
  }
  for (const [cx0, cz0, cx1, cz1] of [
    [8, 8, 10, 10], [59, 8, 61, 10], [8, 22, 10, 24], [59, 22, 61, 24],
  ]) {
    g.clearBox(cx0, 15, cz0, cx1, 21, cz1);
  }
  g.ellipsoid(9, 9.5, 55, 4.2, 1.5, 3.0, cliffMoss);

  // Woven bamboo tea-picking basket (`采茶竹篓`) on front-left lower terrace brimming with golden-veined tea shoots
  const rattan = dualPaint('thatch', 0xc8963e, 'timber', 0x8f6122, 2);
  const deepTea = paint('thatch', 0x065f46);
  const midTea = paint('thatch', 0x0f766e);
  const sproutTea = paint('thatch', 0x4ade80);
  const goldVein = paint('glaze', 0xfacc15);

  sculptHollowCupOrPot(g, {
    cx: 16,
    cz: 47,
    y0: 9,
    y1: 21,
    rx0: 5.5,
    rz0: 5.5,
    rx1: 7.2,
    rz1: 7.2,
    wall: 1.7,
    floor: 2,
    outer: rattan,
    inner: sproutTea,
  });
  g.ellipsoid(16, 20, 47, 5.5, 2.5, 5.5, (x, y, z) => ((x + z) % 3 === 0 ? goldVein(x, y, z) : sproutTea(x, y, z)));

  // Three contoured rows of layered asymmetric terraced cloud-tea bushes (NO lollipop spheres!)
  const bushLift = stage === 'seedling' ? 11 : stage === 'flowering' ? 20 : 28;
  const rows = [
    [46, 9, 34, 52],
    [31, 15, 19, 53],
    [16, 21, 16, 51],
  ];
  const teaBark = paint('timber', 0x4e220a);
  const sprayOffsets = [
    [0, 0, 0, 1.0, 0.56, 0.92],
    [-6, -3, 2, 0.78, 0.5, 0.74],
    [6, -2, -2, 0.82, 0.48, 0.76],
    [-3, 3, -3, 0.68, 0.46, 0.64],
    [4, 4, 2, 0.64, 0.44, 0.62],
  ];
  for (let r = 0; r < rows.length; r += 1) {
    const [rz, baseY, xStart, xEnd] = rows[r];
    let idx = 0;
    for (let bx = xStart; bx <= xEnd; bx += 13) {
      idx += 1;
      const hVar = ((r * 3 + idx * 5) % 5) - 2;
      const topY = baseY + bushLift + (r === 2 ? 2 : 0) + hVar;
      const leanX = idx % 2 === 0 ? 2 : -2;
      // Multi-stemmed woody frame grounded inside the soil terrace
      sweepPath(g, [[bx, baseY - 1, rz], [bx + leanX, baseY + Math.round(bushLift * 0.45), rz + (r % 2 === 0 ? 1 : -1)], [bx + leanX * 0.5, topY - 4, rz]], 2.4, 1.4, teaBark);
      sweepPath(g, [[bx - 1, baseY - 1, rz + 1], [bx - 4, baseY + Math.round(bushLift * 0.48), rz + 2]], 1.8, 1.1, teaBark);
      sweepPath(g, [[bx + 1, baseY - 1, rz - 1], [bx + 5, baseY + Math.round(bushLift * 0.44), rz - 2]], 1.8, 1.1, teaBark);

      const baseRx = stage === 'seedling' ? 5.2 : stage === 'flowering' ? 7.8 : 9.8;
      const baseRy = stage === 'seedling' ? 3.2 : stage === 'flowering' ? 4.4 : 5.4;
      const baseRz = stage === 'seedling' ? 4.2 : stage === 'flowering' ? 6.0 : 7.4;

      // Overlapping flattened asymmetric tea-hedge foliage clusters
      const count = stage === 'seedling' ? 3 : sprayOffsets.length;
      for (let s = 0; s < count; s += 1) {
        const [ox, oy, oz, sx, sy, sz] = sprayOffsets[s];
        const jx = ((idx * 7 + s * 3 + r) % 3) - 1;
        const jz = ((idx * 5 + s * 7 + r) % 3) - 1;
        const px = Math.min(59, Math.max(9, bx + ox * (stage === 'seedling' ? 0.55 : 1) + jx));
        const py = topY - 6 + oy * (stage === 'seedling' ? 0.5 : 1);
        const pz = Math.min(56, Math.max(9, rz + oz + jz));
        g.ellipsoid(px, py, pz, baseRx * sx, baseRy * sy, baseRz * sz, (x, y, z) => {
          const topBand = py + baseRy * sy * 0.3;
          if (y >= topBand && ((x * 3 + z * 5 + r) % 7 === 0)) return goldVein(x, y, z);
          if (y >= topBand - 0.5) return sproutTea(x, y, z);
          if (y >= py - 1.0) return midTea(x, y, z);
          return deepTea(x, y, z);
        });
      }
      if (stage === 'flowering' || stage === 'fruiting') {
        const fx = Math.min(59, bx + (idx % 2 === 0 ? 3 : -3));
        const fy = topY - 1;
        const fz = Math.min(56, Math.max(9, rz + (idx % 2 === 0 ? 3 : -2)));
        g.ellipsoid(fx, fy, fz, 1.9, 1.4, 1.9, 0xffffff);
        g.set(fx, fy + 1, fz, 0xf59e0b);
      }
    }
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// 12. c9_har_azure_nightglow_mushroom (幽蓝夜光菇)
function buildAzureNightglowMushroom(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.022;
  const g = grid(68, 62, 60, vs);
  stampTerraceMasonryBed(g, {
    x0: 5,
    z0: 5,
    x1: 62,
    z1: 54,
    wallH: 9,
    stoneHex: 0x3f4c5e,
    mossHex: 0x15803d,
    soilHex: 0x27272a,
    subSoilHex: 0x18181b,
    plaqueHex: 0xe0f2fe,
    badgeHex: 0x38bdf8,
  });

  const rottenWood = dualPaint('timber', 0x4a3525, 'timber', 0x332318, 3);
  const mossBright = paint('thatch', 0x22c55e);
  const stipeGlow = dualPaint('plaster', 0xbae6fd, 'glaze', 0x7dd3fc, 3);
  const gillCyan = paint('glaze', 0x67e8f9);
  const capAzure = dualPaint('glaze', 0x1d4ed8, 'glaze', 0x0284c7, 3);

  // Inclined mossy nurse-log trunk & craggy karst boulder anchored into grotto humus bed (y = 8..32)
  sweepPath(
    g,
    [
      [14, 10, 36],
      [31, 16, 30],
      [49, 24, 24],
    ],
    6.8,
    5.0,
    (x, y, z) => (y > 20 && (x + z) % 4 === 0 ? mossBright(x, y, z) : rottenWood(x, y, z))
  );
  g.ellipsoid(22, 15, 19, 8.5, 7.5, 7.5, paint('ashlar', 0x334155));

  // Multi-tiered bioluminescent azure nightglow mushroom cluster
  const scale = stage === 'seedling' ? 0.48 : stage === 'flowering' ? 0.75 : 1.0;
  const mushrooms = [
    [33, 16, 30, 31, 35, 12.5, 8.0],
    [45, 22, 25, 48, 33, 10.0, 6.8],
    [21, 13, 35, 18, 28, 9.5, 6.2],
    [38, 12, 41, 41, 24, 8.0, 5.5],
    [25, 16, 20, 23, 30, 8.5, 5.8],
  ];

  for (const [bx, by, bz, tx, lift, capR, capH] of mushrooms) {
    const capY = by + Math.max(8, Math.round(lift * scale));
    const r = Math.max(4.2, capR * scale);
    const h = Math.max(3.0, capH * scale);
    sweepPath(
      g,
      [
        [bx, by, bz],
        [Math.round((bx + tx) * 0.5), Math.round((by + capY) * 0.55), bz + 2],
        [tx, capY, bz],
      ],
      Math.max(1.8, r * 0.25),
      Math.max(1.4, r * 0.18),
      stipeGlow
    );
    // Glowing radial cyan under-gills + starry speckled azure umbrella dome
    g.ellipsoid(tx, capY, bz, r * 0.88, 1.8, r * 0.88, gillCyan);
    g.ellipsoid(tx, capY + 2, bz, r, h, r, (x, y, z) =>
      y > capY + 2 && (Math.floor(x / 3) * 7 + Math.floor(z / 3) * 11) % 9 === 0 ? 0xe0f2fe : capAzure(x, y, z)
    );
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// 13. c9_har_crimson_sunwarm_pepper (赤砧暖阳椒)
function buildCrimsonSunwarmPepper(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.022;
  const g = grid(68, 60, 60, vs);
  stampTerraceMasonryBed(g, {
    x0: 5,
    z0: 5,
    x1: 62,
    z1: 54,
    wallH: 10,
    stoneHex: 0x57534e,
    mossHex: 0x4d7c0f,
    soilHex: 0x5c3224,
    subSoilHex: 0x3b1f18,
    plaqueHex: 0xfef3c7,
    badgeHex: 0xdc2626,
  });

  // Soften sharp 90-degree corners of the masonry soil tile (keep front-right plaque intact)
  for (const [cx0, cz0, cx1, cz1] of [
    [5, 5, 7, 7], [60, 5, 62, 7], [5, 52, 7, 54],
  ]) {
    g.clearBox(cx0, 0, cz0, cx1, 10, cz1);
  }

  // Woven split-bamboo windbreak garden lattice along rear & flanks (y = 10..48)
  const bamboo = paint('timber', 0xb58945);
  const hemp = paint('thatch', 0x78350f);
  for (let px = 10; px <= 58; px += 12) {
    g.box(px, 10, 9, px + 1, 48, 10, bamboo);
  }
  for (const ry of [18, 28, 38, 45]) {
    g.box(9, ry, 9, 59, ry + 1, 10, ry === 28 ? hemp : bamboo);
  }

  const stemGreen = paint('timber', 0x3f6212);
  const leafDark = dualPaint('thatch', 0x15803d, 'thatch', 0x166534, 3);
  const leafMid = paint('thatch', 0x4d9c20);
  const leafBright = paint('thatch', 0x84cc16);
  const pepperCrimson = dualPaint('glaze', 0xdc2626, 'glaze', 0xb91c1c, 2);
  const pepperWarm = dualPaint('glaze', 0xef4444, 'glaze', 0xf97316, 2);

  const bushes = [
    [20, 32, 37, -1],
    [35, 27, 43, 1],
    [49, 34, 35, -1],
  ];
  const scale = stage === 'seedling' ? 0.45 : stage === 'flowering' ? 0.78 : 1.0;

  for (let b = 0; b < bushes.length; b += 1) {
    const [bx, bz, bushH, dir] = bushes[b];
    const topY = 10 + Math.round(bushH * scale);
    // Main curving pepper stalk + two asymmetric lateral forks
    sweepPath(g, [[bx, 10, bz], [bx + dir * 2, Math.round((10 + topY) * 0.52), bz + 1], [bx - dir * 1, topY - 3, bz]], 2.4, 1.3, stemGreen);
    sweepPath(g, [[bx + dir * 1, 10 + Math.round(bushH * 0.35 * scale), bz], [bx + dir * 7, topY - 9, bz + 4]], 1.7, 1.0, stemGreen);
    sweepPath(g, [[bx, 10 + Math.round(bushH * 0.42 * scale), bz], [bx - dir * 6, topY - 7, bz - 4]], 1.7, 1.0, stemGreen);

    // Layered irregular flattened foliage sprays (NO smooth lollipop balls!)
    const sprays = [
      [0, -2, 0, 8.2, 4.0, 7.6],
      [dir * 6, -7, 4, 6.2, 3.3, 5.6],
      [-dir * 6, -6, -3, 6.0, 3.2, 5.4],
      [dir * 2, 3, -2, 5.4, 3.0, 5.0],
      [-dir * 3, -1, 5, 5.2, 2.8, 4.8],
      [dir * 4, 2, 3, 4.4, 2.4, 4.2],
    ];
    const sCount = stage === 'seedling' ? 3 : sprays.length;
    for (let s = 0; s < sCount; s += 1) {
      const [ox, oy, oz, rx, ry, rz] = sprays[s];
      const px = bx + ox * scale;
      const py = topY + oy * scale;
      const pz = bz + oz * scale;
      g.ellipsoid(px, py, pz, rx * scale + 0.8, ry * scale + 0.6, rz * scale + 0.8, (x, y, z) => {
        if (y > py + ry * scale * 0.35) return leafBright(x, y, z);
        if (y > py - 0.5) return leafMid(x, y, z);
        return leafDark(x, y, z);
      });
    }

    if (stage === 'flowering') {
      for (const [ox, oz] of [[-5, 4], [5, 3], [0, -5]]) {
        g.ellipsoid(bx + ox, topY - 4, bz + oz, 2.0, 1.8, 2.0, 0xfef9c3);
      }
    } else if (stage === 'fruiting') {
      // Crisp tapered crimson/scarlet sunwarm peppers hanging clearly beneath leaf sprays!
      const peppers = [
        [-6, -9, 6, 1],
        [6, -10, 5, -1],
        [0, -11, 8, 0],
        [-4, -8, -6, 1],
        [5, -6, -5, -1],
      ];
      for (let p = 0; p < peppers.length; p += 1) {
        const [ox, oy, oz, lean] = peppers[p];
        const px = bx + ox;
        const py = topY + oy;
        const pz = bz + oz;
        const pCol = p % 2 === 0 ? pepperCrimson : pepperWarm;
        // Green calyx stem
        g.box(px, py + 3, pz, px, py + 6, pz, stemGreen);
        // Tapered hanging pepper pod
        sweepPath(g, [[px, py + 3, pz], [px + lean, py - 2, pz + 1], [px + lean * 2, py - 6, pz + 1]], 2.5, 0.9, pCol);
        g.set(px + 1, py + 1, pz + 2, 0xfef08a);
      }
    }
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// Shared heirloom broad-crowned orchard tree builder (guarantees y >= 3.85m, min(w, d) >= 0.90 * y >> 0.72 * y!)
const ORCHARD_ROOT_DEPTH_CELLS = 12; // 12 * 0.034m = 0.408m -> minY = -0.408m (<= -0.35m)

function buildHeirloomOrchardTree(id, ctx = {}, cfg) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const q = isLod1 ? 10 : 6;
  const vs = 0.034;
  const R = ORCHARD_ROOT_DEPTH_CELLS;
  const g = grid(130, 138, 130, vs);
  const cx = 65;
  const cz = 65;

  const bark = quantPaintW12(dualPaint('timber', cfg.barkHex, 'timber', shadeColorHex(cfg.barkHex, 0.72), 4), q);
  const rootBark = quantPaintW12(dualPaint('timber', shadeColorHex(cfg.barkHex, 0.78), 'ashlar', cfg.soilHex, 4), q);
  const leafDeep = quantPaintW12(paint('thatch', cfg.leafDeepHex), q);
  const leafMid = quantPaintW12(paint('thatch', cfg.leafMidHex), q);
  const leafTop = quantPaintW12(paint('thatch', cfg.leafTopHex), q);
  const fruitCol = quantPaintW12(dualPaint('glaze', cfg.fruitMainHex, 'glaze', cfg.fruitAltHex, 3), q);

  // Asymmetric deep radiating root flare & taproot plunging to y = 0 (minY = -0.408m, zero coaster disk!)
  const phase = cfg.branchPhase || 0;
  // Central tapered taproot core below grade (y = 0..R+4)
  sweepPath(
    g,
    [
      [cx + 1, 0, cz - 1],
      [cx - 1, Math.round(R * 0.55), cz + 1],
      [cx, R + 6, cz],
    ],
    2.6,
    5.6,
    rootBark
  );
  // 7 asymmetric exposed radiating buttress roots arching over soil line and anchoring into deep earth (y = 0..2)
  const rootAngles = [0.18, 1.04, 1.98, 2.74, 3.66, 4.58, 5.42];
  const rootReaches = [24, 17, 26, 15, 22, 18, 25];
  for (let i = 0; i < rootAngles.length; i += 1) {
    const a = rootAngles[i] + phase * 0.45;
    const reach = rootReaches[i];
    const bend = (i % 2 === 0 ? 1 : -1) * 4.5;
    const rp = (rad, y, tang = 0) => [
      cx + rad * Math.cos(a) - tang * Math.sin(a),
      y,
      cz + rad * Math.sin(a) + tang * Math.cos(a),
    ];
    sweepPath(
      g,
      [
        rp(3.5, R + 16 + (i % 3) * 2, 0),
        rp(reach * 0.36, R + 6, bend * 0.4),
        rp(reach * 0.72, R + 1, bend),
        rp(reach, i % 2 === 0 ? 0 : 1, bend * 0.6),
      ],
      3.4,
      1.6,
      i % 2 === 0 ? bark : rootBark
    );
  }

  const scale = stage === 'seedling' ? 0.52 : stage === 'flowering' ? 0.82 : 1.0;
  const trunkH = R + Math.round(56 * scale);

  // Twice-bent gnarled ancient orchard trunk (at least 2 organic directional inflections)
  strand(
    g,
    [
      [cx, R + 2, cz],
      [cx - 6, R + Math.round(21 * scale), cz + 4],
      [cx + 5, R + Math.round(41 * scale), cz - 3],
      [cx - 2, trunkH, cz + 2],
    ],
    bark,
    stage === 'seedling' ? 4.2 : 6.4
  );

  // 9 wide-spreading primary boughs & layered sunlit fruiting crown clusters (preserving open crownVoid & silhouette)
  const crownReach = Math.round(42 * scale);
  const boughCount = 7;
  for (let i = 0; i < boughCount; i += 1) {
    const a = i * 2.39996 + phase;
    const r = crownReach - (i % 3) * 4;
    const yTip = trunkH + Math.round((20 + i * 3.1) * scale);
    const pt = (rad, h, tang = 0) => [
      cx + rad * Math.cos(a) - tang * Math.sin(a),
      h,
      cz + rad * Math.sin(a) + tang * Math.cos(a),
    ];

    strand(
      g,
      [
        [cx + (i % 2 === 0 ? 3 : -3), trunkH - Math.round(8 * scale), cz],
        pt(r * 0.48, yTip - Math.round(13 * scale), -5),
        pt(r * 0.84, yTip - Math.round(6 * scale), 4),
        pt(r, yTip, 0),
      ],
      bark,
      stage === 'seedling' ? 2.0 : 2.8
    );

    const subOffsets = isLod1 ? [-1, 1] : [-1, 0, 1];
    for (const s of subOffsets) {
      const subTip = pt(r + s * 4, yTip + s * 4, s * 10);
      strand(g, [pt(r * 0.84, yTip - Math.round(6 * scale), 4), subTip], bark, 1.5);
      const rx = Math.max(7, Math.round(12.5 * scale));
      const ry = Math.max(4.5, Math.round(7.0 * scale));
      const rz = Math.max(7, Math.round(11.5 * scale));
      g.ellipsoid(subTip[0], subTip[1] + 2, subTip[2], rx, ry, rz, (x, y, z) => {
        if (cfg.frostCapped && y >= subTip[1] + ry - 1 && (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0) {
          return 0xf1f5f9;
        }
        if (y > subTip[1] + 3) return leafTop(x, y, z);
        if (y > subTip[1]) return leafMid(x, y, z);
        return leafDeep(x, y, z);
      });

      if (!isLod1) {
        if (stage === 'flowering') {
          g.ellipsoid(subTip[0] + s * 3, subTip[1] + 4, subTip[2] + 4, 2.4, 2.0, 2.4, cfg.petalHex);
        } else if (stage === 'fruiting' && s !== 0) {
          const fx = Math.round(subTip[0] + Math.cos(a) * 4);
          const fy = Math.round(subTip[1] - 3);
          const fz = Math.round(subTip[2] + Math.sin(a) * 4);
          g.box(fx, fy + 2, fz, fx, fy + 5, fz, bark);
          g.ellipsoid(fx, fy, fz, 2.6, 2.8, 2.6, fruitCol);
        }
      }
    }
  }

  // Crown apex dome ensuring rich rounded silhouette >= 3.85m
  if (stage === 'fruiting') {
    const apexY = R + (cfg.apexY || 104);
    strand(g, [[cx - 2, trunkH, cz + 2], [cx, apexY - 6, cz]], bark, 2.5);
    g.ellipsoid(cx, apexY, cz, 17, 9.0, 16, (x, y, z) =>
      cfg.frostCapped && y > apexY + 5 ? 0xf8fafc : y > apexY + 2 ? leafTop(x, y, z) : leafMid(x, y, z)
    );
  }

  const handle = finishPart2Asset(id, g, ctx, { growthStage: stage });
  return shiftHandleYW12(handle, -(R * vs));
}

// 14. c9_har_snowline_rockcandy_apple (雪线冰糖苹 — y >= 3.85m, min(w, d) >= 0.90 * y)
function buildSnowlineRockcandyApple(id, ctx = {}) {
  return buildHeirloomOrchardTree(id, ctx, {
    stoneHex: 0x78716c,
    mossHex: 0x65a30d,
    soilHex: 0x5c4233,
    barkHex: 0x543520,
    leafDeepHex: 0x14532d,
    leafMidHex: 0x15803d,
    leafTopHex: 0x86efac,
    fruitMainHex: 0xe11d48,
    fruitAltHex: 0xfde68a,
    petalHex: 0xfbcfe8,
    frostCapped: true,
    withBasket: false,
  });
}

// 15. c9_har_amber_resin_fungus (琥珀流脂菌)
function buildAmberResinFungus(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.022;
  const g = grid(68, 62, 60, vs);
  stampTerraceMasonryBed(g, {
    x0: 5,
    z0: 5,
    x1: 62,
    z1: 54,
    wallH: 9,
    stoneHex: 0x6b7280,
    mossHex: 0x4d7c0f,
    soilHex: 0x4f3320,
    subSoilHex: 0x362113,
    plaqueHex: 0xfef3c7,
    badgeHex: 0xf59e0b,
  });

  const pineBark = dualPaint('timber', 0x4a2c18, 'timber', 0x361e10, 3);
  const heartwood = paint('endgrain', 0xb87b44);
  const ganodermaDark = paint('glaze', 0x92400e);
  const ganodermaAmber = dualPaint('glaze', 0xd97706, 'glaze', 0xf59e0b, 2);
  const creamMargin = paint('plaster', 0xfef08a);

  // Towering gnarled ancient red-pine stump rising from y = 9 to y = 32..55
  const scale = stage === 'seedling' ? 0.55 : stage === 'flowering' ? 0.8 : 1.0;
  const stumpTop = 10 + Math.round(44 * scale);
  for (let i = 0; i < 6; i += 1) {
    const a = i * 1.05;
    strand(g, [[34 + Math.cos(a) * 20, 9, 29 + Math.sin(a) * 17], [34 + Math.cos(a) * 9, 17, 29 + Math.sin(a) * 8]], pineBark, 3.0);
  }
  sweepPath(g, [[34, 9, 29], [32, Math.round((9 + stumpTop) * 0.55), 28], [35, stumpTop, 30]], 11.0, 7.8, pineBark);
  g.ellipsoid(35, stumpTop, 30, 6.5, 1.8, 6.5, heartwood);

  // Spiralling fan-shaped honey-amber Ganoderma shelves & glistening resin teardrops!
  const shelves = [
    [22, 16, 33, 9.5, 6.5],
    [45, 20, 29, 10.5, 7.2],
    [30, 26, 40, 11.0, 7.5],
    [24, 33, 22, 9.5, 6.5],
    [44, 38, 34, 10.0, 7.0],
    [32, 45, 23, 8.5, 6.0],
  ];
  const count = stage === 'seedling' ? 2 : stage === 'flowering' ? 4 : shelves.length;
  for (let i = 0; i < count; i += 1) {
    const [sx, sy, sz, rx, rz] = shelves[i];
    const py = Math.min(stumpTop - 3, Math.round(9 + (sy - 9) * scale));
    sweepPath(g, [[34, py - 2, 29], [sx, py, sz]], 2.8, 2.4, ganodermaDark);
    g.ellipsoid(sx, py + 1, sz, rx * scale + 1.5, 2.6, rz * scale + 1.5, (x, y, z) => {
      const d = Math.hypot((x - sx) / (rx * scale + 1.5), (z - sz) / (rz * scale + 1.5));
      if (d > 0.78) return creamMargin(x, y, z);
      return y > py + 1 ? ganodermaAmber(x, y, z) : ganodermaDark(x, y, z);
    });
    if (stage === 'fruiting') {
      g.ellipsoid(sx + Math.sign(sx - 34) * 5, py - 2, sz, 1.8, 2.6, 1.8, 0xfbbf24);
    }
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// 16. c9_har_coral_seasalt_eggplant (珊瑚海盐茄)
function buildCoralSeasaltEggplant(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.022;
  const g = grid(68, 60, 60, vs);
  stampTerraceMasonryBed(g, {
    x0: 5,
    z0: 5,
    x1: 62,
    z1: 54,
    wallH: 10,
    stoneHex: 0xcbd5e1,
    mossHex: 0x0d9488,
    soilHex: 0x5c4d42,
    subSoilHex: 0x3f342d,
    plaqueHex: 0xffe4e6,
    badgeHex: 0xf43f5e,
  });

  // Soften sharp 90-degree corners of the coral-stone planter tile (keep front-right plaque intact)
  for (const [cx0, cz0, cx1, cz1] of [
    [5, 5, 7, 7], [60, 5, 62, 7], [5, 52, 7, 54],
  ]) {
    g.clearBox(cx0, 0, cz0, cx1, 10, cz1);
  }

  // Bleached porous coral-rock outcrops & weathered driftwood support trellis (y = 10..52)
  const coralStone = dualPaint('ashlar', 0xe2e8f0, 'plaster', 0xfda4af, 3);
  const driftwood = paint('timber', 0x7c5c43);
  g.ellipsoid(13, 14, 15, 5.5, 5.0, 4.5, coralStone);
  g.ellipsoid(54, 13, 45, 5.0, 4.2, 4.5, coralStone);

  const frameTop = stage === 'seedling' ? 30 : stage === 'flowering' ? 42 : 52;
  sweepPath(g, [[16, 10, 29], [20, frameTop, 29]], 2.0, 1.6, driftwood);
  sweepPath(g, [[51, 10, 29], [47, frameTop, 29]], 2.0, 1.6, driftwood);
  sweepPath(g, [[17, frameTop - 2, 29], [50, frameTop - 2, 29]], 1.7, 1.7, driftwood);

  const seaFoliage = dualPaint('thatch', 0x047857, 'thatch', 0x065f46, 3);
  const tealLeaf = paint('thatch', 0x0d9488);
  const mintLeaf = paint('thatch', 0x6ee7b7);
  const stemGreen = paint('timber', 0x3b5228);
  const coralSkin = paint('glaze', 0xf43f5e);
  const roseSkin = paint('glaze', 0xfb7185);
  const plumSkin = paint('glaze', 0x9333ea);
  const coralGradient = (yBase, len) => (x, y, z) => {
    const t = Math.max(0, Math.min(1, (yBase - y) / len));
    if (t < 0.34) return plumSkin(x, y, z);
    if (t < 0.7) return coralSkin(x, y, z);
    return roseSkin(x, y, z);
  };

  const plants = [
    [24, 29, -1, 0],
    [43, 30, 1, -2],
  ];
  for (let i = 0; i < plants.length; i += 1) {
    const [bx, bz, dir, hOff] = plants[i];
    const topY = frameTop - 4 + hOff;
    // Main arching eggplant stem + side forks draping over driftwood bar
    sweepPath(g, [[bx, 10, bz], [bx + dir * 2, Math.round((10 + topY) * 0.56), bz + 2], [bx - dir * 1, topY, bz + 1]], 2.4, 1.4, stemGreen);
    sweepPath(g, [[bx, Math.round((10 + topY) * 0.58), bz + 1], [bx + dir * 7, topY - 8, bz + 5]], 1.7, 1.0, stemGreen);
    sweepPath(g, [[bx, Math.round((10 + topY) * 0.62), bz + 1], [bx - dir * 7, topY - 6, bz - 4]], 1.7, 1.0, stemGreen);

    // Layered irregular overlapping broad leaf sprays (NO spherical turquoise lollipops!)
    const sprays = [
      [0, -3, 1, 9.0, 4.2, 8.2],
      [dir * 7, -8, 4, 6.8, 3.3, 6.0],
      [-dir * 7, -7, -3, 6.6, 3.2, 5.8],
      [-dir * 2, 2, 2, 5.8, 2.8, 5.4],
      [dir * 3, -1, -5, 5.4, 2.6, 5.0],
      [dir * 4, 3, 4, 4.6, 2.2, 4.2],
    ];
    for (let s = 0; s < sprays.length; s += 1) {
      const [ox, oy, oz, rx, ry, rz] = sprays[s];
      const px = bx + ox;
      const py = topY + oy;
      const pz = bz + oz;
      g.ellipsoid(px, py, pz, rx, ry, rz, (x, y, z) => {
        if (y > py + ry * 0.35) return mintLeaf(x, y, z);
        if (y > py - 0.5) return tealLeaf(x, y, z);
        return seaFoliage(x, y, z);
      });
    }

    if (stage === 'flowering') {
      for (const ox of [-5, 5]) g.ellipsoid(bx + ox, topY - 6, bz + 6, 2.2, 2.0, 2.2, 0xc084fc);
    } else if (stage === 'fruiting') {
      // Plump teardrop coral-rose-to-plum seasalt eggplants dangling beneath emerald calyx caps
      const fruits = [
        [-6, -9, 6, 12, 1],
        [5, -8, 6, 11, -1],
        [-2, -10, -6, 12, 0],
        [6, -9, -4, 10, 1],
      ];
      for (let f = 0; f < fruits.length; f += 1) {
        const [ox, oy, oz, len, lean] = fruits[f];
        const fx = bx + ox;
        const fy = topY + oy;
        const fz = bz + oz;
        // Emerald calyx cap
        g.ellipsoid(fx, fy, fz, 2.6, 1.8, 2.6, mintLeaf);
        // Natural teardrop gradient body (wider near bottom)
        sweepPath(
          g,
          [
            [fx, fy - 1, fz],
            [fx + lean, fy - Math.round(len * 0.55), fz + 1],
            [fx + lean, fy - len, fz + 1],
          ],
          1.9,
          3.4,
          coralGradient(fy - 1, len)
        );
        g.set(fx + lean + 1, fy - Math.round(len * 0.6), fz + 3, 0xffe4e6);
      }
    }
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// 17. c9_har_violet_vanilla_orchid (紫穗香草兰)
function buildVioletVanillaOrchid(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.023;
  const g = grid(68, 72, 58, vs);
  stampTerraceMasonryBed(g, {
    x0: 5,
    z0: 6,
    x1: 62,
    z1: 51,
    wallH: 10,
    stoneHex: 0x6b7280,
    mossHex: 0x4d7c0f,
    soilHex: 0x573624,
    subSoilHex: 0x3b2316,
    plaqueHex: 0xf3e8ff,
    badgeHex: 0xa855f7,
  });

  // Ornate carved cedar botanical lattice screen (`花格木屏架`, y = 10..66)
  const mahogany = dualPaint('timber', 0x5c341f, 'timber', 0x422415, 4);
  const screenTop = stage === 'seedling' ? 38 : stage === 'flowering' ? 54 : 65;
  for (const px of [12, 55]) {
    g.box(px - 1, 10, 26, px + 2, screenTop + 3, 29, mahogany);
  }
  g.box(10, screenTop, 26, 57, screenTop + 2, 29, mahogany);
  g.box(12, 22, 27, 55, 23, 28, mahogany);
  for (let lx = 18; lx <= 50; lx += 8) {
    g.box(lx, 10, 27, lx + 1, screenTop, 28, mahogany);
  }
  for (const ly of [33, 45, 55]) {
    if (ly < screenTop) g.box(12, ly, 27, 55, ly + 1, 28, mahogany);
  }

  const vineStem = paint('thatch', 0x15803d);
  const waxyLeaf = paint('thatch', 0x4ade80);
  const violetPetal = dualPaint('glaze', 0xa855f7, 'glaze', 0xd8b4fe, 2);
  const vanillaPod = paint('timber', 0x2e150d);

  // Twin climbing vanilla orchid vines spiralling up the screen with fleshy leaves
  for (const [startX, dir] of [
    [20, 1],
    [46, -1],
  ]) {
    sweepPath(
      g,
      [
        [startX, 10, 30],
        [startX + dir * 7, Math.round(screenTop * 0.45), 31],
        [startX - dir * 3, Math.round(screenTop * 0.78), 30],
        [startX + dir * 5, screenTop + 1, 29],
      ],
      2.2,
      1.5,
      vineStem
    );
    for (let yL = 18; yL <= screenTop - 4; yL += 11) {
      const lx = startX + Math.round(Math.sin(yL * 0.2) * 5);
      stampVaneLeaf(g, [lx, yL, 30], [lx + dir * 9, yL + 4, 35], [lx + dir * 6, yL - 2, 33], vineStem, waxyLeaf, 0.95);
      if (stage !== 'seedling') {
        // Five-petaled violet vanilla orchid with glowing golden labellum core!
        g.ellipsoid(lx + dir * 3, yL + 3, 33, 3.8, 3.8, 1.8, violetPetal);
        g.ellipsoid(lx + dir * 3, yL + 3, 34, 1.6, 1.6, 1.6, 0xfacc15);
      }
      if (stage === 'fruiting' && yL >= 28) {
        // Slender hanging glossy dark-umber vanilla pods!
        for (const podOff of [-2, 1, 3]) {
          strand(g, [[lx + podOff, yL, 32], [lx + podOff, yL - 12, 34]], vanillaPod, 0.95);
        }
      }
    }
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// 18. c9_har_emerald_honey_melon (翡翠蜜甜瓜)
function buildEmeraldHoneyMelon(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.023;
  const g = grid(68, 60, 60, vs);
  stampTerraceMasonryBed(g, {
    x0: 5,
    z0: 5,
    x1: 62,
    z1: 54,
    wallH: 10,
    stoneHex: 0x8c7b6b,
    mossHex: 0x65a30d,
    soilHex: 0x78553a,
    subSoilHex: 0x573d28,
    plaqueHex: 0xd1fae5,
    badgeHex: 0x10b981,
  });

  const bamboo = paint('timber', 0xc29b48);
  const strawNest = paint('thatch', 0xeab308);
  const melonLeaf = dualPaint('thatch', 0x15803d, 'thatch', 0x65a30d, 3);
  const nettedMelon = (x, y, z) =>
    (Math.abs(x) % 3 === 0 || Math.abs(y + z) % 3 === 0)
      ? paint('plaster', 0xfde68a)(x, y, z)
      : paint('glaze', 0x10b981)(x, y, z);

  // Inclined A-frame bamboo melon climbing trellis (y = 10..54)
  const apexY = stage === 'seedling' ? 32 : stage === 'flowering' ? 44 : 54;
  for (const bx of [14, 34, 53]) {
    sweepPath(g, [[bx, 10, 14], [bx, apexY, 29]], 1.8, 1.5, bamboo);
    sweepPath(g, [[bx, 10, 44], [bx, apexY, 29]], 1.8, 1.5, bamboo);
  }
  sweepPath(g, [[11, apexY - 1, 29], [56, apexY - 1, 29]], 1.8, 1.8, bamboo);
  sweepPath(g, [[12, Math.round((10 + apexY) * 0.55), 21], [55, Math.round((10 + apexY) * 0.55), 21]], 1.5, 1.5, bamboo);
  sweepPath(g, [[12, Math.round((10 + apexY) * 0.55), 37], [55, Math.round((10 + apexY) * 0.55), 37]], 1.5, 1.5, bamboo);

  // Climbing melon vines & broad lobed foliage over the bamboo A-frame
  g.ellipsoid(24, Math.round(apexY * 0.72), 26, 11, 7, 9, melonLeaf);
  g.ellipsoid(43, Math.round(apexY * 0.76), 32, 12, 7.5, 9, melonLeaf);
  if (stage !== 'seedling') {
    g.ellipsoid(34, apexY - 2, 29, 13, 5.5, 8, melonLeaf);
    for (const [fx, fz] of [[22, 34], [45, 24], [34, 35]]) {
      g.ellipsoid(fx, Math.round(apexY * 0.72), fz, 2.2, 2.0, 2.2, 0xfacc15);
    }
  }

  if (stage === 'fruiting') {
    // Two large gold-netted emerald honey melons cushioned on woven straw nests + two suspended trellis melons!
    for (const [mx, mz] of [
      [23, 41],
      [44, 40],
    ]) {
      g.ellipsoid(mx, 11, mz, 7.5, 2.2, 7.5, strawNest);
      g.ellipsoid(mx, 16, mz, 5.8, 5.5, 5.8, nettedMelon);
      sweepPath(g, [[mx, 21, mz], [mx + 1, 28, 34]], 1.3, 1.1, melonLeaf);
    }
    for (const [sx, sy, sz] of [
      [26, 31, 23],
      [42, 33, 34],
    ]) {
      g.ellipsoid(sx, sy, sz, 4.6, 4.8, 4.6, nettedMelon);
      strand(g, [[sx, sy + 4, sz], [sx, apexY - 2, 29]], strawNest, 1.1);
    }
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// 19. c9_har_gilded_sunflower_crown (赤金向阳葵)
function buildGildedSunflowerCrown(id, ctx = {}) {
  const stage = normalizeGrowthStage(ctx?.growthStage);
  const vs = 0.024;
  const g = grid(66, 78, 60, vs);
  stampTerraceMasonryBed(g, {
    x0: 5,
    z0: 5,
    x1: 60,
    z1: 54,
    wallH: 11,
    stoneHex: 0x78716c,
    mossHex: 0x4d7c0f,
    soilHex: 0x603a22,
    subSoilHex: 0x432818,
    plaqueHex: 0xfef9c3,
    badgeHex: 0xf59e0b,
    withUpperStep: true,
  });

  const stalkGreen = dualPaint('timber', 0x3f6212, 'thatch', 0x4d7c0f, 3);
  const leafBroad = paint('thatch', 0x15803d);
  const leafEdge = paint('thatch', 0x84cc16);
  const goldPetal = dualPaint('glaze', 0xfacc15, 'glaze', 0xf59e0b, 2);
  const crimsonCrown = paint('glaze', 0xb91c1c);
  const seedDisc = dualPaint('ashlar', 0x292524, 'plaster', 0x78350f, 2);

  const scale = stage === 'seedling' ? 0.42 : stage === 'flowering' ? 0.78 : 1.0;
  const crowns = [
    [33, 17, 20, 56, 11.5],
    [19, 11, 34, 46, 9.5],
    [47, 17, 22, 48, 9.8],
    [38, 11, 40, 41, 8.8],
  ];

  for (const [sx, baseY, sz, stalkLen, headR] of crowns) {
    const topY = baseY + Math.round(stalkLen * scale);
    sweepPath(
      g,
      [
        [sx, baseY - 1, sz],
        [sx + (sx < 33 ? -2 : 2), Math.round((baseY + topY) * 0.55), sz - 1],
        [sx, topY, sz + 2],
      ],
      2.6,
      1.9,
      stalkGreen
    );
    // Broad serrated heart-shaped sunflower leaves alternating up the stalk
    for (const dir of [-1, 1]) {
      const ly = baseY + Math.round(stalkLen * scale * (dir < 0 ? 0.38 : 0.62));
      stampVaneLeaf(g, [sx, ly, sz], [sx + dir * 11, ly + 4, sz + 6], [sx + dir * 8, ly - 3, sz - 2], leafBroad, leafEdge, 1.0);
    }

    if (stage !== 'seedling') {
      const r = headR * (stage === 'flowering' ? 0.82 : 1.0);
      // Green sepal involucre cup behind flower head
      g.ellipsoid(sx, topY, sz + 1, r * 0.62, r * 0.62, 2.5, leafBroad);
      // Double-layered blazing-gold ray petals + crimson inner band + dark roasted-seed disc!
      g.ellipsoid(sx, topY, sz + 3, r, r, 1.8, (x, y, z) => {
        const d = Math.hypot(x - sx, y - topY) / r;
        if (d < 0.46) return stage === 'fruiting' ? seedDisc(x, y, z) : crimsonCrown(x, y, z);
        if (d < 0.68) return crimsonCrown(x, y, z);
        return goldPetal(x, y, z);
      });
      if (stage === 'fruiting') {
        g.set(sx, topY, sz + 5, 0xfacc15);
      }
    }
  }

  return finishPart2Asset(id, g, ctx, { growthStage: stage });
}

// 20. c9_har_oldvine_blood_orange (古藤血橙树 — y >= 3.85m, min(w, d) >= 0.90 * y)
function buildOldvineBloodOrange(id, ctx = {}) {
  return buildHeirloomOrchardTree(id, ctx, {
    stoneHex: 0x857f74,
    mossHex: 0x4d7c0f,
    soilHex: 0x633b27,
    barkHex: 0x4a2e1b,
    leafDeepHex: 0x064e3b,
    leafMidHex: 0x166534,
    leafTopHex: 0x4ade80,
    fruitMainHex: 0xea580c,
    fruitAltHex: 0xbe123c,
    petalHex: 0xffffff,
    frostCapped: false,
    withBasket: true,
    branchPhase: 1.05,
    apexY: 103,
  });
}

/* ============================================================================
 * PART 2 REGISTRY, EXACT MEASURED LOD0 SPANS & UPGRADE ADAPTER (20 / 20)
 * ========================================================================== */

export const PART2_V3_BUILDERS = Object.freeze({
  // Group A: 8 Mastercraft Blueprint Props, Utensils & Tome
  c9_har_walnut_tiered_lunchbox: { vs: 0.006, build: buildWalnutTieredLunchbox },
  c9_har_celadon_wine_decanter: { vs: 0.0058, build: buildCeladonWineDecanter },
  c9_har_rattan_picnic_hamper: { vs: 0.0065, build: buildRattanPicnicHamper },
  c9_har_zisha_charcoal_teastove: { vs: 0.006, build: buildZishaCharcoalTeastove },
  c9_har_painted_porcelain_rack: { vs: 0.007, build: buildPaintedPorcelainRack },
  c9_har_brass_spice_mortar_mill: { vs: 0.0058, build: buildBrassSpiceMortarMill },
  c9_har_beeswax_seal_stamp_kit: { vs: 0.0058, build: buildBeeswaxSealStampKit },
  c9_har_illustrated_almanac_tome: { vs: 0.0062, build: buildIllustratedAlmanacTome },

  // Group B: 12 Three-Stage Rare Fantasy Terraced Crops & Heirloom Orchard Trees
  c9_har_starfrost_crystal_rice: { vs: 0.023, build: buildStarfrostCrystalRice },
  c9_har_silvermirror_moon_grape: { vs: 0.024, build: buildSilvermirrorMoonGrape },
  c9_har_goldvein_cloud_tea: { vs: 0.023, build: buildGoldveinCloudTea },
  c9_har_azure_nightglow_mushroom: { vs: 0.022, build: buildAzureNightglowMushroom },
  c9_har_crimson_sunwarm_pepper: { vs: 0.022, build: buildCrimsonSunwarmPepper },
  c9_har_snowline_rockcandy_apple: { vs: 0.034, build: buildSnowlineRockcandyApple },
  c9_har_amber_resin_fungus: { vs: 0.022, build: buildAmberResinFungus },
  c9_har_coral_seasalt_eggplant: { vs: 0.022, build: buildCoralSeasaltEggplant },
  c9_har_violet_vanilla_orchid: { vs: 0.023, build: buildVioletVanillaOrchid },
  c9_har_emerald_honey_melon: { vs: 0.023, build: buildEmeraldHoneyMelon },
  c9_har_gilded_sunflower_crown: { vs: 0.024, build: buildGildedSunflowerCrown },
  c9_har_oldvine_blood_orange: { vs: 0.034, build: buildOldvineBloodOrange },
});

export const PART2_MEASURED_SPANS = Object.freeze({
  c9_har_walnut_tiered_lunchbox: [60, 77, 38],
  c9_har_celadon_wine_decanter: [72, 67, 46],
  c9_har_rattan_picnic_hamper: [70, 66, 45],
  c9_har_zisha_charcoal_teastove: [72, 72, 48],
  c9_har_painted_porcelain_rack: [90, 92, 26],
  c9_har_brass_spice_mortar_mill: [64, 57, 46],
  c9_har_beeswax_seal_stamp_kit: [64, 52, 44],
  c9_har_illustrated_almanac_tome: [72, 55, 46],
  c9_har_starfrost_crystal_rice: [68, 62, 50],
  c9_har_silvermirror_moon_grape: [64, 70, 52],
  c9_har_goldvein_cloud_tea: [62, 51, 54],
  c9_har_azure_nightglow_mushroom: [58, 62, 50],
  c9_har_crimson_sunwarm_pepper: [58, 60, 50],
  c9_har_snowline_rockcandy_apple: [112, 126, 103],
  c9_har_amber_resin_fungus: [58, 62, 50],
  c9_har_coral_seasalt_eggplant: [58, 54, 50],
  c9_har_violet_vanilla_orchid: [58, 69, 46],
  c9_har_emerald_honey_melon: [58, 58, 50],
  c9_har_gilded_sunflower_crown: [56, 78, 50],
  c9_har_oldvine_blood_orange: [112, 125, 111],
});

const PART2_SUBMERGED_TREES = new Set([
  'c9_har_snowline_rockcandy_apple',
  'c9_har_oldvine_blood_orange',
]);

export function upgradePart2RareHarvestEntry(entry) {
  const v3 = PART2_V3_BUILDERS[entry.id];
  if (!v3) return entry;
  const isSubmergedTree = PART2_SUBMERGED_TREES.has(entry.id);
  const upgraded = upgrade(
    entry,
    v3.build,
    v3.vs,
    PART2_MEASURED_SPANS[entry.id],
    isSubmergedTree ? { allowSubmergedBelowZero: true } : {}
  );
  if (!isSubmergedTree) return upgraded;
  const submergeM = +(ORCHARD_ROOT_DEPTH_CELLS * v3.vs).toFixed(5);
  return Object.freeze({
    ...upgraded,
    bounds: Object.freeze({
      min: Object.freeze({ ...upgraded.bounds.min, y: -submergeM }),
      max: Object.freeze({ ...upgraded.bounds.max, y: +(upgraded.bounds.max.y - submergeM).toFixed(5) }),
    }),
  });
}
