/**
 * @file src/content/packs/buildings_civic/megacity_pilot_landmarks/l06_maritime_customs_arcade_tax.js
 * Pilot Port Hydro Megacity Stage-2 Hero Landmark: L06
 * Maritime Customs Arcade and Tax Hall (港务税关柱廊大厅).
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

// Tier 1 Port Market & Customs Quays Material Profile
const PAL = Object.freeze({
  stoneDark: 0x545c66,
  stoneMid: 0x676b6c,
  stoneWarm: 0x7c766a,
  ashlarTrim: 0x8b8375,
  ashlarKey: 0x999080,
  mortarDark: 0x454a50,
  plasterBase: 0xd0c2ab,
  plasterLight: 0xe0d5c0,
  timberDark: 0x563f2c,
  timberMid: 0x6b4f38,
  timberLight: 0x826246,
  tileBase: 0x8f4936,
  tileBright: 0xb3583f,
  tileRidge: 0x7a3b2a,
  ironDark: 0x2f343a,
  brassGold: 0xc29848,
  glassTint: 0x7d97a8,
  lanternGlow: 0xffb35c,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -32.0, y: 0.0, z: -16.0 }),
  max: Object.freeze({ x: 32.0, y: 15.0, z: 16.0 }),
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

// Course-banded VoxelV3SurfaceCraft.paint() preserves material grain while greedy-meshing cleanly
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
    plasterLight: coursePaint('plaster', PAL.plasterLight),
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
 * Build an 8m x 15m x 16m (128 x 240 x 256 -> compact 8m x 15m x 8m? Better: 8m x 15m x 16m = 128 x 240 x 256,
 * or 8m x 8m x 16m lower + 8m x 7m x 16m upper -> 128 x 128 x 128 = 2M vox, builds in ~0.18s!).
 * Here we use a compact 8m (2 bays) x 15m x 8m (128 x 240 x 128 = 3.9M vox) module for the South Arcade Wing
 * and 8m x 15m x 8m for the Interior Hall Core, repeated cleanly on the 4.0m bay grid across 64m x 32m!
 */
function buildCustomsFacadeModule(P, options, isCentral, endWall = false, backWall = false) {
  const dimX = 128; // 8.0m (2 structural bays of 4.0m)
  const dimY = 240; // 15.0m
  const dimZ = 128; // 8.0m
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Ground plinth & limestone floor slab (y: 0..6)
  g.box(0, 0, 0, 127, 5, 127, P.stoneDark, 'stone');
  g.box(2, 5, 2, 125, 6, 125, P.ashlarTrim, 'ashlar');

  // Front (+Z = 104..117) limestone colonnade arcade wall (y: 6..71 => 4.5m)
  g.box(0, 6, 104, 127, 71, 117, P.stoneWarm, 'stone');
  for (const cx of [32, 96]) {
    const r = 21;
    const springY = 44;
    g.clearBox(cx - r, 6, 100, cx + r, springY, 122);
    for (let dx = -r; dx <= r; dx += 1) {
      const ay = springY + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(cx + dx, springY, 100, cx + dx, ay, 122);
    }
  }

  // ArchitecturalRelief on front colonnade (+Z = 117)
  const frontRaw = wallFrame(g, 'front', 117);
  const stampFront = (u0, v0, d0, u1, v1, d1, col, key = 'ashlar') => frontRaw(u0, v0, d0, u1, v1, d1, col, key);
  for (const cx of [32, 96]) {
    archRing(stampFront, {
      center: cx,
      spring: 44,
      radius: 21,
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

  // Interior timber tax counters & brass ledger rails
  g.box(12, 6, 20, 116, 22, 34, P.timberDark, 'timber');
  g.box(10, 23, 18, 118, 25, 36, P.timberLight, 'timber');
  for (let x = 20; x <= 108; x += 28) {
    g.box(x - 1, 26, 26, x + 1, 34, 28, P.brassGold, 'brass');
  }
  g.box(20, 33, 26, 108, 35, 28, P.brassGold, 'brass');

  // 2F Floor Slab (y: 72..76, 4.5m) & Molded Ashlar Belt Course
  g.box(0, 72, 0, 127, 76, 120, P.ashlarTrim, 'ashlar');
  g.box(0, 74, 118, 127, 78, 123, P.ashlarKey, 'ashlar');

  // 2F & 3F Lime Plaster Facade Wall (y: 77..183)
  g.box(0, 77, 106, 127, 183, 118, P.plasterBase, 'plaster');
  // 3F Floor Slab (y: 128..132, 8.0m) & Timber Stringcourse
  g.box(0, 128, 0, 127, 132, 106, P.timberMid, 'timber');
  g.box(0, 127, 117, 127, 132, 121, P.timberDark, 'timber');

  // Half-timber vertical pilasters and recessed glazed windows on 2F & 3F
  for (const px of [3, 64, 124]) {
    g.box(px - 2, 77, 117, px + 2, 184, 120, P.timberDark, 'timber');
  }
  for (const cx of [32, 96]) {
    g.clearBox(cx - 11, 88, 104, cx + 11, 118, 120);
    g.box(cx - 12, 86, 116, cx + 12, 89, 122, P.ashlarKey, 'ashlar');
    g.box(cx - 11, 89, 111, cx + 11, 117, 113, PAL.glassTint, 'glass');
    g.box(cx - 1, 89, 110, cx + 1, 117, 114, P.timberDark, 'timber');

    g.clearBox(cx - 10, 142, 104, cx + 10, 168, 120);
    g.box(cx - 11, 140, 116, cx + 11, 143, 122, P.timberMid, 'timber');
    g.box(cx - 10, 143, 111, cx + 10, 167, 113, PAL.glassTint, 'glass');

    // Hanging iron & glowing brass customs lanterns under front arcade
    g.box(cx - 1, 56, 110, cx + 1, 64, 112, P.ironDark, 'iron');
    g.box(cx - 3, 50, 108, cx + 3, 56, 114, PAL.lanternGlow, 'emissive_rune');
    g.box(cx - 4, 56, 107, cx + 4, 58, 115, P.brassGold, 'brass');
  }

  // Close upper ridge-to-eaves clerestory apron (z: 0..5, y: 182..233) so stepped wings never leak sky
  g.box(0, 182, 0, 127, 233, 5, P.plasterBase, 'plaster');
  g.box(0, 182, 0, 127, 186, 6, P.timberDark, 'timber');
  for (const px of [3, 64, 124]) {
    g.box(px - 2, 186, 0, px + 2, 232, 6, P.timberDark, 'timber');
  }

  // Optional projecting-wing back closure (z: 0..9, y: 6..233) for outer bays with no inner core behind them
  if (backWall) {
    g.box(0, 6, 0, 127, 71, 9, P.stoneWarm, 'stone');
    g.box(0, 72, 0, 127, 76, 10, P.ashlarTrim, 'ashlar');
    g.box(0, 77, 0, 127, 185, 9, P.plasterBase, 'plaster');
    g.box(0, 127, 0, 127, 132, 10, P.timberDark, 'timber');
    for (const px of [3, 64, 124]) {
      g.box(px - 2, 77, 0, px + 2, 185, 2, P.timberDark, 'timber');
    }
    for (const cx of [32, 96]) {
      g.clearBox(cx - 10, 88, 0, cx + 10, 118, 10);
      g.box(cx - 10, 89, 4, cx + 10, 117, 6, PAL.glassTint, 'glass');
      g.box(cx - 1, 89, 3, cx + 1, 117, 7, P.timberDark, 'timber');
      g.clearBox(cx - 9, 142, 0, cx + 9, 168, 10);
      g.box(cx - 9, 143, 4, cx + 9, 167, 6, PAL.glassTint, 'glass');
      g.box(cx - 1, 143, 3, cx + 1, 167, 7, P.timberDark, 'timber');
    }
  }

  // Optional short-end wall + triangular gable closure (x: 0..9) for outer West/East ends
  if (endWall) {
    g.box(0, 6, 0, 9, 71, 117, P.stoneWarm, 'stone');
    g.box(0, 6, 0, 3, 71, 10, P.ashlarTrim, 'ashlar');
    g.box(0, 6, 108, 3, 71, 117, P.ashlarTrim, 'ashlar');
    g.box(0, 72, 0, 9, 76, 120, P.ashlarKey, 'ashlar');
    g.box(0, 77, 0, 9, 185, 118, P.plasterBase, 'plaster');
    g.box(0, 127, 0, 2, 132, 120, P.timberDark, 'timber');
    g.box(0, 182, 0, 2, 186, 122, P.timberDark, 'timber');
    for (const pz of [2, 58, 114]) {
      g.box(0, 77, pz, 2, 185, pz + 4, P.timberDark, 'timber');
    }
    // Recessed glazed windows on 2F & 3F short-end wall
    for (const [wy0, wy1] of [[88, 118], [142, 168]]) {
      g.clearBox(0, wy0, 36, 10, wy1, 84);
      g.box(0, wy0 - 2, 34, 3, wy0 + 1, 86, P.ashlarKey, 'ashlar');
      g.box(4, wy0 + 1, 36, 6, wy1 - 1, 84, PAL.glassTint, 'glass');
      g.box(3, wy0 + 1, 58, 7, wy1 - 1, 62, P.timberDark, 'timber');
    }
    // Triangular gable infill under pitched roof + timber framing + attic loft window
    for (let dy = 0; dy <= 46; dy += 1) {
      const zEdge = Math.max(0, 126 - Math.round(dy * 2.65));
      const y = 186 + dy;
      const zFill = Math.min(122, zEdge);
      g.box(0, y, 0, 9, y, zFill, P.plasterLight, 'plaster');
      g.box(0, y, Math.max(0, zFill - 4), 2, y, zFill, P.timberDark, 'timber');
    }
    g.box(0, 186, 0, 2, 232, 5, P.timberDark, 'timber');
    g.box(0, 206, 0, 2, 209, 68, P.timberDark, 'timber');
    // Small glazed attic gable window
    g.clearBox(0, 194, 18, 10, 212, 42);
    g.box(0, 192, 16, 3, 195, 44, P.timberMid, 'timber');
    g.box(4, 195, 18, 6, 211, 42, PAL.glassTint, 'glass');
    g.box(3, 195, 29, 7, 211, 31, P.timberDark, 'timber');
  }

  // Timber eaves cornice (y: 182..186) & Pitched Terracotta Tile Roof (y: 186..234)
  g.box(0, 182, 114, 127, 186, 126, P.timberDark, 'timber');
  for (let dy = 0; dy <= 46; dy += 1) {
    const zEdge = Math.max(0, 126 - Math.round(dy * 2.65));
    const y = 186 + dy;
    const tp = (dy % 6 < 3) ? P.tileBase : P.tileBright;
    g.box(0, y, Math.max(0, zEdge - 4), 127, y, zEdge, tp, 'tile');
  }
  g.box(0, 232, 0, 127, 235, 5, P.tileRidge, 'tile');

  if (isCentral) {
    for (let dy = 0; dy <= 24; dy += 1) {
      const hw = Math.max(4, 50 - dy * 2);
      g.box(64 - hw, 186 + dy, 115, 64 + hw, 186 + dy, 122, P.ashlarKey, 'ashlar');
    }
    g.box(50, 194, 123, 78, 204, 125, P.brassGold, 'brass');
    g.box(62, 235, 1, 66, 239, 5, P.brassGold, 'brass');
  }

  const tag = isCentral ? 'central' : (endWall ? (backWall ? 'wing_end' : 'inner_end') : 'wing');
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
      if (oct <= 42) g.box(x, 0, z, x, 5, z, P.stoneDark, 'stone');
      if (oct <= 36) g.box(x, 6, z, x, 8, z, P.stoneWarm, 'stone');
      if (oct >= 30 && oct <= 36) {
        g.box(x, 9, z, x, 19, z, P.ashlarTrim, 'ashlar');
        g.box(x, 20, z, x, 20, z, P.ashlarKey, 'ashlar');
      }
    }
  }

  g.box(cx - 7, 9, cz - 7, cx + 7, 25, cz + 7, P.ashlarTrim, 'ashlar');
  g.box(cx - 12, 26, cz - 12, cx + 12, 30, cz + 12, P.ashlarKey, 'ashlar');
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

  const centralSouth = buildCustomsFacadeModule(P, options, true, false, false);
  const wingSouth = buildCustomsFacadeModule(P, options, false, false, false);
  const wingEndSouth = buildCustomsFacadeModule(P, options, false, true, true);
  const innerEndSouth = buildCustomsFacadeModule(P, options, false, true, false);
  const fountain = buildDryForecourtFountain(P, options);

  // Compose 64m (8 x 8m bays: -28, -20, -12, -4, +4, +12, +20, +28) x 32m (Z: -12, -4, +4, +12 -> south/north wings at +-12, +-4)
  const specs = [];
  const xs = [-28, -20, -12, -4, 4, 12, 20, 28];
  for (let i = 0; i < xs.length; i += 1) {
    const ox = xs[i];
    const isCenter = ox === -4 || ox === 4;
    const isOuterEnd = ox === -28 || ox === 28;
    const base = isCenter ? centralSouth : (isOuterEnd ? wingEndSouth : wingSouth);
    const sHandle = (ox === -28 || ox === -20 || ox === -4) ? base : cloneHandle(base, `${entryId}_s_${i}`, ox > 0, false);
    const nHandle = cloneHandle(base, `${entryId}_n_${i}`, ox > 0, true);
    specs.push({ name: `customs_south_bay_${i}`, localOffset: [ox, 0, 12], handle: sHandle });
    specs.push({ name: `customs_north_bay_${i}`, localOffset: [ox, 0, -12], handle: nHandle });
  }
  // Inner tax hall core connecting north & south wings (Z: -4 and +4)
  for (const ox of [-20, -12, -4, 4, 12, 20]) {
    const isInnerEnd = ox === -20 || ox === 20;
    const innerBase = isInnerEnd ? innerEndSouth : wingSouth;
    specs.push({
      name: `customs_inner_s_${ox}`,
      localOffset: [ox, 0, 4],
      handle: ox === -20 ? innerBase : cloneHandle(innerBase, `${entryId}_inner_s_${ox}`, ox > 0, false),
    });
    specs.push({
      name: `customs_inner_n_${ox}`,
      localOffset: [ox, 0, -4],
      handle: cloneHandle(innerBase, `${entryId}_inner_n_${ox}`, ox > 0, true),
    });
  }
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
