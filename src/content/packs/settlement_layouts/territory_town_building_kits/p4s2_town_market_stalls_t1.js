/**
 * @file src/content/packs/settlement_layouts/territory_town_building_kits/p4s2_town_market_stalls_t1.js
 * Phase 4 Wave P4B12 Building Asset Upgrade (Unified Variant B VS = 0.0625m):
 * `c7_town_market_stalls_t1` - 露天集市棚 (Open-Air Striped Market Stalls).
 *
 * Civic Commerce Architecture & Upgrades:
 *  - Grounded cobblestone market plaza terrace (`10.8m x 9.1m x 5.3m`, VS = 0.0625m,
 *    front +Z) with dressed-stone perimeter kerbs, three-sided entry steps, and
 *    cross-axis flagstone pedestrian walkways.
 *  - South (+Z) timber market entry archway with 6.25cm ArchitecturalRelief (`steppedPier`
 *    stone plinths & `archRing` market arch header), carved oak lintel, twin warm hanging
 *    lanterns (`emissive_glow`), and crimson/ochre market guild pennants (`clothParts`).
 *  - Three distinct timber-framed open-air stalls supporting three town merchants:
 *    a taller north produce & grain main stall with solid striped pitched roof, glazed
 *    transom clerestory (`glassPanes`), produce crates, burlap sacks, oak barrels, and
 *    iron-bound merchant strongbox; a southwest textile & spice stall; and a southeast
 *    provisions & pottery stall with a carved bluestone fresh-goods rinse basin paired with
 *    strict v2 `waterLayout` (1 pool + 1 bronze standpipe `pour` flow, zero static water voxels).
 *  - Central stone-plinth market standard post with tariff notice board, warm night
 *    lanterns, and 3 separable kinetic sub-meshes: swinging brass `market_weigh_scale_beam`,
 *    hinged `market_strongbox_lid`, and wind-reactive `market_arch_weathervane`.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';
import {
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  archRing,
  wallFrame,
  steppedPier,
} from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c7_town_market_stalls_t1';

const VS = 0.0625; // 16 voxels/m (Unified Variant B)
const S = 1.6;
const sc = (v) => Math.round(v * S);

const W = 180;
const H = 110;
const D = 154;

const MID_X = sc(56); // 90
const GRADE = sc(3); // 5 (0.3125m cobblestone plaza top, solid to y=0)

// North Main Produce & Grain Stall
const N_X0 = sc(20); // 32
const N_X1 = sc(92); // 147
const N_Z0 = sc(10); // 16
const N_Z1 = sc(34); // 54
const N_EAVE = sc(34); // 54

// Southwest Textile & Spice Stall
const SW_X0 = sc(10); // 16
const SW_X1 = sc(34); // 54
const SW_Z0 = sc(44); // 70
const SW_Z1 = sc(74); // 118

// Southeast Provisions, Pottery & Rinse-Basin Stall
const SE_X0 = sc(78); // 125
const SE_X1 = sc(102); // 163
const SE_Z0 = sc(44); // 70
const SE_Z1 = sc(74); // 118

// Carved bluestone fresh-goods rinse basin inside SE stall apron (strict v2 waterLayout, dry cavity)
const POOL_X0 = sc(81); // 130
const POOL_X1 = sc(93); // 149
const POOL_Z0 = sc(47); // 75
const POOL_Z1 = sc(55); // 88
const POOL_FLOOR_Y = sc(5); // 8
const POOL_LEVEL_Y = sc(9); // 14
const POOL_RIM_Y = sc(11); // 18

// South (+Z) entry archway
const ARCH_Z = sc(84); // 134

// Central market standard post
const POST_X = MID_X;
const POST_Z = sc(56); // 90

const SCALE_NODE = 'market_weigh_scale_beam';
const LID_NODE = 'market_strongbox_lid';
const VANE_NODE = 'market_arch_weathervane';

export const spec = Object.freeze({
  id: entryId,
  name: '露天集市棚',
  nameEn: 'Open-Air Striped Market Stalls',
  category: 'building',
  subCategory: 'territory_market_t1',
  polityId: 'kingdom_morningstar',
  buildingRole: 'territory_market_t1',
  upgradeLineId: 'market_district',
  tier: 1,
  footprintM: Object.freeze([11.2, 9.6]),
  heightM: 6.4,
  voxelSizeMeters: VS,
  stories: 1,
  frontDir: '+Z',
  doorClearWidthM: 2.8,
  doorClearHeightM: 3.1,
  groundOffsetY: 0,
  style: 'morningstar_open_air_striped_market_plaza',
});

export const facadePlan = Object.freeze({
  front: Object.freeze({
    facing: '+Z',
    composition: 'stepped_cobblestone_plaza_entry_with_timber_market_archway_and_flanking_stalls',
    openings: Object.freeze(['south_market_entry_arch', 'central_plaza_walkway']),
    ornament: Object.freeze(['stepped_stone_gate_plinths', 'twin_arch_hanging_lanterns', 'striped_guild_pennants', 'carved_market_lintel']),
  }),
  rear: Object.freeze({
    facing: '-Z',
    composition: 'north_main_produce_stall_timber_backwall_with_glazed_clerestory_and_heraldic_banners',
    openings: Object.freeze(['north_stall_clerestory_windows_2']),
    ornament: Object.freeze(['stone_wainscot_plinth', 'striped_pitched_canopy', 'rear_market_banners', 'ridge_weathervane']),
  }),
  left: Object.freeze({
    facing: '-X',
    composition: 'southwest_textile_and_spice_stall_flank_with_west_stepped_walkway_entry',
    openings: Object.freeze(['west_plaza_walkway', 'spice_display_vitrine']),
    ornament: Object.freeze(['cobalt_cream_striped_awning', 'stacked_cloth_bolts', 'timber_knee_braces']),
  }),
  right: Object.freeze({
    facing: '+X',
    composition: 'southeast_provisions_pottery_and_rinse_basin_stall_with_east_stepped_entry',
    openings: Object.freeze(['east_plaza_walkway', 'provisions_display_vitrine']),
    ornament: Object.freeze(['ochre_crimson_striped_awning', 'bluestone_rinse_basin_standpipe', 'glazed_amphorae_and_barrels']),
  }),
});

export const interiorMeta = Object.freeze({
  hasInterior: true,
  passable: true,
  stories: 1,
  clearHeadroomM: Object.freeze([3.1]),
  zones: Object.freeze([
    Object.freeze({ id: 'central_market_cross_plaza', floor: 0, purpose: 'pedestrian_circulation_and_weigh_scale_standard' }),
    Object.freeze({ id: 'north_produce_grain_stall', floor: 0, purpose: 'primary_produce_grain_trade_and_merchant_strongbox' }),
    Object.freeze({ id: 'southwest_textile_spice_stall', floor: 0, purpose: 'cloth_bolts_and_spice_jar_trade' }),
    Object.freeze({ id: 'southeast_provisions_pottery_stall', floor: 0, purpose: 'pottery_provisions_and_fresh_goods_rinse_basin' }),
  ]),
});

function makeSocket(id, kind, label, pos, approachOffset, facing, part) {
  const [x, y, z] = pos;
  const [ax, ay, az] = approachOffset;
  const ap = Object.freeze({ x: +(x + ax).toFixed(3), y: +(y + ay).toFixed(3), z: +(z + az).toFixed(3) });
  const cp = Object.freeze({ x, y, z });
  return Object.freeze({
    id,
    kind,
    label,
    facing,
    ...(part ? { part } : {}),
    position: Object.freeze([x, y, z]),
    approachLocal: Object.freeze({ position: ap }),
    contactLocal: Object.freeze({ position: cp }),
    exitLocal: Object.freeze({ position: ap }),
  });
}

export const furnishingMeta = Object.freeze({
  style: 'morningstar_territory_market_t1',
  storageProfile: Object.freeze({
    id: 'merchant_ledger_strongbox',
    kind: 'iron_bound_market_strongbox',
    slots: 24,
    tags: Object.freeze(['market_produce', 'grain_sacks', 'spice_jars', 'cloth_bolts', 'trade_ledgers']),
  }),
  interactionSockets: Object.freeze([
    makeSocket('north_produce_counter', 'counter', '北棚果蔬谷物柜台', [0.0, 1.0, -1.6], [0, 0, 0.9], '+Z'),
    makeSocket('sw_textile_counter', 'counter', '西南布匹香料摊台', [-2.2, 1.0, 1.1], [0.9, 0, 0], '+X'),
    makeSocket('se_pottery_counter', 'counter', '东南陶器杂货摊台', [2.2, 1.0, 1.5], [-0.9, 0, 0], '-X'),
    makeSocket('merchant_ledger_strongbox', 'storage', '集市账本铁皮货箱', [2.6, 0.9, -2.6], [0, 0, 0.8], '+Z'),
    makeSocket('strongbox_lid_latch', 'control', '启闭货箱铁锁盖', [2.6, 1.1, -2.5], [0, 0, 0.8], '+Z', LID_NODE),
    makeSocket('market_rinse_basin', 'water', '鲜货青石冲洗水槽', [3.0, 0.9, 0.3], [-0.9, 0, 0], '-X'),
    makeSocket('market_tariff_board', 'text', '集市行情告示牌', [0.0, 1.6, 1.0], [0, 0, 0.9], '+Z'),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: SCALE_NODE,
    node: SCALE_NODE,
    label: '中庭铜制市秤横梁',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0.0, 2.7, 0.8]),
    amplitude: 0.14,
    speed: 1.35,
    phase: 0.2,
  }),
  Object.freeze({
    id: LID_NODE,
    node: LID_NODE,
    label: '铁箍货箱翻盖',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([2.6, 1.0, -3.1]),
    minAngle: 0,
    maxAngle: 1.45,
    speed: 2.0,
    phase: 0.0,
  }),
  Object.freeze({
    id: VANE_NODE,
    node: VANE_NODE,
    label: '集市主棚铜风向标',
    mode: 'wind',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0.0, 5.2, -2.6]),
    amplitude: 0.38,
    speed: 0.95,
    phase: 0.9,
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'north_produce_counter', kind: 'counter', socket: 'north_produce_counter', at: Object.freeze([0.0, 1.0, -1.6]) }),
    Object.freeze({ id: 'sw_textile_counter', kind: 'counter', socket: 'sw_textile_counter', at: Object.freeze([-2.2, 1.0, 1.1]) }),
    Object.freeze({ id: 'se_pottery_counter', kind: 'counter', socket: 'se_pottery_counter', at: Object.freeze([2.2, 1.0, 1.5]) }),
    Object.freeze({
      id: 'merchant_ledger_strongbox',
      kind: 'storage',
      socket: 'merchant_ledger_strongbox',
      at: Object.freeze([2.6, 0.9, -2.6]),
      slots: 24,
      accepts: Object.freeze(['market_produce', 'grain_sacks', 'spice_jars', 'cloth_bolts', 'trade_ledgers']),
    }),
    Object.freeze({ id: 'strongbox_lid_latch', kind: 'control', socket: 'strongbox_lid_latch', node: LID_NODE, at: Object.freeze([2.6, 1.1, -2.5]) }),
    Object.freeze({ id: 'market_rinse_basin', kind: 'water', socket: 'market_rinse_basin', at: Object.freeze([3.0, 0.9, 0.3]) }),
    Object.freeze({ id: 'market_tariff_board', kind: 'text', socket: 'market_tariff_board', at: Object.freeze([0.0, 1.6, 1.0]) }),
  ]),
});

function measureOccupied(g) {
  const gx = g.dimX ?? g.w ?? g.width;
  const gy = g.dimY ?? g.h ?? g.height;
  const gz = g.dimZ ?? g.d ?? g.depth;
  let minX = gx;
  let maxX = -1;
  let minY = gy;
  let maxY = -1;
  let minZ = gz;
  let maxZ = -1;
  for (let z = 0; z < gz; z += 1) {
    for (let y = 0; y < gy; y += 1) {
      for (let x = 0; x < gx; x += 1) {
        if (g.get(x, y, z) !== 0) {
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
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    minY,
  };
}

function buildKineticSubNode(name, subGrid, pivot, lodLevel) {
  const handle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    lodLevel,
    roughness: 0.68,
    metalness: 0.34,
    groundOffsetY: 0,
  });
  const buffers = [];
  for (const buf of (handle.object3D?.buffers ?? handle.buffers ?? [])) {
    if (buf.positions && buf.positions.length > 0) {
      let minY = Infinity;
      for (let i = 1; i < buf.positions.length; i += 3) {
        if (buf.positions[i] < minY) minY = buf.positions[i];
      }
      if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
        const shifted = new Float32Array(buf.positions.length);
        for (let i = 0; i < buf.positions.length; i += 3) {
          shifted[i] = buf.positions[i];
          shifted[i + 1] = buf.positions[i + 1] - minY;
          shifted[i + 2] = buf.positions[i + 2];
        }
        buf.positions = shifted;
      }
    }
    buf.name = buf.materialKey || name;
    buffers.push(buf);
  }
  return {
    name,
    isBone: true,
    position: [...pivot],
    pivot: [...pivot],
    rotation: [0, 0, 0],
    buffers,
    children: [],
  };
}

function addOakBarrel(g, cx, y0, cz, oakMid, oakLight, ironDark) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 11, cz + 3, oakMid);
  g.box(cx - 4, y0 + 2, cz - 3, cx + 4, y0 + 9, cz + 3, oakLight);
  g.box(cx - 3, y0 + 2, cz - 4, cx + 3, y0 + 9, cz + 4, oakLight);
  g.box(cx - 4, y0 + 3, cz - 4, cx + 4, y0 + 4, cz + 4, ironDark);
  g.box(cx - 4, y0 + 8, cz - 4, cx + 4, y0 + 9, cz + 4, ironDark);
}

function addGrainSack(g, cx, y0, cz, burlap, ropeCol) {
  g.box(cx - 3, y0, cz - 3, cx + 3, y0 + 8, cz + 3, burlap);
  g.box(cx - 2, y0 + 9, cz - 2, cx + 2, y0 + 10, cz + 2, ropeCol);
}

function addProduceCrate(g, x0, y0, z0, x1, z1, fillCol, crateWood, oakDark) {
  g.box(x0, y0, z0, x1, y0 + 6, z1, crateWood);
  g.clearBox(x0 + 2, y0 + 2, z0 + 2, x1 - 2, y0 + 6, z1 - 2);
  g.box(x0, y0, z0, x1, y0 + 1, z1, oakDark);
  g.box(x0 + 2, y0 + 3, z0 + 2, x1 - 2, y0 + 8, z1 - 2, fillCol);
}

function addPotteryJar(g, cx, y0, cz, clayCol, glazeCol) {
  g.box(cx - 2, y0, cz - 2, cx + 2, y0 + 2, cz + 2, clayCol);
  g.box(cx - 3, y0 + 3, cz - 3, cx + 3, y0 + 7, cz + 3, glazeCol);
  g.box(cx - 2, y0 + 8, cz - 2, cx + 2, y0 + 10, cz + 2, clayCol);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "market_rinse_basin",
    closedShell: true,
    initialMass: 0,
    capacityL: 603,
    spillRimY: 1.125,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "market_rinse_basin_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 3.1875,
          y: 1.125,
          z: 0.2188,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.325,
      }),
      Object.freeze({
        id: "market_rinse_basin_inlet",
        kind: "inlet",
        localPos: Object.freeze({
          x: 3.1875,
          y: 1.275,
          z: -0.0375,
        }),
        normal: Object.freeze({
          x: 0,
          y: -1,
          z: 0,
        }),
        radiusM: 0.15,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "market_rinse_basin_source",
    kind: "spout_inlet",
    flowRateLs: 1.5,
    localPos: Object.freeze({
      x: 3.1875,
      y: 1.375,
      z: 0.2188,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(id = entryId, ctx = {}) {
  const g = grid(W, H, D, VS);
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;
  const isLod1 = lodLevel >= 1;

  // VoxelV3SurfaceCraft procedural material palette (26 distinct rich surfaces)
  const cobbleDark = paint('ashlar', 0x524f49);
  const cobbleMid = paint('ashlar', 0x736e66);
  const cobbleWarm = paint('ashlar', 0x847d72);
  const cobblePath = paint('ashlar', 0x999284);
  const stoneTrim = paint('ashlar', 0xb8b0a0);
  const stoneCap = paint('ashlar', 0xc7bfb0);
  const bluestone = paint('ashlar', 0x546775);
  const plasterWarm = paint('plaster', 0xe2d8c3);
  const plasterShade = paint('plaster', 0xcec2ab);
  const oakDark = paint('timber', 0x472f1d);
  const oakAged = paint('timber', 0x593b25);
  const oakBeam = paint('timber', 0x6b472b);
  const oakPlank = paint('timber', 0x8f633e);
  const cratePine = paint('timber', 0xb08452);
  const crimsonCloth = paint('silk', 0xa63129);
  const crimsonDeep = paint('silk', 0x8a251f);
  const creamCloth = paint('silk', 0xe8dac0);
  const cobaltCloth = paint('silk', 0x2f5a87);
  const ochreCloth = paint('silk', 0xd1942e);
  const ochreWarm = paint('silk', 0xbd7f22);
  const plumCloth = paint('silk', 0x763b66);
  const burlap = paint('thatch', 0xbda57c);
  const appleRed = paint('glaze', 0xc93b2b);
  const leafGreen = paint('plaster', 0x487a38);
  const terracotta = paint('ashlar', 0xa85233);
  const glazedBlue = paint('glaze', 0x45748c);
  const ironDark = paint('metal', 0x2b3036);
  const bronzeGold = paint('metal', 0xc49538);
  const copperCap = paint('tile', 0x3b7366);

  // 1. Grounded Cobblestone Market Plaza Terrace (`y = 0..5`, solid to y=0)
  const px0 = sc(4); // 6
  const px1 = sc(107); // 171
  const pz0 = sc(4); // 6
  const pz1 = sc(91); // 146
  g.box(px0, 0, pz0, px1, GRADE - 1, pz1, cobbleDark);
  g.box(px0 + 3, GRADE, pz0 + 3, px1 - 3, GRADE, pz1 - 3, cobbleMid);
  // Dressed-stone perimeter border kerbstones on all 4 sides
  g.box(px0 + 2, GRADE, pz0 + 2, px1 - 2, GRADE + 2, pz0 + 4, stoneTrim);
  g.box(px0 + 2, GRADE, pz1 - 4, px1 - 2, GRADE + 2, pz1 - 2, stoneTrim);
  g.box(px0 + 2, GRADE, pz0 + 2, px0 + 4, GRADE + 2, pz1 - 2, stoneTrim);
  g.box(px1 - 4, GRADE, pz0 + 2, px1 - 2, GRADE + 2, pz1 - 2, stoneTrim);

  // Cross-axis flagstone pedestrian walkways
  for (let pz = sc(34); pz <= pz1; pz += 5) {
    g.box(MID_X - sc(14), GRADE, pz, MID_X + sc(14), GRADE, Math.min(pz1, pz + 2), (pz % 10 === 0) ? cobblePath : stoneCap);
  }
  for (let px = px0 + 2; px <= px1 - 2; px += 5) {
    g.box(px, GRADE, sc(35), Math.min(px1 - 2, px + 2), GRADE, sc(43), (px % 10 === 0) ? cobblePath : cobbleWarm);
  }
  // Clear kerb openings & build three-sided stepped plaza approaches (+Z south, -X west, +X east)
  g.clearBox(MID_X - sc(14), GRADE + 1, pz1 - 5, MID_X + sc(14), GRADE + 3, pz1);
  g.box(MID_X - sc(15), 0, pz1, MID_X + sc(15), 3, pz1 + 3, stoneTrim);
  g.box(MID_X - sc(15), 0, pz1 + 3, MID_X + sc(15), 2, sc(94), cobblePath);

  g.clearBox(px0, GRADE + 1, sc(35), px0 + 5, GRADE + 3, sc(43));
  g.box(sc(2), 0, sc(35), px0, 3, sc(43), stoneTrim);
  g.clearBox(px1 - 5, GRADE + 1, sc(35), px1, GRADE + 3, sc(43));
  g.box(px1, 0, sc(35), sc(109), 3, sc(43), stoneTrim);

  // 2. South (+Z) Timber Market Entry Archway (`z = ARCH_Z = 134`)
  const archStamp = wallFrame(g, 'front', ARCH_Z);
  steppedPier(archStamp, {
    center: MID_X - sc(16), base: GRADE, spring: GRADE + sc(15), half: 3,
    stone: cobbleWarm, trim: stoneTrim,
  });
  steppedPier(archStamp, {
    center: MID_X + sc(16), base: GRADE, spring: GRADE + sc(15), half: 3,
    stone: cobbleWarm, trim: stoneTrim,
  });
  for (const ax of [MID_X - sc(16), MID_X + sc(16)]) {
    g.box(ax - 2, GRADE + sc(15), ARCH_Z - 2, ax + 2, GRADE + sc(32), ARCH_Z + 2, oakDark);
    g.box(ax - 5, GRADE + sc(27), ARCH_Z - 2, ax + 5, GRADE + sc(30), ARCH_Z + 2, oakBeam);
  }
  // ArchitecturalRelief archRing framing market entrance
  if (!isLod1) {
    archRing(archStamp, {
      center: MID_X,
      spring: GRADE + sc(17),
      radius: sc(14),
      thickness: 3,
      depth: 4,
      stone: oakAged,
      joint: oakDark,
      key: bronzeGold,
    });
  }
  // Overhead carved timber market arch lintel & pitched timber cap
  g.box(MID_X - sc(20), GRADE + sc(31), ARCH_Z - 3, MID_X + sc(20), GRADE + sc(34), ARCH_Z + 3, oakDark);
  g.box(MID_X - sc(12), GRADE + sc(32), ARCH_Z + 3, MID_X + sc(12), GRADE + sc(34), ARCH_Z + 5, bronzeGold);
  g.box(MID_X - sc(21), GRADE + sc(35), ARCH_Z - 5, MID_X + sc(21), GRADE + sc(36), ARCH_Z + 5, crimsonCloth);
  g.box(MID_X - sc(19), GRADE + sc(37), ARCH_Z - 3, MID_X + sc(19), GRADE + sc(37) + 1, ARCH_Z + 3, ochreCloth);
  // Twin warm hanging archway lanterns
  for (const lx of [MID_X - sc(11), MID_X + sc(11)]) {
    g.box(lx, GRADE + sc(28), ARCH_Z, lx + 1, GRADE + sc(31), ARCH_Z + 1, ironDark);
    g.box(lx - 2, GRADE + sc(27), ARCH_Z - 2, lx + 2, GRADE + sc(27) + 1, ARCH_Z + 2, bronzeGold);
    g.box(lx - 1, GRADE + sc(24), ARCH_Z - 1, lx + 2, GRADE + sc(26), ARCH_Z + 2, 0xffcc66, 'emissive_glow');
    g.box(lx - 2, GRADE + sc(23), ARCH_Z - 2, lx + 2, GRADE + sc(23) + 1, ARCH_Z + 2, ironDark);
  }
  for (const px of [MID_X - sc(19), MID_X + sc(19)]) {
    g.box(px - 3, GRADE + sc(29), ARCH_Z + 2, px + 3, GRADE + sc(29) + 1, ARCH_Z + 5, ironDark);
  }

  // 3. North Main Produce & Grain Stall
  g.box(N_X0, GRADE + 1, N_Z0, N_X1, GRADE + sc(11), N_Z0 + 3, cobbleMid);
  g.box(N_X0, GRADE + sc(12), N_Z0, N_X1, N_EAVE, N_Z0 + 3, plasterWarm);
  g.box(N_X0, GRADE + 1, N_Z0, N_X0 + 3, N_EAVE, N_Z0 + sc(10), plasterShade);
  g.box(N_X1 - 3, GRADE + 1, N_Z0, N_X1, N_EAVE, N_Z0 + sc(10), plasterShade);
  g.box(N_X0, GRADE + 1, N_Z0, N_X0 + 3, GRADE + sc(11), N_Z0 + sc(10), cobbleMid);
  g.box(N_X1 - 3, GRADE + 1, N_Z0, N_X1, GRADE + sc(11), N_Z0 + sc(10), cobbleMid);

  // Rear ArchitecturalRelief stepped piers along north stall backwall
  if (!isLod1) {
    const rearStamp = wallFrame(g, 'rear', N_Z0);
    steppedPier(rearStamp, { center: N_X0 + 4, base: GRADE + 1, spring: N_EAVE - 2, half: 2, stone: cobbleWarm, trim: stoneCap });
    steppedPier(rearStamp, { center: MID_X, base: GRADE + 1, spring: N_EAVE - 2, half: 3, stone: cobbleWarm, trim: stoneCap });
    steppedPier(rearStamp, { center: N_X1 - 4, base: GRADE + 1, spring: N_EAVE - 2, half: 2, stone: cobbleWarm, trim: stoneCap });
  }

  // Heavy oak stall columns & front eaves beam
  for (const sx of [N_X0 + 2, sc(44), sc(68), N_X1 - 2]) {
    g.box(sx - 2, GRADE + 1, N_Z0, sx + 2, N_EAVE + 3, N_Z0 + 3, oakDark);
    g.box(sx - 2, GRADE + 1, N_Z1 - 3, sx + 2, N_EAVE, N_Z1, oakDark);
    g.box(sx - 2, N_EAVE - 3, N_Z0, sx + 2, N_EAVE, N_Z1, oakBeam);
  }
  g.box(N_X0 - 2, N_EAVE - 3, N_Z1 - 3, N_X1 + 2, N_EAVE, N_Z1, oakDark);
  g.box(N_X0 - 2, N_EAVE - 3, N_Z0, N_X1 + 2, N_EAVE, N_Z0 + 3, oakDark);

  // 2 Recessed Glazed Clerestory Windows in North Backwall (`glassPanes` #1 & #2)
  const glassRecords = [];
  for (const wx of [sc(30), sc(74)]) {
    g.box(wx - 2, sc(20), N_Z0 - 2, wx + sc(9), sc(29), N_Z0 + 5, oakDark);
    g.clearBox(wx, sc(21), N_Z0 - 3, wx + sc(8), sc(28), N_Z0 + 6);
    g.box(wx + sc(4), sc(21), N_Z0 + 1, wx + sc(4) + 1, sc(28), N_Z0 + 2, oakDark);
    glassRecords.push({ axis: 'z', x: wx + 4.5 * S, y: 25.0 * S, z: N_Z0 + 2.2, w: 0.9, h: 0.8 });
  }

  // Solid Watertight Red-and-Cream Striped Pitched Roof on North Main Stall (`y = 54..82`)
  const nMidZ = sc(22); // 35
  for (let dz = 0; dz <= 26; dz += 1) {
    const ry = 80 - dz;
    const zN = nMidZ - dz;
    const zS = nMidZ + dz;
    for (let sx = N_X0 - 5; sx <= N_X1 + 5; sx += 1) {
      const band = Math.floor((sx - N_X0 + 10) / 10) % 3;
      const stripe = band === 0 ? crimsonCloth : (band === 1 ? creamCloth : crimsonDeep);
      if (zN >= 6 && zN < D) g.box(sx, ry - 1, zN, sx, ry, zN, stripe);
      if (zS >= 6 && zS < D) g.box(sx, ry - 1, zS, sx, ry, zS, stripe);
    }
    if (dz <= 19) {
      g.box(N_X0, N_EAVE, zN, N_X0 + 2, ry - 1, zS, oakPlank);
      g.box(N_X1 - 2, N_EAVE, zN, N_X1, ry - 1, zS, oakPlank);
    }
  }
  g.box(N_X0 - 5, 80, nMidZ - 2, N_X1 + 5, 82, nMidZ + 2, bronzeGold);
  g.box(MID_X - 3, 82, nMidZ - 3, MID_X + 3, 83, nMidZ + 3, copperCap);

  // North Main Stall Counter, Produce Crates, Barrels, Grain Sacks & Strongbox Base
  g.box(N_X0 + 6, GRADE + 1, N_Z1 - 11, N_X1 - 6, GRADE + sc(9), N_Z1 - 3, oakBeam);
  g.box(N_X0 + 5, GRADE + sc(10), N_Z1 - 13, N_X1 - 5, GRADE + sc(10) + 1, N_Z1 - 2, oakPlank);
  addProduceCrate(g, sc(26), GRADE + sc(11), N_Z1 - 11, sc(36), N_Z1 - 3, appleRed, cratePine, oakDark);
  addProduceCrate(g, sc(39), GRADE + sc(11), N_Z1 - 11, sc(49), N_Z1 - 3, leafGreen, cratePine, oakDark);
  addProduceCrate(g, sc(52), GRADE + sc(11), N_Z1 - 11, sc(62), N_Z1 - 3, ochreCloth, cratePine, oakDark);
  addProduceCrate(g, sc(65), GRADE + sc(11), N_Z1 - 11, sc(75), N_Z1 - 3, appleRed, cratePine, oakDark);
  addOakBarrel(g, sc(28), GRADE + 1, sc(17), oakPlank, cratePine, ironDark);
  addOakBarrel(g, sc(36), GRADE + 1, sc(17), oakPlank, cratePine, ironDark);
  addGrainSack(g, sc(46), GRADE + 1, sc(16), burlap, oakDark);
  addGrainSack(g, sc(52), GRADE + 1, sc(17), burlap, oakDark);
  addGrainSack(g, sc(58), GRADE + 1, sc(16), burlap, oakDark);
  // Merchant Strongbox base
  g.box(sc(76), GRADE + 1, sc(14), sc(86), GRADE + sc(7), sc(21), oakDark);
  g.box(sc(76), GRADE + 1, sc(14), sc(86), GRADE + 3, sc(21), ironDark);
  g.box(sc(76), GRADE + sc(6), sc(14), sc(86), GRADE + sc(7), sc(21), ironDark);
  g.box(sc(80), GRADE + sc(4), sc(21), sc(82), GRADE + sc(6), sc(22), bronzeGold);
  // North stall warm hanging night lanterns
  for (const lx of [sc(34), sc(78)]) {
    g.box(lx, N_EAVE - 6, N_Z1 - 2, lx + 1, N_EAVE - 1, N_Z1 - 1, ironDark);
    g.box(lx - 2, N_EAVE - 11, N_Z1 - 3, lx + 2, N_EAVE - 8, N_Z1, 0xffcc66, 'emissive_glow');
    g.box(lx - 2, N_EAVE - 7, N_Z1 - 3, lx + 2, N_EAVE - 6, N_Z1, bronzeGold);
  }
  for (const bx of [sc(36), sc(76)]) {
    g.box(bx - 5, sc(30), N_Z0 - 3, bx + 5, sc(30) + 1, N_Z0 - 1, ironDark);
  }

  // 4. Southwest Textile & Spice Stall (`facing +X`)
  g.box(SW_X0, GRADE + 1, SW_Z0, SW_X0 + 3, sc(29), SW_Z1, oakPlank);
  g.box(SW_X0, GRADE + 1, SW_Z0, SW_X0 + 3, GRADE + sc(9), SW_Z1, cobbleMid);
  for (const sz of [SW_Z0 + 2, SW_Z0 + sc(15), SW_Z1 - 2]) {
    g.box(SW_X0, GRADE + 1, sz - 2, SW_X0 + 3, sc(31), sz + 2, oakDark);
    g.box(SW_X1 - 3, GRADE + 1, sz - 2, SW_X1, sc(27), sz + 2, oakDark);
    g.box(SW_X0, sc(27), sz - 2, SW_X1, sc(28) + 1, sz + 2, oakBeam);
  }
  for (let dx = 0; dx <= 45; dx += 1) {
    const rx = sc(8) + dx;
    const ry = sc(33) - Math.floor((dx * 13) / 45);
    for (let sz = SW_Z0 - 3; sz <= SW_Z1 + 3; sz += 1) {
      const stripe = Math.floor((sz - SW_Z0 + 6) / 8) % 2 === 0 ? cobaltCloth : creamCloth;
      g.box(rx, ry - 1, sz, rx, ry, sz, stripe);
    }
  }
  g.box(SW_X1 - sc(8), GRADE + 1, SW_Z0 + 5, SW_X1 - 3, GRADE + sc(9), SW_Z1 - 5, oakBeam);
  g.box(SW_X1 - sc(9), GRADE + sc(10), SW_Z0 + 3, SW_X1 - 2, GRADE + sc(10) + 1, SW_Z1 - 3, oakPlank);
  g.box(SW_X1 - sc(8), GRADE + sc(11), sc(49), SW_X1 - sc(3), GRADE + sc(13), sc(53), crimsonCloth);
  g.box(SW_X1 - sc(8), GRADE + sc(11), sc(55), SW_X1 - sc(3), GRADE + sc(13), sc(59), cobaltCloth);
  g.box(SW_X1 - sc(7), GRADE + sc(14), sc(52), SW_X1 - sc(3), GRADE + sc(16), sc(56), ochreCloth);
  g.box(SW_X1 - sc(8), GRADE + sc(11), sc(61), SW_X1 - sc(3), GRADE + sc(13), sc(65), plumCloth);
  // Glazed spice vitrine frame (`glassPanes` #3)
  g.box(SW_X1 - sc(8), GRADE + sc(11), sc(66), SW_X1 - 3, GRADE + sc(18), sc(71), oakDark);
  g.clearBox(SW_X1 - sc(7), GRADE + sc(12), sc(67), SW_X1 - 2, GRADE + sc(17), sc(70));
  g.box(SW_X1 - sc(6), GRADE + sc(12), sc(68), SW_X1 - sc(4), GRADE + sc(14), sc(69), terracotta);
  glassRecords.push({ axis: 'x', x: SW_X1 - 2.4, y: GRADE + 15.0 * S, z: 69.0 * S, w: 0.45, h: 0.6 });

  // 5. Southeast Provisions, Pottery & Rinse-Basin Stall (`facing -X`)
  g.box(SE_X1 - 3, GRADE + 1, SE_Z0, SE_X1, sc(29), SE_Z1, oakPlank);
  g.box(SE_X1 - 3, GRADE + 1, SE_Z0, SE_X1, GRADE + sc(9), SE_Z1, cobbleMid);
  for (const sz of [SE_Z0 + 2, SE_Z0 + sc(15), SE_Z1 - 2]) {
    g.box(SE_X1 - 3, GRADE + 1, sz - 2, SE_X1, sc(31), sz + 2, oakDark);
    g.box(SE_X0, GRADE + 1, sz - 2, SE_X0 + 3, sc(27), sz + 2, oakDark);
    g.box(SE_X0, sc(27), sz - 2, SE_X1, sc(28) + 1, sz + 2, oakBeam);
  }
  for (let dx = 0; dx <= 45; dx += 1) {
    const rx = sc(104) - dx;
    const ry = sc(33) - Math.floor((dx * 13) / 45);
    for (let sz = SE_Z0 - 3; sz <= SE_Z1 + 3; sz += 1) {
      const band = Math.floor((sz - SE_Z0 + 6) / 8) % 3;
      const stripe = band === 0 ? ochreCloth : (band === 1 ? crimsonCloth : ochreWarm);
      g.box(rx, ry - 1, sz, rx, ry, sz, stripe);
    }
  }
  // Carved Bluestone Fresh-Goods Rinse Basin (dry cavity, zero static water!)
  g.box(POOL_X0 - 2, GRADE + 1, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y, POOL_Z1 + 2, bluestone);
  g.box(POOL_X0 - 2, POOL_RIM_Y, POOL_Z0 - 2, POOL_X1 + 2, POOL_RIM_Y + 1, POOL_Z1 + 2, stoneTrim);
  g.clearBox(POOL_X0, POOL_FLOOR_Y + 1, POOL_Z0, POOL_X1, POOL_RIM_Y + 3, POOL_Z1);
  // Bronze rinse standpipe & spout on east rim
  g.box(sc(94), GRADE + 1, sc(50), sc(96), sc(15), sc(52), ironDark);
  g.box(sc(91), sc(14), sc(50), sc(95), sc(15), sc(52), bronzeGold);
  // Pottery counter & glazed provisions vitrine (`glassPanes` #4)
  g.box(SE_X0 + 3, GRADE + 1, sc(59), SE_X0 + sc(8), GRADE + sc(9), SE_Z1 - 5, oakBeam);
  g.box(SE_X0 + 2, GRADE + sc(10), sc(58), SE_X0 + sc(9), GRADE + sc(10) + 1, SE_Z1 - 3, oakPlank);
  addPotteryJar(g, SE_X0 + sc(5), GRADE + sc(11), sc(61), terracotta, glazedBlue);
  addPotteryJar(g, SE_X0 + sc(5), GRADE + sc(11), sc(69), terracotta, terracotta);
  g.box(SE_X0 + 3, GRADE + sc(11), sc(63), SE_X0 + sc(8), GRADE + sc(18), sc(67), oakDark);
  g.clearBox(SE_X0 + 2, GRADE + sc(12), sc(64), SE_X0 + sc(7), GRADE + sc(17), sc(66));
  g.box(SE_X0 + sc(4), GRADE + sc(12), sc(64), SE_X0 + sc(6), GRADE + sc(14), sc(66), cratePine);
  glassRecords.push({ axis: 'x', x: SE_X0 + 2.4, y: GRADE + 15.0 * S, z: 65.5 * S, w: 0.4, h: 0.6 });

  // 6. Central Market Standard Post, Tariff Notice Board & Night Lanterns
  g.box(POST_X - 6, GRADE + 1, POST_Z - 6, POST_X + 6, GRADE + 8, POST_Z + 6, cobbleMid);
  g.box(POST_X - 8, GRADE + 8, POST_Z - 8, POST_X + 8, GRADE + 10, POST_Z + 8, stoneTrim);
  g.box(POST_X - 2, GRADE + 11, POST_Z - 2, POST_X + 2, sc(41), POST_Z + 2, oakDark);
  // Tariff Notice Board mounted on south face of standard post
  g.box(POST_X - 8, sc(14), POST_Z + 3, POST_X + 8, sc(24), POST_Z + 5, oakBeam);
  g.box(POST_X - 6, sc(15), POST_Z + 5, POST_X + 6, sc(23), POST_Z + 5, plasterWarm);
  g.box(POST_X - 5, sc(21), POST_Z + 5, POST_X + 5, sc(21) + 1, POST_Z + 5, crimsonCloth);
  // Crossbar for weigh scale & twin night lanterns
  g.box(POST_X - 13, sc(35), POST_Z - 2, POST_X + 13, sc(36) + 1, POST_Z + 2, ironDark);
  for (const lx of [POST_X - 11, POST_X + 11]) {
    g.box(lx - 2, sc(34), POST_Z - 2, lx + 2, sc(34) + 1, POST_Z + 2, bronzeGold);
    g.box(lx - 1, sc(31), POST_Z - 1, lx + 2, sc(33), POST_Z + 2, 0xffcc66, 'emissive_glow');
    g.box(lx - 2, sc(30), POST_Z - 2, lx + 2, sc(30) + 1, POST_Z + 2, ironDark);
  }
  g.box(POST_X - 3, sc(41), POST_Z - 3, POST_X + 3, sc(43), POST_Z + 3, copperCap);
  g.box(POST_X - 2, sc(44), POST_Z - 2, POST_X + 2, sc(45), POST_Z + 2, bronzeGold);

  // Align all dynamic channels & kinetic pivots to exact occupied voxel bounds midpoint
  const { cx, cz, minY } = measureOccupied(g);
  const toX = (vx) => +((vx - cx) * VS).toFixed(4);
  const toY = (vy) => +((vy - minY) * VS).toFixed(4);
  const toZ = (vz) => +((vz - cz) * VS).toFixed(4);

  const glassPanes = Object.freeze(
    glassRecords.map((rec, idx) =>
      Object.freeze({
        id: `market_glass_pane_${idx + 1}`,
        position: Object.freeze([toX(rec.x), toY(rec.y), toZ(rec.z)]),
        size: Object.freeze([rec.w, rec.h]),
        rotation: Object.freeze([0, rec.axis === 'x' ? +(Math.PI * 0.5).toFixed(6) : 0, 0]),
        tint: 0xdbeaf4,
        opacity: 0.42,
      })
    )
  );

  // 8 Market Banners, Valances & Guild Pennants (`clothParts`, pin: 'top')
  const clothSpecs = [
    { id: 'arch_west_pennant', axis: 'z', x: MID_X - sc(19), y: GRADE + sc(28), z: ARCH_Z + 5, w: 0.55, h: 1.45, tint: 0xa63129, phase: 0.0 },
    { id: 'arch_east_pennant', axis: 'z', x: MID_X + sc(19), y: GRADE + sc(28), z: ARCH_Z + 5, w: 0.55, h: 1.45, tint: 0xd1942e, phase: 0.6 },
    { id: 'north_stall_valance_w', axis: 'z', x: sc(38), y: N_EAVE - 3, z: N_Z1 + 2, w: 1.8, h: 0.55, tint: 0xa63129, phase: 1.2 },
    { id: 'north_stall_valance_e', axis: 'z', x: sc(74), y: N_EAVE - 3, z: N_Z1 + 2, w: 1.8, h: 0.55, tint: 0xe8dac0, phase: 1.8 },
    { id: 'sw_stall_drape', axis: 'x', x: SW_X1 + 3, y: sc(24), z: sc(59), w: 1.6, h: 0.55, tint: 0x2f5a87, phase: 2.4 },
    { id: 'se_stall_drape', axis: 'x', x: SE_X0 - 3, y: sc(24), z: sc(62), w: 1.4, h: 0.55, tint: 0xd1942e, phase: 3.0 },
    { id: 'rear_west_banner', axis: 'z', x: sc(36), y: sc(29), z: N_Z0 - 3, w: 0.65, h: 1.5, tint: 0xa63129, phase: 3.6 },
    { id: 'rear_east_banner', axis: 'z', x: sc(76), y: sc(29), z: N_Z0 - 3, w: 0.65, h: 1.5, tint: 0x2f5a87, phase: 4.2 },
  ];
  const clothParts = Object.freeze(
    clothSpecs.map((b) =>
      Object.freeze({
        id: b.id,
        position: Object.freeze([
          toX(b.x),
          +(toY(b.y) - b.h * 0.5).toFixed(4),
          toZ(b.z),
        ]),
        size: Object.freeze([b.w, b.h]),
        rotation: Object.freeze([0, b.axis === 'x' ? +(Math.PI * 0.5).toFixed(6) : 0, 0]),
        tint: b.tint,
        pin: 'top',
        amplitude: 0.08,
        phase: b.phase,
      })
    )
  );

  // Strict v2 waterLayout (1 bluestone rinse basin pool + 1 bronze standpipe pour flow)
  

  // 7. Build 3 Real Separable Kinetic Sub-Meshes (scaled S=1.6, localMinY === 0)
  // Sub-mesh A: Swinging Brass Market Weigh-Scale Beam & Hanging Pans (26x16x6)
  const scaleGrid = new VoxelCraftGrid(26, 16, 6, { voxelSizeMeters: VS });
  scaleGrid.box(11, 11, 2, 13, 15, 3, ironDark);
  scaleGrid.box(2, 11, 2, 23, 13, 3, bronzeGold);
  scaleGrid.box(3, 3, 2, 4, 10, 3, ironDark);
  scaleGrid.box(21, 3, 2, 22, 10, 3, ironDark);
  scaleGrid.box(0, 0, 0, 7, 2, 5, bronzeGold);
  scaleGrid.box(18, 0, 0, 25, 2, 5, bronzeGold);
  const scalePivot = Object.freeze([toX(POST_X), toY(sc(27)), toZ(POST_Z + 5)]);

  // Sub-mesh B: Operable Hinged Iron-Bound Strongbox Lid (18x5x13)
  const lidGrid = new VoxelCraftGrid(18, 5, 13, { voxelSizeMeters: VS });
  lidGrid.box(0, 0, 0, 17, 2, 12, oakDark);
  lidGrid.box(2, 3, 2, 15, 4, 10, oakBeam);
  lidGrid.box(0, 0, 0, 2, 4, 12, ironDark);
  lidGrid.box(15, 0, 0, 17, 4, 12, ironDark);
  lidGrid.box(7, 0, 11, 10, 2, 12, bronzeGold);
  const lidPivot = Object.freeze([toX(sc(81)), toY(GRADE + sc(8)), toZ(17.5 * S)]);

  // Sub-mesh C: Wind-Reactive Market Crest Weathervane atop North Stall Ridge (20x16x6)
  const vaneGrid = new VoxelCraftGrid(20, 16, 6, { voxelSizeMeters: VS });
  vaneGrid.box(8, 0, 2, 10, 15, 3, ironDark);
  vaneGrid.box(0, 10, 2, 18, 12, 3, bronzeGold);
  vaneGrid.box(0, 8, 2, 5, 13, 3, copperCap);
  vaneGrid.box(14, 8, 2, 18, 13, 3, bronzeGold);
  const vanePivot = Object.freeze([toX(MID_X), toY(83), toZ(nMidZ)]);

  const resolvedKineticParts = Object.freeze([
    Object.freeze({ ...kineticParts[0], pivot: scalePivot }),
    Object.freeze({ ...kineticParts[1], pivot: lidPivot }),
    Object.freeze({ ...kineticParts[2], pivot: vanePivot }),
  ]);

  ctx?.inspectGrid?.(g, 'root');
  const handle = finish(id, g, { ...ctx, lodLevel }, {
    roughness: 0.78,
    metalness: 0.22,
    groundOffsetY: 0,
    spec,
    facadePlan,
    interiorMeta,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    clothParts,
    kineticParts: resolvedKineticParts,
  });

  const scaleNode = buildKineticSubNode(SCALE_NODE, scaleGrid, scalePivot, lodLevel);
  const lidNode = buildKineticSubNode(LID_NODE, lidGrid, lidPivot, lodLevel);
  const vaneNode = buildKineticSubNode(VANE_NODE, vaneGrid, vanePivot, lodLevel);

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    scaleNode,
    lidNode,
    vaneNode,
  ];
  if (typeof handle.object3D.getObjectByName !== 'function') {
    handle.object3D.getObjectByName = function getObjectByName(targetName) {
      const walk = (node) => {
        if (!node) return null;
        if (node.name === targetName) return node;
        for (const c of (node.children ?? [])) {
          const hit = walk(c);
          if (hit) return hit;
        }
        return null;
      };
      return walk(handle.object3D);
    };
  }

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});

function _buildRoomKitBase(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.875,5.25,9.125],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":4.35,"hz":3.65,"floorY":0,"ceiling":4.4625}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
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
export const buildVisual = build;
