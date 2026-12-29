/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/p6a_c4_as_staff_astral_cartographer_scribe.js
 * Phase 6 (Wave P6A12) Pure-Deterministic Hard-Voxel Prop Module:
 * `c4_as_staff_astral_cartographer_scribe` (星界制图书记官星盘书案 / Astral Cartographer Scribe Desk).
 * Pack: `pack_c4_culture_astral_order_scriptorium_sanctuary`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_as_staff_astral_cartographer_scribe';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c4_culture_astral_order_scriptorium_sanctuary',
  name: '星界制图书记官星盘书案',
  nameEn: 'Astral Cartographer Scribe Desk',
  lore: '星界修会圣典馆制图书记官专用的靛绒镶边雪松星图长案，左侧大理石基座立起多层黄铜浑天仪星盘，桌面展陈缀有星轨金点的羊皮星图、铜圆规、观星筒与星典书架。',
  category: 'prop',
  functionalSlotType: 'astral_cartography_desk',
  interactionPurpose: 'study_astral_star_charts_and_armillary',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['culture', 'astral_order', 'cartographer', 'astrolabe', 'desk', 'prop', 'c4', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 62;  // 1.9375m width
const GRID_H = 58;  // 1.8125m height
const GRID_D = 46;  // 1.4375m depth
const CX = 31;
const CZ = 23;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_star_chart","kind":"text","socket":"sock_astral_desk_front","at":[0,0.94,0.08]}),
    Object.freeze({"id":"interact_armillary_sphere","kind":"control","socket":"sock_astral_desk_front","at":[-0.52,1.32,-0.18]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'indoor_floor',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.86, depth: 1.32, height: 1.72 }),
  semanticMaterialCategory: 'timber_and_brass',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_astral_desk_front',
      role: 'study',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.05 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
    }),
  ]),
});

function drawLineVoxel(g, x0, y0, z0, x1, y1, z1, r, col, mat) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.8));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    const z = Math.round(z0 + (z1 - z0) * t);
    if (r <= 0) {
      g.box(x, y, z, x, y, z, col, mat);
    } else {
      g.box(x - r, y - r, z - r, x + r, y + r, z + r, col, mat);
    }
  }
}

export function buildAstralCartographerScribe(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const cedarDark = paint('timber', 0x453127); // semantic: timber
  const cedarWarm = paint('timber', 0x6e4f3a); // semantic: timber
  const marblePale = paint('ashlar', 0xd4d0c5); // semantic: ashlar
  const velvetIndigo = paint('silk', 0x223052); // semantic: fabric
  const parchment = paint('plaster', 0xe3d6b8); // semantic: plaster
  const quillWhite = paint('feather', 0xebe6da); // semantic: fabric
  const codexBlue = paint('fur', 0x253863); // semantic: leather
  const brassGold = paint('metal', 0xd6a847); // semantic: brass
  const brassAged = paint('metal', 0x99732b); // semantic: brass
  const ironDark = paint('metal', 0x262b36); // semantic: forged_metal
  const starGlow = 0xffd56e; // semantic: emissive_rune

  // 1. Fluted cedar scriptorium drafting table grounded on 4 brass-shod legs (Y = 0..27)
  const x0 = CX - 27;
  const x1 = CX + 27;
  const z0 = CZ - 16;
  const z1 = CZ + 16;

  for (const lx of [x0 + 2, x1 - 2]) {
    for (const lz of [z0 + 2, z1 - 2]) {
      g.box(lx - 2, 0, lz - 2, lx + 2, 3, lz + 2, brassAged, 'brass');
      g.box(lx - 2, 3, lz - 2, lx + 2, 24, lz + 2, cedarDark, 'timber');
    }
  }
  // Lower H-stretcher & rolled star-chart scroll shelf (Y = 7..13)
  g.box(x0 + 2, 7, z0 + 2, x0 + 4, 9, z1 - 2, cedarDark, 'timber');
  g.box(x1 - 4, 7, z0 + 2, x1 - 2, 9, z1 - 2, cedarDark, 'timber');
  g.box(x0 + 2, 7, CZ - 5, x1 - 2, 9, CZ + 5, cedarWarm, 'timber');
  // 4 rolled celestial scroll tubes resting cleanly on lower shelf
  for (const sz of [CZ - 3, CZ, CZ + 3]) {
    g.box(x0 + 9, 10, sz - 1, x1 - 9, 12, sz + 1, parchment, 'plaster');
    g.box(x0 + 9, 10, sz - 1, x0 + 10, 12, sz + 1, brassGold, 'brass');
    g.box(x1 - 10, 10, sz - 1, x1 - 9, 12, sz + 1, brassGold, 'brass');
  }

  // Apron frame with brass celestial ornament plaques (Y = 21..25)
  g.box(x0 + 2, 21, z0 + 2, x1 - 2, 25, z1 - 2, cedarDark, 'timber');
  g.clearBox(x0 + 5, 21, z0 + 5, x1 - 5, 24, z1 - 5);
  for (const px of [CX - 14, CX, CX + 14]) {
    g.box(px - 2, 22, z1 - 1, px + 2, 24, z1 - 1, brassGold, 'brass');
  }

  // Molded desktop with inlaid indigo velvet drafting surface & brass border trim (Y = 25..29)
  g.box(x0, 25, z0, x1, 28, z1, cedarWarm, 'timber');
  g.box(x0 + 2, 28, z0 + 2, x1 - 2, 29, z1 - 2, velvetIndigo, 'fabric');
  g.box(x0, 27, z1, x1, 28, z1 + 1, brassAged, 'brass');
  g.box(x0, 27, z0 - 1, x1, 28, z0, brassAged, 'brass');

  // 2. Center desktop: Unrolled Celestial Star Chart with golden star-node runes & brass dividers
  g.box(CX - 11, 30, CZ - 7, CX + 11, 30, CZ + 11, parchment, 'plaster');
  g.box(CX - 12, 30, CZ - 8, CX + 12, 32, CZ - 6, parchment, 'plaster');
  // Constellation lines & luminous star nodes on chart
  drawLineVoxel(g, CX - 7, 30, CZ - 2, CX - 1, 30, CZ + 4, 0, velvetIndigo, 'fabric');
  drawLineVoxel(g, CX - 1, 30, CZ + 4, CX + 6, 30, CZ + 1, 0, velvetIndigo, 'fabric');
  drawLineVoxel(g, CX + 6, 30, CZ + 1, CX + 3, 30, CZ + 8, 0, velvetIndigo, 'fabric');
  for (const [sx, sz] of [[CX - 7, CZ - 2], [CX - 1, CZ + 4], [CX + 6, CZ + 1], [CX + 3, CZ + 8]]) {
    g.box(sx, 30, sz, sx, 31, sz, starGlow, 'emissive_rune');
  }
  // Brass chart-weight corners & open brass compass dividers
  for (const [wx, wz] of [[CX - 10, CZ + 10], [CX + 10, CZ + 10]]) {
    g.box(wx - 1, 31, wz - 1, wx + 1, 32, wz + 1, brassGold, 'brass');
  }
  drawLineVoxel(g, CX + 6, 31, CZ + 8, CX + 11, 31, CZ + 12, 0, brassGold, 'brass');
  drawLineVoxel(g, CX + 6, 31, CZ + 8, CX + 13, 31, CZ + 7, 0, brassGold, 'brass');

  // 3. Left-rear desktop (-X): Tall Brass Armillary Sphere / Equatorial Astrolabe (Y = 30..54)
  const armX = CX - 17;
  const armZ = CZ - 5;
  const armY = 44;
  const armR = 8;
  // Turned pale-marble & brass pedestal base
  g.box(armX - 4, 30, armZ - 4, armX + 4, 32, armZ + 4, marblePale, 'ashlar');
  g.box(armX - 2, 32, armZ - 2, armX + 2, 35, armZ + 2, brassAged, 'brass');
  g.box(armX - 1, 35, armZ - 1, armX + 1, 37, armZ + 1, brassGold, 'brass');
  // Outer meridian ring (XY plane) & equatorial ring (XZ plane) + tilted ecliptic ring
  for (let a = 0; a < 48; a += 1) {
    const ang = (a * Math.PI * 2) / 48;
    const c = Math.round(Math.cos(ang) * armR);
    const s = Math.round(Math.sin(ang) * armR);
    g.box(armX + c, armY + s, armZ, armX + c, armY + s, armZ, brassGold, 'brass');
    g.box(armX + c, armY, armZ + s, armX + c, armY, armZ + s, brassAged, 'brass');
    g.box(armX, armY + s, armZ + c, armX, armY + s, armZ + c, brassGold, 'brass');
  }
  // Polar axis needle & luminous golden sun-core inside armillary sphere
  drawLineVoxel(g, armX - 5, armY - 6, armZ, armX + 5, armY + 6, armZ, 0, ironDark, 'forged_metal');
  g.box(armX - 2, armY - 2, armZ - 2, armX + 2, armY + 2, armZ + 2, starGlow, 'emissive_rune');

  // 4. Right-rear desktop (+X): Carved Lectern with Open Astral Codex, Quill Inkpot & Brass Spyglass
  const lecX = CX + 17;
  const lecZ = CZ - 6;
  g.box(lecX - 6, 30, lecZ - 5, lecX + 6, 33, lecZ + 4, cedarDark, 'timber');
  g.box(lecX - 6, 33, lecZ - 5, lecX + 6, 36, lecZ - 1, cedarDark, 'timber');
  // Open leather-bound illuminated astral codex
  g.box(lecX - 6, 34, lecZ - 4, lecX + 6, 35, lecZ + 3, codexBlue, 'fur');
  g.box(lecX - 5, 35, lecZ - 3, lecX - 1, 36, lecZ + 2, parchment, 'plaster');
  g.box(lecX + 1, 35, lecZ - 3, lecX + 5, 36, lecZ + 2, parchment, 'plaster');
  g.box(lecX, 35, lecZ - 3, lecX, 36, lecZ + 2, brassGold, 'brass');

  // Brass spyglass resting on twin cradle forks at front-left desktop
  const spX = CX - 19;
  const spZ = CZ + 8;
  g.box(spX - 4, 30, spZ, spX - 4, 33, spZ + 1, brassAged, 'brass');
  g.box(spX + 3, 30, spZ, spX + 3, 33, spZ + 1, brassAged, 'brass');
  g.box(spX - 6, 33, spZ - 1, spX + 5, 35, spZ + 2, brassGold, 'brass');
  g.box(spX - 7, 33, spZ - 1, spX - 6, 35, spZ + 2, ironDark, 'forged_metal');

  // Lapis inkpot & white feather quill at front-right desktop
  const inkX = CX + 20;
  const inkZ = CZ + 7;
  g.box(inkX - 2, 30, inkZ - 2, inkX + 2, 33, inkZ + 2, codexBlue, 'fur');
  g.box(inkX - 1, 33, inkZ - 1, inkX + 1, 34, inkZ + 1, brassGold, 'brass');
  drawLineVoxel(g, inkX, 34, inkZ, inkX + 3, 42, inkZ - 2, 0, quillWhite, 'feather');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.3,
    groundOffsetY: 0,
    atomicSpec,
    furnishingMeta,
  });

  handle.voxelSize = VS;
  handle.voxelSizeMeters = VS;
  handle.boundingBox = handle.bounds;
  handle.meta = ASSET_META;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  return handle;
}

export const build = buildAstralCartographerScribe;
export default buildAstralCartographerScribe;
