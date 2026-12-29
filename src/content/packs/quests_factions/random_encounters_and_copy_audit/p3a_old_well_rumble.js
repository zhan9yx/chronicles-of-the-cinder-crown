/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/p3a_old_well_rumble.js
 * Phase 3 Wave P3A01 (seat neon04):
 * `c6_enc_old_well_rumble` (古井异响 / Rumbling Mossy Village Well).
 *
 * Reworked ancient mossy stone village well (Blueprint 402B dry closed-shell container):
 * - Grounded at y = 0 on an irregular cobblestone apron with stepped stone collar,
 *   thick creeping ivy tendrils, and woodland mushroom clusters.
 * - Coursed fieldstone well cylinder topped with weathered chipped coping stones,
 *   enclosing a deep closed-shell hollow masonry shaft inlaid with matte teal mineral rune blocks.
 * - Solidly anchored leaning timber winch posts (embedded into the stone curb),
 *   cracked windlass drum with rusted iron crank, thick coiled hemp rope and
 *   stout snapped dangling rope with forged iron hook (LOD1-solid, zero floating fragments),
 *   and a weathered crooked timber shingle hood.
 * - Zero static water voxels or legacy waterLayout/waterFeatures; exports pure-data
 *   `fluidContainers` (`closedShell: true, initialMass: 0`) and `fluidSources`.
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_enc_old_well_rumble';

const VOXEL_SIZE = 0.008;
const DIM_X = 108; // 0.864m
const DIM_Y = 122; // 0.976m
const DIM_Z = 108; // 0.864m

const CX = 54;
const CZ = 54;

const FLOOR_V = 6; // 0.048m
const RIM_V = 44; // 0.352m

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

// Clean recessed hollow well shaft interior bounds (open air inside x=41..67, z=41..67, y=7..44)
const WELL_SHAFT_CLEAR_BOUNDS = Object.freeze({
  x0: 41,
  y0: FLOOR_V + 1,
  z0: 41,
  x1: 67,
  y1: RIM_V,
  z1: 67,
});

// Blueprint 402B pure-data dry closed-shell container and subterranean spring source
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_ancient_well_rumble_shaft',
    kind: 'village_stone_well',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityL: 24.45,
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
    id: 'fs_well_subterranean_surge',
    kind: 'subterranean_spring',
    targetContainerId: 'fc_ancient_well_rumble_shaft',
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

export const kineticParts = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '古井异响',
  nameZh: '古井异响',
  nameEn: 'Rumbling Mossy Village Well',
  lore: '村郊荒废已久的青苔古石井，井栏石盖开裂生藓，井台缠绕常春藤与野菌，歪斜朽木辘轳架上悬着崩断的粗麻绳与锈铁钩，幽深闭合石井筒内壁嵌有青绿符石，似有地底泉涌异响传来。',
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function addMushroomCluster(g, cx, baseY, cz, P) {
  // Grounded stout toadstool (2x2 stem survives LOD1 without detachment)
  clampBox(g, cx, baseY, cz, cx + 1, baseY + 4, cz + 1, P.mushroomStem, 'foliage');
  clampBox(g, cx - 2, baseY + 5, cz - 2, cx + 3, baseY + 6, cz + 3, P.mushroomCap, 'foliage');
  clampBox(g, cx - 1, baseY + 7, cz - 1, cx + 2, baseY + 7, cz + 2, P.mushroomCap, 'foliage');
  clampBox(g, cx, baseY + 7, cz + 1, cx + 1, baseY + 7, cz + 1, P.mushroomSpot, 'foliage');
  // Companion smaller mushroom (2x2 base stem)
  clampBox(g, cx + 4, baseY, cz + 2, cx + 5, baseY + 2, cz + 3, P.mushroomStem, 'foliage');
  clampBox(g, cx + 3, baseY + 3, cz + 1, cx + 6, baseY + 4, cz + 4, P.mushroomCapAlt, 'foliage');
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    earthDark: () => 0x3e3932,
    cobbleDark: () => 0x52565a,
    cobbleMid: () => 0x6c7074,
    cobbleLight: () => 0x878b8e,
    wellDeep: () => 0x2a3138,
    wellDark: () => 0x4b5257,
    wellStone: paint('ashlar', 0x676f73),
    wellLight: () => 0x848c90,
    copingCap: paint('ashlar', 0xa2a8ab),
    mossDark: () => 0x375e34,
    mossMid: () => 0x4d7843,
    mossLight: () => 0x689454,
    ivyLeaf: () => 0x2f542d,
    rotTimberDark: () => 0x3f2e22,
    rotTimberMid: paint('timber', 0x5d4534),
    rotTimberLight: () => 0x7a5e48,
    shingleDark: () => 0x423830,
    shingleMoss: () => 0x4e5941,
    ropeTan: () => 0xb09464,
    rustIron: paint('metal', 0x593a2e),
    ironDark: () => 0x33383e,
    mushroomStem: 0xe6dec8,
    mushroomCap: 0xb54b35,
    mushroomCapAlt: 0xc97b38,
    mushroomSpot: 0xf4eee0,
    runeMineral: paint('glaze', 0x3d998d),
  };

  // =========================================================================
  // 1. GROUNDED COBBLE COLLAR, IVY BASE & WILD MUSHROOMS (y = 0..7)
  // =========================================================================
  for (let z = 2; z <= 105; z += 1) {
    for (let x = 2; x <= 105; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const dist = Math.hypot(dx, dz);
      const rim = 51.2 + Math.sin(Math.atan2(dz, dx) * 5) * 1.1;
      if (dist > rim) continue;

      const tile = (Math.floor(x / 6) + Math.floor(z / 6)) % 2 === 0;
      const mossy = dist > 32 && (x * 7 + z * 13) % 11 < 3;
      for (let y = 0; y <= 3; y += 1) {
        const fn = y === 0 ? P.earthDark : tile ? P.cobbleMid : P.cobbleLight;
        const col = y === 3 && mossy ? ((x + z) % 2 === 0 ? P.mossDark(x, y, z) : P.mossMid(x, y, z)) : fn(x, y, z);
        const mat = y === 0 ? 'soil' : y === 3 && mossy ? 'foliage' : 'stone';
        g.set(x, y, z, col, mat);
      }

      // Stepped stone collar ring around well base (y = 4..7, R <= 36)
      if (dist <= 36.0 && dist > 20.0) {
        const collarTop = dist <= 32.0 ? 7 : 5;
        for (let y = 4; y <= collarTop; y += 1) {
          const isMoss = y === collarTop && (x + z) % 4 === 0;
          const fn = isMoss ? P.mossDark : P.cobbleDark;
          g.set(x, y, z, fn(x, y, z), isMoss ? 'foliage' : 'stone');
        }
      }
    }
  }

  // =========================================================================
  // 2. COURSED FIELDSTONE WELL CYLINDER, CRACKED COPING & HOLLOW SHAFT (y = 4..44)
  // =========================================================================
  // Dark subterranean stone well floor at y = 4..6 (bottomY = 0.048m)
  for (let dz = -21; dz <= 21; dz += 1) {
    for (let dx = -21; dx <= 21; dx += 1) {
      if (Math.hypot(dx, dz) <= 21.0) {
        clampBox(g, CX + dx, 4, CZ + dz, CX + dx, FLOOR_V, CZ + dz, P.wellDeep, 'stone');
      }
    }
  }

  // Hollow cylindrical fieldstone well curb (outer R = 30, inner hollow R = 20, y = 7..44)
  for (let y = 7; y <= RIM_V; y += 1) {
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
        let fn = isCoping ? P.copingCap : seg % 3 === 0 ? P.wellLight : seg % 3 === 1 ? P.wellStone : P.wellDark;
        if (dist <= innerR + 1.5) fn = P.wellDeep;
        // Moss cloak cascading across north-west & south-east well stones
        if (!isCoping && dist > outerR - 2.0 && ((ang > 1.8 && ang < 3.0 && y > 16) || (ang > -1.2 && ang < -0.3 && y < 28))) {
          fn = (y + seg) % 2 === 0 ? P.mossDark : P.mossLight;
        }
        if (isCoping && y === RIM_V && ang > 1.9 && ang < 2.8) {
          fn = P.mossMid;
        }
        const wx = CX + dx;
        const wz = CZ + dz;
        const mat = (fn === P.mossDark || fn === P.mossLight || fn === P.mossMid) ? 'foliage' : isCoping ? 'ashlar' : 'stone';
        g.set(wx, y, wz, fn(wx, y, wz), mat);
      }
    }
  }

  // Carved matte teal mineral rune inlays embedded into the inner stone shaft wall (y = 33..37, above water line)
  for (const [rx, rz] of [
    [CX, CZ - 20],
    [CX, CZ + 20],
    [CX - 20, CZ],
    [CX + 20, CZ],
  ]) {
    clampBox(g, rx - 1, 33, rz - 1, rx + 1, 37, rz + 1, P.runeMineral, 'glaze');
  }

  // Thick creeping ivy tendrils (radius 1.5 -> survives LOD1 intact) & grounded mushroom clusters
  strand(g, [[24, 4, 62], [25, 16, 60], [26, 28, 56], [24, 39, 52], [22, 43, 50]], P.ivyLeaf, 1.4, 'foliage');
  strand(g, [[78, 4, 72], [75, 14, 70], [72, 26, 74], [68, 38, 78]], P.mossDark, 1.4, 'foliage');
  strand(g, [[46, 4, 22], [48, 18, 24], [52, 32, 24], [56, 42, 23]], P.ivyLeaf, 1.4, 'foliage');

  addMushroomCluster(g, 20, 4, 74, P);
  addMushroomCluster(g, 82, 4, 34, P);
  addMushroomCluster(g, 76, 4, 80, P);

  // =========================================================================
  // 3. SOLIDLY ANCHORED TIMBER WINCH POSTS, WINDLASS & STOUT ROPE (y = 20..98)
  // =========================================================================
  // West winch post anchored deep into the stone curb (y = 24..98, slight weathered inward lean)
  for (let y = 24; y <= 98; y += 1) {
    const leanX = y > 41 ? Math.round(((y - 41) / 57) * 3) : 0;
    const fn = y % 9 === 0 ? P.rotTimberDark : P.rotTimberMid;
    clampBox(g, 23 + leanX, y, CZ - 3, 28 + leanX, y, CZ + 3, fn, 'timber');
  }
  // East winch post anchored deep into the stone curb (y = 24..98)
  for (let y = 24; y <= 98; y += 1) {
    const fn = y % 8 === 0 ? P.rotTimberDark : P.rotTimberMid;
    clampBox(g, 80, y, CZ - 3, 85, y, CZ + 3, fn, 'timber');
  }
  // Diagonal timber knee braces under the roof crossbeam (radius 1.6 -> LOD1 solid)
  strand(g, [[27, 76, CZ], [37, 92, CZ]], P.rotTimberLight, 1.6, 'timber');
  strand(g, [[81, 76, CZ], [71, 92, CZ]], P.rotTimberLight, 1.6, 'timber');

  // Cracked timber windlass drum spanning between the posts (y = 74..79, x = 28..80)
  clampBox(g, 28, 74, CZ - 3, 80, 79, CZ + 3, P.rotTimberLight, 'timber');
  // Coiled hemp rope wrapped around the center of the windlass drum (x = 46..62)
  clampBox(g, 46, 73, CZ - 4, 62, 80, CZ + 4, P.ropeTan, 'fabric');
  for (let rx = 47; rx <= 61; rx += 3) {
    clampBox(g, rx, 73, CZ - 4, rx, 80, CZ + 4, P.rotTimberMid, 'timber');
  }
  // Rusted iron axle & crank handle projecting from the east winch post (3x3 thick for LOD1 continuity)
  clampBox(g, 25, 75, CZ - 1, 93, 77, CZ + 1, P.rustIron, 'forged_metal');
  clampBox(g, 91, 66, CZ - 1, 94, 77, CZ + 1, P.rustIron, 'forged_metal');
  clampBox(g, 93, 66, CZ - 1, 100, 68, CZ + 1, P.rotTimberDark, 'timber');

  // Stout snapped dangling hemp rope hanging into the well mouth (y = 51..74, 2x2 thick for LOD1 stability)
  strand(
    g,
    [
      [CX, 74, CZ + 2],
      [CX + 1, 65, CZ + 3],
      [CX, 57, CZ + 2],
      [CX, 51, CZ + 2],
    ],
    P.ropeTan,
    1.1,
    'fabric',
  );
  // Forged rusted iron hook solidly joined to the snapped rope tip (y = 46..52, 2x2 cross-section)
  clampBox(g, CX - 1, 48, CZ + 1, CX + 1, 52, CZ + 3, P.rustIron, 'forged_metal');
  clampBox(g, CX - 3, 46, CZ + 1, CX + 1, 48, CZ + 3, P.ironDark, 'forged_metal');
  clampBox(g, CX - 3, 48, CZ + 1, CX - 2, 50, CZ + 3, P.rustIron, 'forged_metal');

  // =========================================================================
  // 4. CROOKED HALF-ROTTED TIMBER SHINGLE WELL ROOF (y = 92..117)
  // =========================================================================
  clampBox(g, 22, 92, CZ - 4, 88, 96, CZ + 4, P.rotTimberDark, 'timber');
  const roofHalfZ = 24;
  const roofRise = 22;
  for (let x = 20; x <= 90; x += 1) {
    const sag = x < 42 ? Math.round(((42 - x) / 22) * 3) : 0;
    for (let dz = -roofHalfZ; dz <= roofHalfZ; dz += 1) {
      const v = Math.abs(dz) / roofHalfZ;
      if (x >= 24 && x <= 38 && dz < -6 && dz > -19) continue;
      const h = 95 + Math.round(roofRise * (1 - v)) - sag;
      const isMossShingle = (Math.floor(x / 6) + Math.floor(Math.abs(dz) / 5)) % 3 === 0;
      const shingleFn = isMossShingle ? P.shingleMoss : P.shingleDark;
      clampBox(g, x, h - 2, CZ + dz, x, h, CZ + dz, shingleFn, isMossShingle ? 'foliage' : 'tile');
    }
  }
  clampBox(g, 20, 115, CZ - 2, 90, 117, CZ + 2, P.rotTimberDark, 'timber');
  // Thick hanging ivy strand anchored to the south roof eave (radius 1.1 -> no LOD1 floating bits)
  strand(g, [[34, 95, CZ + 23], [35, 87, CZ + 23], [34, 80, CZ + 23]], P.ivyLeaf, 1.1, 'foliage');

  // Re-assert clean open air inside the hollow well shaft cavity (above well bed y = 7..44)
  const b = WELL_SHAFT_CLEAR_BOUNDS;
  g.clearBox(b.x0, b.y0, b.z0, b.x1, b.y1, b.z1);

  return finish(entryId, g, { ...ctx, lodLevel: lod }, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    interactionSockets,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
}


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'old_well_inspect_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.36, z: 0.42 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.96 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'old_well_encounter_station',
      kind: 'station',
      domain: 'well_encounter',
      socket: 'old_well_inspect_station',
      at: Object.freeze([0, 0.36, 0.42]),
    }),
  ]),
});

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  fluidContainers,
  fluidSources,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  spec,
  kineticParts,
  build,
});
