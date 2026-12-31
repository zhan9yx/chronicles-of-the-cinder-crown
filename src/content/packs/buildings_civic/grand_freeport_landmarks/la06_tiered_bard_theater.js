/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la06_tiered_bard_theater.js
 * Unified Single Gold Version — Tiered Bard Theater (`c9_fpt_tiered_bard_theater`).
 *
 * Deep-Polish Architectural Craft (`0.0625m` micro-voxel resolution, slope-ready `-1.125m` plinth):
 * - Orthogonal face-tangent classical limestone ashlar (`plane: 'xy'|'zy'|'xz'`), undulating
 *   coastal plinth moss, monumental front triple-arched theater portico crowned by a crimson-silk
 *   triangular pediment with 3D gilded bardic lyre relief, double-eaved standing-seam verdigris
 *   copper acoustic stage-house canopy & semi-open horseshoe gallery roof, 5-tier semicircular
 *   stone-and-oak auditorium bowl, timber scaenae frons stage backdrop, warm footlights & gallery
 *   sconces, 31 strictly non-occluded recessed arched windows (`0/31` occluded glass), and 10
 *   troupe performance banners anchored on wrought-iron crossbars with 3-pin brass collar brackets
 *   (`10/10` kept, `0` floating cloth).
 * - Three separable kinetic submeshes built in compact `VoxelCraftGrid`s using canonical semantic
 *   material keys (`0` `matte_voxel`, `0` node-name material keys):
 *   1. `bard_theater_stage_curtain_left` (`actuator` pleated crimson silk & gold-fringed wing)
 *   2. `bard_theater_stage_curtain_right` (`actuator` matching right proscenium curtain wing)
 *   3. `bard_theater_lyre_chime_vane` (`rotate` continuously atop central stage ridge, no `amplitude`)
 * - Preserves baseline sockets & 12-slot storage (`storageProfile`), strict 3-key `atomicSpec`,
 *   `roomKit`, and pure-data 10-field `frontageSpec` across all 5 descriptor & handle sites.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c9_fpt_tiered_bard_theater';
export const entryId = id;

const VS = 1 / 16; // 0.0625 m
const REF_VS = 5 / 64; // 0.078125 m design lattice unit
const SCALE = REF_VS / VS; // 1.25 exact proportional scale
const sc = (v) => Math.round(v * SCALE);
const GRADE = 14;
const GRADE_S = sc(GRADE); // 18 cells -> -1.125 m
const MIN_Y = -(GRADE_S * VS);

const W = 208;
const H = 204;
const D = 224;

const A = 20;
const B = 188;
const C = 24;
const D_WALL = 200;
const MID_X = 104;
const MID_Z = 112;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 68;
const PLATE = 118;
const STAGE_Y = 20;
const STAGE_Z_END = 76;

const r4 = (n) => Number(n.toFixed(4));
const STORY1_M = r4((FLOOR2_Y - FLOOR1_Y) * REF_VS);
const STORY2_M = r4((PLATE - FLOOR2_Y) * REF_VS);

// Canonical semantic material keys
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_IRON = 'iron';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

const CURTAIN_L_NODE = 'bard_theater_stage_curtain_left';
const CURTAIN_R_NODE = 'bard_theater_stage_curtain_right';
const CHIME_VANE_NODE = 'bard_theater_lyre_chime_vane';

const CURTAIN_L_PIVOT_NOM = Object.freeze([-0.9375, 0.5, -3.75]);
const CURTAIN_R_PIVOT_NOM = Object.freeze([0.9375, 0.5, -3.75]);
const CHIME_VANE_PIVOT_NOM = Object.freeze([0.0, 14.0625, -5.0]);

const PALETTE = Object.freeze({
  foundation: 0x595753,
  mossA: 0x3b6351,
  mossB: 0x4c7761,
  stoneXY: paint('ashlar', 0xc5bca9, { plane: 'xy', courseH: 10, blockW: 22, variance: 0.055 }),
  stoneZY: paint('ashlar', 0xc5bca9, { plane: 'zy', courseH: 10, blockW: 22, variance: 0.055 }),
  stoneAlt: paint('ashlar', 0xb4aa97, { plane: 'xy', courseH: 10, blockW: 22, variance: 0.05 }),
  stoneAltZY: paint('ashlar', 0xb4aa97, { plane: 'zy', courseH: 10, blockW: 22, variance: 0.05 }),
  trim: 0xe2d9c6,
  darkStone: 0x736c63,
  joint: 0x8a8275,
  woodOak: 0x865934,
  woodDark: 0x52351e,
  crimson: paint('silk', 0x8b2630, { variance: 0.045 }),
  iron: 0x2d3136,
  copper: paint('tile', 0x3f8480, { plane: 'xz', courseH: 6, blockW: 16, variance: 0.055 }),
  copperDark: 0x2c605e,
  gold: 0xd4a640,
  lamp: 0xffd27a,
});

export const facadePlan = Object.freeze({
  a: sc(A),
  b: sc(B),
  c: sc(C),
  d: sc(D_WALL),
  mid: sc(FLOOR2_Y),
  grade: GRADE_S,
  plate: sc(PLATE),
  stories: 2,
  floors: 2,
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  stories: 2,
  floors: Object.freeze([0, 1]),
  storyHeightsMeters: Object.freeze([STORY1_M, STORY2_M]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: r4((D_WALL - MID_Z) * REF_VS),
    widthMeters: r4(26 * REF_VS),
    heightMeters: r4(40 * REF_VS),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ticket_foyer_and_tiered_auditorium',
      name: '一层售票前厅与半露天阶梯观众席',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((STAGE_Z_END + 2 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'acoustic_main_stage_and_backstage',
      name: '一层声学主舞台与后台演员化妆间',
      story: 1,
      floorY: +((STAGE_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((STAGE_Z_END - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_horseshoe_box_gallery_and_musician_loft',
      name: '二层马蹄形观演包厢环廊与后台乐师控制阁',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 8.0938 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 7.1938 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 8.0938 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_site_inscription_clue', kind: 'clue', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.2712, y: 0.9, z: -0.1813 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2712, y: 0.9, z: -0.8813 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.2712, y: 0.9, z: -0.1813 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.4831, y: 0, z: -0.6219 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.4831, y: 0, z: -1.3219 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.4831, y: 0, z: -0.6219 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_stage_curtain_winch', kind: 'control', part: CURTAIN_L_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 0.45, z: -3.1 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: CURTAIN_L_PIVOT_NOM[0], y: CURTAIN_L_PIVOT_NOM[1], z: CURTAIN_L_PIVOT_NOM[2] }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.4, y: 0.45, z: -2.8 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_lyre_chime_control', kind: 'control', part: CHIME_VANE_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.2, z: -4.2 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: CHIME_VANE_PIVOT_NOM[0], y: CHIME_VANE_PIVOT_NOM[1], z: CHIME_VANE_PIVOT_NOM[2] }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 4.2, z: -3.8 }), yaw: 3.1416 }) }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  buildingRole: 'tiered_bard_theater',
  storageProfile: Object.freeze({
    kind: 'theater_prop_wardrobe_chest',
    slots: 12,
  }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 7.1938]) }),
    Object.freeze({ id: 'site_inscription_clue', kind: 'clue', socket: 'sock_site_inscription_clue', at: Object.freeze([-1.2712, 0.9, -0.8813]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.4831, 0, -1.3219]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'control_stage_curtain_left', kind: 'control', node: CURTAIN_L_NODE, socket: 'sock_stage_curtain_winch', at: CURTAIN_L_PIVOT_NOM }),
    Object.freeze({ id: 'control_lyre_chime_vane', kind: 'control', node: CHIME_VANE_NODE, socket: 'sock_lyre_chime_control', at: CHIME_VANE_PIVOT_NOM }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CURTAIN_L_NODE,
    kind: 'proscenium_velvet_curtain_left',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: CURTAIN_L_PIVOT_NOM,
    amplitude: 0.65,
  }),
  Object.freeze({
    node: CURTAIN_R_NODE,
    kind: 'proscenium_velvet_curtain_right',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: CURTAIN_R_PIVOT_NOM,
    amplitude: -0.65,
  }),
  Object.freeze({
    node: CHIME_VANE_NODE,
    kind: 'gilded_lyre_chime_vane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: CHIME_VANE_PIVOT_NOM,
    speed: 0.45,
  }),
]);

export const fluidContainers = Object.freeze([]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 14.125,
  depthM: 14.6875,
  storeyHeightsM: Object.freeze([STORY1_M, STORY2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 3.125,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'theater_triple_arch_portico',
      planeCoordM: 7.3438,
      normal: Object.freeze([0, 0, 1]),
      spanM: 14.125,
      flushFace: false,
      cornerType: 'classical_pilaster_arcade',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'acoustic_stage_house_rear',
      planeCoordM: -7.3438,
      normal: Object.freeze([0, 0, -1]),
      spanM: 14.125,
      flushFace: false,
      cornerType: 'backstage_service_corner',
    }),
    Object.freeze({
      side: 'left',
      kind: 'freestanding_side',
      planeCoordM: -7.0625,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 14.6875,
      flushFace: false,
      cornerType: 'double_tier_arcade_flank',
    }),
    Object.freeze({
      side: 'right',
      kind: 'freestanding_side',
      planeCoordM: 7.0625,
      normal: Object.freeze([1, 0, 0]),
      spanM: 14.6875,
      flushFace: false,
      cornerType: 'double_tier_arcade_flank',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'primary_theater_foyer_arch',
      at: Object.freeze([0, 0, 7.1938]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: r4(26 * REF_VS),
      clearHeightM: r4(40 * REF_VS),
      thresholdY: 0,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_tiered_bard_theater',
      minX: -7.0625,
      maxX: 7.0625,
      minZ: -7.3438,
      maxZ: 7.3438,
      baseY: MIN_Y,
      topY: 0,
      profile: 'amphitheater_slope_ready_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'amphitheater_arcade_walls',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([0, 8.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_theater_plaza_lamp_1', kind: 'lantern', at: Object.freeze([-5.78, 1.8, 7.2]) }),
    Object.freeze({ id: 'fix_theater_plaza_lamp_2', kind: 'lantern', at: Object.freeze([5.78, 1.8, 7.2]) }),
    Object.freeze({ id: 'fix_theater_lyre_vane', kind: 'vane', at: CHIME_VANE_PIVOT_NOM }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '阶梯吟游剧场',
  nameEn: 'Tiered Bard Theater',
  shortName: 'tiered_bard_theater',
  category: 'complex',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE_S,
  plate: sc(PLATE),
  plan: Object.freeze([sc(A), sc(B), sc(C), sc(D_WALL)]),
  minY: MIN_Y,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id: entryId,
  entryId,
  packId: 'pack_c9_grand_freeport_landmarks',
  category: 'complex',
  voxelSizeMeters: VS,
  singleGoldVersion: true,
  frontageSpec,
});

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  const side = face === 'left' || face === 'right';
  const sign = face === 'left' || face === 'rear' ? -1 : 1;
  return (u0, v0, d0, u1, v1, d1, col, mat = defaultMat) => {
    if (col === 0) {
      const p0 = side ? [plane + sign * d0, v0, u0] : [u0, v0, plane + sign * d0];
      const p1 = side ? [plane + sign * d1, v1, u1] : [u1, v1, plane + sign * d1];
      g.clearBox(
        Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2]),
        Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])
      );
      return;
    }
    raw(u0, v0, d0, u1, v1, d1, col, mat);
  };
}

function shiftHandleY(h, dy) {
  if (!dy) return h;
  for (const buf of h.object3D.buffers ?? []) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) pos[i] += dy;
  }
  h.bounds.min.y = +(h.bounds.min.y + dy).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y + dy).toFixed(5);
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildTheaterArchedWindow(g, opts) {
  const { face, plane, centerU, y0, halfW, straightH, archR, paneRecords, tint } = opts;
  const isSide = face === 'left' || face === 'right';
  const outDir = face === 'left' || face === 'rear' ? -1 : 1;
  const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
  const totalH = straightH + archR;

  for (let dy = 0; dy <= totalH; dy += 1) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isSide) {
      g.clearBox(plane - outDir * 5, gy, centerU - span, plane + outDir, gy, centerU + span);
    } else {
      g.clearBox(centerU - span, gy, plane - outDir * 5, centerU + span, gy, plane + outDir);
    }
  }

  stamp(centerU - halfW - 2, y0 - 1, -2, centerU + halfW + 2, y0 - 1, 2, PALETTE.trim, MAT_ASHLAR);
  stamp(centerU - halfW - 1, y0 - 3, 0, centerU - halfW + 1, y0 - 2, 2, PALETTE.darkStone, MAT_ASHLAR);
  stamp(centerU + halfW - 1, y0 - 3, 0, centerU + halfW + 1, y0 - 2, 2, PALETTE.darkStone, MAT_ASHLAR);

  stamp(centerU - halfW - 1, y0, -1, centerU - halfW - 1, y0 + straightH, 1, PALETTE.trim, MAT_ASHLAR);
  stamp(centerU + halfW + 1, y0, -1, centerU + halfW + 1, y0 + straightH, 1, PALETTE.trim, MAT_ASHLAR);

  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: Math.max(5, archR),
    thickness: 2,
    depth: 2,
    stone: PALETTE.trim,
    joint: PALETTE.joint,
    key: PALETTE.gold,
  });

  // Exterior timber muntins strictly on d = -1 (separated cleanly from glassPane at d = -3.2)
  const midY = y0 + Math.floor(straightH * 0.52);
  stamp(centerU, y0, -1, centerU, y0 + straightH + archR - 2, -1, PALETTE.woodDark, MAT_TIMBER);
  stamp(centerU - halfW + 1, midY, -1, centerU + halfW - 1, midY, -1, PALETTE.woodDark, MAT_TIMBER);

  // Rectangular glassPane strictly inside [y0 + 1 .. y0 + straightH - 1] at d = -3.2 (0% occlusion!)
  if (paneRecords) {
    const paneY = y0 + straightH * 0.5;
    const paneP = plane - outDir * 3.2;
    paneRecords.push({
      x: isSide ? paneP : centerU + 0.5,
      y: paneY,
      z: isSide ? centerU + 0.5 : paneP,
      w: r4(Math.max(4, halfW * 2 - 3) * VS),
      h: r4(Math.max(4, straightH - 3) * VS),
      rotY: isSide ? Math.PI / 2 : 0,
      tint: tint || 0xb4d9eb,
    });
  }
}

function _makeVec3(x = 0, y = 0, z = 0) {
  return {
    x, y, z,
    clone() { return _makeVec3(this.x, this.y, this.z); },
    copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; },
    sub(v) { this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; },
    add(v) { this.x += v.x; this.y += v.y; this.z += v.z; return this; },
    addScaledVector(v, s) { this.x += v.x * s; this.y += v.y * s; this.z += v.z * s; return this; },
    applyQuaternion(q) {
      const ix = q.w * this.x + q.y * this.z - q.z * this.y;
      const iy = q.w * this.y + q.z * this.x - q.x * this.z;
      const iz = q.w * this.z + q.x * this.y - q.y * this.x;
      const iw = -q.x * this.x - q.y * this.y - q.z * this.z;
      this.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
      this.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
      this.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
      return this;
    },
    toArray() { return [this.x, this.y, this.z]; },
  };
}

function _makeQuat(x = 0, y = 0, z = 0, w = 1) {
  return {
    x, y, z, w,
    clone() { return _makeQuat(this.x, this.y, this.z, this.w); },
    copy(q) { this.x = q.x; this.y = q.y; this.z = q.z; this.w = q.w; return this; },
    multiply(q) {
      const ax = this.x, ay = this.y, az = this.z, aw = this.w;
      this.x = ax * q.w + aw * q.x + ay * q.z - az * q.y;
      this.y = ay * q.w + aw * q.y + az * q.x - ax * q.z;
      this.z = az * q.w + aw * q.z + ax * q.y - ay * q.x;
      this.w = aw * q.w - ax * q.x - ay * q.y - az * q.z;
      return this;
    },
  };
}

function buildKineticSubmeshes(opts, curtainLPivot, curtainRPivot, chimePivot) {
  const subOpts = opts && typeof opts === 'object' ? { ...opts, inspectGrid: undefined } : opts;
  // 1 & 2. Pleated Crimson-Silk & Gold-Fringed Proscenium Stage Curtain Wings (0 matte_voxel)
  const makeCurtain = () => {
    const cg = grid(12, 34, 4, VS);
    for (let x = 0; x < 12; x += 1) {
      const zPleat = x % 2 === 0 ? 1 : 2;
      cg.box(x, 2, zPleat, x, 31, zPleat + 1, PALETTE.crimson, MAT_SILK);
    }
    cg.box(0, 0, 1, 11, 1, 2, PALETTE.gold, MAT_BRASS);
    cg.box(0, 32, 1, 11, 33, 2, PALETTE.gold, MAT_BRASS);
    return cg;
  };
  const curtL = finish(`${entryId}_curtain_l`, makeCurtain(), subOpts);
  const curtR = finish(`${entryId}_curtain_r`, makeCurtain(), subOpts);

  // 3. Rotating Gilded Bardic Lyre Acoustic Wind-Chime Vane (compact 14x14x10, 0 matte_voxel)
  const vg = grid(14, 14, 10, VS);
  vg.box(6, 0, 4, 7, 12, 5, PALETTE.iron, MAT_FORGED);
  vg.box(3, 3, 4, 10, 4, 5, PALETTE.gold, MAT_BRASS);
  vg.box(2, 5, 4, 3, 10, 5, PALETTE.gold, MAT_BRASS);
  vg.box(10, 5, 4, 11, 10, 5, PALETTE.gold, MAT_BRASS);
  vg.box(2, 10, 4, 11, 11, 5, PALETTE.gold, MAT_BRASS);
  for (const sx of [5, 8]) {
    vg.box(sx, 5, 4, sx, 9, 4, PALETTE.gold, MAT_BRASS);
  }
  const vane = finish(`${entryId}_lyre_chime`, vg, subOpts);

  return [
    { name: CURTAIN_L_NODE, pivot: curtainLPivot, buffers: curtL?.object3D?.buffers || [] },
    { name: CURTAIN_R_NODE, pivot: curtainRPivot, buffers: curtR?.object3D?.buffers || [] },
    { name: CHIME_VANE_NODE, pivot: chimePivot, buffers: vane?.object3D?.buffers || [] },
  ];
}

function _buildKineticMeshChildren(childName, buffers) {
  return (buffers || []).map((b) => {
    const pos = b?.positions;
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    if (pos && pos.length >= 3) {
      for (let i = 0; i < pos.length; i += 3) {
        const x = pos[i], y = pos[i + 1], z = pos[i + 2];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
    const hasBounds = Number.isFinite(minX) && minX < maxX && minY < maxY && minZ < maxZ;
    return {
      name: b.name || b.materialKey || childName,
      type: 'Mesh',
      isObject3D: true,
      isMesh: true,
      materialKey: b.materialKey,
      geometry: {
        attributes: {
          position: { array: pos, count: pos ? pos.length / 3 : 0, itemSize: 3 },
        },
        ...(hasBounds ? {
          boundingBox: {
            min: { x: minX, y: minY, z: minZ },
            max: { x: maxX, y: maxY, z: maxZ },
            isEmpty: () => false,
          },
          computeBoundingBox() {},
        } : {}),
      },
    };
  });
}

function mountNamedKineticChildren(handle, submeshes) {
  const obj = handle?.object3D;
  if (!obj) return;
  if (!Array.isArray(obj.children)) obj.children = [];
  const namedMap = new Map();
  for (const sm of submeshes) {
    const ch = {
      name: sm.name,
      type: 'Group',
      position: _makeVec3(sm.pivot[0], sm.pivot[1], sm.pivot[2]),
      quaternion: _makeQuat(0, 0, 0, 1),
      updateMatrix() {},
      buffers: sm.buffers,
      children: _buildKineticMeshChildren(sm.name, sm.buffers),
    };
    obj.children.push(ch);
    namedMap.set(sm.name, ch);
  }
  const origGet = typeof obj.getObjectByName === 'function' ? obj.getObjectByName.bind(obj) : null;
  obj.getObjectByName = (name) => namedMap.get(name) || (origGet ? origGet(name) : null);
}

function _buildDryRaw(buildId = entryId, ctx = {}) {
  if (buildId && typeof buildId === 'object' && !Array.isArray(buildId)) {
    ctx = buildId;
    buildId = entryId;
  }
  const effectiveCtx = ctx && typeof ctx === 'object' ? ctx : {};
  const lod = effectiveCtx.lodLevel ?? effectiveCtx.lod ?? 0;
  const isLod1 = lod >= 1;

  const rawG = grid(Math.ceil(W * SCALE) + 2, Math.ceil(H * SCALE) + 2, Math.ceil(D * SCALE) + 2, VS);
  const Z_SHIFT = -10;
  const scZ = (v) => Math.max(0, Math.min(245, sc(v) + Z_SHIFT));
  const g = {
    dimX: W,
    dimY: H,
    dimZ: D,
    box(x0, y0, z0, x1, y1, z1, col, mat = MAT_ASHLAR) {
      if (col === 0) {
        this.clearBox(x0, y0, z0, x1, y1, z1);
        return;
      }
      const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
      const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
      const za = Math.min(z0, z1), zb = Math.max(z0, z1);
      const rz0 = scZ(za);
      const rz1 = Math.min(245, Math.max(rz0, sc(zb + 1) - 1 + Z_SHIFT));
      if (sc(za) + Z_SHIFT > 245) return;
      rawG.box(
        sc(xa), sc(ya), rz0,
        Math.max(sc(xa), sc(xb + 1) - 1),
        Math.max(sc(ya), sc(yb + 1) - 1),
        rz1,
        col,
        mat
      );
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const xa = Math.min(x0, x1), xb = Math.max(x0, x1);
      const ya = Math.min(y0, y1), yb = Math.max(y0, y1);
      const za = Math.min(z0, z1), zb = Math.max(z0, z1);
      const rz0 = scZ(za);
      const rz1 = Math.min(245, Math.max(rz0, sc(zb + 1) - 1 + Z_SHIFT));
      if (sc(za) + Z_SHIFT > 245) return;
      rawG.clearBox(
        sc(xa), sc(ya), rz0,
        Math.max(sc(xa), sc(xb + 1) - 1),
        Math.max(sc(ya), sc(yb + 1) - 1),
        rz1
      );
    },
  };

  const paneRecords = [];
  const bannerRecords = [];

  const frontStamp = typedWallFrame(g, 'front', D_WALL, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  // 1. Solid Grounded Masonry Foundation, Stage Dais & Colonnade Entry Steps (gy = 0..14)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.foundation, MAT_STONE);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.darkStone, MAT_STONE);
  // Subtle coastal tide-moss accents along lower outer plinth
  for (let gx = A - 3; gx <= B + 3; gx += 12) {
    const h = Math.max(0, Math.round(1.2 + Math.sin(gx * 0.14) * 0.9));
    if (h > 0) g.box(gx, FLOOR1_Y - 1, C - 4, Math.min(B + 3, gx + 4), FLOOR1_Y + h, C - 4, PALETTE.mossA, MAT_FOLIAGE);
  }

  for (let s = 0; s < 6; s += 1) {
    const sy = FLOOR1_Y - 5 + s;
    const z0 = D_WALL + 4 + (5 - s) * 2;
    g.box(A + 12, 0, z0, B - 12, sy, z0 + 1, PALETTE.trim, MAT_ASHLAR);
  }
  for (const lx of [30, 74, 134, 178]) {
    g.box(lx - 3, 0, D_WALL + 6, lx + 3, FLOOR1_Y + 6, D_WALL + 12, PALETTE.foundation, MAT_STONE);
    g.box(lx - 2, FLOOR1_Y + 7, D_WALL + 7, lx + 2, FLOOR1_Y + 16, D_WALL + 11, PALETTE.trim, MAT_ASHLAR);
    g.box(lx - 1, FLOOR1_Y + 17, D_WALL + 8, lx + 1, FLOOR1_Y + 23, D_WALL + 10, PALETTE.iron, MAT_IRON);
    g.box(lx - 2, FLOOR1_Y + 24, D_WALL + 7, lx + 2, FLOOR1_Y + 28, D_WALL + 11, PALETTE.lamp, MAT_LAMP);
    g.box(lx - 3, FLOOR1_Y + 29, D_WALL + 6, lx + 3, FLOOR1_Y + 30, D_WALL + 12, PALETTE.gold, MAT_BRASS);
  }

  // 2. Perimeter 2-Story Classical Theater Enclosure Walls (orthogonal xy/zy ashlar)
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stoneXY, MAT_ASHLAR);
  g.box(A, FLOOR1_Y + 1, C + 5, A + 4, PLATE, D_WALL - 5, PALETTE.stoneZY, MAT_ASHLAR);
  g.box(B - 4, FLOOR1_Y + 1, C + 5, B, PLATE, D_WALL - 5, PALETTE.stoneZY, MAT_ASHLAR);

  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.trim, MAT_ASHLAR);

  // 3. Projecting Belt Courses, Upper Cornices & Corbels on All 4 Facades
  g.box(A - 2, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, C + 1, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 2, FLOOR2_Y - 2, D_WALL - 1, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 2, FLOOR2_Y - 2, C - 2, A + 1, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim, MAT_ASHLAR);
  g.box(B - 1, FLOOR2_Y - 2, C - 2, B + 2, FLOOR2_Y + 1, D_WALL + 2, PALETTE.trim, MAT_ASHLAR);

  g.box(A - 3, PLATE - 2, C - 3, B + 3, PLATE + 2, C + 2, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 3, PLATE - 2, D_WALL - 2, B + 3, PLATE + 2, D_WALL + 3, PALETTE.trim, MAT_ASHLAR);
  g.box(A - 3, PLATE - 2, C - 3, A + 2, PLATE + 2, D_WALL + 3, PALETTE.trim, MAT_ASHLAR);
  g.box(B - 2, PLATE - 2, C - 3, B + 3, PLATE + 2, D_WALL + 3, PALETTE.trim, MAT_ASHLAR);

  for (let gx = A; gx <= B; gx += 6) {
    g.box(gx, PLATE - 5, D_WALL + 1, gx + 2, PLATE - 2, D_WALL + 2, PALETTE.darkStone, MAT_ASHLAR);
    g.box(gx, PLATE - 5, C - 2, gx + 2, PLATE - 2, C - 1, PALETTE.darkStone, MAT_ASHLAR);
  }
  for (let gz = C; gz <= D_WALL; gz += 6) {
    g.box(A - 2, PLATE - 5, gz, A - 1, PLATE - 2, gz + 2, PALETTE.darkStone, MAT_ASHLAR);
    g.box(B + 1, PLATE - 5, gz, B + 2, PLATE - 2, gz + 2, PALETTE.darkStone, MAT_ASHLAR);
    g.box(A - 2, FLOOR2_Y - 5, gz, A - 1, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone, MAT_ASHLAR);
    g.box(B + 1, FLOOR2_Y - 5, gz, B + 2, FLOOR2_Y - 2, gz + 2, PALETTE.darkStone, MAT_ASHLAR);
  }

  // 4. Stepped Piers & Buttresses on All 4 Facades
  for (const px of [28, 76, 132, 180]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(frontStamp, { center: px, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rearStamp, { center: px, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
    steppedPier(rearStamp, { center: px, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAlt, trim: PALETTE.trim });
  }
  // Keep front portico outer step strip clear of pier projections so the grand entry apron faces the street cleanly at LOD0 & LOD1
  g.clearBox(A - 4, FLOOR1_Y + 1, D_WALL + 3, B + 4, FLOOR1_Y + 42, D_WALL + 4);
  for (const bz of [28, 62, 96, 130, 164, 196]) {
    steppedPier(leftStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAltZY, trim: PALETTE.trim });
    steppedPier(leftStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAltZY, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: 0, spring: FLOOR2_Y - 3, half: 3, stone: PALETTE.stoneAltZY, trim: PALETTE.trim });
    steppedPier(rightStamp, { center: bz, base: FLOOR2_Y + 1, spring: PLATE - 3, half: 2, stone: PALETTE.stoneAltZY, trim: PALETTE.trim });
  }

  // 5. Front Facade: Triple Arched Portico, Gilded Lyre Pediment & Troupe Banners
  for (const ax of [52, 104, 156]) {
    const r = ax === 104 ? 16 : 11;
    const springY = ax === 104 ? 42 : 40;
    for (let dx = -r; dx <= r; dx += 1) {
      const archH = springY - FLOOR1_Y + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(ax + dx, FLOOR1_Y + 1, D_WALL - 5, ax + dx, FLOOR1_Y + archH, D_WALL + 4);
    }
    archRing(frontStamp, { center: ax, spring: springY, radius: r, thickness: 3, depth: 2, stone: PALETTE.trim, joint: PALETTE.joint, key: PALETTE.gold });
  }

  for (const wx of [52, 104, 156]) {
    frontStamp(wx - 9, FLOOR2_Y + 2, 1, wx + 9, FLOOR2_Y + 6, 2, PALETTE.trim, MAT_ASHLAR);
    frontStamp(wx - 7, FLOOR2_Y + 3, 2, wx + 7, FLOOR2_Y + 5, 2, PALETTE.crimson, MAT_SILK);
    buildTheaterArchedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 9,
      halfW: wx === 104 ? 9 : 7,
      straightH: 20,
      archR: wx === 104 ? 9 : 7,
      paneRecords,
      tint: 0xb6daec,
    });
  }

  const pedBaseY = PLATE + 2;
  const pedW = 54;
  const pedH = 34;
  for (let dy = 0; dy <= pedH; dy += 1) {
    const span = Math.max(0, Math.floor(pedW * (1 - dy / pedH)));
    const gy = pedBaseY + dy;
    g.box(MID_X - span, gy, D_WALL - 4, MID_X + span, gy, D_WALL, PALETTE.stoneXY, MAT_ASHLAR);
    g.box(MID_X - span - 2, gy, D_WALL - 1, MID_X - span, gy, D_WALL + 3, PALETTE.trim, MAT_ASHLAR);
    g.box(MID_X + span, gy, D_WALL - 1, MID_X + span + 2, gy, D_WALL + 3, PALETTE.trim, MAT_ASHLAR);
    if (span > 6 && dy > 2 && dy < pedH - 5) {
      g.box(MID_X - span + 4, gy, D_WALL + 1, MID_X + span - 4, gy, D_WALL + 1, PALETTE.crimson, MAT_SILK);
    }
  }
  g.box(MID_X - 7, pedBaseY + 4, D_WALL + 2, MID_X + 7, pedBaseY + 8, D_WALL + 3, PALETTE.gold, MAT_BRASS);
  g.box(MID_X - 11, pedBaseY + 21, D_WALL + 2, MID_X + 11, pedBaseY + 23, D_WALL + 3, PALETTE.gold, MAT_BRASS);
  for (let dy = 0; dy <= 14; dy += 1) {
    const curve = Math.round(Math.sin((dy / 14) * Math.PI) * 3);
    g.box(MID_X - 7 - curve, pedBaseY + 8 + dy, D_WALL + 2, MID_X - 6 - curve, pedBaseY + 8 + dy, D_WALL + 3, PALETTE.gold, MAT_BRASS);
    g.box(MID_X + 6 + curve, pedBaseY + 8 + dy, D_WALL + 2, MID_X + 7 + curve, pedBaseY + 8 + dy, D_WALL + 3, PALETTE.gold, MAT_BRASS);
  }
  for (const sx of [-4, -2, 0, 2, 4]) {
    g.box(MID_X + sx, pedBaseY + 9, D_WALL + 2, MID_X + sx, pedBaseY + 20, D_WALL + 2, PALETTE.trim, MAT_BRASS);
  }
  g.box(MID_X - 1, pedBaseY + pedH + 1, D_WALL, MID_X + 1, pedBaseY + pedH + 9, D_WALL + 2, PALETTE.gold, MAT_BRASS);
  g.box(MID_X - 4, pedBaseY + pedH + 4, D_WALL + 1, MID_X + 4, pedBaseY + pedH + 5, D_WALL + 1, PALETTE.gold, MAT_BRASS);

  // Front Troupe Performance Banners with horizontal crossbars & 3-pin brass collar brackets (6 banners)
  for (const [bx, by, tint] of [
    [28, PLATE - 14, 0x992632],
    [76, PLATE - 14, 0xd4a640],
    [132, PLATE - 14, 0xd4a640],
    [180, PLATE - 14, 0x992632],
    [40, FLOOR2_Y - 12, 0x26587a],
    [168, FLOOR2_Y - 12, 0x26587a],
  ]) {
    const bz = D_WALL + 5;
    g.box(bx - 5, by + 12, D_WALL, bx + 5, by + 13, bz, PALETTE.iron, MAT_IRON);
    for (const du of [-4, 0, 4]) {
      g.box(bx + du, by + 11, bz, bx + du, by + 13, bz + 1, PALETTE.gold, MAT_BRASS);
    }
    bannerRecords.push({
      x: bx + 0.5,
      y: by,
      z: bz + 0.3,
      w: r4(10 * VS),
      h: r4(24 * VS),
      rotY: 0,
      tint,
    });
  }

  // 6. Left & Right Facades: Double-Tier Classical Arcades (20 glassPanes)
  for (const wz of [45, 79, 113, 147, 181]) {
    leftStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim, MAT_ASHLAR);
    leftStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.crimson, MAT_SILK);
    rightStamp(wz - 8, FLOOR2_Y + 2, 1, wz + 8, FLOOR2_Y + 6, 2, PALETTE.trim, MAT_ASHLAR);
    rightStamp(wz - 6, FLOOR2_Y + 3, 2, wz + 6, FLOOR2_Y + 5, 2, PALETTE.crimson, MAT_SILK);

    buildTheaterArchedWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 10, halfW: 7, straightH: 20, archR: 7, paneRecords, tint: 0xb2d8ec });
    buildTheaterArchedWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 10, halfW: 7, straightH: 20, archR: 7, paneRecords, tint: 0xb2d8ec });
    buildTheaterArchedWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, paneRecords, tint: 0xb2d8ec });
    buildTheaterArchedWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, paneRecords, tint: 0xb2d8ec });
  }

  // Side wall warm theater sconce lamps & 4 side banners with 3-pin brass collar brackets (10 clothParts total)
  for (const lz of [62, 130]) {
    for (const [xFace, dir] of [[A, -1], [B, 1]]) {
      const lx = xFace + dir * 3;
      g.box(Math.min(xFace, lx), FLOOR2_Y - 12, lz - 1, Math.max(xFace, lx), FLOOR2_Y - 11, lz + 1, PALETTE.iron, MAT_IRON);
      g.box(lx - 1, FLOOR2_Y - 16, lz - 1, lx + 1, FLOOR2_Y - 13, lz + 1, PALETTE.lamp, MAT_LAMP);
      const bx = xFace + dir * 5;
      g.box(Math.min(xFace, bx), PLATE - 2, lz - 4, Math.max(xFace, bx), PLATE - 1, lz + 4, PALETTE.iron, MAT_IRON);
      for (const du of [-3, 0, 3]) {
        g.box(bx, PLATE - 3, lz + du, bx, PLATE - 1, lz + du, PALETTE.gold, MAT_BRASS);
      }
      bannerRecords.push({
        x: bx + dir * 0.3,
        y: PLATE - 14,
        z: lz + 0.5,
        w: r4(9 * VS),
        h: r4(22 * VS),
        rotY: Math.PI * 0.5,
        tint: 0x992632,
      });
    }
  }

  // 7. Rear Facade & Towering Acoustic Stage House + Double-Eaved Verdigris Copper Canopy
  for (let dx = -10; dx <= 10; dx += 1) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 2, MID_X + dx, FLOOR1_Y + archH, C + 5);
  }
  archRing(rearStamp, { center: MID_X, spring: FLOOR1_Y + 26, radius: 10, thickness: 3, depth: 2, stone: PALETTE.trim, joint: PALETTE.joint, key: PALETTE.gold });
  for (const wx of [52, 156]) {
    buildTheaterArchedWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR1_Y + 10, halfW: 7, straightH: 20, archR: 7, paneRecords, tint: 0xb2d8ec });
  }
  for (const wx of [52, 104, 156]) {
    rearStamp(wx - 8, FLOOR2_Y + 2, 1, wx + 8, FLOOR2_Y + 6, 2, PALETTE.trim, MAT_ASHLAR);
    rearStamp(wx - 6, FLOOR2_Y + 3, 2, wx + 6, FLOOR2_Y + 5, 2, PALETTE.copperDark, MAT_TILE);
    buildTheaterArchedWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR2_Y + 9, halfW: 7, straightH: 20, archR: 7, paneRecords, tint: 0xb2d8ec });
  }

  const stageTopY = 148;
  g.box(A + 2, PLATE + 2, C, B - 2, stageTopY, C + 4, PALETTE.stoneXY, MAT_ASHLAR);
  g.box(A + 2, PLATE + 2, 62, B - 2, stageTopY, 66, PALETTE.stoneXY, MAT_ASHLAR);
  g.box(A + 2, PLATE + 2, C + 5, A + 6, stageTopY, 61, PALETTE.stoneZY, MAT_ASHLAR);
  g.box(B - 6, PLATE + 2, C + 5, B - 2, stageTopY, 61, PALETTE.stoneZY, MAT_ASHLAR);
  g.clearBox(A + 7, PLATE + 2, C + 5, B - 7, stageTopY - 1, 61);

  for (const wx of [52, 104, 156]) {
    buildTheaterArchedWindow(g, { face: 'rear', plane: C, centerU: wx, y0: PLATE + 8, halfW: 6, straightH: 10, archR: 6, paneRecords, tint: 0xb8dcf0 });
  }

  for (let dy = 0; dy <= 10; dy += 1) {
    const inset = Math.round(dy * 0.7);
    const col = dy % 4 === 0 ? PALETTE.copperDark : PALETTE.copper;
    g.box(A - 6 + inset, PLATE + 2 + dy, C - 6 + inset, B + 6 - inset, PLATE + 2 + dy, 74 - inset, col, MAT_TILE);
    if (dy > 1) g.clearBox(A + 3, PLATE + 2 + dy, C + 1, B - 3, PLATE + 2 + dy, 65);
  }
  const crownH = 38;
  for (let dy = 0; dy <= crownH; dy += 1) {
    const t = dy / crownH;
    const rx = Math.max(12, Math.round(88 * (1 - t * 0.75)));
    const rz = Math.max(2, Math.round(28 * (1 - t * 0.92)));
    const gy = stageTopY + dy;
    const isCrest = dy >= crownH - 1;
    const col = isCrest ? PALETTE.gold : (dy % 5 === 0 ? PALETTE.copperDark : PALETTE.copper);
    g.box(MID_X - rx, gy, 45 - rz, MID_X + rx, gy, 45 + rz, col, isCrest ? MAT_BRASS : MAT_TILE);
    if (rx > 16 && rz > 4 && dy < crownH - 2) {
      g.clearBox(MID_X - rx + 3, gy, 45 - rz + 3, MID_X + rx - 3, gy, 45 + rz - 3);
    }
  }
  // Flanking static finials (central ridge position hosts rotating kinetic `bard_theater_lyre_chime_vane`)
  for (const fx of [MID_X - 24, MID_X + 24]) {
    g.box(fx - 1, stageTopY + crownH + 1, 45, fx + 1, stageTopY + crownH + 8, 45, PALETTE.gold, MAT_BRASS);
  }
  g.box(MID_X - 2, stageTopY + crownH + 1, 44, MID_X + 2, stageTopY + crownH + 2, 46, PALETTE.gold, MAT_BRASS);

  // 8. Semi-Open Perimeter Copper Gallery Canopy Roof
  const galW = 22;
  for (let dy = 0; dy <= 14; dy += 1) {
    const gy = PLATE + 2 + dy;
    const col = dy % 4 === 0 ? PALETTE.copperDark : PALETTE.copper;
    g.box(A - 4 + dy, gy, 68, A + galW, gy, D_WALL + 2, col, MAT_TILE);
    g.box(B - galW, gy, 68, B + 4 - dy, gy, D_WALL + 2, col, MAT_TILE);
    g.box(A + galW, gy, D_WALL - galW, B - galW, gy, D_WALL - 2 - Math.floor(dy * 0.5), col, MAT_TILE);
  }
  g.clearBox(A + galW + 2, PLATE + 2, 74, B - galW - 2, PLATE + 24, D_WALL - galW - 2);

  // 9. True 2-Story Walkable Semi-Open Interior: Stage, Tiered Horseshoe Seating & 2F Box Gallery
  g.box(A + 4, 0, C + 4, B - 4, STAGE_Y - 1, STAGE_Z_END, PALETTE.foundation, MAT_STONE);
  g.box(A + 4, STAGE_Y, C + 4, B - 4, STAGE_Y, STAGE_Z_END, PALETTE.woodOak, MAT_TIMBER);
  g.box(MID_X - 22, FLOOR1_Y + 1, STAGE_Z_END + 1, MID_X + 22, FLOOR1_Y + 4, STAGE_Z_END + 3, PALETTE.trim, MAT_ASHLAR);
  g.box(MID_X - 26, FLOOR1_Y + 1, STAGE_Z_END + 4, MID_X + 26, FLOOR1_Y + 2, STAGE_Z_END + 6, PALETTE.trim, MAT_ASHLAR);
  for (const fx of [56, 80, 104, 128, 152]) {
    g.box(fx - 1, STAGE_Y + 1, STAGE_Z_END - 1, fx + 1, STAGE_Y + 2, STAGE_Z_END, PALETTE.lamp, MAT_LAMP);
  }

  g.box(A + 4, STAGE_Y + 1, 56, B - 4, FLOOR2_Y - 1, 60, PALETTE.woodDark, MAT_TIMBER);
  for (let rx = A + 10; rx <= B - 10; rx += 8) {
    if (Math.abs(rx - MID_X) > 12) {
      g.box(rx, STAGE_Y + 2, 61, rx + 2, FLOOR2_Y - 2, 62, PALETTE.woodOak, MAT_TIMBER);
    }
  }
  for (let dx = -10; dx <= 10; dx += 1) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, STAGE_Y + 1, 54, MID_X + dx, STAGE_Y + archH, 63);
  }
  g.box(MID_X - 11, STAGE_Y + 1, 61, MID_X - 10, STAGE_Y + 24, 62, PALETTE.gold, MAT_BRASS);
  g.box(MID_X + 10, STAGE_Y + 1, 61, MID_X + 11, STAGE_Y + 24, 62, PALETTE.gold, MAT_BRASS);

  const bowlCx = MID_X;
  const bowlCz = 92;
  for (let gx = A + 6; gx <= B - 6; gx += 1) {
    for (let gz = STAGE_Z_END + 10; gz <= D_WALL - 24; gz += 1) {
      if (Math.abs(gx - MID_X) <= 7) continue;
      const dx = gx - bowlCx;
      const dz = gz - bowlCz;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist >= 28 && dist <= 72) {
        const tier = Math.floor((dist - 28) / 9);
        const seatY = FLOOR1_Y + 2 + tier * 4;
        g.box(gx, 0, gz, gx, seatY - 1, gz, PALETTE.foundation, MAT_STONE);
        const isBenchTop = ((Math.floor(dist) - 28) % 9) < 4;
        g.box(gx, seatY, gz, gx, seatY, gz, isBenchTop ? PALETTE.woodOak : PALETTE.trim, isBenchTop ? MAT_TIMBER : MAT_ASHLAR);
      }
    }
  }

  g.box(34, FLOOR1_Y + 1, D_WALL - 18, 56, FLOOR1_Y + 8, D_WALL - 12, PALETTE.woodOak, MAT_TIMBER);
  g.box(152, FLOOR1_Y + 1, D_WALL - 18, 174, FLOOR1_Y + 8, D_WALL - 12, PALETTE.woodOak, MAT_TIMBER);

  g.box(A + 3, FLOOR2_Y - 1, 60, A + galW, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak, MAT_TIMBER);
  g.box(B - galW, FLOOR2_Y - 1, 60, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak, MAT_TIMBER);
  g.box(A + 3, FLOOR2_Y - 1, D_WALL - galW, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.woodOak, MAT_TIMBER);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, 60, PALETTE.woodOak, MAT_TIMBER);

  g.box(A + galW - 1, FLOOR2_Y + 1, 70, A + galW, FLOOR2_Y + 9, D_WALL - galW, PALETTE.woodDark, MAT_TIMBER);
  g.box(A + galW - 1, FLOOR2_Y + 10, 70, A + galW, FLOOR2_Y + 10, D_WALL - galW, PALETTE.crimson, MAT_SILK);
  g.box(B - galW, FLOOR2_Y + 1, 70, B - galW + 1, FLOOR2_Y + 9, D_WALL - galW, PALETTE.woodDark, MAT_TIMBER);
  g.box(B - galW, FLOOR2_Y + 10, 70, B - galW + 1, FLOOR2_Y + 10, D_WALL - galW, PALETTE.crimson, MAT_SILK);
  g.box(A + galW, FLOOR2_Y + 1, D_WALL - galW, B - galW, FLOOR2_Y + 9, D_WALL - galW + 1, PALETTE.woodDark, MAT_TIMBER);
  g.box(A + galW, FLOOR2_Y + 10, D_WALL - galW, B - galW, FLOOR2_Y + 10, D_WALL - galW + 1, PALETTE.crimson, MAT_SILK);

  for (const cz of [76, 108, 140, 174]) {
    g.box(A + galW - 2, FLOOR1_Y + 1, cz - 1, A + galW, PLATE - 2, cz + 1, PALETTE.trim, MAT_ASHLAR);
    g.box(B - galW, FLOOR1_Y + 1, cz - 1, B - galW + 2, PLATE - 2, cz + 1, PALETTE.trim, MAT_ASHLAR);
  }
  for (const cx of [68, 104, 140]) {
    g.box(cx - 1, FLOOR1_Y + 1, D_WALL - galW, cx + 1, PLATE - 2, D_WALL - galW + 2, PALETTE.trim, MAT_ASHLAR);
  }

  for (let step = 0; step < 27; step += 1) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = D_WALL - 14 - step * 2;
    if (sz >= 132 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 14, sy, sz + 1, PALETTE.trim, MAT_ASHLAR);
      g.box(B - 14, FLOOR1_Y + 1, sz, B - 6, sy, sz + 1, PALETTE.trim, MAT_ASHLAR);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 1, 130, A + 15, FLOOR2_Y + 1, 158);
  g.clearBox(B - 15, FLOOR2_Y - 1, 130, B - 6, FLOOR2_Y + 1, 158);

  // Warm sconces along 2F horseshoe box promenade & backstage loft
  for (const cz of [88, 128, 168]) {
    g.box(A + 6, FLOOR2_Y + 26, cz - 1, A + 8, FLOOR2_Y + 29, cz + 1, PALETTE.lamp, MAT_LAMP);
    g.box(B - 8, FLOOR2_Y + 26, cz - 1, B - 6, FLOOR2_Y + 29, cz + 1, PALETTE.lamp, MAT_LAMP);
  }
  g.box(MID_X - 2, FLOOR2_Y + 28, 42, MID_X + 2, FLOOR2_Y + 31, 46, PALETTE.lamp, MAT_LAMP);

  // Measure occupied mesh center STRICTLY AFTER all carvings & additions
  const { cx: occX, cz: occZ } = measureOccupiedCenter(rawG);
  const toLocal = (gx, gy, gz) =>
    Object.freeze([
      r4((gx * SCALE - occX) * VS),
      r4((gy * SCALE - GRADE_S) * VS),
      r4((gz * SCALE + Z_SHIFT - occZ) * VS),
    ]);

  const glassPanes = isLod1
    ? Object.freeze([])
    : Object.freeze(
        paneRecords.map((p) =>
          Object.freeze({
            position: toLocal(p.x, p.y, p.z),
            size: Object.freeze([r4(p.w * SCALE), r4(p.h * SCALE)]),
            rotation: Object.freeze([0, r4(p.rotY || 0), 0]),
            tint: p.tint,
          })
        )
      );

  const clothParts = isLod1
    ? Object.freeze([])
    : Object.freeze(
        bannerRecords.map((b, idx) =>
          Object.freeze({
            position: toLocal(b.x, b.y, b.z),
            size: Object.freeze([r4(b.w * SCALE), r4(b.h * SCALE)]),
            rotation: Object.freeze([0, r4(b.rotY || 0), 0]),
            tint: b.tint,
            pin: 'top',
            amplitude: 0.06,
            phase: +(idx * 0.55).toFixed(3),
          })
        )
      );

  const curtainLPivot = toLocal(MID_X - 14, STAGE_Y + 1, 63);
  const curtainRPivot = toLocal(MID_X + 14, STAGE_Y + 1, 63);
  const chimePivot = toLocal(MID_X + 0.5, stageTopY + crownH + 2, 45.5);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: curtainLPivot }),
    Object.freeze({ ...kineticParts[1], pivot: curtainRPivot }),
    Object.freeze({ ...kineticParts[2], pivot: chimePivot }),
  ]);

  const shellSpec = Object.freeze({
    id: buildId,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE_S,
    plate: sc(PLATE),
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    bannerCount: bannerRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE_S,
    gradeMeters: +(GRADE_S * VS).toFixed(5),
    skirtStyle: 'amphitheater_outer_plinth_and_stage_dais',
    semiOpenAuditorium: true,
  });

  effectiveCtx.inspectGrid?.(rawG, 'root');
  const finishOpts = { ...effectiveCtx, lodLevel: lod };
  const handle = finish(buildId, rawG, finishOpts, {
    interiorMode: 'procedural',
    spec,
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    furnishingMeta,
    atomicSpec,
    frontageSpec,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    groundOffsetY: 0,
  });

  shiftHandleY(handle, MIN_Y);
  const submeshes = buildKineticSubmeshes(finishOpts, curtainLPivot, curtainRPivot, chimePivot);
  mountNamedKineticChildren(handle, submeshes);

  handle.entryId = buildId;
  handle.spec = spec;
  handle.moduleMeta = moduleMeta;
  handle.frontageSpec = frontageSpec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = runtimeKineticParts;
  handle.fluidContainers = fluidContainers;
  handle.groundOffsetY = 0;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }

  return handle;
}

const _ROOMKIT_FLOORS = Object.freeze([0, 1]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_tiered_bard_theater_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_tiered_bard_theater",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -7.0625, y: -1.125, z: -7.3438 }),
      max: Object.freeze({ x: 7.0625, y: -0.0625, z: 7.3438 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_tiered_bard_theater_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_tiered_bard_theater",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -7.0625, y: 13.125, z: -7.3438 }),
      max: Object.freeze({ x: 7.0625, y: 14.125, z: 7.3438 }),
    }),
  }),
]);

export const buildingMeta = Object.freeze({
  stories: 1,
  floors: Object.freeze([
    Object.freeze({ floorId: 0, topY: 0.0625 }),
  ]),
  colliders,
});

export const architecture = Object.freeze({
  entrances: Object.freeze([
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([-0.03125, 0.0625, 7.3125]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: "decor_lod0_0", kind: "decorative", at: Object.freeze([5.21875, 4.25, -3.3125]) }),
    Object.freeze({ id: "decor_lod0_1", kind: "decorative", at: Object.freeze([5.71875, 8.4375, -4.125]) }),
    Object.freeze({ id: "decor_lod0_2", kind: "decorative", at: Object.freeze([-0.78125, 1.4375, 4.125]) }),
    Object.freeze({ id: "decor_lod0_3", kind: "decorative", at: Object.freeze([0.78125, 1.4375, 4.125]) }),
    Object.freeze({ id: "decor_lod0_4", kind: "decorative", at: Object.freeze([-5.34375, 4.25, 2.0625]) }),
    Object.freeze({ id: "decor_lod0_5", kind: "decorative", at: Object.freeze([5.28125, 4.25, 2.0625]) }),
    Object.freeze({ id: "decor_lod0_6", kind: "decorative", at: Object.freeze([5.28125, 4.25, 2.875]) }),
    Object.freeze({ id: "decor_lod1_7", kind: "decorative", at: Object.freeze([5.25, 4.25, 1.9375]) }),
    Object.freeze({ id: "decor_lod1_8", kind: "decorative", at: Object.freeze([5.375, 1.5, 0.1875]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-6.78125, 0.25, 7.125]),
            Object.freeze([6.71875, 0.25, 7.125]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-6.78125, 0.25, -6.875]),
            Object.freeze([6.71875, 0.25, -6.875]),
          ]),
        }),
      ]),
    }),
  ]),
});

export const roomKit = {
  "slots": [
    {
      "id": "plan",
      "kind": "plan",
      "at": [
        0,
        0,
        0
      ],
      "yaw": 0,
      "sizeM": [
        14.125,
        15.25,
        14.6876
      ],
      "options": [
        "plan_primary"
      ]
    },
    {
      "id": "finish_trim",
      "kind": "wall",
      "at": [
        -0.0313,
        0.0625,
        0
      ],
      "yaw": 0,
      "sizeM": [
        0.8,
        1.4,
        0.25
      ],
      "options": [
        "trim_standard",
        "trim_weathered"
      ]
    }
  ],
  "variants": [
    {
      "id": "plan_primary",
      "kind": "plan",
      "use": "landmark",
      "rooms": [
        {
          "roomId": "theater_auditorium_foyer",
          "floorId": 0,
          "kind": "hall",
          "x": -0.0313,
          "z": 0,
          "hx": 1.5,
          "hz": 1.5,
          "floorY": 0.0625,
          "ceiling": 3
        }
      ],
      "connectors": [],
      "targets": [
        {
          "id": "target_tiered_bard_theater_0",
          "kind": "room",
          "at": [
            -0.03125,
            0.0625,
            0
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "theater_auditorium_foyer"
        }
      ]
    },
    {
      "id": "trim_standard",
      "kind": "wall",
      "material": "stone"
    },
    {
      "id": "trim_weathered",
      "kind": "wall",
      "material": "ashlar"
    }
  ]
};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildDryRaw(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Object.freeze(buildingMeta.floors.map((f) => f.topY));
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, stories: buildingMeta.stories, floors, roomKitStatus: 'enterable' });
    handle.buildingMeta = buildingMeta;
    handle.architecture = architecture;
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  spec,
  moduleMeta,
  frontageSpec,
  facadePlan,
  interiorMeta,
  colliders,
  buildingMeta,
  architecture,
  roomKit,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  fluidContainers,
  build,
  buildVisual,
});
