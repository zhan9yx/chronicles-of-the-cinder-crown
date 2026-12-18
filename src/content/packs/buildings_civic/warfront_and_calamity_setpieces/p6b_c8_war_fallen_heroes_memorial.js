/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p6b_c8_war_fallen_heroes_memorial.js
 * Pack: pack_c8_warfront_and_calamity_setpieces
 * Standalone hard-surface micro-voxel prop:
 * `c8_war_fallen_heroes_memorial` (阵亡英雄纪念碑 / Fallen Heroes Memorial).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: 3-tier warm-white granite & marble memorial dais, corner bollards, tapered pale-marble obelisk stele
 *  - brass / forged_metal: obelisk olive finial, carved heater-shield crest, eternal lantern housings, resting defender's steel helm
 *  - thatch: woven wheat-ear tribute bouquets & olive-branch relief garlands
 *  - fabric: crimson & pale-lavender memorial ribbons binding the bouquets
 *  - emissive_glow: recessed eternal-candle niche and twin front vigil lanterns
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_fallen_heroes_memorial';

const VS = 0.015; // 1.5cm micro-voxel -> ~1.41m x 2.24m x 1.35m marble memorial obelisk
const GRID_W = 118;
const GRID_H = 150;
const GRID_D = 114;
const CX = 59;
const CZ = 54;

export const spec = Object.freeze({
  id: entryId,
  name: '阵亡英雄纪念碑',
  nameEn: 'Fallen Heroes Memorial',
  category: 'prop',
  subCategory: 'warfront_memorial_prop',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'brass',
    'forged_metal',
    'thatch',
    'fabric',
    'emissive_glow',
  ]),
  tags: Object.freeze(['warfront', 'memorial', 'obelisk', 'eternal_flame', 'tribute']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'warfront_memorial_prop',
  functionalSlotType: 'warfront_memorial_stele',
  socketRole: 'pay_tribute',
  actionId: 'salute_fallen_heroes',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_memorial_front',
      role: 'pay_tribute',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.08 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.48, z: 0.54 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.18 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'salute_fallen_heroes',
      kind: 'clue',
      socket: 'sock_memorial_front',
      at: Object.freeze([0, 0.72, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'eternal_vigil_candle',
      kind: 'light',
      socket: 'sock_memorial_front',
      at: Object.freeze([0, 0.68, 0.16]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});

  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const warmFlagstone = paint('ashlar', 0x7d7a74);
  const marbleFlagstone = paint('ashlar', 0xbab6ad);
  const warmLimestone = paint('ashlar', 0xd1cab9);
  const paleMarble = paint('ashlar', 0xe8e4db);
  const chalkWhite = paint('plaster', 0xf4f1ea);
  const agedBronze = paint('metal', 0x8f6b33);
  const chasedBrass = paint('metal', 0xd9a846);
  const brightSteel = paint('metal', 0x9aa6b8);
  const wheatBundle = paint('thatch', 0xd6b05c);
  const oliveGreen = paint('thatch', 0x456e48);
  const crimsonRibbon = paint('silk', 0x9e302c);
  const paleLavender = paint('silk', 0xb39bc4);

  // =========================================================================
  // 1. THREE-TIER GRANITE & MARBLE MEMORIAL DAIS WITH CORNER BOLLARDS (y = 0..30)
  // =========================================================================
  g.box(12, 0, 12, 106, 7, 102, warmFlagstone, 'ashlar');
  g.box(16, 7, 16, 102, 9, 98, chalkWhite, 'plaster');
  g.box(20, 7, 20, 98, 15, 92, marbleFlagstone, 'ashlar');
  g.box(28, 15, 26, 90, 23, 82, paleMarble, 'ashlar');

  for (const bx of [23, 95]) {
    for (const bz of [23, 89]) {
      g.box(bx - 3, 15, bz - 3, bx + 3, 27, bz + 3, warmLimestone, 'ashlar');
      g.box(bx - 2, 27, bz - 2, bx + 2, 30, bz + 2, paleMarble, 'ashlar');
    }
  }

  // =========================================================================
  // 2. TAPERED PALE-MARBLE OBELISK STELE, HEATER-SHIELD CREST & FINIAL (y = 23..149)
  // =========================================================================
  g.box(CX - 21, 23, CZ - 15, CX + 21, 33, CZ + 15, warmLimestone, 'ashlar');
  for (let y = 33; y <= 132; y += 1) {
    const t = (y - 33) / 99;
    const hw = Math.round(17 - t * 6);
    const hd = Math.round(11 - t * 4);
    g.box(CX - hw, y, CZ - hd, CX + hw, y, CZ + hd, paleMarble, 'ashlar');
    if (y === 64 || y === 108) {
      g.box(CX - hw - 1, y, CZ - hd - 1, CX + hw + 1, y + 2, CZ + hd + 1, warmLimestone, 'ashlar');
    }
  }
  // Pyramidal obelisk apex & chased-brass olive finial
  for (let dy = 0; dy <= 13; dy += 1) {
    const r = Math.max(1, 11 - Math.floor(dy * 0.8));
    const rz = Math.max(1, 7 - Math.floor(dy * 0.5));
    g.box(CX - r, 133 + dy, CZ - rz, CX + r, 133 + dy, CZ + rz, paleMarble, 'ashlar');
  }
  g.box(CX - 2, 146, CZ - 2, CX + 2, 149, CZ + 2, chasedBrass, 'brass');

  // Front carved defender's heater-shield & olive-branch relief crest
  g.box(CX - 9, 80, CZ + 10, CX + 9, 100, CZ + 12, warmLimestone, 'ashlar');
  g.box(CX - 6, 83, CZ + 12, CX + 6, 97, CZ + 13, chasedBrass, 'brass');
  strand(g, [[CX - 10, 77, CZ + 12], [CX - 4, 83, CZ + 13], [CX - 8, 93, CZ + 13]], oliveGreen, 1, 'thatch');
  strand(g, [[CX + 10, 77, CZ + 12], [CX + 4, 83, CZ + 13], [CX + 8, 93, CZ + 13]], oliveGreen, 1, 'thatch');

  // =========================================================================
  // 3. RECESSED ETERNAL-CANDLE NICHE, BOUQUETS, VIGIL LANTERNS & SALUTING HELM
  // =========================================================================
  g.clearBox(CX - 6, 36, CZ + 6, CX + 6, 54, CZ + 13);
  g.box(CX - 7, 54, CZ + 8, CX + 7, 57, CZ + 13, warmLimestone, 'ashlar');
  g.box(CX - 2, 36, CZ + 8, CX + 2, 44, CZ + 11, chalkWhite, 'plaster');
  g.box(CX - 2, 44, CZ + 8, CX + 2, 50, CZ + 11, 0xffcf62, 'emissive_glow');

  // Hand-woven wheat-ear & wildflower bouquets on front step
  for (const ox of [-15, 0, 15]) {
    strand(g, [[CX + ox - 5, 24, 72], [CX + ox + 4, 26, 84]], wheatBundle, 2, 'thatch');
    strand(g, [[CX + ox - 2, 25, 76], [CX + ox + 3, 27, 81]], oliveGreen, 1, 'thatch');
    g.box(
      CX + ox - 2,
      26,
      78,
      CX + ox + 2,
      28,
      82,
      ox === 0 ? crimsonRibbon : paleLavender,
      'fabric',
    );
  }
  // Twin bronze vigil lanterns flanking the front dais
  for (const lx of [34, 84]) {
    g.box(lx - 3, 23, 73, lx + 3, 26, 79, agedBronze, 'brass');
    g.box(lx - 2, 26, 74, lx + 2, 32, 78, 0xffc654, 'emissive_glow');
    g.box(lx - 3, 32, 73, lx + 3, 35, 79, agedBronze, 'brass');
  }

  // Resting defender's steel & brass saluting helm on the right plinth step
  lathe(g, 82, 56, [[23, 7], [28, 7], [33, 5], [36, 2]], brightSteel, 'forged_metal');
  g.box(79, 25, 62, 85, 32, 64, chasedBrass, 'brass');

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
