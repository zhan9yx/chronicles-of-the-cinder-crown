/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l07_grand_harbor_tavern_bonded.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L07
 * Grand Harbor Tavern and Bonded Cargo Exchange (总码头酒馆与保税货栈).
 *
 * Zone B / Tier 1, center (48, 12, 424), envelope 32m x 24m x 15m, peak 27m.
 * Kits: MC-11, MC-12. Complex refs: cx_courtyard_hotel_lobby, cx_courtyard_hotel_stair.
 * FULL_INTERIOR, dry tavern kitchen trough (fc_tavern_kitchen_trough) and dry market
 * draw well (fc_market_draw_well) fed by coastal aquifer seep (fs_market_well_aquifer).
 * Zero static water voxels.
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l07_grand_harbor_tavern_bonded';
export const entryId = id;
export const category = 'building';

const VS = 0.0625; // 16 voxels/m
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'iron',
  'brass',
  'glass',
  'emissive_rune',
]);

// Tier 1 Port Market & Tavern Palette
const PAL = Object.freeze({
  stoneDark: 0x545c66,
  stoneMid: 0x676b6c,
  stoneWarm: 0x7c766a,
  ashlarTrim: 0x898173,
  ashlarKey: 0x978e7f,
  mortarDark: 0x454a50,
  plasterBase: 0xd0c2ab,
  plasterWarm: 0xe0d5c0,
  timberDark: 0x503a28,
  timberMid: 0x684c35,
  timberLight: 0x846447,
  tileBase: 0x8f4936,
  tileBright: 0xb3583f,
  tileRidge: 0x783a29,
  ironDark: 0x2f343a,
  brassGold: 0xc29848,
  glassTint: 0x8ea4b2,
  hearthGlow: 0xffa042,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -16.0, y: 0.0, z: -12.0 }),
  max: Object.freeze({ x: 16.0, y: 15.0, z: 12.0 }),
});

export const megacity = Object.freeze({
  landmarkId: 'L07',
  zoneId: 'Zone B',
  tierId: 'Tier 1',
  centerCoordM: Object.freeze({ x: 48.0, y: 12.0, z: 424.0 }),
  envelopeM: Object.freeze({ w: 32.0, d: 24.0, h: 15.0 }),
  peakElevationYM: 27.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-11', 'MC-12']),
  complexPrototypeRefs: Object.freeze([
    'cx_courtyard_hotel_lobby',
    'cx_courtyard_hotel_stair',
  ]),
  viewpointAnchors: Object.freeze(['V2', 'V3']),
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L07',
  name: 'Grand Harbor Tavern and Bonded Cargo Exchange',
  nameEn: 'Grand Harbor Tavern and Bonded Cargo Exchange',
  nameZh: '总码头酒馆与保税货栈',
  category,
  zoneId: 'Zone B',
  tierId: 'Tier 1',
  interiorDepth: 'FULL_INTERIOR',
  stories: 3,
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ width: 32.0, depth: 24.0, height: 15.0 }),
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Tavern Taproom, Kitchen & Bonded Exchange', elevationM: 0.0, clearHeightM: 4.25 }),
    Object.freeze({ floorId: 1, name: 'Harbor Banquet Gallery & Clerk Loft', elevationM: 4.5, clearHeightM: 3.25 }),
    Object.freeze({ floorId: 2, name: 'Sea-Captain Guest Chambers', elevationM: 8.0, clearHeightM: 3.25 }),
  ]),
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_tavern_kitchen_trough',
    closedShell: true,
    initialMass: 0,
    capacityL: 480,
    spillRimY: 1.0,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: -10.5, y: 1.0, z: -7.5 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.75,
      }),
      Object.freeze({
        id: 'drain_plug',
        kind: 'outlet',
        localPos: Object.freeze({ x: -10.5, y: 0.375, z: -8.25 }),
        normal: Object.freeze({ x: 0, y: -1, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
  Object.freeze({
    id: 'fc_market_draw_well',
    closedShell: true,
    initialMass: 0,
    capacityL: 4200,
    spillRimY: 1.125,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 12.0, y: 1.125, z: 9.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.875,
      }),
      Object.freeze({
        id: 'aquifer_base',
        kind: 'inlet',
        localPos: Object.freeze({ x: 12.0, y: 0.125, z: 9.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.5,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_market_well_aquifer',
    upstream: 'coastal_groundwater_table',
    gate: 'passive_seep',
    allowedKinds: Object.freeze(['water']),
    localPos: Object.freeze({ x: 12.0, y: 0.0, z: 9.0 }),
  }),
]);

export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan_shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [32, 15, 24], options: ['tavern_exchange_plan'] },
    { id: 'stair_lobby_to_banquet', kind: 'stair', at: [2, 0, -4], yaw: 0, sizeM: [4, 4.5, 10], options: ['tavern_stair_lower'] },
    { id: 'stair_banquet_to_chambers', kind: 'stair', at: [6, 4.5, -4], yaw: 0, sizeM: [4, 3.5, 10], options: ['tavern_stair_upper'] },
    { id: 'door_tavern_front', kind: 'door', at: [-8, 0, 10], yaw: 0, sizeM: [3, 3.25, 1], options: ['tavern_oak_door'] },
    { id: 'win_taproom_front', kind: 'window', at: [-3, 1.25, 10], yaw: 0, sizeM: [2, 2, 0.75], options: ['leaded_tavern_win'] },
    { id: 'floor_taproom', kind: 'floor', at: [-8, 0, 4], yaw: 0, sizeM: [14, 0.25, 12], options: ['oak_plank_floor'] },
    { id: 'sign_harbor_tavern', kind: 'sign', at: [-8, 3.25, 9.75], yaw: 0, sizeM: [2, 0.75, 0.25], options: ['anchor_flagon_sign'] },
  ],
  variants: [
    {
      id: 'tavern_exchange_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        {
          roomId: 'tavern_taproom',
          floorId: 0,
          floorY: 0,
          ceiling: 4.25,
          kind: 'tavern',
          x: -8,
          z: 4,
          hx: 7,
          hz: 6,
          doors: [{ x: -8, z: 9.5, hx: 1.5, hz: 0.5 }],
        },
        {
          roomId: 'tavern_kitchen',
          floorId: 0,
          floorY: 0,
          ceiling: 4.25,
          kind: 'kitchen',
          x: -8,
          z: -6,
          hx: 7,
          hz: 4,
        },
        {
          roomId: 'bonded_exchange_hall',
          floorId: 0,
          floorY: 0,
          ceiling: 4.25,
          kind: 'warehouse',
          x: 7,
          z: 0,
          hx: 8,
          hz: 10,
        },
        {
          roomId: 'banquet_gallery',
          floorId: 1,
          floorY: 4.5,
          ceiling: 3.25,
          kind: 'banquet',
          x: 0,
          z: 0,
          hx: 14,
          hz: 10,
        },
        {
          roomId: 'captain_chambers',
          floorId: 2,
          floorY: 8.0,
          ceiling: 3.25,
          kind: 'inn_rooms',
          x: 0,
          z: 0,
          hx: 14,
          hz: 10,
        },
      ],
      connectors: [
        { id: 'pass_taproom_kitchen', kind: 'door', from: 'tavern_taproom', to: 'tavern_kitchen', points: [[-8, 0, -1.5], [-8, 0, -2.5]] },
        { id: 'pass_taproom_exchange', kind: 'door', from: 'tavern_taproom', to: 'bonded_exchange_hall', points: [[-1.5, 0, 2], [-0.5, 0, 2]] },
        { id: 'stair_lobby_to_banquet', kind: 'stair', from: 'bonded_exchange_hall', to: 'banquet_gallery' },
        { id: 'stair_banquet_to_chambers', kind: 'stair', from: 'banquet_gallery', to: 'captain_chambers' },
      ],
      targets: [
        { id: 'tgt_taproom_bar', kind: 'bar', at: [-8, 0, 4] },
        { id: 'tgt_kitchen_trough', kind: 'kitchen', at: [-8, 0, -6] },
        { id: 'tgt_bonded_scales', kind: 'exchange', at: [7, 0, 0] },
        { id: 'tgt_banquet_table', kind: 'banquet', at: [-4, 4.5, 0] },
        { id: 'tgt_guest_landing', kind: 'inn', at: [-4, 8.0, 0] },
      ],
      parts: [
        { id: 'door_tavern_front', roomId: 'tavern_taproom' },
        { id: 'win_taproom_front', roomId: 'tavern_taproom' },
        { id: 'floor_taproom', roomId: 'tavern_taproom' },
        { id: 'sign_harbor_tavern', roomId: 'tavern_taproom' },
      ],
    },
    { id: 'tavern_stair_lower', kind: 'stair', widthM: 1.75, points: [[0, 0, 3.5], [0, 4.5, -3.5]] },
    { id: 'tavern_stair_upper', kind: 'stair', widthM: 1.75, points: [[0, 0, 3.5], [0, 3.5, -3.5]] },
    { id: 'tavern_oak_door', kind: 'door', frame: 'oak_arch', sizeM: [2.5, 3.0, 0.75] },
    { id: 'leaded_tavern_win', kind: 'window', frame: 'timber_mullion', sizeM: [1.75, 1.75, 0.5], infill: 'glass' },
    { id: 'oak_plank_floor', kind: 'floor', material: 'timber' },
    { id: 'anchor_flagon_sign', kind: 'sign', material: 'iron', motif: 'harbor_anchor' },
  ],
});

const coursePaint = (kind, hex) => {
  const fn = paint(kind, hex);
  return (_x, y, _z) => fn(0, (y >> 3) << 3, 0);
};

function makePainters() {
  return {
    stoneDark: coursePaint('ashlar', PAL.stoneDark),
    stoneMid: coursePaint('ashlar', PAL.stoneMid),
    stoneWarm: coursePaint('ashlar', PAL.stoneWarm),
    ashlarTrim: coursePaint('ashlar', PAL.ashlarTrim),
    ashlarKey: coursePaint('ashlar', PAL.ashlarKey),
    plasterBase: coursePaint('plaster', PAL.plasterBase),
    plasterWarm: coursePaint('plaster', PAL.plasterWarm),
    timberDark: coursePaint('timber', PAL.timberDark),
    timberMid: coursePaint('timber', PAL.timberMid),
    timberLight: coursePaint('timber', PAL.timberLight),
    tileBase: coursePaint('tile', PAL.tileBase),
    tileBright: coursePaint('tile', PAL.tileBright),
    tileRidge: coursePaint('tile', PAL.tileRidge),
    ironDark: coursePaint('metal', PAL.ironDark),
    brassGold: coursePaint('metal', PAL.brassGold),
  };
}

function cloneHandle(srcHandle, newAssetId, mirrorX = false, mirrorZ = false) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const flipWinding = (mirrorX ? 1 : 0) ^ (mirrorZ ? 1 : 0);
  const buffers = [];
  const children = [];

  for (const buf of srcBuffers) {
    if (!buf || !buf.positions || !buf.positions.length) { buffers.push({ ...buf }); continue; }
    const positions = (mirrorX || mirrorZ) ? new Float32Array(buf.positions) : buf.positions;
    const normals = (buf.normals && buf.normals.length) ? ((mirrorX || mirrorZ) ? new Float32Array(buf.normals) : buf.normals) : buf.normals;
    const colors = buf.colors;
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = flipWinding ? new IndexCtor(buf.indices) : buf.indices;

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
      if (indices && indices.length) for (let i = 0; i < indices.length; i += 3) {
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
        index: indices ? { array: indices, count: indices.length } : null,
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }

  const sb = srcHandle.bounds;
  const boundsOut = {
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
    bounds: boundsOut,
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
    bounds: boundsOut,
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
 * Build an 8m x 15m x 12m (128 x 240 x 192) Tavern/Bonded Exchange Bay.
 * Instanced 4x across X (-12, -4, +4, +12) and mirrored front/rear across Z (+6, -6) -> 32m x 24m x 15m!
 */
function buildTavernBay(P, options, role, endWall = false) {
  const dimX = 128; // 8m
  const dimY = 240; // 15m
  const dimZ = 192; // 12m
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Ground stone plinth & oak floor
  g.box(0, 0, 0, 127, 5, 191, P.stoneDark, 'stone');
  g.box(4, 5, 4, 123, 6, 187, P.timberMid, 'timber');

  // Front stone arcade wall (z: 152..166)
  g.box(0, 6, 152, 127, 71, 166, P.stoneWarm, 'stone');
  for (const cx of [32, 96]) {
    const r = 20;
    const springY = 44;
    g.clearBox(cx - r, 6, 148, cx + r, springY, 172);
    for (let dx = -r; dx <= r; dx += 1) {
      const ay = springY + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(cx + dx, springY, 148, cx + dx, ay, 172);
    }
  }
  const frontRaw = wallFrame(g, 'front', 166);
  const stampFront = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, col, key);
  for (const cx of [32, 96]) {
    archRing(stampFront, {
      center: cx,
      spring: 44,
      radius: 20,
      thickness: 5,
      depth: 4,
      stone: P.ashlarTrim,
      joint: PAL.mortarDark,
      key: P.ashlarKey,
    });
  }
  for (const px of [8, 64, 119]) {
    steppedPier(stampFront, {
      center: px,
      base: 6,
      spring: 44,
      half: 5,
      stone: P.stoneMid,
      trim: P.ashlarTrim,
    });
  }

  if (role === 'tavern') {
    // Taproom bar counter & hanging iron tavern sign
    g.box(12, 6, 40, 116, 23, 54, P.timberDark, 'timber');
    g.box(10, 24, 38, 118, 26, 56, P.timberLight, 'timber');
    g.box(62, 56, 167, 66, 60, 186, P.ironDark, 'iron');
    g.box(63, 44, 172, 65, 55, 184, P.timberDark, 'timber');
    g.box(62, 46, 176, 66, 52, 180, P.brassGold, 'brass');
  } else {
    // Kitchen hearth, chimney flue to 15.0m, and dry stone kitchen trough (fc_tavern_kitchen_trough)
    g.box(16, 6, 24, 52, 237, 56, P.stoneDark, 'stone');
    g.clearBox(22, 6, 30, 46, 239, 50);
    g.box(24, 7, 32, 44, 13, 46, PAL.hearthGlow, 'emissive_rune');
    g.box(14, 236, 22, 54, 239, 58, P.ashlarKey, 'ashlar');
    // Dry stone kitchen trough (zero water voxels!)
    g.box(64, 6, 44, 108, 16, 74, P.ashlarTrim, 'ashlar');
    g.clearBox(69, 9, 49, 103, 16, 69);
    g.box(84, 6, 57, 88, 8, 61, P.brassGold, 'brass');
  }

  // 2F Jetty overhang & Timber-Framed Plaster Upper Stories (y: 72..180)
  g.box(0, 72, 0, 127, 76, 172, P.timberDark, 'timber');
  g.box(0, 77, 156, 127, 180, 172, P.plasterBase, 'plaster');
  g.box(0, 128, 0, 127, 132, 156, P.timberMid, 'timber');
  g.box(0, 126, 171, 127, 132, 174, P.timberDark, 'timber');
  for (const px of [4, 64, 123]) {
    g.box(px - 2, 77, 171, px + 2, 180, 174, P.timberDark, 'timber');
  }
  for (const cx of [32, 96]) {
    g.clearBox(cx - 10, 90, 154, cx + 10, 116, 175);
    g.box(cx - 10, 90, 164, cx + 10, 116, 165, PAL.glassTint, 'glass');
    g.clearBox(cx - 10, 142, 154, cx + 10, 166, 175);
    g.box(cx - 10, 142, 164, cx + 10, 166, 165, PAL.glassTint, 'glass');
  }

  // Timber eaves cornice closing wall-top to roof soffit
  g.box(0, 179, 168, 127, 182, 180, P.timberDark, 'timber');

  // Optional short-end wall + full half-gable closure (x: 0..9) for outer West/East ends
  if (endWall) {
    // 1F stone masonry end wall with ashlar corner quoins & recessed glazed window
    g.box(0, 6, 0, 9, 71, 166, P.stoneWarm, 'stone');
    g.box(0, 6, 156, 3, 71, 166, P.ashlarTrim, 'ashlar');
    g.clearBox(0, 26, 62, 10, 54, 96);
    g.box(0, 24, 60, 3, 27, 98, P.ashlarKey, 'ashlar');
    g.box(4, 27, 62, 6, 53, 96, PAL.glassTint, 'glass');
    g.box(3, 27, 78, 7, 53, 80, P.timberDark, 'timber');

    // 2F & 3F timber-framed lime plaster end wall
    g.box(0, 72, 0, 9, 76, 172, P.timberDark, 'timber');
    g.box(0, 77, 0, 9, 180, 172, P.plasterBase, 'plaster');
    g.box(0, 126, 0, 2, 132, 174, P.timberDark, 'timber');
    g.box(0, 177, 0, 2, 181, 176, P.timberDark, 'timber');
    for (const pz of [0, 54, 112, 168]) {
      g.box(0, 77, pz, 2, 180, pz + 4, P.timberDark, 'timber');
    }
    // 2F & 3F recessed glazed windows with timber mullions
    for (const [wy0, wy1] of [[90, 116], [142, 166]]) {
      g.clearBox(0, wy0, 66, 10, wy1, 100);
      g.box(0, wy0 - 2, 64, 3, wy0 + 1, 102, P.timberMid, 'timber');
      g.box(4, wy0 + 1, 66, 6, wy1 - 1, 100, PAL.glassTint, 'glass');
      g.box(3, wy0 + 1, 82, 7, wy1 - 1, 84, P.timberDark, 'timber');
    }

    // Half-gable triangular infill under roof (joins mirrored partner at z=0 into full sealed gable)
    for (let dy = 0; dy <= 50; dy += 1) {
      const zEdge = Math.max(0, 182 - Math.round(dy * 3.6));
      const y = 181 + dy;
      const zFill = Math.min(176, zEdge);
      g.box(0, y, 0, 9, y, zFill, P.plasterWarm, 'plaster');
      g.box(0, y, Math.max(0, zFill - 4), 2, y, zFill, P.timberDark, 'timber');
    }
    // Gable king-post, collar beam, and small attic loft window
    g.box(0, 181, 0, 2, 232, 5, P.timberDark, 'timber');
    g.box(0, 204, 0, 2, 208, 92, P.timberDark, 'timber');
    g.clearBox(0, 190, 22, 10, 210, 48);
    g.box(0, 188, 20, 3, 191, 50, P.timberMid, 'timber');
    g.box(4, 191, 22, 6, 209, 48, PAL.glassTint, 'glass');
    g.box(3, 191, 34, 7, 209, 36, P.timberDark, 'timber');
  }

  // Pitched Terracotta Tile Roof (y: 181..235)
  for (let dy = 0; dy <= 50; dy += 1) {
    const zEdge = Math.max(0, 182 - Math.round(dy * 3.6));
    const y = 181 + dy;
    const tp = (dy % 6 < 3) ? P.tileBase : P.tileBright;
    g.box(0, y, Math.max(0, zEdge - 4), 127, y, zEdge, tp, 'tile');
  }
  g.box(0, 231, 0, 127, 235, 5, P.tileRidge, 'tile');

  const tag = `${role}${endWall ? '_end' : ''}_bay`;
  options.inspectGrid?.(g, `tavern_${tag}`);
  return buildCraftAssetHandle(`${entryId}_${tag}`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Build the dry Market Draw Well (fc_market_draw_well, 3.0m x 4.0m x 3.0m = 48 x 64 x 48).
 * Zero static water voxels!
 */
function buildDryDrawWell(P, options) {
  const g = new VoxelCraftGrid(48, 64, 48, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 24;
  const cz = 24;
  for (let z = 6; z <= 42; z += 1) {
    for (let x = 6; x <= 42; x += 1) {
      const r = Math.hypot(x - cx, z - cz);
      if (r >= 10 && r <= 16) {
        g.box(x, 0, z, x, 18, z, P.ashlarTrim, 'ashlar');
      }
    }
  }
  g.box(cx - 14, 18, cz - 2, cx - 11, 44, cz + 2, P.timberDark, 'timber');
  g.box(cx + 11, 18, cz - 2, cx + 14, 44, cz + 2, P.timberDark, 'timber');
  g.box(cx - 12, 32, cz - 1, cx + 12, 35, cz + 1, P.timberLight, 'timber');
  g.box(cx + 14, 30, cz - 2, cx + 17, 36, cz + 2, P.ironDark, 'iron');
  for (let dy = 0; dy <= 12; dy += 1) {
    g.box(cx - 18, 44 + dy, cz - 15 + dy, cx + 18, 44 + dy, cz + 15 - dy, P.tileBase, 'tile');
  }
  options.inspectGrid?.(g, 'fc_market_draw_well');
  return buildCraftAssetHandle(`${entryId}_market_draw_well`, g, {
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
    id: 'sock_door_tavern_front',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: 11.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: 10.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: 11.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_taproom_bar',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: 6.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: 4.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -8.0, y: 0.0, z: 6.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_kitchen_trough',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -10.5, y: 0.0, z: -5.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -10.5, y: 0.0, z: -6.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -10.5, y: 0.0, z: -5.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_bonded_cargo_pad',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 0.0, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 0.0, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 7.0, y: 0.0, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_market_draw_well',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 12.0, y: 0.0, z: 11.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 12.0, y: 0.0, z: 10.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 12.0, y: 0.0, z: 11.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_kitchen_hearth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -11.5, y: 0.0, z: -4.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -11.5, y: 0.0, z: -4.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -11.5, y: 0.0, z: -4.0 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'door_tavern_front',
      kind: 'door',
      socket: 'sock_door_tavern_front',
      at: Object.freeze([-8.0, 0.0, 10.0]),
    }),
    Object.freeze({
      id: 'taproom_bar_counter',
      kind: 'counter',
      socket: 'sock_taproom_bar',
      at: Object.freeze([-8.0, 1.0, 4.0]),
    }),
    Object.freeze({
      id: 'tavern_kitchen_trough',
      kind: 'water',
      socket: 'sock_kitchen_trough',
      at: Object.freeze([-10.5, 1.0, -7.5]),
    }),
    Object.freeze({
      id: 'bonded_exchange_cargo',
      kind: 'cargo',
      socket: 'sock_bonded_cargo_pad',
      at: Object.freeze([7.0, 0.25, 0.0]),
      accepts: Object.freeze(['cargo', 'crate', 'parcel']),
      clearanceM: Object.freeze([2.0, 1.5, 2.0]),
    }),
    Object.freeze({
      id: 'market_draw_well',
      kind: 'water',
      socket: 'sock_market_draw_well',
      at: Object.freeze([12.0, 1.125, 9.0]),
    }),
    Object.freeze({
      id: 'kitchen_hearth_light',
      kind: 'light',
      socket: 'sock_kitchen_hearth',
      at: Object.freeze([-11.5, 1.0, -5.5]),
    }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const layout = options.layout ?? null;
  const P = makePainters();

  const tavernBay = buildTavernBay(P, options, 'tavern', false);
  const tavernEndBay = buildTavernBay(P, options, 'tavern', true);
  const kitchenEndBay = buildTavernBay(P, options, 'kitchen', true);
  const drawWell = buildDryDrawWell(P, options);

  // 32m (4 x 8m bays: -12, -4, +4, +12) x 24m (2 x 12m halves: +6, -6) x 15m + draw well
  const specs = [
    { name: 'tavern_sw', localOffset: [-12, 0, 6], handle: tavernEndBay },
    { name: 'tavern_sc_w', localOffset: [-4, 0, 6], handle: cloneHandle(tavernBay, `${entryId}_sc_w`, true, false) },
    { name: 'bonded_sc_e', localOffset: [4, 0, 6], handle: tavernBay },
    { name: 'bonded_se', localOffset: [12, 0, 6], handle: cloneHandle(tavernEndBay, `${entryId}_se`, true, false) },
    { name: 'kitchen_nw', localOffset: [-12, 0, -6], handle: cloneHandle(kitchenEndBay, `${entryId}_nw`, false, true) },
    { name: 'kitchen_nc_w', localOffset: [-4, 0, -6], handle: cloneHandle(tavernBay, `${entryId}_nc_w`, true, true) },
    { name: 'vault_nc_e', localOffset: [4, 0, -6], handle: cloneHandle(tavernBay, `${entryId}_nc_e`, false, true) },
    { name: 'vault_ne', localOffset: [12, 0, -6], handle: cloneHandle(tavernEndBay, `${entryId}_ne`, true, true) },
    { name: 'fc_market_draw_well', localOffset: [12, 0, 9], handle: drawWell },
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

  const interiorMeta = {
    variantKey: layout?.variantKey ?? null,
    floors: buildingMeta.floors,
    interiorDepth: megacity.interiorDepth,
  };

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: {
      assetId: entryId,
      landmarkId: megacity.landmarkId,
      voxelSizeMeters: VS,
      buildingMeta,
      interiorMeta,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    entryId,
    assetId: entryId,
    category,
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
    interiorMeta,
    roomKit,
    fluidContainers,
    fluidSources,
    hydroRotors,
    kineticParts,
    interactionSockets,
    atomicSpec,
    megacity,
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
  build,
});
