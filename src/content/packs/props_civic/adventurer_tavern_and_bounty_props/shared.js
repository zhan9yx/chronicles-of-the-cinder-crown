/**
 * @file src/content/packs/props_civic/adventurer_tavern_and_bounty_props/shared.js
 * Pure-JS micro-voxel craft helpers and palettes for
 * `pack_adventurer_tavern_and_bounty_props` (vs = 0.025m, zero Three.js imports).
 *
 * Strictly canonical semantic materials, zero untagged fallbacks, zero static fluids,
 * only approved paint() kinds ('ashlar' | 'plaster' | 'timber' | 'endgrain' | 'tile' |
 * 'thatch' | 'metal' | 'silk' | 'fur' | 'feather' | 'scale' | 'glaze'), RGB channels <= 0xf0,
 * and even-aligned 2x2x2-friendly stampers so LOD0 and LOD1 match cleanly at minY === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_TAVERN_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'endgrain',
  'tile',
  'thatch',
  'metal',
  'forged_metal',
  'brass',
  'iron',
  'fabric',
  'silk',
  'fur',
  'feather',
  'glass',
  'emissive_rune',
  'glaze',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 61) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 109) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalColor(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeTavernGrid(dimX, dimY, dimZ, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_adventurer_tavern_and_bounty_props`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_TAVERN_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_adventurer_tavern_and_bounty_props`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: cleanKeys,
  });
}

/**
 * Living-town tavern & guildhall palettes with every RGB channel capped <= 0xf0 (240).
 * paint() receives strictly approved surface kinds.
 */
export function makeTavernPalettes() {
  return {
    // Heavy guild oak, dark scarred oak, varnished walnut, ash wood
    oakXY: paint('timber', 0x6a4427, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakZY: paint('timber', 0x5c3a20, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakXZ: paint('timber', 0x734a2b, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'x', variance: 0.08 }),
    oakDarkXY: paint('timber', 0x472c18, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    oakDarkZY: paint('timber', 0x3d2514, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    oakDarkXZ: paint('timber', 0x4f321c, { plane: 'xz', plankW: 4, plankLen: 20, grainAxis: 'x', variance: 0.07 }),
    oakBoardXY: paint('timber', 0x855a36, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    corkBoard: paint('timber', 0x9c7244, { plane: 'xy', plankW: 3, plankLen: 12, mortar: false, variance: 0.10 }),
    walnutXY: paint('timber', 0x623820, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutZY: paint('timber', 0x542f1b, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutXZ: paint('timber', 0x6e3f25, { plane: 'xz', plankW: 4, plankLen: 22, grainAxis: 'x', variance: 0.08 }),
    walnutPolishedXZ: paint('timber', 0x7c4829, { plane: 'xz', plankW: 4, plankLen: 24, grainAxis: 'x', mortar: false, variance: 0.07 }),
    walnutDarkXY: paint('timber', 0x3f2314, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutDarkZY: paint('timber', 0x351d10, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    ashStaff: paint('timber', 0x8a6d48, { plane: 'xy', plankW: 2, plankLen: 16, variance: 0.06 }),
    charredLog: paint('timber', 0x2d211b, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.10 }),
    endgrain: paint('endgrain', 0xb88c54, { variance: 0.07 }),
    endgrainDark: paint('endgrain', 0x764c2c, { variance: 0.07 }),
    emberLogEnd: (x, y, z) => (hash3(x, y, z, 37) > 0.42 ? 0xdc5e1c : 0x3d2219),

    // Rugged fieldstone, soot-darkened hearth brick, dark slate roof shingles
    fieldstoneXY: paint('ashlar', 0x8a8377, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.09 }),
    fieldstoneZY: paint('ashlar', 0x7e776c, { plane: 'zy', courseH: 5, blockD: 9, variance: 0.09 }),
    fieldstoneLight: paint('ashlar', 0xa49c8e, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    fieldstoneDark: paint('ashlar', 0x625c54, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    hearthSlabXZ: paint('ashlar', 0x5c5853, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.08 }),
    hearthSootXZ: paint('ashlar', 0x332e2c, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.08 }),
    fireboxBrick: paint('ashlar', 0x453530, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.09 }),
    fireboxSoot: paint('ashlar', 0x262221, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),
    slateRoof: paint('tile', 0x38434e, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.09 }),
    slateRoofEdge: paint('tile', 0x4a5764, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.07 }),
    slateRoofDark: paint('tile', 0x2b343e, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.08 }),

    // Metals (burnished brass, antique bronze, wrought iron, brushed steel)
    brass: paint('metal', 0xcfa036, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c256, { variance: 0.05 }),
    brassDark: paint('metal', 0x926820, { variance: 0.07 }),
    bronze: paint('metal', 0x8d6232, { variance: 0.07 }),
    iron: paint('metal', 0x343840, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252b, { variance: 0.06 }),
    steel: paint('metal', 0xaab2bc, { variance: 0.05 }),
    steelBright: paint('metal', 0xcdd4dc, { variance: 0.04 }),

    // Parchment, bone ivory, beeswax, ink, map pigments (plaster/glaze presets, RGB <= 0xf0)
    parchment: paint('plaster', 0xe2d4b0, { plane: 'xy', variance: 0.04 }),
    parchmentWarm: paint('plaster', 0xd6c090, { plane: 'xy', variance: 0.05 }),
    parchmentAged: paint('plaster', 0xc6a874, { plane: 'xy', variance: 0.06 }),
    parchmentTop: paint('plaster', 0xe0d2ae, { plane: 'xz', variance: 0.04 }),
    parchmentInk: paint('plaster', 0x3d2e20, { plane: 'xy', variance: 0.04 }),
    parchmentRedInk: paint('plaster', 0x9c2420, { plane: 'xy', variance: 0.05 }),
    boneIvory: paint('plaster', 0xe4dcc8, { plane: 'xy', variance: 0.05 }),
    boneCream: paint('plaster', 0xd2c4a6, { plane: 'xy', variance: 0.06 }),
    boneShade: paint('plaster', 0xa69476, { plane: 'xy', variance: 0.06 }),
    hornRidge: paint('plaster', 0x7c6850, { plane: 'xy', variance: 0.07 }),
    waxCream: paint('plaster', 0xe4d6ae, { plane: 'xy', variance: 0.04 }),
    waxShade: paint('plaster', 0xd2bc8c, { plane: 'xy', variance: 0.04 }),
    mapSeaPigment: paint('glaze', 0x568298, { variance: 0.05 }),
    mapLandGreen: paint('plaster', 0x7f9a66, { plane: 'xz', variance: 0.06 }),
    mapMountain: paint('plaster', 0x8d7658, { plane: 'xz', variance: 0.06 }),
    mapRoadInk: paint('plaster', 0x5e422a, { plane: 'xz', variance: 0.04 }),
    mapRouteRed: paint('plaster', 0xa82a24, { plane: 'xz', variance: 0.04 }),
    crimsonWax: paint('glaze', 0x9e1c22, { variance: 0.05 }),
    crimsonWaxBright: paint('glaze', 0xc22a2e, { variance: 0.04 }),
    cobaltSeal: paint('glaze', 0x244c8c, { variance: 0.05 }),
    ceramicBrown: paint('glaze', 0x6e442c, { variance: 0.05 }),
    ceramicSlate: paint('glaze', 0x485866, { variance: 0.05 }),
    ceramicCream: paint('glaze', 0xdccdb0, { variance: 0.04 }),

    // Textiles, wool cloak, leather boots, ranger hat, book cover (silk/fur/plaster presets)
    cloakGreen: paint('silk', 0x235234, { variance: 0.07 }),
    cloakGreenLight: paint('silk', 0x306e46, { variance: 0.06 }),
    cloakGreenDark: paint('silk', 0x163822, { variance: 0.06 }),
    cloakTrimGold: paint('silk', 0xc69838, { variance: 0.05 }),
    crimsonRibbon: paint('silk', 0x8e1f28, { variance: 0.06 }),
    crimsonVelvet: paint('silk', 0x7c1c24, { variance: 0.06 }),
    cobaltRibbon: paint('silk', 0x224478, { variance: 0.06 }),
    linenTowel: paint('silk', 0xd8ccb4, { variance: 0.05 }),
    leatherBook: paint('fur', 0x6c281f, { variance: 0.06 }),
    leatherBoot: paint('fur', 0x7a4c2a, { variance: 0.07 }),
    leatherBootDark: paint('fur', 0x4a2c18, { variance: 0.06 }),
    mudSpeck: paint('plaster', 0x645036, { plane: 'xy', variance: 0.09 }),
    hatFelt: paint('silk', 0x3a4a34, { variance: 0.06 }),
    hatBand: paint('fur', 0x6b4222, { variance: 0.06 }),
    benchCushion: paint('silk', 0x7b3328, { variance: 0.07 }),
    benchCushionTrim: paint('silk', 0xc6a056, { variance: 0.05 }),
    featherIvory: paint('feather', 0xdcd2bc, { variance: 0.05 }),
    featherAmber: paint('feather', 0xc67e2c, { variance: 0.06 }),
    diceIvory: paint('plaster', 0xe6dec8, { plane: 'xz', variance: 0.03 }),

    // Translucent warm lantern glass panes
    lanternGlass: (x, y, z) => (hash3(x, y, z, 43) > 0.45 ? 0xe6d49c : 0xdcc078),

    // Warm embers, candle flames, lantern cores (emissive_rune, RGB <= 0xf0)
    flameTip: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xf0e4a0 : 0xf0d270),
    flameMid: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xf0b640 : 0xea9626),
    flameBase: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xe87420 : 0xc84a18),
    emberCoal: (x, y, z) => (hash3(x, y, z, 71) > 0.45 ? 0xf08824 : (hash3(x, y, z, 73) > 0.30 ? 0xd43a16 : 0x8e1e12)),
    lampCore: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xf0dc88 : 0xf0b844),
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalColor(colorOrFn, ix, iy, iz), matKey);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        g.set(x, y, z, evalColor(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const ix0 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const iy0 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const iz0 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const ix1 = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const iy1 = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const iz1 = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.clearBox(ix0, iy0, iz0, ix1, iy1, iz1);
}

export function drawDisc(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.16) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCylinder(g, cx, y0, y1, cz, r0, r1, colorOrFn, matKey) {
  const iy0 = Math.round(y0);
  const iy1 = Math.round(y1);
  const span = Math.max(1, iy1 - iy0);
  for (let y = iy0; y <= iy1; y += 1) {
    const t = (y - iy0) / span;
    drawDisc(g, cx, y, cz, lerp(r0, r1, t), colorOrFn, matKey);
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / Math.max(0.01, rx * rx) +
          (dy * dy) / Math.max(0.01, ry * ry) +
          (dz * dz) / Math.max(0.01, rz * rz);
        if (d <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

/**
 * 6-connected Bresenham/supercover tapered beam with optional smooth bow.
 */
export function drawBeam(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.5));
  let prev = null;

  const stamp = (px, py, pz, r, t) => {
    if (r <= 0.55) {
      setSafe(g, px, py, pz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
      return;
    }
    const ir = Math.max(1, Math.ceil(r + 0.2));
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.16) {
            setSafe(g, px + ox, py + oy, pz + oz, (ax, ay, az) => evalColor(colorFn, ax, ay, az, t), matKey);
          }
        }
      }
    }
  };

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        stamp(px, py, pz, Math.max(0.75, r), t);
      }
    }
    stamp(cur[0], cur[1], cur[2], r, t);
    prev = cur;
  }
}

/**
 * Even-aligned 2x2x2 block stamper guaranteeing step=2 LOD1 survival
 * with 100% 6-connected continuity.
 */
export function stampEven2(g, x, y, z, colorOrFn, matKey) {
  const bx = Math.floor(Math.round(x) / 2) * 2;
  const by = Math.floor(Math.round(y) / 2) * 2;
  const bz = Math.floor(Math.round(z) / 2) * 2;
  boxSafe(g, bx, by, bz, bx + 1, by + 1, bz + 1, colorOrFn, matKey);
}

export function drawEvenTube(g, points, colorOrFn, matKey) {
  let prev = null;
  for (let i = 0; i < points.length; i += 1) {
    const cur = [
      Math.floor(Math.round(points[i][0]) / 2) * 2,
      Math.floor(Math.round(points[i][1]) / 2) * 2,
      Math.floor(Math.round(points[i][2]) / 2) * 2,
    ];
    if (prev) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        const ax = Math.abs(cur[0] - px);
        const ay = Math.abs(cur[1] - py);
        const az = Math.abs(cur[2] - pz);
        if (ax >= ay && ax >= az) px += Math.sign(cur[0] - px) * 2;
        else if (ay >= ax && ay >= az) py += Math.sign(cur[1] - py) * 2;
        else pz += Math.sign(cur[2] - pz) * 2;
        stampEven2(g, px, py, pz, colorOrFn, matKey);
      }
    }
    stampEven2(g, cur[0], cur[1], cur[2], colorOrFn, matKey);
    prev = cur;
  }
}

/**
 * Even-aligned beeswax candle resting on yBase with brass saucer pan and
 * luminous multi-tier amber teardrop flame surviving LOD1 cleanly.
 */
export function drawEvenCandle(g, bx, yBase, bz, waxH, P, withSaucer = true) {
  const sx = Math.floor(Math.round(bx) / 2) * 2;
  const sz = Math.floor(Math.round(bz) / 2) * 2;
  let yWax0 = Math.round(yBase);
  if (withSaucer) {
    boxSafe(g, sx - 2, yBase, sz - 2, sx + 3, yBase + 1, sz + 3, P.brass, 'brass');
    yWax0 = yBase + 2;
  }
  const yWaxTop = yWax0 + waxH - 1;
  boxSafe(g, sx, yWax0, sz, sx + 1, yWaxTop, sz + 1, P.waxCream, 'plaster');
  boxSafe(g, sx + 1, Math.max(yWax0, yWaxTop - 2), sz + 1, sx + 1, yWaxTop, sz + 1, P.waxShade, 'plaster');

  const fy0 = Math.ceil((yWaxTop + 1) / 2) * 2;
  if (fy0 > yWaxTop + 1) {
    boxSafe(g, sx, yWaxTop + 1, sz, sx + 1, fy0 - 1, sz + 1, P.waxCream, 'plaster');
  }
  boxSafe(g, sx, fy0, sz, sx + 1, fy0 + 1, sz + 1, P.flameBase, 'emissive_rune');
  boxSafe(g, sx, fy0 + 2, sz, sx + 1, fy0 + 3, sz + 1, P.flameMid, 'emissive_rune');
  boxSafe(g, sx, fy0 + 4, sz, sx + 1, fy0 + 5, sz + 1, P.flameTip, 'emissive_rune');
}

/**
 * Even-aligned hanging hooded brass tavern lantern suspended from `yHangTop`
 * with exposed luminous flame faces framed by iron corner posts so warm light
 * radiates brightly in CPU rasterizers and in-game at BOTH LOD0 and LOD1.
 */
export function drawHangingLantern(g, cx, yHangTop, cz, chainLen, P) {
  const bx = Math.floor(Math.round(cx) / 2) * 2;
  const bz = Math.floor(Math.round(cz) / 2) * 2;
  const capTop = Math.floor((yHangTop - chainLen) / 2) * 2;
  // Solid even-aligned iron suspension rod/chain descending straight from bracket
  boxSafe(g, bx, capTop + 2, bz, bx + 1, yHangTop, bz + 1, P.ironDark, 'iron');
  // Stepped overhanging hooded brass weather cap (8x8 wide!)
  boxSafe(g, bx - 2, capTop, bz - 2, bx + 3, capTop + 1, bz + 3, P.brassDark, 'brass');
  boxSafe(g, bx - 3, capTop - 2, bz - 3, bx + 4, capTop - 1, bz + 4, P.brass, 'brass');
  // Lantern glass housing (6x6, 8 vox tall)
  const yBot = capTop - 10;
  boxSafe(g, bx - 2, yBot, bz - 2, bx + 3, capTop - 3, bz + 3, P.lanternGlass, 'glass');
  // Radiant emissive core flush on cardinal window faces (survives step=2 brightly!)
  boxSafe(g, bx, yBot + 2, bz - 2, bx + 1, capTop - 4, bz + 3, P.lampCore, 'emissive_rune');
  boxSafe(g, bx - 2, yBot + 2, bz, bx + 3, capTop - 4, bz + 1, P.lampCore, 'emissive_rune');
  boxSafe(g, bx, yBot + 3, bz - 2, bx + 1, capTop - 5, bz + 3, P.flameTip, 'emissive_rune');
  boxSafe(g, bx - 2, yBot + 3, bz, bx + 3, capTop - 5, bz + 1, P.flameTip, 'emissive_rune');
  // 4 slender forged-iron corner cage posts (1x1 on corners so glowing panes shine wide!)
  for (const [ox, oz] of [[-2, -2], [3, -2], [-2, 3], [3, 3]]) {
    boxSafe(g, bx + ox, yBot, bz + oz, bx + ox, capTop - 3, bz + oz, P.ironDark, 'forged_metal');
  }
  // Flared brass base tray + finial acorn
  boxSafe(g, bx - 2, yBot - 2, bz - 2, bx + 3, yBot - 1, bz + 3, P.brass, 'brass');
  boxSafe(g, bx, yBot - 4, bz, bx + 1, yBot - 3, bz + 1, P.brassBright, 'brass');
}

/**
 * 2-vox-deep pinned parchment contract / wanted poster aligned cleanly on even Z pair
 * so step=2 LOD1 downsampling keeps crisp cream paper + crimson wax seal without cork bleed.
 */
export function drawPinnedContract(g, x0, y0, x1, y1, zEven, dir, paperFn, P, opts = {}) {
  const ix0 = Math.floor(Math.min(x0, x1) / 2) * 2;
  const iy0 = Math.floor(Math.min(y0, y1) / 2) * 2;
  const ix1 = Math.ceil(Math.max(x0, x1) / 2) * 2 - 1;
  const iy1 = Math.ceil(Math.max(y0, y1) / 2) * 2 - 1;
  const zA = Math.floor(zEven / 2) * 2;
  const zB = zA + 1;
  const faceZ = dir > 0 ? zB : zA;
  const sealFn = opts.cobalt ? P.cobaltSeal : P.crimsonWax;
  const ribbonFn = opts.cobalt ? P.cobaltRibbon : P.crimsonRibbon;

  // Full 2-vox-deep parchment body
  boxSafe(g, ix0, iy0, zA, ix1, iy1, zB, paperFn, 'plaster');

  // Top header bar (wanted banner or charter stripe)
  if (opts.headerColor) {
    boxSafe(g, ix0 + 1, iy1 - 2, faceZ, ix1 - 1, iy1 - 1, faceZ, opts.headerColor, opts.headerMat || 'fabric');
  }
  // Subtle brass pin tacks at upper corners
  boxSafe(g, ix0 + 1, iy1 - 1, faceZ, ix0 + 1, iy1 - 1, faceZ, P.brassBright, 'brass');
  boxSafe(g, ix1 - 1, iy1 - 1, faceZ, ix1 - 1, iy1 - 1, faceZ, P.brassBright, 'brass');

  // Optional inked portrait / drake bounty emblem or crisp text lines on outer face
  if (opts.hasPortrait) {
    const px0 = ix0 + 2;
    const px1 = ix1 - 2;
    const py1 = iy1 - 4;
    const py0 = Math.max(iy0 + 7, py1 - 6);
    boxSafe(g, px0, py0, faceZ, px1, py1, faceZ, P.parchmentAged, 'plaster');
    const pcx = Math.round((px0 + px1) * 0.5);
    if (opts.portraitKind === 'wyvern') {
      // Sweeping horned wyvern wing/crest emblem in crimson-brown ink
      boxSafe(g, pcx - 1, py0 + 1, faceZ, pcx + 1, py1 - 2, faceZ, P.parchmentRedInk, 'plaster');
      boxSafe(g, pcx - 3, py1 - 2, faceZ, pcx - 2, py1 - 1, faceZ, P.parchmentInk, 'plaster');
      boxSafe(g, pcx + 2, py1 - 2, faceZ, pcx + 3, py1 - 1, faceZ, P.parchmentInk, 'plaster');
      boxSafe(g, pcx - 4, py0 + 2, faceZ, pcx - 2, py0 + 4, faceZ, P.parchmentInk, 'plaster');
      boxSafe(g, pcx + 2, py0 + 2, faceZ, pcx + 4, py0 + 4, faceZ, P.parchmentInk, 'plaster');
      boxSafe(g, pcx, py0 + 3, faceZ, pcx, py0 + 3, faceZ, P.parchmentTop, 'plaster');
    } else {
      // Classic rogue/bandit wanted head + hood + shoulders portrait
      boxSafe(g, pcx - 3, py0, faceZ, pcx + 3, py0 + 1, faceZ, P.parchmentInk, 'plaster');
      boxSafe(g, pcx - 1, py0 + 2, faceZ, pcx + 1, py1 - 2, faceZ, P.parchmentWarm, 'plaster');
      boxSafe(g, pcx - 2, py1 - 2, faceZ, pcx + 2, py1 - 1, faceZ, P.parchmentInk, 'plaster');
      setSafe(g, pcx - 1, py0 + 3, faceZ, P.parchmentInk, 'plaster');
      setSafe(g, pcx + 1, py0 + 3, faceZ, P.parchmentInk, 'plaster');
    }
    for (let ly = py0 - 2; ly >= iy0 + 5; ly -= 2) {
      boxSafe(g, ix0 + 2, ly, faceZ, ix1 - 2, ly, faceZ, P.parchmentInk, 'plaster');
    }
  } else {
    for (let ly = iy1 - 4; ly >= iy0 + 4; ly -= 2) {
      const rightPad = (ly % 4 === 0) ? 2 : 4;
      boxSafe(g, ix0 + 2, ly, faceZ, Math.max(ix0 + 2, ix1 - rightPad), ly, faceZ, P.parchmentInk, 'plaster');
    }
  }

  // Prominent 2-vox-deep crimson (or cobalt) wax seal surviving LOD1 sharply!
  const sx = Math.floor(((ix0 + ix1) * 0.5 - (opts.sealOffsetX ?? 0)) / 2) * 2;
  const sy = Math.floor((iy0 + 2) / 2) * 2;
  if (opts.hasRibbon) {
    boxSafe(g, sx, Math.max(iy0, sy - 2), zA, sx + 1, sy + 1, zB, ribbonFn, 'fabric');
  }
  boxSafe(g, sx, sy, zA, sx + 1, sy + 1, zB, sealFn, 'glaze');
  if (opts.bigSeal) {
    // Round embossed 4x4 wax medallion with warm highlight rim!
    boxSafe(g, sx - 1, sy + 1, zA, sx + 2, sy + 2, zB, P.crimsonWax, 'glaze');
    boxSafe(g, sx, sy, faceZ, sx + 1, sy + 3, faceZ, P.crimsonWax, 'glaze');
    boxSafe(g, sx, sy + 1, faceZ, sx + 1, sy + 2, faceZ, P.crimsonWaxBright, 'glaze');
  }
}

function countGridOccupied(g) {
  let count = 0;
  const cells = g.cells;
  if (cells && typeof cells.length === 'number') {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
  }
  return count;
}

/**
 * Shared finalizer: enforces policy:'ground' floating-voxel pruning at active LOD
 * and records exact metrics so tests verify rawPruned === 0 at LOD0 and LOD1.
 */
export function finishTavernProp(id, g, ctx = {}, extra = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const beforeCount = countGridOccupied(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countGridOccupied(g);
  let rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );

  if (lodLevel >= 1) {
    const lodGrid = g.downsample(lodLevel === 1 ? 2 : 4);
    const lodPrune = lodGrid.pruneFloatingVoxels({ policy: 'ground' });
    const lodDropped = typeof lodPrune === 'number' ? lodPrune : (lodPrune?.pruned ?? lodPrune?.removed ?? 0);
    if (lodDropped > 0) rawPruned += lodDropped;
  }

  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
    forbidStaticWater: true,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.forbidStaticWater = true;
  }
  return handle;
}
