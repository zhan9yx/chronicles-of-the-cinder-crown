/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p6b_c8_war_ash_quarantine_barrier.js
 * Pack: pack_c8_warfront_and_calamity_setpieces
 * Standalone hard-surface micro-voxel calamity-tide prop:
 * `c8_war_ash_quarantine_barrier` (灰烬隔离栏 / Cinder Ash Quarantine Barrier).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: cinder-dusted cobblestone verge and weighted hem stones
 *  - fabric: lime-dusted burlap quarantine sandbag wall and draped damp dust-filter cloths
 *  - timber: sturdy oak barrier posts, hazard-striped wooden rails, diagonal braces and warning signboard
 *  - forged_metal: bolted iron post base shoes, post caps, rail strap brackets and lantern hanger
 *  - brass: lantern cage bars, signboard corner rivets and hazard plaque trim
 *  - plaster: pale painted quarantine signboard face with directional detour arrow
 *  - emissive_glow: warm amber quarantine warning beacon lantern mounted on the right post
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_ash_quarantine_barrier';

const VS = 0.022; // 2.2cm micro-voxel -> ~2.68m W x 1.63m H x 1.36m D
const GRID_W = 124;
const GRID_H = 76;
const GRID_D = 64;
const CZ = 32;

export const spec = Object.freeze({
  id: entryId,
  name: '灰烬隔离栏',
  nameEn: 'Cinder Ash Quarantine Barrier',
  lore: '涂刷醒目黄黑警示漆的木栅栏连着石灰麻袋墙，栏上挂着防尘湿布与木牌，引导行人绕开落灰洼地。',
  category: 'prop',
  subCategory: 'calamity_quarantine_barrier',
  eventTrack: 'calamity_tide',
  civilianAidActionTag: 'hang_fresh_damp_filter_cloths',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'fabric',
    'timber',
    'forged_metal',
    'brass',
    'plaster',
    'emissive_glow',
  ]),
  tags: Object.freeze(['c8', 'calamity_tide', 'quarantine_barrier', 'public_safety']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'calamity_quarantine_barrier',
  functionalSlotType: 'calamity_quarantine_barrier',
  socketRole: 'hang_fresh_damp_filter_cloths',
  actionId: 'hang_fresh_damp_filter_cloths',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_quarantine_cloth_rail',
      role: 'hang_fresh_damp_filter_cloths',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 1.04, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.25, y: 0, z: 0.92 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'hang_fresh_damp_filter_cloths',
      kind: 'control',
      socket: 'sock_quarantine_cloth_rail',
      at: Object.freeze([-0.25, 1.04, 0.14]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'quarantine_sign_clue',
      kind: 'clue',
      socket: 'sock_quarantine_cloth_rail',
      at: Object.freeze([0.54, 1.08, 0.16]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function drawLimeBag(g, cx, y0, cz, rx, ry, rz, shade) {
  for (let y = y0; y <= y0 + ry * 2; y++) {
    const ny = (y - (y0 + ry)) / (ry + 0.35);
    for (let x = cx - rx; x <= cx + rx; x++) {
      const nx = (x - cx) / (rx + 0.35);
      for (let z = cz - rz; z <= cz + rz; z++) {
        const nz = (z - cz) / (rz + 0.35);
        if (nx * nx * 0.85 + ny * ny * 1.1 + nz * nz * 0.95 <= 1.0) {
          g.set(x, y, z, shade(x, y, z), 'fabric');
        }
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const ashStone = paint('ashlar', 0x52565e);
  const ashLight = paint('ashlar', 0x70757d);
  const limeBagLight = paint('silk', 0xd6d1c4);
  const limeBagMid = paint('silk', 0xc0bab0);
  const oakDark = paint('timber', 0x4e331e);
  const oakMid = paint('timber', 0x6b472b);
  const hazardYellow = paint('timber', 0xeab308);
  const hazardBlack = paint('timber', 0x22252a);
  const ironDark = paint('metal', 0x353d47);
  const ironMid = paint('metal', 0x4d5866);
  const brassGold = paint('metal', 0xd4a03e);
  const clothPale = paint('silk', 0xdce4ea);
  const clothDamp = paint('silk', 0xb6c4ce);
  const signBoard = paint('plaster', 0xe6dcc4);
  const ropeShade = paint('thatch', 0x8e7654);

  // =========================================================================
  // 1. GROUNDED ASH-DUSTED COBBLESTONE VERGE & LIME SANDBAG WALL (y = 0..22)
  // =========================================================================
  g.box(6, 0, CZ - 16, 118, 2, CZ + 16, ashStone, 'ashlar');
  g.box(8, 2, CZ - 14, 116, 3, CZ + 14, ashLight, 'ashlar');

  // Stacked lime-dusted burlap sandbag wall on left & along rear/front base
  const limeBags = [
    [15, 2, CZ + 7, 8, 4, 5, limeBagLight],
    [31, 2, CZ + 8, 8, 4, 5, limeBagMid],
    [47, 2, CZ + 7, 8, 4, 5, limeBagLight],
    [22, 9, CZ + 7, 8, 4, 4, limeBagMid],
    [38, 9, CZ + 7, 8, 4, 4, limeBagLight],
    [29, 15, CZ + 7, 7, 3, 4, limeBagLight],
    [16, 2, CZ - 7, 8, 4, 5, limeBagMid],
    [33, 2, CZ - 8, 8, 4, 5, limeBagLight],
    [50, 2, CZ - 7, 8, 4, 5, limeBagMid],
    [76, 2, CZ - 7, 8, 4, 5, limeBagLight],
    [94, 2, CZ - 7, 8, 4, 5, limeBagMid],
    [24, 9, CZ - 7, 8, 3, 4, limeBagLight],
    [42, 9, CZ - 7, 8, 3, 4, limeBagMid],
  ];
  for (const [bx, by, bz, rx, ry, rz, sh] of limeBags) {
    drawLimeBag(g, bx, by, bz, rx, ry, rz, sh);
  }

  // =========================================================================
  // 2. THREE HEAVY OAK BARRIER POSTS WITH IRON BASE SHOES & CAPS (y = 2..62)
  // =========================================================================
  const postXs = [16, 62, 108];
  for (let i = 0; i < postXs.length; i++) {
    const px = postXs[i];
    const topY = i === 2 ? 62 : 56;
    // Iron bolted base shoe
    g.box(px - 4, 2, CZ - 5, px + 4, 8, CZ + 5, ironDark, 'forged_metal');
    g.box(px - 5, 2, CZ - 6, px + 5, 4, CZ + 6, ironMid, 'forged_metal');
    // Sturdy dark oak timber post
    g.box(px - 3, 8, CZ - 3, px + 3, topY, CZ + 3, oakDark, 'timber');
    // Iron post cap & brass bolt rivets
    g.box(px - 4, topY, CZ - 4, px + 4, topY + 2, CZ + 4, ironMid, 'forged_metal');
    g.box(px - 2, topY + 2, CZ - 2, px + 2, topY + 3, CZ + 2, ironDark, 'forged_metal');
    g.set(px - 4, 6, CZ + 5, brassGold(px - 4, 6, CZ + 5), 'brass');
    g.set(px + 4, 6, CZ + 5, brassGold(px + 4, 6, CZ + 5), 'brass');
  }

  // =========================================================================
  // 3. HAZARD YELLOW/BLACK STRIPED TIMBER RAILS & DIAGONAL BRACES
  // =========================================================================
  const railBands = [
    [24, 32],
    [42, 50],
  ];
  for (const [ry0, ry1] of railBands) {
    for (let x = 12; x <= 112; x++) {
      for (let y = ry0; y <= ry1; y++) {
        // Bold 45-degree yellow & charcoal-black hazard stripes
        const stripe = Math.floor((x + y) / 7) % 2 === 0;
        const sh = stripe ? hazardYellow : hazardBlack;
        g.set(x, y, CZ - 2, sh(x, y, CZ - 2), 'timber');
        g.set(x, y, CZ - 1, sh(x, y, CZ - 1), 'timber');
        g.set(x, y, CZ, oakMid(x, y, CZ), 'timber');
        g.set(x, y, CZ + 1, sh(x, y, CZ + 1), 'timber');
        g.set(x, y, CZ + 2, sh(x, y, CZ + 2), 'timber');
      }
    }
    // Iron mounting strap brackets at each post
    for (const px of postXs) {
      g.box(px - 4, ry0 - 1, CZ - 3, px + 4, ry1 + 1, CZ + 3, ironDark, 'forged_metal');
      g.box(px - 1, ry0 + 2, CZ + 3, px + 1, ry1 - 2, CZ + 4, brassGold, 'brass');
    }
  }

  // Diagonal timber X-bracing between middle & right posts
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const bx = Math.round(66 + 38 * t);
    const by1 = Math.round(12 + 30 * t);
    const by2 = Math.round(42 - 30 * t);
    g.box(bx, by1, CZ - 1, bx + 2, by1 + 2, CZ + 1, oakMid, 'timber');
    g.box(bx, by2, CZ - 1, bx + 2, by2 + 2, CZ + 1, oakMid, 'timber');
  }

  // =========================================================================
  // 4. DRAPED DAMP DUST-FILTER CLOTHS ON LEFT-CENTER RAIL (x = 26..56)
  // =========================================================================
  const clothSpans = [
    [27, 40, 22],
    [43, 55, 25],
  ];
  for (const [cx0, cx1, dropY] of clothSpans) {
    // Draped over the top rail (y = 51) and hanging down both front & back
    for (let x = cx0; x <= cx1; x++) {
      const pleat = Math.round(Math.sin((x - cx0) * 0.75) * 1.1);
      g.box(x, 50, CZ - 3, x, 52, CZ + 3, clothPale, 'fabric');
      // Front hanging sheet
      for (let y = dropY; y <= 50; y++) {
        const zFront = CZ + 3 + (y < 42 ? pleat : 0);
        const sh = (y < dropY + 7 || (x + y) % 5 === 0) ? clothDamp : clothPale;
        g.set(x, y, zFront, sh(x, y, zFront), 'fabric');
        g.set(x, y, zFront + 1, sh(x, y, zFront + 1), 'fabric');
      }
      // Rear hanging tail (shorter)
      for (let y = dropY + 8; y <= 50; y++) {
        g.set(x, y, CZ - 3, clothDamp(x, y, CZ - 3), 'fabric');
      }
    }
  }
  // Wooden utility bucket with dry folded spare filter cloths beside center post (no static water)
  lathe(g, 62, CZ + 10, [
    [3, 5.2],
    [9, 6.0],
    [14, 6.8],
  ], oakMid, 'timber');
  g.clearBox(58, 9, CZ + 6, 66, 15, CZ + 14);
  g.box(58, 10, CZ + 7, 66, 15, CZ + 13, clothPale, 'fabric');
  g.box(60, 14, CZ + 8, 65, 16, CZ + 12, clothDamp, 'fabric');

  // =========================================================================
  // 5. QUARANTINE WARNING SIGNBOARD & AMBER BEACON LANTERN (x = 72..114)
  // =========================================================================
  // Framed detour signboard hung on right-center section (x = 72..98, y = 34..54, z = CZ + 3..5)
  g.box(72, 34, CZ + 3, 98, 54, CZ + 5, oakDark, 'timber');
  g.box(74, 36, CZ + 4, 96, 52, CZ + 6, signBoard, 'plaster');
  // Charcoal-black directional detour arrow & ash-warning bar on signboard
  g.box(77, 43, CZ + 6, 91, 45, CZ + 6, hazardBlack, 'timber');
  g.box(88, 41, CZ + 6, 90, 47, CZ + 6, hazardBlack, 'timber');
  g.box(90, 42, CZ + 6, 93, 46, CZ + 6, hazardBlack, 'timber');
  g.box(77, 38, CZ + 6, 93, 39, CZ + 6, hazardYellow, 'timber');
  // Brass signboard corner rivets
  for (const [rx, ry] of [[73, 35], [97, 35], [73, 53], [97, 53]]) {
    g.set(rx, ry, CZ + 6, brassGold(rx, ry, CZ + 6), 'brass');
  }

  // Hanging iron bracket & warm amber quarantine beacon lantern on right post (x = 108..118, y = 52..72)
  g.box(108, 62, CZ - 1, 110, 72, CZ + 1, ironDark, 'forged_metal');
  g.box(108, 70, CZ - 1, 118, 72, CZ + 1, ironDark, 'forged_metal');
  g.box(116, 66, CZ - 1, 118, 70, CZ + 1, ironMid, 'forged_metal');
  // Lantern hood & base
  g.box(113, 64, CZ - 4, 121, 66, CZ + 4, ironDark, 'forged_metal');
  g.box(113, 53, CZ - 4, 121, 55, CZ + 4, ironDark, 'forged_metal');
  for (const [lx, lz] of [[114, CZ - 3], [120, CZ - 3], [114, CZ + 3], [120, CZ + 3]]) {
    g.box(lx, 55, lz, lx, 64, lz, brassGold, 'brass');
  }
  g.box(115, 55, CZ - 2, 119, 64, CZ + 2, 0xff9f1c, 'emissive_glow');
  g.box(116, 57, CZ - 1, 118, 62, CZ + 1, 0xffe680, 'emissive_glow');

  // Rope cord tying left & center posts across top
  strand(g, [[19, 54, CZ + 2], [39, 51, CZ + 2], [59, 54, CZ + 2]], ropeShade, 1, 'fabric');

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
