/**
 * @file src/content/packs/buildings_civic/grand_freeport_landmarks/la03_market_arcade.js
 * Phase 4 Part A rebuilt standalone building module for LA03 Grand Freeport Landmarks:
 * `c9_fpt_skylit_market_arcade` (采光拱廊商街 / Skylit Colonnade Market Arcade).
 *
 * Greysail Freeport harbor-grand two-story skylit colonnade arcade with dual-end
 * monumental triple-arched triumphal entryways, rhythmic stepped stone arcade piers
 * along east/west elevations, terracotta mansard side roofs, full-length pitched
 * glass-and-iron skylight vault along the central spine (glassPanes), oak shopfront
 * awnings and hanging merchant banners (clothParts), projecting bronze sign brackets,
 * walkable 2-story interior with flanking merchant alcoves, loggia walkways, twin
 * continuous even-aligned 27-tread wing staircases (rise=2, run=3, width=16) connecting
 * 1F and 2F in both LOD0 and LOD1, and recessed bronze-grated rainwater drainage channels.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';
import { FREEPORT_DISTRICT_PALETTES } from './freeportLandmarkSpecs.js';

export const entryId = 'c9_fpt_skylit_market_arcade';
export const id = entryId;

const VS = 1 / 16; // 0.0625m unified standard grain (upgraded from 0.075m)
const OLD_VS = 0.075;
const DIM_X = 224;
const DIM_Y = 168;
const DIM_Z = 176;
const NEW_DIM_X = 256;
const NEW_DIM_Y = 204;
const NEW_DIM_Z = 212;
const SCALE_X = 0.90; // Wave-21A LOD0 <= 350K at VS=0.0625 (authentic paint() grain preserved)
const SCALE_Y = 0.90;
const SCALE_Z = 0.90;
const PROP_SCALE_X = SCALE_X / (NEW_DIM_X / DIM_X);
const PROP_SCALE_Y = SCALE_Y / (OLD_VS / VS);
const PROP_SCALE_Z = SCALE_Z / (OLD_VS / VS);

const CX = 112;
const CZ = 88;

const A = 12;
const B = 211;
const C = 12;
const D = 163;
const GRADE = 8;
const TREADS = 27;
const STAIR_RISE = 2;
const STAIR_RUN = 3;
const STAIR_WIDTH = 16;
const FLOOR2 = GRADE + TREADS * STAIR_RISE; // 62
const PLATE = 116;

const NAVE_HALF_W = 30;
const PORTAL_HALF_W = 22;
const PORTAL_SPRING_Y = GRADE + 28; // 36
const PORTAL_ARCH_R = 22; // crown at y = 58

const SIDE_PIER_Z = Object.freeze([16, 44, 72, 104, 132, 160]);
const SIDE_BAY_Z = Object.freeze([30, 58, 88, 118, 146]);

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_TILE = 'tile';
const MAT_IRON = 'iron';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_FOLIAGE = 'foliage';
const MAT_LAMP = 'emissive_lamp';

function typedWallFrame(g, face, plane, defaultMat = MAT_ASHLAR) {
  const raw = wallFrame(g, face, plane);
  return (u0, v0, d0, u1, v1, d1, col, key) => raw(u0, v0, d0, u1, v1, d1, col, key ?? defaultMat);
}

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D,
  grade: GRADE,
  plate: PLATE,
});

const r4 = (n) => Number(n.toFixed(4));

function toWorldX(vx) {
  return r4((vx - (CX - 0.5)) * VS);
}

function toWorldY(vy) {
  return r4(vy * VS);
}

function toWorldZ(vz) {
  return r4((vz - (CZ - 0.5)) * VS);
}

const DRAIN_CAVITIES_VOX = Object.freeze([
  Object.freeze({
    id: 'promenade_west_rain_channel',
    x0: CX - 20,
    x1: CX - 17,
    y0: 5,
    y1: 7,
    z0: C + 4,
    z1: D - 4,
  }),
  Object.freeze({
    id: 'promenade_east_rain_channel',
    x0: CX + 17,
    x1: CX + 20,
    y0: 5,
    y1: 7,
    z0: C + 4,
    z1: D - 4,
  }),
]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r4((FLOOR2 - GRADE) * VS),
    r4((PLATE - FLOOR2) * VS),
  ]),
  rooms: Object.freeze([
    Object.freeze({
      roomId: 'central_skylit_promenade',
      floorId: 0,
      kind: 'covered_market_promenade',
      floorY: toWorldY(GRADE),
      ceilingY: toWorldY(156),
      x: 0,
      z: 0,
      hx: r4(NAVE_HALF_W * VS),
      hz: r4(((D - C) * 0.5) * VS),
    }),
    Object.freeze({
      roomId: 'west_ground_shop_alcoves',
      floorId: 0,
      kind: 'merchant_shop_row',
      floorY: toWorldY(GRADE),
      ceilingY: toWorldY(FLOOR2 - 2),
      x: toWorldX(Math.round((A + 6 + (CX - NAVE_HALF_W - 4)) * 0.5)),
      z: 0,
      hx: r4(((CX - NAVE_HALF_W - 4 - (A + 6)) * 0.5) * VS),
      hz: r4(((D - C - 12) * 0.5) * VS),
    }),
    Object.freeze({
      roomId: 'east_ground_shop_alcoves',
      floorId: 0,
      kind: 'merchant_shop_row',
      floorY: toWorldY(GRADE),
      ceilingY: toWorldY(FLOOR2 - 2),
      x: toWorldX(Math.round((CX + NAVE_HALF_W + 4 + (B - 6)) * 0.5)),
      z: 0,
      hx: r4(((B - 6 - (CX + NAVE_HALF_W + 4)) * 0.5) * VS),
      hz: r4(((D - C - 12) * 0.5) * VS),
    }),
    Object.freeze({
      roomId: 'west_merchant_loggia',
      floorId: 1,
      kind: 'mezzanine_loggia_walkway',
      floorY: toWorldY(FLOOR2),
      ceilingY: toWorldY(PLATE - 2),
      x: toWorldX(Math.round((A + 6 + (CX - NAVE_HALF_W)) * 0.5)),
      z: 0,
      hx: r4(((CX - NAVE_HALF_W - (A + 6)) * 0.5) * VS),
      hz: r4(((D - C - 12) * 0.5) * VS),
    }),
    Object.freeze({
      roomId: 'east_merchant_loggia',
      floorId: 1,
      kind: 'mezzanine_loggia_walkway',
      floorY: toWorldY(FLOOR2),
      ceilingY: toWorldY(PLATE - 2),
      x: toWorldX(Math.round((CX + NAVE_HALF_W + (B - 6)) * 0.5)),
      z: 0,
      hx: r4(((B - 6 - (CX + NAVE_HALF_W)) * 0.5) * VS),
      hz: r4(((D - C - 12) * 0.5) * VS),
    }),
  ]),
  stairs: Object.freeze([
    Object.freeze({
      id: 'stair_nw_wing_0_to_1',
      fromFloor: 0,
      toFloor: 1,
      fromY: toWorldY(GRADE),
      toY: toWorldY(FLOOR2),
      x: toWorldX(49.5),
      z: toWorldZ(75),
      widthM: r4(STAIR_WIDTH * VS),
      runM: r4((TREADS * STAIR_RUN) * VS),
      direction: '+z',
    }),
    Object.freeze({
      id: 'stair_se_wing_0_to_1',
      fromFloor: 0,
      toFloor: 1,
      fromY: toWorldY(GRADE),
      toY: toWorldY(FLOOR2),
      x: toWorldX(173.5),
      z: toWorldZ(100),
      widthM: r4(STAIR_WIDTH * VS),
      runM: r4((TREADS * STAIR_RUN) * VS),
      direction: '-z',
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'south_triumphal_promenade_arch',
      face: 'front',
      x: 0,
      y: toWorldY(GRADE),
      z: toWorldZ(D),
      clearWidthM: r4((PORTAL_HALF_W * 2 + 1) * VS),
      clearHeightM: r4((PORTAL_SPRING_Y + PORTAL_ARCH_R - GRADE) * VS),
    }),
    Object.freeze({
      id: 'north_triumphal_promenade_arch',
      face: 'rear',
      x: 0,
      y: toWorldY(GRADE),
      z: toWorldZ(C),
      clearWidthM: r4((PORTAL_HALF_W * 2 + 1) * VS),
      clearHeightM: r4((PORTAL_SPRING_Y + PORTAL_ARCH_R - GRADE) * VS),
    }),
  ]),
  waterCavities: Object.freeze(
    DRAIN_CAVITIES_VOX.map((cav) =>
      Object.freeze({
        id: cav.id,
        kind: 'bronze_grated_rainwater_channel',
        min: Object.freeze([toWorldX(cav.x0), toWorldY(cav.y0), toWorldZ(cav.z0)]),
        max: Object.freeze([toWorldX(cav.x1 + 1), toWorldY(cav.y1 + 1), toWorldZ(cav.z1 + 1)]),
        surfaceY: toWorldY(cav.y1 - 0.5),
      })
    )
  ),
});

export const frontageSpec = Object.freeze({
  version: 1,
  frontageWidthM: 12.5,
  depthM: 9.8125,
  storeyHeightsM: Object.freeze([r4((FLOOR2 - GRADE) * SCALE_Y * VS), r4((PLATE - FLOOR2) * SCALE_Y * VS)]),
  streetNormal: Object.freeze([0, 0, 1]),
  awningClearanceM: 2.55,
  joinEdges: Object.freeze([
    Object.freeze({
      side: 'front',
      kind: 'promenade_triumphal_entry',
      planeCoordM: 4.9063,
      normal: Object.freeze([0, 0, 1]),
      spanM: 12.5,
      flushFace: false,
      cornerType: 'quoined_colonnade_return',
    }),
    Object.freeze({
      side: 'rear',
      kind: 'promenade_triumphal_entry',
      planeCoordM: -4.9063,
      normal: Object.freeze([0, 0, -1]),
      spanM: 12.5,
      flushFace: false,
      cornerType: 'quoined_colonnade_return',
    }),
    Object.freeze({
      side: 'left',
      kind: 'street_shopfront_arcade',
      planeCoordM: -6.25,
      normal: Object.freeze([-1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'stepped_arcade_bay',
    }),
    Object.freeze({
      side: 'right',
      kind: 'street_shopfront_arcade',
      planeCoordM: 6.25,
      normal: Object.freeze([1, 0, 0]),
      spanM: 9.8125,
      flushFace: false,
      cornerType: 'stepped_arcade_bay',
    }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({
      socketId: 'sock_main_threshold_door',
      portId: 'main_threshold_door',
      role: 'primary_promenade_arch',
      at: Object.freeze([0, 0.375, 4.786]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 2.53,
      clearHeightM: 2.81,
      thresholdY: 0.45,
    }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze({
      id: 'plinth_market_arcade_promenade',
      minX: -6.25,
      maxX: 6.25,
      minZ: -4.9063,
      maxZ: 4.9063,
      baseY: 0.0,
      topY: 0.45,
      profile: 'stepped_promenade_plinth',
    }),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({
      zone: 'promenade_sandstone_arcade',
      coordMode: 'wall_uv',
      facadeKitId: 'facade_dressed_limestone_ashlar',
      semanticMaterial: 'ashlar',
      yRangeM: Object.freeze([0.45, 6.525]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
    Object.freeze({
      zone: 'plinth_harbor_stone',
      coordMode: 'wall_triplanar',
      facadeKitId: 'facade_weathered_harbor_plinth',
      semanticMaterial: 'stone',
      yRangeM: Object.freeze([0.0, 0.45]),
      faces: Object.freeze(['front', 'rear', 'left', 'right']),
      forbidBaseLayerOverwrite: true,
    }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'fix_arcade_banner_sw', kind: 'banner_bracket', at: Object.freeze([-1.91, 5.4, 4.75]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.6 }),
    Object.freeze({ id: 'fix_arcade_banner_se', kind: 'banner_bracket', at: Object.freeze([1.91, 5.4, 4.75]), normal: Object.freeze([0, 0, 1]), clearanceM: 3.6 }),
    Object.freeze({ id: 'fix_arcade_clock_medallion', kind: 'clock_dial', at: Object.freeze([0, 6.975, 4.42]), normal: Object.freeze([0, 0, 1]), clearanceM: 6.5 }),
    Object.freeze({ id: 'fix_arcade_weathervane', kind: 'weathervane', at: Object.freeze([0, 9.28, 4.15]), normal: Object.freeze([0, 1, 0]), clearanceM: 8.8 }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '采光拱廊商街',
  nameEn: 'Skylit Colonnade Market Arcade',
  category: 'complex',
  baseClass: 'ArchitecturalComplexBase',
  districtId: 'freeport_royal_auction_promenade',
  paletteKey: 'promenade_sandstone_gilt',
  silhouetteType: 'colonnade_arcade',
  stories: 2,
  footprintW: 16.2,
  footprintD: 12.6,
  wallHeightM: 8.4,
  doorClearWidthM: 3.0,
  doorClearHeightM: 3.5,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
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

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function makeAshlarCoursePainter(hex) {
  const tones = [shiftHex(hex, -14), hex, shiftHex(hex, 10)];
  return (x, y, z) => {
    const course = Math.floor(y / 16);
    const block = Math.floor((x + z + (course % 2) * 14) / 28);
    return tones[((block * 3 + course) % 3 + 3) % 3];
  };
}

function makeTerracottaPainter(base, alt) {
  const light = shiftHex(base, 12);
  return (_x, y) => {
    const band = Math.floor(y / 6) % 3;
    return band === 0 ? alt : band === 1 ? base : light;
  };
}

function makePavingPainter(base, accent) {
  const mid = shiftHex(base, -10);
  return (x, _y, z) => {
    const tx = Math.floor(x / 16);
    const tz = Math.floor(z / 16);
    if ((tx + tz) % 4 === 0) return accent;
    return (tx + tz) % 2 === 0 ? base : mid;
  };
}

// Semantic material mapping (docs/architecture_research/semantic_material_table.json):
//   stone_sandstone_promenade -> ashlar, timber_oak_shopfront -> timber, roof_terracotta_mansard -> tile,
//   metal_iron_skylight / metal_bronze_gilt -> metal, foliage_flowerbox -> plaster, emissive_lantern_core -> glaze
function createMaterials() {
  const pal = FREEPORT_DISTRICT_PALETTES.promenade_sandstone_gilt;
  return {
    pal,
    plinthA: paint('ashlar', pal.foundationA),
    plinthB: paint('ashlar', pal.foundationB),
    plinthTrim: paint('ashlar', pal.foundationTrim),
    mossA: paint('plaster', pal.tideMossA),
    mossB: paint('plaster', pal.tideMossB),
    wallMain: paint('ashlar', pal.wallPrimary),
    wallMainFlat: paint('ashlar', pal.wallPrimary),
    wallWarm: paint('ashlar', pal.wallSecondary),
    wallDeep: paint('ashlar', pal.wallTertiary),
    wallShadow: paint('ashlar', pal.wallShadow),
    quoinDark: paint('ashlar', pal.quoinDark),
    quoinLight: paint('ashlar', pal.quoinLight),
    pilaster: paint('ashlar', pal.pilasterStone),
    cornice: paint('ashlar', pal.corniceTrim),
    oakDark: paint('timber', pal.timberFrame),
    oakPlank: paint('timber', pal.timberPlank),
    oakLight: paint('timber', pal.timberLight),
    shutter: paint('timber', pal.shutterHex),
    roofMain: paint('tile', pal.roofPrimary),
    roofFlat: paint('tile', pal.roofPrimary),
    roofSub: paint('tile', pal.roofSecondary),
    roofLight: paint('tile', pal.roofLight),
    roofDark: paint('tile', pal.roofDark),
    ridge: paint('metal', pal.roofRidge),
    iron: paint('metal', pal.metalDark),
    bronze: paint('metal', pal.bronzeMid),
    gilt: paint('metal', pal.bronzeBright),
    verdigris: paint('metal', pal.verdigrisHex),
    awningRed: pal.awningA,
    awningCream: pal.awningB,
    bannerBlue: pal.bannerAccent,
    flowerRed: paint('plaster', pal.flowerA),
    flowerGold: paint('plaster', pal.flowerB),
    windowGlow: pal.windowGlow,
    lanternCore: pal.lanternCore,
    paving: paint('ashlar', pal.wallSecondary),
    slateChannel: paint('ashlar', 0x45494d),
  };
}

function makeScaledGridProxy(realGrid, sx, sy, sz) {
  const mapLo = (v, s) => Math.round(v * s);
  const mapHi = (v, lo, s) => Math.max(lo, Math.round((v + 1) * s) - 1);
  return {
    dimX: DIM_X,
    dimY: DIM_Y,
    dimZ: DIM_Z,
    voxelSize: VS,
    box(x0, y0, z0, x1, y1, z1, col, mat) {
      if (col === 0 || col == null) {
        this.clearBox(x0, y0, z0, x1, y1, z1);
        return;
      }
      const effMat = mat || MAT_ASHLAR;
      const a0 = Math.min(x0, x1), a1 = Math.max(x0, x1);
      const b0 = Math.min(y0, y1), b1 = Math.max(y0, y1);
      const c0 = Math.min(z0, z1), c1 = Math.max(z0, z1);
      const rx0 = mapLo(a0, sx), rx1 = mapHi(a1, rx0, sx);
      const ry0 = mapLo(b0, sy), ry1 = mapHi(b1, ry0, sy);
      const rz0 = mapLo(c0, sz), rz1 = mapHi(c1, rz0, sz);
      realGrid.box(rx0, ry0, rz0, rx1, ry1, rz1, col, effMat);
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const a0 = Math.min(x0, x1), a1 = Math.max(x0, x1);
      const b0 = Math.min(y0, y1), b1 = Math.max(y0, y1);
      const c0 = Math.min(z0, z1), c1 = Math.max(z0, z1);
      const rx0 = mapLo(a0, sx), rx1 = mapHi(a1, rx0, sx);
      const ry0 = mapLo(b0, sy), ry1 = mapHi(b1, ry0, sy);
      const rz0 = mapLo(c0, sz), rz1 = mapHi(c1, rz0, sz);
      realGrid.clearBox(rx0, ry0, rz0, rx1, ry1, rz1);
    },
    set(x, y, z, col, mat) {
      this.box(x, y, z, x, y, z, col, mat);
    },
    pruneFloatingVoxels(opts) {
      realGrid.pruneFloatingVoxels(opts);
    },
  };
}

function buildFoundationAndDrainage(g, m, isLod1) {
  g.box(A - 4, 0, C - 4, B + 4, 3, D + 4, m.plinthA, MAT_STONE);
  g.box(A - 2, 4, C - 2, B + 2, GRADE - 1, D + 2, m.plinthB, MAT_STONE);
  g.box(A - 2, GRADE, C - 2, B + 2, GRADE, D + 2, m.paving, MAT_ASHLAR);

  g.box(A - 4, 3, C - 4, B + 4, 3, C - 3, m.plinthTrim, MAT_ASHLAR);
  g.box(A - 4, 3, D + 3, B + 4, 3, D + 4, m.plinthTrim, MAT_ASHLAR);
  g.box(A - 4, 3, C - 4, A - 3, 3, D + 4, m.plinthTrim, MAT_ASHLAR);
  g.box(B + 3, 3, C - 4, B + 4, 3, D + 4, m.plinthTrim, MAT_ASHLAR);

  if (!isLod1) {
    for (let x = A; x <= B; x += 28) {
      g.box(x, 0, C - 4, x + 3, 1, C - 4, m.mossA, MAT_FOLIAGE);
      g.box(x + 12, 0, D + 4, x + 15, 1, D + 4, m.mossB, MAT_FOLIAGE);
    }
  }

  for (const dir of [-1, 1]) {
    const zBase = dir > 0 ? D + 2 : C - 2;
    for (let step = 0; step < 3; step++) {
      const z0 = dir > 0 ? zBase + 1 + step * 3 : zBase - 3 - step * 3;
      const z1 = dir > 0 ? zBase + 3 + step * 3 : zBase - 1 - step * 3;
      const topY = GRADE - 1 - step * 2;
      g.box(CX - 34, 0, z0, CX + 34, topY, z1, step === 0 ? m.plinthTrim : m.plinthB, step === 0 ? MAT_ASHLAR : MAT_STONE);
      for (const sx of [-1, 1]) {
        g.box(CX + sx * 35, 0, z0, CX + sx * 39, GRADE, z1, m.pilaster, MAT_ASHLAR);
        g.box(CX + sx * 35, GRADE + 1, z0, CX + sx * 39, GRADE + 1, z1, m.cornice, MAT_ASHLAR);
      }
    }
  }

  g.box(CX - 23, GRADE, C, CX - 22, GRADE, D, m.quoinDark, MAT_STONE);
  g.box(CX + 22, GRADE, C, CX + 23, GRADE, D, m.quoinDark, MAT_STONE);
  g.box(CX - 2, GRADE, C, CX + 2, GRADE, D, m.pilaster, MAT_ASHLAR);
  if (!isLod1) {
    for (let z = C + 12; z <= D - 12; z += 24) {
      g.box(CX - 5, GRADE, z - 1, CX + 5, GRADE, z + 1, m.quoinLight, MAT_ASHLAR);
      g.box(CX - 1, GRADE, z, CX + 1, GRADE, z, m.bronze, MAT_FORGED);
    }
  }

  for (const cav of DRAIN_CAVITIES_VOX) {
    g.box(cav.x0 - 1, cav.y0 - 1, cav.z0 - 1, cav.x1 + 1, GRADE, cav.z1 + 1, m.slateChannel, MAT_STONE);
    g.clearBox(cav.x0, cav.y0, cav.z0, cav.x1, GRADE, cav.z1);
    g.box(cav.x0 - 1, GRADE, cav.z0, cav.x0 - 1, GRADE, cav.z1, m.bronze, MAT_FORGED);
    g.box(cav.x1 + 1, GRADE, cav.z0, cav.x1 + 1, GRADE, cav.z1, m.bronze, MAT_FORGED);
    for (let z = cav.z0 + 4; z <= cav.z1 - 4; z += 10) {
      g.box(cav.x0, GRADE, z, cav.x1, GRADE, z + 1, m.gilt, MAT_BRASS);
    }
  }
}

function buildPerimeterShell(g, m, isLod1) {
  const wallThick = 5;

  g.box(A, GRADE + 1, D - wallThick + 1, B, PLATE, D, m.wallMain, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, B, PLATE, C + wallThick - 1, m.wallMain, MAT_ASHLAR);
  g.box(A, GRADE + 1, C, A + wallThick - 1, PLATE, D, m.wallMain, MAT_ASHLAR);
  g.box(B - wallThick + 1, GRADE + 1, C, B, PLATE, D, m.wallMain, MAT_ASHLAR);

  const corners = [
    [A, C, -1, -1],
    [B, C, 1, -1],
    [A, D, -1, 1],
    [B, D, 1, 1],
  ];
  for (const [cx, cz, sx, sz] of corners) {
    g.box(cx - 2, 0, cz - 2, cx + 2, GRADE + 2, cz + 2, m.quoinDark, MAT_STONE);
    for (let y = GRADE + 3; y <= PLATE - 6; y += 8) {
      const longX = Math.floor((y - GRADE) / 8) % 2 === 0;
      const dx = longX ? 6 : 4;
      const dz = longX ? 4 : 6;
      const col = longX ? m.quoinLight : m.quoinDark;
      g.box(
        sx < 0 ? cx - 2 : cx - dx,
        y,
        sz < 0 ? cz - 2 : cz - dz,
        sx < 0 ? cx + dx : cx + 2,
        y + 5,
        sz < 0 ? cz + dz : cz + 2,
        col,
        MAT_ASHLAR
      );
    }
  }

  const beltY0 = FLOOR2 - 3;
  const beltY1 = FLOOR2 + 2;
  g.box(A - 3, beltY0 + 2, C - 3, B + 3, beltY1, C + 1, m.cornice, MAT_ASHLAR);
  g.box(A - 3, beltY0 + 2, D - 1, B + 3, beltY1, D + 3, m.cornice, MAT_ASHLAR);
  g.box(A - 3, beltY0 + 2, C - 3, A + 1, beltY1, D + 3, m.cornice, MAT_ASHLAR);
  g.box(B - 1, beltY0 + 2, C - 3, B + 3, beltY1, D + 3, m.cornice, MAT_ASHLAR);

  g.box(A - 3, FLOOR2, C - 3, B + 3, FLOOR2, C - 3, m.gilt, MAT_BRASS);
  g.box(A - 3, FLOOR2, D + 3, B + 3, FLOOR2, D + 3, m.gilt, MAT_BRASS);
  g.box(A - 3, FLOOR2, C - 3, A - 3, FLOOR2, D + 3, m.gilt, MAT_BRASS);
  g.box(B + 3, FLOOR2, C - 3, B + 3, FLOOR2, D + 3, m.gilt, MAT_BRASS);

  if (!isLod1) {
    for (let x = A; x <= B; x += 12) {
      g.box(x, beltY0, C - 2, x + 2, beltY0 + 1, C, m.pilaster, MAT_ASHLAR);
      g.box(x, beltY0, D, x + 2, beltY0 + 1, D + 2, m.pilaster, MAT_ASHLAR);
    }
    for (let z = C; z <= D; z += 12) {
      g.box(A - 2, beltY0, z, A, beltY0 + 1, z + 2, m.pilaster, MAT_ASHLAR);
      g.box(B, beltY0, z, B + 2, beltY0 + 1, z + 2, m.pilaster, MAT_ASHLAR);
    }
  }

  g.box(A - 2, PLATE - 6, C - 2, B + 2, PLATE - 5, C + 1, m.pilaster, MAT_ASHLAR);
  g.box(A - 2, PLATE - 6, D - 1, B + 2, PLATE - 5, D + 2, m.pilaster, MAT_ASHLAR);
  g.box(A - 2, PLATE - 6, C - 2, A + 1, PLATE - 5, D + 2, m.pilaster, MAT_ASHLAR);
  g.box(B - 1, PLATE - 6, C - 2, B + 2, PLATE - 5, D + 2, m.pilaster, MAT_ASHLAR);

  g.box(A - 1, PLATE - 4, C - 1, B + 1, PLATE - 2, C + 1, m.wallDeep, MAT_ASHLAR);
  g.box(A - 1, PLATE - 4, D - 1, B + 1, PLATE - 2, D + 1, m.wallDeep, MAT_ASHLAR);
  g.box(A - 1, PLATE - 4, C - 1, A + 1, PLATE - 2, D + 1, m.wallDeep, MAT_ASHLAR);
  g.box(B - 1, PLATE - 4, C - 1, B + 1, PLATE - 2, D + 1, m.wallDeep, MAT_ASHLAR);

  if (!isLod1) {
    for (let x = A + 4; x <= B - 4; x += 16) {
      g.box(x, PLATE - 4, C - 3, x + 2, PLATE - 2, C - 1, m.bronze, MAT_FORGED);
      g.box(x, PLATE - 4, D + 1, x + 2, PLATE - 2, D + 3, m.bronze, MAT_FORGED);
    }
    for (let z = C + 4; z <= D - 4; z += 16) {
      g.box(A - 3, PLATE - 4, z, A - 1, PLATE - 2, z + 2, m.bronze, MAT_FORGED);
      g.box(B + 1, PLATE - 4, z, B + 3, PLATE - 2, z + 2, m.bronze, MAT_FORGED);
    }
  }

  g.box(A - 4, PLATE - 1, C - 4, B + 4, PLATE + 1, C + 1, m.cornice, MAT_ASHLAR);
  g.box(A - 4, PLATE - 1, D - 1, B + 4, PLATE + 1, D + 4, m.cornice, MAT_ASHLAR);
  g.box(A - 4, PLATE - 1, C - 4, A + 1, PLATE + 1, D + 4, m.cornice, MAT_ASHLAR);
  g.box(B - 1, PLATE - 1, C - 4, B + 4, PLATE + 1, D + 4, m.cornice, MAT_ASHLAR);

  g.box(A - 4, PLATE + 2, C - 4, B + 4, PLATE + 2, C - 3, m.gilt, MAT_BRASS);
  g.box(A - 4, PLATE + 2, D + 3, B + 4, PLATE + 2, D + 4, m.gilt, MAT_BRASS);
  g.box(A - 4, PLATE + 2, C - 4, A - 3, PLATE + 2, D + 4, m.gilt, MAT_BRASS);
  g.box(B + 3, PLATE + 2, C - 4, B + 4, PLATE + 2, D + 4, m.gilt, MAT_BRASS);
}

function buildTriumphalEndFacades(g, m, glassSpecs, clothSpecs, isLod1) {
  for (const face of ['front', 'rear']) {
    const plane = face === 'front' ? D : C;
    const sign = face === 'front' ? 1 : -1;
    const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
    const faceYaw = face === 'front' ? 0 : Math.PI;

    for (let dx = -PORTAL_HALF_W; dx <= PORTAL_HALF_W; dx++) {
      const archH = Math.round(Math.sqrt(Math.max(0, PORTAL_ARCH_R * PORTAL_ARCH_R - dx * dx)));
      const topY = PORTAL_SPRING_Y + archH;
      g.clearBox(CX + dx, GRADE + 1, plane - 5, CX + dx, topY, plane + 5);
    }

    archRing(stamp, {
      center: CX,
      spring: PORTAL_SPRING_Y,
      radius: PORTAL_ARCH_R,
      thickness: 6,
      depth: 5,
      stone: m.pilaster,
      joint: m.quoinDark,
      key: m.gilt,
    });

    const sideArchR = 13;
    const sideSpring = GRADE + 26;
    for (const sx of [-1, 1]) {
      const acx = CX + sx * 60;
      for (let dx = -sideArchR; dx <= sideArchR; dx++) {
        const ah = Math.round(Math.sqrt(Math.max(0, sideArchR * sideArchR - dx * dx)));
        g.clearBox(acx + dx, GRADE + 1, plane - 5, acx + dx, sideSpring + ah, plane + 5);
      }
      archRing(stamp, {
        center: acx,
        spring: sideSpring,
        radius: sideArchR,
        thickness: 4,
        depth: 4,
        stone: m.pilaster,
        joint: m.quoinDark,
        key: m.bronze,
      });

      stamp(acx - 16, sideSpring + sideArchR + 5, 1, acx + 16, sideSpring + sideArchR + 8, 2, m.cornice, MAT_ASHLAR);
      stamp(acx - 3, sideSpring + sideArchR + 2, 1, acx + 3, sideSpring + sideArchR + 6, 3, m.gilt, MAT_BRASS);
    }

    const pierCenters = [CX - 86, CX - 34, CX + 34, CX + 86];
    for (const pcx of pierCenters) {
      g.box(pcx - 5, 0, plane + sign * 2 - 4, pcx + 5, GRADE, plane + sign * 2 + 4, m.plinthA, MAT_STONE);
      steppedPier(stamp, {
        center: pcx,
        base: GRADE,
        spring: FLOOR2 - 4,
        half: 4,
        stone: m.pilaster,
        trim: m.cornice,
      });
      stamp(pcx - 1, GRADE + 8, 5, pcx + 1, FLOOR2 - 10, 5, m.bronze, MAT_FORGED);

      steppedPier(stamp, {
        center: pcx,
        base: FLOOR2 + 2,
        spring: PLATE - 6,
        half: 3,
        stone: m.pilaster,
        trim: m.cornice,
      });
      stamp(pcx - 4, PLATE - 8, 1, pcx + 4, PLATE - 7, 4, m.gilt, MAT_BRASS);
      stamp(pcx - 1, GRADE + 28, 5, pcx + 1, GRADE + 30, 8, m.iron, MAT_IRON);
      stamp(pcx - 1, GRADE + 24, 7, pcx + 1, GRADE + 27, 9, m.lanternCore, MAT_LAMP);
    }

    const upperArchR = 20;
    const upperSpring = FLOOR2 + 24;
    for (let dx = -upperArchR; dx <= upperArchR; dx++) {
      const ah = Math.round(Math.sqrt(Math.max(0, upperArchR * upperArchR - dx * dx)));
      g.clearBox(CX + dx, FLOOR2 + 8, plane - 5, CX + dx, upperSpring + ah, plane + 3);
    }
    archRing(stamp, {
      center: CX,
      spring: upperSpring,
      radius: upperArchR,
      thickness: 4,
      depth: 4,
      stone: m.pilaster,
      joint: m.quoinDark,
      key: m.gilt,
    });
    stamp(CX - upperArchR, FLOOR2 + 3, 0, CX + upperArchR, FLOOR2 + 9, 2, m.cornice, MAT_ASHLAR);
    if (!isLod1) {
      for (let x = CX - upperArchR + 3; x <= CX + upperArchR - 3; x += 6) {
        g.clearBox(x, FLOOR2 + 4, plane - 2, x + 1, FLOOR2 + 7, plane + 3);
      }
      stamp(CX - 1, FLOOR2 + 9, -2, CX + 1, upperSpring + upperArchR - 1, -1, m.bronze, MAT_FORGED);
      for (const mx of [-10, 10]) {
        stamp(CX + mx, FLOOR2 + 9, -2, CX + mx, upperSpring + 14, -1, m.iron, MAT_IRON);
      }
      stamp(CX - upperArchR + 2, upperSpring, -2, CX + upperArchR - 2, upperSpring + 1, -1, m.bronze, MAT_FORGED);
    }
    glassSpecs.push({
      vx: CX,
      vy: FLOOR2 + 24,
      vz: plane - sign * 2,
      wVox: upperArchR * 2 - 2,
      hVox: 30,
      pitch: 0,
      yaw: faceYaw,
      roll: 0,
      tint: 0xd9ecff,
    });

    for (const sx of [-1, 1]) {
      const wcx = CX + sx * 60;
      const wHalf = 11;
      const wy0 = FLOOR2 + 12;
      const wy1 = PLATE - 14;

      g.clearBox(wcx - wHalf, wy0, plane - 5, wcx + wHalf, wy1, plane + 2);
      stamp(wcx - wHalf - 3, wy0 - 3, 0, wcx + wHalf + 3, wy0 - 1, 4, m.cornice, MAT_ASHLAR);
      stamp(wcx - wHalf - 2, wy0 - 6, 1, wcx - wHalf, wy0 - 4, 3, m.pilaster, MAT_ASHLAR);
      stamp(wcx + wHalf, wy0 - 6, 1, wcx + wHalf + 2, wy0 - 4, 3, m.pilaster, MAT_ASHLAR);
      if (!isLod1) {
        stamp(wcx - 7, wy0, 1, wcx + 7, wy0 + 1, 3, m.oakDark, MAT_TIMBER);
        stamp(wcx - 5, wy0 + 2, 2, wcx - 2, wy0 + 2, 2, m.flowerRed, MAT_FOLIAGE);
        stamp(wcx + 2, wy0 + 2, 2, wcx + 5, wy0 + 2, 2, m.flowerGold, MAT_FOLIAGE);
      }

      stamp(wcx - wHalf - 3, wy1 + 1, 0, wcx + wHalf + 3, wy1 + 3, 4, m.cornice, MAT_ASHLAR);
      stamp(wcx - wHalf + 2, wy1 + 4, 1, wcx + wHalf - 2, wy1 + 5, 3, m.pilaster, MAT_ASHLAR);
      stamp(wcx - 2, wy1 + 1, 2, wcx + 2, wy1 + 5, 4, m.gilt, MAT_BRASS);

      if (!isLod1) {
        for (const shDir of [-1, 1]) {
          const sx0 = shDir < 0 ? wcx - wHalf - 6 : wcx + wHalf + 1;
          const sx1 = shDir < 0 ? wcx - wHalf - 1 : wcx + wHalf + 6;
          stamp(sx0, wy0, 1, sx1, wy1, 2, m.shutter, MAT_TIMBER);
        }
        stamp(wcx, wy0, -2, wcx, wy1, -1, m.oakDark, MAT_TIMBER);
        stamp(wcx - wHalf, Math.round((wy0 + wy1) * 0.5), -2, wcx + wHalf, Math.round((wy0 + wy1) * 0.5), -1, m.oakDark, MAT_TIMBER);
      }

      glassSpecs.push({
        vx: wcx,
        vy: (wy0 + wy1) * 0.5,
        vz: plane - sign * 2,
        wVox: wHalf * 2,
        hVox: wy1 - wy0,
        pitch: 0,
        yaw: faceYaw,
        roll: 0,
        tint: 0xffe4ad,
      });
    }

    for (const sx of [-1, 1]) {
      const bx = CX + sx * 34;
      stamp(bx - 5, FLOOR2 + 34, 4, bx + 5, FLOOR2 + 35, 8, m.bronze, MAT_FORGED);
      stamp(bx - 6, FLOOR2 + 34, 8, bx - 6, FLOOR2 + 35, 8, m.gilt, MAT_BRASS);
      stamp(bx + 6, FLOOR2 + 34, 8, bx + 6, FLOOR2 + 35, 8, m.gilt, MAT_BRASS);
      clothSpecs.push({
        vx: bx,
        vy: FLOOR2 + 20,
        vz: plane + sign * 8.5,
        wM: r4(0.72 * PROP_SCALE_X),
        hM: r4(1.95 * PROP_SCALE_Y),
        rot: [0, faceYaw, 0],
        tint: sx < 0 ? m.awningRed : m.bannerBlue,
        pin: 'top',
        amp: 0.08,
      });
    }
  }
}

function buildSideArcadeElevations(g, m, glassSpecs, clothSpecs, isLod1) {
  for (const face of ['left', 'right']) {
    const plane = face === 'left' ? A : B;
    const sign = face === 'left' ? -1 : 1;
    const stamp = typedWallFrame(g, face, plane, MAT_ASHLAR);
    const sideYaw = face === 'right' ? Math.PI * 0.5 : -Math.PI * 0.5;

    for (const pz of SIDE_PIER_Z) {
      g.box(plane + sign * 2 - 4, 0, pz - 4, plane + sign * 2 + 4, GRADE, pz + 4, m.plinthA, MAT_STONE);
      steppedPier(stamp, {
        center: pz,
        base: GRADE,
        spring: FLOOR2 - 4,
        half: 3,
        stone: m.pilaster,
        trim: m.cornice,
      });
      steppedPier(stamp, {
        center: pz,
        base: FLOOR2 + 2,
        spring: PLATE - 6,
        half: 3,
        stone: m.pilaster,
        trim: m.cornice,
      });
      stamp(pz, GRADE + 10, 4, pz, FLOOR2 - 10, 4, m.bronze, MAT_FORGED);

      const bracketY = GRADE + 34;
      stamp(pz - 1, bracketY, 3, pz + 1, bracketY + 1, 10, m.iron, MAT_IRON);
      stamp(pz, bracketY - 3, 4, pz, bracketY - 1, 7, m.bronze, MAT_FORGED);
      stamp(pz - 1, bracketY - 5, 8, pz + 1, bracketY - 1, 10, m.lanternCore, MAT_LAMP);
      stamp(pz - 1, bracketY - 6, 8, pz + 1, bracketY - 6, 10, m.gilt, MAT_BRASS);
    }

    for (let bi = 0; bi < SIDE_BAY_Z.length; bi++) {
      const bz = SIDE_BAY_Z[bi];
      const isCenterBay = bi === 2;
      const archR = 9;
      const springY = GRADE + 24;
      const openBottomY = isCenterBay ? GRADE + 1 : GRADE + 11;

      for (let dz = -archR; dz <= archR; dz++) {
        const ah = Math.round(Math.sqrt(Math.max(0, archR * archR - dz * dz)));
        g.clearBox(plane - 5, openBottomY, bz + dz, plane + 5, springY + ah, bz + dz);
      }

      archRing(stamp, {
        center: bz,
        spring: springY,
        radius: archR,
        thickness: 3,
        depth: 4,
        stone: m.pilaster,
        joint: m.quoinDark,
        key: m.bronze,
      });

      if (!isCenterBay) {
        stamp(bz - archR - 1, GRADE + 1, -2, bz + archR + 1, GRADE + 10, 1, m.oakPlank, MAT_TIMBER);
        stamp(bz - archR - 2, GRADE + 9, 0, bz + archR + 2, GRADE + 10, 3, m.oakDark, MAT_TIMBER);
        if (!isLod1) {
          stamp(bz - 3, openBottomY, -1, bz - 3, springY + 6, 0, m.oakDark, MAT_TIMBER);
          stamp(bz + 3, openBottomY, -1, bz + 3, springY + 6, 0, m.oakDark, MAT_TIMBER);
          stamp(bz - archR, GRADE + 22, -1, bz + archR, GRADE + 22, 0, m.oakDark, MAT_TIMBER);
        }

        glassSpecs.push({
          vx: plane - sign * 2,
          vy: (openBottomY + springY + 6) * 0.5,
          vz: bz,
          wVox: archR * 2 - 1,
          hVox: springY + 6 - openBottomY,
          pitch: 0,
          yaw: sideYaw,
          roll: 0,
          tint: 0xffe8b5,
        });

        const awnY = springY + archR + 4;
        stamp(bz - archR - 2, awnY, 1, bz + archR + 2, awnY + 1, 4, m.oakDark, MAT_TIMBER);
        for (const az of [bz - archR - 1, bz + archR + 1]) {
          stamp(az, awnY - 3, 2, az, awnY - 1, 7, m.oakLight, MAT_TIMBER);
        }
        clothSpecs.push({
          vx: plane + sign * 5.2,
          vy: awnY - 1.4,
          vz: bz,
          wM: r4((archR * 2 + 2) * SCALE_Z * VS),
          hM: r4(0.78 * PROP_SCALE_Y),
          rot: [-Math.PI * 0.5, sign * (Math.PI * 0.5 - 0.52), sign * Math.PI * 0.5],
          tint: bi % 2 === 0 ? m.awningRed : m.awningCream,
          pin: 'top',
          amp: 0.04,
        });
      } else {
        stamp(bz - archR, springY, -1, bz + archR, springY + 1, 0, m.bronze, MAT_FORGED);
        stamp(bz, springY, -1, bz, springY + archR - 1, 0, m.gilt, MAT_BRASS);
      }

      const wy0 = FLOOR2 + 12;
      const wy1 = PLATE - 14;
      const wHalf = 8;
      g.clearBox(plane - 5, wy0, bz - wHalf, plane + 5, wy1, bz + wHalf);

      stamp(bz - wHalf - 2, wy0 - 3, 0, bz + wHalf + 2, wy0 - 1, 4, m.cornice, MAT_ASHLAR);
      stamp(bz - wHalf - 1, wy0 - 5, 1, bz - wHalf + 1, wy0 - 4, 3, m.pilaster, MAT_ASHLAR);
      stamp(bz + wHalf - 1, wy0 - 5, 1, bz + wHalf + 1, wy0 - 4, 3, m.pilaster, MAT_ASHLAR);
      stamp(bz - wHalf - 2, wy1 + 1, 0, bz + wHalf + 2, wy1 + 3, 4, m.cornice, MAT_ASHLAR);
      stamp(bz - 2, wy1 + 1, 2, bz + 2, wy1 + 5, 4, m.gilt, MAT_BRASS);

      if (!isLod1) {
        for (const sd of [-1, 1]) {
          const z0 = sd < 0 ? bz - wHalf - 4 : bz + wHalf + 1;
          const z1 = sd < 0 ? bz - wHalf - 1 : bz + wHalf + 4;
          stamp(z0, wy0, 1, z1, wy1, 2, m.shutter, MAT_TIMBER);
        }
        stamp(bz, wy0, -2, bz, wy1, -1, m.oakDark, MAT_TIMBER);
        stamp(bz - wHalf, Math.round((wy0 + wy1) * 0.5), -2, bz + wHalf, Math.round((wy0 + wy1) * 0.5), -1, m.oakDark, MAT_TIMBER);
      }

      glassSpecs.push({
        vx: plane - sign * 2,
        vy: (wy0 + wy1) * 0.5,
        vz: bz,
        wVox: wHalf * 2,
        hVox: wy1 - wy0,
        pitch: 0,
        yaw: sideYaw,
        roll: 0,
        tint: 0xffe4ad,
      });
    }
  }
}

function buildWalkableInterior(g, m, isLod1) {
  const innerX0 = A + 5; // 17
  const innerX1 = B - 5; // 206
  const innerZ0 = C + 5; // 17
  const innerZ1 = D - 5; // 158
  const westColX = CX - NAVE_HALF_W; // 82
  const eastColX = CX + NAVE_HALF_W; // 142

  // 2nd-Floor Merchant Loggia Slabs (West & East wings + Front/Rear transverse gallery bridges)
  g.box(innerX0, FLOOR2 - 2, innerZ0, westColX + 2, FLOOR2, innerZ1, m.oakPlank, MAT_TIMBER);
  g.box(eastColX - 2, FLOOR2 - 2, innerZ0, innerX1, FLOOR2, innerZ1, m.oakPlank, MAT_TIMBER);
  g.box(westColX, FLOOR2 - 2, innerZ0, eastColX, FLOOR2, innerZ0 + 10, m.oakPlank, MAT_TIMBER);
  g.box(westColX, FLOOR2 - 2, innerZ1 - 10, eastColX, FLOOR2, innerZ1, m.oakPlank, MAT_TIMBER);

  g.box(westColX + 2, FLOOR2 - 2, innerZ0 + 10, westColX + 3, FLOOR2 + 1, innerZ1 - 10, m.cornice, MAT_ASHLAR);
  g.box(eastColX - 3, FLOOR2 - 2, innerZ0 + 10, eastColX - 2, FLOOR2 + 1, innerZ1 - 10, m.cornice, MAT_ASHLAR);
  g.box(westColX + 2, FLOOR2 - 2, innerZ0 + 10, eastColX - 2, FLOOR2 + 1, innerZ0 + 11, m.cornice, MAT_ASHLAR);
  g.box(westColX + 2, FLOOR2 - 2, innerZ1 - 11, eastColX - 2, FLOOR2 + 1, innerZ1 - 10, m.cornice, MAT_ASHLAR);

  const railY = FLOOR2 + 12;
  g.box(westColX + 1, railY, innerZ0 + 10, westColX + 3, railY + 1, innerZ1 - 10, m.cornice, MAT_ASHLAR);
  g.box(eastColX - 3, railY, innerZ0 + 10, eastColX - 1, railY + 1, innerZ1 - 10, m.cornice, MAT_ASHLAR);
  g.box(westColX + 1, railY, innerZ0 + 10, eastColX - 1, railY + 1, innerZ0 + 12, m.cornice, MAT_ASHLAR);
  g.box(westColX + 1, railY, innerZ1 - 12, eastColX - 1, railY + 1, innerZ1 - 10, m.cornice, MAT_ASHLAR);

  for (let z = innerZ0 + 14; z <= innerZ1 - 14; z += 8) {
    g.box(westColX + 2, FLOOR2 + 2, z, westColX + 2, railY - 1, z + 1, m.bronze, MAT_FORGED);
    g.box(eastColX - 2, FLOOR2 + 2, z, eastColX - 2, railY - 1, z + 1, m.bronze, MAT_FORGED);
  }
  for (let x = westColX + 6; x <= eastColX - 6; x += 8) {
    g.box(x, FLOOR2 + 2, innerZ0 + 11, x + 1, railY - 1, innerZ0 + 11, m.bronze, MAT_FORGED);
    g.box(x, FLOOR2 + 2, innerZ1 - 11, x + 1, railY - 1, innerZ1 - 11, m.bronze, MAT_FORGED);
  }

  for (const colX of [westColX, eastColX]) {
    for (const pz of SIDE_PIER_Z) {
      g.box(colX - 3, 0, pz - 3, colX + 3, GRADE + 4, pz + 3, m.quoinDark, MAT_STONE);
      g.box(colX - 2, GRADE + 5, pz - 2, colX + 2, FLOOR2 - 5, pz + 2, m.pilaster, MAT_ASHLAR);
      g.box(colX - 3, FLOOR2 - 4, pz - 3, colX + 3, FLOOR2 - 2, pz + 3, m.cornice, MAT_ASHLAR);

      const inSign = colX < CX ? 1 : -1;
      g.box(colX + inSign * 3, GRADE + 34, pz, colX + inSign * 6, GRADE + 35, pz, m.bronze, MAT_FORGED);
      g.box(colX + inSign * 5, GRADE + 29, pz - 1, colX + inSign * 7, GRADE + 33, pz + 1, m.lanternCore, MAT_LAMP);

      g.box(colX - 2, FLOOR2 + 1, pz - 2, colX + 2, PLATE + 4, pz + 2, m.pilaster, MAT_ASHLAR);
      g.box(colX - 3, PLATE + 5, pz - 3, colX + 3, PLATE + 7, pz + 3, m.cornice, MAT_ASHLAR);
    }

    g.box(colX - 2, FLOOR2 - 7, innerZ0, colX + 2, FLOOR2 - 3, innerZ1, m.wallWarm, MAT_ASHLAR);
    g.box(colX - 2, PLATE - 2, innerZ0, colX + 2, PLATE + 6, innerZ1, m.cornice, MAT_ASHLAR);
  }

  if (!isLod1) {
    for (const bz of [SIDE_BAY_Z[1], SIDE_BAY_Z[3]]) {
      g.box(innerX0 + 1, GRADE + 1, bz - 9, innerX0 + 7, GRADE + 11, bz + 9, m.oakPlank, MAT_TIMBER);
      g.box(innerX0 + 1, GRADE + 12, bz - 10, innerX0 + 8, GRADE + 12, bz + 10, m.oakLight, MAT_TIMBER);
      g.box(innerX1 - 7, GRADE + 1, bz - 9, innerX1 - 1, GRADE + 11, bz + 9, m.oakPlank, MAT_TIMBER);
      g.box(innerX1 - 8, GRADE + 12, bz - 10, innerX1 - 1, GRADE + 12, bz + 10, m.oakLight, MAT_TIMBER);
    }
  }

  // 1) West Wing Staircase (x = 42..57, z = 35..115 ascending South +Z from y=8 to y=62)
  const nwX0 = 42;
  const nwX1 = nwX0 + STAIR_WIDTH - 1;
  const nwZStart = 35;
  const nwZEnd = nwZStart + TREADS * STAIR_RUN - 1;
  g.clearBox(nwX0, FLOOR2 - 2, nwZStart, nwX1, PLATE - 4, nwZEnd);
  for (let i = 0; i < TREADS; i++) {
    const sy = GRADE + (i + 1) * STAIR_RISE;
    const sz0 = nwZStart + i * STAIR_RUN;
    const sz1 = sz0 + STAIR_RUN - 1;
    g.box(nwX0, GRADE + 1, sz0, nwX1, sy, sz1, i % 2 === 0 ? m.wallWarm : m.pilaster, MAT_ASHLAR);
    g.clearBox(nwX0, sy + 1, sz0, nwX1, PLATE - 4, sz1);
  }
  g.clearBox(nwX0, GRADE + 1, innerZ0, nwX1, FLOOR2 - 3, nwZStart - 1);
  g.clearBox(nwX0, FLOOR2 + 1, nwZEnd + 1, nwX1, PLATE - 4, nwZEnd + 20);
  for (const gx of [nwX0 - 2, nwX1 + 1]) {
    g.box(gx, FLOOR2 + 1, nwZStart, gx + 1, FLOOR2 + 12, nwZEnd, m.oakDark, MAT_TIMBER);
    g.clearBox(gx, FLOOR2 + 3, nwZStart + 3, gx + 1, FLOOR2 + 10, nwZEnd - 3);
    for (let z = nwZStart + 4; z <= nwZEnd - 4; z += 10) {
      g.box(gx, FLOOR2 + 3, z, gx + 1, FLOOR2 + 10, z + 1, m.oakPlank, MAT_TIMBER);
    }
  }

  // 2) East Wing Staircase (x = 166..181, z = 140..60 ascending North -Z from y=8 to y=62)
  const seX0 = 166;
  const seX1 = seX0 + STAIR_WIDTH - 1;
  const seZStart = 140;
  const seZEnd = seZStart - TREADS * STAIR_RUN + 1;
  g.clearBox(seX0, FLOOR2 - 2, seZEnd, seX1, PLATE - 4, seZStart);
  for (let i = 0; i < TREADS; i++) {
    const sy = GRADE + (i + 1) * STAIR_RISE;
    const sz1 = seZStart - i * STAIR_RUN;
    const sz0 = sz1 - STAIR_RUN + 1;
    g.box(seX0, GRADE + 1, sz0, seX1, sy, sz1, i % 2 === 0 ? m.wallWarm : m.pilaster, MAT_ASHLAR);
    g.clearBox(seX0, sy + 1, sz0, seX1, PLATE - 4, sz1);
  }
  g.clearBox(seX0, GRADE + 1, seZStart + 1, seX1, FLOOR2 - 3, innerZ1);
  g.clearBox(seX0, FLOOR2 + 1, seZEnd - 20, seX1, PLATE - 4, seZEnd - 1);
  for (const gx of [seX0 - 2, seX1 + 1]) {
    g.box(gx, FLOOR2 + 1, seZEnd, gx + 1, FLOOR2 + 12, seZStart, m.oakDark, MAT_TIMBER);
    g.clearBox(gx, FLOOR2 + 3, seZEnd + 3, gx + 1, FLOOR2 + 10, seZStart - 3);
    for (let z = seZEnd + 4; z <= seZStart - 4; z += 10) {
      g.box(gx, FLOOR2 + 3, z, gx + 1, FLOOR2 + 10, z + 1, m.oakPlank, MAT_TIMBER);
    }
  }
}

function buildMansardAndSkylightRoof(g, m, glassSpecs, isLod1) {
  const westColX = CX - NAVE_HALF_W;
  const eastColX = CX + NAVE_HALF_W;

  const mansardH = 22;
  for (let dy = 0; dy <= mansardH; dy++) {
    const y = PLATE + 2 + dy;
    const inset = dy <= 14 ? Math.floor(dy * 0.45) : 6 + Math.floor((dy - 14) * 1.1);
    const z0 = C - 3 + Math.min(inset, 8);
    const z1 = D + 3 - Math.min(inset, 8);

    const wx0 = A - 3 + inset;
    const wx1 = westColX + 1;
    if (wx0 <= wx1) {
      g.box(wx0, y, z0, wx0 + 2, y, z1, m.roofMain, MAT_TILE);
      g.box(wx0, y, z0, wx1, y, z0 + 2, m.roofMain, MAT_TILE);
      g.box(wx0, y, z1 - 2, wx1, y, z1, m.roofMain, MAT_TILE);
      if (dy === mansardH) {
        g.box(wx0, y, z0, wx1, y, z1, m.roofSub, MAT_TILE);
      }
    }

    const ex0 = eastColX - 1;
    const ex1 = B + 3 - inset;
    if (ex0 <= ex1) {
      g.box(ex1 - 2, y, z0, ex1, y, z1, m.roofMain, MAT_TILE);
      g.box(ex0, y, z0, ex1, y, z0 + 2, m.roofMain, MAT_TILE);
      g.box(ex0, y, z1 - 2, ex1, y, z1, m.roofMain, MAT_TILE);
      if (dy === mansardH) {
        g.box(ex0, y, z0, ex1, y, z1, m.roofSub, MAT_TILE);
      }
    }
  }

  const ridgeY = PLATE + 2 + mansardH + 1;
  g.box(A + 12, ridgeY, C + 6, westColX, ridgeY + 1, C + 7, m.gilt, MAT_BRASS);
  g.box(A + 12, ridgeY, D - 7, westColX, ridgeY + 1, D - 6, m.gilt, MAT_BRASS);
  g.box(eastColX, ridgeY, C + 6, B - 12, ridgeY + 1, C + 7, m.gilt, MAT_BRASS);
  g.box(eastColX, ridgeY, D - 7, B - 12, ridgeY + 1, D - 6, m.gilt, MAT_BRASS);
  if (!isLod1) {
    for (let z = C + 12; z <= D - 12; z += 18) {
      g.box(A + 12, ridgeY, z, A + 13, ridgeY + 2, z + 1, m.gilt, MAT_BRASS);
      g.box(B - 13, ridgeY, z, B - 12, ridgeY + 2, z + 1, m.gilt, MAT_BRASS);
    }
  }

  for (const bz of [SIDE_BAY_Z[1], SIDE_BAY_Z[2], SIDE_BAY_Z[3]]) {
    for (const sx of [-1, 1]) {
      const dxBase = sx < 0 ? A + 1 : B - 1;
      const x0 = sx < 0 ? dxBase : dxBase - 6;
      const x1 = sx < 0 ? dxBase + 6 : dxBase;
      g.box(x0, PLATE + 4, bz - 5, x1, PLATE + 15, bz + 5, m.pilaster, MAT_ASHLAR);
      g.clearBox(x0 - 1, PLATE + 6, bz - 3, x1 + 1, PLATE + 13, bz + 3);
      g.box(x0 - 1, PLATE + 15, bz - 6, x1 + 1, PLATE + 17, bz + 6, m.cornice, MAT_ASHLAR);
      g.box(x0, PLATE + 18, bz - 3, x1, PLATE + 19, bz + 3, m.gilt, MAT_BRASS);
      g.box(sx < 0 ? x0 + 3 : x1 - 3, PLATE + 6, bz - 2, sx < 0 ? x0 + 3 : x1 - 3, PLATE + 12, bz + 2, m.windowGlow, MAT_LAMP);
    }
  }

  const curbTopY = PLATE + 16;
  const skyHalfW = NAVE_HALF_W + 2;
  const skyZ0 = C + 2;
  const skyZ1 = D - 2;

  g.box(CX - skyHalfW, PLATE + 6, skyZ0, CX - skyHalfW + 3, curbTopY, skyZ1, m.pilaster, MAT_ASHLAR);
  g.box(CX + skyHalfW - 3, PLATE + 6, skyZ0, CX + skyHalfW, curbTopY, skyZ1, m.pilaster, MAT_ASHLAR);
  g.box(CX - skyHalfW - 1, curbTopY, skyZ0, CX - skyHalfW + 3, curbTopY + 1, skyZ1, m.cornice, MAT_ASHLAR);
  g.box(CX + skyHalfW - 3, curbTopY, skyZ0, CX + skyHalfW + 1, curbTopY + 1, skyZ1, m.cornice, MAT_ASHLAR);

  // Dressed sandstone triumphal attic pediment parapets closing the front & rear skylight gable base cleanly
  for (const [pz0, pz1, outSign] of [[D - 3, D, 1], [C, C + 3, -1]]) {
    const faceZ = outSign > 0 ? pz1 : pz0;
    g.box(CX - skyHalfW, PLATE + 2, pz0, CX + skyHalfW, curbTopY, pz1, m.wallMain, MAT_ASHLAR);
    g.box(CX - skyHalfW - 1, curbTopY, pz0 - 1, CX + skyHalfW + 1, curbTopY + 1, pz1 + 1, m.cornice, MAT_ASHLAR);
    // Flanking stone attic pilasters & bronze crest rail
    for (const sx of [-1, 1]) {
      g.box(CX + sx * 26 - 2, PLATE + 2, faceZ, CX + sx * 26 + 2, curbTopY, faceZ + outSign, m.pilaster, MAT_ASHLAR);
    }
    g.box(CX - 22, PLATE + 5, faceZ + outSign, CX + 22, PLATE + 6, faceZ + outSign, m.gilt, MAT_BRASS);
    // Sculpted bronze & ivory arcade clock medallion centered in front/rear attic parapet
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dy = -6; dy <= 6; dy += 1) {
        const d = Math.hypot(dx, dy);
        if (d <= 6.2) {
          const isRim = d >= 4.6;
          const isTick = !isRim && d >= 3.2 && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1);
          const col = isRim ? m.gilt : (isTick ? m.iron : m.cornice);
          const mat = isRim ? MAT_BRASS : (isTick ? MAT_IRON : MAT_ASHLAR);
          g.set(CX + dx, PLATE + 9 + dy, faceZ + outSign, col, mat);
        }
      }
    }
  }

  const skyRise = 26;
  const ridgeTopY = curbTopY + skyRise;
  const slopeAngle = Math.atan2(skyRise, skyHalfW);

  const trussZList = [];
  for (let z = skyZ0; z <= skyZ1; z += 18) trussZList.push(z);
  if (trussZList[trussZList.length - 1] < skyZ1 - 4) trussZList.push(skyZ1);

  for (const tz of trussZList) {
    const isEndGable = tz === skyZ0 || tz === skyZ1;
    const halfThick = isEndGable ? 2 : 1;
    for (let dx = -skyHalfW; dx <= skyHalfW; dx++) {
      const ySlope = curbTopY + Math.round(skyRise * (1 - Math.abs(dx) / skyHalfW));
      g.box(CX + dx, ySlope - 1, tz - halfThick, CX + dx, ySlope, tz + halfThick, m.iron, MAT_IRON);
      if (!isLod1) {
        g.set(CX + dx, ySlope + 1, tz, m.gilt, MAT_BRASS);
      }
    }
    g.box(CX - skyHalfW + 3, curbTopY + 2, tz, CX + skyHalfW - 3, curbTopY + 2, tz, m.iron, MAT_IRON);
    g.box(CX, curbTopY + 3, tz, CX, ridgeTopY - 1, tz, m.bronze, MAT_FORGED);

    if (isEndGable) {
      for (let dx = -12; dx <= 12; dx++) {
        const yArch = curbTopY + 6 + Math.round(Math.sqrt(Math.max(0, 144 - dx * dx)) * 0.9);
        g.box(CX + dx, yArch, tz - 1, CX + dx, yArch + 1, tz + 1, m.gilt, MAT_BRASS);
      }
      g.box(CX - 3, curbTopY + 11, tz - 2, CX + 3, curbTopY + 15, tz + 2, m.lanternCore, MAT_LAMP);
      g.box(CX - 2, ridgeTopY + 1, tz - 2, CX + 2, ridgeTopY + 3, tz + 2, m.bronze, MAT_FORGED);
      g.box(CX - 1, ridgeTopY + 4, tz - 1, CX + 1, ridgeTopY + 6, tz + 1, m.gilt, MAT_BRASS);
      g.set(CX, ridgeTopY + 7, tz, m.lanternCore, MAT_LAMP);
    }
  }

  g.box(CX - 2, ridgeTopY, skyZ0, CX + 2, ridgeTopY + 2, skyZ1, m.bronze, MAT_FORGED);
  g.box(CX - 1, ridgeTopY + 3, skyZ0, CX + 1, ridgeTopY + 3, skyZ1, m.gilt, MAT_BRASS);
  for (const sx of [-1, 1]) {
    const px = CX + sx * Math.round(skyHalfW * 0.5);
    const py = curbTopY + Math.round(skyRise * 0.5);
    g.box(px, py - 1, skyZ0, px, py, skyZ1, m.iron, MAT_IRON);
  }
  if (!isLod1) {
    for (let z = skyZ0 + 12; z <= skyZ1 - 12; z += 18) {
      g.box(CX, ridgeTopY + 4, z, CX, ridgeTopY + 5, z, m.gilt, MAT_BRASS);
    }
  }

  const slopeLenVox = Math.hypot(skyHalfW, skyRise);
  const paneMidY = curbTopY + skyRise * 0.5 + 0.4;
  for (let i = 0; i < trussZList.length - 1; i++) {
    const zMid = (trussZList[i] + trussZList[i + 1]) * 0.5;
    const bayLenVox = trussZList[i + 1] - trussZList[i] - 2;
    if (bayLenVox < 4) continue;
    glassSpecs.push({
      vx: CX - skyHalfW * 0.5,
      vy: paneMidY,
      vz: zMid,
      wVox: bayLenVox,
      hVox: slopeLenVox - 2,
      pitch: -Math.PI * 0.5,
      yaw: -slopeAngle,
      roll: Math.PI * 0.5,
      tint: 0xd8f0ff,
    });
    glassSpecs.push({
      vx: CX + skyHalfW * 0.5,
      vy: paneMidY,
      vz: zMid,
      wVox: bayLenVox,
      hVox: slopeLenVox - 2,
      pitch: -Math.PI * 0.5,
      yaw: slopeAngle,
      roll: Math.PI * 0.5,
      tint: 0xd8f0ff,
    });
  }
}

function buildArcadeKineticSubmeshes(m, finishOpts) {
  const opts = { ...finishOpts, inspectGrid: undefined, pivotOrigin: 'center' };
  // 1. Gilded rotating market clock hand mounted on front triumphal attic medallion
  const cg = grid(12, 12, 4, VS);
  cg.box(5, 5, 1, 6, 6, 2, m.iron, MAT_IRON);
  cg.box(5, 6, 2, 6, 10, 2, m.gilt, MAT_BRASS);
  cg.box(6, 5, 2, 9, 6, 2, m.bronze, MAT_FORGED);
  const clockHandle = finish(`${entryId}_clock_hand`, cg, opts);

  // 2. Rotating gilded skylight harbor weathervane atop front ridge pinnacle
  const vg = grid(18, 12, 6, VS);
  vg.box(8, 1, 2, 9, 10, 3, m.bronze, MAT_FORGED);
  vg.box(2, 6, 2, 15, 7, 3, m.gilt, MAT_BRASS);
  vg.box(1, 5, 2, 4, 8, 3, m.iron, MAT_IRON);
  vg.box(13, 5, 2, 15, 8, 3, m.gilt, MAT_BRASS);
  const vaneHandle = finish(`${entryId}_weathervane`, vg, opts);

  return {
    clockBuffers: clockHandle?.object3D?.buffers || [],
    vaneBuffers: vaneHandle?.object3D?.buffers || [],
  };
}

function measureOffsets(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const sy = g.dimX * g.dimZ;
  const sz = g.dimX;
  for (let y = 0; y < g.dimY; y++) {
    const by = y * sy;
    for (let z = 0; z < g.dimZ; z++) {
      const bz = by + z * sz;
      for (let x = 0; x < g.dimX; x++) {
        if (!cells[bz + x]) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  const offX = -((minX + maxX + 1) * 0.5) * VS;
  const offY = -(minY * VS);
  const offZ = -((minZ + maxZ + 1) * 0.5) * VS;
  return { offX, offY, offZ };
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const isObj = idOrCtx && typeof idOrCtx === 'object';
  const resolvedId = isObj ? (idOrCtx.id || entryId) : (idOrCtx || entryId);
  const ctx = isObj ? idOrCtx : (maybeCtx || {});
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  const realGrid = grid(NEW_DIM_X, NEW_DIM_Y, NEW_DIM_Z, VS);
  const g = makeScaledGridProxy(realGrid, SCALE_X, SCALE_Y, SCALE_Z);
  const m = createMaterials();
  const glassSpecs = [];
  const clothSpecs = [];

  buildFoundationAndDrainage(g, m, isLod1);
  buildPerimeterShell(g, m, isLod1);
  buildTriumphalEndFacades(g, m, glassSpecs, clothSpecs, isLod1);
  buildSideArcadeElevations(g, m, glassSpecs, clothSpecs, isLod1);
  buildWalkableInterior(g, m, isLod1);
  buildMansardAndSkylightRoof(g, m, glassSpecs, isLod1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(realGrid, 'root');

  const { offX, offY, offZ } = measureOffsets(realGrid);
  const mX = (vx) => r4((vx * SCALE_X + 0.5) * VS + offX);
  const mY = (vy) => r4(vy * SCALE_Y * VS + offY);
  const mZ = (vz) => r4((vz * SCALE_Z + 0.5) * VS + offZ);

  const glassPanes = Object.freeze(
    glassSpecs.map((p) =>
      Object.freeze({
        position: Object.freeze([mX(p.vx), mY(p.vy), mZ(p.vz)]),
        size: Object.freeze([r4(p.wVox * SCALE_X * VS), r4(p.hVox * SCALE_Y * VS)]),
        rotation: Object.freeze([r4(p.pitch || 0), r4(p.yaw || 0), r4(p.roll || 0)]),
        tint: p.tint,
      })
    )
  );

  const clothParts = Object.freeze(
    clothSpecs.map((c) =>
      Object.freeze({
        position: Object.freeze([mX(c.vx), mY(c.vy), mZ(c.vz)]),
        size: Object.freeze([r4(c.wM), r4(c.hM)]),
        rotation: Object.freeze(c.rot.map(r4)),
        tint: c.tint,
        pin: c.pin || 'top',
        amplitude: c.amp ?? 0.06,
      })
    )
  );

  // Pure-data fluidContainer sidecar for recessed dry rainwater drainage channels
  const fluidContainer = Object.freeze([
    Object.freeze({
      id: 'arcade_north_rain_channel',
      kind: 'drainage_channel',
      dryShell: true,
      bounds: {
        min: [mX(A + 4), mY(GRADE - 2), mZ(C + 2)],
        max: [mX(B - 4), mY(GRADE), mZ(C + 5)],
      },
    }),
    Object.freeze({
      id: 'arcade_south_rain_channel',
      kind: 'drainage_channel',
      dryShell: true,
      bounds: {
        min: [mX(A + 4), mY(GRADE - 2), mZ(D - 5)],
        max: [mX(B - 4), mY(GRADE), mZ(D - 2)],
      },
    }),
  ]);

  const finishOpts = { ...ctx, lodLevel, lodStep: isLod1 ? 2 : 1 };
  const handle = finish(resolvedId, realGrid, finishOpts, {
    facadePlan,
    interiorMeta,
    frontageSpec,
    glassPanes,
    clothParts,
    fluidContainer,
    groundOffsetY: 0,
  });

  // Mount rotating arcade clock hand & ridge weathervane kinetic submeshes
  const clockPivot = Object.freeze([mX(CX), mY(PLATE + 9), mZ(D + 2.2)]);
  const vanePivot = Object.freeze([mX(CX), mY(PLATE + 16 + 26 + 8), mZ(D - 2)]);
  const { clockBuffers, vaneBuffers } = buildArcadeKineticSubmeshes(m, finishOpts);
  if (handle.object3D) {
    if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
    handle.object3D.children.push(
      { name: 'market_arcade_clock_hand', position: [...clockPivot], buffers: clockBuffers },
      { name: 'market_arcade_weathervane', position: [...vanePivot], buffers: vaneBuffers },
    );
  }
  handle.kineticParts = Object.freeze([
    Object.freeze({
      node: 'market_arcade_clock_hand',
      mode: 'rotate',
      axis: Object.freeze([0, 0, 1]),
      pivot: clockPivot,
      speed: 0.25,
    }),
    Object.freeze({
      node: 'market_arcade_weathervane',
      mode: 'rotate',
      axis: Object.freeze([0, 1, 0]),
      pivot: vanePivot,
      speed: 0.42,
    }),
  ]);
  handle.frontageSpec = frontageSpec;
  handle.moduleMeta = moduleMeta;
  handle.spec = spec;
  if (handle.object3D && typeof handle.object3D === 'object') {
    handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
  }
  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0,1]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[15.75,12.375,13.125],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-3.804,0,0],"yaw":0,"sizeM":[1.8,1.8,0.4],"options":["trim_standard","trim_weathered"]},{"id":"stair_plan_primary_f0_f1","kind":"stair","at":[-3.262,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_primary_f0_f1_flight"]},{"id":"stair_plan_alt_f0_f1","kind":"stair","at":[-3.804,0,0],"yaw":0,"sizeM":[0.99,4.4,3.27],"options":["stair_plan_alt_f0_f1_flight"]}],"variants":[{"id":"stair_plan_primary_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.262,"z":0,"hx":3.513,"hz":5.4625,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":3.533,"z":-2.5228,"hx":3.242,"hz":2.9398,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":3.533,"z":2.9598,"hx":3.242,"hz":2.5027,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.262,"z":0,"hx":3.513,"hz":5.4625,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":3.533,"z":0,"hx":3.242,"hz":5.4625,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_primary_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-1.1542,0,-2.5228],[1.5878,0,-2.5228]]},{"id":"door_plan_primary_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[3.533,0,-0.7589],[3.533,0,1.4582]]},{"id":"door_plan_primary_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-1.1542,4.2,0],[1.5878,4.2,0]]},{"id":"stair_plan_primary_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.262,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[3.533,0,-2.5228]},{"id":"target_f0_goods_vault","kind":"room","at":[3.533,0,2.9598]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.262,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[3.533,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"stair_plan_alt_f0_f1_flight","kind":"stair","widthM":0.95,"points":[[0,0,-1.14],[0,4.2,1.14]]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_sales_hall","floorId":0,"kind":"hall","x":-3.804,"z":0,"hx":2.971,"hz":5.4625,"floorY":0,"ceiling":4.02},{"roomId":"f0_ledger_counter","floorId":0,"kind":"counter","x":2.991,"z":-2.9598,"hx":3.784,"hz":2.5027,"floorY":0,"ceiling":4.02},{"roomId":"f0_goods_vault","floorId":0,"kind":"storage","x":2.991,"z":2.5228,"hx":3.784,"hz":2.9398,"floorY":0,"ceiling":4.02},{"roomId":"f1_merchant_office","floorId":1,"kind":"office","x":-3.804,"z":0,"hx":2.971,"hz":5.4625,"floorY":4.2,"ceiling":4.02},{"roomId":"f1_sample_gallery","floorId":1,"kind":"hall","x":2.991,"z":0,"hx":3.784,"hz":5.4625,"floorY":4.2,"ceiling":4.02}],"connectors":[{"id":"door_plan_alt_f0_0_1","kind":"doorway","from":"f0_sales_hall","to":"f0_ledger_counter","points":[[-2.0214,0,-2.9598],[0.7206,0,-2.9598]]},{"id":"door_plan_alt_f0_1_2","kind":"doorway","from":"f0_ledger_counter","to":"f0_goods_vault","points":[[2.991,0,-1.4582],[2.991,0,0.7589]]},{"id":"door_plan_alt_f1_0_1","kind":"doorway","from":"f1_merchant_office","to":"f1_sample_gallery","points":[[-2.0214,4.2,0],[0.7206,4.2,0]]},{"id":"stair_plan_alt_f0_f1","kind":"stair","from":"f0_sales_hall","to":"f1_merchant_office"}],"targets":[{"id":"target_f0_sales_hall","kind":"room","at":[-3.804,0,0]},{"id":"target_f0_ledger_counter","kind":"room","at":[2.991,0,-2.9598]},{"id":"target_f0_goods_vault","kind":"room","at":[2.991,0,2.5228]},{"id":"target_f1_merchant_office","kind":"room","at":[-3.804,4.2,0]},{"id":"target_f1_sample_gallery","kind":"room","at":[2.991,4.2,0]}],"parts":[{"id":"finish_trim","roomId":"f0_sales_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.375,"z":5.461},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.375,"z":4.786},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.375,"z":5.461},"yaw":3.1416}},{"id":"sock_site_inscription_clue","kind":"clue","approachLocal":{"position":{"x":-0.443,"y":1.05,"z":-0.1829},"yaw":3.1416},"contactLocal":{"position":{"x":-0.443,"y":1.05,"z":-0.7079},"yaw":3.1416},"exitLocal":{"position":{"x":-0.443,"y":1.05,"z":-0.1829},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.5168,"y":0.375,"z":-0.5367},"yaw":3.1416},"contactLocal":{"position":{"x":0.5168,"y":0.375,"z":-1.0617},"yaw":3.1416},"exitLocal":{"position":{"x":0.5168,"y":0.375,"z":-0.5367},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.425,"z":0.4875},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.425,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.425,"z":0.4875},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.375,4.786]},{"id":"site_inscription_clue","kind":"clue","socket":"sock_site_inscription_clue","at":[-0.443,1.05,-0.7079]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.5168,0.375,-1.0617],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.425,0]}]});
export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'market_arcade_clock_hand',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.0, 7.0313, 4.3438]),
    speed: 0.25,
  }),
  Object.freeze({
    node: 'market_arcade_weathervane',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 9.3375, 4.1063]),
    speed: 0.42,
  }),
]);
function __m18RawBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
    handle.frontageSpec = frontageSpec;
    if (handle.object3D && typeof handle.object3D === 'object') {
      handle.object3D.userData = { ...(handle.object3D.userData || {}), frontageSpec };
    }
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const rawP = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : (Array.isArray(gp.center) ? gp.center : (Array.isArray(gp.origin) ? gp.origin : (Number.isFinite(gp.cx) && Number.isFinite(gp.cy) && Number.isFinite(gp.cz) ? [gp.cx, gp.cy, gp.cz] : (Number.isFinite(gp.x) && Number.isFinite(gp.y) && Number.isFinite(gp.z) ? [gp.x, gp.y, gp.z] : [0, 1.5, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 1.5 : 0)));
        const nrm = Array.isArray(gp.normal) && gp.normal.length >= 3 ? gp.normal : null;
        const s3 = Array.isArray(gp.size) && gp.size.length === 3 ? gp.size : null;
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : (gp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7]);
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const rawP = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : (Array.isArray(cp.center) ? cp.center : (Array.isArray(cp.origin) ? cp.origin : (Number.isFinite(cp.cx) && Number.isFinite(cp.cy) && Number.isFinite(cp.cz) ? [cp.cx, cp.cy, cp.cz] : (Number.isFinite(cp.x) && Number.isFinite(cp.y) && Number.isFinite(cp.z) ? [cp.x, cp.y, cp.z] : [0, 2.0, 0])))));
        const pos = [0, 1, 2].map((i) => (Number.isFinite(rawP[i]) ? rawP[i] : (i === 1 ? 2.0 : 0)));
        const nrm = Array.isArray(cp.normal) && cp.normal.length >= 3 ? cp.normal : null;
        const s3 = Array.isArray(cp.size) && cp.size.length === 3 ? cp.size : null;
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : (cp.axis === 'x' ? Math.PI / 2 : (nrm && (nrm[0] || nrm[2]) ? Math.atan2(nrm[0], nrm[2]) : (s3 && s3[0] <= s3[1] && s3[0] <= s3[2] ? Math.PI / 2 : 0))));
        const rawR = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const rot = [0, 1, 2].map((i) => (Number.isFinite(rawR[i]) ? rawR[i] : 0));
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : (s3 ? (s3[2] <= s3[0] && s3[2] <= s3[1] ? [s3[0], s3[1]] : (s3[0] <= s3[1] && s3[0] <= s3[2] ? [s3[2], s3[1]] : [s3[0], s3[2]])) : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1]);
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        const pin = cp.pin ?? cp.pinnedEdge;
        if (pin === 'top' || pin === 'left') out.pin = pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export function build(...args) { return __m18SanitizeHandle(__m18RawBuild(...args)); }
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
  build,
  buildVisual,
});

// --- Pure-JS contact sanitizer (BLD-UNI-MERGE18-INLINE) ---
function __m18SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.voxelSizeMeters || handle?.spec?.voxelSizeMeters || 0.0625);
  const invVs = 1 / vs;
  const root = handle.object3D || handle.group || handle.mesh || handle;
  const solidCells = new Set();
  const seen = new Set();
  const readV3 = (v, fb = [0, 0, 0]) => Array.isArray(v) ? [Number(v[0]||0), Number(v[1]||0), Number(v[2]||0)] : (v && typeof v === 'object' && 'x' in v ? [Number(v.x||0), Number(v.y||0), Number(v.z||0)] : fb);
  const collectGeoms = (node) => {
    const out = [];
    const pushBuf = (buf, matKey) => {
      if (!buf || !buf.positions) return;
      out.push({ positions: buf.positions, indices: buf.indices || null, materialKey: String(matKey || buf.materialKey || '') });
    };
    if (node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
      pushBuf({ positions: node.geometry.attributes.position.array, indices: node.geometry.index ? node.geometry.index.array : null }, node.materialKey || node.material?.name || node.userData?.materialKey || '');
    }
    if (Array.isArray(node.buffers)) { for (const b of node.buffers) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.parts)) { for (const b of node.parts) pushBuf(b, b.materialKey || ''); }
    if (Array.isArray(node.materialBuffers)) { for (const b of node.materialBuffers) pushBuf(b, b.materialKey || ''); }
    if (node.userData && Array.isArray(node.userData.buffers)) { for (const b of node.userData.buffers) pushBuf(b, b.materialKey || ''); }
    return out;
  };
  const stamp = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readV3(node.position, [0, 0, 0]);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    for (const g of collectGeoms(node)) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions, idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t*3]) : t*3;
        const i1 = idx ? Number(idx[t*3+1]) : t*3+1;
        const i2 = idx ? Number(idx[t*3+2]) : t*3+2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0*3]+nx, y0 = p[i0*3+1]+ny, z0 = p[i0*3+2]+nz;
        const x1 = p[i1*3]+nx, y1 = p[i1*3+1]+ny, z1 = p[i1*3+2]+nz;
        const x2 = p[i2*3]+nx, y2 = p[i2*3+1]+ny, z2 = p[i2*3+2]+nz;
        const pts = [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2],[(x0+x1+x2)/3,(y0+y1+y2)/3,(z0+z1+z2)/3]];
        for (const [px, py, pz] of pts) {
          if (!Number.isFinite(px+py+pz)) continue;
          solidCells.add(`${Math.floor(px*invVs)},${Math.floor(py*invVs)},${Math.floor(pz*invVs)}`);
        }
      }
    }
    if (Array.isArray(node.children)) { for (const ch of node.children) stamp(ch, nx, ny, nz, depth+1); }
  };
  stamp(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;
  const hasCell = (x, y, z) => solidCells.has(`${Math.floor(x*invVs)},${Math.floor(y*invVs)},${Math.floor(z*invVs)}`);
  const paneOccl = (pane, px, py, pz) => {
    const [w, h] = pane.size;
    const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu+0.5)/5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv+0.5)/5 - 0.5) * h * 0.72;
        if (hasCell(px + u*cosY, py + v, pz - u*sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const nearestSolid = (x, y, z, maxR = 18) => {
    const ix = Math.floor(x*invVs), iy = Math.floor(y*invVs), iz = Math.floor(z*invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return [ix, iy, iz, 0];
    for (let r = 1; r <= maxR; r += 1) {
      let best = null, bestD = 1e9;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.abs(dx) !== r && Math.abs(dy) !== r && Math.abs(dz) !== r) continue;
            if (solidCells.has(`${ix+dx},${iy+dy},${iz+dz}`)) {
              const d = Math.hypot(dx, dy, dz);
              if (d < bestD) { bestD = d; best = [ix+dx, iy+dy, iz+dz, d]; }
            }
          }
        }
      }
      if (best) return best;
    }
    return null;
  };

  // Sanitize glassPanes
  const gps = handle.glassPanes || handle.surfaces?.glassPanes;
  if (Array.isArray(gps)) {
    const kept = [];
    for (const pane of gps) {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) { kept.push(pane); continue; }
      const [px, py, pz] = pane.position;
      if (paneOccl(pane, px, py, pz) <= 0.1) { kept.push(pane); continue; }
      const rotY = Array.isArray(pane.rotation) ? Number(pane.rotation[1]||0) : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI*0.5 : 0));
      const nx = Math.sin(rotY), nz = Math.cos(rotY);
      let fixed = null;
      for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
        const tx = px + nx * s * vs, tz = pz + nz * s * vs;
        if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
      }
      if (!fixed) {
        for (const sy of [1, 2, 3, 4, -1, -2, -3, -4]) {
          const ty = py + sy * vs;
          if (paneOccl(pane, px, ty, pz) <= 0.1) { fixed = { ...pane, position: [px, +ty.toFixed(4), pz] }; break; }
        }
      }
      if (!fixed) {
        for (const sx of [1, -1, 2, -2]) {
          for (const sz of [1, -1, 2, -2]) {
            const tx = px + sx*vs, tz = pz + sz*vs;
            if (paneOccl(pane, tx, py, tz) <= 0.1) { fixed = { ...pane, position: [+tx.toFixed(4), py, +tz.toFixed(4)] }; break; }
          }
          if (fixed) break;
        }
      }
      if (fixed) kept.push(fixed);
      else if (handle.surfaces && handle.surfaces.glassPanes === gps) { /* drop deeply embedded phantom pane */ }
    }
    if (Array.isArray(handle.glassPanes)) handle.glassPanes = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.glassPanes)) handle.surfaces.glassPanes = kept;
  }

  // Sanitize clothParts
  const cps = handle.clothParts || handle.surfaces?.clothParts;
  if (Array.isArray(cps)) {
    const kept = [];
    for (const part of cps) {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) { kept.push(part); continue; }
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      const rotY = Array.isArray(part.rotation) ? Number(part.rotation[1]||0) : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI*0.5 : 0));
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const getPinPts = (cx, cy, cz) => {
        const pts = [];
        for (let i = 0; i < 3; i += 1) {
          const t = (i - 1) * 0.4;
          if (pin === 'bottom') pts.push([cx + t*w*cosY, cy - h*0.5, cz - t*w*sinY]);
          else if (pin === 'left') pts.push([cx - w*0.5*cosY, cy + t*h, cz + w*0.5*sinY]);
          else if (pin === 'right') pts.push([cx + w*0.5*cosY, cy + t*h, cz - w*0.5*sinY]);
          else pts.push([cx + t*w*cosY, cy + h*0.5, cz - t*w*sinY]);
        }
        return pts;
      };
      const maxGap = (cx, cy, cz) => {
        let mg = 0;
        for (const [qx, qy, qz] of getPinPts(cx, cy, cz)) {
          const ns = nearestSolid(qx, qy, qz, 6);
          const d = ns ? ns[3] : 7;
          if (d > mg) mg = d;
        }
        return mg;
      };
      if (maxGap(px, py, pz) <= 2.0) { kept.push(part); continue; }
      const midPin = getPinPts(px, py, pz)[1];
      const ns = nearestSolid(midPin[0], midPin[1], midPin[2], 32);
      if (ns) {
        const tx = (ns[0] + 0.5) * vs, ty = (ns[1] + 0.5) * vs, tz = (ns[2] + 0.5) * vs;
        const dx = tx - midPin[0], dy = ty - midPin[1], dz = tz - midPin[2];
        kept.push({ ...part, position: [+(px+dx).toFixed(4), +(py+dy).toFixed(4), +(pz+dz).toFixed(4)] });
      }
    }
    if (Array.isArray(handle.clothParts)) handle.clothParts = kept;
    if (handle.surfaces && Array.isArray(handle.surfaces.clothParts)) handle.surfaces.clothParts = kept;
  }
  return handle;
}

