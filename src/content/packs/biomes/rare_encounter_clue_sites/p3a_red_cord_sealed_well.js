/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p3a_red_cord_sealed_well.js
 * Phase 3 Wave P3A03 Mastercraft module:
 * `c9_clu_red_cord_sealed_well` (红绳封口古井 / Red Cord Sealed Ancient Well).
 *
 * Ancient sealed clue-site well architecture with Turn 14 3D `waterLayout` v2:
 * - Grounded octagonal lichen-mottled stone flagstone apron at y = 0 with a chipped
 *   carved stone lantern standing beside the east base (`emissive_rune` candle glow).
 * - Coursed ancient stone wellhead curb with deep recessed hollow dry-stone well shaft
 *   cavity (zero baked water voxels; driven at runtime by `waterLayout` v2 with high-amplitude
 *   ripples `waveM = 0.034` and three active inflow/drip streams), partially bridged by loose
 *   weathered timber slats with wide sightline gaps down to the water.
 * - Four tall notched cedar talisman stakes staked around the curb, lashed with thick
 *   LOD1-safe crossed and perimeter crimson ritual cords, central knot boss, and three
 *   fluttering paper-and-crimson seal talisman streamers (`clothParts`, `pin: 'top'`).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_red_cord_sealed_well';
const CANONICAL_MATERIALS = Object.freeze(['stone', 'timber', 'fabric', 'emissive_rune']);

const VOXEL_SIZE = 0.008; // <= 0.008m small_props_culinary_relics standard
const DIM_X = 112; // 0.896m
const DIM_Y = 120; // 0.960m
const DIM_Z = 112; // 0.896m
const CX = 56;
const CZ = 56;

const FLOOR_VY = 7; // 0.056m hollow shaft bed
const WATER_VY = 32; // 0.256m live shader water surface
const RIM_VY = 64; // 0.512m well curb coping top
const WAVE_M = 0.034; // 0.028..0.036m high-visibility ripple; 0.256 + 0.034 = 0.290 < 0.512

// Occupied footprint spans x = 2..109, z = 2..109 -> (2 + 109 + 1) * 0.5 = 56.0
const NOMINAL_CX = 56.0;
const NOMINAL_CZ = 56.0;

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

const localPos = (x, y, z, cx = NOMINAL_CX, cz = NOMINAL_CZ, minVY = 0) =>
  Object.freeze([
    r4((x - cx) * VOXEL_SIZE),
    r4((y - minVY) * VOXEL_SIZE),
    r4((z - cz) * VOXEL_SIZE),
  ]);

function buildWellOctagonXZ(cx, cz, radiusVoxels) {
  const pts = [];
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const x = r4((CX + Math.cos(a) * radiusVoxels - cx) * VOXEL_SIZE);
    const z = r4((CZ + Math.sin(a) * radiusVoxels - cz) * VOXEL_SIZE);
    pts.push(Object.freeze([x, z]));
  }
  return Object.freeze(pts);
}

function buildWaterLayout(cx = NOMINAL_CX, cz = NOMINAL_CZ, minVY = 0) {
  const lx = (x) => r4((x - cx) * VOXEL_SIZE);
  const ly = (y) => r4((y - minVY) * VOXEL_SIZE);
  const lz = (z) => r4((z - cz) * VOXEL_SIZE);

  // Inner circular stone shaft radius is 22.4 voxels; inset convex octagon to 20.8 for zero clipping.
  const shaftOutline = buildWellOctagonXZ(cx, cz, 20.8);

  return Object.freeze({
    version: 2,
    pools: Object.freeze([
      Object.freeze({
        id: 'sealed_well_shaft_pool',
        outlineXZ: shaftOutline,
        bottomY: ly(FLOOR_VY),
        levelY: ly(WATER_VY),
        rimY: ly(RIM_VY),
        waveM: WAVE_M,
      }),
    ]),
    flows: Object.freeze([
      Object.freeze({
        id: 'sealed_well_seep_north',
        kind: 'pour',
        source: Object.freeze([lx(CX), ly(44), lz(CZ - 19.5)]),
        receiver: 'sealed_well_shaft_pool',
        landingXZ: Object.freeze([lx(CX), lz(CZ - 12.0)]),
        widthM: 0.03,
      }),
      Object.freeze({
        id: 'sealed_well_seep_west',
        kind: 'pour',
        source: Object.freeze([lx(CX - 19.5), ly(41), lz(CZ)]),
        receiver: 'sealed_well_shaft_pool',
        landingXZ: Object.freeze([lx(CX - 12.0), lz(CZ)]),
        widthM: 0.028,
      }),
      Object.freeze({
        id: 'sealed_well_tassel_drip',
        kind: 'pour',
        source: Object.freeze([lx(CX), ly(76), lz(CZ)]),
        receiver: 'sealed_well_shaft_pool',
        landingXZ: Object.freeze([lx(CX), lz(CZ)]),
        widthM: 0.024,
      }),
    ]),
  });
}



const WELL_SHAFT_CAVITY = Object.freeze({
  id: 'red_cord_ancient_well_shaft',
  kind: 'masonry_well_shaft',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  waveM: WAVE_M,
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
  waveM: WAVE_M,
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
  name: '红绳封口古井',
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

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

/**
 * Draw a continuous braided crimson ritual cord segment between two 3D voxel coordinates.
 * Guarantees at least a 2x2x2 cross-section (thickened further at LOD >= 1) so cords never
 * break or leave floating voxels under LOD1 2x2x2 decimation.
 */
function drawCord(g, p0, p1, sag = 0, thick = 1, lod = 0) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const dist = Math.hypot(dx, dy, dz);
  const steps = Math.max(24, Math.ceil(dist * 2.2));
  const pad = thick > 0 || lod >= 1 ? 1 : 0;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(p0[0] + dx * t);
    const z = Math.round(p0[2] + dz * t);
    const y = Math.round(p0[1] + dy * t - 4 * t * (1 - t) * sag);
    const col = i % 5 === 0 ? PAL.cordDeep : i % 2 === 0 ? PAL.cordCrimson : PAL.cordBright;
    // Minimum 2x2x2 solid core at every step, expanded to 3x2x3 for main crossed cords or LOD1
    boxSafe(g, x - pad, y, z - pad, x + 1, y + 1, z + 1, col, 'stone');
    if (pad >= 1 && i % 3 === 0) {
      setSafe(g, x, y + 1, z, PAL.cordDeep, 'stone');
    }
  }
}

function buildApronAndWellCurb(g) {
  const INNER_R = 22.4;
  const DRUM_OUTER_R = 34.0;
  const COPING_OUTER_R = 37.5;
  const APRON_R = 48.0;

  for (let x = 2; x <= 109; x += 1) {
    for (let z = 2; z <= 109; z += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);

      const inLanternPad = x >= 82 && x <= 109 && z >= 40 && z <= 72;
      const inWestPad = x >= 2 && x <= 16 && z >= 46 && z <= 66;
      const inNorthSouthApron = Math.abs(dx) <= 18 && (z <= 8 || z >= 103);

      const octDist = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
      const inApron = octDist <= APRON_R || inLanternPad || inWestPad || inNorthSouthApron;

      if (!inApron) continue;

      if (dist < INNER_R) {
        const bedCol = ((x >> 3) + (z >> 3)) % 2 === 0 ? PAL.siltBed : PAL.stoneWet;
        boxSafe(g, x, 0, z, x, FLOOR_VY - 2, z, PAL.stoneWet, 'stone');
        setSafe(g, x, FLOOR_VY - 1, z, bedCol, 'stone');
        continue;
      }

      const bx = Math.floor(x / 10);
      const bz = Math.floor(z / 10);
      const bh = hash2(bx, bz);
      const isJoint = x % 10 === 0 || z % 10 === 0;
      let topCol = bh < 0.35 ? PAL.stoneMid : bh < 0.72 ? PAL.stoneLight : PAL.stoneDark;
      if (isJoint) topCol = bh < 0.5 ? PAL.mossDeep : PAL.mortarDark;
      else if (bh > 0.82 && dist > DRUM_OUTER_R + 2) topCol = PAL.lichenMint;

      const padTop = inWestPad && x < 8 ? 3 : 5;
      boxSafe(g, x, 0, z, x, padTop - 1, z, PAL.stoneDark, 'stone');
      setSafe(g, x, padTop, z, topCol, 'stone');
    }
  }

  for (let x = CX - 38; x <= CX + 38; x += 1) {
    for (let z = CZ - 38; z <= CZ + 38; z += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      if (dist < INNER_R || dist > COPING_OUTER_R) continue;

      const angle = Math.atan2(dz, dx);
      const sector = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 12);

      if (dist <= DRUM_OUTER_R) {
        for (let course = 0; course < 6; course += 1) {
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

          if (dist < INNER_R + 2.2 && y1 <= WATER_VY + 6) {
            col = PAL.stoneWet;
          }

          boxSafe(g, x, y0, z, x, y1 - 1, z, col, 'stone');
          setSafe(g, x, y1, z, PAL.mortarDark, 'stone');
        }
      }

      if (dist >= INNER_R && dist <= COPING_OUTER_R) {
        const capH = hash2(sector, 99);
        const capCol = capH < 0.3 ? PAL.stoneLight : capH < 0.72 ? PAL.stonePale : PAL.lichenPale;
        if (dist <= COPING_OUTER_R - 1.5) {
          setSafe(g, x, 59, z, PAL.stoneDark, 'stone');
        }
        boxSafe(g, x, 60, z, x, 63, z, capCol, 'stone');
        const topCol = capH > 0.78 ? PAL.mossMid : capCol;
        setSafe(g, x, 64, z, topCol, 'stone');
      }
    }
  }

  // Mossy groundwater seep fissures on north & west inner shaft walls
  boxSafe(g, CX - 2, 43, CZ - 23, CX + 2, 44, CZ - 20, PAL.stoneWet, 'stone');
  boxSafe(g, CX - 2, 45, CZ - 23, CX + 2, 45, CZ - 21, PAL.mossDeep, 'stone');
  boxSafe(g, CX - 23, 40, CZ - 2, CX - 20, 41, CZ + 2, PAL.stoneWet, 'stone');
  boxSafe(g, CX - 23, 42, CZ - 2, CX - 21, 42, CZ + 2, PAL.mossDeep, 'stone');

  // Carved south overflow notch in coping
  g.clearBox(CX - 3, RIM_VY - 4, CZ + 22, CX + 3, RIM_VY + 1, CZ + 38);
  boxSafe(g, CX - 3, RIM_VY - 5, CZ + 23, CX + 3, RIM_VY - 5, CZ + 37, PAL.stoneWet, 'stone');
}

function buildLooseTimberSlats(g) {
  const slatZ = [CZ - 18, CZ + 14];
  for (let i = 0; i < slatZ.length; i += 1) {
    const z0 = slatZ[i];
    const col = i === 0 ? PAL.slatWeathered : PAL.slatAged;
    boxSafe(g, CX - 33, RIM_VY + 1, z0, CX + 33, RIM_VY + 3, z0 + 6, col, 'stone');
    boxSafe(g, CX - 31, RIM_VY + 4, z0 + 1, CX + 31, RIM_VY + 4, z0 + 5, PAL.cedarDark, 'stone');
  }
  boxSafe(g, CX - 26, RIM_VY + 4, CZ - 24, CX - 19, RIM_VY + 6, CZ + 24, PAL.slatWeathered, 'stone');
}

function buildTalismanStakes(g, lod) {
  const stakeOffsets = [
    [-35, -35],
    [35, -35],
    [-35, 35],
    [35, 35],
  ];

  const knotAnchors = [];
  const lowerAnchors = [];

  for (let i = 0; i < stakeOffsets.length; i += 1) {
    const [ox, oz] = stakeOffsets[i];
    const sx = CX + ox;
    const sz = CZ + oz;
    const topY = i === 0 ? 113 : i === 1 ? 111 : i === 2 ? 109 : 112;

    boxSafe(g, sx - 4, 6, sz - 4, sx + 4, 11, sz + 4, PAL.stoneMid, 'stone');
    boxSafe(g, sx - 2, 12, sz - 2, sx + 2, topY - 8, sz + 2, PAL.cedarMid, 'stone');
    boxSafe(g, sx - 1, 12, sz - 2, sx + 1, topY - 8, sz - 2, PAL.cedarDark, 'stone');
    boxSafe(g, sx - 1, 12, sz + 2, sx + 1, topY - 8, sz + 2, PAL.cedarLight, 'stone');

    boxSafe(g, sx - 3, 74, sz - 3, sx + 3, 77, sz + 3, PAL.cordCrimson, 'stone');
    boxSafe(g, sx - 3, 94, sz - 3, sx + 3, 97, sz + 3, PAL.cordBright, 'stone');

    boxSafe(g, sx - 1, 80, sz + 3, sx + 1, 90, sz + 3, PAL.paperSeal, 'stone');
    setSafe(g, sx, 83, sz + 3, PAL.inkBlack, 'stone');
    setSafe(g, sx, 86, sz + 3, PAL.cordCrimson, 'stone');

    boxSafe(g, sx - 2, topY - 7, sz - 2, sx + 2, topY - 5, sz + 2, PAL.cordDeep, 'stone');
    boxSafe(g, sx - 1, topY - 4, sz - 1, sx + 1, topY - 2, sz + 1, PAL.cordCrimson, 'stone');
    boxSafe(g, sx, topY - 1, sz, sx, topY, sz, PAL.cordBright, 'stone');

    knotAnchors.push([sx, 95, sz]);
    lowerAnchors.push([sx, 75, sz]);
  }

  // Crossed diagonal crimson ritual cords (NW <-> SE and NE <-> SW)
  drawCord(g, knotAnchors[0], knotAnchors[3], 8.5, 1, lod);
  drawCord(g, knotAnchors[1], knotAnchors[2], 8.5, 1, lod);

  // Lower perimeter sealing cords wrapping all four stakes (minimum 2x2x2 so LOD1 never breaks)
  drawCord(g, lowerAnchors[0], lowerAnchors[1], 3.2, 0, lod);
  drawCord(g, lowerAnchors[1], lowerAnchors[3], 3.2, 0, lod);
  drawCord(g, lowerAnchors[3], lowerAnchors[2], 3.2, 0, lod);
  drawCord(g, lowerAnchors[2], lowerAnchors[0], 3.2, 0, lod);

  // Central crimson ritual knot boss & hanging braided cord tassel above well center
  boxSafe(g, CX - 3, 84, CZ - 3, CX + 3, 89, CZ + 3, PAL.cordCrimson, 'stone');
  boxSafe(g, CX - 2, 85, CZ - 2, CX + 2, 88, CZ + 2, PAL.cordBright, 'stone');
  boxSafe(g, CX - 1, 76, CZ - 1, CX + 1, 83, CZ + 1, PAL.cordDeep, 'stone');
}

function buildChippedStoneLantern(g) {
  const lx = 96;
  const lz = 56;

  boxSafe(g, lx - 9, 6, lz - 9, lx + 9, 10, lz + 9, PAL.stoneMid, 'stone');
  boxSafe(g, lx - 7, 11, lz - 7, lx + 7, 14, lz + 7, PAL.stoneLight, 'stone');

  boxSafe(g, lx - 4, 15, lz - 4, lx + 4, 34, lz + 4, PAL.stoneMid, 'stone');
  boxSafe(g, lx - 4, 18, lz - 4, lx - 2, 26, lz - 2, PAL.lichenPale, 'stone');

  boxSafe(g, lx - 7, 35, lz - 7, lx + 7, 38, lz + 7, PAL.stoneLight, 'stone');
  boxSafe(g, lx - 8, 39, lz - 8, lx + 8, 41, lz + 8, PAL.stonePale, 'stone');

  // Open firebox chamber with 4 corner stone mullions & warm emissive_rune candle glow
  for (const [ox, oz] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) {
    boxSafe(g, lx + ox - 1, 42, lz + oz - 1, lx + ox + 1, 51, lz + oz + 1, PAL.stoneMid, 'stone');
  }
  boxSafe(g, lx - 2, 43, lz - 2, lx + 2, 49, lz + 2, PAL.lanternWarm, 'emissive_rune');
  boxSafe(g, lx - 1, 45, lz - 1, lx + 1, 48, lz + 1, PAL.lanternCore, 'emissive_rune');

  boxSafe(g, lx - 10, 52, lz - 10, lx + 10, 54, lz + 10, PAL.stoneMid, 'stone');
  boxSafe(g, lx - 8, 55, lz - 8, lx + 8, 57, lz + 8, PAL.stoneLight, 'stone');
  boxSafe(g, lx - 5, 58, lz - 5, lx + 5, 60, lz + 5, PAL.lichenPale, 'stone');
  g.clearBox(lx + 4, 52, lz - 10, lx + 10, 56, lz - 4);
  boxSafe(g, lx - 2, 61, lz - 2, lx + 2, 64, lz + 2, PAL.stonePale, 'stone');

  boxSafe(g, 5, 4, 52, 13, 10, 60, PAL.stoneMid, 'stone');
  boxSafe(g, 6, 11, 53, 11, 13, 58, PAL.mossMid, 'stone');
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'well_shaft',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 240,
    rimHeightM: 0.85,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.4, 0.1, -0.4]),
      max: Object.freeze([0.4, 0.8, 0.4]),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'well_water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.512, z: 0.34 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
  }),
  Object.freeze({
    id: 'well_seal_clue',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.52, y: 0, z: 0.52 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.28, y: 0.68, z: 0.28 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.58, y: 0, z: 0.58 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_well_water',
      kind: 'water',
      socket: 'well_water_draw',
      at: Object.freeze([0, 0.512, 0]),
    }),
    Object.freeze({
      id: 'port_well_clue',
      kind: 'clue',
      socket: 'well_seal_clue',
      at: Object.freeze([0, 0.68, 0]),
    }),
  ]),
});

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "sealed_well_shaft_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 0.762,
      z: 0,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: CANONICAL_MATERIALS,
    centerX: CX,
    centerZ: CZ,
  });

  buildApronAndWellCurb(g);
  buildLooseTimberSlats(g);
  buildTalismanStakes(g, lod);
  buildChippedStoneLantern(g);

  // Strict zero-baked-water enforcement inside the hollow well shaft cavity
  g.clearBox(
    WELL_SHAFT_CAVITY.boundsVoxels.x0,
    WELL_SHAFT_CAVITY.boundsVoxels.y0,
    WELL_SHAFT_CAVITY.boundsVoxels.z0,
    WELL_SHAFT_CAVITY.boundsVoxels.x1,
    WELL_SHAFT_CAVITY.boundsVoxels.y1,
    WELL_SHAFT_CAVITY.boundsVoxels.z1,
  );

  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const runtimeWaterLayout = buildWaterLayout(cx, cz, minVY);

  // Fluttering paper-and-crimson seal talisman streamers (`clothParts`, `pin: 'top'`)
  const clothParts = Object.freeze([
    Object.freeze({
      position: localPos(CX, 80, CZ + 2, cx, cz, minVY),
      size: Object.freeze([0.072, 0.19]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xc82b2b,
      pin: 'top',
      amplitude: 0.028,
    }),
    Object.freeze({
      position: localPos(CX - 18, 86, CZ - 18, cx, cz, minVY),
      size: Object.freeze([0.056, 0.16]),
      rotation: Object.freeze([0, r4(Math.PI / 4), 0]),
      tint: 0xede3cb,
      pin: 'top',
      amplitude: 0.024,
    }),
    Object.freeze({
      position: localPos(CX + 18, 86, CZ + 18, cx, cz, minVY),
      size: Object.freeze([0.056, 0.16]),
      rotation: Object.freeze([0, r4(-Math.PI / 4), 0]),
      tint: 0xe6dac0,
      pin: 'top',
      amplitude: 0.024,
    }),
  ]);

  const kineticParts = Object.freeze([]);
  ctx.inspectGrid?.(g, 'root');

  return finish(
    entryId,
    g,
    { ...ctx, lodLevel: lod },
    {
      spec,
      facadePlan,
      interiorMeta,
      clothParts,
      kineticParts,
      fluidContainers,
      fluidSources,
      interactionSockets,
      atomicSpec,
      groundOffsetY: 0,
    },
  );
}

export function build(idOrOpts = {}, maybeOpts) {
  const h = _buildDryRaw(idOrOpts, maybeOpts);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
});
