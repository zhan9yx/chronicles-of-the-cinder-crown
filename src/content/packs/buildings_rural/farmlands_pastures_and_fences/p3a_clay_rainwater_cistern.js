/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p3a_clay_rainwater_cistern.js
 * Phase 3 Wave P3A03 Water Feature rework (neon01):
 * `c10_frm_clay_rainwater_cistern` (陶缸积雨槽 / Terracotta Rainwater Cistern Jar).
 *
 * Wide-bellied glazed terracotta rainwater cistern jar grounded at y = 0:
 * - Supported on 3 dressed-stone footing bricks with damp moss patina around the base and lower belly.
 * - Solid watertight terracotta floor (y = 9..15) and continuous hollow walls (y = 16..80) with
 *   forged-iron reinforcing hoops, rivets, braided hemp neck rope, and glazed shoulder collar.
 * - Projecting brass overflow spout lip on the south (+Z) rim positioned above wave crest height.
 * - Angled split-bamboo rainwater downspout gutter on a grounded forked cedar support post (-X),
 *   paired with a cedar plank half-lid, forged-iron hook, and carved wooden ladle (+X).
 * - Turn 14 3D `waterLayout` v2 (`pools` + `flows`, `waveM: 0.032`) with zero baked water voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_clay_rainwater_cistern';

const MATERIAL_KEYS = Object.freeze(['ceramic', 'stone', 'timber', 'forged_metal', 'fabric', 'foliage']);
const VOXEL_SIZE = 0.008;
const DIM_X = 96;
const DIM_Y = 112;
const DIM_Z = 96;

const CX = 48;
const CZ = 48;

const FLOOR_VY = 15; // 0.120m watertight interior cistern floor
const WATER_VY = 70; // 0.560m runtime rainwater surface level
const RIM_VY = 80; // 0.640m terracotta jar rim crest
const SPOUT_VY = 75; // 0.600m brass overflow sill (strictly above levelY + waveM = 0.592m)

// Deterministic occupied-extent center in voxel space (x: 4..80 -> 42.5, z: 16..87 -> 52.0)
const OCC_CX = 43.5;
const OCC_CZ = 51.0;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const toLocalX = (vx) => r4((vx - OCC_CX) * VOXEL_SIZE);
const toLocalY = (vy) => r4(vy * VOXEL_SIZE);
const toLocalZ = (vz) => r4((vz - OCC_CZ) * VOXEL_SIZE);

export const facadePlan = Object.freeze({
  a: 14,
  b: 82,
  c: 14,
  d: 82,
  grade: 10,
  plate: RIM_VY,
});

const WATER_BASIN = Object.freeze({
  id: 'terracotta_cistern_rainwater_pool',
  kind: 'terracotta_rainwater_cistern',
  floorY: toLocalY(FLOOR_VY),
  rimY: toLocalY(RIM_VY),
  waterY: toLocalY(WATER_VY),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: Object.freeze([toLocalX(CX), toLocalY(SPOUT_VY), toLocalZ(CZ + 39)]),
  boundsVoxels: Object.freeze({ x0: 24, x1: 72, y0: FLOOR_VY, y1: RIM_VY, z0: 24, z1: 72 }),
});

// Inscribed octagonal pool outline strictly inside the hollow jar wall at WATER_VY (rIn = 23.6v)
const POOL_CX = toLocalX(CX);
const POOL_CZ = toLocalZ(CZ);
const POOL_APOTHEM = r4(22.0 * VOXEL_SIZE); // 0.176m
const POOL_CORNER = r4(POOL_APOTHEM * 0.4142); // tan(pi/8) * apothem = 0.0729m



export const kineticParts = Object.freeze([]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([
    Object.freeze({
      id: WATER_BASIN.id,
      kind: WATER_BASIN.kind,
      bedYMeters: WATER_BASIN.floorY,
      rimYMeters: WATER_BASIN.rimY,
      surfaceYMeters: WATER_BASIN.waterY,
      freeboardMeters: WATER_BASIN.freeboard,
      outlet: WATER_BASIN.outlet,
      boundsVoxels: WATER_BASIN.boundsVoxels,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '陶缸积雨槽',
  nameZh: '陶缸积雨槽',
  nameEn: 'Terracotta Rainwater Cistern Jar',
  lore: '三块青石垫砖托起宽腹釉陶大缸，铁箍与麻绳紧束生苔缸身，斜架竹筒引檐雨入缸，黄铜溢水嘴与半掩杉木盖配木勺随手取用。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 10,
  footprintW: r3(79 * VOXEL_SIZE),
  footprintD: r3(74 * VOXEL_SIZE),
  wallHeightM: r3(109 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  waterBasin: WATER_BASIN,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'ceramic') {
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

// Quantized lathed radius profile of the wide-bellied terracotta cistern jar (y = 9..80)
function jarOuterRadius(y) {
  if (y < 9 || y > RIM_VY) return 0;
  if (y >= 76) return 31;
  if (y >= 70) return 28;
  const qy = Math.floor((y - 9) / 5) * 5 + 9;
  const t = (qy - 9) / (70 - 9);
  return Math.round(21 + Math.sin(t * Math.PI * 0.88) * 12);
}

// Octagonal faceted distance metric for clean stoneware greedy meshing
function poly16Dist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'main_basin',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 200,
    rimHeightM: 0.78,
    innerBounds: Object.freeze({
      min: Object.freeze([-0.38, 0.1, -0.38]),
      max: Object.freeze([0.38, 0.74, 0.38]),
    }),
  }),
]);
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_cistern_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(CZ + 44) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(WATER_VY), z: toLocalZ(CZ + 18) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(CZ + 48) }) }),
  }),
  Object.freeze({
    id: 'sock_cistern_spout',
    approachLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX + 12), y: 0, z: toLocalZ(CZ + 44) }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX), y: toLocalY(SPOUT_VY), z: toLocalZ(CZ + 39) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: toLocalX(CX + 14), y: 0, z: toLocalZ(CZ + 48) }) }),
  }),
]);
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cistern_water_draw',
      kind: 'water',
      socket: 'sock_cistern_water',
      at: Object.freeze([toLocalX(CX), toLocalY(WATER_VY), toLocalZ(CZ)]),
    }),
    Object.freeze({
      id: 'cistern_spout_control',
      kind: 'control',
      socket: 'sock_cistern_spout',
      at: Object.freeze([toLocalX(CX), toLocalY(SPOUT_VY), toLocalZ(CZ + 39)]),
    }),
  ]),
});
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "terracotta_cistern_rainwater_pool_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0.036,
      y: 0.89,
      z: -0.024,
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
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;
  const finishCtx = { ...ctx, lodLevel };

  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE, materialKeys: [...MATERIAL_KEYS] });

  const P = {
    brickDark: coarsePaint('ashlar', 0x565955, 6),
    brickStone: coarsePaint('ashlar', 0x767871, 6),
    brickCap: 0x94958b,
    clayBase: 0x823e24,
    clayDamp: 0x6b321c,
    clayBody: 0xa64f2d,
    clayLower: 0x974526,
    clayUpper: 0xb35a34,
    clayGlazeRich: 0x7a331a,
    clayGlazeAmber: 0xc47037,
    clayRimLight: 0xd68b4d,
    clayInterior: 0x612d1a,
    clayFloorWet: 0x4d2415,
    mossDark: 0x38542c,
    mossMid: 0x4e7037,
    mossBright: 0x678a44,
    ropeLight: 0xc49f64,
    ropeDark: 0x8f6e3d,
    ironHoop: 0x363b42,
    ironRivet: 0x545b64,
    brassSpout: 0xc8993e,
    brassDark: 0x966e26,
    bambooGreen: 0x6d8c46,
    bambooNode: 0x4f6932,
    bambooInner: 0xc9b87a,
    cedarLid: coarsePaint('timber', 0x8a5f3b, 6),
    cedarDark: 0x563922,
    ladleWood: 0xb58552,
  };

  // =========================================================================
  // 1. THREE-BRICK DRESSED-STONE FOOTING BASE GROUNDED AT y = 0..10
  // =========================================================================
  for (let i = 0; i < 3; i += 1) {
    const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const bx = Math.round(CX + Math.cos(ang) * 18);
    const bz = Math.round(CZ + Math.sin(ang) * 18);
    clampBox(g, bx - 8, 0, bz - 8, bx + 8, 2, bz + 8, P.brickDark, 'stone');
    clampBox(g, bx - 7, 3, bz - 7, bx + 7, 8, bz + 7, P.brickStone, 'stone');
    clampBox(g, bx - 7, 9, bz - 7, bx + 7, 10, bz + 7, P.brickCap, 'stone');
    // Damp moss strips along lower brick edges
    if (!isLod1) {
      clampBox(g, bx - 8, 1, bz - 8, bx - 6, 3, bz + 6, P.mossDark, 'foliage');
      clampBox(g, bx - 7, 8, bz + 5, bx + 5, 9, bz + 7, P.mossMid, 'foliage');
    }
  }

  // =========================================================================
  // 2. WATERTIGHT WIDE-BELLIED GLAZED TERRACOTTA CISTERN JAR (y = 9..80)
  //    Solid clay base y = 9..15, watertight inner walls y = 16..80 (ZERO water voxels)
  // =========================================================================
  for (let y = 9; y <= RIM_VY; y += 1) {
    const rOut = jarOuterRadius(y);
    const rIn = y <= FLOOR_VY ? 0 : rOut - 4.4;
    const isIronHoop = (y >= 28 && y <= 30) || (y >= 55 && y <= 57);
    const isRopeBand = y >= 66 && y <= 69;
    const isGlazeCollar = y >= 60 && y <= 65;
    const isRim = y >= 75;
    const rMax = Math.ceil(rOut + (isIronHoop || isRopeBand ? 1.5 : 0));

    for (let dz = -rMax; dz <= rMax; dz += 1) {
      for (let dx = -rMax; dx <= rMax; dx += 1) {
        const dist = poly16Dist(dx, dz);
        if (dist < rIn) continue;

        if (isIronHoop && dist > rOut - 0.5 && dist <= rOut + 1.4) {
          clampBox(g, CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, P.ironHoop, 'forged_metal');
        } else if (isRopeBand && dist > rOut - 0.5 && dist <= rOut + 1.3) {
          const twist = ((dx + dz + y) & 3) < 2;
          clampBox(g, CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, twist ? P.ropeLight : P.ropeDark, 'fabric');
        } else if (dist <= rOut) {
          let col = P.clayBody;
          let mat = 'ceramic';
          if (y <= FLOOR_VY) {
            col = y >= FLOOR_VY - 1 && dist < rOut - 4.4 ? P.clayFloorWet : P.clayBase;
          } else if (dist < rIn + 1.8) {
            col = y <= WATER_VY + 2 ? P.clayInterior : P.clayDamp;
          } else if (isRim) {
            col = y >= 79 ? P.clayRimLight : P.clayGlazeAmber;
          } else if (isGlazeCollar) {
            col = y % 2 === 0 ? P.clayGlazeAmber : P.clayGlazeRich;
          } else {
            // Damp rural moss patina patches on the shaded lower belly & north/west flanks
            const qx = Math.floor((CX + dx) / 4);
            const qy = Math.floor(y / 4);
            const qz = Math.floor((CZ + dz) / 4);
            const mNoise = hash3(qx, qy, qz);
            const onLowerBelly = y >= 11 && y <= 35 && dist > rOut - 1.4;
            const onDampFlank = y >= 36 && y <= 54 && (dx < -10 || dz > 14) && dist > rOut - 1.2;
            if (onLowerBelly && mNoise > 0.62) {
              col = mNoise > 0.84 ? P.mossBright : mNoise > 0.72 ? P.mossMid : P.mossDark;
              mat = 'foliage';
            } else if (onDampFlank && mNoise > 0.74) {
              col = mNoise > 0.86 ? P.mossMid : P.mossDark;
              mat = 'foliage';
            } else if (y <= 22) {
              col = P.clayBase;
            } else if (y <= 36) {
              col = P.clayLower;
            } else if (y >= 48 && y < 60) {
              col = P.clayUpper;
            }
          }
          clampBox(g, CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, col, mat);
        }
      }
    }
  }

  // Forged iron hoop rivets at 8 cardinal/diagonal stations
  if (!isLod1) {
    for (const hy of [29, 56]) {
      const rr = jarOuterRadius(hy) + 1.6;
      for (let i = 0; i < 8; i += 1) {
        const ang = (i * Math.PI) / 4;
        const rx = Math.round(CX + Math.cos(ang) * rr);
        const rz = Math.round(CZ + Math.sin(ang) * rr);
        clampBox(g, rx, hy, rz, rx, hy, rz, P.ironRivet, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 3. BRASS OVERFLOW SPOUT LIP (+Z SIDE AT SPOUT_VY = 75, ABOVE WAVE CREST)
  // =========================================================================
  // Carve upper overflow notch strictly above wave crest (y = 75..77 -> 0.600..0.616m)
  g.clearBox(CX - 2, SPOUT_VY, CZ + 24, CX + 2, SPOUT_VY + 2, CZ + 34);
  // Projecting U-shaped brass overflow spout lip (z = 73..87)
  clampBox(g, CX - 3, SPOUT_VY - 1, CZ + 25, CX + 3, SPOUT_VY, CZ + 39, P.brassSpout, 'forged_metal');
  clampBox(g, CX - 3, SPOUT_VY, CZ + 25, CX - 2, SPOUT_VY + 3, CZ + 38, P.brassSpout, 'forged_metal');
  clampBox(g, CX + 2, SPOUT_VY, CZ + 25, CX + 3, SPOUT_VY + 3, CZ + 38, P.brassSpout, 'forged_metal');
  // Brass flange collar bolted onto the jar neck
  clampBox(g, CX - 5, SPOUT_VY - 2, CZ + 28, CX + 5, SPOUT_VY + 4, CZ + 30, P.brassDark, 'forged_metal');

  // =========================================================================
  // 4. ANGLED BAMBOO DOWNSPOUT GUTTER & GROUNDED FORKED SUPPORT POST (-X SIDE)
  // =========================================================================
  clampBox(g, 11, 0, CZ - 5, 17, 5, CZ + 5, P.brickStone, 'stone');
  clampBox(g, 13, 6, CZ - 2, 15, 96, CZ + 2, P.cedarDark, 'timber');
  // Forked cradle arms at top of post holding the bamboo trough
  clampBox(g, 12, 95, CZ - 5, 16, 102, CZ - 3, P.cedarDark, 'timber');
  clampBox(g, 12, 95, CZ + 3, 16, 102, CZ + 5, P.cedarDark, 'timber');
  // Horizontal iron brace tying support post to the jar's upper iron hoop
  clampBox(g, 15, 55, CZ - 1, 20, 57, CZ + 1, P.ironHoop, 'forged_metal');
  // Moss tuft at damp post footing
  if (!isLod1) {
    clampBox(g, 11, 5, CZ - 4, 16, 6, CZ + 3, P.mossMid, 'foliage');
  }

  // Angled split-bamboo rainwater gutter trough (x = 4..36, sloping from y = 104 down to y = 84)
  for (let x = 4; x <= 36; x += 1) {
    const t = (x - 4) / (36 - 4);
    const by = Math.round(104 - t * 20);
    const isNode = (x - 4) % 9 === 0;
    const outerCol = isNode ? P.bambooNode : P.bambooGreen;
    // U-shaped hollow bamboo channel (bottom + north/south walls, open top)
    clampBox(g, x, by, CZ - 3, x, by + 1, CZ + 3, outerCol, 'timber');
    clampBox(g, x, by + 1, CZ - 4, x, by + 4, CZ - 3, outerCol, 'timber');
    clampBox(g, x, by + 1, CZ + 3, x, by + 4, CZ + 4, outerCol, 'timber');
    clampBox(g, x, by + 1, CZ - 2, x, by + 1, CZ + 2, P.bambooInner, 'timber');
  }

  // =========================================================================
  // 5. WOODEN HALF-LID WITH LADLE HOOK & CARVED WATER DIPPER (+X HALF OF RIM)
  // =========================================================================
  for (let dz = -32; dz <= 32; dz += 1) {
    for (let dx = 0; dx <= 32; dx += 1) {
      if (poly16Dist(dx, dz) <= 31.5) {
        clampBox(g, CX + dx, RIM_VY + 1, CZ + dz, CX + dx, RIM_VY + 2, CZ + dz, P.cedarLid, 'timber');
      }
    }
  }
  // Cross-batten handle cleats on top of the half-lid
  clampBox(g, CX + 4, RIM_VY + 3, CZ - 24, CX + 8, RIM_VY + 4, CZ + 24, P.cedarDark, 'timber');
  clampBox(g, CX + 18, RIM_VY + 3, CZ - 16, CX + 22, RIM_VY + 4, CZ + 16, P.cedarDark, 'timber');
  // Forged-iron ladle hook mounted on the straight edge of the half-lid
  clampBox(g, CX - 2, RIM_VY + 1, CZ - 2, CX + 1, RIM_VY + 5, CZ + 2, P.ironHoop, 'forged_metal');
  // Carved wooden water ladle resting atop the half-lid
  clampBox(g, CX + 6, RIM_VY + 3, CZ - 2, CX + 28, RIM_VY + 4, CZ + 1, P.ladleWood, 'timber');
  clampBox(g, CX + 8, RIM_VY + 3, CZ - 6, CX + 16, RIM_VY + 8, CZ + 4, P.ladleWood, 'timber');
  g.clearBox(CX + 10, RIM_VY + 5, CZ - 4, CX + 14, RIM_VY + 9, CZ + 2);

  ctx.inspectGrid?.(g, 'root');
  return finish(entryId, g, finishCtx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    interactionSockets,
    atomicSpec,
    fluidContainers,
    fluidSources,
    groundOffsetY: 0,
  });
}

export function build(...args) {
  const h = _buildDryRaw(...args);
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
  facadePlan,
  interiorMeta,
  kineticParts,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  spec,
  build,
  buildVisual,
});
