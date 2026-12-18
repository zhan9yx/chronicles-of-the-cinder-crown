/**
 * @file src/content/packs/buildings_civic/warfront_and_calamity_setpieces/p6b_c8_war_ordnance_crate_stack.js
 * Pack: pack_c8_warfront_and_calamity_setpieces
 * Standalone hard-surface micro-voxel warfront prop:
 * `c8_war_ordnance_crate_stack` (军械木箱堆 / Ordnance Timber Crate Stack).
 *
 * Semantic Materials (ref: docs/architecture_research/semantic_material_table.json):
 *  - timber: moisture-proof oak pallet runners, tung-oil ordnance crates, stave supply barrel, arrow shafts
 *  - forged_metal: riveted iron crate corner brackets, barrel hoops, iron arrowheads and tie-down rings
 *  - brass: crate clasp latches, branded quartermaster fire-seal plates and inspection lantern frame
 *  - fabric: draped waxed olive canvas tarpaulin, braided tie-down ropes and waxed ration bundles
 *  - plaster: pale fletching feathers and waxed tally manifest parchment sheet
 *  - emissive_glow: warm quartermaster tallying lantern resting on the front crate ledge
 */

import { grid, paint, lathe, strand, relief, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_war_ordnance_crate_stack';

const VS = 0.020; // 2.0cm micro-voxel -> ~2.16m W x 1.60m H x 1.76m D
const GRID_W = 112;
const GRID_H = 82;
const GRID_D = 92;

export const spec = Object.freeze({
  id: entryId,
  name: '军械木箱堆',
  nameEn: 'Ordnance Timber Crate Stack',
  lore: '防潮桐油木箱分层码放在垫木托盘上，铁角烙着军需火印并盖油布，搬运脚夫正在清点干粮与箭匣。',
  category: 'prop',
  subCategory: 'warfront_logistics',
  eventTrack: 'realm_war',
  civilianAidActionTag: 'tally_waxed_supply_manifests',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  semanticMaterials: Object.freeze([
    'timber',
    'forged_metal',
    'brass',
    'fabric',
    'plaster',
    'emissive_glow',
  ]),
  tags: Object.freeze(['c8', 'warfront', 'realm_war', 'supply_crates', 'logistics']),
});

export const propMeta = Object.freeze({
  category: 'prop',
  subcategory: 'warfront_logistics',
  functionalSlotType: 'warfront_supply_stack',
  socketRole: 'tally_waxed_supply_manifests',
  actionId: 'tally_waxed_supply_manifests',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_ordnance_manifest_ledge',
      role: 'tally_waxed_supply_manifests',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0.78, z: 0.62 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.25, y: 0, z: 1.10 }) }),
    }),
  ]),
});

export const furnishingMeta = propMeta;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tally_waxed_supply_manifests',
      kind: 'control',
      socket: 'sock_ordnance_manifest_ledge',
      at: Object.freeze([0.25, 0.78, 0.62]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ordnance_brand_clue',
      kind: 'clue',
      socket: 'sock_ordnance_manifest_ledge',
      at: Object.freeze([-0.22, 0.92, 0.30]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function drawReinforcedCrate(g, x0, y0, z0, x1, y1, z1, panelShade, frameShade, ironShade, brassShade, openTop = false) {
  // Inner recessed planks
  g.box(x0 + 1, y0 + 1, z0 + 1, x1 - 1, openTop ? y1 - 3 : y1 - 1, z1 - 1, panelShade, 'timber');
  if (openTop) {
    g.clearBox(x0 + 3, y0 + 4, z0 + 3, x1 - 3, y1, z1 - 3);
  }

  // Outer perimeter framing rails on all 12 edges
  const f = 2;
  // Vertical corner posts
  g.box(x0, y0, z0, x0 + f, y1, z0 + f, frameShade, 'timber');
  g.box(x1 - f, y0, z0, x1, y1, z0 + f, frameShade, 'timber');
  g.box(x0, y0, z1 - f, x0 + f, y1, z1, frameShade, 'timber');
  g.box(x1 - f, y0, z1 - f, x1, y1, z1, frameShade, 'timber');
  // Bottom and top horizontal rails
  g.box(x0, y0, z0, x1, y0 + f, z0 + f, frameShade, 'timber');
  g.box(x0, y0, z1 - f, x1, y0 + f, z1, frameShade, 'timber');
  g.box(x0, y0, z0, x0 + f, y0 + f, z1, frameShade, 'timber');
  g.box(x1 - f, y0, z0, x1, y0 + f, z1, frameShade, 'timber');

  g.box(x0, y1 - f, z0, x1, y1, z0 + f, frameShade, 'timber');
  g.box(x0, y1 - f, z1 - f, x1, y1, z1, frameShade, 'timber');
  g.box(x0, y1 - f, z0, x0 + f, y1, z1, frameShade, 'timber');
  g.box(x1 - f, y1 - f, z0, x1, y1, z1, frameShade, 'timber');

  // Diagonal wood braces on front & back faces
  const spanX = x1 - x0 - 4;
  const spanY = y1 - y0 - 4;
  const steps = Math.max(spanX, spanY);
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const bx = Math.round(x0 + 2 + spanX * t);
    const by = Math.round(y0 + 2 + spanY * t);
    g.box(bx, by, z1 - 1, bx + 1, by + 1, z1, frameShade, 'timber');
    g.box(bx, by, z0, bx + 1, by + 1, z0 + 1, frameShade, 'timber');
  }

  // Iron L-brackets at all 8 corners
  const c = 4;
  const corners = [
    [x0, y0, z0, 1, 1, 1],
    [x1, y0, z0, -1, 1, 1],
    [x0, y0, z1, 1, 1, -1],
    [x1, y0, z1, -1, 1, -1],
    [x0, y1, z0, 1, -1, 1],
    [x1, y1, z0, -1, -1, 1],
    [x0, y1, z1, 1, -1, -1],
    [x1, y1, z1, -1, -1, -1],
  ];
  for (const [cx, cy, cz, dx, dy, dz] of corners) {
    g.box(Math.min(cx, cx + dx * c), Math.min(cy, cy + dy * 1), Math.min(cz, cz + dz * 1),
      Math.max(cx, cx + dx * c), Math.max(cy, cy + dy * 1), Math.max(cz, cz + dz * 1), ironShade, 'forged_metal');
    g.box(Math.min(cx, cx + dx * 1), Math.min(cy, cy + dy * c), Math.min(cz, cz + dz * 1),
      Math.max(cx, cx + dx * 1), Math.max(cy, cy + dy * c), Math.max(cz, cz + dz * 1), ironShade, 'forged_metal');
    g.box(Math.min(cx, cx + dx * 1), Math.min(cy, cy + dy * 1), Math.min(cz, cz + dz * c),
      Math.max(cx, cx + dx * 1), Math.max(cy, cy + dy * 1), Math.max(cz, cz + dz * c), ironShade, 'forged_metal');
  }

  // Brass military fire-seal clasp on front face
  const mx = Math.floor((x0 + x1) * 0.5);
  const my = Math.floor((y0 + y1) * 0.5);
  g.box(mx - 3, y1 - 5, z1, mx + 3, y1 - 1, z1 + 1, brassShade, 'brass');
  g.box(mx - 2, my - 2, z1, mx + 2, my + 2, z1 + 1, brassShade, 'brass');
}

export function build(id = entryId, ctx = {}) {
  const targetId = typeof id === 'string' && id.trim() ? id : entryId;
  const effectiveCtx = (typeof id === 'object' && id !== null) ? id : (ctx || {});
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const palletWood = paint('timber', 0x563721);
  const crateWarm = paint('timber', 0x8d6039);
  const crateDeep = paint('timber', 0x6c4729);
  const crateMid = paint('timber', 0x7a5333);
  const barrelWood = paint('timber', 0x623f24);
  const ironDark = paint('metal', 0x353d47);
  const ironBright = paint('metal', 0x525d6b);
  const brassGold = paint('metal', 0xd4a03e);
  const tarpDark = paint('silk', 0x4c6147);
  const tarpLight = paint('silk', 0x678060);
  const sackCloth = paint('silk', 0xb8a37c);
  const paperPale = paint('plaster', 0xe5dcc5);
  const ropeShade = paint('thatch', 0x8f7450);

  // =========================================================================
  // 1. MOISTURE-PROOF OAK TIMBER PALLET BASE (y = 0..8)
  // =========================================================================
  // Four ground-contact runners
  for (const rz of [8, 32, 56, 78]) {
    g.box(6, 0, rz, 105, 4, rz + 5, palletWood, 'timber');
  }
  // Crosswise deck planks with 2-voxel ventilation gaps
  for (let px = 6; px <= 100; px += 8) {
    g.box(px, 5, 7, px + 5, 7, 84, crateDeep, 'timber');
  }
  // Iron corner tie-down rings on pallet
  for (const [rx, rz] of [[6, 8], [105, 8], [6, 83], [105, 83]]) {
    g.box(rx - 1, 2, rz - 1, rx + 1, 5, rz + 1, ironDark, 'forged_metal');
  }

  // =========================================================================
  // 2. LOWER TIER ORDNANCE CRATES & IRON-HOOPED SUPPLY BARREL (y = 8..38)
  // =========================================================================
  // Left large heavy ammunition crate
  drawReinforcedCrate(g, 10, 8, 12, 58, 38, 54, crateWarm, crateDeep, ironDark, brassGold, false);
  // Right-front ration & hardware crate
  drawReinforcedCrate(g, 60, 8, 38, 101, 34, 79, crateMid, palletWood, ironDark, brassGold, false);
  // Front-left low munitions chest
  drawReinforcedCrate(g, 12, 8, 56, 56, 26, 81, crateMid, crateDeep, ironDark, brassGold, false);

  // Iron-hooped oak supply barrel standing in right-rear pallet corner (x=82, z=23, y=8..42)
  lathe(g, 82, 23, [
    [8, 11],
    [12, 12.2],
    [20, 13.5],
    [25, 13.8],
    [32, 13.4],
    [38, 12.1],
    [42, 11],
  ], barrelWood, 'timber');
  // Recessed barrel top lid & 4 forged iron hoops
  g.clearBox(73, 41, 14, 91, 43, 32);
  for (const hy of [11, 20, 29, 39]) {
    const r = (hy === 20 || hy === 29) ? 14.1 : 12.2;
    for (let dx = -15; dx <= 15; dx++) {
      for (let dz = -15; dz <= 15; dz++) {
        const d = Math.hypot(dx, dz);
        if (d >= r - 0.9 && d <= r + 0.5) {
          g.set(82 + dx, hy, 23 + dz, ironDark(82 + dx, hy, 23 + dz), 'forged_metal');
          g.set(82 + dx, hy + 1, 23 + dz, ironDark(82 + dx, hy + 1, 23 + dz), 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 3. UPPER TIER CRATE & OPEN ARROW QUIVER CHEST (y = 35..66)
  // =========================================================================
  // Top-left stacked tung-oil crate
  drawReinforcedCrate(g, 16, 39, 16, 56, 65, 50, crateWarm, crateDeep, ironDark, brassGold, false);

  // Open arrow-case resting on right-front crate (x=62..96, y=35..52, z=44..74)
  drawReinforcedCrate(g, 62, 35, 44, 96, 52, 74, crateWarm, crateDeep, ironDark, brassGold, true);

  // Bundled arrows & waxed ration sacks protruding from the open arrow-case
  for (let i = 0; i < 14; i++) {
    const ax = 67 + (i % 7) * 4;
    const az = 50 + Math.floor(i / 7) * 9;
    // Wooden arrow shaft standing upright with slight natural lean
    for (let dy = 0; dy <= 22; dy++) {
      const ox = Math.round(dy * ((i % 3) - 1) * 0.08);
      g.set(ax + ox, 39 + dy, az, crateWarm(ax + ox, 39 + dy, az), 'timber');
    }
    // Pale feather fletching at top
    g.box(ax - 1, 58, az, ax + 1, 62, az, paperPale, 'plaster');
    g.box(ax, 58, az - 1, ax, 62, az + 1, paperPale, 'plaster');
    // Iron tip gleam on lower tucked bundle
    g.set(ax, 63, az, ironBright(ax, 63, az), 'forged_metal');
  }
  // Waxed ration bundles tucked beside arrows
  g.box(68, 39, 64, 90, 49, 71, sackCloth, 'fabric');
  g.box(74, 39, 63, 75, 50, 72, ropeShade, 'fabric');
  g.box(84, 39, 63, 85, 50, 72, ropeShade, 'fabric');

  // =========================================================================
  // 4. DRAPED WAXED OLIVE CANVAS TARP & TIE-DOWN ROPES (y = 26..70)
  // =========================================================================
  // Draped over top of upper-left crate and cascading down left & rear sides
  for (let x = 10; x <= 57; x++) {
    for (let z = 11; z <= 51; z++) {
      const wave = Math.round(Math.sin(x * 0.28 + z * 0.22) * 1.1);
      // Top canopy over upper crate
      if (x >= 14 && x <= 57 && z >= 14 && z <= 47) {
        const yTop = 66 + (wave > 0 ? 1 : 0);
        const sh = ((x + z) % 5 === 0) ? tarpLight : tarpDark;
        g.box(x, 66, z, x, yTop + 1, z, sh, 'fabric');
      }
      // Left cascading drape
      if (x >= 10 && x <= 16 && z >= 14 && z <= 48) {
        const dropMin = 28 + Math.round(Math.sin(z * 0.25) * 4);
        for (let y = dropMin; y <= 66; y++) {
          const foldX = x + Math.round(Math.sin(y * 0.18 + z * 0.3) * 0.8);
          if (foldX <= 15 && foldX >= 10) {
            g.set(foldX, y, z, (y % 4 === 0 ? tarpLight : tarpDark)(foldX, y, z), 'fabric');
          }
        }
      }
      // Rear cascading drape
      if (z >= 11 && z <= 16 && x >= 14 && x <= 56) {
        const dropMin = 30 + Math.round(Math.cos(x * 0.22) * 4);
        for (let y = dropMin; y <= 66; y++) {
          const foldZ = z + Math.round(Math.sin(y * 0.16 + x * 0.28) * 0.7);
          if (foldZ <= 15 && foldZ >= 11) {
            g.set(x, y, foldZ, (y % 4 === 0 ? tarpLight : tarpDark)(x, y, foldZ), 'fabric');
          }
        }
      }
    }
  }
  // Braided hemp tie-down ropes securing tarp to pallet corners
  strand(g, [[12, 32, 16], [9, 18, 12], [7, 5, 9]], ropeShade, 1, 'fabric');
  strand(g, [[12, 32, 46], [9, 17, 64], [7, 5, 82]], ropeShade, 1, 'fabric');
  strand(g, [[55, 65, 16], [80, 32, 12], [104, 5, 9]], ropeShade, 1, 'fabric');

  // =========================================================================
  // 5. FRONT TALLY LEDGE: WAXED MANIFEST BOARD & QUARTERMASTER LANTERN
  // =========================================================================
  // Waxed manifest clipboard resting on front-left low chest (y = 27..29)
  g.box(22, 27, 63, 38, 28, 76, palletWood, 'timber');
  g.box(24, 28, 65, 36, 29, 74, paperPale, 'plaster');
  g.box(27, 29, 64, 33, 30, 66, brassGold, 'brass');
  relief(g, 25, 29, 68, 10, 1, ironDark);

  // Brass quartermaster lantern sitting beside the manifest (x=46, z=69, y=27..41)
  g.box(42, 27, 65, 50, 29, 73, ironDark, 'forged_metal');
  g.box(42, 38, 65, 50, 40, 73, ironDark, 'forged_metal');
  g.box(44, 40, 67, 48, 42, 71, brassGold, 'brass');
  for (const [lx, lz] of [[43, 66], [49, 66], [43, 72], [49, 72]]) {
    g.box(lx, 29, lz, lx, 38, lz, brassGold, 'brass');
  }
  g.box(44, 29, 67, 48, 38, 71, 0xff9f1c, 'emissive_glow');
  g.box(45, 31, 68, 47, 36, 70, 0xffe680, 'emissive_glow');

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
