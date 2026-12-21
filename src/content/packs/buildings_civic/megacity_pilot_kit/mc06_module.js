/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc06_module.js
 * MC-06: Double-Tier Semicircular Arch Aqueduct Standard Span (Tier 2, Zone C/D).
 *
 * Nominal envelope: 16m (W) x 6m (D) x 24m (H) at 0.0625m voxel pitch.
 * Bottom-center origin: x in [-8, +8], y in [0, 24], z in [-3, +3].
 * Multi-part 0.0625m assembly:
 *   1. aqueduct_lower_tier   (16m x 12m x 6m, localOffset y=0)
 *   2. aqueduct_upper_flume  (16m x 12m x 6m, localOffset y=12, empty 3m x 2m dry flume)
 *   3. kp_aqueduct_sluice_gate (kinetic vertical drop sluice gate, localOffset y=22, z=1.8)
 *
 * Strictly dry hydraulic shell: zero static water voxels.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc06_double_tier_aqueduct_span';
export const kitId = 'MC-06';

const VS = 0.0625;
const TIER_DIM_X = 256; // 16.0m (4 structural bays of 4.0m = 64 voxels)
const TIER_DIM_Y = 192; // 12.0m per vertical tier
const TIER_DIM_Z = 96;  // 6.0m

const NAME_ZH = '双层半圆拱引水渠标准跨';
const NAME_EN = 'Double-Tier Semicircular Arch Aqueduct Standard Span';

const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'iron',
  'brass',
]);

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_aqueduct_top_flume',
      closedShell: true,
      initialMass: 0,
      capacityL: 96000,
      spillRimY: 24.0,
      channelWidthM: 3.0,
      channelDepthM: 2.0,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['west_inlet', 'east_outlet', 'side_drop_sluice']),
    }),
  ]),
  fluidSources: Object.freeze([
    Object.freeze({
      id: 'fs_aqueduct_drop_sluice',
      upstream: 'fc_aqueduct_top_flume',
      gate: 'kp_aqueduct_sluice_gate',
      allowedKinds: Object.freeze(['water']),
    }),
  ]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_aqueduct_sluice_gate',
    node: 'kp_aqueduct_sluice_gate',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 2.0,
    pivot: Object.freeze({ x: 0, y: 22.0, z: 1.8 }),
    driveMode: 'winch_actuator',
  }),
]);

export const megacitySpec = Object.freeze({
  moduleId: entryId,
  kitId,
  entryId,
  tierRange: Object.freeze(['Tier 2']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 16, depth: 6, height: 24 }),
  origin: 'bottom_center',
  subParts: Object.freeze(['aqueduct_lower_tier', 'aqueduct_upper_flume', 'kp_aqueduct_sluice_gate']),
  dryHydraulic: true,
  hasKineticParts: true,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_flume_west_inlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 22.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 22.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 22.0, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_flume_east_outlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 22.0, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 22.0, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 22.0, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_side_drop_sluice',
    part: 'kp_aqueduct_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 22.0, z: 1.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.5 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sluice_winch_control',
    part: 'kp_aqueduct_sluice_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.375 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 21.125, z: 2.75 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mc06_flume_west_inlet',
      kind: 'water',
      socket: 'sock_flume_west_inlet',
      at: Object.freeze([-8.0, 22.0, 0.0]),
    }),
    Object.freeze({
      id: 'mc06_flume_east_outlet',
      kind: 'water',
      socket: 'sock_flume_east_outlet',
      at: Object.freeze([8.0, 22.0, 0.0]),
    }),
    Object.freeze({
      id: 'mc06_side_drop_sluice',
      kind: 'water',
      socket: 'sock_side_drop_sluice',
      node: 'kp_aqueduct_sluice_gate',
      at: Object.freeze([0.0, 22.0, 1.8]),
    }),
    Object.freeze({
      id: 'mc06_sluice_winch_control',
      kind: 'control',
      socket: 'sock_sluice_winch_control',
      node: 'kp_aqueduct_sluice_gate',
      at: Object.freeze([0.0, 21.125, 2.375]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: NAME_ZH,
  nameEn: NAME_EN,
  tierRange: Object.freeze(['Tier 2']),
  nominalSizeM: Object.freeze([16, 6, 24]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: true,
  semanticMaterials: Object.freeze({
    ashlar: Object.freeze({
      key: 'ashlar',
      role: 'warm_sandstone_ashlar_arcade_cornice_and_flume',
      paletteHex: Object.freeze([0x9c8e78, 0xa89a83, 0xb5a68e]),
    }),
    stone: Object.freeze({
      key: 'stone',
      role: 'weathered_stone_pier_plinths_and_waterproof_flume_bed',
      paletteHex: Object.freeze([0x6a645a, 0x7a7368]),
    }),
    timber: Object.freeze({
      key: 'timber',
      role: 'oak_sluice_gantry_frame_and_gate_planks',
      paletteHex: Object.freeze([0x594230]),
    }),
    iron: Object.freeze({
      key: 'iron',
      role: 'wrought_iron_catwalk_handrails_and_sluice_gate_frame',
      paletteHex: Object.freeze([0x2f343a]),
    }),
    brass: Object.freeze({
      key: 'brass',
      role: 'sluice_winch_drum_gears_and_lifting_shackles',
      paletteHex: Object.freeze([0xb58d46]),
    }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({
      id: 'mate_west_aqueduct_seam',
      axis: '-x',
      at: Object.freeze([-8.0, 0.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      spanM: Object.freeze([6.0, 24.0]),
    }),
    Object.freeze({
      id: 'mate_east_aqueduct_seam',
      axis: '+x',
      at: Object.freeze([8.0, 0.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      spanM: Object.freeze([6.0, 24.0]),
    }),
    Object.freeze({
      id: 'mate_flume_west',
      axis: '-x',
      at: Object.freeze([-8.0, 22.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      channelWidthM: 3.0,
      channelDepthM: 2.0,
    }),
    Object.freeze({
      id: 'mate_flume_east',
      axis: '+x',
      at: Object.freeze([8.0, 22.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      channelWidthM: 3.0,
      channelDepthM: 2.0,
    }),
    Object.freeze({
      id: 'mate_catwalk_west',
      axis: '-x',
      at: Object.freeze([-8.0, 21.125, 2.375]),
      normal: Object.freeze([-1, 0, 0]),
      widthM: 0.9375,
    }),
    Object.freeze({
      id: 'mate_catwalk_east',
      axis: '+x',
      at: Object.freeze([8.0, 21.125, 2.375]),
      normal: Object.freeze([1, 0, 0]),
      widthM: 0.9375,
    }),
  ]),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

export const spec = moduleMeta;

function bindFrameMaterial(frameStamp, defaultMatKey) {
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMatKey) => {
    frameStamp(u0, v0, d0, u1, v1, d1, color, key);
  };
}

function makePainters() {
  const baseWeathered = paint('ashlar', 0x6a645a);
  const midWeathered = paint('ashlar', 0x7a7368);
  const sandstoneLow = paint('ashlar', 0x9c8e78);
  const sandstoneMid = paint('ashlar', 0xa89a83);
  const sandstoneLight = paint('ashlar', 0xb5a68e);
  const mortarJoint = paint('ashlar', 0x635b50);
  const oakTimber = paint('timber', 0x594230);
  const wroughtIron = paint('metal', 0x2f343a);
  const castBrass = paint('metal', 0xb58d46);

  const lowerWallAshlar = (x, y, z) => {
    if (y < 28) {
      const t = y / 28;
      return lerpColorHex(baseWeathered(x, y, z), sandstoneLow(x, y, z), t * 0.45);
    }
    if (y < 72) {
      const t = (y - 28) / 44;
      return lerpColorHex(sandstoneLow(x, y, z), sandstoneMid(x, y, z), t);
    }
    return sandstoneMid(x, y, z);
  };

  const upperWallAshlar = (x, y, z) => {
    const t = Math.max(0, Math.min(1, y / 192));
    return lerpColorHex(sandstoneLow(x, y, z), sandstoneLight(x, y, z), 0.35 + t * 0.65);
  };

  const flumeLiningStone = (x, y, z) => {
    const seam = x % 16 === 0 || z % 12 === 0;
    const c = lerpColorHex(baseWeathered(x, y, z), midWeathered(x, y, z), 0.5);
    return seam ? shadeColorHex(c, 0.8) : c;
  };

  return {
    baseWeathered,
    midWeathered,
    sandstoneLow,
    sandstoneMid,
    sandstoneLight,
    mortarJoint,
    lowerWallAshlar,
    upperWallAshlar,
    flumeLiningStone,
    oakTimber,
    wroughtIron,
    castBrass,
  };
}

function stampPierCutwater(g, cx, baseY, topY, startZ, endZ, dirSign, stoneFn, trimFn) {
  const height = Math.max(1, topY - baseY);
  const depth = Math.abs(endZ - startZ);
  for (let y = baseY; y <= topY; y += 1) {
    const t = (y - baseY) / height;
    const reach = Math.max(1, Math.round(depth * (1 - t * 0.72)));
    const isCap = y >= topY - 2;
    for (let step = 0; step <= reach; step += 1) {
      const z = startZ + dirSign * step;
      if (z < 0 || z >= TIER_DIM_Z) continue;
      const halfW = Math.max(1, Math.round((reach - step) * 0.85 + 2));
      const x0 = Math.max(0, cx - halfW);
      const x1 = Math.min(TIER_DIM_X - 1, cx + halfW);
      g.box(x0, y, z, x1, y, z, isCap ? trimFn : stoneFn, isCap ? 'ashlar' : 'stone');
    }
  }
}

function buildLowerTierPart(P, options) {
  const g = new VoxelCraftGrid(TIER_DIM_X, TIER_DIM_Y, TIER_DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // -------------------------------------------------------------------------
  // 1. MONUMENTAL LOWER ARCADE BODY (2 grand semicircular arches, y = 0..176)
  // Pier centers: west half-pier [0..27], center pier [100..155], east half-pier [228..255]
  // Grand arch centers: x = 64 (-4.0m) and x = 192 (+4.0m), radius = 36 (4.5m clear span)
  // -------------------------------------------------------------------------
  g.box(0, 0, 8, 255, 176, 87, P.lowerWallAshlar, 'ashlar');

  // Weathered stone stepped pier footings spanning exact z = 0..95 at y = 0..24
  const pierFootings = [
    [0, 31],
    [96, 159],
    [224, 255],
  ];
  for (const [px0, px1] of pierFootings) {
    g.box(px0, 0, 0, px1, 13, 95, P.baseWeathered, 'stone');
    g.box(px0, 14, 3, px1, 23, 92, P.baseWeathered, 'stone');
    g.box(px0, 24, 5, px1, 27, 90, P.sandstoneLight, 'ashlar');
  }

  // Cutwater triangular buttress spurs on center pier (both faces)
  stampPierCutwater(g, 128, 0, 74, 8, 1, -1, P.baseWeathered, P.sandstoneLight);
  stampPierCutwater(g, 128, 0, 74, 87, 94, 1, P.baseWeathered, P.sandstoneLight);

  // Carve the 2 grand semicircular arch barrels completely through Z
  const archCenters = [64, 192];
  const archSpringY = 112;
  const archRadius = 36;
  for (const cx of archCenters) {
    // Rectangular passage below springline (y = 0..112)
    g.clearBox(cx - archRadius, 0, 0, cx + archRadius, archSpringY, TIER_DIM_Z - 1);
    // Semicircular vaulted soffit above springline
    for (let dx = -archRadius; dx <= archRadius; dx += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, archRadius * archRadius - dx * dx)));
      g.clearBox(cx + dx, archSpringY, 0, cx + dx, archSpringY + h, TIER_DIM_Z - 1);
    }
    // Recessed coffered vault ribs along intrados
    for (const ribZ of [18, 38, 57, 77]) {
      for (let dx = -archRadius; dx <= archRadius; dx += 1) {
        const h = Math.floor(Math.sqrt(Math.max(0, archRadius * archRadius - dx * dx)));
        g.box(cx + dx, archSpringY + h, ribZ, cx + dx, archSpringY + h + 2, ribZ + 2, P.sandstoneLight, 'ashlar');
      }
    }
  }

  // Stamp monumental arch rings & stepped pilasters on both front (+Z) and rear (-Z) faces
  const frontAshlar = bindFrameMaterial(wallFrame(g, 'front', 87), 'ashlar');
  const rearAshlar = bindFrameMaterial(wallFrame(g, 'rear', 8), 'ashlar');

  for (const cx of archCenters) {
    archRing(frontAshlar, {
      center: cx,
      spring: archSpringY,
      radius: archRadius,
      thickness: 8,
      depth: 10,
      stone: P.sandstoneLight,
      joint: P.mortarJoint,
      key: P.sandstoneLight,
    });
    archRing(rearAshlar, {
      center: cx,
      spring: archSpringY,
      radius: archRadius,
      thickness: 8,
      depth: 10,
      stone: P.sandstoneLight,
      joint: P.mortarJoint,
      key: P.sandstoneLight,
    });
  }

  // Impost cornice bands at arch springline (y = 107..112) on piers
  for (const [px0, px1] of [[0, 29], [98, 157], [226, 255]]) {
    g.box(px0, 107, 4, px1, 112, 91, P.sandstoneLight, 'ashlar');
  }

  // Monumental stepped pilasters at center pier (128) and end piers (11, 244)
  for (const px of [11, 128, 244]) {
    steppedPier(frontAshlar, {
      center: px,
      base: 24,
      spring: 174,
      half: 6,
      stone: P.sandstoneMid,
      trim: P.sandstoneLight,
    });
    steppedPier(rearAshlar, {
      center: px,
      base: 24,
      spring: 174,
      half: 6,
      stone: P.sandstoneMid,
      trim: P.sandstoneLight,
    });
  }

  // Carved spandrel relief medallions on center pier spandrel (x = 128, y = 148)
  for (const zFace of [8, 87]) {
    const out = zFace === 87 ? 1 : -1;
    g.box(122, 142, zFace + out, 134, 154, zFace + out * 2, P.sandstoneLight, 'ashlar');
    g.clearBox(124, 144, zFace + out, 132, 152, zFace + out * 2);
    g.box(126, 146, zFace + out, 130, 150, zFace + out * 2, P.sandstoneLow, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 2. MONUMENTAL SPRINGLINE CORNICE AT y = 12.0m (y = 175..191)
  // Full 256 x 96 deck ensuring seamless mate to aqueduct_upper_flume at y = 12.0m.
  // -------------------------------------------------------------------------
  g.box(0, 175, 6, 255, 178, 89, P.sandstoneLow, 'ashlar');
  // Dentil / modillion bracket row along both faces
  for (let dx = 4; dx <= 252; dx += 8) {
    g.box(dx - 2, 178, 2, dx + 2, 183, 8, P.sandstoneLight, 'ashlar');
    g.box(dx - 2, 178, 87, dx + 2, 183, 93, P.sandstoneLight, 'ashlar');
  }
  // Overhanging upper cornice slab peaking at exact y = 191 (12.0m)
  g.box(0, 184, 0, 255, 191, 95, P.sandstoneLight, 'ashlar');
  // Subtle recessed drip groove under cornice edge
  g.clearBox(0, 184, 1, 255, 185, 2);
  g.clearBox(0, 184, 93, 255, 185, 94);

  return finish(`${entryId}_lower_tier`, g, options);
}

function buildUpperFlumePart(P, options) {
  const g = new VoxelCraftGrid(TIER_DIM_X, TIER_DIM_Y, TIER_DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // -------------------------------------------------------------------------
  // 1. UPPER ARCADE (4 semicircular arches on exact 4.0m bays, local y = 0..126)
  // Bay centers: 32, 96, 160, 224. Pier centers: 0/255, 64, 128, 192.
  // -------------------------------------------------------------------------
  // Continuous plinth curb resting on the y = 12.0m cornice
  g.box(0, 0, 6, 255, 7, 89, P.sandstoneLow, 'ashlar');
  // Main upper arcade masonry wall
  g.box(0, 8, 12, 255, 126, 83, P.upperWallAshlar, 'ashlar');

  const upperArchCenters = [32, 96, 160, 224];
  const upperSpringY = 66;
  const upperRadius = 19;

  for (const cx of upperArchCenters) {
    // Carve open upper arcade bay completely through Z
    g.clearBox(cx - upperRadius, 8, 0, cx + upperRadius, upperSpringY, TIER_DIM_Z - 1);
    for (let dx = -upperRadius; dx <= upperRadius; dx += 1) {
      const h = Math.floor(Math.sqrt(Math.max(0, upperRadius * upperRadius - dx * dx)));
      g.clearBox(cx + dx, upperSpringY, 0, cx + dx, upperSpringY + h, TIER_DIM_Z - 1);
    }
  }

  // Stamp arch rings & stepped pilasters on both front (+Z) and rear (-Z) faces
  const frontAshlar = bindFrameMaterial(wallFrame(g, 'front', 83), 'ashlar');
  const rearAshlar = bindFrameMaterial(wallFrame(g, 'rear', 12), 'ashlar');

  for (const cx of upperArchCenters) {
    archRing(frontAshlar, {
      center: cx,
      spring: upperSpringY,
      radius: upperRadius,
      thickness: 5,
      depth: 8,
      stone: P.sandstoneLight,
      joint: P.mortarJoint,
      key: P.sandstoneLight,
    });
    archRing(rearAshlar, {
      center: cx,
      spring: upperSpringY,
      radius: upperRadius,
      thickness: 5,
      depth: 8,
      stone: P.sandstoneLight,
      joint: P.mortarJoint,
      key: P.sandstoneLight,
    });
  }

  // Stepped pilasters at 4.0m structural bays (64, 128, 192) and end piers (8, 247)
  for (const px of [8, 64, 128, 192, 247]) {
    steppedPier(frontAshlar, {
      center: px,
      base: 8,
      spring: 122,
      half: 5,
      stone: P.sandstoneMid,
      trim: P.sandstoneLight,
    });
    steppedPier(rearAshlar, {
      center: px,
      base: 8,
      spring: 122,
      half: 5,
      stone: P.sandstoneMid,
      trim: P.sandstoneLight,
    });
  }

  // Upper impost bands at springline (y = 63..66) on upper piers
  for (const [px0, px1] of [[0, 14], [50, 78], [114, 142], [178, 206], [241, 255]]) {
    g.box(px0, 63, 9, px1, 66, 86, P.sandstoneLight, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 2. CROWNING CORNICE & DUAL INSPECTION CATWALKS (local y = 127..159)
  // -------------------------------------------------------------------------
  // Stepped sandstone corbels supporting cantilevered inspection catwalks
  for (let cx = 8; cx <= 248; cx += 16) {
    g.box(cx - 2, 127, 6, cx + 2, 133, 12, P.sandstoneLight, 'ashlar');
    g.box(cx - 2, 134, 2, cx + 2, 140, 12, P.sandstoneLight, 'ashlar');
    g.box(cx - 2, 127, 83, cx + 2, 133, 89, P.sandstoneLight, 'ashlar');
    g.box(cx - 2, 134, 83, cx + 2, 140, 93, P.sandstoneLight, 'ashlar');
  }

  // Full-width crowning cornice & flume sub-bed slab (local y = 141..146, z = 0..95)
  g.box(0, 141, 0, 255, 146, 95, P.sandstoneLight, 'ashlar');

  // Iron safety handrail along both inspection catwalks (local y = 147..163)
  // Rear/north catwalk railing at z = 2
  g.box(0, 162, 2, 255, 163, 2, P.wroughtIron, 'iron');
  g.box(0, 154, 2, 255, 154, 2, P.wroughtIron, 'iron');
  for (let rx = 8; rx <= 248; rx += 16) {
    g.box(rx, 147, 2, rx + 1, 164, 3, P.wroughtIron, 'iron');
  }

  // Front/south catwalk railing at z = 93 (interrupted cleanly at center drop-sluice chute x=114..142)
  g.box(0, 162, 93, 113, 163, 93, P.wroughtIron, 'iron');
  g.box(0, 154, 93, 113, 154, 93, P.wroughtIron, 'iron');
  g.box(143, 162, 93, 255, 163, 93, P.wroughtIron, 'iron');
  g.box(143, 154, 93, 255, 154, 93, P.wroughtIron, 'iron');
  for (let rx = 8; rx <= 248; rx += 16) {
    if (rx >= 112 && rx <= 144) continue;
    g.box(rx, 147, 92, rx + 1, 164, 93, P.wroughtIron, 'iron');
  }

  // -------------------------------------------------------------------------
  // 3. TOP 3.0m x 2.0m COMPLETELY EMPTY DRY CLOSED-SHELL STONE FLUME CHANNEL
  // Local y = 160..191 (world y = 22.0m..24.0m), interior z = 24..71 (48 vox = 3.0m).
  // ZERO STATIC WATER VOXELS.
  // -------------------------------------------------------------------------
  // Waterproof stone channel floor bed (local y = 147..159, top surface at y = 159 -> floor y=22.0m)
  g.box(0, 147, 14, 255, 159, 81, P.flumeLiningStone, 'stone');

  // North/rear channel wall (z = 14..23, y = 160..191 -> world 22.0..24.0m)
  g.box(0, 160, 14, 255, 187, 23, P.upperWallAshlar, 'ashlar');
  g.box(0, 160, 22, 255, 187, 23, P.flumeLiningStone, 'stone');
  g.box(0, 188, 13, 255, 191, 24, P.sandstoneLight, 'ashlar');

  // South/front channel wall (z = 72..81, y = 160..191 -> world 22.0..24.0m)
  g.box(0, 160, 72, 255, 187, 81, P.upperWallAshlar, 'ashlar');
  g.box(0, 160, 72, 255, 187, 73, P.flumeLiningStone, 'stone');
  g.box(0, 188, 71, 255, 191, 82, P.sandstoneLight, 'ashlar');

  // External structural buttress ribs stiffening the flume walls at 4.0m intervals
  for (const bx of [8, 64, 128, 192, 247]) {
    g.box(bx - 4, 147, 10, bx + 4, 187, 14, P.sandstoneMid, 'ashlar');
    g.box(bx - 5, 188, 9, bx + 5, 191, 14, P.sandstoneLight, 'ashlar');
    if (bx !== 128) {
      g.box(bx - 4, 147, 81, bx + 4, 187, 85, P.sandstoneMid, 'ashlar');
      g.box(bx - 5, 188, 81, bx + 5, 191, 86, P.sandstoneLight, 'ashlar');
    }
  }

  // Strictly guarantee the 3.0m x 2.0m interior channel is 100% empty air
  g.clearBox(0, 160, 24, 255, 191, 71);

  // -------------------------------------------------------------------------
  // 4. SIDE DROP-SLUICE CHUTE, STONE GUIDE GROOVES & WINCH GANTRY (x = 112..144)
  // Houses kinetic child node `kp_aqueduct_sluice_gate` at pivot (0, 22.0, 1.8).
  // -------------------------------------------------------------------------
  // Carve side drop-sluice opening in front/south channel wall (x = 117..139, y = 160..191)
  g.clearBox(117, 160, 72, 139, 191, 86);

  // Carved stone guide groove jambs at x = 113..116 and x = 140..143 with vertical slot at z = 75..79
  for (const gx0 of [113, 140]) {
    g.box(gx0, 160, 72, gx0 + 3, 191, 83, P.sandstoneLight, 'ashlar');
  }
  g.clearBox(114, 160, 75, 116, 191, 79);
  g.clearBox(140, 160, 75, 142, 191, 79);

  // Projecting stone drop-sluice spillway chute extending to z = 95 (empty dry chute)
  g.box(114, 147, 82, 142, 159, 95, P.flumeLiningStone, 'stone');
  g.box(114, 160, 82, 117, 174, 95, P.sandstoneLight, 'ashlar');
  g.box(139, 160, 82, 142, 174, 95, P.sandstoneLight, 'ashlar');
  g.clearBox(118, 160, 82, 138, 191, 95);

  // Heavy oak timber sluice winch gantry posts & cross-beam (staying <= y = 191)
  g.box(111, 147, 74, 114, 189, 80, P.oakTimber, 'timber');
  g.box(142, 147, 74, 145, 189, 80, P.oakTimber, 'timber');
  g.box(110, 186, 74, 146, 191, 80, P.oakTimber, 'timber');
  // Iron tie-straps around oak gantry posts
  for (const strapY of [162, 176, 188]) {
    g.box(111, strapY, 73, 114, strapY + 1, 81, P.wroughtIron, 'iron');
    g.box(142, strapY, 73, 145, strapY + 1, 81, P.wroughtIron, 'iron');
  }

  // Brass winch drum, toothed wheel & iron crank mounted on front face of gantry beam
  g.box(117, 187, 81, 139, 190, 83, P.castBrass, 'brass');
  g.box(140, 185, 81, 143, 191, 84, P.castBrass, 'brass');
  g.box(113, 185, 81, 116, 191, 84, P.castBrass, 'brass');
  // Iron crank arm & ratchet pawl
  strand(
    g,
    [
      [144, 188, 82],
      [147, 188, 82],
      [147, 181, 82],
      [150, 181, 82],
    ],
    P.wroughtIron,
    0,
    'iron'
  );

  return finish(`${entryId}_upper_flume`, g, options);
}

function buildSluiceGatePart(P, options) {
  // Exact 1.75m (28 vox) wide x 2.0m (32 vox) tall x 0.375m (6 vox) thick sluice gate leaf
  // Slides cleanly inside stone guide grooves at localOffset { x: 0, y: 22.0, z: 1.8 }.
  const gw = 28;
  const gh = 32;
  const gd = 6;
  const g = new VoxelCraftGrid(gw, gh, gd, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  // Heavy oak plank core
  g.box(2, 2, 1, gw - 3, gh - 4, gd - 2, P.oakTimber, 'timber');

  // Wrought-iron perimeter frame & horizontal reinforcing ribs
  g.box(0, 0, 0, gw - 1, 2, gd - 1, P.wroughtIron, 'iron');
  g.box(0, gh - 5, 0, gw - 1, gh - 3, gd - 1, P.wroughtIron, 'iron');
  g.box(0, 0, 0, 2, gh - 3, gd - 1, P.wroughtIron, 'iron');
  g.box(gw - 3, 0, 0, gw - 1, gh - 3, gd - 1, P.wroughtIron, 'iron');

  // Horizontal iron stiffener bars & vertical center bar
  for (const ry of [10, 19]) {
    g.box(2, ry, 0, gw - 3, ry + 1, gd - 1, P.wroughtIron, 'iron');
  }
  g.box(13, 2, 0, 14, gh - 4, gd - 1, P.wroughtIron, 'iron');

  // Brass bolt bosses along frame ribs
  for (const bx of [5, 13, 22]) {
    for (const by of [10, 19]) {
      g.set(bx, by, 0, P.castBrass, 'brass');
      g.set(bx, by, gd - 1, P.castBrass, 'brass');
    }
  }

  // Dual brass lifting shackle lugs at top of gate (y = gh - 2 .. gh - 1)
  for (const lx of [7, 20]) {
    g.box(lx - 1, gh - 3, 1, lx + 1, gh - 1, gd - 2, P.castBrass, 'brass');
    g.clearBox(lx, gh - 2, 2, lx, gh - 2, gd - 3);
  }

  return finish(`${entryId}_kp_aqueduct_sluice_gate`, g, options);
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const ox = part.localOffset.x;
    const oy = part.localOffset.y;
    const oz = part.localOffset.z;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }

  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const P = makePainters();

  const lowerTierHandle = buildLowerTierPart(P, options);
  const upperFlumeHandle = buildUpperFlumePart(P, options);
  const sluiceGateHandle = buildSluiceGatePart(P, options);

  const specs = [
    {
      name: 'aqueduct_lower_tier',
      localOffset: { x: 0, y: 0, z: 0 },
      handle: lowerTierHandle,
      isKinetic: false,
    },
    {
      name: 'aqueduct_upper_flume',
      localOffset: { x: 0, y: 12, z: 0 },
      handle: upperFlumeHandle,
      isKinetic: false,
    },
    {
      name: 'kp_aqueduct_sluice_gate',
      localOffset: { x: 0, y: 22.0, z: 1.8 },
      handle: sluiceGateHandle,
      isKinetic: true,
    },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: s.isKinetic,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    isObject3D: true,
    type: 'Group',
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || s.handle.buffers,
    children: s.handle.object3D.children || [],
  }));

  const bounds = computeAssembledBounds(parts);
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalSolidVoxels = 0;
  for (const p of parts) {
    totalVertices += p.stats?.vertexCount || 0;
    totalTriangles += p.stats?.triangleCount || 0;
    totalSolidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    kitId,
    bounds,
    buffers: [],
    children,
    userData: {
      assetId: entryId,
      kitId,
      voxelSizeMeters: VS,
      metadata: moduleMeta,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    assetId: entryId,
    kitId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,24,6],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":2.4,"floorY":0,"ceiling":20.4}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
