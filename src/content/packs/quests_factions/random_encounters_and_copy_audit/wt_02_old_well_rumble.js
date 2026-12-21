/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/wt_02_old_well_rumble.js
 * Phase 1 Procedural Water Features Mastercraft encounter prop module for WT-02 Seat 6:
 * `c6_enc_old_well_rumble` (古井异响 / Rumbling Mossy Village Well).
 *
 * Weathered moss-cloaked ancient village stone well:
 * - Grounded at y = 0 on an irregular cobblestone collar with tangled creeping ivy vines
 *   and clusters of wild woodland mushrooms around the damp base.
 * - Coursed fieldstone well cylinder topped with cracked and chipped coping stones, enclosing
 *   a deep recessed hollow masonry well shaft (zero baked flat water voxels!) inlaid with
 *   subtle glowing subterranean rune-glint stones (`emissive_glass`).
 * - Leaning rot-grained timber winch posts, cracked windlass drum with rusted iron crank,
 *   coiled hemp rope with a snapped dangling end and rusted iron hook, and a crooked
 *   half-rotted timber shingle well hood.
 * - Zero static water voxels; exports pure-data dry-shell
 *   `fluidContainers` (`closedShell: true, initialMass: 0`) and `fluidSources`.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_enc_old_well_rumble';

const VOXEL_SIZE = 0.008; // 0.008m (<= 0.008m V3 small_props_culinary_relics standard)
const DIM_X = 108; // 0.864m
const DIM_Y = 122; // 0.976m
const DIM_Z = 108; // 0.864m

const CX = 54;
const CZ = 54;

const FLOOR_V = 5;
const RIM_V = 44;

export const facadePlan = Object.freeze({
  a: 14,
  b: 94,
  c: 14,
  d: 94,
  grade: 4,
  plate: 112,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localNominal = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

// Regular convex octagon fitting snugly inside the hollow well shaft (inner radius 0.160m)
const SHAFT_RADIUS_M = 0.152;
const SHAFT_OUTLINE_XZ = Object.freeze(
  Array.from({ length: 8 }, (_, i) => {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    return Object.freeze([
      r4(Math.cos(ang) * SHAFT_RADIUS_M),
      r4(Math.sin(ang) * SHAFT_RADIUS_M),
    ]);
  }),
);

// Clean recessed hollow well shaft interior bounds (100% open air inside x=43..66, z=43..66, y=6..44)
const WELL_SHAFT_CLEAR_BOUNDS = Object.freeze({
  x0: 43,
  y0: FLOOR_V + 1,
  z0: 43,
  x1: 66,
  y1: RIM_V,
  z1: 66,
});

// Blueprint 402B pure-data dry closed-shell container and subterranean spring source
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_ancient_well_subterranean_shaft',
    kind: 'village_stone_well',
    closedShell: true,
    initialMass: 0,
    capacityL: 25.09,
    floorY: r4(FLOOR_V * VOXEL_SIZE),
    spillRimY: r4(RIM_V * VOXEL_SIZE),
    innerRadiusM: r4(20 * VOXEL_SIZE),
    outlineXZ: SHAFT_OUTLINE_XZ,
    boundsVoxels: Object.freeze({ x0: 34, y0: FLOOR_V + 1, z0: 34, x1: 74, y1: RIM_V, z1: 74 }),
    min: localNominal(34, FLOOR_V + 1, 34),
    max: localNominal(74, RIM_V, 74),
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'well_subterranean_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: r4((FLOOR_V + 1) * VOXEL_SIZE), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.35,
      }),
      Object.freeze({
        id: 'well_rim_overflow',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: r4(RIM_V * VOXEL_SIZE), z: 0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.85,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_well_subterranean_spring',
    kind: 'subterranean_spring',
    targetContainerId: 'fc_ancient_well_subterranean_shaft',
    position: Object.freeze([0, r4((FLOOR_V + 1) * VOXEL_SIZE), 0]),
    flowRateLps: 0.45,
    allowedKinds: Object.freeze(['water']),
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
  fluidContainers,
  fluidSources,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'encounter_prop',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_old_well_south',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: r4(RIM_V * VOXEL_SIZE), z: 0.28 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'old_well_rumble_clue',
      kind: 'clue',
      socket: 'sock_old_well_south',
      at: Object.freeze([0, r4(RIM_V * VOXEL_SIZE), 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'old_well_water_draw',
      kind: 'water',
      socket: 'sock_old_well_south',
      at: Object.freeze([0, r4(RIM_V * VOXEL_SIZE), r4(6 * VOXEL_SIZE)]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '古井异响',
  nameZh: '古井异响',
  nameEn: 'Rumbling Mossy Village Well',
  lore: '村郊荒废已久的青苔古石井，井栏石盖开裂生藓，井台缠绕常春藤与野菌，歪斜朽木辘轳架上悬着崩断的麻绳与锈铁钩，幽深中空井壁底部隐约透出地底微光符石。',
  category: 'prop',
  archetype: 'InterconnectedSagaThreadNodeBase',
  baseClass: 'InterconnectedSagaThreadNodeBase',
  grade: facadePlan.grade,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(104 * VOXEL_SIZE),
  footprintD: r3(104 * VOXEL_SIZE),
  totalHeightM: r3(118 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  fluidContainers,
  fluidSources,
  tags: Object.freeze(['encounter', 'prop', 'village_well', 'mossy', 'rumble', 'dry_container']),
});

const sampleCol = (c, x, y, z) => (typeof c === 'function' ? c(x, y, z) : c);

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function addMushroomCluster(g, cx, baseY, cz, P) {
  // Larger woodland toadstool + companion small mushroom
  clampBox(g, cx, baseY, cz, cx + 1, baseY + 4, cz + 1, P.mushroomStem);
  clampBox(g, cx - 2, baseY + 5, cz - 2, cx + 3, baseY + 6, cz + 3, P.mushroomCap);
  clampBox(g, cx - 1, baseY + 7, cz - 1, cx + 2, baseY + 7, cz + 2, P.mushroomCap);
  g.set(cx, baseY + 7, cz + 1, sampleCol(P.mushroomSpot, cx, baseY + 7, cz + 1), 1);
  // Small companion mushroom
  clampBox(g, cx + 4, baseY, cz + 2, cx + 4, baseY + 2, cz + 2, P.mushroomStem);
  clampBox(g, cx + 3, baseY + 3, cz + 1, cx + 5, baseY + 4, cz + 3, P.mushroomCapAlt);
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    earthDark: paint('ashlar', 0x3e3932),
    cobbleDark: paint('ashlar', 0x52565a),
    cobbleMid: paint('ashlar', 0x6c7074),
    cobbleLight: paint('ashlar', 0x878b8e),
    wellDeep: paint('ashlar', 0x2e343a),
    wellDark: paint('ashlar', 0x4b5257),
    wellStone: paint('ashlar', 0x676f73),
    wellLight: paint('ashlar', 0x848c90),
    copingCap: paint('ashlar', 0x9fa5a8),
    mossDark: 0x375e34,
    mossMid: 0x4d7843,
    mossLight: 0x689454,
    ivyLeaf: 0x2f542d,
    rotTimberDark: paint('timber', 0x3f2e22),
    rotTimberMid: paint('timber', 0x5d4534),
    rotTimberLight: paint('timber', 0x7a5e48),
    rotTimberLightFlat: 0x7a5e48,
    shingleDark: paint('tile', 0x423830),
    shingleMoss: paint('tile', 0x4e5941),
    ropeTan: 0xb09464,
    rustIron: paint('metal', 0x593a2e),
    ironDark: paint('metal', 0x33383e),
    mushroomStem: 0xe6dec8,
    mushroomCap: 0xb54b35,
    mushroomCapAlt: 0xc97b38,
    mushroomSpot: 0xf4eee0,
    runeGlint: 0x5cecd6,
  };

  // =========================================================================
  // 1. GROUNDED COBBLE COLLAR, IVY BASE & WILD MUSHROOMS (y = 0..7)
  // =========================================================================
  // Grounded circular cobblestone apron from y = 0 (x = 2..105 -> 104, z = 2..105 -> 104)
  for (let z = 2; z <= 105; z += 1) {
    for (let x = 2; x <= 105; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      // Slight organic cobble rim irregularity
      const rim = 51.2 + Math.sin(Math.atan2(dz, dx) * 5) * 1.1;
      if (dist > rim) continue;

      const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
      const mossy = dist > 32 && (x * 7 + z * 13) % 11 < 3;
      for (let y = 0; y <= 3; y += 1) {
        let col = y === 0 ? P.earthDark : tile ? P.cobbleMid : P.cobbleLight;
        if (y === 3 && mossy) col = (x + z) % 2 === 0 ? P.mossDark : P.mossMid;
        g.set(x, y, z, sampleCol(col, x, y, z), 1);
      }

      // Stepped stone collar ring around well base (y = 4..7, R <= 36)
      if (dist <= 36.0 && dist > 20.0) {
        const collarTop = dist <= 32.0 ? 7 : 5;
        for (let y = 4; y <= collarTop; y += 1) {
          const col = y === collarTop && (x + z) % 4 === 0 ? P.mossDark : P.cobbleDark;
          g.set(x, y, z, sampleCol(col, x, y, z), 1);
        }
      }
    }
  }

  // =========================================================================
  // 2. COURSED FIELDSTONE WELL CYLINDER, CRACKED COPING & HOLLOW SHAFT (y = 5..44)
  // =========================================================================
  // Dark subterranean stone well floor at y = 4..5
  for (let dz = -21; dz <= 21; dz += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      if (Math.hypot(dx, dz) <= 21.0) {
        clampBox(g, CX + dx, 4, CZ + dz, CX + dx, FLOOR_V, CZ + dz, P.wellDeep);
      }
    }
  }

  // Hollow cylindrical fieldstone well curb (outer R = 30, inner hollow R = 20, y = 6..44)
  for (let y = 6; y <= RIM_V; y += 1) {
    const course = Math.floor(y / 5);
    const isCoping = y >= 41;
    const outerR = isCoping ? 33.0 : 30.0;
    const innerR = 20.0;
    for (let dz = -33; dz <= 33; dz += 1) {
      for (let dx = -33; dx <= 33; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR || dist < innerR) continue;
        const ang = Math.atan2(dz, dx);
        // Three weathered jagged crack notches on outer coping rim (dist > 24 keeps inner well shell watertight to RIM_V)
        if (isCoping && dist > 24) {
          if (
            (Math.abs(ang - 0.85) < 0.07 && y >= 42) ||
            (Math.abs(ang + 2.15) < 0.08 && y >= 43) ||
            (Math.abs(ang - 2.45) < 0.06 && dist > 27)
          ) {
            continue;
          }
        }
        const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12 + (course % 2) * 0.5);
        let col = isCoping ? P.copingCap : seg % 3 === 0 ? P.wellLight : seg % 3 === 1 ? P.wellStone : P.wellDark;
        if (dist <= innerR + 1.5) col = P.wellDeep;
        // Moss cloak cascading across north-west & south-east well stones
        if (!isCoping && dist > outerR - 2.0 && ((ang > 1.8 && ang < 3.0 && y > 16) || (ang > -1.2 && ang < -0.3 && y < 28))) {
          col = (y + seg) % 2 === 0 ? P.mossDark : P.mossLight;
        }
        if (isCoping && y === RIM_V && (ang > 1.9 && ang < 2.8)) {
          col = P.mossMid;
        }
        g.set(CX + dx, y, CZ + dz, sampleCol(col, CX + dx, y, CZ + dz), 1);
      }
    }
  }

  // Subtle glowing subterranean rune-glint stones inlaid into the dark inner well wall (y = 10..14)
  for (const [rx, rz] of [
    [CX, CZ - 20],
    [CX, CZ + 20],
    [CX - 20, CZ],
    [CX + 20, CZ],
  ]) {
    clampBox(g, rx - 1, 10, rz - 1, rx + 1, 13, rz + 1, P.runeGlint, 'emissive_glass');
  }

  // Tangled creeping ivy tendrils climbing the exterior well stones & wild mushroom clusters at base
  strand(g, [[24, 4, 62], [25, 16, 60], [26, 28, 56], [24, 39, 52], [22, 43, 50]], P.ivyLeaf, 1);
  strand(g, [[78, 4, 72], [75, 14, 70], [72, 26, 74], [68, 38, 78]], P.mossDark, 1);
  strand(g, [[46, 4, 22], [48, 18, 24], [52, 32, 24], [56, 42, 23]], P.ivyLeaf, 1);

  addMushroomCluster(g, 20, 4, 74, P);
  addMushroomCluster(g, 82, 4, 34, P);
  addMushroomCluster(g, 76, 4, 80, P);

  // =========================================================================
  // 3. LEANING ROT-GRAINED TIMBER WINCH POSTS, WINDLASS & SNAPPED ROPE (y = 44..102)
  // =========================================================================
  // West winch post (leaning slightly inward by 3 voxels from age & rot)
  for (let y = 41; y <= 98; y += 1) {
    const leanX = Math.round(((y - 41) / 57) * 3);
    const col = y % 9 === 0 ? P.rotTimberDark : P.rotTimberMid;
    clampBox(g, 23 + leanX, y, CZ - 3, 28 + leanX, y, CZ + 3, col);
  }
  // East winch post (upright weathered timber)
  for (let y = 41; y <= 98; y += 1) {
    const col = y % 8 === 0 ? P.rotTimberDark : P.rotTimberMid;
    clampBox(g, 80, y, CZ - 3, 85, y, CZ + 3, col);
  }
  // Diagonal timber knee braces under the roof crossbeam
  strand(g, [[28, 78, CZ], [36, 90, CZ]], P.rotTimberLightFlat, 1);
  strand(g, [[80, 78, CZ], [72, 90, CZ]], P.rotTimberLightFlat, 1);

  // Cracked timber windlass drum spanning between the posts (y = 74..79, x = 30..79)
  clampBox(g, 30, 74, CZ - 3, 79, 79, CZ + 3, P.rotTimberLight);
  // Coiled hemp rope wrapped around the center of the windlass drum (x = 46..62)
  clampBox(g, 46, 73, CZ - 4, 62, 80, CZ + 4, P.ropeTan);
  for (let rx = 47; rx <= 61; rx += 3) {
    clampBox(g, rx, 73, CZ - 4, rx, 80, CZ + 4, P.rotTimberMid);
  }
  // Rusted iron axle & crank handle projecting from the east winch post
  clampBox(g, 25, 76, CZ - 1, 93, 77, CZ + 1, P.rustIron, 'forged_metal');
  clampBox(g, 92, 66, CZ - 1, 94, 77, CZ + 1, P.rustIron, 'forged_metal');
  clampBox(g, 93, 66, CZ - 1, 100, 68, CZ + 1, P.rotTimberDark);

  // Snapped dangling hemp rope hanging into the open well mouth (y = 51..73) + rusted iron hook!
  strand(g, [[CX, 73, CZ + 2], [CX + 1, 64, CZ + 3], [CX - 1, 56, CZ + 2], [CX, 51, CZ + 2]], P.ropeTan, 0);
  // Rusted iron hook at tip of snapped rope (y = 46..51)
  clampBox(g, CX, 48, CZ + 2, CX, 51, CZ + 2, P.rustIron, 'forged_metal');
  clampBox(g, CX - 2, 46, CZ + 2, CX + 1, 47, CZ + 2, P.ironDark, 'forged_metal');
  clampBox(g, CX - 2, 48, CZ + 2, CX - 2, 49, CZ + 2, P.rustIron, 'forged_metal');

  // =========================================================================
  // 4. CROOKED HALF-ROTTED TIMBER SHINGLE WELL ROOF (y = 92..117)
  // =========================================================================
  // Horizontal timber tie-beam & eaves plates
  clampBox(g, 22, 92, CZ - 4, 88, 96, CZ + 4, P.rotTimberDark);
  // Pitched A-frame timber shingle roof rising from y = 94 to ridge y = 117 (occupied height = 118)
  const roofHalfZ = 24;
  const roofRise = 22;
  for (let x = 20; x <= 90; x += 1) {
    // Slight aged roof sag toward the leaning west post
    const sag = x < 42 ? Math.round(((42 - x) / 22) * 3) : 0;
    for (let dz = -roofHalfZ; dz <= roofHalfZ; dz += 1) {
      const v = Math.abs(dz) / roofHalfZ;
      // Missing/rotted shingle gap on the northwest roof corner for aged storytelling
      if (x >= 24 && x <= 38 && dz < -6 && dz > -19) continue;
      const h = 95 + Math.round(roofRise * (1 - v)) - sag;
      const shingleCol = (Math.floor(x / 6) + Math.floor(Math.abs(dz) / 5)) % 3 === 0 ? P.shingleMoss : P.shingleDark;
      clampBox(g, x, h - 2, CZ + dz, x, h, CZ + dz, shingleCol);
    }
  }
  // Weathered timber ridge beam peaking at y = 117
  clampBox(g, 20, 115, CZ - 2, 90, 117, CZ + 2, P.rotTimberDark);
  // Hanging ivy strand draping from the south roof eave
  strand(g, [[34, 94, CZ + 23], [35, 86, CZ + 24], [34, 78, CZ + 23]], P.ivyLeaf, 0);

  // Re-assert clean open air inside the registered hollow well shaft cavity
  const b = WELL_SHAFT_CLEAR_BOUNDS;
  g.clearBox(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    fluidContainers,
    fluidSources,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  atomicSpec,
  fluidContainers,
  fluidSources,
  spec,
  build,
});
