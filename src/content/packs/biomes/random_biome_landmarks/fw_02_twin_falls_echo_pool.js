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

const CANONICAL_MATERIAL_KEYS = new Set([
  'soil',
  'stone',
  'foliage',
  'ashlar',
  'timber',
]);

function assertCleanSemanticKeys(g) {
  const invalidIds = new Set();
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    if (!CANONICAL_MATERIAL_KEYS.has(g.materialKeys[i])) {
      invalidIds.add(i + 1);
    }
  }
  if (invalidIds.size === 0) return;
  const { cells } = g;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] === 0) continue;
    const matId = (cells[i] >>> 24) & 0xff;
    if (invalidIds.has(matId)) {
      throw new Error(`${ITEM_ID}: unexpected non-canonical material key "${g.materialKeys[matId - 1]}" at cell ${i}`);
    }
  }
  const remap = new Uint8Array(g.materialKeys.length + 1);
  const nextKeys = [];
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    if (invalidIds.has(i + 1)) continue;
    nextKeys.push(g.materialKeys[i]);
    remap[i + 1] = nextKeys.length;
  }
  for (let i = 0; i < cells.length; i += 1) {
    const v = cells[i];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    cells[i] = (((remap[oldId] || 1) << 24) | (v & 0x00ffffff)) >>> 0;
  }
  g.materialKeys = nextKeys;
  g._matIndexByKey = new Map(nextKeys.map((k, idx) => [k, idx + 1]));
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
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

function cliffStrataSpec(y, P) {
  const b = Math.floor(y / 8) % 5;
  if (b === 0) return [P.slateDeep, 'stone'];
  if (b === 1) return [P.slateMid, 'stone'];
  if (b === 2) return [P.limestoneMid, 'ashlar'];
  if (b === 3) return [P.slateMid, 'stone'];
  return [P.limestoneLight, 'ashlar'];
}

function addCliffPine(g, cx, baseY, cz, leanX, P) {
  // Gnarled wind-sculpted cliff pine trunk
  const topX = cx + leanX;
  const topY = Math.min(DIM_Y - 8, baseY + 18);
  strand(g, [[cx, baseY, cz], [cx + Math.round(leanX * 0.4), baseY + 9, cz + 2], [topX, topY, cz + 4]], P.pineBark, 1.5, 'timber');
  // Layered flat-topped organic highland pine foliage pads
  const pads = [
    [cx + Math.round(leanX * 0.3), baseY + 10, cz + 3, 7.2, 2.2, 6.2],
    [topX - 4, topY - 2, cz + 4, 8.0, 2.4, 6.8],
    [topX + 4, topY + 1, cz + 5, 7.0, 2.2, 5.8],
    [topX, topY + 4, cz + 4, 6.0, 2.0, 5.0],
  ];
  for (const [px, py, pz, rx, ry, rz] of pads) {
    g.ellipsoid(px, py, pz, rx, ry, rz, P.pineDark, 'foliage');
    g.ellipsoid(px, py + 1.0, pz, rx * 0.78, ry * 0.72, rz * 0.78, P.pineMid, 'foliage');
    g.ellipsoid(px, py + 1.7, pz, rx * 0.56, ry * 0.52, rz * 0.56, P.pineBright, 'foliage');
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
        g.set(fx, fy, fz, t > 0.6 ? P.fernBright : P.fernDark, 'foliage');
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
    slateDeep: coarsePaint('ashlar', 0x4a535e, 6),
    slateMid: coarsePaint('ashlar', 0x67727d, 6),
    limestoneMid: coarsePaint('ashlar', 0x8e938f, 6),
    limestoneLight: 0xb0b5af,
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
  // Organic rounded bedrock foundation at y = 0..2 so LOD0 and LOD1 ground cleanly at y = 0
  for (let x = 4; x <= 179; x += 4) {
    const xEnd = Math.min(179, x + 3);
    const normX = (x + 1.5 - CX) / 88;
    const zMinBase = Math.max(4, Math.round(4 + normX * normX * 20 + Math.sin(x * 0.13) * 2));
    const zMaxBase = Math.min(123, Math.round(123 - normX * normX * 14));
    clampBox(g, x, 0, zMinBase, xEnd, 2, zMaxBase, P.bedrockDark, 'soil');
  }
  // Wet-darkened slate pool floor at y = 3..4 (DRY cavity above y = 4; ZERO baked water!)
  for (let x = 10; x <= 173; x += 4) {
    const xEnd = Math.min(173, x + 3);
    const normX = (x + 1.5 - CX) / 82;
    const zMinFloor = Math.max(10, Math.round(10 + normX * normX * 18));
    const zMaxFloor = Math.min(119, Math.round(119 - normX * normX * 12));
    clampBox(g, x, 3, zMinFloor, xEnd, 4, zMaxFloor, P.poolBedSlate, 'stone');
  }

  // Raised crescent rocky pool shoreline rim encircling the plunge pool (radius 58..84 around (CX, 76))
  for (let z = 44; z <= 123; z += 2) {
    for (let x = 4; x <= 179; x += 2) {
      const dx = (x - CX) / 72;
      const dz = (z - 76) / 36;
      const d = Math.hypot(dx, dz);
      if (d >= 0.88 && d <= 1.28) {
        // Lower outlet sill notch on the South rim (x = 76..108, z > 100)
        const inOutlet = Math.abs(x - CX) <= 18 && z >= 100;
        const rimH = inOutlet ? 9 : Math.min(20, 11 + Math.round((d - 0.88) * 22 + Math.sin(x * 0.12) * 2));
        clampBox(g, x, 5, z, Math.min(179, x + 1), rimH, Math.min(123, z + 1), d < 0.98 ? P.wetStoneMid : P.slateMid, 'stone');
        if (!inOutlet && rimH >= 15) {
          clampBox(g, x, rimH + 1, z, Math.min(179, x + 1), rimH + 1, Math.min(123, z + 1), P.mossLush, 'foliage');
        }
      }
    }
  }

  // Carved South Outlet Spill Channel & Weathered Stepping Stones (x = 76..108, z = 104..123)
  g.clearBox(76, 10, 102, 108, 22, 123);
  clampBox(g, 76, 5, 102, 108, 9, 123, P.wetStoneDark, 'stone');
  const steppingStones = [
    [80, 10, 112, 5, 3, 4],
    [88, 10, 115, 5, 3, 4],
    [96, 10, 112, 5, 3, 4],
    [104, 10, 115, 5, 3, 4],
  ];
  for (const [sx, sy, sz, rx, h, rz] of steppingStones) {
    clampBox(g, sx - rx, sy, sz - rz, sx + rx, sy + h - 1, sz + rz, P.steppingStone, 'ashlar');
    clampBox(g, sx - rx + 1, sy + h, sz - rz + 1, sx + rx - 1, sy + h, sz + rz - 1, P.limestoneLight, 'ashlar');
  }

  // =========================================================================
  // 2. STEPPED AMPHITHEATER CLIFF FACE OF STRATIFIED SLATE & LIMESTONE (y = 5..106)
  // =========================================================================
  // Build organic curved amphitheater cliff mass wrapping North, NW, and NE
  // Both front and back faces taper and articulate with rock buttresses (no flat back slab!)
  for (let y = 5; y <= 104; y += 6) {
    const yTop = Math.min(105, y + 5);
    const terraceBack = Math.floor(y / 18) * 3;
    const backTaper = Math.floor(y / 14) * 3;
    for (let x = 4; x <= 179; x += 4) {
      const xEnd = Math.min(179, x + 3);
      const normX = (x + 1.5 - CX) / 88;
      // Preserve height around twin cascade chutes & central ridge while tapering outer wings
      const inCore = Math.abs(x - CX) <= 46;
      const ridgeH = inCore
        ? 105
        : Math.max(58, Math.round(105 - Math.pow((Math.abs(x - CX) - 46) / 42, 1.35) * 42 + Math.sin(x * 0.14) * 6));
      if (y > ridgeH) continue;
      const localYTop = Math.min(yTop, ridgeH);

      // Amphitheater front curve: projects forward on wings, recedes in center
      const wingForward = Math.round(normX * normX * 42);
      const cragNoise = Math.round(Math.sin(x * 0.11 + y * 0.05) * 4);
      const zFront = Math.max(24, Math.min(82, 46 + wingForward - terraceBack + cragNoise));

      // Organic curved back wall: sweeps inward on wings, steps back with elevation + buttresses
      const backButtress = Math.round(
        Math.sin(x * 0.095 + y * 0.04) * 4.5 +
        Math.cos(x * 0.19 - y * 0.06) * 2.5
      );
      const zBackRaw = Math.round(6 + normX * normX * 26 + backTaper + backButtress);
      const zBack = Math.max(4, Math.min(zFront - 10, zBackRaw));

      const strataWarp = Math.round(Math.sin(x * 0.07) * 5);
      const [col, mat] = cliffStrataSpec(y + strataWarp, P);

      clampBox(g, x, y, zBack, xEnd, localYTop, zFront, col, mat);

      // Articulated rear rocky ribs/buttresses breaking up the BACK 3/4 wall
      if (y <= 78 && (x % 20 === 4 || Math.sin(x * 0.17 + y * 0.09) > 0.52)) {
        const ribZ = Math.max(4, zBack - 4);
        clampBox(g, x, y, ribZ, xEnd, Math.min(localYTop, y + 3), zBack + 1, P.slateDeep, 'stone');
      }
      // Thick emerald moss drapes along horizontal cliff terrace ledges (front & rear)
      if (y % 24 === 5 && zFront > 26) {
        clampBox(g, x, localYTop, zFront - 3, xEnd, localYTop + 1, zFront + 1, (x % 8 === 0) ? P.mossBright : P.mossLush, 'foliage');
        if (y <= 60) {
          clampBox(g, x, localYTop, Math.max(4, zBack - 1), xEnd, localYTop + 1, zBack + 3, P.mossDeep, 'foliage');
        }
      }
    }
  }
  // Organic grounding talus skirts blending the rear cliff into terrain at y = 0..24
  const backTalus = [
    [34, 0, 8, 12, 16, 8, P.slateDeep],
    [68, 0, 4, 14, 22, 10, P.slateMid],
    [114, 0, 5, 13, 19, 9, P.slateDeep],
    [148, 0, 10, 12, 15, 8, P.slateMid],
    [8, 0, 26, 8, 18, 10, P.slateDeep],
    [172, 0, 28, 8, 17, 10, P.slateDeep],
  ];
  for (const [bx, by, bz, rx, h, rz, col] of backTalus) {
    clampBox(g, bx - rx, by, bz, bx + rx, by + h, bz + rz, col, 'stone');
    clampBox(g, bx - rx + 2, by + h + 1, bz + 1, bx + rx - 2, by + h + 2, bz + rz - 1, P.mossLush, 'foliage');
  }
  // Irregular upper cliff crest moss & limestone crown caps grounded cleanly on the three cliff shoulders (zero floating bridge over chutes!)
  clampBox(g, 30, 102, 20, 48, 106, 36, P.slateMid, 'stone');
  clampBox(g, 32, 106, 21, 47, 107, 34, P.mossLush, 'foliage');
  clampBox(g, 64, 102, 18, 120, 106, 34, P.slateMid, 'stone');
  clampBox(g, 66, 106, 19, 118, 107, 32, P.mossDeep, 'foliage');
  clampBox(g, 74, 107, 20, 110, 108, 30, P.mossLush, 'foliage');
  clampBox(g, 136, 102, 20, 154, 106, 36, P.slateMid, 'stone');
  clampBox(g, 137, 106, 21, 152, 107, 34, P.mossLush, 'foliage');

  // =========================================================================
  // 3. CENTRAL RESONANT ECHO GROTTO & TWIN RECESSED ROCK CASCADE CHUTES
  // =========================================================================
  // Carve Central Vaulted Echo Grotto between the twin chutes (x = 76..108, z = 20..56, y = 5..46)
  for (let x = 76; x <= 108; x += 1) {
    const dx = x - CX;
    const archH = 26 + Math.round(Math.sqrt(Math.max(0, 256 - dx * dx)) * 1.15);
    g.clearBox(x, 6, 22, x, archH, 58);
    // Wet darkened grotto interior backwall
    clampBox(g, x, 6, 19, x, archH, 21, P.wetStoneDark, 'stone');
  }
  // Hanging limestone stalactites & moss tendrils fringing the Echo Grotto brow (y = 36..44)
  for (const [tx, len] of [
    [82, 6],
    [87, 8],
    [92, 5],
    [97, 7],
    [102, 5],
  ]) {
    clampBox(g, tx - 1, 43 - len, 46, tx + 1, 43, 48, P.limestoneLight, 'ashlar');
    clampBox(g, tx, 41 - len, 47, tx, 42 - len, 47, P.limestoneMid, 'ashlar');
  }
  // Resonant dry slate floor inside the Echo Grotto
  clampBox(g, 76, 5, 22, 108, 6, 48, P.poolBedSlate, 'stone');

  // Carve TWO PARALLEL RECESSED ROCK CASCADE CHUTES (West x = 50..62, East x = 122..134)
  // Step-carved wet dark-slate rock channels from upper headwater lip (y = 102) down to pool (y = 14)
  for (const chute of [WEST_CASCADE_CHUTE, EAST_CASCADE_CHUTE]) {
    const { x0, x1 } = chute.boundsVoxels;
    // Upper headwater feeder notch cut through cliff crest (tucked inside curved back wall)
    g.clearBox(x0, 92, 22, x1, 112, 54);
    clampBox(g, x0 - 2, 90, 22, x1 + 2, 92, 40, P.wetStoneDark, 'stone');
    // Stepped wet-slate cascade backwall receding slightly upward so runtime water cascades cleanly
    for (let y = 14; y <= 96; y += 1) {
      const zBack = Math.round(36 - (y - 14) * 0.08);
      g.clearBox(x0, y, zBack + 1, x1, y, 60);
      clampBox(g, x0 - 2, y, zBack - 2, x1 + 2, y, zBack, P.wetStoneDark, 'stone');
      // Flanking wet dark-slate chute cheek walls
      clampBox(g, x0 - 3, y, zBack, x0 - 1, y, zBack + 6, P.wetStoneMid, 'stone');
      clampBox(g, x1 + 1, y, zBack, x1 + 3, y, zBack + 6, P.wetStoneMid, 'stone');
    }
  }

  // =========================================================================
  // 4. WET RIVER BOULDERS, MIST-FED FERNS & CLINGING CLIFF-FACE PINES
  // =========================================================================
  // Wet river boulders clustered along the plunge pool rim & cascade splash zones
  const boulders = [
    [32, 5, 62, 8, 9, 7, P.wetStoneDark],
    [152, 5, 64, 9, 10, 8, P.wetStoneDark],
    [40, 5, 96, 7, 8, 6, P.wetStoneMid],
    [144, 5, 94, 8, 8, 7, P.wetStoneMid],
    [68, 5, 56, 6, 7, 6, P.wetStoneDark],
    [116, 5, 56, 6, 7, 6, P.wetStoneDark],
  ];
  for (const [bx, by, bz, rx, h, rz, col] of boulders) {
    g.ellipsoid(bx, by + h * 0.45, bz, rx, h * 0.55, rz, col, 'stone');
    g.ellipsoid(bx, by + h - 0.5, bz, rx * 0.65, 1.4, rz * 0.65, P.mossLush, 'foliage');
  }

  // Clinging gnarled cliff-face highland pines rooted squarely into the solid sculpted ridge crest
  addCliffPine(g, 36, 94, 34, 6, P);
  addCliffPine(g, 92, 104, 24, -4, P);
  addCliffPine(g, 148, 94, 34, -6, P);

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
  strand(g, [[46, 98, 42], [45, 76, 44], [46, 56, 45]], P.vineDark, 1.0, 'foliage');
  strand(g, [[138, 98, 42], [139, 74, 44], [138, 54, 45]], P.vineDark, 1.0, 'foliage');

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

  assertCleanSemanticKeys(g);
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
