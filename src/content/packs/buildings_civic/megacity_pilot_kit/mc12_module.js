/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc12_module.js
 * Pilot Port Hydro Megacity Stage-1 Module Kit: MC-12
 * Roof-Sea Corner Inn and Guildhouse (Tier 1-3, Zone B/D/E: L06, L07, L13, L16).
 *
 * Nominal footprint: 16m (X) x 16m (Z) x 16m (Y peak via corner turret spire).
 * Single 256 x 256 x 256 voxel grid at VS = 0.0625m.
 * L-shaped 3-story corner guildhouse & inn wrapping South (+Z) and West (-X) street
 * fronts around a semi-enclosed NE inner courtyard with a dry closed-shell stone
 * assay cistern / fountain basin (`closedShell: true`, `initialMass: 0`, zero static water).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

function _pbDownsampleGridSmart(src, factor = 2) {
  const nx = Math.max(1, Math.ceil(src.dimX / factor));
  const ny = Math.max(1, Math.ceil(src.dimY / factor));
  const nz = Math.max(1, Math.ceil(src.dimZ / factor));
  const dst = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: src.voxelSizeMeters * factor,
    palette: src.palette,
  });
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

import { paint, strand, windowBay, lockRoof, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const kitId = 'MC-12';
export const entryId = 'mc12_corner_inn_and_guildhouse';

const VS = 0.0625; // 16 voxels per meter
const DIM = 256; // 16.0m x 16.0m x 16.0m exact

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
      id: 'fc_guildhouse_courtyard_basin',
      closedShell: true,
      initialMass: 0,
      capacityL: 4200,
      spillRimY: 1.1,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['rim', 'pipe_inlet', 'drain_valve']),
      interiorBoundsLocal: Object.freeze({
        min: Object.freeze({ x: 2.625, y: 0.5, z: -5.375 }),
        max: Object.freeze({ x: 5.375, y: 1.1, z: -2.625 }),
      }),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  kitId,
  entryId,
  tierRange: Object.freeze(['Tier 1', 'Tier 2', 'Tier 3']),
  zoneIds: Object.freeze(['Zone B', 'Zone D', 'Zone E']),
  landmarkIds: Object.freeze(['L06', 'L07', 'L13', 'L16']),
  nominalFootprintM: Object.freeze({ width: 16, depth: 16, height: 16 }),
  origin: 'bottom_center',
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_inn_south_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.5, y: 0.5, z: 6.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.5, y: 0.5, z: 6.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.5, y: 0.5, z: 7.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_courtyard_service_gate',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -6.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -7.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -6.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_courtyard_assay_basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -2.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 4.0, y: 0.5, z: -1.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_inn_taproom_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.25, y: 0.5, z: -1.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.0, y: 0.5, z: -1.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.5, z: -1.0 }), yaw: Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_inn_south_portal',
      kind: 'door',
      socket: 'sock_inn_south_portal',
      at: Object.freeze([3.5, 0.5, 5.5]),
    }),
    Object.freeze({
      id: 'port_courtyard_service_gate',
      kind: 'door',
      socket: 'sock_courtyard_service_gate',
      at: Object.freeze([4.0, 0.5, -7.75]),
    }),
    Object.freeze({
      id: 'port_courtyard_assay_basin',
      kind: 'water',
      socket: 'sock_courtyard_assay_basin',
      at: Object.freeze([4.0, 1.1, -4.0]),
    }),
    Object.freeze({
      id: 'port_inn_taproom_counter',
      kind: 'counter',
      socket: 'sock_inn_taproom_counter',
      at: Object.freeze([-3.5, 0.5, -1.0]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: '屋海转角客栈与行会楼',
  nameEn: 'Roof-Sea Corner Inn and Guildhouse',
  tierRange: Object.freeze(['Tier 1', 'Tier 2', 'Tier 3']),
  zoneIds: Object.freeze(['Zone B', 'Zone D', 'Zone E']),
  landmarkIds: Object.freeze(['L06', 'L07', 'L13', 'L16']),
  nominalSizeM: Object.freeze([16, 16, 16]),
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
    min: Object.freeze({ x: -8.0, y: 0.0, z: -8.0 }),
    max: Object.freeze({ x: 8.0, y: 16.0, z: 8.0 }),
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
    stoneBase: paint('ashlar', 0x5c6269),
    ashlarWarm: paint('ashlar', 0xa3957f),
    ashlarTrim: paint('ashlar', 0xb6a892),
    ashlarJoint: paint('ashlar', 0x776c5b),
    plasterIvory: 0xe2d6c2,
    timberDark: paint('timber', 0x523b2a),
    timberMid: paint('timber', 0x6b4e38),
    shutterGreen: paint('timber', 0x45594c),
    tileTerracotta: paint('tile', 0xb1553b),
    tileSlate: paint('tile', 0x424d59),
    ironDark: paint('metal', 0x2b3138),
    brassWarm: paint('metal', 0xc99f4c),
    lanternGlow: 0xffd076,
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

function createWestWindowProxy(grid) {
  // Maps windowBay's +Z/-Z orientation onto the -X (West) facade
  return {
    clearBox(u0, y0, d0, u1, y1, d1) {
      grid.clearBox(d0, y0, u0, d1, y1, u1);
    },
    box(u0, y0, d0, u1, y1, d1, color, matKey) {
      const resolved = matKey === 'emissive_glass' ? 'emissive_rune' : (matKey || 'timber');
      grid.box(d0, y0, u0, d1, y1, u1, color, resolved);
    },
  };
}

function addOctagonColumn(g, cx, cz, y0, y1, r, color, matKey) {
  for (let dx = -r; dx <= r; dx += 1) {
    for (let dz = -r; dz <= r; dz += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      if (ax + az <= Math.round(r * 1.42) && ax <= r && az <= r) {
        g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, matKey);
      }
    }
  }
}

function addCourtyardDryBasin(g, cx, cz, yFloor, pal) {
  // Empty closed-shell stone assay cistern / fountain basin in NE courtyard
  // Outer octagonal-chamfered stone basin: r = 24 (3.0m diameter), rim at y = 17 (1.125m ~ 1.1m)
  const rOut = 24;
  const rIn = 19;
  const rimY = 17;
  // Solid watertight basin walls + bottom
  for (let dx = -rOut; dx <= rOut; dx += 1) {
    for (let dz = -rOut; dz <= rOut; dz += 1) {
      const ax = Math.abs(dx);
      const az = Math.abs(dz);
      const inOut = ax + az <= Math.round(rOut * 1.42) && ax <= rOut && az <= rOut;
      if (!inOut) continue;
      const inInner = ax + az <= Math.round(rIn * 1.42) && ax <= rIn && az <= rIn;
      if (!inInner) {
        g.box(cx + dx, yFloor, cz + dz, cx + dx, rimY - 1, cz + dz, pal.ashlarWarm, 'ashlar');
        g.box(cx + dx, rimY, cz + dz, cx + dx, rimY, cz + dz, pal.ashlarTrim, 'ashlar');
      } else {
        // Solid stone floor at yFloor - 1, completely empty above (ZERO static water!)
        g.clearBox(cx + dx, yFloor, cz + dz, cx + dx, rimY + 1, cz + dz);
      }
    }
  }
  // Dry central carved spout column + brass assay pipe & drain valve
  addOctagonColumn(g, cx, cz, yFloor, yFloor + 16, 5, pal.ashlarTrim, 'ashlar');
  addOctagonColumn(g, cx, cz, yFloor + 17, yFloor + 19, 7, pal.ashlarTrim, 'ashlar');
  g.clearBox(cx - 4, yFloor + 18, cz - 4, cx + 4, yFloor + 19, cz + 4);
  g.box(cx - 1, yFloor + 20, cz - 1, cx + 1, yFloor + 24, cz + 1, pal.brassWarm, 'brass');
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    g.box(cx + sx * 5, yFloor + 14, cz + sz * 5, cx + sx * 7, yFloor + 15, cz + sz * 7, pal.brassWarm, 'brass');
  }
  // Brass drain grate at basin floor center-offset
  g.box(cx + 8, yFloor - 1, cz + 8, cx + 11, yFloor - 1, cz + 11, pal.ironDark, 'iron');
}

function buildGuildhouseGrid(pal) {
  const g = new VoxelCraftGrid(DIM, DIM, DIM, {
    voxelSizeMeters: VS,
    materialKeys: [...CANONICAL_MATERIALS],
  });

  const FLOOR_Y = 8; // 0.50m ground floor
  const F2_Y = 80; // 5.00m 2nd floor (4.5m ground story)
  const F3_Y = 136; // 8.50m 3rd floor (3.5m 2nd story)
  const EAVE_Y = 184; // 11.50m roof eave (3.0m 3rd story)

  // 1. Full 16m x 16m Stone Plinth & Courtyard Paving (y = 0..7)
  g.box(0, 0, 0, DIM - 1, 3, DIM - 1, pal.stoneBase, 'stone');
  g.box(0, 4, 0, DIM - 1, FLOOR_Y - 1, DIM - 1, pal.ashlarWarm, 'ashlar');

  // L-wing coordinates:
  //   West Wing:  x = 8..130, z = 8..247
  //   South Wing: x = 8..247, z = 126..247
  //   Courtyard:  x = 131..255, z = 0..125
  const wx0 = 8;
  const wx1 = 130;
  const wz0 = 8;
  const sz0 = 126;
  const sz1 = 247;
  const sx1 = 247;

  // 2. Ground Floor (y = 8..79, 4.5m) Sandstone Ashlar Wrap-Around Arcade & Enterable L-Hall
  // Outer arcade street walls (West x = 8..14, South z = 241..247)
  g.box(wx0, FLOOR_Y, wz0, wx0 + 6, F2_Y - 1, sz1, pal.ashlarWarm, 'ashlar');
  g.box(wx0, FLOOR_Y, sz1 - 6, sx1, F2_Y - 1, sz1, pal.ashlarWarm, 'ashlar');
  // Inner arcade separation wall (set back 32 vox = 2.0m for vaulted street gallery)
  g.box(wx0 + 32, FLOOR_Y, wz0, wx0 + 38, F2_Y - 1, sz1 - 32, pal.ashlarWarm, 'ashlar');
  g.box(wx0 + 32, FLOOR_Y, sz1 - 38, sx1, F2_Y - 1, sz1 - 32, pal.ashlarWarm, 'ashlar');
  // Courtyard-facing inner wing walls & wing end walls
  g.box(wx1 - 6, FLOOR_Y, wz0, wx1, sz0 + 6 < F2_Y ? F2_Y - 1 : F2_Y - 1, sz0 + 6, pal.ashlarWarm, 'ashlar');
  g.box(wx0, FLOOR_Y, wz0, wx1, F2_Y - 1, wz0 + 6, pal.ashlarWarm, 'ashlar');
  g.box(wx1 - 6, FLOOR_Y, sz0, sx1, F2_Y - 1, sz0 + 6, pal.ashlarWarm, 'ashlar');
  g.box(sx1 - 6, FLOOR_Y, sz0, sx1, F2_Y - 1, sz1, pal.ashlarWarm, 'ashlar');

  // ArchitecturalRelief: Wrap-around vaulted arcade arches & stepped piers on South (+Z) and West (-X)
  const southFrame = wallFrame(g, 'front', sz1);
  for (const ux of [84, 144, 204]) {
    g.clearBox(ux - 18, FLOOR_Y, sz1 - 8, ux + 18, 48, sz1 + 4);
    for (let dx = -18; dx <= 18; dx += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, 18 * 18 - dx * dx)));
      g.clearBox(ux + dx, 48, sz1 - 8, ux + dx, 48 + ah, sz1 + 4);
    }
    archRing(southFrame, {
      center: ux,
      spring: 48,
      radius: 18,
      thickness: 4,
      depth: 6,
      stone: pal.ashlarWarm,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrim,
    });
  }
  for (const ux of [56, 114, 174, 236]) {
    steppedPier(southFrame, {
      center: ux,
      base: FLOOR_Y,
      spring: F2_Y - 4,
      half: 2,
      stone: pal.ashlarWarm,
      trim: pal.ashlarTrim,
    });
  }

  const westFrame = wallFrame(g, 'left', wx0);
  for (const uz of [48, 108, 168]) {
    g.clearBox(wx0 - 4, FLOOR_Y, uz - 18, wx0 + 8, 48, uz + 18);
    for (let dz = -18; dz <= 18; dz += 1) {
      const ah = Math.floor(Math.sqrt(Math.max(0, 18 * 18 - dz * dz)));
      g.clearBox(wx0 - 4, 48, uz + dz, wx0 + 8, 48 + ah, uz + dz);
    }
    archRing(westFrame, {
      center: uz,
      spring: 48,
      radius: 18,
      thickness: 4,
      depth: 6,
      stone: pal.ashlarWarm,
      joint: pal.ashlarJoint,
      key: pal.ashlarTrim,
    });
  }
  for (const uz of [18, 78, 138, 198]) {
    steppedPier(westFrame, {
      center: uz,
      base: FLOOR_Y,
      spring: F2_Y - 4,
      half: 2,
      stone: pal.ashlarWarm,
      trim: pal.ashlarTrim,
    });
  }

  // Wide Inn Portal (>= 2.0m x 3.0m -> 2.5m x 3.5m: x = 164..204, y = 8..64) in South inner arcade wall
  g.clearBox(164, FLOOR_Y, sz1 - 40, 204, FLOOR_Y + 56, sz1 - 30);
  g.box(160, FLOOR_Y, sz1 - 39, 164, FLOOR_Y + 58, sz1 - 31, pal.timberDark, 'timber');
  g.box(204, FLOOR_Y, sz1 - 39, 208, FLOOR_Y + 58, sz1 - 31, pal.timberDark, 'timber');
  g.box(158, FLOOR_Y + 56, sz1 - 39, 210, FLOOR_Y + 60, sz1 - 30, pal.timberMid, 'timber');
  // Hanging wrought-iron inn sign lantern over portal
  g.box(183, FLOOR_Y + 60, sz1 - 30, 185, FLOOR_Y + 62, sz1 - 16, pal.ironDark, 'iron');
  g.box(181, FLOOR_Y + 50, sz1 - 21, 187, FLOOR_Y + 58, sz1 - 15, pal.brassWarm, 'brass');
  g.box(182, FLOOR_Y + 51, sz1 - 20, 186, FLOOR_Y + 57, sz1 - 16, pal.lanternGlow, 'emissive_rune');

  // Courtyard doorway from South wing into NE courtyard (x = 172..204, y = 8..58)
  g.clearBox(172, FLOOR_Y, sz0 - 2, 204, FLOOR_Y + 50, sz0 + 8);
  g.box(169, FLOOR_Y, sz0 - 1, 172, FLOOR_Y + 52, sz0 + 7, pal.ashlarTrim, 'ashlar');
  g.box(204, FLOOR_Y, sz0 - 1, 207, FLOOR_Y + 52, sz0 + 7, pal.ashlarTrim, 'ashlar');
  g.box(168, FLOOR_Y + 50, sz0 - 1, 208, FLOOR_Y + 54, sz0 + 7, pal.ashlarTrim, 'ashlar');

  // Interior Tavern Counter & Hearth in West Wing
  g.box(58, FLOOR_Y, 80, 72, FLOOR_Y + 14, 148, pal.timberDark, 'timber');
  g.box(56, FLOOR_Y + 15, 78, 74, FLOOR_Y + 16, 150, pal.timberMid, 'timber');

  // Interior Stair Flight (0.1875m rise = 3 vox, 0.375m run = 6 vox) in West Wing to 2nd Floor
  // 12 steps along -Z (z = 116..44) + landing + 12 steps along +X (x = 70..124)? Keep cleanly inside West wing (x = 46..122, z = 18..116)
  for (let s = 0; s < 12; s += 1) {
    const syTop = FLOOR_Y + (s + 1) * 3;
    const szB = 114 - s * 6;
    const szA = szB - 5;
    g.box(96, FLOOR_Y, szA, 118, syTop, szB, pal.timberMid, 'timber');
    g.box(95, syTop + 1, szA, 96, syTop + 12, szB, pal.timberDark, 'timber');
  }
  g.box(94, FLOOR_Y, 18, 122, 44, 42, pal.timberMid, 'timber');
  for (let s = 0; s < 12; s += 1) {
    const syTop = 44 + (s + 1) * 3;
    const sxB = 93 - s * 4; // compact upper return inside west wing
    const sxA = sxB - 3;
    g.box(sxA, FLOOR_Y, 18, sxB, syTop, 40, pal.timberMid, 'timber');
    g.box(sxA, syTop + 1, 40, sxB, syTop + 12, 41, pal.timberDark, 'timber');
  }

  // 3. Second & Third Floors (y = 80..184): Warm Ivory Plaster + Half-Timber Framing + Cantilevered Jetty
  // Floor slabs (2nd floor y = 80..83, 3rd floor y = 136..139)
  g.box(wx0, F2_Y, wz0, wx1, F2_Y + 3, sz1, pal.timberDark, 'timber');
  g.box(wx0, F2_Y, sz0, sx1, F2_Y + 3, sz1, pal.timberDark, 'timber');
  g.clearBox(46, F2_Y, 18, 122, F2_Y + 4, 42); // stairwell cutout

  g.box(wx0, F3_Y, wz0, wx1, F3_Y + 3, sz1, pal.timberDark, 'timber');
  g.box(wx0, F3_Y, sz0, sx1, F3_Y + 3, sz1, pal.timberDark, 'timber');

  // Hollow plaster upper walls (y = 84..183) on both L-wings
  // West Wing upper shell
  g.box(wx0, F2_Y + 4, wz0, wx1, EAVE_Y - 1, sz1, pal.plasterIvory, 'plaster');
  g.clearBox(wx0 + 6, F2_Y + 4, wz0 + 6, wx1 - 6, F3_Y - 1, sz1 - 6);
  g.clearBox(wx0 + 6, F3_Y + 4, wz0 + 6, wx1 - 6, EAVE_Y - 1, sz1 - 6);
  // South Wing upper shell
  g.box(wx0, F2_Y + 4, sz0, sx1, EAVE_Y - 1, sz1, pal.plasterIvory, 'plaster');
  g.clearBox(wx0 + 6, F2_Y + 4, sz0 + 6, sx1 - 6, F3_Y - 1, sz1 - 6);
  g.clearBox(wx0 + 6, F3_Y + 4, sz0 + 6, sx1 - 6, EAVE_Y - 1, sz1 - 6);

  // Rich Half-Timbered Framing (vertical posts, floor beams & diagonal braces)
  for (const ty of [F2_Y + 2, 108, F3_Y + 2, 160, EAVE_Y - 2]) {
    g.box(wx0 - 1, ty, sz1 - 1, sx1 + 1, ty + 2, sz1 + 1, pal.timberDark, 'timber');
    g.box(wx0 - 1, ty, wz0 - 1, wx0 + 1, ty + 2, sz1 + 1, pal.timberDark, 'timber');
    g.box(wx1 - 1, ty, wz0 - 1, wx1 + 1, ty + 2, sz0 + 1, pal.timberDark, 'timber');
    g.box(wx1 - 1, ty, sz0 - 1, sx1 + 1, ty + 2, sz0 + 1, pal.timberDark, 'timber');
  }
  for (const tx of [56, 114, 174, 236]) {
    g.box(tx - 1, F2_Y + 3, sz1 - 1, tx + 1, EAVE_Y - 1, sz1 + 1, pal.timberDark, 'timber');
  }
  for (const tz of [18, 78, 138, 198]) {
    g.box(wx0 - 1, F2_Y + 3, tz - 1, wx0 + 1, EAVE_Y - 1, tz + 1, pal.timberDark, 'timber');
  }
  // Diagonal half-timber braces on South & West upper facades
  for (const ty0 of [F2_Y + 4, F3_Y + 4]) {
    const ty1 = ty0 + 24;
    strand(g, [[56, ty0, sz1], [72, ty1, sz1]], pal.timberDark, 0, 'timber');
    strand(g, [[114, ty0, sz1], [98, ty1, sz1]], pal.timberDark, 0, 'timber');
    strand(g, [[174, ty0, sz1], [190, ty1, sz1]], pal.timberDark, 0, 'timber');
    strand(g, [[236, ty0, sz1], [220, ty1, sz1]], pal.timberDark, 0, 'timber');
    strand(g, [[wx0, ty0, 18], [wx0, ty1, 34]], pal.timberDark, 0, 'timber');
    strand(g, [[wx0, ty0, 78], [wx0, ty1, 62]], pal.timberDark, 0, 'timber');
    strand(g, [[wx0, ty0, 138], [wx0, ty1, 154]], pal.timberDark, 0, 'timber');
  }

  // Arched windowBay Windows on South (+Z) and West (-X) 2nd & 3rd Floors
  const southWinProxy = createWindowProxy(g);
  const westWinProxy = createWestWindowProxy(g);
  for (const wy of [96, 150]) {
    for (const ux of [84, 144, 204]) {
      windowBay(southWinProxy, ux, wy, sz1, pal.timberDark, pal.shutterGreen, 1);
    }
    for (const uz of [48, 108, 168]) {
      windowBay(westWinProxy, uz, wy, wx0, pal.timberDark, pal.shutterGreen, -1);
    }
  }

  // Timber Gallery Balcony overlooking the NE Inner Courtyard (2nd floor y = 80..98)
  // Along East face of West Wing (x = 131..148, z = 20..125)
  g.box(wx1 + 1, F2_Y, 20, wx1 + 18, F2_Y + 2, sz0, pal.timberMid, 'timber');
  g.box(wx1 + 16, F2_Y + 14, 20, wx1 + 18, F2_Y + 16, sz0, pal.timberDark, 'timber');
  for (let bz = 24; bz <= sz0 - 4; bz += 10) {
    g.box(wx1 + 16, F2_Y + 3, bz, wx1 + 18, F2_Y + 14, bz + 1, pal.timberDark, 'timber');
    if (bz % 20 === 4) {
      strand(g, [[wx1, F2_Y - 14, bz], [wx1 + 16, F2_Y, bz]], pal.timberDark, 0, 'timber');
      g.box(wx1 + 16, F2_Y + 3, bz, wx1 + 18, F3_Y, bz + 1, pal.timberDark, 'timber');
    }
  }
  // Along North face of South Wing (x = 131..238, z = 108..125)
  g.box(wx1 + 1, F2_Y, sz0 - 18, sx1 - 8, F2_Y + 2, sz0 - 1, pal.timberMid, 'timber');
  g.box(wx1 + 1, F2_Y + 14, sz0 - 18, sx1 - 8, F2_Y + 16, sz0 - 16, pal.timberDark, 'timber');
  for (let bx = wx1 + 18; bx <= sx1 - 12; bx += 10) {
    g.box(bx, F2_Y + 3, sz0 - 18, bx + 1, F2_Y + 14, sz0 - 16, pal.timberDark, 'timber');
    if (bx % 20 === 10) {
      strand(g, [[bx, F2_Y - 14, sz0], [bx, F2_Y, sz0 - 16]], pal.timberDark, 0, 'timber');
      g.box(bx, F2_Y + 3, sz0 - 18, bx + 1, F3_Y, sz0 - 16, pal.timberDark, 'timber');
    }
  }

  // Courtyard-facing 2nd & 3rd floor lantern windows
  for (const wy of [96, 150]) {
    for (const ux of [164, 212]) {
      windowBay(southWinProxy, ux, wy, sz0, pal.timberDark, pal.shutterGreen, -1);
    }
    for (const uz of [44, 88]) {
      g.clearBox(wx1 - 5, wy, uz - 8, wx1 + 2, wy + 18, uz + 8);
      g.box(wx1 - 3, wy + 1, uz - 7, wx1 - 3, wy + 17, uz + 7, pal.lanternGlow, 'emissive_rune');
      g.box(wx1, wy, uz - 9, wx1 + 1, wy + 18, uz - 8, pal.timberDark, 'timber');
      g.box(wx1, wy, uz + 8, wx1 + 1, wy + 18, uz + 9, pal.timberDark, 'timber');
      g.box(wx1, wy + 9, uz - 8, wx1 + 1, wy + 10, uz + 8, pal.timberDark, 'timber');
      g.box(wx1, wy, uz, wx1 + 1, wy + 18, uz, pal.timberDark, 'timber');
    }
  }

  // 4. Intersecting 38-Degree Terracotta Tile Gable Roofs (lockRoof)
  // South Wing (East-West ridge): z0 = 128, z1 = 244 (half-span = 58), tan(38 deg) * 58 = 45 vox
  const roofProxyEW = {
    box(x0, y0, z0, x1, y1, z1, color) {
      g.box(x0, y0, z0, x1, y1, z1, color, color === pal.tileTerracotta ? 'tile' : 'plaster');
    },
    get roofSeams() {
      return g.roofSeams;
    },
    set roofSeams(v) {
      g.roofSeams = v;
    },
  };
  lockRoof(roofProxyEW, {
    x0: wx0 + 2,
    x1: sx1 - 2,
    z0: sz0 + 2,
    z1: sz1 - 2,
    plate: EAVE_Y,
    rise: 45,
    hip: false,
    kick: 2,
    sag: 0,
    cover: pal.tileTerracotta,
    wall: pal.plasterIvory,
    over: 5,
  });

  // West Wing (North-South ridge via XZ-transposed proxy to lockRoof): x0 = 10, x1 = 128 (half-span = 59), rise = 45
  const roofProxyNS = {
    box(z0, y0, x0, z1, y1, x1, color) {
      g.box(x0, y0, z0, x1, y1, z1, color, color === pal.tileTerracotta ? 'tile' : 'plaster');
    },
    get roofSeams() {
      return g.roofSeams;
    },
    set roofSeams(v) {
      g.roofSeams = v;
    },
  };
  lockRoof(roofProxyNS, {
    x0: wz0 + 2,
    x1: sz1 - 2,
    z0: wx0 + 2,
    z1: wx1 - 2,
    plate: EAVE_Y,
    rise: 45,
    hip: false,
    kick: 2,
    sag: 0,
    cover: pal.tileTerracotta,
    wall: pal.plasterIvory,
    over: 5,
  });

  // 5. Corner Octagonal Turret Bay (SW Intersection) + Conical Slate Spire peaking at y = 255 (16.0m)
  const tx = 28;
  const tz = 228;
  // Ground ashlar base (y = 8..80)
  addOctagonColumn(g, tx, tz, FLOOR_Y, F2_Y, 22, pal.ashlarWarm, 'ashlar');
  addOctagonColumn(g, tx, tz, F2_Y - 2, F2_Y + 2, 24, pal.ashlarTrim, 'ashlar');
  // Upper plaster & half-timber turret shaft (y = 83..192)
  addOctagonColumn(g, tx, tz, F2_Y + 3, 192, 23, pal.plasterIvory, 'plaster');
  for (const ty of [F2_Y + 3, F3_Y, 184, 191]) {
    addOctagonColumn(g, tx, tz, ty, ty + 2, 24, pal.timberDark, 'timber');
  }
  // Glowing turret lookout windows on SW/W/S faces (2nd & 3rd floors)
  for (const wy of [98, 152]) {
    g.box(tx - 6, wy, tz + 21, tx + 6, wy + 16, tz + 23, pal.lanternGlow, 'emissive_rune');
    g.box(tx - 23, wy, tz - 6, tx - 21, wy + 16, tz + 6, pal.lanternGlow, 'emissive_rune');
    // Timber mullions
    g.box(tx, wy, tz + 22, tx, wy + 16, tz + 24, pal.timberDark, 'timber');
    g.box(tx - 24, wy, tz, tx - 22, wy + 16, tz, pal.timberDark, 'timber');
  }
  // Conical slate tile turret spire (y = 194..245) + brass finial peaking at exact y = 255 (16.000m)
  for (let sy = 194; sy <= 245; sy += 1) {
    const t = (sy - 194) / (245 - 194);
    const r = Math.max(2, Math.round(25 * (1 - t)));
    addOctagonColumn(g, tx, tz, sy, sy, r, pal.tileSlate, 'tile');
  }
  addOctagonColumn(g, tx, tz, 246, 248, 3, pal.brassWarm, 'brass');
  g.box(tx - 1, 249, tz - 1, tx + 1, 255, tz + 1, pal.brassWarm, 'brass');
  g.box(tx - 6, 252, tz, tx + 6, 253, tz, pal.brassWarm, 'brass');

  // 6. Semi-Enclosed NE Inner Courtyard Walls + Dry Stone Assay Basin (fc_guildhouse_courtyard_basin)
  // Low stone courtyard perimeter walls along North (z = 0..7) and East (x = 248..255)
  g.box(wx1 + 1, FLOOR_Y, 0, DIM - 1, 30, 6, pal.ashlarWarm, 'ashlar');
  g.box(wx1 + 1, 31, 0, DIM - 1, 32, 7, pal.ashlarTrim, 'ashlar');
  g.box(DIM - 7, FLOOR_Y, 0, DIM - 1, 30, sz0 - 1, pal.ashlarWarm, 'ashlar');
  g.box(DIM - 8, 31, 0, DIM - 1, 32, sz0 - 1, pal.ashlarTrim, 'ashlar');
  // Arched rear courtyard service gate in North wall (x = 178..206)
  g.clearBox(178, FLOOR_Y, 0, 206, 33, 8);
  g.box(174, FLOOR_Y, 0, 178, 38, 7, pal.ashlarTrim, 'ashlar');
  g.box(206, FLOOR_Y, 0, 210, 38, 7, pal.ashlarTrim, 'ashlar');
  g.box(174, 36, 0, 210, 40, 7, pal.timberDark, 'timber');

  // Dry closed-shell stone assay cistern / fountain basin centered at (x = 192, z = 64)
  addCourtyardDryBasin(g, 192, 64, FLOOR_Y, pal);


  // Half-timbered bracing & warm glowing windows on East (+X = sx1) & North (-Z = wz0) gable facades
  for (const yBeam of [88, 134, 180]) {
    g.box(sx1 - 2, yBeam, sz0 + 2, sx1 + 1, yBeam + 4, sz1 - 2, pal.timberDark, 'timber');
    g.box(wx0 + 2, yBeam, wz0 - 1, wx1 - 2, yBeam + 4, wz0 + 2, pal.timberDark, 'timber');
  }
  for (const tz of [sz0 + 6, Math.floor((sz0 + sz1) * 0.5) - 2, sz1 - 10]) {
    g.box(sx1 - 2, 88, tz, sx1 + 1, 184, tz + 4, pal.timberDark, 'timber');
  }
  for (const tx of [wx0 + 6, Math.floor((wx0 + wx1) * 0.5) - 2, wx1 - 10]) {
    g.box(tx, 88, wz0 - 1, tx + 4, 184, wz0 + 2, pal.timberDark, 'timber');
  }
  // Glowing recessed gable windows on East & North facades (Stories 2 & 3)
  for (const wy of [100, 146]) {
    for (const wz of [sz0 + 26, sz1 - 42]) {
      g.box(sx1 - 1, wy, wz, sx1 + 1, wy + 22, wz + 16, pal.timberDark, 'timber');
      g.box(sx1, wy + 3, wz + 3, sx1 + 1, wy + 19, wz + 13, pal.lanternGlow, 'emissive_rune');
      g.box(sx1 + 1, wy + 3, wz + 7, sx1 + 1, wy + 19, wz + 9, pal.timberDark, 'timber');
      g.box(sx1 + 1, wy + 10, wz + 3, sx1 + 1, wy + 12, wz + 13, pal.timberDark, 'timber');
    }
    for (const wx of [wx0 + 26, wx1 - 42]) {
      g.box(wx, wy, wz0 - 1, wx + 16, wy + 22, wz0 + 1, pal.timberDark, 'timber');
      g.box(wx + 3, wy + 3, wz0 - 1, wx + 13, wy + 19, wz0, pal.lanternGlow, 'emissive_rune');
      g.box(wx + 7, wy + 3, wz0 - 1, wx + 9, wy + 19, wz0 - 1, pal.timberDark, 'timber');
      g.box(wx + 3, wy + 10, wz0 - 1, wx + 13, wy + 12, wz0 - 1, pal.timberDark, 'timber');
    }
  }
  return g;
}

function _buildRoomKitBase(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const pal = createPalette();
  const gRaw = buildGuildhouseGrid(pal);
  const g = _pbDownsampleGridSmart(gRaw, 2);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    kitId,
    entryId,
    voxelSizeMeters: VS,
    dryHydraulic: true,
    hasKineticParts: false,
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

  handle.parts = Object.freeze([
    Object.freeze({
      name: 'corner_inn_guildhouse_main',
      localOffset: Object.freeze({ x: 0, y: 0, z: 0 }),
      bounds: handle.bounds,
      stats: handle.stats,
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
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,16,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":6.4,"floorY":0,"ceiling":13.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
