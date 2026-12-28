/**
 * @file src/content/packs/furnishings/tavern_and_hearth_furnishings/tavernSetA.js
 * Shared pure-JS micro-voxel craft helpers + hero furnishings 1-3 of
 * `pack_tavern_and_hearth_furnishings` (0.025m craft, zero Three.js imports):
 *   1. tvn_stone_hearth_roast_fireplace (~2.60m x 1.30m x 2.80m)
 *   2. tvn_oak_ale_tap_bar_counter (~3.20m x 1.30m x 1.50m)
 *   3. tvn_adventurer_war_map_table (~2.40m x 1.60m x 1.20m)
 *
 * Strictly canonical semantic materials (zero matte_voxel, zero static fluids),
 * 6-connected and grounded at y === 0 (rawPruned === 0) at LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_TAVERN_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 31) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function hash3(x, y, z, seed = 53) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 2147483647) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

function evalCol(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeTavernGrid(dimX, dimY, dimZ, materialKeys) {
  const clean = [...new Set(materialKeys)];
  for (const key of clean) {
    if (!CANONICAL_TAVERN_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_tavern_and_hearth_furnishings`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: clean,
  });
}

export function makeTavernPalettes() {
  return {
    // Timber: warm tavern oak, polished dark oak, walnut, barrel stave, pine
    oakXY: paint('timber', 0x7a4f2c, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakZY: paint('timber', 0x704728, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakXZ: paint('timber', 0x875832, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    darkOakXY: paint('timber', 0x4b2f1b, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    darkOakZY: paint('timber', 0x432917, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    darkOakXZ: paint('timber', 0x56361f, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    walnutXY: paint('timber', 0x3b2416, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.07 }),
    walnutZY: paint('timber', 0x331f13, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.07 }),
    walnutXZ: paint('timber', 0x442a1a, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.07 }),
    barrelStave: paint('timber', 0x8b5a2f, { plane: 'xz', plankW: 3, plankLen: 18, variance: 0.09 }),
    barrelDark: paint('timber', 0x694120, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.08 }),
    bark: paint('timber', 0x4d3422, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.11 }),
    birchBark: paint('timber', 0xc8bfa8, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    charLog: paint('timber', 0x2a1f18, { plane: 'xy', plankW: 2, plankLen: 12, variance: 0.10 }),
    endgrain: paint('endgrain', 0xb88a55, { variance: 0.08 }),
    endgrainLight: paint('endgrain', 0xd2b07d, { variance: 0.06 }),
    endgrainDark: paint('endgrain', 0x7c5430, { variance: 0.08 }),
    cork: paint('endgrain', 0xa67c52, { variance: 0.07 }),

    // Stone, cobble, ashlar, soot, slate & hearth tile
    cobbleXY: paint('ashlar', 0x7b756b, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.10 }),
    cobbleZY: paint('ashlar', 0x726c62, { plane: 'zy', courseH: 4, blockW: 8, variance: 0.10 }),
    cobbleXZ: paint('ashlar', 0x706a60, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.10 }),
    ashlarWarmXY: paint('ashlar', 0x918676, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.08 }),
    ashlarWarmZY: paint('ashlar', 0x877d6e, { plane: 'zy', courseH: 4, blockW: 8, variance: 0.08 }),
    ashlarLight: paint('ashlar', 0xa89d8b, { plane: 'xy', courseH: 4, blockW: 7, mortar: false, variance: 0.07 }),
    ashlarDark: paint('ashlar', 0x56514b, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.09 }),
    sootStone: paint('ashlar', 0x332e2b, { plane: 'xy', courseH: 4, blockW: 7, variance: 0.09 }),
    slateXZ: paint('ashlar', 0x454950, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.08 }),
    slateXY: paint('ashlar', 0x3e4249, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    chimneyTile: paint('tile', 0x824432, { plane: 'xz', courseH: 3, blockW: 6, variance: 0.09 }),
    chimneyTileDark: paint('tile', 0x623124, { plane: 'xy', courseH: 3, blockW: 6, variance: 0.08 }),

    // Metals (canonical: iron, forged_metal, brass)
    iron: paint('metal', 0x363a42, { variance: 0.07 }),
    ironDark: paint('metal', 0x22252b, { variance: 0.06 }),
    forged: paint('metal', 0x545963, { variance: 0.07 }),
    pewter: paint('metal', 0x9aa2ab, { variance: 0.06 }),
    steel: paint('metal', 0xbcc4ce, { variance: 0.05 }),
    brass: paint('metal', 0xc99636, { variance: 0.07 }),
    brassBright: paint('metal', 0xe2bc5a, { variance: 0.05 }),
    brassDark: paint('metal', 0x8c6422, { variance: 0.07 }),

    // Plaster: beeswax, foam, parchment, cream mattress/pillow (all channels <= 0xf0)
    wax: paint('plaster', 0xe2cda0, { plane: 'xy', variance: 0.06 }),
    waxDrip: paint('plaster', 0xcfb27c, { plane: 'xy', variance: 0.07 }),
    foam: paint('plaster', 0xeae2ce, { plane: 'xz', variance: 0.04 }),
    parchment: paint('plaster', 0xdfd1ae, { plane: 'xz', variance: 0.05 }),
    parchmentEdge: paint('plaster', 0xc6b48c, { plane: 'xy', variance: 0.06 }),
    creamCloth: paint('plaster', 0xdfd5be, { plane: 'xz', variance: 0.05 }),
    creamShadow: paint('plaster', 0xc4b79e, { plane: 'xz', variance: 0.05 }),
    pageCream: paint('plaster', 0xdcd0b6, { plane: 'xy', variance: 0.05 }),

    // Fabrics & silk
    crimson: paint('silk', 0x8c2428, { variance: 0.08 }),
    crimsonDark: paint('silk', 0x62181c, { variance: 0.07 }),
    crimsonBright: paint('silk', 0xb23236, { variance: 0.06 }),
    ochre: paint('silk', 0xc48b2e, { variance: 0.07 }),
    ochreDark: paint('silk', 0x98681f, { variance: 0.07 }),
    royalBlue: paint('silk', 0x264278, { variance: 0.08 }),
    royalBlueDark: paint('silk', 0x1b2e55, { variance: 0.07 }),
    forestBook: paint('silk', 0x295238, { variance: 0.07 }),
    plumBook: paint('silk', 0x5c2e5a, { variance: 0.07 }),
    goldTrim: paint('silk', 0xd8ab44, { variance: 0.05 }),
    linen: paint('plaster', 0xd2c8b2, { plane: 'xy', variance: 0.06 }),
    twine: paint('silk', 0xa88a56, { variance: 0.07 }),

    // Fur & hide
    furBrown: paint('fur', 0x6c482c, { variance: 0.10 }),
    furTip: paint('fur', 0x926846, { variance: 0.09 }),
    furDark: paint('fur', 0x452c1a, { variance: 0.08 }),

    // Glazed ceramics & potion bottles
    glazeCobalt: paint('glaze', 0x2f5a8c, { variance: 0.08 }),
    glazeRuby: paint('glaze', 0x9a2c38, { variance: 0.08 }),
    glazeAmber: paint('glaze', 0xb86e28, { variance: 0.08 }),
    glazeSage: paint('glaze', 0x4b7d5e, { variance: 0.08 }),
    glazePlum: paint('glaze', 0x6b3a72, { variance: 0.08 }),
    glazeOchre: paint('glaze', 0xc48f3a, { variance: 0.07 }),
    glazeCream: paint('glaze', 0xd8ceb4, { variance: 0.06 }),
    glazeSlate: paint('glaze', 0x4d5d6b, { variance: 0.07 }),

    // Glass bottles & lantern panes
    glassClear: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc6e2ea : 0xb0d0dc,
    glassAmber: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xba7c34 : 0x9c6424,
    glassOlive: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5c8244 : 0x486a34,
    glassRuby: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9e3444 : 0x822636,
    glassCobalt: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x3b6ca8 : 0x2d5488,

    // Foliage & dried lavender
    herbDark: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x31592d : 0x3f6b3a,
    herbMid: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x4c7a42 : 0x5c8c50,
    lavender: (x, y, z) => ((x + y * 2 + z) & 1) === 0 ? 0x7e5ca8 : 0x9a78c4,
    lavenderDark: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x5e4286 : 0x6f5098,

    // Emissive embers, candle flames & glowing potions
    emberCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffe07a : 0xffb83c,
    emberHot: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff7e20 : 0xf05216,
    emberDeep: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xd93814 : 0xb42610,
    flameCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffe68a : 0xffc44c,
    flameOuter: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff9a2a : 0xf0781c,
    glowCyan: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x38e8dc : 0x1fc2ca,
    glowEmerald: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x44e482 : 0x24bc62,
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

/**
 * Strictly 6-connected tapered beam using orthogonal axis stepping so diagonal
 * struts, chains, scroll legs, and lantern braces never break under pruning or LOD1.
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

export function drawLogHorizontal(g, cx, cy, z0, z1, r, barkFn, endFn, axis = 'z') {
  const ir = Math.ceil(r + 0.5);
  const a0 = Math.round(Math.min(z0, z1));
  const a1 = Math.round(Math.max(z0, z1));
  for (let a = a0; a <= a1; a += 1) {
    const isEnd = a === a0 || a === a1;
    for (let u = -ir; u <= ir; u += 1) {
      for (let v = -ir; v <= ir; v += 1) {
        const d = Math.hypot(u, v);
        if (d <= r + 0.15) {
          const col = isEnd ? endFn : barkFn;
          const mat = isEnd ? 'endgrain' : 'timber';
          if (axis === 'z') setSafe(g, cx + u, cy + v, a, col, mat);
          else setSafe(g, a, cy + v, cx + u, col, mat);
        }
      }
    }
  }
}

/**
 * Draw a cozy beeswax pillar candle with saucer holder, dripping wax tears, and
 * LOD1-surviving warm golden flame core.
 */
export function drawCandleWithHolder(g, cx, yBase, cz, height, radius, P, opts = {}) {
  const holderMat = opts.holderMat ?? 'brass';
  const holderFn = opts.holderFn ?? P.brass;
  // Scalloped saucer dish + raised socket collar
  drawCap(g, cx, yBase, cz, radius + 1.4, holderFn, holderMat);
  drawRing(g, cx, yBase + 1, cz, radius + 1.6, radius + 0.4, P.brassBright, holderMat);
  drawCap(g, cx, yBase + 1, cz, radius + 0.3, holderFn, holderMat);

  // Pillar wax body with organic vertical drips along side perimeter
  const waxTop = yBase + 1 + height;
  for (let y = yBase + 2; y <= waxTop; y += 1) {
    const shrink = y === waxTop ? 0.1 : 0;
    drawCap(g, cx, y, cz, radius - shrink, P.wax, 'plaster');
  }
  const dripDirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  dripDirs.forEach(([dx, dz], i) => {
    const dripLen = 2 + Math.floor(hash2(cx + i, cz, 71) * Math.max(2, height - 3));
    const rx = Math.round(cx + dx * radius);
    const rz = Math.round(cz + dz * radius);
    for (let k = 0; k < dripLen; k += 1) {
      setSafe(g, rx, waxTop - k, rz, P.waxDrip, 'plaster');
    }
  });

  // Short forged wick + plump warm golden flame (2x2 base for crisp LOD1 glow!)
  const fBase = waxTop + 1;
  fillBox(g, cx, fBase, cz, cx, fBase, cz, P.ironDark, 'iron');
  fillBox(g, cx, fBase + 1, cz, cx + 1, fBase + 2, cz + 1, P.flameOuter, 'emissive_rune');
  setSafe(g, cx, fBase + 1, cz, P.flameCore, 'emissive_rune');
  setSafe(g, cx, fBase + 2, cz, P.flameCore, 'emissive_rune');
  setSafe(g, cx, fBase + 3, cz, P.flameCore, 'emissive_rune');
}

/**
 * Draw a tavern stoneware or pewter tankard with curved handle and optional foamy head.
 */
export function drawTankard(g, cx, yBase, cz, height, r, bodyFn, bodyMat, P, opts = {}) {
  const bandFn = opts.bandFn ?? P.brass;
  const bandMat = opts.bandMat ?? 'brass';
  const dir = opts.handleDir ?? 1;
  for (let y = yBase; y < yBase + height; y += 1) {
    const taper = y === yBase ? 0.25 : 0;
    const isBand = y === yBase + 1 || y === yBase + height - 2;
    drawCap(g, cx, y, cz, r + taper, isBand ? bandFn : bodyFn, isBand ? bandMat : bodyMat);
  }
  // Curved mug handle (6-connected)
  const hx = Math.round(cx + dir * (Math.ceil(r) + 1));
  setSafe(g, hx - dir, yBase + height - 2, cz, bodyFn, bodyMat);
  setSafe(g, hx, yBase + height - 2, cz, bodyFn, bodyMat);
  for (let y = yBase + 1; y <= yBase + height - 2; y += 1) {
    setSafe(g, hx, y, cz, bodyFn, bodyMat);
  }
  setSafe(g, hx - dir, yBase + 1, cz, bodyFn, bodyMat);
  // Foamy poured head (creamy plaster foam, NEVER static water!)
  if (opts.foam !== false) {
    drawCap(g, cx, yBase + height, cz, r - 0.1, P.foam, 'plaster');
    setSafe(g, cx + (dir > 0 ? 1 : -1), yBase + height - 1, cz + 1, P.foam, 'plaster');
  }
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

export function finishTavern(id, g, ctx = {}, extra = {}) {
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

/**
 * 1. `tvn_stone_hearth_roast_fireplace` (~2.60m x 1.30m x 2.80m)
 * Arched cobblestone tavern hearth with glowing crackling ember logs, wrought-iron
 * swinging cauldron arm holding a dry cast-iron stew cauldron over a trivet, oak mantle
 * displaying pewter tankards & candle sconces, dried herb wreath, and stacked split firewood.
 */
export function buildStoneHearthRoastFireplace(ctx = {}) {
  const id = 'tvn_stone_hearth_roast_fireplace';
  const g = makeTavernGrid(112, 120, 60, [
    'ashlar', 'stone', 'timber', 'endgrain', 'iron', 'forged_metal',
    'brass', 'tile', 'emissive_rune', 'fabric', 'plaster', 'foliage',
  ]);
  const P = makeTavernPalettes();

  // 1. Grounded hearthstone apron slab (x = 4..107 = 104 vox = 2.60m, z = 4..55 = 52 vox = 1.30m)
  for (let z = 4; z <= 55; z += 1) {
    for (let x = 4; x <= 107; x += 1) {
      const dxCorner = Math.max(0, 12 - x, x - 99);
      const dzCorner = Math.max(0, z - 47);
      if (Math.hypot(dxCorner, dzCorner) > 8.2) continue;
      const isCurb = x <= 6 || x >= 105 || z >= 52 || Math.hypot(dxCorner, dzCorner) > 5.2;
      const col = isCurb ? P.cobbleXZ : P.ashlarDark;
      const mat = isCurb ? 'stone' : 'ashlar';
      for (let y = 0; y <= 2; y += 1) {
        setSafe(g, x, y, z, col, mat);
      }
    }
  }
  // Slightly raised ash bed inside firebox
  fillBox(g, 28, 2, 10, 83, 3, 35, P.sootStone, 'ashlar');

  // 2. Main cobblestone firebox cheeks & rear chimney mass (x = 8..103, z = 4..39, y = 3..61)
  fillBox(g, 8, 3, 4, 103, 61, 37, (x, y, z) => (
    z > 33 || x < 11 || x > 100
      ? (x < 12 || x > 99 ? P.cobbleZY(x, y, z) : P.cobbleXY(x, y, z))
      : P.cobbleXY(x, y, z)
  ), 'stone');

  // Alternating dressed corner quoins on front left & right edges
  for (let y = 3; y <= 55; y += 6) {
    const longQuoin = (Math.floor(y / 6) % 2) === 0;
    const qw = longQuoin ? 7 : 4;
    fillBox(g, 7, y, 33, 7 + qw, y + 4, 38, P.ashlarWarmXY, 'ashlar');
    fillBox(g, 104 - qw, y, 33, 104, y + 4, 38, P.ashlarWarmXY, 'ashlar');
    fillBox(g, 7, y, 4, 10, y + 4, 4 + qw, P.ashlarWarmZY, 'ashlar');
    fillBox(g, 101, y, 4, 104, y + 4, 4 + qw, P.ashlarWarmZY, 'ashlar');
  }

  // 3. Carve generous arched firebox opening (x = 29..82, z = 14..39)
  for (let x = 29; x <= 82; x += 1) {
    const nx = (x - 55.5) / 26.5;
    const archTop = Math.round(33 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 11);
    clearSafeBox(g, x, 4, 14, x, archTop, 39);
    // Soot-darkened interior walls & recessed back
    fillBox(g, x, 4, 12, x, archTop, 13, P.sootStone, 'ashlar');
    if (x === 29 || x === 82) {
      fillBox(g, x, 4, 13, x, archTop, 36, P.sootStone, 'ashlar');
    }
  }
  // Voussoir stone arch ring framing the firebox mouth + proud carved keystone
  for (let a = 0; a <= 48; a += 1) {
    const t = a / 48;
    const ang = Math.PI * (1 - t);
    const isKey = Math.abs(t - 0.5) < 0.06;
    const rOut = isKey ? 32.5 : 30.8;
    const rIn = 26.5;
    for (let r = rIn; r <= rOut; r += 0.6) {
      const vx = Math.round(55.5 + Math.cos(ang) * r);
      const vy = Math.round(33 + Math.sin(ang) * (r * 0.44 + (isKey ? 1.5 : 0)));
      const useLight = isKey || (Math.floor(a / 4) % 2) === 0;
      const zFront = isKey ? 39 : 38;
      fillBox(g, vx, vy, 35, vx, vy, zFront, useLight ? P.ashlarLight : P.ashlarWarmXY, 'ashlar');
    }
  }
  // Stone arch jamb pillars
  fillBox(g, 25, 3, 35, 29, 34, 38, P.ashlarWarmXY, 'ashlar');
  fillBox(g, 82, 3, 35, 86, 34, 38, P.ashlarWarmXY, 'ashlar');

  // 4. Recessed right-cheek firewood storage alcove packed with stacked split logs
  clearSafeBox(g, 89, 4, 16, 100, 25, 39);
  fillBox(g, 89, 3, 15, 100, 3, 38, P.ashlarDark, 'ashlar');
  const logRows = [
    { y: 6, xs: [91, 96], r: 2.3, birch: false },
    { y: 12, xs: [92, 97], r: 2.2, birch: true },
    { y: 17, xs: [91, 96], r: 2.2, birch: false },
    { y: 22, xs: [93, 97], r: 1.9, birch: true },
  ];
  for (const row of logRows) {
    for (const lx of row.xs) {
      drawLogHorizontal(
        g, lx, row.y, 17, 37, row.r,
        row.birch ? P.birchBark : P.bark,
        row.birch ? P.endgrainLight : P.endgrain,
        'z'
      );
    }
  }
  // Left-cheek iron fireplace poker & tongs hanging stand resting at y = 3
  fillBox(g, 13, 3, 41, 21, 4, 47, P.ironDark, 'iron');
  fillBox(g, 16, 5, 43, 18, 29, 45, P.forged, 'forged_metal');
  fillBox(g, 13, 27, 43, 21, 28, 45, P.brass, 'brass');
  drawBeam(g, [14, 5, 46], [14, 27, 45], 0.55, 0.55, P.iron, 'iron');
  drawBeam(g, [20, 5, 46], [20, 27, 45], 0.55, 0.55, P.iron, 'iron');
  setSafe(g, 17, 30, 44, P.brassBright, 'brass');

  // 5. Forged-iron andirons + glowing crackling ember bed & crossed firewood logs
  for (const ax of [42, 69]) {
    fillBox(g, ax - 1, 3, 20, ax + 1, 5, 33, P.forged, 'forged_metal');
    fillBox(g, ax - 1, 6, 31, ax + 1, 14, 33, P.iron, 'iron');
    drawCap(g, ax, 15, 32, 1.4, P.brass, 'brass');
    setSafe(g, ax, 16, 32, P.brassBright, 'brass');
  }
  // Glowing deep ember bed directly on hearth ash (y = 4..6)
  for (let z = 19; z <= 31; z += 1) {
    for (let x = 40; x <= 71; x += 1) {
      const dist = Math.hypot((x - 55.5) / 15.5, (z - 25) / 6.2);
      if (dist > 1.0) continue;
      const h = hash2(x, z, 19);
      const col = dist < 0.45 ? P.emberCore : dist < 0.78 ? P.emberHot : P.emberDeep;
      const topY = 4 + (h > 0.35 ? 1 : 0) + (dist < 0.55 && h > 0.55 ? 1 : 0);
      for (let y = 4; y <= topY; y += 1) {
        setSafe(g, x, y, z, col, 'emissive_rune');
      }
    }
  }
  // Crossed charred oak hearth logs atop embers
  drawBeam(g, [42, 6, 22], [68, 9, 28], 2.0, 1.8, P.charLog, 'timber');
  drawBeam(g, [43, 9, 28], [67, 6, 22], 1.9, 1.9, P.charLog, 'timber');
  drawBeam(g, [48, 8, 25], [63, 12, 23], 1.6, 1.4, P.bark, 'timber');
  // Exposed glowing log split faces & flickering tongues of fire (2+ vox thick!)
  const tongues = [
    { x: 51, z: 24, h: 10 },
    { x: 55, z: 25, h: 13 },
    { x: 59, z: 24, h: 11 },
    { x: 53, z: 27, h: 8 },
    { x: 57, z: 26, h: 9 },
  ];
  for (const fl of tongues) {
    let prevX = fl.x;
    for (let dy = 0; dy < fl.h; dy += 1) {
      const t = dy / fl.h;
      const r = t < 0.55 ? 1.7 : t < 0.8 ? 1.15 : 0.75;
      const sway = Math.round(Math.sin(dy * 0.6 + fl.x) * 0.55);
      const curX = fl.x + sway;
      const col = t < 0.4 ? P.emberCore : t < 0.78 ? P.emberHot : P.emberDeep;
      // Bridge horizontal sway step orthogonally so flame tips stay 6-connected.
      if (curX !== prevX) {
        setSafe(g, prevX, 8 + dy, fl.z, col, 'emissive_rune');
      }
      drawCap(g, curX, 8 + dy, fl.z, r, col, 'emissive_rune');
      prevX = curX;
    }
  }

  // 6. Wrought-iron swinging cauldron crane arm + dry cast-iron stew cauldron on trivet
  // Wall mounting pintle brackets & vertical crane post on left jamb
  fillBox(g, 29, 10, 23, 33, 12, 27, P.forged, 'forged_metal');
  fillBox(g, 29, 32, 23, 33, 34, 27, P.forged, 'forged_metal');
  fillBox(g, 32, 4, 24, 34, 35, 26, P.iron, 'iron');
  // Horizontal swinging arm + diagonal brace extending to hearth center (x = 55)
  fillBox(g, 33, 33, 24, 57, 35, 26, P.iron, 'iron');
  drawBeam(g, [33, 18, 25], [50, 34, 25], 0.9, 0.9, P.forged, 'forged_metal');
  setSafe(g, 57, 34, 25, P.brassBright, 'brass');
  // Heavy 2x2 forged hanging chain descending from arm down to cauldron bail handle
  fillBox(g, 55, 24, 24, 56, 33, 25, P.forged, 'forged_metal');
  fillBox(g, 51, 23, 24, 60, 24, 25, P.iron, 'iron');
  // Cast-iron cauldron shell (dry empty shell with soot interior & brass rivets — zero water!)
  const cX = 55.5;
  const cZ = 25;
  for (let y = 13; y <= 22; y += 1) {
    const t = (y - 13) / 9;
    const r = t < 0.2 ? lerp(4.2, 6.2, t / 0.2) : t < 0.8 ? 6.4 - Math.pow((t - 0.5) * 1.4, 2) * 1.1 : lerp(5.7, 6.8, (t - 0.8) / 0.2);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15 && (y <= 15 || d >= r - 1.35)) {
          setSafe(g, cX + dx, y, cZ + dz, y === 22 ? P.forged : P.iron, y === 22 ? 'forged_metal' : 'iron');
        }
      }
    }
  }
  // Cauldron iron bail lugs & brass rivet collar
  fillBox(g, 49, 21, 24, 51, 23, 26, P.brass, 'brass');
  fillBox(g, 60, 21, 24, 62, 23, 26, P.brass, 'brass');
  // Three forged-iron cauldron trivet legs grounded cleanly onto firebox stone bed y = 4
  for (let i = 0; i < 3; i += 1) {
    const ang = (i / 3) * Math.PI * 2 + 0.3;
    const lx = cX + Math.cos(ang) * 5.2;
    const lz = cZ + Math.sin(ang) * 5.2;
    drawBeam(g, [lx, 13, lz], [lx + Math.cos(ang) * 1.4, 4, lz + Math.sin(ang) * 1.4], 0.85, 0.85, P.ironDark, 'iron');
  }

  // 7. Carved dark-oak mantlepiece (y = 54..61, x = 6..105, z = 12..44) with corbel brackets
  for (const cx of [14, 34, 77, 97]) {
    fillBox(g, cx - 2, 46, 36, cx + 2, 54, 41, P.darkOakZY, 'timber');
    fillBox(g, cx - 2, 50, 38, cx + 2, 54, 43, P.darkOakZY, 'timber');
    setSafe(g, cx, 47, 41, P.brass, 'brass');
  }
  fillBox(g, 7, 55, 13, 104, 57, 42, P.darkOakXY, 'timber');
  fillBox(g, 6, 58, 12, 105, 61, 44, P.darkOakXZ, 'timber');
  fillBox(g, 6, 58, 44, 105, 61, 44, P.endgrainDark, 'endgrain');
  fillBox(g, 6, 58, 12, 6, 61, 44, P.endgrainDark, 'endgrain');
  fillBox(g, 105, 58, 12, 105, 61, 44, P.endgrainDark, 'endgrain');

  // Mantle displays: twin beeswax candles, pewter tankards & draped crimson hearth cloth
  drawCandleWithHolder(g, 17, 62, 36, 9, 2.0, P);
  drawCandleWithHolder(g, 94, 62, 36, 8, 2.0, P);
  drawTankard(g, 30, 62, 37, 6, 2.1, P.pewter, 'forged_metal', P, { handleDir: 1, foam: false });
  drawTankard(g, 38, 62, 35, 5, 1.9, P.pewter, 'forged_metal', P, { handleDir: -1, foam: false });
  drawTankard(g, 76, 62, 36, 6, 2.0, P.pewter, 'forged_metal', P, { handleDir: 1, foam: false });
  // Small folded crimson runner hanging over right mantle corner
  for (let x = 80; x <= 88; x += 1) {
    const isTrim = x === 80 || x === 88;
    fillBox(g, x, 62, 34, x, 62, 44, isTrim ? P.brass : P.crimson, isTrim ? 'brass' : 'fabric');
    fillBox(g, x, 53, 45, x, 62, 45, isTrim ? P.brass : P.crimsonDark, isTrim ? 'brass' : 'fabric');
  }

  // 8. Tapered cobblestone chimney breast (y = 62..111 -> exact 2.80m!)
  for (let y = 62; y <= 105; y += 1) {
    const t = (y - 62) / 43;
    const x0 = Math.round(lerp(16, 30, Math.min(1, t * 1.15)));
    const x1 = Math.round(lerp(95, 81, Math.min(1, t * 1.15)));
    const z1 = Math.round(lerp(33, 27, Math.min(1, t * 1.15)));
    fillBox(g, x0, y, 4, x1, y, z1, (x, yy, z) => (
      x === x0 || x === x1 ? P.cobbleZY(x, yy, z) : P.cobbleXY(x, yy, z)
    ), 'stone');
    // Subtle corner ashlar accent quoins
    if ((Math.floor(y / 5) % 2) === 0) {
      fillBox(g, x0, y, z1 - 2, x0 + 3, y, z1, P.ashlarWarmXY, 'ashlar');
      fillBox(g, x1 - 3, y, z1 - 2, x1, y, z1, P.ashlarWarmXY, 'ashlar');
    }
  }

  // Herb & laurel hearth wreath hung proudly on chimney breast front (center x = 56, y = 78)
  const wY = 79;
  const wZ = 31;
  for (let a = 0; a < 48; a += 1) {
    const ang = (a / 48) * Math.PI * 2;
    const wx = Math.round(55.5 + Math.cos(ang) * 9.5);
    const wy = Math.round(wY + Math.sin(ang) * 8.5);
    drawEllipsoid(g, wx, wy, wZ, 2.0, 2.0, 1.4, (a & 1) === 0 ? P.herbDark : P.herbMid, 'foliage');
    if (a % 12 === 0) setSafe(g, wx, wy, wZ + 1, P.crimsonBright, 'fabric');
  }
  // Crimson ribbon bow & tails at wreath bottom
  fillBox(g, 52, wY - 10, wZ + 1, 59, wY - 7, wZ + 2, P.crimson, 'fabric');
  fillBox(g, 53, wY - 13, wZ + 1, 54, wY - 10, wZ + 1, P.crimsonDark, 'fabric');
  fillBox(g, 57, wY - 13, wZ + 1, 58, wY - 10, wZ + 1, P.crimsonDark, 'fabric');
  // Discreet top iron peg mounting wreath to chimney stone so cobble shows cleanly inside ring
  fillBox(g, 55, wY + 8, 28, 56, wY + 10, wZ + 1, P.ironDark, 'iron');
  fillBox(g, 54, wY + 7, 29, 57, wY + 9, wZ, P.forged, 'forged_metal');

  // Stepped stone & terracotta tile chimney crown cornice peaking at y = 111 (2.80m!)
  fillBox(g, 28, 105, 4, 83, 107, 29, P.ashlarWarmXY, 'ashlar');
  fillBox(g, 26, 108, 4, 85, 110, 31, P.chimneyTileDark, 'tile');
  fillBox(g, 27, 111, 5, 84, 111, 30, P.chimneyTile, 'tile');
  // Hollow dark chimney flue recessed inside top crown
  clearSafeBox(g, 36, 107, 10, 75, 111, 22);
  fillBox(g, 36, 106, 10, 75, 106, 22, P.sootStone, 'ashlar');

  return finishTavern(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 2. `tvn_oak_ale_tap_bar_counter` (~3.20m x 1.30m x 1.50m)
 * Polished dark-oak pub bar counter with gleaming brass foot-rail, twin iron-hooped oak
 * ale kegs mounted on notched cradles with brass taps, foamy-rimmed tankards, back-bar
 * timber bottle shelf stocked with translucent bottles, brass lantern & crimson bar towel.
 */
export function buildOakAleTapBarCounter(ctx = {}) {
  const id = 'tvn_oak_ale_tap_bar_counter';
  const g = makeTavernGrid(136, 68, 60, [
    'timber', 'endgrain', 'iron', 'forged_metal', 'brass',
    'glaze', 'glass', 'fabric', 'plaster', 'ashlar', 'emissive_rune',
  ]);
  const P = makeTavernPalettes();

  // 1. Grounded slate toe-kick plinth (x = 4..131 = 128 vox = 3.20m, z = 4..44)
  fillBox(g, 4, 0, 12, 131, 2, 43, P.slateXZ, 'ashlar');
  // Back-bar lower support apron grounded at y = 0..2
  fillBox(g, 44, 0, 4, 91, 2, 12, P.slateXZ, 'ashlar');

  // 2. Dark-oak panelled bar counter carcass (y = 3..37, x = 5..130, z = 13..42)
  fillBox(g, 5, 3, 13, 130, 37, 42, (x, y, z) => (
    x <= 6 || x >= 129 ? P.darkOakZY(x, y, z) : P.darkOakXY(x, y, z)
  ), 'timber');
  // Hollow rear bartender shelf cavity carved into back face (z = 13..24, y = 7..34)
  clearSafeBox(g, 11, 7, 13, 124, 34, 23);
  // Mid rear utility shelf (y = 18..19) stocked with folded linen & spare ceramic crocks
  fillBox(g, 11, 18, 13, 124, 19, 24, P.oakXZ, 'timber');
  fillBox(g, 18, 20, 15, 29, 22, 22, P.linen, 'fabric');
  fillBox(g, 38, 20, 16, 46, 26, 22, P.glazeSlate, 'glaze');
  fillBox(g, 88, 20, 16, 95, 25, 22, P.glazeOchre, 'glaze');
  drawTankard(g, 108, 20, 19, 5, 2.0, P.pewter, 'forged_metal', P, { handleDir: 1, foam: false });
  drawTankard(g, 116, 20, 19, 5, 2.0, P.glazeAmber, 'glaze', P, { handleDir: -1, foam: false });

  // Carved front-facing raised oak panels + fluted pilasters + brass corner rivets
  const pilasterXs = [6, 36, 66, 96, 125];
  for (const px of pilasterXs) {
    fillBox(g, px, 3, 42, px + 4, 37, 44, P.walnutXY, 'timber');
    fillBox(g, px + 1, 5, 45, px + 3, 6, 45, P.brass, 'brass');
    fillBox(g, px + 1, 34, 45, px + 3, 35, 45, P.brass, 'brass');
  }
  const panelSpans = [[12, 34], [42, 64], [72, 94], [102, 123]];
  for (const [x0, x1] of panelSpans) {
    fillBox(g, x0, 8, 43, x1, 32, 43, P.oakXY, 'timber');
    fillBox(g, x0 + 2, 10, 44, x1 - 2, 30, 44, P.darkOakXY, 'timber');
    // Brass diamond escutcheon stud centered in each panel
    const mx = Math.round((x0 + x1) * 0.5);
    fillBox(g, mx - 1, 19, 45, mx + 1, 21, 45, P.brass, 'brass');
  }

  // 3. Gleaming brass foot-rail running full counter front (z = 52..55 -> total depth 1.30m!)
  const railZ = 53;
  fillBox(g, 8, 6, railZ - 1, 127, 8, railZ + 1, P.brassBright, 'brass');
  for (const bx of [14, 48, 86, 120]) {
    // Grounded iron bracket posts + diagonal arm tied rigidly to bar plinth
    fillBox(g, bx - 1, 0, railZ - 1, bx + 1, 9, railZ + 1, P.ironDark, 'iron');
    fillBox(g, bx - 1, 1, 43, bx + 1, 3, railZ - 1, P.ironDark, 'iron');
    drawBeam(g, [bx, 11, 43], [bx, 7, railZ - 1], 0.9, 0.9, P.forged, 'forged_metal');
    fillBox(g, bx - 2, 5, railZ - 2, bx + 2, 9, railZ + 2, P.brass, 'brass');
  }
  // Ornate brass rail end-caps
  fillBox(g, 6, 5, railZ - 2, 7, 9, railZ + 2, P.brass, 'brass');
  fillBox(g, 128, 5, railZ - 2, 129, 9, railZ + 2, P.brass, 'brass');

  // 4. Thick polished dark-oak bar tabletop (y = 38..40, overhanging x = 4..131, z = 12..46)
  fillBox(g, 4, 38, 12, 131, 40, 46, P.oakXZ, 'timber');
  fillBox(g, 4, 39, 13, 131, 40, 45, P.darkOakXZ, 'timber');
  fillBox(g, 4, 38, 46, 131, 40, 46, P.endgrainDark, 'endgrain');
  fillBox(g, 4, 38, 12, 4, 40, 46, P.endgrainDark, 'endgrain');
  fillBox(g, 131, 38, 12, 131, 40, 46, P.endgrainDark, 'endgrain');
  // Draped crimson woven bar towel hanging gently over front center edge
  for (let x = 58; x <= 70; x += 1) {
    const isTrim = x <= 59 || x >= 69;
    fillBox(g, x, 41, 35, x, 41, 47, isTrim ? P.brass : P.crimson, isTrim ? 'brass' : 'fabric');
    fillBox(g, x, 31, 47, x, 40, 47, isTrim ? P.brass : P.crimsonDark, isTrim ? 'brass' : 'fabric');
  }

  // 5. Twin iron-hooped oak ale kegs on notched curved cradles (left & right counter ends)
  function drawAleKeg(cx, zFront, zBack) {
    const len = zFront - zBack;
    // Notched cradle legs seated flat at y = 41..46
    for (const cz of [zBack + 4, zFront - 4]) {
      fillBox(g, cx - 9, 41, cz - 1, cx + 9, 45, cz + 1, P.walnutXY, 'timber');
      // Raised saddle cheeks
      fillBox(g, cx - 9, 46, cz - 1, cx - 6, 48, cz + 1, P.walnutXY, 'timber');
      fillBox(g, cx + 6, 46, cz - 1, cx + 9, 48, cz + 1, P.walnutXY, 'timber');
    }
    // Horizontal barrel body (center y = 51, max belly radius 7.5 -> top y = 59 = 1.50m!)
    for (let z = zBack; z <= zFront; z += 1) {
      const t = (z - zBack) / len;
      const bulge = Math.sin(t * Math.PI);
      const r = lerp(5.9, 7.6, bulge);
      const isHead = z === zBack || z === zFront;
      const isHoop = z === zBack + 2 || z === zBack + 6 || z === zFront - 6 || z === zFront - 2;
      const ir = Math.ceil(r + 0.5);
      for (let dy = -ir; dy <= ir; dy += 1) {
        for (let dx = -ir; dx <= ir; dx += 1) {
          const d = Math.hypot(dx, dy);
          if (d <= r + 0.15) {
            if (isHoop && d >= r - 1.1) {
              setSafe(g, cx + dx, 51 + dy, z, P.ironDark, 'iron');
            } else if (isHead) {
              setSafe(g, cx + dx, 51 + dy, z, d > r - 0.85 ? P.barrelDark : P.endgrain, d > r - 0.85 ? 'timber' : 'endgrain');
            } else {
              setSafe(g, cx + dx, 51 + dy, z, P.barrelStave, 'timber');
            }
          }
        }
      }
    }
    // Brass spigot tap extending cleanly out front head (y = 48, zFront + 1..zFront + 5)
    fillBox(g, cx - 1, 47, zFront, cx + 1, 49, zFront + 4, P.brass, 'brass');
    fillBox(g, cx, 45, zFront + 3, cx, 47, zFront + 4, P.brassBright, 'brass');
    fillBox(g, cx - 2, 50, zFront + 3, cx + 2, 51, zFront + 3, P.brassBright, 'brass');
    // Top wooden bung plug
    fillBox(g, cx - 1, 58, Math.round((zFront + zBack) * 0.5) - 1, cx + 1, 59, Math.round((zFront + zBack) * 0.5) + 1, P.cork, 'endgrain');
    // Small notched timber drip tray below spigot
    fillBox(g, cx - 5, 41, zFront + 1, cx + 5, 41, zFront + 6, P.walnutXZ, 'timber');
  }
  drawAleKeg(22, 34, 15);
  drawAleKeg(113, 34, 15);

  // 6. Foamy-rimmed tavern tankards clustered across the serving counter (y = 41)
  drawTankard(g, 22, 42, 38, 6, 2.1, P.pewter, 'forged_metal', P, { handleDir: 1, foam: true });
  drawTankard(g, 38, 41, 40, 6, 2.0, P.glazeCobalt, 'glaze', P, { handleDir: -1, foam: true });
  drawTankard(g, 48, 41, 36, 6, 2.0, P.glazeOchre, 'glaze', P, { handleDir: 1, foam: true });
  drawTankard(g, 87, 41, 37, 6, 2.1, P.glazeSage, 'glaze', P, { handleDir: -1, foam: true });
  drawTankard(g, 113, 42, 38, 6, 2.1, P.pewter, 'forged_metal', P, { handleDir: -1, foam: true });

  // 7. Back-bar timber bottle shelf between the twin kegs (x = 44..91, z = 4..16, y = 3..59)
  fillBox(g, 44, 3, 4, 91, 58, 7, P.walnutXY, 'timber');
  fillBox(g, 44, 3, 4, 46, 58, 16, P.walnutZY, 'timber');
  fillBox(g, 89, 3, 4, 91, 58, 16, P.walnutZY, 'timber');
  // Crown trim rail & 2 bottle display shelves at y = 41 & y = 50
  fillBox(g, 43, 57, 4, 92, 59, 16, P.darkOakXZ, 'timber');
  fillBox(g, 45, 41, 7, 90, 42, 16, P.oakXZ, 'timber');
  fillBox(g, 45, 50, 7, 90, 51, 16, P.oakXZ, 'timber');
  // Slender brass keeper guard rails resting cleanly low so colorful bottle bellies read clearly
  fillBox(g, 46, 43, 16, 89, 43, 16, P.brass, 'brass');
  fillBox(g, 46, 52, 16, 89, 52, 16, P.brass, 'brass');
  // Stock colorful translucent glass bottles & glazed crocks across both tiers
  const lowerBottles = [
    { x: 50, h: 6, r: 1.5, fn: P.glassAmber, mat: 'glass' },
    { x: 56, h: 7, r: 1.6, fn: P.glassOlive, mat: 'glass' },
    { x: 63, h: 6, r: 1.8, fn: P.glazeRuby, mat: 'glaze' },
    { x: 70, h: 7, r: 1.5, fn: P.glassCobalt, mat: 'glass' },
    { x: 77, h: 6, r: 1.7, fn: P.glassAmber, mat: 'glass' },
    { x: 84, h: 5, r: 1.6, fn: P.glazeCream, mat: 'glaze' },
  ];
  for (const b of lowerBottles) {
    for (let y = 43; y < 43 + b.h - 2; y += 1) {
      drawCap(g, b.x, y, 12, b.r, b.fn, b.mat);
    }
    drawCap(g, b.x, 43 + b.h - 2, 12, 1.0, b.fn, b.mat);
    drawCap(g, b.x, 43 + b.h - 1, 12, 0.85, P.cork, 'endgrain');
  }
  const upperBottles = [
    { x: 51, h: 4, fn: P.glassRuby, mat: 'glass' },
    { x: 58, h: 4, fn: P.glassAmber, mat: 'glass' },
    { x: 66, h: 4, fn: P.glassOlive, mat: 'glass' },
    { x: 74, h: 4, fn: P.glassCobalt, mat: 'glass' },
    { x: 82, h: 4, fn: P.glazePlum, mat: 'glaze' },
  ];
  for (const b of upperBottles) {
    for (let y = 52; y < 52 + b.h - 1; y += 1) {
      drawCap(g, b.x, y, 12, 1.5, b.fn, b.mat);
    }
    setSafe(g, b.x, 52 + b.h - 1, 12, P.cork, 'endgrain');
  }

  // 8. Warm brass tavern bar lantern + last-orders service bell on center counter
  const lX = 69;
  const lZ = 27;
  fillBox(g, lX - 3, 41, lZ - 3, lX + 3, 42, lZ + 3, P.brass, 'brass');
  fillBox(g, lX - 1, 43, lZ - 1, lX + 1, 48, lZ + 1, P.flameCore, 'emissive_rune');
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, lX + ox, 43, lZ + oz, lX + ox, 49, lZ + oz, P.brass, 'brass');
  }
  fillBox(g, lX - 3, 49, lZ - 3, lX + 3, 50, lZ + 3, P.brassBright, 'brass');
  fillBox(g, lX - 2, 51, lZ - 2, lX + 2, 51, lZ + 2, P.brass, 'brass');
  fillBox(g, lX - 1, 52, lZ - 1, lX + 1, 52, lZ + 1, P.brassBright, 'brass');
  // Brass call bell
  drawCap(g, 58, 41, 29, 2.2, P.ironDark, 'iron');
  drawCap(g, 58, 42, 29, 1.8, P.brassBright, 'brass');
  setSafe(g, 58, 43, 29, P.brass, 'brass');
  setSafe(g, 58, 44, 29, P.brassBright, 'brass');

  return finishTavern(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 3. `tvn_adventurer_war_map_table` (~2.40m x 1.60m x 1.20m)
 * Heavy carved oak strategy table spread with a 2-vox thick parchment world-map scroll
 * (painted continents, mountains & sea), brass compass dividers, carved crimson & blue
 * pawn pieces, pinned steel dagger, inkwell & glowing brass candle lantern.
 */
export function buildAdventurerWarMapTable(ctx = {}) {
  const id = 'tvn_adventurer_war_map_table';
  const g = makeTavernGrid(104, 56, 72, [
    'timber', 'endgrain', 'iron', 'forged_metal', 'brass',
    'fabric', 'silk', 'plaster', 'glass', 'emissive_rune', 'glaze',
  ]);
  const P = makeTavernPalettes();

  // 1. Heavy carved oak trestle bases shod in forged-iron floor shoes (y = 0..29)
  for (const tx of [22, 81]) {
    // Wide flared runner foot beam (z = 11..60)
    fillBox(g, tx - 3, 0, 11, tx + 3, 3, 60, P.darkOakZY, 'timber');
    fillBox(g, tx - 4, 0, 10, tx + 4, 4, 14, P.ironDark, 'iron');
    fillBox(g, tx - 4, 0, 57, tx + 4, 4, 61, P.ironDark, 'iron');
    // Stepped carved plinth & thick square pedestal columns
    fillBox(g, tx - 3, 4, 18, tx + 3, 6, 53, P.walnutZY, 'timber');
    fillBox(g, tx - 4, 7, 22, tx + 4, 26, 29, P.darkOakXY, 'timber');
    fillBox(g, tx - 4, 7, 42, tx + 4, 26, 49, P.darkOakXY, 'timber');
    // Decorative brass band collars on pedestal shafts
    fillBox(g, tx - 5, 16, 21, tx + 5, 17, 30, P.brass, 'brass');
    fillBox(g, tx - 5, 16, 41, tx + 5, 17, 50, P.brass, 'brass');
    // Upper corbel bolster beam under tabletop
    fillBox(g, tx - 4, 26, 12, tx + 4, 29, 59, P.walnutZY, 'timber');
    // Lower mortise cross-rail bridging the twin pedestal columns to lock the stretcher
    fillBox(g, tx - 3, 9, 28, tx + 3, 15, 43, P.walnutZY, 'timber');
  }
  // Central mortise-wedged oak stretcher beam bridging both trestles
  fillBox(g, 16, 10, 32, 87, 14, 39, P.oakXY, 'timber');
  fillBox(g, 15, 9, 34, 16, 15, 37, P.endgrainDark, 'endgrain');
  fillBox(g, 87, 9, 34, 88, 15, 37, P.endgrainDark, 'endgrain');

  // 2. Heavy bevelled oak tabletop (x = 4..99 = 96 vox = 2.40m, z = 4..67 = 64 vox = 1.60m)
  fillBox(g, 8, 25, 10, 95, 29, 61, P.walnutXY, 'timber');
  // Front & back recessed map drawers with brass drop-pulls
  for (const dx of [32, 58]) {
    fillBox(g, dx, 26, 62, dx + 13, 28, 62, P.oakXY, 'timber');
    fillBox(g, dx + 5, 27, 63, dx + 8, 27, 63, P.brassBright, 'brass');
  }
  fillBox(g, 5, 30, 5, 98, 30, 66, P.darkOakXZ, 'timber');
  fillBox(g, 4, 31, 4, 99, 33, 67, P.oakXZ, 'timber');
  // Endgrain mitered table ends
  fillBox(g, 4, 31, 4, 4, 33, 67, P.endgrainDark, 'endgrain');
  fillBox(g, 99, 31, 4, 99, 33, 67, P.endgrainDark, 'endgrain');
  // Ornate brass corner brackets with iron rivet studs
  for (const [cx, sx] of [[4, 1], [99, -1]]) {
    for (const [cz, sz] of [[4, 1], [67, -1]]) {
      fillBox(g, cx, 31, cz, cx + sx * 6, 34, cz + sz * 1, P.brass, 'brass');
      fillBox(g, cx, 31, cz, cx + sx * 1, 34, cz + sz * 6, P.brass, 'brass');
      setSafe(g, cx + sx * 4, 34, cz + sz, P.ironDark, 'iron');
      setSafe(g, cx + sx, 34, cz + sz * 4, P.ironDark, 'iron');
    }
  }

  // 3. Stitched crimson & ochre fabric table runner beneath the map
  fillBox(g, 14, 34, 6, 89, 34, 65, (x, y, z) => (
    z <= 7 || z >= 64 || x <= 15 || x >= 88 ? P.ochre(x, y, z) : P.crimson(x, y, z)
  ), 'fabric');
  // Short front & rear runner overhangs (z = 4 & 67)
  fillBox(g, 28, 25, 4, 75, 34, 4, (x, y) => (
    y === 25 || x === 28 || x === 75 ? P.ochre(x, y, 4) : P.crimsonDark(x, y, 4)
  ), 'fabric');
  fillBox(g, 28, 25, 67, 75, 34, 67, (x, y) => (
    y === 25 || x === 28 || x === 75 ? P.ochre(x, y, 67) : P.crimsonDark(x, y, 67)
  ), 'fabric');

  // 4. 2-voxel-thick parchment world-map scroll (y = 34..35, x = 18..85, z = 13..57)
  for (let z = 13; z <= 57; z += 1) {
    for (let x = 18; x <= 85; x += 1) {
      const u = (x - 18) / 67;
      const v = (z - 13) / 44;
      const isBorder = x <= 19 || x >= 84 || z <= 14 || z >= 56;
      // Procedural fantasy continent coastline shape
      const islandA = Math.hypot((u - 0.36) * 1.45, (v - 0.48) * 1.3) - 0.28 + Math.sin(u * 14) * 0.045 + Math.cos(v * 11) * 0.04;
      const islandB = Math.hypot((u - 0.72) * 1.5, (v - 0.42) * 1.25) - 0.22 + Math.cos(u * 16 + v * 7) * 0.04;
      const land = Math.min(islandA, islandB);
      let col;
      if (isBorder) {
        col = 0x9c7b4e;
      } else if (land > 0.04) {
        // Painted cartography sea (subtle muted teal-blue parchment wash)
        const waveLine = Math.abs(Math.sin(u * 26 + v * 18)) > 0.92;
        col = land < 0.09 ? 0x6ea0aa : (waveLine ? 0x456e80 : 0x528090);
      } else if (land > -0.025) {
        col = 0xd6bd8a; // Sandy coast
      } else if (Math.abs(u - 0.34) < 0.08 && v > 0.30 && v < 0.56) {
        col = (x + z) % 2 === 0 ? 0x7c6044 : 0x967a5c; // Mountain ridge hatching
      } else if (u > 0.65 && u < 0.78 && v > 0.36 && v < 0.52) {
        col = 0x5e7c4c; // Eastern woodland
      } else {
        col = P.parchment(x, 35, z);
      }
      // Subtle compass rose crosshair in bottom-left ocean
      const cu = x - 26;
      const cv = z - 48;
      if (!isBorder && (Math.abs(cu) <= 4 && cv === 0 || Math.abs(cv) <= 4 && cu === 0)) {
        col = 0xb88432;
      }
      // Dashed crimson trade route trail between islands
      if (!isBorder && Math.abs(z - (33 + Math.sin(u * 8) * 3)) < 0.7 && u > 0.35 && u < 0.70 && (Math.floor(x / 3) & 1) === 0) {
        col = 0xa82e28;
      }
      // Paint topography on BOTH y=34 (even, sampled by LOD1) and y=35 so map survives LOD1 crisply!
      setSafe(g, x, 34, z, col, 'plaster');
      setSafe(g, x, 35, z, col, 'plaster');
    }
  }
  // Rolled scroll cylinders along left & right edges (x = 15..18 & 85..88)
  for (const sx of [16, 87]) {
    for (let z = 12; z <= 58; z += 1) {
      const isEnd = z === 12 || z === 58;
      for (let dy = 0; dy <= 3; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          if (Math.abs(dx) === 1 && (dy === 0 || dy === 3)) continue;
          const isInner = dx === 0 && (dy === 1 || dy === 2) && isEnd;
          setSafe(
            g, sx + dx, 34 + dy, z,
            isInner ? P.endgrainDark : (isEnd ? P.parchmentEdge : P.parchment),
            isInner ? 'endgrain' : 'plaster'
          );
        }
      }
    }
  }
  // Heavy brass map weights pinned near scroll corners
  drawCap(g, 22, 36, 17, 2.0, P.brass, 'brass');
  drawCap(g, 22, 37, 17, 1.3, P.brassBright, 'brass');
  drawCap(g, 22, 36, 53, 1.9, P.brass, 'brass');

  // 5. Brass compass dividers resting on southern parchment
  drawBeam(g, [60, 36, 48], [67, 36, 41], 0.55, 0.55, P.brassBright, 'brass');
  drawBeam(g, [60, 36, 48], [70, 36, 50], 0.55, 0.55, P.brassBright, 'brass');
  drawCap(g, 60, 36, 48, 1.4, P.brass, 'brass');
  setSafe(g, 60, 37, 48, P.brassBright, 'brass');

  // 6. Carved crimson & royal-blue army pawn pieces (plump 2+ vox bases survive LOD1!)
  function drawPawn(cx, cz, fn, trimFn) {
    drawCap(g, cx, 36, cz, 2.0, fn, 'silk');
    drawCap(g, cx, 37, cz, 1.5, fn, 'silk');
    drawCap(g, cx, 38, cz, 1.1, fn, 'silk');
    drawCap(g, cx, 39, cz, 1.3, trimFn, 'brass');
    drawCap(g, cx, 40, cz, 1.5, fn, 'silk');
    drawCap(g, cx, 41, cz, 1.1, fn, 'silk');
  }
  drawPawn(36, 34, P.crimsonBright, P.brassBright);
  drawPawn(42, 40, P.crimson, P.brass);
  drawPawn(31, 39, P.crimson, P.brass);
  drawPawn(46, 35, P.crimsonBright, P.brassBright);
  drawPawn(64, 29, P.royalBlue, P.brass);
  drawPawn(69, 34, P.royalBlue, P.brassBright);
  drawPawn(59, 36, P.royalBlueDark, P.brass);

  // 7. Pinned steel dagger plunged cleanly into northern mountain pass (x = 41, z = 26)
  drawBeam(g, [41, 35, 26], [43, 41, 24], 0.8, 0.55, P.steel, 'forged_metal');
  // Crossguard
  fillBox(g, 41, 41, 23, 45, 42, 25, P.iron, 'iron');
  // Wrapped grip & brass pommel
  fillBox(g, 43, 42, 24, 44, 46, 24, P.crimsonDark, 'fabric');
  fillBox(g, 43, 46, 23, 44, 47, 25, P.brassBright, 'brass');

  // 8. Glowing brass storm lantern on northeast table corner (peak y = 47 -> exact 1.20m!)
  const lX = 80;
  const lZ = 22;
  fillBox(g, lX - 3, 36, lZ - 3, lX + 3, 37, lZ + 3, P.brass, 'brass');
  fillBox(g, lX - 2, 38, lZ - 2, lX + 2, 42, lZ + 2, P.glassClear, 'glass');
  fillBox(g, lX - 1, 38, lZ - 1, lX + 1, 42, lZ + 1, P.flameCore, 'emissive_rune');
  for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
    fillBox(g, lX + ox, 38, lZ + oz, lX + ox, 43, lZ + oz, P.brass, 'brass');
  }
  fillBox(g, lX - 3, 43, lZ - 3, lX + 3, 44, lZ + 3, P.brassBright, 'brass');
  fillBox(g, lX - 2, 45, lZ - 2, lX + 2, 45, lZ + 2, P.brass, 'brass');
  fillBox(g, lX - 1, 46, lZ - 1, lX + 1, 47, lZ + 1, P.brassBright, 'brass');

  // 9. Rolled spare scrolls tied with crimson ribbon & glazed cobalt inkwell
  drawLogHorizontal(g, 10, 35, 16, 36, 1.9, P.parchment, P.endgrainDark, 'z');
  fillBox(g, 8, 34, 25, 12, 37, 27, P.crimson, 'fabric');
  // Blue glazed ceramic inkwell & cream quill feather
  drawCap(g, 79, 36, 48, 2.0, P.glazeCobalt, 'glaze');
  drawCap(g, 79, 37, 48, 2.1, P.glazeCobalt, 'glaze');
  drawCap(g, 79, 38, 48, 1.3, P.brass, 'brass');
  drawBeam(g, [79, 38, 48], [84, 44, 51], 0.55, 0.45, P.pageCream, 'plaster');

  return finishTavern(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const TAVERN_SET_A_BUILDERS = Object.freeze({
  tvn_stone_hearth_roast_fireplace: buildStoneHearthRoastFireplace,
  tvn_oak_ale_tap_bar_counter: buildOakAleTapBarCounter,
  tvn_adventurer_war_map_table: buildAdventurerWarMapTable,
});
