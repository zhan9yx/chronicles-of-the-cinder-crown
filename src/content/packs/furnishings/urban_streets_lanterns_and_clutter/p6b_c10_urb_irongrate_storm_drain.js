/**
 * @file src/content/packs/furnishings/urban_streets_lanterns_and_clutter/p6b_c10_urb_irongrate_storm_drain.js
 * Pack: pack_c10_urban_streets_lanterns_and_clutter
 * Standalone hard-surface micro-voxel urban street furnishing:
 * `c10_urb_irongrate_storm_drain` (铁栅雨水篦 / Curbside Cast-Iron Storm Grate).
 * Dry-container invariant: recessed stone drainage chamber is strictly dry masonry with zero static water voxels.
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - ashlar: cobblestone street gutter bed, stepped bluestone sidewalk curb riser and dry recessed stone catch basin
 *  - forged_metal: heavy cast-iron slotted storm grate frame, 11 drainage bars, curb leaf-catcher screen and bollard
 *  - brass: bolted municipal foundry inspection plaque and grate lifting lugs
 *  - thatch: a few dry autumn leaves lodged against the iron leaf-catcher mesh
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_urb_irongrate_storm_drain';

const VS = 0.012; // 1.2cm micro-voxel -> ~1.25m W x 0.49m H x 0.94m D
const GRID_W = 112;
const GRID_H = 44;
const GRID_D = 84;

export const spec = Object.freeze({
  id: entryId,
  name: '铁栅雨水篦',
  nameEn: 'Curbside Cast-Iron Storm Grate',
  lore: '嵌在街沿青石路缘下的重型铸铁条形雨水篦，旁设石砌导流侧口与落叶拦网，暴雨时迅速排走街面积水。',
  category: 'furnishing',
  subCategory: 'urban_street_drainage',
  familyId: 'c10_family_wells_notices_alley_fixtures',
  variantId: 'irongrate_storm_drain',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'ashlar',
    'forged_metal',
    'brass',
    'thatch',
  ]),
  tags: Object.freeze(['c10', 'urban', 'street_fixture', 'storm_drain', 'cast_iron']),
});

export const furnishingMeta = Object.freeze({
  category: 'furnishing',
  subcategory: 'urban_street_drainage',
  functionalSlotType: 'decor',
  socketRole: 'clear_storm_grate_leaves',
  actionId: 'clear_storm_grate_leaves',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_storm_grate_front',
      role: 'clear_storm_grate_leaves',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.62 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.22, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
    }),
  ]),
});

export const propMeta = furnishingMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'clear_storm_grate_leaves',
      kind: 'control',
      socket: 'sock_storm_grate_front',
      at: Object.freeze([0, 0.22, 0.14]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'foundry_plaque_clue',
      kind: 'clue',
      socket: 'sock_storm_grate_front',
      at: Object.freeze([0.32, 0.24, -0.22]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const basinDark = paint('ashlar', 0x2a2f36);
  const cobbleDark = paint('ashlar', 0x4d535c);
  const cobbleMid = paint('ashlar', 0x626973);
  const curbLight = paint('ashlar', 0x7a828e);
  const ironDark = paint('metal', 0x262c34);
  const ironMid = paint('metal', 0x3f4854);
  const ironBright = paint('metal', 0x596473);
  const brassGold = paint('metal', 0xcfa044);
  const leafAmber = paint('thatch', 0xb86e28);
  const leafBrown = paint('thatch', 0x8a4d22);

  // =========================================================================
  // 1. GROUNDED COBBLESTONE GUTTER BED & DRY STONE CATCH BASIN (y = 0..17)
  // =========================================================================
  g.box(4, 0, 4, 107, 14, 79, cobbleDark, 'ashlar');
  // Dressed street cobbles across front apron (y = 14..17)
  for (let cx = 6; cx <= 102; cx += 11) {
    for (let cz = 24; cz <= 72; cz += 10) {
      const sh = ((cx + cz) % 2 === 0) ? cobbleMid : curbLight;
      g.box(cx, 15, cz, Math.min(105, cx + 9), 17, Math.min(77, cz + 8), sh, 'ashlar');
    }
  }

  // Hollow out dry recessed stone drainage catch-basin chamber (strictly dry masonry)
  g.clearBox(23, 5, 25, 88, 18, 63);
  // Dry dark stone basin floor & stepped silt channel
  g.box(23, 3, 25, 88, 5, 63, basinDark, 'ashlar');
  g.box(23, 5, 25, 88, 6, 30, cobbleDark, 'ashlar');
  g.box(23, 5, 58, 88, 6, 63, cobbleDark, 'ashlar');
  // Interior recessed stone culvert arch opening on rear basin wall
  g.clearBox(44, 6, 16, 67, 15, 26);
  g.box(44, 5, 16, 67, 6, 26, basinDark, 'ashlar');

  // =========================================================================
  // 2. STEPPED BLUESTONE SIDEWALK CURB RISER & SIDE INLET MOUTH (y = 0..27)
  // =========================================================================
  g.box(4, 14, 4, 107, 25, 23, cobbleMid, 'ashlar');
  // Individual dressed bluestone curb cap blocks along top (y = 25..27)
  for (let bx = 5; bx <= 98; bx += 17) {
    g.box(bx, 25, 5, Math.min(106, bx + 15), 27, 22, curbLight, 'ashlar');
  }
  // Curbside stormwater side-inlet throat carved into front face of curb (x = 34..77, y = 16..23)
  g.clearBox(34, 16, 18, 77, 23, 25);
  // Cast-iron lintel plate & vertical leaf-catcher mesh bars across side-inlet mouth
  g.box(32, 23, 20, 79, 25, 24, ironDark, 'forged_metal');
  for (let mx = 36; mx <= 75; mx += 4) {
    g.box(mx, 16, 22, mx + 1, 23, 23, ironMid, 'forged_metal');
  }

  // =========================================================================
  // 3. HEAVY CAST-IRON SLOTTED STORM GRATE FRAME & 11 BARS (y = 15..19)
  // =========================================================================
  // Outer bolted cast-iron collar seated flush in the gutter stone
  g.box(19, 15, 23, 92, 18, 66, ironDark, 'forged_metal');
  g.clearBox(24, 15, 27, 87, 19, 62);
  // Raised chamfered iron rim lip
  g.box(20, 18, 24, 91, 19, 26, ironMid, 'forged_metal');
  g.box(20, 18, 63, 91, 19, 65, ironMid, 'forged_metal');
  g.box(20, 18, 24, 23, 19, 65, ironMid, 'forged_metal');
  g.box(88, 18, 24, 91, 19, 65, ironMid, 'forged_metal');

  // Central longitudinal iron spine bar & 11 heavy slotted drainage ribs
  g.box(23, 16, 43, 88, 18, 46, ironDark, 'forged_metal');
  for (let gx = 27; gx <= 84; gx += 5) {
    g.box(gx, 16, 26, gx + 2, 18, 63, ironMid, 'forged_metal');
    g.box(gx + 1, 18, 27, gx + 1, 19, 62, ironBright, 'forged_metal');
  }

  // Brass lifting lugs at left/right grate frame corners & municipal foundry plaque on curb
  for (const [lx, lz] of [[21, 25], [90, 25], [21, 64], [90, 64]]) {
    g.box(lx - 1, 18, lz - 1, lx + 1, 20, lz + 1, brassGold, 'brass');
  }
  g.box(79, 27, 10, 91, 28, 17, brassGold, 'brass');
  for (let i = 0; i < 2; i += 1) {
    strand(g, [
      [80 + i, 28 + i, 12 + i],
      [90 - i, 28 + i, 12 + i],
      [90 - i, 29 - i, 12 + i],
      [80 + i, 29 - i, 12 + i],
      [80 + i, 28 + i, 12 + i],
    ], ironDark, 0, 'forged_metal');
  }

  // =========================================================================
  // 4. CAST-IRON CURBSIDE GUARD BOLLARD & DRY AUTUMN LEAVES
  // =========================================================================
  // Short cast-iron alley corner guard bollard on left sidewalk curb (x = 14, z = 14, y = 27..42)
  lathe(g, 14, 14, [
    [27, 6.2],
    [29, 5.4],
    [35, 4.4],
    [38, 4.8],
    [40, 3.8],
    [42, 2.0],
  ], ironDark, 'forged_metal');
  // Brass collar ring near bollard cap
  for (let dx = -5; dx <= 5; dx++) {
    for (let dz = -5; dz <= 5; dz++) {
      const d = Math.hypot(dx, dz);
      if (d >= 4.0 && d <= 5.2) {
        g.set(14 + dx, 38, 14 + dz, brassGold(14 + dx, 38, 14 + dz), 'brass');
      }
    }
  }

  // Crisp dry autumn leaves caught along the iron leaf-catcher mesh
  for (const [lx, lz, sh] of [
    [38, 24, leafAmber],
    [46, 25, leafBrown],
    [61, 24, leafAmber],
    [71, 25, leafBrown],
    [28, 65, leafAmber],
  ]) {
    g.box(lx, 18, lz, lx + 3, 19, lz + 2, sh, 'thatch');
  }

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
