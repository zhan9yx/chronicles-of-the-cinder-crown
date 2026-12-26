/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l04_west_wharf_crane_yard.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L04
 * West Wharf Crane Yard and Graving Drydock (西码头重型吊机与干船坞) - Zone A / Tier 0.
 *
 * Envelope: 64m (W) x 48m (D) x 14m (H), base datum +2.0m, peak elevation +16.0m.
 * Decomposed on the 4.0m bay grid (4x3 grid of 16m bays) with a stepped stone graving
 * drydock basin (closedShell: true, initialMass: 0, zero static water voxels),
 * timber-framed shipwright rigging sheds, drydock pump house, and kinetic heavy wharf
 * crane jib (270 deg sweep).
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

export const id = 'l04_west_wharf_crane_yard';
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
  basaltWet: 0x49515b,
  basaltMain: 0x57606a,
  ashlarTrim: 0x67707a,
  ashlarKey: 0x727b86,
  mortarDark: 0x3e454e,
  oakDark: 0x5d4633,
  oakMid: 0x6b523d,
  oakLight: 0x785c44,
  slateTile: 0x525b67,
  ridgeTile: 0x825547,
  ironDark: 0x333940,
  brassGold: 0xbe9750,
  lanternGlow: 0xffb366,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -32.0, y: 0.0, z: -24.0 }),
  max: Object.freeze({ x: 32.0, y: 14.0, z: 24.0 }),
});

export const buildingMeta = Object.freeze({
  id,
  nameEn: 'West Wharf Crane Yard and Graving Drydock',
  nameZh: '西码头重型吊机与干船坞',
  tierId: 'Tier 0',
  zoneId: 'Zone A',
  stories: 2,
  footprintM: Object.freeze({ w: 64.0, d: 48.0, h: 14.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Wharf Quay, Pump House & Rigging Shed', floorY: 4.0, ceilingHeightM: 4.5 }),
    Object.freeze({ floorId: 1, name: 'Rigging Loft & Crane Winch Deck', floorY: 8.5, ceilingHeightM: 3.5 }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_west_wharf_drydock_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 2400000,
    spillRimY: 4.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'caisson_gate', kind: 'inlet', localPos: Object.freeze({ x: -8.0, y: 2.0, z: -20.0 }), normal: Object.freeze({ x: 0, y: 0, z: -1 }), radiusM: 3.5 }),
      Object.freeze({ id: 'flood_culvert', kind: 'inlet', localPos: Object.freeze({ x: -16.0, y: 1.25, z: 0.0 }), normal: Object.freeze({ x: 1, y: 0, z: 0 }), radiusM: 0.9 }),
      Object.freeze({ id: 'pump_drain', kind: 'outlet', localPos: Object.freeze({ x: -8.0, y: 0.75, z: 12.0 }), normal: Object.freeze({ x: 0, y: 0, z: 1 }), radiusM: 0.75 }),
      Object.freeze({ id: 'basin_open_top', kind: 'open_top', localPos: Object.freeze({ x: -8.0, y: 4.0, z: -2.0 }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 8.0 }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_west_wharf_crane_jib',
    node: 'kp_west_wharf_crane_jib',
    mode: 'actuator',
    driveMode: 'slewing_crane',
    axis: Object.freeze([0, 1, 0]),
    sweepDeg: 270.0,
    pivot: Object.freeze({ x: 8.0, y: 4.0, z: -8.0 }),
    description: 'Heavy timber-and-iron slewing drydock crane jib serving the graving basin and east cargo apron.',
  }),
]);

export const megacity = Object.freeze({
  landmarkId: 'L04',
  zoneId: 'Zone A',
  tierId: 'Tier 0',
  centerCoordM: Object.freeze({ x: -240.0, y: 2.0, z: 184.0 }),
  envelopeM: Object.freeze({ w: 64.0, d: 48.0, h: 14.0 }),
  peakElevationYM: 16.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-04']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V2', 'V6']),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([64.0, 14.0, 48.0]),
      options: Object.freeze(['plan_l04_drydock']),
    }),
    Object.freeze({
      id: 'slot_wharf_masonry',
      kind: 'wall',
      at: Object.freeze([24.0, 4.0, 4.0]),
      yaw: 0,
      sizeM: Object.freeze([0.5, 4.0, 8.0]),
      options: Object.freeze(['mat_wharf_basalt', 'mat_wharf_weathered']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'plan_l04_drydock',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'drydock_pump_house',
          floorId: 0,
          floorY: 4.0,
          ceiling: 4.5,
          kind: 'pump_house',
          x: -8.0,
          z: 16.0,
          hx: 6.0,
          hz: 5.0,
        }),
        Object.freeze({
          roomId: 'north_quay_apron',
          floorId: 0,
          floorY: 4.0,
          ceiling: 4.5,
          kind: 'quay_apron',
          x: 8.0,
          z: 16.0,
          hx: 8.0,
          hz: 5.0,
        }),
        Object.freeze({
          roomId: 'shipwright_rigging_hall',
          floorId: 0,
          floorY: 4.0,
          ceiling: 4.5,
          kind: 'workshop',
          x: 24.0,
          z: 8.0,
          hx: 6.0,
          hz: 12.0,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'conn_pump_apron',
          kind: 'doorway',
          from: 'drydock_pump_house',
          to: 'north_quay_apron',
          points: Object.freeze([
            Object.freeze([-2.5, 4.0, 16.0]),
            Object.freeze([1.0, 4.0, 16.0]),
          ]),
        }),
        Object.freeze({
          id: 'conn_apron_rigging',
          kind: 'doorway',
          from: 'north_quay_apron',
          to: 'shipwright_rigging_hall',
          points: Object.freeze([
            Object.freeze([15.5, 4.0, 16.0]),
            Object.freeze([18.5, 4.0, 16.0]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'tgt_pump_house', kind: 'pump_console', at: Object.freeze([-8.0, 4.0, 16.0]) }),
        Object.freeze({ id: 'tgt_quay_apron', kind: 'cargo_staging', at: Object.freeze([8.0, 4.0, 16.0]) }),
        Object.freeze({ id: 'tgt_rigging_hall', kind: 'shipwright_bench', at: Object.freeze([24.0, 4.0, 8.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'slot_wharf_masonry', roomId: 'shipwright_rigging_hall' }),
      ]),
    }),
    Object.freeze({ id: 'mat_wharf_basalt', kind: 'wall', material: 'stone' }),
    Object.freeze({ id: 'mat_wharf_weathered', kind: 'wall', material: 'ashlar' }),
  ]),
});

function isAlternateFinish(layout) {
  if (!layout) return false;
  if (Array.isArray(layout.slots)) {
    const slot = layout.slots.find((s) => s.id === 'slot_wharf_masonry');
    if (slot && slot.variantId === 'mat_wharf_weathered') return true;
  }
  return typeof layout.variantKey === 'string' && layout.variantKey.includes('mat_wharf_weathered');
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
 * Stepped West Graving Drydock Quay Wall (256 x 96 x 256 => 16m W x 6m H x 16m D).
 * West half = solid quay deck (y = 4.0m); East half = stepped drydock altar benches descending to dry floor.
 */
function buildDrydockQuayWall(P, options, withFloodArch) {
  const g = new VoxelCraftGrid(256, 96, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid outer quay deck (x = 0..175, y = 0..63 => 4.0m)
  paintMasonryBlock(g, 0, 0, 0, 175, 28, 255, P.basaltWet, P.pal.basaltWet, 'stone', 5);
  paintMasonryBlock(g, 0, 29, 0, 175, 59, 255, P.basaltMain, P.pal.basaltMain, 'stone', 5);
  paintMasonryBlock(g, 0, 60, 0, 175, 63, 255, P.ashlarTrim, P.pal.ashlarTrim, 'ashlar', 3);

  // Stepped drydock altar benches descending east into basin (x = 176..255)
  paintMasonryBlock(g, 176, 0, 0, 255, 7, 255, P.basaltWet, P.pal.basaltWet, 'stone', 3);
  g.box(176, 8, 0, 200, 44, 255, P.basaltMain, 'stone');
  g.box(176, 45, 0, 202, 47, 255, P.ashlarTrim, 'ashlar');
  g.box(201, 8, 0, 224, 26, 255, P.basaltMain, 'stone');
  g.box(201, 27, 0, 226, 29, 255, P.ashlarTrim, 'ashlar');

  // Outer stepped buttresses on west face
  const westFace = wallFrame(g, 'left', 16);
  const stampWest = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => westFace(u0, v0, d0, u1, v1, d1, color, key);
  steppedPier(stampWest, { center: 64, base: 0, spring: 60, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });
  steppedPier(stampWest, { center: 192, base: 0, spring: 60, half: 14, stone: P.basaltMain, trim: P.ashlarTrim });

  if (withFloodArch) {
    // Recessed flood culvert arch on inner drydock face
    g.clearBox(156, 8, 112, 226, 30, 144);
    const innerFace = wallFrame(g, 'right', 175);
    const stampInner = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => innerFace(u0, v0, d0, u1, v1, d1, color, key);
    archRing(stampInner, {
      center: 128,
      spring: 22,
      radius: 16,
      thickness: 5,
      depth: 4,
      stone: P.ashlarTrim,
      joint: P.pal.mortarDark,
      key: P.ashlarKey,
    });
  }

  // Iron bollards & oak timber cribbing stacks on quay deck
  for (const bz of [48, 208]) {
    g.box(150, 64, bz - 4, 158, 66, bz + 4, P.ashlarKey, 'ashlar');
    g.box(152, 67, bz - 2, 156, 75, bz + 2, P.ironDark, 'iron');
    g.box(151, 76, bz - 3, 157, 78, bz + 3, P.brassGold, 'brass');
  }

  options.inspectGrid?.(g, withFloodArch ? 'drydock_wall_culvert' : 'drydock_wall_plain');
  return buildCraftAssetHandle(`${entryId}_${withFloodArch ? 'drydock_wall_culvert' : 'drydock_wall_plain'}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Graving Drydock Center Basin Floor with Oak Keel Blocks (256 x 64 x 256 => 16m W x 4m H x 16m D).
 * Zero static water voxels; solid dry stone floor with drainage channel and keel cribbing.
 */
function buildDrydockBasinFloor(P, options, withCaissonSill) {
  const g = new VoxelCraftGrid(256, 64, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  paintMasonryBlock(g, 0, 0, 0, 255, 7, 255, P.basaltWet, P.pal.basaltWet, 'stone', 3);
  // Central dry drainage gutter recessed in stone floor
  g.clearBox(122, 5, 0, 134, 7, 255);
  // Row of heavy oak keel blocks along centerline
  for (let z = 32; z <= 224; z += 48) {
    g.box(106, 8, z - 8, 150, 16, z + 8, P.oakDark, 'timber');
    g.box(112, 17, z - 6, 144, 22, z + 6, P.oakMid, 'timber');
    g.box(106, 8, z - 9, 150, 10, z - 8, P.ironDark, 'iron');
  }

  if (withCaissonSill) {
    // Timber-and-iron caisson gate sill closing south harbor mouth of drydock
    g.box(0, 8, 8, 255, 58, 24, P.oakDark, 'timber');
    for (const ry of [14, 30, 46, 56]) {
      g.box(0, ry, 6, 255, ry + 2, 26, P.ironDark, 'iron');
    }
    g.box(0, 59, 6, 255, 62, 26, P.oakLight, 'timber');
  }

  options.inspectGrid?.(g, withCaissonSill ? 'drydock_caisson_sill' : 'drydock_basin_floor');
  return buildCraftAssetHandle(`${entryId}_${withCaissonSill ? 'drydock_caisson_sill' : 'drydock_basin_floor'}`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Drydock Pump House on North Headwall (256 x 160 x 256 => 16m W x 10m H x 16m D).
 */
function buildPumpHouse(P, options) {
  const g = new VoxelCraftGrid(256, 160, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid quay headwall foundation (y = 0..63 => 4.0m)
  paintMasonryBlock(g, 0, 0, 0, 255, 28, 255, P.basaltWet, P.pal.basaltWet, 'stone', 5);
  paintMasonryBlock(g, 0, 29, 0, 255, 59, 255, P.basaltMain, P.pal.basaltMain, 'stone', 5);
  paintMasonryBlock(g, 0, 60, 0, 255, 63, 255, P.ashlarTrim, P.pal.ashlarTrim, 'ashlar', 3);

  // Pump house masonry walls (x = 24..231, z = 48..224, y = 64..126)
  g.box(24, 64, 48, 231, 126, 224, P.basaltMain, 'stone');
  g.clearBox(38, 64, 62, 217, 122, 210);

  // Arched portal facing east quay apron + arched windows facing drydock basin
  g.clearBox(215, 64, 110, 233, 108, 146);
  g.clearBox(76, 82, 46, 112, 112, 64);
  g.clearBox(144, 82, 46, 180, 112, 64);
  const southFace = wallFrame(g, 'rear', 48);
  const stampSouth = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => southFace(u0, v0, d0, u1, v1, d1, color, key);
  for (const cx of [94, 162]) {
    archRing(stampSouth, {
      center: cx,
      spring: 96,
      radius: 18,
      thickness: 5,
      depth: 4,
      stone: P.ashlarTrim,
      joint: P.pal.mortarDark,
      key: P.ashlarKey,
    });
  }

  // Pitched slate gable roof (y = 127..156)
  for (let dy = 0; dy <= 28; dy += 1) {
    const zIn = Math.round(dy * 3.1);
    const rz0 = 42 + zIn;
    const rz1 = 230 - zIn;
    if (rz0 <= rz1) {
      g.box(18, 127 + dy, rz0, 237, 127 + dy, Math.min(rz1, rz0 + 4), P.slateTile, 'tile');
      g.box(18, 127 + dy, Math.max(rz0, rz1 - 4), 237, 127 + dy, rz1, P.slateTile, 'tile');
    }
  }
  g.box(18, 155, 133, 237, 158, 139, P.ridgeTile, 'tile');

  options.inspectGrid?.(g, 'drydock_pump_house');
  return buildCraftAssetHandle(`${entryId}_drydock_pump_house`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Shipwright Timber Framing & Rigging Shed Bay (256 x 160 x 256 => 16m W x 10m H x 16m D).
 */
function buildRiggingShedBay(P, options) {
  const g = new VoxelCraftGrid(256, 160, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stone wharf plinth (y = 0..63 => 4.0m)
  paintMasonryBlock(g, 0, 0, 0, 255, 28, 255, P.basaltWet, P.pal.basaltWet, 'stone', 5);
  paintMasonryBlock(g, 0, 29, 0, 255, 59, 255, P.basaltMain, P.pal.basaltMain, 'stone', 5);
  paintMasonryBlock(g, 0, 60, 0, 255, 63, 255, P.ashlarTrim, P.pal.ashlarTrim, 'ashlar', 3);

  // Heavy oak timber columns & bracing (open west side toward crane yard, stone back east wall)
  g.box(212, 64, 0, 236, 128, 255, P.basaltMain, 'stone');
  for (const cz of [24, 128, 232]) {
    g.box(32, 64, cz - 5, 42, 128, cz + 5, P.oakDark, 'timber');
    g.box(34, 118, cz - 3, 212, 126, cz + 3, P.oakMid, 'timber');
  }
  g.box(30, 124, 0, 44, 130, 255, P.oakDark, 'timber');

  // Pitched slate roof (y = 131..158)
  for (let dy = 0; dy <= 26; dy += 1) {
    const xIn = Math.round(dy * 3.8);
    const rx0 = 24 + xIn;
    const rx1 = 244 - xIn;
    if (rx0 <= rx1) {
      g.box(rx0, 131 + dy, 0, Math.min(rx1, rx0 + 4), 131 + dy, 255, P.slateTile, 'tile');
      g.box(Math.max(rx0, rx1 - 4), 131 + dy, 0, rx1, 131 + dy, 255, P.slateTile, 'tile');
    }
  }
  g.box(131, 157, 0, 137, 159, 255, P.ridgeTile, 'tile');

  // Hanging brass shipyard lantern
  g.box(44, 114, 126, 54, 116, 130, P.ironDark, 'iron');
  g.box(48, 104, 116, 53, 116, 140, P.pal.lanternGlow, 'emissive_rune');
  g.box(48, 104, 48, 53, 116, 72, P.pal.lanternGlow, 'emissive_rune');
  g.box(48, 104, 184, 53, 116, 208, P.pal.lanternGlow, 'emissive_rune');

  options.inspectGrid?.(g, 'rigging_shed_bay');
  return buildCraftAssetHandle(`${entryId}_rigging_shed_bay`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Kinetic Heavy Wharf Crane Jib (208 x 160 x 48 => 13m reach x 10m H x 3m W).
 * Mounted at y = 4.0m quay deck => peaks at 14.0m local (+16.0m world).
 */
function buildWharfCraneJib(P, options) {
  const g = new VoxelCraftGrid(208, 160, 48, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Heavy turntable base & timber kingpost mast
  g.box(56, 0, 12, 84, 12, 36, P.ironDark, 'iron');
  g.box(64, 12, 18, 76, 114, 30, P.oakDark, 'timber');
  g.box(62, 110, 16, 78, 118, 32, P.brassGold, 'brass');

  // Rear counterweight ballast
  g.box(6, 22, 12, 60, 48, 36, P.oakMid, 'timber');
  g.box(10, 26, 14, 44, 44, 34, P.basaltMain, 'stone');

  // Long cantilevered jib reaching over drydock basin (x = 70..202, y = 30..154)
  for (let step = 0; step <= 130; step += 1) {
    const x = 70 + step;
    const y = Math.round(30 + step * 0.94);
    g.box(x, y, 19, x + 2, y + 6, 29, P.oakMid, 'timber');
    if (step % 18 === 0) {
      g.box(x, y - 1, 18, x + 3, y + 7, 30, P.ironDark, 'iron');
    }
  }
  for (let step = 0; step <= 130; step += 1) {
    const x = 70 + step;
    const y = Math.round(114 + (step / 130) * 38);
    g.box(x, y, 23, x + 1, y + 2, 25, P.ironDark, 'iron');
  }
  // Winch chain + heavy brass sheave & iron hook
  g.box(198, 80, 23, 201, 150, 25, P.ironDark, 'iron');
  g.box(195, 72, 20, 204, 80, 28, P.brassGold, 'brass');
  g.box(197, 62, 22, 202, 72, 26, P.ironDark, 'iron');

  options.inspectGrid?.(g, 'kp_west_wharf_crane_jib');
  return buildCraftAssetHandle(`${entryId}_kp_west_wharf_crane_jib`, (g.dimX > 96 || g.dimY > 96 || g.dimZ > 96) ? _pbDownsampleGridSmart(g, 2) : g, {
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
    id: 'sock_pumphouse_entry_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.0, y: 4.0, z: 16.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.0, y: 4.0, z: 16.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.2, y: 4.0, z: 16.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_wharf_crane_control',
    part: 'kp_west_wharf_crane_jib',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 10.0, y: 4.0, z: -6.0 }), yaw: -Math.PI * 0.75 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 4.0, z: -8.0 }), yaw: -Math.PI * 0.75 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 10.2, y: 4.0, z: -5.8 }), yaw: Math.PI * 0.25 }),
  }),
  Object.freeze({
    id: 'sock_drydock_water_draw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 4.0, z: 14.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 4.0, z: 12.0 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 4.0, z: 14.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_rigging_bench_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 22.0, y: 4.0, z: 8.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 24.0, y: 4.0, z: 8.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 21.8, y: 4.0, z: 8.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_quay_cargo_pad',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 4.0, z: 14.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 4.0, z: 16.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 8.0, y: 4.0, z: 13.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_pump_console_control',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.2, y: 4.0, z: 16.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 4.0, z: 16.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 4.0, z: 16.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_rigging_shed_light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 18.2, y: 4.0, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 20.0, y: 6.5, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 18.0, y: 4.0, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'pumphouse_entry_door', kind: 'door', socket: 'sock_pumphouse_entry_door', at: Object.freeze([-1.0, 4.0, 16.0]) }),
    Object.freeze({ id: 'wharf_crane_control', kind: 'control', socket: 'sock_wharf_crane_control', node: 'kp_west_wharf_crane_jib', at: Object.freeze([8.0, 4.0, -8.0]) }),
    Object.freeze({ id: 'drydock_water_draw', kind: 'water', socket: 'sock_drydock_water_draw', at: Object.freeze([-8.0, 4.0, 12.0]) }),
    Object.freeze({ id: 'rigging_bench_station', kind: 'station', socket: 'sock_rigging_bench_station', at: Object.freeze([24.0, 4.0, 8.0]), domain: 'shipwright' }),
    Object.freeze({ id: 'quay_cargo_pad', kind: 'cargo', socket: 'sock_quay_cargo_pad', at: Object.freeze([8.0, 4.0, 16.0]), accepts: Object.freeze(['cargo', 'supplies', 'cargo_crate', 'crate', 'barrel', 'wine_barrel', 'ale_cask', 'grain_sack', 'burlap_sack', 'parcel', 'rope_coil']), clearanceM: Object.freeze([2.0, 2.0, 2.0]) }),
    Object.freeze({ id: 'pump_console_control', kind: 'control', socket: 'sock_pump_console_control', at: Object.freeze([-8.0, 4.0, 16.0]) }),
    Object.freeze({ id: 'rigging_shed_light', kind: 'light', socket: 'sock_rigging_shed_light', at: Object.freeze([20.0, 7.0, 0.0]) }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const useAlt = isAlternateFinish(options.layout);
  const P = makePainters(useAlt);

  const wallPlain = buildDrydockQuayWall(P, options, false);
  const wallCulvert = buildDrydockQuayWall(P, options, true);
  const basinFloor = buildDrydockBasinFloor(P, options, false);
  const caissonSill = buildDrydockBasinFloor(P, options, true);
  const pumpHouse = buildPumpHouse(P, options);
  const riggingShed = buildRiggingShedBay(P, options);
  const craneJib = buildWharfCraneJib(P, options);

  const specs = [
    // Column 0 (x = -24): West drydock quay wall
    { name: 'wharf_w_s', localOffset: [-24, 0, -16], handle: wallPlain },
    { name: 'wharf_w_c', localOffset: [-24, 0, 0], handle: wallCulvert },
    { name: 'wharf_w_n', localOffset: [-24, 0, 16], handle: transformPartHandle(wallPlain, `${entryId}_w_n`, false, true) },
    // Column 1 (x = -8): Drydock basin & north pump house
    { name: 'drydock_s_caisson', localOffset: [-8, 0, -16], handle: caissonSill },
    { name: 'drydock_c_basin', localOffset: [-8, 0, 0], handle: basinFloor },
    { name: 'drydock_n_pumphouse', localOffset: [-8, 0, 16], handle: pumpHouse },
    // Column 2 (x = +8): East drydock quay wall & crane apron
    { name: 'wharf_e_s', localOffset: [8, 0, -16], handle: transformPartHandle(wallPlain, `${entryId}_e_s`, true) },
    { name: 'wharf_e_c', localOffset: [8, 0, 0], handle: transformPartHandle(wallPlain, `${entryId}_e_c`, true) },
    { name: 'wharf_e_n', localOffset: [8, 0, 16], handle: transformPartHandle(wallPlain, `${entryId}_e_n`, true, true) },
    // Column 3 (x = +24): Shipwright timber rigging shed row
    { name: 'rigging_shed_s', localOffset: [24, 0, -16], handle: riggingShed },
    { name: 'rigging_shed_c', localOffset: [24, 0, 0], handle: transformPartHandle(riggingShed, `${entryId}_shed_c`, false) },
    { name: 'rigging_shed_n', localOffset: [24, 0, 16], handle: transformPartHandle(riggingShed, `${entryId}_shed_n`, false, true) },
    // Kinetic heavy wharf crane jib
    { name: 'kp_west_wharf_crane_jib', localOffset: [8, 4, -8], handle: craneJib, isKinetic: true },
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
