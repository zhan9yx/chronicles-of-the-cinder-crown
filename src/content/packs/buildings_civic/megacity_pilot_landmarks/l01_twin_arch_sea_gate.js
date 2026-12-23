/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l01_twin_arch_sea_gate.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L01
 * Twin-Arch Sea Gate - Zone A / Tier 0.
 *
 * Envelope: 32m (W) x 16m (D) x 24m (H), peak elevation +24.0m.
 * Wave-25D Upgrade (MegaFacadeCraftV2):
 * - Deep 3D stepped side buttresses, alternating warm limestone quoins, and
 *   two tiers of recessed arched arrow-slit embrasures on +X/-X faces.
 * - Strictly orthogonal masonry courses (plane: 'xy' / 'zy' / 'xz' ONLY; zero
 *   diagonal x+z or barcode striping).
 * - Distinct FRONT (+Z seaward triumphal gate) vs BACK (-Z harborward gatehouse
 *   with cantilevered oak hoist balcony, shuttered watch windows, and brackets).
 * - Multi-hue coastal palette (>= 6 hue buckets): coastal basalt, warm dressed
 *   limestone, teal-slate tile, terracotta ridges, oak timber, aged bronze/brass,
 *   wrought iron, subtle sea-moss wetline, and amber beacon braziers.
 * - Dressed central parapet deck: staggered flagstone walkway, timber winches,
 *   asymmetric harbor jib crane, crenellated parapets, and glowing braziers.
 * - Zero static water voxels; zero three imports; zero top-level sync builds.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { archRing } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l01_twin_arch_sea_gate';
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
  'foliage',
  'emissive_rune',
]);

// Crisp coastal basalt + warm dressed limestone + slate/terracotta/bronze/oak palette
const PAL_PRIMARY = Object.freeze({
  basaltWet: 0x3d4652,
  basaltMain: 0x4f5a67,
  basaltMid: 0x5c6876,
  limestoneWarm: 0xcabaa0,
  limestoneTrim: 0xdfd2ba,
  limestoneShadow: 0xa2937b,
  mortarDark: 0x363d46,
  slateTile: 0x3a4d5c,
  slateLight: 0x4b6070,
  terracotta: 0x9b4834,
  oakDark: 0x563c27,
  oakMid: 0x735035,
  oakLight: 0x8e6746,
  ironDark: 0x2b3138,
  brassGold: 0xc59a45,
  mossAccent: 0x4b6344,
  beaconGlow: 0xffa03b,
});

const PAL_WEATHERED = Object.freeze({
  basaltWet: 0x414b57,
  basaltMain: 0x55606d,
  basaltMid: 0x626f7d,
  limestoneWarm: 0xc2b298,
  limestoneTrim: 0xd6c9b1,
  limestoneShadow: 0x988972,
  mortarDark: 0x3a414a,
  slateTile: 0x415565,
  slateLight: 0x526878,
  terracotta: 0xa6503b,
  oakDark: 0x5b402a,
  oakMid: 0x78553a,
  oakLight: 0x946c4b,
  ironDark: 0x2f353d,
  brassGold: 0xcb9f4b,
  mossAccent: 0x526b4a,
  beaconGlow: 0xffad52,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -16.0, y: 0.0, z: -8.0 }),
  max: Object.freeze({ x: 16.0, y: 24.0, z: 8.0 }),
});

export const plinth = Object.freeze({
  kind: 'twin_pier_sea_gate',
  minY: 0.0,
  seatDepthM: 1.5,
  pierFootprints: Object.freeze([
    Object.freeze({ id: 'west_tower_pier', minX: -16.0, maxX: -13.0, minZ: -8.0, maxZ: 8.0 }),
    Object.freeze({ id: 'center_cutwater_pier', minX: -1.0, maxX: 1.0, minZ: -8.0, maxZ: 8.0 }),
    Object.freeze({ id: 'east_tower_pier', minX: 13.0, maxX: 16.0, minZ: -8.0, maxZ: 8.0 }),
  ]),
  channelClearanceM: Object.freeze({
    archCount: 2,
    widthPerArchM: 12.0,
    crownHeightM: 14.0,
  }),
});

export const slopeBearing = Object.freeze({
  maxSlopeDeg: 8,
  embedMinM: 0.5,
  embedMaxM: 2.0,
  pierBearing: 'seabed_basalt_footings',
  pads: Object.freeze([
    Object.freeze({ id: 'pad_west_tower', x: -14.5, z: 0.0, hx: 1.5, hz: 8.0, baseY: 0.0 }),
    Object.freeze({ id: 'pad_center_pier', x: 0.0, z: 0.0, hx: 1.0, hz: 8.0, baseY: 0.0 }),
    Object.freeze({ id: 'pad_east_tower', x: 14.5, z: 0.0, hx: 1.5, hz: 8.0, baseY: 0.0 }),
  ]),
});

export const buildingMeta = Object.freeze({
  id,
  nameEn: 'Twin-Arch Sea Gate',
  nameZh: 'Twin-Arch Sea Gate',
  tierId: 'Tier 0',
  zoneId: 'Zone A',
  stories: 2,
  footprintM: Object.freeze({ w: 32.0, d: 16.0, h: 24.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Gatehouse Parapet & Winch Deck', floorY: 16.0, ceilingHeightM: 4.5 }),
    Object.freeze({ floorId: 1, name: 'Flanking Watchtower Battlements', floorY: 20.5, ceilingHeightM: 3.5 }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'kp_seagate_portcullis_w',
    node: 'kp_seagate_portcullis_w',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 8.0,
    pivot: Object.freeze({ x: -7.0, y: 5.5, z: 0.0 }),
    description: 'West ship-channel wrought-iron portcullis gate raised and lowered by the gatehouse winch chamber.',
  }),
  Object.freeze({
    id: 'kp_seagate_portcullis_e',
    node: 'kp_seagate_portcullis_e',
    mode: 'actuator',
    driveMode: 'winch_actuator',
    axis: Object.freeze([0, 1, 0]),
    travelM: 8.0,
    pivot: Object.freeze({ x: 7.0, y: 5.5, z: 0.0 }),
    description: 'East ship-channel wrought-iron portcullis gate raised and lowered by the gatehouse winch chamber.',
  }),
]);

export const megacity = Object.freeze({
  landmarkId: 'L01',
  zoneId: 'Zone A',
  tierId: 'Tier 0',
  centerCoordM: Object.freeze({ x: 0.0, y: 0.0, z: 8.0 }),
  envelopeM: Object.freeze({ w: 32.0, d: 16.0, h: 24.0 }),
  peakElevationYM: 24.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-01']),
  complexPrototypeRefs: Object.freeze([]),
  viewpointAnchors: Object.freeze(['V1', 'V6']),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({
      id: 'plan',
      kind: 'plan',
      at: Object.freeze([0, 0, 0]),
      yaw: 0,
      sizeM: Object.freeze([32.0, 24.0, 16.0]),
      options: Object.freeze(['plan_l01_seagate']),
    }),
    Object.freeze({
      id: 'slot_gatehouse_masonry',
      kind: 'wall',
      at: Object.freeze([0, 16.0, 4.5]),
      yaw: 0,
      sizeM: Object.freeze([16.0, 4.0, 0.5]),
      options: Object.freeze(['mat_basalt_standard', 'mat_granite_weathered']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'plan_l01_seagate',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'west_watch_chamber',
          floorId: 0,
          floorY: 16.0,
          ceiling: 4.5,
          kind: 'guardroom',
          x: -13.0,
          z: 0.0,
          hx: 2.5,
          hz: 5.0,
        }),
        Object.freeze({
          roomId: 'parapet_winch_gallery',
          floorId: 0,
          floorY: 16.0,
          ceiling: 4.5,
          kind: 'gallery',
          x: 0.0,
          z: 0.0,
          hx: 10.5,
          hz: 5.0,
        }),
        Object.freeze({
          roomId: 'east_watch_chamber',
          floorId: 0,
          floorY: 16.0,
          ceiling: 4.5,
          kind: 'guardroom',
          x: 13.0,
          z: 0.0,
          hx: 2.5,
          hz: 5.0,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'conn_west_portal',
          kind: 'doorway',
          from: 'west_watch_chamber',
          to: 'parapet_winch_gallery',
          points: Object.freeze([
            Object.freeze([-11.5, 16.0, 0.0]),
            Object.freeze([-9.5, 16.0, 0.0]),
          ]),
        }),
        Object.freeze({
          id: 'conn_east_portal',
          kind: 'doorway',
          from: 'parapet_winch_gallery',
          to: 'east_watch_chamber',
          points: Object.freeze([
            Object.freeze([9.5, 16.0, 0.0]),
            Object.freeze([11.5, 16.0, 0.0]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'tgt_west_watch', kind: 'watch_post', at: Object.freeze([-13.0, 16.0, 0.0]) }),
        Object.freeze({ id: 'tgt_winch_gallery', kind: 'winch_station', at: Object.freeze([0.0, 16.0, 0.0]) }),
        Object.freeze({ id: 'tgt_east_watch', kind: 'watch_post', at: Object.freeze([13.0, 16.0, 0.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'slot_gatehouse_masonry', roomId: 'parapet_winch_gallery' }),
      ]),
    }),
    Object.freeze({ id: 'mat_basalt_standard', kind: 'wall', material: 'stone' }),
    Object.freeze({ id: 'mat_granite_weathered', kind: 'wall', material: 'ashlar' }),
  ]),
});

function isAlternateFinish(layout) {
  if (!layout) return false;
  if (Array.isArray(layout.slots)) {
    const slot = layout.slots.find((s) => s.id === 'slot_gatehouse_masonry');
    if (slot && slot.variantId === 'mat_granite_weathered') return true;
  }
  return typeof layout.variantKey === 'string' && layout.variantKey.includes('mat_granite_weathered');
}

function mixHex(a, b, t) {
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return (r << 16) | (g << 8) | bl;
}

function blockHash(a, b, seed) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % 3;
}

/**
 * Orthogonal running-bond block painter tuned for greedy-mesh efficiency and
 * zero diagonal striping. Accepts plane: 'xy' | 'zy' | 'xz' ONLY.
 */
function orthoBlockPainter(plane, baseHex, altLightHex, altDarkHex, courseH, blockW, seed = 11) {
  const shades = [altDarkHex, baseHex, altLightHex];
  const halfW = Math.floor(blockW * 0.5);
  return (x, y, z) => {
    if (plane === 'xy') {
      const row = Math.floor(y / courseH);
      const col = Math.floor((x + (row & 1) * halfW) / blockW);
      return shades[blockHash(col, row, seed)];
    }
    if (plane === 'zy') {
      const row = Math.floor(y / courseH);
      const col = Math.floor((z + (row & 1) * halfW) / blockW);
      return shades[blockHash(col, row, seed + 5)];
    }
    // plane === 'xz'
    const row = Math.floor(z / courseH);
    const col = Math.floor((x + (row & 1) * halfW) / blockW);
    return shades[blockHash(col, row, seed + 9)];
  };
}

function makePainters(useAlt) {
  const pal = useAlt ? PAL_WEATHERED : PAL_PRIMARY;
  const basaltWetDark = mixHex(pal.basaltWet, 0x2a313a, 0.35);
  const basaltWetLight = mixHex(pal.basaltWet, pal.basaltMain, 0.35);
  const limeDark = mixHex(pal.limestoneWarm, pal.limestoneShadow, 0.4);
  const limeLight = mixHex(pal.limestoneWarm, pal.limestoneTrim, 0.45);
  const slateDark = mixHex(pal.slateTile, 0x293744, 0.35);

  return {
    pal,
    // Orthogonal XY painters (FRONT +Z / BACK -Z faces)
    basaltWetXY: orthoBlockPainter('xy', pal.basaltWet, basaltWetLight, basaltWetDark, 10, 22, 1),
    basaltXY: orthoBlockPainter('xy', pal.basaltMain, pal.basaltMid, pal.basaltWet, 12, 24, 2),
    limeXY: orthoBlockPainter('xy', pal.limestoneWarm, limeLight, limeDark, 12, 24, 3),
    // Orthogonal ZY painters (SIDE +X / -X faces & inner pier faces)
    basaltWetZY: orthoBlockPainter('zy', pal.basaltWet, basaltWetLight, basaltWetDark, 10, 22, 4),
    basaltZY: orthoBlockPainter('zy', pal.basaltMain, pal.basaltMid, pal.basaltWet, 12, 24, 5),
    limeZY: orthoBlockPainter('zy', pal.limestoneWarm, limeLight, limeDark, 12, 24, 6),
    // Orthogonal XZ painters (DECK / WALKWAY / ROOF faces)
    flagstoneXZ: orthoBlockPainter('xz', pal.limestoneShadow, pal.limestoneWarm, pal.basaltMid, 16, 22, 7),
    slateRoofXZ: orthoBlockPainter('xz', pal.slateTile, pal.slateLight, slateDark, 8, 16, 8),
    // Crisp solid accents (clean greedy meshing, zero diagonal noise)
    ashlarTrim: pal.limestoneTrim,
    ashlarWarm: pal.limestoneWarm,
    ashlarShadow: pal.limestoneShadow,
    basaltSolid: pal.basaltMain,
    basaltWetSolid: pal.basaltWet,
    terracotta: pal.terracotta,
    oakDark: pal.oakDark,
    oakMid: pal.oakMid,
    oakLight: pal.oakLight,
    ironDark: pal.ironDark,
    brassGold: pal.brassGold,
    mossAccent: pal.mossAccent,
    beaconGlow: pal.beaconGlow,
  };
}

function carveArrowSlitZ(g, cx, y0, y1, zOuter, zInner) {
  const zMin = Math.min(zOuter, zInner);
  const zMax = Math.max(zOuter, zInner);
  const yMid = Math.floor((y0 + y1) * 0.5);
  g.clearBox(cx - 2, y0, zMin, cx + 2, y1, zMax);
  g.clearBox(cx - 6, yMid - 2, zMin, cx + 6, yMid + 2, zMax);
  const dir = zInner > zOuter ? 1 : -1;
  g.clearBox(cx - 6, y0 - 2, zOuter + dir * 4, cx + 6, y1 + 2, zInner);
}

function carveArrowSlitX(g, xOuter, xInner, y0, y1, cz) {
  const xMin = Math.min(xOuter, xInner);
  const xMax = Math.max(xOuter, xInner);
  const yMid = Math.floor((y0 + y1) * 0.5);
  g.clearBox(xMin, y0, cz - 2, xMax, y1, cz + 2);
  g.clearBox(xMin, yMid - 2, cz - 6, xMax, yMid + 2, cz + 6);
  const dir = xInner > xOuter ? 1 : -1;
  g.clearBox(xOuter + dir * 4, y0 - 2, cz - 6, xInner, y1 + 2, cz + 6);
}

function stampWallFaceXY(g, x0, y0, z0, x1, y1, z1, painter, matKey) {
  g.box(x0, y0, z0, x1, y1, z1, painter, matKey);
}

function stampWallFaceZY(g, x0, y0, z0, x1, y1, z1, painter, matKey) {
  g.box(x0, y0, z0, x1, y1, z1, painter, matKey);
}

function transformPartHandle(srcHandle, newAssetId, mirrorX) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const buffers = [];
  const children = [];

  for (const buf of srcBuffers) {
    const positions = new Float32Array(buf.positions);
    const normals = new Float32Array(buf.normals);
    const colors = new Float32Array(buf.colors);
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = new IndexCtor(buf.indices);

    if (mirrorX) {
      for (let i = 0; i < positions.length; i += 3) {
        positions[i] = -positions[i];
        normals[i] = -normals[i];
      }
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
  const b = mirrorX
    ? { min: { x: -sb.max.x, y: sb.min.y, z: sb.min.z }, max: { x: -sb.min.x, y: sb.max.y, z: sb.max.z } }
    : { min: { ...sb.min }, max: { ...sb.max } };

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
 * Helper to draw a FRONT (+Z) / BACK (-Z) distinct arch ring with clean orthogonal
 * colors and projecting keystone.
 */
function buildArchFacadeRing(g, archCx, springY, archR, zOuter, dirZ, P, isSeawardFront) {
  const z0 = Math.min(zOuter, zOuter + dirZ * (isSeawardFront ? 5 : 3));
  const z1 = Math.max(zOuter, zOuter + dirZ * (isSeawardFront ? 5 : 3));
  const thickness = isSeawardFront ? 12 : 9;

  const stamp = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => {
    const za = dirZ > 0 ? zOuter + d0 : zOuter - d1;
    const zb = dirZ > 0 ? zOuter + d1 : zOuter - d0;
    g.box(u0, v0, za, u1, v1, zb, color, key);
  };

  archRing(stamp, {
    center: archCx,
    spring: springY,
    radius: archR,
    thickness,
    depth: isSeawardFront ? 5 : 3,
    stone: isSeawardFront ? P.ashlarTrim : P.ashlarWarm,
    joint: P.pal.mortarDark,
    key: isSeawardFront ? P.terracotta : P.ashlarTrim,
  });

  // Prominent stepped keystone at crown
  const crownY = springY + archR;
  g.box(archCx - 6, crownY - 4, z0, archCx + 6, crownY + 14, z1 + (isSeawardFront ? 2 : 0), P.ashlarTrim, 'ashlar');
  if (isSeawardFront) {
    // Seaward bronze heraldic boss on keystone
    g.box(archCx - 3, crownY + 1, z1 + 1, archCx + 3, crownY + 9, z1 + 2, P.brassGold, 'brass');
  }
}

function buildWestLowerGate(P, options) {
  const g = new VoxelCraftGrid(256, 256, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Outer flanking defense tower pier (x = 0..47, z = 12..243)
  // Core mass (flat basalt for greedy meshing)
  g.box(8, 0, 8, 47, 38, 247, P.basaltWetSolid, 'stone');
  g.box(8, 39, 12, 47, 255, 243, P.basaltSolid, 'stone');

  // Stepped wet basalt plinth wrapping tower
  g.box(0, 0, 0, 47, 16, 255, P.basaltWetZY, 'stone');
  g.box(2, 17, 6, 47, 38, 249, P.basaltWetZY, 'stone');
  // Subtle coastal moss accents along the stepped wet plinth shelf
  for (const [mz0, mz1] of [[24, 52], [96, 130], [186, 224]]) {
    g.box(2, 17, mz0, 6, 20, mz1, P.mossAccent, 'foliage');
    g.box(2, 39, mz0 + 6, 7, 41, mz1 - 6, P.mossAccent, 'foliage');
  }

  // Side (+X/-X) outer face: orthogonal ZY basalt courses
  stampWallFaceZY(g, 8, 39, 12, 11, 255, 243, P.basaltZY, 'stone');
  // Inner archway face (x = 44..47)
  stampWallFaceZY(g, 44, 39, 12, 47, 255, 243, P.basaltZY, 'stone');
  // Front (+Z) and Back (-Z) tower faces: orthogonal XY basalt courses
  stampWallFaceXY(g, 8, 39, 240, 47, 255, 243, P.basaltXY, 'stone');
  stampWallFaceXY(g, 8, 39, 12, 47, 255, 15, P.basaltXY, 'stone');

  // Warm dressed limestone stringcourses wrapping tower cleanly
  for (const sy of [38, 124, 198, 248]) {
    const pad = sy === 248 ? 2 : 1;
    g.box(8 - pad, sy, 12 - pad, 47, sy + 5, 243 + pad, P.ashlarTrim, 'ashlar');
  }

  // Deep 3D stepped buttresses on outer SIDE (-X) face (projecting to x=0)
  for (const bz of [48, 128, 208]) {
    const bh = 13;
    // Tier 1 wide base
    g.box(0, 17, bz - bh - 3, 10, 88, bz + bh + 3, P.basaltZY, 'stone');
    g.box(0, 89, bz - bh - 3, 10, 93, bz + bh + 3, P.ashlarTrim, 'ashlar');
    // Tier 2 mid setback
    g.box(3, 94, bz - bh, 10, 168, bz + bh, P.basaltZY, 'stone');
    g.box(3, 169, bz - bh, 10, 173, bz + bh, P.ashlarTrim, 'ashlar');
    // Tier 3 upper pilaster
    g.box(5, 174, bz - bh + 3, 10, 247, bz + bh - 3, P.basaltZY, 'stone');
    // Limestone weather cap
    g.box(5, 242, bz - bh + 2, 10, 247, bz + bh - 2, P.ashlarWarm, 'ashlar');
  }

  // Recessed hollow guard chambers inside tower (keeps arrow slits genuinely dark inside)
  g.clearBox(18, 48, 44, 38, 120, 211);
  g.clearBox(18, 134, 44, 38, 224, 211);
  g.box(18, 121, 44, 38, 125, 211, P.oakDark, 'timber');

  // Deep framed arrow-slit embrasures on outer SIDE (-X) between buttresses
  for (const cz of [88, 168]) {
    for (const [y0, y1] of [[56, 98], [146, 190]]) {
      // Warm limestone embrasure frame projecting slightly
      g.box(7, y0 - 4, cz - 8, 9, y1 + 4, cz + 8, P.ashlarWarm, 'ashlar');
      carveArrowSlitX(g, 7, 18, y0, y1, cz);
    }
  }
  // Arrow slits on FRONT (+Z) and BACK (-Z) tower faces
  g.box(20, 142, 243, 36, 192, 245, P.ashlarWarm, 'ashlar');
  carveArrowSlitZ(g, 28, 148, 186, 245, 211);
  g.box(20, 142, 10, 36, 192, 12, P.ashlarWarm, 'ashlar');
  carveArrowSlitZ(g, 28, 148, 186, 10, 44);

  // Alternating warm limestone corner quoins wrapping BOTH X and Z faces
  for (let y = 44; y < 246; y += 14) {
    const isLong = Math.floor(y / 14) % 2 === 0;
    const extZ = isLong ? 12 : 7;
    const extX = isLong ? 6 : 11;
    // Front-outer corner
    g.box(6, y, 243 - extZ, 8 + extX, y + 8, 245, P.ashlarTrim, 'ashlar');
    // Back-outer corner
    g.box(6, y, 10, 8 + extX, y + 8, 12 + extZ, P.ashlarTrim, 'ashlar');
  }

  // Distinct FRONT (+Z) seaward bastion spur & iron mooring rings
  g.box(16, 0, 244, 40, 128, 253, P.basaltXY, 'stone');
  g.box(14, 125, 243, 42, 131, 254, P.ashlarTrim, 'ashlar');
  g.box(20, 132, 244, 36, 247, 250, P.basaltXY, 'stone');
  g.box(24, 34, 253, 32, 42, 255, P.ironDark, 'iron');
  g.box(25, 26, 254, 31, 34, 255, P.brassGold, 'brass');

  // Distinct BACK (-Z) harborward timber shuttered window & lantern bracket
  g.box(18, 62, 7, 38, 98, 11, P.ashlarWarm, 'ashlar');
  g.box(21, 66, 8, 35, 94, 11, P.oakMid, 'timber');
  g.box(27, 66, 7, 29, 94, 10, P.oakDark, 'timber');
  g.box(25, 112, 4, 31, 115, 11, P.ironDark, 'iron');
  g.box(26, 106, 4, 30, 111, 8, P.beaconGlow, 'emissive_rune');
  g.box(25, 104, 3, 31, 105, 9, P.brassGold, 'brass');

  // 2. Central cutwater pier half (x = 240..255, orthogonal courses ONLY!)
  g.box(240, 0, 16, 255, 38, 239, P.basaltWetZY, 'stone');
  g.box(240, 39, 18, 255, 255, 237, P.basaltZY, 'stone');
  // Limestone stringcourse across pier
  g.box(238, 124, 16, 255, 129, 239, P.ashlarTrim, 'ashlar');
  g.box(238, 248, 14, 255, 255, 241, P.ashlarTrim, 'ashlar');

  // Stepped orthogonal starling cutwater prow (zero diagonal painted stripes!)
  for (let tier = 0; tier < 4; tier += 1) {
    const x0 = 240 + tier * 4;
    const zSouth = 238 + tier * 4;
    const zNorth = 17 - tier * 4;
    g.box(x0, 0, zSouth, 255, 38, zSouth + 3, P.basaltWetSolid, 'stone');
    g.box(x0, 39, zSouth, 255, 123, zSouth + 3, P.basaltSolid, 'stone');
    g.box(x0, 124, zSouth, 255, 130 + tier * 2, zSouth + 3, P.ashlarTrim, 'ashlar');

    g.box(x0, 0, zNorth - 3, 255, 38, zNorth, P.basaltWetSolid, 'stone');
    g.box(x0, 39, zNorth - 3, 255, 123, zNorth, P.basaltSolid, 'stone');
    g.box(x0, 124, zNorth - 3, 255, 130 + tier * 2, zNorth, P.ashlarTrim, 'ashlar');
  }
  // Moss tuft on wet cutwater ledge
  g.box(244, 39, 242, 255, 42, 245, P.mossAccent, 'foliage');
  g.box(244, 39, 10, 255, 42, 13, P.mossAccent, 'foliage');

  // 3. Central bridge spandrel wall above 12m x 14m semicircular arch
  const archCx = 144;
  const springY = 128;
  const archR = 96;
  const archR2 = archR * archR;

  g.box(48, 224, 24, 239, 255, 231, P.basaltXY, 'stone');
  for (let x = 48; x <= 239; x += 1) {
    const dx = x - archCx;
    const archY = springY + Math.ceil(Math.sqrt(Math.max(0, archR2 - dx * dx)));
    if (archY <= 223) {
      g.box(x, archY, 226, x, 223, 231, P.basaltSolid, 'stone');
      g.box(x, archY, 24, x, 223, 29, P.basaltSolid, 'stone');
      const soffitTop = Math.min(223, archY + 4);
      g.box(x, archY, 30, x, soffitTop, 225, P.basaltWetSolid, 'stone');
      if (soffitTop + 1 <= 223) {
        g.box(x, soffitTop + 1, 30, x, 223, 225, P.basaltSolid, 'stone');
      }
    }
  }

  // Transverse warm limestone vault ribs
  for (const rz of [54, 92, 164, 202]) {
    for (let x = 48; x <= 239; x += 2) {
      const dx = x - archCx;
      const archY = springY + Math.ceil(Math.sqrt(Math.max(0, archR2 - dx * dx)));
      if (archY - 2 >= springY && archY <= 223) {
        g.box(x, archY - 2, rz - 2, Math.min(239, x + 1), archY + 1, rz + 2, P.ashlarWarm, 'ashlar');
      }
    }
    g.box(46, 36, rz - 2, 48, 128, rz + 2, P.ashlarWarm, 'ashlar');
    g.box(239, 36, rz - 2, 241, 128, rz + 2, P.ashlarWarm, 'ashlar');
  }

  // Portcullis drop-slot and side guide grooves
  g.clearBox(48, 220, 123, 239, 255, 132);
  g.clearBox(44, 0, 123, 47, 226, 132);
  g.clearBox(240, 0, 123, 243, 226, 132);

  // Murder holes flanking portcullis slot
  for (const mz of [98, 156]) {
    for (const mxOff of [-28, 0, 28]) {
      g.clearBox(archCx + mxOff - 3, 218, mz - 3, archCx + mxOff + 3, 255, mz + 3);
    }
  }

  // 4. DISTINCT FRONT (+Z seaward) vs BACK (-Z harborward) arch ring facades
  buildArchFacadeRing(g, archCx, springY, archR, 231, 1, P, true);
  buildArchFacadeRing(g, archCx, springY, archR, 24, -1, P, false);

  // BACK (-Z) distinct harborward timber hoist balcony across upper spandrel
  for (let bx = 92; bx <= 196; bx += 26) {
    g.box(bx - 2, 224, 10, bx + 2, 232, 24, P.oakDark, 'timber');
    g.box(bx - 2, 233, 14, bx + 2, 238, 24, P.oakMid, 'timber');
  }
  g.box(88, 233, 8, 200, 236, 23, P.oakMid, 'timber');
  g.box(88, 237, 8, 200, 246, 11, P.oakLight, 'timber');
  g.box(88, 247, 7, 200, 249, 12, P.oakDark, 'timber');

  // 5. Projecting upper cornice and machicolation corbels (richer on seaward FRONT +Z)
  g.box(0, 248, 228, 255, 255, 244, P.ashlarTrim, 'ashlar');
  g.box(0, 248, 12, 255, 255, 27, P.ashlarTrim, 'ashlar');
  for (let x = 52; x <= 244; x += 20) {
    // Seaward deeper corbels
    g.box(x - 3, 242, 232, x + 3, 247, 241, P.ashlarTrim, 'ashlar');
    g.box(x - 3, 236, 232, x + 3, 241, 237, P.ashlarShadow, 'ashlar');
    // Harborward lighter corbels
    g.box(x - 3, 243, 16, x + 3, 247, 23, P.ashlarWarm, 'ashlar');
  }

  // Mooring iron rings inside lower arch walls
  for (const mz of [64, 192]) {
    g.box(46, 30, mz - 3, 49, 36, mz + 3, P.ironDark, 'iron');
    g.box(238, 30, mz - 3, 241, 36, mz + 3, P.ironDark, 'iron');
  }

  options.inspectGrid?.(g, 'west_gate_lower');
  return buildCraftAssetHandle(`${entryId}_west_gate_lower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildUpperGateHalf(P, isEast, options) {
  const dimZ = 224;
  const zOff = -16;
  const Z = (z) => z + zOff;

  const g = new VoxelCraftGrid(256, 128, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // 1. Flanking watchtower upper shaft (x = 8..95, z = 32..223)
  const tw = 14;
  g.box(8, 0, Z(32), 8 + tw - 1, 70, Z(223), P.basaltZY, 'stone');
  g.box(96 - tw, 0, Z(32), 95, 70, Z(223), P.basaltZY, 'stone');
  g.box(8 + tw, 0, Z(32), 95 - tw, 70, Z(32 + tw - 1), P.basaltXY, 'stone');
  g.box(8 + tw, 0, Z(224 - tw), 95 - tw, 70, Z(223), P.basaltXY, 'stone');
  g.box(8 + tw, 0, Z(32 + tw), 95 - tw, 5, Z(223 - tw), P.ashlarShadow, 'ashlar');
  g.box(10, 66, Z(36), 91, 73, Z(219), P.ashlarWarm, 'ashlar');

  // Arched portal from parapet walkway into watchtower
  g.clearBox(80, 6, Z(114), 95, 36, Z(141));
  for (let z = 114; z <= 141; z += 1) {
    const dz = z - 127.5;
    const topY = 36 + Math.round(Math.sqrt(Math.max(0, 14 * 14 - dz * dz)));
    g.clearBox(80, 36, Z(z), 95, topY, Z(z));
  }
  g.box(92, 6, Z(110), 96, 38, Z(114), P.ashlarTrim, 'ashlar');
  g.box(92, 6, Z(141), 96, 38, Z(145), P.ashlarTrim, 'ashlar');

  // Continuation of outer SIDE stepped buttresses up tower shaft
  for (const bz of [48, 128, 208]) {
    g.box(4, 0, Z(bz - 9), 10, 68, Z(bz + 9), P.basaltZY, 'stone');
    g.box(4, 65, Z(bz - 10), 10, 69, Z(bz + 10), P.ashlarTrim, 'ashlar');
  }

  // Warm limestone corner quoins
  for (let y = 2; y < 64; y += 14) {
    const ext = Math.floor(y / 14) % 2 === 0 ? 10 : 6;
    g.box(6, y, Z(32), 8 + ext, y + 8, Z(42), P.ashlarTrim, 'ashlar');
    g.box(6, y, Z(213), 8 + ext, y + 8, Z(223), P.ashlarTrim, 'ashlar');
    g.box(95 - ext, y, Z(32), 97, y + 8, Z(42), P.ashlarTrim, 'ashlar');
    g.box(95 - ext, y, Z(213), 97, y + 8, Z(223), P.ashlarTrim, 'ashlar');
  }

  // Arrow slits on tower upper shaft
  for (const cz of [88, 168]) {
    g.box(7, 14, Z(cz - 7), 9, 56, Z(cz + 7), P.ashlarWarm, 'ashlar');
    carveArrowSlitX(g, 7, 8 + tw, 20, 50, Z(cz));
  }
  carveArrowSlitZ(g, 52, 20, 52, Z(223), Z(223 - tw));
  carveArrowSlitZ(g, 52, 20, 52, Z(32), Z(32 + tw));

  // 2. Tower machicolation collar and crenellated battlements
  g.box(2, 70, Z(26), 101, 75, Z(229), P.ashlarTrim, 'ashlar');
  g.clearBox(12, 72, Z(36), 91, 75, Z(219));
  for (let z = 36; z <= 220; z += 20) {
    g.box(2, 62, Z(z - 3), 7, 69, Z(z + 3), P.ashlarWarm, 'ashlar');
    g.box(96, 65, Z(z - 3), 100, 69, Z(z + 3), P.ashlarWarm, 'ashlar');
  }
  for (let x = 12; x <= 90; x += 20) {
    g.box(x - 3, 64, Z(26), x + 3, 69, Z(31), P.ashlarWarm, 'ashlar');
    g.box(x - 3, 64, Z(224), x + 3, 69, Z(229), P.ashlarWarm, 'ashlar');
  }

  // Parapet breastwork
  g.box(2, 76, Z(26), 10, 82, Z(229), P.basaltZY, 'stone');
  g.box(93, 76, Z(26), 101, 82, Z(229), P.basaltZY, 'stone');
  g.box(10, 76, Z(26), 93, 82, Z(34), P.basaltXY, 'stone');
  g.box(10, 76, Z(221), 93, 82, Z(229), P.basaltXY, 'stone');

  // Merlons with warm limestone coping caps
  for (let z = 26; z <= 218; z += 24) {
    const z1 = Math.min(229, z + 13);
    g.box(2, 83, Z(z), 10, 91, Z(z1), P.basaltSolid, 'stone');
    g.box(1, 92, Z(z), 11, 94, Z(z1), P.ashlarTrim, 'ashlar');
    g.box(93, 83, Z(z), 101, 91, Z(z1), P.basaltSolid, 'stone');
    g.box(92, 92, Z(z), 102, 94, Z(z1), P.ashlarTrim, 'ashlar');
  }
  for (let x = 16; x <= 86; x += 24) {
    const x1 = Math.min(93, x + 13);
    g.box(x, 83, Z(26), x1, 91, Z(34), P.basaltSolid, 'stone');
    g.box(x, 92, Z(25), x1, 94, Z(35), P.ashlarTrim, 'ashlar');
    g.box(x, 83, Z(221), x1, 91, Z(229), P.basaltSolid, 'stone');
    g.box(x, 92, Z(220), x1, 94, Z(230), P.ashlarTrim, 'ashlar');
  }

  // 3. Twin harbor beacon braziers on outer corners
  for (const bz of [42, 213]) {
    const bx = 18;
    g.box(bx - 6, 74, Z(bz - 6), bx + 6, 84, Z(bz + 6), P.ashlarWarm, 'ashlar');
    g.box(bx - 7, 85, Z(bz - 7), bx + 7, 87, Z(bz + 7), P.ashlarTrim, 'ashlar');
    g.box(bx - 6, 88, Z(bz - 6), bx + 6, 91, Z(bz + 6), P.ironDark, 'iron');
    g.box(bx - 5, 92, Z(bz - 5), bx - 3, 102, Z(bz - 3), P.ironDark, 'iron');
    g.box(bx + 3, 92, Z(bz - 5), bx + 5, 102, Z(bz - 3), P.ironDark, 'iron');
    g.box(bx - 5, 92, Z(bz + 3), bx - 3, 102, Z(bz + 5), P.ironDark, 'iron');
    g.box(bx + 3, 92, Z(bz + 3), bx + 5, 102, Z(bz + 5), P.ironDark, 'iron');
    g.box(bx - 7, 102, Z(bz - 7), bx + 7, 104, Z(bz + 7), P.ironDark, 'iron');
    g.box(bx - 4, 92, Z(bz - 4), bx + 4, 104, Z(bz + 4), P.beaconGlow, 'emissive_rune');
    g.box(bx - 2, 105, Z(bz - 2), bx + 2, 108, Z(bz + 2), P.beaconGlow, 'emissive_rune');
  }

  // 4. Timber-framed slate-tiled watch cap with terracotta ridge peaking at 24.0m
  const capX0 = 24;
  const capX1 = 80;
  const capZ0 = 64;
  const capZ1 = 191;
  for (const px of [capX0, Math.floor((capX0 + capX1) * 0.5), capX1]) {
    for (const pz of [capZ0, 106, 149, capZ1]) {
      if (px !== capX0 && px !== capX1 && pz !== capZ0 && pz !== capZ1) continue;
      g.box(px - 2, 74, Z(pz - 2), px + 2, 99, Z(pz + 2), P.oakDark, 'timber');
    }
  }
  g.box(capX0 - 3, 96, Z(capZ0 - 3), capX1 + 3, 100, Z(capZ0 + 2), P.oakMid, 'timber');
  g.box(capX0 - 3, 96, Z(capZ1 - 2), capX1 + 3, 100, Z(capZ1 + 3), P.oakMid, 'timber');
  g.box(capX0 - 3, 96, Z(capZ0), capX0 + 2, 100, Z(capZ1), P.oakMid, 'timber');
  g.box(capX1 - 2, 96, Z(capZ0), capX1 + 3, 100, Z(capZ1), P.oakMid, 'timber');
  g.box(capX0 + 2, 74, Z(capZ0 + 2), capX1 - 2, 84, Z(capZ0 + 5), P.oakLight, 'timber');
  g.box(capX0 + 2, 74, Z(capZ1 - 5), capX1 - 2, 84, Z(capZ1 - 2), P.oakLight, 'timber');

  const roofH = 19;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const t = dy / roofH;
    const rx0 = Math.round((capX0 - 7) + t * 27);
    const rx1 = Math.round((capX1 + 7) - t * 27);
    const rz0 = Math.round((capZ0 - 7) + t * 27);
    const rz1 = Math.round((capZ1 + 7) - t * 27);
    const y = 101 + dy;
    if (rx0 <= rx1 && rz0 <= rz1) {
      g.box(rx0, y, Z(rz0), rx1, y, Z(rz1), P.slateRoofXZ, 'tile');
    }
  }
  const ridgeX = Math.floor((capX0 + capX1) * 0.5);
  g.box(ridgeX - 2, 120, Z(capZ0 + 18), ridgeX + 2, 123, Z(capZ1 - 18), P.terracotta, 'tile');
  for (const fz of [capZ0 + 24, capZ1 - 24]) {
    g.box(ridgeX - 1, 123, Z(fz - 1), ridgeX + 1, 127, Z(fz + 1), P.brassGold, 'brass');
    g.box(ridgeX - 3, 125, Z(fz), ridgeX + 3, 126, Z(fz), P.brassGold, 'brass');
  }

  // 5. Central parapet walkway (STRICTLY orthogonal plane: 'xz' flagstone paving!)
  g.box(96, 0, Z(24), 255, 3, Z(231), P.flagstoneXZ, 'ashlar');
  g.clearBox(120, 0, Z(124), 168, 3, Z(131));

  // Parapet breastwork and crenellated merlons with warm limestone coping
  g.box(96, 4, Z(224), 255, 16, Z(235), P.basaltXY, 'stone');
  g.box(96, 4, Z(20), 255, 16, Z(31), P.basaltXY, 'stone');
  for (let x = 104; x <= 236; x += 24) {
    const x1 = Math.min(238, x + 13);
    g.box(x, 17, Z(224), x1, 25, Z(235), P.basaltSolid, 'stone');
    g.box(x - 1, 26, Z(223), x1 + 1, 28, Z(236), P.ashlarTrim, 'ashlar');
    g.box(x, 17, Z(20), x1, 25, Z(31), P.basaltSolid, 'stone');
    g.box(x - 1, 26, Z(19), x1 + 1, 28, Z(32), P.ashlarTrim, 'ashlar');
  }

  // Portcullis timber winch house with slate roof & terracotta ridge
  g.box(112, 4, Z(96), 120, 36, Z(159), P.basaltZY, 'stone');
  g.box(168, 4, Z(96), 176, 36, Z(159), P.basaltZY, 'stone');
  g.box(120, 4, Z(96), 168, 12, Z(102), P.basaltXY, 'stone');
  g.box(120, 4, Z(153), 168, 12, Z(159), P.basaltXY, 'stone');
  g.box(120, 30, Z(96), 168, 36, Z(102), P.oakDark, 'timber');
  g.box(120, 30, Z(153), 168, 36, Z(159), P.oakDark, 'timber');
  for (const wx of [120, 144, 168]) {
    g.box(wx - 2, 12, Z(97), wx + 2, 32, Z(101), P.oakMid, 'timber');
    g.box(wx - 2, 12, Z(154), wx + 2, 32, Z(158), P.oakMid, 'timber');
  }
  g.box(116, 20, Z(125), 172, 24, Z(130), P.ironDark, 'iron');
  g.box(124, 18, Z(123), 164, 26, Z(132), P.oakLight, 'timber');
  g.box(160, 15, Z(120), 165, 29, Z(135), P.brassGold, 'brass');
  for (const cx of [130, 158]) {
    g.box(cx - 1, 0, Z(126), cx + 1, 20, Z(129), P.ironDark, 'iron');
  }
  for (let dy = 0; dy <= 15; dy += 1) {
    const zIn = Math.round(dy * 2.0);
    const rz0 = 92 + zIn;
    const rz1 = 163 - zIn;
    if (rz0 <= rz1) {
      g.box(108, 37 + dy, Z(rz0), 180, 37 + dy, Z(rz1), P.slateRoofXZ, 'tile');
    }
  }
  g.box(108, 52, Z(125), 180, 55, Z(130), P.terracotta, 'tile');

  // Asymmetric deck dressing: harbor jib crane on WEST half, cargo crates & capstan on EAST half
  if (!isEast) {
    // Timber harbor crane overlooking harbor (-Z)
    g.box(196, 4, Z(46), 208, 8, Z(58), P.ashlarWarm, 'ashlar');
    g.box(200, 9, Z(50), 204, 62, Z(54), P.oakDark, 'timber');
    for (let s = 0; s < 26; s += 1) {
      g.box(200, 38 + s, Z(48 - s), 204, 41 + s, Z(51 - s), P.oakMid, 'timber');
    }
    // Iron pulley & hanging brass hook
    g.box(200, 62, Z(22), 204, 66, Z(26), P.ironDark, 'iron');
    g.box(201, 44, Z(23), 203, 61, Z(25), P.ironDark, 'iron');
    g.box(200, 39, Z(22), 204, 43, Z(26), P.brassGold, 'brass');
    // Rope/barrel supplies
    g.box(188, 4, Z(182), 200, 16, Z(194), P.oakLight, 'timber');
    g.box(202, 4, Z(190), 214, 14, Z(202), P.oakMid, 'timber');
  } else {
    // East deck capstan & stacked ballast barrels
    g.box(196, 4, Z(56), 208, 8, Z(68), P.ashlarWarm, 'ashlar');
    g.box(199, 9, Z(59), 205, 24, Z(65), P.oakMid, 'timber');
    g.box(191, 18, Z(61), 213, 21, Z(63), P.oakLight, 'timber');
    g.box(201, 18, Z(51), 203, 21, Z(73), P.oakLight, 'timber');
    g.box(199, 25, Z(59), 205, 27, Z(65), P.brassGold, 'brass');
    g.box(186, 4, Z(186), 198, 16, Z(198), P.oakDark, 'timber');
  }

  // 6. Central heraldic crest wall & glowing signal lanterns
  g.box(240, 17, Z(224), 255, 42, Z(236), P.ashlarWarm, 'ashlar');
  g.box(240, 17, Z(19), 255, 42, Z(31), P.ashlarWarm, 'ashlar');
  g.box(246, 43, Z(224), 255, 48, Z(236), P.ashlarTrim, 'ashlar');
  g.box(246, 43, Z(19), 255, 48, Z(31), P.ashlarTrim, 'ashlar');
  g.box(246, 24, Z(236), 255, 36, Z(238), P.terracotta, 'tile');
  g.box(248, 26, Z(238), 255, 34, Z(239), P.brassGold, 'brass');
  g.box(246, 24, Z(17), 255, 36, Z(19), P.brassGold, 'brass');
  for (const lz of [234, 21]) {
    g.box(241, 43, Z(lz - 2), 245, 45, Z(lz + 2), P.ironDark, 'iron');
    g.box(242, 46, Z(lz - 1), 244, 52, Z(lz + 1), P.beaconGlow, 'emissive_rune');
    g.box(241, 53, Z(lz - 2), 245, 55, Z(lz + 2), P.brassGold, 'brass');
  }

  const label = isEast ? 'east_gate_upper' : 'west_gate_upper';
  options.inspectGrid?.(g, label);
  return buildCraftAssetHandle(`${entryId}_${label}`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function buildPortcullisGate(nodeName, P, options) {
  const dimX = 192;
  const dimY = 136;
  const dimZ = 8;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const cx = 95.5;
  const springY = 40;
  const archR = 95;
  const maxYAtX = (x) => {
    const dx = x - cx;
    const inside = archR * archR - dx * dx;
    if (inside <= 0) return springY;
    return Math.min(dimY - 1, springY + Math.floor(Math.sqrt(inside)));
  };

  for (let x = 2; x < dimX - 2; x += 20) {
    const barX0 = Math.max(0, x);
    const barX1 = Math.min(dimX - 1, x + 4);
    const topY = maxYAtX(x + 2);
    g.box(barX0, 10, 2, barX1, topY, 5, P.ironDark, 'iron');
    g.box(barX0 + 1, 4, 3, barX1 - 1, 9, 4, P.ironDark, 'iron');
    g.box(barX0 + 1, 0, 3, barX0 + 2, 3, 4, P.ironDark, 'iron');
  }
  g.box(0, 8, 1, 4, springY + 6, 6, P.ironDark, 'iron');
  g.box(dimX - 5, 8, 1, dimX - 1, springY + 6, 6, P.ironDark, 'iron');

  for (const cy of [12, 36, 60, 84, 108]) {
    for (let x = 0; x < dimX; x += 1) {
      if (maxYAtX(x) >= cy + 3) {
        g.box(x, cy, 1, x, cy + 3, 6, P.ironDark, 'iron');
      }
    }
    for (let x = 2; x < dimX - 2; x += 20) {
      if (maxYAtX(x + 2) >= cy + 4) {
        g.box(x + 1, cy + 1, 0, x + 3, cy + 2, 0, P.brassGold, 'brass');
        g.box(x + 1, cy + 1, 7, x + 3, cy + 2, 7, P.brassGold, 'brass');
      }
    }
  }

  for (let x = 0; x < dimX; x += 1) {
    const topY = maxYAtX(x);
    const botY = Math.max(springY, topY - 4);
    g.box(x, botY, 1, x, topY, 6, P.ironDark, 'iron');
  }

  for (const hx of [66, 126]) {
    const ty = Math.min(dimY - 1, maxYAtX(hx));
    g.box(hx - 3, ty - 6, 2, hx + 3, ty, 5, P.brassGold, 'brass');
  }

  options.inspectGrid?.(g, nodeName);
  return buildCraftAssetHandle(`${entryId}_${nodeName}`, g, {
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
    id: 'sock_west_portcullis_winch',
    part: 'kp_seagate_portcullis_w',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 16.0, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 16.0, z: 0.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -7.0, y: 16.0, z: 2.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_east_portcullis_winch',
    part: 'kp_seagate_portcullis_e',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 16.0, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 16.0, z: 0.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 16.0, z: 2.2 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_west_watch_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -9.5, y: 16.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -10.5, y: 16.0, z: 0.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -9.0, y: 16.0, z: 0.0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_east_watch_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 9.5, y: 16.0, z: 0.0 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 10.5, y: 16.0, z: 0.0 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 9.0, y: 16.0, z: 0.0 }), yaw: -Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_winch_gallery_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 16.0, z: 2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 16.0, z: 0.6 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 16.0, z: 2.4 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_harbor_beacon_light',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -12.5, y: 20.5, z: -5.0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -14.0, y: 21.5, z: -5.0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -12.0, y: 20.5, z: -5.0 }), yaw: Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'west_portcullis_winch', kind: 'control', socket: 'sock_west_portcullis_winch', node: 'kp_seagate_portcullis_w', at: Object.freeze([-7.0, 16.0, 0.0]) }),
    Object.freeze({ id: 'east_portcullis_winch', kind: 'control', socket: 'sock_east_portcullis_winch', node: 'kp_seagate_portcullis_e', at: Object.freeze([7.0, 16.0, 0.0]) }),
    Object.freeze({ id: 'west_watch_door', kind: 'door', socket: 'sock_west_watch_door', at: Object.freeze([-10.5, 16.0, 0.0]) }),
    Object.freeze({ id: 'east_watch_door', kind: 'door', socket: 'sock_east_watch_door', at: Object.freeze([10.5, 16.0, 0.0]) }),
    Object.freeze({ id: 'winch_gallery_station', kind: 'station', socket: 'sock_winch_gallery_station', at: Object.freeze([0.0, 16.0, 0.0]), domain: 'gate_winch' }),
    Object.freeze({ id: 'harbor_beacon_light', kind: 'light', socket: 'sock_harbor_beacon_light', at: Object.freeze([-14.0, 22.0, -5.0]) }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const useAlt = isAlternateFinish(options.layout);
  const P = makePainters(useAlt);

  const westLower = buildWestLowerGate(P, options);
  const eastLower = transformPartHandle(westLower, `${entryId}_east_gate_lower`, true);
  const westUpper = buildUpperGateHalf(P, false, options);
  const eastUpperRaw = buildUpperGateHalf(P, true, options);
  const eastUpper = transformPartHandle(eastUpperRaw, `${entryId}_east_gate_upper`, true);
  const portcullisW = buildPortcullisGate('kp_seagate_portcullis_w', P, options);
  const portcullisE = transformPartHandle(portcullisW, `${entryId}_kp_seagate_portcullis_e`, false);

  const specs = [
    { name: 'west_gate_lower', localOffset: [-8, 0, 0], handle: westLower },
    { name: 'east_gate_lower', localOffset: [8, 0, 0], handle: eastLower },
    { name: 'west_gate_upper', localOffset: [-8, 16, 0], handle: westUpper },
    { name: 'east_gate_upper', localOffset: [8, 16, 0], handle: eastUpper },
    { name: 'kp_seagate_portcullis_w', localOffset: [-7, 5.5, 0], handle: portcullisW, isKinetic: true },
    { name: 'kp_seagate_portcullis_e', localOffset: [7, 5.5, 0], handle: portcullisE, isKinetic: true },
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
    plinth,
    slopeBearing,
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
  plinth,
  slopeBearing,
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
