/**
 * c4_gh_bld_drydock_gantry_ropewalk_shed — 干船坞龙门架绞绳工棚 (Greyharbor Drydock Gantry and Ropewalk Shed)
 * LA33 Seat 8 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded seawall granite caisson foundation (minY = -1.0m <= -0.875m) with stepped coral-ashlar
 *   quay walls and dry-carved stepped stone drydock slipway basin (strictly zero baked static water voxels;
 *   registered in spec.waterBasin and interiorMeta.waterBasins alongside the east hemp-soaking stone vat)
 * - Northern two-story coral-ashlar and Admiralty teak ropewalk and sail-loft shed with stepped stone piers,
 *   double-arched quay portal, glazed loft windows (glassPanes), walkable oak staircase, and sea-slate gable roof
 * - Towering south A-frame oak-and-teak drydock gantry crane straddling the drydock basin with overhead twin
 *   bridge beams, naval-brass pulley carriage, tarred-hemp hoist cables, spreader beam, rotary capstan winch,
 *   and coiled sail-and-hawser stacks
 * - East pitch-tar boiling annex housing a stone-and-iron ship-caulking furnace with a true continuous hollow
 *   vertical smoke flue rising straight through the riveted iron roof smokestack (registered in
 *   interiorMeta.facilities.hearths)
 * - Four Admiralty navy-and-gold maritime pennants (clothParts strictly pin: 'top' or 'left'); gantry pulley,
 *   ropewalk wheel, and wind-flag motion specs mounted in kineticMetadata with kineticParts strictly empty
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): ashlar, tile, timber, metal (1-voxel paint())
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;

const W = 192;
const H = 192;
const D = 184;

const CX = 96;
const CZ = 92;

const QUAY_Y = 24;
const F2_Y = 72;
const EAVES_Y = 114;

// Northern Two-Story Ropewalk & Sail-Loft Shed (X: 18..146, Z: 20..104)
const SH_X0 = 18;
const SH_X1 = 146;
const SH_Z0 = 20;
const SH_Z1 = 104;
const SH_MIDX = 82;

// Dry-Carved Stepped Seawall Drydock Basin (South-Center: X: 54..110, Z: 108..172)
const DOCK_X0 = 54;
const DOCK_X1 = 110;
const DOCK_Z0 = 108;
const DOCK_Z1 = 172;
const DOCK_FLOOR_Y = 10;
const DOCK_RIM_Y = QUAY_Y;

// East Pitch-Boiling & Hemp-Soaking Annex (X: 146..178, Z: 26..96)
const AN_X0 = 146;
const AN_X1 = 178;
const AN_Z0 = 26;
const AN_Z1 = 96;

// Dry-Carved Hemp-Soaking Stone Vat (East Annex South: X: 152..172, Z: 74..92)
const VAT_X0 = 152;
const VAT_X1 = 172;
const VAT_Z0 = 74;
const VAT_Z1 = 92;
const VAT_FLOOR_Y = 25;
const VAT_RIM_Y = 34;

// Ship-Pitch Boiling Furnace & Continuous Hollow Iron Smokestack (East Annex North)
const FURN_CX = 162;
const FURN_CZ = 44;
const FLUE_X0 = FURN_CX - 3;
const FLUE_X1 = FURN_CX + 3;
const FLUE_Z0 = FURN_CZ - 3;
const FLUE_Z1 = FURN_CZ + 3;
const FLUE_BOTTOM_Y = QUAY_Y + 6;
const CHIM_TOP_Y = 164;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS + ORIGIN_Y).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

const DRYDOCK_BASIN_SPEC = Object.freeze({
  id: 'greyharbor_stepped_drydock_basin',
  kind: 'drydock_slipway_basin',
  dryCarved: true,
  floorY: toWorldY(DOCK_FLOOR_Y),
  rimY: toWorldY(DOCK_RIM_Y),
  waterLevelY: toWorldY(DOCK_RIM_Y - 4),
  bounds: Object.freeze({
    minX: toWorldX(DOCK_X0 + 4),
    maxX: toWorldX(DOCK_X1 - 4),
    minY: toWorldY(DOCK_FLOOR_Y),
    maxY: toWorldY(DOCK_RIM_Y),
    minZ: toWorldZ(DOCK_Z0 + 2),
    maxZ: toWorldZ(DOCK_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(SH_MIDX),
    y: toWorldY(DOCK_FLOOR_Y + 4),
    z: toWorldZ(DOCK_Z1 - 2),
    source: 'harbour_caisson_flood_sluice',
  }),
  outlet: Object.freeze({
    x: toWorldX(SH_MIDX),
    y: toWorldY(DOCK_FLOOR_Y + 1),
    z: toWorldZ(DOCK_Z0 + 4),
    target: 'tidal_bilge_pump_culvert',
  }),
});

const HEMP_VAT_SPEC = Object.freeze({
  id: 'ropewalk_hemp_soaking_trough',
  kind: 'hemp_preservative_soaking_trough',
  dryCarved: true,
  floorY: toWorldY(VAT_FLOOR_Y),
  rimY: toWorldY(VAT_RIM_Y),
  waterLevelY: toWorldY(VAT_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(VAT_X0 + 2),
    maxX: toWorldX(VAT_X1 - 2),
    minY: toWorldY(VAT_FLOOR_Y),
    maxY: toWorldY(VAT_RIM_Y),
    minZ: toWorldZ(VAT_Z0 + 2),
    maxZ: toWorldZ(VAT_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(VAT_X0 + 2),
    y: toWorldY(VAT_RIM_Y + 3),
    z: toWorldZ(83),
    source: 'copper_brine_feed_pipe',
  }),
  outlet: Object.freeze({
    x: toWorldX(VAT_X1 - 2),
    y: toWorldY(VAT_FLOOR_Y + 1),
    z: toWorldZ(83),
    target: 'seawall_stone_runnel',
  }),
});

const PITCH_FURNACE_SPEC = Object.freeze({
  id: 'shipyard_pitch_tar_furnace',
  roomId: 'east_pitch_and_soaking_annex',
  kind: 'ship_caulking_pitch_hearth',
  firebox: Object.freeze({
    x: toWorldX(FURN_CX),
    y: toWorldY(QUAY_Y + 4),
    z: toWorldZ(FURN_CZ),
    minX: toWorldX(FURN_CX - 7),
    maxX: toWorldX(FURN_CX + 7),
    minY: toWorldY(QUAY_Y + 1),
    maxY: toWorldY(QUAY_Y + 14),
    minZ: toWorldZ(FURN_CZ - 7),
    maxZ: toWorldZ(FURN_CZ + 7),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    bottomY: toWorldY(FLUE_BOTTOM_Y),
    topY: toWorldY(CHIM_TOP_Y + 2),
  }),
  chimneyCapY: toWorldY(CHIM_TOP_Y),
});

export const entryId = 'c4_gh_bld_drydock_gantry_ropewalk_shed';

export const spec = Object.freeze({
  id: entryId,
  name: '灰港干船坞龙门架绞绳工棚',
  nameEn: 'Greyharbor Drydock Gantry and Ropewalk Shed',
  buildingRole: 'drydock_shipyard_ropewalk',
  factionId: 'greyharbor_shipyard_admiralty',
  lore: '坐落于灰港皇家干船坞滑道顶端的T字复合造船绞绳工棚，花岗岩海堤沉箱深扎潮间岩床，正南阶梯干船坞石槽跨立巨型橡木龙门吊架与黄铜滑车组，北翼双层长廊专司拧制大麻锚缆，东翼设干雕浸麻石槽与直通铁烟囱的熬制船底沥青柏油炉膛。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.0, 2.625]),
  doorClearWidthM: 2.0,
  doorClearHeightM: 2.625,
  footprintMeters: Object.freeze({ width: 10.5, depth: 9.75 }),
  waterBasin: DRYDOCK_BASIN_SPEC,
  palette: Object.freeze({
    seawallDark: 0x50595c,
    seawallMid: 0x667073,
    coralStone: 0xd5cdbc,
    coralWarm: 0xc7beac,
    coralQuoin: 0xa69b88,
    oakDark: 0x3f2515,
    oakMid: 0x6c4428,
    deckPlank: 0x8b5d37,
    slateDark: 0x354a56,
    slateMid: 0x4b6472,
    hempRope: 0x886b42,
    sailCanvas: 0xe2d9c5,
    navalBrass: 0xdca742,
    forgedIron: 0x3d444a,
    admiraltyBlue: 0x26486b,
    emberGlow: 0xf07828,
  }),
});

export const facadePlan = Object.freeze({
  a: 18,
  b: 178,
  c: 20,
  d: 168,
  grade: GRADE,
  plate: 112,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  floorElevationsMeters: Object.freeze([toWorldY(QUAY_Y), toWorldY(F2_Y)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'north_ropewalk_hall',
      name: '北翼双层绞绳与帆索工棚',
      floorY: toWorldY(QUAY_Y),
      bounds: Object.freeze({
        minX: toWorldX(SH_X0 + 5),
        maxX: toWorldX(SH_X1 - 5),
        minZ: toWorldZ(SH_Z0 + 5),
        maxZ: toWorldZ(SH_Z1 - 5),
      }),
    }),
    Object.freeze({
      id: 'east_pitch_and_soaking_annex',
      name: '东翼熬沥青与浸麻防朽披屋',
      floorY: toWorldY(QUAY_Y),
      bounds: Object.freeze({
        minX: toWorldX(AN_X0 + 2),
        maxX: toWorldX(AN_X1 - 2),
        minZ: toWorldZ(AN_Z0 + 4),
        maxZ: toWorldZ(AN_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'south_drydock_gantry_quay',
      name: '正南干船坞阶梯石槽与龙门吊台',
      floorY: toWorldY(QUAY_Y),
      bounds: Object.freeze({
        minX: toWorldX(40),
        maxX: toWorldX(126),
        minZ: toWorldZ(DOCK_Z0),
        maxZ: toWorldZ(DOCK_Z1),
      }),
    }),
  ]),
  sockets: Object.freeze([
    Object.freeze({
      id: 'rigging_bench',
      action: 'commission_vessel_rigging_upgrade',
      position: Object.freeze([toWorldX(SH_MIDX - 20), toWorldY(QUAY_Y), toWorldZ(66)]),
    }),
    Object.freeze({
      id: 'gantry_hoist',
      action: 'operate_drydock_gantry_winch',
      position: Object.freeze([toWorldX(120), toWorldY(QUAY_Y), toWorldZ(142)]),
    }),
  ]),
  waterBasins: Object.freeze([DRYDOCK_BASIN_SPEC, HEMP_VAT_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([PITCH_FURNACE_SPEC]),
    drydocks: Object.freeze([DRYDOCK_BASIN_SPEC]),
    soakingTroughs: Object.freeze([HEMP_VAT_SPEC]),
  }),
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) & 255;
}

const LA33_HEX_MAT = new Map([
  [0x26486b, 'glaze'],
  [0x354a56, 'tile'],
  [0x3d444a, 'forged_metal'],
  [0x3e5562, 'tile'],
  [0x3f2515, 'timber'],
  [0x4b6472, 'tile'],
  [0x50595c, 'ashlar'],
  [0x5c6669, 'ashlar'],
  [0x667073, 'ashlar'],
  [0x6c4428, 'timber'],
  [0x886b42, 'timber'],
  [0x8b3a2e, 'tile'],
  [0x8b5d37, 'timber'],
  [0x8ea4a8, 'glass'],
  [0x9ec4d4, 'glass'],
  [0xa69b88, 'ashlar'],
  [0xc7beac, 'ashlar'],
  [0xc99638, 'brass'],
  [0xcfc6b5, 'ashlar'],
  [0xd5cdbc, 'ashlar'],
  [0xdca742, 'brass'],
  [0xe2d9c5, 'plaster'],
  [0xf07828, 'emissive_rune'],
]);

function resolveMatLa33(mat, col) {
  if (mat === 'wood') return 'timber';
  if (mat === 'emissive_lamp') return 'emissive_rune';
  if (mat) return mat;
  return LA33_HEX_MAT.get(col) || 'ashlar';
}

function setBox(g, x0, y0, z0, x1, y1, z1, colorOrFn, mat) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  const isFn = typeof colorOrFn === 'function';
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        const col = isFn ? colorOrFn(x, y, z) : colorOrFn;
        g.set(x, y, z, col, resolveMatLa33(mat, col));
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const bx0 = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx1 = Math.min(W - 1, Math.floor(Math.max(x0, x1)));
  const by0 = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by1 = Math.min(H - 1, Math.floor(Math.max(y0, y1)));
  const bz0 = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz1 = Math.min(D - 1, Math.floor(Math.max(z0, z1)));
  for (let y = by0; y <= by1; y++) {
    for (let z = bz0; z <= bz1; z++) {
      for (let x = bx0; x <= bx1; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

const PAINT_SEAWALL = paint('ashlar', 0x5c6669);
const PAINT_CORAL = paint('ashlar', 0xcfc6b5);
const PAINT_SLATE = paint('tile', 0x3e5562);

function pickSeawall(x, y, z, coarse) {
  if (coarse || y < GRADE) return 0x5c6669;
  return PAINT_SEAWALL(x, y, z);
}

function pickCoral(x, y, z, coarse) {
  if (coarse) return 0xcfc6b5;
  return PAINT_CORAL(x, y, z);
}

function pickSlate(x, y, z, coarse) {
  if (coarse) return 0x3e5562;
  return PAINT_SLATE(x, y, z);
}

function drawBeam3D(g, x0, y0, z0, x1, y1, z1, radius, col, mat) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    setBox(g, cx - radius, cy - radius, cz - radius, cx + radius, cy + radius, cz + radius, col, mat);
  }
}

function buildDrydockVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, resolveMatLa33(m, c));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _origBox(x0, y0, z0, x1, y1, z1, c, resolveMatLa33(m, c));
  const glassPanes = [];
  const clothParts = [];

  const seawallFn = (x, y, z) => pickSeawall(x, y, z, coarse);
  const coralFn = (x, y, z) => pickCoral(x, y, z, coarse);
  const slateFn = (x, y, z) => pickSlate(x, y, z, coarse);

  // 1. Deep Grounded Seawall Granite Caisson Foundation (Y: 0..24 -> -1.0m..+0.5m)
  // North ropewalk shed foundation & stone quay deck
  setBox(g, SH_X0 - 4, 0, SH_Z0 - 4, SH_X1 + 4, GRADE - 1, SH_Z1 + 4, seawallFn, 'stone');
  setBox(g, SH_X0 - 3, GRADE, SH_Z0 - 3, SH_X1 + 3, QUAY_Y - 2, SH_Z1 + 3, seawallFn, 'stone');
  setBox(g, SH_X0 - 4, QUAY_Y - 2, SH_Z0 - 4, SH_X1 + 4, QUAY_Y, SH_Z1 + 4, 0xa69b88, 'stone');
  setBox(g, SH_X0 + 2, QUAY_Y - 1, SH_Z0 + 2, SH_X1 - 2, QUAY_Y, SH_Z1 - 2, 0x8b5d37, 'wood');

  // East pitch-boiling & hemp-soaking annex foundation
  setBox(g, AN_X0, 0, AN_Z0 - 3, AN_X1 + 3, GRADE - 1, AN_Z1 + 3, seawallFn, 'stone');
  setBox(g, AN_X0, GRADE, AN_Z0 - 2, AN_X1 + 2, QUAY_Y - 2, AN_Z1 + 2, seawallFn, 'stone');
  setBox(g, AN_X0, QUAY_Y - 2, AN_Z0 - 3, AN_X1 + 3, QUAY_Y, AN_Z1 + 3, 0xa69b88, 'stone');

  // South drydock quay apron & seawall caisson (X: 38..128, Z: 104..176)
  setBox(g, 38, 0, SH_Z1 + 1, 128, GRADE - 1, 176, seawallFn, 'stone');
  setBox(g, 40, GRADE, SH_Z1 + 1, 126, QUAY_Y - 2, 174, seawallFn, 'stone');
  setBox(g, 38, QUAY_Y - 2, SH_Z1 + 1, 128, QUAY_Y, 176, 0xd5cdbc, 'stone');
  // Timber quay planking on west & east aprons flanking drydock
  setBox(g, 42, QUAY_Y, SH_Z1 + 4, DOCK_X0 - 3, QUAY_Y, 170, 0x8b5d37, 'wood');
  setBox(g, DOCK_X1 + 3, QUAY_Y, SH_Z1 + 4, 124, QUAY_Y, 170, 0x8b5d37, 'wood');

  // 2. Dry-Carved Stepped Stone Drydock Slipway Basin (STRICTLY ZERO BAKED WATER VOXELS)
  // Upper basin cavity (Y: 19..24)
  clearBox(g, DOCK_X0, 19, DOCK_Z0, DOCK_X1, QUAY_Y + 2, DOCK_Z1 + 4);
  // Middle altar step cavity (Y: 15..18)
  clearBox(g, DOCK_X0 + 4, 15, DOCK_Z0 + 3, DOCK_X1 - 4, 18, DOCK_Z1 + 4);
  // Deep keel-floor cavity (Y: 11..14, solid seawall floor preserved at Y: 0..10)
  clearBox(g, DOCK_X0 + 8, DOCK_FLOOR_Y + 1, DOCK_Z0 + 6, DOCK_X1 - 8, 14, DOCK_Z1 + 4);
  // Coral-ashlar coping rims along drydock edges
  setBox(g, DOCK_X0 - 2, QUAY_Y - 1, DOCK_Z0 - 2, DOCK_X0 - 1, QUAY_Y + 1, DOCK_Z1, 0xd5cdbc, 'stone');
  setBox(g, DOCK_X1 + 1, QUAY_Y - 1, DOCK_Z0 - 2, DOCK_X1 + 2, QUAY_Y + 1, DOCK_Z1, 0xd5cdbc, 'stone');
  // Heavy oak keel-blocks resting dry on the carved stone dock floor
  for (let kz = DOCK_Z0 + 14; kz <= DOCK_Z1 - 12; kz += 14) {
    setBox(g, SH_MIDX - 7, DOCK_FLOOR_Y + 1, kz, SH_MIDX + 7, DOCK_FLOOR_Y + 3, kz + 4, 0x3f2515, 'wood');
    setBox(g, SH_MIDX - 5, DOCK_FLOOR_Y + 4, kz + 1, SH_MIDX + 5, DOCK_FLOOR_Y + 5, kz + 3, 0x6c4428, 'wood');
  }
  // Brass mooring bollards along both quay aprons
  for (const [bx, bz] of [
    [44, 164],
    [122, 164],
    [44, 120],
    [122, 120],
  ]) {
    setBox(g, bx - 2, QUAY_Y + 1, bz - 2, bx + 2, QUAY_Y + 6, bz + 2, 0x3d444a, 'metal');
    setBox(g, bx - 3, QUAY_Y + 6, bz - 3, bx + 3, QUAY_Y + 8, bz + 3, 0xdca742, 'metal');
  }

  // 3. Northern Two-Story Ropewalk & Sail-Loft Shed (X: 18..146, Z: 20..104)
  // 1F Coral-ashlar stone walls (Y: 25..72)
  setBox(g, SH_X0, QUAY_Y + 1, SH_Z0, SH_X1, F2_Y, SH_Z1, coralFn, 'stone');
  clearBox(g, SH_X0 + 5, QUAY_Y + 1, SH_Z0 + 5, SH_X1 - 5, F2_Y - 2, SH_Z1 - 5);
  // 2F solid oak deck floor
  setBox(g, SH_X0 + 4, F2_Y - 1, SH_Z0 + 4, SH_X1 - 4, F2_Y, SH_Z1 - 4, 0x8b5d37, 'wood');
  // 2F Admiralty teak timber walls (Y: 73..114)
  setBox(g, SH_X0, F2_Y + 1, SH_Z0, SH_X1, EAVES_Y, SH_Z1, 0x6c4428, 'wood');
  clearBox(g, SH_X0 + 5, F2_Y + 1, SH_Z0 + 5, SH_X1 - 5, EAVES_Y, SH_Z1 - 5);

  // Corner coral quoins (1F) & dark-teak timber corner posts (2F)
  for (const qx of [SH_X0 - 2, SH_X1 - 3]) {
    for (const qz of [SH_Z0 - 2, SH_Z1 - 3]) {
      setBox(g, qx, GRADE, qz, qx + 5, F2_Y, qz + 5, 0xa69b88, 'stone');
      setBox(g, qx, F2_Y + 1, qz, qx + 5, EAVES_Y, qz + 5, 0x3f2515, 'wood');
    }
  }
  // Horizontal stone string-course & heavy oak belt beam around all 4 shed walls
  setBox(g, SH_X0 - 3, F2_Y - 2, SH_Z0 - 3, SH_X1 + 3, F2_Y + 1, SH_Z0, 0x3f2515, 'wood');
  setBox(g, SH_X0 - 3, F2_Y - 2, SH_Z1, SH_X1 + 3, F2_Y + 1, SH_Z1 + 3, 0x3f2515, 'wood');
  setBox(g, SH_X0 - 3, F2_Y - 2, SH_Z0 - 3, SH_X0, F2_Y + 1, SH_Z1 + 3, 0x3f2515, 'wood');
  setBox(g, SH_X1, F2_Y - 2, SH_Z0 - 3, SH_X1 + 3, F2_Y + 1, SH_Z1 + 3, 0x3f2515, 'wood');

  // Stepped masonry pilasters on North, South, and West facades (deep 3D relief)
  const stampFront = wallFrame(g, 'front', SH_Z1);
  const stampRear = wallFrame(g, 'rear', SH_Z0);
  const stampWest = wallFrame(g, 'left', SH_X0);

  for (const px of [SH_X0 + 22, SH_X0 + 44, SH_X1 - 44, SH_X1 - 22]) {
    steppedPier(stampFront, { center: px, base: QUAY_Y, spring: F2_Y - 3, half: 2, stone: 0xa69b88, trim: 0xd5cdbc });
    steppedPier(stampRear, { center: px, base: QUAY_Y, spring: F2_Y - 3, half: 2, stone: 0xa69b88, trim: 0xd5cdbc });
    // 2F dark teak vertical bents aligning with piers
    setBox(g, px - 2, F2_Y + 1, SH_Z1, px + 2, EAVES_Y, SH_Z1 + 3, 0x3f2515, 'wood');
    setBox(g, px - 2, F2_Y + 1, SH_Z0 - 3, px + 2, EAVES_Y, SH_Z0, 0x3f2515, 'wood');
  }
  steppedPier(stampRear, { center: SH_MIDX, base: QUAY_Y, spring: F2_Y - 3, half: 3, stone: 0xa69b88, trim: 0xd5cdbc });
  // Additional rear Admiralty half-timbering, horizontal tie-rails & eaves corbels on North facade (-Z)
  for (let rx = SH_X0 + 10; rx <= SH_X1 - 10; rx += 10) {
    setBox(g, rx, F2_Y + 1, SH_Z0 - 2, rx + 2, EAVES_Y, SH_Z0, 0x3f2515, 'wood');
    setBox(g, rx, EAVES_Y - 5, SH_Z0 - 5, rx + 2, EAVES_Y - 2, SH_Z0, 0x3f2515, 'wood');
    setBox(g, rx, QUAY_Y + 1, SH_Z0 - 2, rx + 2, QUAY_Y + 14, SH_Z0, 0xa69b88, 'stone');
  }
  setBox(g, SH_X0 - 2, QUAY_Y + 14, SH_Z0 - 2, SH_X1 + 2, QUAY_Y + 16, SH_Z0, 0xd5cdbc, 'stone');
  setBox(g, SH_X0 - 2, F2_Y + 20, SH_Z0 - 2, SH_X1 + 2, F2_Y + 22, SH_Z0, 0x3f2515, 'wood');
  setBox(g, SH_X0 - 2, EAVES_Y - 3, SH_Z0 - 3, SH_X1 + 2, EAVES_Y, SH_Z0, 0x3f2515, 'wood');
  // Rear East Annex north stone wall buttresses & timber cornice (-Z)
  const stampRearAnnex = wallFrame(g, 'rear', AN_Z0);
  steppedPier(stampRearAnnex, { center: AN_X0 + 10, base: QUAY_Y, spring: 64, half: 2, stone: 0xa69b88, trim: 0xd5cdbc });
  steppedPier(stampRearAnnex, { center: AN_X1 - 6, base: QUAY_Y, spring: 64, half: 2, stone: 0xa69b88, trim: 0xd5cdbc });
  setBox(g, AN_X0, 44, AN_Z0 - 2, AN_X1, 46, AN_Z0, 0x3f2515, 'wood');
  setBox(g, AN_X0, 62, AN_Z0 - 3, AN_X1, 65, AN_Z0, 0x3f2515, 'wood');
  setBox(g, SH_MIDX - 2, F2_Y + 1, SH_Z0 - 3, SH_MIDX + 2, EAVES_Y, SH_Z0, 0x3f2515, 'wood');

  for (const pz of [SH_Z0 + 22, SH_Z0 + 42, SH_Z1 - 22]) {
    steppedPier(stampWest, { center: pz, base: QUAY_Y, spring: F2_Y - 3, half: 2, stone: 0xa69b88, trim: 0xd5cdbc });
    setBox(g, SH_X0 - 3, F2_Y + 1, pz - 2, SH_X0, EAVES_Y, pz + 2, 0x3f2515, 'wood');
  }

  // South Arched Dockside Portal (+Z, X: 66..98, clear width 2.0m, height 2.625m)
  clearBox(g, SH_MIDX - 16, QUAY_Y + 1, SH_Z1 - 6, SH_MIDX + 16, QUAY_Y + 42, SH_Z1 + 6);
  archRing(stampFront, {
    center: SH_MIDX,
    spring: QUAY_Y + 26,
    radius: 15,
    thickness: 4,
    depth: 6,
    stone: 0xa69b88,
    joint: 0x50595c,
    key: 0xdca742,
  });
  // 2F Cantilevered Sail-Loft Loading Door & Hoist Boom above South Portal
  clearBox(g, SH_MIDX - 10, F2_Y + 2, SH_Z1 - 6, SH_MIDX + 10, F2_Y + 32, SH_Z1 + 4);
  setBox(g, SH_MIDX - 12, F2_Y + 1, SH_Z1, SH_MIDX - 10, F2_Y + 34, SH_Z1 + 3, 0x3f2515, 'wood');
  setBox(g, SH_MIDX + 10, F2_Y + 1, SH_Z1, SH_MIDX + 12, F2_Y + 34, SH_Z1 + 3, 0x3f2515, 'wood');
  setBox(g, SH_MIDX - 2, EAVES_Y - 8, SH_Z1 - 4, SH_MIDX + 2, EAVES_Y - 4, SH_Z1 + 16, 0x3f2515, 'wood');
  setBox(g, SH_MIDX - 2, EAVES_Y - 13, SH_Z1 + 12, SH_MIDX + 2, EAVES_Y - 8, SH_Z1 + 15, 0xdca742, 'metal');

  // Recessed Glazed Dockyard Windows (South, North, West)
  for (const wx of [SH_X0 + 33, SH_X1 - 33]) {
    for (const [wy, wz, rotY] of [
      [QUAY_Y + 18, SH_Z1, 0],
      [F2_Y + 12, SH_Z1, 0],
      [QUAY_Y + 18, SH_Z0, 0],
      [F2_Y + 12, SH_Z0, 0],
    ]) {
      const zOut = wz === SH_Z1 ? wz + 2 : wz - 2;
      clearBox(g, wx - 6, wy, wz - 6, wx + 6, wy + 18, wz + 6);
      setBox(g, wx - 8, wy - 2, Math.min(wz, zOut), wx + 8, wy, Math.max(wz, zOut), 0xd5cdbc, 'stone');
      setBox(g, wx - 8, wy + 18, Math.min(wz, zOut), wx + 8, wy + 21, Math.max(wz, zOut), 0x3f2515, 'wood');
      setBox(g, wx - 8, wy, Math.min(wz, zOut), wx - 6, wy + 18, Math.max(wz, zOut), 0x3f2515, 'wood');
      setBox(g, wx + 6, wy, Math.min(wz, zOut), wx + 8, wy + 18, Math.max(wz, zOut), 0x3f2515, 'wood');
      glassPanes.push({
        position: [toWorldX(wx), toWorldY(wy + 9), toWorldZ(wz)],
        rotation: [0, rotY, 0],
        size: [0.8, 1.1],
        tint: 0x9ec4d4,
        opacity: 0.42,
      });
    }
  }
  // West face glazed windows
  for (const wz of [SH_Z0 + 32, SH_Z1 - 32]) {
    clearBox(g, SH_X0 - 3, F2_Y + 12, wz - 6, SH_X0 + 6, F2_Y + 30, wz + 6);
    setBox(g, SH_X0 - 3, F2_Y + 10, wz - 8, SH_X0 + 1, F2_Y + 12, wz + 8, 0xd5cdbc, 'stone');
    setBox(g, SH_X0 - 3, F2_Y + 30, wz - 8, SH_X0 + 1, F2_Y + 33, wz + 8, 0x3f2515, 'wood');
    glassPanes.push({
      position: [toWorldX(SH_X0), toWorldY(F2_Y + 21), toWorldZ(wz)],
      rotation: [0, Math.PI / 2, 0],
      size: [0.8, 1.1],
      tint: 0x9ec4d4,
      opacity: 0.42,
    });
  }

  // Steep Sea-Slate Gable Roof over North Ropewalk Shed (Y: 114..148)
  for (let step = 0; step <= 32; step++) {
    const ry = EAVES_Y + step;
    const zInset = Math.floor(step * 1.4);
    const rz0 = SH_Z0 - 6 + zInset;
    const rz1 = SH_Z1 + 6 - zInset;
    if (rz0 > rz1) break;
    setBox(g, SH_X0 - 6, ry, rz0, SH_X1 + 6, ry, rz0 + 2, slateFn, 'stone');
    setBox(g, SH_X0 - 6, ry, rz1 - 2, SH_X1 + 6, ry, rz1, slateFn, 'stone');
    // Timber gable end walls
    setBox(g, SH_X0, ry, rz0 + 2, SH_X0 + 3, ry, rz1 - 2, 0x6c4428, 'wood');
    setBox(g, SH_X1 - 3, ry, rz0 + 2, SH_X1, ry, rz1 - 2, 0x6c4428, 'wood');
  }
  // Brass ridge crest & weathervane spire on main roof
  setBox(g, SH_X0 - 6, 146, 61, SH_X1 + 6, 149, 63, 0xdca742, 'metal');
  setBox(g, SH_MIDX - 1, 149, 61, SH_MIDX + 1, 162, 63, 0xdca742, 'metal');
  setBox(g, SH_MIDX - 6, 157, 61, SH_MIDX + 6, 159, 63, 0xdca742, 'metal');

  // Walkable Interior: Rope-Twisting Bench, Coiled Hawsers & Oak Staircase
  setBox(g, SH_X0 + 18, QUAY_Y + 1, 56, SH_X0 + 64, QUAY_Y + 10, 68, 0x6c4428, 'wood');
  setBox(g, SH_X0 + 20, QUAY_Y + 11, 58, SH_X0 + 62, QUAY_Y + 12, 66, 0x886b42, undefined);
  // Coiled anchor hawsers & canvas sail-rolls on east floor
  for (const [cx, cz] of [
    [SH_X1 - 22, 42],
    [SH_X1 - 22, 74],
  ]) {
    setBox(g, cx - 5, QUAY_Y + 1, cz - 5, cx + 5, QUAY_Y + 9, cz + 5, 0x886b42, undefined);
    setBox(g, cx - 3, QUAY_Y + 10, cz - 3, cx + 3, QUAY_Y + 14, cz + 3, 0xe2d9c5, undefined);
  }
  // Walkable oak staircase along west interior wall (1F -> 2F)
  clearBox(g, SH_X0 + 6, F2_Y - 1, 30, SH_X0 + 18, F2_Y + 2, 82);
  for (let s = 0; s < 16; s++) {
    const sy = QUAY_Y + 1 + s * 3;
    const sz = 80 - s * 3;
    setBox(g, SH_X0 + 6, QUAY_Y + 1, sz - 2, SH_X0 + 16, sy + 2, sz, 0x8b5d37, 'wood');
    setBox(g, SH_X0 + 16, sy + 2, sz - 2, SH_X0 + 17, sy + 10, sz, 0x3f2515, 'wood');
  }

  // 4. Giant Oak/Teak A-Frame Drydock Gantry Crane & Capstan Winch (Z: 118..166, Y: 24..184)
  const gZ0 = 122;
  const gZ1 = 160;
  const gZMid = 141;
  // Twin A-frame heavy oak legs straddling the drydock on West (X=48) and East (X=116) aprons
  for (const [legX, leanX] of [
    [48, 4],
    [116, -4],
  ]) {
    // Stone & iron anchor piers
    setBox(g, legX - 4, QUAY_Y, gZ0 - 4, legX + 4, QUAY_Y + 8, gZ0 + 4, 0xa69b88, 'stone');
    setBox(g, legX - 4, QUAY_Y, gZ1 - 4, legX + 4, QUAY_Y + 8, gZ1 + 4, 0xa69b88, 'stone');
    // Inclined A-frame main struts converging at Y=174, Z=gZMid
    drawBeam3D(g, legX, QUAY_Y + 6, gZ0, legX + leanX, 174, gZMid, 2, 0x3f2515, 'wood');
    drawBeam3D(g, legX, QUAY_Y + 6, gZ1, legX + leanX, 174, gZMid, 2, 0x3f2515, 'wood');
    // Horizontal cross-ties & diagonal bracing
    setBox(g, legX - 2, 86, gZ0 + 4, legX + 3, 91, gZ1 - 4, 0x6c4428, 'wood');
    setBox(g, legX - 2, 132, gZ0 + 9, legX + 3, 137, gZ1 - 9, 0x6c4428, 'wood');
    // Tie-back beams bracing gantry to north shed facade
    setBox(g, legX - 1, F2_Y + 18, SH_Z1, legX + 2, F2_Y + 23, gZ0 + 4, 0x3f2515, 'wood');
  }
  // Overhead Twin Gantry Bridge Beams (X: 38..126, Y: 172..182, Z: 136..146)
  setBox(g, 38, 172, gZMid - 5, 126, 177, gZMid + 5, 0x3f2515, 'wood');
  setBox(g, 42, 178, gZMid - 4, 122, 182, gZMid + 4, 0x6c4428, 'wood');
  // Iron tie-plates along gantry bridge
  for (const ix of [48, 66, 82, 98, 116]) {
    setBox(g, ix - 1, 171, gZMid - 6, ix + 1, 183, gZMid + 6, 0x3d444a, 'metal');
  }
  // Naval-Brass Pulley Carriage, Tarred-Hemp Hoist Cables & Spreader Beam
  setBox(g, SH_MIDX - 6, 165, gZMid - 4, SH_MIDX + 6, 172, gZMid + 4, 0xdca742, 'metal');
  setBox(g, SH_MIDX - 1, 118, gZMid - 1, SH_MIDX + 1, 165, gZMid + 1, 0x886b42, undefined);
  setBox(g, SH_MIDX - 3, 112, gZMid - 3, SH_MIDX + 3, 118, gZMid + 3, 0xdca742, 'metal');
  // Suspended timber keel-spreader beam
  setBox(g, SH_MIDX - 16, 108, gZMid - 2, SH_MIDX + 16, 112, gZMid + 2, 0x6c4428, 'wood');
  // Signal lantern mounted on gantry bridge face
  setBox(g, SH_MIDX - 2, 173, gZMid + 6, SH_MIDX + 2, 179, gZMid + 9, 0xf07828, undefined);

  // Rotary Oak-and-Brass Capstan Winch & Coiled Sail/Hawser Stacks on Quay Aprons
  setBox(g, 118, QUAY_Y + 1, 138, 124, QUAY_Y + 13, 144, 0x3f2515, 'wood');
  setBox(g, 117, QUAY_Y + 13, 137, 125, QUAY_Y + 16, 145, 0xdca742, 'metal');
  setBox(g, 114, QUAY_Y + 10, 140, 128, QUAY_Y + 12, 142, 0x8b5d37, 'wood');
  // Coiled sailcloth & anchor-rope stack on West quay apron
  setBox(g, 42, QUAY_Y + 1, 134, 50, QUAY_Y + 9, 148, 0x886b42, undefined);
  setBox(g, 43, QUAY_Y + 10, 136, 49, QUAY_Y + 15, 146, 0xe2d9c5, undefined);

  // 5. East Pitch-Boiling & Hemp-Soaking Annex (X: 146..178, Z: 26..96)
  // Pass-through doorway from north shed into east annex
  clearBox(g, SH_X1 - 6, QUAY_Y + 1, 52, AN_X0 + 4, QUAY_Y + 34, 68);
  // North & South stone end-walls of east annex
  setBox(g, AN_X0, QUAY_Y + 1, AN_Z0, AN_X1, 66, AN_Z0 + 4, coralFn, 'stone');
  setBox(g, AN_X0, QUAY_Y + 1, AN_Z1 - 4, AN_X1, 66, AN_Z1, coralFn, 'stone');
  // Open-front East oak timber colonnade with stone bases
  for (const pz of [AN_Z0 + 2, 48, 70, AN_Z1 - 4]) {
    setBox(g, AN_X1 - 4, QUAY_Y, pz - 1, AN_X1, QUAY_Y + 6, pz + 4, 0xa69b88, 'stone');
    setBox(g, AN_X1 - 3, QUAY_Y + 6, pz, AN_X1, 66, pz + 3, 0x3f2515, 'wood');
  }
  setBox(g, AN_X1 - 4, 64, AN_Z0, AN_X1 + 1, 68, AN_Z1, 0x3f2515, 'wood');
  // Sloped Sea-Slate Lean-To Roof over East Annex (Y: 66..92)
  for (let x = AN_X0; x <= AN_X1 + 5; x++) {
    const t = (x - AN_X0) / (AN_X1 - AN_X0);
    const ry = Math.round(90 - t * 24);
    setBox(g, x, ry, AN_Z0 - 3, x, ry + 2, AN_Z1 + 3, slateFn, 'stone');
  }

  // Dry-Carved Hemp-Soaking Stone Vat (East Annex South, STRICTLY ZERO BAKED WATER VOXELS)
  setBox(g, VAT_X0, VAT_FLOOR_Y - 1, VAT_Z0, VAT_X1, VAT_RIM_Y, VAT_Z1, 0x667073, 'stone');
  setBox(g, VAT_X0 - 1, VAT_RIM_Y - 1, VAT_Z0 - 1, VAT_X1 + 1, VAT_RIM_Y, VAT_Z1 + 1, 0x3f2515, 'wood');
  clearBox(g, VAT_X0 + 2, VAT_FLOOR_Y + 1, VAT_Z0 + 2, VAT_X1 - 2, VAT_RIM_Y + 4, VAT_Z1 - 2);
  // Copper brine feed pipe above west rim
  setBox(g, VAT_X0 - 3, QUAY_Y + 1, 82, VAT_X0 - 1, VAT_RIM_Y + 4, 84, 0x3d444a, 'metal');
  setBox(g, VAT_X0 - 2, VAT_RIM_Y + 2, 82, VAT_X0 + 3, VAT_RIM_Y + 4, 84, 0xdca742, 'metal');

  // 6. Ship-Pitch Boiling Furnace & Continuous Hollow Riveted Iron Smokestack (East Annex North)
  // Heavy granite furnace hearth base
  setBox(g, FURN_CX - 8, QUAY_Y + 1, FURN_CZ - 8, FURN_CX + 8, QUAY_Y + 15, FURN_CZ + 8, 0x50595c, 'stone');
  // Open firebox mouth facing South (+Z)
  clearBox(g, FURN_CX - 4, QUAY_Y + 2, FURN_CZ - 4, FURN_CX + 4, QUAY_Y + 11, FURN_CZ + 9);
  setBox(g, FURN_CX - 3, QUAY_Y + 2, FURN_CZ - 3, FURN_CX + 3, QUAY_Y + 3, FURN_CZ + 3, 0xf07828, undefined);
  // Riveted iron kettle hood & vertical iron smokestack rising cleanly above annex roof (Y: 38..164)
  setBox(g, FURN_CX - 6, QUAY_Y + 15, FURN_CZ - 6, FURN_CX + 6, QUAY_Y + 28, FURN_CZ + 6, 0x3d444a, 'metal');
  setBox(g, FURN_CX - 5, QUAY_Y + 28, FURN_CZ - 5, FURN_CX + 5, CHIM_TOP_Y, FURN_CZ + 5, 0x3d444a, 'metal');
  // Brass reinforcing bands on iron smokestack
  for (const cy of [88, 114, 140, CHIM_TOP_Y - 2]) {
    setBox(g, FURN_CX - 6, cy, FURN_CZ - 6, FURN_CX + 6, cy + 2, FURN_CZ + 6, 0xdca742, 'metal');
  }
  // STRICTLY clear the 100% continuous hollow vertical smoke flue from firebox straight through stack top!
  clearBox(g, FLUE_X0, FLUE_BOTTOM_Y, FLUE_Z0, FLUE_X1, CHIM_TOP_Y + 6, FLUE_Z1);

  // 7. Four Admiralty Navy & Gold Maritime Pennants (clothParts strictly pin: 'top' or 'left')
  clothParts.push(
    {
      position: [toWorldX(48), toWorldY(162), toWorldZ(gZMid + 6)],
      rotation: [0, 0, 0],
      size: [0.7, 2.2],
      tint: 0x26486b,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.0,
    },
    {
      position: [toWorldX(116), toWorldY(162), toWorldZ(gZMid + 6)],
      rotation: [0, 0, 0],
      size: [0.7, 2.2],
      tint: 0xc99638,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.6,
    },
    {
      position: [toWorldX(SH_MIDX + 2), toWorldY(158), toWorldZ(62)],
      rotation: [0, 0, 0],
      size: [1.1, 0.55],
      tint: 0x26486b,
      pin: 'left',
      amplitude: 0.13,
      phase: 2.9,
    },
    {
      position: [toWorldX(AN_X1 + 2), toWorldY(62), toWorldZ(60)],
      rotation: [0, Math.PI / 2, 0],
      size: [0.6, 1.5],
      tint: 0xc99638,
      pin: 'top',
      amplitude: 0.09,
      phase: 4.2,
    }
  );

  return { g, glassPanes, clothParts };
}

function shiftBuffersY(handle, deltaY) {
  if (!handle?.object3D?.buffers) return;
  for (let bi = 0; bi < handle.object3D.buffers.length; bi++) {
    const buf = handle.object3D.buffers[bi];
    const pos = buf.positions;
    if (pos) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += deltaY;
      }
    }
    if (buf.bounds) {
      buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(4);
      buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(4);
    }
  }
  if (handle.bounds) {
    handle.bounds.min.y = +(handle.bounds.min.y + deltaY).toFixed(4);
    handle.bounds.max.y = +(handle.bounds.max.y + deltaY).toFixed(4);
  }
  handle.groundOffsetY = 0;
  if (handle.object3D) {
    handle.object3D.bounds = handle.bounds;
  }
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const lodLevel = ctx?.lodLevel ?? 0;
  const { g, glassPanes, clothParts } = buildDrydockVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    gantryPulleyCarriage: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(SH_MIDX), toWorldY(168), toWorldZ(141)]),
      amplitudeRad: 0.06,
      periodSeconds: 5.2,
    }),
    ropewalkTwistingWheel: Object.freeze({
      mode: 'spin',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(SH_X0 + 40), toWorldY(QUAY_Y + 12), toWorldZ(62)]),
      rpm: 12,
    }),
    admiraltyWindFlags: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 1, 0]),
      pivot: Object.freeze([toWorldX(SH_MIDX), toWorldY(158), toWorldZ(62)]),
      amplitudeRad: 0.18,
      periodSeconds: 3.0,
    }),
  });

  const handle = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'walkable',
    shellSpec: spec,
    foundationMeta: {
      minY: ORIGIN_Y,
      groundY: 0,
      plinthHeightM: 0.5,
      deepFoundation: true,
    },
    groundOffsetY: 0,
    glassPanes,
    clothParts,
    kineticParts: [],
  });

  shiftBuffersY(handle, ORIGIN_Y);

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = Object.freeze([]);
  handle.kineticMetadata = kineticMetadata;

  return handle;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "enterable";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.75,10.5,10.25],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.3,"hz":4.1,"floorY":0,"ceiling":8.925}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _s2w6BaseBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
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
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.5,"z":5.8438},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.5,"z":4.9438},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.5,"z":5.8438},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-1.1287,"y":0.5,"z":-0.0141},"yaw":3.1416},"contactLocal":{"position":{"x":-1.1287,"y":0.5,"z":-0.7641},"yaw":3.1416},"exitLocal":{"position":{"x":-1.1287,"y":0.5,"z":-0.0141},"yaw":6.2832}},{"id":"sock_service_counter","kind":"counter","approachLocal":{"position":{"x":1.1288,"y":0.5,"z":1.2084},"yaw":3.1416},"contactLocal":{"position":{"x":1.1288,"y":0.5,"z":0.4584},"yaw":3.1416},"exitLocal":{"position":{"x":1.1288,"y":0.5,"z":1.2084},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":1.1288,"y":0.5,"z":-0.2169},"yaw":3.1416},"contactLocal":{"position":{"x":1.1288,"y":0.5,"z":-0.9169},"yaw":3.1416},"exitLocal":{"position":{"x":1.1288,"y":0.5,"z":-0.2169},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.9,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.9,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.9,"z":0.65},"yaw":3.1416}},{"id":"sock_basin_water_draw","kind":"water","approachLocal":{"position":{"x":0,"y":1.1,"z":4.7438},"yaw":3.1416},"contactLocal":{"position":{"x":0,"y":1.1,"z":3.8938},"yaw":3.1416},"exitLocal":{"position":{"x":0,"y":1.1,"z":4.7438},"yaw":6.2832}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.5,4.9438]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-1.1287,0.5,-0.7641],"domain":"carpentry"},{"id":"service_counter","kind":"counter","socket":"sock_service_counter","at":[1.1288,0.5,0.4584]},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[1.1288,0.5,-0.9169],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.9,0]},{"id":"basin_water_draw","kind":"water","socket":"sock_basin_water_draw","at":[0,1.1,3.8938]}]});
export const kineticParts = Object.freeze([]);
export const fluidContainers = Object.freeze([{"id":"c4_gh_bld_drydock_gantry_ropewalk_shed_basin","closedShell":true,"initialMass":0,"capacityL":240,"spillRimY":0.75,"allowedKinds":["water"],"ports":[{"id":"c4_gh_bld_drydock_gantry_ropewalk_shed_basin_open_top","kind":"open_top","localPos":{"x":0,"y":0.75,"z":0},"normal":{"x":0,"y":1,"z":0},"radiusM":0.65}]}]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    handle.atomicSpec = atomicSpec;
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
    handle.fluidContainers = fluidContainers;
    delete handle.waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}
export const buildVisual = build;
