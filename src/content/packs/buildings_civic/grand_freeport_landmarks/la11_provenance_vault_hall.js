/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la11_provenance_vault_hall.js
 * Unified Single Gold Version (Batch L2-Arch #16) — Greyharbor Freeport Landmark:
 * `c9_fpt_provenance_vault_hall` (Vaulted Hall of Provenance Rotunda / 传世铭刻展馆)
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `tile`, `silk`, `foliage`, `iron`,
 *   `forged_metal`, `brass`, `emissive_lamp`).
 * - Orthogonal coursed limestone ashlar (`xy`/`zy`/`xz`), undulating coastal tide-moss
 *   plinth patina (`foliage`), verdigris-copper ribbed dome (`tile` + `brass` ribs),
 *   inscribed slate steles (`stone`), crimson velvet dais (`silk`), and warm backlit
 *   recessed arched windows (`d = -5`).
 * - Zero occluded `glassPanes` (`0/45`): rectangular window panes strictly below `ySpring`
 *   in open air (`d = -2.8`) behind exterior bronze mullions (`d = -1`), and cupola skylight
 *   panes cleanly framed inside the lantern openings.
 * - Zero floating `clothParts` (`0/6`, all 6 kept by `clothPlacementSanitizer`, iron rods
 *   stamped first + contrasting brass collars stamped last at `t = -0.4, 0, +0.4`).
 * - Three separable compact `VoxelCraftGrid` kinetic submeshes (`vault_brass_door_left`,
 *   `vault_brass_door_right` folded open along portal jambs at rest for 100% unobstructed
 *   entry clearance, and `vault_pediment_clock_hand` on the front pediment medallion).
 * - Full unified `interactionSockets` (7), `atomicSpec.ports` (7), reconciled
 *   `storageProfile` (`slots: 24`), zero static water voxels, and pure-data 10-field
 *   `frontageSpec` across all 5 descriptor & handle sites.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const id = 'c9_fpt_provenance_vault_hall';
export const entryId = id;

const VS = 1 / 16; // 0.0625m human-scale architectural grain
const GRADE = 16; // 16 * 0.0625m = 1.0m grounded stone plinth -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

// Canonical semantic material keys (zero matte_voxel)
const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_FOLIAGE = 'foliage';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const DOOR_LEFT_NODE = 'vault_brass_door_left';
const DOOR_RIGHT_NODE = 'vault_brass_door_right';
const PEDIMENT_CLOCK_NODE = 'vault_pediment_clock_hand';

const PLAN_A = 24;
const PLAN_B = 192;
const PLAN_C = 28;
const PLAN_D = 172;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 108
const Z_MID = Math.floor((PLAN_C + PLAN_D) / 2); // 100

const TREADS_FLIGHT = 9;
const TREADS_TOTAL = TREADS_FLIGHT * 2; // 18 treads total
const STAIR_RISE = 3;
const STAIR_RUN = 4;
const STAIR_WIDTH = 16;
const FLOOR2_Y = GRADE + TREADS_TOTAL * STAIR_RISE - 1; // 69
const PLATE = 118;

const r4 = (n) => Math.round(n * 10000) / 10000;
const UPPER_METERS = r4((TREADS_TOTAL * STAIR_RISE) * VS); // 3.375m
const STORY2_METERS = r4((PLATE - FLOOR2_Y) * VS); // 3.0625m

const DOOR_HALF = 18; // 36 voxels = 2.25m clear double-portal width
const DOOR_H = 46; // 46 voxels = 2.875m clear double-portal height

export const facadePlan = Object.freeze({
  a: PLAN_A,
  b: PLAN_B,
  c: PLAN_C,
  d: PLAN_D,
  grade: GRADE,
  plate: PLATE,
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.1875,
  depthM: 11.75,
  storeyHeightsM: Object.freeze([UPPER_METERS, STORY2_METERS]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.875,
  joinEdges: Object.freeze([
    Object.freeze({ side: 'front', kind: 'pedimented_lion_portico', planeCoordM: 5.875, normal: Object.freeze([0, 0, 1]), spanM: 11.1875, flushFace: false, cornerType: 'rusticated_corner_pier' }),
    Object.freeze({ side: 'rear', kind: 'provenance_stele_apse', planeCoordM: -5.875, normal: Object.freeze([0, 0, -1]), spanM: 11.1875, flushFace: false, cornerType: 'projecting_sanctuary_apse' }),
    Object.freeze({ side: 'left', kind: 'pilastered_stele_elevation', planeCoordM: -5.5938, normal: Object.freeze([-1, 0, 0]), spanM: 11.75, flushFace: false, cornerType: 'five_bay_stele_flank' }),
    Object.freeze({ side: 'right', kind: 'pilastered_stele_elevation', planeCoordM: 5.5938, normal: Object.freeze([1, 0, 0]), spanM: 11.75, flushFace: false, cornerType: 'five_bay_stele_flank' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ socketId: 'sock_main_threshold_door', portId: 'main_threshold_door', role: 'grand_portico_sanctuary_portal', at: Object.freeze([0, 0, 5.725]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4((DOOR_HALF * 2) * VS), clearHeightM: r4(DOOR_H * VS), thresholdY: 0 }),
    Object.freeze({ socketId: 'sock_vault_brass_doors', portId: 'vault_brass_doors_control', role: 'sanctuary_brass_doors', at: Object.freeze([0, 0, 4.125]), normal: Object.freeze([0, 0, 1]), clearWidthM: r4((DOOR_HALF * 2) * VS), clearHeightM: r4(DOOR_H * VS), thresholdY: 0 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({ id: 'plinth_provenance_vault_hall', minX: -5.5938, maxX: 5.5938, minZ: -5.875, maxZ: 5.875, baseY: ORIGIN_Y, topY: 0, profile: 'coastal_ashlar_rotunda_plinth' }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'coastal_ashlar_plinth', coordMode: 'wall_triplanar', facadeKitId: 'facade_weathered_harbor_plinth', semanticMaterial: 'stone', yRangeM: Object.freeze([ORIGIN_Y, 0.6875]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
    Object.freeze({ zone: 'neoclassical_rotunda_ashlar', coordMode: 'wall_uv', facadeKitId: 'facade_dressed_limestone_ashlar', semanticMaterial: 'ashlar', yRangeM: Object.freeze([0.6875, r4((PLATE - GRADE) * VS)]), faces: Object.freeze(['front', 'rear', 'left', 'right']), forbidBaseLayerOverwrite: true }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_pediment_provenance_clock', kind: 'clock_dial', at: Object.freeze([0, 7.25, 5.4375]), normal: Object.freeze([0, 0, 1]), clearanceM: 7.25 }),
    Object.freeze({ id: 'fix_lion_guardian_west', kind: 'statue_plinth', at: Object.freeze([-2.375, 1.0625, 5.125]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.0625 }),
    Object.freeze({ id: 'fix_lion_guardian_east', kind: 'statue_plinth', at: Object.freeze([2.375, 1.0625, 5.125]), normal: Object.freeze([0, 0, 1]), clearanceM: 1.0625 }),
    Object.freeze({ id: 'fix_rotunda_skylight_cupola', kind: 'cupola_beacon', at: Object.freeze([0, 11.25, -0.5]), normal: Object.freeze([0, 1, 0]), clearanceM: 11.25 }),
  ]),
});

export const spec = Object.freeze({
  voxelSizeMeters: VS,
  id: entryId,
  name: '传世铭刻展馆',
  nameEn: 'Vaulted Hall of Provenance Rotunda',
  category: 'building',
  districtId: 'freeport_hall_of_provenance',
  paletteKey: 'promenade_sandstone_gilt',
  silhouetteType: 'octagonal_rotunda',
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS_TOTAL,
  origin: Object.freeze([10, 12]),
  span: Object.freeze([196, 212, 186]),
  minY: ORIGIN_Y,
  doorW: (DOOR_HALF * 2) * VS,
  doorH: DOOR_H * VS,
  frontageSpec,
});

export const moduleMeta = Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  category: spec.category,
  voxelSizeMeters: VS,
  frontageSpec,
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  floors: Object.freeze([0, UPPER_METERS]),
  rooms: Object.freeze([
    'vaulted_rotunda_exhibition_hall_1f',
    'inscribed_stele_west_east_corridors_1f',
    'cantilevered_overlook_gallery_2f',
    'archival_provenance_vault_2f',
  ]),
  storyHeightsMeters: Object.freeze([UPPER_METERS, STORY2_METERS]),
  doorClearanceMeters: Object.freeze({
    width: (DOOR_HALF * 2) * VS,
    height: DOOR_H * VS,
  }),
  doorBaseY: 0,
  plan: facadePlan,
  footprintMeters: Object.freeze([
    +((PLAN_B - PLAN_A - 8) * VS).toFixed(4),
    +((PLAN_D - PLAN_C - 8) * VS).toFixed(4),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

// Balanced orthogonal coursed ashlar painter (keeps LOD0 rich yet comfortably <= 335k)
function makeBroadOrthogonalAshlar(hex, plane = 'xy', courseH = 9, blockW = 22) {
  const t0 = shiftHex(hex, -10);
  const t1 = shiftHex(hex, -3);
  const t2 = hex;
  const t3 = shiftHex(hex, 8);
  const mortar = shiftHex(hex, -19);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uCoord = plane === 'zy' ? z : x;
    const blk = Math.floor((uCoord + (cy & 1) * (blockW >> 1)) / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function createPalette(lodLevel = 0) {
  const coarse = lodLevel >= 1;
  return {
    plinthBase: coarse ? 0x5c554b : paint('ashlar', 0x5c554b),
    plinthMid: coarse ? 0x70685c : paint('ashlar', 0x70685c),
    plinthTrim: 0x8a8072,
    tideMossA: coarse ? 0x456338 : paint('thatch', 0x456338),
    tideMossB: 0x587a46,

    limestoneXY: coarse ? 0xe3d6be : makeBroadOrthogonalAshlar(0xe3d6be, 'xy', 9, 22),
    limestoneZY: coarse ? 0xe3d6be : makeBroadOrthogonalAshlar(0xe3d6be, 'zy', 9, 22),
    limestoneWall: coarse ? 0xe3d6be : paint('ashlar', 0xe3d6be),
    limestoneShade: coarse ? 0xcbbba0 : paint('ashlar', 0xcbbba0),
    limestoneDeep: 0xa39478,
    pilasterStone: 0xede2cd,
    corniceTrim: 0xf5ecdc,
    quoinDark: 0x7d7160,
    quoinLight: 0x998b77,

    steleSlate: coarse ? 0x3b4048 : paint('ashlar', 0x3b4048),
    steleEdge: 0x525863,
    marbleLight: 0xeae2d2,
    marbleVeined: 0xcfc3ae,
    velvetCrimson: 0x7d2429,
    velvetTrim: 0x9e3238,
    walnutDark: 0x4d3320,
    walnutPlank: coarse ? 0x785337 : paint('timber', 0x785337),
    walnutLight: 0x966b49,

    copperDome: 0x4b8779,
    copperDark: 0x38695d,
    copperLight: coarse ? 0x62a191 : paint('tile', 0x62a191),

    ironDark: 0x2c3238,
    bronzeDark: 0x5c4327,
    bronzeMid: 0x8c6738,
    giltGold: 0xd4ad52,
    giltBright: 0xe6c36a,
    lampWarm: 0xffe4a8,
    lampCore: 0xfff3cf,
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1), ub = Math.max(u0, u1);
      const va = Math.min(v0, v1), vb = Math.max(v0, v1);
      const da = Math.min(d0, d1), db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function buildFlutedColumn(g, cx, cz, yBot, yTop, radius, P, lodLevel) {
  g.box(cx - radius - 2, yBot, cz - radius - 2, cx + radius + 2, yBot + 2, cz + radius + 2, P.quoinLight, MAT_ASHLAR);
  g.box(cx - radius - 1, yBot + 3, cz - radius - 1, cx + radius + 1, yBot + 5, cz + radius + 1, P.corniceTrim, MAT_ASHLAR);

  const shaftBot = yBot + 6;
  const shaftTop = yTop - 7;
  if (lodLevel >= 1) {
    g.box(cx - radius, shaftBot, cz - radius, cx + radius, shaftTop, cz + radius, P.pilasterStone, MAT_ASHLAR);
  } else {
    for (let dx = -radius; dx <= radius; dx += 1) {
      for (let dz = -radius; dz <= radius; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > radius + 1) continue;
        const isFlute = (Math.abs(dx) === radius && dz === 0) || (Math.abs(dz) === radius && dx === 0);
        g.box(cx + dx, shaftBot, cz + dz, cx + dx, shaftTop, cz + dz, isFlute ? P.limestoneDeep : P.pilasterStone, MAT_ASHLAR);
      }
    }
  }

  g.box(cx - radius, shaftTop + 1, cz - radius, cx + radius, shaftTop + 2, cz + radius, P.giltGold, MAT_BRASS);
  g.box(cx - radius - 1, shaftTop + 3, cz - radius - 1, cx + radius + 1, shaftTop + 4, cz + radius + 1, P.corniceTrim, MAT_ASHLAR);
  g.box(cx - radius - 2, shaftTop + 5, cz - radius - 2, cx + radius + 2, yTop, cz + radius + 2, P.corniceTrim, MAT_ASHLAR);
  for (const sx of [-radius - 2, radius + 2]) {
    for (const sz of [-radius - 2, radius + 2]) {
      g.box(cx + sx, shaftTop + 3, cz + sz, cx + sx, shaftTop + 5, cz + sz, P.giltGold, MAT_BRASS);
    }
  }
}

function buildBronzeLionPlinth(g, cx, cz, yBase, P) {
  g.box(cx - 6, yBase, cz - 8, cx + 6, yBase + 3, cz + 8, P.plinthTrim, MAT_STONE);
  g.box(cx - 5, yBase + 4, cz - 7, cx + 5, yBase + 13, cz + 7, P.pilasterStone, MAT_ASHLAR);
  g.box(cx - 6, yBase + 14, cz - 8, cx + 6, yBase + 16, cz + 8, P.corniceTrim, MAT_ASHLAR);
  g.box(cx - 3, yBase + 6, cz + 7, cx + 3, yBase + 11, cz + 8, P.giltGold, MAT_BRASS);

  const ly = yBase + 17;
  g.box(cx - 4, ly, cz - 5, cx + 4, ly + 2, cz + 6, P.bronzeDark, MAT_FORGED);
  g.box(cx - 3, ly + 3, cz - 5, cx + 3, ly + 8, cz + 2, P.bronzeMid, MAT_BRASS);
  g.box(cx - 4, ly + 5, cz + 1, cx + 4, ly + 13, cz + 5, P.giltGold, MAT_BRASS);
  g.box(cx - 3, ly + 11, cz + 3, cx + 3, ly + 15, cz + 6, P.bronzeMid, MAT_BRASS);
  g.box(cx - 2, ly + 11, cz + 6, cx + 2, ly + 13, cz + 7, P.giltBright, MAT_BRASS);
  g.box(cx - 3, ly + 15, cz + 3, cx - 2, ly + 16, cz + 4, P.giltGold, MAT_BRASS);
  g.box(cx + 2, ly + 15, cz + 3, cx + 3, ly + 16, cz + 4, P.giltGold, MAT_BRASS);
  g.box(cx - 1, ly + 6, cz - 6, cx + 1, ly + 10, cz - 5, P.giltGold, MAT_BRASS);
}

// Arched gallery window: rectangular glassPane strictly BELOW ySpring, open air at d = -3.0 behind d = -1 mullions
function buildArchedGalleryWindow(g, face, wallPos, centerU, yBot, halfW, height, P, panes, tint, heroArch = false, clearDepth = 5) {
  const stamp = typedWallFrame(g, face, wallPos, MAT_ASHLAR);
  const side = face === 'left' || face === 'right';
  const dir = face === 'left' || face === 'rear' ? -1 : 1;
  const ySpring = yBot + height - halfW;
  const yTop = yBot + height;

  if (!side) {
    const z0 = dir > 0 ? wallPos - clearDepth : wallPos;
    const z1 = dir > 0 ? wallPos : wallPos + clearDepth;
    if (heroArch) {
      g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, ySpring, z1);
      for (let dx = -halfW + 1; dx <= halfW - 1; dx += 1) {
        const archH = Math.floor(Math.sqrt(Math.max(0, (halfW - 1) * (halfW - 1) - dx * dx)));
        g.clearBox(centerU + dx, ySpring, z0, centerU + dx, ySpring + archH, z1);
      }
    } else {
      g.clearBox(centerU - halfW + 1, yBot + 1, z0, centerU + halfW - 1, yTop - 2, z1);
    }
  } else {
    const x0 = dir > 0 ? wallPos - clearDepth : wallPos;
    const x1 = dir > 0 ? wallPos : wallPos + clearDepth;
    if (heroArch) {
      g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, ySpring, centerU + halfW - 1);
      for (let dz = -halfW + 1; dz <= halfW - 1; dz += 1) {
        const archH = Math.floor(Math.sqrt(Math.max(0, (halfW - 1) * (halfW - 1) - dz * dz)));
        g.clearBox(x0, ySpring, centerU + dz, x1, ySpring + archH, centerU + dz);
      }
    } else {
      g.clearBox(x0, yBot + 1, centerU - halfW + 1, x1, yTop - 2, centerU + halfW - 1);
    }
  }

  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.corniceTrim, MAT_ASHLAR);
  stamp(centerU - halfW - 1, yBot - 4, 0, centerU - halfW + 1, yBot - 2, 2, P.quoinLight, MAT_ASHLAR);
  stamp(centerU + halfW - 1, yBot - 4, 0, centerU + halfW + 1, yBot - 2, 2, P.quoinLight, MAT_ASHLAR);

  stamp(centerU - halfW - 1, yBot, 0, centerU - halfW, ySpring, 2, P.pilasterStone, MAT_ASHLAR);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 1, ySpring, 2, P.pilasterStone, MAT_ASHLAR);

  if (heroArch) {
    archRing(stamp, {
      center: centerU,
      spring: ySpring,
      radius: halfW,
      thickness: 2,
      depth: 3,
      stone: P.corniceTrim,
      joint: P.limestoneDeep,
      key: P.giltGold,
    });
  } else {
    stamp(centerU - halfW - 1, ySpring, 0, centerU + halfW + 1, ySpring + 2, 2, P.corniceTrim, MAT_ASHLAR);
    stamp(centerU - halfW + 1, ySpring + 3, 0, centerU + halfW - 1, ySpring + 5, 2, P.corniceTrim, MAT_ASHLAR);
    stamp(centerU - halfW + 3, ySpring + 6, 0, centerU + halfW - 3, yTop + 1, 2, P.corniceTrim, MAT_ASHLAR);
    stamp(centerU - 1, yTop, 0, centerU + 1, yTop + 3, 3, P.giltGold, MAT_BRASS);
  }

  // Exterior bronze tracery mullions strictly at d = -1
  stamp(centerU, yBot + 1, -1, centerU, yTop - 2, -1, P.bronzeDark, MAT_FORGED);
  stamp(centerU - halfW + 1, ySpring, -1, centerU + halfW - 1, ySpring, -1, P.bronzeMid, MAT_BRASS);
  const yMid = Math.floor((yBot + ySpring) * 0.5);
  stamp(centerU - halfW + 1, yMid, -1, centerU + halfW - 1, yMid, -1, P.bronzeDark, MAT_FORGED);

  // Subtle warm backlit interior header glow at d = -5 (above open rectangular pane)
  stamp(centerU - 2, ySpring + 1, -5, centerU + 2, ySpring + 2, -5, P.lampWarm, MAT_LAMP);

  // Rectangular glassPane sized strictly inside [yBot + 2 .. ySpring - 1] in open air at d = -3.0
  const paneY0 = yBot + 2;
  const paneY1 = ySpring - 1;
  const paneCy = (paneY0 + paneY1 + 1) * 0.5;
  const paneH = Math.max(4, paneY1 - paneY0);
  const paneW = Math.max(4, (halfW - 1) * 2 - 2);
  if (!side) {
    panes.push({
      gx: centerU + 0.5,
      gy: paneCy,
      gz: wallPos - dir * 3.0 + 0.5,
      rot: [0, dir > 0 ? 0 : Math.PI, 0],
      size: [+(paneW * VS).toFixed(4), +(paneH * VS).toFixed(4)],
      tint,
    });
  } else {
    panes.push({
      gx: wallPos - dir * 3.0 + 0.5,
      gy: paneCy,
      gz: centerU + 0.5,
      rot: [0, dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0],
      size: [+(paneW * VS).toFixed(4), +(paneH * VS).toFixed(4)],
      tint,
    });
  }
}

function buildInscribedSteleNiche(g, face, wallPos, centerU, yBot, halfW, height, P) {
  const stamp = typedWallFrame(g, face, wallPos, MAT_ASHLAR);
  const yTop = yBot + height;

  stamp(centerU - halfW - 2, yBot - 2, 0, centerU + halfW + 2, yBot, 3, P.corniceTrim, MAT_ASHLAR);
  stamp(centerU - halfW - 2, yTop, 0, centerU + halfW + 2, yTop + 2, 3, P.corniceTrim, MAT_ASHLAR);
  stamp(centerU - halfW - 2, yBot, 0, centerU - halfW, yTop, 2, P.pilasterStone, MAT_ASHLAR);
  stamp(centerU + halfW, yBot, 0, centerU + halfW + 2, yTop, 2, P.pilasterStone, MAT_ASHLAR);

  stamp(centerU - halfW + 1, yBot + 1, -1, centerU + halfW - 1, yTop - 1, 0, P.steleSlate, MAT_STONE);
  stamp(centerU - halfW + 1, yBot + 1, 1, centerU + halfW - 1, yBot + 2, 1, P.bronzeMid, MAT_BRASS);
  stamp(centerU - halfW + 1, yTop - 2, 1, centerU + halfW - 1, yTop - 1, 1, P.bronzeMid, MAT_BRASS);
  for (let y = yBot + 6; y <= yTop - 6; y += 5) {
    stamp(centerU - halfW + 3, y, 1, centerU + halfW - 3, y, 1, P.giltGold, MAT_BRASS);
  }
  for (let k = 0; k <= 4; k += 1) {
    stamp(centerU - halfW - 1 + k * 2, yTop + 3 + k, 0, centerU + halfW + 1 - k * 2, yTop + 3 + k, 2, P.pilasterStone, MAT_ASHLAR);
  }
  stamp(centerU - 1, yTop + 4, 1, centerU + 1, yTop + 6, 2, P.giltBright, MAT_BRASS);
}

function buildWallSconce(g, x, y, z, dx, dz, P) {
  g.box(x, y, z, x + dx * 2, y + 1, z + dz * 2, P.bronzeDark, MAT_FORGED);
  g.box(x + dx * 2 - 1, y + 2, z + dz * 2 - 1, x + dx * 2 + 1, y + 6, z + dz * 2 + 1, P.lampWarm, MAT_LAMP);
  g.box(x + dx * 2 - 1, y + 7, z + dz * 2 - 1, x + dx * 2 + 1, y + 8, z + dz * 2 + 1, P.giltGold, MAT_BRASS);
}

function measureSubGridOccupied(g) {
  let minX = g.dimX, maxX = -1, minY = g.dimY, maxY = -1, minZ = g.dimZ, maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.get(x, y, z)) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ, cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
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

function buildKineticChild(name, subGrid, pivotGX, pivotGY, pivotGZ, worldPos, lodLevel) {
  const occ = measureSubGridOccupied(subGrid);
  const res = buildCraftAssetHandle(`${entryId}_${name}`, subGrid, { lodLevel, groundOffsetY: 0 });
  const rawBufs = res?.object3D?.buffers ?? [];
  const ox = (pivotGX - occ.cx) * VS;
  const oy = (pivotGY - occ.minY) * VS;
  const oz = (pivotGZ - occ.cz) * VS;
  const buffers = rawBufs.map((b) => {
    const pos = new Float32Array(b.positions.length);
    for (let i = 0; i < b.positions.length; i += 3) {
      pos[i] = b.positions[i] - ox;
      pos[i + 1] = b.positions[i + 1] - oy;
      pos[i + 2] = b.positions[i + 2] - oz;
    }
    return { ...b, name: b.materialKey, positions: pos };
  });
  return {
    name,
    type: 'Group',
    isGroup: true,
    isBone: true,
    position: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    pivot: { x: worldPos[0], y: worldPos[1], z: worldPos[2] },
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: _buildKineticMeshChildren(name, buffers),
  };
}

function buildVaultKineticSubmeshes(P, leftDoorPos, rightDoorPos, clockPos, lodLevel) {
  // 1 & 2. Coffered Walnut & Brass Sanctuary Vault Doors (folded open along jambs at rest -> 0 doorway blockage!)
  const buildDoorLeaf = (name, pos, isRight) => {
    const dg = new VoxelCraftGrid(4, 34, 14, { voxelSizeMeters: VS });
    dg.box(0, 0, 0, 3, 33, 13, P.walnutDark, MAT_TIMBER);
    // Raised brass coffer stiles & horizontal locking straps
    dg.box(0, 0, 0, 3, 2, 13, P.bronzeMid, MAT_BRASS);
    dg.box(0, 31, 0, 3, 33, 13, P.bronzeMid, MAT_BRASS);
    dg.box(0, 15, 0, 3, 17, 13, P.giltGold, MAT_BRASS);
    const faceX = isRight ? 0 : 3;
    dg.box(faceX, 16, 4, faceX, 20, 6, P.giltBright, MAT_BRASS);
    dg.box(faceX, 6, 3, faceX, 12, 10, P.bronzeDark, MAT_FORGED);
    dg.box(faceX, 21, 3, faceX, 28, 10, P.bronzeDark, MAT_FORGED);
    return buildKineticChild(name, dg, isRight ? 3 : 0, 0, 13, pos, lodLevel);
  };
  const leftDoor = buildDoorLeaf(DOOR_LEFT_NODE, leftDoorPos, false);
  const rightDoor = buildDoorLeaf(DOOR_RIGHT_NODE, rightDoorPos, true);

  // 3. Front Pediment Provenance Medallion Clock Hand (`clock` mode)
  const cg = new VoxelCraftGrid(6, 12, 3, { voxelSizeMeters: VS });
  cg.box(2, 4, 0, 3, 11, 1, P.giltBright, MAT_BRASS);
  cg.box(1, 3, 0, 4, 6, 2, P.bronzeDark, MAT_FORGED);
  cg.box(2, 4, 1, 3, 5, 2, P.giltBright, MAT_BRASS);
  const clockHand = buildKineticChild(PEDIMENT_CLOCK_NODE, cg, 3, 5, 1, clockPos, lodLevel);

  return [leftDoor, rightDoor, clockHand];
}

function _s2w6BaseBuild(buildId = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const P = createPalette(lodLevel);
  const g = grid(216, 216, 204, VS);

  const a = PLAN_A; // 24
  const b = PLAN_B; // 192
  const c = PLAN_C; // 28
  const d = PLAN_D; // 172
  const mid = PLAN_MID; // 108
  const zMid = Z_MID; // 100

  const panes = [];
  const clothRaw = [];

  // =========================================================================
  // 1. 100% SOLID GROUNDED COASTAL ASHLAR PLINTH (y = 0..15 -> minY = -1.0m)
  // =========================================================================
  g.box(a - 5, 0, c - 6, b + 5, 6, d + 5, P.plinthBase, MAT_STONE);
  g.box(a - 3, 7, c - 4, b + 3, GRADE - 2, d + 3, P.plinthMid, MAT_STONE);
  g.box(a - 4, GRADE - 1, c - 5, b + 4, GRADE, d + 4, P.plinthTrim, MAT_STONE);
  // Undulating coastal tide-moss weathering along lowest submerged apron (`foliage`)
  for (let x = a - 5; x <= b + 5; x += 2) {
    const hS = 1 + Math.max(0, Math.round(Math.sin(x * 0.16) * 2));
    const hN = 1 + Math.max(0, Math.round(Math.cos(x * 0.14) * 2));
    g.box(x, 0, d + 5, x + 1, hS, d + 5, x % 4 === 0 ? P.tideMossB : P.tideMossA, MAT_FOLIAGE);
    g.box(x, 0, c - 6, x + 1, hN, c - 6, x % 4 === 0 ? P.tideMossA : P.tideMossB, MAT_FOLIAGE);
  }
  for (let z = c - 6; z <= d + 5; z += 2) {
    const hW = 1 + Math.max(0, Math.round(Math.sin(z * 0.15) * 2));
    const hE = 1 + Math.max(0, Math.round(Math.cos(z * 0.17) * 2));
    g.box(a - 5, 0, z, a - 5, hW, z + 1, P.tideMossA, MAT_FOLIAGE);
    g.box(b + 5, 0, z, b + 5, hE, z + 1, P.tideMossB, MAT_FOLIAGE);
  }

  // Front grand portico podium (z = 172..196, solid down to y = 0)
  const portX0 = mid - 50; // 58
  const portX1 = mid + 50; // 158
  const portZ1 = 194;
  g.box(portX0 - 2, 0, d, portX1 + 2, GRADE - 1, portZ1 + 2, P.plinthBase, MAT_STONE);
  g.box(portX0, GRADE - 1, d, portX1, GRADE, portZ1, P.marbleLight, MAT_PLASTER);

  // Rear projecting provenance stele sanctuary apse plinth (z = 18..28)
  const apseX0 = mid - 36; // 72
  const apseX1 = mid + 36; // 144
  const apseZ0 = 18;
  g.box(apseX0 - 2, 0, apseZ0 - 2, apseX1 + 2, GRADE - 1, c, P.plinthBase, MAT_STONE);
  g.box(apseX0, GRADE - 1, apseZ0, apseX1, GRADE, c, P.plinthTrim, MAT_STONE);

  // =========================================================================
  // 2. 1F CHECKERED TRAVERTINE FLOOR & CENTRAL APPRAISAL DAIS
  // =========================================================================
  g.box(a + 3, GRADE - 1, c + 3, b - 3, GRADE, d - 3, (x, y, z) =>
    (lodLevel >= 1 ? P.marbleLight : (((Math.floor(x / 24) + Math.floor(z / 24)) & 1) === 0 ? P.marbleLight : P.marbleVeined)),
    MAT_PLASTER
  );
  for (let dx = -34; dx <= 34; dx += 1) {
    for (let dz = -34; dz <= 34; dz += 1) {
      const r2 = dx * dx + dz * dz;
      if (r2 >= 31 * 31 && r2 <= 34 * 34) {
        g.set(mid + dx, GRADE, zMid + dz, P.bronzeMid, MAT_BRASS);
      }
    }
  }
  for (let dx = -16; dx <= 16; dx += 1) {
    for (let dz = -16; dz <= 16; dz += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      if (adx + adz <= 23) {
        g.box(mid + dx, GRADE + 1, zMid + dz, mid + dx, GRADE + 2, zMid + dz, P.pilasterStone, MAT_ASHLAR);
        if (adx + adz <= 19) {
          g.set(mid + dx, GRADE + 3, zMid + dz, P.velvetCrimson, MAT_SILK);
        } else {
          g.set(mid + dx, GRADE + 3, zMid + dz, P.giltGold, MAT_BRASS);
        }
      }
    }
  }

  // =========================================================================
  // 3. MAIN NEOCLASSICAL EXTERIOR SHELL WALLS (orthogonal XY/ZY ashlar)
  // =========================================================================
  const wallT = 4;
  g.box(a, GRADE, d - wallT + 1, b, PLATE, d, P.limestoneXY, MAT_ASHLAR);
  g.box(a, GRADE, c, b, PLATE, c + wallT - 1, P.limestoneXY, MAT_ASHLAR);
  g.box(a, GRADE, c, a + wallT - 1, PLATE, d, P.limestoneZY, MAT_ASHLAR);
  g.box(b - wallT + 1, GRADE, c, b, PLATE, d, P.limestoneZY, MAT_ASHLAR);

  g.box(apseX0, GRADE, apseZ0, apseX1, PLATE, apseZ0 + 3, P.limestoneXY, MAT_ASHLAR);
  g.box(apseX0, GRADE, apseZ0, apseX0 + 3, PLATE, c + 3, P.limestoneZY, MAT_ASHLAR);
  g.box(apseX1 - 3, GRADE, apseZ0, apseX1, PLATE, c + 3, P.limestoneZY, MAT_ASHLAR);
  g.clearBox(apseX0 + 6, GRADE + 1, c - 2, apseX1 - 6, FLOOR2_Y - 6, c + 5);
  g.clearBox(apseX0 + 6, FLOOR2_Y + 1, c - 2, apseX1 - 6, PLATE - 10, c + 5);

  g.box(a - 1, GRADE, c - 1, b + 1, GRADE + 10, d + 1, P.limestoneShade, MAT_ASHLAR);
  g.box(a - 2, GRADE + 9, c - 2, b + 2, GRADE + 11, d + 2, P.corniceTrim, MAT_ASHLAR);
  g.clearBox(a + 3, GRADE + 1, c + 3, b - 3, GRADE + 11, d - 3);

  g.box(a - 2, FLOOR2_Y - 2, c - 2, b + 2, FLOOR2_Y + 2, d + 2, P.corniceTrim, MAT_ASHLAR);
  g.box(a - 3, FLOOR2_Y, c - 3, b + 3, FLOOR2_Y + 1, d + 3, P.giltGold, MAT_BRASS);
  g.clearBox(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y + 2, d - 3);

  g.box(a - 3, PLATE - 5, c - 3, b + 3, PLATE - 3, d + 3, P.pilasterStone, MAT_ASHLAR);
  g.box(a - 2, PLATE - 2, c - 2, b + 2, PLATE, d + 2, P.limestoneShade, MAT_ASHLAR);
  g.box(a - 5, PLATE + 1, c - 5, b + 5, PLATE + 4, d + 5, P.corniceTrim, MAT_ASHLAR);
  g.clearBox(a + 3, PLATE - 5, c + 3, b - 3, PLATE + 4, d - 3);

  if (lodLevel === 0) {
    for (let x = a - 2; x <= b + 2; x += 10) {
      g.box(x, PLATE - 1, d + 3, x + 2, PLATE, d + 4, P.corniceTrim, MAT_ASHLAR);
      g.box(x, PLATE - 1, c - 4, x + 2, PLATE, c - 3, P.corniceTrim, MAT_ASHLAR);
    }
    for (let z = c - 2; z <= d + 2; z += 10) {
      g.box(a - 4, PLATE - 1, z, a - 3, PLATE, z + 2, P.corniceTrim, MAT_ASHLAR);
      g.box(b + 3, PLATE - 1, z, b + 4, PLATE, z + 2, P.corniceTrim, MAT_ASHLAR);
    }
  }

  if (lodLevel === 0) {
    for (let x = a - 3; x <= b + 3; x += 10) {
      g.box(x, PLATE + 5, d + 1, x + 2, PLATE + 10, d + 3, P.pilasterStone, MAT_ASHLAR);
      g.box(x, PLATE + 5, c - 3, x + 2, PLATE + 10, c - 1, P.pilasterStone, MAT_ASHLAR);
    }
    for (let z = c - 3; z <= d + 3; z += 10) {
      g.box(a - 3, PLATE + 5, z, a - 1, PLATE + 10, z + 2, P.pilasterStone, MAT_ASHLAR);
      g.box(b + 1, PLATE + 5, z, b + 3, PLATE + 10, z + 2, P.pilasterStone, MAT_ASHLAR);
    }
  } else {
    g.box(a - 3, PLATE + 5, d + 1, b + 3, PLATE + 10, d + 3, P.pilasterStone, MAT_ASHLAR);
    g.box(a - 3, PLATE + 5, c - 3, b + 3, PLATE + 10, c - 1, P.pilasterStone, MAT_ASHLAR);
    g.box(a - 3, PLATE + 5, c - 3, a - 1, PLATE + 10, d + 3, P.pilasterStone, MAT_ASHLAR);
    g.box(b + 1, PLATE + 5, c - 3, b + 3, PLATE + 10, d + 3, P.pilasterStone, MAT_ASHLAR);
  }
  g.box(a - 4, PLATE + 11, d, b + 4, PLATE + 12, d + 4, P.corniceTrim, MAT_ASHLAR);
  g.box(a - 4, PLATE + 11, c - 4, b + 4, PLATE + 12, c, P.corniceTrim, MAT_ASHLAR);
  g.box(a - 4, PLATE + 11, c - 4, a, PLATE + 12, d + 4, P.corniceTrim, MAT_ASHLAR);
  g.box(b, PLATE + 11, c - 4, b + 4, PLATE + 12, d + 4, P.corniceTrim, MAT_ASHLAR);

  // =========================================================================
  // 4. CORNER STEPPED PIERS & FOUR-FACADE ENGAGED FLUTED PILASTERS
  // =========================================================================
  const fFront = typedWallFrame(g, 'front', d, MAT_ASHLAR);
  const fRear = typedWallFrame(g, 'rear', c, MAT_ASHLAR);
  const fLeft = typedWallFrame(g, 'left', a, MAT_ASHLAR);
  const fRight = typedWallFrame(g, 'right', b, MAT_ASHLAR);

  steppedPier(fFront, { center: a + 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fFront, { center: b - 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fRear, { center: a + 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fRear, { center: b - 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fLeft, { center: c + 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fLeft, { center: d - 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fRight, { center: c + 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });
  steppedPier(fRight, { center: d - 2, base: GRADE, spring: PLATE + 4, half: 3, stone: P.pilasterStone, trim: P.quoinDark });

  for (const [px, pz] of [[a, c], [b, c], [a, d], [b, d]]) {
    g.box(px - 2, PLATE + 13, pz - 2, px + 2, PLATE + 15, pz + 2, P.corniceTrim, MAT_ASHLAR);
    g.box(px - 1, PLATE + 16, pz - 1, px + 1, PLATE + 21, pz + 1, P.giltGold, MAT_BRASS);
  }

  for (const px of [52, 80, 136, 164]) {
    steppedPier(fFront, { center: px, base: GRADE, spring: PLATE, half: 2, stone: P.pilasterStone, trim: P.corniceTrim });
    g.box(px - 3, PLATE - 7, d + 2, px + 3, PLATE - 6, d + 4, P.giltGold, MAT_BRASS);
  }
  for (const px of [48, 72, 96, 120, 144, 168]) {
    const pz = px >= apseX0 && px <= apseX1 ? apseZ0 : c;
    const fR = typedWallFrame(g, 'rear', pz, MAT_ASHLAR);
    steppedPier(fR, { center: px, base: GRADE, spring: PLATE, half: 2, stone: P.pilasterStone, trim: P.corniceTrim });
    g.box(px - 3, PLATE - 7, pz - 4, px + 3, PLATE - 6, pz - 2, P.giltGold, MAT_BRASS);
  }

  const sidePilasterZs = [52, 76, 100, 124, 148];
  for (const pz of sidePilasterZs) {
    steppedPier(fLeft, { center: pz, base: GRADE, spring: PLATE, half: 2, stone: P.pilasterStone, trim: P.corniceTrim });
    g.box(a - 4, PLATE - 7, pz - 3, a - 2, PLATE - 6, pz + 3, P.giltGold, MAT_BRASS);
    steppedPier(fRight, { center: pz, base: GRADE, spring: PLATE, half: 2, stone: P.pilasterStone, trim: P.corniceTrim });
    g.box(b + 2, PLATE - 7, pz - 3, b + 4, PLATE - 6, pz + 3, P.giltGold, MAT_BRASS);
  }

  // =========================================================================
  // 5. FRONT FOUR-COLUMN PEDIMENTED PORTICO, BRONZE LIONS & GRAND PORTAL
  // =========================================================================
  const doorSpring = GRADE + DOOR_H - 12;
  g.clearBox(mid - DOOR_HALF, GRADE + 1, d - 6, mid + DOOR_HALF, doorSpring, d + 4);
  for (let dx = -DOOR_HALF; dx <= DOOR_HALF; dx += 1) {
    const hArc = Math.floor(Math.sqrt(Math.max(0, DOOR_HALF * DOOR_HALF - dx * dx)) * 0.66);
    g.clearBox(mid + dx, doorSpring, d - 6, mid + dx, doorSpring + hArc, d + 4);
  }
  g.box(mid - DOOR_HALF - 4, GRADE + 1, d - 2, mid - DOOR_HALF - 1, doorSpring + 2, d + 3, P.pilasterStone, MAT_ASHLAR);
  g.box(mid + DOOR_HALF + 1, GRADE + 1, d - 2, mid + DOOR_HALF + 4, doorSpring + 2, d + 3, P.pilasterStone, MAT_ASHLAR);
  archRing(fFront, {
    center: mid,
    spring: doorSpring,
    radius: DOOR_HALF,
    thickness: 3,
    depth: 3,
    stone: P.corniceTrim,
    joint: P.limestoneDeep,
    key: P.giltGold,
  });
  // (Kinetic brass-studded sanctuary doors mounted as separable submeshes along jambs!)

  for (let s = 0; s < 4; s += 1) {
    const sy = GRADE - 3 + s;
    const sz = portZ1 + 6 - s * 2;
    g.box(mid - 26, 0, sz, mid + 26, sy, sz + 1, P.plinthTrim, MAT_STONE);
  }

  buildBronzeLionPlinth(g, mid - 38, portZ1 - 8, GRADE + 1, P);
  buildBronzeLionPlinth(g, mid + 38, portZ1 - 8, GRADE + 1, P);

  const colZ = portZ1 - 4; // 190
  const colTop = PLATE - 6; // 112
  for (const colX of [mid - 42, mid - 18, mid + 18, mid + 42]) {
    buildFlutedColumn(g, colX, colZ, GRADE + 1, colTop, 4, P, lodLevel);
  }

  g.box(portX0, colTop + 1, d, portX1, PLATE + 2, portZ1, P.pilasterStone, MAT_ASHLAR);
  g.box(portX0 - 2, PLATE + 1, d, portX1 + 2, PLATE + 4, portZ1 + 2, P.corniceTrim, MAT_ASHLAR);
  g.box(mid - 34, PLATE - 3, portZ1, mid + 34, PLATE - 1, portZ1 + 1, P.giltGold, MAT_BRASS);

  const pedH = 24;
  for (let py = 0; py <= pedH; py += 1) {
    const halfSpan = Math.round(((pedH - Math.floor(py / 2) * 2) / pedH) * 52);
    if (halfSpan < 2) break;
    g.box(mid - halfSpan, PLATE + 5 + py, d, mid + halfSpan, PLATE + 5 + py, portZ1 - 2, P.limestoneShade, MAT_ASHLAR);
    g.box(mid - halfSpan - 2, PLATE + 5 + py, portZ1 - 2, mid - halfSpan + 3, PLATE + 6 + py, portZ1 + 2, P.corniceTrim, MAT_ASHLAR);
    g.box(mid + halfSpan - 3, PLATE + 5 + py, portZ1 - 2, mid + halfSpan + 2, PLATE + 6 + py, portZ1 + 2, P.corniceTrim, MAT_ASHLAR);
  }
  // Sculpted gilt provenance clock medallion inside tympanum (backs kinetic `vault_pediment_clock_hand`)
  const medY = PLATE + 14;
  for (let dx = -7; dx <= 7; dx += 1) {
    for (let dy = -7; dy <= 7; dy += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 49) {
        const isRing = r2 >= 32;
        g.box(
          mid + dx,
          medY + dy,
          portZ1 - 1,
          mid + dx,
          medY + dy,
          portZ1 + (isRing ? 1 : 0),
          isRing ? P.giltGold : P.steleSlate,
          isRing ? MAT_BRASS : MAT_STONE
        );
      }
    }
  }
  for (const sx of [-1, 1]) {
    g.box(mid + sx * 10, medY - 2, portZ1 - 1, mid + sx * 22, medY + 1, portZ1, P.giltGold, MAT_BRASS);
    g.box(mid + sx * 14, medY + 2, portZ1 - 1, mid + sx * 20, medY + 3, portZ1, P.giltGold, MAT_BRASS);
  }
  g.box(mid - 3, PLATE + 29, portZ1 - 3, mid + 3, PLATE + 32, portZ1 + 1, P.corniceTrim, MAT_ASHLAR);
  g.box(mid - 1, PLATE + 33, portZ1 - 2, mid + 1, PLATE + 39, portZ1, P.giltBright, MAT_BRASS);

  // Front flanking windows, sconces & heraldic banners (iron rod FIRST, brass collars LAST at t = -0.4, 0, +0.4)
  const banW = 9;
  const banH = 23;
  for (const fx of [38, 178]) {
    buildArchedGalleryWindow(g, 'front', d, fx, GRADE + 16, 7, 36, P, panes, 0xc8e4f0, true);
    buildArchedGalleryWindow(g, 'front', d, fx, FLOOR2_Y + 8, 7, 30, P, panes, 0xe8d59b);
    buildWallSconce(g, fx - 10, GRADE + 30, d + 1, 0, 1, P);
    // Iron crossbar FIRST
    g.box(fx - 5, FLOOR2_Y + 2, d + 1, fx + 5, FLOOR2_Y + 3, d + 4, P.ironDark, MAT_IRON);
    // Brass collars LAST at t = -0.4, 0, +0.4
    for (const t of [-0.4, 0, 0.4]) {
      const ux = Math.round(fx + t * banW);
      g.box(ux, FLOOR2_Y + 1, d + 3, ux, FLOOR2_Y + 4, d + 4, P.giltGold, MAT_BRASS);
    }
    clothRaw.push({
      gx: fx + 0.5,
      gy: FLOOR2_Y + 2.5 - banH * 0.5,
      gz: d + 4.0,
      rot: [0, 0, 0],
      size: [+(banW * VS).toFixed(4), +(banH * VS).toFixed(4)],
      tint: 0x8b252b,
    });
  }
  buildArchedGalleryWindow(g, 'front', d, mid, FLOOR2_Y + 8, 10, 30, P, panes, 0xeed99b, true);
  buildWallSconce(g, mid - 24, GRADE + 32, d + 1, 0, 1, P);
  buildWallSconce(g, mid + 24, GRADE + 32, d + 1, 0, 1, P);

  // =========================================================================
  // 6. EAST & WEST FACADES: ALTERNATING ARCHED WINDOWS & INSCRIBED STELES
  // =========================================================================
  const sideBayCenters = [40, 64, 88, 112, 136, 160];
  for (let bi = 0; bi < sideBayCenters.length; bi += 1) {
    const bz = sideBayCenters[bi];
    const isStele1F = bi === 1 || bi === 4;
    if (isStele1F) {
      buildInscribedSteleNiche(g, 'left', a, bz, GRADE + 14, 7, 38, P);
      buildInscribedSteleNiche(g, 'right', b, bz, GRADE + 14, 7, 38, P);
    } else {
      buildArchedGalleryWindow(g, 'left', a, bz, GRADE + 16, 7, 36, P, panes, 0xc9e3ed);
      buildArchedGalleryWindow(g, 'right', b, bz, GRADE + 16, 7, 36, P, panes, 0xc9e3ed);
    }
    buildArchedGalleryWindow(g, 'left', a, bz, FLOOR2_Y + 8, 7, 30, P, panes, 0xead79d);
    buildArchedGalleryWindow(g, 'right', b, bz, FLOOR2_Y + 8, 7, 30, P, panes, 0xead79d);
  }
  // Side facade museum banners (iron crossbar FIRST + brass collars LAST at t = -0.4, 0, +0.4)
  for (const bz of [64, 136]) {
    g.box(a - 4, FLOOR2_Y + 2, bz - 5, a - 1, FLOOR2_Y + 3, bz + 5, P.ironDark, MAT_IRON);
    g.box(b + 1, FLOOR2_Y + 2, bz - 5, b + 4, FLOOR2_Y + 3, bz + 5, P.ironDark, MAT_IRON);
    for (const t of [-0.4, 0, 0.4]) {
      const uz = Math.round(bz + t * banW);
      g.box(a - 4, FLOOR2_Y + 1, uz, a - 3, FLOOR2_Y + 4, uz, P.giltGold, MAT_BRASS);
      g.box(b + 3, FLOOR2_Y + 1, uz, b + 4, FLOOR2_Y + 4, uz, P.giltGold, MAT_BRASS);
    }
    clothRaw.push({
      gx: a - 3.5,
      gy: FLOOR2_Y + 2.5 - banH * 0.5,
      gz: bz + 0.5,
      rot: [0, -Math.PI * 0.5, 0],
      size: [+(banW * VS).toFixed(4), +(banH * VS).toFixed(4)],
      tint: 0x8b252b,
    });
    clothRaw.push({
      gx: b + 4.0,
      gy: FLOOR2_Y + 2.5 - banH * 0.5,
      gz: bz + 0.5,
      rot: [0, Math.PI * 0.5, 0],
      size: [+(banW * VS).toFixed(4), +(banH * VS).toFixed(4)],
      tint: 0x8b252b,
    });
  }
  for (const bz of [52, 100, 148]) {
    buildWallSconce(g, a - 1, GRADE + 32, bz, -1, 0, P);
    buildWallSconce(g, b + 1, GRADE + 32, bz, 1, 0, P);
  }

  // =========================================================================
  // 7. REAR FACADE: PROVENANCE STELE APSE, LANCET WINDOWS & REAR PEDIMENT
  // =========================================================================
  for (const rx of [36, 180]) {
    buildArchedGalleryWindow(g, 'rear', c, rx, GRADE + 16, 6, 36, P, panes, 0xc9e3ed);
    buildArchedGalleryWindow(g, 'rear', c, rx, FLOOR2_Y + 8, 6, 30, P, panes, 0xead79d);
  }
  for (const rx of [60, 156]) {
    buildInscribedSteleNiche(g, 'rear', c, rx, GRADE + 14, 6, 38, P);
    buildArchedGalleryWindow(g, 'rear', c, rx, FLOOR2_Y + 8, 6, 30, P, panes, 0xead79d);
  }
  for (const ax of [84, mid, 132]) {
    buildArchedGalleryWindow(g, 'rear', apseZ0, ax, GRADE + 18, 7, 36, P, panes, 0xf0d68a, true);
    buildArchedGalleryWindow(g, 'rear', apseZ0, ax, FLOOR2_Y + 8, 7, 32, P, panes, 0xc7e3ef);
  }
  g.box(apseX0 - 3, PLATE + 1, apseZ0 - 4, apseX1 + 3, PLATE + 4, c, P.corniceTrim, MAT_ASHLAR);
  const rearPedH = 18;
  for (let py = 0; py <= rearPedH; py += 1) {
    const halfSpan = Math.round(((rearPedH - Math.floor(py / 2) * 2) / rearPedH) * 38);
    if (halfSpan < 2) break;
    g.box(mid - halfSpan, PLATE + 5 + py, apseZ0, mid + halfSpan, PLATE + 5 + py, c, P.limestoneShade, MAT_ASHLAR);
    g.box(mid - halfSpan - 2, PLATE + 5 + py, apseZ0 - 3, mid - halfSpan + 2, PLATE + 6 + py, apseZ0 + 1, P.corniceTrim, MAT_ASHLAR);
    g.box(mid + halfSpan - 2, PLATE + 5 + py, apseZ0 - 3, mid + halfSpan + 2, PLATE + 6 + py, apseZ0 + 1, P.corniceTrim, MAT_ASHLAR);
  }
  g.box(mid - 3, PLATE + 10, apseZ0 - 2, mid + 3, PLATE + 16, apseZ0, P.giltGold, MAT_BRASS);

  // =========================================================================
  // 8. 2F CANTILEVERED OVERLOOK RING GALLERY, ARCHIVAL VAULT & TWO-FLIGHT STAIRS
  // =========================================================================
  g.box(a + 3, FLOOR2_Y - 2, c + 3, b - 3, FLOOR2_Y, d - 3, P.walnutPlank, MAT_TIMBER);
  const wellX0 = mid - 30; // 78
  const wellX1 = mid + 30; // 138
  const wellZ0 = zMid - 28; // 72
  const wellZ1 = zMid + 28; // 128
  g.clearBox(wellX0, FLOOR2_Y - 3, wellZ0, wellX1, FLOOR2_Y + 1, wellZ1);

  for (const [cx, cz] of [
    [wellX0 - 2, wellZ0 - 2],
    [wellX1 + 2, wellZ0 - 2],
    [wellX0 - 2, wellZ1 + 2],
    [wellX1 + 2, wellZ1 + 2],
  ]) {
    buildFlutedColumn(g, cx, cz, GRADE + 1, FLOOR2_Y - 3, 3, P, 1);
  }

  if (lodLevel === 0) {
    for (let x = wellX0 - 2; x <= wellX1 + 2; x += 8) {
      g.box(x, FLOOR2_Y + 1, wellZ0 - 2, x + 1, FLOOR2_Y + 12, wellZ0 - 1, P.pilasterStone, MAT_ASHLAR);
      g.box(x, FLOOR2_Y + 1, wellZ1 + 1, x + 1, FLOOR2_Y + 12, wellZ1 + 2, P.pilasterStone, MAT_ASHLAR);
    }
    for (let z = wellZ0 - 2; z <= wellZ1 + 2; z += 8) {
      g.box(wellX0 - 2, FLOOR2_Y + 1, z, wellX0 - 1, FLOOR2_Y + 12, z + 1, P.pilasterStone, MAT_ASHLAR);
      g.box(wellX1 + 1, FLOOR2_Y + 1, z, wellX1 + 2, FLOOR2_Y + 12, z + 1, P.pilasterStone, MAT_ASHLAR);
    }
  }
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ0 - 3, wellX1 + 3, FLOOR2_Y + 14, wellZ0, P.giltGold, MAT_BRASS);
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ1, wellX1 + 3, FLOOR2_Y + 14, wellZ1 + 3, P.giltGold, MAT_BRASS);
  g.box(wellX0 - 3, FLOOR2_Y + 13, wellZ0 - 3, wellX0, FLOOR2_Y + 14, wellZ1 + 3, P.giltGold, MAT_BRASS);
  g.box(wellX1, FLOOR2_Y + 13, wellZ0 - 3, wellX1 + 3, FLOOR2_Y + 14, wellZ1 + 3, P.giltGold, MAT_BRASS);

  const stairX0 = a + 8; // 32
  const stairX1 = stairX0 + STAIR_WIDTH - 1; // 47
  const stairX2 = stairX1 + 3; // 50
  const stairX3 = stairX2 + STAIR_WIDTH - 1; // 65
  const stairZStart = 88;
  const landingZ1 = stairZStart - TREADS_FLIGHT * STAIR_RUN; // 52
  const landingZ0 = landingZ1 - 14; // 38
  const midY = GRADE + TREADS_FLIGHT * STAIR_RISE - 1; // 42

  g.clearBox(stairX0 - 1, FLOOR2_Y - 3, landingZ0 - 1, stairX3 + 1, FLOOR2_Y + 2, stairZStart + 2);

  for (let i = 0; i < TREADS_FLIGHT; i += 1) {
    const ty = GRADE + 2 + i * STAIR_RISE;
    const tz = stairZStart - i * STAIR_RUN;
    g.box(stairX0, GRADE, tz - STAIR_RUN + 1, stairX1, ty, tz, P.limestoneShade, MAT_ASHLAR);
    g.box(stairX0, ty, tz - STAIR_RUN + 1, stairX1, ty, tz, P.walnutLight, MAT_TIMBER);
  }
  g.box(stairX0, GRADE, landingZ0, stairX3, midY, landingZ1, P.limestoneShade, MAT_ASHLAR);
  g.box(stairX0, midY, landingZ0, stairX3, midY, landingZ1, P.marbleLight, MAT_PLASTER);

  for (let i = 0; i < TREADS_FLIGHT; i += 1) {
    const ty = midY + 3 + i * STAIR_RISE;
    const tz = landingZ1 + 1 + i * STAIR_RUN;
    g.box(stairX2, GRADE, tz, stairX3, ty, tz + STAIR_RUN - 1, P.limestoneShade, MAT_ASHLAR);
    g.box(stairX2, ty, tz, stairX3, ty, tz + STAIR_RUN - 1, P.walnutLight, MAT_TIMBER);
  }
  g.box(stairX1 + 1, GRADE, landingZ1 + 1, stairX2 - 1, FLOOR2_Y + 12, stairZStart, P.pilasterStone, MAT_ASHLAR);
  g.box(stairX1 + 1, FLOOR2_Y + 13, landingZ1 + 1, stairX2 - 1, FLOOR2_Y + 14, stairZStart, P.giltGold, MAT_BRASS);

  // =========================================================================
  // 9. ROOF DECK, OCTAGONAL CLERESTORY DRUM, VERDIGRIS DOME & SKYLIGHT CUPOLA
  // =========================================================================
  g.box(a + 2, PLATE + 1, c + 2, b - 2, PLATE + 4, d - 2, P.copperDark, MAT_TILE);
  const drumR = 44;
  for (let dx = -drumR + 4; dx <= drumR - 4; dx += 1) {
    for (let dz = -drumR + 4; dz <= drumR - 4; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= Math.round((drumR - 4) * 1.38)) {
        g.clearBox(mid + dx, PLATE, zMid + dz, mid + dx, PLATE + 5, zMid + dz);
      }
    }
  }

  const drumY0 = PLATE + 4;
  const drumY1 = PLATE + 34;
  const octLimit = Math.round(drumR * 1.41);
  const octInner = Math.round((drumR - 5) * 1.41);
  for (let dx = -drumR; dx <= drumR; dx += 1) {
    for (let dz = -drumR; dz <= drumR; dz += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const man = adx + adz;
      const inOuter = adx <= drumR && adz <= drumR && man <= octLimit;
      const inInner = adx <= drumR - 5 && adz <= drumR - 5 && man <= octInner;
      if (inOuter && !inInner) {
        g.box(mid + dx, drumY0, zMid + dz, mid + dx, drumY1, zMid + dz, P.limestoneWall, MAT_ASHLAR);
      }
    }
  }
  for (let dx = -drumR - 2; dx <= drumR + 2; dx += 1) {
    for (let dz = -drumR - 2; dz <= drumR + 2; dz += 1) {
      const adx = Math.abs(dx);
      const adz = Math.abs(dz);
      const man = adx + adz;
      const inOuter = adx <= drumR + 2 && adz <= drumR + 2 && man <= Math.round((drumR + 2) * 1.41);
      const inInner = adx <= drumR - 4 && adz <= drumR - 4 && man <= Math.round((drumR - 4) * 1.41);
      if (inOuter && !inInner) {
        g.box(mid + dx, drumY0, zMid + dz, mid + dx, drumY0 + 3, zMid + dz, P.corniceTrim, MAT_ASHLAR);
        g.box(mid + dx, drumY1 - 3, zMid + dz, mid + dx, drumY1 + 1, zMid + dz, P.corniceTrim, MAT_ASHLAR);
      }
    }
  }

  // 4 Cardinal Clerestory Arched Stained-Glass Windows on the Octagonal Drum (clearDepth=6)
  buildArchedGalleryWindow(g, 'front', zMid + drumR, mid, drumY0 + 6, 8, 20, P, panes, 0xf2dc96, true, 6);
  buildArchedGalleryWindow(g, 'rear', zMid - drumR, mid, drumY0 + 6, 8, 20, P, panes, 0xf2dc96, true, 6);
  buildArchedGalleryWindow(g, 'left', mid - drumR, zMid, drumY0 + 6, 8, 20, P, panes, 0xc9e5f0, true, 6);
  buildArchedGalleryWindow(g, 'right', mid + drumR, zMid, drumY0 + 6, 8, 20, P, panes, 0xc9e5f0, true, 6);

  const cornerOff = Math.round(drumR * 0.42);
  for (const [cx, cz] of [
    [mid - cornerOff, zMid + drumR],
    [mid + cornerOff, zMid + drumR],
    [mid - cornerOff, zMid - drumR],
    [mid + cornerOff, zMid - drumR],
    [mid - drumR, zMid - cornerOff],
    [mid - drumR, zMid + cornerOff],
    [mid + drumR, zMid - cornerOff],
    [mid + drumR, zMid + cornerOff],
  ]) {
    g.box(cx - 2, drumY0, cz - 2, cx + 2, drumY1 + 2, cz + 2, P.pilasterStone, MAT_ASHLAR);
    g.box(cx - 1, drumY1 - 5, cz - 1, cx + 1, drumY1 - 3, cz + 1, P.giltGold, MAT_BRASS);
  }

  // Verdigris-Copper Ribbed Neoclassical Dome (`tile` + `brass` ribs)
  const domeY0 = drumY1 + 1; // 153
  const domeH = 36;
  const domeR0 = drumR - 1; // 43
  const oculusR = 11;
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = (Math.floor(dy / 4) * 4) / domeH;
    const outerR = Math.max(oculusR, Math.round(domeR0 * Math.cos(t * Math.PI * 0.44)));
    const innerR = Math.max(oculusR - 3, outerR - 4);
    const y = domeY0 + dy;
    const limOut = Math.round(outerR * 1.42);
    const limIn = Math.round(innerR * 1.42);

    for (let dx = -outerR; dx <= outerR; dx += 1) {
      for (let dz = -outerR; dz <= outerR; dz += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const man = adx + adz;
        const inOut = adx <= outerR && adz <= outerR && man <= limOut;
        const inIn = adx <= innerR && adz <= innerR && man <= limIn;
        if (!inOut || inIn) continue;

        const onCardinalRib = adx <= 1 || adz <= 1;
        const onDiagRib = Math.abs(adx - adz) <= 1;
        if (onCardinalRib || onDiagRib) {
          g.set(mid + dx, y, zMid + dz, P.giltGold, MAT_BRASS);
        } else {
          g.set(mid + dx, y, zMid + dz, (dy & 2) === 0 ? P.copperDome : P.copperDark, MAT_TILE);
        }
      }
    }
  }

  // Glazed Skylight Cupola Lantern & Gilded Crown Finial (y = 189..213)
  const cupY0 = domeY0 + domeH; // 189
  const cupY1 = cupY0 + 13; // 202
  const cupR = 11;
  g.box(mid - cupR, cupY0, zMid - cupR, mid + cupR, cupY0 + 2, zMid + cupR, P.corniceTrim, MAT_ASHLAR);
  g.clearBox(mid - cupR + 3, cupY0, zMid - cupR + 3, mid + cupR - 3, cupY0 + 2, zMid + cupR - 3);
  g.box(mid - cupR - 1, cupY1 - 2, zMid - cupR - 1, mid + cupR + 1, cupY1, zMid + cupR + 1, P.corniceTrim, MAT_ASHLAR);
  g.clearBox(mid - cupR + 3, cupY1 - 2, zMid - cupR + 3, mid + cupR - 3, cupY1, zMid + cupR - 3);

  for (const sx of [-cupR + 1, cupR - 1]) {
    for (const sz of [-cupR + 1, cupR - 1]) {
      g.box(mid + sx - 1, cupY0 + 2, zMid + sz - 1, mid + sx + 1, cupY1 - 2, zMid + sz + 1, P.pilasterStone, MAT_ASHLAR);
    }
  }
  // Cupola panes sized strictly inside [cupY0+3 .. cupY1-3] and [-8..+8] (0 occluded!)
  const cupMidY = (cupY0 + 3 + cupY1 - 3 + 1) * 0.5;
  panes.push(
    { gx: mid + 0.5, gy: cupMidY, gz: zMid + cupR - 1, rot: [0, 0, 0], size: [0.875, 0.375], tint: 0xf7e6a6 },
    { gx: mid + 0.5, gy: cupMidY, gz: zMid - cupR + 2, rot: [0, Math.PI, 0], size: [0.875, 0.375], tint: 0xf7e6a6 },
    { gx: mid - cupR + 2, gy: cupMidY, gz: zMid + 0.5, rot: [0, -Math.PI * 0.5, 0], size: [0.875, 0.375], tint: 0xf7e6a6 },
    { gx: mid + cupR - 1, gy: cupMidY, gz: zMid + 0.5, rot: [0, Math.PI * 0.5, 0], size: [0.875, 0.375], tint: 0xf7e6a6 }
  );
  g.box(mid - 2, cupY0 + 5, zMid - 2, mid + 2, cupY0 + 9, zMid + 2, P.lampCore, MAT_LAMP);

  for (let cy = 0; cy <= 6; cy += 1) {
    const cr = Math.max(1, cupR - cy * 2);
    g.box(mid - cr, cupY1 + 1 + cy, zMid - cr, mid + cr, cupY1 + 1 + cy, zMid + cr, cy % 2 === 0 ? P.copperLight : P.copperDark, MAT_TILE);
  }
  g.box(mid - 1, cupY1 + 8, zMid - 1, mid + 1, cupY1 + 11, zMid + 1, P.giltBright, MAT_BRASS);
  g.box(mid, cupY1 + 12, zMid, mid, cupY1 + 13, zMid, P.giltBright, MAT_BRASS);

  // =========================================================================
  // 10. INSPECT GRID, POST-CARVE MEASURE, KINETIC SUBMESHES & FINISH
  // =========================================================================
  ctx.inspectGrid?.(g, 'root');
  const finishCtx = { ...ctx, inspectGrid: undefined };

  const occ = (() => {
    let minX = g.dimX, maxX = -1, minY = g.dimY, maxY = -1, minZ = g.dimZ, maxZ = -1;
    for (let y = 0; y < g.dimY; y += 1) {
      for (let z = 0; z < g.dimZ; z += 1) {
        for (let x = 0; x < g.dimX; x += 1) {
          if (g.get(x, y, z)) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (z < minZ) minZ = z;
            if (z > maxZ) maxZ = z;
          }
        }
      }
    }
    return {
      minX, maxX, minY, maxY, minZ, maxZ,
      cx: (minX + maxX + 1) * 0.5,
      cz: (minZ + maxZ + 1) * 0.5,
      span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    };
  })();
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const stairRect = Object.freeze({
    x: +((((stairX0 + stairX3) * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((landingZ0 + stairZStart) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +(((stairX3 - stairX0) * 0.5 * VS).toFixed(4)),
    hz: +(((stairZStart - landingZ0) * 0.5 * VS).toFixed(4)),
  });

  const doorFront = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(DOOR_HALF * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });

  const stairs = Object.freeze({
    type: 'double_flight_return',
    x: stairX0,
    z: stairZStart,
    width: STAIR_WIDTH,
    treads: TREADS_TOTAL,
    flights: 2,
    run: STAIR_RUN,
    rise: STAIR_RISE,
    midLandingY: midY,
  });

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'vaulted_rotunda_exhibition_hall_1f',
        kind: 'freeport_provenance_rotunda_ground',
        floorId: 0,
        floorY: 0,
        ceiling: UPPER_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([doorFront]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'cantilevered_overlook_gallery_2f',
        kind: 'freeport_provenance_upper_gallery',
        floorId: 1,
        floorY: UPPER_METERS,
        ceiling: STORY2_METERS,
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([]),
        windows: Object.freeze([]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  const glassPanes = Object.freeze(
    panes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xe8d8a4,
      })
    )
  );

  const clothParts = Object.freeze(
    clothRaw.map((cp, idx) =>
      Object.freeze({
        position: Object.freeze([lx(cp.gx), ly(cp.gy), lz(cp.gz)]),
        rotation: Object.freeze([...(cp.rot ?? [0, 0, 0])]),
        size: Object.freeze([...cp.size]),
        tint: cp.tint,
        pin: cp.pin ?? 'top',
        amplitude: cp.amplitude ?? 0.068,
        phase: cp.phase ?? +(idx * 0.71).toFixed(2),
      })
    )
  );

  const leftDoorWorldPos = Object.freeze([lx(mid - DOOR_HALF), ly(GRADE + 1), lz(d - 2)]);
  const rightDoorWorldPos = Object.freeze([lx(mid + DOOR_HALF), ly(GRADE + 1), lz(d - 2)]);
  const clockWorldPos = Object.freeze([lx(mid + 0.5), ly(medY + 0.5), lz(portZ1 + 1.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({ node: DOOR_LEFT_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: leftDoorWorldPos, amplitude: -1.4, speed: 0.75 }),
    Object.freeze({ node: DOOR_RIGHT_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: rightDoorWorldPos, amplitude: 1.4, speed: 0.75 }),
    Object.freeze({ node: PEDIMENT_CLOCK_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 0, -1]), pivot: clockWorldPos, speed: 0.25 }),
  ]);

  const builtInteriorMeta = Object.freeze({
    ...interiorMeta,
    shellSpec,
    stairwell: stairs,
    furnitureZones: Object.freeze([
      Object.freeze({ floor: 0, x: mid, z: zMid, tag: 'central_appraisal_dais_plinth', reservedOnly: true }),
      Object.freeze({ floor: 0, x: a + 16, z: zMid, tag: 'west_weapon_relic_pedestal', reservedOnly: true }),
      Object.freeze({ floor: 0, x: b - 16, z: zMid, tag: 'east_regalia_pedestal', reservedOnly: true }),
      Object.freeze({ floor: 1, x: mid, z: apseZ0 + 10, tag: 'archival_provenance_ledger_desk', reservedOnly: true }),
    ]),
  });

  const h = finish(buildId, g, finishCtx, {
    facadePlan,
    interiorMeta: builtInteriorMeta,
    interiorMode: 'procedural',
    frontageSpec,
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
  });

  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const buf = h.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  h.bounds.min.y = ORIGIN_Y;
  h.bounds.max.y = +(h.bounds.max.y + ORIGIN_Y).toFixed(4);
  h.object3D.bounds = h.bounds;

  const kineticChildren = buildVaultKineticSubmeshes(P, leftDoorWorldPos, rightDoorWorldPos, clockWorldPos, lodLevel);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.kineticParts = runtimeKineticParts;
  h.frontageSpec = frontageSpec;
  h.moduleMeta = moduleMeta;
  h.spec = spec;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  return h;
}

const LEGACY_V1_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.625 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.725 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 6.625 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1747, y: 0, z: -0.1312 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1747, y: 0, z: -0.8812 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1747, y: 0, z: -0.1312 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_service_counter', kind: 'counter', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1747, y: 0, z: 1.2788 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1747, y: 0, z: 0.5287 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1747, y: 0, z: 1.2788 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1747, y: 0, z: -0.3575 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1747, y: 0, z: -1.0575 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1747, y: 0, z: -0.3575 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
]);

const PRIMARY_VAULT_SOCKETS = Object.freeze([
  Object.freeze({ id: 'sock_vault_brass_doors', kind: 'control', part: DOOR_LEFT_NODE, approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.85 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.125 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.15 }), yaw: 0 }) }),
  Object.freeze({ id: 'sock_provenance_appraiser_dais', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.95 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.1875, z: -0.25 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yaw: 0 }) }),
]);

export const interactionSockets = Object.freeze([...PRIMARY_VAULT_SOCKETS, ...LEGACY_V1_SOCKETS]);

export const furnishingMeta = Object.freeze({
  storageProfile: Object.freeze({ kind: 'provenance_archive_vault', slots: 24 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'vault_brass_doors_control', kind: 'control', node: DOOR_LEFT_NODE, socket: 'sock_vault_brass_doors', at: Object.freeze([-1.125, 0.0625, 3.8125]) }),
    Object.freeze({ id: 'provenance_archive_vault', kind: 'storage', socket: 'sock_provenance_appraiser_dais', at: Object.freeze([0, 0.1875, -0.25]), accepts: Object.freeze(['relic', 'ledger', 'seal', 'provenance']), slots: 12 }),
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 5.725]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.1747, 0, -0.8812]), domain: 'cooking' }),
    Object.freeze({ id: 'service_counter', kind: 'counter', socket: 'sock_service_counter', at: Object.freeze([1.1747, 0, 0.5287]) }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1747, 0, -1.0575]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({ node: DOOR_LEFT_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([-1.125, 0.0625, 3.8125]), amplitude: -1.4, speed: 0.75 }),
  Object.freeze({ node: DOOR_RIGHT_NODE, mode: 'actuator', travel: 'rotate', axis: Object.freeze([0, 1, 0]), pivot: Object.freeze([1.125, 0.0625, 3.8125]), amplitude: 1.4, speed: 0.75 }),
  Object.freeze({ node: PEDIMENT_CLOCK_NODE, mode: 'clock', periodHours: 12, axis: Object.freeze([0, 0, -1]), pivot: Object.freeze([0, 7.2813, 5.4063]), speed: 0.25 }),
]);

const _S2W6_FLOORS = Object.freeze([0, UPPER_METERS]);
export const colliders = Object.freeze([
  Object.freeze({
    id: "c9_fpt_provenance_vault_hall_col_foundation_plinth",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_provenance_vault_hall",
    floorId: 0,
    revision: 1,
    tag: "foundation_plinth",
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.625, y: -1, z: -5.875 }),
      max: Object.freeze({ x: 5.625, y: -0.1875, z: 5.875 }),
    }),
  }),
  Object.freeze({
    id: "c9_fpt_provenance_vault_hall_col_roof_shell",
    kind: "aabb",
    layerMask: 1,
    isTrigger: false,
    ownerId: "c9_fpt_provenance_vault_hall",
    floorId: 0,
    revision: 1,
    tag: "roof_shell",
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.625, y: 11.5, z: -5.875 }),
      max: Object.freeze({ x: 5.625, y: 12.5, z: 5.875 }),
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
    Object.freeze({ id: "primary_street_approach", kind: "street", at: Object.freeze([-0.03125, -0.0625, 5.65625]) }),
  ]),
  targets: Object.freeze([
    Object.freeze({ id: "decor_lod0_0", kind: "decorative", at: Object.freeze([4.46875, 3.375, -4.21875]) }),
    Object.freeze({ id: "decor_lod0_1", kind: "decorative", at: Object.freeze([1.71875, 6.6875, 2.34375]) }),
    Object.freeze({ id: "decor_lod0_2", kind: "decorative", at: Object.freeze([4.46875, 3.375, -2.71875]) }),
    Object.freeze({ id: "decor_lod0_3", kind: "decorative", at: Object.freeze([4.46875, 3.375, -1.21875]) }),
    Object.freeze({ id: "decor_lod0_4", kind: "decorative", at: Object.freeze([-2.46875, 3.375, 0.28125]) }),
    Object.freeze({ id: "decor_lod0_5", kind: "decorative", at: Object.freeze([4.46875, 3.375, 0.28125]) }),
    Object.freeze({ id: "decor_lod0_6", kind: "decorative", at: Object.freeze([4.46875, 3.375, 1.78125]) }),
    Object.freeze({ id: "decor_lod0_7", kind: "decorative", at: Object.freeze([4.46875, 3.375, 3.28125]) }),
    Object.freeze({ id: "decor_lod0_8", kind: "decorative", at: Object.freeze([0.40625, 0.0625, 5.40625]) }),
    Object.freeze({ id: "decor_lod1_9", kind: "decorative", at: Object.freeze([-3.375, 3.375, -1.1875]) }),
    Object.freeze({ id: "decor_lod1_10", kind: "decorative", at: Object.freeze([0.375, 0.125, 4.8125]) }),
  ]),
  attachments: Object.freeze([
    Object.freeze({
      id: "plinth_superstructure_seat",
      patches: Object.freeze([
        Object.freeze({
          id: "front_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.40625, 0.25, 3.90625]),
            Object.freeze([5.09375, 0.25, 4.15625]),
          ]),
        }),
        Object.freeze({
          id: "rear_wall_seat",
          axis: Object.freeze([0, 1, 0]),
          samples: Object.freeze([
            Object.freeze([-5.15625, 0.25, -5.09375]),
            Object.freeze([5.34375, 0.25, -4.84375]),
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
        11.25,
        13.5,
        11.75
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
        -0.0694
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
          "roomId": "provenance_archive_hall_north",
          "floorId": 0,
          "kind": "vault",
          "x": -0.0313,
          "z": -0.0694,
          "hx": 1.25,
          "hz": 0.8619,
          "floorY": 0.0625,
          "ceiling": 3
        },
        {
          "roomId": "provenance_archive_hall_south",
          "floorId": 0,
          "kind": "hall",
          "x": -0.0313,
          "z": 1.6944,
          "hx": 1.25,
          "hz": 0.8619,
          "floorY": 0.0625,
          "ceiling": 3
        }
      ],
      "connectors": [
        {
          "id": "provenance_vault_hall_hall_passage",
          "kind": "doorway",
          "from": "provenance_archive_hall_north",
          "to": "provenance_archive_hall_south",
          "points": [
            [
              -0.03125,
              0.0625,
              -0.03125
            ],
            [
              -0.03125,
              0.0625,
              1.65625
            ]
          ]
        }
      ],
      "targets": [
        {
          "id": "target_provenance_vault_hall_0",
          "kind": "room",
          "at": [
            -0.03125,
            0.0625,
            1.65625
          ]
        },
        {
          "id": "target_provenance_vault_hall_1",
          "kind": "room",
          "at": [
            -0.03125,
            0.0625,
            -0.03125
          ]
        }
      ],
      "parts": [
        {
          "id": "finish_trim",
          "roomId": "provenance_archive_hall_north"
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
  const buildId = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _s2w6BaseBuild(buildId, ctx);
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
    handle.frontageSpec = frontageSpec;
    handle.moduleMeta = moduleMeta;
    handle.spec = spec;
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = furnishingMeta;
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    delete handle.waterLayout;
    delete handle.waterFeatures;
    if (!Array.isArray(handle.kineticParts)) handle.kineticParts = kineticParts;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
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
  fluidSources,
  build,
  buildVisual,
});
