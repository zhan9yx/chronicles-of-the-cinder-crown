/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l02_west_double_chamber_ship.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L02
 * West Double-Chamber Ship Locks (西侧双级船闸与闸房) - Zone A / Tier 0.
 *
 * Envelope: 32m (W) x 120m (D) x 10m (H), peak elevation +10.0m.
 * Decomposed into modular <=16m sub-parts on the 4.0m bay grid along X (-8/+8)
 * and Z (-52, -36, -20, -8, 0, +8, +20, +36, +52), plus 3 kinetic miter gate
 * assemblies (south, mid, north). Two closed-shell dry lock chambers (initialMass: 0)
 * and one upstream river head culvert fluid source. Zero static water voxels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

function _pbShadeHex(hex, f) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * f)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * f)));
  return (r << 16) | (g << 8) | b;
}

function _pbPaint(kind, base, step = 10) {
  const k = String(kind || 'ashlar');
  return (x, y, z) => {
    const bx = Math.floor(x / step);
    const by = Math.floor(y / step);
    const bz = Math.floor(z / step);
    const h = (((bx * 73 + by * 151 + bz * 283) ^ (bx * 19 + bz * 37)) & 7);
    if (k === 'timber') {
      const f = h === 0 ? 0.93 : h === 7 ? 1.06 : 1.0;
      return _pbShadeHex(base, f);
    }
    if (k === 'tile') {
      const f = (by & 1) === 0 ? 1.0 : 0.94;
      return _pbShadeHex(base, f);
    }
    if (k === 'metal') {
      const f = h === 0 ? 0.92 : h === 7 ? 1.08 : 1.0;
      return _pbShadeHex(base, f);
    }
    const f = h === 0 ? 0.94 : h === 7 ? 1.05 : 1.0;
    return _pbShadeHex(base, f);
  };
}

function _pbDownsampleGridSmart(g, factor = 2) {
  if (!g || factor <= 1) return g;
  const nx = Math.max(2, Math.ceil(g.dimX / factor));
  const ny = Math.max(2, Math.ceil(g.dimY / factor));
  const nz = Math.max(2, Math.ceil(g.dimZ / factor));
  const out = new VoxelCraftGrid(nx, ny, nz, {
    voxelSizeMeters: g.voxelSizeMeters * factor,
    materialKeys: [...g.materialKeys],
  });
  const emIds = new Set();
  for (let i = 0; i < g.materialKeys.length; i += 1) {
    if (String(g.materialKeys[i]).startsWith('emissive_')) emIds.add(i + 1);
  }
  const src = g.cells;
  const dst = out.cells;
  const sY = g._strideY;
  const sZ = g._strideZ;
  const dY = out._strideY;
  const dZ = out._strideZ;
  for (let y = 0; y < ny; y += 1) {
    const y0 = y * factor;
    const y1 = Math.min(g.dimY, y0 + factor);
    for (let z = 0; z < nz; z += 1) {
      const z0 = z * factor;
      const z1 = Math.min(g.dimZ, z0 + factor);
      for (let x = 0; x < nx; x += 1) {
        const x0 = x * factor;
        const x1 = Math.min(g.dimX, x0 + factor);
        let chosen = 0;
        let emChosen = 0;
        for (let yy = y0; yy < y1; yy += 1) {
          const yOff = yy * sY;
          for (let zz = z0; zz < z1; zz += 1) {
            const zOff = yOff + zz * sZ;
            for (let xx = x0; xx < x1; xx += 1) {
              const v = src[zOff + xx];
              if (v !== 0) {
                if (chosen === 0) chosen = v;
                if (emChosen === 0 && emIds.has(v >>> 24)) emChosen = v;
              }
            }
          }
        }
        const pick = emChosen || chosen;
        if (pick !== 0) dst[y * dY + z * dZ + x] = pick;
      }
    }
  }
  return out;
}

import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l02_west_double_chamber_ship';
export const entryId = id;
export const category = 'building';

const VS = 0.0625;
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'brass',
  'emissive_rune',
]);

const PAL_PRIMARY = Object.freeze({
  basaltWet: 0x464d56,
  basaltMain: 0x4f5761,
  ashlarTrim: 0x5e6670,
  ashlarKey: 0x67707a,
  mortarDark: 0x3b4149,
  oakDark: 0x594230,
  oakMid: 0x674e39,
  oakLight: 0x73563e,
  slateTile: 0x4a525c,
  ridgeTile: 0x7c5042,
  ironDark: 0x2f343a,
  brassGold: 0xb58d46,
  lanternGlow: 0xffa64d,
});

const PAL_WEATHERED = Object.freeze({
  basaltWet: 0x48505a,
  basaltMain: 0x565f69,
  ashlarTrim: 0x67707a,
  ashlarKey: 0x727b85,
  mortarDark: 0x3f464f,
  oakDark: 0x5d4633,
  oakMid: 0x6b523d,
  oakLight: 0x775b43,
  slateTile: 0x515a66,
  ridgeTile: 0x825547,
  ironDark: 0x333940,
  brassGold: 0xbc954f,
  lanternGlow: 0xffb366,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -16.0, y: 0.0, z: -60.0 }),
  max: Object.freeze({ x: 16.0, y: 10.0, z: 60.0 }),
});

export const buildingMeta = Object.freeze({
  id,
  nameEn: 'West Double-Chamber Ship Locks',
  nameZh: '西侧双级船闸与闸房',
  tierId: 'Tier 0',
  zoneId: 'Zone A',
  stories: 2,
  footprintM: Object.freeze({ w: 32.0, d: 120.0, h: 10.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Lockmaster Quay & Capstan Deck', floorY: 4.5, ceilingHeightM: 3.5 }),
    Object.freeze({ floorId: 1, name: 'Mid-Gate Winch Loft', floorY: 8.0, ceilingHeightM: 2.0 }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_west_lock_chamber_south',
    closedShell: true,
    initialMass: 0,
    capacityL: 1152000,
    spillRimY: 4.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'south_miter_gate', kind: 'outlet', localPos: Object.freeze({ x: 0.0, y: 2.25, z: -52.0 }), normal: Object.freeze({ x: 0, y: 0, z: -1 }), radiusM: 2.8 }),
      Object.freeze({ id: 'mid_culvert', kind: 'inlet', localPos: Object.freeze({ x: 0.0, y: 1.5, z: -2.0 }), normal: Object.freeze({ x: 0, y: 0, z: 1 }), radiusM: 1.1 }),
      Object.freeze({ id: 'drain_valve', kind: 'outlet', localPos: Object.freeze({ x: -3.0, y: 0.75, z: -28.0 }), normal: Object.freeze({ x: -1, y: 0, z: 0 }), radiusM: 0.65 }),
      Object.freeze({ id: 'chamber_south_open_top', kind: 'open_top', localPos: Object.freeze({ x: 0.0, y: 4.5, z: -26.0 }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 3.0 }),
    ]),
  }),
  Object.freeze({
    id: 'fc_west_lock_chamber_north',
    closedShell: true,
    initialMass: 0,
    capacityL: 1152000,
    spillRimY: 4.5,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'north_miter_gate', kind: 'inlet', localPos: Object.freeze({ x: 0.0, y: 2.25, z: 52.0 }), normal: Object.freeze({ x: 0, y: 0, z: 1 }), radiusM: 2.8 }),
      Object.freeze({ id: 'head_culvert', kind: 'inlet', localPos: Object.freeze({ x: 0.0, y: 1.5, z: 58.0 }), normal: Object.freeze({ x: 0, y: 0, z: -1 }), radiusM: 1.25 }),
      Object.freeze({ id: 'mid_culvert', kind: 'outlet', localPos: Object.freeze({ x: 0.0, y: 1.5, z: 2.0 }), normal: Object.freeze({ x: 0, y: 0, z: -1 }), radiusM: 1.1 }),
      Object.freeze({ id: 'chamber_north_open_top', kind: 'open_top', localPos: Object.freeze({ x: 0.0, y: 4.5, z: 26.0 }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 3.0 }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_west_lock_river_head_culvert',
    upstream: 'west_gorge_lower_basin',
    gate: 'sluice_valve_north',
    allowedKinds: Object.freeze(['water']),
    localPos: Object.freeze({ x: 0.0, y: 1.5, z: 58.0 }),
    normal: Object.freeze({ x: 0, y: 0, z: -1 }),
    radiusM: 1.25,
  }),
]);

export const hydroRotors = Object.freeze([]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_lock_miter_gates_south',
    node: 'kp_lock_miter_gates_south',
    mode: 'actuator',
    driveMode: 'gear_actuator',
    axis: Object.freeze([0, 1, 0]),
    sweepDeg: 72.0,
    pivot: Object.freeze({ x: 0.0, y: 0.5, z: -52.0 }),
    description: 'South harbor-mouth twin timber-and-iron miter gate pair.',
  }),
  Object.freeze({
    id: 'kp_lock_miter_gates_mid',
    node: 'kp_lock_miter_gates_mid',
    mode: 'actuator',
    driveMode: 'gear_actuator',
    axis: Object.freeze([0, 1, 0]),
    sweepDeg: 72.0,
    pivot: Object.freeze({ x: 0.0, y: 0.5, z: 0.0 }),
    description: 'Central inter-chamber twin timber-and-iron miter gate pair.',
  }),
  Object.freeze({
    id: 'kp_lock_miter_gates_north',
    node: 'kp_lock_miter_gates_north',
    mode: 'actuator',
    driveMode: 'gear_actuator',
    axis: Object.freeze([0, 1, 0]),
    sweepDeg: 72.0,
    pivot: Object.freeze({ x: 0.0, y: 0.5, z: 52.0 }),
    description: 'North river-head twin timber-and-iron miter gate pair.',
  }),
]);

export const megacity = Object.freeze({
  landmarkId: 'L02',
  zoneId: 'Zone A',
  tierId: 'Tier 0',
  centerCoordM: Object.freeze({ x: -560.0, y: 0.0, z: 128.0 }),
  envelopeM: Object.freeze({ w: 32.0, d: 120.0, h: 10.0 }),
  peakElevationYM: 10.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-03']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V1']),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([32.0, 10.0, 120.0]),
      options: Object.freeze(['plan_l02_shiplock']),
    }),
    Object.freeze({
      id: 'slot_lockhouse_masonry',
      kind: 'wall',
      at: Object.freeze([-10.5, 4.5, 0.0]),
      yaw: 0,
      sizeM: Object.freeze([0.5, 3.0, 6.0]),
      options: Object.freeze(['mat_lock_basalt', 'mat_lock_weathered']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'plan_l02_shiplock',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'lockmaster_control_house',
          floorId: 0,
          floorY: 4.5,
          ceiling: 3.5,
          kind: 'control_room',
          x: -10.5,
          z: 0.0,
          hx: 3.5,
          hz: 3.5,
        }),
        Object.freeze({
          roomId: 'west_quay_capstan_deck',
          floorId: 0,
          floorY: 4.5,
          ceiling: 3.5,
          kind: 'quay_walkway',
          x: -5.5,
          z: 0.0,
          hx: 1.5,
          hz: 12.0,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'conn_lockhouse_quay',
          kind: 'doorway',
          from: 'lockmaster_control_house',
          to: 'west_quay_capstan_deck',
          points: Object.freeze([
            Object.freeze([-7.5, 4.5, 0.0]),
            Object.freeze([-6.5, 4.5, 0.0]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'tgt_lockmaster_desk', kind: 'control_desk', at: Object.freeze([-10.5, 4.5, 0.0]) }),
        Object.freeze({ id: 'tgt_capstan_walk', kind: 'capstan_post', at: Object.freeze([-5.5, 4.5, 0.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'slot_lockhouse_masonry', roomId: 'lockmaster_control_house' }),
      ]),
    }),
    Object.freeze({ id: 'mat_lock_basalt', kind: 'wall', material: 'stone' }),
    Object.freeze({ id: 'mat_lock_weathered', kind: 'wall', material: 'ashlar' }),
  ]),
});

function isAlternateFinish(layout) {
  if (!layout) return false;
  if (Array.isArray(layout.slots)) {
    const slot = layout.slots.find((s) => s.id === 'slot_lockhouse_masonry');
    if (slot && slot.variantId === 'mat_lock_weathered') return true;
  }
  return typeof layout.variantKey === 'string' && layout.variantKey.includes('mat_lock_weathered');
}

function makePainters(useAlt) {
  const pal = useAlt ? PAL_WEATHERED : PAL_PRIMARY;
  return {
    pal,
    basaltWet: _pbPaint('ashlar', pal.basaltWet),
    basaltMain: _pbPaint('ashlar', pal.basaltMain),
    ashlarTrim: _pbPaint('ashlar', pal.ashlarTrim),
    ashlarKey: _pbPaint('ashlar', pal.ashlarKey),
    oakDark: _pbPaint('timber', pal.oakDark),
    oakMid: _pbPaint('timber', pal.oakMid),
    oakLight: _pbPaint('timber', pal.oakLight),
    slateTile: _pbPaint('tile', pal.slateTile),
    ridgeTile: _pbPaint('tile', pal.ridgeTile),
    ironDark: _pbPaint('metal', pal.ironDark),
    brassGold: _pbPaint('metal', pal.brassGold),
  };
}

function paintMasonryBlock(g, x0, y0, z0, x1, y1, z1, painter, flatCoreHex, matKey, shell = 5) {
  const ax = Math.min(x0, x1);
  const bx = Math.max(x0, x1);
  const ay = Math.min(y0, y1);
  const by = Math.max(y0, y1);
  const az = Math.min(z0, z1);
  const bz = Math.max(z0, z1);
  if (bx - ax > shell * 2 && by - ay > shell * 2 && bz - az > shell * 2) {
    g.box(ax + shell, ay + shell, az + shell, bx - shell, by - shell, bz - shell, flatCoreHex, matKey);
    g.box(ax, ay, az, ax + shell - 1, by, bz, painter, matKey);
    g.box(bx - shell + 1, ay, az, bx, by, bz, painter, matKey);
    g.box(ax + shell, ay, az, bx - shell, ay + shell - 1, bz, painter, matKey);
    g.box(ax + shell, by - shell + 1, az, bx - shell, by, bz, painter, matKey);
    g.box(ax + shell, ay + shell, az, bx - shell, by - shell, az + shell - 1, painter, matKey);
    g.box(ax + shell, ay + shell, bz - shell + 1, bx - shell, by - shell, bz, painter, matKey);
  } else {
    g.box(ax, ay, az, bx, by, bz, painter, matKey);
  }
}

function transformPartHandle(srcHandle, newAssetId, mirrorX, mirrorZ = false) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const buffers = [];
  const children = [];
  const flipWinding = Boolean(mirrorX) !== Boolean(mirrorZ);

  for (const buf of srcBuffers) {
    const positions = new Float32Array(buf.positions);
    const normals = new Float32Array(buf.normals);
    const colors = new Float32Array(buf.colors);
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = new IndexCtor(buf.indices);

    if (mirrorX || mirrorZ) {
      for (let i = 0; i < positions.length; i += 3) {
        if (mirrorX) {
          positions[i] = -positions[i];
          normals[i] = -normals[i];
        }
        if (mirrorZ) {
          positions[i + 2] = -positions[i + 2];
          normals[i + 2] = -normals[i + 2];
        }
      }
    }
    if (flipWinding) {
      for (let i = 0; i < indices.length; i += 3) {
        const tmp = indices[i + 1];
        indices[i + 1] = indices[i + 2];
        indices[i + 2] = tmp;
      }
    }

    buffers.push({
      materialKey: buf.materialKey,
      positions,
      normals,
      colors,
      indices,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      triangleCount: buf.triangleCount,
    });

    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `voxel_craft_${buf.materialKey}`,
      materialKey: buf.materialKey,
      sharedMaterialKey: buf.materialKey,
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: buf.vertexCount },
          normal: { array: normals, itemSize: 3, count: buf.vertexCount },
          color: { array: colors, itemSize: 3, count: buf.vertexCount },
        },
        index: { array: indices, count: indices.length },
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }

  const sb = srcHandle.bounds;
  const b = {
    min: {
      x: mirrorX ? -sb.max.x : sb.min.x,
      y: sb.min.y,
      z: mirrorZ ? -sb.max.z : sb.min.z,
    },
    max: {
      x: mirrorX ? -sb.min.x : sb.max.x,
      y: sb.max.y,
      z: mirrorZ ? -sb.min.z : sb.max.z,
    },
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${newAssetId}_craft_v2`,
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: b,
    buffers,
    children,
    stats: srcHandle.stats,
    userData: { assetId: newAssetId, craftTier: srcHandle.craftTier, hasBakedAO: true, stats: srcHandle.stats },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };

  return {
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    object3D,
    bounds: b,
    stats: srcHandle.stats,
    get disposed() { return disposed; },
    isDisposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

/**
 * West half of a 16m-deep lock chamber bay (256 x 112 x 256 => 16m W x 7m H x 16m D).
 * Local X: 0..207 = west quay wall (13m wide), 208..255 = half of 6m-wide dry lock channel (3m).
 */
function buildWestChamberBay(P, options, withCulvertArch) {
  const g = new VoxelCraftGrid(256, 112, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Dry lock chamber floor slab (y = 0..7 => 0.5m)
  paintMasonryBlock(g, 208, 0, 0, 255, 7, 255, P.basaltWet, P.pal.basaltWet, 'stone', 3);

  // Massive west quay wall (x = 0..207, y = 0..71 => 4.5m quay rim)
  paintMasonryBlock(g, 0, 0, 0, 207, 32, 255, P.basaltWet, P.pal.basaltWet, 'stone', 5);
  paintMasonryBlock(g, 0, 33, 0, 207, 67, 255, P.basaltMain, P.pal.basaltMain, 'stone', 5);
  paintMasonryBlock(g, 0, 68, 0, 207, 71, 255, P.ashlarTrim, P.pal.ashlarTrim, 'ashlar', 3);

  // Outer west harbor parapet wall (x = 0..14, y = 72..88)
  g.box(0, 72, 0, 14, 86, 255, P.basaltMain, 'stone');
  g.box(0, 87, 0, 16, 89, 255, P.ashlarTrim, 'ashlar');

  // Stepped masonry buttresses on outer west face via ArchitecturalRelief
  const westFace = wallFrame(g, 'left', 16);
  const stampWest = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => westFace(u0, v0, d0, u1, v1, d1, color, key);
  for (const cz of [64, 192]) {
    steppedPier(stampWest, { center: cz, base: 0, spring: 68, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });
  }

  // Inner chamber face timber rubbing strakes and side culvert arch
  for (const sy of [24, 44, 62]) {
    g.box(206, sy, 0, 209, sy + 3, 255, P.oakDark, 'timber');
  }

  if (withCulvertArch) {
    // Carve recessed side-culvert sluice archway in inner lock wall (x = 186..207, z = 112..144)
    g.clearBox(186, 8, 112, 207, 30, 144);
    const innerFace = wallFrame(g, 'right', 207);
    const stampInner = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => innerFace(u0, v0, d0, u1, v1, d1, color, key);
    archRing(stampInner, {
      center: 128,
      spring: 24,
      radius: 16,
      thickness: 5,
      depth: 4,
      stone: P.ashlarTrim,
      joint: P.pal.mortarDark,
      key: P.ashlarKey,
    });
    // Iron sluice grate bars inside culvert
    for (let gz = 116; gz <= 140; gz += 6) {
      g.box(196, 8, gz, 198, 34, gz + 1, P.ironDark, 'iron');
    }
  }

  // Iron mooring bollards and capstan posts along quay edge
  for (const bz of [48, 128, 208]) {
    g.box(188, 72, bz - 4, 196, 74, bz + 4, P.ashlarKey, 'ashlar');
    g.box(190, 75, bz - 2, 194, 83, bz + 2, P.ironDark, 'iron');
    g.box(189, 84, bz - 3, 195, 86, bz + 3, P.brassGold, 'brass');
  }

  // Harbor lamp post on quay deck
  g.box(140, 72, 125, 146, 78, 131, P.ashlarTrim, 'ashlar');
  g.box(142, 79, 127, 144, 102, 129, P.ironDark, 'iron');
  g.box(140, 103, 125, 146, 108, 131, P.pal.lanternGlow, 'emissive_rune');
  // Quay deck stone paving borders, mooring bollards & timber cargo stacks
  for (let bz = 24; bz <= 232; bz += 48) {
    g.box(16, 95, bz, 124, 96, bz + 4, P.ashlarTrim, 'ashlar');
    g.box(128, 96, bz - 4, 136, 104, bz + 4, P.ironDark, 'iron');
  }
  g.box(24, 96, 36, 56, 110, 68, P.oakMid, 'timber');
  g.box(64, 96, 168, 96, 108, 204, P.oakDark, 'timber');
  g.box(139, 109, 124, 147, 111, 132, P.brassGold, 'brass');

  options.inspectGrid?.(g, withCulvertArch ? 'west_chamber_culvert' : 'west_chamber_plain');
  return buildCraftAssetHandle(`${entryId}_${withCulvertArch ? 'west_chamber_culvert' : 'west_chamber_plain'}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * West half of an 8m-deep transition bay (256 x 112 x 128 => 16m W x 7m H x 8m D).
 */
function buildWestTransitionBay(P, options) {
  const g = new VoxelCraftGrid(256, 112, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  paintMasonryBlock(g, 208, 0, 0, 255, 7, 127, P.basaltWet, P.pal.basaltWet, 'stone', 3);
  paintMasonryBlock(g, 0, 0, 0, 207, 32, 127, P.basaltWet, P.pal.basaltWet, 'stone', 5);
  paintMasonryBlock(g, 0, 33, 0, 207, 67, 127, P.basaltMain, P.pal.basaltMain, 'stone', 5);
  paintMasonryBlock(g, 0, 68, 0, 207, 71, 127, P.ashlarTrim, P.pal.ashlarTrim, 'ashlar', 3);
  g.box(0, 72, 0, 14, 86, 127, P.basaltMain, 'stone');
  g.box(0, 87, 0, 16, 89, 127, P.ashlarTrim, 'ashlar');

  // Heavy bronze-geared lock capstan winch on quay deck
  g.box(156, 72, 52, 180, 77, 76, P.ashlarTrim, 'ashlar');
  g.box(162, 78, 58, 174, 92, 70, P.oakDark, 'timber');
  g.box(160, 82, 56, 176, 86, 72, P.brassGold, 'brass');
  g.box(152, 88, 62, 184, 91, 66, P.oakLight, 'timber');
  g.box(166, 88, 48, 170, 91, 80, P.oakLight, 'timber');

  options.inspectGrid?.(g, 'west_transition_bay');
  return buildCraftAssetHandle(`${entryId}_west_transition_bay`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * West central Lockmaster Gatehouse (256 x 160 x 128 => 16m W x 10m H x 8m D).
 * Houses the lockmaster control room (y = 4.5..8.0m) and pitched slate roof peaking at 10.0m.
 */
function buildWestLockmasterHouse(P, options) {
  const g = new VoxelCraftGrid(256, 160, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Base quay masonry + miter gate recess pocket
  paintMasonryBlock(g, 208, 0, 0, 255, 7, 127, P.basaltWet, P.pal.basaltWet, 'stone', 3);
  paintMasonryBlock(g, 0, 0, 0, 207, 32, 127, P.basaltWet, P.pal.basaltWet, 'stone', 5);
  paintMasonryBlock(g, 0, 33, 0, 207, 67, 127, P.basaltMain, P.pal.basaltMain, 'stone', 5);
  paintMasonryBlock(g, 0, 68, 0, 207, 71, 127, P.ashlarTrim, P.pal.ashlarTrim, 'ashlar', 3);
  // Gate pocket notch along inner wall
  g.clearBox(198, 8, 20, 207, 67, 108);

  // Lockmaster Gatehouse walls (x = 24..148, z = 8..119, y = 72..126)
  g.box(24, 72, 8, 148, 126, 119, P.basaltMain, 'stone');
  g.clearBox(36, 72, 20, 136, 122, 107);

  // Ashlar quoins & timber eaves band
  for (let y = 74; y < 120; y += 10) {
    g.box(24, y, 8, 32, y + 6, 16, P.ashlarTrim, 'ashlar');
    g.box(140, y, 8, 148, y + 6, 16, P.ashlarTrim, 'ashlar');
    g.box(24, y, 111, 32, y + 6, 119, P.ashlarTrim, 'ashlar');
    g.box(140, y, 111, 148, y + 6, 119, P.ashlarTrim, 'ashlar');
  }
  g.box(22, 123, 6, 150, 127, 121, P.oakDark, 'timber');

  // Doorway onto quay deck (east face x = 136..148, z = 50..78, y = 72..112)
  g.clearBox(134, 72, 50, 150, 110, 78);
  const eastWall = wallFrame(g, 'right', 148);
  const stampEast = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => eastWall(u0, v0, d0, u1, v1, d1, color, key);
  archRing(stampEast, {
    center: 64,
    spring: 98,
    radius: 14,
    thickness: 5,
    depth: 4,
    stone: P.ashlarTrim,
    joint: P.pal.mortarDark,
    key: P.ashlarKey,
  });

  // Observation windows overlooking north & south lock chambers
  g.clearBox(68, 88, 6, 104, 114, 22);
  g.clearBox(68, 88, 105, 104, 114, 121);
  g.box(85, 88, 9, 87, 114, 13, P.oakMid, 'timber');
  g.box(85, 88, 114, 87, 114, 118, P.oakMid, 'timber');

  // Pitched slate hip roof (y = 128..154) + ridge + brass finial (y = 159 => 10.0m)
  const roofH = 26;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    const rx0 = Math.round(18 + t * 50);
    const rx1 = Math.round(154 - t * 50);
    const rz0 = Math.round(2 + t * 56);
    const rz1 = Math.round(125 - t * 56);
    const y = 128 + dy;
    if (rx0 <= rx1 && rz0 <= rz1) {
      g.box(rx0, y, rz0, rx1, y, Math.min(rz1, rz0 + 4), P.slateTile, 'tile');
      g.box(rx0, y, Math.max(rz0, rz1 - 4), rx1, y, rz1, P.slateTile, 'tile');
      g.box(rx0, y, rz0, Math.min(rx1, rx0 + 4), y, rz1, P.slateTile, 'tile');
      g.box(Math.max(rx0, rx1 - 4), y, rz0, rx1, y, rz1, P.slateTile, 'tile');
    }
  }
  g.box(68, 154, 61, 104, 156, 66, P.ridgeTile, 'tile');
  g.box(85, 156, 63, 87, 159, 64, P.brassGold, 'brass');

  // Signal lantern over doorway
  g.box(149, 114, 62, 155, 116, 66, P.ironDark, 'iron');
  g.box(151, 106, 56, 155, 114, 72, P.pal.lanternGlow, 'emissive_rune');
  g.box(96, 106, 118, 128, 118, 122, P.pal.lanternGlow, 'emissive_rune');

  options.inspectGrid?.(g, 'west_lockmaster_house');
  return buildCraftAssetHandle(`${entryId}_west_lockmaster_house`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Kinetic twin miter gate assembly (96 x 64 x 28 => 6.0m W x 4.0m H x 1.75m D).
 * Slight chevron miter angle pointing upstream, timber planking with iron straps and brass pivots.
 */
function buildMiterGatePair(nodeName, P, options) {
  const g = new VoxelCraftGrid(96, 64, 28, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  for (let x = 0; x < 96; x += 1) {
    const distFromCenter = Math.abs(x - 47.5);
    const zCenter = Math.round(20 - (distFromCenter / 48) * 14);
    g.box(x, 0, zCenter - 2, x, 58, zCenter + 2, P.oakDark, 'timber');
    for (const ry of [6, 22, 38, 54]) {
      g.box(x, ry, zCenter - 3, x, ry + 2, zCenter + 3, P.ironDark, 'iron');
    }
    // Top footbridge plankwalk along gate crest
    g.box(x, 59, zCenter - 3, x, 61, zCenter + 3, P.oakLight, 'timber');
  }
  // Vertical heel posts with brass pintle collars
  g.box(0, 0, 3, 5, 63, 10, P.ironDark, 'iron');
  g.box(90, 0, 3, 95, 63, 10, P.ironDark, 'iron');
  g.box(0, 56, 2, 6, 60, 11, P.brassGold, 'brass');
  g.box(89, 56, 2, 95, 60, 11, P.brassGold, 'brass');

  options.inspectGrid?.(g, nodeName);
  return buildCraftAssetHandle(`${entryId}_${nodeName}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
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
    const [ox, oy, oz] = part.localOffset;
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

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_lockhouse_entry_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 4.5, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 4.5, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.2, y: 4.5, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_lockmaster_control_desk',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -8.5, y: 4.5, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -10.5, y: 4.5, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -8.2, y: 4.5, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_miter_gate_south_control',
    part: 'kp_lock_miter_gates_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 4.5, z: -50.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.5, y: 4.5, z: -52.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 4.5, z: -50.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_miter_gate_mid_control',
    part: 'kp_lock_miter_gates_mid',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 4.5, z: 1.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.5, y: 4.5, z: 0.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 4.5, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_miter_gate_north_control',
    part: 'kp_lock_miter_gates_north',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 4.5, z: 50.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -4.5, y: 4.5, z: 52.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 4.5, z: 50.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_south_chamber_water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.2, y: 4.5, z: -28.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.5, y: 4.5, z: -28.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 4.5, z: -28.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_north_chamber_water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -5.2, y: 4.5, z: 26.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.5, y: 4.5, z: 26.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.5, y: 4.5, z: 26.0 }), yaw: -Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'lockhouse_entry_door', kind: 'door', socket: 'sock_lockhouse_entry_door', at: Object.freeze([-7.0, 4.5, 0.0]) }),
    Object.freeze({ id: 'lockmaster_control_desk', kind: 'station', socket: 'sock_lockmaster_control_desk', at: Object.freeze([-10.5, 4.5, 0.0]), domain: 'lock_control' }),
    Object.freeze({ id: 'miter_gate_south_control', kind: 'control', socket: 'sock_miter_gate_south_control', node: 'kp_lock_miter_gates_south', at: Object.freeze([-4.5, 4.5, -52.0]) }),
    Object.freeze({ id: 'miter_gate_mid_control', kind: 'control', socket: 'sock_miter_gate_mid_control', node: 'kp_lock_miter_gates_mid', at: Object.freeze([-4.5, 4.5, 0.0]) }),
    Object.freeze({ id: 'miter_gate_north_control', kind: 'control', socket: 'sock_miter_gate_north_control', node: 'kp_lock_miter_gates_north', at: Object.freeze([-4.5, 4.5, 52.0]) }),
    Object.freeze({ id: 'south_chamber_water_draw', kind: 'water', socket: 'sock_south_chamber_water_draw', at: Object.freeze([-3.5, 4.5, -28.0]) }),
    Object.freeze({ id: 'north_chamber_water_draw', kind: 'water', socket: 'sock_north_chamber_water_draw', at: Object.freeze([-3.5, 4.5, 26.0]) }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const useAlt = isAlternateFinish(options.layout);
  const P = makePainters(useAlt);

  const westChamberPlain = buildWestChamberBay(P, options, false);
  const westChamberCulvert = buildWestChamberBay(P, options, true);
  const westTrans = buildWestTransitionBay(P, options);
  const westHouse = buildWestLockmasterHouse(P, options);
  const miterSouth = buildMiterGatePair('kp_lock_miter_gates_south', P, options);

  const specs = [
    // South approach & south chamber bays
    { name: 'lock_w_s_52', localOffset: [-8, 0, -52], handle: westChamberPlain },
    { name: 'lock_e_s_52', localOffset: [8, 0, -52], handle: transformPartHandle(westChamberPlain, `${entryId}_e_s_52`, true) },
    { name: 'lock_w_s_36', localOffset: [-8, 0, -36], handle: westChamberCulvert },
    { name: 'lock_e_s_36', localOffset: [8, 0, -36], handle: transformPartHandle(westChamberCulvert, `${entryId}_e_s_36`, true) },
    { name: 'lock_w_s_20', localOffset: [-8, 0, -20], handle: transformPartHandle(westChamberPlain, `${entryId}_w_s_20`, false) },
    { name: 'lock_e_s_20', localOffset: [8, 0, -20], handle: transformPartHandle(westChamberPlain, `${entryId}_e_s_20`, true) },
    // Mid transition & lockmaster house
    { name: 'lock_w_s_08', localOffset: [-8, 0, -8], handle: westTrans },
    { name: 'lock_e_s_08', localOffset: [8, 0, -8], handle: transformPartHandle(westTrans, `${entryId}_e_s_08`, true) },
    { name: 'lock_w_mid_00', localOffset: [-8, 0, 0], handle: westHouse },
    { name: 'lock_e_mid_00', localOffset: [8, 0, 0], handle: transformPartHandle(westTrans, `${entryId}_e_mid_00`, true) },
    { name: 'lock_w_n_08', localOffset: [-8, 0, 8], handle: transformPartHandle(westTrans, `${entryId}_w_n_08`, false, true) },
    { name: 'lock_e_n_08', localOffset: [8, 0, 8], handle: transformPartHandle(westTrans, `${entryId}_e_n_08`, true, true) },
    // North chamber & river head bays
    { name: 'lock_w_n_20', localOffset: [-8, 0, 20], handle: transformPartHandle(westChamberPlain, `${entryId}_w_n_20`, false, true) },
    { name: 'lock_e_n_20', localOffset: [8, 0, 20], handle: transformPartHandle(westChamberPlain, `${entryId}_e_n_20`, true, true) },
    { name: 'lock_w_n_36', localOffset: [-8, 0, 36], handle: transformPartHandle(westChamberCulvert, `${entryId}_w_n_36`, false, true) },
    { name: 'lock_e_n_36', localOffset: [8, 0, 36], handle: transformPartHandle(westChamberCulvert, `${entryId}_e_n_36`, true, true) },
    { name: 'lock_w_n_52', localOffset: [-8, 0, 52], handle: transformPartHandle(westChamberPlain, `${entryId}_w_n_52`, false, true) },
    { name: 'lock_e_n_52', localOffset: [8, 0, 52], handle: transformPartHandle(westChamberPlain, `${entryId}_e_n_52`, true, true) },
    // 3 kinetic miter gate pairs
    { name: 'kp_lock_miter_gates_south', localOffset: [0, 0.5, -52], handle: miterSouth, isKinetic: true },
    { name: 'kp_lock_miter_gates_mid', localOffset: [0, 0.5, 0], handle: transformPartHandle(miterSouth, `${entryId}_kp_mid`, false), isKinetic: true },
    { name: 'kp_lock_miter_gates_north', localOffset: [0, 0.5, 52], handle: transformPartHandle(miterSouth, `${entryId}_kp_north`, false), isKinetic: true },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: Boolean(s.isKinetic),
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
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
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: { assetId: entryId, landmarkId: megacity.landmarkId, voxelSizeMeters: VS },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    assetId: entryId,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    buildingMeta,
    interiorMeta: {
      variantKey: options.layout?.variantKey ?? null,
      floors: buildingMeta.floors,
      interiorDepth: megacity.interiorDepth,
    },
    fluidContainers,
    fluidSources,
    hydroRotors,
    kineticParts,
    interactionSockets,
    atomicSpec,
    megacity,
    glassPanes: [],
    clothParts: [],
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  bounds,
  buildingMeta,
  roomKit,
  fluidContainers,
  fluidSources,
  hydroRotors,
  kineticParts,
  interactionSockets,
  atomicSpec,
  megacity,
  buildVisual,
});
