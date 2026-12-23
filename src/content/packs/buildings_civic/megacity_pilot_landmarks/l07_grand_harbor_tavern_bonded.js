/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l07_grand_harbor_tavern_bonded.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L07
 * Grand Harbor Tavern and Bonded Cargo Exchange.
 *
 * Zone B / Tier 1, center (48, 12, 424), envelope 32m x 24m x 15m, peak 27m.
 * Kits: MC-11, MC-12. Complex refs: cx_courtyard_hotel_lobby, cx_courtyard_hotel_stair.
 * FULL_INTERIOR, dry tavern kitchen trough (fc_tavern_kitchen_trough) and dry market
 * draw well (fc_market_draw_well) fed by coastal aquifer seep (fs_market_well_aquifer).
 * Zero static water voxels.
 *
 * Wave-25D MegaFacadeCraftV2 rebuild (OPT5_MERCANTILE_TIMBER_COPPER + OPT2 stone base):
 * - Rusticated coastal stone ground arcade (deep 14-voxel arches, corner quoins, stepped piers)
 * - Timber-framed jettied upper stories with exposed oak beams, knee braces, and warm plaster infill
 * - Stepped Flemish/maritime gables on front/back cross-gables & end walls
 * - Dormer windows, projecting oriel bay windows, timber balconies with balusters
 * - Tall brick & stone chimneys, iron-bracketed hanging tavern sign, cargo hoist beam & pulley
 * - Orthogonal terracotta (tavern wing) & coastal slate (bonded wing) roofs with verdigris copper cupola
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
  'brick',
  'copper',
  'iron',
  'brass',
  'glass',
  'emissive_rune',
]);

// Rich multi-hue maritime mercantile palette (8+ hue buckets)
const PAL = Object.freeze({
  // Cool coastal granite base
  stoneDark: 0x4b5561,
  stoneMid: 0x626d7a,
  stoneLight: 0x778290,
  // Warm sandstone/travertine quoins & trim
  ashlarTrim: 0xa49378,
  ashlarKey: 0xbba98c,
  mortarDark: 0x3b4149,
  // Warm cream lime plaster
  plasterBase: 0xd8cab2,
  plasterWarm: 0xe6dac5,
  // Exposed oak timber framing
  timberDark: 0x463020,
  timberMid: 0x63442d,
  timberLight: 0x805a3c,
  // Terracotta clay tile roof (Tavern wing)
  tileBase: 0x9e4330,
  tileBright: 0xb8533b,
  tileRidge: 0x763022,
  // Coastal blue-slate roof (Bonded Exchange wing)
  slateBase: 0x3d4e5e,
  slateBright: 0x4d6275,
  slateRidge: 0x2e3c49,
  // Chimney brick
  brickBase: 0x8c4034,
  brickDark: 0x6e3128,
  // Verdigris copper accents
  copperBase: 0x477d71,
  copperLight: 0x5c9689,
  copperDark: 0x345e54,
  // Metals, glass & warm lantern glow
  ironDark: 0x2b3036,
  brassGold: 0xc99a42,
  glassTint: 0x89a9ba,
  hearthGlow: 0xffa642,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -16.0, y: 0.0, z: -12.0 }),
  max: Object.freeze({ x: 16.0, y: 15.0, z: 12.0 }),
});

export const plinth = Object.freeze({
  enabled: true,
  kind: 'rusticated_stone_quay_plinth',
  heightM: 0.5,
  marginM: 0.25,
  material: 'stone',
});

export const slopeBearing = Object.freeze({
  mode: 'pier_plinth_level',
  maxGradeDeg: 18,
  embedDepthM: 0.75,
  allowStepTerrace: true,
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
    initialVolumeLiters: 0,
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
    initialVolumeLiters: 0,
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

const courseHex = (base, alt, step = 18) => (_x, y, _z) => ((Math.floor(y / step) & 1) === 0 ? base : alt);

function makePainters() {
  return {
    stoneDarkXY: PAL.stoneDark,
    stoneMidXY: courseHex(PAL.stoneMid, 0x596470, 20),
    stoneLightXY: PAL.stoneLight,
    stoneMidZY: courseHex(PAL.stoneMid, 0x596470, 20),
    stoneDarkXZ: PAL.stoneDark,
    ashlarTrimXY: PAL.ashlarTrim,
    ashlarTrimZY: PAL.ashlarTrim,
    ashlarKey: PAL.ashlarKey,
    plasterXY: PAL.plasterBase,
    plasterZY: PAL.plasterBase,
    plasterWarmXY: PAL.plasterWarm,
    plasterWarmZY: PAL.plasterWarm,
    timberDark: PAL.timberDark,
    timberMid: PAL.timberMid,
    timberLight: PAL.timberLight,
    tileXZ: PAL.tileBase,
    tileBrightXZ: PAL.tileBright,
    tileRidge: PAL.tileRidge,
    slateXZ: PAL.slateBase,
    slateBrightXZ: PAL.slateBright,
    slateRidge: PAL.slateRidge,
    brickXY: courseHex(PAL.brickBase, 0x7e382e, 14),
    brickDark: PAL.brickDark,
    copperBase: PAL.copperBase,
    copperLight: PAL.copperLight,
    copperDark: PAL.copperDark,
    ironDark: PAL.ironDark,
    brassGold: PAL.brassGold,
  };
}

function cloneHandle(srcHandle, newAssetId, mirrorX = false, mirrorZ = false) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const flipWinding = (mirrorX ? 1 : 0) ^ (mirrorZ ? 1 : 0);
  const buffers = [];
  const children = [];

  for (const buf of srcBuffers) {
    if (!buf || !buf.positions || !buf.positions.length) {
      buffers.push({ ...buf });
      continue;
    }
    const positions = (mirrorX || mirrorZ) ? new Float32Array(buf.positions) : buf.positions;
    const normals = (buf.normals && buf.normals.length)
      ? ((mirrorX || mirrorZ) ? new Float32Array(buf.normals) : buf.normals)
      : buf.normals;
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
    if (flipWinding && indices && indices.length) {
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

/** Add a recessed mullioned window on the front (+Z) wall face with optional warm glow backing. */
function addFrontWindow(g, P, cx, y0, y1, zWall, halfW = 11, glow = false) {
  const x0 = cx - halfW;
  const x1 = cx + halfW;
  g.clearBox(x0, y0, zWall - 10, x1, y1, zWall + 4);
  // Sill & lintel
  g.box(x0 - 2, y0 - 2, zWall - 2, x1 + 2, y0, zWall + 5, P.timberDark, 'timber');
  g.box(x0 - 2, y1, zWall - 2, x1 + 2, y1 + 2, zWall + 4, P.timberDark, 'timber');
  // Jambs
  g.box(x0 - 2, y0, zWall - 2, x0, y1, zWall + 3, P.timberDark, 'timber');
  g.box(x1, y0, zWall - 2, x1 + 2, y1, zWall + 3, P.timberDark, 'timber');
  // Recessed glass pane + warm glow backing if lit
  g.box(x0 + 1, y0 + 1, zWall - 5, x1 - 1, y1 - 1, zWall - 4, PAL.glassTint, 'glass');
  if (glow) {
    g.box(x0 + 2, y0 + 2, zWall - 7, x1 - 2, y1 - 2, zWall - 6, PAL.hearthGlow, 'emissive_rune');
  }
  // Cross mullions
  const midX = cx;
  const midY = Math.floor((y0 + y1) / 2);
  g.box(midX - 1, y0 + 1, zWall - 3, midX + 1, y1 - 1, zWall - 2, P.timberDark, 'timber');
  g.box(x0 + 1, midY - 1, zWall - 3, x1 - 1, midY + 1, zWall - 2, P.timberDark, 'timber');
}

/** Add a projecting oriel bay window on the front (+Z) facade at 2F. */
function addOrielBay(g, P, cx, y0, y1, zWall) {
  const hw = 18;
  // Corbeled timber support brackets underneath
  g.box(cx - hw - 1, y0 - 6, zWall + 1, cx + hw + 1, y0 - 4, zWall + 6, P.timberDark, 'timber');
  g.box(cx - hw, y0 - 4, zWall + 1, cx + hw, y0 - 1, zWall + 11, P.timberMid, 'timber');
  g.box(cx - hw - 1, y0 - 1, zWall + 1, cx + hw + 1, y0 + 1, zWall + 15, P.timberDark, 'timber');
  // Bay walls & corner posts
  g.box(cx - hw, y0 + 1, zWall + 1, cx + hw, y1, zWall + 14, P.plasterWarmXY, 'plaster');
  g.clearBox(cx - hw + 4, y0 + 4, zWall + 1, cx + hw - 4, y1 - 2, zWall + 10);
  // Corner framing posts
  g.box(cx - hw - 1, y0 + 1, zWall + 13, cx - hw + 2, y1 + 1, zWall + 15, P.timberDark, 'timber');
  g.box(cx + hw - 2, y0 + 1, zWall + 13, cx + hw + 1, y1 + 1, zWall + 15, P.timberDark, 'timber');
  g.box(cx - hw, y1 - 1, zWall + 1, cx + hw, y1 + 2, zWall + 15, P.timberDark, 'timber');
  // Front & side leaded glazing
  g.clearBox(cx - hw + 5, y0 + 8, zWall + 11, cx + hw - 5, y1 - 4, zWall + 15);
  g.box(cx - hw + 5, y0 + 8, zWall + 12, cx + hw - 5, y1 - 4, zWall + 13, PAL.glassTint, 'glass');
  g.box(cx - hw + 7, y0 + 10, zWall + 10, cx + hw - 7, y1 - 6, zWall + 11, PAL.hearthGlow, 'emissive_rune');
  g.box(cx - 1, y0 + 8, zWall + 13, cx + 1, y1 - 4, zWall + 14, P.timberDark, 'timber');
  const midY = Math.floor((y0 + 8 + y1 - 4) / 2);
  g.box(cx - hw + 5, midY - 1, zWall + 13, cx + hw - 5, midY + 1, zWall + 14, P.timberDark, 'timber');
  // Sloped copper canopy roof over oriel
  for (let i = 0; i < 6; i += 1) {
    g.box(cx - hw - 2 + i, y1 + 2 + i, zWall + 1, cx + hw + 2 - i, y1 + 2 + i, zWall + 17 - i * 2, P.copperBase, 'copper');
  }
}

/** Add a pitched dormer window projecting out of the main roof. */
function addDormer(g, P, cx, baseY, zBase, roofTile, ridgeColor) {
  const hw = 14;
  const h = 24;
  const topY = baseY + h;
  // Dormer cheeks & front plaster wall
  g.box(cx - hw, baseY, zBase - 14, cx + hw, topY, zBase + 16, P.plasterXY, 'plaster');
  g.clearBox(cx - hw + 4, baseY + 3, zBase - 12, cx + hw - 4, topY - 4, zBase + 11);
  // Timber framing
  g.box(cx - hw - 1, baseY, zBase + 15, cx - hw + 2, topY, zBase + 17, P.timberDark, 'timber');
  g.box(cx + hw - 2, baseY, zBase + 15, cx + hw + 1, topY, zBase + 17, P.timberDark, 'timber');
  g.box(cx - hw - 1, topY - 1, zBase + 14, cx + hw + 1, topY + 1, zBase + 17, P.timberDark, 'timber');
  // Window
  g.clearBox(cx - hw + 5, baseY + 4, zBase + 10, cx + hw - 5, topY - 5, zBase + 17);
  g.box(cx - hw + 5, baseY + 4, zBase + 12, cx + hw - 5, topY - 5, zBase + 13, PAL.glassTint, 'glass');
  g.box(cx - hw + 6, baseY + 6, zBase + 10, cx + hw - 6, topY - 7, zBase + 11, PAL.hearthGlow, 'emissive_rune');
  g.box(cx - 1, baseY + 4, zBase + 13, cx + 1, topY - 5, zBase + 15, P.timberDark, 'timber');
  // Pitched dormer roof
  for (let dy = 0; dy <= hw + 2; dy += 1) {
    const xSpan = hw + 2 - dy;
    g.box(cx - xSpan, topY + dy, zBase - 18, cx + xSpan, topY + dy, zBase + 19, roofTile, 'tile');
  }
  g.box(cx - 1, topY + hw + 2, zBase - 18, cx + 1, topY + hw + 4, zBase + 20, ridgeColor, 'tile');
}

/** Add a tall brick & sandstone chimney rising above the roofline. */
function addChimney(g, P, cx, cz, y0, y1) {
  const hw = 10;
  const hd = 9;
  g.box(cx - hw, y0, cz - hd, cx + hw, y1 - 10, cz + hd, P.brickXY, 'brick');
  // Corner stone quoins on chimney
  for (let y = y0; y < y1 - 10; y += 8) {
    g.box(cx - hw - 1, y, cz - hd - 1, cx - hw + 2, y + 3, cz + hd + 1, P.ashlarTrimXY, 'ashlar');
    g.box(cx + hw - 2, y, cz - hd - 1, cx + hw + 1, y + 3, cz + hd + 1, P.ashlarTrimXY, 'ashlar');
  }
  // Corbeled cap & terracotta chimney pots
  g.box(cx - hw - 2, y1 - 10, cz - hd - 2, cx + hw + 2, y1 - 7, cz + hd + 2, P.ashlarKey, 'ashlar');
  g.box(cx - hw - 3, y1 - 6, cz - hd - 3, cx + hw + 3, y1 - 3, cz + hd + 3, P.stoneDarkXY, 'stone');
  g.box(cx - 6, y1 - 2, cz - 3, cx - 2, y1, cz + 3, P.brickDark, 'brick');
  g.box(cx + 2, y1 - 2, cz - 3, cx + 6, y1, cz + 3, P.brickDark, 'brick');
}

/** Add a stepped Flemish/maritime cross-gable projecting on the front (+Z) side. */
function addFrontSteppedGable(g, P, cx, y0, zBack, zFront, roofTile, ridgeColor, isHoist = false) {
  const hw = 36;
  const basePeak = y0 + 52;
  // Gable wall mass
  for (let step = 0; step < 5; step += 1) {
    const sy0 = y0 + step * 10;
    const sy1 = Math.min(basePeak, sy0 + 9);
    const shw = Math.max(8, hw - step * 7);
    g.box(cx - shw, sy0, zBack, cx + shw, sy1, zFront, P.plasterWarmXY, 'plaster');
    // Sandstone coping on each step shoulder
    g.box(cx - shw - 2, sy1, zFront - 4, cx + shw + 2, sy1 + 2, zFront + 2, P.ashlarKey, 'ashlar');
    // Timber pilasters flanking center bay
    if (step < 3) {
      g.box(cx - shw, sy0, zFront, cx - shw + 2, sy1, zFront + 2, P.timberDark, 'timber');
      g.box(cx + shw - 2, sy0, zFront, cx + shw, sy1, zFront + 2, P.timberDark, 'timber');
    }
    // Roof behind gable steps
    g.box(cx - shw - 2, sy0, zBack, cx + shw + 2, sy1 + 2, zFront - 2, roofTile, 'tile');
  }
  // Peak finial
  g.box(cx - 3, basePeak + 1, zFront - 2, cx + 3, basePeak + 6, zFront + 2, P.copperBase, 'copper');
  g.box(cx - 1, basePeak + 6, zFront - 1, cx + 1, basePeak + 11, zFront + 1, P.brassGold, 'brass');
  g.box(cx - 2, basePeak, zBack, cx + 2, basePeak + 2, zFront - 2, ridgeColor, 'tile');

  if (isHoist) {
    // Bonded warehouse loading doors + projecting cargo hoist beam & pulley
    g.clearBox(cx - 12, y0 + 2, zFront - 8, cx + 12, y0 + 30, zFront + 3);
    g.box(cx - 13, y0 + 1, zFront - 2, cx + 13, y0 + 32, zFront + 1, P.timberDark, 'timber');
    g.box(cx - 10, y0 + 2, zFront - 5, cx + 10, y0 + 29, zFront - 3, P.timberLight, 'timber');
    g.box(cx - 1, y0 + 2, zFront - 3, cx + 1, y0 + 29, zFront - 2, P.ironDark, 'iron');
    // Hoist cantilever beam
    g.box(cx - 3, y0 + 36, zFront - 4, cx + 3, y0 + 40, zFront + 20, P.timberDark, 'timber');
    // Iron pulley & hanging rope/hook
    g.box(cx - 2, y0 + 31, zFront + 15, cx + 2, y0 + 35, zFront + 19, P.ironDark, 'iron');
    g.box(cx - 1, y0 + 10, zFront + 16, cx + 1, y0 + 31, zFront + 18, P.brassGold, 'brass');
    g.box(cx - 3, y0 + 8, zFront + 15, cx + 3, y0 + 11, zFront + 19, P.ironDark, 'iron');
  } else {
    // Stepped tavern gable decorative arched window + glowing lantern
    addFrontWindow(g, P, cx, y0 + 8, y0 + 30, zFront, 10, true);
  }
}

/**
 * Build an 8m x 15m x 12m (128 x 240 x 192) Tavern or Bonded Exchange Bay.
 * Varied roles create an unmistakable asymmetric Grand Harbor Tavern & Bonded Exchange!
 */
function buildTavernBay(P, options, role, opts = {}) {
  const {
    endWall = false,
    crossGable = false,
    hoistGable = false,
    hasBalcony = false,
    hasOriel = false,
    hasChimney = false,
    hasSign = false,
    hasCupola = false,
    slateRoof = false,
    glowWin = false,
  } = opts;

  const dimX = 128; // 8m
  const dimY = 240; // 15m
  const dimZ = 192; // 12m
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const roofTile = slateRoof ? P.slateXZ : P.tileXZ;
  const roofBright = slateRoof ? P.slateBrightXZ : P.tileBrightXZ;
  const roofRidge = slateRoof ? P.slateRidge : P.tileRidge;

  // Ground rusticated stone plinth & oak floor
  g.box(0, 0, 0, 127, 7, 191, P.stoneDarkXZ, 'stone');
  g.box(0, 0, 166, 127, 5, 174, P.stoneDarkXY, 'stone');
  g.box(4, 7, 4, 123, 8, 187, P.timberMid, 'timber');

  // Front stone arcade wall (deep 14-voxel arches: z = 148..162)
  g.box(0, 8, 148, 127, 71, 162, P.stoneMidXY, 'stone');
  // Sandstone water-table belt course & upper impost band
  g.box(0, 68, 148, 127, 71, 166, P.ashlarTrimXY, 'ashlar');
  for (const cx of [32, 96]) {
    const r = 20;
    const springY = 44;
    g.clearBox(cx - r, 8, 144, cx + r, springY, 168);
    for (let dx = -r; dx <= r; dx += 1) {
      const ay = springY + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(cx + dx, springY, 144, cx + dx, ay, 168);
    }
  }
  const frontRaw = wallFrame(g, 'front', 162);
  const stampFront = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, col, key);
  for (const cx of [32, 96]) {
    archRing(stampFront, {
      center: cx,
      spring: 44,
      radius: 20,
      thickness: 5,
      depth: 5,
      stone: P.ashlarTrimXY,
      joint: PAL.mortarDark,
      key: P.ashlarKey,
    });
  }
  for (const px of [8, 64, 119]) {
    steppedPier(stampFront, {
      center: px,
      base: 8,
      spring: 44,
      half: 6,
      stone: P.stoneLightXY,
      trim: P.ashlarTrimXY,
    });
    // Hanging iron harbor lantern on center pier
    if (px === 64) {
      g.box(63, 46, 169, 65, 48, 176, P.ironDark, 'iron');
      g.box(62, 38, 172, 66, 45, 176, PAL.hearthGlow, 'emissive_rune');
      g.box(61, 45, 171, 67, 46, 177, P.ironDark, 'iron');
      g.box(61, 37, 171, 67, 38, 177, P.ironDark, 'iron');
    }
  }

  // Interior features preserving dry tavern trough & hearth
  if (role === 'tavern') {
    g.box(12, 8, 40, 116, 24, 54, P.timberDark, 'timber');
    g.box(10, 25, 38, 118, 27, 56, P.timberLight, 'timber');
  } else if (role === 'kitchen') {
    g.box(16, 8, 24, 52, 180, 56, P.stoneDarkXY, 'stone');
    g.clearBox(22, 8, 30, 46, 180, 50);
    g.box(24, 9, 32, 44, 16, 46, PAL.hearthGlow, 'emissive_rune');
    // Dry stone kitchen trough (fc_tavern_kitchen_trough, ZERO water voxels)
    g.box(64, 8, 44, 108, 18, 74, P.ashlarTrimXY, 'ashlar');
    g.clearBox(69, 11, 49, 103, 18, 69);
    g.box(84, 8, 57, 88, 10, 61, P.brassGold, 'brass');
  } else {
    // Bonded warehouse crates/pallets inside
    g.box(18, 8, 44, 48, 28, 70, P.timberMid, 'timber');
    g.box(20, 29, 46, 42, 44, 66, P.timberLight, 'timber');
  }

  // Iron-bracketed hanging tavern sign on outer front facade
  if (hasSign) {
    g.box(62, 62, 166, 66, 65, 188, P.ironDark, 'iron');
    g.box(63, 45, 172, 65, 61, 186, P.timberDark, 'timber');
    g.box(62, 47, 174, 66, 59, 184, P.brassGold, 'brass');
    g.box(61, 50, 177, 67, 56, 181, PAL.hearthGlow, 'emissive_rune');
  }

  // 2F Jetty overhang & diagonal timber knee braces (y: 70..77)
  g.box(0, 72, 0, 127, 76, 170, P.timberDark, 'timber');
  for (const bx of [8, 48, 80, 119]) {
    g.box(bx - 2, 66, 162, bx + 2, 72, 166, P.timberDark, 'timber');
    g.box(bx - 2, 69, 166, bx + 2, 73, 170, P.timberDark, 'timber');
  }

  // 2F & 3F Timber-framed warm plaster walls (y: 77..172)
  g.box(0, 77, 152, 127, 172, 168, P.plasterXY, 'plaster');
  // Mid floor & cornice beams
  g.box(0, 124, 0, 127, 128, 152, P.timberMid, 'timber');
  g.box(0, 122, 167, 127, 128, 172, P.timberDark, 'timber');
  // Vertical half-timber posts & diagonal corner braces
  for (const px of [4, 64, 123]) {
    g.box(px - 2, 77, 167, px + 2, 172, 171, P.timberDark, 'timber');
  }
  for (const xBase of [6, 66]) {
    for (let i = 0; i < 12; i += 1) {
      g.box(xBase + i * 2, 112 - i * 2, 168, xBase + i * 2 + 2, 114 - i * 2, 170, P.timberDark, 'timber');
    }
  }

  // 2F & 3F windows
  if (hasOriel) {
    addOrielBay(g, P, 64, 82, 120, 168);
  } else {
    addFrontWindow(g, P, 32, 86, 114, 168, 11, glowWin);
    addFrontWindow(g, P, 96, 86, 114, 168, 11, glowWin);
  }

  // Timber balcony with balusters on 2F
  if (hasBalcony && !hasOriel) {
    g.box(16, 77, 169, 112, 80, 184, P.timberDark, 'timber');
    g.box(16, 92, 181, 112, 95, 184, P.timberMid, 'timber');
    for (let bx = 18; bx <= 110; bx += 8) {
      g.box(bx, 80, 181, bx + 2, 92, 183, P.timberDark, 'timber');
    }
    g.box(16, 80, 169, 18, 95, 183, P.timberDark, 'timber');
    g.box(110, 80, 169, 112, 95, 183, P.timberDark, 'timber');
  }

  // 3F recessed windows (unless covered by hoist gable)
  if (!hoistGable && !crossGable) {
    addFrontWindow(g, P, 32, 136, 160, 168, 10, glowWin);
    addFrontWindow(g, P, 96, 136, 160, 168, 10, !glowWin);
  }

  // Timber eaves cornice closing wall-top to roof soffit
  g.box(0, 171, 165, 127, 175, 178, P.timberDark, 'timber');
  g.box(0, 175, 168, 127, 177, 180, P.copperDark, 'copper');

  // Optional outer short-end wall + stepped Flemish end gable (x: 0..10)
  if (endWall) {
    g.box(0, 8, 0, 10, 71, 162, P.stoneMidZY, 'stone');
    // Heavy alternating sandstone corner quoins
    for (let y = 8; y < 71; y += 10) {
      const qz = (y % 20 === 8) ? 148 : 154;
      g.box(0, y, qz, 4, y + 6, 164, P.ashlarKey, 'ashlar');
    }
    // Recessed ground window
    g.clearBox(0, 26, 62, 11, 54, 96);
    g.box(0, 24, 60, 4, 27, 98, P.ashlarKey, 'ashlar');
    g.box(4, 27, 62, 6, 53, 96, PAL.glassTint, 'glass');
    g.box(3, 27, 78, 7, 53, 80, P.timberDark, 'timber');

    // 2F & 3F timber-framed lime plaster end wall
    g.box(0, 72, 0, 10, 76, 170, P.timberDark, 'timber');
    g.box(0, 77, 0, 10, 172, 168, P.plasterZY, 'plaster');
    g.box(0, 122, 0, 3, 128, 171, P.timberDark, 'timber');
    g.box(0, 170, 0, 3, 175, 174, P.timberDark, 'timber');
    for (const pz of [0, 54, 112, 166]) {
      g.box(0, 77, pz, 3, 172, pz + 4, P.timberDark, 'timber');
    }
    // Side windows
    for (const [wy0, wy1] of [[86, 114], [136, 160]]) {
      g.clearBox(0, wy0, 64, 11, wy1, 100);
      g.box(0, wy0 - 2, 62, 4, wy0 + 1, 102, P.timberDark, 'timber');
      g.box(4, wy0 + 1, 64, 6, wy1 - 1, 100, PAL.glassTint, 'glass');
      g.box(6, wy0 + 3, 66, 7, wy1 - 3, 98, PAL.hearthGlow, 'emissive_rune');
      g.box(3, wy0 + 1, 81, 7, wy1 - 1, 83, P.timberDark, 'timber');
    }

    // Stepped Flemish/maritime half-gable infill under roof (joins mirrored partner at z=0)
    for (let dy = 0; dy <= 52; dy += 1) {
      const zStep = Math.min(176, Math.floor((178 - dy * 3.2) / 20) * 20 + 16);
      const y = 173 + dy;
      g.box(0, y, 0, 10, y, Math.max(0, zStep), P.plasterWarmZY, 'plaster');
      if (dy % 12 === 0 && zStep > 8) {
        g.box(0, y, zStep - 3, 4, y + 2, zStep + 2, P.ashlarKey, 'ashlar');
      }
    }
    // Gable king-post, collar beam & attic window
    g.box(0, 173, 0, 3, 228, 5, P.timberDark, 'timber');
    g.box(0, 196, 0, 3, 200, 90, P.timberDark, 'timber');
    g.clearBox(0, 182, 22, 11, 204, 48);
    g.box(0, 180, 20, 4, 183, 50, P.timberDark, 'timber');
    g.box(4, 183, 22, 6, 203, 48, PAL.glassTint, 'glass');
    g.box(3, 183, 34, 7, 203, 36, P.timberDark, 'timber');
  }

  // Orthogonal pitched roof (y: 173..226) — thick 2-voxel stepped courses, ZERO moire rings!
  for (let dy = 0; dy <= 50; dy += 2) {
    const zEdge = Math.max(0, 178 - Math.round(dy * 3.55));
    const y = 173 + dy;
    g.box(0, y, Math.max(0, zEdge - 9), 127, y + 1, zEdge, roofTile, 'tile');
  }
  // Bold standing-seam ribs along X
  for (const rx of [20, 64, 108]) {
    for (let dy = 0; dy <= 50; dy += 4) {
      const zEdge = Math.max(0, 178 - Math.round(dy * 3.55));
      g.box(rx, 173 + dy, Math.max(0, zEdge - 1), rx + 2, 176 + dy, zEdge + 1, roofRidge, 'tile');
    }
  }
  // Bold ridge crest
  g.box(0, 222, 0, 127, 227, 6, roofRidge, 'tile');
  g.box(0, 227, 0, 127, 229, 3, P.copperBase, 'copper');

  // Stepped Flemish cross-gable or Cargo Hoist gable
  if (crossGable || hoistGable) {
    addFrontSteppedGable(g, P, 64, 130, 86, 174, roofTile, roofRidge, hoistGable);
  } else {
    // Dormer window on standard bays
    addDormer(g, P, 64, 175, 132, roofTile, roofRidge);
  }

  // Tall brick & sandstone chimney
  if (hasChimney) {
    addChimney(g, P, 36, 48, 178, 239);
  }

  // Verdigris copper corner cupola/bell turret on Bonded Exchange wing
  if (hasCupola) {
    const cx = 92;
    const cz = 18;
    g.box(cx - 12, 200, cz - 12, cx + 12, 218, cz + 12, P.ashlarKey, 'ashlar');
    g.box(cx - 10, 218, cz - 10, cx + 10, 224, cz + 10, P.timberDark, 'timber');
    g.clearBox(cx - 7, 218, cz - 7, cx + 7, 224, cz + 7);
    g.box(cx - 3, 219, cz - 3, cx + 3, 223, cz + 3, P.brassGold, 'brass');
    // Stepped verdigris copper spire
    for (let i = 0; i < 12; i += 1) {
      const r = Math.max(1, 13 - i);
      g.box(cx - r, 224 + i, cz - r, cx + r, 224 + i, cz + r, (i % 3 === 0) ? P.copperLight : P.copperBase, 'copper');
    }
    g.box(cx - 1, 236, cz - 1, cx + 1, 239, cz + 1, P.brassGold, 'brass');
  }

  const tag = opts.tag || `${role}${endWall ? '_end' : ''}_bay`;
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
        g.box(x, 0, z, x, 18, z, P.ashlarTrimXY, 'ashlar');
      }
    }
  }
  g.box(cx - 14, 18, cz - 2, cx - 11, 44, cz + 2, P.timberDark, 'timber');
  g.box(cx + 11, 18, cz - 2, cx + 14, 44, cz + 2, P.timberDark, 'timber');
  g.box(cx - 12, 32, cz - 1, cx + 12, 35, cz + 1, P.timberLight, 'timber');
  g.box(cx + 14, 30, cz - 2, cx + 17, 36, cz + 2, P.ironDark, 'iron');
  for (let dy = 0; dy <= 12; dy += 1) {
    g.box(cx - 18, 44 + dy, cz - 15 + dy, cx + 18, 44 + dy, cz + 15 - dy, P.tileXZ, 'tile');
  }
  g.box(cx - 19, 56, cz - 1, cx + 19, 58, cz + 1, P.copperBase, 'copper');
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

  // Asymmetric West Tavern (terracotta roof) + East Bonded Exchange (slate roof + copper cupola)
  const tavernSW = buildTavernBay(P, options, 'tavern', {
    tag: 'tavern_sw',
    endWall: true,
    hasSign: true,
    hasBalcony: true,
    hasChimney: true,
    slateRoof: false,
    glowWin: true,
  });
  const tavernCenter = buildTavernBay(P, options, 'tavern', {
    tag: 'tavern_sc_w',
    crossGable: true,
    hasOriel: true,
    slateRoof: false,
    glowWin: true,
  });
  const bondedCenter = buildTavernBay(P, options, 'warehouse', {
    tag: 'bonded_sc_e',
    hoistGable: true,
    slateRoof: true,
    glowWin: false,
  });
  const bondedSE = buildTavernBay(P, options, 'warehouse', {
    tag: 'bonded_se',
    endWall: true,
    hasBalcony: true,
    hasCupola: true,
    slateRoof: true,
    glowWin: false,
  });
  const kitchenNW = buildTavernBay(P, options, 'kitchen', {
    tag: 'kitchen_nw',
    endWall: true,
    hasChimney: true,
    slateRoof: false,
    glowWin: true,
  });
  const drawWell = buildDryDrawWell(P, options);

  // 32m (4 x 8m bays: -12, -4, +4, +12) x 24m (2 x 12m halves: +6, -6) x 15m + draw well
  const specs = [
    { name: 'tavern_sw', localOffset: [-12, 0, 6], handle: tavernSW },
    { name: 'tavern_sc_w', localOffset: [-4, 0, 6], handle: tavernCenter },
    { name: 'bonded_sc_e', localOffset: [4, 0, 6], handle: bondedCenter },
    { name: 'bonded_se', localOffset: [12, 0, 6], handle: cloneHandle(bondedSE, `${entryId}_se`, true, false) },
    { name: 'kitchen_nw', localOffset: [-12, 0, -6], handle: cloneHandle(kitchenNW, `${entryId}_nw`, false, true) },
    { name: 'kitchen_nc_w', localOffset: [-4, 0, -6], handle: cloneHandle(tavernCenter, `${entryId}_nc_w`, true, true) },
    { name: 'vault_nc_e', localOffset: [4, 0, -6], handle: cloneHandle(bondedCenter, `${entryId}_nc_e`, false, true) },
    { name: 'vault_ne', localOffset: [12, 0, -6], handle: cloneHandle(bondedSE, `${entryId}_ne`, true, true) },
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
    plinth,
    slopeBearing,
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
  build,
});
