/**
 * @file src/content/packs/quests_factions/hm_02_hearth_cook_bram.js
 * Skill 15 Mastercraft Hearth & Metallurgy module (HM-02 Seat 4):
 * `c2_qf_staff_hearth_monster_cook_bram` (灶火魔物庖厨布拉姆雇佣契 /
 * Hearth Monster-Cuisine Chef Bram Employment Contract).
 *
 * Guild culinary-contract presentation stand:
 * - Grounded end-grain oak butcher-block lectern base at y = 0 with corner brass
 *   brackets and front nameplate bezel.
 * - Miniature cast-iron tabletop charcoal brazier-skillet hearth on a stone heat tile
 *   with a carved hollow vertical stub draft flue/vent (zero baked fire or smoke voxels).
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

// Footprint spans x = 4..99, z = 4..71, y = 0..67 -> center (52, 0, 38)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const MAIN_FLUE_CHANNEL = Object.freeze({
  id: 'bram_brazier_stub_draft_flue',
  kind: 'draft_vent_flue',
  x: r4(((FLUE_X0 + FLUE_X1) * 0.5 - CX) * VOXEL_SIZE),
  z: r4(((FLUE_Z0 + FLUE_Z1) * 0.5 - CZ) * VOXEL_SIZE),
  bottomY: r4(FLUE_BOTTOM_V * VOXEL_SIZE),
  topY: r4(FLUE_TOP_V * VOXEL_SIZE),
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
      fireboxCenter: localPos(74, 34, 32),
      flueChannelId: MAIN_FLUE_CHANNEL.id,
      topOutlet: localPos(74, FLUE_TOP_V, 20),
      supportsCooking: true,
      bakedFireVoxels: false,
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  id: ITEM_ID,
  kind: 'staff_contract_culinary_stand',
  category: 'prop',
  archetype: 'HiredNpcStaffContractBase',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  flueCount: 1,
  hearthCount: 1,
  bakedFireOrSmoke: false,
  materials: Object.freeze(['oak_butcher_block_vellum_ceramic', 'cast_iron_steel_and_brass']),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '灶火魔物庖厨布拉姆雇佣契',
  nameZh: '灶火魔物庖厨布拉姆雇佣契',
  nameEn: 'Hearth Monster-Cuisine Chef Bram Employment Contract',
  archetype: 'HiredNpcStaffContractBase',
  category: 'prop',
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

function setSafe(g, x, y, z, col, mat = 'matte') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'matte') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

/**
 * 1. Grounded oak butcher-block lectern base with brass corner brackets (y = 0..24).
 */
function buildButcherBlockBase(g) {
  // Grounded plinth skirt at y = 0..4
  boxSafe(g, 4, 0, 4, 99, 3, 71, PAL.oakDeep, 'matte');
  boxSafe(g, 6, 4, 6, 97, 5, 69, PAL.walnutDark, 'matte');

  // Recessed side apron body (y = 6..17)
  boxSafe(g, 8, 6, 8, 95, 17, 67, PAL.oakMid, 'matte');

  // Thick overhanging end-grain oak butcher-block tabletop (y = 18..24)
  boxSafe(g, 4, 18, 4, 99, 22, 71, PAL.oakWarm, 'matte');
  for (let bx = 4; bx <= 92; bx += 8) {
    for (let bz = 4; bz <= 64; bz += 8) {
      const parity = ((bx >> 3) + (bz >> 3)) & 1;
      const col = parity === 0 ? PAL.oakLight : PAL.oakWarm;
      boxSafe(g, bx, 23, bz, Math.min(99, bx + 7), 24, Math.min(71, bz + 7), col, 'matte');
    }
  }

  // Forged brass corner reinforcement brackets (`metal`)
  for (const [cx, cz] of [[4, 4], [94, 4], [4, 66], [94, 66]]) {
    boxSafe(g, cx, 18, cz, cx + 5, 24, cz + 5, PAL.brassDark, 'metal');
    boxSafe(g, cx + 1, 19, cz + 1, cx + 4, 23, cz + 4, PAL.brassBright, 'metal');
  }

  // Front guild brass nameplate bezel centered on south apron
  boxSafe(g, 38, 8, 68, 66, 15, 69, PAL.brassDark, 'metal');
  boxSafe(g, 40, 9, 69, 64, 14, 70, PAL.brassBright, 'metal');
  boxSafe(g, 43, 11, 70, 61, 12, 70, PAL.ironDark, 'metal');
}

/**
 * 2. Miniature cast-iron tabletop charcoal brazier-skillet hearth & hollow stub draft flue.
 */
function buildMiniatureBrazierHearth(g) {
  // Slate heat-shield hearth tile on right half of butcher block (y = 25..27)
  boxSafe(g, 54, 25, 10, 95, 27, 52, PAL.stoneTileDark, 'matte');
  boxSafe(g, 56, 27, 12, 93, 27, 50, PAL.stoneTileMid, 'matte');

  // Cast-iron brazier body walls (x = 60..88, z = 14..46, y = 28..42)
  boxSafe(g, 60, 28, 14, 88, 42, 46, PAL.ironDark, 'metal');
  // Hollow charcoal firebox interior (x = 64..84, z = 22..42, y = 30..43)
  g.clearBox(64, 30, 22, 84, 44, 42);
  // Cold dark charcoal grate bed at y = 28..29 (zero baked fire or smoke!)
  boxSafe(g, 64, 28, 22, 84, 29, 42, PAL.charcoalDark, 'matte');
  for (let gx = 66; gx <= 82; gx += 4) {
    boxSafe(g, gx, 29, 23, gx + 1, 29, 41, PAL.ironMid, 'metal');
  }

  // Front arched air-intake ash-draft slot on south face (z = 43..47, y = 29..34)
  g.clearBox(69, 29, 42, 79, 34, 47);
  // Decorative cast-iron rim collar & brass damper knob
  boxSafe(g, 59, 41, 13, 89, 42, 47, PAL.ironMid, 'metal');
  g.clearBox(64, 41, 22, 84, 43, 42);
  boxSafe(g, 88, 34, 34, 91, 36, 36, PAL.brassBright, 'metal');

  // Heavy cast-iron skillet resting across the front half of the brazier rim (y = 43..46)
  for (let x = 62; x <= 86; x++) {
    for (let z = 26; z <= 46; z++) {
      const d = Math.hypot(x - 74, z - 36);
      if (d <= 11.2) {
        setSafe(g, x, 43, z, PAL.ironDark, 'metal');
        if (d >= 9.0) {
          boxSafe(g, x, 44, z, x, 46, z, PAL.ironMid, 'metal');
        }
      }
    }
  }
  // Long forged skillet handle extending forward-left over the butcher block
  boxSafe(g, 50, 44, 35, 63, 45, 37, PAL.ironLight, 'metal');
  boxSafe(g, 48, 44, 34, 51, 45, 38, PAL.ironDark, 'metal');

  // Tapered cast-iron rear stub draft vent / chimney hood (x = 67..81, z = 13..27, y = 41..67)
  for (let y = 41; y <= FLUE_TOP_V; y++) {
    const t = (y - 41) / (FLUE_TOP_V - 41);
    const halfW = Math.round(7 - t * 2); // Tapers smoothly from 7 to 5
    const isCap = y >= 65;
    const hw = isCap ? halfW + 1 : halfW;
    for (let x = 74 - hw; x <= 74 + hw; x++) {
      for (let z = 20 - hw; z <= 20 + hw; z++) {
        // Keep vertical stub draft flue hollow!
        if (x >= FLUE_X0 && x <= FLUE_X1 && z >= FLUE_Z0 && z <= FLUE_Z1) continue;
        const col = isCap ? PAL.ironLight : y % 5 === 0 ? PAL.ironMid : PAL.ironDark;
        setSafe(g, x, y, z, col, 'metal');
      }
    }
  }
  // Brass chimney band around stub draft flue
  boxSafe(g, 68, 53, 14, 80, 54, 26, PAL.brassDark, 'metal');
  g.clearBox(FLUE_X0, 52, FLUE_Z0, FLUE_X1, 55, FLUE_Z1);
}

/**
 * 3. Rolled vellum guild contract scroll with crimson wax seal & brass ladle clasp.
 */
function buildContractScroll(g) {
  // Slanted oak scroll-rest lectern cradle on front-left (x = 18..48, z = 44..66, y = 25..31)
  boxSafe(g, 20, 25, 45, 46, 27, 65, PAL.oakDeep, 'matte');
  boxSafe(g, 21, 28, 45, 24, 31, 65, PAL.oakMid, 'matte');
  boxSafe(g, 42, 28, 45, 45, 31, 65, PAL.oakMid, 'matte');

  // Rolled vellum guild employment contract scroll spanning x = 16..50, centered at (z = 55, y = 33)
  for (let z = 49; z <= 61; z++) {
    for (let y = 28; y <= 38; y++) {
      const d = Math.hypot(z - 55, y - 33);
      if (d <= 5.2 && d >= 2.2) {
        const col = d > 4.2 ? PAL.vellumCream : PAL.vellumShadow;
        boxSafe(g, 18, y, z, 48, y, z, col, 'matte');
      } else if (d < 2.2) {
        // Wooden scroll dowel core projecting slightly at both ends
        boxSafe(g, 15, y, z, 18, y, z, PAL.walnutDark, 'matte');
        boxSafe(g, 48, y, z, 51, y, z, PAL.walnutDark, 'matte');
      }
    }
  }

  // Crimson silk binding ribbon wrapping the center of the scroll
  for (let z = 49; z <= 61; z++) {
    for (let y = 28; y <= 39; y++) {
      const d = Math.hypot(z - 55, y - 33);
      if (d >= 4.4 && d <= 5.6) {
        boxSafe(g, 31, y, z, 35, y, z, PAL.waxCrimson, 'matte');
      }
    }
  }
  // Raised crimson wax guild seal medallion on top-front of the ribbon
  boxSafe(g, 31, 37, 56, 35, 39, 60, PAL.waxCrimson, 'matte');
  boxSafe(g, 32, 39, 57, 34, 40, 59, PAL.waxBright, 'matte');

  // Miniature gleaming brass tasting-ladle clasp tucked across the ribbon (`metal`)
  boxSafe(g, 24, 38, 53, 41, 39, 54, PAL.brassBright, 'metal');
  boxSafe(g, 41, 37, 51, 45, 39, 56, PAL.brassDark, 'metal');
  boxSafe(g, 42, 38, 52, 44, 39, 55, PAL.brassBright, 'metal');
}

/**
 * 4. Open leather-bound monster-cuisine recipe folio resting behind the contract scroll.
 */
function buildRecipeFolio(g) {
  // Angled oak bookstand backing (x = 20..48, z = 12..38, y = 25..42)
  for (let step = 0; step < 12; step++) {
    const z = 36 - step * 2;
    const y = 25 + step;
    boxSafe(g, 20, 25, z - 1, 48, y, z, PAL.oakMid, 'matte');
  }

  // Open burgundy leather folio cover & splayed cream vellum pages tilted toward viewer
  for (let step = 0; step < 10; step++) {
    const z = 35 - step * 2;
    const y = 27 + step;
    // Leather cover backing
    boxSafe(g, 19, y, z - 1, 49, y + 1, z, PAL.leatherBurgundy, 'matte');
    // Left & right open pages separated by central spine gutter at x = 34
    boxSafe(g, 21, y + 2, z - 1, 33, y + 2, z, PAL.vellumPage, 'matte');
    boxSafe(g, 35, y + 2, z - 1, 47, y + 2, z, PAL.vellumPage, 'matte');
    // Dark ink recipe lines & crimson illustration marks
    if (step % 2 === 1) {
      boxSafe(g, 23, y + 3, z, 31, y + 3, z, PAL.inkDark, 'matte');
      boxSafe(g, 37, y + 3, z, 45, y + 3, z, step === 5 ? PAL.waxCrimson : PAL.inkDark, 'matte');
    }
  }
  // Crimson ribbon bookmark hanging over the lower folio edge
  boxSafe(g, 33, 25, 36, 35, 29, 39, PAL.waxCrimson, 'matte');
}

/**
 * 5. Left-flank oak-and-iron cleaver and bone-saw rack (x = 6..17, z = 10..62, y = 25..58).
 */
function buildCleaverAndBoneSawRack(g) {
  // Upright slotted oak cutlery rack posts & iron bar
  boxSafe(g, 6, 25, 10, 14, 42, 14, PAL.oakDeep, 'matte');
  boxSafe(g, 6, 25, 58, 14, 42, 62, PAL.oakDeep, 'matte');
  boxSafe(g, 7, 36, 12, 13, 38, 60, PAL.ironDark, 'metal');

  // Heavy monster-butcher cleaver seated upright in north slot (z = 18..34)
  boxSafe(g, 9, 26, 20, 11, 44, 33, PAL.steelBlade, 'metal');
  boxSafe(g, 9, 26, 33, 11, 44, 34, PAL.ironLight, 'metal'); // Bevel cutting edge
  boxSafe(g, 9, 45, 22, 11, 56, 26, PAL.walnutDark, 'matte'); // Riveted walnut grip
  setSafe(g, 11, 48, 24, PAL.brassBright, 'metal');
  setSafe(g, 11, 53, 24, PAL.brassBright, 'metal');

  // Toothed steel bone-saw mounted in south slot (z = 38..56)
  boxSafe(g, 9, 28, 39, 11, 30, 55, PAL.steelBlade, 'metal'); // Serrated blade
  boxSafe(g, 9, 30, 39, 11, 46, 41, PAL.ironMid, 'metal'); // Bowed steel frame
  boxSafe(g, 9, 45, 39, 11, 47, 55, PAL.ironMid, 'metal');
  boxSafe(g, 9, 30, 53, 11, 46, 55, PAL.ironMid, 'metal');
  boxSafe(g, 9, 47, 49, 11, 56, 53, PAL.oakWarm, 'matte'); // Turned saw grip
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
    boxSafe(g, jar.x - 3, 25, jz - 3, jar.x + 3, 25 + jar.h - 3, jz + 3, jar.col, 'matte');
    // Narrow jar neck & parchment label strip
    boxSafe(g, jar.x - 2, 25 + jar.h - 2, jz - 2, jar.x + 2, 25 + jar.h, jz + 2, PAL.vellumShadow, 'matte');
    boxSafe(g, jar.x - 2, 28, jz + 3, jar.x + 2, 31, jz + 3, PAL.vellumCream, 'matte');
    // Cork stopper
    boxSafe(g, jar.x - 1, 25 + jar.h + 1, jz - 1, jar.x + 1, 25 + jar.h + 2, jz + 1, PAL.corkTan, 'matte');
  }
}

export function buildHm02HearthCookBram(options = {}) {
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  // 1. Grounded oak butcher-block lectern base
  buildButcherBlockBase(g);

  // 2. Miniature cast-iron tabletop charcoal brazier-skillet hearth & stub draft flue
  buildMiniatureBrazierHearth(g);

  // 3. Rolled vellum guild contract scroll with crimson wax seal & brass ladle clasp
  buildContractScroll(g);

  // 4. Open leather-bound monster-cuisine recipe folio
  buildRecipeFolio(g);

  // 5. Left-flank oak-and-iron cleaver and bone-saw rack
  buildCleaverAndBoneSawRack(g);

  // 6. Front-right stoppered glazed spice jars
  buildSpiceJars(g);

  // 7. Strict hollow draft flue enforcement (zero baked fire or smoke voxels)
  g.clearBox(
    FLUE_X0,
    FLUE_BOTTOM_V,
    FLUE_Z0,
    FLUE_X1,
    FLUE_TOP_V,
    FLUE_Z1
  );

  const kineticParts = Object.freeze([]);

  return finish(ITEM_ID, g, options, {
    spec,
    atomicSpec,
    facadePlan,
    interiorMeta,
    facilities,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const build = buildHm02HearthCookBram;
export default buildHm02HearthCookBram;

function _w7CraftPaint(g, defaultPreset = 'ashlar') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
