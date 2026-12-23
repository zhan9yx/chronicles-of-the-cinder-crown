/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l06_maritime_customs_arcade_tax.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L06
 * Maritime Customs Arcade and Tax Hall.
 *
 * Zone B / Tier 1, center (216, 12, 384), envelope 64m x 32m x 15m, peak 27m.
 * Kits: MC-08, MC-12. Complex refs: cx_courtyard_hotel_lobby, cx_courtyard_hotel_shop.
 * FULL_INTERIOR, dry octagonal forecourt fountain (fc_customs_forecourt_fountain) fed by
 * brass turn-valve (fs_customs_fountain_valve). Zero static water voxels.
 *
 * Strictly zero `three` imports, zero top-level sync builds, VS = 0.0625m everywhere.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const id = 'l06_maritime_customs_arcade_tax';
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

// Cohesive Coastal Limestone, Travertine Trim, Cool Slate Roof, Oak Timber, Bronze & Amber Glow
const PAL = Object.freeze({
  plinthDark: 0x565f68,
  plinthMid: 0x67707a,
  pavingLight: 0xbcb4a0,
  pavingDark: 0x8f8a7d,
  limestone: 0xc2b8a0,
  travertine: 0xd4cbb5,
  travertineKey: 0xdfd7c3,
  mortarSubtle: 0x8b8473,
  plasterWarm: 0xd8ceba,
  plasterLight: 0xe3dac7,
  timberDark: 0x4f3825,
  timberMid: 0x694b33,
  timberLight: 0x805e42,
  slateDark: 0x354250,
  slateMain: 0x415162,
  slateRidge: 0x586878,
  ironDark: 0x2c323a,
  brassGold: 0xc29848,
  bronzeDark: 0x8f6e34,
  glassTint: 0x6d8fa3,
  lanternGlow: 0xffb454,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -32.0, y: 0.0, z: -16.0 }),
  max: Object.freeze({ x: 32.0, y: 15.0, z: 16.0 }),
});

export const plinth = Object.freeze({
  type: 'stepped_limestone_plinth',
  heightM: 0.75,
  depthBelowGradeM: 1.0,
  footprintM: Object.freeze({ w: 64.0, d: 32.0 }),
  material: 'stone',
});

export const slopeBearing = Object.freeze({
  mode: 'cut_and_fill_plinth',
  maxSlopeDeg: 14.0,
  anchorCorner: 'center',
  skirtDepthM: 1.0,
  requiresLevelPad: true,
});

export const megacity = Object.freeze({
  landmarkId: 'L06',
  zoneId: 'Zone B',
  tierId: 'Tier 1',
  centerCoordM: Object.freeze({ x: 216.0, y: 12.0, z: 384.0 }),
  envelopeM: Object.freeze({ w: 64.0, d: 32.0, h: 15.0 }),
  peakElevationYM: 27.0,
  interiorDepth: 'FULL_INTERIOR',
  kits: Object.freeze(['MC-08', 'MC-12']),
  complexPrototypeRefs: Object.freeze([
    'cx_courtyard_hotel_lobby',
    'cx_courtyard_hotel_shop',
  ]),
  viewpointAnchors: Object.freeze(['V2', 'V3']),
  plinth,
  slopeBearing,
});

export const buildingMeta = Object.freeze({
  id,
  entryId,
  landmarkId: 'L06',
  name: 'Maritime Customs Arcade and Tax Hall',
  nameEn: 'Maritime Customs Arcade and Tax Hall',
  nameZh: '港务税关柱廊大厅',
  category,
  zoneId: 'Zone B',
  tierId: 'Tier 1',
  interiorDepth: 'FULL_INTERIOR',
  stories: 3,
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  envelopeM: megacity.envelopeM,
  footprintM: Object.freeze({ width: 64.0, depth: 32.0, height: 15.0 }),
  plinth,
  slopeBearing,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, name: 'Customs Colonnade & Tax Hall', elevationM: 0.0, clearHeightM: 4.25 }),
    Object.freeze({ floorId: 1, name: 'Manifest Ledger & Tariff Gallery', elevationM: 4.5, clearHeightM: 3.25 }),
    Object.freeze({ floorId: 2, name: 'Harbor Comptroller Archive', elevationM: 8.0, clearHeightM: 3.25 }),
  ]),
  kits: megacity.kits,
  complexPrototypeRefs: megacity.complexPrototypeRefs,
  hasStaticWaterVoxels: false,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'fc_customs_forecourt_fountain',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityL: 6400,
    spillRimY: 1.25,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'pipe_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0.0, y: 1.625, z: 12.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.1875,
      }),
      Object.freeze({
        id: 'rim',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 1.25, z: 12.0 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 2.25,
      }),
      Object.freeze({
        id: 'overflow_drain',
        kind: 'outlet',
        localPos: Object.freeze({ x: 2.0, y: 1.0, z: 12.0 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.125,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'fs_customs_fountain_valve',
    upstream: 'fc_se_aqueduct_flume',
    gate: 'brass_turn_valve',
    allowedKinds: Object.freeze(['water']),
    localPos: Object.freeze({ x: 0.0, y: 1.5, z: 10.25 }),
  }),
]);

export const hydroRotors = Object.freeze([]);
export const kineticParts = Object.freeze([]);

export const roomKit = Object.freeze({
  slots: [
    { id: 'plan_shell', kind: 'plan', at: [0, 0, 0], yaw: 0, sizeM: [64, 15, 32], options: ['customs_hall_plan'] },
    { id: 'stair_f0_f1', kind: 'stair', at: [-8, 0, -6], yaw: 0, sizeM: [4, 4.5, 10], options: ['customs_grand_stair_1'] },
    { id: 'stair_f1_f2', kind: 'stair', at: [8, 4.5, -6], yaw: 0, sizeM: [4, 3.5, 10], options: ['customs_grand_stair_2'] },
    { id: 'portal_south_main', kind: 'door', at: [0, 0, 8], yaw: 0, sizeM: [4, 3.75, 1], options: ['customs_civic_portal'] },
    { id: 'win_south_arcade', kind: 'window', at: [-20, 1.25, 8], yaw: 0, sizeM: [2.5, 2.25, 0.75], options: ['customs_arched_win'] },
    { id: 'floor_tax_hall', kind: 'floor', at: [0, 0, 0], yaw: 0, sizeM: [28, 0.25, 16], options: ['limestone_flag_floor'] },
    { id: 'sign_customs_crest', kind: 'sign', at: [0, 3.0, 7.75], yaw: 0, sizeM: [3, 0.75, 0.25], options: ['brass_scales_plaque'] },
  ],
  variants: [
    {
      id: 'customs_hall_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: [
        {
          roomId: 'tax_hall_central',
          floorId: 0,
          floorY: 0,
          ceiling: 4.25,
          kind: 'civic_hall',
          x: 0,
          z: 0,
          hx: 14,
          hz: 8,
          doors: [{ x: 0, z: 7.5, hx: 2.0, hz: 0.5 }],
        },
        {
          roomId: 'west_merchant_arcade',
          floorId: 0,
          floorY: 0,
          ceiling: 4.25,
          kind: 'shop',
          x: -22,
          z: 0,
          hx: 8,
          hz: 8,
          doors: [{ x: -14.5, z: 0, hx: 0.5, hz: 1.5 }],
        },
        {
          roomId: 'east_bonded_registry',
          floorId: 0,
          floorY: 0,
          ceiling: 4.25,
          kind: 'office',
          x: 22,
          z: 0,
          hx: 8,
          hz: 8,
          doors: [{ x: 14.5, z: 0, hx: 0.5, hz: 1.5 }],
        },
        {
          roomId: 'tariff_ledger_gallery',
          floorId: 1,
          floorY: 4.5,
          ceiling: 3.25,
          kind: 'gallery',
          x: 0,
          z: -2,
          hx: 24,
          hz: 10,
        },
        {
          roomId: 'comptroller_archive',
          floorId: 2,
          floorY: 8.0,
          ceiling: 3.25,
          kind: 'archive',
          x: 0,
          z: -2,
          hx: 20,
          hz: 10,
        },
      ],
      connectors: [
        { id: 'pass_west_arcade', kind: 'door', from: 'tax_hall_central', to: 'west_merchant_arcade', points: [[-13.5, 0, 0], [-14.5, 0, 0]] },
        { id: 'pass_east_registry', kind: 'door', from: 'tax_hall_central', to: 'east_bonded_registry', points: [[13.5, 0, 0], [14.5, 0, 0]] },
        { id: 'stair_f0_f1', kind: 'stair', from: 'tax_hall_central', to: 'tariff_ledger_gallery' },
        { id: 'stair_f1_f2', kind: 'stair', from: 'tariff_ledger_gallery', to: 'comptroller_archive' },
      ],
      targets: [
        { id: 'tgt_tax_counter', kind: 'counter', at: [0, 0, 0] },
        { id: 'tgt_west_shop', kind: 'shop', at: [-22, 0, 0] },
        { id: 'tgt_east_registry', kind: 'desk', at: [22, 0, 0] },
        { id: 'tgt_tariff_gallery', kind: 'gallery', at: [0, 4.5, -2] },
        { id: 'tgt_archive_vault', kind: 'archive', at: [0, 8.0, -2] },
      ],
      parts: [
        { id: 'portal_south_main', roomId: 'tax_hall_central' },
        { id: 'win_south_arcade', roomId: 'west_merchant_arcade' },
        { id: 'floor_tax_hall', roomId: 'tax_hall_central' },
        { id: 'sign_customs_crest', roomId: 'tax_hall_central' },
      ],
    },
    { id: 'customs_grand_stair_1', kind: 'stair', widthM: 2.0, points: [[0, 0, 3.5], [0, 4.5, -3.5]] },
    { id: 'customs_grand_stair_2', kind: 'stair', widthM: 2.0, points: [[0, 0, 3.5], [0, 3.5, -3.5]] },
    { id: 'customs_civic_portal', kind: 'door', frame: 'ashlar_arch', sizeM: [3.5, 3.75, 0.75] },
    { id: 'customs_arched_win', kind: 'window', frame: 'timber_arch', sizeM: [2.0, 2.0, 0.5], infill: 'glass' },
    { id: 'limestone_flag_floor', kind: 'floor', material: 'ashlar' },
    { id: 'brass_scales_plaque', kind: 'sign', material: 'brass', motif: 'maritime_scales' },
  ],
});

// Explicit orthogonal plane-aligned painters (zero barcode striping, greedy-friendly blocks).
function makePainters() {
  return {
    plinthXY: PAL.plinthDark,
    plinthZY: PAL.plinthDark,
    plinthXZ: PAL.plinthMid,
    pavingXZ: PAL.pavingLight,
    limestoneXY: PAL.limestone,
    limestoneZY: PAL.limestone,
    travertineXY: PAL.travertine,
    travertineZY: PAL.travertine,
    travertineXZ: PAL.travertine,
    plasterXY: PAL.plasterWarm,
    plasterZY: PAL.plasterWarm,
    plasterLightXY: PAL.plasterLight,
    timberDarkXY: PAL.timberDark,
    timberDarkZY: PAL.timberDark,
    timberDarkXZ: PAL.timberDark,
    timberMidXZ: PAL.timberMid,
    slateXZ: PAL.slateMain,
    slateDarkXZ: PAL.slateDark,
    ironDark: PAL.ironDark,
    brassGold: PAL.brassGold,
    bronzeDark: PAL.bronzeDark,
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
 * Outer Arcade Wing Module (8m x 11.5m x 8m => 128 x 184 x 128).
 * Features deep 14-voxel recessed ground-floor limestone arches (ZERO blown-out white specks!),
 * warm interior arcade paving, tax counters, 2F glazed arched windows, and a SOLID double-pitched
 * cool slate roof with dormer window and gable end closure (ZERO detached canting slabs!).
 */
function buildWingModule(P, options, { endWall = false, backWall = false, hasDormer = false, tag = 'wing' } = {}) {
  const g = new VoxelCraftGrid(128, 184, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Ground plinth & limestone flag floor (y: 0..6)
  g.box(0, 0, 0, 127, 4, 127, P.plinthXY, 'stone');
  g.box(0, 5, 0, 127, 6, 127, P.pavingXZ, 'ashlar');

  // Front (+Z = 102..117) deep coastal limestone arcade wall (y: 7..71)
  g.box(0, 7, 102, 127, 71, 117, P.limestoneXY, 'stone');
  for (const cx of [32, 96]) {
    const r = 20;
    const springY = 42;
    g.clearBox(cx - r, 7, 98, cx + r, springY, 122);
    for (let dx = -r; dx <= r; dx += 2) {
      const x1 = Math.min(cx + r, cx + dx + 1);
      const ay = springY + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)) * 0.5) * 2;
      g.clearBox(cx + dx, springY, 98, x1, ay, 122);
    }
  }

  // Deep recessed travertine arch rings and stepped piers on front colonnade (+Z = 117)
  const frontRaw = wallFrame(g, 'front', 117);
  const stampFront = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, col, key);
  for (const cx of [32, 96]) {
    const r = 20;
    const outer = r + 5;
    const springY = 42;
    for (let dx = -outer; dx <= outer; dx += 2) {
      const x1 = Math.min(cx + outer, cx + dx + 1);
      const b = Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)) * 0.5) * 2;
      const t = Math.ceil(Math.sqrt(Math.max(0, outer * outer - dx * dx)) * 0.5) * 2;
      const isKey = Math.abs(dx) <= 2;
      g.box(cx + dx, springY + b, 114, x1, springY + t, isKey ? 121 : 119, PAL.travertine, 'ashlar');
    }
    // Subtle warm lantern hanging under arch (no harsh white specks!)
    g.box(cx - 1, 56, 108, cx + 1, 62, 110, P.ironDark, 'iron');
    g.box(cx - 2, 51, 107, cx + 2, 56, 111, PAL.lanternGlow, 'emissive_rune');
    g.box(cx - 3, 56, 106, cx + 3, 58, 112, P.brassGold, 'brass');
  }
  for (const px of [8, 64, 119]) {
    steppedPier(stampFront, {
      center: px,
      base: 7,
      spring: 42,
      half: 5,
      stone: PAL.limestone,
      trim: PAL.travertine,
    });
  }

  // Interior arcade walkway & timber tax counter + crates
  g.box(12, 7, 18, 116, 22, 34, P.timberDarkXY, 'timber');
  g.box(10, 23, 16, 118, 25, 36, P.timberMidXZ, 'timber');
  g.box(18, 26, 24, 110, 28, 26, P.brassGold, 'brass');

  // 2F floor slab & molded travertine belt course (y: 72..77)
  g.box(0, 72, 0, 127, 76, 120, P.travertineXZ, 'ashlar');
  g.box(0, 73, 116, 127, 78, 122, PAL.travertine, 'ashlar');

  // 2F warm cream plaster upper wall (y: 78..131)
  g.box(0, 78, 104, 127, 131, 117, P.plasterXY, 'plaster');
  for (const px of [2, 64, 125]) {
    g.box(px - 2, 78, 116, px + 2, 131, 120, P.travertineXY, 'ashlar');
  }
  for (const cx of [32, 96]) {
    g.clearBox(cx - 11, 88, 102, cx + 11, 118, 120);
    g.box(cx - 12, 86, 116, cx + 12, 89, 122, PAL.travertineKey, 'ashlar');
    g.box(cx - 11, 118, 116, cx + 11, 121, 121, P.travertineXY, 'ashlar');
    g.box(cx - 11, 89, 110, cx + 11, 117, 112, PAL.glassTint, 'glass');
    g.box(cx - 1, 89, 109, cx + 1, 117, 113, P.timberDarkXY, 'timber');
    g.box(cx - 11, 102, 109, cx + 11, 104, 113, P.timberDarkXY, 'timber');
  }

  // Travertine eaves cornice (y: 130..134)
  g.box(0, 129, 114, 127, 133, 125, PAL.travertine, 'ashlar');
  g.box(0, 129, 0, 127, 133, 10, PAL.travertine, 'ashlar');

  // Optional back closure wall (for outer wing bays at x=-28,+28 where no inner core sits behind them)
  if (backWall) {
    g.box(0, 7, 0, 127, 71, 11, P.limestoneXY, 'stone');
    g.box(0, 72, 0, 127, 77, 12, P.travertineXY, 'ashlar');
    g.box(0, 78, 0, 127, 131, 11, P.plasterXY, 'plaster');
    for (const cx of [32, 96]) {
      g.clearBox(cx - 10, 88, 0, cx + 10, 118, 12);
      g.box(cx - 10, 89, 4, cx + 10, 117, 6, PAL.glassTint, 'glass');
      g.box(cx - 1, 89, 3, cx + 1, 117, 7, P.timberDarkXY, 'timber');
    }
  } else {
    // Inner solid bearing wall up to eaves (meets central hall core cleanly with zero gap)
    g.box(0, 7, 0, 127, 131, 8, P.limestoneXY, 'stone');
    g.clearBox(40, 7, 0, 88, 56, 8); // wide doorway connecting wing arcade to central hall
  }

  // SOLID double-pitched cool slate roof (y: 133..172) centered at z = 62 (ridge runs along X)
  const ridgeZ = 62;
  for (let dy = 0; dy <= 36; dy += 3) {
    const y = 134 + dy;
    const span = Math.max(2, Math.round(64 * (1 - dy / 40)));
    const z0 = Math.max(0, ridgeZ - span);
    const z1 = Math.min(126, ridgeZ + span);
    const p = P.slateXZ;
    // Solid shell slopes (front & back), 3-voxel slate courses
    g.box(0, y, z0, 127, y + 2, Math.min(z1, z0 + 6), p, 'tile');
    g.box(0, y, Math.max(z0, z1 - 6), 127, y + 2, z1, p, 'tile');
  }
  // Ridge cap in bronze/slate
  g.box(0, 172, ridgeZ - 3, 127, 175, ridgeZ + 3, PAL.slateRidge, 'tile');
  g.box(0, 175, ridgeZ - 1, 127, 177, ridgeZ + 1, P.bronzeDark, 'brass');

  // Optional roof dormer window projecting from south roof slope to break up 64m monotony
  if (hasDormer) {
    g.box(46, 136, 90, 82, 160, 118, P.plasterLightXY, 'plaster');
    g.clearBox(54, 140, 108, 74, 154, 119);
    g.box(54, 140, 111, 74, 154, 113, PAL.glassTint, 'glass');
    g.box(63, 140, 110, 65, 154, 114, P.timberDarkXY, 'timber');
    // Dormer pitched slate cap
    for (let d = 0; d <= 12; d += 1) {
      const hw = Math.max(2, 20 - Math.round(d * 1.5));
      g.box(64 - hw, 160 + d, 88, 64 + hw, 160 + d, 121, P.slateDarkXZ, 'tile');
    }
    g.box(63, 172, 88, 65, 175, 122, P.brassGold, 'brass');
  }

  // Optional short-end wall + full triangular masonry gable (for West/East outer ends)
  if (endWall) {
    g.box(0, 7, 0, 10, 71, 117, P.limestoneZY, 'stone');
    g.box(0, 72, 0, 10, 77, 120, P.travertineZY, 'ashlar');
    g.box(0, 78, 0, 10, 131, 117, P.plasterZY, 'plaster');
    // Recessed end-wall arched window on 2F
    g.clearBox(0, 88, 42, 12, 118, 76);
    g.box(0, 86, 40, 3, 89, 78, PAL.travertineKey, 'ashlar');
    g.box(4, 89, 42, 6, 117, 76, PAL.glassTint, 'glass');
    g.box(3, 89, 58, 7, 117, 60, P.timberDarkZY, 'timber');
    // Full closed triangular gable infill under double-pitched roof
    for (let dy = 0; dy <= 36; dy += 3) {
      const y = 134 + dy;
      const span = Math.max(2, Math.round(64 * (1 - dy / 40)));
      const z0 = Math.max(0, ridgeZ - span);
      const z1 = Math.min(126, ridgeZ + span);
      g.box(0, y, z0, 9, y + 2, z1, P.plasterLightXY, 'plaster');
    }
    // End-wall pilaster quoins
    g.box(0, 7, 0, 4, 132, 6, PAL.travertine, 'ashlar');
    g.box(0, 7, 112, 4, 132, 118, PAL.travertine, 'ashlar');
  }

  options.inspectGrid?.(g, `customs_${tag}`);
  return buildCraftAssetHandle(`${entryId}_${tag}`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Tall Central Hall Nave Core (8m x 13.75m x 8m => 128 x 220 x 128).
 * Sits between the outer south & north wings (z = -8..+8), rising above them with
 * a solid clerestory wall (y: 127..175) so the wing roofs tuck solidly in with ZERO sky gap!
 */
function buildHallCoreModule(P, options, { endWall = false, tag = 'core' } = {}) {
  const g = new VoxelCraftGrid(128, 220, 128, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Ground floor plinth & stone paving inside central customs hall
  g.box(0, 0, 0, 127, 4, 127, P.plinthXY, 'stone');
  g.box(0, 5, 0, 127, 6, 127, P.pavingXZ, 'ashlar');

  // 2F interior gallery floor slab
  g.box(0, 72, 0, 127, 76, 127, P.travertineXZ, 'ashlar');
  // 3F floor slab
  g.box(0, 126, 0, 127, 130, 127, P.timberDarkXZ, 'timber');

  // Solid south-facing (+Z = 114..127) bearing wall rising from ground to clerestory eaves (y: 7..176)
  // This wall solidly meets the outer wing roof valley — ZERO open-air sky gaps!
  g.box(0, 7, 116, 127, 126, 127, P.limestoneXY, 'stone');
  g.clearBox(40, 7, 114, 88, 56, 127); // wide interior arch passage between nave and wing arcade
  g.box(0, 127, 114, 127, 176, 127, P.plasterXY, 'plaster');
  // Travertine cornice at eaves
  g.box(0, 174, 114, 127, 178, 127, PAL.travertineKey, 'ashlar');

  // Clerestory glazed arched windows overlooking wing roof
  for (const cx of [32, 96]) {
    g.clearBox(cx - 12, 144, 112, cx + 12, 168, 127);
    g.box(cx - 12, 144, 118, cx + 12, 168, 120, PAL.glassTint, 'glass');
    g.box(cx - 1, 144, 117, cx + 1, 168, 121, P.timberDarkXY, 'timber');
    g.box(cx - 13, 142, 123, cx + 13, 145, 127, PAL.travertineKey, 'ashlar');
  }

  // Solid pitched cool slate nave roof sloping from eaves (z=127, y=178) to ridge (z=0, y=200)
  for (let dy = 0; dy <= 20; dy += 2) {
    const y = 178 + dy;
    const zEdge = Math.max(0, 127 - Math.round(dy * 5.9));
    g.box(0, y, Math.max(0, zEdge - 8), 127, y + 1, zEdge, P.slateXZ, 'tile');
  }
  g.box(0, 199, 0, 127, 203, 6, PAL.slateRidge, 'tile');
  g.box(0, 203, 0, 127, 205, 3, P.bronzeDark, 'brass');

  // Optional East/West end wall closure with full triangular gable and civic relief
  if (endWall) {
    g.box(0, 7, 0, 10, 126, 127, P.limestoneZY, 'stone');
    g.box(0, 72, 0, 3, 77, 127, PAL.travertineKey, 'ashlar');
    g.box(0, 127, 0, 10, 176, 127, P.plasterZY, 'plaster');
    g.box(0, 126, 0, 3, 131, 127, PAL.travertineKey, 'ashlar');
    // Vertical travertine pilasters breaking up the end-wall
    for (const pz of [2, 60, 118]) {
      g.box(0, 7, pz, 4, 176, pz + 7, PAL.travertine, 'ashlar');
    }
    // Recessed ground-floor arched service doorway on end-wall
    g.clearBox(0, 7, 22, 12, 46, 52);
    g.box(5, 7, 22, 9, 46, 52, P.timberDarkZY, 'timber');
    g.box(4, 24, 22, 5, 27, 52, P.ironDark, 'iron');
    g.box(4, 46, 20, 4, 50, 54, PAL.travertineKey, 'ashlar');
    // Clerestory window on short-end nave wall
    g.clearBox(0, 144, 20, 12, 168, 52);
    g.box(4, 144, 20, 6, 168, 52, PAL.glassTint, 'glass');
    g.box(3, 144, 35, 7, 168, 37, P.timberDarkZY, 'timber');
    g.clearBox(0, 144, 74, 12, 168, 106);
    g.box(4, 144, 74, 6, 168, 106, PAL.glassTint, 'glass');
    g.box(3, 144, 89, 7, 168, 91, P.timberDarkZY, 'timber');
    // Closed gable infill under pitched nave roof
    for (let dy = 0; dy <= 20; dy += 2) {
      const y = 178 + dy;
      const zEdge = Math.max(0, 127 - Math.round(dy * 5.9));
      g.box(0, y, 0, 9, y + 1, zEdge, P.plasterLightXY, 'plaster');
    }
  }

  options.inspectGrid?.(g, `customs_${tag}`);
  return buildCraftAssetHandle(`${entryId}_${tag}`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Central Civic Clock / Pediment Focal Tower (12m x 15m x 12m => 192 x 240 x 192).
 * Seated squarely at (0, 0, 0), rising above the central hall ridge to 15.0m (240 vox)
 * with glowing amber clock faces, travertine pilasters, hipped slate roof, and bronze finial.
 */
function buildCentralClockTower(P, options) {
  const g = new VoxelCraftGrid(192, 240, 192, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid base inside central hall (y: 0..176)
  g.box(16, 0, 16, 176, 176, 176, P.limestoneXY, 'stone');
  g.clearBox(40, 7, 40, 152, 64, 152); // open interior customs vestibule
  // Passage arches on all 4 sides
  g.clearBox(68, 7, 14, 124, 58, 178);
  g.clearBox(14, 7, 68, 178, 58, 124);

  // Clock tower shaft rising prominently above hall roof (y: 177..224)
  g.box(42, 177, 42, 150, 224, 150, P.travertineXY, 'ashlar');
  // Corner pilasters
  for (const [px, pz] of [[38, 38], [142, 38], [38, 142], [142, 142]]) {
    g.box(px, 176, pz, px + 12, 225, pz + 12, PAL.travertineKey, 'ashlar');
  }
  // Cornice collar
  g.box(36, 222, 36, 156, 226, 156, PAL.travertineKey, 'ashlar');

  // 4-sided warm glowing civic clock faces (emissive_rune + bronze bezel & hands)
  // Front (+Z) & Back (-Z)
  for (const [fz, outZ] of [[150, 152], [42, 40]]) {
    g.box(74, 194, fz - 1, 118, 218, fz + 1, P.bronzeDark, 'brass');
    g.box(78, 197, fz - 1, 114, 215, fz + 1, PAL.lanternGlow, 'emissive_rune');
    // Clock hands
    g.box(95, 205, outZ - 1, 97, 214, outZ + 1, P.ironDark, 'iron');
    g.box(95, 205, outZ - 1, 108, 207, outZ + 1, P.ironDark, 'iron');
  }
  // Right (+X) & Left (-X)
  for (const [fx, outX] of [[150, 152], [42, 40]]) {
    g.box(fx - 1, 194, 74, fx + 1, 218, 118, P.bronzeDark, 'brass');
    g.box(fx - 1, 197, 78, fx + 1, 215, 114, PAL.lanternGlow, 'emissive_rune');
    g.box(outX - 1, 205, 95, outX + 1, 214, 97, P.ironDark, 'iron');
    g.box(outX - 1, 205, 95, outX + 1, 207, 108, P.ironDark, 'iron');
  }

  // Hipped cool slate spire roof (y: 227..237) + bronze finial spire to y = 239 (15.0m)
  for (let dy = 0; dy <= 10; dy += 1) {
    const inset = Math.round(dy * 5.2);
    g.box(36 + inset, 227 + dy, 36 + inset, 156 - inset, 227 + dy, 156 - inset, P.slateDarkXZ, 'tile');
  }
  g.box(93, 236, 93, 99, 239, 99, P.brassGold, 'brass');

  options.inspectGrid?.(g, 'customs_clock_tower');
  return buildCraftAssetHandle(`${entryId}_clock_tower`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Projecting Civic Entry Portico (8m x 12m x 4m => 128 x 192 x 64) for South/North focal entries.
 */
function buildEntryPortico(P, options, tag = 'portico') {
  const g = new VoxelCraftGrid(128, 192, 64, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Stepped entry podium (y: 0..6)
  g.box(0, 0, 0, 127, 3, 60, P.plinthXY, 'stone');
  g.box(6, 4, 0, 121, 6, 52, P.travertineXZ, 'ashlar');

  // Four monumental travertine columns
  for (const cx of [14, 42, 86, 114]) {
    g.box(cx - 5, 7, 34, cx + 5, 118, 44, P.travertineXY, 'ashlar');
    g.box(cx - 7, 7, 32, cx + 7, 14, 46, PAL.travertineKey, 'ashlar');
    g.box(cx - 7, 112, 32, cx + 7, 118, 46, PAL.travertineKey, 'ashlar');
  }

  // Deep recessed pediment entablature + brass maritime scales crest
  g.box(0, 119, 0, 127, 134, 48, PAL.travertineKey, 'ashlar');
  g.box(46, 123, 47, 82, 131, 50, P.brassGold, 'brass');
  for (let dy = 0; dy <= 28; dy += 1) {
    const hw = Math.max(4, 64 - Math.round(dy * 2.15));
    g.box(64 - hw, 135 + dy, 0, 64 + hw, 135 + dy, 46, P.slateDarkXZ, 'tile');
    g.box(64 - hw, 135 + dy, 42, 64 + hw, 135 + dy, 47, PAL.travertineKey, 'ashlar');
  }
  g.box(62, 163, 44, 66, 169, 48, P.brassGold, 'brass');

  // Flanking bronze portico lanterns
  for (const lx of [28, 100]) {
    g.box(lx - 2, 54, 42, lx + 2, 62, 46, PAL.lanternGlow, 'emissive_rune');
    g.box(lx - 3, 62, 41, lx + 3, 65, 47, P.brassGold, 'brass');
  }

  options.inspectGrid?.(g, `customs_${tag}`);
  return buildCraftAssetHandle(`${entryId}_${tag}`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Build the dry octagonal forecourt fountain (6m x 3m x 6m = 96 x 48 x 96).
 * Zero static water voxels: dry carved ashlar basin + brass standpipe + turn-valve wheel.
 */
function buildDryForecourtFountain(P, options) {
  const dim = 96;
  const dimY = 48;
  const g = new VoxelCraftGrid(dim, dimY, dim, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 48;
  const cz = 48;

  for (let z = 4; z < dim - 4; z += 1) {
    for (let x = 4; x < dim - 4; x += 1) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct <= 42) g.box(x, 0, z, x, 5, z, P.plinthXY, 'stone');
      if (oct <= 36) g.box(x, 6, z, x, 8, z, P.pavingXZ, 'stone');
      if (oct >= 30 && oct <= 36) {
        g.box(x, 9, z, x, 19, z, PAL.travertine, 'ashlar');
        g.box(x, 20, z, x, 20, z, PAL.travertineKey, 'ashlar');
      }
    }
  }

  g.box(cx - 7, 9, cz - 7, cx + 7, 25, cz + 7, PAL.travertine, 'ashlar');
  g.box(cx - 12, 26, cz - 12, cx + 12, 30, cz + 12, PAL.travertineKey, 'ashlar');
  g.clearBox(cx - 9, 28, cz - 9, cx + 9, 30, cz + 9);
  g.box(cx - 2, 26, cz - 2, cx + 2, 42, cz + 2, P.brassGold, 'brass');
  g.box(cx - 4, 38, cz - 4, cx + 4, 40, cz + 4, P.brassGold, 'brass');
  g.box(cx - 2, 12, cz - 30, cx + 2, 24, cz - 26, P.ironDark, 'iron');
  g.box(cx - 5, 22, cz - 31, cx + 5, 26, cz - 25, P.brassGold, 'brass');

  options.inspectGrid?.(g, 'fc_customs_forecourt_fountain');
  return buildCraftAssetHandle(`${entryId}_forecourt_fountain`, g, {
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
    id: 'sock_portal_south_main',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 9.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 8.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 9.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_tax_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_west_shop_counter',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -22.0, y: 0.0, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -22.0, y: 0.0, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -22.0, y: 0.0, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_east_registry_desk',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 22.0, y: 0.0, z: 2.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 22.0, y: 0.0, z: 0.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 22.0, y: 0.0, z: 2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_forecourt_fountain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 14.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 13.75 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 14.75 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_fountain_valve',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 9.0 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 9.75 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 9.0 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'portal_south_main',
      kind: 'door',
      socket: 'sock_portal_south_main',
      at: Object.freeze([0.0, 0.0, 8.0]),
    }),
    Object.freeze({
      id: 'tax_hall_counter',
      kind: 'counter',
      socket: 'sock_tax_counter',
      at: Object.freeze([0.0, 0.9, 0.0]),
    }),
    Object.freeze({
      id: 'west_merchant_counter',
      kind: 'counter',
      socket: 'sock_west_shop_counter',
      at: Object.freeze([-22.0, 0.9, 0.0]),
    }),
    Object.freeze({
      id: 'east_registry_archive',
      kind: 'text',
      socket: 'sock_east_registry_desk',
      at: Object.freeze([22.0, 0.9, 0.0]),
    }),
    Object.freeze({
      id: 'forecourt_fountain_basin',
      kind: 'water',
      socket: 'sock_forecourt_fountain',
      at: Object.freeze([0.0, 1.25, 12.0]),
    }),
    Object.freeze({
      id: 'fountain_turn_valve',
      kind: 'control',
      socket: 'sock_fountain_valve',
      at: Object.freeze([0.0, 1.5, 10.25]),
    }),
  ]),
});

export function buildVisual(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const layout = options.layout ?? null;
  const P = makePainters();

  const wingPlain = buildWingModule(P, options, { tag: 'wing_plain' });
  const wingDormer = buildWingModule(P, options, { hasDormer: true, tag: 'wing_dormer' });
  const wingEnd = buildWingModule(P, options, { endWall: true, backWall: true, tag: 'wing_end' });
  const corePlain = buildHallCoreModule(P, options, { tag: 'core_plain' });
  const coreEnd = buildHallCoreModule(P, options, { endWall: true, tag: 'core_end' });
  const clockTower = buildCentralClockTower(P, options);
  const portico = buildEntryPortico(P, options, 'portico');
  const fountain = buildDryForecourtFountain(P, options);

  const specs = [];
  const xs = [-28, -20, -12, -4, 4, 12, 20, 28];
  for (let i = 0; i < xs.length; i += 1) {
    const ox = xs[i];
    const isOuterEnd = ox === -28 || ox === 28;
    const isDormer = ox === -20 || ox === 20 || ox === -12 || ox === 12;
    const base = isOuterEnd ? wingEnd : (isDormer ? wingDormer : wingPlain);
    const sHandle = cloneHandle(base, `${entryId}_s_${i}`, ox > 0, false);
    const nHandle = cloneHandle(base, `${entryId}_n_${i}`, ox > 0, true);
    specs.push({ name: `customs_south_bay_${i}`, localOffset: [ox, 0, 12], handle: sHandle });
    specs.push({ name: `customs_north_bay_${i}`, localOffset: [ox, 0, -12], handle: nHandle });
  }

  // Tall central hall nave core connecting south & north wings seamlessly (z = -4, +4)
  for (const ox of [-20, -12, -4, 4, 12, 20]) {
    const isInnerEnd = ox === -20 || ox === 20;
    const innerBase = isInnerEnd ? coreEnd : corePlain;
    specs.push({
      name: `customs_inner_s_${ox}`,
      localOffset: [ox, 0, 4],
      handle: cloneHandle(innerBase, `${entryId}_inner_s_${ox}`, ox > 0, false),
    });
    specs.push({
      name: `customs_inner_n_${ox}`,
      localOffset: [ox, 0, -4],
      handle: cloneHandle(innerBase, `${entryId}_inner_n_${ox}`, ox > 0, true),
    });
  }

  // Central focal clock tower + projecting south & north entry porticos
  specs.push({ name: 'customs_clock_tower', localOffset: [0, 0, 0], handle: clockTower });
  specs.push({ name: 'customs_south_portico', localOffset: [0, 0, 14], handle: portico });
  specs.push({ name: 'customs_north_portico', localOffset: [0, 0, -14], handle: cloneHandle(portico, `${entryId}_north_portico`, false, true) });
  specs.push({ name: 'fc_customs_forecourt_fountain', localOffset: [0, 0, 12], handle: fountain });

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
      plinth,
      slopeBearing,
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
