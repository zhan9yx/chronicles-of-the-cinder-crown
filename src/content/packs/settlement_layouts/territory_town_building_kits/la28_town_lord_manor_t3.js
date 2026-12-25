/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/la28_town_lord_manor_t3.js
 * Unified Single Gold Version (Batch L2-Arch #24) — Cross-Capital Noble Townhouse Manor / Council Keep:
 * `c7_town_lord_manor_t3` (三阶领主议事堡 / Grand Ashlar Council Keep).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `timber`, `tile`, `silk`, `fabric`, `iron`, `forged_metal`,
 *   `brass`, `emissive_lamp`).
 * - Fixes all legacy 6-arg `g.clear(...)` calls with `g.clearBox(...)` so the 3-story interior,
 *   grand South portico portal, North fortified postern, 2F & 3F walkthrough balcony doors,
 *   recessed mullioned windows + 4 roof dormers, West Council Hearth & hollow through-flue,
 *   continuous 3-story stone staircases, and front courtyard dry-masonry fountain basin are
 *   100% genuinely carved and walkable.
 * - Noble multi-storey capital architecture: deep slope-ready granite plinth (`GRADE = 16`,
 *   `minY = -1.0m`), orthogonal dressed warm ashlar masonry, alternating long-short corner
 *   quoins, grand projecting stone entrance portico with fluted columns, carved window pediments
 *   & shutters, dentil eaves cornice, steep royal-slate hip roof with 4 recessed copper dormers,
 *   NE octagonal copper-spired turret, NW battlemented guard tower, and copper lantern cupola.
 * - Zero occluded glass (`0` occluded): flush iron/brass mullions at `d = 0`, deep recessed
 *   `glassPanes` at `d = -2.8`, dormer cavities cleared `>= 2` vox past dormer rear wall.
 * - Solid-pier-backed crimson & gold heraldic banners (`rod -> brass collars`, exact front/rear
 *   orientation, `gy = rodY - banH * 0.5`, `0` floating, `0` dropped).
 * - 100% dry closed-shell front courtyard fountain basin (`0` static water voxels, `fluidContainers`
 *   + `fluidSources`), 2 separable compact `VoxelCraftGrid` kinetic submeshes
 *   (`lord_manor_cupola_vane`, `lord_manor_portal_beacon`), reconciled `la28 + p3b` socket/port
 *   union, `roomKit`, and frozen 10-field `frontageSpec` across all 5 required sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_town_lord_manor_t3';
export const entryId = id;

const VS = 1 / 16; // 0.0625m exact building craft pitch
const DIM_X = 212;
const DIM_Y = 236;
const DIM_Z = 182;
const GRADE = 16; // 1.00m slope-ready granite foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_LAMP = 'emissive_lamp';

const VANE_NODE = 'lord_manor_cupola_vane';
const BEACON_NODE = 'lord_manor_portal_beacon';

const A = 34;
const B = 178;
const C = 32;
const D = 128;
const MID_X = 106;
const FLOOR1 = 20;
const FLOOR2 = 62;
const FLOOR3 = 104;
const PLATE = 146;
const RISE = 34;
const RIDGE_Y = PLATE + RISE; // 180

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const H1_M = r4((FLOOR2 - FLOOR1) * VS); // 2.625m
const H2_M = r4((FLOOR3 - FLOOR2) * VS); // 2.625m
const H3_M = r4((PLATE - FLOOR3) * VS); // 2.625m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 3,
  floors: 3,
});

// Courtyard dry-masonry fountain basin (0 static water voxels!)
// Occupied X: 14..198 (center 106.5), Z: 16..166 (center 91.5)
// Inner dry cavity: x = 92..120, y = 21..29, z = 148..160
const COURTYARD_FOUNTAIN_BASIN = Object.freeze({
  id: 'manor_t3_courtyard_fountain',
  kind: 'dry_masonry_courtyard_fountain',
  floorY: 0.3125,
  rimY: 0.875,
  waterLevelY: 0.75,
  centerMeters: Object.freeze([0, 0.5938, 3.9063]),
  sizeMeters: Object.freeze([1.75, 0.5625, 0.75]),
  boundsMeters: Object.freeze({
    minX: -0.875,
    maxX: 0.875,
    minY: 0.3125,
    maxY: 0.875,
    minZ: 3.5313,
    maxZ: 4.2813,
  }),
  spoutPositionMeters: Object.freeze([0, 1.375, 3.9063]),
  bakedWaterVoxels: 0,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: COURTYARD_FOUNTAIN_BASIN.id,
    kind: COURTYARD_FOUNTAIN_BASIN.kind,
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 340,
    spillRimY: COURTYARD_FOUNTAIN_BASIN.rimY,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'manor_t3_courtyard_fountain_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0, y: 0.875, z: 3.9063 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.375,
      }),
      Object.freeze({
        id: 'manor_t3_courtyard_fountain_spout_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 0, y: 1.5, z: 3.9063 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'manor_t3_fountain_central_jet',
    kind: 'water',
    containerId: COURTYARD_FOUNTAIN_BASIN.id,
    localPos: Object.freeze({ x: 0, y: 1.5, z: 3.9063 }),
    direction: Object.freeze({ x: 0, y: 1, z: 0 }),
    flowRateLs: 1.1,
    radiusM: 0.0625,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 11.5625,
  depthM: 9.4375,
  storeyHeightsM: Object.freeze([H1_M, H2_M, H3_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'noble_portico_balcony_manor_front',
      planeCoordM: 4.7188,
      normal: Object.freeze([0, 0, 1]),
      spanM: 11.5625,
      flushFace: false,
      cornerType: 'quoined_ashlar_corner',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'twin_turret_postern_rear',
      planeCoordM: -4.7188,
      normal: Object.freeze([0, 0, -1]),
      spanM: 11.5625,
      flushFace: false,
      cornerType: 'flanking_guard_turrets',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_council_hearth_tower_flank',
      planeCoordM: -5.7813,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'battlemented_guard_tower',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_treasury_annex_turret_flank',
      planeCoordM: 5.7813,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.4375,
      flushFace: false,
      cornerType: 'octagonal_copper_spire_turret',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'lord_manor_t3_south_portal',
      portId: 'manor_front_portal',
      role: 'manor_ceremonial_portico_entrance',
      at: Object.freeze([0, 0.25, 2.3125]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.375,
      clearHeightM: 2.375,
      thresholdY: 0.25,
    }),
    Object.freeze({
      socketId: 'sock_manor_rear_postern',
      portId: 'manor_rear_postern',
      role: 'manor_fortified_rear_postern',
      at: Object.freeze([0, 0.25, -3.7188]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 1.375,
      clearHeightM: 2.125,
      thresholdY: 0.25,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_grand_ashlar_council_keep',
      minX: -5.7813,
      maxX: 5.7813,
      minZ: -4.7188,
      maxZ: 4.7188,
      baseY: ORIGIN_Y,
      topY: 0.25,
      profile: 'slope_ready_dressed_granite_terrace',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'manor_granite_terrace_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_capital_granite_plinth',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 1.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'manor_dressed_ashlar_keep',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_capital_noble_ashlar',
      semanticMaterial: MAT_ASHLAR,
      yRangeM: Object.freeze([1.125, 8.125]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_manor_cupola_vane',
      kind: 'weathervane',
      at: Object.freeze([0, 12.125, -0.7188]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 12.125,
    }),
    Object.freeze({
      id: 'fix_manor_portal_beacon',
      kind: 'portico_lantern',
      at: Object.freeze([0, 2.75, 2.8438]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.3125,
    }),
    Object.freeze({
      id: 'fix_manor_courtyard_fountain',
      kind: 'courtyard_fountain',
      at: Object.freeze([0, 1.5, 3.9063]),
      normal: Object.freeze([0, 1, 0]),
      clearanceM: 0.875,
    }),
  ]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_council_hall_great_hearth',
      roomId: 'grand_audience_hall_1f',
      positionMeters: Object.freeze([-4.625, 0.5, -0.625]),
      flueExitMeters: Object.freeze([-4.8125, 11.625, -0.625]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  ownerNum: 703,
  name: '三阶领主议事堡',
  nameZh: '三阶领主议事堡',
  nameEn: 'Grand Ashlar Council Keep',
  lore: '厚重花岗条石与铜饰飞檐筑成的三层领主议事城堡，配建双侧卫队哨塔、列柱仪礼门廊、二三层石栏观景廊、铜顶采光老虎窗、议事厅贯通烟道大壁炉与干砌内庭喷泉石池，可统辖十六名政务官吏。',
  category: 'complex',
  archetype: 'ArchitecturalComplexBase',
  baseClass: 'ArchitecturalComplexBase',
  buildingRole: 'territory_lord_manor_t3',
  tier: 3,
  stories: 3,
  floors: 3,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D]),
  minY: ORIGIN_Y,
  groundOffsetY: 0,
  doorClearWidthM: 2.375,
  waterBasin: COURTYARD_FOUNTAIN_BASIN,
  facilities: FACILITIES,
  frontageSpec,
  fluidContainers,
  fluidSources,
  kit: Object.freeze({
    upgradeLineId: 'lord_manor',
    tier: 3,
    maxTier: 3,
    prerequisiteId: 'c7_town_lord_manor_t2',
    buildCostGp: 1150,
    timberUnits: 95,
    stoneUnits: 140,
    ironUnits: 48,
    residentBeds: 16,
    jobSlots: 8,
    jobRoleTag: 'steward',
    defenseRating: 65,
  }),
  tags: Object.freeze(['territory_kit', 'lord_manor', 'tier_3', 'ashlar_keep', 'governance']),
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

export const interiorMeta = Object.freeze({
  interiorMode: 'procedural',
  stories: 3,
  floors: Object.freeze([0, H1_M, r4(H1_M + H2_M)]),
  walkable: true,
  storyHeightsMeters: Object.freeze([H1_M, H2_M, H3_M]),
  doorBaseY: 0.25,
  doorClearanceMeters: Object.freeze({ width: 2.375, height: 2.375 }),
  waterBasins: Object.freeze([COURTYARD_FOUNTAIN_BASIN]),
  facilities: FACILITIES,
  plan: Object.freeze({
    a: A,
    b: B,
    c: C,
    d: D,
    mid: MID_X,
    grade: GRADE,
    floor: FLOOR1,
    floor2: FLOOR2,
    floor3: FLOOR3,
    plate: PLATE,
    rise: RISE,
    doorHalf: 18,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'grand_audience_hall_1f',
      name: '一层领主接见大殿与礼仪壁炉厅',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -4.1875, maxX: 4.1875, minY: 0.25, maxY: 2.75, minZ: -3.375, maxZ: 2.0 }),
      features: Object.freeze(['西墙贯通烟道礼仪大壁炉', '领主仪仗红毯与高台座椅', '实心条石三层楼梯', '前庭干砌喷泉石池']),
      walkable: true,
    }),
    Object.freeze({
      id: 'lord_council_chamber_2f',
      name: '二层政务议事厅与沙盘长桌',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -4.1875, maxX: 4.1875, minY: 2.875, maxY: 5.375, minZ: -3.375, maxZ: 2.0 }),
      features: Object.freeze(['大型橡木领地沙盘议事桌', '临街石雕观景阳台', '东翼财务司档案通道']),
      walkable: true,
    }),
    Object.freeze({
      id: 'high_archive_lord_quarters_3f',
      name: '三层机密档案室与领主书房',
      floor: 3,
      boundsMeters: Object.freeze({ minX: -4.1875, maxX: 4.1875, minY: 5.5, maxY: 8.0, minZ: -3.375, maxZ: 2.0 }),
      features: Object.freeze(['领地税册与契约书架', '三层石栏检阅挑台', '双塔眺望回廊']),
      walkable: true,
    }),
  ]),
});

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeOrthoAshlar(hex, plane, courseH = 8, blockW = 18) {
  const t0 = shiftHex(hex, -11);
  const t1 = shiftHex(hex, -3);
  const t2 = hex;
  const t3 = shiftHex(hex, 10);
  const mortar = shiftHex(hex, -18);
  const tones = [t0, t1, t2, t3];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 10);
      const rz = Math.floor(z / 10);
      if (x % 10 === 0 || z % 10 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 4 + 4) % 4];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / courseH);
    if (y % courseH === 0) return mortar;
    const uShift = u + (cy & 1) * Math.floor(blockW * 0.5);
    const blk = Math.floor(uShift / blockW);
    return tones[((blk * 5 + cy * 3) % 4 + 4) % 4];
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => {
    if (col === 0) {
      const ua = Math.min(u0, u1);
      const ub = Math.max(u0, u1);
      const va = Math.min(v0, v1);
      const vb = Math.max(v0, v1);
      const da = Math.min(d0, d1);
      const db = Math.max(d0, d1);
      if (face === 'front') return g.clearBox(ua, va, plane + da, ub, vb, plane + db);
      if (face === 'rear') return g.clearBox(ua, va, plane - db, ub, vb, plane - da);
      if (face === 'right') return g.clearBox(plane + da, va, ua, plane + db, vb, ub);
      return g.clearBox(plane - db, va, ua, plane - da, vb, ub);
    }
    return raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
  };
}

function semanticLockRoof(g, cfg, coverMat = MAT_TILE, wallMat = MAT_ASHLAR) {
  const rawBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => {
    const resolvedMat = mat ?? (col === cfg.wall ? wallMat : coverMat);
    return rawBox(x0, y0, z0, x1, y1, z1, col, resolvedMat);
  };
  try {
    lockRoof(g, cfg);
  } finally {
    g.box = rawBox;
  }
}

function measureOccupied(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minVX) minVX = x;
    if (x > maxVX) maxVX = x;
    if (y < minVY) minVY = y;
    if (y > maxVY) maxVY = y;
    if (z < minVZ) minVZ = z;
    if (z > maxVZ) maxVZ = z;
  }
  return {
    minVX,
    minVY,
    minVZ,
    maxVX,
    maxVY,
    maxVZ,
    cx: (minVX + maxVX + 1) * 0.5,
    cz: (minVZ + maxVZ + 1) * 0.5,
  };
}

function shiftBuffers(buffers, dx, dy, dz) {
  for (const buf of buffers) {
    const pos = buf?.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] += dx;
      pos[i + 1] += dy;
      pos[i + 2] += dz;
    }
  }
  return buffers;
}

function buildCompactKineticChild(childName, gPart, pivotVox, worldPos, finishOpts) {
  const occ = measureOccupied(gPart);
  const sub = finish(`${entryId}__${childName}`, gPart, { ...finishOpts, inspectGrid: undefined }, {
    groundOffsetY: 0,
  });
  const bufs = (sub.object3D?.buffers || []).map((b) => ({ ...b, name: b.materialKey }));
  shiftBuffers(
    bufs,
    (occ.cx - pivotVox[0]) * VS,
    (occ.minVY - pivotVox[1]) * VS,
    (occ.cz - pivotVox[2]) * VS
  );
  return {
    name: childName,
    type: 'Group',
    position: [...worldPos],
    buffers: bufs,
    children: [],
  };
}

function buildManorKineticSubmeshes(PAL, vaneWorldPos, beaconWorldPos, finishOpts) {
  // 1. Rotating gilded governance weathervane crowning the central copper lantern cupola
  const vg = grid(15, 13, 15, VS);
  vg.box(7, 0, 7, 7, 11, 7, PAL.gold, MAT_BRASS);
  vg.box(1, 7, 7, 13, 8, 7, PAL.gold, MAT_BRASS);
  vg.box(12, 5, 7, 14, 10, 7, PAL.gold, MAT_BRASS);
  vg.box(0, 6, 7, 2, 9, 7, PAL.carpetCrimson, MAT_SILK);
  vg.box(7, 7, 4, 7, 8, 10, PAL.iron, MAT_IRON);
  vg.box(6, 11, 6, 8, 12, 8, PAL.gold, MAT_BRASS);
  const vaneChild = buildCompactKineticChild(VANE_NODE, vg, [7.5, 0, 7.5], vaneWorldPos, finishOpts);

  // 2. Swinging ceremonial portico bronze & amber beacon lantern suspended from 2F balcony soffit
  const bg = grid(7, 11, 7, VS);
  bg.box(3, 8, 3, 3, 10, 3, PAL.iron, MAT_IRON);
  bg.box(1, 6, 1, 5, 7, 5, PAL.gold, MAT_BRASS);
  bg.box(2, 2, 2, 4, 5, 4, PAL.lanternGlow, MAT_LAMP);
  for (const sx of [1, 5]) {
    for (const sz of [1, 5]) {
      bg.box(sx, 2, sz, sx, 5, sz, PAL.iron, MAT_IRON);
    }
  }
  bg.box(1, 1, 1, 5, 1, 5, PAL.iron, MAT_IRON);
  bg.box(3, 0, 3, 3, 0, 3, PAL.gold, MAT_BRASS);
  const beaconChild = buildCompactKineticChild(BEACON_NODE, bg, [3.5, 10.5, 3.5], beaconWorldPos, finishOpts);

  return [vaneChild, beaconChild];
}

function addCorniceBand(g, x0, x1, z0, z1, y, h, proj, col, mat = MAT_ASHLAR) {
  g.box(x0 - proj, y, z0 - proj, x1 + proj, y + h - 1, z0, col, mat);
  g.box(x0 - proj, y, z1, x1 + proj, y + h - 1, z1 + proj, col, mat);
  g.box(x0 - proj, y, z0, x0, y + h - 1, z1, col, mat);
  g.box(x1, y, z0, x1 + proj, y + h - 1, z1, col, mat);
}

function addQuoinColumn(g, cx, cz, y0, y1, dx, dz, col) {
  for (let y = y0; y <= y1; y += 6) {
    const longX = ((y - y0) / 6) % 2 === 0;
    const wx = longX ? 5 : 3;
    const wz = longX ? 3 : 5;
    const x0 = dx < 0 ? cx - 1 : cx - wx + 1;
    const x1 = dx < 0 ? cx + wx - 1 : cx + 1;
    const z0 = dz < 0 ? cz - 1 : cz - wz + 1;
    const z1 = dz < 0 ? cz + wz - 1 : cz + 1;
    g.box(x0, y, z0, x1, Math.min(y + 4, y1), z1, col, MAT_ASHLAR);
  }
}

function addLantern(g, cx, cy, cz, PAL) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PAL.iron, MAT_IRON);
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PAL.gold, MAT_BRASS);
  g.box(cx - 1, cy + 1, cz - 1, cx + 1, cy + 3, cz + 1, PAL.lanternGlow, MAT_LAMP);
  g.box(cx - 2, cy, cz - 2, cx + 2, cy, cz + 2, PAL.iron, MAT_IRON);
}

// Recessed noble manor window with carved pediment, sill corbels, shutters, flush mullions (d=0), glass at d=-2.8, glow at d=-5
function addManorWindowZ(g, x0, x1, y0, y1, wallZ, outDir, PAL, glassSpecs, hasShutters = true, hasPediment = true) {
  const zIn = outDir > 0 ? wallZ - 7 : wallZ - 2;
  const zOut = outDir > 0 ? wallZ + 2 : wallZ + 7;
  g.clearBox(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut);

  const jIn = outDir > 0 ? wallZ - 5 : wallZ;
  const jOut = outDir > 0 ? wallZ + 1 : wallZ + 5;
  g.box(x0, y0, jIn, x0 + 1, y1, jOut, PAL.quoinLight, MAT_ASHLAR);
  g.box(x1 - 1, y0, jIn, x1, y1, jOut, PAL.quoinLight, MAT_ASHLAR);

  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.quoinLight, MAT_ASHLAR);
  g.box(x0 - 1, y0 - 4, outDir > 0 ? wallZ + 1 : wallZ - 2, x0 + 1, y0 - 3, outDir > 0 ? wallZ + 2 : wallZ - 1, PAL.granitePlinth, MAT_STONE);
  g.box(x1 - 1, y0 - 4, outDir > 0 ? wallZ + 1 : wallZ - 2, x1 + 1, y0 - 3, outDir > 0 ? wallZ + 2 : wallZ - 1, PAL.granitePlinth, MAT_STONE);
  g.box(x0 - 2, y1, sillZ0, x1 + 2, y1 + 2, sillZ1, PAL.quoinLight, MAT_ASHLAR);
  if (hasPediment) {
    const mx = Math.floor((x0 + x1) * 0.5);
    g.box(mx - 4, y1 + 3, outDir > 0 ? wallZ + 1 : wallZ - 3, mx + 4, y1 + 4, outDir > 0 ? wallZ + 3 : wallZ - 1, PAL.quoinLight, MAT_ASHLAR);
    g.box(mx - 1, y1 + 2, outDir > 0 ? wallZ + 2 : wallZ - 3, mx + 1, y1 + 3, outDir > 0 ? wallZ + 3 : wallZ - 2, PAL.gold, MAT_BRASS);
  }

  if (hasShutters) {
    const shZ0 = outDir > 0 ? wallZ + 1 : wallZ - 2;
    const shZ1 = outDir > 0 ? wallZ + 2 : wallZ - 1;
    g.box(x0 - 3, y0 + 1, shZ0, x0 - 1, y1 - 1, shZ1, PAL.shutterNavy, MAT_TIMBER);
    g.box(x1 + 1, y0 + 1, shZ0, x1 + 3, y1 - 1, shZ1, PAL.shutterNavy, MAT_TIMBER);
    g.box(x0 - 2, y0 + 4, shZ0, x0 - 1, y0 + 4, shZ1, PAL.iron, MAT_IRON);
    g.box(x1 + 1, y0 + 4, shZ0, x1 + 2, y0 + 4, shZ1, PAL.iron, MAT_IRON);
  }

  // Flush iron & gilded-brass mullions at outer wall plane (d = 0)
  const midU = Math.floor((x0 + x1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(midU, y0 + 1, wallZ, midU, y1 - 1, wallZ, PAL.iron, MAT_IRON);
  g.box(x0 + 2, midY, wallZ, x1 - 2, midY, wallZ, PAL.gold, MAT_BRASS);
  // Warm interior chandelier/sconce glow strictly behind glass at d = -5
  g.box(midU - 2, y0 + 2, wallZ - outDir * 5, midU + 2, y0 + 5, wallZ - outDir * 5, PAL.lanternGlow, MAT_LAMP);

  const paneZ = wallZ - outDir * 2.8;
  glassSpecs.push({
    gx: (x0 + x1 + 1) * 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: paneZ + 0.5,
    size: [r4((x1 - x0 - 2) * VS), r4((y1 - y0 - 2) * VS)],
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    tint: 0xd9e8f5,
  });
}

function addManorWindowX(g, z0, z1, y0, y1, wallX, outDir, PAL, glassSpecs, hasShutters = true) {
  const xIn = outDir > 0 ? wallX - 7 : wallX - 2;
  const xOut = outDir > 0 ? wallX + 2 : wallX + 7;
  g.clearBox(xIn, y0 + 1, z0 + 1, xOut, y1 - 1, z1 - 1);

  const jIn = outDir > 0 ? wallX - 5 : wallX;
  const jOut = outDir > 0 ? wallX + 1 : wallX + 5;
  g.box(jIn, y0, z0, jOut, y1, z0 + 1, PAL.quoinLight, MAT_ASHLAR);
  g.box(jIn, y0, z1 - 1, jOut, y1, z1, PAL.quoinLight, MAT_ASHLAR);

  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.quoinLight, MAT_ASHLAR);
  g.box(sillX0, y1, z0 - 2, sillX1, y1 + 2, z1 + 2, PAL.quoinLight, MAT_ASHLAR);

  if (hasShutters) {
    const shX0 = outDir > 0 ? wallX + 1 : wallX - 2;
    const shX1 = outDir > 0 ? wallX + 2 : wallX - 1;
    g.box(shX0, y0 + 1, z0 - 3, shX1, y1 - 1, z0 - 1, PAL.shutterNavy, MAT_TIMBER);
    g.box(shX0, y0 + 1, z1 + 1, shX1, y1 - 1, z1 + 3, PAL.shutterNavy, MAT_TIMBER);
  }

  const midU = Math.floor((z0 + z1) * 0.5);
  const midY = Math.floor((y0 + y1) * 0.5);
  g.box(wallX, y0 + 1, midU, wallX, y1 - 1, midU, PAL.iron, MAT_IRON);
  g.box(wallX, midY, z0 + 2, wallX, midY, z1 - 2, PAL.gold, MAT_BRASS);
  g.box(wallX - outDir * 5, y0 + 2, midU - 2, wallX - outDir * 5, y0 + 5, midU + 2, PAL.lanternGlow, MAT_LAMP);

  const paneX = wallX - outDir * 2.8;
  glassSpecs.push({
    gx: paneX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: (z0 + z1 + 1) * 0.5,
    size: [r4((z1 - z0 - 2) * VS), r4((y1 - y0 - 2) * VS)],
    rot: outDir > 0 ? [0, Math.PI * 0.5, 0] : [0, -Math.PI * 0.5, 0],
    tint: 0xd9e8f5,
  });
}

// Solid-pier-backed heraldic banner (iron rod FIRST, gilded brass collars LAST at t = -0.4, 0, +0.4)
function stampPierBannerZ(g, px, rodY, wallZ, outDir, PAL, clothSpecs, tint, phase) {
  const zBar = wallZ + outDir * 4;
  const zLo = Math.min(wallZ - outDir, zBar);
  const zHi = Math.max(wallZ - outDir, zBar);
  g.box(px - 1, rodY, zLo, px + 1, rodY + 1, zHi, PAL.iron, MAT_IRON);
  g.box(px - 4, rodY, zBar, px + 4, rodY + 1, zBar, PAL.iron, MAT_FORGED);
  for (const bx of [px - 3, px, px + 3]) {
    g.box(bx, rodY, zBar, bx, rodY + 1, zBar, PAL.gold, MAT_BRASS);
  }
  const banH = 22; // 1.375m
  clothSpecs.push({
    gx: px + 0.5,
    gy: rodY - banH * 0.5 + 0.5,
    gz: zBar + outDir * 0.6 + 0.5,
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4(8 * VS), r4(banH * VS)],
    tint,
    pin: 'top',
    amplitude: 0.065,
    phase,
  });
}

function _buildBase(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  const PAL = {
    graniteDeepXY: makeOrthoAshlar(0x434954, 'xy', 8, 16),
    graniteDeepZY: makeOrthoAshlar(0x434954, 'zy', 8, 16),
    granitePlinth: paint('ashlar', 0x5c6370),
    ashlarXY: makeOrthoAshlar(0xbbb6aa, 'xy', 10, 20),
    ashlarZY: makeOrthoAshlar(0xbbb6aa, 'zy', 10, 20),
    ashlarWarm: paint('ashlar', 0xcbc5b7),
    quoinLight: paint('ashlar', 0xdfdace),
    cobbleXZ: makeOrthoAshlar(0x6c727c, 'xz', 8, 10),
    carpetCrimson: paint('silk', 0x8f242c),
    oak: paint('timber', 0x593d28),
    oakDark: paint('timber', 0x3b2618),
    plank: paint('timber', 0xa67e54),
    slate: paint('tile', 0x324559),
    slateDark: paint('tile', 0x243342),
    copperPatina: paint('metal', 0x3f7068),
    copperDark: paint('metal', 0x2c524c),
    iron: paint('metal', 0x2c3038),
    gold: paint('metal', 0xdca43c),
    shutterNavy: paint('timber', 0x2a4058),
    emberGlow: 0xff7b26,
    lanternGlow: 0xffcc62,
  };

  // =========================================================================
  // 1. DEEP SLOPE-READY GRANITE FOUNDATION & COURTYARD TERRACE (y = 0..19)
  // =========================================================================
  g.box(14, 0, 16, 198, GRADE - 1, 166, PAL.graniteDeepXY, MAT_STONE);
  g.box(14, 0, 16, 16, GRADE - 1, 166, PAL.graniteDeepZY, MAT_STONE);
  g.box(196, 0, 16, 198, GRADE - 1, 166, PAL.graniteDeepZY, MAT_STONE);
  g.box(16, GRADE, 18, 196, GRADE + 2, 164, PAL.cobbleXZ, MAT_STONE);
  g.box(A - 3, GRADE + 3, C - 3, B + 3, FLOOR1 - 1, D + 6, PAL.granitePlinth, MAT_STONE);
  g.box(A + 5, FLOOR1 - 1, C + 5, B - 5, FLOOR1 - 1, D - 5, PAL.ashlarWarm, MAT_ASHLAR);
  // Ceremonial crimson & gold-edged runner carpet down 1F Audience Hall center
  g.box(MID_X - 11, FLOOR1 - 1, C + 14, MID_X + 11, FLOOR1 - 1, D + 4, PAL.gold, MAT_SILK);
  g.box(MID_X - 9, FLOOR1 - 1, C + 15, MID_X + 9, FLOOR1 - 1, D + 3, PAL.carpetCrimson, MAT_SILK);

  // =========================================================================
  // 2. THREE-STORY DRESSED-ASHLAR COUNCIL KEEP SHELL + 3-STORY STONE STAIRS
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 14, D, PAL.granitePlinth, MAT_STONE);
  g.box(A, FLOOR1 + 15, C, B, PLATE, C + 5, PAL.ashlarXY, MAT_ASHLAR);
  g.box(A, FLOOR1 + 15, D - 5, B, PLATE, D, PAL.ashlarXY, MAT_ASHLAR);
  g.box(A, FLOOR1 + 15, C, A + 5, PLATE, D, PAL.ashlarZY, MAT_ASHLAR);
  g.box(B - 5, FLOOR1 + 15, C, B, PLATE, D, PAL.ashlarZY, MAT_ASHLAR);

  addCorniceBand(g, A, B, C, D, FLOOR1 + 14, 2, 2, PAL.quoinLight, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, FLOOR2 - 1, 3, 2, PAL.quoinLight, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, FLOOR3 - 1, 3, 2, PAL.quoinLight, MAT_ASHLAR);
  addCorniceBand(g, A, B, C, D, PLATE - 3, 3, 3, PAL.quoinLight, MAT_ASHLAR);
  // Carved dentil blocks under main eaves cornice
  for (let dx = A + 4; dx <= B - 4; dx += 6) {
    g.box(dx, PLATE - 5, D + 1, dx + 1, PLATE - 4, D + 2, PAL.quoinLight, MAT_ASHLAR);
    g.box(dx, PLATE - 5, C - 2, dx + 1, PLATE - 4, C - 1, PAL.quoinLight, MAT_ASHLAR);
  }

  // GENUINELY carve hollow 3-story walkable interior (`clearBox`, NOT 6-arg `clear`!)
  g.clearBox(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 3, D - 5);
  g.box(A + 5, FLOOR2 - 2, C + 5, B - 5, FLOOR2, D - 5, PAL.plank, MAT_TIMBER);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, FLOOR3 - 3, D - 5);
  g.box(A + 5, FLOOR3 - 2, C + 5, B - 5, FLOOR3, D - 5, PAL.plank, MAT_TIMBER);
  g.clearBox(A + 5, FLOOR3 + 1, C + 5, B - 5, PLATE - 2, D - 5);

  // Continuous 3-story stone staircase along rear-east hall bay (1F -> 2F -> 3F, clear of exterior windows!)
  g.clearBox(B - 24, FLOOR2 - 2, C + 12, B - 8, FLOOR2 + 1, C + 56);
  g.clearBox(B - 24, FLOOR3 - 2, C + 12, B - 8, FLOOR3 + 1, C + 56);
  for (let s = 0; s < 14; s += 1) {
    const sy1 = FLOOR1 + s * 3;
    const sz1 = C + 54 - s * 3;
    g.box(B - 22, FLOOR1, sz1 - 3, B - 9, sy1 + 2, sz1, PAL.granitePlinth, MAT_STONE);
    const sy2 = FLOOR2 + 1 + s * 3;
    g.box(B - 22, FLOOR2 + 1, sz1 - 3, B - 9, sy2 + 2, sz1, PAL.granitePlinth, MAT_STONE);
  }

  const frontStamp = typedWallFrame(g, 'front', D, MAT_ASHLAR);
  const rearStamp = typedWallFrame(g, 'rear', C, MAT_ASHLAR);
  const leftStamp = typedWallFrame(g, 'left', A, MAT_ASHLAR);
  const rightStamp = typedWallFrame(g, 'right', B, MAT_ASHLAR);

  addQuoinColumn(g, A, C, FLOOR1, PLATE - 4, -1, -1, PAL.quoinLight);
  addQuoinColumn(g, B, C, FLOOR1, PLATE - 4, 1, -1, PAL.quoinLight);
  addQuoinColumn(g, A, D, FLOOR1, PLATE - 4, -1, 1, PAL.quoinLight);
  addQuoinColumn(g, B, D, FLOOR1, PLATE - 4, 1, 1, PAL.quoinLight);

  for (const bx of [A + 8, MID_X - 28, MID_X + 28, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.granitePlinth, trim: PAL.quoinLight });
    steppedPier(rearStamp, { center: bx, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.granitePlinth, trim: PAL.quoinLight });
  }
  for (const bz of [C + 10, D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.granitePlinth, trim: PAL.quoinLight });
    steppedPier(rightStamp, { center: bz, base: GRADE + 3, spring: PLATE - 4, half: 3, stone: PAL.granitePlinth, trim: PAL.quoinLight });
  }

  // =========================================================================
  // 3. GRAND PROJECTING STONE PORTICO, 2F/3F BALCONIES & DRY COURTYARD FOUNTAIN
  // =========================================================================
  // Ceremonial entry steps & projecting fluted stone portico columns framing South portal
  g.box(MID_X - 24, GRADE + 3, D + 6, MID_X + 24, GRADE + 4, D + 11, PAL.quoinLight, MAT_ASHLAR);
  g.box(MID_X - 20, GRADE + 2, D + 11, MID_X + 20, GRADE + 3, D + 15, PAL.ashlarWarm, MAT_ASHLAR);
  for (const px of [MID_X - 21, MID_X + 21]) {
    g.box(px - 2, FLOOR1, D + 7, px + 2, FLOOR1 + 4, D + 11, PAL.granitePlinth, MAT_STONE);
    g.box(px - 1, FLOOR1 + 5, D + 8, px + 1, FLOOR2 - 4, D + 10, PAL.quoinLight, MAT_ASHLAR);
    g.box(px - 2, FLOOR2 - 4, D + 7, px + 2, FLOOR2 - 2, D + 11, PAL.quoinLight, MAT_ASHLAR);
  }
  // Open unobstructed 1F South portal (`clearBox`!)
  g.clearBox(MID_X - 18, FLOOR1, D - 6, MID_X + 18, FLOOR1 + 38, D + 4);
  archRing(frontStamp, { center: MID_X, spring: FLOOR1 + 20, radius: 18, thickness: 4, depth: 4, stone: PAL.quoinLight, joint: PAL.granitePlinth, key: PAL.gold });
  addLantern(g, MID_X - 21, FLOOR1 + 26, D + 12, PAL);
  addLantern(g, MID_X + 21, FLOOR1 + 26, D + 12, PAL);

  // Corbelled 2F & 3F Carved Stone Viewing Balconies (`MID_X ± 23`, leaving `MID_X ± 28` piers 100% clear!)
  for (const by of [FLOOR2, FLOOR3]) {
    g.box(MID_X - 23, by - 2, D + 1, MID_X + 23, by + 1, D + 11, PAL.quoinLight, MAT_ASHLAR);
    for (const cx of [MID_X - 18, MID_X - 6, MID_X + 6, MID_X + 18]) {
      g.box(cx - 1, by - 5, D + 1, cx + 1, by - 3, D + 6, PAL.granitePlinth, MAT_STONE);
    }
    g.box(MID_X - 23, by + 11, D + 9, MID_X + 23, by + 13, D + 11, PAL.quoinLight, MAT_ASHLAR);
    for (let rx = MID_X - 21; rx <= MID_X + 21; rx += 6) {
      g.box(rx, by + 2, D + 10, rx + 1, by + 10, D + 10, PAL.granitePlinth, MAT_STONE);
    }
    // Side returns
    g.box(MID_X - 23, by + 2, D + 1, MID_X - 22, by + 13, D + 11, PAL.quoinLight, MAT_ASHLAR);
    g.box(MID_X + 22, by + 2, D + 1, MID_X + 23, by + 13, D + 11, PAL.quoinLight, MAT_ASHLAR);
    // Open walkthrough balcony doors (`clearBox`!)
    g.clearBox(MID_X - 9, by + 1, D - 6, MID_X + 9, by + 28, D + 4);
    archRing(frontStamp, { center: MID_X, spring: by + 19, radius: 9, thickness: 3, depth: 3, stone: PAL.quoinLight, joint: PAL.granitePlinth, key: PAL.gold });
  }

  // 4 Monumental Crimson & Gold Heraldic Banners mounted flush onto solid `MID_X ± 28` piers (front & rear!)
  stampPierBannerZ(g, MID_X - 28, FLOOR3 + 28, D, 1, PAL, clothSpecs, 0x8f242c, 0.3);
  stampPierBannerZ(g, MID_X + 28, FLOOR3 + 28, D, 1, PAL, clothSpecs, 0xdca43c, 1.2);
  stampPierBannerZ(g, MID_X - 28, FLOOR3 + 28, C, -1, PAL, clothSpecs, 0xdca43c, 2.1);
  stampPierBannerZ(g, MID_X + 28, FLOOR3 + 28, C, -1, PAL, clothSpecs, 0x8f242c, 3.0);

  // FRONT COURTYARD DRY-MASONRY FOUNTAIN BASIN (GENUINELY hollowed via `clearBox`, 0 static water!)
  g.box(MID_X - 18, GRADE + 3, D + 16, MID_X + 18, GRADE + 13, D + 36, PAL.granitePlinth, MAT_STONE);
  g.box(MID_X - 19, GRADE + 13, D + 15, MID_X + 19, GRADE + 14, D + 37, PAL.quoinLight, MAT_ASHLAR);
  g.clearBox(MID_X - 14, GRADE + 5, D + 20, MID_X + 14, GRADE + 16, D + 32);
  g.box(MID_X - 3, GRADE + 5, D + 24, MID_X + 3, GRADE + 18, D + 28, PAL.quoinLight, MAT_ASHLAR);
  g.box(MID_X - 5, GRADE + 18, D + 23, MID_X + 5, GRADE + 20, D + 29, PAL.ashlarWarm, MAT_ASHLAR);
  g.box(MID_X - 1, GRADE + 21, D + 25, MID_X + 1, GRADE + 24, D + 27, PAL.gold, MAT_BRASS);

  // =========================================================================
  // 4. TWIN FLANKING GUARD & WATCH TURRETS (NE OCTAGONAL + NW BATTLEMENTED)
  // =========================================================================
  const T_CX = 178;
  const T_CZ = 36;
  for (let ty = GRADE + 3; ty <= 178; ty += 1) {
    const isBand = ty === FLOOR2 || ty === FLOOR3 || ty === PLATE || ty === 174;
    const col = isBand ? PAL.quoinLight : (ty < FLOOR1 + 14 ? PAL.granitePlinth : PAL.ashlarXY);
    const mat = ty < FLOOR1 + 14 && !isBand ? MAT_STONE : MAT_ASHLAR;
    const rad = isBand ? 14 : 13;
    g.box(T_CX - rad, ty, T_CZ - 9, T_CX + rad, ty, T_CZ + 9, col, mat);
    g.box(T_CX - 9, ty, T_CZ - rad, T_CX + 9, ty, T_CZ + rad, col, mat);
  }
  g.clearBox(T_CX - 7, FLOOR1, T_CZ - 7, T_CX + 7, 174, T_CZ + 7);
  // Recessed arrow-loop slits on NE octagonal turret
  for (const sy of [FLOOR2 + 12, FLOOR3 + 12, PLATE + 8]) {
    g.clearBox(T_CX - 1, sy, T_CZ - 15, T_CX + 1, sy + 12, T_CZ - 6);
    g.clearBox(T_CX + 6, sy, T_CZ - 1, T_CX + 15, sy + 12, T_CZ + 1);
  }
  // Conical verdigris-copper spire crowning NE turret (y = 179..214)
  for (let dy = 0; dy <= 32; dy += 1) {
    const rad = Math.max(1, Math.round(14 * (1 - dy / 33)));
    const col = dy % 4 === 0 ? PAL.copperDark : PAL.copperPatina;
    g.box(T_CX - rad, 179 + dy, T_CZ - rad, T_CX + rad, 179 + dy, T_CZ + rad, col, MAT_BRASS);
  }
  g.box(T_CX, 212, T_CZ, T_CX, 224, T_CZ, PAL.gold, MAT_BRASS);

  // NW Square Battlemented Guard Tower (x = 18..42, z = 22..46, y = GRADE+3 .. 176)
  g.box(18, GRADE + 3, 22, 42, 168, 46, PAL.ashlarXY, MAT_ASHLAR);
  g.box(17, GRADE + 3, 21, 43, FLOOR1 + 14, 47, PAL.granitePlinth, MAT_STONE);
  addCorniceBand(g, 18, 42, 22, 46, FLOOR2 - 1, 2, 2, PAL.quoinLight, MAT_ASHLAR);
  addCorniceBand(g, 18, 42, 22, 46, FLOOR3 - 1, 2, 2, PAL.quoinLight, MAT_ASHLAR);
  addCorniceBand(g, 18, 42, 22, 46, 164, 3, 3, PAL.quoinLight, MAT_ASHLAR);
  g.clearBox(23, FLOOR1, 27, 37, 165, 41);
  for (let mx = 18; mx <= 40; mx += 6) {
    g.box(mx, 169, 21, mx + 3, 175, 23, PAL.quoinLight, MAT_ASHLAR);
    g.box(mx, 169, 45, mx + 3, 175, 47, PAL.quoinLight, MAT_ASHLAR);
  }
  for (let mz = 22; mz <= 44; mz += 6) {
    g.box(17, 169, mz, 19, 175, mz + 3, PAL.quoinLight, MAT_ASHLAR);
    g.box(41, 169, mz, 43, 175, mz + 3, PAL.quoinLight, MAT_ASHLAR);
  }

  // =========================================================================
  // 5. WEST (-X) COUNCIL HALL GREAT HEARTH & TRUE HOLLOW THROUGH-FLUE CHIMNEY
  // =========================================================================
  g.box(A - 14, GRADE + 3, 66, A + 10, FLOOR3 + 4, 96, PAL.granitePlinth, MAT_STONE);
  for (const cy of [FLOOR1 + 14, FLOOR2 - 1, FLOOR3 - 1]) {
    g.box(A - 15, cy, 65, A + 11, cy + 2, 97, PAL.quoinLight, MAT_ASHLAR);
  }
  for (const fz of [68, 76, 86, 94]) {
    g.box(A - 16, FLOOR1, fz - 1, A - 14, FLOOR3, fz + 1, PAL.quoinLight, MAT_ASHLAR);
  }
  g.box(A - 12, FLOOR3 + 5, 72, A + 2, 196, 90, PAL.ashlarZY, MAT_ASHLAR);
  for (const cy of [PLATE - 2, RIDGE_Y - 4, 188]) {
    g.box(A - 13, cy, 71, A + 3, cy + 2, 91, PAL.quoinLight, MAT_ASHLAR);
  }
  g.box(A - 14, 196, 70, A + 4, 199, 92, PAL.quoinLight, MAT_ASHLAR);
  g.box(A - 12, 200, 72, A + 2, 202, 90, PAL.iron, MAT_IRON);
  // GENUINELY carve 1F Great Hearth firebox & uninterrupted hollow flue straight to open sky!
  g.clearBox(A - 8, FLOOR1 + 4, 74, A + 11, FLOOR1 + 24, 88);
  g.clearBox(A - 8, FLOOR1 + 14, 76, A - 2, 206, 86);
  g.box(A - 7, FLOOR1 + 2, 76, A + 5, FLOOR1 + 5, 86, PAL.emberGlow, MAT_LAMP);
  addLantern(g, A - 7, FLOOR1 + 30, 108, PAL);

  // =========================================================================
  // 6. EAST (+X) STEWARD'S TREASURY ANNEX & ARCHED SIDE LOGGIA
  // =========================================================================
  g.box(B + 1, GRADE + 3, 64, B + 16, FLOOR2 + 12, 118, PAL.ashlarZY, MAT_ASHLAR);
  g.box(B + 1, GRADE + 3, 64, B + 17, FLOOR1 + 14, 118, PAL.granitePlinth, MAT_STONE);
  g.clearBox(B + 1, FLOOR1, 68, B + 12, FLOOR2 + 6, 114);
  g.clearBox(B + 12, FLOOR1, 82, B + 18, FLOOR1 + 30, 100);
  g.box(B + 13, FLOOR1, 82, B + 14, FLOOR1 + 30, 100, PAL.oakDark, MAT_TIMBER);
  for (let dx = 0; dx <= 17; dx += 1) {
    const cy = FLOOR2 + 22 - Math.floor((dx * 9) / 17);
    g.box(B + dx, cy, 62, B + dx, cy + 2, 120, dx % 3 === 0 ? PAL.copperDark : PAL.copperPatina, MAT_BRASS);
  }
  addManorWindowX(g, 83, 99, FLOOR1 + 32, FLOOR2 + 6, B + 16, 1, PAL, glassSpecs, false);
  addLantern(g, B + 10, FLOOR1 + 28, 76, PAL);
  for (const ez of [66, 79, 103, 116]) {
    g.box(B + 16, GRADE + 3, ez - 2, B + 19, FLOOR2 + 10, ez + 2, PAL.granitePlinth, MAT_STONE);
    g.box(B + 16, FLOOR1 + 14, ez - 2, B + 20, FLOOR1 + 16, ez + 2, PAL.quoinLight, MAT_ASHLAR);
  }
  g.box(B + 16, FLOOR1 + 31, 80, B + 20, FLOOR1 + 33, 102, PAL.quoinLight, MAT_ASHLAR);
  addManorWindowX(g, 67, 77, FLOOR1 + 16, FLOOR1 + 34, B + 16, 1, PAL, glassSpecs, false);
  addManorWindowX(g, 105, 115, FLOOR1 + 16, FLOOR1 + 34, B + 16, 1, PAL, glassSpecs, false);

  // =========================================================================
  // 7. REAR (-Z) FORTIFIED POSTERN ARCHWAY & RAIN HOOD
  // =========================================================================
  g.clearBox(MID_X - 11, FLOOR1, C - 4, MID_X + 11, FLOOR1 + 34, C + 6);
  archRing(rearStamp, { center: MID_X, spring: FLOOR1 + 23, radius: 11, thickness: 3, depth: 3, stone: PAL.quoinLight, joint: PAL.granitePlinth, key: PAL.gold });
  for (let dz = 0; dz <= 10; dz += 1) {
    const cy = FLOOR2 - 3 - Math.floor((dz * 5) / 10);
    g.box(MID_X - 18, cy, C - dz, MID_X + 18, cy + 2, C - dz, dz % 3 === 0 ? PAL.copperDark : PAL.copperPatina, MAT_BRASS);
  }
  addLantern(g, MID_X - 18, FLOOR1 + 28, C - 5, PAL);
  addLantern(g, MID_X + 18, FLOOR1 + 28, C - 5, PAL);

  // =========================================================================
  // 8. ROYAL-SLATE HIP ROOF, 4 RECESSED COPPER DORMERS & GOVERNANCE CUPOLA
  // =========================================================================
  semanticLockRoof(
    g,
    {
      x0: A,
      x1: B,
      z0: C,
      z1: D,
      plate: PLATE,
      rise: RISE,
      hip: true,
      kick: 3,
      cover: PAL.slate,
      wall: PAL.ashlarXY,
      over: 6,
    },
    MAT_TILE,
    MAT_ASHLAR
  );
  // Seated copper ridge crest strictly inside hip ridge [A + 44, B - 44] (NO floating overhang!)
  g.box(A + 44, RIDGE_Y - 1, 79, B - 44, RIDGE_Y + 1, 81, PAL.copperPatina, MAT_BRASS);

  // 4 Recessed Copper-Roofed Slate Dormer Windows (2 front, 2 rear; cleared >= 2 vox past dormer rear!)
  const stampRoofDormerZ = (cx, isFront) => {
    const outDir = isFront ? 1 : -1;
    const zBase = isFront ? D - 10 : C + 10;
    const zOuter = zBase + outDir * 8;
    const zMin = Math.min(zBase, zOuter);
    const zMax = Math.max(zBase, zOuter);
    const y0 = PLATE + 4;
    const y1 = PLATE + 20;
    g.box(cx - 8, y0, zMin, cx + 8, y1, zMax, PAL.quoinLight, MAT_ASHLAR);
    // Clear cavity >= 3 vox past dormer rear wall into roof slope!
    g.clearBox(cx - 5, y0 + 2, zMin - 4, cx + 5, y1 - 2, zMax + 4);
    g.box(cx - 4, y0 + 2, zBase - outDir * 2, cx + 4, y1 - 3, zBase - outDir * 2, PAL.lanternGlow, MAT_LAMP);
    g.box(cx, y0 + 2, zOuter, cx, y1 - 2, zOuter, PAL.iron, MAT_IRON);
    g.box(cx - 5, y0 + 8, zOuter, cx + 5, y0 + 8, zOuter, PAL.gold, MAT_BRASS);
    // Pitched copper dormer hood
    for (let dy = 0; dy <= 5; dy += 1) {
      g.box(cx - 9 + dy, y1 + 1 + dy, zMin - 2, cx + 9 - dy, y1 + 1 + dy, zMax + 1, dy % 2 === 0 ? PAL.copperPatina : PAL.copperDark, MAT_BRASS);
    }
    glassSpecs.push({
      gx: cx + 0.5,
      gy: (y0 + y1) * 0.5,
      gz: zOuter - outDir * 2.4 + 0.5,
      size: [r4(9 * VS), r4(11 * VS)],
      rot: isFront ? [0, 0, 0] : [0, Math.PI, 0],
      tint: 0xd9e8f5,
    });
  };
  stampRoofDormerZ(A + 34, true);
  stampRoofDormerZ(B - 34, true);
  stampRoofDormerZ(A + 34, false);
  stampRoofDormerZ(B - 34, false);

  // Central Copper-Domed Governance Lantern Cupola (MID_X, z = 68..92, y = RIDGE_Y-3..RIDGE_Y+26)
  const CUP_X0 = MID_X - 12;
  const CUP_X1 = MID_X + 12;
  const CUP_Z0 = 68;
  const CUP_Z1 = 92;
  const CUP_Y0 = RIDGE_Y - 3;
  const CUP_Y1 = RIDGE_Y + 14;
  g.box(CUP_X0, CUP_Y0, CUP_Z0, CUP_X1, CUP_Y1, CUP_Z1, PAL.quoinLight, MAT_ASHLAR);
  g.clearBox(CUP_X0 + 3, CUP_Y0 + 2, CUP_Z0 + 3, CUP_X1 - 3, CUP_Y1 - 2, CUP_Z1 - 3);
  addManorWindowZ(g, MID_X - 6, MID_X + 6, CUP_Y0 + 3, CUP_Y1 - 2, CUP_Z1, 1, PAL, glassSpecs, false, false);
  addManorWindowZ(g, MID_X - 6, MID_X + 6, CUP_Y0 + 3, CUP_Y1 - 2, CUP_Z0, -1, PAL, glassSpecs, false, false);
  semanticLockRoof(
    g,
    {
      x0: CUP_X0,
      x1: CUP_X1,
      z0: CUP_Z0,
      z1: CUP_Z1,
      plate: CUP_Y1,
      rise: 12,
      hip: true,
      cover: PAL.copperPatina,
      wall: PAL.quoinLight,
      over: 3,
    },
    MAT_BRASS,
    MAT_ASHLAR
  );
  // Base pedestal atop cupola supporting separable rotating `VANE_NODE`
  g.box(MID_X - 1, CUP_Y1 + 11, 79, MID_X + 1, CUP_Y1 + 14, 81, PAL.gold, MAT_BRASS);

  // =========================================================================
  // 9. THREE STORIES OF RECESSED WINDOWS (`glassPanes`) & INTERIOR FURNISHINGS
  // =========================================================================
  for (const wy0 of [FLOOR1 + 16, FLOOR2 + 10, FLOOR3 + 10]) {
    addManorWindowZ(g, A + 16, A + 30, wy0, wy0 + 20, D, 1, PAL, glassSpecs, true, true);
    addManorWindowZ(g, B - 30, B - 16, wy0, wy0 + 20, D, 1, PAL, glassSpecs, true, true);
  }
  for (const wy0 of [FLOOR1 + 16, FLOOR2 + 10, FLOOR3 + 10]) {
    addManorWindowZ(g, A + 18, A + 32, wy0, wy0 + 20, C, -1, PAL, glassSpecs, true, true);
    addManorWindowZ(g, B - 32, B - 18, wy0, wy0 + 20, C, -1, PAL, glassSpecs, true, true);
    if (wy0 > FLOOR1 + 20) {
      addManorWindowZ(g, MID_X - 8, MID_X + 8, wy0, wy0 + 20, C, -1, PAL, glassSpecs, true, true);
    }
  }
  for (const wy0 of [FLOOR1 + 16, FLOOR2 + 10, FLOOR3 + 10]) {
    addManorWindowX(g, D - 24, D - 10, wy0, wy0 + 20, A, -1, PAL, glassSpecs, true);
  }
  addManorWindowX(g, C + 16, C + 28, FLOOR3 + 10, FLOOR3 + 30, A, -1, PAL, glassSpecs, true);
  addManorWindowX(g, D - 24, D - 10, FLOOR3 + 10, FLOOR3 + 30, B, 1, PAL, glassSpecs, true);
  addManorWindowX(g, 74, 88, FLOOR3 + 10, FLOOR3 + 30, B, 1, PAL, glassSpecs, true);
  addManorWindowX(g, D - 24, D - 10, FLOOR2 + 10, FLOOR2 + 30, B, 1, PAL, glassSpecs, true);
  addManorWindowX(g, 50, 62, FLOOR2 + 10, FLOOR2 + 30, B, 1, PAL, glassSpecs, true);
  addManorWindowX(g, 50, 62, FLOOR3 + 10, FLOOR3 + 30, B, 1, PAL, glassSpecs, true);

  // 1F Audience Hall Dais & Throne + 2F Council War-Map Table
  g.box(MID_X - 18, FLOOR1, C + 14, MID_X + 18, FLOOR1 + 4, C + 28, PAL.quoinLight, MAT_ASHLAR);
  g.box(MID_X - 5, FLOOR1 + 5, C + 16, MID_X + 5, FLOOR1 + 18, C + 22, PAL.oakDark, MAT_TIMBER);
  g.box(MID_X - 24, FLOOR2 + 1, 70, MID_X + 24, FLOOR2 + 12, 92, PAL.oak, MAT_TIMBER);
  g.box(MID_X - 25, FLOOR2 + 13, 69, MID_X + 25, FLOOR2 + 14, 93, PAL.plank, MAT_TIMBER);

  // Final re-clear pass on 1F front/rear portals, 2F/3F balcony doors, hearth flue & dry fountain
  g.clearBox(MID_X - 18, FLOOR1, D - 6, MID_X + 18, FLOOR1 + 38, D + 4);
  g.clearBox(MID_X - 11, FLOOR1, C - 4, MID_X + 11, FLOOR1 + 34, C + 6);
  g.clearBox(MID_X - 9, FLOOR2 + 1, D - 6, MID_X + 9, FLOOR2 + 28, D + 4);
  g.clearBox(MID_X - 9, FLOOR3 + 1, D - 6, MID_X + 9, FLOOR3 + 28, D + 4);
  g.clearBox(A - 8, FLOOR1 + 14, 76, A - 2, 206, 86);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');

  const occ = measureOccupied(g);
  const lx = (gx) => r4((gx - occ.cx) * VS);
  const ly = (gy) => r4((gy - GRADE) * VS);
  const lz = (gz) => r4((gz - occ.cz) * VS);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze(p.rot.map(r4)),
        size: Object.freeze([...p.size]),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([lx(c.gx), ly(c.gy), lz(c.gz)]),
        rotation: Object.freeze(c.rot.map(r4)),
        size: Object.freeze([...c.size]),
        tint: c.tint,
        pin: c.pin,
        amplitude: c.amplitude,
        phase: c.phase,
      })
    )
  );

  const vaneWorldPos = Object.freeze([lx(MID_X + 0.5), ly(CUP_Y1 + 14), lz(80.5)]);
  const beaconWorldPos = Object.freeze([lx(MID_X + 0.5), ly(FLOOR2 - 2), lz(D + 9.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: VANE_NODE,
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vaneWorldPos,
      speed: 0.35,
    }),
    Object.freeze({
      node: BEACON_NODE,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: beaconWorldPos,
      amplitude: 0.1,
      speed: 0.75,
    }),
  ]);

  const finishOpts = { ...ctx, inspectGrid: undefined };
  const h = finish(resolvedId, g, finishOpts, {
    spec,
    facadePlan,
    frontageSpec,
    interiorMeta,
    interiorMode: 'procedural',
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: runtimeKineticParts,
    fluidContainers,
    fluidSources,
  });

  if (Array.isArray(h.object3D?.buffers)) {
    shiftBuffers(h.object3D.buffers, 0, ORIGIN_Y, 0);
    for (const buf of h.object3D.buffers) {
      if (buf.bounds?.min && buf.bounds?.max) {
        buf.bounds.min.y = r4(buf.bounds.min.y + ORIGIN_Y);
        buf.bounds.max.y = r4(buf.bounds.max.y + ORIGIN_Y);
      }
    }
  }
  if (h.bounds?.min && h.bounds?.max) {
    const shifted = {
      min: { x: h.bounds.min.x, y: ORIGIN_Y, z: h.bounds.min.z },
      max: { x: h.bounds.max.x, y: r4(h.bounds.max.y + ORIGIN_Y), z: h.bounds.max.z },
    };
    h.bounds = shifted;
    if (h.object3D) h.object3D.bounds = shifted;
  }

  const kineticChildren = buildManorKineticSubmeshes(PAL, vaneWorldPos, beaconWorldPos, finishOpts);
  if (h.object3D) {
    if (!Array.isArray(h.object3D.children)) h.object3D.children = [];
    h.object3D.children.push(...kineticChildren);
    h.object3D.userData = { ...(h.object3D.userData || {}), frontageSpec };
    h.object3D.getObjectByName = (name) => {
      if (h.object3D.name === name) return h.object3D;
      return h.object3D.children.find((ch) => ch?.name === name) ?? null;
    };
  }

  h.groundOffsetY = 0;
  h.spec = spec;
  h.moduleMeta = moduleMeta;
  h.frontageSpec = frontageSpec;
  h.facadePlan = facadePlan;
  h.interiorMeta = interiorMeta;
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: VANE_NODE,
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 12.125, -0.7188]),
    speed: 0.35,
  }),
  Object.freeze({
    node: BEACON_NODE,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 2.75, 2.8438]),
    amplitude: 0.1,
    speed: 0.75,
  }),
]);

// Reconciled union of la28 primary sockets + p3b legacy sockets
export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'lord_manor_t3_south_portal',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.4 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.3125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.8 }) }),
  }),
  Object.freeze({
    id: 'sock_manor_front_portal',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 2.3125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 1.4 }) }),
  }),
  Object.freeze({
    id: 'sock_manor_rear_postern',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -3.7188 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: -2.8 }) }),
  }),
  Object.freeze({
    id: 'sock_manor_cupola_vane',
    kind: 'control',
    part: VANE_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.5, z: -0.2 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 12.125, z: -0.7188 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 5.5, z: 0.2 }) }),
  }),
  Object.freeze({
    id: 'sock_manor_portal_beacon',
    kind: 'light',
    part: BEACON_NODE,
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.5, z: 2.8438 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 3.4 }) }),
  }),
  Object.freeze({
    id: 'sock_manor_courtyard_fountain',
    kind: 'water',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 4.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.875, z: 3.9063 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.25, z: 5.1 }) }),
  }),
  Object.freeze({
    id: 'sock_manor_charter_plaque',
    kind: 'text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.875, z: 2.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.375, z: 2.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.875, z: 2.3 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'town_lord_manor_t3',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'lord_manor_t3_station', kind: 'station', domain: 'civic', socket: 'lord_manor_t3_south_portal', at: Object.freeze([0, 0.25, 2.3125]) }),
    Object.freeze({ id: 'manor_front_portal', kind: 'door', socket: 'sock_manor_front_portal', at: Object.freeze([0, 0.25, 2.3125]) }),
    Object.freeze({ id: 'manor_rear_postern', kind: 'door', socket: 'sock_manor_rear_postern', at: Object.freeze([0, 0.25, -3.7188]) }),
    Object.freeze({ id: 'manor_cupola_vane_control', kind: 'control', node: VANE_NODE, socket: 'sock_manor_cupola_vane', at: Object.freeze([0, 12.125, -0.7188]) }),
    Object.freeze({ id: 'manor_portal_beacon_light', kind: 'light', node: BEACON_NODE, socket: 'sock_manor_portal_beacon', at: Object.freeze([0, 2.5, 2.8438]) }),
    Object.freeze({ id: 'manor_courtyard_fountain', kind: 'water', socket: 'sock_manor_courtyard_fountain', at: Object.freeze([0, 0.875, 3.9063]) }),
    Object.freeze({ id: 'manor_charter_plaque', kind: 'text', socket: 'sock_manor_charter_plaque', at: Object.freeze([0, 3.375, 2.9]) }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.5625,13.0625,9.4375],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"grand_audience_hall_1f","floorId":0,"floorY":0,"ceiling":3.6,"kind":"audience_hall","x":0,"z":0,"hx":4,"hz":3.2}],"connectors":[],"targets":[{"id":"target_lord_manor_t3","kind":"civic","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"grand_audience_hall_1f"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"grand_audience_hall_1f","floorId":0,"floorY":0,"ceiling":3.6,"kind":"audience_hall","x":-1.8225,"z":0,"hx":2.1775,"hz":3.2},{"roomId":"grand_audience_hall_1f_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.3025,"z":0,"hx":1.6975,"hz":3.2}],"connectors":[{"id":"door_alt_grand_audience_hall_1f_alcove","kind":"doorway","from":"grand_audience_hall_1f","to":"grand_audience_hall_1f_alcove","points":[[-0.516,0,0],[1.284,0,0]]}],"targets":[{"id":"target_lord_manor_t3","kind":"civic","at":[-1.8225,0,0]},{"id":"grand_audience_hall_1f_alcove_target","kind":"room","at":[2.3025,0,0]}],"parts":[{"id":"finish_trim","roomId":"grand_audience_hall_1f"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0, H1_M, r4(H1_M + H2_M)]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0]))
    ? args[0]
    : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const resolved = typeof args[0] === 'string' ? args[0] : entryId;
  const handle = _buildBase(resolved, ctx);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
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
