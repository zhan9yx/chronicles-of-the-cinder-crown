/**
 * @file src/content/packs/cultures/concord_emerald_bough/la31_eb_bld_canopy_herb_tea_house.js
 * Unified Single Gold Version (Batch L2-Arch #24) — Whitebirch Capital / Concord of the Emerald Bough:
 * `c3_eb_bld_canopy_herb_tea_house` (林冠草药茶屋 / Canopy Vine-Arch Starlight Herb Tea House).
 *
 * Craft & Engineering Guarantees:
 * - Zero `matte_voxel` and zero undeclared material keys (100% canonical semantic keys:
 *   `stone`, `ashlar`, `plaster`, `timber`, `endgrain`, `tile`, `foliage`, `silk`,
 *   `fabric`, `metal`, `forged_metal`, `brass`, `glaze`, `emissive_lamp`).
 * - Fixes all legacy 6-arg `g.clear(...)` calls with `g.clearBox(...)` so the 2-story interior,
 *   dual arched portals (+Z veranda & +X pergola), 16 botanical lattice arched windows, West
 *   charcoal hearth + uninterrupted hollow through-flue, solid cedar staircase, and East dry
 *   spring tea-rinsing stone trough are 100% genuinely carved and walkable.
 * - Graceful sylvan Whitebirch craft: deep slope-ready mossy root-stone plinth (`GRADE = 16`,
 *   `minY = -1.0m`), twisting living heartwood root buttresses, orthogonal warm moon-stone
 *   plaster, curved upturned emerald leaf-tile roof with exposed heartwood rafter tails &
 *   moon-silver lotus spire, botanical hanging jade lanterns, rattan tea terrace & herb bundles.
 * - Zero occluded glass (`0/16`): flush moon-silver mullions at `d = 0`, recessed `glassPanes`
 *   strictly below `springY - 1` at `d = -2.8`, warm interior glow behind panes at `d = -5`.
 * - Solid-post-backed Emerald Bough silk tea banners (`rod -> moon-silver/brass collars`,
 *   `gy = rodY - banH * 0.5`, `0` floating, `0` clipping, `0` dropped).
 * - 100% dry closed-shell stone tea-rinsing trough (`0` static water voxels, `fluidContainers`
 *   + `fluidSources`), 2 separable compact `VoxelCraftGrid` kinetic submeshes
 *   (`teahouse_moon_windchime`, `teahouse_herb_sign`), reconciled `la31 + p3b` socket/port union
 *   with exact `storageProfile.slots === 12`, `roomKit`, and 10-field `frontageSpec` on all 5 sites.
 *
 * Strict hygiene: zero Unicode emoji, zero spaced middle-dot, zero external IP names,
 * zero smooth Three.js primitives, zero `three` imports.
 */

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, lockRoof, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_eb_bld_canopy_herb_tea_house';
export const entryId = id;

const VS = 1 / 16; // 0.0625m exact building craft pitch
const DIM_X = 204;
const DIM_Y = 180;
const DIM_Z = 168;
const GRADE = 16; // 1.00m slope-ready mossy root-stone foundation skirt -> minY = -1.0m
const ORIGIN_Y = -(GRADE * VS);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_PLASTER = 'plaster';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_TILE = 'tile';
const MAT_FOLIAGE = 'foliage';
const MAT_SILK = 'silk';
const MAT_FABRIC = 'fabric';
const MAT_METAL = 'metal';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_GLAZE = 'glaze';
const MAT_LAMP = 'emissive_lamp';

const CHIME_KEY = 'teahouse_moon_windchime';
const SIGN_KEY = 'teahouse_herb_sign';

const A = 32;
const B = 154;
const C = 30;
const D = 122;
const MID_X = 93;
const FLOOR1 = 21;
const FLOOR2 = 66;
const PLATE = 104;
const RISE = 34;
const RIDGE_Y = PLATE + RISE;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const H1_M = r4((FLOOR2 - FLOOR1) * VS); // 2.8125m
const H2_M = r4((PLATE - FLOOR2) * VS); // 2.375m

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  mid: MID_X,
  grade: GRADE,
  plate: PLATE,
  stories: 2,
  floors: 2,
});

// Dry-masonry spring-fed tea-rinsing stone trough under East vine pergola (0 static water voxels!)
// Occupied footprint symmetric X: 16..186 (center 101.5), Z: 20..146 (center 83.5)
// Inner dry cavity: x = 166..176, y = 20..26, z = 90..104 -> local X: 4.0313..4.6563, Y: 0.25..0.625, Z: 0.4063..1.2813
const TEA_SPRING_BASIN = Object.freeze({
  id: 'canopy_teahouse_spring_rinse_basin',
  kind: 'dry_masonry_tea_rinse_trough',
  floorY: 0.25,
  rimY: 0.625,
  waterLevelY: 0.5,
  centerMeters: Object.freeze([4.3438, 0.4375, 0.8438]),
  sizeMeters: Object.freeze([0.625, 0.375, 0.875]),
  boundsMeters: Object.freeze({
    minX: 4.0313,
    maxX: 4.6563,
    minY: 0.25,
    maxY: 0.625,
    minZ: 0.4063,
    maxZ: 1.2813,
  }),
  inletMeters: Object.freeze({ x: 3.9688, y: 0.9375, z: 0.8438, width: 0.1875, direction: '+X' }),
  outletMeters: Object.freeze({ x: 4.7188, y: 0.5, z: 0.8438, width: 0.1875, direction: '+X' }),
  bakedWaterVoxels: 0,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c3_eb_bld_canopy_herb_tea_house_basin',
    kind: 'dry_masonry_tea_rinse_trough',
    closedShell: true,
    dryShell: true,
    initialMass: 0,
    capacityL: 240,
    spillRimY: 0.625,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'c3_eb_bld_canopy_herb_tea_house_basin_open_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 4.3438, y: 0.625, z: 0.8438 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.3125,
      }),
      Object.freeze({
        id: 'c3_eb_bld_canopy_herb_tea_house_spout_inlet',
        kind: 'inlet',
        localPos: Object.freeze({ x: 3.9688, y: 0.9375, z: 0.8438 }),
        normal: Object.freeze({ x: 1, y: 0, z: 0 }),
        radiusM: 0.0625,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'canopy_teahouse_bamboo_spout_pour',
    kind: 'water',
    containerId: 'c3_eb_bld_canopy_herb_tea_house_basin',
    localPos: Object.freeze({ x: 3.9688, y: 0.9375, z: 0.8438 }),
    direction: Object.freeze({ x: 0.45, y: -0.893, z: 0 }),
    flowRateLs: 0.55,
    radiusM: 0.0625,
  }),
]);

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 10.6875,
  depthM: 8.125,
  storeyHeightsM: Object.freeze([H1_M, H2_M]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.5,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'sylvan_vine_arch_tea_veranda',
      planeCoordM: 4.0625,
      normal: Object.freeze([0, 0, 1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'living_heartwood_root_buttress',
    }),
    Object.freeze({
      side: 'right',
      kind: 'east_pergola_tea_garden_terrace',
      planeCoordM: 5.3438,
      normal: Object.freeze([1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'living_heartwood_root_buttress',
    }),
    Object.freeze({
      side: 'left',
      kind: 'west_charcoal_tea_hearth_flank',
      planeCoordM: -5.3438,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 8.125,
      flushFace: false,
      cornerType: 'living_heartwood_root_buttress',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'north_herb_drying_alcove_rear',
      planeCoordM: -4.0625,
      normal: Object.freeze([0, 0, -1]),
      spanM: 10.6875,
      flushFace: false,
      cornerType: 'living_heartwood_root_buttress',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'teahouse_main_entrance',
      at: Object.freeze([0, 0, 3.9125]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 1.875,
      clearHeightM: 2.375,
      thresholdY: 0.3125,
    }),
    Object.freeze({
      socketId: 'sock_pergola_entrance',
      portId: 'door_teahouse_pergola',
      role: 'teahouse_pergola_entrance',
      at: Object.freeze([3.3125, 0.3125, -0.0625]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: 1.5,
      clearHeightM: 2.125,
      thresholdY: 0.3125,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_whitebirch_rootstone_teahouse',
      minX: -5.3438,
      maxX: 5.3438,
      minZ: -4.0625,
      maxZ: 4.0625,
      baseY: ORIGIN_Y,
      topY: 0.3125,
      profile: 'slope_ready_mossy_root_stone_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'whitebirch_root_stone_plinth',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_whitebirch_root_stone',
      semanticMaterial: MAT_STONE,
      yRangeM: Object.freeze([ORIGIN_Y, 1.0625]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'whitebirch_moonstone_plaster',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_whitebirch_moon_plaster',
      semanticMaterial: MAT_PLASTER,
      yRangeM: Object.freeze([1.0625, 5.5]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({
      id: 'fix_teahouse_windchime',
      kind: 'windchime',
      at: Object.freeze([-0.5, 2.75, 3.5]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.375,
    }),
    Object.freeze({
      id: 'fix_teahouse_herb_sign',
      kind: 'hanging_sign',
      at: Object.freeze([2.8125, 2.6875, 3.6875]),
      normal: Object.freeze([0, 0, 1]),
      clearanceM: 2.125,
    }),
    Object.freeze({
      id: 'fix_teahouse_spring_spout',
      kind: 'water_spout',
      at: Object.freeze([3.9688, 0.9375, 0.8438]),
      normal: Object.freeze([1, 0, 0]),
      clearanceM: 0.9375,
    }),
  ]),
});

const FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'west_charcoal_tea_boiling_hearth',
      roomId: 'canopy_tea_parlor_1f',
      positionMeters: Object.freeze([-4.6875, 0.875, -0.75]),
      flueExitMeters: Object.freeze([-4.8125, 8.25, -0.75]),
      throughFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'canopy_herb_tea_house',
  name: '林冠草药茶屋',
  nameZh: '林冠草药茶屋',
  nameEn: 'Canopy Vine-Arch Starlight Herb Tea House',
  lore: '翠枝盟约林冠步道旁的盘根活木草药茶屋，弧形青苔叶瓦飞檐下垂挂干草药束、星露玉灯与月银风铃，月银琉璃花窗映出星露柔光，室内煮茶炭炉贯通垂直烟道直达叶顶铜烟帽，东翼藤编露台置干砌引泉洗茶石槽。',
  category: 'building',
  domain: 'cultures',
  baseClass: 'ArchitecturalMassingAndDecayBase',
  polityId: 'concord_emerald_bough',
  buildingRole: 'canopy_herb_tea_house',
  massingTopology: 'L_wing',
  stories: 2,
  floors: 2,
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  grade: GRADE,
  plate: PLATE,
  minY: ORIGIN_Y,
  doorClearWidthM: 1.875,
  waterBasin: TEA_SPRING_BASIN,
  facilities: FACILITIES,
  frontageSpec,
  fluidContainers,
  fluidSources,
  tags: Object.freeze(['cultures', 'concord_emerald_bough', 'building', 'L_wing', 'tea_house', 'canopy_herb']),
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
  assetId: entryId,
  interiorMode: 'procedural',
  interiorRoomType: 'tea_house',
  stories: 2,
  floors: Object.freeze([0, H1_M]),
  walkable: true,
  storyHeightsMeters: Object.freeze([H1_M, H2_M]),
  doorBaseY: 0.3125,
  doorClearanceMeters: Object.freeze({ width: 1.875, height: 2.375 }),
  waterBasins: Object.freeze([TEA_SPRING_BASIN]),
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
    plate: PLATE,
    rise: RISE,
    doorHalf: 15,
    doorH: 38,
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'canopy_tea_parlor_1f',
      name: '一层林冠煮茶正厅与藤编露台',
      floor: 1,
      boundsMeters: Object.freeze({ minX: -3.875, maxX: 2.875, minY: 0.3125, maxY: 3.125, minZ: -2.875, maxZ: 2.0 }),
      features: Object.freeze(['西墙贯通烟道煮茶炭炉与铜壶', '干草药百草格架', '藤编茶席与实心雪松楼梯']),
      walkable: true,
    }),
    Object.freeze({
      id: 'starlight_herb_loft_2f',
      name: '二层星露晾茶阁楼',
      floor: 2,
      boundsMeters: Object.freeze({ minX: -3.875, maxX: 2.875, minY: 3.125, maxY: 5.5, minZ: -2.875, maxZ: 2.0 }),
      features: Object.freeze(['月银琉璃花窗茶席', '垂挂香草晾晒架']),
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

function makeOrthoSylvanPlaster(hex, plane) {
  const t0 = shiftHex(hex, -8);
  const t1 = hex;
  const t2 = shiftHex(hex, 8);
  const tones = [t0, t1, t2];
  return (x, y, z) => {
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / 12);
    const blk = Math.floor((u + (cy & 1) * 9) / 18);
    return tones[((blk * 3 + cy * 5) % 3 + 3) % 3];
  };
}

function makeOrthoRootStone(hex, plane) {
  const t0 = shiftHex(hex, -14);
  const t1 = hex;
  const t2 = shiftHex(hex, 12);
  const mortar = shiftHex(hex, -22);
  const tones = [t0, t1, t2];
  return (x, y, z) => {
    if (plane === 'xz') {
      const rx = Math.floor(x / 10);
      const rz = Math.floor(z / 10);
      if (x % 10 === 0 || z % 10 === 0) return mortar;
      return tones[((rx * 3 + rz * 5) % 3 + 3) % 3];
    }
    const u = plane === 'xy' ? x : z;
    const cy = Math.floor(y / 6);
    if (y % 6 === 0) return mortar;
    const blk = Math.floor((u + (cy & 1) * 7) / 14);
    return tones[((blk * 5 + cy * 3) % 3 + 3) % 3];
  };
}

function typedWallFrame(g, face, plane, defaultMat = MAT_TIMBER) {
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

function semanticLockRoof(g, cfg, coverMat = MAT_TILE, wallMat = MAT_TIMBER) {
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

function buildTeaHouseKineticSubmeshes(PAL, chimeWorldPos, signWorldPos, finishOpts) {
  // 1. Moon-silver & starlight-jade botanical crescent windchime suspended beneath South arch
  const cg = grid(9, 11, 3, VS);
  cg.box(4, 9, 1, 4, 10, 1, PAL.moonSilver, MAT_METAL);
  cg.box(1, 7, 1, 7, 8, 1, PAL.moonSilver, MAT_METAL);
  cg.box(2, 6, 1, 6, 6, 1, PAL.copperCap, MAT_BRASS);
  cg.box(1, 2, 1, 1, 6, 1, PAL.moonSilver, MAT_METAL);
  cg.box(4, 0, 1, 4, 5, 1, PAL.dewJadeGlow, MAT_LAMP);
  cg.box(7, 2, 1, 7, 6, 1, PAL.moonSilver, MAT_METAL);
  const chimeChild = buildCompactKineticChild(CHIME_KEY, cg, [4.5, 10.5, 1.5], chimeWorldPos, finishOpts);

  // 2. Heartwood & dried-herb hanging apothecary tea signboard at SE veranda corner
  const sg = grid(11, 13, 3, VS);
  sg.box(2, 10, 1, 2, 12, 1, PAL.moonSilver, MAT_METAL);
  sg.box(8, 10, 1, 8, 12, 1, PAL.moonSilver, MAT_METAL);
  sg.box(0, 4, 1, 10, 9, 1, PAL.heartwood, MAT_TIMBER);
  sg.box(1, 5, 0, 9, 8, 2, PAL.canopyLeaf, MAT_FOLIAGE);
  sg.box(4, 6, 0, 6, 7, 2, PAL.dewJadeGlow, MAT_LAMP);
  sg.box(5, 0, 1, 5, 3, 1, PAL.herbDried, MAT_FOLIAGE);
  const signChild = buildCompactKineticChild(SIGN_KEY, sg, [5.5, 12.5, 1.5], signWorldPos, finishOpts);

  return [chimeChild, signChild];
}

// Recessed sylvan botanical arched window (ZERO occlusion: mullions at d=0, glass at d=-2.8, warm glow at d=-5)
function addElvenWindowZ(g, x0, x1, y0, y1, wallZ, outDir, PAL, glassSpecs) {
  const zIn = outDir > 0 ? wallZ - 7 : wallZ - 2;
  const zOut = outDir > 0 ? wallZ + 2 : wallZ + 7;
  g.clearBox(x0 + 1, y0 + 1, zIn, x1 - 1, y1 - 1, zOut);

  // Heartwood jambs, mossy stone sill & curved botanical header
  const jIn = outDir > 0 ? wallZ - 4 : wallZ;
  const jOut = outDir > 0 ? wallZ + 1 : wallZ + 4;
  g.box(x0, y0, jIn, x0 + 1, y1, jOut, PAL.heartwood, MAT_TIMBER);
  g.box(x1 - 1, y0, jIn, x1, y1, jOut, PAL.heartwood, MAT_TIMBER);
  const sillZ0 = outDir > 0 ? wallZ - 1 : wallZ - 3;
  const sillZ1 = outDir > 0 ? wallZ + 3 : wallZ + 1;
  g.box(x0 - 2, y0 - 2, sillZ0, x1 + 2, y0, sillZ1, PAL.mossQuoin, MAT_ASHLAR);
  g.box(x0 - 2, y1, sillZ0, x1 + 2, y1 + 2, sillZ1, PAL.heartwood, MAT_TIMBER);
  g.box(x0 - 1, y1 + 2, outDir > 0 ? wallZ + 2 : wallZ - 2, x1 + 1, y1 + 2, outDir > 0 ? wallZ + 2 : wallZ - 2, PAL.mossBright, MAT_FOLIAGE);

  // Flush moon-silver botanical cross-mullions at outer wall plane (d = 0)
  const mx = Math.floor((x0 + x1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mx, y0 + 1, wallZ, mx, y1 - 1, wallZ, PAL.moonSilver, MAT_METAL);
  g.box(x0 + 2, my, wallZ, x1 - 2, my, wallZ, PAL.moonSilver, MAT_METAL);
  // Subtle jade-amber interior hearth/lantern glow strictly at d = -5 behind pane
  g.box(mx - 2, y0 + 2, wallZ - outDir * 5, mx + 2, y0 + 5, wallZ - outDir * 5, PAL.dewJadeGlow, MAT_LAMP);

  const paneZ = wallZ - outDir * 2.8;
  glassSpecs.push({
    gx: (x0 + x1 + 1) * 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: paneZ + 0.5,
    size: [r4((x1 - x0 - 2) * VS), r4((y1 - y0 - 2) * VS)],
    rot: outDir > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    tint: 0xa7f3d0,
  });
}

function addElvenWindowX(g, z0, z1, y0, y1, wallX, outDir, PAL, glassSpecs) {
  const xIn = outDir > 0 ? wallX - 7 : wallX - 2;
  const xOut = outDir > 0 ? wallX + 2 : wallX + 7;
  g.clearBox(xIn, y0 + 1, z0 + 1, xOut, y1 - 1, z1 - 1);

  const jIn = outDir > 0 ? wallX - 4 : wallX;
  const jOut = outDir > 0 ? wallX + 1 : wallX + 4;
  g.box(jIn, y0, z0, jOut, y1, z0 + 1, PAL.heartwood, MAT_TIMBER);
  g.box(jIn, y0, z1 - 1, jOut, y1, z1, PAL.heartwood, MAT_TIMBER);
  const sillX0 = outDir > 0 ? wallX - 1 : wallX - 3;
  const sillX1 = outDir > 0 ? wallX + 3 : wallX + 1;
  g.box(sillX0, y0 - 2, z0 - 2, sillX1, y0, z1 + 2, PAL.mossQuoin, MAT_ASHLAR);
  g.box(sillX0, y1, z0 - 2, sillX1, y1 + 2, z1 + 2, PAL.heartwood, MAT_TIMBER);
  g.box(outDir > 0 ? wallX + 2 : wallX - 2, y1 + 2, z0 - 1, outDir > 0 ? wallX + 2 : wallX - 2, y1 + 2, z1 + 1, PAL.mossBright, MAT_FOLIAGE);

  const mz = Math.floor((z0 + z1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(wallX, y0 + 1, mz, wallX, y1 - 1, mz, PAL.moonSilver, MAT_METAL);
  g.box(wallX, my, z0 + 2, wallX, my, z1 - 2, PAL.moonSilver, MAT_METAL);
  g.box(wallX - outDir * 5, y0 + 2, mz - 2, wallX - outDir * 5, y0 + 5, mz + 2, PAL.dewJadeGlow, MAT_LAMP);

  const paneX = wallX - outDir * 2.8;
  glassSpecs.push({
    gx: paneX + 0.5,
    gy: (y0 + y1 + 1) * 0.5,
    gz: (z0 + z1 + 1) * 0.5,
    size: [r4((z1 - z0 - 2) * VS), r4((y1 - y0 - 2) * VS)],
    rot: outDir > 0 ? [0, Math.PI * 0.5, 0] : [0, -Math.PI * 0.5, 0],
    tint: 0xa7f3d0,
  });
}

function drawHerbBundle(g, cx, topY, cz, PAL) {
  g.box(cx, topY - 2, cz, cx, topY, cz, PAL.rattan, MAT_FABRIC);
  g.box(cx - 1, topY - 8, cz - 1, cx + 1, topY - 3, cz + 1, PAL.herbDried, MAT_FOLIAGE);
  g.box(cx - 1, topY - 6, cz - 1, cx + 1, topY - 5, cz + 1, PAL.mossBright, MAT_FOLIAGE);
  g.box(cx, topY - 9, cz, cx, topY - 8, cz, PAL.orchidVine, MAT_FOLIAGE);
}

function drawJadeLantern(g, cx, topY, cz, PAL) {
  g.box(cx, topY - 2, cz, cx, topY, cz, PAL.moonSilver, MAT_METAL);
  g.box(cx - 2, topY - 3, cz - 2, cx + 2, topY - 3, cz + 2, PAL.moonSilver, MAT_METAL);
  g.box(cx - 1, topY - 7, cz - 1, cx + 1, topY - 4, cz + 1, PAL.dewJadeGlow, MAT_LAMP);
  g.box(cx - 2, topY - 8, cz - 2, cx + 2, topY - 8, cz + 2, PAL.copperCap, MAT_BRASS);
}

// Solid-post-backed silk tea banners (iron/silver rod FIRST, brass collars LAST at t = -0.4, 0, +0.4)
function stampPostBannerZ(g, px, rodY, zFace, dirZ, PAL, clothSpecs, tint, phase) {
  const zBar = zFace + dirZ * 3;
  const zLo = Math.min(zFace - dirZ, zBar);
  const zHi = Math.max(zFace - dirZ, zBar);
  g.box(px - 1, rodY, zLo, px + 1, rodY + 1, zHi, PAL.heartwood, MAT_TIMBER);
  g.box(px - 4, rodY, zBar, px + 4, rodY + 1, zBar, PAL.moonSilver, MAT_METAL);
  for (const bx of [px - 3, px, px + 3]) {
    g.box(bx, rodY, zBar, bx, rodY + 1, zBar, PAL.copperCap, MAT_BRASS);
  }
  const banH = 16; // 1.00m
  clothSpecs.push({
    gx: px + 0.5,
    gy: rodY - banH * 0.5 + 0.5,
    gz: zBar + dirZ * 0.6 + 0.5,
    rot: dirZ > 0 ? [0, 0, 0] : [0, Math.PI, 0],
    size: [r4(8 * VS), r4(banH * VS)],
    tint,
    pin: 'top',
    amplitude: 0.06,
    phase,
  });
}

function stampPostBannerX(g, xFace, rodY, pz, dirX, PAL, clothSpecs, tint, phase) {
  const xBar = xFace + dirX * 3;
  const xLo = Math.min(xFace - dirX, xBar);
  const xHi = Math.max(xFace - dirX, xBar);
  g.box(xLo, rodY, pz - 1, xHi, rodY + 1, pz + 1, PAL.heartwood, MAT_TIMBER);
  g.box(xBar, rodY, pz - 4, xBar, rodY + 1, pz + 4, PAL.moonSilver, MAT_METAL);
  for (const bz of [pz - 3, pz, pz + 3]) {
    g.box(xBar, rodY, bz, xBar, rodY + 1, bz, PAL.copperCap, MAT_BRASS);
  }
  const banH = 16; // 1.00m
  clothSpecs.push({
    gx: xBar + dirX * 0.6 + 0.5,
    gy: rodY - banH * 0.5 + 0.5,
    gz: pz + 0.5,
    rot: dirX > 0 ? [0, Math.PI * 0.5, 0] : [0, -Math.PI * 0.5, 0],
    size: [r4(8 * VS), r4(banH * VS)],
    tint,
    pin: 'top',
    amplitude: 0.06,
    phase,
  });
}

function _buildBase(resolvedId = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const glassSpecs = [];
  const clothSpecs = [];

  const PAL = {
    rootStoneXY: makeOrthoRootStone(0x697e74, 'xy'),
    rootStoneZY: makeOrthoRootStone(0x697e74, 'zy'),
    rootStoneXZ: makeOrthoRootStone(0x5b6c63, 'xz'),
    mossQuoin: paint('ashlar', 0x869d92),
    teaStoneXY: makeOrthoSylvanPlaster(0xd8e4de, 'xy'),
    teaStoneZY: makeOrthoSylvanPlaster(0xd8e4de, 'zy'),
    heartwood: paint('timber', 0x5c3e26),
    barkDark: paint('timber', 0x3b2516),
    teaPlank: paint('timber', 0x8a623f),
    rattan: paint('timber', 0xba9662),
    mossyRoof: paint('tile', 0x267c64),
    canopyLeaf: paint('tile', 0x3a8e62),
    mossBright: paint('plaster', 0x62b474),
    orchidVine: paint('silk', 0xd6b0fc),
    herbDried: paint('timber', 0x9b8248),
    moonSilver: paint('metal', 0xc9d9e6),
    copperCap: paint('metal', 0xc27a46),
    ceramicJade: 0x52a896,
    dewJadeGlow: 0xa7f3d0,
    hearthGlow: 0xff8a36,
  };

  // =========================================================================
  // 1. DEEP SLOPE-READY MOSSY ROOT-STONE FOUNDATION & LIVING ROOTS (y = 0..20)
  // =========================================================================
  g.box(16, 0, 20, 186, GRADE - 1, 146, PAL.rootStoneXY, MAT_STONE);
  g.box(16, 0, 20, 18, GRADE - 1, 146, PAL.rootStoneZY, MAT_STONE);
  g.box(184, 0, 20, 186, GRADE - 1, 146, PAL.rootStoneZY, MAT_STONE);
  g.box(18, GRADE, 22, 184, GRADE + 1, 144, PAL.rootStoneXZ, MAT_STONE);
  g.box(A - 4, GRADE + 1, C - 4, B + 4, FLOOR1 - 1, D + 4, PAL.mossQuoin, MAT_ASHLAR);
  g.box(A + 4, FLOOR1 - 1, C + 4, B - 4, FLOOR1 - 1, D - 4, PAL.teaPlank, MAT_TIMBER);

  // Twisting living heartwood root buttresses gripping all four corners of the mossy terrace
  for (const [rx, rz, dx, dz] of [
    [A - 2, D + 2, -1, 1],
    [B + 2, D + 2, 1, 1],
    [A - 2, C - 2, -1, -1],
    [B + 2, C - 2, 1, -1],
  ]) {
    for (let k = 0; k < 10; k += 1) {
      g.box(
        rx + dx * k - 1,
        GRADE + 1,
        rz + dz * Math.floor(k / 2) - 1,
        rx + dx * k + 1,
        FLOOR1 + 6 - Math.floor(k / 2),
        rz + dz * Math.floor(k / 2) + 1,
        k % 2 === 0 ? PAL.heartwood : PAL.barkDark,
        MAT_TIMBER
      );
    }
    g.box(rx - 3, GRADE + 1, rz - 3, rx + 3, GRADE + 4, rz + 3, PAL.mossBright, MAT_FOLIAGE);
  }

  // =========================================================================
  // 2. TWO-STORY MOON-STONE & HEARTWOOD TEA HOUSE SHELL (HOLLOWED VIA clearBox!)
  // =========================================================================
  g.box(A, FLOOR1, C, B, FLOOR1 + 12, D, PAL.mossQuoin, MAT_ASHLAR);
  g.box(A, FLOOR1 + 13, C, B, PLATE, C + 5, PAL.teaStoneXY, MAT_PLASTER);
  g.box(A, FLOOR1 + 13, D - 5, B, PLATE, D, PAL.teaStoneXY, MAT_PLASTER);
  g.box(A, FLOOR1 + 13, C, A + 5, PLATE, D, PAL.teaStoneZY, MAT_PLASTER);
  g.box(B - 5, FLOOR1 + 13, C, B, PLATE, D, PAL.teaStoneZY, MAT_PLASTER);

  // GENUINELY carve walkable 1F & 2F interiors (`clearBox`, NOT 6-arg `clear`!)
  g.clearBox(A + 5, FLOOR1, C + 5, B - 5, FLOOR2 - 2, D - 5);
  g.box(A + 5, FLOOR2 - 1, C + 5, B - 5, FLOOR2, D - 5, PAL.teaPlank, MAT_TIMBER);
  g.clearBox(A + 5, FLOOR2 + 1, C + 5, B - 5, PLATE - 1, D - 5);

  // Carved Heartwood Belt Courses & Moon-Silver Trim
  for (const [cy, ch, col, mat] of [
    [FLOOR1 + 12, 2, PAL.heartwood, MAT_TIMBER],
    [FLOOR2 - 2, 3, PAL.heartwood, MAT_TIMBER],
    [FLOOR2 + 1, 1, PAL.moonSilver, MAT_METAL],
    [PLATE - 3, 3, PAL.heartwood, MAT_TIMBER],
  ]) {
    g.box(A - 2, cy, C - 2, B + 2, cy + ch - 1, C + 1, col, mat);
    g.box(A - 2, cy, D - 1, B + 2, cy + ch - 1, D + 2, col, mat);
    g.box(A - 2, cy, C - 2, A + 1, cy + ch - 1, D + 2, col, mat);
    g.box(B - 1, cy, C - 2, B + 2, cy + ch - 1, D + 2, col, mat);
  }

  const frontStamp = typedWallFrame(g, 'front', D, MAT_TIMBER);
  const rearStamp = typedWallFrame(g, 'rear', C, MAT_TIMBER);
  const leftStamp = typedWallFrame(g, 'left', A, MAT_TIMBER);
  const rightStamp = typedWallFrame(g, 'right', B, MAT_TIMBER);
  for (const bx of [A + 8, MID_X - 24, MID_X + 24, B - 8]) {
    steppedPier(frontStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.heartwood, trim: PAL.mossQuoin });
    steppedPier(rearStamp, { center: bx, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.heartwood, trim: PAL.mossQuoin });
  }
  for (const bz of [C + 10, Math.floor((C + D) / 2), D - 10]) {
    steppedPier(leftStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.heartwood, trim: PAL.mossQuoin });
    steppedPier(rightStamp, { center: bz, base: GRADE + 2, spring: PLATE - 3, half: 3, stone: PAL.heartwood, trim: PAL.mossQuoin });
  }

  // =========================================================================
  // 3. DUAL UNOBSTRUCTED VINE-ARCH PORTALS (+Z VERANDA & +X PERGOLA)
  // =========================================================================
  const doorHalf = 15;
  const doorH = 38;
  g.clearBox(MID_X - doorHalf, FLOOR1, D - 6, MID_X + doorHalf, FLOOR1 + doorH, D + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1 + doorH - 13,
    radius: doorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.heartwood,
    joint: PAL.barkDark,
    key: PAL.moonSilver,
  });

  // Secondary East (+X) pergola garden portal (z = 70..94, y = FLOOR1..FLOOR1+34)
  const eastDoorZ = 82;
  const eastDoorHalf = 12;
  g.clearBox(B - 6, FLOOR1, eastDoorZ - eastDoorHalf, B + 4, FLOOR1 + 34, eastDoorZ + eastDoorHalf);
  archRing(rightStamp, {
    center: eastDoorZ,
    spring: FLOOR1 + 22,
    radius: eastDoorHalf,
    thickness: 3,
    depth: 3,
    stone: PAL.heartwood,
    joint: PAL.barkDark,
    key: PAL.moonSilver,
  });

  // =========================================================================
  // 4. FRONT (+Z) VINE-ARCH RATTAN TEA VERANDA, LANTERNS & HERB BUNDLES
  // =========================================================================
  g.box(A + 8, GRADE + 1, D + 1, B - 8, FLOOR1 - 1, D + 20, PAL.teaPlank, MAT_TIMBER);
  for (let s = 0; s < 3; s += 1) {
    g.box(MID_X - 18, GRADE + 1, D + 21 + s * 2, MID_X + 18, FLOOR1 - 1 - s, D + 22 + s * 2, PAL.mossQuoin, MAT_ASHLAR);
  }
  // Living heartwood vine-arch veranda columns with climbing orchid blossom capitals
  for (const px of [A + 12, MID_X - 22, MID_X + 22, B - 12]) {
    g.box(px - 2, FLOOR1, D + 17, px + 2, FLOOR2 - 6, D + 20, PAL.heartwood, MAT_TIMBER);
    g.box(px - 3, FLOOR1, D + 16, px + 3, FLOOR1 + 4, D + 21, PAL.mossQuoin, MAT_ASHLAR);
    g.box(px - 3, FLOOR2 - 10, D + 16, px + 3, FLOOR2 - 6, D + 21, PAL.canopyLeaf, MAT_FOLIAGE);
    g.box(px - 2, FLOOR2 - 9, D + 21, px + 2, FLOOR2 - 7, D + 22, PAL.orchidVine, MAT_FOLIAGE);
  }
  // Veranda top architrave beam + decorative arch knee braces framing central entry
  g.box(A + 10, FLOOR2 - 8, D + 17, B - 10, FLOOR2 - 5, D + 20, PAL.heartwood, MAT_TIMBER);
  for (let k = 0; k < 7; k += 1) {
    g.box(MID_X - 20 + k, FLOOR2 - 14 + k, D + 18, MID_X - 18 + k, FLOOR2 - 12 + k, D + 19, PAL.heartwood, MAT_TIMBER);
    g.box(MID_X + 18 - k, FLOOR2 - 14 + k, D + 18, MID_X + 20 - k, FLOOR2 - 12 + k, D + 19, PAL.heartwood, MAT_TIMBER);
  }
  // Veranda woven rattan balustrades & outdoor tea seating with jade tea service
  g.box(A + 12, FLOOR1, D + 18, MID_X - 22, FLOOR1 + 9, D + 20, PAL.rattan, MAT_TIMBER);
  g.box(MID_X + 22, FLOOR1, D + 18, B - 12, FLOOR1 + 9, D + 20, PAL.rattan, MAT_TIMBER);
  g.box(A + 18, FLOOR1, D + 6, A + 34, FLOOR1 + 7, D + 14, PAL.rattan, MAT_TIMBER);
  g.box(A + 23, FLOOR1 + 8, D + 8, A + 29, FLOOR1 + 11, D + 12, PAL.copperCap, MAT_BRASS);
  g.box(A + 20, FLOOR1 + 8, D + 9, A + 21, FLOOR1 + 9, D + 10, PAL.ceramicJade, MAT_GLAZE);
  g.box(A + 31, FLOOR1 + 8, D + 9, A + 32, FLOOR1 + 9, D + 10, PAL.ceramicJade, MAT_GLAZE);

  // Sloped curved leaf-tile veranda canopy roof
  for (let j = 0; j <= 20; j += 1) {
    const ry = FLOOR2 - 6 + Math.floor((20 - j) / 2);
    g.box(A + 6, ry, D + 1 + j, B - 6, ry + 2, D + 1 + j, j % 3 === 0 ? PAL.canopyLeaf : PAL.mossyRoof, MAT_TILE);
  }
  // Hanging dried herb bundles & botanical jade lanterns under front veranda eaves
  for (const hx of [A + 22, A + 34, B - 34, B - 22]) {
    drawHerbBundle(g, hx, FLOOR2 - 7, D + 15, PAL);
  }
  drawJadeLantern(g, MID_X - 22, FLOOR2 - 9, D + 15, PAL);
  drawJadeLantern(g, MID_X + 22, FLOOR2 - 9, D + 15, PAL);

  // Solid brackets anchoring our 2 separable kinetic parts (`CHIME_KEY` & `SIGN_KEY`)
  const chimeX = MID_X; // 93
  const chimeTopY = FLOOR2 - 8; // 58
  const chimeZ = D + 18; // 140
  const signX = B - 12; // 142
  const signTopY = FLOOR2 - 7; // 59
  const signZ = D + 23; // 145
  g.box(signX - 2, signTopY, D + 18, signX + 2, signTopY + 1, signZ + 1, PAL.heartwood, MAT_TIMBER);
  g.box(signX, signTopY, signZ, signX, signTopY + 1, signZ, PAL.moonSilver, MAT_METAL);

  // =========================================================================
  // 5. WEST (-X) CHARCOAL TEA-BOILING HEARTH & TRUE VERTICAL FLUE + COPPER CAP
  // =========================================================================
  g.box(18, 0, 60, A + 2, FLOOR1 + 26, 82, PAL.mossQuoin, MAT_ASHLAR);
  g.box(17, FLOOR1, 59, A + 2, FLOOR1 + 5, 83, PAL.rootStoneZY, MAT_STONE);
  g.box(20, FLOOR1 + 27, 62, A, FLOOR2 + 16, 80, PAL.teaStoneZY, MAT_PLASTER);
  g.box(21, FLOOR2 + 17, 65, 31, 144, 77, PAL.mossQuoin, MAT_ASHLAR);
  g.box(20, 144, 64, 32, 148, 78, PAL.copperCap, MAT_BRASS);
  // GENUINELY carve firebox & uninterrupted vertical hollow through-flue!
  g.clearBox(23, FLOOR1 + 5, 66, A + 6, FLOOR1 + 19, 76);
  g.box(23, FLOOR1 + 4, 67, 34, FLOOR1 + 6, 75, PAL.hearthGlow, MAT_LAMP);
  g.box(A, FLOOR1 + 7, 69, A + 4, FLOOR1 + 11, 73, PAL.copperCap, MAT_BRASS);
  g.clearBox(23, FLOOR1 + 7, 68, 29, 152, 74);

  // =========================================================================
  // 6. EAST (+X) VINE-TRELLIS PERGOLA & DRY SPRING TEA-RINSING BASIN (0 WATER!)
  // =========================================================================
  const epX1 = 184;
  const epZ0 = 42;
  const epZ1 = 112;
  g.box(B + 1, GRADE + 1, epZ0, epX1, FLOOR1 - 1, epZ1, PAL.teaPlank, MAT_TIMBER);
  for (const pz of [epZ0 + 4, 77, epZ1 - 4]) {
    g.box(epX1 - 4, FLOOR1, pz - 2, epX1 - 1, FLOOR2 - 8, pz + 2, PAL.heartwood, MAT_TIMBER);
    g.box(epX1 - 4, FLOOR1, pz - 2, epX1 - 1, FLOOR1 + 4, pz + 2, PAL.mossQuoin, MAT_ASHLAR);
  }
  g.box(epX1 - 4, FLOOR2 - 10, epZ0 + 2, epX1 - 1, FLOOR2 - 7, epZ1 - 2, PAL.heartwood, MAT_TIMBER);
  for (let j = 0; j <= epX1 - B + 2; j += 1) {
    const ry = FLOOR2 - 9 + Math.floor(j / 2);
    g.box(epX1 + 1 - j, ry, epZ0 - 2, epX1 + 1 - j, ry + 2, epZ1 + 2, j % 3 === 0 ? PAL.canopyLeaf : PAL.mossyRoof, MAT_TILE);
  }
  g.box(epX1 - 2, FLOOR2 - 11, epZ0 + 12, epX1, FLOOR2 - 8, epZ0 + 26, PAL.orchidVine, MAT_FOLIAGE);
  g.box(B + 6, FLOOR1, epZ0 + 10, B + 20, FLOOR1 + 7, epZ0 + 28, PAL.rattan, MAT_TIMBER);
  drawJadeLantern(g, epX1 - 6, FLOOR2 - 10, 77, PAL);

  // DRY closed-shell spring-fed tea-rinsing stone trough (GENUINELY carved hollow, 0 static water!)
  g.box(164, GRADE + 1, 88, 178, GRADE + 10, 106, PAL.rootStoneXY, MAT_STONE);
  g.box(163, GRADE + 9, 87, 179, GRADE + 10, 107, PAL.mossQuoin, MAT_ASHLAR);
  g.clearBox(166, GRADE + 4, 90, 176, GRADE + 12, 104);
  g.box(B + 1, GRADE + 14, 96, 168, GRADE + 15, 98, PAL.moonSilver, MAT_METAL);
  g.box(163, GRADE + 10, 87, 167, GRADE + 12, 91, PAL.mossBright, MAT_FOLIAGE);

  // =========================================================================
  // 7. FOUR SOLID-POST-BACKED SILK TEA BANNERS (`rod -> brass collars`, 0 FLOATING!)
  // =========================================================================
  // Mounted symmetrically on solid front veranda portal columns (clear of SE kinetic herb sign & above rails)
  stampPostBannerZ(g, MID_X - 22, 53, D + 20, 1, PAL, clothSpecs, 0x267c64, 0.3);
  stampPostBannerZ(g, MID_X + 22, 53, D + 20, 1, PAL, clothSpecs, 0x267c64, 1.4);
  // Mounted flush on solid East pergola outer heartwood posts
  stampPostBannerX(g, epX1 - 1, 51, epZ0 + 4, 1, PAL, clothSpecs, 0xd6b0fc, 2.5);
  stampPostBannerX(g, epX1 - 1, 51, epZ1 - 4, 1, PAL, clothSpecs, 0xd6b0fc, 3.6);

  // =========================================================================
  // 8. REAR (-Z) HERBAL ALCOVE HOOD & CURVED EMERALD LEAF-TILE ROOF
  // =========================================================================
  g.box(MID_X - 24, FLOOR1 + 8, C - 8, MID_X + 24, FLOOR1 + 14, C - 1, PAL.heartwood, MAT_TIMBER);
  g.box(MID_X - 22, FLOOR1 + 14, C - 7, MID_X + 22, FLOOR1 + 16, C - 2, PAL.mossBright, MAT_FOLIAGE);
  g.box(MID_X - 18, FLOOR1 + 16, C - 6, MID_X + 18, FLOOR1 + 18, C - 3, PAL.orchidVine, MAT_FOLIAGE);
  for (let j = 0; j <= 10; j += 1) {
    const ry = FLOOR2 - 12 + Math.floor(j / 2);
    g.box(MID_X - 28, ry, C - 11 + j, MID_X + 28, ry + 2, C - 11 + j, j % 2 === 0 ? PAL.canopyLeaf : PAL.mossyRoof, MAT_TILE);
  }
  drawHerbBundle(g, MID_X - 14, FLOOR2 - 13, C - 8, PAL);
  drawHerbBundle(g, MID_X + 14, FLOOR2 - 13, C - 8, PAL);

  // Hipped-Gable Curved Emerald Leaf-Tile Pavilion Roof (100% canonical `tile` + `timber`)
  semanticLockRoof(
    g,
    {
      x0: A - 2,
      x1: B + 2,
      z0: C - 2,
      z1: D + 2,
      plate: PLATE,
      rise: RISE,
      hip: true,
      kick: 3,
      cover: PAL.mossyRoof,
      wall: PAL.heartwood,
      over: 8,
    },
    MAT_TILE,
    MAT_TIMBER
  );
  // Exposed heartwood eave rafter tails along North & South eaves
  for (let rx = A + 6; rx <= B - 6; rx += 12) {
    g.box(rx, PLATE - 3, C - 7, rx + 2, PLATE - 1, C, PAL.heartwood, MAT_TIMBER);
    g.box(rx, PLATE - 3, D, rx + 2, PLATE - 1, D + 7, PAL.heartwood, MAT_TIMBER);
  }
  // Layered bright-moss leaf eaves trim & moon-silver botanical lotus finial spire
  g.box(A - 8, PLATE, D + 7, B + 8, PLATE + 2, D + 9, PAL.canopyLeaf, MAT_TILE);
  g.box(A - 8, PLATE, C - 9, B + 8, PLATE + 2, C - 7, PAL.canopyLeaf, MAT_TILE);
  const roofMidZ = Math.floor((C + D) / 2);
  g.box(MID_X - 16, RIDGE_Y, roofMidZ - 1, MID_X + 16, RIDGE_Y + 2, roofMidZ + 1, PAL.moonSilver, MAT_METAL);
  g.box(MID_X - 2, RIDGE_Y + 2, roofMidZ - 2, MID_X + 2, RIDGE_Y + 6, roofMidZ + 2, PAL.copperCap, MAT_BRASS);
  g.box(MID_X, RIDGE_Y + 7, roofMidZ, MID_X, RIDGE_Y + 13, roofMidZ, PAL.moonSilver, MAT_METAL);
  // Re-assert chimney flue piercing West roof slope cleanly
  g.box(21, FLOOR2 + 17, 65, 31, 144, 77, PAL.mossQuoin, MAT_ASHLAR);
  g.box(20, 144, 64, 32, 148, 78, PAL.copperCap, MAT_BRASS);
  g.clearBox(23, FLOOR1 + 7, 68, 29, 152, 74);

  // =========================================================================
  // 9. MOON-SILVER LATTICE WINDOWS (`glassPanes`) & 2-STORY WALKABLE INTERIOR
  // =========================================================================
  addElvenWindowZ(g, A + 16, A + 32, FLOOR1 + 16, FLOOR1 + 36, D, 1, PAL, glassSpecs);
  addElvenWindowZ(g, B - 32, B - 16, FLOOR1 + 16, FLOOR1 + 36, D, 1, PAL, glassSpecs);
  addElvenWindowZ(g, A + 16, A + 32, FLOOR2 + 8, FLOOR2 + 28, D, 1, PAL, glassSpecs);
  addElvenWindowZ(g, MID_X - 9, MID_X + 9, FLOOR2 + 8, FLOOR2 + 28, D, 1, PAL, glassSpecs);
  addElvenWindowZ(g, B - 32, B - 16, FLOOR2 + 8, FLOOR2 + 28, D, 1, PAL, glassSpecs);

  addElvenWindowZ(g, A + 16, A + 32, FLOOR1 + 16, FLOOR1 + 36, C, -1, PAL, glassSpecs);
  addElvenWindowZ(g, B - 32, B - 16, FLOOR1 + 16, FLOOR1 + 36, C, -1, PAL, glassSpecs);
  addElvenWindowZ(g, A + 16, A + 32, FLOOR2 + 8, FLOOR2 + 28, C, -1, PAL, glassSpecs);
  addElvenWindowZ(g, MID_X - 9, MID_X + 9, FLOOR2 + 8, FLOOR2 + 28, C, -1, PAL, glassSpecs);
  addElvenWindowZ(g, B - 32, B - 16, FLOOR2 + 8, FLOOR2 + 28, C, -1, PAL, glassSpecs);

  addElvenWindowX(g, C + 14, C + 28, FLOOR1 + 16, FLOOR1 + 36, A, -1, PAL, glassSpecs);
  addElvenWindowX(g, D - 28, D - 14, FLOOR1 + 16, FLOOR1 + 36, A, -1, PAL, glassSpecs);
  addElvenWindowX(g, C + 16, C + 30, FLOOR2 + 8, FLOOR2 + 28, A, -1, PAL, glassSpecs);
  addElvenWindowX(g, D - 30, D - 16, FLOOR2 + 8, FLOOR2 + 28, A, -1, PAL, glassSpecs);

  addElvenWindowX(g, C + 16, C + 30, FLOOR2 + 8, FLOOR2 + 28, B, 1, PAL, glassSpecs);
  addElvenWindowX(g, D - 30, D - 16, FLOOR2 + 8, FLOOR2 + 28, B, 1, PAL, glassSpecs);

  // 1F Interior Herb Apothecary Shelves, Low Tea Table & Continuous Walkable Cedar Staircase
  g.box(A + 12, FLOOR1, C + 8, A + 46, FLOOR1 + 22, C + 16, PAL.heartwood, MAT_TIMBER);
  g.box(A + 14, FLOOR1 + 6, C + 9, A + 44, FLOOR1 + 18, C + 15, PAL.herbDried, MAT_FOLIAGE);
  g.box(MID_X - 10, FLOOR1, 70, MID_X + 10, FLOOR1 + 8, 86, PAL.teaPlank, MAT_TIMBER);
  g.box(MID_X - 2, FLOOR1 + 9, 76, MID_X + 2, FLOOR1 + 12, 80, PAL.copperCap, MAT_BRASS);

  const stX0 = B - 22;
  const stX1 = B - 8;
  g.clearBox(stX0 - 1, FLOOR2 - 1, C + 36, stX1 + 1, FLOOR2 + 2, D - 10);
  for (let i = 0; i < 15; i += 1) {
    const sy = FLOOR1 + Math.floor(((i + 1) * (FLOOR2 - FLOOR1)) / 15);
    const sz0 = D - 14 - i * 3;
    g.box(stX0, FLOOR1, sz0, stX1, sy, sz0 + 2, PAL.teaPlank, MAT_TIMBER);
  }
  drawJadeLantern(g, MID_X, PLATE - 4, roofMidZ, PAL);

  // Final doorway clearance re-assert
  g.clearBox(MID_X - doorHalf, FLOOR1, D - 6, MID_X + doorHalf, FLOOR1 + doorH, D + 4);
  g.clearBox(B - 6, FLOOR1, eastDoorZ - eastDoorHalf, B + 4, FLOOR1 + 34, eastDoorZ + eastDoorHalf);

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

  const chimeWorldPos = Object.freeze([lx(chimeX + 0.5), ly(chimeTopY), lz(chimeZ + 0.5)]);
  const signWorldPos = Object.freeze([lx(signX + 0.5), ly(signTopY), lz(signZ + 0.5)]);

  const runtimeKineticParts = Object.freeze([
    Object.freeze({
      node: CHIME_KEY,
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: chimeWorldPos,
      amplitude: 0.16,
      speed: 1.05,
    }),
    Object.freeze({
      node: SIGN_KEY,
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: signWorldPos,
      amplitude: 0.12,
      speed: 0.78,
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

  // Apply slope-ready ORIGIN_Y shift cleanly to object3D.buffers & bounds (Skill 24 v1.7)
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

  const kineticChildren = buildTeaHouseKineticSubmeshes(PAL, chimeWorldPos, signWorldPos, finishOpts);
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
  h.interactionSockets = interactionSockets;
  h.furnishingMeta = furnishingMeta;
  h.atomicSpec = atomicSpec;
  h.kineticParts = runtimeKineticParts;
  h.fluidContainers = fluidContainers;
  h.fluidSources = fluidSources;
  h.roomKit = roomKit;
  return h;
}

export const kineticParts = Object.freeze([
  Object.freeze({
    node: CHIME_KEY,
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([-0.5, 2.625, 3.5625]),
    amplitude: 0.16,
    speed: 1.05,
  }),
  Object.freeze({
    node: SIGN_KEY,
    mode: 'oscillate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([2.5625, 2.6875, 3.875]),
    amplitude: 0.12,
    speed: 0.78,
  }),
]);

// Reconciled union of la31 primary sockets + p3b legacy sockets
export const interactionSockets = Object.freeze([
  Object.freeze({ id: 'sock_main_threshold_door', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8125 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.9125 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.8125 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_primary_work_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -1.1222, y: 0, z: 0.1406 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1222, y: 0, z: -0.6094 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -1.1222, y: 0, z: 0.1406 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_supply_storage_chest', kind: 'storage', approachLocal: Object.freeze({ position: Object.freeze({ x: 1.1222, y: 0, z: -0.0312 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 1.1222, y: 0, z: -0.7312 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 1.1222, y: 0, z: -0.0312 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_hearth_lantern_light', kind: 'light', approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 0 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0 }), yaw: 0 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.4, z: 0.65 }), yaw: 3.1416 }) }),
  Object.freeze({ id: 'sock_basin_water_draw', kind: 'water', approachLocal: Object.freeze({ position: Object.freeze({ x: 4.3438, y: 0.3125, z: 1.8 }), yaw: 3.1416 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 4.3438, y: 0.625, z: 0.8438 }), yaw: 3.1416 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 4.3438, y: 0.3125, z: 2.0 }), yaw: 6.2832 }) }),
  Object.freeze({ id: 'sock_teahouse_entrance', role: 'teahouse_main_entrance', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0, z: 4.6 }), facingRad: Math.PI }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.3125, z: 2.5 }), facingRad: Math.PI }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0, z: 5.0 }), facingRad: Math.PI }) }),
  Object.freeze({ id: 'sock_pergola_entrance', role: 'teahouse_pergola_entrance', kind: 'door', approachLocal: Object.freeze({ position: Object.freeze({ x: 5.5, y: 0, z: -0.0625 }), facingRad: -1.5708 }), contactLocal: Object.freeze({ position: Object.freeze({ x: 3.3125, y: 0.3125, z: -0.0625 }), facingRad: -1.5708 }), exitLocal: Object.freeze({ position: Object.freeze({ x: 5.8, y: 0, z: -0.0625 }), facingRad: -1.5708 }) }),
  Object.freeze({ id: 'sock_tea_brewing_hearth', role: 'herb_tea_brewing_station', kind: 'station', approachLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 0.3125, z: -0.75 }), facingRad: -1.5708 }), contactLocal: Object.freeze({ position: Object.freeze({ x: -4.2, y: 0.3125, z: -0.75 }), facingRad: -1.5708 }), exitLocal: Object.freeze({ position: Object.freeze({ x: -2.8, y: 0.3125, z: -0.75 }), facingRad: -1.5708 }) }),
  Object.freeze({ id: 'sock_moon_windchime', role: 'teahouse_windchime_control', kind: 'control', part: CHIME_KEY, approachLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0, z: 4.3 }), facingRad: Math.PI }), contactLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0.3125, z: 3.5625 }), facingRad: Math.PI }), exitLocal: Object.freeze({ position: Object.freeze({ x: -0.5, y: 0, z: 4.7 }), facingRad: Math.PI }) }),
  Object.freeze({ id: 'sock_herb_sign', role: 'teahouse_herb_sign_control', kind: 'control', part: SIGN_KEY, approachLocal: Object.freeze({ position: Object.freeze({ x: 2.5625, y: 0, z: 4.5 }), facingRad: Math.PI }), contactLocal: Object.freeze({ position: Object.freeze({ x: 2.5625, y: 0.3125, z: 3.875 }), facingRad: Math.PI }), exitLocal: Object.freeze({ position: Object.freeze({ x: 2.5625, y: 0, z: 4.9 }), facingRad: Math.PI }) }),
]);

export const furnishingMeta = Object.freeze({
  entryId,
  roomType: 'tea_house',
  stories: 2,
  floors: 2,
  storageProfile: Object.freeze({ kind: 'herb_tea_pantry_chest', slots: 12 }),
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'main_threshold_door', kind: 'door', socket: 'sock_main_threshold_door', at: Object.freeze([0, 0, 3.9125]) }),
    Object.freeze({ id: 'primary_work_station', kind: 'station', socket: 'sock_primary_work_station', at: Object.freeze([-1.1222, 0, -0.6094]), domain: 'cooking' }),
    Object.freeze({ id: 'supply_storage_chest', kind: 'storage', socket: 'sock_supply_storage_chest', at: Object.freeze([1.1222, 0, -0.7312]), accepts: Object.freeze(['goods', 'supplies']), slots: 12 }),
    Object.freeze({ id: 'hearth_lantern_light', kind: 'light', socket: 'sock_hearth_lantern_light', at: Object.freeze([0, 1.4, 0]) }),
    Object.freeze({ id: 'basin_water_draw', kind: 'water', socket: 'sock_basin_water_draw', at: Object.freeze([4.3438, 0.625, 0.8438]) }),
    Object.freeze({ id: 'door_teahouse_main', kind: 'door', socket: 'sock_teahouse_entrance', at: Object.freeze([-0.5, 0.3125, 2.5]) }),
    Object.freeze({ id: 'door_teahouse_pergola', kind: 'door', socket: 'sock_pergola_entrance', at: Object.freeze([3.3125, 0.3125, -0.0625]) }),
    Object.freeze({ id: 'station_canopy_tea_hearth', kind: 'station', domain: 'tea_brewing', socket: 'sock_tea_brewing_hearth', at: Object.freeze([-4.2, 0.875, -0.75]) }),
    Object.freeze({ id: 'control_moon_windchime', kind: 'control', socket: 'sock_moon_windchime', at: Object.freeze([-0.5, 2.625, 3.5625]), node: CHIME_KEY }),
    Object.freeze({ id: 'control_herb_sign', kind: 'control', socket: 'sock_herb_sign', at: Object.freeze([2.5625, 2.6875, 3.875]), node: SIGN_KEY }),
    Object.freeze({ id: 'text_teahouse_plaque', kind: 'text', socket: 'sock_teahouse_entrance', at: Object.freeze([-0.5, 2.8, 2.6]) }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.6875,9.5,8.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-2.2743,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.9494,"z":0,"hx":2.1119,"hz":3.0875,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":2.1519,"z":0,"hx":1.9094,"hz":3.0875,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.8934,0,0],[1.1972,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.9494,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[2.1519,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-2.2743,"z":0,"hx":1.787,"hz":3.0875,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.827,"z":0,"hx":2.2344,"hz":3.0875,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.3808,0,0],[0.7098,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-2.2743,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.827,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _S2W6_FLOORS = Object.freeze([0, H1_M]);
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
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
