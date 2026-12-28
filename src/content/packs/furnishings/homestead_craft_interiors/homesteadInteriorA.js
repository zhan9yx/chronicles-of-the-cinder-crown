/**
 * @file src/content/packs/furnishings/homestead_craft_interiors/homesteadInteriorA.js
 * Shared pure-JS micro-voxel craft helpers + player homestead interior hero pieces 1-3
 * of `pack_homestead_craft_interiors` (0.025m craft, zero Three.js imports):
 *   1. hom_carved_oak_wardrobe_armoire (~1.80m x 0.90m x 2.30m)
 *   2. hom_scholar_arched_bookshelf (~2.00m x 0.80m x 2.40m)
 *   3. hom_armory_weapon_and_shield_rack (~2.20m x 0.90m x 2.00m)
 *
 * All builders use strictly canonical semantic materials, zero static fluids,
 * orthogonal face-tangent wood/stone grain painters, and 6-connected geometry
 * grounded cleanly at y === 0 (rawPruned === 0) at both LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_HOMESTEAD_MATERIALS = Object.freeze(new Set([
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
  'scale',
  'glass',
  'emissive_rune',
  'foliage',
  'soil',
  'sand',
  'ice',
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

export function hash2(x, z, seed = 37) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeHomesteadGrid(dimX, dimY, dimZ, materialKeys) {
  const clean = [...new Set(materialKeys)];
  for (const key of clean) {
    if (!CANONICAL_HOMESTEAD_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_homestead_craft_interiors`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: clean,
  });
}

export function makeHomesteadPalettes() {
  return {
    // Timber: warm honey oak, country oak, aged walnut, ash & wicker weave
    honeyOakXY: paint('timber', 0x926034, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    honeyOakZY: paint('timber', 0x86572f, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    honeyOakXZ: paint('timber', 0x9e6a3a, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    oakXY: paint('timber', 0x764b29, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakZY: paint('timber', 0x6c4324, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakXZ: paint('timber', 0x82532e, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    darkOakXY: paint('timber', 0x4d301c, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.07 }),
    darkOakZY: paint('timber', 0x442a18, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.07 }),
    darkOakXZ: paint('timber', 0x573720, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.07 }),
    walnutXY: paint('timber', 0x3b2416, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutZY: paint('timber', 0x321e12, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutXZ: paint('timber', 0x452b1a, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    yewBow: paint('timber', 0xa67442, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.08 }),
    wickerLight: paint('timber', 0xb88b50, { plane: 'xy', plankW: 2, plankLen: 8, variance: 0.09 }),
    wickerDark: paint('endgrain', 0x845c30, { variance: 0.09 }),
    endgrain: paint('endgrain', 0xb88a54, { variance: 0.07 }),
    endgrainLight: paint('endgrain', 0xd2ae7a, { variance: 0.06 }),
    endgrainDark: paint('endgrain', 0x764e2c, { variance: 0.07 }),
    breadCrust: paint('endgrain', 0xb67432, { variance: 0.09 }),
    breadScore: paint('endgrain', 0x844b1e, { variance: 0.06 }),
    roastGolden: paint('endgrain', 0x9c5624, { variance: 0.09 }),
    roastHighlight: paint('endgrain', 0xc27e3c, { variance: 0.07 }),

    // Slate floor leveling shoes & dressed ashlar accents
    slateXZ: paint('ashlar', 0x43474f, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    slateXY: paint('ashlar', 0x3c4048, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),

    // Metals (canonical: iron, forged_metal, brass)
    iron: paint('metal', 0x343840, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252b, { variance: 0.06 }),
    forged: paint('metal', 0x5c636e, { variance: 0.07 }),
    steelBright: paint('metal', 0xbac4cf, { variance: 0.05 }),
    steelFuller: paint('metal', 0x7b8592, { variance: 0.05 }),
    brass: paint('metal', 0xc89534, { variance: 0.06 }),
    brassBright: paint('metal', 0xe2bc5a, { variance: 0.05 }),
    brassDark: paint('metal', 0x886120, { variance: 0.06 }),

    // Plaster: parchment, book pages, beeswax, folded cream linen, horn tips, bread crumb
    wax: paint('plaster', 0xe2cea2, { plane: 'xy', variance: 0.06 }),
    waxDrip: paint('plaster', 0xcdb078, { plane: 'xy', variance: 0.06 }),
    parchment: paint('plaster', 0xdfd0ac, { plane: 'xz', variance: 0.05 }),
    parchmentEdge: paint('plaster', 0xc4b086, { plane: 'xy', variance: 0.05 }),
    pageCream: paint('plaster', 0xdcd0b6, { plane: 'xy', variance: 0.04 }),
    linenCream: paint('plaster', 0xe4dac2, { plane: 'xz', variance: 0.05 }),
    linenShade: paint('plaster', 0xc8bba0, { plane: 'xy', variance: 0.05 }),
    crumbWarm: paint('plaster', 0xe0cc9e, { plane: 'xy', variance: 0.05 }),
    boneTip: paint('plaster', 0xd8ccb2, { plane: 'xy', variance: 0.04 }),
    ivoryShield: paint('plaster', 0xded4bc, { plane: 'xy', variance: 0.04 }),

    // Fabrics & Silk (RGB channels strictly <= 0xf0)
    crimson: paint('silk', 0x8e242a, { variance: 0.08 }),
    crimsonDark: paint('silk', 0x62181c, { variance: 0.07 }),
    crimsonBright: paint('silk', 0xb43238, { variance: 0.06 }),
    ochre: paint('silk', 0xc8902e, { variance: 0.07 }),
    ochreDark: paint('silk', 0x98681e, { variance: 0.07 }),
    ochreBright: paint('silk', 0xdda844, { variance: 0.05 }),
    indigo: paint('silk', 0x264278, { variance: 0.07 }),
    indigoDark: paint('silk', 0x1b2e56, { variance: 0.07 }),
    indigoLight: paint('silk', 0x3a62a0, { variance: 0.06 }),
    forestBook: paint('silk', 0x2a5438, { variance: 0.07 }),
    sageCloth: paint('silk', 0x527a5a, { variance: 0.07 }),
    plumBook: paint('silk', 0x5d2f5c, { variance: 0.07 }),
    tealBook: paint('silk', 0x2a5e6b, { variance: 0.07 }),
    rustBook: paint('silk', 0x8c4228, { variance: 0.07 }),
    goldTrim: paint('silk', 0xdca942, { variance: 0.05 }),
    warpCream: paint('plaster', 0xe0d6c0, { plane: 'xy', variance: 0.04 }),

    // Leather & hide (canonical semantic key 'fur')
    leather: paint('fur', 0x684024, { variance: 0.08 }),
    leatherDark: paint('fur', 0x422816, { variance: 0.08 }),
    leatherLight: paint('fur', 0x8c5a34, { variance: 0.08 }),

    // Feather vanes (arrow fletching & scholar quill)
    featherCream: paint('feather', 0xe2d8c4, { variance: 0.05 }),
    featherCrimson: paint('feather', 0xa83238, { variance: 0.06 }),

    // Glazed ceramics & stoneware
    glazeCeladon: paint('glaze', 0x6d9986, { variance: 0.07 }),
    glazeCeladonDark: paint('glaze', 0x4e7565, { variance: 0.07 }),
    glazeCobalt: paint('glaze', 0x2f5a8c, { variance: 0.08 }),
    glazeCream: paint('glaze', 0xdcd2ba, { variance: 0.05 }),
    glazeTerracotta: paint('glaze', 0xa65238, { variance: 0.08 }),
    glazeOchre: paint('glaze', 0xc6923a, { variance: 0.07 }),
    glazeGlobeSea: paint('glaze', 0x3b6f88, { variance: 0.06 }),
    glazeGlobeLand: paint('glaze', 0x7c965c, { variance: 0.07 }),

    // Botanicals & culinary herbs
    herbDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x325b2e : 0x406e3a,
    herbMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x4d7e44 : 0x5d9052,
    ivyLeaf: (x, y, z) => ((x + y * 3 + z * 5) & 1) === 0 ? 0x3c6b3a : 0x528848,
    lavender: (x, y, z) => ((x + y * 2 + z) & 1) === 0 ? 0x7e5ca8 : 0x9a78c4,

    // Emissive warm candle flames
    flameCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffe486 : 0xffc248,
    flameOuter: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff9828 : 0xee7418,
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

export function fillBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, matKey) {
  const ax = Math.max(0, Math.round(Math.min(x0, x1)));
  const bx = Math.min(g.dimX - 1, Math.round(Math.max(x0, x1)));
  const ay = Math.max(0, Math.round(Math.min(y0, y1)));
  const by = Math.min(g.dimY - 1, Math.round(Math.max(y0, y1)));
  const az = Math.max(0, Math.round(Math.min(z0, z1)));
  const bz = Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, evalCol(colorOrFn, x, y, z), matKey);
      }
    }
  }
}

export function clearSafeBox(g, x0, y0, z0, x1, y1, z1) {
  g.clearBox(
    Math.round(Math.min(x0, x1)),
    Math.round(Math.min(y0, y1)),
    Math.round(Math.min(z0, z1)),
    Math.round(Math.max(x0, x1)),
    Math.round(Math.max(y0, y1)),
    Math.round(Math.max(z0, z1))
  );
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

export function drawEllipsoid(g, cx, cy, cz, rx, ry, rz, colorOrFn, matKey) {
  const irx = Math.ceil(rx + 0.5);
  const iry = Math.ceil(ry + 0.5);
  const irz = Math.ceil(rz + 0.5);
  for (let dy = -iry; dy <= iry; dy += 1) {
    for (let dz = -irz; dz <= irz; dz += 1) {
      for (let dx = -irx; dx <= irx; dx += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d2 <= 1.04) {
          setSafe(g, cx + dx, cy + dy, cz + dz, colorOrFn, matKey);
        }
      }
    }
  }
}

export function drawRing(g, cx, y, cz, rOuter, rInner, colorOrFn, matKey) {
  const ir = Math.ceil(rOuter + 0.5);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d <= rOuter + 0.15 && d >= rInner - 0.15) {
        setSafe(g, cx + dx, y, cz + dz, colorOrFn, matKey);
      }
    }
  }
}

/**
 * Strictly 6-connected tapered beam using orthogonal axis stepping so diagonal
 * struts, bow limbs, armillary rings, and handles never break under pruning or LOD1.
 */
export function drawBeam(g, p0, p1, r0, r1, colorOrFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const steps = Math.max(1, Math.ceil(maxSpan * 2.0));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);
    const cur = [Math.round(cx), Math.round(cy), Math.round(cz)];

    if (prev && r < 1.35) {
      let [px, py, pz] = prev;
      while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
        if (px !== cur[0]) px += Math.sign(cur[0] - px);
        else if (py !== cur[1]) py += Math.sign(cur[1] - py);
        else if (pz !== cur[2]) pz += Math.sign(cur[2] - pz);
        setSafe(g, px, py, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
        if (r >= 0.75) {
          setSafe(g, px + 1, py, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
          setSafe(g, px, py, pz + 1, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
        }
      }
    }

    if (r <= 0.55) {
      setSafe(g, cur[0], cur[1], cur[2], (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
    } else {
      const ir = Math.ceil(r + 0.3);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.16) {
              setSafe(g, cur[0] + ox, cur[1] + oy, cur[2] + oz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
            }
          }
        }
      }
    }
    prev = cur;
  }
}

export function drawCylinderX(g, x0, x1, cy, cz, r, bodyFn, bodyMat, endFn, endMat) {
  const ir = Math.ceil(r + 0.5);
  const ax = Math.round(Math.min(x0, x1));
  const bx = Math.round(Math.max(x0, x1));
  for (let x = ax; x <= bx; x += 1) {
    const isEnd = x === ax || x === bx;
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dz = -ir; dz <= ir; dz += 1) {
        if (Math.hypot(dy, dz) <= r + 0.15) {
          setSafe(g, x, cy + dy, cz + dz, isEnd ? endFn : bodyFn, isEnd ? endMat : bodyMat);
        }
      }
    }
  }
}

/**
 * Draw a cozy beeswax pillar candle in a scalloped brass saucer holder with
 * organic wax drips and a plump 2x2-base golden flame core that survives LOD1.
 */
export function drawCandleWithHolder(g, cx, yBase, cz, height, radius, P) {
  drawCap(g, cx, yBase, cz, radius + 1.3, P.brassDark, 'brass');
  drawRing(g, cx, yBase + 1, cz, radius + 1.5, radius + 0.4, P.brassBright, 'brass');
  drawCap(g, cx, yBase + 1, cz, radius + 0.3, P.brass, 'brass');

  const waxTop = yBase + 1 + height;
  for (let y = yBase + 2; y <= waxTop; y += 1) {
    drawCap(g, cx, y, cz, y === waxTop ? radius - 0.1 : radius, P.wax, 'plaster');
  }
  const dripDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  dripDirs.forEach(([dx, dz], i) => {
    const dripLen = 2 + Math.floor(hash2(cx + i, cz, 83) * Math.max(2, height - 2));
    const rx = Math.round(cx + dx * radius);
    const rz = Math.round(cz + dz * radius);
    for (let k = 0; k < dripLen; k += 1) {
      setSafe(g, rx, waxTop - k, rz, P.waxDrip, 'plaster');
    }
  });

  const fBase = waxTop + 1;
  setSafe(g, cx, fBase, cz, P.ironDark, 'iron');
  fillBox(g, cx, fBase + 1, cz, cx + 1, fBase + 2, cz + 1, P.flameOuter, 'emissive_rune');
  setSafe(g, cx, fBase + 1, cz, P.flameCore, 'emissive_rune');
  setSafe(g, cx, fBase + 2, cz, P.flameCore, 'emissive_rune');
  setSafe(g, cx, fBase + 3, cz, P.flameCore, 'emissive_rune');
}

export function countGridOccupied(g) {
  let count = 0;
  const cells = g.cells;
  if (cells && typeof cells.length === 'number') {
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
  }
  return count;
}

export function finishHomestead(id, g, ctx = {}, extra = {}) {
  const beforeCount = countGridOccupied(g);
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const afterCount = countGridOccupied(g);
  const rawPruned = Math.max(0, pruneStats?.pruned ?? (beforeCount - afterCount));
  const handle = finish(id, g, ctx, {
    ...extra,
    pruneStats: { kept: pruneStats?.kept ?? afterCount, pruned: rawPruned },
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

function drawTome(g, x0, yBase, zFront, zBack, w, h, spineFn, P) {
  fillBox(g, x0, yBase, zBack, x0 + w - 1, yBase + h - 1, zFront, spineFn, 'silk');
  if (w >= 3) {
    fillBox(g, x0 + 1, yBase + 1, zBack + 1, x0 + w - 2, yBase + h - 2, zFront - 1, P.pageCream, 'plaster');
  }
  fillBox(g, x0, yBase + 2, zFront, x0 + w - 1, yBase + 2, zFront, P.brass, 'brass');
  fillBox(g, x0, yBase + h - 3, zFront, x0 + w - 1, yBase + h - 3, zFront, P.brassBright, 'brass');
}

/**
 * 1. `hom_carved_oak_wardrobe_armoire` (1.80m x 0.90m x 2.30m)
 * Tall carved walnut-and-oak player wardrobe closet with recessed arched double doors,
 * ornate brass leaf hinges, bottom linen drawer with drop-ring pulls, panelled beadboard
 * rear/sides, dentil cornice crest, and a folded crimson travel cloak resting atop.
 * Occupied bounds: x = 4..75 (72 vox), y = 0..91 (92 vox), z = 4..39 (36 vox).
 */
export function buildCarvedOakWardrobeArmoire(ctx = {}) {
  const id = 'hom_carved_oak_wardrobe_armoire';
  const g = makeHomesteadGrid(80, 100, 44, [
    'ashlar', 'timber', 'endgrain', 'brass', 'iron',
    'fabric', 'silk', 'plaster', 'fur',
  ]);
  const P = makeHomesteadPalettes();

  // 1. Grounded slate leveling pads + four chunky carved walnut bracket feet (y = 0..6)
  for (const fx of [4, 66]) {
    for (const fz of [4, 30]) {
      fillBox(g, fx, 0, fz, fx + 9, 1, fz + 9, P.slateXZ, 'ashlar');
      fillBox(g, fx, 2, fz, fx + 9, 5, fz + 9, P.walnutXY, 'timber');
      fillBox(g, fx + 1, 6, fz + 1, fx + 8, 6, fz + 8, P.darkOakXZ, 'timber');
    }
  }
  // Curved front & rear skirt aprons connecting feet (y = 4..7)
  fillBox(g, 13, 4, 34, 66, 7, 37, P.walnutXY, 'timber');
  fillBox(g, 13, 4, 5, 66, 7, 8, P.walnutXY, 'timber');
  fillBox(g, 6, 4, 13, 9, 7, 30, P.walnutZY, 'timber');
  fillBox(g, 70, 4, 13, 73, 7, 30, P.walnutZY, 'timber');
  // Decorative central scalloped apron dip
  fillBox(g, 33, 3, 35, 46, 4, 37, P.darkOakXY, 'timber');
  fillBox(g, 38, 3, 38, 41, 4, 38, P.brass, 'brass');

  // 2. Main lower cabinet base deck & deep linen drawer casing (y = 7..23)
  fillBox(g, 5, 7, 5, 74, 8, 38, P.walnutXZ, 'timber');
  fillBox(g, 7, 9, 6, 72, 22, 36, (x, y, z) => (
    x <= 9 || x >= 70 ? P.walnutZY(x, y, z) : P.walnutXY(x, y, z)
  ), 'timber');
  // Proud bottom linen drawer face with recessed oak center panel & brass drop-ring pulls
  fillBox(g, 12, 11, 36, 67, 20, 38, P.oakXY, 'timber');
  fillBox(g, 14, 12, 38, 65, 19, 38, P.honeyOakXY, 'timber');
  fillBox(g, 12, 11, 37, 13, 20, 38, P.darkOakXY, 'timber');
  fillBox(g, 66, 11, 37, 67, 20, 38, P.darkOakXY, 'timber');
  for (const px of [24, 55]) {
    fillBox(g, px - 2, 14, 39, px + 2, 17, 39, P.brass, 'brass');
    fillBox(g, px - 1, 13, 39, px + 1, 14, 39, P.brassBright, 'brass');
    setSafe(g, px, 15, 39, P.ironDark, 'iron');
  }
  fillBox(g, 39, 14, 39, 40, 17, 39, P.ironDark, 'iron');
  setSafe(g, 39, 16, 39, P.brassBright, 'brass');
  // Subtle folded linen corner peeking softly from right side of drawer seam
  fillBox(g, 48, 20, 38, 57, 20, 39, P.linenCream, 'plaster');
  fillBox(g, 49, 21, 38, 56, 21, 38, P.linenShade, 'plaster');
  fillBox(g, 48, 20, 39, 49, 20, 39, P.linenShade, 'plaster');

  // Molded waist divider band separating drawer from tall double wardrobe doors (y = 22..24)
  fillBox(g, 5, 22, 5, 74, 24, 38, P.darkOakXZ, 'timber');
  fillBox(g, 5, 22, 38, 74, 24, 38, P.endgrainDark, 'endgrain');

  // 3. Tall carved walnut-and-oak double-door wardrobe carcass (y = 25..77, x = 7..72, z = 6..36)
  fillBox(g, 7, 25, 6, 72, 77, 35, (x, y, z) => (
    x <= 9 || x >= 70 ? P.walnutZY(x, y, z) : P.walnutXY(x, y, z)
  ), 'timber');

  // Recessed side framing panels + wrought-iron carrying handles
  for (const sx of [7, 72]) {
    const outX = sx === 7 ? 6 : 73;
    const inX = sx === 7 ? 8 : 71;
    fillBox(g, inX, 30, 11, inX, 50, 30, P.honeyOakZY, 'timber');
    fillBox(g, outX, 25, 7, outX, 77, 10, P.walnutZY, 'timber');
    fillBox(g, outX, 25, 31, outX, 77, 34, P.walnutZY, 'timber');
    fillBox(g, outX, 51, 10, outX, 54, 31, P.darkOakZY, 'timber');
    fillBox(g, inX, 55, 11, inX, 73, 30, P.honeyOakZY, 'timber');
    fillBox(g, outX, 42, 18, outX, 44, 23, P.ironDark, 'iron');
    fillBox(g, outX, 41, 19, outX, 42, 22, P.brass, 'brass');
  }

  // Ornate beadboard paneled rear elevation so Back 3/4 view reads cleanly
  for (let x = 13; x <= 66; x += 6) {
    fillBox(g, x, 26, 5, x + 4, 76, 5, P.darkOakXY, 'timber');
  }
  fillBox(g, 8, 25, 4, 12, 77, 6, P.walnutXY, 'timber');
  fillBox(g, 67, 25, 4, 71, 77, 6, P.walnutXY, 'timber');
  fillBox(g, 8, 49, 4, 71, 52, 5, P.walnutXY, 'timber');
  fillBox(g, 12, 74, 4, 67, 77, 5, P.walnutXY, 'timber');
  fillBox(g, 12, 9, 4, 67, 11, 5, P.walnutXY, 'timber');

  // Corner fluted walnut pilasters with carved capitals on front facade
  for (const px of [7, 68]) {
    fillBox(g, px, 25, 35, px + 4, 77, 38, P.walnutXY, 'timber');
    fillBox(g, px + 1, 29, 38, px + 1, 72, 38, P.darkOakXY, 'timber');
    fillBox(g, px + 3, 29, 38, px + 3, 72, 38, P.darkOakXY, 'timber');
    fillBox(g, px + 1, 26, 38, px + 3, 27, 38, P.brass, 'brass');
    fillBox(g, px + 1, 74, 38, px + 3, 75, 38, P.brass, 'brass');
  }

  // Twin recessed arched wardrobe doors (left x = 13..38, right x = 41..66)
  const doors = [
    { x0: 13, x1: 38, hingeX: 13, dir: 1, handleX: 36 },
    { x0: 41, x1: 66, hingeX: 66, dir: -1, handleX: 43 },
  ];
  for (const d of doors) {
    fillBox(g, d.x0, 26, 36, d.x1, 76, 37, P.oakXY, 'timber');
    // Lower rectangular recessed panel (y = 30..45)
    fillBox(g, d.x0 + 4, 30, 36, d.x1 - 4, 45, 36, P.honeyOakXY, 'timber');
    clearSafeBox(g, d.x0 + 4, 30, 37, d.x1 - 4, 45, 37);
    const mx = Math.round((d.x0 + d.x1) * 0.5);
    fillBox(g, mx - 2, 36, 37, mx + 2, 39, 37, P.darkOakXY, 'timber');
    fillBox(g, mx - 1, 37, 37, mx + 1, 38, 37, P.brass, 'brass');

    // Tall upper recessed arched panel (y = 48..73) with crisp walnut arch frame
    for (let x = d.x0 + 3; x <= d.x1 - 3; x += 1) {
      const nx = (x - mx) / ((d.x1 - d.x0 - 6) * 0.5);
      const archTop = Math.round(63 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 9);
      fillBox(g, x, 48, 36, x, archTop, 36, P.honeyOakXY, 'timber');
      clearSafeBox(g, x, 48, 37, x, archTop, 37);
      if (Math.abs(nx) > 0.72) setSafe(g, x, archTop + 1, 37, P.walnutXY, 'timber');
    }
    fillBox(g, mx, 51, 37, mx, 67, 37, P.darkOakXY, 'timber');
    fillBox(g, mx - 1, 60, 37, mx + 1, 62, 37, P.brass, 'brass');

    // Ornate brass leaf-scroll hinges (even-aligned 2-vox straps survive LOD1 cleanly!)
    for (const hy of [30, 50, 70]) {
      const xA = Math.min(d.hingeX, d.hingeX + d.dir * 8);
      const xB = Math.max(d.hingeX, d.hingeX + d.dir * 8);
      fillBox(g, xA, hy, 38, xB, hy + 1, 38, P.brass, 'brass');
      fillBox(g, d.hingeX + d.dir * 7, hy, 38, d.hingeX + d.dir * 9, hy + 1, 38, P.brassBright, 'brass');
      fillBox(g, d.hingeX - (d.dir > 0 ? 1 : 0), hy, 38, d.hingeX + (d.dir > 0 ? 0 : 1), hy + 1, 39, P.brassDark, 'brass');
      setSafe(g, d.hingeX + d.dir * 4, hy, 38, P.ironDark, 'iron');
    }

    // Door ring pull handle & brass escutcheon plate
    fillBox(g, d.handleX - 1, 47, 38, d.handleX + 1, 53, 38, P.brass, 'brass');
    fillBox(g, d.handleX, 48, 39, d.handleX, 51, 39, P.brassBright, 'brass');
    setSafe(g, d.handleX, 52, 38, P.ironDark, 'iron');
  }
  fillBox(g, 39, 26, 36, 40, 76, 38, P.walnutXY, 'timber');

  // 4. Stepped overhanging crown cornice with dentil tooth molding (y = 78..85)
  fillBox(g, 6, 78, 5, 73, 79, 37, P.darkOakXZ, 'timber');
  for (let x = 7; x <= 71; x += 4) {
    fillBox(g, x, 80, 37, x + 1, 81, 38, P.endgrain, 'endgrain');
    fillBox(g, x, 80, 4, x + 1, 81, 5, P.endgrain, 'endgrain');
  }
  for (let z = 6; z <= 35; z += 4) {
    fillBox(g, 5, 80, z, 6, 81, z + 1, P.endgrain, 'endgrain');
    fillBox(g, 73, 80, z, 74, 81, z + 1, P.endgrain, 'endgrain');
  }
  fillBox(g, 5, 81, 5, 74, 82, 38, P.walnutXZ, 'timber');
  fillBox(g, 4, 83, 4, 75, 85, 39, P.darkOakXZ, 'timber');
  fillBox(g, 4, 83, 39, 75, 85, 39, P.endgrainDark, 'endgrain');
  fillBox(g, 4, 83, 4, 4, 85, 39, P.endgrainDark, 'endgrain');
  fillBox(g, 75, 83, 4, 75, 85, 39, P.endgrainDark, 'endgrain');

  // Carved arched center crest pediment peaking cleanly at y = 91 (exact 2.30m)
  for (let x = 22; x <= 57; x += 1) {
    const nx = (x - 39.5) / 17.5;
    const archY = Math.round(85 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 6);
    fillBox(g, x, 86, 35, x, archY, 38, P.walnutXY, 'timber');
    if (archY >= 88) setSafe(g, x, archY, 39, P.darkOakXY, 'timber');
  }
  fillBox(g, 37, 87, 39, 42, 89, 39, P.brass, 'brass');
  fillBox(g, 39, 86, 39, 40, 90, 39, P.brassBright, 'brass');

  // 5. Folded crimson travel cloak resting atop right-rear crown deck (y = 86..91)
  for (let y = 86; y <= 90; y += 1) {
    const inset = y === 90 ? 2 : y === 89 ? 1 : 0;
    const isTrim = y === 86 || y === 89;
    fillBox(g, 46 + inset, y, 12 + inset, 73 - inset, y, 30 - inset, (x, yy, z) => {
      if (isTrim && (x <= 48 + inset || x >= 71 - inset || z >= 28 - inset)) return P.goldTrim(x, yy, z);
      return yy === 88 ? P.crimsonDark(x, yy, z) : P.crimson(x, yy, z);
    }, y === 86 || y === 89 ? 'silk' : 'fabric');
  }
  fillBox(g, 49, 91, 14, 69, 91, 22, P.crimsonBright, 'silk');
  fillBox(g, 56, 88, 30, 61, 89, 31, P.brassBright, 'brass');
  setSafe(g, 58, 88, 31, P.crimsonBright, 'silk');
  // Trailing crimson cloak hem gently draped down upper right cornice edge (within x <= 75)
  fillBox(g, 73, 86, 15, 75, 87, 27, P.crimson, 'fabric');
  fillBox(g, 75, 75, 16, 75, 85, 26, (x, y, z) => (
    y <= 76 || z <= 17 || z >= 25 ? P.goldTrim(x, y, z) : P.crimsonDark(x, y, z)
  ), 'silk');
  // Leather tie belt wrapped across the folded cloak stack
  fillBox(g, 52, 86, 11, 54, 90, 31, P.leatherDark, 'fur');
  fillBox(g, 52, 87, 31, 54, 89, 31, P.brass, 'brass');

  // Neatly folded cream spare linen + strapped leather travel satchel on left crown deck
  fillBox(g, 9, 86, 12, 24, 88, 28, P.linenCream, 'plaster');
  fillBox(g, 10, 89, 13, 23, 90, 27, P.linenShade, 'plaster');
  fillBox(g, 26, 86, 13, 35, 89, 25, P.leather, 'fur');
  fillBox(g, 28, 86, 12, 29, 89, 26, P.leatherDark, 'fur');
  fillBox(g, 32, 86, 12, 33, 89, 26, P.leatherDark, 'fur');
  fillBox(g, 28, 88, 26, 29, 88, 26, P.brassBright, 'brass');

  return finishHomestead(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 2. `hom_scholar_arched_bookshelf` (2.00m x 0.80m x 2.40m)
 * Stepped cathedral-arched scholar bookcase packed with colorful leather-bound tomes,
 * brass bookends, miniature armillary globe, coiled scroll, glazed inkwell & quill,
 * trailing potted ivy, and glowing beeswax reading candle.
 * Occupied bounds: x = 4..83 (80 vox), y = 0..95 (96 vox), z = 4..35 (32 vox).
 */
export function buildScholarArchedBookshelf(ctx = {}) {
  const id = 'hom_scholar_arched_bookshelf';
  const g = makeHomesteadGrid(88, 104, 40, [
    'ashlar', 'timber', 'endgrain', 'brass', 'iron',
    'silk', 'fabric', 'plaster', 'glaze', 'emissive_rune',
    'foliage', 'feather',
  ]);
  const P = makeHomesteadPalettes();

  // 1. Grounded slate leveling shoe & lower walnut cupboard base (x = 4..83, z = 4..35, y = 0..24)
  fillBox(g, 4, 0, 4, 83, 1, 35, P.slateXZ, 'ashlar');
  fillBox(g, 5, 2, 5, 82, 4, 34, P.walnutXY, 'timber');
  fillBox(g, 6, 5, 5, 81, 21, 32, (x, y, z) => (
    x <= 7 || x >= 80 ? P.walnutZY(x, y, z) : P.walnutXY(x, y, z)
  ), 'timber');
  for (const dx of [10, 56]) {
    fillBox(g, dx, 7, 32, dx + 21, 19, 33, P.oakXY, 'timber');
    fillBox(g, dx + 2, 9, 33, dx + 19, 17, 33, P.honeyOakXY, 'timber');
    fillBox(g, dx + 9, 12, 34, dx + 12, 14, 34, P.brassBright, 'brass');
    const hx = dx === 10 ? dx : dx + 20;
    fillBox(g, hx, 9, 34, hx + 1, 10, 34, P.ironDark, 'iron');
    fillBox(g, hx, 16, 34, hx + 1, 17, 34, P.ironDark, 'iron');
  }
  for (const dy of [7, 14]) {
    fillBox(g, 35, dy, 32, 52, dy + 4, 33, P.darkOakXY, 'timber');
    fillBox(g, 41, dy + 2, 34, 46, dy + 2, 34, P.brass, 'brass');
  }
  fillBox(g, 4, 22, 4, 83, 24, 35, P.darkOakXZ, 'timber');
  fillBox(g, 4, 22, 35, 83, 24, 35, P.endgrainDark, 'endgrain');

  // 2. Stepped upper cathedral-arched bookcase hutch (y = 25..95)
  fillBox(g, 5, 25, 4, 82, 61, 7, P.walnutXY, 'timber');
  fillBox(g, 5, 25, 4, 8, 61, 26, P.walnutZY, 'timber');
  fillBox(g, 79, 25, 4, 82, 61, 26, P.walnutZY, 'timber');
  fillBox(g, 4, 61, 4, 15, 63, 27, P.darkOakXZ, 'timber');
  fillBox(g, 72, 61, 4, 83, 63, 27, P.darkOakXZ, 'timber');

  fillBox(g, 13, 25, 4, 74, 83, 7, P.walnutXY, 'timber');
  fillBox(g, 13, 25, 4, 16, 82, 26, P.walnutZY, 'timber');
  fillBox(g, 71, 25, 4, 74, 82, 26, P.walnutZY, 'timber');
  fillBox(g, 43, 25, 7, 44, 60, 24, P.darkOakXY, 'timber');

  // Beadboard vertical grooves on back face
  for (let x = 9; x <= 78; x += 6) {
    const topY = x >= 14 && x <= 73 ? 82 : 60;
    fillBox(g, x, 5, 4, x + 3, topY, 4, P.darkOakXY, 'timber');
  }
  fillBox(g, 8, 22, 4, 79, 24, 4, P.walnutXY, 'timber');
  fillBox(g, 8, 59, 4, 79, 61, 4, P.walnutXY, 'timber');

  // Three horizontal oak shelf planks (y = 42..43, 60..61, 76..77)
  fillBox(g, 8, 42, 7, 79, 43, 25, P.oakXZ, 'timber');
  fillBox(g, 8, 42, 25, 79, 43, 25, P.endgrain, 'endgrain');
  fillBox(g, 8, 60, 7, 79, 61, 25, P.oakXZ, 'timber');
  fillBox(g, 8, 60, 25, 79, 61, 25, P.endgrain, 'endgrain');
  fillBox(g, 16, 76, 7, 71, 77, 25, P.oakXZ, 'timber');
  fillBox(g, 16, 76, 25, 71, 77, 25, P.endgrain, 'endgrain');

  // Grand arched cathedral crown hood (x = 12..75, arching y = 80..95 -> exact 2.40m)
  for (let x = 12; x <= 75; x += 1) {
    const nx = (x - 43.5) / 31.5;
    const archH = Math.sqrt(Math.max(0, 1 - nx * nx));
    const outerTop = Math.round(79 + archH * 16);
    const innerTop = Math.round(78 + archH * 11);
    fillBox(g, x, Math.max(78, innerTop), 4, x, outerTop, 27, P.walnutXY, 'timber');
    fillBox(g, x, Math.max(78, innerTop + 1), 27, x, outerTop, 28, P.darkOakXY, 'timber');
    if (x >= 16 && x <= 71 && innerTop >= 78) {
      fillBox(g, x, 78, 4, x, innerTop, 7, P.walnutXY, 'timber');
    }
  }
  fillBox(g, 41, 91, 28, 46, 94, 29, P.brass, 'brass');
  fillBox(g, 43, 93, 29, 44, 95, 29, P.brassBright, 'brass');
  for (const bx of [5, 79]) {
    fillBox(g, bx, 58, 25, bx + 3, 60, 27, P.ironDark, 'iron');
    fillBox(g, bx, 25, 25, bx + 3, 27, 27, P.ironDark, 'iron');
  }

  // 3. Lower shelf bay (y = 25..41): dense colorful tomes, brass bookends & stacked folios
  for (const b of [
    { x: 11, w: 3, h: 12, fn: P.crimson },
    { x: 14, w: 4, h: 14, fn: P.indigo },
    { x: 18, w: 3, h: 11, fn: P.forestBook },
    { x: 21, w: 4, h: 13, fn: P.ochreDark },
    { x: 25, w: 3, h: 12, fn: P.plumBook },
    { x: 28, w: 4, h: 14, fn: P.rustBook },
    { x: 32, w: 3, h: 11, fn: P.tealBook },
  ]) drawTome(g, b.x, 25, 22, 10, b.w, b.h, b.fn, P);
  fillBox(g, 35, 25, 11, 37, 32, 22, P.brass, 'brass');
  fillBox(g, 36, 33, 13, 37, 35, 20, P.brassBright, 'brass');
  fillBox(g, 35, 25, 11, 40, 26, 22, P.brassDark, 'brass');

  fillBox(g, 48, 25, 10, 61, 28, 22, P.indigoDark, 'silk');
  fillBox(g, 49, 26, 11, 60, 27, 22, P.pageCream, 'plaster');
  fillBox(g, 49, 29, 11, 60, 32, 22, P.crimsonDark, 'silk');
  fillBox(g, 50, 30, 12, 59, 31, 22, P.pageCream, 'plaster');
  for (const b of [
    { x: 64, w: 3, h: 13, fn: P.sageCloth },
    { x: 67, w: 4, h: 12, fn: P.crimsonBright },
    { x: 71, w: 3, h: 14, fn: P.indigoLight },
    { x: 74, w: 4, h: 11, fn: P.ochre },
  ]) drawTome(g, b.x, 25, 22, 10, b.w, b.h, b.fn, P);

  // 4. Middle shelf bay (y = 44..59): Miniature brass ARMILLARY GLOBE (left-center) + tomes
  for (const b of [
    { x: 10, w: 4, h: 13, fn: P.plumBook },
    { x: 14, w: 3, h: 11, fn: P.ochreDark },
    { x: 17, w: 4, h: 14, fn: P.forestBook },
  ]) drawTome(g, b.x, 44, 22, 10, b.w, b.h, b.fn, P);
  fillBox(g, 21, 44, 11, 23, 50, 21, P.brass, 'brass');
  fillBox(g, 21, 44, 11, 24, 45, 21, P.brassDark, 'brass');

  const gx = 33;
  const gz = 17;
  drawCap(g, gx, 44, gz, 3.6, P.darkOakXZ, 'timber');
  drawCap(g, gx, 45, gz, 2.5, P.brassDark, 'brass');
  fillBox(g, gx - 1, 46, gz - 1, gx, 49, gz, P.brass, 'brass');
  // Outer vertical brass meridian ring + equatorial ring (strictly 6-connected!)
  const ringPts = 48;
  let prevM = null;
  for (let a = 0; a <= ringPts; a += 1) {
    const ang = (a / ringPts) * Math.PI * 2;
    const rx = Math.round(gx + Math.cos(ang) * 5.0);
    const ry = Math.round(52.5 + Math.sin(ang) * 5.0);
    setSafe(g, rx, ry, gz, P.brassBright, 'brass');
    if (prevM) {
      let [px, py] = prevM;
      while (px !== rx || py !== ry) {
        if (px !== rx) px += Math.sign(rx - px);
        else py += Math.sign(ry - py);
        setSafe(g, px, py, gz, P.brass, 'brass');
      }
    }
    prevM = [rx, ry];
  }
  let prevE = null;
  for (let a = 0; a <= ringPts; a += 1) {
    const ang = (a / ringPts) * Math.PI * 2;
    const rx = Math.round(gx + Math.cos(ang) * 5.0);
    const rz = Math.round(gz + Math.sin(ang) * 5.0);
    setSafe(g, rx, 52, rz, P.brassBright, 'brass');
    setSafe(g, rx, 53, rz, P.brass, 'brass');
    if (prevE) {
      let [px, pz] = prevE;
      while (px !== rx || pz !== rz) {
        if (px !== rx) px += Math.sign(rx - px);
        else pz += Math.sign(rz - pz);
        setSafe(g, px, 52, pz, P.brassBright, 'brass');
        setSafe(g, px, 53, pz, P.brass, 'brass');
      }
    }
    prevE = [rx, rz];
  }
  // Pin equatorial ring to meridian axis at left/right trunnions
  fillBox(g, gx - 5, 52, gz, gx + 5, 53, gz, P.brass, 'brass');
  fillBox(g, gx, 48, gz, gx, 57, gz, P.brass, 'brass');
  drawEllipsoid(g, gx, 52.5, gz, 3.0, 3.0, 3.0, (x, y, z) => (
    Math.sin(x * 0.9 + y * 0.7) + Math.cos(z * 1.1) > 0.45 ? P.glazeGlobeLand(x, y, z) : P.glazeGlobeSea(x, y, z)
  ), 'glaze');

  for (const b of [
    { x: 47, w: 4, h: 13, fn: P.crimson },
    { x: 51, w: 3, h: 12, fn: P.tealBook },
    { x: 54, w: 4, h: 14, fn: P.indigo },
    { x: 58, w: 3, h: 11, fn: P.rustBook },
    { x: 61, w: 4, h: 13, fn: P.forestBook },
    { x: 65, w: 3, h: 12, fn: P.ochre },
  ]) drawTome(g, b.x, 44, 22, 10, b.w, b.h, b.fn, P);
  drawBeam(g, [71, 44, 15], [68, 54, 15], 1.7, 1.7, P.plumBook, 'silk');
  drawBeam(g, [71, 44, 19], [68, 54, 19], 1.7, 1.7, P.plumBook, 'silk');
  fillBox(g, 69, 44, 13, 73, 45, 22, P.brass, 'brass');
  fillBox(g, 73, 45, 13, 75, 51, 21, P.brassBright, 'brass');

  // 5. Third arched shelf bay (y = 62..75): glazed amphora, tomes, coiled scroll
  for (const b of [
    { x: 18, w: 3, h: 11, fn: P.indigoDark },
    { x: 21, w: 4, h: 13, fn: P.crimsonBright },
    { x: 25, w: 3, h: 12, fn: P.sageCloth },
    { x: 28, w: 4, h: 11, fn: P.ochreDark },
    { x: 32, w: 3, h: 13, fn: P.tealBook },
  ]) drawTome(g, b.x, 62, 22, 10, b.w, b.h, b.fn, P);
  fillBox(g, 35, 62, 12, 37, 69, 21, P.brass, 'brass');
  fillBox(g, 36, 70, 14, 37, 72, 19, P.brassBright, 'brass');

  drawCylinderX(g, 40, 52, 63, 18, 1.8, P.parchment, 'plaster', P.parchmentEdge, 'plaster');
  fillBox(g, 45, 62, 16, 47, 65, 20, P.crimson, 'fabric');
  drawCylinderX(g, 41, 51, 66, 17, 1.6, P.parchment, 'plaster', P.endgrainDark, 'endgrain');
  fillBox(g, 45, 65, 15, 47, 68, 19, P.ochre, 'silk');

  for (const b of [
    { x: 55, w: 4, h: 12, fn: P.rustBook },
    { x: 59, w: 3, h: 13, fn: P.plumBook },
    { x: 62, w: 4, h: 11, fn: P.indigoLight },
  ]) drawTome(g, b.x, 62, 22, 10, b.w, b.h, b.fn, P);
  drawCap(g, 68, 62, 17, 2.2, P.glazeTerracotta, 'glaze');
  drawEllipsoid(g, 68, 66, 17, 2.8, 3.2, 2.8, P.glazeTerracotta, 'glaze');
  drawCap(g, 68, 70, 17, 1.6, P.glazeOchre, 'glaze');

  // 6. Top arched crown bay (y = 78..88): rare illuminated codices & gilded centerpiece vase
  for (const b of [
    { x: 26, w: 4, h: 9, fn: P.crimson },
    { x: 30, w: 3, h: 10, fn: P.ochre },
    { x: 33, w: 4, h: 9, fn: P.indigo },
    { x: 50, w: 4, h: 9, fn: P.forestBook },
    { x: 54, w: 3, h: 10, fn: P.plumBook },
    { x: 57, w: 4, h: 9, fn: P.rustBook },
  ]) drawTome(g, b.x, 78, 22, 10, b.w, b.h, b.fn, P);
  drawCap(g, 43, 78, 17, 2.4, P.brassDark, 'brass');
  drawEllipsoid(g, 43, 82, 17, 3.2, 3.4, 3.2, P.glazeCeladon, 'glaze');
  drawCap(g, 43, 86, 17, 1.8, P.brassBright, 'brass');

  // 7. Stepped shoulder terrace decorations (y = 64)
  for (let y = 64; y <= 69; y += 1) {
    drawCap(g, 78, y, 20, lerp(2.1, 3.0, (y - 64) / 5), P.glazeTerracotta, 'glaze');
  }
  drawEllipsoid(g, 78, 71, 20, 3.4, 2.8, 3.0, P.herbMid, 'foliage');
  drawEllipsoid(g, 80, 70, 23, 2.2, 2.4, 2.0, P.ivyLeaf, 'foliage');
  drawBeam(g, [80, 69, 23], [81, 56, 26], 0.9, 0.75, P.ivyLeaf, 'foliage', { bendX: 1.0, bendZ: 1.2 });
  drawEllipsoid(g, 81, 61, 25, 1.8, 1.9, 1.5, P.herbDark, 'foliage');
  drawCandleWithHolder(g, 9, 64, 21, 7, 1.8, P);

  // 8. Front reading ledge treasures (y = 25..34, z = 27..35)
  drawCandleWithHolder(g, 18, 25, 31, 6, 1.8, P);
  fillBox(g, 29, 25, 28, 45, 25, 34, P.parchment, 'plaster');
  drawCylinderX(g, 28, 46, 26, 28, 1.4, P.parchmentEdge, 'plaster', P.endgrainDark, 'endgrain');
  fillBox(g, 37, 25, 27, 39, 28, 30, P.crimson, 'fabric');
  drawCap(g, 56, 25, 31, 2.1, P.glazeCobalt, 'glaze');
  drawCap(g, 56, 26, 31, 2.2, P.glazeCobalt, 'glaze');
  drawCap(g, 56, 27, 31, 1.4, P.brass, 'brass');
  drawBeam(g, [56, 27, 31], [62, 35, 33], 0.7, 0.55, P.featherCream, 'feather');
  drawBeam(g, [59, 31, 32], [63, 35, 33], 0.9, 0.55, P.featherCrimson, 'feather');

  return finishHomestead(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 3. `hom_armory_weapon_and_shield_rack` (2.20m x 0.90m x 2.00m)
 * Bolted oak-and-forged-iron player trophy armory rack displaying a fluted steel greatsword,
 * bearded iron battleaxe, laminated recurve bow + arrow quiver, and quartered heraldic
 * kite shield with brass boss and crimson/royal-blue livery.
 * Occupied bounds: x = 4..91 (88 vox), y = 0..79 (80 vox), z = 4..39 (36 vox).
 */
export function buildArmoryWeaponAndShieldRack(ctx = {}) {
  const id = 'hom_armory_weapon_and_shield_rack';
  const g = makeHomesteadGrid(96, 88, 44, [
    'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal',
    'brass', 'fabric', 'silk', 'fur', 'feather', 'plaster',
  ]);
  const P = makeHomesteadPalettes();

  // 1. Grounded slate leveling pads + wide bolted oak T-trestle feet (x = 4..91, z = 4..39)
  fillBox(g, 4, 0, 4, 91, 1, 39, P.slateXZ, 'ashlar');
  clearSafeBox(g, 16, 0, 4, 79, 1, 11);
  clearSafeBox(g, 16, 0, 32, 79, 1, 39);
  for (const tx of [4, 80]) {
    fillBox(g, tx, 2, 4, tx + 11, 5, 39, P.darkOakZY, 'timber');
    fillBox(g, tx, 0, 4, tx + 11, 6, 8, P.ironDark, 'iron');
    fillBox(g, tx, 0, 35, tx + 11, 6, 39, P.ironDark, 'iron');
    fillBox(g, tx + 2, 6, 6, tx + 3, 6, 7, P.brass, 'brass');
    fillBox(g, tx + 8, 6, 36, tx + 9, 6, 37, P.brass, 'brass');
  }
  fillBox(g, 12, 2, 12, 83, 10, 31, P.walnutXY, 'timber');
  fillBox(g, 14, 11, 13, 81, 11, 30, P.oakXZ, 'timber');
  fillBox(g, 14, 12, 29, 81, 13, 31, P.darkOakXY, 'timber');
  fillBox(g, 14, 12, 12, 81, 13, 14, P.darkOakXY, 'timber');
  for (const sx of [16, 46, 75]) {
    fillBox(g, sx, 3, 31, sx + 3, 10, 32, P.iron, 'iron');
    setSafe(g, sx + 1, 5, 32, P.brassBright, 'brass');
    setSafe(g, sx + 1, 8, 32, P.brassBright, 'brass');
  }

  // 2. Heavy bolted upright oak frame standards + diagonal braces + arched trophy header (y = 6..79)
  for (const px of [8, 82]) {
    fillBox(g, px, 6, 17, px + 5, 73, 25, P.darkOakZY, 'timber');
    drawBeam(g, [px + 2, 6, 7], [px + 2, 24, 18], 1.7, 1.4, P.oakZY, 'timber');
    drawBeam(g, [px + 2, 6, 36], [px + 2, 24, 24], 1.7, 1.4, P.oakZY, 'timber');
    for (const cy of [18, 42, 66]) {
      fillBox(g, px - 1, cy, 16, px + 6, cy + 2, 26, P.iron, 'iron');
      setSafe(g, px + 2, cy + 1, 26, P.brassBright, 'brass');
    }
    fillBox(g, px, 74, 18, px + 5, 76, 24, P.walnutXY, 'timber');
    fillBox(g, px + 1, 77, 19, px + 4, 79, 23, P.brass, 'brass');
    setSafe(g, px + 2, 79, 21, P.brassBright, 'brass');
  }

  fillBox(g, 13, 28, 18, 82, 32, 24, P.oakXY, 'timber');
  fillBox(g, 13, 52, 18, 82, 56, 24, P.oakXY, 'timber');
  fillBox(g, 13, 66, 18, 82, 71, 24, P.walnutXY, 'timber');
  // Exposed mitered endgrain beam-tenon ends on outer trestle uprights
  for (const cy of [29, 53, 67]) {
    fillBox(g, 8, cy, 19, 8, cy + 2, 23, P.endgrainDark, 'endgrain');
    fillBox(g, 87, cy, 19, 87, cy + 2, 23, P.endgrainDark, 'endgrain');
  }
  for (let x = 22; x <= 73; x += 1) {
    const nx = (x - 47.5) / 25.5;
    const archY = Math.round(71 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 8);
    fillBox(g, x, 71, 18, x, archY, 24, P.walnutXY, 'timber');
    if (archY >= 74) fillBox(g, x, archY - 1, 25, x, archY, 25, P.darkOakXY, 'timber');
  }
  fillBox(g, 45, 73, 25, 50, 77, 25, P.brass, 'brass');
  fillBox(g, 47, 74, 26, 48, 76, 26, P.brassBright, 'brass');
  // Rear cross-X forged timber bracing & armor straps
  drawBeam(g, [14, 12, 17], [81, 66, 17], 1.4, 1.4, P.darkOakXY, 'timber');
  drawBeam(g, [81, 12, 17], [14, 66, 17], 1.4, 1.4, P.darkOakXY, 'timber');
  fillBox(g, 45, 36, 16, 50, 42, 18, P.ironDark, 'iron');
  fillBox(g, 46, 38, 15, 49, 40, 15, P.brass, 'brass');

  // Twin short crimson heraldic pennant ribbons hung from crest shoulders
  for (const rx of [18, 75]) {
    fillBox(g, rx, 65, 24, rx + 2, 66, 26, P.brass, 'brass');
    fillBox(g, rx, 52, 26, rx + 2, 65, 26, (x, y) => (
      x === rx + 1 ? P.goldTrim(x, y, 26) : P.crimson(x, y, 26)
    ), 'silk');
    clearSafeBox(g, rx + 1, 52, 26, rx + 1, 54, 26);
  }

  // 3. Fluted Steel Greatsword (Left-Center, x = 26)
  const swX = 26;
  const swZ = 27;
  fillBox(g, swX - 2, 29, 23, swX + 2, 31, swZ + 1, P.ironDark, 'iron');
  fillBox(g, swX - 2, 53, 23, swX + 2, 55, swZ + 1, P.ironDark, 'iron');
  fillBox(g, swX - 3, 12, swZ - 2, swX + 3, 14, swZ + 2, P.walnutXZ, 'timber');
  for (let y = 14; y <= 57; y += 1) {
    const t = (y - 14) / 43;
    const halfW = t < 0.14 ? Math.max(1, Math.round(lerp(0.6, 2.5, t / 0.14))) : 2;
    fillBox(g, swX - halfW, y, swZ - 1, swX + halfW, y, swZ, P.steelBright, 'forged_metal');
    if (y >= 24 && y <= 53) {
      fillBox(g, swX, y, swZ, swX, y, swZ, P.steelFuller, 'iron');
    }
  }
  fillBox(g, swX - 9, 58, swZ - 1, swX + 9, 59, swZ + 1, P.iron, 'iron');
  fillBox(g, swX - 10, 59, swZ - 1, swX - 9, 60, swZ + 1, P.brassBright, 'brass');
  fillBox(g, swX + 9, 59, swZ - 1, swX + 10, 60, swZ + 1, P.brassBright, 'brass');
  fillBox(g, swX - 2, 57, swZ - 1, swX + 2, 60, swZ + 1, P.brass, 'brass');
  fillBox(g, swX - 1, 60, swZ - 1, swX + 1, 70, swZ + 1, P.leather, 'fur');
  fillBox(g, swX - 1, 64, swZ - 1, swX + 1, 65, swZ + 1, P.brass, 'brass');
  drawEllipsoid(g, swX, 72.5, swZ, 2.3, 2.1, 1.8, P.brassBright, 'brass');

  // 4. Bearded Forged-Iron Battleaxe (Center-Right, x = 62)
  const axX = 62;
  const axZ = 27;
  fillBox(g, axX - 2, 12, axZ - 2, axX + 2, 16, axZ + 2, P.ironDark, 'iron');
  fillBox(g, axX - 2, 29, 23, axX + 2, 31, axZ + 1, P.ironDark, 'iron');
  fillBox(g, axX - 2, 53, 23, axX + 2, 55, axZ + 1, P.ironDark, 'iron');
  fillBox(g, axX - 1, 14, axZ - 1, axX + 1, 70, axZ + 1, P.honeyOakXY, 'timber');
  fillBox(g, axX - 1, 22, axZ - 1, axX + 1, 32, axZ + 1, P.leatherDark, 'fur');
  fillBox(g, axX - 3, 59, axZ - 2, axX + 3, 66, axZ + 2, P.ironDark, 'iron');
  fillBox(g, axX - 2, 70, axZ - 1, axX + 2, 73, axZ + 1, P.forged, 'forged_metal');
  for (let x = axX - 11; x <= axX - 3; x += 1) {
    const t = (axX - 3 - x) / 8;
    const yLo = Math.round(lerp(59, 51, t * t));
    const yHi = Math.round(lerp(66, 68, t));
    const isEdge = x <= axX - 9;
    fillBox(g, x, yLo, axZ - 1, x, yHi, axZ + 1, isEdge ? P.steelBright : P.forged, 'forged_metal');
    if (x === axX - 6) fillBox(g, x, 61, axZ + 1, x + 1, 64, axZ + 1, P.brass, 'brass');
  }
  fillBox(g, axX + 3, 61, axZ - 1, axX + 6, 64, axZ + 1, P.iron, 'iron');
  fillBox(g, axX + 6, 62, axZ, axX + 9, 63, axZ, P.steelBright, 'forged_metal');

  // 5. Laminated Recurve Bow + Leather Quiver of Arrows (Far Right)
  const bx = 76;
  const bz = 30;
  fillBox(g, 81, 44, 24, 83, 46, bz, P.ironDark, 'iron');
  fillBox(g, bx, 44, bz - 1, 82, 46, bz + 1, P.iron, 'iron');
  drawBeam(g, [bx - 2, 44, bz], [bx + 3, 62, bz], 1.15, 0.9, P.yewBow, 'timber', { bendX: -2.0 });
  drawBeam(g, [bx + 3, 62, bz], [bx - 1, 68, bz], 0.9, 0.75, P.boneTip, 'plaster');
  drawBeam(g, [bx - 2, 44, bz], [bx + 3, 27, bz], 1.15, 0.9, P.yewBow, 'timber', { bendX: -2.0 });
  drawBeam(g, [bx + 3, 27, bz], [bx - 1, 21, bz], 0.9, 0.75, P.boneTip, 'plaster');
  fillBox(g, bx - 3, 41, bz - 1, bx, 47, bz + 1, P.leather, 'fur');
  fillBox(g, bx - 2, 21, bz, bx - 1, 68, bz, P.warpCream, 'fabric');

  const qx = 73;
  const qz = 19;
  for (let y = 12; y <= 31; y += 1) {
    const r = lerp(2.6, 3.5, (y - 12) / 19);
    const isBand = y === 13 || y === 22 || y === 31;
    drawCap(g, qx, y, qz, r, isBand ? P.brass : P.leather, isBand ? 'brass' : 'fur');
  }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([ox, oz], idx) => {
    const topY = 39 + (idx % 2) * 3;
    fillBox(g, qx + ox, 31, qz + oz, qx + ox, topY, qz + oz, P.honeyOakXY, 'timber');
    fillBox(g, qx + ox - 1, topY - 4, qz + oz, qx + ox + 1, topY - 1, qz + oz,
      idx % 2 === 0 ? P.featherCrimson : P.featherCream, 'feather');
    setSafe(g, qx + ox, topY + 1, qz + oz, P.steelBright, 'forged_metal');
  });

  // 6. Quartered Heraldic Kite Shield (Center-Left, x = 44, y = 20..55)
  const shX = 44;
  const shTop = 55;
  const shBot = 20;
  fillBox(g, shX - 4, 29, 24, shX + 4, 31, 32, P.ironDark, 'iron');
  fillBox(g, shX - 4, 52, 24, shX + 4, 54, 32, P.ironDark, 'iron');
  for (let y = shBot; y <= shTop; y += 1) {
    const t = (y - shBot) / (shTop - shBot);
    const halfW = t < 0.62
      ? Math.round(lerp(1.2, 11.5, Math.pow(t / 0.62, 0.72)))
      : Math.round(lerp(11.5, 9.2, Math.pow((t - 0.62) / 0.38, 1.4)));
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const curveZ = Math.round(34 - (dx * dx) / 68);
      const isRim = Math.abs(dx) >= halfW - 1 || y <= shBot + 2 || y >= shTop - 1;
      const isCross = Math.abs(dx) <= 1 || Math.abs(y - 42) <= 1;
      const isTopLeft = dx < 0 && y > 42;
      const isBotRight = dx > 0 && y < 42;
      let col;
      let mat;
      if (isRim) {
        const rivet = (y % 6 === 0 && Math.abs(dx) === halfW - 1) || (dx % 5 === 0 && y === shTop - 1);
        col = rivet ? P.brassBright : P.iron;
        mat = rivet ? 'brass' : 'iron';
      } else if (isCross) {
        col = P.brass;
        mat = 'brass';
      } else if (isTopLeft || isBotRight) {
        col = P.crimson;
        mat = 'silk';
      } else {
        // Bold royal-blue quarter with crisp ivory/gold heraldic diamond charge
        const qCx = dx < 0 ? -5.5 : 5.5;
        const qCy = y > 42 ? 48.5 : 33.5;
        const isCharge = Math.abs(dx - qCx) + Math.abs(y - qCy) <= 2.3;
        col = isCharge ? P.ivoryShield : P.indigo;
        mat = isCharge ? 'plaster' : 'silk';
      }
      setSafe(g, shX + dx, y, curveZ, col, mat);
      setSafe(g, shX + dx, y, curveZ - 1, P.darkOakXY, 'timber');
    }
  }
  drawEllipsoid(g, shX, 42, 34.5, 3.0, 3.0, 1.8, P.brassBright, 'brass');
  drawCap(g, shX, 42, 36, 1.2, P.brass, 'brass');

  return finishHomestead(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const HOMESTEAD_INTERIOR_A_BUILDERS = Object.freeze({
  hom_carved_oak_wardrobe_armoire: buildCarvedOakWardrobeArmoire,
  hom_scholar_arched_bookshelf: buildScholarArchedBookshelf,
  hom_armory_weapon_and_shield_rack: buildArmoryWeaponAndShieldRack,
});
