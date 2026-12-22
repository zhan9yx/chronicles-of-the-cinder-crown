/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/wt_01_castiron_pump_well.js
 * Phase 1 Procedural Water Features (WT-01 Seat 5) Mastercraft prop module:
 * `c10_frm_castiron_lever_pump_well` (杠杆压水井 / Cast-Iron Lever Pitcher Pump Well).
 *
 * Rural farmyard water-pumping prop:
 * - Mossy octagonal flagstone well-cap and stepped stone apron grounded solidly at y = 0.
 * - Carved recessed dry-stone catch trough with drainage spout lip and zero baked static
 *   water voxels; water surface and spout stream are driven by live runtime `waterFeatures`
 *   and registered in `spec.waterBasin` and `interiorMeta.waterCavities`.
 * - Bolted cast-iron pitcher pump barrel with polished brass cylinder flanges, curved
 *   pouring spout with bucket hook, top fulcrum fork, brass plunger rod, and curved
 *   cast-iron lever handle with teardrop counterweight and turned oak grip.
 * - Coopered oak stave water-bucket with forged-iron hoops resting on the stone apron.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, lathe, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_castiron_lever_pump_well';

const MATERIAL_KEYS = Object.freeze(['stone', 'forged_metal', 'timber', 'foliage']);
const VOXEL_SIZE = 0.008; // 8mm V3 small_props_culinary_relics standard
const DIM_X = 112; // 0.896m
const DIM_Y = 128; // 1.024m
const DIM_Z = 96; // 0.768m

export const facadePlan = Object.freeze({
  a: 10,
  b: 101,
  c: 10,
  d: 85,
  grade: 6,
  plate: 112,
});

const FLOOR_VY = 9; // dry-stone catch trough floor
const RIM_VY = 20; // carved bluestone trough rim
const WATER_VY = 17.5; // live runtime water surface height

const r4 = (n) => Number(n.toFixed(4));

// Occupied bounds span x = 4..107 (cx = 56), z = 4..91 (cz = 48), y = 0..121
const NOMINAL_CX = 56;
const NOMINAL_CZ = 48;
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const WATER_BASIN = Object.freeze({
  id: 'pump_stone_catch_trough',
  kind: 'carved_stone_catch_trough',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  outlet: localPos(69.5, 69, 48),
  boundsVoxels: Object.freeze({ x0: 63, y0: FLOOR_VY, z0: 29, x1: 93, y1: RIM_VY, z1: 67 }),
  rimBoundsVoxels: Object.freeze({ x0: 58, y0: 4, z0: 24, x1: 99, y1: RIM_VY, z1: 72 }),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([WATER_BASIN]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '杠杆压水井',
  nameZh: '杠杆压水井',
  nameEn: 'Cast-Iron Lever Pitcher Pump Well',
  lore: '农家院角苔痕八角青石井盖上铆固铸铁杠杆压水井，黄铜缸箍配弯坠铁柄，压出的清泉落入凹凿青石接水槽，槽畔搁着铁箍橡木水桶。',
  category: 'prop',
  archetype: 'IsekaiRelicAndGuildArtifactBase',
  baseClass: 'IsekaiRelicAndGuildArtifactBase',
  polityId: 'kingdom_morningstar',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: WATER_BASIN,
  tags: Object.freeze(['prop', 'water_feature', 'pump_well', 'farmyard', 'cast_iron']),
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

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 'stone') {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function octDist(dx, dz) {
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
    id: 'sock_pump_water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.42, y: 0, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.18, y: r4(WATER_VY * VOXEL_SIZE), z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.48, y: 0, z: 0 }) }),
  }),
  Object.freeze({
    id: 'sock_pump_lever',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.46, y: 0, z: 0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.34, y: r4(88 * VOXEL_SIZE), z: 0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.52, y: 0, z: 0 }) }),
  }),
]);
export const furnishingMeta = Object.freeze({
  interactionSockets,
});
export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'pump_well_water',
      kind: 'water',
      socket: 'sock_pump_water',
      at: localPos(78, WATER_VY, 48),
    }),
    Object.freeze({
      id: 'pump_lever_control',
      kind: 'control',
      socket: 'sock_pump_lever',
      at: localPos(13, 88, 48),
    }),
  ]),
});
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "pump_stone_catch_trough_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 0,
      y: 0.41,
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
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VOXEL_SIZE, materialKeys: [...MATERIAL_KEYS] });

  const P = {
    apronDark: coarsePaint('ashlar', 0x525861, 4),
    bluestoneMid: coarsePaint('ashlar', 0x6b7480, 4),
    bluestoneLight: 0x89929f,
    stoneDamp: 0x454c54,
    troughBed: coarsePaint('ashlar', 0x5c646e, 4),
    mossDark: 0x3e662b,
    mossLight: 0x5b893c,
    ironDark: 0x262b32,
    ironMid: 0x3a414b,
    ironHighlight: 0x525c69,
    ironRust: 0x634131,
    brassDark: 0x8b6528,
    brassMid: 0xc2933c,
    brassBright: 0xe3b856,
    oakDark: 0x583c24,
    oakMid: coarsePaint('timber', 0x7d5634, 4),
    oakGrip: 0x996b41,
  };

  const pumpX = 40;
  const pumpZ = 48;

  // =========================================================================
  // 1. GROUNDED FLAGSTONE APRON & MOSSY OCTAGONAL WELL-CAP (y = 0..16)
  // =========================================================================
  // Solid grounded stepped flagstone apron across x = 4..107, z = 4..91, y = 0..5
  clampBox(g, 4, 0, 4, 107, 3, 91, P.apronDark);
  clampBox(g, 8, 4, 8, 103, 5, 87, P.bluestoneMid);

  // Mossy octagonal carved flagstone well-cap centered under the pump (y = 6..16, r = 24)
  for (let dz = -25; dz <= 25; dz += 1) {
    for (let dx = -25; dx <= 25; dx += 1) {
      const d = octDist(dx, dz);
      if (d <= 24.5) {
        clampBox(g, pumpX + dx, 6, pumpZ + dz, pumpX + dx, 14, pumpZ + dz, P.bluestoneMid);
      }
      if (d <= 22.5) {
        clampBox(g, pumpX + dx, 15, pumpZ + dz, pumpX + dx, 16, pumpZ + dz, P.bluestoneLight);
      }
    }
  }
  // Natural moss tufts tucked around the octagonal well-cap plinth & apron joints
  for (const [mx, my, mz, r] of [
    [18, 6, 36, 3],
    [22, 15, 62, 2.5],
    [46, 6, 22, 3],
    [54, 6, 74, 3],
    [98, 6, 32, 2.5],
    [62, 6, 78, 2.5],
  ]) {
    g.ellipsoid(mx, my, mz, r, 1.5, r, P.mossDark, 'foliage');
    g.ellipsoid(mx + 1, my + 1, mz, r * 0.65, 1, r * 0.65, P.mossLight, 'foliage');
  }

  // =========================================================================
  // 2. CARVED RECESSED DRY-STONE CATCH TROUGH WITH DRAINAGE SPOUT LIP
  //    (STRICTLY DRY STONE CAVITY - ZERO BAKED WATER PLANES!)
  // =========================================================================
  // Outer carved bluestone trough block (x = 58..98, z = 24..72, y = 4..20)
  clampBox(g, 58, 4, 24, 98, RIM_VY - 2, 72, P.bluestoneMid);
  // Projecting bevelled trough lip coping (y = 19..20)
  clampBox(g, 57, RIM_VY - 1, 23, 99, RIM_VY, 73, P.bluestoneLight);
  // Carve clean dry-stone recessed catch cavity (x = 63..93, z = 29..67, y = 9..20)
  g.clearBox(63, FLOOR_VY, 29, 93, RIM_VY + 2, 67);
  // Dry-stone trough bed floor (y = 8)
  clampBox(g, 63, FLOOR_VY - 1, 29, 93, FLOOR_VY - 1, 67, P.troughBed);
  // Carved drainage overflow spout lip cut into the east rim (x = 94..103, z = 45..51)
  g.clearBox(94, 16, 46, 100, RIM_VY + 1, 50);
  clampBox(g, 94, 14, 44, 103, 15, 52, P.bluestoneLight);
  clampBox(g, 94, 16, 44, 103, 17, 45, P.bluestoneLight);
  clampBox(g, 94, 16, 51, 103, 17, 52, P.bluestoneLight);
  // Subtle darkened damp-stone splash strip beneath the east drainage spout lip
  clampBox(g, 99, 4, 45, 105, 5, 51, P.stoneDamp);

  // =========================================================================
  // 3. CAST-IRON LEVER PITCHER PUMP WITH BRASS FLANGES & COUNTERWEIGHT HANDLE
  // =========================================================================
  // Flanged cast-iron octagonal base bolted onto well-cap (y = 17..22)
  lathe(g, pumpX, pumpZ, [
    [17, 13],
    [20, 12],
    [22, 9],
  ], P.ironDark, 'forged_metal');
  // Six forged-brass hex mounting bolts around the base flange
  for (let i = 0; i < 6; i += 1) {
    const ang = (i * Math.PI) / 3;
    const bx = Math.round(pumpX + Math.cos(ang) * 10.5);
    const bz = Math.round(pumpZ + Math.sin(ang) * 10.5);
    clampBox(g, bx - 1, 21, bz - 1, bx + 1, 23, bz + 1, P.brassMid, 'forged_metal');
  }

  // Fluted cast-iron standpipe column (y = 23..57)
  lathe(g, pumpX, pumpZ, [
    [23, 7.5],
    [30, 6.2],
    [52, 6.0],
    [57, 7.8],
  ], P.ironMid, 'forged_metal');
  // Lower polished brass cylinder flange collar (y = 58..61)
  lathe(g, pumpX, pumpZ, [
    [58, 10.5],
    [61, 10.5],
  ], P.brassMid, 'forged_metal');
  clampBox(g, pumpX - 11, 59, pumpZ - 2, pumpX + 11, 60, pumpZ + 2, P.brassBright, 'forged_metal');

  // Bulging cast-iron pitcher pump cylinder barrel (y = 62..91)
  lathe(g, pumpX, pumpZ, [
    [62, 9.5],
    [68, 11.2],
    [85, 11.2],
    [91, 9.8],
  ], P.ironDark, 'forged_metal');
  // Subtle cast-iron vertical stiffening ribs & weathered rust collar accents
  for (const [rx, rz] of [[0, -11], [0, 11], [-11, 0]]) {
    clampBox(g, pumpX + rx - 1, 65, pumpZ + rz - 1, pumpX + rx + 1, 88, pumpZ + rz + 1, P.ironHighlight, 'forged_metal');
  }
  clampBox(g, pumpX - 8, 63, pumpZ - 8, pumpX + 8, 64, pumpZ + 8, P.ironRust, 'forged_metal');

  // Upper polished brass cylinder flange collar & domed iron cap (y = 92..106)
  lathe(g, pumpX, pumpZ, [
    [92, 11.2],
    [95, 11.2],
  ], P.brassMid, 'forged_metal');
  lathe(g, pumpX, pumpZ, [
    [96, 9.5],
    [101, 7.0],
    [104, 4.2],
  ], P.ironMid, 'forged_metal');

  // Brass vertical plunger rod & cast-iron top fulcrum fork (y = 104..121)
  clampBox(g, pumpX - 1, 104, pumpZ - 1, pumpX + 1, 115, pumpZ + 1, P.brassBright, 'forged_metal');
  // Twin fulcrum yoke cheeks rising on the west side of the cylinder cap
  clampBox(g, pumpX - 7, 94, pumpZ - 4, pumpX - 4, 118, pumpZ - 2, P.ironDark, 'forged_metal');
  clampBox(g, pumpX - 7, 94, pumpZ + 2, pumpX - 4, 118, pumpZ + 4, P.ironDark, 'forged_metal');
  // Brass pivot axle pin through the fulcrum fork
  clampBox(g, pumpX - 7, 113, pumpZ - 5, pumpX - 4, 115, pumpZ + 5, P.brassBright, 'forged_metal');
  // Decorative cast-iron crown finial on the top yoke
  clampBox(g, pumpX - 6, 119, pumpZ - 1, pumpX - 5, 121, pumpZ + 1, P.ironHighlight, 'forged_metal');

  // Curved cast-iron pouring pitcher spout projecting east over the catch trough (x = 49..71)
  strand(
    g,
    [
      [pumpX + 9, 76, pumpZ],
      [pumpX + 18, 75, pumpZ],
      [pumpX + 25, 73, pumpZ],
      [pumpX + 29, 69, pumpZ],
    ],
    P.ironMid,
    3,
    'forged_metal'
  );
  // Carve hollow spout channel lip and add flared bronze spout collar + bucket-bail hook
  clampBox(g, pumpX + 27, 68, pumpZ - 3, pumpX + 31, 72, pumpZ + 3, P.brassMid, 'forged_metal');
  g.clearBox(pumpX + 28, 69, pumpZ - 1, pumpX + 32, 72, pumpZ + 1);
  // Curved forged-iron bucket hook beneath the spout throat
  strand(
    g,
    [
      [pumpX + 23, 70, pumpZ],
      [pumpX + 23, 64, pumpZ],
      [pumpX + 26, 63, pumpZ],
    ],
    P.ironDark,
    1,
    'forged_metal'
  );

  // Curved cast-iron lever pump handle sweeping west with teardrop counterweight & oak grip
  strand(
    g,
    [
      [pumpX, 113, pumpZ],
      [pumpX - 6, 114, pumpZ],
      [pumpX - 15, 110, pumpZ],
      [pumpX - 24, 98, pumpZ],
      [pumpX - 30, 82, pumpZ],
      [pumpX - 32, 66, pumpZ],
    ],
    P.ironDark,
    2,
    'forged_metal'
  );
  // Turned oak handgrip sleeve along mid-lower lever arm
  strand(
    g,
    [
      [pumpX - 25, 95, pumpZ],
      [pumpX - 29, 83, pumpZ],
    ],
    P.oakGrip,
    2.5,
    'timber'
  );
  // Heavy curved cast-iron teardrop counterweight bulb at the bottom tip of the handle
  g.ellipsoid(pumpX - 32, 62, pumpZ, 4.5, 6.5, 4.0, P.ironHighlight, 'forged_metal');
  clampBox(g, pumpX - 34, 61, pumpZ - 4, pumpX - 30, 63, pumpZ + 4, P.brassDark, 'forged_metal');

  // =========================================================================
  // 4. COOPERED WOODEN WATER-BUCKET RESTING ON THE STONE APRON
  // =========================================================================
  const bkX = 82;
  const bkZ = 80;
  // Tapered oak stave bucket shell (y = 6..25, hollowed dry inside!)
  lathe(g, bkX, bkZ, [
    [6, 7.5],
    [16, 8.8],
    [25, 10.0],
  ], P.oakMid, 'timber');
  // Carve hollow interior cavity of the wooden bucket (y = 9..26)
  for (let y = 9; y <= 26; y += 1) {
    const r = 5.5 + ((y - 9) / 17) * 2.2;
    g.ellipsoid(bkX, y, bkZ, r, 0.5, r, 0);
  }
  // Twin forged-iron barrel hoops around the bucket exterior
  for (const hy of [11, 21]) {
    const hr = hy === 11 ? 8.5 : 9.8;
    for (let deg = 0; deg < 360; deg += 10) {
      const rad = (deg * Math.PI) / 180;
      const hx = Math.round(bkX + Math.cos(rad) * hr);
      const hz = Math.round(bkZ + Math.sin(rad) * hr);
      clampBox(g, hx, hy, hz, hx, hy + 1, hz, P.ironDark, 'forged_metal');
    }
  }
  // Arched forged-iron bucket bail handle with oak grip resting upright
  strand(
    g,
    [
      [bkX - 9, 25, bkZ],
      [bkX - 7, 34, bkZ],
      [bkX, 37, bkZ],
      [bkX + 7, 34, bkZ],
      [bkX + 9, 25, bkZ],
    ],
    P.ironDark,
    1,
    'forged_metal'
  );
  clampBox(g, bkX - 3, 36, bkZ - 1, bkX + 3, 38, bkZ + 1, P.oakDark, 'timber');

  // =========================================================================
  // 5. LIVE PROCEDURAL WATER FEATURES & KINETIC METADATA (ZERO BAKED WATER!)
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

  

  const kineticParts = Object.freeze([]);
  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'pump_lever_handle',
      kind: 'oscillating_lever',
      pivot: local(pumpX - 5.5, 114, pumpZ),
      axis: Object.freeze([0, 0, 1]),
      maxAngleRad: 0.42,
      cycleSeconds: 1.6,
    }),
  ]);

  ctx.inspectGrid?.(g, 'root');
  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    kineticMetadata,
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
  furnishingMeta,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  spec,
  build,
  buildVisual,
});
