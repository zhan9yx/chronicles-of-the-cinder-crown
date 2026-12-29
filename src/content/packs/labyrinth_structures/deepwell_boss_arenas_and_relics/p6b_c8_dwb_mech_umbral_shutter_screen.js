/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p6b_c8_dwb_mech_umbral_shutter_screen.js
 * Pack: pack_c8_deepwell_boss_arenas_and_relics
 * Standalone hard-surface micro-voxel arena mechanism prop:
 * `c8_dwb_mech_umbral_shutter_screen` (暗影遮光屏 / Umbral Slate Shutter Screen).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: grounded dark basalt & obsidian rail plinth, three staggered louvered obsidian-slate shutter slabs
 *  - forged_metal: twin parallel floor slide tracks, riveted panel stiles, push-handles, upper guide gantry
 *  - brass: corner reinforcement brackets, roller wheels, ratchet tension wheel, ward seal bezels
 *  - emissive_rune: recessed violet-amethyst gaze-ward rune strips and central eye-ward sigil
 *  - emissive_glow: twin upper gantry ward lanterns and central eye-ward core
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

function reliefAshlar(g, x, y, z, w, h, color) {
  for (let i = 0; i < 2; i += 1) {
    strand(
      g,
      [[x + i, y + i, z + i], [x + w - i, y + i, z + i], [x + w - i, y + h - i, z + i], [x + i, y + h - i, z + i], [x + i, y + i, z + i]],
      color,
      0,
      'ashlar'
    );
  }
}

export const entryId = 'c8_dwb_mech_umbral_shutter_screen';

const VS = 0.015; // 1.5cm micro-voxel -> ~1.44m W x 1.53m H x 0.69m D
const GRID_W = 104;
const GRID_H = 108;
const GRID_D = 56;
const CX = 52;
const CZ = 28;

export const spec = Object.freeze({
  id: entryId,
  name: '暗影遮光屏',
  nameEn: 'Umbral Slate Shutter Screen',
  lore: '九十五层幽影回廊并排滑轨上的三扇黑曜石厚屏风，推拢屏扇挡住邪眸凝视射线，为小队争取喘息良机。',
  category: 'prop',
  subCategory: 'deepwell_arena_mechanism',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'forged_metal',
    'brass',
    'emissive_rune',
    'emissive_glow',
  ]),
  bossArenaMechanismMeta: Object.freeze({
    deepwellFloor: 95,
    arenaTheme: 'obsidian_mirror_cloister',
    triggerAction: 'slide_slate_panels_together',
    tacticalEffectTag: 'full_line_of_sight_ray_cover',
    staggerBreakable: true,
    counterSkillTag: 'STR_push_rail_screen',
    cooldownRounds: 2,
  }),
  tags: Object.freeze(['labyrinth_structures', 'deepwell_arena', 'shutter_screen', 'gaze_cover']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'deepwell_arena_mechanism',
  functionalSlotType: 'arena_gaze_cover_screen',
  socketRole: 'slide_slate_panels_together',
  actionId: 'slide_umbral_shutter_screen',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_umbral_shutter_push_left',
      role: 'slide_slate_panels_together',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.62, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.54, y: 0.78, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.68, y: 0, z: 0.64 }) }),
    }),
    Object.freeze({
      id: 'sock_umbral_shutter_push_right',
      role: 'slide_slate_panels_together',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.56 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.54, y: 0.78, z: -0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.68, y: 0, z: 0.64 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'slide_umbral_shutter_left',
      kind: 'control',
      socket: 'sock_umbral_shutter_push_left',
      at: Object.freeze([-0.54, 0.78, 0.24]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'slide_umbral_shutter_right',
      kind: 'control',
      socket: 'sock_umbral_shutter_push_right',
      at: Object.freeze([0.54, 0.78, -0.14]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function buildShutterPanel(g, x0, x1, y0, y1, zCenter, mats, opts = {}) {
  const { isCenter = false, handleSide = 0 } = opts;
  const z0 = zCenter - 2;
  const z1 = zCenter + 2;

  // Heavy forged-iron outer frame stiles and rails
  g.box(x0, y0, z0, x0 + 2, y1, z1, mats.ironDark, 'forged_metal');
  g.box(x1 - 2, y0, z0, x1, y1, z1, mats.ironDark, 'forged_metal');
  g.box(x0, y0, z0, x1, y0 + 3, z1, mats.ironMid, 'forged_metal');
  g.box(x0, y1 - 3, z0, x1, y1, z1, mats.ironMid, 'forged_metal');

  // Inner solid obsidian-slate backing core
  g.box(x0 + 3, y0 + 4, zCenter - 1, x1 - 3, y1 - 4, zCenter + 1, mats.obsidianDeep, 'ashlar');

  // Angled horizontal shadow-baffle louver slats on both front & rear faces
  const louverStart = y0 + 8;
  const louverEnd = isCenter ? y0 + 36 : y1 - 10;
  for (let ly = louverStart; ly <= louverEnd; ly += 8) {
    g.box(x0 + 3, ly, z0, x1 - 3, ly + 2, z1, mats.slateMid, 'ashlar');
    g.box(x0 + 4, ly + 3, z0, x1 - 4, ly + 4, zCenter, mats.obsidianMid, 'ashlar');
    g.box(x0 + 4, ly + 3, zCenter, x1 - 4, ly + 4, z1, mats.slateLight, 'ashlar');
  }

  // Brass corner reinforcement gussets & rivets
  for (const [cx, cy] of [
    [x0, y0],
    [x1 - 4, y0],
    [x0, y1 - 4],
    [x1 - 4, y1 - 4],
  ]) {
    g.box(cx, cy, z0 - 1, cx + 4, cy + 4, z1 + 1, mats.brassDark, 'brass');
    g.box(cx + 1, cy + 1, z0 - 1, cx + 3, cy + 3, z1 + 1, mats.brassBright, 'brass');
  }

  // Bottom bronze rail rollers seated directly onto the floor rail
  for (const rx of [x0 + 5, x1 - 5]) {
    g.box(rx - 2, y0 - 3, zCenter - 2, rx + 2, y0, zCenter + 2, mats.brassDark, 'brass');
    g.box(rx - 1, y0 - 2, zCenter - 2, rx + 1, y0 - 1, zCenter + 2, mats.brassBright, 'brass');
  }

  if (isCenter) {
    // Upper recessed violet-amethyst gaze-ward mirror medallion (visible on both sides)
    const mx = Math.round((x0 + x1) * 0.5);
    const my = y0 + 56;
    g.box(x0 + 3, y0 + 40, z0, x1 - 3, y1 - 4, z1, mats.obsidianMid, 'ashlar');
    g.box(mx - 11, my - 11, z0 - 1, mx + 11, my + 11, z1 + 1, mats.brassDark, 'brass');
    g.box(mx - 9, my - 9, z0 - 1, mx + 9, my + 9, z1 + 1, mats.violetStone, 'ashlar');
    g.box(mx - 6, my - 6, z0 - 1, mx + 6, my + 6, z1 + 1, mats.brassBright, 'brass');
    // Glowing arcane ward sigil core (>= 5x5x5, visible front & rear)
    g.box(mx - 4, my - 4, z0 - 1, mx + 4, my + 4, z1 + 1, 0x8262b3, 'emissive_rune');
    g.box(mx - 2, my - 2, z0 - 1, mx + 2, my + 2, z1 + 1, 0xd9c7ff, 'emissive_rune');

    // Stepped obsidian pediment crown atop center panel
    g.box(mx - 14, y1 + 1, z0, mx + 14, y1 + 4, z1, mats.slateMid, 'ashlar');
    g.box(mx - 9, y1 + 5, z0, mx + 9, y1 + 7, z1, mats.brassDark, 'brass');
    g.box(mx - 4, y1 + 8, z0, mx + 4, y1 + 9, z1, mats.brassBright, 'brass');
  } else {
    // Vertical arcane ward inlay bar along mid-height of side shutter panels
    const mx = Math.round((x0 + x1) * 0.5);
    const my = Math.round((y0 + y1) * 0.5);
    g.box(mx - 3, my - 12, z0 - 1, mx + 3, my + 12, z1 + 1, mats.brassDark, 'brass');
    g.box(mx - 1, my - 9, z0 - 1, mx + 1, my + 9, z1 + 1, 0xa885e0, 'emissive_rune');
  }

  // Heavy forged-iron push-handle bar on outer stile
  if (handleSide !== 0) {
    const hx = handleSide < 0 ? x0 - 2 : x1 + 2;
    const h0 = Math.round((y0 + y1) * 0.5) - 9;
    const h1 = h0 + 18;
    g.box(Math.min(hx, handleSide < 0 ? x0 : x1), h0, zCenter - 1, Math.max(hx, handleSide < 0 ? x0 : x1), h0 + 2, zCenter + 1, mats.ironMid, 'forged_metal');
    g.box(Math.min(hx, handleSide < 0 ? x0 : x1), h1 - 2, zCenter - 1, Math.max(hx, handleSide < 0 ? x0 : x1), h1, zCenter + 1, mats.ironMid, 'forged_metal');
    g.box(hx - 1, h0, zCenter - 1, hx + 1, h1, zCenter + 1, mats.brassBright, 'brass');
  }
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  // 1-voxel fine paint() surface shaders
  const mats = {
    obsidianDeep: paint('ashlar', 0x1f1d29),
    obsidianMid: paint('ashlar', 0x2f2c3d),
    slateMid: paint('ashlar', 0x423e54),
    slateLight: paint('ashlar', 0x57526e),
    violetStone: paint('ashlar', 0x604885),
    ironDark: paint('metal', 0x24262e),
    ironMid: paint('metal', 0x3b3f4c),
    brassDark: paint('metal', 0x6b5b45),
    brassBright: paint('metal', 0x9c8462),
  };

  // =========================================================================
  // 1. GROUNDED OBSIDIAN & BASALT SLIDING RAIL PLINTH (y = 0..11)
  // =========================================================================
  g.box(4, 0, 5, 99, 5, 50, mats.obsidianDeep, 'ashlar');
  g.box(6, 6, 7, 97, 9, 48, mats.obsidianMid, 'ashlar');
  g.box(8, 10, 9, 95, 11, 46, mats.slateMid, 'ashlar');
  // Subtle geometric relief apron on front & rear plinth faces
  reliefAshlar(g, 16, 4, 5, 72, 1, mats.slateLight);
  reliefAshlar(g, 16, 4, 50, 72, 1, mats.slateLight);

  // Four corner bronze-bolted anchor shoes flush at y = 0
  for (const [sx, sz] of [[4, 5], [93, 5], [4, 44], [93, 44]]) {
    g.box(sx, 0, sz, sx + 6, 8, sz + 6, mats.ironDark, 'forged_metal');
    g.box(sx + 1, 9, sz + 1, sx + 5, 10, sz + 5, mats.brassDark, 'brass');
  }

  // Three parallel forged-iron sliding floor tracks (Rear z=18, Center z=28, Front z=38)
  for (const tz of [18, 28, 38]) {
    g.box(10, 11, tz - 2, 93, 12, tz + 2, mats.ironDark, 'forged_metal');
    g.box(12, 12, tz - 1, 91, 12, tz + 1, mats.ironMid, 'forged_metal');
    // Bronze rail end-stop bumpers
    g.box(10, 12, tz - 2, 12, 15, tz + 2, mats.brassDark, 'brass');
    g.box(91, 12, tz - 2, 93, 15, tz + 2, mats.brassDark, 'brass');
  }

  // =========================================================================
  // 2. THREE STAGGERED OBSIDIAN-SLATE LOUVERED SHUTTER PANELS
  // =========================================================================
  // Left Shutter (Front track z = 38)
  buildShutterPanel(g, 15, 45, 15, 91, 38, mats, { isCenter: false, handleSide: -1 });
  // Center Shutter (Middle track z = 28, taller ward centerpiece)
  buildShutterPanel(g, 35, 68, 15, 92, 28, mats, { isCenter: true, handleSide: 0 });
  // Right Shutter (Rear track z = 18)
  buildShutterPanel(g, 58, 88, 15, 91, 18, mats, { isCenter: false, handleSide: 1 });

  // =========================================================================
  // 3. TWIN END STANCHIONS, OVERHEAD GUIDE GANTRY & RATCHET WHEEL
  // =========================================================================
  for (const px of [8, 95]) {
    // Stepped basalt & iron stanchion pillar rising from plinth to upper beam
    g.box(px - 3, 10, 13, px + 3, 24, 43, mats.obsidianMid, 'ashlar');
    g.box(px - 2, 25, 15, px + 2, 95, 41, mats.ironDark, 'forged_metal');
    // Carved horizontal bronze banding rings on stanchions
    for (const by of [32, 56, 80, 92]) {
      g.box(px - 3, by, 14, px + 3, by + 2, 42, mats.brassDark, 'brass');
    }
    // Upper stanchion ward lantern housing (>= 3x4x3 emissive_glow visible all around)
    g.box(px - 3, 96, CZ - 4, px + 3, 98, CZ + 4, mats.brassDark, 'brass');
    g.box(px - 2, 99, CZ - 2, px + 2, 102, CZ + 2, 0xd9c7ff, 'emissive_rune');
    g.box(px - 3, 103, CZ - 3, px + 3, 104, CZ + 3, mats.ironMid, 'forged_metal');
    g.box(px - 1, 105, CZ - 1, px + 1, 106, CZ + 1, mats.brassBright, 'brass');
  }

  // Overhead twin guide beams tying both stanchions and all three shutters together
  g.box(8, 92, 15, 95, 95, 21, mats.ironMid, 'forged_metal');
  g.box(8, 92, 35, 95, 95, 41, mats.ironMid, 'forged_metal');
  // Cross-braces connecting front & rear overhead rails over the shutter tops
  for (const bx of [24, 52, 79]) {
    g.box(bx - 2, 92, 15, bx + 2, 94, 41, mats.brassDark, 'brass');
  }

  // Right-side brass ratchet tension wheel & crank axle on East stanchion
  g.box(96, 48, CZ - 2, 100, 52, CZ + 2, mats.ironMid, 'forged_metal');
  lathe(g, 99, CZ, [[44, 4], [47, 7], [50, 8], [53, 7], [56, 4]], mats.brassBright, 'brass');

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
