/**
 * @file src/content/packs/culinary_tableware/cul_p2_morningstar_truffle_pheasant.js
 * Pack: pack_c2_culinary_tableware_feasts
 * Luxury Morningstar banquet platter: cream porcelain oval platter with raised gilt-gold rim
 * and scalloped end handles, dark glossy truffle-jus pool, whole golden-brown glazed roast
 * pheasant with crossed drumsticks and pleated white paper frills, carved marbled black
 * truffle medallions, roasted golden shallots, glazed baby carrots, and fresh rosemary/thyme.
 */

import {
  finish,
  grid,
  lathe,
  paint,
  strand,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c2_dish_feast_morningstar_truffle_pheasant';

export const spec = Object.freeze({
  id: entryId,
  name: '晨星松露烤雉鸡',
  category: 'small_prop',
  subCategory: 'culinary_feast',
  voxelSizeMeters: 0.006,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.114 }),
  serving: Object.freeze({ portions: 4, style: 'shared_platter' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['roast_platter', 'plate', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.44, 0.18, 0.32]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.44, 0.18, 0.32]),
      }),
    ]),
  }),
});

const VS = 0.006;
const GRID_W = 74;
const GRID_H = 32;
const GRID_D = 54;
const CX = 37;
const CZ = 27;

/**
 * Sweeps a smooth organic volume along control points `[x, y, z, rx, ry, rz]`.
 */
function sweepOrganic(g, samples, colorFn, matKey = 1) {
  for (let i = 0; i < samples.length - 1; i += 1) {
    const a = samples[i];
    const b = samples[i + 1];
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const steps = Math.max(2, Math.ceil(dist * 1.6));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      const rx = a[3] + (b[3] - a[3]) * t;
      const ry = a[4] + (b[4] - a[4]) * t;
      const rz = a[5] + (b[5] - a[5]) * t;
      g.ellipsoid(x, y, z, rx, ry, rz, colorFn, matKey);
    }
  }
}

/**
 * Stamps a cream porcelain oval platter with a flat grounded foot ring at gy = 0,
 * raised gilt-gold beaded rim, inner gold fillet, and scalloped end handles.
 */
function buildPorcelainPlatter(g, porcelain, porcelainWarm, giltGold, giltDeep) {
  // Strictly flat grounded foot ring at gy = 0
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -24; dx <= 24; dx += 1) {
      const outR = (dx * dx) / (23.2 * 23.2) + (dz * dz) / (15.8 * 15.8);
      const inR = (dx * dx) / (19.2 * 19.2) + (dz * dz) / (12.0 * 12.0);
      if (outR <= 1 && inR >= 1) {
        g.set(CX + dx, 0, CZ + dz, porcelainWarm, 'glaze');
      }
    }
  }

  // Solid lower belly & platter floor (gy = 1..2)
  g.ellipsoid(CX, 1, CZ, 25.0, 0.55, 17.2, porcelainWarm, 'glaze');
  g.ellipsoid(CX, 2, CZ, 27.6, 0.55, 19.2, porcelain, 'glaze');

  // Curved rising walls and wide flared rim (gy = 3..5)
  const wallTiers = [
    { y: 3, rx: 29.8, rz: 20.8, irx: 24.4, irz: 16.0 },
    { y: 4, rx: 31.6, rz: 22.3, irx: 25.8, irz: 17.1 },
    { y: 5, rx: 33.0, rz: 23.8, irx: 26.8, irz: 17.9 },
  ];
  for (const tier of wallTiers) {
    const xSpan = Math.ceil(tier.rx) + 1;
    const zSpan = Math.ceil(tier.rz) + 1;
    for (let dz = -zSpan; dz <= zSpan; dz += 1) {
      for (let dx = -xSpan; dx <= xSpan; dx += 1) {
        const outR = (dx * dx) / (tier.rx * tier.rx) + (dz * dz) / (tier.rz * tier.rz);
        if (outR > 1) continue;
        const inR = (dx * dx) / (tier.irx * tier.irx) + (dz * dz) / (tier.irz * tier.irz);
        if (inR >= 1) {
          const isInnerFillet = tier.y === 5 && inR <= 1.13;
          const isOuterLip = tier.y === 5 && outR >= 0.89;
          if (isInnerFillet || isOuterLip) {
            g.set(CX + dx, tier.y, CZ + dz, isOuterLip ? giltGold : giltDeep, 'brass');
          } else {
            g.set(CX + dx, tier.y, CZ + dz, porcelain, 'glaze');
          }
        }
      }
    }
  }

  // Raised gilt-gold beaded lip at gy = 6
  for (let i = 0; i < 180; i += 1) {
    const a = (i / 180) * Math.PI * 2;
    const x = Math.round(CX + Math.cos(a) * 32.6);
    const z = Math.round(CZ + Math.sin(a) * 23.4);
    const bead = i % 3 === 0 ? giltGold : giltDeep;
    g.set(x, 6, z, bead, 'brass');
  }

  // Scalloped end handles at -X and +X ends
  for (const side of [-1, 1]) {
    const baseX = CX + side * 32;
    const lobeOffsets = [
      { dz: -5, dx: 2.2, r: 2.3, yTop: 6 },
      { dz: 0, dx: 3.4, r: 2.8, yTop: 7 },
      { dz: 5, dx: 2.2, r: 2.3, yTop: 6 },
    ];
    for (const lobe of lobeOffsets) {
      const lx = baseX + side * lobe.dx;
      const lz = CZ + lobe.dz;
      g.ellipsoid(lx, 5, lz, lobe.r, 0.7, lobe.r, porcelain, 'glaze');
      g.ellipsoid(lx + side * 0.6, lobe.yTop, lz, lobe.r * 0.85, 0.6, lobe.r * 0.85, giltGold, 'brass');
    }
    // Gilded scroll crest connecting the three scallops
    strand(
      g,
      [
        [baseX + side * 1.4, 6, CZ - 6.5],
        [baseX + side * 3.4, 6.5, CZ - 3.5],
        [baseX + side * 4.2, 7.2, CZ],
        [baseX + side * 3.4, 6.5, CZ + 3.5],
        [baseX + side * 1.4, 6, CZ + 6.5],
      ],
      giltGold,
      0.7,
      'brass'
    );
  }
}

/**
 * Fills the central oval well with a dark glossy truffle-jus pool.
 */
function buildTruffleJusPool(g, jusDark, jusWarm, isLod1) {
  for (let dz = -18; dz <= 18; dz += 1) {
    for (let dx = -26; dx <= 26; dx += 1) {
      const r2 = (dx * dx) / (25.2 * 25.2) + (dz * dz) / (16.8 * 16.8);
      if (r2 > 1) continue;
      const x = CX + dx;
      const z = CZ + dz;
      const edgeRing = r2 > 0.78;
      g.set(x, 3, z, jusDark, 'glaze');
      g.set(x, 4, z, edgeRing ? jusWarm : jusDark, 'glaze');
    }
  }

  // Fine glossy jus oil droplets and shaved truffle flecks on the sauce surface (LOD0 only)
  if (!isLod1) {
    const droplets = [
      [19, 19], [23, 36], [28, 15], [34, 39], [42, 15],
      [48, 38], [54, 21], [56, 31], [51, 17], [25, 16],
      [39, 40], [46, 16], [21, 32], [53, 35],
    ];
    for (let i = 0; i < droplets.length; i += 1) {
      const [x, z] = droplets[i];
      g.set(x, 4, z, i % 3 === 0 ? 0x7a4722 : 0x5d3216, 'glaze');
      if (i % 2 === 0) {
        g.set(x + 1, 4, z, 0x1b1512, 'glaze');
      }
    }
  }
}

/**
 * Stamps a pleated white paper frill (manchette) with a crimson/gold twine band
 * around the bone tip of a crossed pheasant drumstick.
 */
function buildPaperFrill(g, bx, by, bz, dirX, dirY, dirZ) {
  const len = Math.hypot(dirX, dirY, dirZ) || 1;
  const ux = dirX / len;
  const uy = dirY / len;
  const uz = dirZ / len;

  // Exposed bone tip & twine collar
  g.ellipsoid(bx, by, bz, 1.35, 1.35, 1.35, 0x9e2a2b);
  g.ellipsoid(bx + ux * 0.9, by + uy * 0.9, bz + uz * 0.9, 1.25, 1.25, 1.25, 0xd4a438, 'brass');

  // Flared white pleated paper crown
  const paperLight = 0xf7f2e8;
  const paperShade = 0xe3dac9;
  for (let step = 1; step <= 4; step += 1) {
    const cx = bx + ux * (1.2 + step * 0.85);
    const cy = by + uy * (1.2 + step * 0.85);
    const cz = bz + uz * (1.2 + step * 0.85);
    const rad = 1.2 + step * 0.48;
    // Build an orthonormal basis around (ux, uy, uz)
    const refX = Math.abs(uy) < 0.85 ? 0 : 1;
    const refY = Math.abs(uy) < 0.85 ? 1 : 0;
    const refZ = 0;
    let vx = uy * refZ - uz * refY;
    let vy = uz * refX - ux * refZ;
    let vz = ux * refY - uy * refX;
    const vLen = Math.hypot(vx, vy, vz) || 1;
    vx /= vLen;
    vy /= vLen;
    vz /= vLen;
    const wx = uy * vz - uz * vy;
    const wy = uz * vx - ux * vz;
    const wz = ux * vy - uy * vx;

    const ringSamples = 14;
    for (let k = 0; k < ringSamples; k += 1) {
      const ang = (k / ringSamples) * Math.PI * 2;
      const flute = step === 4 ? (k % 2 === 0 ? 1.18 : 0.84) : 1.0;
      const px = cx + (vx * Math.cos(ang) + wx * Math.sin(ang)) * rad * flute;
      const py = cy + (vy * Math.cos(ang) + wy * Math.sin(ang)) * rad * flute;
      const pz = cz + (vz * Math.cos(ang) + wz * Math.sin(ang)) * rad * flute;
      g.set(px, py, pz, k % 2 === 0 ? paperLight : paperShade, 'fabric');
    }
  }
}

/**
 * Sculpts the whole golden-brown glazed roast pheasant with plump breast,
 * tucked wings, crossed drumsticks, paper frills, and marbled black truffle slices.
 */
function buildRoastPheasant(g) {
  const skinLight = paint('glaze', 0xd6832d);
  const skinMid = paint('glaze', 0xb05d1c);
  const skinDeep = paint('glaze', 0x783812);
  const wingCrisp = paint('glaze', 0x6b2f0e);

  const roastSkin = (x, y, z) => {
    if (y >= 17) return skinLight(x, y, z);
    if (y >= 11) return skinMid(x, y, z);
    return skinDeep(x, y, z);
  };

  // Main plump roast pheasant body & high breast dome (grounded solidly into jus pool)
  sweepOrganic(
    g,
    [
      [23, 8.5, CZ, 4.2, 4.2, 5.2],
      [28, 10.5, CZ, 6.2, 5.8, 7.6],
      [35, 12.2, CZ, 8.2, 7.2, 9.2],
      [42, 12.0, CZ, 7.6, 6.8, 8.5],
      [48, 10.2, CZ, 5.4, 5.2, 6.2],
      [52, 8.4, CZ, 3.2, 3.2, 3.8],
    ],
    roastSkin
  );

  // Sculpted breast keel crown & golden basted highlight ridge (~gy = 19 -> 0.114m)
  sweepOrganic(
    g,
    [
      [31, 16.5, CZ, 3.2, 2.4, 4.6],
      [37, 17.6, CZ, 4.2, 2.6, 5.2],
      [43, 16.8, CZ, 3.4, 2.3, 4.4],
    ],
    (x, y, z) => (y >= 19 ? 0xe59c42 : skinLight(x, y, z))
  );

  // Tucked roasted wings hugging both flanks
  for (const side of [-1, 1]) {
    sweepOrganic(
      g,
      [
        [45, 10.5, CZ + side * 7.8, 3.2, 2.8, 2.4],
        [40, 9.5, CZ + side * 9.5, 4.2, 2.6, 2.2],
        [34, 8.2, CZ + side * 9.6, 3.4, 2.0, 1.8],
        [30, 7.2, CZ + side * 8.4, 2.0, 1.4, 1.4],
      ],
      (x, y, z) => (x <= 34 ? wingCrisp(x, y, z) : roastSkin(x, y, z))
    );
  }

  // Plump thighs & crossed drumsticks sweeping toward the tail end
  // Left thigh (-Z) crossing over to +Z
  sweepOrganic(
    g,
    [
      [29, 9.5, CZ - 7.5, 4.6, 3.8, 3.8],
      [25, 11.2, CZ - 5.2, 3.4, 3.0, 3.0],
      [22, 13.4, CZ - 1.5, 2.2, 2.0, 2.0],
      [19, 15.4, CZ + 2.4, 1.5, 1.5, 1.5],
    ],
    roastSkin
  );
  // Right thigh (+Z) crossing slightly above to -Z
  sweepOrganic(
    g,
    [
      [29, 9.5, CZ + 7.5, 4.6, 3.8, 3.8],
      [25, 11.8, CZ + 5.2, 3.4, 3.0, 3.0],
      [22, 14.8, CZ + 1.4, 2.2, 2.0, 2.0],
      [18.5, 17.2, CZ - 2.6, 1.5, 1.5, 1.5],
    ],
    roastSkin
  );

  // White pleated paper frills (manchettes) on both crossed drumstick tips
  buildPaperFrill(g, 18.5, 15.8, CZ + 3.0, -0.75, 0.45, 0.72);
  buildPaperFrill(g, 18.0, 17.6, CZ - 3.2, -0.75, 0.52, -0.72);

  // Carved marbled black truffle medallions overlapping across the golden breast
  const truffleSlices = [
    { x: 32, y: 18.5, z: CZ - 1.5, rx: 2.6, rz: 2.3 },
    { x: 35.5, y: 19.6, z: CZ + 1.2, rx: 2.8, rz: 2.5 },
    { x: 39.2, y: 19.7, z: CZ - 1.2, rx: 2.8, rz: 2.4 },
    { x: 42.8, y: 18.8, z: CZ + 1.1, rx: 2.6, rz: 2.3 },
    { x: 45.8, y: 17.3, z: CZ - 0.6, rx: 2.2, rz: 2.0 },
  ];
  for (const s of truffleSlices) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d2 = (dx * dx) / (s.rx * s.rx) + (dz * dz) / (s.rz * s.rz);
        if (d2 > 1) continue;
        const px = Math.round(s.x + dx);
        const pz = Math.round(s.z + dz);
        const py = Math.round(s.y - d2 * 0.6);
        let col = 0x26201d;
        if (d2 > 0.68) {
          col = 0x1a1614; // dark ebony peridium crust
        } else if (((px * 3 + pz * 5) & 7) === 0 || ((px - pz * 2) & 7) === 1) {
          col = 0x7c6c5d; // pale marbled truffle vein
        } else if (((px + pz) & 3) === 0) {
          col = 0x453b34;
        }
        g.set(px, py, pz, col);
        g.set(px, py - 1, pz, 0x211c19);
      }
    }
  }
}

/**
 * Places roasted golden shallots, glazed baby carrots, and fresh rosemary/thyme sprigs
 * around the platter rim and pheasant flanks.
 */
function buildGarnishes(g, isLod1) {
  const shallotSkin = paint('glaze', 0xc77d34);
  const shallotCore = paint('glaze', 0xe2a85c);
  const carrotGlaze = paint('glaze', 0xe36b1e);
  const carrotDeep = paint('glaze', 0xb84810);

  // Roasted golden shallots nestled around the platter
  const shallots = [
    [22, 6, 15, 2.7, 2.2, 2.2],
    [32, 6, 13, 2.9, 2.3, 2.3],
    [45, 6, 14, 2.6, 2.1, 2.2],
    [54, 6, 21, 2.8, 2.2, 2.2],
    [53, 6, 33, 2.7, 2.2, 2.3],
    [41, 6, 40, 2.9, 2.3, 2.2],
    [26, 6, 39, 2.6, 2.1, 2.2],
  ];
  for (let i = 0; i < shallots.length; i += 1) {
    const [x, y, z, rx, ry, rz] = shallots[i];
    g.ellipsoid(x, y, z, rx, ry, rz, (px, py, pz) => {
      if (py >= y + 1 && Math.abs(px - x) <= 1) return shallotCore(px, py, pz);
      return shallotSkin(px, py, pz);
    });
    // Caramelized root/stem tip
    g.set(x + (i % 2 === 0 ? 2 : -2), y + 1, z, 0x542c16);
  }

  // Glazed baby carrots arranged in neat pairs around the pheasant
  const carrots = [
    [[55, 6, 25], [59, 7, 29]],
    [[54, 6, 29], [58, 7, 24]],
    [[17, 6, 23], [21, 6.5, 19]],
    [[16, 6, 30], [20, 6.5, 34]],
    [[48, 6, 38], [52, 6.5, 35]],
    [[37, 6, 13], [42, 6.5, 14]],
  ];
  for (const [p0, p1] of carrots) {
    const steps = 6;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const x = p0[0] + (p1[0] - p0[0]) * t;
      const y = p0[1] + (p1[1] - p0[1]) * t;
      const z = p0[2] + (p1[2] - p0[2]) * t;
      const r = 1.45 - t * 0.65;
      g.ellipsoid(x, y, z, r, r * 0.85, r, t > 0.65 ? carrotDeep : carrotGlaze);
    }
    // Trimmed fresh green carrot crown at thick end
    g.set(p0[0], p0[1] + 1, p0[2], 0x457d2c, 'foliage');
    g.set(p0[0] - 1, p0[1] + 1, p0[2], 0x356322);
  }

  // Fresh rosemary & thyme stems curving around the platter inner rim
  const herbStems = [
    [[24, 6, 13], [30, 6.5, 11.5], [37, 6.5, 11.5], [44, 6, 12.5]],
    [[49, 6, 15], [55, 6.5, 19], [58, 6.5, 24]],
    [[56, 6, 32], [51, 6.5, 37], [45, 6.5, 40.5]],
    [[37, 6, 42], [30, 6.5, 41.5], [23, 6, 39]],
    [[19, 6, 34], [16, 6.5, 28], [17, 6, 21]],
  ];

  for (let sIdx = 0; sIdx < herbStems.length; sIdx += 1) {
    const pts = herbStems[sIdx];
    strand(g, pts, 0x4b5c2a, 0, 'foliage');

    // Fine rosemary needles & thyme leaf clusters (omitted in LOD1 for clean vertex reduction)
    if (!isLod1) {
      for (let i = 0; i < pts.length - 1; i += 1) {
        const a = pts[i];
        const b = pts[i + 1];
        const segLen = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2])));
        for (let k = 0; k <= segLen; k += 1) {
          const t = k / segLen;
          const sx = Math.round(a[0] + (b[0] - a[0]) * t);
          const sy = Math.round(a[1] + (b[1] - a[1]) * t);
          const sz = Math.round(a[2] + (b[2] - a[2]) * t);
          const colA = (k + sIdx) % 2 === 0 ? 0x316e2c : 0x4a8c38;
          const colB = (k + sIdx) % 3 === 0 ? 0x67a649 : 0x3a7a31;
          g.set(sx + ((k % 2) * 2 - 1), sy + 1, sz, colA, 'foliage');
          g.set(sx, sy + 1, sz + (((k + 1) % 2) * 2 - 1), colB, 'foliage');
          if (k % 2 === 0) {
            g.set(sx + ((sIdx % 2) * 2 - 1), sy, sz + 1, 0x2b5c26, 'foliage');
          }
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);
  g.materialKeys = ['plaster'];
  g._matIndexByKey = new Map([['plaster', 1]]);

  const porcelain = paint('glaze', 0xf3ead8);
  const porcelainWarm = paint('glaze', 0xe6d9c2);
  const giltGold = paint('metal', 0xd9ad42);
  const giltDeep = paint('metal', 0xb38226);
  const jusDark = paint('glaze', 0x2d160e);
  const jusWarm = paint('glaze', 0x452214);

  buildPorcelainPlatter(g, porcelain, porcelainWarm, giltGold, giltDeep);
  buildTruffleJusPool(g, jusDark, jusWarm, isLod1);
  buildRoastPheasant(g);
  buildGarnishes(g, isLod1);

  // Small decorative gilt medallion crest centered on the front rim
  lathe(g, CX, CZ + 22, [[5, 1.4], [6, 1.0]], giltGold, 'brass');

  const handle = finish(id, g, ctx);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
