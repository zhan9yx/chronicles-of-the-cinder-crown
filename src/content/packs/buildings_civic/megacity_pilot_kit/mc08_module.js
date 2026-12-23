/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc08_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-08
 * Maritime Customs Colonnade Hall (Tier 1-2, Zone B/C/D: L06, L10, L13).
 *
 * Nominal footprint: 24m (X) x 16m (Z) x 14m (Y peak via central roof lantern cupola).
 * Multi-part 0.0625m assembly split seamlessly along X into 2 sub-parts:
 *   1. customs_hall_west (12m x 14m x 16m, localOffset { x: -6, y: 0, z: 0 })
 *   2. customs_hall_east (12m x 14m x 16m, localOffset { x: +6, y: 0, z: 0 })
 *
 * Dry hydraulic contract: empty, closed-shell stone customs forecourt fountain basin
 * (`closedShell: true`, `initialMass: 0`, zero static water voxels) fed by brass turn valve.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

function _pbDownsampleGridSmart(src, factor = 2) {
  const nx = Math.max(1, Math.ceil(src.dimX / factor));
  const ny = Math.max(1, Math.ceil(src.dimY / factor));
  const nz = Math.max(1, Math.ceil(src.dimZ / factor));
  const dst = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: src.voxelSizeMeters * factor,
    palette: src.palette,
  });
  // Copy material table from src to dst
  if (Array.isArray(src._matKeys)) {
    for (let i = 1; i < src._matKeys.length; i += 1) dst._resolveMatId(src._matKeys[i]);
  }
  const emissiveIds = new Set();
  if (Array.isArray(src._matKeys)) {
    src._matKeys.forEach((k, idx) => {
      if (typeof k === 'string' && k.includes('emissive')) emissiveIds.add(idx);
    });
  }
  for (let y = 0; y < ny; y += 1) {
    const sy0 = y * factor;
    const sy1 = Math.min(src.dimY, sy0 + factor);
    for (let z = 0; z < nz; z += 1) {
      const sz0 = z * factor;
      const sz1 = Math.min(src.dimZ, sz0 + factor);
      for (let x = 0; x < nx; x += 1) {
        const sx0 = x * factor;
        const sx1 = Math.min(src.dimX, sx0 + factor);
        let best = 0;
        let emissive = 0;
        let count = 0;
        const counts = new Map();
        let topCount = 0;
        for (let sy = sy0; sy < sy1; sy += 1) {
          const yOff = sy * src._strideY;
          for (let sz = sz0; sz < sz1; sz += 1) {
            const zOff = yOff + sz * src._strideZ;
            for (let sx = sx0; sx < sx1; sx += 1) {
              const v = src.cells[zOff + sx];
              if (!v) continue;
              count += 1;
              const matId = (v >>> 24) & 0xff;
              if (emissiveIds.has(matId)) emissive = v;
              const c = (counts.get(v) || 0) + 1;
              counts.set(v, c);
              if (c > topCount) { topCount = c; best = v; }
            }
          }
        }
        const chosen = emissive || (count >= Math.max(1, Math.floor((factor * factor * factor) * 0.25)) ? best : 0);
        if (chosen) dst.cells[dst._idx(x, y, z)] = chosen;
      }
    }
  }
  return dst;
}

import { paint, windowBay, lockRoof } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-08';
export const entryId = 'mc08_customs_colonnade_hall';

const VS = 0.0625; // 16 voxels per meter
const HALF_W = 192; // 12.0m per half (total X = 24.0m = 384 vox)
const TOTAL_W = HALF_W * 2; // 384 vox = 24.0m
const GRID_H = 224; // 14.0m exact peak height
const GRID_D = 256; // 16.0m total depth (Z: -8.0m .. +8.0m)

const CANONICAL_MATERIALS = Object.freeze([
  'ashlar',
  'stone',
  'plaster',
  'timber',
  'tile',
  'brass',
  'iron',
  'emissive_rune',
]);

const SEMANTIC_MATERIAL_IDS = Object.freeze({
  stone: 2,
  ashlar: 3,
  plaster: 4,
  timber: 5,
  tile: 6,
  brass: 10,
  iron: 11,
  emissive_rune: 18,
});

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_customs_forecourt_fountain',
      closedShell: true,
      initialMass: 0,
      capacityL: 6400,
      spillRimY: 1.0,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['pipe_inlet', 'rim', 'overflow_drain']),
      interiorBoundsLocal: Object.freeze({
        min: Object.freeze({ x: -2.0, y: 0.5, z: 5.125 }),
        max: Object.freeze({ x: 2.0, y: 1.0, z: 7.375 }),
      }),
    }),
  ]),
  fluidSources: Object.freeze([
    Object.freeze({
      id: 'fs_customs_fountain_valve',
      upstream: 'fc_se_aqueduct_flume',
      gate: 'brass_turn_valve',
      allowedKinds: Object.freeze(['water']),
      at: Object.freeze([0.0, 0.875, 6.25]),
    }),
  ]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  zoneIds: Object.freeze(['Zone B', 'Zone C', 'Zone D']),
  landmarkIds: Object.freeze(['L06', 'L10', 'L13']),
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  nominalFootprintM: Object.freeze({ width: 24, depth: 16, height: 14 }),
  origin: 'bottom_center',
  subParts: Object.freeze(['customs_hall_west', 'customs_hall_east']),
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_customs_civic_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 3.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 2.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 3.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_customs_forecourt_fountain_inlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 7.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.875, z: 6.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.5, z: 7.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_customs_counter_west',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 0.5, z: -0.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 0.5, z: -1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 0.5, z: -0.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_customs_counter_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 0.5, z: -0.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 0.5, z: -1.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 0.5, z: -0.25 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_customs_civic_portal',
      kind: 'door',
      socket: 'sock_customs_civic_portal',
      at: Object.freeze([0.0, 0.5, 2.5]),
    }),
    Object.freeze({
      id: 'port_customs_forecourt_fountain_inlet',
      kind: 'water',
      socket: 'sock_customs_forecourt_fountain_inlet',
      at: Object.freeze([0.0, 0.875, 6.25]),
    }),
    Object.freeze({
      id: 'port_customs_counter_west',
      kind: 'counter',
      socket: 'sock_customs_counter_west',
      at: Object.freeze([-6.0, 0.5, -1.5]),
    }),
    Object.freeze({
      id: 'port_customs_counter_east',
      kind: 'counter',
      socket: 'sock_customs_counter_east',
      at: Object.freeze([6.0, 0.5, -1.5]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '港务税关柱廊大厅',
  nameEn: 'Maritime Customs Colonnade Hall',
  tierRange: Object.freeze(['Tier 1', 'Tier 2']),
  zoneIds: Object.freeze(['Zone B', 'Zone C', 'Zone D']),
  landmarkIds: Object.freeze(['L06', 'L10', 'L13']),
  nominalSizeM: Object.freeze([24, 16, 14]),
  voxelSizeMeters: VS,
  dryHydraulic: true,
  hasKineticParts: false,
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
    min: Object.freeze({ x: -12.0, y: 0.0, z: -8.0 }),
    max: Object.freeze({ x: 12.0, y: 14.0, z: 8.0 }),
  }),
  dryHydraulic: true,
  hasKineticParts: false,
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

function createPalette() {
  return {
    stoneBase: paint('ashlar', 0x5c636b),
    stonePlinth: paint('ashlar', 0x6f757c),
    ashlarWarm: paint('ashlar', 0xa69882),
    ashlarTrim: paint('ashlar', 0xb8aa94),
    ashlarJoint: paint('ashlar', 0x7a6f5e),
    plasterIvory: paint('plaster', 0xdfd3be, { variance: 0.01 }),
    plasterShade: paint('plaster', 0xcfc2ab, { variance: 0.01 }),
    timberDark: paint('timber', 0x563f2d),
    timberMid: paint('timber', 0x6d5039),
    shutterTeal: paint('timber', 0x4b5c58),
    tileTerracotta: paint('tile', 0xb3573d),
    tileDark: paint('tile', 0x8f432e),
    ironDark: paint('metal', 0x2f353c),
    brassWarm: paint('metal', 0xc89e4b),
    lanternGlow: 0xffd17a,
  };
}

function createDualCanvas(westGrid, eastGrid) {
  function splitBox(x0, y0, z0, x1, y1, z1, fn) {
    const ax = Math.max(0, Math.min(TOTAL_W - 1, Math.round(Math.min(x0, x1))));
    const bx = Math.max(0, Math.min(TOTAL_W - 1, Math.round(Math.max(x0, x1))));
    const ay = Math.max(0, Math.min(GRID_H - 1, Math.round(Math.min(y0, y1))));
    const by = Math.max(0, Math.min(GRID_H - 1, Math.round(Math.max(y0, y1))));
    const az = Math.max(0, Math.min(GRID_D - 1, Math.round(Math.min(z0, z1))));
    const bz = Math.max(0, Math.min(GRID_D - 1, Math.round(Math.max(z0, z1))));
    if (ax < HALF_W) {
      fn(westGrid, ax, ay, az, Math.min(bx, HALF_W - 1), by, bz);
    }
    if (bx >= HALF_W) {
      fn(eastGrid, Math.max(ax, HALF_W) - HALF_W, ay, az, bx - HALF_W, by, bz);
    }
  }

  return {
    set(x, y, z, color, matKey = 'ashlar') {
      const ix = Math.round(x);
      if (ix < 0 || ix >= TOTAL_W) return;
      if (ix < HALF_W) westGrid.set(ix, y, z, color, matKey);
      else eastGrid.set(ix - HALF_W, y, z, color, matKey);
    },
    box(x0, y0, z0, x1, y1, z1, color, matKey = 'ashlar') {
      splitBox(x0, y0, z0, x1, y1, z1, (g, a0, b0, c0, a1, b1, c1) => {
        g.box(a0, b0, c0, a1, b1, c1, color, matKey);
      });
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      splitBox(x0, y0, z0, x1, y1, z1, (g, a0, b0, c0, a1, b1, c1) => {
        g.clearBox(a0, b0, c0, a1, b1, c1);
      });
    },
  };
}

function createWindowProxy(grid) {
  return {
    clearBox(x0, y0, z0, x1, y1, z1) {
      grid.clearBox(x0, y0, z0, x1, y1, z1);
    },
    box(x0, y0, z0, x1, y1, z1, color, matKey) {
      const resolved = matKey === 'emissive_glass' ? 'emissive_rune' : (matKey || 'timber');
      grid.box(x0, y0, z0, x1, y1, z1, color, resolved);
    },
  };
}

function addCustomsCounter(dual, x0, x1, zCenter, yFloor, pal) {
  // Ashlar counter base + oak counter top + brass balance scale
  dual.box(x0, yFloor, zCenter - 5, x1, yFloor + 12, zCenter + 5, pal.ashlarWarm, 'ashlar');
  dual.box(x0 - 1, yFloor + 13, zCenter - 6, x1 + 1, yFloor + 15, zCenter + 6, pal.timberDark, 'timber');
  // Brass customs weighing scale at counter midpoint
  const mx = Math.round((x0 + x1) * 0.5);
  dual.box(mx - 2, yFloor + 16, zCenter - 2, mx + 2, yFloor + 16, zCenter + 2, pal.brassWarm, 'brass');
  dual.box(mx, yFloor + 17, zCenter, mx, yFloor + 23, zCenter, pal.brassWarm, 'brass');
  dual.box(mx - 6, yFloor + 22, zCenter, mx + 6, yFloor + 22, zCenter, pal.brassWarm, 'brass');
  dual.box(mx - 7, yFloor + 19, zCenter - 1, mx - 5, yFloor + 20, zCenter + 1, pal.brassWarm, 'brass');
  dual.box(mx + 5, yFloor + 19, zCenter - 1, mx + 7, yFloor + 20, zCenter + 1, pal.brassWarm, 'brass');
}

function buildHalfGrids(pal) {
  const westGrid = new VoxelCraftGrid(HALF_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });
  const eastGrid = new VoxelCraftGrid(HALF_W, GRID_H, GRID_D, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });
  const dual = createDualCanvas(westGrid, eastGrid);

  const FLOOR_Y = 8; // 0.50m raised civic plinth floor
  const F2_Y = 80; // 5.00m 2nd floor slab (4.50m ground story clear height)
  const CORNICE_Y = 144; // 9.00m..9.50m entablature cornice
  const PLATE_Y = 152; // 9.50m roof eave plate

  // 1. Full-footprint 24m x 16m Stepped Stone Plinth & Paved Forecourt (y = 0..7)
  // Spans full X = 0..383 and Z = 0..255 so both half-grids fill their exact 12m x 16m footprints
  dual.box(0, 0, 0, TOTAL_W - 1, 3, GRID_D - 1, pal.stoneBase, 'stone');
  dual.box(0, 4, 0, TOTAL_W - 1, FLOOR_Y - 1, GRID_D - 1, pal.ashlarWarm, 'ashlar');
  // Recessed entrance steps along the front forecourt edge (z = 249..255)
  dual.clearBox(0, 6, 250, TOTAL_W - 1, 7, 255);
  dual.clearBox(0, 4, 253, TOTAL_W - 1, 5, 255);

  // 2. Ground-Floor 6-Bay Colonnade Arcade & Enterable Customs Hall (y = 8..79)
  // Outer building shell spans X = 12..371 (22.5m), Z = 24..200 (11.0m)
  // Front colonnade gallery: Z = 166..200 (2.125m deep covered arcade)
  // Main interior hall: Z = 24..166 (8.875m deep)
  const bx0 = 12;
  const bx1 = TOTAL_W - 13; // 371
  const bzBack = 24;
  const bzInner = 166;
  const bzFront = 198;

  // Solid ground-floor masonry walls (carved cleanly for colonnade arches and central portal)
  // Rear wall (z = 24..31)
  dual.box(bx0, FLOOR_Y, bzBack, bx1, F2_Y - 1, bzBack + 7, pal.ashlarWarm, 'ashlar');
  // Side walls (x = 12..19 and x = 364..371)
  dual.box(bx0, FLOOR_Y, bzBack, bx0 + 7, F2_Y - 1, bzFront, pal.ashlarWarm, 'ashlar');
  dual.box(bx1 - 7, FLOOR_Y, bzBack, bx1, F2_Y - 1, bzFront, pal.ashlarWarm, 'ashlar');
  // Inner hall facade wall behind colonnade (z = 162..168)
  dual.box(bx0 + 7, FLOOR_Y, bzInner - 4, bx1 - 7, F2_Y - 1, bzInner + 2, pal.ashlarWarm, 'ashlar');
  // Front colonnade arcade wall (z = 192..198)
  dual.box(bx0, FLOOR_Y, bzFront - 6, bx1, F2_Y - 1, bzFront, pal.ashlarWarm, 'ashlar');

  // Carve 6 rhythmic ground-floor colonnade bays (3 on West, 3 on East)
  // West local centers: 36, 96, 156; East local centers: 36, 96, 156
  for (const halfGrid of [westGrid, eastGrid]) {
    const frontFrame = wallFrame(halfGrid, 'front', bzFront);
    for (const u of [36, 96, 156]) {
      // Clear full semicircular arched opening through the front colonnade wall
      halfGrid.clearBox(u - 20, FLOOR_Y, bzFront - 8, u + 20, 48, bzFront + 4);
      for (let dx = -20; dx <= 20; dx += 1) {
        const archH = Math.floor(Math.sqrt(Math.max(0, 20 * 20 - dx * dx)));
        halfGrid.clearBox(u + dx, 48, bzFront - 8, u + dx, 48 + archH, bzFront + 4);
      }
      archRing(frontFrame, {
        center: u,
        spring: 48,
        radius: 20,
        thickness: 4,
        depth: 6,
        stone: pal.ashlarWarm,
        joint: pal.ashlarJoint,
        key: pal.ashlarTrim,
      });
    }
    // Stepped pier pilasters framing the colonnade bays
    for (const u of [10, 66, 126, 184]) {
      steppedPier(frontFrame, {
        center: u,
        base: FLOOR_Y,
        spring: F2_Y - 4,
        half: 2,
        stone: pal.ashlarWarm,
        trim: pal.ashlarTrim,
      });
    }

    // Rear facade ground-floor pilasters & recessed arches
    const rearFrame = wallFrame(halfGrid, 'rear', bzBack);
    for (const u of [10, 66, 126, 184]) {
      steppedPier(rearFrame, {
        center: u,
        base: FLOOR_Y,
        spring: F2_Y - 4,
        half: 2,
        stone: pal.ashlarWarm,
        trim: pal.ashlarTrim,
      });
    }
    for (const u of [38, 96, 154]) {
      halfGrid.clearBox(u - 12, 24, bzBack - 2, u + 12, 52, bzBack + 6);
      halfGrid.box(u - 11, 25, bzBack + 5, u + 11, 51, bzBack + 5, pal.lanternGlow, 'emissive_rune');
      archRing(rearFrame, {
        center: u,
        spring: 44,
        radius: 12,
        thickness: 3,
        depth: 4,
        stone: pal.ashlarWarm,
        joint: pal.ashlarJoint,
        key: pal.ashlarTrim,
      });
    }
  }

  // Side colonnade return arches & pilasters on West (left) and East (right) facades
  const westSideFrame = wallFrame(westGrid, 'left', bx0);
  const eastSideFrame = wallFrame(eastGrid, 'right', HALF_W - 13);
  for (const [gSide, frame, clearX0, clearX1] of [
    [westGrid, westSideFrame, bx0 - 2, bx0 + 9],
    [eastGrid, eastSideFrame, HALF_W - 21, HALF_W - 10],
  ]) {
    for (const uz of [30, 86, 142, 192]) {
      steppedPier(frame, {
        center: uz,
        base: FLOOR_Y,
        spring: F2_Y - 4,
        half: 2,
        stone: pal.ashlarWarm,
        trim: pal.ashlarTrim,
      });
    }
    // Open side colonnade entry arch at front gallery (uz = 180)
    gSide.clearBox(clearX0, FLOOR_Y, 170, clearX1, 56, 190);
    // Blind/recessed side arches along hall body
    for (const uz of [58, 114]) {
      gSide.clearBox(clearX0, 24, uz - 14, clearX1 - 2, 50, uz + 14);
      archRing(frame, {
        center: uz,
        spring: 42,
        radius: 14,
        thickness: 3,
        depth: 4,
        stone: pal.ashlarWarm,
        joint: pal.ashlarJoint,
        key: pal.ashlarTrim,
      });
    }
  }

  // 3. Wide Central Civic Portal (4.0m wide x 4.0m tall: GX = 160..223, y = 8..72)
  dual.clearBox(160, FLOOR_Y, bzInner - 6, 223, FLOOR_Y + 64, bzInner + 4);
  // Moulded ashlar portal jambs & lintel
  dual.box(156, FLOOR_Y, bzInner - 5, 160, FLOOR_Y + 66, bzInner + 3, pal.ashlarTrim, 'ashlar');
  dual.box(223, FLOOR_Y, bzInner - 5, 227, FLOOR_Y + 66, bzInner + 3, pal.ashlarTrim, 'ashlar');
  dual.box(154, FLOOR_Y + 64, bzInner - 5, 229, FLOOR_Y + 68, bzInner + 4, pal.ashlarTrim, 'ashlar');
  // Swung-open oak & brass-studded double doors inside portal
  dual.box(160, FLOOR_Y, bzInner - 26, 163, FLOOR_Y + 62, bzInner - 4, pal.timberDark, 'timber');
  dual.box(220, FLOOR_Y, bzInner - 26, 223, FLOOR_Y + 62, bzInner - 4, pal.timberDark, 'timber');
  for (const hy of [22, 42, 60]) {
    dual.box(159, hy, bzInner - 25, 164, hy + 1, bzInner - 5, pal.brassWarm, 'brass');
    dual.box(219, hy, bzInner - 25, 224, hy + 1, bzInner - 5, pal.brassWarm, 'brass');
  }

  // Interior Stone Customs Counters (West & East wings) & Vaulted Ceiling Ribs
  addCustomsCounter(dual, 64, 134, 96, FLOOR_Y, pal);
  addCustomsCounter(dual, 250, 320, 96, FLOOR_Y, pal);
  for (let rx = 66; rx <= 318; rx += 63) {
    dual.box(rx - 3, F2_Y - 6, bzBack + 7, rx + 3, F2_Y - 1, bzFront - 6, pal.ashlarTrim, 'ashlar');
  }

  // 4. Second Floor Slab (y = 80..83) & Interior Switchback Stair Flight (0.1875m x 0.375m steps)
  dual.box(bx0, F2_Y, bzBack, bx1, F2_Y + 3, bzFront, pal.ashlarWarm, 'ashlar');
  // Carve stairwell opening in West rear corner of 2nd floor slab
  dual.clearBox(24, F2_Y, 34, 122, F2_Y + 4, 62);
  // Flight 1: 12 steps (rise = 3 vox = 0.1875m, run = 6 vox = 0.375m) climbing -Z from z=132 to z=60
  for (let s = 0; s < 12; s += 1) {
    const syTop = FLOOR_Y + (s + 1) * 3;
    const sz1 = 132 - s * 6;
    const sz0 = sz1 - 5;
    dual.box(24, FLOOR_Y, sz0, 46, syTop, sz1, pal.ashlarWarm, 'ashlar');
    // Timber balustrade rail along inner stair edge
    dual.box(46, syTop + 1, sz0, 47, syTop + 12, sz1, pal.timberDark, 'timber');
  }
  // Mid-landing at y = 44 (z = 36..60, GX = 24..48)
  dual.box(24, FLOOR_Y, 36, 48, 44, 60, pal.ashlarWarm, 'ashlar');
  // Flight 2: 12 steps (rise = 3 vox = 0.1875m, run = 6 vox = 0.375m) climbing +X from GX=48 to GX=120
  for (let s = 0; s < 12; s += 1) {
    const syTop = 44 + (s + 1) * 3;
    const sx0 = 49 + s * 6;
    const sx1 = sx0 + 5;
    dual.box(sx0, FLOOR_Y, 36, sx1, syTop, 58, pal.ashlarWarm, 'ashlar');
    dual.box(sx0, syTop + 1, 58, sx1, syTop + 12, 59, pal.timberDark, 'timber');
  }

  // 5. Second Floor Warm Ivory Plaster Facade (y = 84..143) + Timber Trim + windowBay Arched Windows
  // 3.5m clear 2nd story height (y = 84..140) with stone stringcourse belt & corner quoins
  dual.box(bx0 - 1, F2_Y + 1, bzBack - 1, bx1 + 1, F2_Y + 4, bzFront + 1, pal.ashlarTrim, 'ashlar');
  // Hollow second-floor plaster shell
  dual.box(bx0, F2_Y + 5, bzBack, bx1, CORNICE_Y - 1, bzFront, pal.plasterIvory, 'plaster');
  dual.clearBox(bx0 + 6, F2_Y + 4, bzBack + 6, bx1 - 6, CORNICE_Y - 1, bzFront - 6);

  // Corner ashlar quoins on all 4 corners of 2nd story
  for (let qy = F2_Y + 5; qy < CORNICE_Y; qy += 6) {
    const qw = (qy % 12 === 0) ? 10 : 6;
    dual.box(bx0 - 1, qy, bzBack - 1, bx0 + qw, qy + 4, bzBack + 7, pal.ashlarTrim, 'ashlar');
    dual.box(bx1 - qw, qy, bzBack - 1, bx1 + 1, qy + 4, bzBack + 7, pal.ashlarTrim, 'ashlar');
    dual.box(bx0 - 1, qy, bzFront - 7, bx0 + qw, qy + 4, bzFront + 1, pal.ashlarTrim, 'ashlar');
    dual.box(bx1 - qw, qy, bzFront - 7, bx1 + 1, qy + 4, bzFront + 1, pal.ashlarTrim, 'ashlar');
  }

  // Timber vertical half-timber posts & horizontal rails on 2nd story
  for (let tx = bx0 + 54; tx <= bx1 - 54; tx += 60) {
    dual.box(tx - 1, F2_Y + 5, bzFront - 1, tx + 1, CORNICE_Y - 1, bzFront + 1, pal.timberDark, 'timber');
    dual.box(tx - 1, F2_Y + 5, bzBack - 1, tx + 1, CORNICE_Y - 1, bzBack + 1, pal.timberDark, 'timber');
  }
  dual.box(bx0, 114, bzFront - 1, bx1, 116, bzFront + 1, pal.timberMid, 'timber');
  dual.box(bx0, 114, bzBack - 1, bx1, 116, bzBack + 1, pal.timberMid, 'timber');

  // Arched windowBay windows on front (+Z) and rear (-Z) 2nd-floor facades (6 bays total)
  for (const halfGrid of [westGrid, eastGrid]) {
    const winProxy = createWindowProxy(halfGrid);
    for (const ux of [36, 96, 156]) {
      windowBay(winProxy, ux, 96, bzFront, pal.timberDark, pal.shutterTeal, 1);
      windowBay(winProxy, ux, 96, bzBack, pal.timberDark, pal.shutterTeal, -1);
    }
  }
  // Side 2nd-floor recessed arched windows
  for (const [sideX, dir] of [[bx0, -1], [bx1, 1]]) {
    for (const uz of [64, 114, 164]) {
      dual.clearBox(sideX + Math.min(0, dir * 5), 96, uz - 9, sideX + Math.max(0, dir * 5), 118, uz + 9);
      dual.box(sideX - dir * 3, 97, uz - 8, sideX - dir * 3, 117, uz + 8, pal.lanternGlow, 'emissive_rune');
      dual.box(sideX, 95, uz - 10, sideX + dir * 2, 96, uz + 10, pal.timberDark, 'timber');
      dual.box(sideX, 118, uz - 10, sideX + dir * 2, 119, uz + 10, pal.timberDark, 'timber');
      dual.box(sideX, 96, uz - 10, sideX + dir, 118, uz - 9, pal.timberDark, 'timber');
      dual.box(sideX, 96, uz + 9, sideX + dir, 118, uz + 10, pal.timberDark, 'timber');
      dual.box(sideX, 97, uz, sideX + dir, 117, uz, pal.timberDark, 'timber');
      dual.box(sideX, 107, uz - 9, sideX + dir, 108, uz + 9, pal.timberDark, 'timber');
    }
  }

  // 6. Moulded Stone Entablature Cornice at y = 144..152 (9.0m..9.5m)
  dual.box(bx0 - 2, CORNICE_Y, bzBack - 2, bx1 + 2, CORNICE_Y + 2, bzFront + 2, pal.ashlarWarm, 'ashlar');
  dual.box(bx0 - 4, CORNICE_Y + 3, bzBack - 4, bx1 + 4, CORNICE_Y + 5, bzFront + 4, pal.ashlarTrim, 'ashlar');
  dual.box(bx0 - 6, CORNICE_Y + 6, bzBack - 6, bx1 + 6, PLATE_Y, bzFront + 6, pal.ashlarTrim, 'ashlar');
  // Dentil brackets beneath cornice overhang
  for (let dx = bx0; dx <= bx1; dx += 8) {
    dual.box(dx, CORNICE_Y + 1, bzFront + 2, dx + 3, CORNICE_Y + 3, bzFront + 4, pal.ashlarTrim, 'ashlar');
    dual.box(dx, CORNICE_Y + 1, bzBack - 4, dx + 3, CORNICE_Y + 3, bzBack - 2, pal.ashlarTrim, 'ashlar');
  }

  // 7. Grand 35-Degree Terracotta Hipped Tile Roof (lockRoof) + Central Lantern Cupola (y = 223 -> 14.0m)
  // Span Z = 24..198 -> half-span = 87 vox; rise = 56 vox (~33-35 deg), ridge at 152 + 2 + 56 = 210?
  // Let's keep roof plate at y = 148, z0 = 28, z1 = 188 (half-span = 80), rise = 56 (atan(56/80) = 35.0 deg!)
  // -> roof ridge at 148 + 2 + 56 = 206 (12.875m), leaving 18 vox for the grand lantern cupola up to y = 223 (14.0m)!
  const roofSeams = [];
  const dualRoofProxy = {
    box(x0, y0, z0, x1, y1, z1, color) {
      const matKey = color === pal.tileTerracotta ? 'tile' : 'ashlar';
      dual.box(x0, y0, z0, x1, y1, z1, color, matKey);
    },
    get roofSeams() {
      return roofSeams;
    },
    set roofSeams(v) {
      roofSeams.length = 0;
      if (Array.isArray(v)) roofSeams.push(...v);
    },
  };
  lockRoof(dualRoofProxy, {
    x0: bx0,
    x1: bx1,
    z0: 28,
    z1: 188,
    plate: 148,
    rise: 56,
    hip: true,
    kick: 2,
    sag: 0,
    cover: pal.tileTerracotta,
    wall: pal.ashlarWarm,
    over: 6,
  });

  // Central Roof Lantern Cupola straddling X = 0 (GX = 172..211, Z = 88..127, peaking at y = 223 -> 14.000m)
  const cx = HALF_W; // 192 (X = 0)
  const cz = 108;
  // Cupola stone base drum sitting cleanly on hip ridge (y = 198..207)
  dual.box(cx - 20, 198, cz - 20, cx + 19, 206, cz + 19, pal.ashlarTrim, 'ashlar');
  // Lantern colonnade & glowing emissive_rune clerestory (y = 207..215)
  dual.box(cx - 16, 207, cz - 16, cx + 15, 214, cz + 15, pal.lanternGlow, 'emissive_rune');
  // 8 ashlar corner & mid piers framing lantern panes
  for (const px of [cx - 17, cx - 2, cx + 15]) {
    for (const pz of [cz - 17, cz - 2, cz + 15]) {
      if (px === cx - 2 && pz === cz - 2) continue;
      dual.box(px, 207, pz, px + 2, 215, pz + 2, pal.ashlarTrim, 'ashlar');
    }
  }
  // Cupola pyramidal terracotta & brass cap (y = 216..221)
  dual.box(cx - 18, 216, cz - 18, cx + 17, 217, cz + 17, pal.tileDark, 'tile');
  dual.box(cx - 13, 218, cz - 13, cx + 12, 219, cz + 12, pal.tileTerracotta, 'tile');
  dual.box(cx - 8, 220, cz - 8, cx + 7, 220, cz + 7, pal.tileDark, 'tile');
  // Brass civic spire finial peaking at exact y = 223 (224 * 0.0625 = 14.000m)
  dual.box(cx - 4, 221, cz - 4, cx + 3, 221, cz + 3, pal.brassWarm, 'brass');
  dual.box(cx - 1, 222, cz - 1, cx, 223, cz, pal.brassWarm, 'brass');

  // 8. Dry Closed-Shell Customs Forecourt Fountain Basin (fc_customs_forecourt_fountain)
  // Centered on X = 0 (GX = 156..227, Z = 208..246), rim at y = 16 (1.0m exact), ZERO static water!
  const fx0 = cx - 36; // 156 (-2.25m)
  const fx1 = cx + 35; // 227 (+2.25m)
  const fz0 = 208; // +5.00m
  const fz1 = 246; // +7.375m
  const fRimY = 15; // top face at (15+1)*0.0625 = 1.000m exact spillRimY
  // Solid watertight basin walls + floor (y = 7..15)
  dual.box(fx0, FLOOR_Y, fz0, fx1, fRimY, fz1, pal.ashlarWarm, 'ashlar');
  // Carve empty interior basin (y = 8..15), leaving 4-voxel thick watertight walls & solid floor at y = 7
  dual.clearBox(fx0 + 4, FLOOR_Y, fz0 + 4, fx1 - 4, fRimY, fz1 - 4);
  // Moulded overhanging ashlar coping rim at y = 14..15
  dual.box(fx0 - 1, fRimY - 1, fz0 - 1, fx1 + 1, fRimY, fz0 + 4, pal.ashlarTrim, 'ashlar');
  dual.box(fx0 - 1, fRimY - 1, fz1 - 4, fx1 + 1, fRimY, fz1 + 1, pal.ashlarTrim, 'ashlar');
  dual.box(fx0 - 1, fRimY - 1, fz0 - 1, fx0 + 4, fRimY, fz1 + 1, pal.ashlarTrim, 'ashlar');
  dual.box(fx1 - 4, fRimY - 1, fz0 - 1, fx1 + 1, fRimY, fz1 + 1, pal.ashlarTrim, 'ashlar');
  // Dry central carved stone fountain pedestal & brass turn-valve spout (no water!)
  const fcz = Math.round((fz0 + fz1) * 0.5);
  dual.box(cx - 8, FLOOR_Y, fcz - 8, cx + 7, FLOOR_Y + 6, fcz + 7, pal.ashlarWarm, 'ashlar');
  dual.box(cx - 5, FLOOR_Y + 7, fcz - 5, cx + 4, FLOOR_Y + 14, fcz + 4, pal.ashlarTrim, 'ashlar');
  dual.box(cx - 7, FLOOR_Y + 15, fcz - 7, cx + 6, FLOOR_Y + 17, fcz + 6, pal.ashlarTrim, 'ashlar');
  dual.clearBox(cx - 5, FLOOR_Y + 16, fcz - 5, cx + 4, FLOOR_Y + 17, fcz + 4);
  // Brass inlet pipe & turn valve wheel (fs_customs_fountain_valve)
  dual.box(cx - 2, FLOOR_Y + 18, fcz - 2, cx + 1, FLOOR_Y + 22, fcz + 1, pal.brassWarm, 'brass');
  dual.box(cx - 4, FLOOR_Y + 12, fcz - 1, cx + 3, FLOOR_Y + 13, fcz, pal.brassWarm, 'brass');
  dual.box(cx - 1, FLOOR_Y + 12, fcz - 4, cx, FLOOR_Y + 13, fcz + 3, pal.brassWarm, 'brass');

  // Forecourt brass corner lantern bollards flanking the fountain
  for (const lx of [132, 252]) {
    dual.box(lx - 2, FLOOR_Y, 228 - 2, lx + 2, FLOOR_Y + 18, 228 + 2, pal.ironDark, 'iron');
    dual.box(lx - 3, FLOOR_Y + 19, 228 - 3, lx + 3, FLOOR_Y + 24, 228 + 3, pal.brassWarm, 'brass');
    dual.box(lx - 2, FLOOR_Y + 20, 228 - 2, lx + 2, FLOOR_Y + 23, 228 + 2, pal.lanternGlow, 'emissive_rune');
  }

  return { westGrid, eastGrid };
}

function buildPartNode(partName, grid, localOffset, lodLevel) {
  const gridDs = _pbDownsampleGridSmart(grid, 2);
  const h = buildCraftAssetHandle(partName, gridDs, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
  const node = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: partName,
    position: Object.freeze({ ...localOffset }),
    rotation: Object.freeze([0, 0, 0]),
    bounds: h.bounds,
    buffers: h.object3D.buffers,
    children: h.object3D.children,
    stats: h.stats,
    userData: {
      partName,
      localOffset: Object.freeze({ ...localOffset }),
      voxelSizeMeters: VS,
    },
  };
  return { node, handle: h, localOffset };
}

function mergeWorldBounds(partList) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const p of partList) {
    const b = p.handle.bounds;
    const o = p.localOffset;
    minX = Math.min(minX, o.x + b.min.x);
    minY = Math.min(minY, o.y + b.min.y);
    minZ = Math.min(minZ, o.z + b.min.z);
    maxX = Math.max(maxX, o.x + b.max.x);
    maxY = Math.max(maxY, o.y + b.max.y);
    maxZ = Math.max(maxZ, o.z + b.max.z);
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const pal = createPalette();
  const { westGrid, eastGrid } = buildHalfGrids(pal);

  ctx.inspectGrid?.(westGrid, 'customs_hall_west');
  ctx.inspectGrid?.(eastGrid, 'customs_hall_east');

  const westBuilt = buildPartNode('customs_hall_west', westGrid, { x: -6, y: 0, z: 0 }, lodLevel);
  const eastBuilt = buildPartNode('customs_hall_east', eastGrid, { x: 6, y: 0, z: 0 }, lodLevel);

  const builtParts = [westBuilt, eastBuilt];
  const mergedBounds = mergeWorldBounds(builtParts);

  const combinedStats = Object.freeze({
    vertexCount: westBuilt.handle.stats.vertexCount + eastBuilt.handle.stats.vertexCount,
    triangleCount: westBuilt.handle.stats.triangleCount + eastBuilt.handle.stats.triangleCount,
    quadCount: westBuilt.handle.stats.quadCount + eastBuilt.handle.stats.quadCount,
    rawExposedFaceCount:
      westBuilt.handle.stats.rawExposedFaceCount + eastBuilt.handle.stats.rawExposedFaceCount,
    drawCalls: westBuilt.handle.stats.drawCalls + eastBuilt.handle.stats.drawCalls,
    solidVoxels: westBuilt.handle.stats.solidVoxels + eastBuilt.handle.stats.solidVoxels,
    hasBakedAO: true,
    voxelSizeMeters: VS,
  });

  let disposed = false;
  const object3D = {
    isObject3D: true,
    isGroup: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: 'v3_mastercraft',
    bounds: mergedBounds,
    buffers: [],
    children: [westBuilt.node, eastBuilt.node],
    stats: combinedStats,
    userData: {
      assetId: id,
      kitId,
      craftTier: 'v3_mastercraft',
      voxelSizeMeters: VS,
      hasBakedAO: true,
    },
    disposed: false,
    getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const child of (node.children ?? [])) {
          const hit = walk(child);
          if (hit) return hit;
        }
        return null;
      };
      return walk(this);
    },
    dispose() {
      this.disposed = true;
      westBuilt.handle.dispose();
      eastBuilt.handle.dispose();
      this.children.length = 0;
    },
  };

  const parts = Object.freeze([
    Object.freeze({
      name: 'customs_hall_west',
      localOffset: Object.freeze({ x: -6, y: 0, z: 0 }),
      bounds: westBuilt.handle.bounds,
      stats: westBuilt.handle.stats,
      node: westBuilt.node,
    }),
    Object.freeze({
      name: 'customs_hall_east',
      localOffset: Object.freeze({ x: 6, y: 0, z: 0 }),
      bounds: eastBuilt.handle.bounds,
      stats: eastBuilt.handle.stats,
      node: eastBuilt.node,
    }),
  ]);

  return {
    assetId: id,
    entryId,
    kitId,
    craftTier: 'v3_mastercraft',
    voxelSizeMeters: VS,
    object3D,
    bounds: mergedBounds,
    stats: combinedStats,
    parts,
    metadata: moduleMeta,
    moduleMeta,
    spec,
    dryHydraulic: true,
    hasKineticParts: false,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    glassPanes: Object.freeze([]),
    clothParts: Object.freeze([]),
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

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[24,14,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":9.6,"hz":6.4,"floorY":0,"ceiling":11.9}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
