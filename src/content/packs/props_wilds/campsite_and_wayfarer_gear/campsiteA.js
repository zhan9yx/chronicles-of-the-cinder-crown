/**
 * @file src/content/packs/props_wilds/campsite_and_wayfarer_gear/campsiteA.js
 * Shared pure-JS micro-voxel sculpting helpers and first 3 wilderness campsite
 * interactive props for `pack_campsite_and_wayfarer_gear` (vs = 0.03m):
 *   1. cmp_adventurer_iron_cookpot_tripod     (~1.92m x 1.98m x 1.92m)
 *   2. cmp_wayfarer_canvas_tent_and_bedroll   (~2.52m x 1.86m x 2.16m)
 *   3. cmp_hunter_pelt_drying_and_supply_rack (~2.28m x 2.10m x 1.32m)
 *
 * Pure JS, zero `three` imports, zero `matte_voxel` fallbacks, zero static
 * fluids, strictly 6-connected ropes/guy-cords/chains, grounded at y === 0.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const CAMP_VS = 0.03;

export const CANONICAL_CAMP_MATERIALS = Object.freeze(new Set([
  'stone',
  'ashlar',
  'plaster',
  'timber',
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
  'foliage',
  'soil',
  'sand',
  'snow',
  'glaze',
  'endgrain',
]));

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function hash2(x, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 71) {
  let h = (
    Math.imul(x | 0, 374761393)
    ^ Math.imul(y | 0, 2147483647)
    ^ Math.imul(z | 0, 668265263)
    ^ Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

export function makeCampGrid(dimX, dimY, dimZ, voxelSizeMeters, materialKeys) {
  const cleanKeys = [...new Set(materialKeys)];
  if (cleanKeys.length > 12) {
    throw new Error(`Material count ${cleanKeys.length} exceeds drawCalls<=12 budget in pack_campsite_and_wayfarer_gear`);
  }
  for (const key of cleanKeys) {
    if (!CANONICAL_CAMP_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_campsite_and_wayfarer_gear`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters,
    materialKeys: cleanKeys,
  });
}

function makeWeave(baseHex, accentHex, stepX = 5, stepY = 4) {
  const pBase = paint('silk', baseHex, { variance: 0.06 });
  const pAcc = paint('silk', accentHex, { variance: 0.06 });
  return (x, y, z) => {
    const warp = Math.abs(Math.sin(x * 0.65)) > 0.72;
    const weft = (y % stepY) === 0;
    const rib = ((x + y) % stepX) === 0;
    return (warp && weft) || rib ? pAcc(x, y, z) : pBase(x, y, z);
  };
}

/**
 * Shared palette library tuned to warm cozy wilderness tones with every bright
 * RGB channel capped <= 0xf0 (240) to prevent vertex shade overflow.
 */
export function makeCampPalettes() {
  const birchBase = paint('timber', 0xd6cfc0, { plane: 'xy', plankW: 4, plankLen: 16, variance: 0.05 });
  const birchDark = paint('timber', 0x453d36, { plane: 'xy', plankW: 2, plankLen: 8, variance: 0.07 });
  const birchZYBase = paint('timber', 0xccc4b5, { plane: 'zy', plankW: 4, plankLen: 16, variance: 0.05 });

  return {
    // Timber, pine, oak, charred logs & birch bark
    oakXY: paint('timber', 0x734e2f, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakZY: paint('timber', 0x654328, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakXZ: paint('timber', 0x7d5736, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 }),
    oakDark: paint('timber', 0x462f1c, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakLight: paint('timber', 0x9b7045, { plane: 'xy', plankW: 2, plankLen: 14, variance: 0.07 }),
    pinePole: paint('timber', 0x6e5237, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.08 }),
    pineBark: paint('timber', 0x523b26, { plane: 'zy', plankW: 3, plankLen: 16, variance: 0.09 }),
    charLog: paint('timber', 0x2a2523, { plane: 'xz', plankW: 2, plankLen: 12, variance: 0.1 }),
    birchXY: (x, y, z) => {
      const band = (y % 7 === 0 || y % 11 === 3) && hash2(Math.floor(x / 3), y, 17) > 0.48;
      return band ? birchDark(x, y, z) : birchBase(x, y, z);
    },
    birchZY: (x, y, z) => {
      const band = (y % 7 === 1 || y % 11 === 4) && hash2(Math.floor(z / 3), y, 31) > 0.48;
      return band ? birchDark(x, y, z) : birchZYBase(x, y, z);
    },
    endgrain: paint('endgrain', 0xb88c58, { variance: 0.08 }),
    endgrainDark: paint('endgrain', 0x795636, { variance: 0.09 }),
    endgrainChar: paint('endgrain', 0x3b312d, { variance: 0.1 }),

    // Stone, granite, ashlar & hearth ash
    cobble: paint('ashlar', 0x6f706a, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.1 }),
    cobbleDark: paint('ashlar', 0x4f514d, { plane: 'xy', courseH: 4, blockW: 6, variance: 0.1 }),
    cobbleWarm: paint('ashlar', 0x857c6f, { plane: 'xz', blockW: 5, blockD: 5, variance: 0.09 }),
    granite: paint('ashlar', 0x7c8082, { plane: 'xy', courseH: 5, blockW: 9, variance: 0.08 }),
    graniteTop: paint('ashlar', 0x919594, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.07 }),
    graniteDark: paint('ashlar', 0x52575b, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 }),
    ashBed: paint('ashlar', 0x9c9a94, { plane: 'xz', blockW: 3, blockD: 3, variance: 0.11 }),
    sootStone: paint('ashlar', 0x3e3b39, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.1 }),

    // Metals
    castIron: paint('metal', 0x26292f, { variance: 0.07 }),
    castIronRim: paint('metal', 0x393e46, { variance: 0.06 }),
    iron: paint('metal', 0x434a54, { variance: 0.07 }),
    ironDark: paint('metal', 0x2c3139, { variance: 0.07 }),
    steelEdge: paint('metal', 0xb4c0cc, { variance: 0.05 }),
    brass: paint('metal', 0xd1a23d, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6c465, { variance: 0.05 }),
    brassDark: paint('metal', 0x8d6722, { variance: 0.07 }),

    // Canvas, wool, linen, patches, parchment & leather
    canvasOlive: makeWeave(0x667048, 0x545d3a, 5, 5),
    canvasOliveShade: makeWeave(0x4e5735, 0x40482a, 5, 5),
    canvasOchre: makeWeave(0xb8964e, 0x9e7d3c, 5, 4),
    canvasPatchRust: makeWeave(0x9b5a3c, 0x82482e, 4, 4),
    canvasPatchSage: makeWeave(0x7c8c68, 0x677554, 4, 4),
    plaidBedroll: (x, y, z) => {
      const a = Math.abs(Math.round(x)) % 6;
      const b = Math.abs(Math.round(y + z)) % 6;
      if (a === 0 || b === 0) return 0xd8c69a;
      if (a === 3 && b === 3) return 0x334b63;
      if (a < 2 || b < 2) return 0x8a3029;
      return 0xa44432;
    },
    cloakOlive: makeWeave(0x4d5d44, 0x3e4b36, 5, 4),
    blanketTeal: (x, y, z) => {
      const stripe = Math.abs(Math.round(x + z)) % 7;
      if (stripe === 0) return 0xd8be78;
      if (stripe === 1) return 0x8f432c;
      return (x + y) % 2 === 0 ? 0x3b6369 : 0x47737a;
    },
    linenIvory: paint('silk', 0xdcd3be, { variance: 0.05 }),
    ribbonRed: paint('silk', 0xa6342c, { variance: 0.06 }),
    inkSlate: paint('silk', 0x3a647c, { variance: 0.05 }),
    inkCompass: paint('silk', 0xb68a32, { variance: 0.05 }),
    parchment: paint('plaster', 0xdccca2, { plane: 'xy', variance: 0.06 }),
    parchmentEdge: paint('plaster', 0xbca678, { plane: 'xy', variance: 0.07 }),
    parchmentInk: paint('plaster', 0x4a3827, { plane: 'xy', variance: 0.06 }),
    parchmentPath: paint('plaster', 0x9c6e38, { plane: 'xy', variance: 0.06 }),

    // Pelt, fur, hide & leather packs
    leather: paint('fur', 0x694226, { variance: 0.08 }),
    leatherDark: paint('fur', 0x442a18, { variance: 0.08 }),
    leatherTan: paint('fur', 0x946238, { variance: 0.07 }),
    peltTawny: paint('fur', 0xb08250, { variance: 0.09 }),
    peltCenter: paint('fur', 0x8a5e34, { variance: 0.09 }),
    peltRim: paint('fur', 0xd2be96, { variance: 0.07 }),
    peltSpine: paint('fur', 0x5c3e24, { variance: 0.08 }),

    // Wicker, rope, herb bundles, moss, soil & ceramic glaze
    wicker: paint('thatch', 0xb58e4a, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.1 }),
    wickerDark: paint('thatch', 0x886732, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    rope: paint('thatch', 0xc2a46a, { plane: 'xy', courseH: 2, blockW: 3, variance: 0.08 }),
    ropeDark: paint('thatch', 0x967c4c, { plane: 'zy', courseH: 2, blockW: 3, variance: 0.08 }),
    soil: paint('plaster', 0x5e4730, { plane: 'xz', variance: 0.1 }),
    soilDark: paint('plaster', 0x433222, { plane: 'xz', variance: 0.09 }),
    soilWarm: paint('plaster', 0x70563a, { plane: 'xz', variance: 0.09 }),
    grass: (x, y, z) => {
      const h = hash2(x, z, 19);
      if (h > 0.68) return 0x628c41;
      if (h > 0.34) return 0x4c7432;
      return 0x3d6028;
    },
    moss: (x, y, z) => (hash2(x, z, 61) > 0.45 ? 0x4e7337 : 0x3b5929),
    herbSage: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x67835c : 0x506947,
    herbRosemary: (x, y, z) => ((x * 3 + y + z) & 1) === 0 ? 0x486e43 : 0x6c8856,
    herbGolden: (x, y, z) => ((x + y * 3 + z) & 1) === 0 ? 0xb59c4d : 0x8f7c3c,
    herbBloom: (x, y, z) => ((x + z) & 1) === 0 ? 0x9d749c : 0x7c587c,
    shroomRed: paint('glaze', 0xb83c2a, { variance: 0.07 }),
    shroomSpot: paint('glaze', 0xded3b8, { variance: 0.05 }),
    shroomStem: paint('glaze', 0xd2c3a4, { variance: 0.06 }),
    shroomAmber: paint('glaze', 0xc98c3a, { variance: 0.08 }),
    clayCeladon: paint('glaze', 0x729688, { variance: 0.07 }),
    clayOchre: paint('glaze', 0xa86f42, { variance: 0.07 }),
    clayCream: paint('glaze', 0xd4c6a6, { variance: 0.06 }),

    // Fletching feathers
    fletchRed: paint('feather', 0xb4382c, { variance: 0.06 }),
    fletchIvory: paint('feather', 0xdfd6c0, { variance: 0.05 }),
    fletchGreen: paint('feather', 0x3f844e, { variance: 0.06 }),

    // Emissive cores (RGB channels <= 0xf0)
    emberGlow: (x, y, z) => {
      const h = (x * 7 + y * 13 + z * 11) & 7;
      if (h === 0) return 0xf0e07c;
      if (h <= 2) return 0xf0962a;
      if (h <= 5) return 0xd84e1c;
      return 0xa62c14;
    },
    flameGlow: (x, y, z) => {
      const h = (x * 5 + y * 11 + z * 7) % 5;
      if (h === 0) return 0xf0e68c;
      if (h <= 2) return 0xf0b23c;
      return 0xe66a22;
    },
    lanternGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xf0c256 : 0xf0dc84,
    runeTealGlow: (x, y, z) => {
      const h = (x * 5 + y * 7 + z * 11) % 4;
      if (h === 0) return 0xaef0e8;
      if (h <= 2) return 0x4cd6d2;
      return 0x2ba4aa;
    },
  };
}

export function setSafe(g, x, y, z, colorOrFn, matKey) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.set(ix, iy, iz, evalCol(colorOrFn, ix, iy, iz), matKey);
  }
}

export function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (g.inBounds(ix, iy, iz)) {
    g.clear(ix, iy, iz);
  }
}

export function boxSafe(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalCol(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearBoxSafe(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  g.clearBox(ax, ay, az, bx, by, bz);
}

export function drawCap(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      if (Math.hypot(dx, dz) <= r + 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

export function drawCylinderY(g, cx, y0, y1, cz, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let y = Math.round(Math.min(y0, y1)); y <= Math.round(Math.max(y0, y1)); y += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dx, dz) <= r + 0.15) {
          setSafe(g, cx + dx, y, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

export function drawCylinderX(g, x0, x1, cy, cz, r, colFn, matKey) {
  const ir = Math.ceil(r + 0.4);
  for (let x = Math.round(Math.min(x0, x1)); x <= Math.round(Math.max(x0, x1)); x += 1) {
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) <= r + 0.15) {
          setSafe(g, x, cy + dy, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colFn, matKey) {
  const ix = Math.ceil(rx + 0.5);
  const iy = Math.ceil(ry + 0.5);
  const iz = Math.ceil(rz + 0.5);
  for (let dy = -iy; dy <= iy; dy += 1) {
    for (let dz = -iz; dz <= iz; dz += 1) {
      for (let dx = -ix; dx <= ix; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d <= 1.0) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colFn, matKey);
        }
      }
    }
  }
}

/**
 * Strictly 6-connected tapered beam with optional mid-span sag/bow.
 * Bridges every axis step so ropes, guy-cords, lashings, and chains stay connected.
 */
export function drawBeam6(g, p0, p1, r0, r1, colorFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.4));
  let prev = null;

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
        if (Math.abs(cur[0] - px) >= Math.abs(cur[1] - py) && Math.abs(cur[0] - px) >= Math.abs(cur[2] - pz)) {
          px += Math.sign(cur[0] - px);
        } else if (Math.abs(cur[1] - py) >= Math.abs(cur[2] - pz)) {
          py += Math.sign(cur[1] - py);
        } else {
          pz += Math.sign(cur[2] - pz);
        }
        if (r >= 0.72 && r < 1.25) {
          setSafe(g, px, py, pz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
          setSafe(g, px + 1, py, pz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
          setSafe(g, px, py, pz + 1, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
        } else {
          setSafe(g, px, py, pz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
        }
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
    } else if (r < 1.05) {
      // Crisp 2-vox cross-section cord that survives LOD1 2x2x2 pooling cleanly
      for (const ox of [0, 1]) {
        for (const oy of [0, 1]) {
          setSafe(g, cur[0] + ox, cur[1] + oy, cur[2], (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
          setSafe(g, cur[0] + ox, cur[1], cur[2] + (oy === 1 ? 1 : 0), (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
        }
      }
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (ax, ay, az) => evalCol(colorFn, ax, ay, az, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

/**
 * Grounded organic camp clearing pad (2 voxels thick at y = 0..1) so LOD0 & LOD1
 * always maintain `minY === 0` and rich earth/moss edge transitions.
 */
export function drawCampGroundPad(g, cx, cz, rx, rz, P, opts = {}) {
  const seed = opts.seed ?? 23;
  const grassEdge = opts.grassEdge ?? 0.72;
  const pebbleCount = opts.pebbleCount ?? 10;
  const ix = Math.ceil(rx + 2);
  const iz = Math.ceil(rz + 2);

  for (let dz = -iz; dz <= iz; dz += 1) {
    for (let dx = -ix; dx <= ix; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const wobble = 1.0 + 0.08 * Math.sin(ang * 3 + seed) + 0.05 * Math.cos(ang * 5 - seed * 0.7);
      const nd = Math.hypot(dx / (rx * wobble), dz / (rz * wobble));
      if (nd > 1.0) continue;

      const x = cx + dx;
      const z = cz + dz;
      const isEdge = nd >= grassEdge;
      const isGrass = isEdge && hash2(x, z, seed + 5) > 0.34;
      const isMoss = isEdge && !isGrass && hash2(x, z, seed + 13) > 0.45;
      const h = (nd < 0.85 || hash2(x, z, seed + 29) > 0.25) ? 1 : 0;

      for (let y = 0; y <= h; y += 1) {
        if (isGrass) {
          setSafe(g, x, y, z, P.grass, 'foliage');
        } else if (isMoss) {
          setSafe(g, x, y, z, P.moss, 'foliage');
        } else {
          const soilFn = nd < 0.35 ? P.soilDark : (hash2(x, z, seed + 41) > 0.55 ? P.soilWarm : P.soil);
          setSafe(g, x, y, z, soilFn, 'soil');
        }
      }
    }
  }

  for (let i = 0; i < pebbleCount; i += 1) {
    const ang = (i / pebbleCount) * Math.PI * 2 + hash2(i, seed, 9) * 0.4;
    const radScale = 0.62 + hash2(seed, i, 14) * 0.26;
    const px = Math.round(cx + Math.cos(ang) * rx * radScale);
    const pz = Math.round(cz + Math.sin(ang) * rz * radScale);
    boxSafe(g, px - 1, 1, pz - 1, px + 1, 2, pz + 1, i % 2 === 0 ? P.cobble : P.cobbleWarm, 'stone');
    setSafe(g, px, 2, pz, P.cobbleDark, 'stone');
  }
}

/**
 * Hanging brass camp lantern built from crisp brass hood, 4 corner struts,
 * base pan, and glowing warm amber core (`emissive_rune`). Thick enough to read
 * vividly at LOD0 and LOD1 without dropping materials.
 */
export function drawBrassCampLantern(g, cx, yTop, cz, P, opts = {}) {
  const chainLen = opts.chainLen ?? 3;
  const half = opts.half ?? 2;
  const bodyH = opts.bodyH ?? 5;

  // 6-connected chain/hook attached directly to supporting beam at yTop
  for (let dy = 0; dy <= chainLen; dy += 1) {
    setSafe(g, cx, yTop - dy, cz, P.brassDark, 'brass');
    setSafe(g, cx + (dy % 2), yTop - dy, cz, P.brass, 'brass');
  }
  const hoodTop = yTop - chainLen;
  boxSafe(g, cx - 1, hoodTop, cz - 1, cx + 1, hoodTop, cz + 1, P.brassBright, 'brass');
  boxSafe(g, cx - half, hoodTop - 1, cz - half, cx + half, hoodTop - 1, cz + half, P.brass, 'brass');
  boxSafe(g, cx - half - 1, hoodTop - 2, cz - half - 1, cx + half + 1, hoodTop - 2, cz + half + 1, P.brassDark, 'brass');

  const yRoof = hoodTop - 2;
  const yFloor = yRoof - bodyH;

  // Glowing warm amber lantern core (2x2x2+ so LOD1 preserves emissive_rune cleanly)
  for (let y = yFloor + 1; y < yRoof; y += 1) {
    boxSafe(g, cx - half + 1, y, cz - half + 1, cx + half - 1, y, cz + half - 1, P.lanternGlow, 'emissive_rune');
  }
  // Corner cage struts
  for (const sx of [-half, half]) {
    for (const sz of [-half, half]) {
      boxSafe(g, cx + sx, yFloor, cz + sz, cx + sx, yRoof, cz + sz, P.brass, 'brass');
    }
  }
  // Solid base saucer & finial nub
  boxSafe(g, cx - half - 1, yFloor, cz - half - 1, cx + half + 1, yFloor, cz + half + 1, P.brass, 'brass');
  boxSafe(g, cx - 1, yFloor - 1, cz - 1, cx + 1, yFloor - 1, cz + 1, P.brassDark, 'brass');
}

/**
 * Layered hearth embers & curling flame tongues (100% emissive_rune, grounded on logs/ash).
 */
export function drawFlameCluster(g, cx, yBase, cz, radius, height, P, seed = 11) {
  const ir = Math.ceil(radius + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > radius + 0.1) continue;
      setSafe(g, cx + dx, yBase, cz + dz, P.emberGlow, 'emissive_rune');
      const localH = Math.round(
        height * Math.max(0, 1.0 - d / (radius + 0.6)) * (0.68 + hash2(cx + dx, cz + dz, seed) * 0.45)
      );
      for (let y = 1; y <= localH; y += 1) {
        const swayX = Math.round(Math.sin(y * 0.6 + dx * 0.5 + seed) * 0.45);
        const swayZ = Math.round(Math.cos(y * 0.55 + dz * 0.5 + seed) * 0.45);
        const col = y <= 2 ? P.emberGlow : P.flameGlow;
        setSafe(g, cx + dx + swayX, yBase + y, cz + dz + swayZ, col, 'emissive_rune');
        if (y === 1) {
          setSafe(g, cx + dx, yBase + y, cz + dz, col, 'emissive_rune');
        }
      }
    }
  }
}

/**
 * Hanging dried herb bundle suspended on 6-connected twine.
 */
export function drawHerbBundle(g, cx, yTop, cz, len, P, opts = {}) {
  const herbFn = opts.herbFn ?? P.herbSage;
  const accentFn = opts.accentFn ?? P.herbRosemary;
  const cordLen = opts.cordLen ?? 3;
  const tieY = yTop - cordLen;

  for (let y = yTop; y >= tieY; y -= 1) {
    setSafe(g, cx, y, cz, P.rope, 'thatch');
    setSafe(g, cx + 1, y, cz, P.ropeDark, 'thatch');
  }
  boxSafe(g, cx - 1, tieY, cz - 1, cx + 2, tieY + 1, cz + 1, P.rope, 'thatch');
  for (let dy = 1; dy <= len; dy += 1) {
    const t = dy / len;
    const r = t < 0.25 ? 1.1 : (t < 0.78 ? 2.1 : 1.5);
    const y = tieY - dy;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx - 0.3, dz) <= r + 0.1) {
          const isAcc = ((dx + dy + dz) & 3) === 0;
          setSafe(g, cx + dx, y, cz + dz, isAcc ? accentFn : herbFn, 'foliage');
        }
      }
    }
  }
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

export function finishCamp(id, g, ctx = {}, extra = {}) {
  const beforeCount = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countOccupiedCells(g);
  const rawPruned = Math.max(
    0,
    typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? pruneRes?.removed ?? (beforeCount - afterCount))
  );
  const pruneStats = {
    before: beforeCount,
    after: afterCount,
    pruned: rawPruned,
  };
  const handle = finish(id, g, ctx, {
    ...extra,
    rawPruned,
    droppedVoxels: rawPruned,
    occupiedVoxels: afterCount,
    pruneStats,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = afterCount;
    handle.object3D.userData.pruneStats = pruneStats;
    if (extra.fluidContainers) {
      handle.object3D.userData.fluidContainers = extra.fluidContainers;
    }
    if (extra.forbidStaticWater !== undefined) {
      handle.object3D.userData.forbidStaticWater = extra.forbidStaticWater;
    }
  }
  return handle;
}

// ============================================================================
// 1. cmp_adventurer_iron_cookpot_tripod (~1.92m x 1.98m x 1.92m, vs = 0.03m)
//    Lashed timber-tripod camp hearth with stone fire-ring, glowing split-log
//    ember bed, suspended hollow DRY blackened cast-iron cooking cauldron,
//    wooden ladle resting on rim & woven herb/mushroom basket.
// ============================================================================
export const COOKPOT_FLUID_CONTAINERS = Object.freeze([
  Object.freeze({
    id: 'cast_iron_cookpot_shell',
    kind: 'suspended_cauldron',
    closedShell: true,
    dry: true,
    dryShell: true,
    forbidStaticWater: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 28.5,
    rimY: +(31 * CAMP_VS).toFixed(4),
    material: 'forged_metal',
  }),
]);

export function buildAdventurerIronCookpotTripod(ctx = {}) {
  const id = 'cmp_adventurer_iron_cookpot_tripod';
  const mats = [
    'soil', 'foliage', 'stone', 'ashlar', 'timber', 'endgrain',
    'thatch', 'iron', 'forged_metal', 'brass', 'glaze', 'emissive_rune',
  ];
  const g = makeCampGrid(66, 68, 66, CAMP_VS, mats);
  const P = makeCampPalettes();
  const cx = 32;
  const cz = 32;

  // 1. Grounded irregular earth & mossy grass pad (span ~64x64 vox = 1.92x1.92m)
  drawCampGroundPad(g, cx, cz, 31.2, 31.2, P, { seed: 17, grassEdge: 0.72, pebbleCount: 12 });

  // 2. Hearth ash floor & beveled 12-stone fire ring seated flat at y = 0..5
  drawCylinderY(g, cx, 0, 2, cz, 12.2, P.ashBed, 'ashlar');
  const ringCount = 12;
  for (let i = 0; i < ringCount; i += 1) {
    const ang = (i / ringCount) * Math.PI * 2 + 0.14;
    const rx = cx + Math.cos(ang) * 14.5;
    const rz = cz + Math.sin(ang) * 14.5;
    const stoneH = 4 + (i % 3 === 0 ? 1 : 0);
    const sr = 3.2 + (i % 2) * 0.45;
    drawEllipsoid(g, rx, 2.2, rz, sr, stoneH * 0.68, sr * 0.92, i % 3 === 1 ? P.cobbleWarm : P.cobble, 'stone');
    // Grounding base ring firmly into y = 0..1
    drawCylinderY(g, Math.round(rx), 0, 1, Math.round(rz), sr * 0.85, P.cobbleDark, 'stone');
    if (i % 4 === 0) {
      setSafe(g, Math.round(rx + Math.cos(ang) * 2), 4, Math.round(rz + Math.sin(ang) * 2), P.moss, 'foliage');
      setSafe(g, Math.round(rx + Math.cos(ang) * 2) + 1, 4, Math.round(rz + Math.sin(ang) * 2), P.moss, 'foliage');
    }
  }
  // Scorched inner hearth ring lining
  for (let i = 0; i < 24; i += 1) {
    const ang = (i / 24) * Math.PI * 2;
    drawCylinderY(g, Math.round(cx + Math.cos(ang) * 11.4), 1, 3, Math.round(cz + Math.sin(ang) * 11.4), 1.3, P.sootStone, 'ashlar');
  }

  // 3. Criss-crossed split charred logs & glowing ember/flame bed
  const logPairs = [
    [[cx - 9, 3, cz - 7], [cx + 9, 5, cz + 7]],
    [[cx + 9, 3, cz - 7], [cx - 9, 5, cz + 7]],
    [[cx - 10, 3, cz + 1], [cx + 10, 4, cz - 1]],
    [[cx, 3, cz - 10], [cx, 4, cz + 10]],
  ];
  for (let i = 0; i < logPairs.length; i += 1) {
    const [a, b] = logPairs[i];
    drawBeam6(g, a, b, 1.85, 1.7, P.charLog, 'timber');
    drawEllipsoid(g, a[0], a[1], a[2], 1.7, 1.7, 1.7, P.endgrainChar, 'endgrain');
    drawEllipsoid(g, b[0], b[1], b[2], 1.7, 1.7, 1.7, P.endgrainChar, 'endgrain');
  }
  // Glowing ember bed nestled between logs & rising flame tongues kissing pot bottom
  drawCylinderY(g, cx, 2, 4, cz, 7.6, P.emberGlow, 'emissive_rune');
  drawFlameCluster(g, cx, 4, cz, 6.2, 11.5, P, 31);
  drawFlameCluster(g, cx - 3, 4, cz + 2, 3.0, 8.5, P, 47);
  drawFlameCluster(g, cx + 3, 4, cz - 2, 3.0, 8.0, P, 59);

  // 4. Sturdy lashed timber tripod poles converging at apex y = 58 (~1.74m), finials to y = 65 (~1.95m)
  const apexY = 58;
  const footRadius = 25.5;
  const poleAngles = [Math.PI * 0.5 + 0.08, Math.PI * 1.16 + 0.08, Math.PI * 1.83 + 0.08];
  const footPts = poleAngles.map((ang) => [
    Math.round(cx + Math.cos(ang) * footRadius),
    1,
    Math.round(cz + Math.sin(ang) * footRadius),
  ]);
  for (let i = 0; i < 3; i += 1) {
    const fp = footPts[i];
    const ang = poleAngles[i];
    // Stone anchor footing collar at each pole base (y = 0..2)
    drawCylinderY(g, fp[0], 0, 2, fp[2], 3.1, P.cobbleDark, 'stone');
    // Extended top horn crossing slightly past the lashing knot
    const topP = [
      Math.round(cx - Math.cos(ang) * 4.2),
      apexY + 7,
      Math.round(cz - Math.sin(ang) * 4.2),
    ];
    drawBeam6(g, [fp[0], 1, fp[2]], topP, 1.9, 1.45, i === 0 ? P.pinePole : P.pineBark, 'timber');
    // Exposed peeled pine endgrain cut cap on top horn
    drawEllipsoid(g, topP[0], topP[1], topP[2], 1.5, 1.4, 1.5, P.endgrain, 'endgrain');
  }
  // Thick braided hemp rope lashing collar wrapping the tripod apex
  for (let y = apexY - 2; y <= apexY + 2; y += 1) {
    const r = y === apexY ? 4.3 : 3.9;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && d >= 1.4) {
          setSafe(g, cx + dx, y, cz + dz, y % 2 === 0 ? P.rope : P.ropeDark, 'thatch');
        }
      }
    }
  }
  // Crossed diagonal lash-cord loops
  drawBeam6(g, [cx - 4, apexY - 2, cz - 3], [cx + 4, apexY + 2, cz + 3], 0.9, 0.9, P.rope, 'thatch');
  drawBeam6(g, [cx + 4, apexY - 2, cz - 3], [cx - 4, apexY + 2, cz + 3], 0.9, 0.9, P.rope, 'thatch');

  // 5. Brass suspension shackle ring & 6-connected wrought-iron chain down to bail handle
  boxSafe(g, cx - 2, apexY - 4, cz - 2, cx + 2, apexY - 2, cz + 2, P.brass, 'brass');
  const chainTopY = apexY - 4;
  const bailApexY = 39;
  for (let y = chainTopY; y >= bailApexY; y -= 1) {
    const odd = (y & 1) === 0;
    setSafe(g, cx, y, cz, P.iron, 'iron');
    setSafe(g, cx + (odd ? 1 : 0), y, cz + (odd ? 0 : 1), P.ironDark, 'iron');
    if (y % 4 === 0) {
      setSafe(g, cx + (odd ? -1 : 0), y, cz + (odd ? 0 : -1), P.iron, 'iron');
    }
  }
  // Forged S-hook brass clasp at mid-chain
  boxSafe(g, cx - 1, 46, cz - 1, cx + 1, 48, cz + 1, P.brassBright, 'brass');

  // 6. Suspended HOLLOW & DRY blackened cast-iron cooking cauldron (y = 17..31)
  // Zero static liquid voxels inside! Clear interior bowl carefully after sculpting outer shell.
  const potCY = 24.5;
  const outerRx = 9.2;
  const outerRy = 7.4;
  const wallT = 2.0;

  // Outer forged-iron belly + slightly flattened base
  for (let y = 17; y <= 30; y += 1) {
    const dy = (y - potCY) / outerRy;
    if (Math.abs(dy) > 1.05) continue;
    const r = outerRx * Math.sqrt(Math.max(0.18, 1.0 - dy * dy * 0.88));
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15) {
          const isRimBand = y === 29;
          setSafe(
            g,
            cx + dx,
            y,
            cz + dz,
            isRimBand ? P.castIronRim : P.castIron,
            'forged_metal'
          );
        }
      }
    }
  }
  // Flared rolled cast-iron rim at y = 30..31 (rimY = 31 * 0.03 = 0.93m)
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 10.6 && d >= 7.0) {
        setSafe(g, cx + dx, 30, cz + dz, P.castIronRim, 'forged_metal');
        setSafe(g, cx + dx, 31, cz + dz, d >= 8.0 ? P.steelEdge : P.castIronRim, d >= 8.0 ? 'iron' : 'forged_metal');
      }
    }
  }
  // Carve hollow dry interior cavity completely empty!
  for (let y = 20; y <= 33; y += 1) {
    const dy = Math.min(0, (y - potCY) / outerRy);
    const innerR = Math.max(3.5, outerRx * Math.sqrt(Math.max(0.22, 1.0 - dy * dy * 0.88)) - wallT);
    const ir = Math.ceil(innerR + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dz) <= innerR) {
          clearSafe(g, cx + dx, y, cz + dz);
        }
      }
    }
  }
  // Re-ensure solid bottom shell inside at y = 18..19 so bowl is watertight dry shell
  drawCylinderY(g, cx, 18, 19, cz, 6.2, P.castIron, 'forged_metal');

  // Brass lug rivets & twin forged iron bail ears
  for (const sx of [-1, 1]) {
    boxSafe(g, cx + sx * 9, 28, cz - 1, cx + sx * 11, 32, cz + 1, P.iron, 'iron');
    setSafe(g, cx + sx * 10, 29, cz - 2, P.brassBright, 'brass');
    setSafe(g, cx + sx * 10, 29, cz + 2, P.brassBright, 'brass');
    // Arched bail handle from lug ear up to chain clasp at (cx, bailApexY, cz)
    drawBeam6(g, [cx + sx * 10, 32, cz], [cx, bailApexY, cz], 0.9, 0.9, P.ironDark, 'iron', {
      bendX: sx * 3.0,
      bendY: 3.4,
    });
  }
  // Raised decorative cast-iron belt studs around belly
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2;
    setSafe(g, Math.round(cx + Math.cos(ang) * 9.5), 25, Math.round(cz + Math.sin(ang) * 9.5), P.iron, 'iron');
  }

  // 7. Carved wooden ladle resting diagonally on cauldron rim dipping into dry hollow bowl
  // Sculpt scoop cup first (seated gently against cauldron floor), carve upper cavity,
  // then draw the 6-connected handle directly out of the cup rim wall & across cauldron rim.
  drawEllipsoid(g, cx + 2, 20.5, cz - 1, 2.6, 1.6, 2.4, P.oakXY, 'timber');
  clearBoxSafe(g, cx + 1, 21, cz - 2, cx + 2, 23, cz - 1);
  // Ensure scoop lip wall seats continuously into handle start & rests onto dry pot floor y = 19
  boxSafe(g, cx + 3, 19, cz - 1, cx + 4, 22, cz + 1, P.oakXY, 'timber');
  drawBeam6(g, [cx + 3, 21, cz], [cx + 15, 36, cz + 9], 0.85, 0.72, P.oakLight, 'timber');
  // Small brass handle ferrule & hanging hole ring at ladle end
  boxSafe(g, cx + 14, 35, cz + 8, cx + 16, 37, cz + 10, P.brass, 'brass');

  // 8. Woven wicker herb & mushroom basket seated at front-right (y = 0..10)
  const bx = cx + 20;
  const bz = cz + 15;
  drawCylinderY(g, bx, 0, 1, bz, 6.2, P.wickerDark, 'thatch');
  for (let y = 2; y <= 10; y += 1) {
    const r = 5.4 + (y - 2) * 0.22;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.12 && (y === 2 || d >= r - 1.35)) {
          setSafe(g, bx + dx, y, bz + dz, (y & 1) === 0 ? P.wicker : P.wickerDark, 'thatch');
        }
      }
    }
  }
  // Arched wicker basket handle
  drawBeam6(g, [bx - 7, 10, bz], [bx + 7, 10, bz], 0.85, 0.85, P.wicker, 'thatch', { bendY: 9.0 });
  // Basket contents: lush herb sprigs + plump spotted mushrooms (`glaze`)
  drawEllipsoid(g, bx, 8, bz, 4.8, 2.2, 4.8, P.herbSage, 'foliage');
  drawEllipsoid(g, bx - 2.5, 10.5, bz - 1.5, 2.4, 2.5, 2.4, P.herbRosemary, 'foliage');
  drawEllipsoid(g, bx + 2.2, 11, bz + 1.8, 2.1, 2.3, 2.0, P.herbGolden, 'foliage');
  // Red-capped spotted mushroom
  drawCylinderY(g, bx + 2, 8, 11, bz - 2, 1.0, P.shroomStem, 'glaze');
  drawEllipsoid(g, bx + 2, 12.2, bz - 2, 2.8, 1.7, 2.8, P.shroomRed, 'glaze');
  setSafe(g, bx + 1, 13, bz - 3, P.shroomSpot, 'glaze');
  setSafe(g, bx + 3, 13, bz - 1, P.shroomSpot, 'glaze');
  setSafe(g, bx + 2, 14, bz - 2, P.shroomSpot, 'glaze');
  // Smaller amber chanterelle mushroom
  drawCylinderY(g, bx - 2, 8, 10, bz + 2, 0.8, P.shroomStem, 'glaze');
  drawEllipsoid(g, bx - 2, 11.4, bz + 2, 2.1, 1.3, 2.1, P.shroomAmber, 'glaze');

  // 9. Compact brass camp spice-kettle & flat prep stone at front-left
  const kx = cx - 18;
  const kz = cz + 17;
  drawCylinderY(g, kx, 0, 2, kz, 4.6, P.cobbleWarm, 'stone');
  drawCylinderY(g, kx, 3, 7, kz, 2.8, P.brass, 'brass');
  drawCylinderY(g, kx, 8, 8, kz, 2.0, P.brassBright, 'brass');
  boxSafe(g, kx, 9, kz, kx, 10, kz, P.brassDark, 'brass');
  drawBeam6(g, [kx + 3, 4, kz], [kx + 5, 8, kz], 0.65, 0.55, P.brassBright, 'brass', { bendY: 0.6 });
  drawBeam6(g, [kx - 3, 5, kz], [kx - 4, 8, kz], 0.55, 0.55, P.brassDark, 'brass', { bendX: -0.9 });

  // 10. Split firewood pile stacked at rear-left (crisp endgrain growth rings!)
  const fx = cx - 19;
  const fz = cz - 14;
  drawCylinderY(g, fx, 0, 1, fz, 6.2, P.soilDark, 'soil');
  const pile = [
    [fx - 3, 2, fz - 1], [fx + 2, 2, fz + 1],
    [fx - 1, 5, fz],
  ];
  for (const [lx, ly, lz] of pile) {
    drawCylinderX(g, lx - 4, lx + 4, ly, lz, 2.0, P.pineBark, 'timber');
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        setSafe(g, lx - 4, ly + dy, lz + dz, P.endgrain, 'endgrain');
        setSafe(g, lx + 4, ly + dy, lz + dz, P.endgrain, 'endgrain');
      }
    }
  }
  // Twine strap around firewood bundle
  boxSafe(g, fx - 1, 1, fz - 3, fx, 7, fz + 3, P.rope, 'thatch');

  return finishCamp(id, g, ctx, {
    forbidStaticWater: true,
    fluidContainers: COOKPOT_FLUID_CONTAINERS,
  });
}

// ============================================================================
// 2. cmp_wayfarer_canvas_tent_and_bedroll (~2.52m x 1.86m x 2.16m, vs = 0.03m)
//    A-frame patched olive-and-ochre canvas expedition tent with lashed pine
//    ridgepole, rolled plaid wool bedroll & pillow inside open front flap,
//    hanging brass camp-lantern, buckled leather pack & 6-connected guy-cords.
// ============================================================================
export function buildWayfarerCanvasTentAndBedroll(ctx = {}) {
  const id = 'cmp_wayfarer_canvas_tent_and_bedroll';
  const mats = [
    'soil', 'foliage', 'stone', 'timber', 'endgrain', 'thatch',
    'fabric', 'silk', 'fur', 'iron', 'brass', 'emissive_rune',
  ];
  const g = makeCampGrid(90, 66, 76, CAMP_VS, mats);
  const P = makeCampPalettes();
  const cx = 44;
  const cz = 37;

  // 1. Grounded turf & packed-earth clearing pad (~2.52m x 2.16m footprint)
  drawCampGroundPad(g, cx, cz, 41.5, 35.5, P, { seed: 41, grassEdge: 0.72, pebbleCount: 10 });

  // Tent interior dimensions
  const tentZ0 = cz - 22;
  const tentZ1 = cz + 18;
  const ridgeY = 53;
  const eaveHalfW = 24;
  const eaveY = 4;

  // Slatted timber & woven mat interior tent groundsheet (seated y = 0..2)
  boxSafe(g, cx - eaveHalfW + 2, 0, tentZ0 + 1, cx + eaveHalfW - 2, 1, tentZ1 - 1, P.oakDark, 'timber');
  boxSafe(g, cx - eaveHalfW + 4, 2, tentZ0 + 2, cx + eaveHalfW - 4, 2, tentZ1 - 2, P.canvasOchre, 'fabric');

  // 2. Patched olive-and-ochre canvas A-frame sloping walls (2 vox thick, hollow interior!)
  const slopeSpanY = ridgeY - eaveY;
  for (let z = tentZ0; z <= tentZ1; z += 1) {
    const isMudBorder = (z === tentZ0 || z === tentZ1);
    for (let y = eaveY; y <= ridgeY; y += 1) {
      const t = (ridgeY - y) / slopeSpanY;
      const hw = Math.round(lerp(1.5, eaveHalfW, t));
      const isPatchRust = (y >= 16 && y <= 27 && z >= cz - 14 && z <= cz - 4);
      const isPatchOchre = (y >= 26 && y <= 39 && z >= cz + 2 && z <= cz + 11);
      const isPatchSage = (y >= 10 && y <= 19 && z >= cz + 4 && z <= cz + 13);

      for (const sx of [-1, 1]) {
        let col = P.canvasOlive;
        if (y <= 7 || isMudBorder) col = P.canvasOliveShade;
        else if (sx < 0 && isPatchRust) col = P.canvasPatchRust;
        else if (sx > 0 && isPatchOchre) col = P.canvasOchre;
        else if (sx < 0 && isPatchSage) col = P.canvasPatchSage;
        else if (z === tentZ0 + 2 || z === tentZ1 - 2) col = P.canvasOchre;

        const wx = cx + sx * hw;
        setSafe(g, wx, y, z, col, 'fabric');
        setSafe(g, wx - sx, y, z, col, 'fabric');
        setSafe(g, wx - sx * 2, y, z, col, 'fabric');
        // Stitched seam accent only on patch perimeter corners
        if (sx < 0 && isPatchRust && ((y === 16 || y === 27) && (z % 2 === 0))) {
          setSafe(g, wx, y, z, P.rope, 'thatch');
        }
        if (sx > 0 && isPatchOchre && ((y === 26 || y === 39) && (z % 2 === 0))) {
          setSafe(g, wx, y, z, P.rope, 'thatch');
        }
        // Brass grommet loops at eaves for guy-cord anchors
        if (y === eaveY + 1 && (z === tentZ0 + 3 || z === cz - 2 || z === tentZ1 - 3)) {
          boxSafe(g, wx, y - 1, z - 1, wx + sx, y + 1, z + 1, P.brass, 'brass');
        }
      }
    }
    // Canvas ridge cap overlapping pine pole smoothly
    boxSafe(g, cx - 2, ridgeY, z, cx + 2, ridgeY + 1, z, z % 9 === 0 ? P.canvasOchre : P.canvasOliveShade, 'fabric');
    // Ground-anchored mud-skirt canvas flaps along both eaves
    for (const sx of [-1, 1]) {
      boxSafe(g, cx + sx * eaveHalfW, 0, z, cx + sx * (eaveHalfW + 2), eaveY, z, P.canvasOliveShade, 'fabric');
    }
  }

  // Solid closed rear gable triangle (z = tentZ0) with stitched vent patch
  for (let y = eaveY; y <= ridgeY; y += 1) {
    const t = (ridgeY - y) / slopeSpanY;
    const hw = Math.round(lerp(1.5, eaveHalfW - 1, t));
    const col = (y >= 34 && y <= 40) ? P.canvasOchre : P.canvasOlive;
    boxSafe(g, cx - hw, y, tentZ0, cx + hw, y, tentZ0 + 1, col, 'fabric');
  }
  boxSafe(g, cx - eaveHalfW + 1, 0, tentZ0, cx + eaveHalfW - 1, eaveY, tentZ0 + 1, P.canvasOliveShade, 'fabric');

  // Open tied-back front flaps (z = tentZ1) framing cozy interior bedroll & pack!
  for (let y = eaveY; y <= ridgeY; y += 1) {
    const t = (ridgeY - y) / slopeSpanY;
    const hw = Math.round(lerp(1.5, eaveHalfW, t));
    const openHalf = y <= 34 ? Math.round(lerp(13.5, 4.0, (y - eaveY) / 30)) : 1;
    for (const sx of [-1, 1]) {
      if (hw > openHalf) {
        const xA = cx + sx * openHalf;
        const xB = cx + sx * hw;
        const isTrim = Math.abs(openHalf) >= 1;
        boxSafe(g, xA, y, tentZ1, xB, y, tentZ1 + 1, P.canvasOlive, 'fabric');
        // Ochre canvas border trim along parted doorway edges
        setSafe(g, xA, y, tentZ1 + 1, P.canvasOchre, 'fabric');
        setSafe(g, xA + sx, y, tentZ1 + 1, P.canvasOchre, 'fabric');
        if (isTrim && y === 17) {
          // Braided rope tieback cords cinching both front flaps outward
          boxSafe(g, xA, y - 1, tentZ1, xB, y + 1, tentZ1 + 2, P.rope, 'thatch');
          setSafe(g, xB, y, tentZ1 + 2, P.brassBright, 'brass');
        }
      }
    }
  }

  // 3. Projecting pine ridgepole & crossed A-frame shear-poles (front & rear)
  const ridgeZ0 = tentZ0 - 6;
  const ridgeZ1 = tentZ1 + 13;
  drawBeam6(g, [cx, ridgeY + 2, ridgeZ0], [cx, ridgeY + 2, ridgeZ1], 1.7, 1.55, P.pinePole, 'timber');
  drawEllipsoid(g, cx, ridgeY + 2, ridgeZ0, 1.6, 1.6, 1.4, P.endgrain, 'endgrain');
  drawEllipsoid(g, cx, ridgeY + 2, ridgeZ1, 1.55, 1.55, 1.4, P.endgrain, 'endgrain');

  for (const [zPos, flareOut] of [[tentZ0 - 2, -2], [tentZ1 + 2, 2]]) {
    for (const sx of [-1, 1]) {
      drawBeam6(
        g,
        [cx + sx * 22, 1, zPos],
        [cx - sx * 4.5, ridgeY + 7, zPos + flareOut * 0.4],
        1.75,
        1.35,
        P.pineBark,
        'timber'
      );
      drawEllipsoid(g, cx - sx * 4.5, ridgeY + 7, zPos + flareOut * 0.4, 1.35, 1.35, 1.35, P.endgrain, 'endgrain');
      // Stone collar anchoring shear pole at y = 0..1
      drawCylinderY(g, cx + sx * 22, 0, 1, zPos, 2.5, P.cobbleDark, 'stone');
    }
    // Braided lashing wraps at crossed A-frame apex
    boxSafe(g, cx - 3, ridgeY + 1, zPos - 2, cx + 3, ridgeY + 5, zPos + 2, P.rope, 'thatch');
    boxSafe(g, cx - 2, ridgeY + 2, zPos - 2, cx + 2, ridgeY + 4, zPos + 2, P.ropeDark, 'thatch');
  }

  // 4. Hanging brass camp-lantern suspended off front ridgepole overhang
  drawBrassCampLantern(g, cx, ridgeY + 1, tentZ1 + 11, P, { chainLen: 5, half: 2, bodyH: 5 });

  // 5. Rolled plaid wool bedroll & plump ivory linen pillow inside open front flap
  const brX = cx - 6;
  // Unrolled plaid sleeping mat protruding gently inside doorway threshold
  boxSafe(g, brX - 7, 3, tentZ0 + 6, brX + 7, 5, tentZ1 - 2, P.plaidBedroll, 'fabric');
  // Thick rolled sleeping bolster cylinder near rear of bedroll + leather buckle straps
  drawCylinderX(g, brX - 7, brX + 7, 7, tentZ0 + 9, 4.2, P.plaidBedroll, 'fabric');
  for (const sx of [-4, 4]) {
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d <= 4.7 && d >= 3.6) {
          setSafe(g, brX + sx, 7 + dy, tentZ0 + 9 + dz, P.leatherDark, 'fur');
        }
      }
    }
    boxSafe(g, brX + sx - 1, 10, tentZ0 + 13, brX + sx + 1, 12, tentZ0 + 14, P.brassBright, 'brass');
  }
  // Plump ivory linen pillow positioned visibly inside doorway opening
  drawEllipsoid(g, brX, 6.8, cz + 6, 5.8, 2.5, 4.0, P.linenIvory, 'silk');
  // Folded crimson accent ribbon edge on pillow
  boxSafe(g, brX - 4, 6, cz + 9, brX + 4, 7, cz + 10, P.ribbonRed, 'silk');

  // 6. Buckled russet leather adventurer pack resting right of doorway (partially inside/outside!)
  const px = cx + 10;
  const pz = tentZ1 + 2;
  // Solid flat bottom base seated on floor/pad
  boxSafe(g, px - 5, 1, pz - 4, px + 5, 12, pz + 4, P.leather, 'fur');
  boxSafe(g, px - 4, 12, pz - 3, px + 4, 14, pz + 3, P.leatherTan, 'fur');
  // Side leather pouches
  boxSafe(g, px - 7, 2, pz - 2, px - 5, 9, pz + 2, P.leatherDark, 'fur');
  boxSafe(g, px + 5, 2, pz - 2, px + 7, 9, pz + 2, P.leatherDark, 'fur');
  // Overhanging top flap + twin leather straps + bright brass buckles
  boxSafe(g, px - 5, 10, pz + 4, px + 5, 13, pz + 5, P.leatherTan, 'fur');
  for (const sx of [-3, 3]) {
    boxSafe(g, px + sx, 4, pz + 5, px + sx, 13, pz + 5, P.leatherDark, 'fur');
    boxSafe(g, px + sx - 1, 7, pz + 5, px + sx + 1, 9, pz + 6, P.brassBright, 'brass');
  }
  // Rolled bed blanket lashed atop pack
  drawCylinderX(g, px - 5, px + 5, 15.5, pz - 1, 2.2, P.canvasOchre, 'fabric');
  // Clipped camp iron mug hanging on right pouch
  boxSafe(g, px + 7, 5, pz + 1, px + 9, 8, pz + 3, P.iron, 'iron');
  setSafe(g, px + 9, 6, pz + 2, P.ironDark, 'iron');

  // 7. Six timber stakes & 6-connected 2-vox braided guy-cords anchored to eave grommets
  const stakeZs = [tentZ0 + 3, cz - 2, tentZ1 - 3];
  for (const sz of stakeZs) {
    for (const sx of [-1, 1]) {
      const eaveX = cx + sx * (eaveHalfW + 1);
      const stakeBaseX = cx + sx * 39;
      const stakeTopX = cx + sx * 41;
      // Timber tent stake driven angled outward into soil (y = 0..8)
      drawBeam6(g, [stakeBaseX, 1, sz], [stakeTopX, 8, sz], 1.2, 1.0, P.oakXY, 'timber');
      drawCylinderY(g, stakeBaseX, 0, 1, sz, 2.0, P.cobbleDark, 'stone');
      // Notched rope tie ring on stake head
      boxSafe(g, stakeTopX - 1, 6, sz - 1, stakeTopX + 1, 7, sz + 1, P.rope, 'thatch');
      // 2-vox thick 6-connected guy-cord from grommet to stake notch
      drawBeam6(g, [eaveX, eaveY + 1, sz], [stakeTopX, 7, sz], 0.85, 0.85, P.rope, 'thatch');
    }
  }
  // Clear of the hanging front brass lantern: two angled front storm guy-lines
  // running from upper A-frame shoulders down to front timber anchor stakes
  for (const sx of [-1, 1]) {
    const fStakeX = cx + sx * 29;
    const fStakeZ = tentZ1 + 11;
    drawBeam6(g, [fStakeX, 1, fStakeZ], [fStakeX + sx * 2, 7, fStakeZ + 1], 1.15, 0.95, P.oakXY, 'timber');
    drawCylinderY(g, fStakeX, 0, 1, fStakeZ, 2.0, P.cobbleDark, 'stone');
    boxSafe(g, fStakeX + sx * 2 - 1, 5, fStakeZ, fStakeX + sx * 2 + 1, 6, fStakeZ + 2, P.rope, 'thatch');
    drawBeam6(g, [cx + sx * 16, 17, tentZ1 + 2], [fStakeX + sx * 2, 6, fStakeZ + 1], 0.78, 0.78, P.rope, 'thatch');
  }

  // Compact coiled spare rope & small campfire wood log resting at left-front side
  const rx = cx - 29;
  const rz = tentZ1 + 4;
  drawCylinderY(g, rx, 0, 2, rz, 3.6, P.rope, 'thatch');
  clearBoxSafe(g, rx - 1, 1, rz - 1, rx + 1, 3, rz + 1);
  // Small iron tent mallet tucked beside spare rope coil
  drawBeam6(g, [rx - 4, 2, rz + 5], [rx + 4, 2, rz + 3], 0.85, 0.85, P.oakLight, 'timber');
  boxSafe(g, rx + 3, 1, rz + 1, rx + 6, 4, rz + 5, P.ironDark, 'iron');

  return finishCamp(id, g, ctx, { forbidStaticWater: true });
}

// ============================================================================
// 3. cmp_hunter_pelt_drying_and_supply_rack (~2.28m x 2.10m x 1.32m, vs = 0.03m)
//    Ranger lashed-birch timber rack with stretched tawny cured-leather pelt
//    lashed by 2-vox cords, hanging dried herb bundles, wooden chopping stump
//    with iron hatchet & wicker quiver basket.
// ============================================================================
export function buildHunterPeltDryingAndSupplyRack(ctx = {}) {
  const id = 'cmp_hunter_pelt_drying_and_supply_rack';
  const mats = [
    'soil', 'foliage', 'stone', 'timber', 'endgrain', 'thatch',
    'fur', 'fabric', 'iron', 'forged_metal', 'brass', 'feather',
  ];
  const g = makeCampGrid(80, 74, 48, CAMP_VS, mats);
  const P = makeCampPalettes();
  const cx = 38;
  const cz = 23;

  // 1. Grounded trampled forest clearing apron (~2.28m x 1.32m)
  drawCampGroundPad(g, cx, cz, 37.5, 21.5, P, { seed: 67, grassEdge: 0.72, pebbleCount: 9 });

  // Rack coordinates (shifted slightly left so stump & hatchet anchor right corner!)
  const rxL = cx - 26;
  const rxR = cx + 10;
  const rackTopY = 60;
  const legSpreadZ = 14;

  // 2. Twin lashed silver-birch A-frame uprights & ridge crossbar
  for (const ax of [rxL, rxR]) {
    for (const sz of [-1, 1]) {
      const fz = cz + sz * legSpreadZ;
      drawCylinderY(g, ax, 0, 2, fz, 2.8, P.cobbleDark, 'stone');
      drawBeam6(g, [ax, 1, fz], [ax, rackTopY + 8, cz - sz * 2.5], 1.75, 1.45, P.birchXY, 'timber');
      drawEllipsoid(g, ax, rackTopY + 8, cz - sz * 2.5, 1.45, 1.4, 1.45, P.endgrain, 'endgrain');
    }
    // Mid-height A-frame tie brace
    drawBeam6(g, [ax, 20, cz - 10], [ax, 20, cz + 10], 1.3, 1.3, P.birchZY, 'timber');
    // Braided lashing wraps at apex & side crossbar joints
    boxSafe(g, ax - 2, rackTopY - 2, cz - 3, ax + 2, rackTopY + 3, cz + 3, P.rope, 'thatch');
    boxSafe(g, ax - 2, 18, cz - 11, ax + 2, 22, cz - 8, P.rope, 'thatch');
    boxSafe(g, ax - 2, 18, cz + 8, ax + 2, 22, cz + 11, P.rope, 'thatch');
  }

  // Horizontal birch ridgepole extending past both A-frames for herb bundles
  drawCylinderX(g, rxL - 9, rxR + 14, rackTopY, cz, 1.75, P.birchXY, 'timber');
  for (const ex of [rxL - 9, rxR + 14]) {
    drawEllipsoid(g, ex, rackTopY, cz, 1.4, 1.75, 1.75, P.endgrain, 'endgrain');
  }
  // Lower horizontal stretcher rail (y = 14) holding stretched pelt bottom & draped cloak
  drawCylinderX(g, rxL - 2, rxR + 2, 14, cz, 1.5, P.birchXY, 'timber');
  // Inner vertical birch frame uprights anchoring left & right pelt lash cords
  drawCylinderY(g, rxL + 3, 14, rackTopY, cz, 1.4, P.birchZY, 'timber');
  drawCylinderY(g, rxR - 3, 14, rackTopY, cz, 1.4, P.birchZY, 'timber');

  // 3. Stretched tawny cured-leather pelt suspended cleanly inside birch frame!
  const peltCX = Math.round((rxL + rxR) * 0.5);
  const peltCY = 37;
  const peltW = 12.6;
  const peltH = 17.0;
  for (let y = peltCY - 17; y <= peltCY + 17; y += 1) {
    const ny = (y - peltCY) / peltH;
    // Broad organic elk/deer hide silhouette with natural shoulders & splayed haunches
    let hw = peltW * (0.86 + 0.16 * Math.cos(ny * Math.PI * 1.9) - 0.10 * ny * ny);
    if (ny > 0.74) hw = lerp(hw, 5.2, (ny - 0.74) / 0.28);
    if (ny < -0.76) hw = lerp(hw, 4.6, (-0.76 - ny) / 0.26);
    const ihw = Math.round(hw);
    for (let dx = -ihw; dx <= ihw; dx += 1) {
      const x = peltCX + dx;
      const adx = Math.abs(dx);
      const isEdge = adx >= ihw - 1 || Math.abs(y - peltCY) >= 16;
      const isSpine = adx <= 1 && Math.abs(ny) < 0.85;
      const col = isEdge ? P.peltRim : (isSpine ? P.peltSpine : (adx < 4 ? P.peltCenter : P.peltTawny));
      // Slight wavy drape along Z so pelt reads soft & natural from side view
      const zOff = Math.round(Math.sin(ny * 2.5) * 0.6);
      setSafe(g, x, y, cz + zOff, col, 'fur');
      setSafe(g, x, y, cz + zOff + 1, isEdge ? P.peltRim : P.peltTawny, 'fur');
      // Brass grommet ring eyelets at key lash anchor points
      if ((Math.abs(ny - 0.55) < 0.04 || Math.abs(ny) < 0.04 || Math.abs(ny + 0.55) < 0.04) && adx === ihw) {
        setSafe(g, x, y, cz + zOff + 1, P.brassBright, 'brass');
      }
    }
  }
  // Four splayed hide leg tabs + taut 2-vox braided lash cords to birch rails
  const lashPairs = [
    // Top shoulders up to ridgepole
    [[peltCX - 6, peltCY + 14, cz], [peltCX - 8, rackTopY, cz]],
    [[peltCX + 6, peltCY + 14, cz], [peltCX + 8, rackTopY, cz]],
    [[peltCX, peltCY + 16, cz], [peltCX, rackTopY, cz]],
    // Left flank to left upright
    [[peltCX - 10, peltCY + 8, cz], [rxL + 3, peltCY + 10, cz]],
    [[peltCX - 9, peltCY, cz], [rxL + 3, peltCY, cz]],
    [[peltCX - 11, peltCY - 9, cz], [rxL + 3, peltCY - 10, cz]],
    // Right flank to right upright
    [[peltCX + 10, peltCY + 8, cz], [rxR - 3, peltCY + 10, cz]],
    [[peltCX + 9, peltCY, cz], [rxR - 3, peltCY, cz]],
    [[peltCX + 11, peltCY - 9, cz], [rxR - 3, peltCY - 10, cz]],
    // Bottom tail & hind tabs down to stretcher rail
    [[peltCX - 6, peltCY - 15, cz], [peltCX - 8, 14, cz]],
    [[peltCX + 6, peltCY - 15, cz], [peltCX + 8, 14, cz]],
    [[peltCX, peltCY - 16, cz], [peltCX, 14, cz]],
  ];
  for (const [a, b] of lashPairs) {
    // Small hide tab where cord attaches
    boxSafe(g, a[0] - 1, a[1] - 1, a[2], a[0] + 1, a[1] + 1, a[2] + 1, P.peltRim, 'fur');
    drawBeam6(g, a, b, 0.82, 0.82, P.rope, 'thatch');
  }

  // Folded waxed olive ranger cloak draped casually over lower stretcher rail (left corner)
  boxSafe(g, rxL + 3, 12, cz - 3, rxL + 10, 17, cz + 4, P.cloakOlive, 'fabric');
  boxSafe(g, rxL + 4, 8, cz + 2, rxL + 9, 13, cz + 4, P.cloakOlive, 'fabric');
  boxSafe(g, rxL + 5, 13, cz + 4, rxL + 8, 15, cz + 4, P.brassBright, 'brass');

  // 4. Hanging dried herb bundles beneath extended left & right ridge arms
  drawHerbBundle(g, rxL - 6, rackTopY - 1, cz, 12, P, { herbFn: P.herbSage, accentFn: P.herbBloom, cordLen: 4 });
  drawHerbBundle(g, rxR + 6, rackTopY - 1, cz, 14, P, { herbFn: P.herbRosemary, accentFn: P.herbGolden, cordLen: 5 });
  drawHerbBundle(g, rxR + 12, rackTopY - 1, cz, 11, P, { herbFn: P.herbGolden, accentFn: P.herbSage, cordLen: 3 });

  // 5. Flared mossy chopping stump with embedded forged-iron hatchet (front-right!)
  const sx = rxR + 17;
  const sz = cz + 5;
  // Flared root buttresses anchored at y = 0..5
  for (let i = 0; i < 5; i += 1) {
    const ang = (i / 5) * Math.PI * 2 + 0.3;
    drawBeam6(g, [sx, 5, sz], [sx + Math.cos(ang) * 8.2, 1, sz + Math.sin(ang) * 8.2], 2.2, 1.4, P.oakDark, 'timber');
    drawCylinderY(g, Math.round(sx + Math.cos(ang) * 8.2), 0, 1, Math.round(sz + Math.sin(ang) * 8.2), 1.8, P.oakDark, 'timber');
  }
  drawCylinderY(g, sx, 0, 14, sz, 6.2, P.oakDark, 'timber');
  // Crisp concentric endgrain chopping top face at y = 15
  drawCap(g, sx, 15, sz, 6.0, P.endgrain, 'endgrain');
  drawCap(g, sx, 15, sz, 3.5, P.endgrainDark, 'endgrain');
  drawCap(g, sx, 15, sz, 1.4, P.endgrain, 'endgrain');
  // Moss tuft on root shoulder
  boxSafe(g, sx - 6, 3, sz + 3, sx - 4, 5, sz + 5, P.moss, 'foliage');

  // Forged-iron hatchet embedded firmly into stump top at ~28 deg angle
  // Blade wedged inside stump y = 15..22
  boxSafe(g, sx - 2, 15, sz - 1, sx + 1, 21, sz + 1, P.forged_metal ?? P.ironDark, 'forged_metal');
  boxSafe(g, sx - 3, 15, sz - 1, sx - 2, 19, sz + 1, P.steelEdge, 'iron');
  boxSafe(g, sx + 1, 18, sz - 1, sx + 3, 21, sz + 1, P.forged_metal ?? P.ironDark, 'forged_metal');
  // Turned ash haft angled up-right with brass collar wedge
  drawBeam6(g, [sx + 1, 19, sz], [sx + 10, 32, sz + 2], 1.1, 1.0, P.oakLight, 'timber');
  boxSafe(g, sx, 20, sz - 1, sx + 2, 22, sz + 1, P.brass, 'brass');

  // Two split firewood billets leaning beside stump
  drawBeam6(g, [sx - 7, 1, sz - 6], [sx - 5, 10, sz - 3], 1.5, 1.4, P.oakXY, 'timber');
  drawEllipsoid(g, sx - 5, 10, sz - 3, 1.4, 1.2, 1.4, P.endgrain, 'endgrain');

  // 6. Tapered wicker quiver basket stuffed with feathered ranger arrows (front-left!)
  const qx = rxL - 3;
  const qz = cz + 11;
  drawCylinderY(g, qx, 0, 2, qz, 4.4, P.wickerDark, 'thatch');
  for (let y = 3; y <= 18; y += 1) {
    const r = 3.9 + ((y - 3) / 15) * 1.1;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.12 && (y === 3 || d >= r - 1.2)) {
          setSafe(g, qx + dx, y, qz + dz, (y % 3 === 0) ? P.wickerDark : P.wicker, 'thatch');
        }
      }
    }
  }
  // Leather carry strap & brass buckle wrapped around basket waist
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= 5.1 && d >= 4.2) {
        setSafe(g, qx + dx, 12, qz + dz, P.leatherDark, 'fur');
        setSafe(g, qx + dx, 13, qz + dz, P.leatherDark, 'fur');
      }
    }
  }
  boxSafe(g, qx - 1, 11, qz + 4, qx + 1, 14, qz + 5, P.brassBright, 'brass');

  // 5 protruding arrows with distinct colored feather fletching vanes
  const arrows = [
    [-1.4, -1.2, -3.5, 31, 0, P.fletchRed],
    [1.6, -1.0, 2.8, 33, 1.5, P.fletchIvory],
    [0.2, 1.5, 0.5, 35, -2.0, P.fletchGreen],
    [-1.8, 1.2, -1.8, 29, 2.2, P.fletchRed],
    [1.5, 0.8, 3.2, 32, -1.0, P.fletchIvory],
  ];
  for (const [ox, oz, tipX, topY, tipZ, fletchCol] of arrows) {
    const start = [qx + ox, 8, qz + oz];
    const end = [qx + tipX, topY, qz + tipZ];
    drawBeam6(g, start, end, 0.65, 0.65, P.oakLight, 'timber');
    // Iron nock ring & crisp feather fletching cluster (thick enough for LOD1!)
    const ex = Math.round(end[0]);
    const ey = Math.round(end[1]);
    const ez = Math.round(end[2]);
    boxSafe(g, ex - 1, ey - 5, ez, ex + 1, ey - 1, ez, fletchCol, 'feather');
    boxSafe(g, ex, ey - 5, ez - 1, ex, ey - 1, ez + 1, fletchCol, 'feather');
    setSafe(g, ex, ey, ez, P.iron, 'iron');
  }

  return finishCamp(id, g, ctx, { forbidStaticWater: true });
}

export const CAMPSITE_A_BUILDERS = Object.freeze({
  cmp_adventurer_iron_cookpot_tripod: buildAdventurerIronCookpotTripod,
  cmp_wayfarer_canvas_tent_and_bedroll: buildWayfarerCanvasTentAndBedroll,
  cmp_hunter_pelt_drying_and_supply_rack: buildHunterPeltDryingAndSupplyRack,
});
