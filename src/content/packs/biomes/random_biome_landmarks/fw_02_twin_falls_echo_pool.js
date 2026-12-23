/**
 * @file src/content/packs/biomes/random_biome_landmarks/fw_02_twin_falls_echo_pool.js
 * Skill 15 Mastercraft Biome Wonder module (FW-02 Seat 8):
 * `c8_lnd_twin_falls_echo_pool` (双瀑回音潭 / Twin-Cascade Echo Plunge Pool).
 *
 * Amphitheater cliff cascade and resonant plunge-pool landmark:
 * - Grounded at y = 0 on dark slate bedrock sculpted into a DRY crescent plunge pool
 *   basin with wet river boulders, weathered stepping stones across the south outlet sill,
 *   and zero baked static water or waterfall voxels.
 * - Dramatic stepped amphitheater cliff face of stratified slate and moss-draped limestone
 *   carved with two parallel recessed rock cascade chutes flanking a central vaulted
 *   resonant echo grotto hung with stalactites and cliff moss.
 * - Mist-fed woodland fern clusters and clinging gnarled cliff-face highland pines.
 * - Runtime water driven by `spec.waterBasin`, `interiorMeta.waterCavities`, and
 *   `waterFeatures` (plunge pool surface plus twin cascade chutes) with cascade mist
 *   and echo resonance recorded in `kineticMetadata` (`kineticParts: []`).
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c8_lnd_twin_falls_echo_pool';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.05; // <= 0.05m flora_and_landforms standard
const DIM_X = 184; // 9.20m wide amphitheater span
const DIM_Y = 128; // 6.40m tall cliff and pine crown
const DIM_Z = 128; // 6.40m deep from cliff crest to outlet sill

const CX = 92;
const CZ = 64;

export const facadePlan = Object.freeze({
  a: 4,
  b: 179,
  c: 4,
  d: 123,
  grade: 0,
  plate: 112,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..179 (cx = 92), z = 4..123 (cz = 64), y = 0..121 (minY = 0)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const PLUNGE_POOL_BASIN = Object.freeze({
  id: 'echo_crescent_plunge_pool',
  kind: 'plunge_pool_basin',
  bedY: r4(4 * VOXEL_SIZE),
  lipY: r4(15 * VOXEL_SIZE),
  surfaceY: r4(12.2 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 36, y0: 5, z0: 54, x1: 148, y1: 15, z1: 102 }),
  min: localPos(36, 5, 54),
  max: localPos(149, 16, 103),
});

const WEST_CASCADE_CHUTE = Object.freeze({
  id: 'west_rock_cascade_chute',
  kind: 'waterfall_rock_chute',
  bedY: r4(14 * VOXEL_SIZE),
  lipY: r4(102 * VOXEL_SIZE),
  surfaceY: r4(58 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 50, y0: 14, z0: 38, x1: 62, y1: 102, z1: 52 }),
  min: localPos(50, 14, 38),
  max: localPos(63, 103, 53),
});

const EAST_CASCADE_CHUTE = Object.freeze({
  id: 'east_rock_cascade_chute',
  kind: 'waterfall_rock_chute',
  bedY: r4(14 * VOXEL_SIZE),
  lipY: r4(102 * VOXEL_SIZE),
  surfaceY: r4(58 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 122, y0: 14, z0: 38, x1: 134, y1: 102, z1: 52 }),
  min: localPos(122, 14, 38),
  max: localPos(135, 103, 53),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(44 * VOXEL_SIZE), r3(68 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
});

export const kineticMetadata = Object.freeze({
  motionType: 'twin_cascade_mist_and_echo_resonance',
  windResponsive: true,
  mistPlumeDensity: 0.72,
  echoGrottoReverbSeconds: 2.6,
  cascadeFlowSpeedMetersPerSec: 3.4,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: 'Twin-Cascade Echo Plunge Pool',
  nameZh: '双瀑回音潭',
  nameEn: 'Twin-Cascade Echo Plunge Pool',
  lore: 'Amphitheater cliff of mossy slate framing twin carved cascade chutes and a central stalactite echo grotto above a dry crescent plunge-pool basin.',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'highland_waterfall_sanctuaries',
  grade: 0,
  footprintW: r3(176 * VOXEL_SIZE),
  footprintD: r3(120 * VOXEL_SIZE),
  totalHeightM: r3(122 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  hasStaticWaterVoxels: false,
  tags: Object.freeze(['biome_wonder', 'waterfall', 'plunge_pool', 'echo_grotto', 'cliff', 'landmark']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 6) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function vnoise3(x, y, z) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);
  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function cliffStrataColor(x, y, z, P) {
  // Multi-octave 3D organic value noise (zero horizontal zebra stripes, zero polka-dots)
  const nLarge = vnoise3(x * 0.045, y * 0.075, z * 0.045);
  const nMid = vnoise3(x * 0.11 + 7.3, y * 0.13 + 2.1, z * 0.11 + 4.7);
  const nFine = vnoise3(x * 0.24 - 3.1, y * 0.22 + 9.4, z * 0.24 + 1.9);
  const v = nLarge * 0.52 + nMid * 0.31 + nFine * 0.17;
  if (v < 0.34) return P.slateDeep;
  if (v < 0.52) return P.slateMid;
  if (v < 0.69) return P.limestoneMid;
  return P.limestoneLight;
}

function addCliffPine(g, cx, baseY, cz, leanX, P) {
  // Gnarled wind-sculpted cliff pine trunk with flared root grip
  const topX = cx + leanX;
  const topY = Math.min(DIM_Y - 10, baseY + 17);
  strand(g, [[cx - 2, baseY - 2, cz - 1], [cx, baseY + 1, cz]], P.pineBark, 1.8);
  strand(g, [[cx, baseY, cz], [cx + Math.round(leanX * 0.4), baseY + 9, cz + 2], [topX, topY, cz + 4]], P.pineBark, 1.5);
  // Organic multi-lobed layered highland pine foliage clusters (no flat rectangular boxes)
  const pads = [
    [cx + Math.round(leanX * 0.3), baseY + 9, cz + 3, 7.5, 3.6, 6.8],
    [topX - 4, topY - 2, cz + 4, 8.2, 3.8, 7.2],
    [topX + 4, topY + 1, cz + 5, 7.2, 3.5, 6.4],
    [topX, topY + 4, cz + 4, 6.4, 3.4, 5.8],
  ];
  for (let i = 0; i < pads.length; i += 1) {
    const [px, py, pz, rx, ry, rz] = pads[i];
    g.ellipsoid(px, py, pz, rx, ry, rz, (x, y, z) => {
      const n = Math.sin(x * 0.45 + z * 0.4 + i) * 0.5 + (y - py) / ry;
      if (n < -0.25) return P.pineDark;
      if (n < 0.35) return P.pineMid;
      return P.pineBright;
    });
  }
}

function addMistFern(g, cx, baseY, cz, len, P) {
  for (let i = 0; i < 5; i += 1) {
    const ang = (i / 5) * Math.PI * 2 + 0.4;
    for (let s = 1; s <= len; s += 1) {
      const t = s / len;
      const fx = Math.round(cx + Math.cos(ang) * s);
      const fz = Math.round(cz + Math.sin(ang) * s);
      const fy = baseY + Math.round(Math.sin(t * Math.PI * 0.85) * (len * 0.65));
      if (fx >= 4 && fx <= 179 && fy >= 3 && fy < DIM_Y && fz >= 4 && fz <= 123) {
        g.set(fx, fy, fz, t > 0.6 ? P.fernBright : P.fernDark, 1);
      }
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    bedrockDark: coarsePaint('ashlar', 0x353b42, 6),
    poolBedSlate: coarsePaint('ashlar', 0x414952, 6),
    wetStoneDark: 0x2d343b,
    wetStoneMid: 0x4b545e,
    slateDeep: coarsePaint('ashlar', 0x46505c, 4),
    slateMid: coarsePaint('ashlar', 0x626e7a, 4),
    limestoneMid: coarsePaint('ashlar', 0x848b89, 4),
    limestoneLight: 0xa4aba6,
    steppingStone: 0x9aa19c,
    mossDeep: 0x2d5430,
    mossLush: 0x46753b,
    mossBright: 0x6a994e,
    pineBark: 0x523a29,
    pineDark: 0x23452b,
    pineMid: 0x346138,
    pineBright: 0x4f7d47,
    fernDark: 0x336333,
    fernBright: 0x5c9148,
    vineDark: 0x3a6134,
  };

  // =========================================================================
  // 1. GROUNDED BEDROCK & SCULPTED DRY CRESCENT PLUNGE POOL BASIN (y = 0..18)
  // =========================================================================
  // Organic rounded slate bedrock slab at y = 0..2 so LOD0/LOD1 ground cleanly at y = 0
  for (let z = 4; z <= 123; z += 2) {
    for (let x = 4; x <= 179; x += 2) {
      const nx = (x - CX) / 89;
      const nz = (z - 63) / 61;
      const edgeNoise = Math.sin(x * 0.08 + z * 0.07) * 0.06 + Math.cos(z * 0.13 - x * 0.05) * 0.05;
      if (nx * nx + nz * nz <= 1.04 + edgeNoise) {
        clampBox(g, x, 0, z, Math.min(179, x + 1), 2, Math.min(123, z + 1), P.bedrockDark);
      }
    }
  }
  // Wet-darkened slate pool floor at y = 3..4 (DRY cavity above y = 4; ZERO baked water!)
  for (let z = 12; z <= 116; z += 2) {
    for (let x = 14; x <= 168; x += 2) {
      const nx = (x - CX) / 78;
      const nz = (z - 66) / 52;
      if (nx * nx + nz * nz <= 1.02) {
        clampBox(g, x, 3, z, Math.min(169, x + 1), 4, Math.min(117, z + 1), P.poolBedSlate);
      }
    }
  }

  // Raised crescent rocky pool shoreline rim encircling the plunge pool
  for (let z = 44; z <= 123; z += 2) {
    for (let x = 4; x <= 179; x += 2) {
      const dx = (x - CX) / 72;
      const dz = (z - 76) / 36;
      const d = Math.hypot(dx, dz);
      if (d >= 0.88 && d <= 1.30) {
        const inOutlet = Math.abs(x - CX) <= 18 && z >= 100;
        const rimH = inOutlet ? 9 : Math.min(22, 11 + Math.round((d - 0.88) * 24 + Math.sin(x * 0.15 + z * 0.11) * 2.5));
        clampBox(g, x, 5, z, Math.min(179, x + 1), rimH, Math.min(123, z + 1), d < 0.98 ? P.wetStoneMid : cliffStrataColor(x, rimH, z, P));
        if (!inOutlet && rimH >= 15) {
          clampBox(g, x, rimH + 1, z, Math.min(179, x + 1), rimH + 1, Math.min(123, z + 1), ((x + z) % 6 === 0) ? P.mossBright : P.mossLush);
        }
      }
    }
  }

  // Carved South Outlet Spill Channel & Weathered Stepping Stones
  g.clearBox(76, 10, 102, 108, 22, 123);
  clampBox(g, 76, 5, 102, 108, 9, 123, P.wetStoneDark);
  const steppingStones = [
    [80, 10, 112, 5, 3, 4],
    [88, 10, 115, 5, 3, 4],
    [96, 10, 112, 5, 3, 4],
    [104, 10, 115, 5, 3, 4],
  ];
  for (const [sx, sy, sz, rx, h, rz] of steppingStones) {
    clampBox(g, sx - rx, sy, sz - rz, sx + rx, sy + h - 1, sz + rz, P.steppingStone);
    clampBox(g, sx - rx + 1, sy + h, sz - rz + 1, sx + rx - 1, sy + h, sz + rz - 1, P.limestoneLight);
  }

  // =========================================================================
  // 2. ORGANIC AMPHITHEATER CLIFF MASSIF (Craggy Back, Buttressed Flanks, Blended Turf Rim)
  // =========================================================================
  // Build sculpted craggy cliff mass with stepped overhangs, asymmetric rock buttresses
  // on back wall and BOTH side flanks (+X / -X), and smooth 2-voxel organic rock contours.
  for (let x = 6; x <= 177; x += 2) {
    const xEnd = Math.min(177, x + 1);
    const normX = (x - CX) / 86;
    const absNX = Math.abs(normX);
    // Natural crest height silhouette: highest near center/shoulders, stepping down toward flanks
    const crestNoise =
      Math.sin(x * 0.085) * 4.5 +
      Math.cos(x * 0.19 + 0.7) * 3.0 +
      Math.sin(x * 0.37) * 1.5;
    const flankDrop = absNX > 0.68 ? Math.pow((absNX - 0.68) / 0.32, 1.5) * 24 : 0;
    const maxY = Math.max(66, Math.min(106, Math.round(103 - flankDrop + crestNoise)));

    for (let y = 5; y <= maxY; y += 2) {
      const yTop = Math.min(maxY, y + 1);
      const tY = y / 106;
      // Stepped amphitheater curve on front face with natural craggy overhangs & recessed ledges
      const wingForward = Math.round(normX * normX * 36);
      const stepBack = Math.floor(y / 14) * 2.2;
      const frontCrag =
        Math.sin(x * 0.11 + y * 0.07) * 3.5 +
        Math.cos(x * 0.23 - y * 0.11) * 2.0 +
        (y > 68 ? Math.sin(x * 0.06) * 2.5 : 0);
      // Slight overhanging rocky brows at upper mid elevations
      const browOut = (y >= 46 && y <= 58) || (y >= 78 && y <= 88) ? 2.5 : 0;
      const zFront = Math.max(24, Math.min(82, Math.round(45 + wingForward - stepBack + frontCrag + browOut)));

      // Sculpted organic BACK WALL (zBack): deep asymmetric buttresses protruding toward z = 4..26
      // (eliminates the flat sheer rectangular box wall!)
      const backButtress =
        Math.sin(x * 0.062 + 0.9) * 6.5 +
        Math.cos(x * 0.145 - y * 0.042) * 4.2 +
        Math.sin(x * 0.29 + y * 0.09) * 2.0;
      const backTaper = tY * tY * 14 + (absNX > 0.72 ? (absNX - 0.72) * 26 : 0);
      const zBack = Math.max(4, Math.min(zFront - 8, Math.round(9 + backTaper + backButtress * 0.65)));

      // Ground any protruding mid/upper overhang safely down onto the slope
      clampBox(g, x, y, zBack, xEnd, yTop, zFront, (xx, yy, zz) => cliffStrataColor(xx, yy, zz, P));

      // Moss drapes tucked organically onto stepped ledges & craggy upper crevices
      if (y % 18 === 5 && y >= 22 && y <= maxY - 12 && zFront > 28) {
        if (Math.sin(x * 0.17 + y * 0.11) > -0.15) {
          clampBox(g, x, yTop, Math.max(zBack, zFront - 3), xEnd, yTop + 1, zFront + 1, (Math.sin(x * 0.3) > 0) ? P.mossBright : P.mossLush);
        }
      }
    }

    // Blended organic curved turf cap wrapping the upper cliff rim (replaces 3 Lego grass pads!)
    const capZFront = Math.max(24, Math.min(68, Math.round(30 + normX * normX * 26 + Math.sin(x * 0.11) * 3)));
    const capZBack = Math.max(8, Math.round(18 + (absNX > 0.72 ? (absNX - 0.72) * 22 : 0) + Math.cos(x * 0.14) * 3));
    if (capZFront > capZBack) {
      clampBox(g, x, maxY, capZBack, xEnd, maxY + 1, capZFront, P.mossDeep);
      if (Math.sin(x * 0.13) > -0.35) {
        clampBox(g, x, maxY + 2, capZBack + 2, xEnd, maxY + 2, capZFront - 2, (Math.cos(x * 0.25) > 0) ? P.mossBright : P.mossLush);
      }
    }
  }

  // Asymmetric rocky buttress shoulders anchoring BOTH side flanks (-X and +X) so SIDE (+X) reads craggy & natural
  const flankButtresses = [
    [16, 42, 16, 56, 18],
    [22, 62, 14, 34, 16],
    [168, 44, 16, 54, 18],
    [162, 64, 14, 36, 16],
    [52, 14, 18, 52, 14],
    [92, 10, 22, 68, 16],
    [132, 16, 19, 48, 14],
  ];
  for (const [bx, bz, rx, h, rz] of flankButtresses) {
    for (let y = 5; y <= h; y += 3) {
      const f = 1 - (y / h) * 0.58;
      const sx = Math.max(3, rx * f + Math.sin(y * 0.18 + bx) * 2.2);
      const sz = Math.max(3, rz * f + Math.cos(y * 0.16 + bz) * 2.2);
      const ox = Math.sin(y * 0.12 + bz) * 2;
      g.ellipsoid(bx + ox, y, bz, sx, 3.2, sz, (xx, yy, zz) => cliffStrataColor(xx, yy, zz, P));
    }
    // Natural mossy crown cap clinging to each rock buttress shoulder
    g.ellipsoid(bx, h + 1, bz, Math.max(4, rx * 0.48), 2.0, Math.max(4, rz * 0.48), P.mossLush);
  }

  // =========================================================================
  // 3. CENTRAL RESONANT ECHO GROTTO & TWIN RECESSED ROCK CASCADE CHUTES
  // =========================================================================
  // Carve Central Vaulted Echo Grotto between the twin chutes (x = 76..108, z = 20..56, y = 5..46)
  for (let x = 76; x <= 108; x += 1) {
    const dx = x - CX;
    const archH = 26 + Math.round(Math.sqrt(Math.max(0, 256 - dx * dx)) * 1.15);
    g.clearBox(x, 6, 22, x, archH, 58);
    clampBox(g, x, 6, 19, x, archH, 21, P.wetStoneDark);
  }
  // Hanging limestone stalactites & moss tendrils fringing the Echo Grotto brow (y = 36..44)
  for (const [tx, len] of [
    [82, 6],
    [87, 8],
    [92, 5],
    [97, 7],
    [102, 5],
  ]) {
    clampBox(g, tx - 1, 43 - len, 46, tx + 1, 43, 48, P.limestoneLight);
    clampBox(g, tx, 41 - len, 47, tx, 42 - len, 47, P.limestoneMid);
  }
  // Resonant dry slate floor inside the Echo Grotto
  clampBox(g, 76, 5, 22, 108, 6, 48, P.poolBedSlate);

  // Carve TWO PARALLEL RECESSED ROCK CASCADE CHUTES (West x = 50..62, East x = 122..134)
  for (const chute of [WEST_CASCADE_CHUTE, EAST_CASCADE_CHUTE]) {
    const { x0, x1 } = chute.boundsVoxels;
    g.clearBox(x0, 92, 8, x1, 112, 54);
    clampBox(g, x0 - 2, 90, 8, x1 + 2, 92, 40, P.wetStoneDark);
    for (let y = 14; y <= 96; y += 1) {
      const zBack = Math.round(36 - (y - 14) * 0.08);
      g.clearBox(x0, y, zBack + 1, x1, y, 60);
      clampBox(g, x0 - 2, y, zBack - 2, x1 + 2, y, zBack, P.wetStoneDark);
      clampBox(g, x0 - 3, y, zBack, x0 - 1, y, zBack + 6, P.wetStoneMid);
      clampBox(g, x1 + 1, y, zBack, x1 + 3, y, zBack + 6, P.wetStoneMid);
    }
  }

  // =========================================================================
  // 4. WET RIVER BOULDERS, MIST-FED FERNS & CLINGING CLIFF-FACE PINES
  // =========================================================================
  const boulders = [
    [32, 5, 62, 8, 9, 7, P.wetStoneDark],
    [152, 5, 64, 9, 10, 8, P.wetStoneDark],
    [40, 5, 96, 7, 8, 6, P.wetStoneMid],
    [144, 5, 94, 8, 8, 7, P.wetStoneMid],
    [68, 5, 56, 6, 7, 6, P.wetStoneDark],
    [116, 5, 56, 6, 7, 6, P.wetStoneDark],
  ];
  for (const [bx, by, bz, rx, h, rz, col] of boulders) {
    g.ellipsoid(bx, by + h * 0.45, bz, rx, h * 0.65, rz, col);
    g.ellipsoid(bx, by + h - 1, bz, rx * 0.7, 2.0, rz * 0.7, P.mossLush);
  }

  // Clinging gnarled cliff-face highland pines rooted into the curved mossy upper rim
  addCliffPine(g, 28, 96, 28, 6, P);
  addCliffPine(g, 92, 105, 22, -4, P);
  addCliffPine(g, 154, 95, 28, -6, P);

  // Mist-fed woodland fern clusters around the wet boulders and amphitheater base
  const fernSpots = [
    [24, 14, 72, 9],
    [32, 16, 102, 10],
    [66, 13, 108, 9],
    [118, 13, 108, 9],
    [152, 16, 100, 10],
    [160, 15, 72, 9],
    [72, 34, 48, 8],
    [112, 34, 48, 8],
  ];
  for (const [fx, fy, fz, flen] of fernSpots) {
    addMistFern(g, fx, fy, fz, flen, P);
  }

  // Hanging cliff moss & vine tendrils draping beside the twin cascades
  strand(g, [[46, 98, 42], [45, 76, 44], [46, 56, 45]], P.vineDark, 1.0);
  strand(g, [[138, 98, 42], [139, 74, 44], [138, 54, 45]], P.vineDark, 1.0);

  // =========================================================================
  // 5. FINAL SAFETY PASS: RE-ASSERT DRY PLUNGE POOL & TWIN CASCADE CAVITIES
  // =========================================================================
  // Ensures ZERO static water or waterfall voxels inside the registered water cavities
  g.clearBox(
    PLUNGE_POOL_BASIN.boundsVoxels.x0,
    PLUNGE_POOL_BASIN.boundsVoxels.y0,
    PLUNGE_POOL_BASIN.boundsVoxels.z0,
    PLUNGE_POOL_BASIN.boundsVoxels.x1,
    PLUNGE_POOL_BASIN.boundsVoxels.y1,
    PLUNGE_POOL_BASIN.boundsVoxels.z1
  );
  for (const chute of [WEST_CASCADE_CHUTE, EAST_CASCADE_CHUTE]) {
    g.clearBox(
      chute.boundsVoxels.x0,
      chute.boundsVoxels.y0,
      chute.boundsVoxels.z0,
      chute.boundsVoxels.x1,
      chute.boundsVoxels.y1,
      chute.boundsVoxels.z1
    );
  }

  // Runtime waterFeatures using strictly standard array vectors (position/size/rotation/tint)
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: localPos(CX, 12.2, 78),
      size: Object.freeze([r3(112 * VOXEL_SIZE), r3(48 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI * 0.5), 0, 0]),
      tint: 0x3b8ea5,
      amplitude: 0.03,
      phase: 0,
    }),
    Object.freeze({
      kind: 'jet',
      position: localPos(56, 56, 43),
      size: Object.freeze([r3(11 * VOXEL_SIZE), r3(86 * VOXEL_SIZE)]),
      rotation: Object.freeze([0.1, 0, 0]),
      tint: 0x7fd2e3,
      amplitude: 0.05,
      phase: 0.4,
    }),
    Object.freeze({
      kind: 'jet',
      position: localPos(128, 56, 43),
      size: Object.freeze([r3(11 * VOXEL_SIZE), r3(86 * VOXEL_SIZE)]),
      rotation: Object.freeze([0.1, 0, 0]),
      tint: 0x7fd2e3,
      amplitude: 0.05,
      phase: 1.1,
    }),
  ]);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (gr > r + 8 && gr > b + 6) return y <= 18 ? 'moss' : 'foliage';
    if (r > gr + 15 && r > 75 && b < 80) return 'bark';
    if (r < 75 && gr < 78 && b < 86) return 'basalt';
    if (y <= 5 && r < 100 && gr < 85) return 'soil';
    return 'stone';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    interactionSockets,
    atomicSpec,
    kineticMetadata,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'twin_falls_dry_plunge_pool',
    closedShell: true,
    initialMass: 0,
    initialVolumeLiters: 0,
    capacityL: 24500,
    spillRimY: 0.75,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([Object.freeze({ id: 'open_top', kind: 'open_top', localPos: Object.freeze({ x: 0, y: 0.75, z: 0.9 }) })]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'west_echo_waterfall_sheet',
    kind: 'waterfall_sheet',
    thicknessM: 0.95,
    aeratedCore: true,
    flowVelocityMps: 3.6,
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ x: -1.8, y: 0.61, z: -0.4 }),
      Object.freeze({ x: -1.4, y: 0.61, z: 0.2 }),
    ]),
  }),
  Object.freeze({
    id: 'east_echo_waterfall_sheet',
    kind: 'waterfall_sheet',
    thicknessM: 0.95,
    aeratedCore: true,
    flowVelocityMps: 3.6,
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ x: 1.8, y: 0.61, z: -0.4 }),
      Object.freeze({ x: 1.4, y: 0.61, z: 0.2 }),
    ]),
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.028,
    mistLayerHeightM: 2.6,
    sprayIntensity: 0.78,
    windDriftMps: 1.6,
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'echo_grotto_resonance_surge',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_plunge_pool_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 1.9 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.61, z: 1.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 2.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_echo_grotto_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: -0.3 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.25, z: -0.9 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.75, z: 0.1 }), yaw: 0 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'plunge_pool_water', kind: 'water', socket: 'sock_plunge_pool_water', at: Object.freeze([0, 0.61, 1.0]) }),
    Object.freeze({ id: 'echo_grotto_clue', kind: 'clue', socket: 'sock_echo_grotto_clue', at: Object.freeze([0, 1.25, -0.9]) }),
  ]),
});

export default build;


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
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
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
