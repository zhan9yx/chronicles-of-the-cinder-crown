/**
 * @file src/content/packs/quests_factions/random_encounters_and_copy_audit/p6b_c6_enc_bridge_toll_post.js
 * Pack: pack_c6_random_encounters_and_copy_audit
 * Standalone hard-surface micro-voxel encounter prop:
 * `c6_enc_bridge_toll_post` (断桥税卡 / Broken Bridge Toll Post).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: weathered stone bridge abutment apron, broken left edge blocks and counterweight stone
 *  - timber: dark oak booth corner posts, weatherboard kiosk walls, toll counter, striped lifting boom and catch-post
 *  - tile: sloped dark wood-shingle booth roof with overhanging eaves
 *  - forged_metal: fulcrum pivot yoke, iron boom hinge straps, strongbox bands and lantern bracket
 *  - brass: copper-coin toll strongbox clasps, pivot bolt caps and lantern frame bars
 *  - plaster: pale painted toll-tariff signboard and striped barrier boom bands
 *  - emissive_glow: warm amber guard lantern hanging under the booth eave
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_enc_bridge_toll_post';

const VS = 0.024; // 2.4cm micro-voxel -> ~3.07m W x 2.11m H x 1.73m D
const GRID_W = 132;
const GRID_H = 92;
const GRID_D = 76;
const CZ = 38;

export const spec = Object.freeze({
  id: entryId,
  name: '断桥税卡',
  nameEn: 'Broken Bridge Toll Post',
  lore: '石桥坍了半边，几名自称护路团的披甲汉子支起木栅拦路收修桥铜钱，过往挑夫聚在滩头敢怒不敢言。',
  category: 'prop',
  subCategory: 'encounter_roadblock_toll',
  regionId: 'greyharbor_river_ford',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'timber',
    'tile',
    'forged_metal',
    'brass',
    'plaster',
    'emissive_glow',
  ]),
  tags: Object.freeze(['random_encounter', 'roadblock', 'toll_guard', 'river_crossing']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'encounter_roadblock_toll',
  functionalSlotType: 'encounter_toll_checkpoint',
  socketRole: 'negotiate_bridge_toll',
  actionId: 'negotiate_bridge_toll',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_toll_booth_window',
      role: 'negotiate_bridge_toll',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0, z: 0.96 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0.92, z: 0.48 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0, z: 1.08 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'negotiate_bridge_toll',
      kind: 'control',
      socket: 'sock_toll_booth_window',
      at: Object.freeze([-0.62, 0.92, 0.48]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'toll_tariff_clue',
      kind: 'clue',
      socket: 'sock_toll_booth_window',
      at: Object.freeze([0.46, 0.88, 0.14]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const stoneDark = paint('ashlar', 0x4c5057);
  const stoneMid = paint('ashlar', 0x676c75);
  const stoneLight = paint('ashlar', 0x808691);
  const oakDark = paint('timber', 0x4b2f1c);
  const oakMid = paint('timber', 0x6c472b);
  const oakLight = paint('timber', 0x8a5e3b);
  const shingleDark = paint('tile', 0x3f332c);
  const shingleMid = paint('tile', 0x57463c);
  const ironDark = paint('metal', 0x313942);
  const ironMid = paint('metal', 0x4a5563);
  const brassGold = paint('metal', 0xd4a03e);
  const redStripe = paint('timber', 0xa63329);
  const creamPaint = paint('plaster', 0xe6dcc4);
  const ropeShade = paint('thatch', 0x8d7350);

  // =========================================================================
  // 1. WEATHERED STONE BRIDGE ABUTMENT APRON (y = 0..6)
  // =========================================================================
  g.box(6, 0, 10, 126, 4, 66, stoneDark, 'ashlar');
  for (let sx = 10; sx <= 116; sx += 14) {
    for (let sz = 12; sz <= 56; sz += 13) {
      const sh = ((sx + sz) % 2 === 0) ? stoneMid : stoneLight;
      g.box(sx, 4, sz, Math.min(124, sx + 12), 6, Math.min(64, sz + 11), sh, 'ashlar');
    }
  }
  // Broken bridge parapet stones at rear-left edge
  g.box(6, 6, 10, 26, 16, 17, stoneMid, 'ashlar');
  g.box(8, 16, 11, 18, 22, 16, stoneLight, 'ashlar');
  g.box(26, 6, 10, 36, 11, 16, stoneDark, 'ashlar');

  // =========================================================================
  // 2. TIMBER GUARD TOLL BOOTH WITH COUNTER & SHINGLE ROOF (x = 12..54)
  // =========================================================================
  const bx0 = 12;
  const bx1 = 52;
  const bz0 = 18;
  const bz1 = 56;

  // Raised timber booth deck
  g.box(bx0, 6, bz0, bx1, 9, bz1, oakDark, 'timber');
  // Four corner posts
  for (const [px, pz] of [[bx0, bz0], [bx1 - 3, bz0], [bx0, bz1 - 3], [bx1 - 3, bz1 - 3]]) {
    g.box(px, 9, pz, px + 3, 66, pz + 3, oakDark, 'timber');
  }
  // Solid lower waist walls (y = 9..34) on all 4 sides with horizontal weatherboard relief
  g.box(bx0, 9, bz0, bx1, 34, bz0 + 2, oakMid, 'timber');
  g.box(bx0, 9, bz1 - 2, bx1, 34, bz1, oakMid, 'timber');
  g.box(bx0, 9, bz0, bx0 + 2, 34, bz1, oakMid, 'timber');
  g.box(bx1 - 2, 9, bz0, bx1, 34, bz1, oakMid, 'timber');
  // Upper solid rear & left walls (y = 35..64), open front & right observation windows
  g.box(bx0, 35, bz0, bx1, 64, bz0 + 2, oakMid, 'timber');
  g.box(bx0, 35, bz0, bx0 + 2, 64, bz1, oakMid, 'timber');
  // Front toll-collection counter ledge (y = 33..36, protruding to z = 60)
  g.box(bx0 - 2, 33, bz1 - 3, bx1 + 2, 36, bz1 + 4, oakLight, 'timber');
  // Brass-banded copper-coin toll strongbox & ledger on the counter
  g.box(bx0 + 6, 37, bz1 - 4, bx0 + 18, 44, bz1 + 2, oakDark, 'timber');
  g.box(bx0 + 6, 40, bz1 - 4, bx0 + 18, 41, bz1 + 3, ironDark, 'forged_metal');
  g.box(bx0 + 11, 39, bz1 + 2, bx0 + 13, 42, bz1 + 3, brassGold, 'brass');
  // Toll ledger sheet beside strongbox
  g.box(bx0 + 23, 37, bz1 - 3, bx0 + 34, 38, bz1 + 3, creamPaint, 'plaster');

  // Sloped timber shingle gable roof with overhanging eaves (y = 64..88)
  for (let step = 0; step <= 20; step++) {
    const ry = 65 + step;
    const zMin = bz0 - 6 + step;
    const zMax = bz1 + 6 - step;
    if (zMin <= zMax) {
      const sh = step % 3 === 0 ? shingleMid : shingleDark;
      g.box(bx0 - 6, ry, zMin, bx1 + 6, ry + 1, zMax, sh, 'tile');
    }
  }
  // Roof ridge beam & decorative finials
  g.box(bx0 - 7, 84, CZ - 2, bx1 + 7, 87, CZ + 2, oakDark, 'timber');
  g.box(bx0 - 8, 85, CZ - 1, bx0 - 6, 89, CZ + 1, ironMid, 'forged_metal');
  g.box(bx1 + 6, 85, CZ - 1, bx1 + 8, 89, CZ + 1, ironMid, 'forged_metal');

  // Hanging warm amber guard lantern under the front-right roof eave
  g.box(bx1 - 4, 58, bz1 + 2, bx1 - 2, 66, bz1 + 4, ironDark, 'forged_metal');
  g.box(bx1 - 6, 56, bz1, bx1, 58, bz1 + 6, ironDark, 'forged_metal');
  g.box(bx1 - 6, 46, bz1, bx1, 48, bz1 + 6, ironDark, 'forged_metal');
  for (const [lx, lz] of [[bx1 - 5, bz1 + 1], [bx1 - 1, bz1 + 1], [bx1 - 5, bz1 + 5], [bx1 - 1, bz1 + 5]]) {
    g.box(lx, 48, lz, lx, 56, lz, brassGold, 'brass');
  }
  g.box(bx1 - 4, 48, bz1 + 2, bx1 - 2, 56, bz1 + 4, 0xff9f1c, 'emissive_glow');
  g.box(bx1 - 3, 50, bz1 + 3, bx1 - 3, 54, bz1 + 3, 0xffe680, 'emissive_glow');

  // =========================================================================
  // 3. COUNTERWEIGHTED LIFTING TOLL BOOM BARRIER & CATCH POST (x = 52..126)
  // =========================================================================
  // Heavy iron-bolted fulcrum pivot post (x = 60..66)
  g.box(58, 6, CZ - 5, 68, 12, CZ + 5, stoneDark, 'ashlar');
  g.box(60, 12, CZ - 4, 66, 46, CZ + 4, oakDark, 'timber');
  g.box(59, 34, CZ - 5, 67, 42, CZ + 5, ironDark, 'forged_metal');
  g.box(62, 37, CZ - 6, 64, 39, CZ + 6, brassGold, 'brass');

  // Right notched catch-post (x = 116..122)
  g.box(114, 6, CZ - 5, 124, 12, CZ + 5, stoneDark, 'ashlar');
  g.box(116, 12, CZ - 3, 122, 42, CZ + 3, oakDark, 'timber');
  g.clearBox(117, 36, CZ - 2, 121, 43, CZ + 2);
  g.box(115, 34, CZ - 4, 123, 36, CZ + 4, ironMid, 'forged_metal');

  // Red-and-cream striped lifting barrier boom pole spanning x = 44..125 at y = 36..41
  for (let x = 44; x <= 125; x++) {
    const isRed = Math.floor(x / 8) % 2 === 0;
    const sh = x < 60 ? oakMid : (isRed ? redStripe : creamPaint);
    const mat = x < 60 ? 'timber' : (isRed ? 'timber' : 'plaster');
    g.box(x, 37, CZ - 2, x, 40, CZ + 2, sh, mat);
  }
  // Stone-weighted timber counterweight box bolted on the left tail of the boom (x = 42..54)
  g.box(42, 32, CZ - 5, 54, 44, CZ + 5, oakDark, 'timber');
  g.box(44, 34, CZ - 4, 52, 42, CZ + 4, stoneMid, 'ashlar');
  g.box(42, 37, CZ - 6, 54, 39, CZ + 6, ironDark, 'forged_metal');

  // Hanging wooden toll-tariff notice plaque suspended beneath the barrier boom (x = 76..102, y = 21..35)
  g.box(76, 21, CZ - 1, 102, 35, CZ + 1, oakDark, 'timber');
  g.box(78, 23, CZ - 2, 100, 33, CZ + 2, creamPaint, 'plaster');
  for (let i = 0; i < 2; i++) {
    strand(g, [[80 + i, 29 + i, CZ + 2 + i], [98 - i, 29 + i, CZ + 2 + i], [98 - i, 31 - i, CZ + 2 + i], [80 + i, 31 - i, CZ + 2 + i], [80 + i, 29 + i, CZ + 2 + i]], redStripe, 0, 'timber');
    strand(g, [[80 + i, 25 + i, CZ + 2 + i], [94 - i, 25 + i, CZ + 2 + i], [94 - i, 26 - i, CZ + 2 + i], [80 + i, 26 - i, CZ + 2 + i], [80 + i, 25 + i, CZ + 2 + i]], oakDark, 0, 'timber');
  }
  strand(g, [[80, 37, CZ], [80, 35, CZ]], ironDark, 0, 'forged_metal');
  strand(g, [[98, 37, CZ], [98, 35, CZ]], ironDark, 0, 'forged_metal');

  // Pull-down hemp rope tied to right end of boom
  strand(g, [[118, 37, CZ + 3], [116, 24, CZ + 6], [118, 13, CZ + 4]], ropeShade, 1, 'fabric');

  g.pruneFloatingVoxels?.({ policy: 'ground' });
  effectiveCtx?.inspectGrid?.(g, 'root');

  const handle = finish(targetId, g, effectiveCtx, {
    spec,
    propMeta,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    groundOffsetY: 0,
  });
  handle.spec = spec;
  handle.propMeta = propMeta;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.groundOffsetY = 0;
  return handle;
}

export const buildVisual = build;
export default build;
