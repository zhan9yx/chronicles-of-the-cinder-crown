/**
 * c3_sk_bld_falconer_relay_horse_station — 草原海东青驿马换乘大棚 (Steppe Gyrfalcon and Relay-Horse Exchange Station)
 * LA32 Seat 8 standalone mastercraft module (pure-local, zero-conflict).
 *
 * Architectural highlights:
 * - Deep grounded frost-proof steppe granite and cobble foundation (minY = -1.0m <= -0.875m) with stepped
 *   ashlar plinths supporting the L-wing relay complex
 * - Domed white-felt main relay yurt pavilion wrapped in dark larch khana lattice ribs, madder-red and ochre
 *   geometric tapestry bands, recessed horn-pane windows (glassPanes), and an arched south portal crowned by
 *   a gilt-bronze wolf-head lintel medallion
 * - Central milk-tea and roast-meat stone hearth with a true continuous hollow vertical smoke flue rising
 *   straight through the domed yurt crown smokehole (registered in interiorMeta.facilities.hearths)
 * - Northwest two-story timber falconer lookout loft with carved balustrade, walkable ladder-stair, shingled
 *   spire with bronze gyrfalcon finial, and cantilevered T-bar timber falcon perches
 * - East three-bay timber relay horse shed and split-rail hitching corral featuring a dry-carved granite and
 *   iron-hooped horse watering trough (strictly zero baked static water voxels; registered in spec.waterBasin
 *   and interiorMeta.waterBasins)
 * - Twin gilt-bronze wolf-head wind-banner standards and falcon-loft pennants (clothParts strictly pin: 'top'
 *   or 'left'); banner, bronze bell, and relay lantern sway metadata mounted in kineticMetadata with
 *   kineticParts strictly empty
 */

// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

const VS = 1 / 16;
const GRADE = 16;
const ORIGIN_Y = -1.0;

const W = 200;
const H = 196;
const D = 168;

const CX = 100;
const CZ = 84;

const FLOOR_Y = 24;
const EAVES_Y = 78;
const DOME_TOP_Y = 132;

// Main Domed Felt Yurt Pavilion (West-Center)
const YURT_CX = 72;
const YURT_CZ = 86;
const YURT_R = 44;

// Central Milk-Tea & Roast-Meat Hearth + Continuous Hollow Smokehole Flue
const HEARTH_CX = YURT_CX;
const HEARTH_CZ = YURT_CZ;
const FLUE_X0 = HEARTH_CX - 3;
const FLUE_X1 = HEARTH_CX + 3;
const FLUE_Z0 = HEARTH_CZ - 3;
const FLUE_Z1 = HEARTH_CZ + 3;
const FLUE_BOTTOM_Y = FLOOR_Y + 6;
const FLUE_TOP_Y = DOME_TOP_Y + 4;

// Northwest Two-Story Falconer Lookout & Gyrfalcon Roost Tower
const FT_X0 = 20;
const FT_X1 = 56;
const FT_Z0 = 18;
const FT_Z1 = 54;
const FT_F2_Y = 66;
const FT_EAVES_Y = 128;

// East Three-Bay Timber Relay Horse Shed & Hitching Corral
const ST_X0 = 118;
const ST_X1 = 184;
const ST_Z0 = 32;
const ST_Z1 = 132;

// Dry-Carved Granite & Timber Horse Watering Trough (East Corral South)
const TROUGH_X0 = 148;
const TROUGH_X1 = 174;
const TROUGH_Z0 = 108;
const TROUGH_Z1 = 122;
const TROUGH_FLOOR_Y = 25;
const TROUGH_RIM_Y = 34;

function toWorldX(vx) {
  return +((vx - CX) * VS).toFixed(4);
}

function toWorldY(vy) {
  return +(vy * VS + ORIGIN_Y).toFixed(4);
}

function toWorldZ(vz) {
  return +((vz - CZ) * VS).toFixed(4);
}

const WATER_BASIN_SPEC = Object.freeze({
  id: 'relay_corral_horse_watering_trough',
  kind: 'horse_watering_trough',
  dryCarved: true,
  floorY: toWorldY(TROUGH_FLOOR_Y),
  rimY: toWorldY(TROUGH_RIM_Y),
  waterLevelY: toWorldY(TROUGH_RIM_Y - 2),
  bounds: Object.freeze({
    minX: toWorldX(TROUGH_X0 + 2),
    maxX: toWorldX(TROUGH_X1 - 2),
    minY: toWorldY(TROUGH_FLOOR_Y),
    maxY: toWorldY(TROUGH_RIM_Y),
    minZ: toWorldZ(TROUGH_Z0 + 2),
    maxZ: toWorldZ(TROUGH_Z1 - 2),
  }),
  inlet: Object.freeze({
    x: toWorldX(TROUGH_X0 + 2),
    y: toWorldY(TROUGH_RIM_Y + 3),
    z: toWorldZ(115),
    source: 'timber_well_chute_spout',
  }),
  outlet: Object.freeze({
    x: toWorldX(TROUGH_X1 - 2),
    y: toWorldY(TROUGH_FLOOR_Y + 1),
    z: toWorldZ(115),
    target: 'gravel_corral_soak_drain',
  }),
});

const YURT_HEARTH_SPEC = Object.freeze({
  id: 'yurt_central_milk_tea_hearth',
  roomId: 'main_relay_yurt_pavilion',
  kind: 'steppe_yurt_central_hearth',
  firebox: Object.freeze({
    x: toWorldX(HEARTH_CX),
    y: toWorldY(FLOOR_Y + 4),
    z: toWorldZ(HEARTH_CZ),
    minX: toWorldX(HEARTH_CX - 7),
    maxX: toWorldX(HEARTH_CX + 7),
    minY: toWorldY(FLOOR_Y + 1),
    maxY: toWorldY(FLOOR_Y + 10),
    minZ: toWorldZ(HEARTH_CZ - 7),
    maxZ: toWorldZ(HEARTH_CZ + 7),
  }),
  flue: Object.freeze({
    continuousHollow: true,
    minX: toWorldX(FLUE_X0),
    maxX: toWorldX(FLUE_X1),
    minZ: toWorldZ(FLUE_Z0),
    maxZ: toWorldZ(FLUE_Z1),
    bottomY: toWorldY(FLUE_BOTTOM_Y),
    topY: toWorldY(FLUE_TOP_Y),
  }),
  chimneyCapY: toWorldY(DOME_TOP_Y + 2),
});

export const entryId = 'c3_sk_bld_falconer_relay_horse_station';

export const spec = Object.freeze({
  id: entryId,
  name: '草原海东青驿马换乘大棚',
  nameEn: 'Steppe Gyrfalcon and Relay-Horse Exchange Station',
  buildingRole: 'steppe_relay_horse_station',
  factionId: 'neutral_steppe_nomad_khanate',
  lore: '金帐汗庭官道每隔百里设立的穹顶毡帐驿马换乘站，主帐以茜草红几何毡带与落叶松哈那木格箍紧，中央火塘直通穹顶天窗烟口供信使饮热奶茶烤肉，东翼为防风木栅驿马棚与干雕石砌马槽，西北耸立二层驯鹰师海东青栖楼与金铜狼首风幡。',
  voxelSizeMeters: VS,
  grade: GRADE,
  stories: 2,
  storyHeightsMeters: Object.freeze([3.375, 2.625]),
  doorClearWidthM: 1.75,
  doorClearHeightM: 2.375,
  footprintMeters: Object.freeze({ width: 10.5, depth: 8.625 }),
  waterBasin: WATER_BASIN_SPEC,
  palette: Object.freeze({
    graniteDark: 0x564c44,
    graniteMid: 0x6f6358,
    quoinLight: 0x8d8072,
    feltIvory: 0xdcd2be,
    feltCream: 0xd0c4ac,
    madderRed: 0x9d3428,
    madderDeep: 0x7c261d,
    ochreGold: 0xc88d36,
    larchDark: 0x4b3322,
    larchMid: 0x6e4a31,
    birchLight: 0xc9b494,
    shingleDark: 0x4a3b2e,
    shingleMid: 0x5c4a3a,
    giltBronze: 0xc89a3c,
    forgedIron: 0x444b52,
    emberGlow: 0xe86c2c,
    hayStraw: 0xd2a44c,
  }),
});

export const facadePlan = Object.freeze({
  a: 20,
  b: 184,
  c: 18,
  d: 148,
  grade: GRADE,
  plate: 96,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  walkable: true,
  floorElevationsMeters: Object.freeze([toWorldY(FLOOR_Y), toWorldY(FT_F2_Y)]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'main_relay_yurt_pavilion',
      name: '穹顶毡帐信使主亭',
      floorY: toWorldY(FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(YURT_CX - 36),
        maxX: toWorldX(YURT_CX + 36),
        minZ: toWorldZ(YURT_CZ - 36),
        maxZ: toWorldZ(YURT_CZ + 36),
      }),
    }),
    Object.freeze({
      id: 'east_relay_horse_corral',
      name: '东翼木栅驿马棚',
      floorY: toWorldY(FLOOR_Y),
      bounds: Object.freeze({
        minX: toWorldX(ST_X0 + 2),
        maxX: toWorldX(ST_X1 - 2),
        minZ: toWorldZ(ST_Z0 + 4),
        maxZ: toWorldZ(ST_Z1 - 4),
      }),
    }),
    Object.freeze({
      id: 'northwest_falconer_loft',
      name: '西北驯鹰海东青栖楼',
      floorY: toWorldY(FT_F2_Y),
      bounds: Object.freeze({
        minX: toWorldX(FT_X0 + 4),
        maxX: toWorldX(FT_X1 - 4),
        minZ: toWorldZ(FT_Z0 + 4),
        maxZ: toWorldZ(FT_Z1 - 4),
      }),
    }),
  ]),
  sockets: Object.freeze([
    Object.freeze({
      id: 'relay_dispatch_hearth',
      action: 'present_paiza_for_mount',
      position: Object.freeze([toWorldX(YURT_CX - 14), toWorldY(FLOOR_Y), toWorldZ(YURT_CZ + 12)]),
    }),
    Object.freeze({
      id: 'falcon_loft_roost',
      action: 'dispatch_courier_falcon',
      position: Object.freeze([toWorldX(38), toWorldY(FT_F2_Y), toWorldZ(36)]),
    }),
  ]),
  waterBasins: Object.freeze([WATER_BASIN_SPEC]),
  facilities: Object.freeze({
    hearths: Object.freeze([YURT_HEARTH_SPEC]),
    wateringTroughs: Object.freeze([WATER_BASIN_SPEC]),
  }),
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) & 255;
}

const LA32_HEX_MAT = new Map([
  [0x444b52, 'forged_metal'],
  [0x4a3b2e, 'timber'],
  [0x4b3322, 'timber'],
  [0x524234, 'tile'],
  [0x564c44, 'stone'],
  [0x5c4a3a, 'timber'],
  [0x64594e, 'stone'],
  [0x6e4a31, 'timber'],
  [0x6f6358, 'ashlar'],
  [0x7b6b59, 'ashlar'],
  [0x7c261d, 'fabric'],
  [0x8d8072, 'ashlar'],
  [0x9d3428, 'fabric'],
  [0xc88d36, 'brass'],
  [0xc89a3c, 'brass'],
  [0xc9b494, 'fabric'],
  [0xd0c4ac, 'fabric'],
  [0xd2a44c, 'brass'],
  [0xd6cab4, 'fabric'],
  [0xdcc494, 'fabric'],
  [0xdcd2be, 'fabric'],
  [0xe86c2c, 'emissive_rune'],
]);

function resolveMatLa32(mat, col) {
  if (mat === 'wood') return 'timber';
  if (mat === 'emissive_lamp') return 'emissive_rune';
  if (mat) return mat;
  return LA32_HEX_MAT.get(col) || 'ashlar';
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
        g.set(x, y, z, col, resolveMatLa32(mat, col));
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

const P_GRANITE = paint('ashlar', 0x6f6358); // steppe_granite_plinth
const P_FELT = paint('silk', 0xd6cab4); // steppe_wool_felt
const P_SHINGLE = paint('tile', 0x524234); // timber_relay_shingle

function pickGranite(x, y, z, coarse) {
  if (coarse || y < GRADE) return 0x64594e;
  return P_GRANITE(x, y, z);
}

function pickFelt(x, y, z, coarse) {
  if (coarse) return 0xd6cab4;
  return P_FELT(x, y, z);
}

function pickShingle(x, y, z, coarse) {
  if (coarse) return 0x524234;
  return P_SHINGLE(x, y, z);
}

function buildStationVoxels(lodLevel) {
  const coarse = lodLevel >= 1;
  const g = grid(W, H, D, VS);
  const _origSet = g.set.bind(g);
  const _origBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, resolveMatLa32(m, c));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _origBox(x0, y0, z0, x1, y1, z1, c, resolveMatLa32(m, c));
  const glassPanes = [];
  const clothParts = [];

  const stoneFn = (x, y, z) => pickGranite(x, y, z, coarse);
  const feltFn = (x, y, z) => pickFelt(x, y, z, coarse);
  const shingleFn = (x, y, z) => pickShingle(x, y, z, coarse);

  // 1. Deep Grounded Steppe Granite & Cobble Foundation (Y: 0..24 -> -1.0m..+0.5m)
  // Main yurt circular stepped plinth
  for (let y = 0; y <= FLOOR_Y; y++) {
    const rPad = y < GRADE ? 5 : y < FLOOR_Y - 2 ? 3 : 1;
    const rMax = YURT_R + rPad;
    const r2 = rMax * rMax;
    for (let z = YURT_CZ - rMax; z <= YURT_CZ + rMax; z++) {
      for (let x = YURT_CX - rMax; x <= YURT_CX + rMax; x++) {
        const dx = x - YURT_CX;
        const dz = z - YURT_CZ;
        if (dx * dx + dz * dz <= r2) {
          const isCurb = y >= FLOOR_Y - 2 && dx * dx + dz * dz >= (rMax - 3) * (rMax - 3);
          g.set(x, y, z, isCurb ? 0x8d8072 : stoneFn(x, y, z), 'stone');
        }
      }
    }
  }

  // Northwest falconer tower foundation & stepped stone plinth
  setBox(g, FT_X0 - 4, 0, FT_Z0 - 4, FT_X1 + 4, GRADE - 1, FT_Z1 + 4, stoneFn, 'stone');
  setBox(g, FT_X0 - 2, GRADE, FT_Z0 - 2, FT_X1 + 2, FLOOR_Y, FT_Z1 + 2, stoneFn, 'stone');
  setBox(g, FT_X0 - 3, FLOOR_Y - 2, FT_Z0 - 3, FT_X1 + 3, FLOOR_Y, FT_Z1 + 3, 0x8d8072, 'stone');

  // East relay horse shed & hitching corral foundation
  setBox(g, ST_X0 - 4, 0, ST_Z0 - 4, ST_X1 + 4, GRADE - 1, ST_Z1 + 4, stoneFn, 'stone');
  setBox(g, ST_X0 - 2, GRADE, ST_Z0 - 2, ST_X1 + 2, FLOOR_Y - 2, ST_Z1 + 2, stoneFn, 'stone');
  setBox(g, ST_X0, FLOOR_Y - 1, ST_Z0, ST_X1, FLOOR_Y, ST_Z1, coarse ? 0x7b6b59 : stoneFn, 'stone');

  // South portal entry terrace & stone stairs (+Z)
  setBox(g, YURT_CX - 22, 0, YURT_CZ + 36, YURT_CX + 22, FLOOR_Y, YURT_CZ + 58, stoneFn, 'stone');
  setBox(g, YURT_CX - 18, FLOOR_Y - 6, YURT_CZ + 58, YURT_CX + 18, FLOOR_Y - 4, YURT_CZ + 62, 0x8d8072, 'stone');
  setBox(g, YURT_CX - 18, FLOOR_Y - 4, YURT_CZ + 54, YURT_CX + 18, FLOOR_Y - 2, YURT_CZ + 58, 0x8d8072, 'stone');
  setBox(g, YURT_CX - 18, FLOOR_Y - 2, YURT_CZ + 50, YURT_CX + 18, FLOOR_Y, YURT_CZ + 54, 0x8d8072, 'stone');

  // Birch plank interior floor & madder-red woven wool carpet inside yurt
  for (let z = YURT_CZ - 38; z <= YURT_CZ + 38; z++) {
    for (let x = YURT_CX - 38; x <= YURT_CX + 38; x++) {
      const d2 = (x - YURT_CX) * (x - YURT_CX) + (z - YURT_CZ) * (z - YURT_CZ);
      if (d2 <= 38 * 38) {
        const isCarpet = d2 <= 28 * 28 && d2 >= 10 * 10;
        const isGoldBorder = !coarse && (Math.abs(Math.sqrt(d2) - 27) < 1.2 || Math.abs(Math.sqrt(d2) - 12) < 1.0);
        const col = isGoldBorder ? 0xc88d36 : isCarpet ? 0x9d3428 : 0xc9b494;
        g.set(x, FLOOR_Y, z, col, isCarpet ? 'fabric' : 'timber');
      }
    }
  }

  // 2. Main Domed Felt Yurt Relay Pavilion (Y: 25..132)
  // Cylindrical wall shell (Y: 25..78) with external khana ribs & madder-red tapestry bands
  for (let y = FLOOR_Y + 1; y <= EAVES_Y; y++) {
    const isBandLow = y >= 32 && y <= 36;
    const isBandMid = y >= 50 && y <= 55;
    const isBandTop = y >= 71 && y <= 76;
    const rOuter = isBandLow || isBandMid || isBandTop ? YURT_R + 2 : YURT_R;
    const rInner = YURT_R - 5;
    for (let z = YURT_CZ - rOuter; z <= YURT_CZ + rOuter; z++) {
      for (let x = YURT_CX - rOuter; x <= YURT_CX + rOuter; x++) {
        const dx = x - YURT_CX;
        const dz = z - YURT_CZ;
        const dist = Math.hypot(dx, dz);
        if (dist <= rOuter && dist >= rInner) {
          let col = feltFn(x, y, z);
          let mat;
          if (dist > YURT_R - 0.5) {
            if (isBandMid) {
              const ang = Math.atan2(dz, dx);
              const pat = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 32);
              col = (pat + y) % 2 === 0 ? 0x9d3428 : 0xc88d36;
            } else if (isBandLow || isBandTop) {
              col = (y >> 1) % 2 === 0 ? 0x9d3428 : 0x7c261d;
            }
          }
          g.set(x, y, z, col, resolveMatLa32(mat, col));
        }
      }
    }
  }

  // 16 External stepped birch/larch khana ribs & relief pilasters around yurt perimeter
  const ribCount = coarse ? 12 : 16;
  for (let i = 0; i < ribCount; i++) {
    const ang = (i / ribCount) * Math.PI * 2;
    const rx = Math.round(YURT_CX + Math.cos(ang) * (YURT_R + 1.5));
    const rz = Math.round(YURT_CZ + Math.sin(ang) * (YURT_R + 1.5));
    if (rz > YURT_CZ + 36 && Math.abs(rx - YURT_CX) < 18) continue;
    if (rx > YURT_CX + 38 && Math.abs(rz - YURT_CZ) < 14) continue;
    setBox(g, rx - 1, FLOOR_Y, rz - 1, rx + 1, EAVES_Y + 1, rz + 1, 0x4b3322, 'wood');
    setBox(g, rx - 2, FLOOR_Y, rz - 2, rx + 2, FLOOR_Y + 6, rz + 2, 0x8d8072, 'stone');
    if (!coarse) {
      setBox(g, rx - 1, EAVES_Y - 3, rz - 1, rx + 1, EAVES_Y, rz + 1, 0xc89a3c, 'metal');
    }
  }

  // Domed Ribbed Felt Yurt Roof (Y: 79..132) with Open Crown Smokehole
  for (let y = EAVES_Y + 1; y <= DOME_TOP_Y; y++) {
    const t = (y - EAVES_Y) / (DOME_TOP_Y - EAVES_Y);
    const rProfile = YURT_R + 3 - Math.pow(t, 1.35) * (YURT_R - 11);
    const rOut = Math.round(rProfile);
    const rIn = Math.max(8, rOut - 4);
    for (let z = YURT_CZ - rOut; z <= YURT_CZ + rOut; z++) {
      for (let x = YURT_CX - rOut; x <= YURT_CX + rOut; x++) {
        const dx = x - YURT_CX;
        const dz = z - YURT_CZ;
        const dist = Math.hypot(dx, dz);
        if (dist <= rOut && dist >= rIn) {
          const ang = Math.atan2(dz, dx);
          const ribPhase = Math.abs(Math.sin(ang * 8));
          const isEaveTrim = y <= EAVES_Y + 4;
          const isCrownBand = y >= DOME_TOP_Y - 6;
          const isRib = !coarse && ribPhase > 0.94 && dist > rOut - 1.6;
          let col = feltFn(x, y, z);
          let mat;
          if (isEaveTrim) {
            col = (y >> 1) % 2 === 0 ? 0x9d3428 : 0xc88d36;
          } else if (isCrownBand) {
            col = 0x4b3322;
            mat = 'wood';
          } else if (isRib) {
            col = 0x6e4a31;
            mat = 'wood';
          }
          g.set(x, y, z, col, resolveMatLa32(mat, col));
        }
      }
    }
  }

  // Crown Toono Smokehole Ring (gilt-bronze & carved larch rim, leaving central flue strictly hollow)
  for (let y = DOME_TOP_Y - 2; y <= DOME_TOP_Y + 4; y++) {
    for (let z = YURT_CZ - 13; z <= YURT_CZ + 13; z++) {
      for (let x = YURT_CX - 13; x <= YURT_CX + 13; x++) {
        const dist = Math.hypot(x - YURT_CX, z - YURT_CZ);
        if (dist <= 13 && dist >= 9) {
          const isGilt = y >= DOME_TOP_Y + 2;
          g.set(x, y, z, isGilt ? 0xc89a3c : 0x4b3322, isGilt ? 'brass' : 'timber');
        }
      }
    }
  }

  // 3. South Arched Portal (+Z) with Wolf-Head Lintel Medallion & Portico Hood
  const portalZ = YURT_CZ + 44;
  clearBox(g, YURT_CX - 14, FLOOR_Y + 1, YURT_CZ + 34, YURT_CX + 14, FLOOR_Y + 39, portalZ + 8);
  const stampPortal = wallFrame(g, 'front', portalZ + 4);
  steppedPier(stampPortal, {
    center: YURT_CX - 16,
    base: FLOOR_Y,
    spring: FLOOR_Y + 38,
    half: 3,
    stone: 0x4b3322,
    trim: 0x8d8072,
  });
  steppedPier(stampPortal, {
    center: YURT_CX + 16,
    base: FLOOR_Y,
    spring: FLOOR_Y + 38,
    half: 3,
    stone: 0x4b3322,
    trim: 0x8d8072,
  });
  archRing(stampPortal, {
    center: YURT_CX,
    spring: FLOOR_Y + 26,
    radius: 13,
    thickness: 4,
    depth: 5,
    stone: 0x6e4a31,
    joint: 0x4b3322,
    key: 0xc89a3c,
  });
  // Projecting madder-red & shingle portico canopy hood
  setBox(g, YURT_CX - 22, FLOOR_Y + 42, portalZ - 2, YURT_CX + 22, FLOOR_Y + 46, portalZ + 12, 0x4b3322, 'wood');
  for (let s = 0; s <= 7; s++) {
    setBox(g, YURT_CX - 24 + s, FLOOR_Y + 46 + s, portalZ - 2, YURT_CX + 24 - s, FLOOR_Y + 47 + s, portalZ + 13 - s, shingleFn, 'wood');
  }
  // Gilt-bronze wolf-head medallion crest above portico lintel
  setBox(g, YURT_CX - 5, FLOOR_Y + 44, portalZ + 11, YURT_CX + 5, FLOOR_Y + 52, portalZ + 14, 0xc89a3c, 'metal');
  setBox(g, YURT_CX - 3, FLOOR_Y + 52, portalZ + 12, YURT_CX - 1, FLOOR_Y + 56, portalZ + 14, 0xc89a3c, 'metal');
  setBox(g, YURT_CX + 1, FLOOR_Y + 52, portalZ + 12, YURT_CX + 3, FLOOR_Y + 56, portalZ + 14, 0xc89a3c, 'metal');
  // Hanging amber relay lanterns on portal cheek piers
  for (const lx of [YURT_CX - 16, YURT_CX + 16]) {
    setBox(g, lx - 1, FLOOR_Y + 34, portalZ + 9, lx + 1, FLOOR_Y + 40, portalZ + 11, 0x444b52, 'metal');
    setBox(g, lx - 1, FLOOR_Y + 35, portalZ + 9, lx + 1, FLOOR_Y + 38, portalZ + 11, 0xe86c2c, undefined);
  }

  // Recessed glazed horn-pane windows on West (-X) yurt wall
  clearBox(g, YURT_CX - YURT_R - 3, FLOOR_Y + 18, YURT_CZ - 8, YURT_CX - YURT_R + 7, FLOOR_Y + 34, YURT_CZ + 8);
  setBox(g, YURT_CX - YURT_R - 3, FLOOR_Y + 16, YURT_CZ - 10, YURT_CX - YURT_R + 2, FLOOR_Y + 18, YURT_CZ + 10, 0xc9b494, 'wood');
  setBox(g, YURT_CX - YURT_R - 4, FLOOR_Y + 34, YURT_CZ - 11, YURT_CX - YURT_R + 2, FLOOR_Y + 37, YURT_CZ + 11, 0x9d3428, 'wood');
  setBox(g, YURT_CX - YURT_R - 2, FLOOR_Y + 18, YURT_CZ - 10, YURT_CX - YURT_R + 1, FLOOR_Y + 34, YURT_CZ - 8, 0x4b3322, 'wood');
  setBox(g, YURT_CX - YURT_R - 2, FLOOR_Y + 18, YURT_CZ + 8, YURT_CX - YURT_R + 1, FLOOR_Y + 34, YURT_CZ + 10, 0x4b3322, 'wood');
  glassPanes.push({
    position: [toWorldX(YURT_CX - YURT_R - 1), toWorldY(FLOOR_Y + 26), toWorldZ(YURT_CZ)],
    rotation: [0, Math.PI / 2, 0],
    size: [1.0, 1.0],
    tint: 0xdcc494,
    opacity: 0.42,
  });

  // East pass-through doorway from yurt into relay horse shed
  clearBox(g, YURT_CX + YURT_R - 8, FLOOR_Y + 1, YURT_CZ - 11, ST_X0 + 6, FLOOR_Y + 36, YURT_CZ + 11);
  setBox(g, ST_X0 - 4, FLOOR_Y + 36, YURT_CZ - 13, ST_X0 + 2, FLOOR_Y + 40, YURT_CZ + 13, 0x4b3322, 'wood');

  // 4. Central Milk-Tea & Roast-Meat Hearth + Continuous Hollow Flue
  setBox(g, HEARTH_CX - 8, FLOOR_Y + 1, HEARTH_CZ - 8, HEARTH_CX + 8, FLOOR_Y + 5, HEARTH_CZ + 8, 0x564c44, 'stone');
  setBox(g, HEARTH_CX - 6, FLOOR_Y + 5, HEARTH_CZ - 6, HEARTH_CX + 6, FLOOR_Y + 8, HEARTH_CZ + 6, 0x8d8072, 'stone');
  clearBox(g, HEARTH_CX - 4, FLOOR_Y + 2, HEARTH_CZ - 4, HEARTH_CX + 4, FLOOR_Y + 12, HEARTH_CZ + 4);
  setBox(g, HEARTH_CX - 3, FLOOR_Y + 2, HEARTH_CZ - 3, HEARTH_CX + 3, FLOOR_Y + 3, HEARTH_CZ + 3, 0xe86c2c, undefined);
  for (const [tx, tz] of [
    [HEARTH_CX - 5, HEARTH_CZ - 5],
    [HEARTH_CX + 5, HEARTH_CZ - 5],
    [HEARTH_CX, HEARTH_CZ + 5],
  ]) {
    setBox(g, tx, FLOOR_Y + 5, tz, tx + 1, FLOOR_Y + 16, tz + 1, 0x444b52, 'metal');
  }
  setBox(g, YURT_CX - 28, FLOOR_Y + 1, YURT_CZ - 12, YURT_CX - 20, FLOOR_Y + 9, YURT_CZ + 14, 0x6e4a31, 'wood');
  setBox(g, YURT_CX - 27, FLOOR_Y + 10, YURT_CZ - 11, YURT_CX - 21, FLOOR_Y + 11, YURT_CZ + 13, 0xc9b494, 'wood');

  // STRICTLY clear the continuous hollow vertical smoke flue straight through the domed crown smokehole!
  clearBox(g, FLUE_X0, FLUE_BOTTOM_Y, FLUE_Z0, FLUE_X1, FLUE_TOP_Y + 6, FLUE_Z1);

  // 5. Northwest Two-Story Timber Falconer Lookout & Gyrfalcon Roost Tower (X: 20..56, Z: 18..54)
  setBox(g, FT_X0, FLOOR_Y + 1, FT_Z0, FT_X1, FT_F2_Y - 1, FT_Z1, stoneFn, 'stone');
  clearBox(g, FT_X0 + 5, FLOOR_Y + 1, FT_Z0 + 5, FT_X1 - 5, FT_F2_Y - 1, FT_Z1 - 5);
  for (const qx of [FT_X0 - 2, FT_X1 - 3]) {
    for (const qz of [FT_Z0 - 2, FT_Z1 - 3]) {
      setBox(g, qx, GRADE, qz, qx + 5, FT_F2_Y, qz + 5, 0x8d8072, 'stone');
      setBox(g, qx + 1, FT_F2_Y, qz + 1, qx + 4, FT_EAVES_Y, qz + 4, 0x4b3322, 'wood');
    }
  }
  // Relief piers & timber courses on tower North (-Z) and West (-X) faces
  const stampTowerNorth = wallFrame(g, 'rear', FT_Z0);
  const stampTowerWest = wallFrame(g, 'left', FT_X0);
  steppedPier(stampTowerNorth, { center: 38, base: FLOOR_Y, spring: FT_F2_Y - 2, half: 2, stone: 0x6f6358, trim: 0x8d8072 });
  steppedPier(stampTowerWest, { center: 36, base: FLOOR_Y, spring: FT_F2_Y - 2, half: 2, stone: 0x6f6358, trim: 0x8d8072 });

  // 2F Cantilevered Falconer Gallery Deck & Balustrade (Y: 66..84)
  setBox(g, FT_X0 - 6, FT_F2_Y - 2, FT_Z0 - 6, FT_X1 + 6, FT_F2_Y, FT_Z1 + 6, 0x6e4a31, 'wood');
  for (let bx = FT_X0 - 2; bx <= FT_X1 + 2; bx += 9) {
    setBox(g, bx, FT_F2_Y - 7, FT_Z0 - 5, bx + 2, FT_F2_Y - 2, FT_Z0, 0x4b3322, 'wood');
    setBox(g, bx, FT_F2_Y - 7, FT_Z1, bx + 2, FT_F2_Y - 2, FT_Z1 + 5, 0x4b3322, 'wood');
  }
  for (let bz = FT_Z0 - 2; bz <= FT_Z1 + 2; bz += 9) {
    setBox(g, FT_X0 - 5, FT_F2_Y - 7, bz, FT_X0, FT_F2_Y - 2, bz + 2, 0x4b3322, 'wood');
  }
  setBox(g, FT_X0 - 6, FT_F2_Y + 12, FT_Z0 - 6, FT_X1 + 6, FT_F2_Y + 14, FT_Z0 - 4, 0xc9b494, 'wood');
  setBox(g, FT_X0 - 6, FT_F2_Y + 12, FT_Z1 + 4, FT_X1 + 6, FT_F2_Y + 14, FT_Z1 + 6, 0xc9b494, 'wood');
  setBox(g, FT_X0 - 6, FT_F2_Y + 12, FT_Z0 - 6, FT_X0 - 4, FT_F2_Y + 14, FT_Z1 + 6, 0xc9b494, 'wood');
  setBox(g, FT_X1 + 4, FT_F2_Y + 12, FT_Z0 - 6, FT_X1 + 6, FT_F2_Y + 14, FT_Z1 + 6, 0xc9b494, 'wood');
  for (let u = FT_X0 - 6; u <= FT_X1 + 6; u += 6) {
    setBox(g, u, FT_F2_Y + 1, FT_Z0 - 6, u + 1, FT_F2_Y + 12, FT_Z0 - 5, 0x4b3322, 'wood');
    setBox(g, u, FT_F2_Y + 1, FT_Z1 + 5, u + 1, FT_F2_Y + 12, FT_Z1 + 6, 0x4b3322, 'wood');
  }
  for (let v = FT_Z0 - 6; v <= FT_Z1 + 6; v += 6) {
    setBox(g, FT_X0 - 6, FT_F2_Y + 1, v, FT_X0 - 5, FT_F2_Y + 12, v + 1, 0x4b3322, 'wood');
    setBox(g, FT_X1 + 5, FT_F2_Y + 1, v, FT_X1 + 6, FT_F2_Y + 12, v + 1, 0x4b3322, 'wood');
  }

  // 2F Falconer Loft Timber Walls (Y: 67..128) with open roost arches & madder felt trim
  setBox(g, FT_X0 + 2, FT_F2_Y + 1, FT_Z0 + 2, FT_X1 - 2, FT_EAVES_Y, FT_Z1 - 2, 0x6e4a31, 'wood');
  clearBox(g, FT_X0 + 6, FT_F2_Y + 1, FT_Z0 + 6, FT_X1 - 6, FT_EAVES_Y - 2, FT_Z1 - 6);
  clearBox(g, FT_X0 + 12, FT_F2_Y + 16, FT_Z0, FT_X1 - 12, FT_EAVES_Y - 12, FT_Z1);
  clearBox(g, FT_X0, FT_F2_Y + 16, FT_Z0 + 12, FT_X1, FT_EAVES_Y - 12, FT_Z1 - 12);
  setBox(g, FT_X0, FT_EAVES_Y - 6, FT_Z0, FT_X1, FT_EAVES_Y - 2, FT_Z1, 0x9d3428, undefined);
  clearBox(g, FT_X0 + 5, FT_EAVES_Y - 6, FT_Z0 + 5, FT_X1 - 5, FT_EAVES_Y - 2, FT_Z1 - 5);

  glassPanes.push({
    position: [toWorldX(38), toWorldY(FT_F2_Y + 32), toWorldZ(FT_Z0 + 3)],
    rotation: [0, 0, 0],
    size: [0.85, 0.9],
    tint: 0xdcc494,
    opacity: 0.38,
  });

  // Walkable exterior timber ladder-stair climbing up the tower's south-west side to 2F
  for (let s = 0; s < 14; s++) {
    const sy = FLOOR_Y + 2 + s * 3;
    const sx = FT_X0 - 11;
    const sz = FT_Z1 + 2 - s * 2;
    setBox(g, sx, sy, sz - 2, FT_X0 - 4, sy + 1, sz, 0xc9b494, 'wood');
  }
  setBox(g, FT_X0 - 12, FLOOR_Y, FT_Z1 + 2, FT_X0 - 11, FT_F2_Y + 10, FT_Z1 + 3, 0x4b3322, 'wood');

  // Steeply pitched 4-sided shingled Falconer Tower Spire (Y: 128..172) & Gilt-Bronze Falcon Finial
  for (let step = 0; step <= 21; step++) {
    const ry = FT_EAVES_Y + step * 2;
    const inset = step;
    const rx0 = FT_X0 - 6 + inset;
    const rx1 = FT_X1 + 6 - inset;
    const rz0 = FT_Z0 - 6 + inset;
    const rz1 = FT_Z1 + 6 - inset;
    if (rx0 > rx1 || rz0 > rz1) break;
    setBox(g, rx0, ry, rz0, rx1, ry + 1, rz1, shingleFn, 'wood');
    if (rx1 - rx0 > 6 && rz1 - rz0 > 6 && step < 18) {
      clearBox(g, rx0 + 3, ry, rz0 + 3, rx1 - 3, ry + 1, rz1 - 3);
    }
  }
  setBox(g, 37, 170, 35, 39, 184, 37, 0xc89a3c, 'metal');
  setBox(g, 34, 178, 35, 42, 181, 37, 0xc89a3c, 'metal');
  setBox(g, 36, 183, 34, 40, 186, 38, 0xc89a3c, 'metal');

  // High Carved Timber Falcon Perches (高耸木雕栖鹰架) cantilevered West (-X) & North (-Z)
  setBox(g, 6, 114, 34, FT_X0 + 2, 118, 38, 0xc9b494, 'wood');
  setBox(g, 10, 106, 35, FT_X0, 114, 37, 0x4b3322, 'wood');
  setBox(g, 5, 113, 24, 9, 119, 48, 0x4b3322, 'wood');
  setBox(g, 4, 112, 22, 10, 120, 25, 0xc89a3c, 'metal');
  setBox(g, 4, 112, 47, 10, 120, 50, 0xc89a3c, 'metal');
  setBox(g, 36, 114, 6, 40, 118, FT_Z0 + 2, 0xc9b494, 'wood');
  setBox(g, 26, 113, 5, 50, 119, 9, 0x4b3322, 'wood');
  setBox(g, 24, 112, 4, 27, 120, 10, 0xc89a3c, 'metal');
  setBox(g, 49, 112, 4, 52, 120, 10, 0xc89a3c, 'metal');

  // 6. East Three-Bay Timber Relay Horse Shed & Split-Rail Hitching Corral (X: 118..184, Z: 32..132)
  setBox(g, ST_X0, FLOOR_Y + 1, ST_Z0, ST_X1, 74, ST_Z0 + 5, stoneFn, 'stone');
  const stampRearShed = wallFrame(g, 'rear', ST_Z0);
  for (const bx of [ST_X0 + 14, ST_X0 + 38, ST_X1 - 6]) {
    steppedPier(stampRearShed, { center: bx, base: GRADE, spring: 72, half: 2, stone: 0x6f6358, trim: 0x8d8072 });
  }
  clearBox(g, ST_X0 + 22, 48, ST_Z0 - 1, ST_X0 + 32, 62, ST_Z0 + 6);
  setBox(g, ST_X0 + 21, 47, ST_Z0 - 2, ST_X0 + 33, 49, ST_Z0 + 1, 0xc9b494, 'wood');
  setBox(g, ST_X0 + 21, 62, ST_Z0 - 2, ST_X0 + 33, 65, ST_Z0 + 1, 0x9d3428, 'wood');

  // Heavy larch shed columns & stone plinth bases along 3 horse bays
  const shedZPosts = [ST_Z0 + 2, 64, 98, ST_Z1 - 3];
  for (const px of [ST_X0 + 2, ST_X0 + 32, ST_X1 - 4]) {
    for (const pz of shedZPosts) {
      const colTop = px >= ST_X1 - 4 ? 72 : px >= ST_X0 + 32 ? 82 : 90;
      setBox(g, px - 1, FLOOR_Y, pz - 1, px + 4, FLOOR_Y + 6, pz + 4, 0x8d8072, 'stone');
      setBox(g, px, FLOOR_Y + 6, pz, px + 3, colTop, pz + 3, 0x4b3322, 'wood');
    }
  }
  setBox(g, ST_X0, 88, ST_Z0, ST_X0 + 5, 92, ST_Z1, 0x4b3322, 'wood');
  setBox(g, ST_X0 + 31, 80, ST_Z0, ST_X0 + 36, 84, ST_Z1, 0x4b3322, 'wood');
  setBox(g, ST_X1 - 5, 70, ST_Z0, ST_X1, 74, ST_Z1, 0x4b3322, 'wood');

  // Sloped larch-shingle lean-to shed roof with projecting rafter tails
  for (let x = ST_X0 - 4; x <= ST_X1 + 6; x++) {
    const t = (x - ST_X0) / (ST_X1 - ST_X0);
    const ry = Math.round(93 - t * 22);
    setBox(g, x, ry, ST_Z0 - 4, x, ry + 2, ST_Z1 + 4, shingleFn, 'wood');
    if (x === ST_X1 + 5) {
      setBox(g, x, ry - 2, ST_Z0 - 4, x + 1, ry, ST_Z1 + 4, 0x9d3428, undefined);
    }
  }
  for (let rz = ST_Z0; rz <= ST_Z1; rz += 8) {
    setBox(g, ST_X1 + 2, 68, rz, ST_X1 + 8, 70, rz + 2, 0x4b3322, 'wood');
  }

  // Timber stall dividers, hay racks & split-rail corral fence (木栅)
  for (const divZ of [64, 98]) {
    setBox(g, ST_X0 + 4, FLOOR_Y + 1, divZ, ST_X0 + 46, FLOOR_Y + 20, divZ + 2, 0x6e4a31, 'wood');
    setBox(g, ST_X0 + 6, FLOOR_Y + 10, divZ - 6, ST_X0 + 22, FLOOR_Y + 16, divZ - 1, 0x4b3322, 'wood');
    setBox(g, ST_X0 + 8, FLOOR_Y + 15, divZ - 5, ST_X0 + 20, FLOOR_Y + 19, divZ - 2, 0xd2a44c, undefined);
  }
  for (let z = ST_Z0 + 6; z <= ST_Z1 - 6; z += 14) {
    setBox(g, ST_X1 - 3, FLOOR_Y + 1, z, ST_X1 - 1, FLOOR_Y + 22, z + 2, 0x4b3322, 'wood');
  }
  setBox(g, ST_X1 - 3, FLOOR_Y + 9, ST_Z0 + 4, ST_X1 - 2, FLOOR_Y + 11, ST_Z1 - 4, 0xc9b494, 'wood');
  setBox(g, ST_X1 - 3, FLOOR_Y + 17, ST_Z0 + 4, ST_X1 - 2, FLOOR_Y + 19, ST_Z1 - 4, 0xc9b494, 'wood');
  setBox(g, ST_X0 + 22, FLOOR_Y + 11, ST_Z1 - 3, ST_X1 - 4, FLOOR_Y + 13, ST_Z1 - 1, 0xc9b494, 'wood');
  setBox(g, ST_X0 + 22, FLOOR_Y + 18, ST_Z1 - 3, ST_X1 - 4, FLOOR_Y + 20, ST_Z1 - 1, 0xc9b494, 'wood');

  // 7. Dry-Carved Granite & Iron-Hooped Horse Watering Trough (STRICTLY ZERO BAKED WATER VOXELS)
  setBox(g, TROUGH_X0, TROUGH_FLOOR_Y - 1, TROUGH_Z0, TROUGH_X1, TROUGH_RIM_Y, TROUGH_Z1, 0x6f6358, 'stone');
  setBox(g, TROUGH_X0 - 1, TROUGH_RIM_Y - 2, TROUGH_Z0 - 1, TROUGH_X1 + 1, TROUGH_RIM_Y, TROUGH_Z1 + 1, 0x4b3322, 'wood');
  setBox(g, TROUGH_X0 - 1, TROUGH_FLOOR_Y + 2, TROUGH_Z0 - 1, TROUGH_X1 + 1, TROUGH_FLOOR_Y + 3, TROUGH_Z1 + 1, 0x444b52, 'metal');
  clearBox(g, TROUGH_X0 + 2, TROUGH_FLOOR_Y + 1, TROUGH_Z0 + 2, TROUGH_X1 - 2, TROUGH_RIM_Y + 4, TROUGH_Z1 - 2);
  setBox(g, TROUGH_X0 - 3, FLOOR_Y + 1, 114, TROUGH_X0 - 1, TROUGH_RIM_Y + 5, 116, 0x4b3322, 'wood');
  setBox(g, TROUGH_X0 - 2, TROUGH_RIM_Y + 2, 114, TROUGH_X0 + 3, TROUGH_RIM_Y + 4, 116, 0xc89a3c, 'metal');

  // 8. Twin Gilt-Bronze Wolf-Head Wind-Banner Standards (South Courtyard)
  for (const [bx, bz] of [
    [34, 144],
    [126, 144],
  ]) {
    setBox(g, bx - 3, GRADE, bz - 3, bx + 3, FLOOR_Y + 6, bz + 3, 0x6f6358, 'stone');
    setBox(g, bx - 1, FLOOR_Y + 6, bz - 1, bx + 1, 118, bz + 1, 0x4b3322, 'wood');
    setBox(g, bx - 8, 108, bz - 1, bx + 8, 110, bz + 1, 0xc9b494, 'wood');
    setBox(g, bx - 2, 118, bz - 2, bx + 2, 126, bz + 2, 0xc89a3c, 'metal');
  }

  // 9. Cloth Wind-Banners & Falcon-Loft Pennants (pin strictly 'top' or 'left')
  clothParts.push(
    {
      position: [toWorldX(34), toWorldY(92), toWorldZ(145)],
      rotation: [0, 0, 0],
      size: [0.75, 2.2],
      tint: 0x9d3428,
      pin: 'top',
      amplitude: 0.11,
      phase: 0.0,
    },
    {
      position: [toWorldX(126), toWorldY(92), toWorldZ(145)],
      rotation: [0, 0, 0],
      size: [0.75, 2.2],
      tint: 0xc88d36,
      pin: 'top',
      amplitude: 0.11,
      phase: 1.5,
    },
    {
      position: [toWorldX(12), toWorldY(108), toWorldZ(36)],
      rotation: [0, -Math.PI / 2, 0],
      size: [0.65, 1.5],
      tint: 0x9d3428,
      pin: 'left',
      amplitude: 0.1,
      phase: 2.8,
    },
    {
      position: [toWorldX(38), toWorldY(108), toWorldZ(12)],
      rotation: [0, 0, 0],
      size: [0.65, 1.5],
      tint: 0xc88d36,
      pin: 'left',
      amplitude: 0.1,
      phase: 4.1,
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
  const { g, glassPanes, clothParts } = buildStationVoxels(lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const kineticMetadata = Object.freeze({
    wolfHeadWindBanners: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(34), toWorldY(110), toWorldZ(144)]),
      amplitudeRad: 0.14,
      periodSeconds: 3.2,
    }),
    falconPerchBronzeBells: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([1, 0, 0]),
      pivot: Object.freeze([toWorldX(7), toWorldY(112), toWorldZ(36)]),
      amplitudeRad: 0.12,
      periodSeconds: 2.6,
    }),
    portalRelayLanterns: Object.freeze({
      mode: 'oscillate',
      axis: Object.freeze([0, 0, 1]),
      pivot: Object.freeze([toWorldX(YURT_CX - 16), toWorldY(FLOOR_Y + 40), toWorldZ(YURT_CZ + 54)]),
      amplitudeRad: 0.08,
      periodSeconds: 4.0,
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
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.fluidContainers = fluidContainers;
  handle.roomKit = roomKit;

  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_relay_dispatch_hearth',
    role: 'present_paiza_for_mount',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0.5, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0.5, z: 0.125 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.75, y: 0.5, z: 2.0 }) }),
  }),
  Object.freeze({
    id: 'sock_relay_horse_watering_trough',
    role: 'water_horses',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 3.1875, y: 0.5, z: 2.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.1875, y: 0.5, z: 1.25 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 3.1875, y: 0.5, z: 2.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.5, 8.625]),
  heightM: 8.625,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'relay_hearth_station',
      kind: 'station',
      domain: 'heating',
      socket: 'sock_relay_dispatch_hearth',
      at: Object.freeze([-1.75, 0.5, 0.125]),
    }),
    Object.freeze({
      id: 'relay_corral_water',
      kind: 'water',
      socket: 'sock_relay_horse_watering_trough',
      at: Object.freeze([3.1875, 0.5, 1.25]),
    }),
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: WATER_BASIN_SPEC.id,
    kind: WATER_BASIN_SPEC.kind,
    closedShell: true,
    initialMass: 0,
    floorY: WATER_BASIN_SPEC.floorY,
    rimY: WATER_BASIN_SPEC.rimY,
    maxLevelY: WATER_BASIN_SPEC.waterLevelY,
    bounds: WATER_BASIN_SPEC.bounds,
    inlet: WATER_BASIN_SPEC.inlet,
    outlet: WATER_BASIN_SPEC.outlet,
  }),
]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,8.625,8.625],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[-1.75,0.5,2.375],"yaw":0,"sizeM":[1.75,2.375,0.5],"options":["yurt_flap"]},{"id":"corral_gate","kind":"door","at":[0.5,0.5,0],"yaw":1.5707963267948966,"sizeM":[1.5,2.25,1],"options":["corral_arch"]},{"id":"loft_stair","kind":"stair","at":[-3.5,0.5,-2.25],"yaw":0,"sizeM":[2,3,2.5],"options":["falconer_ladder"]},{"id":"finish_trim","kind":"wall","at":[-1.75,0.5,0.125],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"loft_stair_alt","kind":"stair","at":[3.5,0.5,-2.25],"yaw":0,"sizeM":[2,3,2.5],"options":["falconer_ladder_alt"]},{"id":"entry_door_alt","kind":"door","at":[1.75,0.5,2.375],"yaw":0,"sizeM":[1.75,2.375,0.5],"options":["yurt_flap_alt"]},{"id":"corral_gate_alt","kind":"door","at":[-0.5,0.5,0],"yaw":-1.5708,"sizeM":[1.5,2.25,1],"options":["corral_arch_alt"]},{"id":"finish_trim_alt","kind":"wall","at":[1.75,0.5,0.125],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"main_relay_yurt_pavilion","floorId":0,"kind":"yurt","x":-1.75,"z":0.125,"hx":2.25,"hz":2.25,"floorY":0.5,"ceiling":3.375},{"roomId":"east_relay_horse_corral","floorId":0,"kind":"corral","x":3.1875,"z":-0.125,"hx":1.9375,"hz":2.875,"floorY":0.5,"ceiling":3},{"roomId":"northwest_falconer_loft","floorId":1,"kind":"loft","x":-3.875,"z":-3,"hx":0.875,"hz":0.875,"floorY":3.125,"ceiling":2.625}],"connectors":[{"id":"yurt_to_corral","kind":"door","from":"main_relay_yurt_pavilion","to":"east_relay_horse_corral","points":[[0.25,0.5,0],[1.5,0.5,0]]},{"id":"loft_stair","kind":"stair","from":"main_relay_yurt_pavilion","to":"northwest_falconer_loft"}],"targets":[{"id":"yurt_target","kind":"room","at":[-1.75,0.5,0.125]},{"id":"corral_target","kind":"room","at":[3.1875,0.5,-0.125]},{"id":"loft_target","kind":"room","at":[-3.875,3.125,-3]}],"parts":[{"id":"entry_door","roomId":"main_relay_yurt_pavilion"},{"id":"corral_gate","roomId":"main_relay_yurt_pavilion"},{"id":"finish_trim","roomId":"main_relay_yurt_pavilion"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"main_relay_yurt_pavilion","floorId":0,"kind":"yurt","x":1.75,"z":0.125,"hx":2.25,"hz":2.25,"floorY":0.5,"ceiling":3.375},{"roomId":"east_relay_horse_corral","floorId":0,"kind":"corral","x":-3.1875,"z":-0.125,"hx":1.9375,"hz":2.875,"floorY":0.5,"ceiling":3},{"roomId":"northwest_falconer_loft","floorId":1,"kind":"loft","x":3.875,"z":-3,"hx":0.875,"hz":0.875,"floorY":3.125,"ceiling":2.625}],"connectors":[{"id":"yurt_to_corral_alt","kind":"door","from":"main_relay_yurt_pavilion","to":"east_relay_horse_corral","points":[[-0.25,0.5,0],[-1.5,0.5,0]]},{"id":"loft_stair_alt","kind":"stair","from":"main_relay_yurt_pavilion","to":"northwest_falconer_loft"}],"targets":[{"id":"yurt_target","kind":"room","at":[1.75,0.5,0.125]},{"id":"corral_target","kind":"room","at":[-3.1875,0.5,-0.125]},{"id":"loft_target","kind":"room","at":[3.875,3.125,-3]}],"parts":[{"id":"entry_door_alt","roomId":"main_relay_yurt_pavilion"},{"id":"corral_gate_alt","roomId":"main_relay_yurt_pavilion"},{"id":"finish_trim_alt","roomId":"main_relay_yurt_pavilion"}]},{"id":"yurt_flap","kind":"door","frame":"felt_portal","sizeM":[1.75,2.375,0.5]},{"id":"corral_arch","kind":"door","frame":"larch_gate","sizeM":[1.5,2.25,1]},{"id":"falconer_ladder","kind":"stair","widthM":0.8,"points":[[0,0,0.75],[0,2.625,-0.75]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"falconer_ladder_alt","kind":"stair","widthM":0.8,"points":[[0,0,0.75],[0,2.625,-0.75]]},{"id":"yurt_flap_alt","kind":"door","frame":"felt_portal","sizeM":[1.75,2.375,0.5]},{"id":"corral_arch_alt","kind":"door","frame":"larch_gate","sizeM":[1.5,2.25,1]}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
function __arch46OrigBuild(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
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
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
