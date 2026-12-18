/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/wt_01_clay_rainwater_cistern.js
 * Phase 1 Procedural Water Features standalone prop module (WT-01 Seat 6):
 * `c10_frm_clay_rainwater_cistern` (陶缸积雨槽 / Terracotta Rainwater Cistern Jar).
 *
 * Wide-bellied glazed terracotta rainwater cistern jar grounded at y = 0:
 * - Supported on a 3-brick dressed-stone footing base with a deep hollow interior cistern
 *   cavity (ZERO baked flat water voxels).
 * - Banded with forged-iron reinforcing hoops and braided hemp neck rope, glazed shoulder
 *   drip bands, and a projecting brass overflow spout lip on the south rim.
 * - Fed from the west by an angled split-bamboo downspout gutter supported on a grounded
 *   timber-and-bamboo forked post, paired with a cedar half-lid and hanging wooden ladle.
 * - Exact `spec.waterBasin`, `interiorMeta.waterCavities`, and runtime `waterFeatures`
 *   (`surface` rainwater level + `jet` downspout trickle) using standard array vectors.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_clay_rainwater_cistern';

const VOXEL_SIZE = 0.008; // 8mm small_props_culinary_relics V3 standard (<= 0.008m)
const DIM_X = 96; // 0.768m
const DIM_Y = 112; // 0.896m
const DIM_Z = 96; // 0.768m

const CX = 48;
const CZ = 48;

const FLOOR_VY = 15; // 0.120m interior cistern floor
const WATER_VY = 70; // 0.560m runtime rainwater surface level
const RIM_VY = 80; // 0.640m terracotta jar rim crest

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: 14,
  b: 82,
  c: 14,
  d: 82,
  grade: 10,
  plate: RIM_VY,
});

const WATER_BASIN = Object.freeze({
  id: 'terracotta_cistern_interior_cavity',
  kind: 'terracotta_rainwater_cistern',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: Object.freeze([0, r4(WATER_VY * VOXEL_SIZE), r4(38 * VOXEL_SIZE)]),
  boundsVoxels: Object.freeze({ x0: 20, x1: 76, y0: FLOOR_VY, y1: RIM_VY, z0: 20, z1: 76 }),
});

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
  lore: '三块青石垫砖托起宽腹釉陶大缸，铁箍与麻绳紧束缸身，斜架竹筒引檐雨入缸，黄铜溢水嘴与半掩杉木盖配木勺随手取用。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 10,
  footprintW: r3(88 * VOXEL_SIZE),
  footprintD: r3(84 * VOXEL_SIZE),
  wallHeightM: r3(106 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  waterBasin: WATER_BASIN,
});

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

// Quantized lathed radius profile of the wide-bellied terracotta cistern jar (y = 9..80)
// Stepped in 4-voxel artisan coil bands for crisp glazed-pottery silhouette & clean greedy meshing
function jarOuterRadius(y) {
  if (y < 9 || y > RIM_VY) return 0;
  if (y >= 76) return 31;
  if (y >= 70) return 28;
  const qy = Math.floor((y - 9) / 5) * 5 + 9;
  const t = (qy - 9) / (70 - 9);
  return Math.round(21 + Math.sin(t * Math.PI * 0.88) * 12);
}

// Octagonal faceted distance metric so artisan stoneware walls merge into clean greedy quads
function poly16Dist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.7071);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "terracotta_cistern_interior_cavity",
    closedShell: true,
    initialMass: 0,
    capacityL: 104,
    spillRimY: 0.64,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "terracotta_cistern_interior_cavity_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.64,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.1792,
      }),
      Object.freeze({
        id: "terracotta_cistern_interior_cavity_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: 0,
          y: 0.56,
          z: 0.304,
        }),
        normal: Object.freeze({
          x: 0,
          y: 0,
          z: 1,
        }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "terracotta_cistern_interior_cavity_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 0.89,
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

function _buildDryRaw(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    brickDark: coarsePaint('ashlar', 0x5c5d5a, 6),
    brickStone: coarsePaint('ashlar', 0x7b7b74, 6),
    brickCap: 0x98978d,
    clayBase: 0x8a4227,
    clayBody: 0xa64f2d,
    clayLower: 0x974526,
    clayUpper: 0xb35a34,
    clayGlazeRich: 0x7c341b,
    clayGlazeAmber: 0xc26e35,
    clayRimLight: 0xd4884a,
    clayInterior: 0x6b321d,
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
  // 1. THREE-BRICK DRESSED-STONE BASE GROUNDED AT y = 0..10
  // =========================================================================
  for (let i = 0; i < 3; i += 1) {
    const ang = (i * Math.PI * 2) / 3 + Math.PI / 6;
    const bx = Math.round(CX + Math.cos(ang) * 18);
    const bz = Math.round(CZ + Math.sin(ang) * 18);
    clampBox(g, bx - 8, 0, bz - 8, bx + 8, 2, bz + 8, P.brickDark);
    clampBox(g, bx - 7, 3, bz - 7, bx + 7, 8, bz + 7, P.brickStone);
    clampBox(g, bx - 7, 9, bz - 7, bx + 7, 10, bz + 7, P.brickCap);
  }

  // =========================================================================
  // 2. WIDE-BELLIED GLAZED TERRACOTTA CISTERN JAR WITH HOLLOW CAVITY (y = 9..80)
  //    Strictly hollow interior cavity (ZERO baked flat water voxels!)
  // =========================================================================
  for (let y = 9; y <= RIM_VY; y += 1) {
    const rOut = jarOuterRadius(y);
    const rIn = y < FLOOR_VY ? 0 : rOut - 4.2;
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
          clampBox(g, CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, twist ? P.ropeLight : P.ropeDark);
        } else if (dist <= rOut) {
          let col = P.clayBody;
          if (y < FLOOR_VY) col = P.clayBase;
          else if (dist < rIn + 1.6) col = P.clayInterior;
          else if (isRim) col = y >= 79 ? P.clayRimLight : P.clayGlazeAmber;
          else if (isGlazeCollar) col = (y % 2 === 0) ? P.clayGlazeAmber : P.clayGlazeRich;
          else if (y <= 22) col = P.clayBase;
          else if (y <= 36) col = P.clayLower;
          else if (y >= 48 && y < 60) col = P.clayUpper;
          clampBox(g, CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, col);
        }
      }
    }
  }
  // Forged iron hoop rivets at 8 cardinal/diagonal stations
  for (const hy of [29, 56]) {
    const rr = jarOuterRadius(hy) + 1.6;
    for (let i = 0; i < 8; i += 1) {
      const ang = (i * Math.PI) / 4;
      const rx = Math.round(CX + Math.cos(ang) * rr);
      const rz = Math.round(CZ + Math.sin(ang) * rr);
      clampBox(g, rx, hy, rz, rx, hy, rz, P.ironRivet, 'forged_metal');
    }
  }

  // =========================================================================
  // 3. BRASS OVERFLOW SPOUT LIP (+Z SIDE AT WATER_VY = 70)
  // =========================================================================
  // Carve overflow notch through the south terracotta wall at y = 70..72
  g.clearBox(CX - 2, WATER_VY, CZ + 22, CX + 2, WATER_VY + 2, CZ + 34);
  // Projecting U-shaped brass overflow spout lip (z = 74..87)
  clampBox(g, CX - 3, WATER_VY - 1, CZ + 25, CX + 3, WATER_VY, CZ + 39, P.brassSpout, 'forged_metal');
  clampBox(g, CX - 3, WATER_VY, CZ + 25, CX - 2, WATER_VY + 3, CZ + 38, P.brassSpout, 'forged_metal');
  clampBox(g, CX + 2, WATER_VY, CZ + 25, CX + 3, WATER_VY + 3, CZ + 38, P.brassSpout, 'forged_metal');
  // Brass flange collar bolted onto the jar wall
  clampBox(g, CX - 5, WATER_VY - 2, CZ + 28, CX + 5, WATER_VY + 4, CZ + 30, P.brassDark, 'forged_metal');

  // =========================================================================
  // 4. ANGLED BAMBOO DOWNSPOUT GUTTER & GROUNDED FORKED SUPPORT POST (-X SIDE)
  // =========================================================================
  // Grounded cedar & bamboo forked support stand at x = 14, z = 48 (y = 0..98)
  clampBox(g, 11, 0, CZ - 5, 17, 5, CZ + 5, P.brickStone);
  clampBox(g, 13, 6, CZ - 2, 15, 96, CZ + 2, P.cedarDark);
  // Forked cradle arms at top of post holding the bamboo trough
  clampBox(g, 12, 95, CZ - 5, 16, 102, CZ - 3, P.cedarDark);
  clampBox(g, 12, 95, CZ + 3, 16, 102, CZ + 5, P.cedarDark);
  // Horizontal brace tying support post to the jar's upper iron hoop
  clampBox(g, 15, 55, CZ - 1, 20, 57, CZ + 1, P.ironHoop, 'forged_metal');

  // Angled split-bamboo rainwater gutter trough (x = 4..36, sloping from y = 104 down to y = 84)
  for (let x = 4; x <= 36; x += 1) {
    const t = (x - 4) / (36 - 4);
    const by = Math.round(104 - t * 20);
    const isNode = (x - 4) % 9 === 0;
    const outerCol = isNode ? P.bambooNode : P.bambooGreen;
    // U-shaped hollow bamboo channel (bottom + north/south walls, open top!)
    clampBox(g, x, by, CZ - 3, x, by + 1, CZ + 3, outerCol);
    clampBox(g, x, by + 1, CZ - 4, x, by + 4, CZ - 3, outerCol);
    clampBox(g, x, by + 1, CZ + 3, x, by + 4, CZ + 4, outerCol);
    clampBox(g, x, by + 1, CZ - 2, x, by + 1, CZ + 2, P.bambooInner);
  }

  // =========================================================================
  // 5. WOODEN HALF-LID WITH LADLE HOOK & CARVED WATER DIPPER (+X HALF OF RIM)
  // =========================================================================
  // Semicircular cedar plank half-lid covering x = 48..80 at y = 81..82
  for (let dz = -32; dz <= 32; dz += 1) {
    for (let dx = 0; dx <= 32; dx += 1) {
      if (poly16Dist(dx, dz) <= 31.5) {
        clampBox(g, CX + dx, RIM_VY + 1, CZ + dz, CX + dx, RIM_VY + 2, CZ + dz, P.cedarLid);
      }
    }
  }
  // Cross-batten handle cleats on top of the half-lid
  clampBox(g, CX + 4, RIM_VY + 3, CZ - 24, CX + 8, RIM_VY + 4, CZ + 24, P.cedarDark);
  clampBox(g, CX + 18, RIM_VY + 3, CZ - 16, CX + 22, RIM_VY + 4, CZ + 16, P.cedarDark);
  // Forged-iron ladle hook mounted on the straight edge of the half-lid
  clampBox(g, CX - 2, RIM_VY + 1, CZ - 2, CX + 1, RIM_VY + 5, CZ + 2, P.ironHoop, 'forged_metal');
  // Carved wooden water ladle resting atop the half-lid
  clampBox(g, CX + 6, RIM_VY + 3, CZ - 2, CX + 28, RIM_VY + 4, CZ + 1, P.ladleWood);
  clampBox(g, CX + 8, RIM_VY + 3, CZ - 6, CX + 16, RIM_VY + 8, CZ + 4, P.ladleWood);
  g.clearBox(CX + 10, RIM_VY + 5, CZ - 4, CX + 14, RIM_VY + 9, CZ + 2);

  // =========================================================================
  // 6. LOCAL WORLD-SPACE MAPPING & RUNTIME `waterFeatures` (ZERO BAKED WATER)
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  build,
});

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}
