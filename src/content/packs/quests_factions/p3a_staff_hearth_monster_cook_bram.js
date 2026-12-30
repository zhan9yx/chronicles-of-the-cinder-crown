/**
 * @file src/content/packs/quests_factions/p3a_staff_hearth_monster_cook_bram.js
 * Phase 3 Wave P3A06 (HM Hearth Rework - missing_glow fix):
 * `c2_qf_staff_hearth_monster_cook_bram` (灶火魔物庖厨布拉姆雇佣契 /
 * Hearth Monster-Cuisine Chef Bram Employment Contract).
 *
 * Guild culinary-contract presentation stand grounded at y = 0:
 * - End-grain oak butcher-block lectern base at y = 0 with brass corner brackets
 *   and front nameplate bezel.
 * - Cast-iron tabletop charcoal brazier-skillet hearth on a slate heat tile with
 *   raised trivet skillet, arched front and side draft mouths, bright glowing charcoal,
 *   incandescent embers, and roaring flame tongues (`emissive_lamp`, >= 2x2x2 even-aligned
 *   fire core preserved in both LOD0 and LOD1 for vivid moonlight visibility), plus a
 *   true hollow unobstructed vertical stub draft flue (`interiorMeta.flueChannels` and
 *   `facilities.hearths` with `flueTopPos`).
 * - Rolled vellum guild employment contract scroll bound with crimson ribbon, wax seal,
 *   and miniature brass ladle clasp, backed by an open leather monster-cuisine recipe folio.
 * - Left-flank oak-and-iron cleaver and bone-saw rack plus front-right glazed spice jars.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c2_qf_staff_hearth_monster_cook_bram';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.008; // <= 0.008m small_props_culinary_relics standard
const DIM_X = 104; // 0.832m
const DIM_Y = 72; // 0.576m
const DIM_Z = 76; // 0.608m
const CX = 52;
const CZ = 38;

// Miniature charcoal brazier stub draft flue coordinates
const FLUE_X0 = 71;
const FLUE_X1 = 77;
const FLUE_Z0 = 17;
const FLUE_Z1 = 23;
const FLUE_BOTTOM_V = 30;
const FLUE_TOP_V = 67;

export const facadePlan = Object.freeze({
  a: 4,
  b: 100,
  c: 4,
  d: 72,
  grade: 0,
  plate: 24,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const FLUE_TOP_POS = localPos(74, FLUE_TOP_V, 20);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'bram_brazier_stub_draft_flue',
  kind: 'draft_vent_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
  flueTopPos: FLUE_TOP_POS,
  radius: r4(3.5 * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: FLUE_X0,
    y0: FLUE_BOTTOM_V,
    z0: FLUE_Z0,
    x1: FLUE_X1,
    y1: FLUE_TOP_V,
    z1: FLUE_Z1,
  }),
  min: localPos(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0),
  max: localPos(FLUE_X1 + 1, FLUE_TOP_V + 1, FLUE_Z1 + 1),
  hollow: true,
  openTop: true,
  unobstructed: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(24 * VOXEL_SIZE),
    r3((FLUE_TOP_V - 24) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  flueChannels: Object.freeze([MAIN_FLUE_CHANNEL]),
  hasHollowDraftFlue: true,
});

export const facilities = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'bram_tabletop_charcoal_brazier',
      kind: 'tabletop_culinary_brazier',
      fireboxCenter: localPos(74, 36, 36),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      flueTopPos: FLUE_TOP_POS,
      topOutlet: FLUE_TOP_POS,
      supportsCooking: true,
      liveShaderFire: true,
      liveShaderSmoke: true,
      emissiveFireGlow: true,
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const machineSpec = Object.freeze({
  id: ITEM_ID,
  seat: 'P3A06-neon04',
  kind: 'staff_contract_culinary_stand',
  category: 'prop',
  archetype: 'HiredNpcStaffContractBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  emissiveFireGlow: true,
  materials: Object.freeze([
    'oak_butcher_block_vellum_ceramic',
    'cast_iron_steel_and_brass',
    'emissive_lamp',
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '灶火魔物庖厨布拉姆雇佣契',
  nameZh: '灶火魔物庖厨布拉姆雇佣契',
  nameEn: 'Hearth Monster-Cuisine Chef Bram Employment Contract',
  lore: '橡木砧板展台之上，铸铁炭炉与铁锅下炽炭红焰熊熊跃动，后置中空直立烟道畅通无阻；旁置红蜡封缄的公会雇佣羊皮卷、魔物料理图鉴、重型剔骨刀锯架与釉彩香料罐。',
  archetype: 'HiredNpcStaffContractBase',
  category: 'prop',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'small_props_culinary_relics',
  dimensionsMeters: Object.freeze({
    width: r3(96 * VOXEL_SIZE),
    height: r3(68 * VOXEL_SIZE),
    depth: r3(68 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  oakDeep: 0x4f3521,
  oakMid: 0x6e4b2f,
  oakWarm: 0x8a613e,
  oakLight: 0xa67a53,
  walnutDark: 0x3b2618,
  stoneTileDark: 0x454a4f,
  stoneTileMid: 0x60666b,
  charcoalDark: 0x1d1f21,
  emberDeep: 0xff440a,
  flameOrange: 0xff7018,
  flameGold: 0xffb030,
  ironDark: 0x24282e,
  ironMid: 0x3a404a,
  ironLight: 0x565f6b,
  steelBlade: 0x9aa4ae,
  brassDark: 0x8f6e2d,
  brassBright: 0xd4ac4e,
  vellumCream: 0xede0c2,
  vellumShadow: 0xd4c29a,
  vellumPage: 0xf4ebd6,
  inkDark: 0x262220,
  waxCrimson: 0xb8222a,
  waxBright: 0xd9383e,
  leatherBurgundy: 0x5c2620,
  leatherTrim: 0x7a342a,
  spiceSaffron: 0xd99b2e,
  spicePaprika: 0xa83226,
  spiceHerb: 0x48733b,
  spiceSalt: 0xe3dfd3,
  corkTan: 0xb58d5e,
});

function setSafe(g, x, y, z, col, mat = 'timber') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}


const PAINT_PAL = Object.freeze({
  [PAL.oakDeep]: paint('timber', PAL.oakDeep),
  [PAL.oakMid]: paint('timber', PAL.oakMid),
  [PAL.oakWarm]: paint('timber', PAL.oakWarm),
  [PAL.oakLight]: paint('timber', PAL.oakLight),
  [PAL.walnutDark]: paint('timber', PAL.walnutDark),
  [PAL.stoneTileDark]: paint('ashlar', PAL.stoneTileDark),
  [PAL.stoneTileMid]: paint('ashlar', PAL.stoneTileMid),
  [PAL.ironDark]: paint('metal', PAL.ironDark),
  [PAL.ironMid]: paint('metal', PAL.ironMid),
  [PAL.brassDark]: paint('metal', PAL.brassDark),
  [PAL.brassBright]: paint('metal', PAL.brassBright),
});

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'timber') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  const painted = typeof col === 'number' && PAINT_PAL[col] ? PAINT_PAL[col] : col;
  g.box(ax, ay, az, bx, by, bz, painted, mat);
}

/**
 * 1. Grounded oak butcher-block lectern base with brass corner brackets (y = 0..24).
 */
function buildButcherBlockBase(g) {
  boxSafe(g, 4, 0, 4, 99, 3, 71, PAL.oakDeep, 'timber');
  boxSafe(g, 6, 4, 6, 97, 5, 69, PAL.walnutDark, 'timber');
  boxSafe(g, 8, 6, 8, 95, 17, 67, PAL.oakMid, 'timber');
  boxSafe(g, 4, 18, 4, 99, 22, 71, PAL.oakWarm, 'timber');
  for (let bx = 4; bx <= 92; bx += 8) {
    for (let bz = 4; bz <= 64; bz += 8) {
      const parity = ((bx >> 3) + (bz >> 3)) & 1;
      const col = parity === 0 ? PAL.oakLight : PAL.oakWarm;
      boxSafe(g, bx, 23, bz, Math.min(99, bx + 7), 24, Math.min(71, bz + 7), col, 'endgrain');
    }
  }

  for (const [cx, cz] of [[4, 4], [94, 4], [4, 66], [94, 66]]) {
    boxSafe(g, cx, 18, cz, cx + 5, 24, cz + 5, PAL.brassDark, 'metal');
    boxSafe(g, cx + 1, 19, cz + 1, cx + 4, 23, cz + 4, PAL.brassBright, 'metal');
  }

  boxSafe(g, 38, 8, 68, 66, 15, 69, PAL.brassDark, 'metal');
  boxSafe(g, 40, 9, 69, 64, 14, 70, PAL.brassBright, 'metal');
  boxSafe(g, 43, 11, 70, 61, 12, 70, PAL.ironDark, 'metal');
}

/**
 * 2. Cast-iron tabletop charcoal brazier-skillet hearth, glowing firebox (`emissive_lamp`),
 *    and unobstructed rear hollow stub draft flue.
 */
function buildMiniatureBrazierHearth(g) {
  // Slate heat-shield hearth tile on right half of butcher block (y = 25..27)
  boxSafe(g, 54, 25, 10, 95, 27, 52, PAL.stoneTileDark, 'ashlar');
  boxSafe(g, 56, 27, 12, 93, 27, 50, PAL.stoneTileMid, 'ashlar');

  // Cast-iron brazier body walls (x = 60..88, z = 14..46, y = 28..42)
  boxSafe(g, 60, 28, 14, 88, 42, 46, PAL.ironDark, 'metal');
  // Hollow charcoal firebox interior (x = 64..84, z = 24..43, y = 30..43)
  g.clearBox(64, 30, 24, 84, 44, 43);
  // Dark charcoal base grate at y = 28..29
  boxSafe(g, 64, 28, 24, 84, 29, 42, PAL.charcoalDark, 'soil');
  for (let gx = 66; gx <= 82; gx += 4) {
    boxSafe(g, gx, 29, 25, gx + 1, 29, 41, PAL.ironMid, 'metal');
  }

  // Wide front hearth mouth on south face (x = 66..82, y = 29..39, z = 42..47)
  g.clearBox(66, 29, 42, 82, 39, 47);
  // Side draft vents on east & west brazier walls so firelight glows from all angles
  g.clearBox(84, 31, 30, 89, 38, 40);
  g.clearBox(59, 31, 30, 64, 38, 40);

  // Decorative cast-iron rim collar & brass damper knob
  boxSafe(g, 59, 41, 13, 89, 42, 47, PAL.ironMid, 'metal');
  g.clearBox(64, 41, 24, 84, 43, 43);
  boxSafe(g, 88, 34, 41, 91, 36, 43, PAL.brassBright, 'metal');

  // INCANDESCENT CHARCOAL BED, EMBERS & FLAME TONGUES (`emissive_lamp`)
  // Even-aligned >= 2x2x2 thick fire core inside the brazier & beneath the raised skillet,
  // strictly south of rear flue (z >= 24 > FLUE_Z1 = 23), brightly glowing in LOD0 & LOD1.
  boxSafe(g, 64, 30, 26, 83, 31, 43, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, 66, 32, 28, 81, 35, 43, PAL.flameOrange, 'emissive_lamp');
  boxSafe(g, 68, 34, 30, 79, 37, 43, PAL.flameGold, 'emissive_lamp');
  // Central roaring flame core rising up to lick the underside of the raised skillet (y = 38..45)
  boxSafe(g, 70, 38, 32, 77, 43, 41, PAL.flameGold, 'emissive_lamp');
  boxSafe(g, 66, 38, 32, 69, 43, 39, PAL.flameOrange, 'emissive_lamp');
  boxSafe(g, 78, 38, 32, 81, 43, 39, PAL.flameOrange, 'emissive_lamp');
  boxSafe(g, 70, 44, 34, 77, 45, 39, PAL.flameOrange, 'emissive_lamp');
  // Hot glowing embers spilling right to the front hearth arch & side draft vents
  boxSafe(g, 68, 30, 42, 79, 33, 45, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, 70, 34, 42, 77, 37, 45, PAL.flameOrange, 'emissive_lamp');
  boxSafe(g, 82, 32, 32, 85, 35, 39, PAL.emberDeep, 'emissive_lamp');
  boxSafe(g, 62, 32, 32, 65, 35, 39, PAL.emberDeep, 'emissive_lamp');

  // Four stout cast-iron trivet feet raising the skillet above the glowing flames (y = 43..45)
  for (const [tx, tz] of [[65, 29], [81, 29], [65, 42], [81, 42]]) {
    boxSafe(g, tx, 43, tz, tx + 2, 45, tz + 2, PAL.ironDark, 'metal');
  }

  // Heavy cast-iron skillet seated on the trivet feet above the fire (y = 46..49)
  for (let x = 62; x <= 86; x++) {
    for (let z = 26; z <= 46; z++) {
      const d = Math.hypot(x - 74, z - 36);
      if (d <= 11.2) {
        setSafe(g, x, 46, z, PAL.ironDark, 'metal');
        if (d >= 9.0) {
          boxSafe(g, x, 47, z, x, 49, z, PAL.ironMid, 'metal');
        }
      }
    }
  }
  // Long forged skillet handle extending forward-left over the butcher block
  boxSafe(g, 50, 47, 35, 63, 48, 37, PAL.ironLight, 'metal');
  boxSafe(g, 48, 47, 34, 51, 48, 38, PAL.ironDark, 'metal');

  // Tapered cast-iron rear stub draft vent / chimney hood (x = 67..81, z = 13..27, y = 41..67)
  for (let y = 41; y <= FLUE_TOP_V; y++) {
    const t = (y - 41) / (FLUE_TOP_V - 41);
    const halfW = Math.round(7 - t * 2);
    const isCap = y >= 65;
    const hw = isCap ? halfW + 1 : halfW;
    for (let x = 74 - hw; x <= 74 + hw; x++) {
      for (let z = 20 - hw; z <= 20 + hw; z++) {
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        const col = isCap ? PAL.ironLight : y % 5 === 0 ? PAL.ironMid : PAL.ironDark;
        setSafe(g, x, y, z, col, 'metal');
      }
    }
  }
  boxSafe(g, 68, 53, 14, 80, 54, 26, PAL.brassDark, 'metal');
  g.clearBox(FLUE_X0, 52, FLUE_Z0, FLUE_X1, 55, FLUE_Z1);
}

/**
 * 3. Rolled vellum guild contract scroll with crimson wax seal & brass ladle clasp.
 */
function buildContractScroll(g) {
  boxSafe(g, 20, 25, 45, 46, 27, 65, PAL.oakDeep, 'timber');
  boxSafe(g, 21, 28, 45, 24, 31, 65, PAL.oakMid, 'timber');
  boxSafe(g, 42, 28, 45, 45, 31, 65, PAL.oakMid, 'timber');

  for (let z = 49; z <= 61; z++) {
    for (let y = 28; y <= 38; y++) {
      const d = Math.hypot(z - 55, y - 33);
      if (d <= 5.2 && d >= 2.2) {
        const col = d > 4.2 ? PAL.vellumCream : PAL.vellumShadow;
        boxSafe(g, 18, y, z, 48, y, z, col, 'plaster');
      } else if (d < 2.2) {
        boxSafe(g, 15, y, z, 18, y, z, PAL.walnutDark, 'timber');
        boxSafe(g, 48, y, z, 51, y, z, PAL.walnutDark, 'timber');
      }
    }
  }

  for (let z = 49; z <= 61; z++) {
    for (let y = 28; y <= 39; y++) {
      const d = Math.hypot(z - 55, y - 33);
      if (d >= 4.4 && d <= 5.6) {
        boxSafe(g, 31, y, z, 35, y, z, PAL.waxCrimson, 'silk');
      }
    }
  }
  boxSafe(g, 31, 37, 56, 35, 39, 60, PAL.waxCrimson, 'glaze');
  boxSafe(g, 32, 39, 57, 34, 40, 59, PAL.waxBright, 'glaze');

  boxSafe(g, 24, 38, 53, 41, 39, 54, PAL.brassBright, 'metal');
  boxSafe(g, 41, 37, 51, 45, 39, 56, PAL.brassDark, 'metal');
  boxSafe(g, 42, 38, 52, 44, 39, 55, PAL.brassBright, 'metal');
}

/**
 * 4. Open leather-bound monster-cuisine recipe folio resting behind the contract scroll.
 */
function buildRecipeFolio(g) {
  for (let step = 0; step < 12; step++) {
    const z = 36 - step * 2;
    const y = 25 + step;
    boxSafe(g, 20, 25, z - 1, 48, y, z, PAL.oakMid, 'timber');
  }

  for (let step = 0; step < 10; step++) {
    const z = 35 - step * 2;
    const y = 27 + step;
    boxSafe(g, 19, y, z - 1, 49, y + 1, z, PAL.leatherBurgundy, 'fur');
    boxSafe(g, 21, y + 2, z - 1, 33, y + 2, z, PAL.vellumPage, 'plaster');
    boxSafe(g, 35, y + 2, z - 1, 47, y + 2, z, PAL.vellumPage, 'plaster');
    if (step % 2 === 1) {
      boxSafe(g, 23, y + 3, z, 31, y + 3, z, PAL.inkDark, 'plaster');
      boxSafe(g, 37, y + 3, z, 45, y + 3, z, step === 5 ? PAL.waxCrimson : PAL.inkDark, 'plaster');
    }
  }
  boxSafe(g, 33, 25, 36, 35, 29, 39, PAL.waxCrimson, 'silk');
}

/**
 * 5. Left-flank oak-and-iron cleaver and bone-saw rack (x = 6..17, z = 10..62, y = 25..58).
 */
function buildCleaverAndBoneSawRack(g) {
  boxSafe(g, 6, 25, 10, 14, 42, 14, PAL.oakDeep, 'timber');
  boxSafe(g, 6, 25, 58, 14, 42, 62, PAL.oakDeep, 'timber');
  boxSafe(g, 7, 36, 12, 13, 38, 60, PAL.ironDark, 'metal');

  boxSafe(g, 9, 26, 20, 11, 44, 33, PAL.steelBlade, 'metal');
  boxSafe(g, 9, 26, 33, 11, 44, 34, PAL.ironLight, 'metal');
  boxSafe(g, 9, 45, 22, 11, 56, 26, PAL.walnutDark, 'timber');
  setSafe(g, 11, 48, 24, PAL.brassBright, 'metal');
  setSafe(g, 11, 53, 24, PAL.brassBright, 'metal');

  boxSafe(g, 9, 28, 39, 11, 30, 55, PAL.steelBlade, 'metal');
  boxSafe(g, 9, 30, 39, 11, 46, 41, PAL.ironMid, 'metal');
  boxSafe(g, 9, 45, 39, 11, 47, 55, PAL.ironMid, 'metal');
  boxSafe(g, 9, 30, 53, 11, 46, 55, PAL.ironMid, 'metal');
  boxSafe(g, 9, 47, 49, 11, 56, 53, PAL.oakWarm, 'timber');
}

/**
 * 6. Row of four stoppered glazed spice jars along the front-right edge (x = 56..94, z = 56..67).
 */
function buildSpiceJars(g) {
  const jars = [
    { x: 60, col: PAL.spiceSaffron, h: 12 },
    { x: 70, col: PAL.spicePaprika, h: 11 },
    { x: 80, col: PAL.spiceHerb, h: 13 },
    { x: 90, col: PAL.spiceSalt, h: 10 },
  ];

  for (const jar of jars) {
    const jz = 62;
    boxSafe(g, jar.x - 3, 25, jz - 3, jar.x + 3, 25 + jar.h - 3, jz + 3, jar.col, 'glaze');
    boxSafe(g, jar.x - 2, 25 + jar.h - 2, jz - 2, jar.x + 2, 25 + jar.h, jz + 2, PAL.vellumShadow, 'glaze');
    boxSafe(g, jar.x - 2, 28, jz + 3, jar.x + 2, 31, jz + 3, PAL.vellumCream, 'plaster');
    boxSafe(g, jar.x - 1, 25 + jar.h + 1, jz - 1, jar.x + 1, 25 + jar.h + 2, jz + 1, PAL.corkTan, 'timber');
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  buildButcherBlockBase(g);
  buildMiniatureBrazierHearth(g);
  buildContractScroll(g);
  buildRecipeFolio(g);
  buildCleaverAndBoneSawRack(g);
  buildSpiceJars(g);

  // Final authoritative carve of TRUE hollow unobstructed vertical draft flue
  g.clearBox(FLUE_X0, FLUE_BOTTOM_V, FLUE_Z0, FLUE_X1, FLUE_TOP_V + 2, FLUE_Z1);

  return finish(ITEM_ID, g, { ...ctx, lodLevel: lod }, {
    spec,
    machineSpec,
    facadePlan,
    interiorMeta,
    facilities,
    interactionSockets,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
}


export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'bram_hearth_contract_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.192, z: 0.3 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hearth_contract_station',
      kind: 'station',
      domain: 'quest_contract',
      socket: 'bram_hearth_contract_station',
      at: Object.freeze([0, 0.192, 0.3]),
    }),
  ]),
});

export default Object.freeze({
  ITEM_ID,
  entryId,
  spec,
  machineSpec,
  facadePlan,
  interiorMeta,
  facilities,
  interactionSockets,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
});
