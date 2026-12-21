/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc04_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-04
 * Harbor Timber Crane and Graving Drydock Berth (Tier 0, Zone A: L03, L04).
 *
 * Nominal footprint: 16m (X) x 12m (Z) x 14m (Y peak via slewing timber crane jib).
 * Dry hydraulic contract: closed-shell stepped stone graving drydock basin
 * (`closedShell: true`, `initialMass: 0`, zero static water voxels).
 * Kinetic contract: separable slewing timber jib crane (`kp_harbor_crane_jib`)
 * mounted atop the stone quay pedestal at pivot (-4.0, 6.0, -2.625), peaking at y = 14.0m.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint, strand, lockRoof, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-04';
export const entryId = 'mc04_harbor_crane_and_drydock_berth';

const VS = 0.0625; // 16 voxels per meter
const BASE_W = 256; // 16.0m (X: -8.0m .. +8.0m)
const BASE_H = 160; // 10.0m base canvas ceiling
const BASE_D = 192; // 12.0m (Z: -6.0m .. +6.0m)

const CANONICAL_MATERIALS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

const SEMANTIC_MATERIAL_IDS = Object.freeze({
  stone: 2,
  ashlar: 3,
  timber: 5,
  tile: 6,
  brass: 10,
  iron: 11,
  emissive_rune: 18,
});

// Crane pedestal center in base grid voxel coordinates:
// x = 64 -> (64 - 128) * 0.0625 = -4.0m
// y = 96 -> 96 * 0.0625 = 6.0m
// z = 54 -> (54 - 96) * 0.0625 = -2.625m
const CRANE_PIVOT_VOX = Object.freeze({ x: 64, y: 96, z: 54 });
const CRANE_PIVOT_WORLD = Object.freeze({
  x: +((CRANE_PIVOT_VOX.x - BASE_W * 0.5) * VS).toFixed(4),
  y: +(CRANE_PIVOT_VOX.y * VS).toFixed(4),
  z: +((CRANE_PIVOT_VOX.z - BASE_D * 0.5) * VS).toFixed(4),
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_graving_drydock_basin',
      closedShell: true,
      initialMass: 0,
      capacityL: 240000,
      spillRimY: 3.5,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['caisson_gate', 'flood_culvert', 'pump_drain']),
      interiorBoundsLocal: Object.freeze({
        min: Object.freeze({ x: -1.0, y: 0.5, z: -5.0 }),
        max: Object.freeze({ x: 6.75, y: 3.5, z: 4.75 }),
      }),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_harbor_crane_jib',
    node: 'kp_harbor_crane_jib',
    kind: 'harbor_timber_slewing_crane',
    mode: 'actuator',
    axis: Object.freeze([0, 1, 0]),
    rangeRad: 4.7124,
    sweepDeg: 270.0,
    pivot: CRANE_PIVOT_WORLD,
    driveMode: 'winch_actuator',
  }),
]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zoneIds: Object.freeze(['Zone A']),
  landmarkIds: Object.freeze(['L03', 'L04']),
  dryHydraulic: true,
  hasKineticParts: true,
  hasStaticWaterVoxels: false,
  hydraulicPortBindings: Object.freeze({
    port_drydock_caisson_gate: Object.freeze({ slotId: 'fc_graving_drydock_basin' }),
    port_drydock_flood_culvert: Object.freeze({ slotId: 'fc_graving_drydock_basin' }),
    port_drydock_pump_drain: Object.freeze({ slotId: 'fc_graving_drydock_basin' }),
    port_crane_winch_control: Object.freeze({ partId: 'kp_harbor_crane_jib' }),
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_drydock_caisson_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 0.5, z: -4.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 0.5, z: -5.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 0.5, z: -4.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_drydock_flood_culvert',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 0.5, z: 3.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 1.25, z: 4.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.875, y: 0.5, z: 3.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_drydock_pump_drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 3.25 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 0.75, z: 3.25 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.5, z: 3.25 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_crane_winch_control',
    part: 'kp_harbor_crane_jib',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 3.5, z: -0.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 3.5, z: 0.25 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -4.0, y: 3.5, z: -1.0 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_drydock_caisson_gate',
      kind: 'door',
      socket: 'sock_drydock_caisson_gate',
      at: Object.freeze([2.875, 0.5, -5.5]),
    }),
    Object.freeze({
      id: 'port_drydock_flood_culvert',
      kind: 'water',
      socket: 'sock_drydock_flood_culvert',
      at: Object.freeze([2.875, 1.25, 4.75]),
    }),
    Object.freeze({
      id: 'port_drydock_pump_drain',
      kind: 'water',
      socket: 'sock_drydock_pump_drain',
      at: Object.freeze([-1.0, 0.75, 3.25]),
    }),
    Object.freeze({
      id: 'port_crane_winch_control',
      kind: 'control',
      socket: 'sock_crane_winch_control',
      node: 'kp_harbor_crane_jib',
      at: Object.freeze([-4.0, 3.5, 0.25]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '港湾木构吊机与干船坞泊位',
  nameEn: 'Harbor Timber Crane and Graving Drydock Berth',
  tierRange: Object.freeze(['Tier 0']),
  zoneIds: Object.freeze(['Zone A']),
  landmarkIds: Object.freeze(['L03', 'L04']),
  nominalSizeM: Object.freeze([16, 12, 14]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: true,
  semanticMaterials: SEMANTIC_MATERIAL_IDS,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

export const spec = Object.freeze({
  id: entryId,
  kitId,
  nameZh: moduleMeta.nameZh,
  nameEn: moduleMeta.nameEn,
  tierRange: moduleMeta.tierRange,
  nominalSizeM: moduleMeta.nominalSizeM,
  voxelSizeMeters: VS,
  bounds: Object.freeze({
    min: Object.freeze({ x: -8.0, y: 0.0, z: -6.0 }),
    max: Object.freeze({ x: 8.0, y: 14.0, z: 6.0 }),
  }),
  dryHydraulic: true,
  hasKineticParts: true,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

function createPalette() {
  return {
    basaltDark: paint('ashlar', 0x464d56),
    basaltMid: paint('ashlar', 0x555e68),
    basaltWet: paint('ashlar', 0x3b424a),
    ashlarWall: paint('ashlar', 0x737b84),
    ashlarTrim: paint('ashlar', 0x899098),
    ashlarJoint: paint('ashlar', 0x414850),
    timberDark: paint('timber', 0x594230),
    timberMid: paint('timber', 0x6b4f39),
    timberLight: paint('timber', 0x7a5c42),
    ropeHemp: paint('timber', 0x9c8259),
    roofSlate: paint('tile', 0x454e57),
    ironDark: paint('metal', 0x2c3239),
    ironMid: paint('metal', 0x4a525c),
    brassWarm: paint('metal', 0xc29848),
    lanternGlow: 0xffc864,
  };
}

function addMooringBollard(g, cx, yDeck, cz, pal) {
  g.box(cx - 3, yDeck, cz - 3, cx + 3, yDeck + 1, cz + 3, pal.ashlarTrim, 'ashlar');
  g.box(cx - 2, yDeck + 2, cz - 2, cx + 2, yDeck + 7, cz + 2, pal.ironDark, 'iron');
  g.box(cx - 3, yDeck + 8, cz - 3, cx + 3, yDeck + 9, cz + 3, pal.ironMid, 'iron');
  g.box(cx - 2, yDeck + 10, cz - 2, cx + 2, yDeck + 10, cz + 2, pal.brassWarm, 'brass');
}

function addKeelBlockAndShores(g, cx, yFloor, cz, pal) {
  // Heavy stacked oak keel crib with iron tie-straps
  g.box(cx - 8, yFloor, cz - 4, cx + 8, yFloor + 3, cz + 4, pal.timberDark, 'timber');
  g.box(cx - 6, yFloor + 4, cz - 3, cx + 6, yFloor + 7, cz + 3, pal.timberMid, 'timber');
  g.box(cx - 5, yFloor + 8, cz - 2, cx + 5, yFloor + 9, cz + 2, pal.timberLight, 'timber');
  for (const sx of [-5, 5]) {
    g.box(cx + sx, yFloor, cz - 4, cx + sx, yFloor + 7, cz - 4, pal.ironDark, 'iron');
    g.box(cx + sx, yFloor, cz + 4, cx + sx, yFloor + 7, cz + 4, pal.ironDark, 'iron');
  }
  // Flanking bilge shore chocks
  for (const side of [-1, 1]) {
    const bx = cx + side * 24;
    g.box(bx - 4, yFloor, cz - 3, bx + 4, yFloor + 3, cz + 3, pal.timberDark, 'timber');
    g.box(bx - 3, yFloor + 4, cz - 2, bx + 3, yFloor + 5, cz + 2, pal.timberMid, 'timber');
  }
}

function addCoiledRope(g, cx, yDeck, cz, pal) {
  for (let dy = 0; dy < 3; dy += 1) {
    const r = 5 - dy * 0.5;
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= r - 1.6 && d <= r + 0.6) {
          g.set(cx + dx, yDeck + dy, cz + dz, pal.ropeHemp, 'timber');
        }
      }
    }
  }
}

function addSignalLanternPost(g, cx, yDeck, cz, pal) {
  // Stone plinth + iron post + cantilevered brass lantern with emissive_rune core
  g.box(cx - 4, yDeck, cz - 4, cx + 4, yDeck + 5, cz + 4, pal.ashlarWall, 'ashlar');
  g.box(cx - 3, yDeck + 6, cz - 3, cx + 3, yDeck + 7, cz + 3, pal.ashlarTrim, 'ashlar');
  g.box(cx - 1, yDeck + 8, cz - 1, cx + 1, yDeck + 50, cz + 1, pal.ironDark, 'iron');
  // Crossbar arm facing seaward (-Z) and drydock (+X)
  g.box(cx - 1, yDeck + 46, cz - 10, cx + 1, yDeck + 48, cz + 2, pal.ironMid, 'iron');
  strand(g, [[cx, yDeck + 38, cz], [cx, yDeck + 46, cz - 8]], pal.ironDark, 0, 'iron');
  // Hanging brass lantern housing
  const lx = cx;
  const lz = cz - 9;
  const ly = yDeck + 36;
  g.box(lx - 3, ly, lz - 3, lx + 3, ly + 1, lz + 3, pal.brassWarm, 'brass');
  g.box(lx - 3, ly + 8, lz - 3, lx + 3, ly + 9, lz + 3, pal.brassWarm, 'brass');
  g.box(lx - 2, ly + 10, lz - 2, lx + 2, ly + 11, lz + 2, pal.ironDark, 'iron');
  for (const sx of [-3, 3]) {
    for (const sz of [-3, 3]) {
      g.box(lx + sx, ly + 1, lz + sz, lx + sx, ly + 8, lz + sz, pal.brassWarm, 'brass');
    }
  }
  g.box(lx - 2, ly + 2, lz - 2, lx + 2, ly + 7, lz + 2, pal.lanternGlow, 'emissive_rune');
}

function buildBaseGrid(pal) {
  const g = new VoxelCraftGrid(BASE_W, BASE_H, BASE_D, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });

  const QUAY_Y = 55; // 56 voxels = 3.50m quay deck elevation
  const FLOOR_Y = 7; // 8 voxels = 0.50m solid drydock floor

  // 1. Solid full-footprint basalt foundation & drydock floor slab (closed-shell bottom)
  g.box(0, 0, 0, BASE_W - 1, FLOOR_Y, BASE_D - 1, pal.basaltWet, 'stone');

  // 2. Solid West Quay Deck mass (x = 0..111, y = 0..55, z = 0..191)
  g.box(0, FLOOR_Y + 1, 0, 111, 20, BASE_D - 1, pal.basaltWet, 'stone');
  g.box(0, 21, 0, 111, QUAY_Y - 2, BASE_D - 1, pal.basaltDark, 'stone');
  g.box(0, QUAY_Y - 1, 0, 111, QUAY_Y, BASE_D - 1, pal.ashlarWall, 'ashlar');

  // 3. Solid East Drydock Retaining Wall (x = 236..255, y = 0..55, z = 0..191)
  g.box(236, FLOOR_Y + 1, 0, BASE_W - 1, 20, BASE_D - 1, pal.basaltWet, 'stone');
  g.box(236, 21, 0, BASE_W - 1, QUAY_Y - 2, BASE_D - 1, pal.basaltDark, 'stone');
  g.box(236, QUAY_Y - 1, 0, BASE_W - 1, QUAY_Y, BASE_D - 1, pal.ashlarWall, 'ashlar');

  // 4. Solid North Landward Head Wall (x = 112..235, y = 0..55, z = 172..191)
  g.box(112, FLOOR_Y + 1, 172, 235, 20, BASE_D - 1, pal.basaltWet, 'stone');
  g.box(112, 21, 172, 235, QUAY_Y - 2, BASE_D - 1, pal.basaltDark, 'stone');
  g.box(112, QUAY_Y - 1, 172, 235, QUAY_Y, BASE_D - 1, pal.ashlarWall, 'ashlar');

  // 5. Seaward Caisson Sill & Sealed Cofferdam Gate (z = 0..15, closed-shell up to y = 55)
  // Heavy stepped stone sill below + recessed stone caisson groove + iron-banded timber caisson
  g.box(112, FLOOR_Y + 1, 0, 235, 16, 15, pal.basaltWet, 'stone');
  g.box(112, 17, 0, 118, QUAY_Y, 15, pal.ashlarWall, 'ashlar');
  g.box(229, 17, 0, 235, QUAY_Y, 15, pal.ashlarWall, 'ashlar');
  // Closed-shell timber-and-iron caisson gate sealed in the seaward sill groove
  g.box(119, 17, 4, 228, QUAY_Y - 1, 11, pal.timberDark, 'timber');
  g.box(119, QUAY_Y, 4, 228, QUAY_Y, 11, pal.ashlarTrim, 'ashlar');
  for (const ry of [24, 34, 44, 52]) {
    g.box(119, ry, 3, 228, ry + 1, 12, pal.ironDark, 'iron');
  }
  for (let rx = 128; rx <= 220; rx += 18) {
    g.box(rx - 1, 18, 3, rx + 1, QUAY_Y - 1, 12, pal.ironMid, 'iron');
  }

  // 6. Stepped Graving Drydock Altar Ledges (inside empty basin x = 112..235, z = 16..171)
  // Lower altar (y = 8..19)
  g.box(112, 8, 16, 123, 19, 171, pal.basaltMid, 'stone');
  g.box(224, 8, 16, 235, 19, 171, pal.basaltMid, 'stone');
  g.box(124, 8, 162, 223, 19, 171, pal.basaltMid, 'stone');
  // Middle altar (y = 20..35)
  g.box(112, 20, 16, 119, 35, 171, pal.basaltDark, 'stone');
  g.box(228, 20, 16, 235, 35, 171, pal.basaltDark, 'stone');
  g.box(120, 20, 166, 227, 35, 171, pal.basaltDark, 'stone');
  // Upper altar (y = 36..49)
  g.box(112, 36, 16, 115, 49, 171, pal.ashlarWall, 'ashlar');
  g.box(232, 36, 16, 235, 49, 171, pal.ashlarWall, 'ashlar');
  g.box(116, 36, 169, 231, 49, 171, pal.ashlarWall, 'ashlar');

  // Coping stones around the entire drydock rim (y = 54..56)
  g.box(108, 55, 14, 112, 56, 175, pal.ashlarTrim, 'ashlar');
  g.box(235, 55, 14, 239, 56, 175, pal.ashlarTrim, 'ashlar');
  g.box(108, 55, 171, 239, 56, 175, pal.ashlarTrim, 'ashlar');

  // Drydock floor drainage channels (recessed 1 voxel into floor, iron grates, zero water)
  for (const dx of [136, 212]) {
    g.clearBox(dx, FLOOR_Y, 20, dx + 2, FLOOR_Y, 158);
    for (let gz = 24; gz <= 156; gz += 6) {
      g.box(dx, FLOOR_Y, gz, dx + 2, FLOOR_Y, gz + 1, pal.ironDark, 'iron');
    }
  }

  // Keel blocks and bilge shores along drydock centerline (x = 174)
  for (let kz = 36; kz <= 148; kz += 18) {
    addKeelBlockAndShores(g, 174, FLOOR_Y + 1, kz, pal);
  }

  // Timber access ladder descending NW corner of drydock
  g.box(117, FLOOR_Y + 1, 157, 118, QUAY_Y + 1, 158, pal.timberDark, 'timber');
  g.box(122, FLOOR_Y + 1, 157, 123, QUAY_Y + 1, 158, pal.timberDark, 'timber');
  for (let ly = FLOOR_Y + 4; ly <= QUAY_Y - 2; ly += 6) {
    g.box(118, ly, 157, 122, ly + 1, 158, pal.ironMid, 'iron');
  }

  // 7. ArchitecturalRelief: Stepped Pier Buttresses & Arch Rings on Exterior + Drydock Walls
  // West exterior quay wall (left face, plane = 4 so outward d <= 4 stays within x >= 0)
  const westWall = wallFrame(g, 'left', 4);
  for (const uz of [20, 68, 116, 168]) {
    steppedPier(westWall, {
      center: uz,
      base: 8,
      spring: 53,
      half: 2,
      stone: pal.basaltMid,
      trim: pal.ashlarTrim,
    });
  }
  // Recessed storage vault arches on West quay wall
  for (const uz of [44, 92, 142]) {
    g.clearBox(0, 12, uz - 10, 12, 34, uz + 10);
    // Solid backing wall so quay stays enclosed
    g.box(13, 12, uz - 12, 16, 38, uz + 12, pal.basaltDark, 'stone');
    archRing(westWall, {
      center: uz,
      spring: 30,
      radius: 10,
      thickness: 3,
      depth: 4,
      stone: pal.ashlarWall,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrim,
    });
    // Iron portcullis grille inside storage arch
    for (let gz = uz - 8; gz <= uz + 8; gz += 4) {
      g.box(8, 12, gz, 8, 36, gz, pal.ironDark, 'iron');
    }
    for (let gy = 18; gy <= 30; gy += 6) {
      g.box(8, gy, uz - 9, 8, gy, uz + 9, pal.ironDark, 'iron');
    }
  }

  // East exterior seawall (right face, plane = 251 so outward d <= 4 stays within x <= 255)
  const eastWall = wallFrame(g, 'right', 251);
  for (const uz of [22, 72, 122, 170]) {
    steppedPier(eastWall, {
      center: uz,
      base: 8,
      spring: 53,
      half: 2,
      stone: pal.basaltMid,
      trim: pal.ashlarTrim,
    });
  }

  // Seaward South quay facade (rear face, plane = 4 so outward d <= 4 stays within z >= 0)
  const southWall = wallFrame(g, 'rear', 4);
  for (const ux of [18, 56, 98, 244]) {
    steppedPier(southWall, {
      center: ux,
      base: 8,
      spring: 53,
      half: 2,
      stone: pal.basaltMid,
      trim: pal.ashlarTrim,
    });
  }
  // Seaward timber fender pilings along South quay edge
  for (const fx of [32, 44, 72, 84]) {
    g.box(fx - 2, 0, 0, fx + 2, QUAY_Y + 2, 3, pal.timberDark, 'timber');
    g.box(fx - 2, QUAY_Y - 8, 0, fx + 2, QUAY_Y - 7, 3, pal.ironDark, 'iron');
  }

  // North Drydock Headwall flood-culvert & pump-drain arches (facing -Z into basin, plane = 171)
  const headWall = wallFrame(g, 'rear', 171);
  for (const cx of [146, 202]) {
    // Recess culvert tunnel 6 voxels into headwall (keeping 12-voxel solid back wall -> closedShell!)
    g.clearBox(cx - 8, 20, 166, cx + 8, 36, 178);
    archRing(headWall, {
      center: cx,
      spring: 30,
      radius: 8,
      thickness: 3,
      depth: 4,
      stone: pal.ashlarWall,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrim,
    });
    // Iron sluice bars over culvert mouth
    for (let gx = cx - 6; gx <= cx + 6; gx += 3) {
      g.box(gx, 20, 173, gx, 36, 173, pal.ironDark, 'iron');
    }
    g.box(cx - 7, 26, 173, cx + 7, 27, 173, pal.ironMid, 'iron');
  }

  // West Drydock Inner Wall pump-drain arch (facing +X into basin, plane = 112)
  const dockWestWall = wallFrame(g, 'right', 112);
  g.clearBox(106, 20, 134, 118, 34, 150);
  archRing(dockWestWall, {
    center: 142,
    spring: 28,
    radius: 7,
    thickness: 3,
    depth: 4,
    stone: pal.ashlarWall,
    joint: pal.ashlarJoint,
    key: pal.ashlarTrim,
  });
  for (let gz = 137; gz <= 147; gz += 3) {
    g.box(111, 20, gz, 111, 33, gz, pal.ironDark, 'iron');
  }

  // 8. Stone Crane Pedestal on SW Quay Deck (centered at x = 64, z = 54, y = 56..95 -> 6.0m)
  const px = CRANE_PIVOT_VOX.x;
  const pz = CRANE_PIVOT_VOX.z;
  // Lower octagonal/chamfered basalt plinth (y = 56..67)
  g.box(px - 22, 56, pz - 22, px + 22, 67, pz + 22, pal.basaltDark, 'stone');
  g.clearBox(px - 22, 56, pz - 22, px - 18, 67, pz - 18);
  g.clearBox(px + 18, 56, pz - 22, px + 22, 67, pz - 18);
  g.clearBox(px - 22, 56, pz + 18, px - 18, 67, pz + 22);
  g.clearBox(px + 18, 56, pz + 18, px + 22, 67, pz + 22);
  // Ashlar plinth cap molding
  g.box(px - 20, 68, pz - 20, px + 20, 70, pz + 20, pal.ashlarTrim, 'ashlar');
  // Main stone pedestal drum (y = 71..91)
  g.box(px - 16, 71, pz - 16, px + 16, 91, pz + 16, pal.ashlarWall, 'ashlar');
  // Timber gantry knee-braces bolting pedestal to quay deck on 4 cardinal faces
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    strand(
      g,
      [[px + dx * 24, 57, pz + dz * 24], [px + dx * 15, 84, pz + dz * 15]],
      pal.timberDark,
      1,
      'timber',
    );
    g.box(
      px + dx * 24 - 2,
      56,
      pz + dz * 24 - 2,
      px + dx * 24 + 2,
      58,
      pz + dz * 24 + 2,
      pal.ironDark,
      'iron',
    );
  }
  // Iron slewing bearing race & brass gear ring at y = 92..95 (crown at 6.0m)
  g.box(px - 18, 92, pz - 18, px + 18, 93, pz + 18, pal.ironDark, 'iron');
  g.box(px - 15, 94, pz - 15, px + 15, 95, pz + 15, pal.brassWarm, 'brass');
  g.box(px - 12, 94, pz - 12, px + 12, 95, pz + 12, pal.ironMid, 'iron');

  // 9. Stone-and-Timber Crane Winch House on NW Quay Deck (x = 12..94, z = 104..180, y = 56..104)
  const wx0 = 12;
  const wx1 = 94;
  const wz0 = 104;
  const wz1 = 180;
  const wPlate = 104;
  // Ground-story stone masonry shell (y = 56..74)
  g.box(wx0, 56, wz0, wx1, 74, wz1, pal.ashlarWall, 'ashlar');
  g.clearBox(wx0 + 5, 57, wz0 + 5, wx1 - 5, 74, wz1 - 5);
  // Upper timber-framed story with ashlar infill (y = 75..104)
  g.box(wx0, 75, wz0, wx1, wPlate, wz1, pal.ashlarTrim, 'ashlar');
  g.clearBox(wx0 + 4, 75, wz0 + 4, wx1 - 4, wPlate, wz1 - 4);

  // Heavy exterior timber framing posts, sills, lintels & diagonal braces
  for (const tx of [wx0, wx0 + 27, wx0 + 54, wx1 - 2]) {
    g.box(tx, 74, wz0 - 1, tx + 2, wPlate, wz0 + 1, pal.timberDark, 'timber');
    g.box(tx, 74, wz1 - 1, tx + 2, wPlate, wz1 + 1, pal.timberDark, 'timber');
  }
  for (const tz of [wz0, wz0 + 25, wz0 + 50, wz1 - 2]) {
    g.box(wx0 - 1, 74, tz, wx0 + 1, wPlate, tz + 2, pal.timberDark, 'timber');
    g.box(wx1 - 1, 74, tz, wx1 + 1, wPlate, tz + 2, pal.timberDark, 'timber');
  }
  for (const ty of [74, 89, wPlate - 1]) {
    g.box(wx0 - 1, ty, wz0 - 1, wx1 + 1, ty + 1, wz0 + 1, pal.timberMid, 'timber');
    g.box(wx0 - 1, ty, wz1 - 1, wx1 + 1, ty + 1, wz1 + 1, pal.timberMid, 'timber');
    g.box(wx0 - 1, ty, wz0 - 1, wx0 + 1, ty + 1, wz1 + 1, pal.timberMid, 'timber');
    g.box(wx1 - 1, ty, wz0 - 1, wx1 + 1, ty + 1, wz1 + 1, pal.timberMid, 'timber');
  }
  // Timber diagonal X-braces on East facade facing drydock
  strand(g, [[wx1, 75, wz0 + 2], [wx1, 89, wz0 + 24]], pal.timberDark, 0, 'timber');
  strand(g, [[wx1, 89, wz0 + 2], [wx1, 75, wz0 + 24]], pal.timberDark, 0, 'timber');
  strand(g, [[wx1, 75, wz0 + 52], [wx1, 89, wz1 - 2]], pal.timberDark, 0, 'timber');
  strand(g, [[wx1, 89, wz0 + 52], [wx1, 75, wz1 - 2]], pal.timberDark, 0, 'timber');

  // Winch house south doorway facing crane pedestal (z = wz0)
  g.clearBox(44, 57, wz0 - 2, 62, 82, wz0 + 6);
  g.box(42, 56, wz0 - 1, 44, 83, wz0 + 2, pal.timberDark, 'timber');
  g.box(62, 56, wz0 - 1, 64, 83, wz0 + 2, pal.timberDark, 'timber');
  g.box(41, 83, wz0 - 2, 65, 85, wz0 + 2, pal.timberMid, 'timber');
  // Recessed interior wooden winch drum visible inside doorway
  g.box(38, 62, wz0 + 22, 68, 72, wz0 + 32, pal.timberLight, 'timber');
  g.box(36, 66, wz0 + 26, 70, 68, wz0 + 28, pal.ironDark, 'iron');

  // Recessed warm lantern window on East facade facing the drydock
  g.clearBox(wx1 - 5, 80, wz0 + 29, wx1 + 2, 95, wz0 + 47);
  g.box(wx1 - 3, 81, wz0 + 30, wx1 - 3, 94, wz0 + 46, pal.lanternGlow, 'emissive_rune');
  g.box(wx1 - 1, 80, wz0 + 29, wx1 + 1, 95, wz0 + 30, pal.timberDark, 'timber');
  g.box(wx1 - 1, 80, wz0 + 46, wx1 + 1, 95, wz0 + 47, pal.timberDark, 'timber');
  g.box(wx1 - 1, 87, wz0 + 30, wx1 + 1, 88, wz0 + 46, pal.timberDark, 'timber');
  g.box(wx1 - 1, 81, wz0 + 38, wx1 + 1, 94, wz0 + 39, pal.timberDark, 'timber');
  g.box(wx1 - 1, 79, wz0 + 28, wx1 + 2, 80, wz0 + 48, pal.ashlarTrim, 'ashlar');

  // 32-degree Pitched Tile Roof using lockRoof (half-span Z = 38, tan(32 deg) * 38 = 24)
  const roofProxy = {
    box(x0, y0, z0, x1, y1, z1, color) {
      g.box(x0, y0, z0, x1, y1, z1, color, color === pal.roofSlate ? 'tile' : 'ashlar');
    },
    get roofSeams() {
      return g.roofSeams;
    },
    set roofSeams(v) {
      g.roofSeams = v;
    },
  };
  lockRoof(roofProxy, {
    x0: wx0,
    x1: wx1,
    z0: wz0,
    z1: wz1,
    plate: wPlate,
    rise: 24,
    hip: false,
    kick: 2,
    sag: 0,
    cover: pal.roofSlate,
    wall: pal.ashlarWall,
    over: 6,
  });
  // Timber ridge beam and iron ridge finials
  const ridgeZ = Math.round((wz0 + wz1) * 0.5);
  const ridgeY = wPlate + 2 + 24 + 2;
  g.box(wx0 - 6, ridgeY, ridgeZ - 1, wx1 + 6, ridgeY + 2, ridgeZ + 1, pal.timberDark, 'timber');
  for (const fx of [wx0 - 4, wx1 + 4]) {
    g.box(fx, ridgeY + 3, ridgeZ, fx, ridgeY + 8, ridgeZ, pal.ironDark, 'iron');
    g.box(fx - 1, ridgeY + 6, ridgeZ - 1, fx + 1, ridgeY + 7, ridgeZ + 1, pal.brassWarm, 'brass');
  }

  // 10. Quay Deck Harbor Props: Mooring Bollards, Coiled Rope, Stacked Timbers, Signal Lantern
  addMooringBollard(g, 102, QUAY_Y + 1, 24, pal);
  addMooringBollard(g, 102, QUAY_Y + 1, 86, pal);
  addMooringBollard(g, 245, QUAY_Y + 1, 24, pal);
  addMooringBollard(g, 245, QUAY_Y + 1, 96, pal);
  addMooringBollard(g, 245, QUAY_Y + 1, 168, pal);

  addCoiledRope(g, 24, QUAY_Y + 1, 88, pal);
  addCoiledRope(g, 102, QUAY_Y + 1, 56, pal);

  // Stacked spare shipwright timbers beside the winch house
  for (let row = 0; row < 3; row += 1) {
    g.box(12, QUAY_Y + 1 + row * 3, 46 + row, 32, QUAY_Y + 3 + row * 3, 56 - row, pal.timberMid, 'timber');
  }

  // Brass harbor signal lantern on seaward SW quay corner
  addSignalLanternPost(g, 20, QUAY_Y + 1, 22, pal);

  return g;
}

function buildCraneJibGrid(pal) {
  // Local grid: 176 (11.0m X) x 128 (8.0m Y) x 64 (4.0m Z) at VS = 0.0625
  // Kingpost rotational axis sits at voxel (kpX = 48, kpY = 0, kpZ = 32):
  //   - Counterweight tail: x = 6..48 (-2.625m behind pivot -> world X = -6.625m)
  //   - Forward boom reach: x = 48..168 (+7.50m over drydock -> world X = +3.50m)
  //   - Height: y = 0..127 (0.0m..8.0m above pivot Y = 6.0m -> world Y = 14.000m)
  const JIB_W = 176;
  const JIB_H = 128;
  const JIB_D = 64;
  const kpX = 48;
  const kpZ = 32;

  const jg = new VoxelCraftGrid(JIB_W, JIB_H, JIB_D, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });

  // 1. Slewing base turntable frame & iron collar (y = 0..9)
  jg.box(kpX - 14, 0, kpZ - 14, kpX + 14, 3, kpZ + 14, pal.ironDark, 'iron');
  jg.box(kpX - 11, 4, kpZ - 11, kpX + 11, 8, kpZ + 11, pal.timberDark, 'timber');
  jg.box(kpX - 12, 6, kpZ - 12, kpX + 12, 7, kpZ + 12, pal.brassWarm, 'brass');

  // 2. Central timber kingpost mast (y = 0..108) with iron banding & brass crown
  jg.box(kpX - 4, 0, kpZ - 4, kpX + 4, 108, kpZ + 4, pal.timberDark, 'timber');
  for (let by = 18; by <= 96; by += 18) {
    jg.box(kpX - 5, by, kpZ - 5, kpX + 5, by + 2, kpZ + 5, pal.ironDark, 'iron');
  }
  jg.box(kpX - 5, 107, kpZ - 5, kpX + 5, 110, kpZ + 5, pal.ironMid, 'iron');
  jg.box(kpX - 3, 111, kpZ - 3, kpX + 3, 114, kpZ + 3, pal.brassWarm, 'brass');

  // 3. Twin Side-Mounted Timber Treadwheel / Winch Drive Drums (z = 14..24 and z = 40..50)
  const drumY = 26;
  const drumR = 13;
  // Iron drive axle running through kingpost
  jg.box(kpX - 2, drumY - 1, 13, kpX + 2, drumY + 1, 51, pal.ironDark, 'iron');
  for (const [z0, z1] of [[15, 23], [41, 49]]) {
    for (let dx = -drumR; dx <= drumR; dx += 1) {
      for (let dy = -drumR; dy <= drumR; dy += 1) {
        const dist = Math.hypot(dx, dy);
        if (dist >= drumR - 2.2 && dist <= drumR + 0.4) {
          jg.box(kpX + dx, drumY + dy, z0, kpX + dx, drumY + dy, z1, pal.timberMid, 'timber');
        }
      }
    }
    // Iron rim bands + 4 radial timber spokes
    const zMid = Math.round((z0 + z1) * 0.5);
    jg.box(kpX - drumR, drumY - 1, zMid - 1, kpX + drumR, drumY + 1, zMid + 1, pal.timberDark, 'timber');
    jg.box(kpX - 1, drumY - drumR, zMid - 1, kpX + 1, drumY + drumR, zMid + 1, pal.timberDark, 'timber');
    jg.box(kpX - 3, drumY - 3, z0 - 1, kpX + 3, drumY + 3, z1 + 1, pal.brassWarm, 'brass');
  }

  // 4. Counterweight Cantilever Tail & Stone-Ballast Box (x = 6..48, y = 12..36)
  for (const sz of [-6, 6]) {
    jg.box(8, 12, kpZ + sz - 1, kpX + 4, 16, kpZ + sz + 1, pal.timberDark, 'timber');
    strand(jg, [[kpX, 86, kpZ + sz], [12, 34, kpZ + sz]], pal.ironDark, 1, 'iron');
    strand(jg, [[kpX - 2, 4, kpZ + sz], [18, 14, kpZ + sz]], pal.timberMid, 1, 'timber');
  }
  // Timber-cribbed counterweight box filled with dressed basalt ballast blocks
  jg.box(6, 12, kpZ - 10, 28, 36, kpZ + 10, pal.timberDark, 'timber');
  jg.box(8, 15, kpZ - 8, 26, 34, kpZ + 8, pal.basaltDark, 'stone');
  for (const cy of [16, 25, 34]) {
    jg.box(5, cy, kpZ - 11, 29, cy + 1, kpZ + 11, pal.ironDark, 'iron');
  }

  // 5. Inclined Twin Timber Boom Trusses (reaching from kingpost to x = 166, y = 127 -> 14.0m)
  const boomZ = [kpZ - 6, kpZ + 6];
  for (const bz of boomZ) {
    // Primary lower jib spar
    strand(jg, [[kpX + 2, 16, bz], [164, 121, bz]], pal.timberMid, 2, 'timber');
    // Secondary parallel chord beneath for heavy truss depth
    strand(jg, [[kpX + 4, 6, bz], [150, 108, bz]], pal.timberDark, 1, 'timber');
    // Upper tension stay from kingpost crown to jib head
    strand(jg, [[kpX + 2, 106, bz], [164, 125, bz]], pal.ironDark, 1, 'iron');
    // Mid-boom compression strut from kingpost to jib midpoint
    strand(jg, [[kpX + 2, 58, bz], [108, 70, bz]], pal.timberDark, 1, 'timber');
  }

  // Cross-ties and lattice bracing connecting twin boom trusses
  for (let i = 0; i <= 7; i += 1) {
    const t = i / 7;
    const tx = Math.round(kpX + 12 + (158 - (kpX + 12)) * t);
    const ty = Math.round(24 + (120 - 24) * t);
    jg.box(tx - 1, ty - 1, boomZ[0] - 1, tx + 1, ty + 1, boomZ[1] + 1, pal.timberLight, 'timber');
    jg.box(tx - 1, ty - 2, boomZ[0] - 2, tx + 1, ty + 2, boomZ[0] - 2, pal.ironDark, 'iron');
    jg.box(tx - 1, ty - 2, boomZ[1] + 2, tx + 1, ty + 2, boomZ[1] + 2, pal.ironDark, 'iron');
  }

  // 6. Jib Head Cap, Iron Pulley Sheaves & Hanging Chain Hook (peaking at y = 127)
  jg.box(158, 118, kpZ - 8, 168, 127, kpZ + 8, pal.ironDark, 'iron');
  jg.box(160, 120, kpZ - 9, 166, 125, kpZ + 9, pal.brassWarm, 'brass');
  // Main hoist pulley sheave under jib head
  jg.box(161, 111, kpZ - 3, 167, 119, kpZ + 3, pal.ironMid, 'iron');
  jg.box(163, 114, kpZ - 4, 165, 116, kpZ + 4, pal.brassWarm, 'brass');

  // Hoist cable running from winch drum up along boom to jib head sheave
  strand(jg, [[kpX + 4, drumY + 12, kpZ], [163, 122, kpZ]], pal.ironDark, 0, 'iron');

  // Hanging vertical iron chain & forged double-prong cargo hook (y = 40..112)
  for (let cy = 54; cy <= 112; cy += 1) {
    const linkW = cy % 4 < 2 ? 1 : 0;
    jg.box(164 - linkW, cy, kpZ - (1 - linkW), 164 + linkW, cy, kpZ + (1 - linkW), pal.ironDark, 'iron');
  }
  // Weighted pulley hook block (y = 47..54)
  jg.box(161, 47, kpZ - 3, 167, 54, kpZ + 3, pal.ironMid, 'iron');
  jg.box(162, 49, kpZ - 4, 166, 52, kpZ + 4, pal.brassWarm, 'brass');
  // Forged double-prong cargo hook (y = 38..46)
  jg.box(163, 41, kpZ - 1, 165, 46, kpZ + 1, pal.ironDark, 'iron');
  jg.box(158, 38, kpZ - 1, 170, 41, kpZ + 1, pal.ironDark, 'iron');
  jg.box(157, 40, kpZ - 1, 159, 44, kpZ + 1, pal.ironMid, 'iron');
  jg.box(169, 40, kpZ - 1, 171, 44, kpZ + 1, pal.ironMid, 'iron');

  return { grid: jg, pivotVox: { x: kpX, y: 0, z: kpZ } };
}

function measureOccupiedVoxelBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.isSolid(x, y, z)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, minY, minZ, maxX, maxY, maxZ };
}

function buildCraneJibNode(name, jg, pivotVox, pivotWorld, lodLevel) {
  const occ = measureOccupiedVoxelBounds(jg);
  const subHandle = buildCraftAssetHandle(name, jg, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
    heightGroundShade: 0.06,
  });

  // Shift meshed vertices so voxel (pivotVox.x + 0.5, pivotVox.y, pivotVox.z + 0.5)
  // sits exactly at local (0, 0, 0) for true kingpost yaw slewing.
  const shiftX = ((occ.minX + occ.maxX + 1) * 0.5 - (pivotVox.x + 0.5)) * VS;
  const shiftY = (occ.minY - pivotVox.y) * VS;
  const shiftZ = ((occ.minZ + occ.maxZ + 1) * 0.5 - (pivotVox.z + 0.5)) * VS;

  const rawBufs = subHandle.object3D?.buffers ?? [];
  const bufs = rawBufs.map((b) => {
    const pos = b?.positions;
    if (pos) {
      for (let i = 0; i < pos.length; i += 3) {
        pos[i] += shiftX;
        pos[i + 1] += shiftY;
        pos[i + 2] += shiftZ;
      }
    }
    b.name = b.materialKey || name;
    return b;
  });

  const localBounds = {
    min: {
      x: +(subHandle.bounds.min.x + shiftX).toFixed(4),
      y: +(subHandle.bounds.min.y + shiftY).toFixed(4),
      z: +(subHandle.bounds.min.z + shiftZ).toFixed(4),
    },
    max: {
      x: +(subHandle.bounds.max.x + shiftX).toFixed(4),
      y: +(subHandle.bounds.max.y + shiftY).toFixed(4),
      z: +(subHandle.bounds.max.z + shiftZ).toFixed(4),
    },
  };

  return {
    node: {
      isObject3D: true,
      isGroup: true,
      type: 'Group',
      name,
      position: Object.freeze({ ...pivotWorld }),
      pivot: Object.freeze([pivotWorld.x, pivotWorld.y, pivotWorld.z]),
      rotation: Object.freeze([0, 0, 0]),
      buffers: bufs,
      bounds: localBounds,
      children: subHandle.object3D?.children ?? [],
      stats: subHandle.stats,
      userData: {
        kineticNode: name,
        driveMode: 'winch_actuator',
        rangeRad: 4.7124,
      },
    },
    localBounds,
    stats: subHandle.stats,
  };
}

function mergeBounds(baseBounds, childLocalBounds, childPos) {
  return {
    min: {
      x: +Math.min(baseBounds.min.x, childPos.x + childLocalBounds.min.x).toFixed(4),
      y: +Math.min(baseBounds.min.y, childPos.y + childLocalBounds.min.y).toFixed(4),
      z: +Math.min(baseBounds.min.z, childPos.z + childLocalBounds.min.z).toFixed(4),
    },
    max: {
      x: +Math.max(baseBounds.max.x, childPos.x + childLocalBounds.max.x).toFixed(4),
      y: +Math.max(baseBounds.max.y, childPos.y + childLocalBounds.max.y).toFixed(4),
      z: +Math.max(baseBounds.max.z, childPos.z + childLocalBounds.max.z).toFixed(4),
    },
  };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const pal = createPalette();
  const baseGrid = buildBaseGrid(pal);
  const { grid: jibGrid, pivotVox } = buildCraneJibGrid(pal);

  const handle = finish(id, baseGrid, { ...ctx, lodLevel }, {
    kitId,
    entryId,
    voxelSizeMeters: VS,
    dryHydraulic: true,
    hasKineticParts: true,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    moduleMeta,
    metadata: moduleMeta,
    spec,
    glassPanes: Object.freeze([]),
    clothParts: Object.freeze([]),
  });

  handle.interactionSockets = interactionSockets;
  handle.megacitySpec = megacitySpec;
  handle.atomicSpec = atomicSpec;
  handle.metadata = moduleMeta;
  handle.moduleMeta = moduleMeta;

  const baseBounds = handle.bounds;
  const baseStats = handle.stats;
  ctx.inspectGrid?.(jibGrid, 'kp_harbor_crane_jib');
  const craneBuilt = buildCraneJibNode(
    'kp_harbor_crane_jib',
    jibGrid,
    pivotVox,
    CRANE_PIVOT_WORLD,
    lodLevel,
  );

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    craneBuilt.node,
  ];

  const mergedBounds = mergeBounds(baseBounds, craneBuilt.localBounds, CRANE_PIVOT_WORLD);
  const totalRawFaces = (baseStats?.rawExposedFaceCount ?? 0) + (craneBuilt.stats?.rawExposedFaceCount ?? 0);
  const totalQuads = (baseStats?.quadCount ?? 0) + (craneBuilt.stats?.quadCount ?? 0);
  const combinedStats = Object.freeze({
    vertexCount: (baseStats?.vertexCount ?? 0) + (craneBuilt.stats?.vertexCount ?? 0),
    triangleCount: (baseStats?.triangleCount ?? 0) + (craneBuilt.stats?.triangleCount ?? 0),
    quadCount: totalQuads,
    rawExposedFaceCount: totalRawFaces,
    drawCalls: (baseStats?.drawCalls ?? 0) + (craneBuilt.stats?.drawCalls ?? 0),
    solidVoxels: (baseStats?.solidVoxels ?? 0) + (craneBuilt.stats?.solidVoxels ?? 0),
    partCount: 2,
    hasBakedAO: true,
    greedyCompressionRatio: totalRawFaces > 0 ? +(totalQuads / totalRawFaces).toFixed(4) : 1,
    voxelSizeMeters: VS,
  });
  handle.bounds = mergedBounds;
  handle.object3D.bounds = mergedBounds;
  handle.stats = combinedStats;
  handle.object3D.stats = combinedStats;
  if (handle.object3D.userData) handle.object3D.userData.stats = combinedStats;
  handle.parts = Object.freeze([
    Object.freeze({
      name: 'drydock_quay_base',
      localOffset: Object.freeze({ x: 0, y: 0, z: 0 }),
      bounds: baseBounds,
      stats: baseStats,
    }),
    Object.freeze({
      name: 'kp_harbor_crane_jib',
      localOffset: CRANE_PIVOT_WORLD,
      bounds: craneBuilt.localBounds,
      stats: craneBuilt.stats,
      kinetic: true,
    }),
  ]);

  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const child of (node.children ?? [])) {
          const hit = walk(child);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,14,12],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":4.8,"floorY":0,"ceiling":11.9}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
