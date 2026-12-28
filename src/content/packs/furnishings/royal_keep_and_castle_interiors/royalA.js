/**
 * @file src/content/packs/furnishings/royal_keep_and_castle_interiors/royalA.js
 * Shared pure-JS micro-voxel craft helpers + royal castle keep interior pieces 1-3
 * of `pack_royal_keep_and_castle_interiors` (0.025m craft, zero Three.js imports):
 *   1. ryl_morningstar_gilded_sun_throne (~1.90m x 2.60m x 1.50m)
 *   2. ryl_noble_canopy_fourposter_bed (~2.20m x 2.40m x 2.40m)
 *   3. ryl_knights_fullplate_armor_mannequin (~1.30m x 2.20m x 1.10m)
 *
 * Strictly canonical semantic materials, orthogonal face-tangent timber/stone grain,
 * even-aligned 2-vox crests/trim/spires for unbroken LOD1 survival, grounded at
 * y === 0 with rawPruned === 0 at both LOD0 and LOD1.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const VOXEL_SIZE = 0.025;

export const CANONICAL_ROYAL_MATERIALS = Object.freeze(new Set([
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

export function hash2(x, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(colorOrFn, x, y, z, t = 0) {
  return typeof colorOrFn === 'function' ? colorOrFn(x, y, z, t) : colorOrFn;
}

export function makeRoyalGrid(dimX, dimY, dimZ, materialKeys) {
  const clean = [...new Set(materialKeys)];
  if (clean.length > 12) {
    throw new Error(`Material key count ${clean.length} exceeds draw-call budget (12) in pack_royal_keep_and_castle_interiors`);
  }
  for (const key of clean) {
    if (!CANONICAL_ROYAL_MATERIALS.has(key)) {
      throw new Error(`Unsupported non-canonical material key "${key}" in pack_royal_keep_and_castle_interiors`);
    }
  }
  return new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: clean,
  });
}

export function makeRoyalPalettes() {
  return {
    // Rich castle walnut & carved oak (orthogonal face-tangent plank grain)
    walnutXY: paint('timber', 0x563520, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutZY: paint('timber', 0x4b2d1a, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    walnutXZ: paint('timber', 0x613c24, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    walnutDarkXY: paint('timber', 0x3a2214, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutDarkZY: paint('timber', 0x321d11, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    walnutDarkXZ: paint('timber', 0x442818, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    oakXY: paint('timber', 0x764c29, { plane: 'xy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakZY: paint('timber', 0x6a4324, { plane: 'zy', plankW: 4, plankLen: 20, variance: 0.08 }),
    oakXZ: paint('timber', 0x82552f, { plane: 'xz', plankW: 4, plankLen: 22, variance: 0.08 }),
    darkOakXY: paint('timber', 0x4f311b, { plane: 'xy', plankW: 4, plankLen: 18, variance: 0.07 }),
    darkOakZY: paint('timber', 0x442a16, { plane: 'zy', plankW: 4, plankLen: 18, variance: 0.07 }),
    darkOakXZ: paint('timber', 0x593820, { plane: 'xz', plankW: 4, plankLen: 20, variance: 0.07 }),
    barkOak: paint('timber', 0x4a3322, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.10 }),
    barkBirch: (x, y, z) => ((Math.floor(x / 3) + Math.floor(y / 2) + z) % 5 === 0 ? 0x665e54 : 0xd0c6b2),
    endgrain: paint('endgrain', 0xb68a54, { variance: 0.08 }),
    endgrainDark: paint('endgrain', 0x734a28, { variance: 0.08 }),
    logCut: (x, y, z) => {
      const r = Math.hypot((y % 4) - 1.5, (x % 4) - 1.5);
      return r < 0.9 ? 0xa0703e : 0xc69862;
    },
    roastCrust: paint('endgrain', 0x8c441c, { variance: 0.10 }),
    roastGold: paint('endgrain', 0xb66b2c, { variance: 0.09 }),
    breadCrust: paint('endgrain', 0xbc7c38, { variance: 0.08 }),
    breadScore: paint('endgrain', 0x885220, { variance: 0.06 }),

    // Dressed limestone, veined cream marble, dark slate & soot stone
    marbleXZ: paint('ashlar', 0xe2dac6, { plane: 'xz', blockW: 10, blockD: 10, mortar: false, variance: 0.05 }),
    marbleXY: paint('ashlar', 0xd9d0bc, { plane: 'xy', courseH: 6, blockW: 10, mortar: false, variance: 0.05 }),
    marbleZY: paint('ashlar', 0xd2c8b2, { plane: 'zy', courseH: 6, blockW: 10, mortar: false, variance: 0.05 }),
    marbleVeined: (x, y, z) => {
      const vein = Math.abs(Math.sin(x * 0.21 + y * 0.15 + Math.cos(z * 0.19) * 1.4));
      if (vein > 0.93) return 0xb2a690;
      return ((Math.floor(x / 6) + Math.floor(y / 6) + Math.floor(z / 6)) & 1) === 0 ? 0xe4dcc9 : 0xd9cfbb;
    },
    marbleTrim: paint('ashlar', 0xc9beaa, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    limestoneXY: paint('ashlar', 0xb6ae9c, { plane: 'xy', courseH: 6, blockW: 12, variance: 0.07 }),
    limestoneZY: paint('ashlar', 0xaca492, { plane: 'zy', courseH: 6, blockW: 12, variance: 0.07 }),
    limestoneXZ: paint('ashlar', 0xc2baa8, { plane: 'xz', blockW: 10, blockD: 10, variance: 0.06 }),
    limestoneDarkXY: paint('ashlar', 0x8f8778, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.08 }),
    limestoneDarkZY: paint('ashlar', 0x857e70, { plane: 'zy', courseH: 5, blockW: 10, variance: 0.08 }),
    slateXZ: paint('ashlar', 0x3f454e, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 }),
    slateXY: paint('ashlar', 0x373d45, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.07 }),
    sootStoneXY: paint('ashlar', 0x2c2b2e, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.09 }),
    sootStoneXZ: paint('ashlar', 0x262528, { plane: 'xz', blockW: 6, blockD: 6, variance: 0.09 }),

    // Metals (iron, forged_metal, brass/gold)
    iron: paint('metal', 0x2c3037, { variance: 0.07 }),
    ironDark: paint('metal', 0x1d2025, { variance: 0.06 }),
    forged: paint('metal', 0x626a75, { variance: 0.07 }),
    steelBright: paint('metal', 0xc4ced9, { variance: 0.05 }),
    steelMid: paint('metal', 0x9aa5b3, { variance: 0.06 }),
    steelDark: paint('metal', 0x66707c, { variance: 0.06 }),
    brass: paint('metal', 0xc99632, { variance: 0.06 }),
    brassBright: paint('metal', 0xe6be52, { variance: 0.05 }),
    brassDark: paint('metal', 0x8a611d, { variance: 0.06 }),
    goldSun: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe8c456 : 0xd6a63a,

    // Plaster: cream mattress, pillows, ivory plumes, beeswax, parchment, porcelain, carved shield, hearth ash (RGB <= 0xf0)
    creamQuilt: (x, y, z) => {
      const seam = ((x + z) % 8 === 0 || (x - z + 256) % 8 === 0);
      return seam ? 0xcfc4ad : 0xe4dcc8;
    },
    pillowCream: paint('plaster', 0xe2d8c2, { plane: 'xz', variance: 0.05 }),
    ermineIvory: paint('plaster', 0xe4ddd0, { plane: 'xy', variance: 0.04 }),
    waxCream: paint('plaster', 0xe2cf9e, { plane: 'xy', variance: 0.06 }),
    waxDrip: paint('plaster', 0xcbb076, { plane: 'xy', variance: 0.06 }),
    porcelain: paint('plaster', 0xe0dad0, { plane: 'xz', variance: 0.04 }),
    shieldCarved: paint('plaster', 0xd6ccb6, { plane: 'xy', variance: 0.05 }),
    parchment: paint('plaster', 0xe0d1ac, { plane: 'xy', variance: 0.05 }),
    ashPale: (x, y, z) => ((x * 3 + z * 5) & 3) === 0 ? 0x9c9890 : 0x726e68,
    boneIvory: paint('plaster', 0xdcd4be, { plane: 'xy', variance: 0.04 }),

    // Royal crimson, scarlet, royal-blue & gold textiles (RGB <= 0xf0)
    crimsonFabric: paint('silk', 0x8d1e24, { variance: 0.08 }),
    crimsonDark: paint('silk', 0x621318, { variance: 0.07 }),
    crimsonBright: paint('silk', 0xb62b30, { variance: 0.06 }),
    scarletFabric: paint('silk', 0x9c2026, { variance: 0.08 }),
    scarletSilk: paint('silk', 0xb8282e, { variance: 0.07 }),
    royalBlue: paint('silk', 0x203c72, { variance: 0.08 }),
    royalBlueMid: paint('silk', 0x2c4e8e, { variance: 0.07 }),
    royalBlueDark: paint('silk', 0x16294e, { variance: 0.07 }),
    goldSilk: paint('silk', 0xdca93c, { variance: 0.05 }),
    goldFringe: (x, y, z) => ((x + z) & 1) === 0 ? 0xe0b244 : 0xbd8d28,
    napkinCream: paint('silk', 0xdfd3b4, { variance: 0.05 }),
    tuftButton: (x, y, z) => ((x + y) & 1) === 0 ? 0xe2ba52 : 0xc0902e,
    plumeIvory: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe4dcd0 : 0xd0c6b6,

    // Leather, sable fur & dark crisp accents (canonical semantic key 'fur')
    leather: paint('fur', 0x5c321b, { variance: 0.08 }),
    leatherBurgundy: paint('fur', 0x541c1d, { variance: 0.08 }),
    leatherDark: paint('fur', 0x3b2012, { variance: 0.07 }),
    sableFur: (x, y, z) => {
      const h = hash2(x, z, 91 + (y & 1));
      return h < 0.35 ? 0x4b3424 : h < 0.72 ? 0x61442f : 0x7a573d;
    },

    // Glazed ceramics & cabochon gems
    glazeRuby: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xc82230 : 0x981420,
    glazeCobalt: paint('glaze', 0x234c88, { variance: 0.07 }),
    glazeEmerald: paint('glaze', 0x246b48, { variance: 0.07 }),
    glazeAmber: paint('glaze', 0xc98228, { variance: 0.07 }),
    glazeCream: paint('glaze', 0xdcd2bc, { variance: 0.05 }),
    glazeApple: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xbe2b24 : 0x961c18,

    // Foliage garnishes
    herbBright: (x, y, z) => ((x * 3 + y * 5 + z * 7) & 1) === 0 ? 0x4e8438 : 0x649c48,
    herbDark: (x, y, z) => ((x * 5 + y * 3 + z * 11) & 1) === 0 ? 0x325e28 : 0x427034,
    grapeGreen: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x6f9e42 : 0x568230,

    // Emissive rune accents (hearth embers, blazing fire, warm beeswax candle flames)
    flameCore: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffe88c : 0xffcc52,
    flameMid: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xff9a28 : 0xf27e18,
    flameOuter: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xe6581c : 0xcc3e14,
    emberBed: (x, y, z) => {
      const m = (x * 3 + z * 5 + y) & 3;
      if (m === 0) return 0xff8a24;
      if (m === 1) return 0xe24216;
      if (m === 2) return 0xffb83c;
      return 0xa82810;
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

export function drawOctagonCap(g, cx, y, cz, r, colorOrFn, matKey) {
  const ir = Math.ceil(r + 0.5);
  const diag = r * 1.4142;
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax <= r + 0.1 && az <= r + 0.1 && (ax + az) <= diag + 0.25) {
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

export function drawCylinderZ(g, cx, cy, z0, z1, r, bodyFn, bodyMat, endFn, endMat) {
  const ir = Math.ceil(r + 0.5);
  const az = Math.round(Math.min(z0, z1));
  const bz = Math.round(Math.max(z0, z1));
  for (let z = az; z <= bz; z += 1) {
    const isEnd = z === az || z === bz;
    for (let dy = -ir; dy <= ir; dy += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (Math.hypot(dx, dy) <= r + 0.15) {
          setSafe(g, cx + dx, cy + dy, z, isEnd ? endFn : bodyFn, isEnd ? endMat : bodyMat);
        }
      }
    }
  }
}

export function stampEven2(g, x, y, z, colFn, matKey) {
  const bx = Math.floor(x / 2) * 2;
  const by = Math.floor(y / 2) * 2;
  const bz = Math.floor(z / 2) * 2;
  fillBox(g, bx, by, bz, bx + 1, by + 1, bz + 1, colFn, matKey);
}

/**
 * Strictly 6-connected tapered beam using orthogonal axis stepping so diagonal
 * arms, swords, fire-tools, and sunburst rays survive pruning and LOD1 cleanly.
 */
export function drawBeam(g, p0, p1, r0, r1, colorOrFn, matKey, opts = {}) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const maxSpan = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const bendX = opts.bendX ?? 0;
  const bendY = opts.bendY ?? 0;
  const bendZ = opts.bendZ ?? 0;
  const even2 = Boolean(opts.even2);
  const steps = Math.max(1, Math.ceil(maxSpan * 2.0));
  let prev = null;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const bow = Math.sin(t * Math.PI);
    const cx = p0[0] + dx * t + bendX * bow;
    const cy = p0[1] + dy * t + bendY * bow;
    const cz = p0[2] + dz * t + bendZ * bow;
    const r = lerp(r0, r1, t);

    if (even2) {
      const cur = [Math.round(cx / 2) * 2, Math.round(cy / 2) * 2, Math.round(cz / 2) * 2];
      if (prev) {
        let [px, py, pz] = prev;
        while (px !== cur[0] || py !== cur[1] || pz !== cur[2]) {
          const adx = Math.abs(cur[0] - px);
          const ady = Math.abs(cur[1] - py);
          const adz = Math.abs(cur[2] - pz);
          if (adx >= ady && adx >= adz) px += Math.sign(cur[0] - px) * 2;
          else if (ady >= adz) py += Math.sign(cur[1] - py) * 2;
          else pz += Math.sign(cur[2] - pz) * 2;
          stampEven2(g, px, py, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
        }
      }
      stampEven2(g, cur[0], cur[1], cur[2], (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
      prev = cur;
      continue;
    }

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
          setSafe(g, px, py + 1, pz, (x, y, z) => evalCol(colorOrFn, x, y, z, t), matKey);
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

export function drawSunburstMedallion(g, cx, cy, z0, z1, discR, rayLong, rayShort, numRays, P, gemColor = null, gemMat = 'glaze') {
  const cX = Math.floor(cx / 2) * 2;
  const cY = Math.floor(cy / 2) * 2;
  // Concentric raised brass disc (strictly symmetric even-aligned center cX..cX+1, cY..cY+1)
  for (let z = z0; z <= z1; z += 1) {
    for (let dy = -Math.ceil(discR); dy <= Math.ceil(discR) + 1; dy += 1) {
      for (let dx = -Math.ceil(discR); dx <= Math.ceil(discR) + 1; dx += 1) {
        const d = Math.hypot(dx - 0.5, dy - 0.5);
        if (d <= discR + 0.15) {
          const isRim = d >= discR - 1.5;
          setSafe(g, cX + dx, cY + dy, z, isRim ? P.brassBright : P.brassDark, 'brass');
        }
      }
    }
  }
  // Symmetric radiating even-aligned 2-vox golden sun rays surviving LOD1 crisply
  for (let i = 0; i < numRays; i += 1) {
    const ang = (i / numRays) * Math.PI * 2 - Math.PI * 0.5;
    const len = (i & 1) === 0 ? rayLong : rayShort;
    const stepX = Math.round((Math.cos(ang) * len) / 2) * 2;
    const stepY = Math.round((Math.sin(ang) * len) / 2) * 2;
    drawBeam(g, [cX, cY, z0], [cX + stepX, cY + stepY, z1], 0.9, 0.85, (i & 1) === 0 ? P.goldSun : P.brassBright, 'brass', { even2: true });
  }
  // Raised inner boss ring + optional gem/plaque center with explicit canonical material
  for (let z = z0; z <= z1; z += 1) {
    fillBox(g, cX - 1, cY - 1, z, cX + 2, cY + 2, z, P.brassBright, 'brass');
    if (gemColor && z === z1) {
      fillBox(g, cX, cY, z, cX + 1, cY + 1, z, gemColor, gemMat);
    }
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

export function finishRoyal(id, g, ctx = {}, extra = {}) {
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
 * 1. `ryl_morningstar_gilded_sun_throne` (1.90m x 2.60m x 1.50m)
 * Stepped crimson-carpeted marble dais bearing a high-backed walnut & gilded-brass
 * royal throne with proud 2-vox golden sunburst medallion crest, carved lion-head
 * armrests, ruby cabochons & embroidered velvet cushion.
 * Occupied bounds: x = 4..79 (76 vox = 1.90m), y = 0..103 (104 vox = 2.60m), z = 4..63 (60 vox = 1.50m).
 */
export function buildMorningstarGildedSunThrone(ctx = {}) {
  const id = 'ryl_morningstar_gilded_sun_throne';
  const g = makeRoyalGrid(84, 112, 68, [
    'ashlar', 'timber', 'endgrain', 'brass', 'iron',
    'fabric', 'silk', 'fur', 'glaze', 'plaster',
  ]);
  const P = makeRoyalPalettes();
  const cx = 42; // even aligned pair 41..42

  // 1. Stepped veined-marble dais with slate curb & brass stair rods (y = 0..17)
  // Tier 1 (full 76x60 = 1.90m x 1.50m footprint!)
  fillBox(g, 4, 0, 4, 79, 1, 63, P.slateXZ, 'ashlar');
  fillBox(g, 4, 2, 4, 79, 4, 63, (x, y, z) => (
    x <= 5 || x >= 78 ? P.marbleZY(x, y, z) : P.marbleXY(x, y, z)
  ), 'ashlar');
  fillBox(g, 4, 5, 4, 79, 5, 63, P.marbleVeined, 'ashlar');
  // Brass corner edging guards on Tier 1
  for (const bx of [4, 77]) {
    for (const bz of [4, 61]) {
      fillBox(g, bx, 0, bz, bx + 2, 5, bz + 2, P.brassDark, 'brass');
      fillBox(g, bx, 4, bz, bx + 2, 5, bz + 2, P.brassBright, 'brass');
    }
  }
  // Tier 2 (y = 6..11, z = 4..51)
  fillBox(g, 8, 6, 4, 75, 10, 51, (x, y, z) => (
    x <= 9 || x >= 74 ? P.marbleZY(x, y, z) : P.marbleXY(x, y, z)
  ), 'ashlar');
  fillBox(g, 8, 11, 4, 75, 11, 51, P.marbleVeined, 'ashlar');
  fillBox(g, 8, 11, 51, 75, 11, 51, P.marbleTrim, 'ashlar');
  fillBox(g, 8, 6, 51, 25, 6, 51, P.brassDark, 'brass');
  fillBox(g, 58, 6, 51, 75, 6, 51, P.brassDark, 'brass');
  // Tier 3 (y = 12..17, z = 4..39)
  fillBox(g, 12, 12, 4, 71, 16, 39, P.marbleXY, 'ashlar');
  fillBox(g, 12, 17, 4, 71, 17, 39, P.marbleVeined, 'ashlar');
  fillBox(g, 12, 17, 39, 25, 17, 39, P.brass, 'brass');
  fillBox(g, 58, 17, 39, 71, 17, 39, P.brass, 'brass');

  // Flanking marble & gilded-brass finial urn pedestals along dais cheeks
  for (const px of [12, 71]) {
    const ax = px === 12 ? 12 : 66;
    fillBox(g, ax, 12, 42, ax + 5, 19, 49, P.marbleTrim, 'ashlar');
    fillBox(g, ax + 1, 20, 43, ax + 4, 21, 48, P.brassDark, 'brass');
    fillBox(g, ax + 1, 22, 44, ax + 4, 27, 47, P.brass, 'brass');
    fillBox(g, ax + 2, 24, 44, ax + 3, 28, 47, P.brassBright, 'brass');
    // Rear corner matching low pedestals for rich Back 3/4 view
    fillBox(g, ax, 18, 6, ax + 5, 25, 11, P.marbleTrim, 'ashlar');
    fillBox(g, ax + 1, 26, 7, ax + 4, 29, 10, P.brass, 'brass');
    fillBox(g, ax + 2, 30, 8, ax + 3, 31, 9, P.brassBright, 'brass');
  }
  // Low marble cheek balustrades flanking Tier 3 sides (z = 12..39)
  for (const ax of [12, 68]) {
    fillBox(g, ax, 18, 12, ax + 3, 21, 39, P.marbleTrim, 'ashlar');
    fillBox(g, ax, 22, 12, ax + 3, 23, 39, P.brassDark, 'brass');
    for (const tz of [16, 24, 32]) {
      fillBox(g, ax + 1, 18, tz, ax + 2, 22, tz + 1, P.marbleXZ, 'ashlar');
    }
  }

  // Crimson-carpeted royal runner cascading all 3 dais tiers (x = 26..57)
  const drawCarpetRow = (y, z0, z1) => {
    fillBox(g, 26, y, z0, 57, y, z1, (x, yy, z) => {
      if (x <= 27 || x >= 56) return P.goldSilk(x, yy, z);
      if (x === 28 || x === 55) return P.crimsonDark(x, yy, z);
      if (x === 29 || x === 54) return P.ermineIvory(x, yy, z);
      return P.crimsonFabric(x, yy, z);
    }, 'fabric');
  };
  drawCarpetRow(5, 51, 63);
  drawCarpetRow(11, 39, 51);
  drawCarpetRow(17, 10, 39);
  // Vertical carpet risers down front of each step
  fillBox(g, 26, 1, 63, 57, 4, 63, (x, y) => (
    x <= 27 || x >= 56 || y === 1 ? P.goldFringe(x, y, 63) : P.crimsonDark(x, y, 63)
  ), 'fabric');
  fillBox(g, 26, 6, 51, 57, 10, 51, (x, y) => (
    x <= 27 || x >= 56 ? P.goldSilk(x, y, 51) : P.crimsonDark(x, y, 51)
  ), 'fabric');
  fillBox(g, 26, 12, 39, 57, 16, 39, (x, y) => (
    x <= 27 || x >= 56 ? P.goldSilk(x, y, 39) : P.crimsonDark(x, y, 39)
  ), 'fabric');
  // Gold brass stair rods clamping carpet into every riser corner (even-aligned 2x2!)
  fillBox(g, 24, 6, 52, 59, 7, 53, P.brassBright, 'brass');
  fillBox(g, 24, 12, 40, 59, 13, 41, P.brassBright, 'brass');
  // Brass stair-rod bracket caps
  for (const rx of [24, 58]) {
    fillBox(g, rx, 6, 52, rx + 1, 7, 53, P.brassDark, 'brass');
    fillBox(g, rx, 12, 40, rx + 1, 13, 41, P.brassDark, 'brass');
  }
  // Engraved Morningstar brass floor plaque inset on rear plinth wall (rich Back 3/4)
  fillBox(g, 28, 6, 4, 55, 14, 4, P.brassDark, 'brass');
  fillBox(g, 30, 8, 4, 53, 12, 4, P.crimsonDark, 'silk');
  fillBox(g, 38, 9, 4, 45, 11, 4, P.brassBright, 'brass');

  // 2. Carved walnut & gilded-brass throne base & seat frame (y = 18..36, x = 22..61, z = 12..37)
  // Heavy iron-shod claw corner feet grounded squarely on Tier 3 (y = 18)
  for (const [fx, fz] of [[22, 12], [56, 12], [22, 32], [56, 32]]) {
    fillBox(g, fx, 18, fz, fx + 5, 19, fz + 5, P.ironDark, 'iron');
    fillBox(g, fx, 18, fz + 5, fx + 5, 19, fz + 5, P.brass, 'brass');
    fillBox(g, fx + 1, 20, fz + 1, fx + 4, 33, fz + 4, P.walnutDarkXY, 'timber');
    fillBox(g, fx, 23, fz, fx + 5, 24, fz + 5, P.brass, 'brass');
  }
  // Throne carcass & front carved apron frieze
  fillBox(g, 24, 21, 14, 59, 32, 35, P.walnutXY, 'timber');
  fillBox(g, 23, 21, 15, 25, 32, 34, P.walnutZY, 'timber');
  fillBox(g, 58, 21, 15, 60, 32, 34, P.walnutZY, 'timber');
  fillBox(g, 25, 23, 35, 58, 31, 36, P.walnutDarkXY, 'timber');
  fillBox(g, 27, 25, 36, 56, 29, 36, P.brass, 'brass');
  fillBox(g, 29, 26, 36, 54, 28, 36, P.crimsonDark, 'silk');
  // Center ruby cabochon boss on front throne apron
  fillBox(g, 40, 26, 36, 43, 28, 37, P.brassBright, 'brass');
  fillBox(g, 41, 27, 37, 42, 27, 37, P.glazeRuby, 'glaze');
  // Side walnut apron panels with gilded brass diamonds
  for (const sx of [23, 60]) {
    fillBox(g, sx, 24, 18, sx, 30, 31, P.brassDark, 'brass');
    fillBox(g, sx, 25, 20, sx, 29, 29, P.crimsonDark, 'silk');
    fillBox(g, sx, 26, 23, sx, 28, 26, P.brassBright, 'brass');
  }

  // Carved walnut seat deck + plump embroidered crimson velvet cushion (y = 33..38)
  fillBox(g, 22, 32, 13, 61, 33, 37, P.walnutXZ, 'timber');
  fillBox(g, 25, 34, 17, 58, 36, 36, P.crimsonFabric, 'silk');
  fillBox(g, 26, 37, 18, 57, 37, 35, P.crimsonBright, 'silk');
  // Embroidered gold-silk cushion diamond border & corner buttons
  fillBox(g, 26, 37, 18, 57, 37, 19, P.goldSilk, 'silk');
  fillBox(g, 26, 37, 34, 57, 37, 35, P.goldSilk, 'silk');
  fillBox(g, 26, 37, 18, 27, 37, 35, P.goldSilk, 'silk');
  fillBox(g, 56, 37, 18, 57, 37, 35, P.goldSilk, 'silk');
  for (const tx of [33, 41, 50]) {
    for (const tz of [23, 30]) {
      fillBox(g, tx, 37, tz, tx + 1, 37, tz + 1, P.tuftButton, 'brass');
    }
  }
  // White ermine piping edge along front cushion welt (2-vox tall for LOD1!) + hanging gold tassels
  fillBox(g, 26, 34, 36, 57, 35, 37, P.ermineIvory, 'plaster');
  for (const gx of [27, 55]) {
    fillBox(g, gx, 30, 36, gx + 1, 35, 37, P.goldFringe, 'silk');
  }

  // 3. Carved armrests with turned brass-collared front posts & gilded lion-knuckle caps
  for (const side of [-1, 1]) {
    const ax0 = side < 0 ? 20 : 58;
    const ax1 = side < 0 ? 25 : 63;
    const mid = side < 0 ? 22 : 60;
    // Front turned armrest colonnette resting squarely on seat deck edge
    fillBox(g, ax0 + 1, 33, 32, ax1 - 1, 46, 35, P.walnutDarkXY, 'timber');
    fillBox(g, ax0, 36, 31, ax1, 37, 36, P.brass, 'brass');
    fillBox(g, ax0, 44, 31, ax1, 45, 36, P.brassBright, 'brass');
    // Broad sculpted sweeping armrest rail reaching from backrest forward
    fillBox(g, ax0, 46, 14, ax1, 49, 36, P.walnutXZ, 'timber');
    fillBox(g, ax0, 46, 14, ax0, 49, 36, P.endgrainDark, 'endgrain');
    // Padded burgundy leather elbow bolster along top flat surface
    fillBox(g, ax0 + 1, 50, 17, ax1 - 1, 50, 31, P.leatherBurgundy, 'fur');
    // Sculpted gilded brass lion-head armrest front cap with ruby eyes
    fillBox(g, ax0, 45, 35, ax1, 51, 39, P.brass, 'brass');
    fillBox(g, ax0 + 1, 46, 37, ax1 - 1, 50, 40, P.brassBright, 'brass');
    fillBox(g, mid, 48, 40, mid + 1, 49, 40, P.glazeRuby, 'glaze');
    // Carved side scroll infill below armrest
    fillBox(g, ax0 + 1, 34, 16, ax1 - 1, 45, 31, P.walnutZY, 'timber');
    fillBox(g, side < 0 ? ax0 : ax1, 36, 19, side < 0 ? ax0 : ax1, 43, 28, P.brassDark, 'brass');
  }

  // 4. High-backed carved walnut backrest, flanking spire stiles & rich rear wainscoting (y = 33..95)
  fillBox(g, 24, 33, 12, 59, 80, 16, P.walnutXY, 'timber');
  // Massive fluted outer vertical stiles banded in gold, rising to Gothic spire finials (y = 95!)
  for (const sx of [19, 59]) {
    fillBox(g, sx, 33, 11, sx + 5, 83, 17, P.walnutDarkXY, 'timber');
    fillBox(g, sx + 1, 33, 17, sx + 4, 83, 18, P.walnutZY, 'timber');
    for (const ry of [44, 56, 68, 80]) {
      fillBox(g, sx - 1, ry, 10, sx + 6, ry + 1, 18, P.brassBright, 'brass');
    }
    // Stepped royal finial spire cap (even-aligned 2x2 tip surviving LOD1!)
    fillBox(g, sx, 84, 11, sx + 5, 86, 17, P.brassDark, 'brass');
    fillBox(g, sx + 1, 87, 12, sx + 4, 90, 16, P.brass, 'brass');
    const tipX = Math.floor((sx + 2) / 2) * 2;
    fillBox(g, tipX, 91, 13, tipX + 1, 95, 14, P.brassBright, 'brass');
    fillBox(g, tipX, 93, 13, tipX + 1, 94, 14, P.glazeRuby, 'glaze');
  }

  // Diamond-tufted crimson velvet backrest panel with brass frame & gold studs (y = 38..74)
  fillBox(g, 26, 38, 16, 57, 74, 18, P.brassDark, 'brass');
  fillBox(g, 28, 40, 17, 55, 72, 19, (x, y, z) => {
    const diag = ((x + y) % 8 === 0 || (x - y + 256) % 8 === 0);
    return diag ? P.crimsonDark(x, y, z) : P.crimsonFabric(x, y, z);
  }, 'silk');
  // Bright crimson diamond tuft bosses with gilded buttons
  for (let ty = 44; ty <= 68; ty += 8) {
    for (let tx = 32; tx <= 52; tx += 8) {
      const off = ((ty - 44) / 8) % 2 === 0 ? 0 : 4;
      const bx = tx + off;
      if (bx <= 52) {
        fillBox(g, bx, ty, 19, bx + 1, ty + 1, 19, P.tuftButton, 'brass');
      }
    }
  }
  // White ermine & gold-silk vertical welt framing velvet backrest
  fillBox(g, 27, 39, 18, 27, 73, 19, P.ermineIvory, 'plaster');
  fillBox(g, 56, 39, 18, 56, 73, 19, P.ermineIvory, 'plaster');

  // Rich REAR cathedral wainscoting, iron heraldic straps & brass shield crest (z = 10..12!)
  fillBox(g, 25, 34, 11, 58, 79, 12, P.walnutDarkXY, 'timber');
  // Recessed cathedral wainscot bays
  for (const bx0 of [28, 44]) {
    fillBox(g, bx0, 38, 11, bx0 + 11, 66, 11, P.walnutXY, 'timber');
    fillBox(g, bx0 - 1, 37, 10, bx0 + 12, 38, 11, P.brassDark, 'brass');
    fillBox(g, bx0 - 1, 66, 10, bx0 + 12, 67, 11, P.brassDark, 'brass');
  }
  // Forged-iron diagonal structural strapping across rear throne back
  drawBeam(g, [26, 38, 10], [57, 72, 10], 0.9, 0.9, P.iron, 'iron', { even2: true });
  drawBeam(g, [57, 38, 10], [26, 72, 10], 0.9, 0.9, P.iron, 'iron', { even2: true });
  // Rear embossed gilded Morningstar crest shield
  fillBox(g, 36, 49, 10, 47, 61, 11, P.brassDark, 'brass');
  fillBox(g, 38, 51, 10, 45, 59, 11, P.crimsonDark, 'silk');
  drawSunburstMedallion(g, cx, 55, 10, 10, 3.2, 5.5, 4.0, 8, P, P.glazeRuby);

  // 5. Arched royal hood canopy & PROUD 2-VOX GOLDEN SUNBURST MEDALLION CREST (y = 75..103 = 2.60m!)
  for (let x = 22; x <= 61; x += 1) {
    const nx = (x - 41.5) / 19.5;
    const archH = Math.round(77 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 12);
    fillBox(g, x, 75, 11, x, archH, 17, P.walnutXY, 'timber');
    // Projecting carved hood overhang shielding sitter's crown
    fillBox(g, x, Math.max(76, archH - 4), 17, x, archH, 21, P.walnutDarkXZ, 'timber');
    fillBox(g, x, Math.max(77, archH - 1), 20, x, archH, 22, P.brassBright, 'brass');
    fillBox(g, x, Math.max(77, archH - 1), 10, x, archH, 11, P.brass, 'brass');
  }
  // Crimson velvet arch soffit lining under hood
  fillBox(g, 28, 75, 17, 55, 81, 18, P.crimsonDark, 'silk');
  // Subtle sculpted backing crown wall behind sunburst (supports crest solidly to y = 96)
  fillBox(g, 31, 78, 12, 52, 92, 16, P.walnutDarkXY, 'timber');
  fillBox(g, 33, 81, 13, 50, 90, 16, P.crimsonFabric, 'silk');

  // PROUD 2-vox golden Morningstar sunburst medallion crest (centered cx=42, cy=88, proud z=16..21!)
  drawSunburstMedallion(g, cx, 88, 16, 21, 7.2, 15.0, 10.5, 12, P, P.glazeRuby, 'glaze');
  // Twin tiny gilded side crown spires flanking the sunburst halo
  for (const sx of [27, 55]) {
    fillBox(g, sx, 82, 15, sx + 1, 90, 17, P.brass, 'brass');
    fillBox(g, sx, 90, 15, sx + 1, 91, 17, P.glazeRuby, 'glaze');
  }
  // Clamp top crown peak cleanly to y = 103 (2.60m exact!)
  clearSafeBox(g, 0, 104, 0, 83, 111, 67);
  fillBox(g, cx, 98, 17, cx + 1, 103, 21, P.brassBright, 'brass');
  fillBox(g, cx, 96, 17, cx + 1, 99, 21, P.brass, 'brass');

  return finishRoyal(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 2. `ryl_noble_canopy_fourposter_bed` (2.20m x 2.40m x 2.40m)
 * Carved oak four-poster noble canopy bed with pleated royal-blue & gold-trimmed valance,
 * draped corner curtains, quilted cream mattress, embroidered pillows & bedside brass
 * candle-stand (`emissive_rune`).
 * Occupied bounds: x = 4..91 (88 vox = 2.20m), y = 0..95 (96 vox = 2.40m), z = 4..99 (96 vox = 2.40m).
 */
export function buildNobleCanopyFourposterBed(ctx = {}) {
  const id = 'ryl_noble_canopy_fourposter_bed';
  const g = makeRoyalGrid(96, 104, 104, [
    'timber', 'endgrain', 'brass', 'iron', 'fabric',
    'silk', 'plaster', 'fur', 'glaze', 'emissive_rune',
  ]);
  const P = makeRoyalPalettes();

  // 1. Plush grounded woven royal bedside carpet runner (double-bordered, concentric diamond motif, zero checkerboard!)
  fillBox(g, 4, 0, 4, 91, 0, 99, (x, y, z) => {
    const outer = x <= 6 || x >= 89 || z <= 6 || z >= 97;
    const goldBand = x === 8 || x === 87 || z === 8 || z === 95;
    const innerLine = (x === 12 || x === 83) && z >= 12 && z <= 91;
    const innerLineZ = (z === 12 || z === 91) && x >= 12 && x <= 83;
    if (outer) return P.royalBlueDark(x, y, z);
    if (goldBand || innerLine || innerLineZ) return P.goldSilk(x, y, z);
    // Subtle woven longitudinal border stripe + central woven medallion around bed footprint
    const dx = Math.abs(x - 48);
    const dz = Math.abs(z - 52);
    if (dx + dz <= 18 && dx + dz >= 15) return P.goldSilk(x, y, z);
    if (dx + dz <= 14) return P.royalBlueDark(x, y, z);
    return (z & 2) === 0 ? P.royalBlue(x, y, z) : P.royalBlueMid(x, y, z);
  }, 'fabric');

  // 2. Four massive turned carved-oak corner posts (x=6..11 / 66..71, z=6..11 / 92..97, y=0..89)
  const postCoords = [[6, 6], [66, 6], [6, 92], [66, 92]];
  for (const [px, pz] of postCoords) {
    // Stepped grounded base plinth pad + iron floor strap
    fillBox(g, px - 1, 0, pz - 1, px + 6, 4, pz + 6, P.darkOakXY, 'timber');
    fillBox(g, px - 1, 0, pz - 1, px + 6, 1, pz + 6, P.ironDark, 'iron');
    fillBox(g, px, 5, pz, px + 5, 7, pz + 5, P.brassDark, 'brass');
    // Main turned square-to-octagon shaft rising to canopy
    fillBox(g, px + 1, 8, pz + 1, px + 4, 85, pz + 4, P.oakXY, 'timber');
    fillBox(g, px, 8, pz + 2, px + 5, 85, pz + 3, P.oakZY, 'timber');
    fillBox(g, px + 2, 8, pz, px + 3, 85, pz + 5, P.oakXY, 'timber');
    // Turned brass decorative rings (even-aligned!)
    for (const ry of [18, 32, 54, 72, 82]) {
      fillBox(g, px, ry, pz, px + 5, ry + 1, pz + 5, ry === 82 ? P.brassBright : P.brass, 'brass');
    }
    // Ornate carved acorn-urn corner finial peaking at EXACT y = 95 (2.40m!)
    fillBox(g, px, 86, pz, px + 5, 89, pz + 5, P.darkOakXZ, 'timber');
    fillBox(g, px + 1, 90, pz + 1, px + 4, 91, pz + 4, P.brass, 'brass');
    fillBox(g, px + 2, 92, pz + 2, px + 3, 95, pz + 3, P.brassBright, 'brass');
  }

  // 3. Carved oak box bed-frame rails (y = 10..21) & corner iron brackets
  fillBox(g, 8, 10, 12, 11, 21, 91, P.darkOakZY, 'timber');
  fillBox(g, 66, 10, 12, 69, 21, 91, P.darkOakZY, 'timber');
  fillBox(g, 12, 10, 92, 65, 21, 95, P.darkOakXY, 'timber');
  fillBox(g, 12, 10, 8, 65, 21, 11, P.darkOakXY, 'timber');
  // Molded oak base skirt + gleaming brass rosettes along side aprons
  fillBox(g, 10, 13, 14, 67, 19, 91, P.oakXZ, 'timber');
  for (const rz of [26, 44, 62, 78]) {
    fillBox(g, 7, 14, rz, 7, 17, rz + 3, P.brass, 'brass');
    fillBox(g, 70, 14, rz, 70, 17, rz + 3, P.brass, 'brass');
  }
  // Iron bracket corner straps tying rails into posts
  for (const [px, pz] of postCoords) {
    fillBox(g, px, 10, pz, px + 5, 11, pz + 5, P.iron, 'iron');
    fillBox(g, px, 20, pz, px + 5, 21, pz + 5, P.iron, 'iron');
  }

  // 4. Grand arched carved oak headboard (z = 6..12, y = 14..68, x = 12..65)
  fillBox(g, 12, 14, 7, 65, 58, 11, P.darkOakXY, 'timber');
  for (let x = 14; x <= 63; x += 1) {
    const nx = (x - 38.5) / 24.5;
    const archTop = Math.round(58 + Math.sqrt(Math.max(0, 1 - nx * nx)) * 10);
    fillBox(g, x, 58, 7, x, archTop, 11, P.oakXY, 'timber');
    fillBox(g, x, Math.max(58, archTop - 1), 6, x, archTop, 12, P.brass, 'brass');
  }
  // Recessed diamond-tufted royal-blue silk headboard panel facing bed
  fillBox(g, 17, 30, 11, 60, 56, 12, (x, y, z) => (
    ((x + y) % 8 === 0 || (x - y + 256) % 8 === 0) ? P.royalBlueDark(x, y, z) : P.royalBlue(x, y, z)
  ), 'silk');
  // Headboard gilded brass Morningstar crest medallion + ruby cabochon
  drawSunburstMedallion(g, 38, 56, 11, 13, 3.8, 7.0, 5.0, 8, P, P.glazeCobalt);
  // Rich beadboard rear elevation on headboard (Back 3/4 view!)
  for (let x = 16; x <= 61; x += 5) {
    fillBox(g, x, 16, 6, x + 2, 56, 6, P.oakXY, 'timber');
  }
  fillBox(g, 14, 34, 6, 63, 36, 6, P.brassDark, 'brass');
  fillBox(g, 34, 42, 6, 43, 50, 6, P.brass, 'brass');

  // Carved footboard panel (z = 92..96, y = 12..36, x = 12..65)
  fillBox(g, 12, 12, 92, 65, 34, 96, P.darkOakXY, 'timber');
  fillBox(g, 12, 35, 91, 65, 36, 97, P.endgrainDark, 'endgrain');
  for (const bx0 of [16, 41]) {
    fillBox(g, bx0, 16, 96, bx0 + 19, 31, 96, P.brassDark, 'brass');
    fillBox(g, bx0 + 2, 18, 96, bx0 + 17, 29, 96, P.oakXY, 'timber');
    fillBox(g, bx0 + 8, 22, 96, bx0 + 11, 25, 97, P.brassBright, 'brass');
  }

  // 5. Quilted cream mattress, plump embroidered pillows & royal-blue duvet (x = 12..65, z = 12..91)
  fillBox(g, 12, 20, 12, 65, 29, 91, P.creamQuilt, 'plaster');
  // Slight rounded upper mattress bevel
  fillBox(g, 13, 30, 13, 64, 30, 90, P.creamQuilt, 'plaster');

  // Royal-blue & gold-trimmed duvet blanket with lush side overhangs (z = 38..91)
  fillBox(g, 10, 23, 38, 67, 32, 91, (x, y, z) => {
    const isTrim = x <= 11 || x >= 66 || (z >= 84 && z <= 87);
    if (isTrim) return P.goldSilk(x, y, z);
    const wave = ((Math.floor(x / 6)) & 1) === 0;
    return wave ? P.royalBlue(x, y, z) : P.royalBlueMid(x, y, z);
  }, 'silk');
  // Crisp folded cream turn-down sheet cuff right across upper chest line (z = 33..39)
  fillBox(g, 11, 27, 33, 66, 33, 40, P.pillowCream, 'plaster');
  fillBox(g, 11, 33, 39, 66, 33, 40, P.goldSilk, 'silk');
  // Embroidered gold Morningstar emblem centered across blanket
  for (let dz = -5; dz <= 5; dz += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      if (Math.hypot(dx, dz) <= 4.5 || Math.abs(dx) <= 1 || Math.abs(dz) <= 1) {
        if (Math.abs(dx) <= 6 && Math.abs(dz) <= 6) {
          setSafe(g, 38 + dx, 32, 62 + dz, P.goldSilk, 'silk');
        }
      }
    }
  }
  // Cozy sable fur throw blanket folded across lower bed foot (z = 70..86)
  fillBox(g, 9, 25, 70, 68, 34, 86, P.sableFur, 'fur');
  fillBox(g, 9, 24, 70, 68, 25, 86, P.leatherDark, 'fur');

  // 4 plump embroidered pillows resting diagonally against headboard (z = 13..32)
  // Two wide cream rear pillows
  drawEllipsoid(g, 26, 34, 19, 11.5, 4.6, 6.2, P.pillowCream, 'plaster');
  drawEllipsoid(g, 51, 34, 19, 11.5, 4.6, 6.2, P.pillowCream, 'plaster');
  // Two royal-blue gold-piped front accent pillows
  drawEllipsoid(g, 27, 34, 26, 8.6, 3.8, 5.2, (x, y, z) => (
    y <= 32 || Math.abs(x - 27) >= 7.5 ? P.goldSilk(x, y, z) : P.royalBlueMid(x, y, z)
  ), 'silk');
  drawEllipsoid(g, 50, 34, 26, 8.6, 3.8, 5.2, (x, y, z) => (
    y <= 32 || Math.abs(x - 50) >= 7.5 ? P.goldSilk(x, y, z) : P.royalBlueMid(x, y, z)
  ), 'silk');
  // Small central decorative gold-trimmed bolster cushion
  drawCylinderX(g, 33, 44, 34, 30, 2.5, P.goldSilk, 'silk', P.royalBlueDark, 'silk');

  // 6. Coffered oak canopy ceiling (y = 85..90) + pleated valance (y = 74..85) + 4 draped corner curtains
  fillBox(g, 4, 85, 4, 73, 88, 99, P.darkOakXZ, 'timber');
  fillBox(g, 11, 84, 11, 66, 84, 92, P.royalBlueDark, 'fabric');
  // Exposed underside coffer oak ribs & gilded center boss
  for (const cx of [28, 49]) fillBox(g, cx, 84, 11, cx + 2, 84, 92, P.oakXZ, 'timber');
  for (const cz of [36, 64]) fillBox(g, 11, 84, cz, 66, 84, cz + 2, P.oakXZ, 'timber');
  fillBox(g, 36, 84, 48, 41, 84, 54, P.brassBright, 'brass');
  // Stepped gilded crown cornice molding ringing entire canopy top (y = 89..91)
  fillBox(g, 4, 88, 4, 73, 89, 99, P.brassDark, 'brass');
  fillBox(g, 6, 90, 6, 71, 90, 97, P.oakXZ, 'timber');
  // Coffered royal-blue silk dome with cross-ribbed oak straps & gilded central crest (even-aligned for LOD1 parity!)
  fillBox(g, 16, 90, 16, 61, 93, 87, P.royalBlueDark, 'fabric');
  fillBox(g, 18, 92, 18, 59, 93, 85, P.royalBlue, 'fabric');
  // Gold perimeter trim border + oak structural cross-ribs + central brass medallion
  fillBox(g, 16, 92, 16, 61, 93, 17, P.brass, 'brass');
  fillBox(g, 16, 92, 86, 61, 93, 87, P.brass, 'brass');
  fillBox(g, 16, 92, 16, 17, 93, 87, P.brass, 'brass');
  fillBox(g, 60, 92, 16, 61, 93, 87, P.brass, 'brass');
  fillBox(g, 38, 92, 18, 39, 93, 85, P.brassDark, 'brass');
  fillBox(g, 18, 92, 50, 59, 93, 51, P.brassDark, 'brass');
  fillBox(g, 34, 92, 46, 43, 93, 55, P.brassBright, 'brass');

  // Pleated royal-blue & gold-trimmed valance hanging from all 4 canopy edges (2-vox thick!)
  const drawValanceSideX = (zBase, outDir) => {
    for (let x = 5; x <= 72; x += 1) {
      const pleat = Math.round(Math.sin(x * 0.42) * 1.0);
      const drop = 75 + (Math.cos(x * 0.42) > 0.35 ? 2 : 0);
      const zz = zBase + pleat * outDir;
      fillBox(g, x, drop, Math.min(zBase, zz), x, 85, Math.max(zBase, zz), (xx, yy) => (
        yy <= drop + 1 ? P.goldFringe(xx, yy, zBase) : yy === drop + 2 ? P.goldSilk(xx, yy, zBase) : P.royalBlue(xx, yy, zBase)
      ), 'fabric');
    }
  };
  const drawValanceSideZ = (xBase, outDir) => {
    for (let z = 5; z <= 98; z += 1) {
      const pleat = Math.round(Math.sin(z * 0.42) * 1.0);
      const drop = 75 + (Math.cos(z * 0.42) > 0.35 ? 2 : 0);
      const xx = xBase + pleat * outDir;
      fillBox(g, Math.min(xBase, xx), drop, z, Math.max(xBase, xx), 85, z, (xxx, yy) => (
        yy <= drop + 1 ? P.goldFringe(xxx, yy, z) : yy === drop + 2 ? P.goldSilk(xxx, yy, z) : P.royalBlue(xxx, yy, z)
      ), 'fabric');
    }
  };
  drawValanceSideX(98, 1);
  drawValanceSideX(5, -1);
  drawValanceSideZ(5, -1);
  drawValanceSideZ(72, 1);

  // Draped corner curtains gathered cleanly by brass tie-back rings (100% 6-connected to posts & valance!)
  for (const [px, pz, sx, sz] of [[6, 6, 1, 1], [66, 6, -1, 1], [6, 92, 1, -1], [66, 92, -1, -1]]) {
    for (let y = 16; y <= 76; y += 1) {
      const tTie = Math.abs(y - 40) / 36;
      const spreadX = Math.round(lerp(5, 13, Math.pow(tTie, 0.72)));
      const spreadZ = Math.round(lerp(5, 11, Math.pow(tTie, 0.72)));
      const xAnchor = sx > 0 ? px : px + 5;
      const zAnchor = sz > 0 ? pz : pz + 5;
      // Wide gathered royal-blue curtain wing along X face
      fillBox(g, xAnchor, y, zAnchor, xAnchor + sx * spreadX, y, zAnchor + sz * 2, (xx, yy, zz) => {
        const edge = Math.abs(xx - (xAnchor + sx * spreadX)) <= 1;
        return edge ? P.goldSilk(xx, yy, zz) : P.royalBlue(xx, yy, zz);
      }, 'fabric');
      // Returned draped fold along Z face
      fillBox(g, xAnchor, y, zAnchor, xAnchor + sx * 2, y, zAnchor + sz * spreadZ, (xx, yy, zz) => {
        const edge = Math.abs(zz - (zAnchor + sz * spreadZ)) <= 1;
        return edge ? P.goldSilk(xx, yy, zz) : P.royalBlueMid(xx, yy, zz);
      }, 'fabric');
    }
    // Gleaming brass tie-back collar hugging pinched waist (y = 39..41, even-aligned!)
    const xA = sx > 0 ? px : px + 5;
    const zA = sz > 0 ? pz : pz + 5;
    fillBox(g, xA, 39, zA, xA + sx * 6, 41, zA + sz * 6, P.brassBright, 'brass');
    // Re-stamp inner wood post corner so post shows crisply inside curtain drape
    fillBox(g, px + 1, 16, pz + 1, px + 4, 74, pz + 4, P.oakXY, 'timber');
  }

  // 7. Grounded bedside oak nightstand & glowing brass candle-stand (x = 76..91, z = 8..27, y = 0..55!)
  fillBox(g, 76, 0, 8, 91, 2, 27, P.darkOakXZ, 'timber');
  // Four turned nightstand legs
  for (const [lx, lz] of [[76, 8], [88, 8], [76, 24], [88, 24]]) {
    fillBox(g, lx, 0, lz, lx + 3, 25, lz + 3, P.darkOakXY, 'timber');
    fillBox(g, lx, 10, lz, lx + 3, 11, lz + 3, P.brass, 'brass');
  }
  // Lower slatted shelf holding cozy leather book & folded cloth
  fillBox(g, 77, 8, 9, 90, 9, 26, P.oakXZ, 'timber');
  fillBox(g, 79, 10, 12, 87, 13, 22, P.leatherBurgundy, 'fur');
  fillBox(g, 80, 11, 13, 86, 12, 21, P.pillowCream, 'plaster');
  fillBox(g, 79, 10, 21, 87, 13, 22, P.brass, 'brass');
  // Upper enclosed nightstand drawer cabinet with brass cup pull
  fillBox(g, 76, 18, 8, 91, 26, 27, P.oakXY, 'timber');
  fillBox(g, 78, 19, 27, 89, 24, 27, P.darkOakXY, 'timber');
  fillBox(g, 82, 21, 27, 85, 22, 28, P.brassBright, 'brass');
  // Overhanging bevelled tabletop (exact x=91 reaches 2.20m!)
  fillBox(g, 75, 26, 7, 91, 27, 28, P.oakXZ, 'timber');
  fillBox(g, 91, 26, 7, 91, 27, 28, P.endgrainDark, 'endgrain');

  // Dry glazed cobalt ceramic carafe on front-right nightstand corner
  drawCap(g, 87, 28, 22, 2.3, P.glazeCobalt, 'glaze');
  drawCap(g, 87, 29, 22, 2.7, P.glazeCobalt, 'glaze');
  drawCap(g, 87, 30, 22, 2.7, P.glazeCobalt, 'glaze');
  drawCap(g, 87, 31, 22, 2.0, P.glazeCobalt, 'glaze');
  drawCap(g, 87, 32, 22, 1.5, P.brassBright, 'brass');
  drawCap(g, 87, 33, 22, 2.0, P.glazeCobalt, 'glaze');

  // Ornate brass bedside candle-stand with cream beeswax pillar & glowing emissive_rune flame!
  const csX = 82;
  const csZ = 14;
  drawCap(g, csX, 28, csZ, 3.6, P.brassDark, 'brass');
  drawCap(g, csX, 29, csZ, 2.8, P.brass, 'brass');
  fillBox(g, csX - 1, 30, csZ - 1, csX, 41, csZ, P.brass, 'brass');
  drawCap(g, csX, 36, csZ, 2.1, P.brassBright, 'brass');
  drawCap(g, csX, 42, csZ, 3.2, P.brassBright, 'brass');
  // Thick cream beeswax pillar candle (even-aligned 2x2+ core)
  fillBox(g, csX - 1, 43, csZ - 1, csX + 1, 49, csZ + 1, (x, y, z) => (
    y === 47 && x === csX + 1 ? P.waxDrip(x, y, z) : P.waxCream(x, y, z)
  ), 'plaster');
  // Glowing warm emissive_rune flame surviving LOD1 cleanly!
  fillBox(g, csX - 1, 50, csZ - 1, csX, 53, csZ, P.flameMid, 'emissive_rune');
  fillBox(g, csX - 1, 51, csZ - 1, csX, 52, csZ, P.flameCore, 'emissive_rune');
  fillBox(g, csX, 54, csZ, csX, 55, csZ, P.flameOuter, 'emissive_rune');

  // Clean stray zero-height helper artifacts if any
  clearSafeBox(g, 0, 96, 0, 95, 103, 103);

  return finishRoyal(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

/**
 * 3. `ryl_knights_fullplate_armor_mannequin` (1.30m x 2.20m x 1.10m)
 * Stepped octagonal oak display plinth holding gleaming steel-and-brass full-plate
 * parade armor on a timber cross-stand, draped crimson heraldic tabard, visored
 * sallet helm with sweeping plume & grounded leaning greatsword.
 * Occupied bounds: x = 4..55 (52 vox = 1.30m), y = 0..87 (88 vox = 2.20m), z = 4..47 (44 vox = 1.10m).
 */
export function buildKnightsFullplateArmorMannequin(ctx = {}) {
  const id = 'ryl_knights_fullplate_armor_mannequin';
  const g = makeRoyalGrid(60, 96, 52, [
    'ashlar', 'timber', 'endgrain', 'iron', 'forged_metal',
    'brass', 'fabric', 'silk', 'fur', 'plaster',
  ]);
  const P = makeRoyalPalettes();
  const cx = 26;
  const cz = 25;

  // 1. Stepped octagonal oak display plinth resting on slate pad (EXACT footprint x=4..55 = 1.30m, z=4..47 = 1.10m!)
  drawOctagonCap(g, cx, 0, cz, 21.5, P.slateXZ, 'ashlar');
  drawOctagonCap(g, cx, 1, cz, 21.5, P.slateXZ, 'ashlar');
  // Grounded right-side sword-rest buttress pad extending smoothly to x = 55 (1.30m!)
  fillBox(g, 43, 0, 22, 55, 2, 34, P.slateXZ, 'ashlar');
  fillBox(g, 45, 2, 24, 53, 5, 32, P.darkOakXZ, 'timber');
  fillBox(g, 46, 5, 26, 51, 6, 31, P.leatherDark, 'fur');
  fillBox(g, 46, 5, 26, 51, 5, 31, P.brassDark, 'brass');

  // Stepped oak octagonal drum (y = 2..9)
  for (let y = 2; y <= 5; y += 1) {
    drawOctagonCap(g, cx, y, cz, 19.8, P.darkOakXY, 'timber');
  }
  drawOctagonCap(g, cx, 6, cz, 20.4, P.endgrainDark, 'endgrain');
  for (let y = 7; y <= 9; y += 1) {
    drawOctagonCap(g, cx, y, cz, 17.8, P.oakXY, 'timber');
  }
  // Crimson velvet presentation deck top (EVEN-ALIGNED y = 10..11 so LOD1 stays lush crimson!) framed by outer brass bezel
  drawOctagonCap(g, cx, 10, cz, 16.5, P.brass, 'brass');
  drawOctagonCap(g, cx, 11, cz, 16.5, P.brass, 'brass');
  drawOctagonCap(g, cx, 10, cz, 14.8, P.crimsonFabric, 'fabric');
  drawOctagonCap(g, cx, 11, cz, 14.8, P.crimsonFabric, 'fabric');

  // Gilded brass front dedication nameplate plaque (reaching exact z=47 = 1.10m!) & rear iron bracket plates
  fillBox(g, cx - 6, 3, cz + 19, cx + 6, 6, cz + 22, P.brassDark, 'brass');
  fillBox(g, cx - 4, 4, cz + 22, cx + 4, 5, cz + 22, P.brassBright, 'brass');
  fillBox(g, cx - 5, 3, cz - 21, cx + 5, 5, cz - 19, P.iron, 'iron');
  for (const [ox, oz] of [[-14, 14], [14, 14], [-14, -14], [14, -14]]) {
    fillBox(g, cx + ox - 1, 2, cz + oz - 1, cx + ox + 1, 5, cz + oz + 1, P.ironDark, 'iron');
  }

  // 2. Heavy timber cross-stand armor rack rising cleanly from plinth (y = 12..75)
  fillBox(g, cx - 1, 12, cz - 2, cx + 2, 74, cz + 1, P.darkOakXY, 'timber');
  // Splayed wooden support gussets anchoring central post
  fillBox(g, cx - 4, 12, cz - 3, cx + 5, 14, cz + 2, P.darkOakXZ, 'timber');
  // Horizontal shoulder crossbar clearly visible behind pauldrons & under arms (y = 58..61)
  fillBox(g, cx - 14, 58, cz - 2, cx + 15, 61, cz + 1, P.oakXY, 'timber');
  fillBox(g, cx - 15, 58, cz - 2, cx - 14, 61, cz + 1, P.endgrainDark, 'endgrain');
  fillBox(g, cx + 15, 58, cz - 2, cx + 16, 61, cz + 1, P.endgrainDark, 'endgrain');
  // Secondary waist crossbar
  fillBox(g, cx - 8, 39, cz - 2, cx + 9, 41, cz + 1, P.darkOakXY, 'timber');

  // 3. Gleaming steel & brass full-plate sabatons, greaves, poleyns & cuisses (y = 12..42)
  for (const side of [-1, 1]) {
    const lx = side < 0 ? cx - 6 : cx + 3;
    // Articulated pointed steel sabaton boots seated squarely on crimson velvet (y = 12..14!)
    fillBox(g, lx, 12, cz - 2, lx + 4, 14, cz + 8, P.steelMid, 'forged_metal');
    fillBox(g, lx + 1, 12, cz + 8, lx + 3, 13, cz + 10, P.steelBright, 'forged_metal');
    fillBox(g, lx + 1, 13, cz - 3, lx + 3, 13, cz - 2, P.brassBright, 'brass');
    // Contoured steel greave shinplate + brass ankle band
    fillBox(g, lx, 15, cz - 2, lx + 4, 26, cz + 3, (x, y, z) => (
      z === cz + 3 && x === lx + 2 ? P.steelBright(x, y, z) : P.steelMid(x, y, z)
    ), 'forged_metal');
    fillBox(g, lx, 15, cz - 2, lx + 4, 16, cz + 3, P.brass, 'brass');
    // Sculpted poleyn knee-cop with proud gilded brass side wing
    fillBox(g, lx - (side < 0 ? 1 : 0), 27, cz - 2, lx + 4 + (side > 0 ? 1 : 0), 31, cz + 4, P.steelBright, 'forged_metal');
    fillBox(g, side < 0 ? lx - 1 : lx + 5, 28, cz, side < 0 ? lx - 1 : lx + 5, 30, cz + 2, P.brassBright, 'brass');
    // Flared cuisse thigh-plates
    fillBox(g, lx - 1, 32, cz - 3, lx + 5, 41, cz + 4, P.steelMid, 'forged_metal');
    fillBox(g, lx - 1, 32, cz + 4, lx + 5, 33, cz + 4, P.brass, 'brass');
  }

  // 4. Chainmail faulds, cuirass breastplate, tassets & heraldic crimson tabard (y = 33..66)
  // Dark iron mail skirt base
  fillBox(g, cx - 8, 36, cz - 6, cx + 9, 44, cz + 5, P.iron, 'iron');
  // Broad anatomical steel cuirass torso (V-taper swelling to keeled chest ridge!)
  for (let y = 43; y <= 65; y += 1) {
    const t = (y - 43) / 22;
    const hw = Math.round(lerp(7, 10, Math.sin(t * Math.PI * 0.62)));
    const hzF = Math.round(lerp(5, 8, Math.sin(t * Math.PI * 0.7)));
    const hzB = Math.round(lerp(5, 7, Math.sin(t * Math.PI * 0.65)));
    fillBox(g, cx - hw, y, cz - hzB, cx + hw + 1, y, cz + hzF, (x, yy, z) => {
      if (y === 43 || y === 65) return P.brass(x, yy, z);
      const ridge = Math.abs(x - (cx + 0.5)) <= 1.2 && z >= cz + hzF - 1;
      return ridge ? P.steelBright(x, yy, z) : P.steelMid(x, yy, z);
    }, y === 43 || y === 65 ? 'brass' : 'forged_metal');
  }
  // Articulated leather & brass waist belt
  fillBox(g, cx - 9, 43, cz - 7, cx + 10, 45, cz + 7, P.leatherDark, 'fur');
  fillBox(g, cx - 2, 42, cz + 7, cx + 3, 46, cz + 8, P.brassBright, 'brass');

  // Draped crimson heraldic tabard front & rear with gold borders & Morningstar sunburst!
  // Front skirt hanging between thighs (split center hem y = 26..42)
  fillBox(g, cx - 6, 26, cz + 5, cx + 7, 42, cz + 7, (x, y) => (
    x <= cx - 5 || x >= cx + 6 || y <= 27 ? P.goldSilk(x, y, cz + 6) : P.crimsonFabric(x, y, cz + 6)
  ), 'silk');
  clearSafeBox(g, cx, 26, cz + 5, cx + 1, 30, cz + 7);
  // Front chest tabard drape carrying crisp Morningstar sunburst crest (gemMat 'plaster' -> zero stray glaze!)
  fillBox(g, cx - 6, 46, cz + 6, cx + 7, 62, cz + 9, (x, y) => (
    x <= cx - 5 || x >= cx + 6 ? P.goldSilk(x, y, cz + 8) : P.crimsonBright(x, y, cz + 8)
  ), 'silk');
  drawSunburstMedallion(g, cx, 54, cz + 8, cz + 9, 2.5, 4.8, 3.6, 8, P, P.plumeIvory, 'plaster');
  // Flowing rear crimson heraldic mantle/capelet draping down backplate (Back 3/4 view!)
  fillBox(g, cx - 8, 25, cz - 9, cx + 9, 63, cz - 6, (x, y, z) => (
    x <= cx - 7 || x >= cx + 8 || y <= 26 ? P.goldSilk(x, y, z) : P.crimsonFabric(x, y, z)
  ), 'silk');
  // Subtle pleated shadow folds down rear mantle
  for (const fx of [cx - 4, cx + 1, cx + 5]) {
    fillBox(g, fx, 27, cz - 9, fx + 1, 61, cz - 9, P.crimsonDark, 'silk');
  }

  // 5. Layered pauldrons, haute-pieces & articulated gauntlets (arms posed gracefully!)
  for (const side of [-1, 1]) {
    const shX = side < 0 ? cx - 12 : cx + 11;
    // Broad globose parade pauldron with brass trim edges & raised haute-piece neck guard
    drawEllipsoid(g, shX, 61, cz, 4.8, 4.5, 5.2, P.steelMid, 'forged_metal');
    fillBox(g, shX - 3, 62, cz - 4, shX + 3, 65, cz + 4, P.brass, 'brass');
    // Raised haute-piece ridge flanking gorget
    fillBox(g, side < 0 ? shX + 3 : shX - 3, 63, cz - 3, side < 0 ? shX + 4 : shX - 2, 68, cz + 3, P.steelBright, 'forged_metal');
    // Armored steel inner shoulder gusset closing back-armpit gap cleanly
    fillBox(g, shX - 2, 54, cz - 3, shX + 2, 58, cz + 3, P.steelDark, 'forged_metal');
    fillBox(g, shX - 2, 54, cz - 2, shX + 2, 56, cz + 2, P.iron, 'iron');
    // Articulated rerebrace -> couter elbow -> vambrace -> armored gauntlet
    const elbowX = side < 0 ? cx - 14 : cx + 15;
    const handX = side < 0 ? cx - 11 : cx + 17;
    const handZ = side < 0 ? cz + 4 : cz + 5;
    drawBeam(g, [shX, 57, cz], [elbowX, 49, cz - 1], 2.2, 2.0, P.steelMid, 'forged_metal');
    // Flared heart-shaped couter elbow-cop with brass rivet
    fillBox(g, elbowX - 2, 47, cz - 3, elbowX + 2, 51, cz + 2, P.steelBright, 'forged_metal');
    fillBox(g, elbowX + side * 2, 48, cz - 1, elbowX + side * 2, 50, cz + 1, P.brassBright, 'brass');
    // Forearm vambrace descending forward toward belt / sword
    drawBeam(g, [elbowX, 48, cz - 1], [handX, 39, handZ], 1.9, 1.6, P.steelMid, 'forged_metal');
    // Dark leather cuff trim + steel gauntlet fist
    fillBox(g, handX - 2, 37, handZ - 2, handX + 2, 40, handZ + 2, P.leatherDark, 'fur');
    fillBox(g, handX - 2, 35, handZ - 2, handX + 2, 38, handZ + 2, P.steelBright, 'forged_metal');
    fillBox(g, handX - 1, 36, handZ + 2, handX + 1, 37, handZ + 2, P.brass, 'brass');
  }

  // 6. Rolled steel & gilded gorget collar + visored sallet helm & sweeping plume (y = 65..87!)
  drawCap(g, cx + 0.5, 65, cz + 0.5, 6.2, P.steelMid, 'forged_metal');
  drawCap(g, cx + 0.5, 66, cz + 0.5, 5.8, P.brass, 'brass');
  // Articulated bevor chin-guard
  drawCap(g, cx + 0.5, 67, cz + 0.5, 5.2, P.steelMid, 'forged_metal');
  drawCap(g, cx + 0.5, 68, cz + 0.5, 5.4, P.steelMid, 'forged_metal');
  fillBox(g, cx - 3, 67, cz + 5, cx + 4, 70, cz + 6, P.steelBright, 'forged_metal');
  // Sallet skull dome (y = 69..81)
  drawEllipsoid(g, cx + 0.5, 75, cz, 5.8, 6.5, 6.4, P.steelMid, 'forged_metal');
  // Iconic sweeping rear sallet tail-guard flaring backward over nape!
  for (let i = 0; i < 6; i += 1) {
    fillBox(g, cx - 4, 73 - i, cz - 4 - i, cx + 5, 75 - i, cz - 1 - i, i === 5 ? P.brass : P.steelBright, i === 5 ? 'brass' : 'forged_metal');
  }
  // Brow visor ridge + dark recessed horizontal eye-slit groove
  fillBox(g, cx - 4, 74, cz + 5, cx + 5, 75, cz + 7, P.ironDark, 'iron');
  fillBox(g, cx - 4, 76, cz + 5, cx + 5, 77, cz + 8, P.steelBright, 'forged_metal');
  fillBox(g, cx - 4, 71, cz + 5, cx + 5, 73, cz + 7, P.steelMid, 'forged_metal');
  fillBox(g, cx - 4, 70, cz + 6, cx + 5, 70, cz + 7, P.brass, 'brass');
  // Brass helmet crown comb & sweeping crimson + ivory ostrich crest plume peaking at EXACT y = 87!
  fillBox(g, cx - 1, 80, cz - 4, cx + 2, 83, cz + 4, P.brassBright, 'brass');
  drawBeam(g, [cx, 82, cz + 2], [cx, 86, cz - 3], 1.6, 2.0, P.crimsonBright, 'silk', { even2: true });
  drawBeam(g, [cx, 86, cz - 3], [cx, 82, cz - 11], 2.0, 1.5, P.plumeIvory, 'plaster', { even2: true });
  drawBeam(g, [cx, 82, cz - 11], [cx, 73, cz - 15], 1.5, 1.1, P.crimsonFabric, 'silk', { even2: true });
  fillBox(g, cx - 1, 84, cz - 3, cx + 1, 87, cz + 1, P.plumeIvory, 'plaster');

  // 7. Grounded leaning two-handed greatsword resting solidly on right plinth buttress!
  // Straight smooth tapered blade slightly canted from buttress notch (48, 5, 29) up to guard (44, 42, 29)
  for (let y = 5; y <= 42; y += 1) {
    const t = (y - 5) / 37;
    const bx = Math.round(lerp(48, 44, t));
    const halfW = t < 0.14 ? 1 : 2;
    fillBox(g, bx - 1, y, 28, bx + halfW - 1, y, 29, (x) => (
      x === bx ? P.steelBright(x, y, 29) : P.steelMid(x, y, 29)
    ), 'forged_metal');
  }
  // Small bridge bracket anchoring upper blade/hilt solidly to knight's right gauntlet/crossbar
  fillBox(g, 41, 36, 28, 45, 38, 30, P.ironDark, 'iron');
  // Wide gilded brass cruciform quillon crossguard (even-aligned 2x2 thickness!)
  fillBox(g, 37, 42, 28, 51, 43, 29, P.brassBright, 'brass');
  fillBox(g, 42, 41, 28, 46, 44, 30, P.brass, 'brass');
  // Two-handed leather-wrapped grip + brass mid-ring + faceted pommel
  fillBox(g, 43, 44, 28, 44, 54, 29, P.leatherDark, 'fur');
  fillBox(g, 42, 49, 28, 45, 50, 29, P.brass, 'brass');
  fillBox(g, 42, 55, 28, 45, 58, 30, P.brassBright, 'brass');
  fillBox(g, 43, 58, 28, 44, 59, 29, P.steelBright, 'forged_metal');

  // Trim exact upper bound ceiling to y = 87 (2.20m exact!)
  clearSafeBox(g, 0, 88, 0, 59, 95, 51);

  return finishRoyal(id, g, ctx, { voxelSizeMeters: VOXEL_SIZE });
}

export const ROYAL_INTERIOR_A_BUILDERS = Object.freeze({
  ryl_morningstar_gilded_sun_throne: buildMorningstarGildedSunThrone,
  ryl_noble_canopy_fourposter_bed: buildNobleCanopyFourposterBed,
  ryl_knights_fullplate_armor_mannequin: buildKnightsFullplateArmorMannequin,
});
