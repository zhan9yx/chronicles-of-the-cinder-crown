/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l05_grand_harbor_three_arch.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L05
 * Grand Harbor Three-Arch Bridge - Zone B / Tier 1.
 *
 * Envelope: 64m (W) x 16m (D) x 12m (H), base datum +12.0m, peak elevation +24.0m.
 * Wave-25D Upgrade (MegaFacadeCraftV2):
 * - Eliminated horizontal barcode striping on SIDE (+X/-X) abutments via clean
 *   orthogonal plane: 'zy' ashlar courses, stepped wing buttresses, travertine
 *   corner quoins, and recessed arched relief niches with terracotta/bronze accents.
 * - Replaced zebra cross-striped bridge deck with staggered flagstone paving
 *   (plane: 'xz'), subtle longitudinal wheel-rut wear, raised dressed travertine
 *   curbs, dry scupper gutters (closedShell: true, initialMass: 0), crenellated
 *   balustrades, and bronze/terracotta-capped harbor lantern piers.
 * - Expanded palette (>= 6 hue buckets): warm travertine, coastal basalt cutwaters,
 *   weathered granite spandrels, terracotta caps, aged bronze/brass, coastal moss
 *   accents, oak/iron fittings, and warm amber lanterns.
 * - Pure-data plinth/slopeBearing metadata with pier feet & under-bridge clearance.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l05_grand_harbor_three_arch';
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

// Tier 1 Harbor Bridge Palette: warm travertine + basalt cutwaters + granite + terracotta/bronze + moss
const PAL_PRIMARY = Object.freeze({
  basaltWet: 0x3b4450,
  basaltMid: 0x4f5a68,
  graniteMain: 0x877e71,
  graniteLight: 0x9f9687,
  graniteRut: 0x6b6358,
  travertineWarm: 0xcbb798,
  travertineTrim: 0xe2d4bc,
  travertineShadow: 0x9e8b70,
  mortarDark: 0x45403a,
  terracotta: 0xa44d38,
  oakDark: 0x5c422c,
  ironDark: 0x2c323a,
  brassGold: 0xc49742,
  mossAccent: 0x4d6546,
  lanternGlow: 0xffd06e,
});

const PAL_WEATHERED = Object.freeze({
  basaltWet: 0x404a56,
  basaltMid: 0x556170,
  graniteMain: 0x8e8679,
  graniteLight: 0xa69d8e,
  graniteRut: 0x726a5f,
  travertineWarm: 0xc3af90,
  travertineTrim: 0xdacbb3,
  travertineShadow: 0x958369,
  mortarDark: 0x49443e,
  terracotta: 0xad543f,
  oakDark: 0x624730,
  ironDark: 0x303740,
  brassGold: 0xcb9e48,
  mossAccent: 0x546d4c,
  lanternGlow: 0xffda85,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -32.0, y: 0.0, z: -8.0 }),
  max: Object.freeze({ x: 32.0, y: 12.0, z: 8.0 }),
});

export const plinth = Object.freeze({
  kind: 'three_arch_bridge_piers',
  minY: 0.0,
  seatDepthM: 1.5,
  pierFootprints: Object.freeze([
    Object.freeze({ id: 'west_abutment', minX: -32.0, maxX: -28.5, minZ: -8.0, maxZ: 8.0 }),
    Object.freeze({ id: 'west_cutwater_pier', minX: -10.0, maxX: -6.0, minZ: -8.0, maxZ: 8.0 }),
    Object.freeze({ id: 'east_cutwater_pier', minX: 6.0, maxX: 10.0, minZ: -8.0, maxZ: 8.0 }),
    Object.freeze({ id: 'east_abutment', minX: 28.5, maxX: 32.0, minZ: -8.0, maxZ: 8.0 }),
  ]),
  underBridgeClearanceM: Object.freeze({
    centerNavSpanM: 28.0,
    centerNavCrownM: 9.25,
    sideFloodSpanM: 10.5,
    sideFloodCrownM: 9.25,
  }),
});

export const slopeBearing = Object.freeze({
  maxSlopeDeg: 5,
  embedMinM: 0.5,
  embedMaxM: 2.0,
  pierBearing: 'harbor_bed_cutwater_piers',
  pads: Object.freeze([
    Object.freeze({ id: 'pad_west_abutment', x: -30.25, z: 0.0, hx: 1.75, hz: 8.0, baseY: 0.0 }),
    Object.freeze({ id: 'pad_west_pier', x: -8.0, z: 0.0, hx: 2.0, hz: 8.0, baseY: 0.0 }),
    Object.freeze({ id: 'pad_east_pier', x: 8.0, z: 0.0, hx: 2.0, hz: 8.0, baseY: 0.0 }),
    Object.freeze({ id: 'pad_east_abutment', x: 30.25, z: 0.0, hx: 1.75, hz: 8.0, baseY: 0.0 }),
  ]),
});

export const buildingMeta = Object.freeze({
  id,
  nameEn: 'Grand Harbor Three-Arch Bridge',
  nameZh: 'Grand Harbor Three-Arch Bridge',
  tierId: 'Tier 1',
  zoneId: 'Zone B',
  stories: 1,
  footprintM: Object.freeze({ w: 64.0, d: 16.0, h: 12.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Ceremonial Roadway Deck & Abutment Toll Niches', floorY: 10.25, ceilingHeightM: 1.75 }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_harbor_bridge_scuppers',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityL: 9600,
    spillRimY: 10.6,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({ id: 'deck_gutter_inlet', kind: 'inlet', localPos: Object.freeze({ x: 0.0, y: 10.25, z: 6.25 }), normal: Object.freeze({ x: 0, y: -1, z: 0 }), radiusM: 0.2 }),
      Object.freeze({ id: 'side_spout_out', kind: 'outlet', localPos: Object.freeze({ x: 0.0, y: 10.0, z: 8.0 }), normal: Object.freeze({ x: 0, y: 0, z: 1 }), radiusM: 0.18 }),
      Object.freeze({ id: 'gutter_open_top', kind: 'open_top', localPos: Object.freeze({ x: 0.0, y: 10.6, z: -6.25 }), normal: Object.freeze({ x: 0, y: 1, z: 0 }), radiusM: 0.25 }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([]);
export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const megacity = Object.freeze({
  landmarkId: 'L05',
  zoneId: 'Zone B',
  tierId: 'Tier 1',
  centerCoordM: Object.freeze({ x: -148.0, y: 12.0, z: 310.0 }),
  envelopeM: Object.freeze({ w: 64.0, d: 16.0, h: 12.0 }),
  peakElevationYM: 24.0,
  interiorDepth: 'PARTIAL_INTERIOR',
  kits: Object.freeze(['MC-05']),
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
      sizeM: Object.freeze([64.0, 12.0, 16.0]),
      options: Object.freeze(['plan_l05_bridge']),
    }),
    Object.freeze({
      id: 'slot_bridge_ashlar',
      kind: 'wall',
      at: Object.freeze([0, 10.25, 6.0]),
      yaw: 0,
      sizeM: Object.freeze([16.0, 1.5, 0.5]),
      options: Object.freeze(['mat_tier1_limestone', 'mat_tier1_weathered']),
    }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'plan_l05_bridge',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({
          roomId: 'bridge_west_toll_vault',
          floorId: 0,
          floorY: 10.25,
          ceiling: 1.75,
          kind: 'toll_approach',
          x: -24.0,
          z: 0.0,
          hx: 8.0,
          hz: 6.0,
        }),
        Object.freeze({
          roomId: 'bridge_center_roadway',
          floorId: 0,
          floorY: 10.25,
          ceiling: 1.75,
          kind: 'roadway_deck',
          x: 0.0,
          z: 0.0,
          hx: 16.0,
          hz: 6.0,
        }),
        Object.freeze({
          roomId: 'bridge_east_toll_vault',
          floorId: 0,
          floorY: 10.25,
          ceiling: 1.75,
          kind: 'toll_approach',
          x: 24.0,
          z: 0.0,
          hx: 8.0,
          hz: 6.0,
        }),
      ]),
      connectors: Object.freeze([
        Object.freeze({
          id: 'conn_west_deck',
          kind: 'roadway',
          from: 'bridge_west_toll_vault',
          to: 'bridge_center_roadway',
          points: Object.freeze([
            Object.freeze([-17.0, 10.25, 0.0]),
            Object.freeze([-15.0, 10.25, 0.0]),
          ]),
        }),
        Object.freeze({
          id: 'conn_east_deck',
          kind: 'roadway',
          from: 'bridge_center_roadway',
          to: 'bridge_east_toll_vault',
          points: Object.freeze([
            Object.freeze([15.0, 10.25, 0.0]),
            Object.freeze([17.0, 10.25, 0.0]),
          ]),
        }),
      ]),
      targets: Object.freeze([
        Object.freeze({ id: 'tgt_west_toll', kind: 'toll_post', at: Object.freeze([-24.0, 10.25, 0.0]) }),
        Object.freeze({ id: 'tgt_center_deck', kind: 'promenade', at: Object.freeze([0.0, 10.25, 0.0]) }),
        Object.freeze({ id: 'tgt_east_toll', kind: 'toll_post', at: Object.freeze([24.0, 10.25, 0.0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'slot_bridge_ashlar', roomId: 'bridge_center_roadway' }),
      ]),
    }),
    Object.freeze({ id: 'mat_tier1_limestone', kind: 'wall', material: 'ashlar' }),
    Object.freeze({ id: 'mat_tier1_weathered', kind: 'wall', material: 'stone' }),
  ]),
});

function isAlternateFinish(layout) {
  if (!layout) return false;
  if (Array.isArray(layout.slots)) {
    const slot = layout.slots.find((s) => s.id === 'slot_bridge_ashlar');
    if (slot && slot.variantId === 'mat_tier1_weathered') return true;
  }
  return typeof layout.variantKey === 'string' && layout.variantKey.includes('mat_tier1_weathered');
}

function blockHash(a, b, seed) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % 3;
}

/**
 * Orthogonal running-bond block painter tuned for crisp masonry and greedy meshing.
 * Supports plane: 'xy' | 'zy' | 'xz' ONLY (zero barcode or diagonal x+z stripes).
 */
function orthoBlockPainter(plane, baseHex, altLightHex, altDarkHex, courseH, blockW, seed = 17) {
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
    return shades[blockHash(col, row, seed + 11)];
  };
}

function makePainters(useAlt) {
  const pal = useAlt ? PAL_WEATHERED : PAL_PRIMARY;
  return {
    pal,
    // Orthogonal XY painters (FRONT +Z / BACK -Z faces)
    basaltXY: orthoBlockPainter('xy', pal.basaltWet, pal.basaltMid, 0x313944, 12, 24, 1),
    graniteXY: orthoBlockPainter('xy', pal.graniteMain, pal.graniteLight, pal.graniteRut, 12, 24, 2),
    travertineXY: orthoBlockPainter('xy', pal.travertineWarm, pal.travertineTrim, pal.travertineShadow, 12, 24, 3),
    // Orthogonal ZY painters (SIDE +X / -X abutments & inner piers)
    basaltZY: orthoBlockPainter('zy', pal.basaltWet, pal.basaltMid, 0x313944, 12, 24, 4),
    graniteZY: orthoBlockPainter('zy', pal.graniteMain, pal.graniteLight, pal.graniteRut, 12, 24, 5),
    travertineZY: orthoBlockPainter('zy', pal.travertineWarm, pal.travertineTrim, pal.travertineShadow, 12, 24, 6),
    // Orthogonal XZ painter (staggered flagstone deck paving, ZERO zebra cross-stripes!)
    flagstoneXZ: orthoBlockPainter('xz', pal.graniteMain, pal.graniteLight, pal.travertineShadow, 16, 22, 7),
    wheelRutXZ: orthoBlockPainter('xz', pal.graniteRut, pal.graniteMain, 0x5c554b, 16, 24, 8),
    // Clean solid architectural accents
    basaltWetSolid: pal.basaltWet,
    graniteSolid: pal.graniteMain,
    travertineWarm: pal.travertineWarm,
    travertineTrim: pal.travertineTrim,
    travertineShadow: pal.travertineShadow,
    terracotta: pal.terracotta,
    oakDark: pal.oakDark,
    ironDark: pal.ironDark,
    brassGold: pal.brassGold,
    mossAccent: pal.mossAccent,
    lanternGlow: pal.lanternGlow,
  };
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
 * Shared deck crown with staggered flagstone paving (plane: 'xz'), subtle
 * wheel-rut wear, raised travertine curbs, dry rainwater scupper gutters,
 * crenellated balustrades, and bronze/terracotta-capped harbor lanterns.
 */
function buildDeckAndBalustrades(g, P, lanternXs) {
  // Base deck mass
  g.box(0, 160, 32, 255, 162, 223, P.graniteSolid, 'stone');
  // Staggered flagstone surface (y = 163, STRICTLY plane: 'xz')
  g.box(0, 163, 32, 255, 163, 223, P.flagstoneXZ, 'ashlar');
  // Subtle longitudinal wheel-rut wear tracks (z = 74..92 and z = 162..180)
  g.box(0, 163, 74, 255, 163, 92, P.wheelRutXZ, 'stone');
  g.box(0, 163, 162, 255, 163, 180, P.wheelRutXZ, 'stone');
  // Warm travertine centerline spine slabs
  g.box(0, 163, 122, 255, 163, 133, P.travertineWarm, 'ashlar');

  // Raised dressed travertine curbs with recessed dry rainwater scupper gutters
  g.box(0, 160, 16, 255, 167, 31, P.travertineWarm, 'ashlar');
  g.box(0, 160, 224, 255, 167, 239, P.travertineWarm, 'ashlar');
  // Recessed dry gutter channels (zero static water)
  g.clearBox(0, 165, 25, 255, 167, 29);
  g.clearBox(0, 165, 226, 255, 167, 230);

  // Carved stone side waterspout scuppers projecting out at z = 8..16 and z = 239..247
  for (const sx of [64, 192]) {
    g.box(sx - 3, 157, 8, sx + 3, 162, 16, P.travertineTrim, 'ashlar');
    g.clearBox(sx - 1, 160, 8, sx + 1, 162, 16);
    g.box(sx - 3, 157, 239, sx + 3, 162, 247, P.travertineTrim, 'ashlar');
    g.clearBox(sx - 1, 160, 239, sx + 1, 162, 247);
  }

  // Pierced travertine balustrades & crenellated coping (y = 168..183)
  g.box(0, 168, 16, 255, 171, 23, P.travertineTrim, 'ashlar');
  g.box(0, 180, 15, 255, 183, 24, P.travertineTrim, 'ashlar');
  g.box(0, 168, 232, 255, 171, 239, P.travertineTrim, 'ashlar');
  g.box(0, 180, 231, 255, 183, 240, P.travertineTrim, 'ashlar');
  for (let x = 10; x <= 246; x += 18) {
    g.box(x - 3, 172, 17, x + 3, 179, 22, P.travertineWarm, 'ashlar');
    g.box(x - 3, 172, 233, x + 3, 179, 238, P.travertineWarm, 'ashlar');
  }

  // Bronze & terracotta-capped harbor lantern piers rising to y = 191 (12.0m local)
  for (const lx of lanternXs) {
    for (const lz of [19, 236]) {
      g.box(lx - 4, 168, lz - 4, lx + 4, 182, lz + 4, P.travertineWarm, 'ashlar');
      g.box(lx - 5, 183, lz - 5, lx + 5, 184, lz + 5, P.travertineTrim, 'ashlar');
      g.box(lx - 2, 185, lz - 2, lx + 2, 186, lz + 2, P.ironDark, 'iron');
      g.box(lx - 2, 187, lz - 2, lx + 2, 189, lz + 2, P.lanternGlow, 'emissive_rune');
      g.box(lx - 3, 190, lz - 3, lx + 3, 190, lz + 3, P.brassGold, 'brass');
      g.box(lx - 2, 191, lz - 2, lx + 2, 191, lz + 2, P.terracotta, 'tile');
    }
  }
}

/**
 * Outer West Abutment & Flanking Flood Arch Span (256 x 192 x 256 => 16m W x 12m H x 16m D).
 */
function buildWestAbutmentSpan(P, options) {
  const g = new VoxelCraftGrid(256, 192, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid west abutment pier core (x = 8..55, z = 16..239)
  g.box(8, 0, 16, 55, 36, 239, P.basaltWetSolid, 'stone');
  g.box(8, 37, 16, 55, 159, 239, P.graniteSolid, 'stone');

  // Orthogonal XY front/rear skins on west abutment
  g.box(8, 0, 236, 55, 36, 239, P.basaltXY, 'stone');
  g.box(8, 0, 16, 55, 36, 19, P.basaltXY, 'stone');
  g.box(8, 37, 236, 55, 159, 239, P.graniteXY, 'stone');
  g.box(8, 37, 16, 55, 159, 19, P.graniteXY, 'stone');

  // Orthogonal ZY SIDE (-X) abutment face (ZERO horizontal barcode stripes!)
  g.box(6, 0, 16, 9, 36, 239, P.basaltZY, 'stone');
  g.box(6, 37, 16, 9, 159, 239, P.graniteZY, 'stone');
  // Subtle coastal moss band on stepped basalt plinth shelf
  g.box(5, 37, 36, 7, 40, 82, P.mossAccent, 'foliage');
  g.box(5, 37, 174, 7, 40, 218, P.mossAccent, 'foliage');

  // Travertine stringcourses tying side abutment to front/rear
  g.box(4, 36, 14, 55, 41, 241, P.travertineTrim, 'ashlar');
  g.box(4, 154, 14, 55, 159, 241, P.travertineTrim, 'ashlar');

  // Two stepped wing buttresses on SIDE (-X) abutment face (projecting to x = 0)
  for (const bz of [56, 200]) {
    g.box(0, 0, bz - 16, 6, 40, bz + 16, P.basaltZY, 'stone');
    g.box(0, 41, bz - 17, 6, 45, bz + 17, P.travertineTrim, 'ashlar');
    g.box(2, 46, bz - 14, 6, 108, bz + 14, P.graniteZY, 'stone');
    g.box(2, 109, bz - 15, 6, 113, bz + 15, P.travertineTrim, 'ashlar');
    g.box(4, 114, bz - 11, 6, 153, bz + 11, P.travertineWarm, 'ashlar');
  }

  // Centered recessed arched relief niche on SIDE (-X) abutment face
  g.clearBox(6, 56, 108, 12, 132, 148);
  g.box(10, 56, 108, 12, 132, 148, P.basaltZY, 'stone');
  // Travertine pilasters & arch frame flanking niche
  g.box(4, 52, 100, 7, 132, 107, P.travertineTrim, 'ashlar');
  g.box(4, 52, 149, 7, 132, 156, P.travertineTrim, 'ashlar');
  g.box(4, 133, 98, 7, 140, 158, P.travertineTrim, 'ashlar');
  // Terracotta tympanum accent + small bronze harbor emblem inside niche
  g.box(8, 112, 112, 10, 128, 144, P.terracotta, 'tile');
  g.box(8, 80, 120, 10, 102, 136, P.brassGold, 'brass');
  g.box(4, 48, 98, 8, 53, 158, P.travertineWarm, 'ashlar');

  // Alternating warm travertine corner quoins on SIDE (-X) edges
  for (let y = 46; y < 150; y += 16) {
    const extZ = Math.floor(y / 16) % 2 === 0 ? 12 : 7;
    g.box(4, y, 16, 10, y + 9, 16 + extZ, P.travertineTrim, 'ashlar');
    g.box(4, y, 239 - extZ, 10, y + 9, 239, P.travertineTrim, 'ashlar');
  }

  // Inner pier half at x = 224..255
  g.box(224, 0, 16, 255, 36, 239, P.basaltZY, 'stone');
  g.box(224, 37, 16, 255, 159, 239, P.graniteZY, 'stone');

  // Flanking flood arch spandrel (x = 56..223, clear span 10.5m, springY = 64, radius = 84 => crown = 148 = 9.25m)
  const archCx = 140;
  const springY = 64;
  const archR = 84;
  const archR2 = archR * archR;
  g.box(56, 148, 16, 223, 159, 239, P.graniteXY, 'stone');
  for (let x = 56; x <= 223; x += 1) {
    const dx = x - archCx;
    const archY = springY + Math.ceil(Math.sqrt(Math.max(0, archR2 - dx * dx)));
    if (archY <= 147) {
      g.box(x, archY, 16, x, 147, 22, P.graniteSolid, 'stone');
      g.box(x, archY, 233, x, 147, 239, P.graniteSolid, 'stone');
      g.box(x, archY, 23, x, Math.min(147, archY + 4), 232, P.basaltWetSolid, 'stone');
      if (archY + 5 <= 147) {
        g.box(x, archY + 5, 23, x, 147, 232, P.graniteSolid, 'stone');
      }
    }
  }

  // Stepped orthogonal starling cutwater prow on inner pier (x = 224..255)
  for (let tier = 0; tier < 4; tier += 1) {
    const x0 = 224 + tier * 8;
    const zSouth = 240 + tier * 4;
    const zNorth = 15 - tier * 4;
    g.box(x0, 0, zSouth, 255, 36, zSouth + 3, P.basaltWetSolid, 'stone');
    g.box(x0, 37, zSouth, 255, 92, zSouth + 3, P.graniteSolid, 'stone');
    g.box(x0, 93, zSouth, 255, 98, zSouth + 3, P.travertineTrim, 'ashlar');
    g.box(x0, 0, zNorth - 3, 255, 36, zNorth, P.basaltWetSolid, 'stone');
    g.box(x0, 37, zNorth - 3, 255, 92, zNorth, P.graniteSolid, 'stone');
    g.box(x0, 93, zNorth - 3, 255, 98, zNorth, P.travertineTrim, 'ashlar');
  }
  // Moss accents on cutwater ledges
  g.box(236, 37, 244, 255, 40, 247, P.mossAccent, 'foliage');
  g.box(236, 37, 8, 255, 40, 11, P.mossAccent, 'foliage');

  // ArchitecturalRelief arch rings and stepped piers on north & south faces
  const frontRaw = wallFrame(g, 'front', 239);
  const rearRaw = wallFrame(g, 'rear', 16);
  const stampFront = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, color, key);
  const stampRear = (u0, v0, d0, u1, v1, d1, color, key = 'ashlar') => rearRaw(u0, v0, d0, u1, v1, d1, color, key);

  archRing(stampFront, {
    center: archCx,
    spring: springY,
    radius: archR,
    thickness: 8,
    depth: 5,
    stone: P.travertineWarm,
    joint: P.pal.mortarDark,
    key: P.terracotta,
  });
  archRing(stampRear, {
    center: archCx,
    spring: springY,
    radius: archR,
    thickness: 8,
    depth: 5,
    stone: P.travertineWarm,
    joint: P.pal.mortarDark,
    key: P.terracotta,
  });
  steppedPier(stampFront, { center: 28, base: 0, spring: 148, half: 14, stone: P.graniteSolid, trim: P.travertineTrim });
  steppedPier(stampRear, { center: 28, base: 0, spring: 148, half: 14, stone: P.graniteSolid, trim: P.travertineTrim });

  buildDeckAndBalustrades(g, P, [28, 240]);

  options.inspectGrid?.(g, 'bridge_west_abutment');
  return buildCraftAssetHandle(`${entryId}_bridge_west_abutment`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Grand Navigational Arch West Half (256 x 192 x 256 => 16m W x 12m H x 16m D).
 * Paired with its X-mirrored east half to form a wide 28m central navigational arch
 * with crown clearance 9.25m (exceeding 8.5m navClearanceYM).
 */
function buildCenterNavArchHalf(P, options) {
  const g = new VoxelCraftGrid(256, 192, 256, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // West pier half (x = 0..31, z = 16..239)
  g.box(0, 0, 16, 31, 36, 239, P.basaltZY, 'stone');
  g.box(0, 37, 16, 31, 159, 239, P.graniteZY, 'stone');

  // Orthogonal stepped starling cutwater completion on west pier
  for (let tier = 0; tier < 4; tier += 1) {
    const xEnd = 31 - tier * 8;
    const zSouth = 240 + tier * 4;
    const zNorth = 15 - tier * 4;
    g.box(0, 0, zSouth, xEnd, 36, zSouth + 3, P.basaltWetSolid, 'stone');
    g.box(0, 37, zSouth, xEnd, 92, zSouth + 3, P.graniteSolid, 'stone');
    g.box(0, 93, zSouth, xEnd, 98, zSouth + 3, P.travertineTrim, 'ashlar');
    g.box(0, 0, zNorth - 3, xEnd, 36, zNorth, P.basaltWetSolid, 'stone');
    g.box(0, 37, zNorth - 3, xEnd, 92, zNorth, P.graniteSolid, 'stone');
    g.box(0, 93, zNorth - 3, xEnd, 98, zNorth, P.travertineTrim, 'ashlar');
  }

  // Sweeping elliptical central navigational arch (28m full span, crown 9.25m)
  const rx = 224;
  const ry = 92;
  const springY = 56;
  g.box(32, 148, 16, 255, 159, 239, P.graniteXY, 'stone');

  for (let x = 32; x <= 255; x += 1) {
    const t = (255 - x) / rx;
    const archY = springY + Math.ceil(ry * Math.sqrt(Math.max(0, 1 - t * t)));
    if (archY <= 147) {
      g.box(x, archY, 16, x, 147, 22, P.graniteSolid, 'stone');
      g.box(x, archY, 233, x, 147, 239, P.graniteSolid, 'stone');
      g.box(x, archY, 23, x, Math.min(147, archY + 4), 232, P.basaltWetSolid, 'stone');
      if (archY + 5 <= 147) {
        g.box(x, archY + 5, 23, x, 147, 232, P.graniteSolid, 'stone');
      }
      // Dressed warm travertine voussoir trim along arch intrados (offset proud by 2 voxels, zero z-fighting)
      g.box(x, Math.max(springY, archY - 4), 14, x, Math.min(152, archY + 4), 15, P.travertineWarm, 'ashlar');
      g.box(x, Math.max(springY, archY - 4), 240, x, Math.min(152, archY + 4), 241, P.travertineWarm, 'ashlar');
    }
  }

  // Relief keystone with terracotta & brass boss, plus continuous travertine cornice
  g.box(246, 142, 12, 255, 158, 15, P.travertineTrim, 'ashlar');
  g.box(246, 142, 240, 255, 158, 243, P.travertineTrim, 'ashlar');
  g.box(249, 146, 11, 255, 154, 12, P.terracotta, 'tile');
  g.box(249, 146, 243, 255, 154, 244, P.brassGold, 'brass');
  g.box(0, 156, 13, 255, 160, 15, P.travertineTrim, 'ashlar');
  g.box(0, 156, 240, 255, 160, 242, P.travertineTrim, 'ashlar');

  buildDeckAndBalustrades(g, P, [128, 248]);

  options.inspectGrid?.(g, 'bridge_center_west');
  return buildCraftAssetHandle(`${entryId}_bridge_center_west`, g, {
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
    id: 'sock_west_toll_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -24.0, y: 10.25, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -24.0, y: 10.25, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -24.0, y: 10.25, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_east_toll_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 24.0, y: 10.25, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 24.0, y: 10.25, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 24.0, y: 10.25, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bridge_plaque',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.5 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 5.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_bridge_lantern_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 5.25 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 6.0 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 5.25 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_bridge_scupper_inlet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 5.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 10.25, z: 4.75 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'west_toll_counter',
      kind: 'counter',
      socket: 'sock_west_toll_counter',
      at: Object.freeze([-24.0, 10.25, 0.0]),
    }),
    Object.freeze({
      id: 'east_toll_counter',
      kind: 'counter',
      socket: 'sock_east_toll_counter',
      at: Object.freeze([24.0, 10.25, 0.0]),
    }),
    Object.freeze({
      id: 'bridge_harbor_plaque',
      kind: 'text',
      socket: 'sock_bridge_plaque',
      at: Object.freeze([0.0, 11.25, 6.0]),
    }),
    Object.freeze({
      id: 'bridge_lantern_south',
      kind: 'light',
      socket: 'sock_bridge_lantern_south',
      at: Object.freeze([0.0, 11.75, 6.75]),
    }),
    Object.freeze({
      id: 'bridge_scupper_inlet',
      kind: 'water',
      socket: 'sock_bridge_scupper_inlet',
      at: Object.freeze([0.0, 10.25, 6.25]),
    }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const useAlt = isAlternateFinish(options.layout);
  const P = makePainters(useAlt);

  const westAbut = buildWestAbutmentSpan(P, options);
  const eastAbut = transformPartHandle(westAbut, `${entryId}_bridge_east_abutment`, true);
  const centerW = buildCenterNavArchHalf(P, options);
  const centerE = transformPartHandle(centerW, `${entryId}_bridge_center_east`, true);

  const specs = [
    { name: 'bridge_west_abutment', localOffset: [-24, 0, 0], handle: westAbut },
    { name: 'bridge_center_west', localOffset: [-8, 0, 0], handle: centerW },
    { name: 'bridge_center_east', localOffset: [8, 0, 0], handle: centerE },
    { name: 'bridge_east_abutment', localOffset: [24, 0, 0], handle: eastAbut },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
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
