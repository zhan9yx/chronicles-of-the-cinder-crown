/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/wt_03_red_cord_sealed_well.js
 * Skill 15 Mastercraft Phase 1 procedural water feature module (WT-03 Seat 5):
 * `c9_clu_red_cord_sealed_well` (红绳封口古井 / Red Cord Sealed Ancient Well).
 *
 * Ancient sealed clue-site well architecture:
 * - Grounded octagonal lichen-mottled stone flagstone apron at y = 0 with a chipped
 *   carved stone lantern standing beside the east base (`emissive_glass` wick glow).
 * - Coursed ancient stone wellhead curb with deep recessed hollow dry-stone well shaft
 *   cavity (zero baked water voxels; driven at runtime by `waterFeatures`), partially
 *   bridged by loose weathered timber slats with wide sightline gaps down to the water.
 * - Four tall notched cedar talisman stakes staked around the curb, lashed with
 *   crossed crimson ritual cords, central knot boss, and three fluttering paper-and-crimson
 *   seal talisman streamers (`clothParts`, `pin: 'top'`).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_red_cord_sealed_well';

const VOXEL_SIZE = 0.008; // <= 0.008m small_props_culinary_relics standard
const DIM_X = 112; // 0.896m
const DIM_Y = 120; // 0.960m
const DIM_Z = 112; // 0.896m
const CX = 56;
const CZ = 56;

const FLOOR_VY = 7; // 0.056m hollow shaft bed
const WATER_VY = 28; // 0.224m live shader water surface
const RIM_VY = 64; // 0.512m well curb coping top

export const facadePlan = Object.freeze({
  a: 18,
  b: 94,
  c: 18,
  d: 94,
  grade: 6,
  plate: 64,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 2..109, z = 2..109, y = 0..113 -> center (56, 0, 56)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const WELL_SHAFT_CAVITY = Object.freeze({
  id: 'red_cord_ancient_well_shaft',
  kind: 'masonry_well_shaft',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 40,
    y0: FLOOR_VY,
    z0: 40,
    x1: 72,
    y1: RIM_VY - 1,
    z1: 72,
  }),
  min: localPos(40, FLOOR_VY, 40),
  max: localPos(73, RIM_VY, 73),
  liveShaderWater: true,
});

const WATER_CAVITIES = Object.freeze([WELL_SHAFT_CAVITY]);

const WATER_BASIN = Object.freeze({
  id: 'red_cord_sealed_well_basin',
  kind: 'ancient_stone_well',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: localPos(CX, RIM_VY - 4, CZ + 36),
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: WELL_SHAFT_CAVITY.boundsVoxels,
  min: WELL_SHAFT_CAVITY.min,
  max: WELL_SHAFT_CAVITY.max,
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((RIM_VY - FLOOR_VY) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  waterCavities: WATER_CAVITIES,
  hasHollowWellShaft: true,
});

export const spec = Object.freeze({
  id: entryId,
  nameZh: '红绳封口古井',
  nameEn: 'Red Cord Sealed Ancient Well',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  category: 'prop',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'small_props_culinary_relics',
  waterBasin: WATER_BASIN,
  dimensionsMeters: Object.freeze({
    width: r3(108 * VOXEL_SIZE),
    height: r3(114 * VOXEL_SIZE),
    depth: r3(108 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  stoneDark: 0x3b4044,
  stoneWet: 0x2a2f33,
  stoneMid: 0x585e61,
  stoneLight: 0x73797a,
  stonePale: 0x8e9390,
  mortarDark: 0x2c3032,
  siltBed: 0x413c34,
  lichenPale: 0x99ab86,
  lichenMint: 0x7f9672,
  mossDeep: 0x36542e,
  mossMid: 0x4f753d,
  cedarDark: 0x5c3b24,
  cedarMid: 0x7b5134,
  cedarLight: 0x996a47,
  slatWeathered: 0x6b5b49,
  slatAged: 0x54473a,
  cordDeep: 0x7c151b,
  cordCrimson: 0xb22229,
  cordBright: 0xd4373c,
  paperSeal: 0xeae0c8,
  inkBlack: 0x222021,
  lanternWarm: 0xffba49,
  lanternCore: 0xffe494,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function setSafe(g, x, y, z, col, mat = 'stone') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'stone') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

/**
 * Draw a braided crimson ritual cord segment between two 3D voxel coordinates.
 */
function drawCord(g, p0, p1, sag = 0, radius = 1) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const steps = Math.max(12, Math.ceil(Math.hypot(dx, dy, dz) * 1.4));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(p0[0] + dx * t);
    const z = Math.round(p0[2] + dz * t);
    const y = Math.round(p0[1] + dy * t - 4 * t * (1 - t) * sag);
    const col = i % 5 === 0 ? PAL.cordDeep : i % 2 === 0 ? PAL.cordCrimson : PAL.cordBright;
    if (radius <= 0) {
      setSafe(g, x, y, z, col, 'fabric');
    } else {
      boxSafe(g, x - 1, y, z, x + 1, y + 1, z, col, 'fabric');
      setSafe(g, x, y, z - 1, PAL.cordDeep, 'fabric');
      setSafe(g, x, y, z + 1, col, 'fabric');
    }
  }
}

/**
 * Build grounded octagonal flagstone apron and ancient lichen-mottled stone well curb.
 */
function buildApronAndWellCurb(g) {
  const INNER_R = 22.4;
  const DRUM_OUTER_R = 34.0;
  const COPING_OUTER_R = 37.5;
  const APRON_R = 48.0;

  // 1. Grounded flagstone apron (y = 0..5) and hollow shaft stone bed
  for (let x = 2; x <= 109; x++) {
    for (let z = 2; z <= 109; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);

      // East lantern stone pad & west counter-boulder pad keep footprint symmetric (x = 2..109, z = 2..109)
      const inLanternPad = x >= 82 && x <= 109 && z >= 40 && z <= 72;
      const inWestPad = x >= 2 && x <= 16 && z >= 46 && z <= 66;
      const inNorthSouthApron = Math.abs(dx) <= 18 && (z <= 8 || z >= 103);

      // Octagonal apron check
      const octDist = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
      const inApron = octDist <= APRON_R || inLanternPad || inWestPad || inNorthSouthApron;

      if (!inApron) continue;

      if (dist < INNER_R) {
        // Hollow shaft floor bed (y = 0..FLOOR_VY - 1)
        const bedCol = ((x >> 3) + (z >> 3)) % 2 === 0 ? PAL.siltBed : PAL.stoneWet;
        boxSafe(g, x, 0, z, x, FLOOR_VY - 2, z, PAL.stoneWet, 'stone');
        setSafe(g, x, FLOOR_VY - 1, z, bedCol, bedCol === PAL.siltBed ? 'soil' : 'stone');
        continue;
      }

      // Coarse flagstone slab blocks (greedy-mesh friendly)
      const bx = Math.floor(x / 10);
      const bz = Math.floor(z / 10);
      const bh = hash2(bx, bz);
      const isJoint = x % 10 === 0 || z % 10 === 0;
      let topCol = bh < 0.35 ? PAL.stoneMid : bh < 0.72 ? PAL.stoneLight : PAL.stoneDark;
      if (isJoint) topCol = bh < 0.5 ? PAL.mossDeep : PAL.mortarDark;
      else if (bh > 0.82 && dist > DRUM_OUTER_R + 2) topCol = PAL.lichenMint;

      const padTop = inWestPad && x < 8 ? 3 : 5;
      boxSafe(g, x, 0, z, x, padTop - 1, z, PAL.stoneDark, 'stone');
      setSafe(g, x, padTop, z, topCol, topCol === PAL.mossDeep || topCol === PAL.lichenMint ? 'foliage' : 'ashlar');
    }
  }

  // 2. Coursed ancient stone wellhead drum (y = 6..58) & projecting coping (y = 59..64)
  for (let x = CX - 38; x <= CX + 38; x++) {
    for (let z = CZ - 38; z <= CZ + 38; z++) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      if (dist < INNER_R || dist > COPING_OUTER_R) continue;

      const angle = Math.atan2(dz, dx);
      const sector = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 12);

      // Wellhead drum body (y = 6..58)
      if (dist <= DRUM_OUTER_R) {
        for (let course = 0; course < 6; course++) {
          const y0 = 6 + course * 9;
          const y1 = Math.min(58, y0 + 8);
          const blockId = (sector + (course % 2)) % 12;
          const bh = hash2(blockId + course * 17, course * 31);

          let col;
          if (course === 0) {
            col = bh < 0.55 ? PAL.stoneWet : PAL.mossDeep;
          } else if (bh < 0.25) {
            col = PAL.stoneDark;
          } else if (bh < 0.62) {
            col = PAL.stoneMid;
          } else if (bh < 0.85) {
            col = PAL.stoneLight;
          } else {
            col = PAL.lichenPale;
          }

          // Inner wet shaft lining below water line
          if (dist < INNER_R + 2.2 && y1 <= WATER_VY + 4) {
            col = PAL.stoneWet;
          }

          boxSafe(g, x, y0, z, x, y1 - 1, z, col, col === PAL.mossDeep ? 'foliage' : 'ashlar');
          // Subtle horizontal mortar recess seam
          setSafe(g, x, y1, z, PAL.mortarDark, 'stone');
        }
      }

      // Projecting bevelled stone coping collar (y = 59..64)
      if (dist >= INNER_R && dist <= COPING_OUTER_R) {
        const capH = hash2(sector, 99);
        const capCol = capH < 0.3 ? PAL.stoneLight : capH < 0.72 ? PAL.stonePale : PAL.lichenPale;
        // Stepped underside bevel at y = 59
        if (dist <= COPING_OUTER_R - 1.5) {
          setSafe(g, x, 59, z, PAL.stoneDark, 'ashlar');
        }
        boxSafe(g, x, 60, z, x, 63, z, capCol, 'ashlar');
        // Top rim face with occasional moss/lichen patch
        const topCol = capH > 0.78 ? PAL.mossMid : capCol;
        setSafe(g, x, 64, z, topCol, topCol === PAL.mossMid ? 'foliage' : 'ashlar');
      }
    }
  }

  // Carved south overflow notch in coping
  g.clearBox(CX - 3, RIM_VY - 4, CZ + 22, CX + 3, RIM_VY + 1, CZ + 38);
  boxSafe(g, CX - 3, RIM_VY - 5, CZ + 23, CX + 3, RIM_VY - 5, CZ + 37, PAL.stoneWet, 'stone');
}

/**
 * Lay loose weathered timber slats partially across the well curb with wide viewing gaps.
 */
function buildLooseTimberSlats(g) {
  // 3 parallel weathered planks spanning X across the curb, leaving a wide open center gap
  const slatZ = [CZ - 18, CZ + 14];
  for (let i = 0; i < slatZ.length; i++) {
    const z0 = slatZ[i];
    const col = i === 0 ? PAL.slatWeathered : PAL.slatAged;
    boxSafe(g, CX - 33, RIM_VY + 1, z0, CX + 33, RIM_VY + 3, z0 + 6, col, 'timber');
    // End bevels & moss accent
    boxSafe(g, CX - 31, RIM_VY + 4, z0 + 1, CX + 31, RIM_VY + 4, z0 + 5, PAL.cedarDark, 'timber');
  }

  // One slightly shifted cross-batten on the west rim
  boxSafe(g, CX - 26, RIM_VY + 4, CZ - 24, CX - 19, RIM_VY + 6, CZ + 24, PAL.slatWeathered, 'timber');
}

/**
 * Build four tall notched cedar talisman stakes around the wellhead curb (top y = 113).
 */
function buildTalismanStakes(g) {
  const stakeOffsets = [
    [-35, -35],
    [35, -35],
    [-35, 35],
    [35, 35],
  ];

  const knotAnchors = [];
  const lowerAnchors = [];

  for (let i = 0; i < stakeOffsets.length; i++) {
    const [ox, oz] = stakeOffsets[i];
    const sx = CX + ox;
    const sz = CZ + oz;
    const topY = i === 0 ? 113 : i === 1 ? 111 : i === 2 ? 109 : 112;

    // Stone socket collar at base
    boxSafe(g, sx - 4, 6, sz - 4, sx + 4, 11, sz + 4, PAL.stoneMid, 'stone');
    // Main cedar stake shaft (5x5 cross section)
    boxSafe(g, sx - 2, 12, sz - 2, sx + 2, topY - 8, sz + 2, PAL.cedarMid, 'timber');
    boxSafe(g, sx - 1, 12, sz - 2, sx + 1, topY - 8, sz - 2, PAL.cedarDark, 'timber');
    boxSafe(g, sx - 1, 12, sz + 2, sx + 1, topY - 8, sz + 2, PAL.cedarLight, 'timber');

    // Carved ritual collar notches near top (crimson cord lashing bands)
    boxSafe(g, sx - 3, 74, sz - 3, sx + 3, 77, sz + 3, PAL.cordCrimson, 'fabric');
    boxSafe(g, sx - 3, 94, sz - 3, sx + 3, 97, sz + 3, PAL.cordBright, 'fabric');

    // Small paper talisman wrap pinned on the stake face
    boxSafe(g, sx - 1, 80, sz + 3, sx + 1, 90, sz + 3, PAL.paperSeal, 'fabric');
    setSafe(g, sx, 83, sz + 3, PAL.inkBlack, 'fabric');
    setSafe(g, sx, 86, sz + 3, PAL.cordCrimson, 'fabric');

    // Tapered vermilion-dipped stake point
    boxSafe(g, sx - 2, topY - 7, sz - 2, sx + 2, topY - 5, sz + 2, PAL.cordDeep, 'timber');
    boxSafe(g, sx - 1, topY - 4, sz - 1, sx + 1, topY - 2, sz + 1, PAL.cordCrimson, 'timber');
    boxSafe(g, sx, topY - 1, sz, sx, topY, sz, PAL.cordBright, 'timber');

    knotAnchors.push([sx, 95, sz]);
    lowerAnchors.push([sx, 75, sz]);
  }

  // Crossed diagonal crimson ritual cords (NW <-> SE and NE <-> SW)
  drawCord(g, knotAnchors[0], knotAnchors[3], 8.5, 1);
  drawCord(g, knotAnchors[1], knotAnchors[2], 8.5, 1);

  // Lower perimeter sealing cord wrapping all four stakes
  drawCord(g, lowerAnchors[0], lowerAnchors[1], 3.2, 0);
  drawCord(g, lowerAnchors[1], lowerAnchors[3], 3.2, 0);
  drawCord(g, lowerAnchors[3], lowerAnchors[2], 3.2, 0);
  drawCord(g, lowerAnchors[2], lowerAnchors[0], 3.2, 0);

  // Central crimson ritual knot boss & hanging braided cord tassel above well center
  boxSafe(g, CX - 3, 84, CZ - 3, CX + 3, 89, CZ + 3, PAL.cordCrimson, 'fabric');
  boxSafe(g, CX - 2, 85, CZ - 2, CX + 2, 88, CZ + 2, PAL.cordBright, 'fabric');
  boxSafe(g, CX - 1, 78, CZ - 1, CX + 1, 83, CZ + 1, PAL.cordDeep, 'fabric');
}

/**
 * Build a chipped carved stone lantern standing beside the east base (`emissive_glass` glow).
 */
function buildChippedStoneLantern(g) {
  const lx = 96;
  const lz = 56;

  // Stepped hexagonal/square stone plinth
  boxSafe(g, lx - 9, 6, lz - 9, lx + 9, 10, lz + 9, PAL.stoneMid, 'stone');
  boxSafe(g, lx - 7, 11, lz - 7, lx + 7, 14, lz + 7, PAL.stoneLight, 'stone');

  // Slender tapered stone lantern pillar
  boxSafe(g, lx - 4, 15, lz - 4, lx + 4, 34, lz + 4, PAL.stoneMid, 'stone');
  boxSafe(g, lx - 4, 18, lz - 4, lx - 2, 26, lz - 2, PAL.lichenPale, 'stone');

  // Flared middle platform (chudai)
  boxSafe(g, lx - 7, 35, lz - 7, lx + 7, 38, lz + 7, PAL.stoneLight, 'stone');
  boxSafe(g, lx - 8, 39, lz - 8, lx + 8, 41, lz + 8, PAL.stonePale, 'stone');

  // Open firebox chamber with 4 corner stone mullions & warm candle glow (`emissive_glass`)
  for (const [ox, oz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    boxSafe(g, lx + ox - 1, 42, lz + oz - 1, lx + ox + 1, 51, lz + oz + 1, PAL.stoneMid, 'stone');
  }
  boxSafe(g, lx - 2, 43, lz - 2, lx + 2, 49, lz + 2, PAL.lanternWarm, 'emissive_glass');
  boxSafe(g, lx - 1, 45, lz - 1, lx + 1, 48, lz + 1, PAL.lanternCore, 'emissive_glass');

  // Chipped curved stone pagoda roof cap (with broken northeast corner for weathered age)
  boxSafe(g, lx - 10, 52, lz - 10, lx + 10, 54, lz + 10, PAL.stoneMid, 'stone');
  boxSafe(g, lx - 8, 55, lz - 8, lx + 8, 57, lz + 8, PAL.stoneLight, 'stone');
  boxSafe(g, lx - 5, 58, lz - 5, lx + 5, 60, lz + 5, PAL.lichenPale, 'stone');
  // Chipped corner cutout on roof
  g.clearBox(lx + 4, 52, lz - 10, lx + 10, 56, lz - 4);
  // Broken lotus finial stub
  boxSafe(g, lx - 2, 61, lz - 2, lx + 2, 64, lz + 2, PAL.stonePale, 'stone');

  // Small mossy balance boulder on the west apron skirt
  boxSafe(g, 5, 4, 52, 13, 10, 60, PAL.stoneMid, 'stone');
  boxSafe(g, 6, 11, 53, 11, 13, 58, PAL.mossMid, 'foliage');
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Grounded flagstone apron & ancient lichen-mottled stone well curb
  buildApronAndWellCurb(g);

  // 2. Loose weathered timber slats with open central sightline
  buildLooseTimberSlats(g);

  // 3. Four notched cedar talisman stakes & crossed crimson ritual cords
  buildTalismanStakes(g);

  // 4. Chipped carved stone lantern beside east base
  buildChippedStoneLantern(g);

  // 5. Strict zero-baked-water enforcement inside the hollow well shaft cavity
  g.clearBox(
    WELL_SHAFT_CAVITY.boundsVoxels.x0,
    WELL_SHAFT_CAVITY.boundsVoxels.y0,
    WELL_SHAFT_CAVITY.boundsVoxels.z0,
    WELL_SHAFT_CAVITY.boundsVoxels.x1,
    WELL_SHAFT_CAVITY.boundsVoxels.y1,
    WELL_SHAFT_CAVITY.boundsVoxels.z1
  );

  // Live runtime procedural water surface inside the recessed hollow shaft
  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: localPos(CX, WATER_VY, CZ),
      size: Object.freeze([r3(43 * VOXEL_SIZE), r3(43 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI / 2), 0, 0]),
      tint: 0x204d5c,
      amplitude: 0.008,
      phase: 0,
    }),
  ]);

  // Fluttering paper-and-crimson seal talisman streamers (`clothParts`, `pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: localPos(CX, 80, CZ + 2),
      size: Object.freeze([0.072, 0.19]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc82b2b,
      pin: 'top',
      amplitude: 0.022,
    }),
    Object.freeze({
      position: localPos(CX - 18, 86, CZ - 18),
      size: Object.freeze([0.056, 0.16]),
      rotation: Object.freeze([0, r4(Math.PI / 4), 0]),
      tint: 0xede3cb,
      pin: 'top',
      amplitude: 0.018,
    }),
    Object.freeze({
      position: localPos(CX + 18, 86, CZ + 18),
      size: Object.freeze([0.056, 0.16]),
      rotation: Object.freeze([0, r4(-Math.PI / 4), 0]),
      tint: 0xe6dac0,
      pin: 'top',
      amplitude: 0.018,
    }),
  ]);

  const kineticParts = Object.freeze([]);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    waterFeatures,
    clothParts,
    kineticParts,
    groundOffsetY: 0,
  });
}

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  build,
};
