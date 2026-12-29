/**
 * @file src/content/packs/furnishings/at4_06_tailor_dressform_silk_bolts_table.js
 * Stage 2 Atomic Asset Session 4 AT4-06 #5: `c5_furn_tailor_dressform_silk_bolts_table` (裁缝试衣人台与彩绸布匹卷裁剪桌).
 * Bespoke tailor's cherry-wood cutting table and grounded tripod dressform ensemble (`VS = 0.02`,
 * grounded cleanly at `minY = 0`) featuring a wide left-side cherry-wood cutting table with a
 * lower cradle holding four rolled silk bolts (crimson, indigo, emerald, saffron-gold), twin
 * notion drawers, an open cutting surface (`tailor_fabric_surface`) lined at its margins with
 * forged-iron shears, brass-tipped yardstick, pincushion and chalk box, a right-side grounded
 * tripod linen-upholstered hourglass dressform draped with a crimson gold-trimmed capelet and
 * measuring tape, and flowing table-edge and dressform garment skirt panels (`clothParts: 4`,
 * `pin: 'top'`). Zero static water or baked fire/smoke voxels.
 */

import { shadeColorHex } from '../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c5_furn_tailor_dressform_silk_bolts_table';

const VS = 0.02; // 0.02 m/voxel (50 voxels = 1.0m)
const W = 92;
const H = 84;
const D = 48;

export const spec = Object.freeze({
  id: entryId,
  name: '裁缝试衣人台与彩绸布匹卷裁剪桌',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c5_furn_tailor_dressform_silk_bolts_table_cut_fabric_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0.86, z: 0.36 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.18, y: 0, z: 1.04 }) }),
    }),
    Object.freeze({
      id: 'sock_c5_furn_tailor_dressform_silk_bolts_table_fit_dressform_side',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.88 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 1.12, z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.98 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'tailor_cutting_station',
    kind: 'station',
    domain: 'tailoring_sewing',
    socket: 'sock_c5_furn_tailor_dressform_silk_bolts_table_cut_fabric_front',
    at: [-0.18, 0.86, 0],
  },
  {
    id: 'tailor_fabric_surface',
    kind: 'surface',
    socket: 'sock_c5_furn_tailor_dressform_silk_bolts_table_cut_fabric_front',
    at: [-0.18, 0.86, 0],
    clearanceM: [0.68, 0.26, 0.44],
    accepts: ['silk_bolt', 'linen_cloth', 'tailor_shears', 'garment_pattern', 'shears', 'tailor_tool'],
  },
);

function cherryWoodShader(baseHex, darkHex) {
  const hi = shadeColorHex(baseHex, 1.08);
  return (x, y, z) => {
    const grain = ((x >> 3) + (z >> 2)) & 1;
    if ((z & 3) === 0 && (x & 7) === 0) return darkHex;
    return grain ? baseHex : hi;
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

export function build(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = _w7CraftPaint(grid(W, H, D, VS));

  // Tailor Studio Palette (strictly 2 voxel materials: default cherrywood/silk/linen + forged_metal brass/steel)
  const CHERRY_MID = 0x7a422b;
  const CHERRY_DARK = 0x522919;
  const CHERRY_LIGHT = 0x99593d;
  const LINEN_TORSO = 0xd6cab0;
  const LINEN_SEAM = 0xb5a689;
  const PATTERN_CLOTH = 0xded5be;
  const CHALK_WHITE = 0xe8e4d8;
  const SILK_CRIMSON = 0xa82834;
  const SILK_INDIGO = 0x28477a;
  const SILK_EMERALD = 0x2a7a52;
  const SILK_SAFFRON = 0xd49c2a;
  const TAPE_YELLOW = 0xe0bd48;
  const STEEL_SHEARS = 0x5c6673;
  const BRASS_GOLD = 0xc99c3c;

  const cherry = cherryWoodShader(CHERRY_MID, CHERRY_DARK);

  // Coordinate anchors: occupied X = 7..84 (cx = 46), Z = 8..39 (cz = 24), Y = 0..79
  const TBL_X0 = 7;
  const TBL_X1 = 62;
  const TBL_Z0 = 8;
  const TBL_Z1 = 39;

  // =========================================================================
  // 1. CHERRY-WOOD CUTTING TABLE, NOTION DRAWERS & FOUR SILK BOLTS (minY = 0)
  // =========================================================================
  // Four turned cherry-wood table legs with brass ferrules (gy = 0..40)
  for (const lx of [9, 58]) {
    for (const lz of [10, 35]) {
      for (let y = 0; y <= 40; y += 1) {
        const isWaist = y >= 18 && y <= 22;
        for (let dx = 0; dx <= 2; dx += 1) {
          for (let dz = 0; dz <= 2; dz += 1) {
            if (isWaist && (dx === 0 || dx === 2) && (dz === 0 || dz === 2)) continue;
            const isBrass = y <= 2 || y === 17 || y === 23;
            g.set(lx + dx, y, lz + dz, isBrass ? BRASS_GOLD : CHERRY_DARK, isBrass ? 'forged_metal' : 'timber');
          }
        }
      }
    }
  }

  // Lower slatted silk-bolt storage shelf (y = 11..12, x = 11..58, z = 12..35)
  for (let z = 12; z <= 35; z += 1) {
    for (let x = 11; x <= 58; x += 1) {
      g.set(x, 11, z, CHERRY_DARK, 'timber');
      g.set(x, 12, z, cherry(x, 12, z), 'timber');
    }
  }
  // Four colorful rolled silk bolts resting neatly across the lower cradle (y = 13..20, z = 14..33)
  const bolts = [
    { bx: 17, col: SILK_CRIMSON },
    { bx: 29, col: SILK_INDIGO },
    { bx: 41, col: SILK_EMERALD },
    { bx: 53, col: SILK_SAFFRON },
  ];
  for (const b of bolts) {
    for (let z = 14; z <= 33; z += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dx = -3; dx <= 3; dx += 1) {
          const r2 = dx * dx + dy * dy;
          if (r2 > 11) continue;
          const isCore = r2 <= 1 && (z <= 15 || z >= 32);
          const isRibbon = z === 23 || z === 24;
          const hex = isCore ? CHERRY_LIGHT : isRibbon ? BRASS_GOLD : b.col;
          const mat = isCore ? 'endgrain' : isRibbon ? 'forged_metal' : 'silk';
          g.set(b.bx + dx, 16 + dy, z, hex, mat);
        }
      }
    }
  }

  // Under-table apron & twin front notion drawers with brass pulls (y = 34..40)
  for (let y = 34; y <= 40; y += 1) {
    for (let x = 11; x <= 58; x += 1) {
      g.set(x, y, 11, CHERRY_DARK, 'timber');
      g.set(x, y, 36, CHERRY_DARK, 'timber');
    }
    for (let z = 11; z <= 36; z += 1) {
      g.set(11, y, z, CHERRY_DARK, 'timber');
      g.set(58, y, z, CHERRY_DARK, 'timber');
    }
  }
  for (const [dx0, dx1] of [[14, 32], [37, 55]]) {
    const mid = Math.floor((dx0 + dx1) * 0.5);
    for (let y = 35; y <= 39; y += 1) {
      for (let x = dx0; x <= dx1; x += 1) {
        const isBorder = y === 35 || y === 39 || x === dx0 || x === dx1;
        g.set(x, y, 37, isBorder ? CHERRY_DARK : CHERRY_LIGHT, 'timber');
      }
    }
    g.set(mid - 1, 37, 38, BRASS_GOLD, 'forged_metal');
    g.set(mid, 37, 38, BRASS_GOLD, 'forged_metal');
    g.set(mid + 1, 37, 38, BRASS_GOLD, 'forged_metal');
  }

  // Wide cherry-wood cutting tabletop (y = 41..42 -> 0.86m) with flat laid-out pattern fabric swatch
  for (let z = TBL_Z0; z <= TBL_Z1; z += 1) {
    for (let x = TBL_X0; x <= TBL_X1; x += 1) {
      const inSwatch = x >= 22 && x <= 48 && z >= 16 && z <= 32;
      const isChalkMark = detail && inSwatch && ((x === 35 && (z & 1) === 0) || (z === 24 && (x & 1) === 0));
      const isBorder = x === TBL_X0 || x === TBL_X1 || z === TBL_Z0 || z === TBL_Z1;
      g.set(x, 41, z, CHERRY_DARK, 'timber');
      g.set(
        x,
        42,
        z,
        isBorder ? CHERRY_DARK : isChalkMark ? CHALK_WHITE : inSwatch ? PATTERN_CLOTH : cherry(x, 42, z),
        !isBorder && (isChalkMark || inSwatch) ? 'fabric' : 'timber',
      );
    }
  }

  // Marginal tailor tools tucked along tabletop edges (leaving tailor_fabric_surface clearance open!)
  // Brass-tipped cherrywood yardstick along rear edge (x = 12..44, z = 10..11, y = 43)
  for (let x = 12; x <= 44; x += 1) {
    const isTip = x <= 13 || x >= 43 || ((x - 12) & 7) === 0;
    g.set(x, 43, 10, isTip ? BRASS_GOLD : CHERRY_LIGHT, isTip ? 'forged_metal' : 'timber');
  }
  // Forged-iron tailor's shears tucked at front-left margin (x = 11..20, z = 35..37, y = 43)
  for (let x = 11; x <= 17; x += 1) {
    g.set(x, 43, 36, STEEL_SHEARS, 'forged_metal');
  }
  g.set(18, 43, 35, STEEL_SHEARS, 'forged_metal');
  g.set(19, 43, 35, STEEL_SHEARS, 'forged_metal');
  g.set(18, 43, 37, STEEL_SHEARS, 'forged_metal');
  g.set(19, 43, 37, STEEL_SHEARS, 'forged_metal');
  g.set(15, 43, 36, BRASS_GOLD, 'forged_metal'); // Pivot screw
  // Velvet pincushion with brass pins (x = 54..57, z = 12..15, y = 43..45) & chalk box (x = 54..58, z = 33..36, y = 43..44)
  for (let dz = -1; dz <= 1; dz += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      g.set(56 + dx, 43, 13 + dz, SILK_CRIMSON, 'silk');
      if (Math.abs(dx) + Math.abs(dz) <= 1) {
        g.set(56 + dx, 44, 13 + dz, SILK_CRIMSON, 'silk');
      }
    }
  }
  g.set(55, 45, 13, BRASS_GOLD, 'forged_metal');
  g.set(57, 45, 14, BRASS_GOLD, 'forged_metal');
  for (let x = 54; x <= 58; x += 1) {
    for (let z = 33; z <= 36; z += 1) {
      const isChalk = x >= 55 && x <= 57 && z >= 34 && z <= 35;
      g.set(x, 43, z, isChalk ? CHALK_WHITE : CHERRY_DARK, isChalk ? 'plaster' : 'timber');
    }
  }

  // =========================================================================
  // 2. RIGHT-SIDE GROUNDED TRIPOD LINEN DRESSFORM & CRIMSON CAPELET (minY = 0)
  // =========================================================================
  const DF_X = 74; // +0.56m
  const DF_Z = 24; // 0.00m
  // Three splayed carved cherry-wood tripod scroll legs grounded cleanly at gy = 0..16
  for (let leg = 0; leg < 3; leg += 1) {
    const ang = (leg * Math.PI * 2) / 3 + Math.PI / 6;
    const dxDir = Math.cos(ang);
    const dzDir = Math.sin(ang);
    for (let i = 0; i <= 10; i += 1) {
      const t = i / 10;
      const lx = Math.round(DF_X + dxDir * (10 - i * 0.9));
      const lz = Math.round(DF_Z + dzDir * (10 - i * 0.9));
      const ly = Math.round(t * t * 14);
      g.set(lx, ly, lz, i <= 1 ? BRASS_GOLD : CHERRY_DARK, i <= 1 ? 'forged_metal' : 'timber');
      g.set(lx, ly + 1, lz, CHERRY_MID, 'timber');
    }
  }
  // Central turned cherry-wood dressform pedestal post (y = 12..46)
  for (let y = 12; y <= 46; y += 1) {
    const isRing = y === 14 || y === 30 || y === 44;
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        if (y > 16 && y < 44 && (dx !== 0 || dz !== 0)) continue;
        g.set(DF_X + dx, y, DF_Z + dz, isRing ? BRASS_GOLD : CHERRY_DARK, isRing ? 'forged_metal' : 'timber');
      }
    }
  }

  // Sculpted hourglass linen-upholstered tailor's dressform torso (y = 45..76)
  for (let y = 45; y <= 75; y += 1) {
    let rx = 5.5;
    let rz = 3.8;
    if (y <= 51) {
      // Hips flaring slightly at base
      const t = (y - 45) / 6;
      rx = 6.2 - t * 1.4;
      rz = 4.2 - t * 0.8;
    } else if (y <= 59) {
      // Cinched tailor's waist
      const t = Math.abs(y - 56) / 4;
      rx = 3.8 + t * 1.1;
      rz = 2.8 + t * 0.6;
    } else if (y <= 69) {
      // Bust & broad shoulders
      const t = (y - 59) / 10;
      rx = 4.8 + Math.sin(t * Math.PI * 0.85) * 2.2;
      rz = 3.2 + Math.sin(t * Math.PI * 0.75) * 1.2;
    } else if (y <= 71) {
      // Sloped shoulder cap
      const t = (y - 69) / 2;
      rx = 6.2 - t * 3.6;
      rz = 3.4 - t * 1.2;
    } else {
      // Slender linen neck (y = 72..75)
      rx = 2.1;
      rz = 2.1;
    }

    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const norm = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (norm > 1.0) continue;
        // Half-finished crimson gold-trimmed capelet draped across upper shoulders (y = 63..71)
        const onCapelet = y >= 63 && y <= 71 && norm >= 0.58;
        const isCapeTrim = onCapelet && (y === 63 || y === 71);
        const isTape = y >= 55 && y <= 72 && dz > 0 && Math.abs(Math.abs(dx) - 2) <= 0.4 && norm >= 0.6;
        const isSeam = dx === 0 || y === 56;
        let hex = isSeam ? LINEN_SEAM : LINEN_TORSO;
        let mat = 'fabric';
        if (isTape) {
          hex = TAPE_YELLOW;
          mat = 'fabric';
        } else if (isCapeTrim) {
          hex = BRASS_GOLD;
          mat = 'forged_metal';
        } else if (onCapelet) {
          hex = SILK_CRIMSON;
          mat = 'silk';
        }
        g.set(DF_X + dx, y, DF_Z + dz, hex, mat);
      }
    }
  }
  // Turned cherry-wood & brass neck finial cap atop dressform (y = 76..79)
  for (let y = 76; y <= 79; y += 1) {
    const r = y === 79 ? 0.5 : y === 78 ? 1.5 : 2.2;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const isBrass = y === 76 || y === 79;
          g.set(DF_X + dx, y, DF_Z + dz, isBrass ? BRASS_GOLD : CHERRY_DARK, isBrass ? 'forged_metal' : 'timber');
        }
      }
    }
  }

  // =========================================================================
  // 3. FLOWING TABLE-EDGE DRAPE & DRESSFORM GARMENT SKIRT PANELS (4 CLOTH PARTS)
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Indigo silk length cascading off the left edge of the cutting table
    Object.freeze({
      position: Object.freeze([toX(TBL_X0 - 0.8), toY(30.0), toZ(24.0)]),
      size: Object.freeze([+(18 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x28477a,
      pin: 'top',
      amplitude: 0.03,
      phase: 0.3,
    }),
    // Saffron-gold silk sample swatch draped over front-left table edge
    Object.freeze({
      position: Object.freeze([toX(34.0), toY(35.0), toZ(TBL_Z1 + 0.8)]),
      size: Object.freeze([+(16 * VS).toFixed(4), +(13 * VS).toFixed(4)]),
      tint: 0xd49c2a,
      pin: 'top',
      amplitude: 0.03,
      phase: 1.1,
    }),
    // Crimson dressform garment skirt front hem panel draped from waist
    Object.freeze({
      position: Object.freeze([toX(DF_X), toY(36.0), toZ(DF_Z + 4.4)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      tint: 0xa82834,
      pin: 'top',
      amplitude: 0.03,
      phase: 1.9,
    }),
    // Crimson dressform garment skirt rear hem panel draped from waist
    Object.freeze({
      position: Object.freeze([toX(DF_X), toY(36.0), toZ(DF_Z - 4.4)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(22 * VS).toFixed(4)]),
      tint: 0x8f202b,
      pin: 'top',
      amplitude: 0.03,
      phase: 2.7,
    }),
  ]);

  const h = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    clothParts,
    kineticParts: Object.freeze([]),
  });
  h.groundOffsetY = 0;
  return h;
}

function _w7CraftPaint(g, defaultPreset = 'silk') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = defaultPreset) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = defaultPreset) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = defaultPreset) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
