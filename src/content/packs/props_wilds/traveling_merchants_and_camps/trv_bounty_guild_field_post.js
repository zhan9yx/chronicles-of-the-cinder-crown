/**
 * @file src/content/packs/props_wilds/traveling_merchants_and_camps/trv_bounty_guild_field_post.js
 * Traveling Guild Station 4/4: `trv_bounty_guild_field_post`
 * (Adventurer Guild Frontier Bounty Post / 冒险者公会边境悬赏哨棚)
 *
 * Portable Adventurer Guild frontier outpost pavilion (~4.6m x 3.4m x 3.4m)
 * sculpted at 0.03125m micro-voxel precision:
 * - Grounded timber plank platform deck with beveled corner footing stones,
 *   front flagstone threshold steps (y = 0..1), angled oak tent pegs, and
 *   taut 6-connected guy-ropes anchoring outer canopy eave corners.
 * - Four chamfered dark-oak pavilion posts with iron base shoes & diagonal
 *   knee braces carrying a bold crimson-and-gold pitched gable canvas canopy,
 *   scalloped fringed eaves, gilded ridge beam, and twin brass finial spires
 *   flying crimson-gold guild pennants (~3.38m height!).
 * - Hero monster bounty noticeboard framed under a tiny shingled rain hood,
 *   pinned with 10 distinct parchment bounty flyers featuring sketched ink
 *   emblems, crimson wax seals, thumbtacks, and a playfully stabbed dagger.
 * - Carved oak guild posting desk with gold crest shield, open leather quest
 *   ledger, brass bell, inkwell & quill, rolled sealed contracts, iron
 *   strongbox, clerk stool, and rear draped guild banner tapestry.
 * - Sturdy notched timber weapon stand displaying a steel greatsword, iron
 *   halberd, brass-bound crimson/gold shield, and strung recurve bow + quiver.
 * - Warm brass guild lanterns hung on the front-right post bracket and ridge
 *   apex casting golden amber light over the noticeboard and contract desk.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluids.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'trv_bounty_guild_field_post';

const VS = 0.03125;
const DIM_X = 158;
const DIM_Y = 116;
const DIM_Z = 120;
const CX = 79;
const CZ = 60;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'stone',
  'ashlar',
  'tile',
  'fabric',
  'silk',
  'fur',
  'thatch',
  'iron',
  'forged_metal',
  'brass',
  'glaze',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '冒险者公会边境悬赏哨棚',
  nameEn: 'Adventurer Guild Frontier Bounty Post',
  lore: '驻扎于边境要道的便携式冒险者公会外勤哨棚：绯红金纹人字帆布顶棚由四角橡木桩与麻绳拉稳，棚下设带公会纹章的登记书桌、插满羊皮纸悬赏令与蜡封的告示木板、精钢兵器架及温暖黄铜挂灯。',
  category: 'furnishing',
  baseClass: 'PlaceableInteriorFurnishingBase',
  functionalSlotType: 'counter',
  polityId: 'marches_ironthorn',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'windward_meadows',
    'steppe_grassland',
    'amber_canyon_badlands',
    'highland_windswept_larch',
    'windmill_terraced_fields',
    'frontier_post_road',
  ]),
  tags: Object.freeze([
    'adventurer_guild',
    'bounty_board',
    'field_post',
    'pavilion',
    'frontier',
    'roadside_encounter',
    'furnishing',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_guild_bounty_board',
    role: 'notice_board',
    position: Object.freeze({ x: -1.15, y: 1.45, z: 0.92 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_guild_posting_desk',
    role: 'shop_counter',
    position: Object.freeze({ x: 0.05, y: 1.05, z: 0.25 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_guild_weapon_stand',
    role: 'weapon_rack',
    position: Object.freeze({ x: 1.25, y: 1.05, z: 0.2 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 4.6,
  depthM: 3.4,
  storeyHeightsM: Object.freeze([3.4]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_guild_posting_desk', offsetM: Object.freeze([0.05, 1.05, 0.25]), widthM: 2.2, heightM: 2.2 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-2.3, -1.7]),
    Object.freeze([2.3, -1.7]),
    Object.freeze([2.3, 1.7]),
    Object.freeze([-2.3, 1.7]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'canopy', materialKey: 'fabric' }),
    Object.freeze({ zone: 'posts', materialKey: 'timber' }),
    Object.freeze({ zone: 'bounty_flyers', materialKey: 'silk' }),
    Object.freeze({ zone: 'weapons', materialKey: 'forged_metal' }),
    Object.freeze({ zone: 'lantern', materialKey: 'brass' }),
  ]),
  fixtureSockets: Object.freeze([]),
  awningClearanceM: 2.25,
});

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** Strictly 6-connected tapered beam. */
function drawBeam6(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.8));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.45) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    if (r <= 0.55) {
      if (g.inBounds(cx, cy, cz)) g.set(cx, cy, cz, evalCol(colFn, cx, cy, cz), matKey);
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.15 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
              g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
            }
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  return {
    oak: paint('timber', 0x6b4628, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.09 }),
    oakDark: paint('timber', 0x3f2918, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    corkBack: paint('endgrain', 0x9b764e, { variance: 0.1 }),
    stone: paint('ashlar', 0x73767b, { plane: 'xz', courseH: 4, blockW: 8, variance: 0.09 }),
    flagstone: paint('ashlar', 0x8a877d, { plane: 'xz', courseH: 4, blockW: 10, variance: 0.08 }),
    shingle: paint('tile', 0x4f3d33, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.09 }),
    crimson: paint('silk', 0x8d1f26, { variance: 0.08 }),
    crimsonDark: paint('silk', 0x67141a, { variance: 0.08 }),
    goldCanvas: paint('silk', 0xc9962e, { variance: 0.07 }),
    creamLiner: paint('plaster', 0xdcd2ba, { plane: 'xz', variance: 0.06 }),
    flyerCream: paint('plaster', 0xe2d5b5, { plane: 'xy', variance: 0.05 }),
    flyerTan: paint('plaster', 0xd0be97, { plane: 'xy', variance: 0.06 }),
    flyerAged: paint('plaster', 0xc3ae86, { plane: 'xy', variance: 0.06 }),
    inkDark: paint('plaster', 0x3a2a20, { plane: 'xy', variance: 0.04 }),
    waxRed: paint('glaze', 0xb32028, { variance: 0.05 }),
    slate: paint('ashlar', 0x2d3238, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 }),
    leather: paint('plaster', 0x5c341f, { plane: 'xy', variance: 0.09 }),
    rope: paint('thatch', 0xb59862, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    iron: paint('metal', 0x353b44, { variance: 0.08 }),
    steel: paint('metal', 0x9aa4b0, { variance: 0.07 }),
    brass: paint('metal', 0xd6a73d, { variance: 0.06 }),
    featherRed: paint('silk', 0xa82e2e, { variance: 0.08 }),
    lanternGlow: (x, y, z) => ((((x + y) & 1) === 0) ? 0xffbb4d : 0xffe89e),
  };
}

/** Draw one parchment bounty flyer pinned to the noticeboard (+Z facing). */
function drawBountyFlyer(g, fx0, fy0, fz, w, h, pal, style = 0) {
  const base = style % 3 === 0 ? pal.flyerCream : style % 3 === 1 ? pal.flyerTan : pal.flyerAged;
  g.box(fx0, fy0, fz, fx0 + w - 1, fy0 + h - 1, fz, base, 'fabric');
  // Top header ink line & horizontal text scribbles
  g.box(fx0 + 1, fy0 + h - 2, fz + 1, fx0 + w - 2, fy0 + h - 2, fz + 1, pal.inkDark, 'fabric');
  if (h >= 9) {
    g.box(fx0 + 1, fy0 + 2, fz + 1, fx0 + w - 3, fy0 + 2, fz + 1, pal.inkDark, 'fabric');
    g.box(fx0 + 1, fy0 + 4, fz + 1, fx0 + w - 2, fy0 + 4, fz + 1, pal.inkDark, 'fabric');
  }
  // Tiny sketched monster emblem in center (crimson/ink silhouette)
  const mx = fx0 + Math.floor(w * 0.5);
  const my = fy0 + Math.floor(h * 0.56);
  const embCol = style % 2 === 0 ? pal.inkDark : pal.crimson;
  g.box(mx - 1, my, fz + 1, mx + 1, my + 1, fz + 1, embCol, style % 2 === 0 ? 'fabric' : 'silk');
  // Brass thumbtack at top center & crimson wax seal at bottom corner!
  g.set(mx, fy0 + h - 1, fz + 1, pal.brass(mx, fy0 + h - 1, fz + 1), 'brass');
  g.set(fx0 + w - 2, fy0 + 1, fz + 1, pal.waxRed(fx0 + w - 2, fy0 + 1, fz + 1), 'glaze');
}

/** Hero Monster Bounty Noticeboard with shingled hood, flyers, dagger & rank slate. */
function buildBountyBoard(g, bx0, yBase, bz, pal) {
  const bw = 42;
  const bx1 = bx0 + bw;
  const midX = Math.round((bx0 + bx1) * 0.5);

  // Heavy oak legs grounded into deck platform with diagonal bracing feet
  g.box(bx0, yBase, bz - 2, bx0 + 3, yBase + 56, bz + 2, pal.oakDark, 'timber');
  g.box(bx1 - 3, yBase, bz - 2, bx1, yBase + 56, bz + 2, pal.oakDark, 'timber');
  drawBeam6(g, [bx0 + 1, yBase + 14, bz], [bx0 + 1, yBase, bz + 7], 1.1, 1.1, pal.oakDark, 'timber');
  drawBeam6(g, [bx1 - 1, yBase + 14, bz], [bx1 - 1, yBase, bz + 7], 1.1, 1.1, pal.oakDark, 'timber');
  drawBeam6(g, [bx0 + 1, yBase + 14, bz], [bx0 + 1, yBase, bz - 7], 1.1, 1.1, pal.oakDark, 'timber');
  drawBeam6(g, [bx1 - 1, yBase + 14, bz], [bx1 - 1, yBase, bz - 7], 1.1, 1.1, pal.oakDark, 'timber');

  // Framed cork backing panel (y = yBase+16 .. yBase+52)
  g.box(bx0 + 2, yBase + 16, bz - 2, bx1 - 2, yBase + 52, bz + 1, pal.corkBack, 'endgrain');
  g.box(bx0 + 2, yBase + 15, bz - 2, bx1 - 2, yBase + 17, bz + 2, pal.oakDark, 'timber');
  g.box(bx0 + 2, yBase + 51, bz - 2, bx1 - 2, yBase + 53, bz + 2, pal.oakDark, 'timber');
  // Brass corner brackets
  for (const x of [bx0 + 2, bx1 - 2]) {
    for (const y of [yBase + 16, yBase + 52]) {
      g.box(x - 1, y - 1, bz + 2, x + 1, y + 1, bz + 2, pal.brass, 'brass');
    }
  }

  // Sloped shingled rain-hood cap crowning noticeboard
  for (let dy = 0; dy <= 5; dy += 1) {
    const zSpan = 6 - Math.round(dy * 0.8);
    g.box(bx0 - 2, yBase + 54 + dy, bz - zSpan, bx1 + 2, yBase + 54 + dy, bz + zSpan, pal.shingle, 'tile');
  }
  g.box(bx0 - 2, yBase + 60, bz - 1, bx1 + 2, yBase + 61, bz + 1, pal.brass, 'brass');

  // 10 layered parchment bounty flyers pinned across +Z board face!
  const flyers = [
    [bx0 + 5, yBase + 38, 7, 10, 0],
    [bx0 + 13, yBase + 37, 8, 11, 1],
    [bx0 + 23, yBase + 39, 7, 9, 2],
    [bx0 + 31, yBase + 36, 7, 12, 3],
    [bx0 + 6, yBase + 24, 8, 11, 4],
    [bx0 + 15, yBase + 26, 6, 9, 5],
    [bx0 + 22, yBase + 22, 9, 12, 6],
    [bx0 + 32, yBase + 23, 6, 10, 7],
    [bx0 + 14, yBase + 18, 7, 7, 8],
    [bx0 + 25, yBase + 35, 5, 6, 9],
  ];
  for (const [fx, fy, fw, fh, st] of flyers) {
    drawBountyFlyer(g, fx, fy, bz + 2, fw, fh, pal, st);
  }
  // Small rank chalk-slate nailed beside upper center (crimson-gold border)
  g.box(midX - 5, yBase + 51, bz + 3, midX + 5, yBase + 56, bz + 3, pal.slate, 'ashlar');
  g.box(midX - 6, yBase + 51, bz + 3, midX - 6, yBase + 56, bz + 3, pal.brass, 'brass');
  g.box(midX + 6, yBase + 51, bz + 3, midX + 6, yBase + 56, bz + 3, pal.brass, 'brass');
  g.box(midX - 3, yBase + 53, bz + 4, midX + 3, yBase + 54, bz + 4, pal.goldCanvas, 'silk');

  // Playful iron dagger stabbed cleanly into upper-right bounty flyer!
  drawBeam6(g, [bx0 + 35, yBase + 44, bz + 3], [bx0 + 38, yBase + 47, bz + 7], 0.65, 0.6, pal.steel, 'forged_metal');
  g.box(bx0 + 37, yBase + 46, bz + 6, bx0 + 39, yBase + 48, bz + 8, pal.brass, 'brass');
}

/** Carved Guild Posting Desk with crest emblem, quest ledger, bell & strongbox. */
function buildPostingDesk(g, x0, yBase, z0, pal) {
  const x1 = x0 + 52;
  const z1 = z0 + 20;
  const yTop = yBase + 27;
  const midX = Math.round((x0 + x1) * 0.5);

  // Heavy paneled oak desk body
  g.box(x0, yBase, z0, x1, yTop - 2, z1, pal.oak, 'timber');
  // Recessed dark timber front decorative panels
  g.box(x0 + 3, yBase + 4, z1, x0 + 18, yTop - 5, z1, pal.oakDark, 'timber');
  g.box(x1 - 18, yBase + 4, z1, x1 - 3, yTop - 5, z1, pal.oakDark, 'timber');
  // Central crimson-and-gold Guild Crest Shield plaque framed in dark iron on desk front
  g.box(midX - 7, yBase + 6, z1 + 1, midX + 7, yTop - 4, z1 + 1, pal.iron, 'iron');
  g.box(midX - 6, yBase + 7, z1 + 1, midX + 6, yTop - 5, z1 + 1, pal.brass, 'brass');
  g.box(midX - 5, yBase + 9, z1 + 1, midX + 5, yTop - 6, z1 + 1, pal.crimson, 'silk');
  g.box(midX - 1, yBase + 10, z1 + 2, midX + 1, yTop - 7, z1 + 2, pal.goldCanvas, 'silk');
  g.box(midX - 3, yTop - 10, z1 + 2, midX + 3, yTop - 9, z1 + 2, pal.goldCanvas, 'silk');
  // Overhanging desk tabletop slab
  g.box(x0 - 2, yTop - 1, z0 - 2, x1 + 2, yTop, z1 + 2, pal.oakDark, 'timber');
  g.box(x0 - 2, yTop, z0 - 2, x1 + 2, yTop, z1 + 2, pal.oak, 'timber');
  // Crimson-gold runner cloth draped across center
  g.box(midX - 9, yTop + 1, z0 - 1, midX + 9, yTop + 1, z1 + 2, pal.crimson, 'silk');
  g.box(midX - 9, yTop - 9, z1 + 3, midX + 9, yTop, z1 + 3, pal.crimson, 'silk');
  g.box(midX - 9, yTop - 10, z1 + 3, midX + 9, yTop - 9, z1 + 3, pal.goldCanvas, 'silk');

  // Open leather-bound quest ledger + inkwell + quill + brass service bell!
  g.box(midX - 7, yTop + 2, z0 + 5, midX + 7, yTop + 2, z0 + 16, pal.leather, 'fur');
  g.box(midX - 6, yTop + 3, z0 + 6, midX - 1, yTop + 3, z0 + 15, pal.flyerCream, 'fabric');
  g.box(midX + 1, yTop + 3, z0 + 6, midX + 6, yTop + 3, z0 + 15, pal.flyerCream, 'fabric');
  g.box(x0 + 8, yTop + 1, z0 + 6, x0 + 11, yTop + 3, z0 + 9, pal.brass, 'brass');
  drawBeam6(g, [x0 + 9, yTop + 3, z0 + 7], [x0 + 12, yTop + 9, z0 + 5], 0.55, 0.55, pal.flyerCream, 'silk');
  // Brass counter bell
  g.ellipsoid(x1 - 10, yTop + 2, z0 + 12, 2.5, 2.0, 2.5, pal.brass, 'brass');
  g.set(x1 - 10, yTop + 4, z0 + 12, pal.iron(x1 - 10, yTop + 4, z0 + 12), 'iron');
  // Stacked sealed parchment contract rolls
  g.box(x1 - 13, yTop + 1, z0 + 3, x1 - 4, yTop + 3, z0 + 6, pal.flyerCream, 'fabric');
  g.box(x1 - 9, yTop + 1, z0 + 4, x1 - 8, yTop + 4, z0 + 5, pal.waxRed, 'glaze');
  // Iron-banded guild lockbox tucked beside right end of desk
  g.box(x1 + 3, yBase, z0 + 2, x1 + 17, yBase + 11, z0 + 14, pal.oakDark, 'timber');
  g.box(x1 + 3, yBase, z0 + 2, x1 + 17, yBase + 11, z0 + 3, pal.iron, 'iron');
  g.box(x1 + 3, yBase, z0 + 13, x1 + 17, yBase + 11, z0 + 14, pal.iron, 'iron');
  g.box(x1 + 9, yBase + 5, z0 + 15, x1 + 11, yBase + 8, z0 + 15, pal.brass, 'brass');
  // Simple clerk stool behind desk
  g.box(midX - 6, yBase, z0 - 15, midX - 4, yBase + 14, z0 - 13, pal.oakDark, 'timber');
  g.box(midX + 4, yBase, z0 - 15, midX + 6, yBase + 14, z0 - 13, pal.oakDark, 'timber');
  g.box(midX - 6, yBase, z0 - 7, midX - 4, yBase + 14, z0 - 5, pal.oakDark, 'timber');
  g.box(midX + 4, yBase, z0 - 7, midX + 6, yBase + 14, z0 - 5, pal.oakDark, 'timber');
  g.box(midX - 8, yBase + 15, z0 - 17, midX + 8, yBase + 17, z0 - 3, pal.oak, 'timber');
}

/** Notched timber weapon stand with greatsword, halberd, round shield & bow + quiver. */
function buildWeaponStand(g, rx0, yBase, rz, pal) {
  const rx1 = rx0 + 34;
  // Base trough & dual vertical A-frame uprights
  g.box(rx0, yBase, rz - 6, rx1, yBase + 3, rz + 6, pal.oakDark, 'timber');
  g.box(rx0, yBase + 3, rz - 2, rx0 + 2, yBase + 36, rz + 2, pal.oakDark, 'timber');
  g.box(rx1 - 2, yBase + 3, rz - 2, rx1, yBase + 36, rz + 2, pal.oakDark, 'timber');
  // Notched horizontal support bars
  g.box(rx0, yBase + 22, rz - 2, rx1, yBase + 25, rz + 2, pal.oak, 'timber');
  g.box(rx0, yBase + 35, rz - 2, rx1, yBase + 37, rz + 2, pal.oak, 'timber');

  // 1. Steel greatsword seated vertically in trough
  const sx = rx0 + 8;
  g.box(sx - 1, yBase + 3, rz - 1, sx + 1, yBase + 32, rz + 1, pal.steel, 'forged_metal');
  g.box(sx - 4, yBase + 32, rz - 1, sx + 4, yBase + 33, rz + 1, pal.brass, 'brass');
  g.box(sx, yBase + 34, rz, sx, yBase + 43, rz, pal.leather, 'fur');
  g.box(sx - 1, yBase + 44, rz - 1, sx + 1, yBase + 45, rz + 1, pal.brass, 'brass');

  // 2. Tall iron-headed guild halberd / polearm
  const hx = rx0 + 18;
  g.box(hx, yBase + 3, rz, hx + 1, yBase + 54, rz + 1, pal.oak, 'timber');
  g.box(hx - 1, yBase + 48, rz - 1, hx + 2, yBase + 56, rz + 1, pal.steel, 'forged_metal');
  g.box(hx + 2, yBase + 47, rz, hx + 6, yBase + 53, rz, pal.steel, 'forged_metal');
  g.box(hx - 1, yBase + 56, rz, hx + 1, yBase + 62, rz, pal.steel, 'forged_metal');
  // Small crimson tassel below halberd blade
  g.box(hx - 2, yBase + 44, rz, hx - 1, yBase + 47, rz + 1, pal.featherRed, 'silk');

  // 3. Strung recurve oak bow resting beside quiver of feathered arrows
  const bx = rx0 + 28;
  drawBeam6(g, [bx, yBase + 4, rz + 1], [bx + 3, yBase + 20, rz + 2], 0.85, 0.9, pal.oak, 'timber');
  drawBeam6(g, [bx + 3, yBase + 20, rz + 2], [bx, yBase + 38, rz + 1], 0.9, 0.85, pal.oak, 'timber');
  strand(g, [[bx, yBase + 4, rz + 1], [bx, yBase + 38, rz + 1]], pal.flyerCream, 0, 'silk');
  // Quiver full of feathered arrows
  g.box(bx - 3, yBase + 3, rz - 4, bx + 1, yBase + 16, rz - 1, pal.leather, 'fur');
  for (const ax of [-2, 0]) {
    g.box(bx + ax, yBase + 16, rz - 2, bx + ax, yBase + 26, rz - 2, pal.oak, 'timber');
    g.box(bx + ax, yBase + 24, rz - 3, bx + ax, yBase + 26, rz - 1, pal.featherRed, 'silk');
  }

  // 4. Crimson-and-gold quartered round buckler shield leaned against front of rack!
  const shX = rx0 + 13;
  const shY = yBase + 14;
  const shZ = rz + 6;
  for (let dy = -9; dy <= 9; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 9.2) continue;
      const isRim = r >= 7.6;
      const isBoss = r <= 2.3;
      const isQuad = (dx >= 0) !== (dy >= 0);
      const col = isRim || isBoss ? pal.brass : isQuad ? pal.crimson : pal.goldCanvas;
      const mat = isRim || isBoss ? 'brass' : 'silk';
      g.set(shX + dx, shY + dy, shZ, col(shX + dx, shY + dy, shZ), mat);
      g.set(shX + dx, shY + dy, shZ - 1, pal.oakDark(shX + dx, shY + dy, shZ - 1), 'timber');
    }
  }
  // Anchor shield foot directly into base trough
  g.box(shX - 4, yBase + 2, shZ - 2, shX + 4, yBase + 5, shZ, pal.oakDark, 'timber');
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Grounded timber plank platform deck (x: 16..142, z: 16..102, y: 0..4) + stone corner plinths
  const px0 = 18;
  const px1 = 140;
  const pz0 = 18;
  const pz1 = 96;
  for (let x = px0; x <= px1; x += 1) {
    for (let z = pz0; z <= pz1; z += 1) {
      g.set(x, 0, z, pal.stone(x, 0, z), 'stone');
      g.set(x, 1, z, pal.stone(x, 1, z), 'stone');
      g.set(x, 2, z, pal.oakDark(x, 2, z), 'timber');
      g.set(x, 3, z, pal.oak(x, 3, z), 'timber');
      g.set(x, 4, z, pal.oak(x, 4, z), 'timber');
    }
  }
  // Front flagstone threshold steps grounded cleanly at y = 0..2
  g.box(CX - 34, 0, pz1 + 1, CX + 34, 2, pz1 + 9, pal.flagstone, 'ashlar');
  g.box(CX - 38, 0, pz1 + 1, CX + 38, 1, pz1 + 12, pal.stone, 'stone');

  // 2. Four sturdy chamfered oak pavilion corner posts + iron base shoes + diagonal knee braces
  const postXs = [px0 + 4, px1 - 4];
  const postZs = [pz0 + 4, pz1 - 4];
  const eaveY = 72;
  for (const x of postXs) {
    for (const z of postZs) {
      // Corner dressed stone plinth pad grounded at y = 0
      g.box(x - 4, 0, z - 4, x + 4, 5, z + 4, pal.stone, 'stone');
      // Iron shoe strap + oak vertical post
      g.box(x - 3, 5, z - 3, x + 3, 9, z + 3, pal.iron, 'iron');
      g.box(x - 2, 9, z - 2, x + 2, eaveY, z + 2, pal.oakDark, 'timber');
      g.box(x - 3, eaveY - 2, z - 3, x + 3, eaveY + 1, z + 3, pal.brass, 'brass');
    }
  }
  // Perimeter top eave ring beams tying all 4 posts cleanly
  g.box(postXs[0] - 2, eaveY - 2, postZs[0] - 2, postXs[1] + 2, eaveY + 1, postZs[0] + 2, pal.oakDark, 'timber');
  g.box(postXs[0] - 2, eaveY - 2, postZs[1] - 2, postXs[1] + 2, eaveY + 1, postZs[1] + 2, pal.oakDark, 'timber');
  g.box(postXs[0] - 2, eaveY - 2, postZs[0] - 2, postXs[0] + 2, eaveY + 1, postZs[1] + 2, pal.oakDark, 'timber');
  g.box(postXs[1] - 2, eaveY - 2, postZs[0] - 2, postXs[1] + 2, eaveY + 1, postZs[1] + 2, pal.oakDark, 'timber');

  // Diagonal corner knee braces framing generous unobstructed front opening
  for (const x of postXs) {
    const dx = x === postXs[0] ? 1 : -1;
    drawBeam6(g, [x, eaveY - 14, postZs[0]], [x + dx * 12, eaveY - 1, postZs[0]], 1.35, 1.35, pal.oakDark, 'timber');
    drawBeam6(g, [x, eaveY - 14, postZs[1]], [x + dx * 12, eaveY - 1, postZs[1]], 1.35, 1.35, pal.oakDark, 'timber');
    for (const z of postZs) {
      const dz = z === postZs[0] ? 1 : -1;
      drawBeam6(g, [x, eaveY - 14, z], [x, eaveY - 1, z + dz * 12], 1.35, 1.35, pal.oakDark, 'timber');
    }
  }

  // 3. Dramatic crimson-and-gold pitched gable canvas canopy (ridge runs along X!)
  const rx0 = px0 - 6;
  const rx1 = px1 + 6;
  const rz0 = pz0 - 6;
  const rz1 = pz1 + 6;
  const ridgeY = 97;
  const spanHalfZ = CZ - rz0;

  // Interior timber ridge beam & gable A-trusses
  g.box(rx0, ridgeY - 3, CZ - 2, rx1, ridgeY - 1, CZ + 2, pal.oakDark, 'timber');
  for (const gx of [postXs[0], CX, postXs[1]]) {
    drawBeam6(g, [gx, eaveY, postZs[0]], [gx, ridgeY - 2, CZ], 1.4, 1.3, pal.oakDark, 'timber');
    drawBeam6(g, [gx, eaveY, postZs[1]], [gx, ridgeY - 2, CZ], 1.4, 1.3, pal.oakDark, 'timber');
    drawBeam6(g, [gx, eaveY + 1, CZ], [gx, ridgeY - 2, CZ], 1.3, 1.3, pal.oakDark, 'timber');
  }

  // Alternating crimson & gold stitched canvas slopes with subtle catenary sag!
  for (let z = rz0; z <= rz1; z += 1) {
    const nz = Math.abs(z - CZ) / Math.max(1, spanHalfZ);
    const sag = Math.sin(nz * Math.PI) * 2.2;
    const roofY = Math.round(ridgeY - nz * (ridgeY - eaveY) - sag);
    for (let x = rx0; x <= rx1; x += 1) {
      const panelIdx = Math.floor((x - rx0) / 14);
      const isGold = (panelIdx & 1) === 1;
      const isSeam = ((x - rx0) % 14) === 0;
      const col = isSeam ? pal.crimsonDark : isGold ? pal.goldCanvas : pal.crimson;
      g.set(x, roofY, z, col(x, roofY, z), isGold ? 'silk' : 'fabric');
      g.set(x, roofY - 1, z, pal.creamLiner(x, roofY - 1, z), 'fabric');
      // Slightly thicken outer eave & ridge rows for clean LOD1 survival
      if (z <= rz0 + 2 || z >= rz1 - 2 || Math.abs(z - CZ) <= 2) {
        g.set(x, roofY + 1, z, col(x, roofY + 1, z), isGold ? 'silk' : 'fabric');
      }
    }
  }
  // Scalloped crimson-and-gold fringed valance skirt overhanging front/rear eaves
  for (let x = rx0; x <= rx1; x += 1) {
    const wave = Math.round(Math.sin((x - rx0) * 0.48) * 1.6);
    const drop = 6 + wave;
    for (const ez of [rz0, rz1]) {
      for (let dy = 0; dy < drop; dy += 1) {
        const y = eaveY + 1 - dy;
        const isTrim = dy >= drop - 2;
        const isGold = (Math.floor((x - rx0) / 14) & 1) === 1;
        const col = isTrim ? pal.goldCanvas : isGold ? pal.goldCanvas : pal.crimson;
        g.set(x, y, ez, col(x, y, ez), 'silk');
      }
    }
  }
  // Side gable triangular crimson-and-gold banners closing upper roof ends
  for (const gx of [rx0 + 4, rx1 - 4]) {
    for (let z = rz0 + 4; z <= rz1 - 4; z += 1) {
      const nz = Math.abs(z - CZ) / Math.max(1, spanHalfZ);
      const topY = Math.round(ridgeY - nz * (ridgeY - eaveY) - Math.sin(nz * Math.PI) * 2.2);
      for (let y = eaveY + 1; y < topY; y += 1) {
        const isGold = Math.abs(z - CZ) < 8 && y > eaveY + 5 && y < topY - 4;
        g.set(gx, y, z, isGold ? pal.goldCanvas(gx, y, z) : pal.crimson(gx, y, z), isGold ? 'silk' : 'fabric');
      }
    }
  }
  // Gilded brass ridge beam + twin taller brass finial spires & waving swallowtail pennants (y = 110 -> 3.44m!)
  g.box(rx0 - 2, ridgeY, CZ - 2, rx1 + 2, ridgeY + 2, CZ + 2, pal.brass, 'brass');
  for (const fx of [rx0 + 4, rx1 - 4]) {
    g.box(fx - 1, ridgeY + 2, CZ - 1, fx + 1, ridgeY + 12, CZ + 1, pal.brass, 'brass');
    g.ellipsoid(fx, ridgeY + 12, CZ, 1.8, 1.8, 1.8, pal.brass, 'brass');
    // Stiff waving crimson-gold guild swallowtail pennant anchored straight into mast
    const dir = fx === rx0 + 4 ? 1 : -1;
    let prevSway = 0;
    for (let i = 1; i <= 16; i += 1) {
      const px = fx + dir * i;
      const sway = Math.round(Math.sin(i * 0.45) * 1.15);
      const zMin = Math.min(prevSway, sway);
      const zMax = Math.max(prevSway, sway);
      for (let dy = -3; dy <= 2; dy += 1) {
        // Swallowtail notch on final 3 columns
        if (i >= 14 && (dy === -1 || dy === 0)) continue;
        const isGold = dy === 0 || dy === -1 || i <= 2;
        for (let oz = zMin; oz <= zMax; oz += 1) {
          g.set(px, ridgeY + 8 + dy, CZ + oz, isGold ? pal.goldCanvas(px, ridgeY, CZ) : pal.crimson(px, ridgeY, CZ), 'silk');
        }
      }
      prevSway = sway;
    }
  }

  // 4. Grounded angled timber tent pegs, brass eave grommets & taut 6-connected guy ropes!
  const pegSpecs = [
    [rx0, rz0, 5, 5],
    [rx1, rz0, 153, 5],
    [rx0, rz1, 5, 113],
    [rx1, rz1, 153, 113],
  ];
  for (const [ex, ez, tx, tz] of pegSpecs) {
    // Brass grommet ring welded cleanly onto outer canopy eave corner
    g.box(ex - 1, eaveY - 2, ez - 1, ex + 1, eaveY, ez + 1, pal.brass, 'brass');
    // Angled heavy oak peg driven into ground y = 0..6
    const dx = Math.sign(tx - ex);
    const dz = Math.sign(tz - ez);
    drawBeam6(g, [tx, 0, tz], [tx + dx * 2, 7, tz + dz * 2], 1.4, 1.25, pal.oakDark, 'timber');
    g.box(tx - 1, 0, tz - 1, tx + 1, 1, tz + 1, pal.iron, 'iron');
    // Taut 6-connected hemp guy-rope descending straight from eave grommet to peg
    strand(g, [[ex, eaveY - 1, ez], [tx + dx, 5, tz + dz]], pal.rope, 0, 'thatch');
  }

  // 5. Rear draped crimson-and-gold Adventurer Guild heraldic banner wall
  const rearZ = postZs[0] + 1;
  for (let x = postXs[0] + 10; x <= postXs[1] - 10; x += 1) {
    for (let y = 18; y <= eaveY - 2; y += 1) {
      const isEdge = x <= postXs[0] + 12 || x >= postXs[1] - 12 || y <= 20;
      const dx = Math.abs(x - CX);
      const dy = Math.abs(y - 46);
      const isDiamond = dx + dy <= 13 && dx + dy >= 10;
      const isSword = (dx <= 1 && dy <= 9) || (dy === 2 && dx <= 5);
      const col = isEdge || isDiamond || isSword ? pal.goldCanvas : pal.crimson;
      g.set(x, y, rearZ, col(x, y, rearZ), 'silk');
    }
  }
  // Anchor rear banner hanging bar cleanly into side posts
  g.box(postXs[0], eaveY - 3, rearZ - 1, postXs[1], eaveY - 1, rearZ + 1, pal.oakDark, 'timber');

  // 6. Hero interior stations: Bounty Noticeboard, Posting Desk, Weapon Stand!
  buildBountyBoard(g, 24, 5, 76, pal);
  buildPostingDesk(g, 52, 5, 36, pal);
  buildWeaponStand(g, 100, 5, 62, pal);

  // 7. Warm brass guild lanterns (front-right corner post bracket + front gable ridge!)
  const lx = postXs[1] + 5;
  const lz = postZs[1] + 7;
  drawBeam6(g, [postXs[1], 62, postZs[1]], [lx, 62, lz], 1.1, 0.95, pal.iron, 'iron');
  drawBeam6(g, [postXs[1], 53, postZs[1]], [postXs[1] + 3, 62, postZs[1] + 4], 0.9, 0.9, pal.iron, 'iron');
  strand(g, [[lx, 62, lz], [lx, 55, lz]], pal.iron, 0, 'iron');
  g.box(lx - 3, 53, lz - 3, lx + 3, 54, lz + 3, pal.brass, 'brass');
  g.box(lx - 2, 46, lz - 2, lx + 2, 52, lz + 2, pal.lanternGlow, 'emissive_rune');
  for (const ox of [-2, 2]) {
    for (const oz of [-2, 2]) {
      g.box(lx + ox, 46, lz + oz, lx + ox, 52, lz + oz, pal.iron, 'iron');
    }
  }
  g.box(lx - 3, 45, lz - 3, lx + 3, 45, lz + 3, pal.brass, 'brass');

  // Second interior warm brass lantern suspended from center truss above posting desk
  strand(g, [[CX, ridgeY - 3, CZ], [CX, 74, CZ]], pal.iron, 0, 'iron');
  g.box(CX - 3, 72, CZ - 3, CX + 3, 73, CZ + 3, pal.brass, 'brass');
  g.box(CX - 2, 65, CZ - 2, CX + 2, 71, CZ + 2, pal.lanternGlow, 'emissive_rune');
  g.box(CX - 3, 64, CZ - 3, CX + 3, 64, CZ + 3, pal.brass, 'brass');

  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.09,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    pruneStats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const pruneStats = g.pruneFloatingVoxels({ policy: 'ground' });
  const handle = finish(entryId, g, ctx, {
    frontageSpec,
    interactionSockets,
    pruneStats,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = (innerCtx = ctx) => buildAtomicBuffers(innerCtx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  frontageSpec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
