/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p6a_c8_chr_winery_tasting_placard.js
 * Phase 6 (Wave P6A09) Pure-Deterministic Hard-Voxel Prop Module:
 * `c8_chr_winery_tasting_placard` (酒庄品鉴木牌架 / Winery Vintage Tasting Placard).
 * Pack: `pack_c8_guild_commissions_and_chronicles`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_winery_tasting_placard';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c8_guild_commissions_and_chronicles',
  name: '酒庄品鉴木牌架',
  nameEn: 'Winery Vintage Tasting Placard',
  lore: '酒庄庄园入口处的橡木遮檐品鉴木牌架，深青石板牌面书写当年佳酿年份与品鉴酒单，顶部雕饰紫红葡萄纹章，一侧伴立铁箍小橡木试饮桶与两只红酒高脚杯。',
  category: 'prop',
  functionalSlotType: 'signboard',
  interactionPurpose: 'read_vintage_tasting_menu',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['quests_factions', 'chronicle', 'winery', 'placard', 'prop', 'c8', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 64;  // 2.00m
const GRID_H = 68;  // 2.125m
const GRID_D = 44;  // 1.375m
const CX = 28;
const CZ = 22;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_winery_placard","kind":"text","socket":"sock_winery_placard_front","at":[-0.12,1.15,0.25]}),
    Object.freeze({"id":"sample_tasting_cask","kind":"clue","socket":"sock_winery_placard_front","at":[0.62,0.72,0.15]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_courtyard_or_tavern',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.85, depth: 1.1, height: 2.05 }),
  semanticMaterialCategory: 'timber_and_tile',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_winery_placard_front',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.9 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.55 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }), yawRad: Math.PI }),
    }),
  ]),
});

export function buildWineryTastingPlacard(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const oakDark = paint('timber', 0x4a2f20); // semantic: timber
  const oakWine = paint('timber', 0x6e432c); // semantic: timber
  const oakLight = paint('timber', 0x916443); // semantic: timber
  const slateBoard = paint('ashlar', 0x2c333b); // semantic: stone
  const chalkText = paint('plaster', 0xe6dfd0); // semantic: plaster
  const grapeCrimson = paint('glaze', 0x7d2138); // semantic: glass
  const vineLeaf = paint('ashlar', 0x45693c); // semantic: stone
  const shingleRed = paint('tile', 0x78382a); // semantic: tile
  const shingleDark = paint('tile', 0x52251c); // semantic: tile
  const ironHoop = paint('metal', 0x262c33); // semantic: forged_metal
  const brassTrim = paint('metal', 0xc99c42); // semantic: brass
  const gobletGlass = paint('glaze', 0x8f2438); // semantic: glass

  // 1. Splayed grounded oak feet & twin upright signboard posts (Y = 0..56)
  for (const px of [CX - 17, CX + 14]) {
    // Broad ground-contact foot skis (Z = CZ - 9 .. CZ + 9)
    g.box(px - 1, 0, CZ - 9, px + 4, 3, CZ + 9, oakDark, 'timber');
    // Diagonal knee braces into posts
    g.box(px, 4, CZ - 7, px + 3, 7, CZ - 4, oakWine, 'timber');
    g.box(px, 4, CZ + 4, px + 3, 7, CZ + 7, oakWine, 'timber');
    // Vertical oak posts
    g.box(px, 3, CZ - 2, px + 3, 55, CZ + 2, oakWine, 'timber');
    // Forged-iron post base collars
    g.box(px - 1, 3, CZ - 3, px + 4, 5, CZ + 3, ironHoop, 'forged_metal');
  }
  // Lower crossbar rail
  g.box(CX - 16, 12, CZ - 1, CX + 16, 15, CZ + 1, oakDark, 'timber');

  // 2. Large double-sided slate vintage tasting menu board framed in oak & brass (Y = 18..52)
  g.box(CX - 15, 18, CZ - 2, CX + 15, 52, CZ + 2, oakDark, 'timber');
  g.box(CX - 13, 20, CZ - 3, CX + 13, 50, CZ + 3, slateBoard, 'stone');
  // Corner brass brackets on frame
  for (const bx of [CX - 15, CX + 12]) {
    for (const by of [18, 49]) {
      g.box(bx, by, CZ - 3, bx + 3, by + 3, CZ + 3, brassTrim, 'forged_metal');
    }
  }
  // Embossed grape-cluster & vine-leaf winery crest at top of menu board (+Z & -Z)
  for (const sz of [CZ + 3, CZ - 3]) {
    g.box(CX - 5, 45, sz, CX + 5, 47, sz, vineLeaf, 'foliage');
    g.box(CX - 3, 41, sz, CX + 3, 45, sz, grapeCrimson, 'glaze');
    g.box(CX - 2, 39, sz, CX + 2, 41, sz, grapeCrimson, 'glaze');
    g.box(CX - 1, 38, sz, CX + 1, 39, sz, grapeCrimson, 'glaze');
    // Chalked vintage tasting list rows
    for (let r = 0; r < 4; r += 1) {
      const ry = 23 + r * 4;
      const w = r === 3 ? 9 : r % 2 === 0 ? 10 : 7;
      g.box(CX - w, ry, sz, CX + w, ry, sz, chalkText, 'plaster');
    }
  }

  // 3. Pitched cedar-shingle rain hood roof sheltering the signboard (Y = 53..64)
  const roofH = 9;
  for (let dy = 0; dy <= roofH; dy += 1) {
    const hd = Math.max(1, 10 - dy);
    const col = dy % 3 === 0 ? shingleDark : shingleRed;
    g.box(CX - 21, 54 + dy, CZ - hd, CX + 21, 55 + dy, CZ - hd + 1, col, 'tile');
    g.box(CX - 21, 54 + dy, CZ + hd - 1, CX + 21, 55 + dy, CZ + hd, col, 'tile');
  }
  // Oak ridge beam & brass finials
  g.box(CX - 22, 63, CZ - 1, CX + 22, 65, CZ + 1, oakDark, 'timber');
  g.box(CX - 22, 65, CZ, CX - 21, 66, CZ, brassTrim, 'forged_metal');
  g.box(CX + 21, 65, CZ, CX + 22, 66, CZ, brassTrim, 'forged_metal');

  // 4. Companion oak tasting wine cask with iron hoops, brass spigot & twin wine goblets (+X side)
  const bx = CX + 26;
  const bz = CZ + 2;
  for (let y = 0; y <= 23; y += 1) {
    const bulge = Math.sin((y / 23) * Math.PI) * 1.8;
    const r = Math.round(6.2 + bulge);
    const isHoop = y === 3 || y === 8 || y === 15 || y === 20;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.25) {
          const isRim = Math.hypot(dx, dz) >= r - 1.1;
          const col = isHoop && isRim ? ironHoop : y === 23 ? oakLight : oakWine;
          const mat = isHoop && isRim ? 'forged_metal' : 'timber';
          g.box(bx + dx, y, bz + dz, bx + dx, y, bz + dz, col, mat);
        }
      }
    }
  }
  // Brass wine spigot projecting on +Z side of cask
  g.box(bx - 1, 10, bz + 7, bx + 1, 12, bz + 10, brassTrim, 'forged_metal');
  g.box(bx, 9, bz + 10, bx, 12, bz + 11, brassTrim, 'forged_metal');
  // Two ruby-filled wine goblets standing atop the cask head (Y = 24..30)
  for (const [gx, gz] of [[bx - 3, bz - 1], [bx + 2, bz + 2]]) {
    g.box(gx - 1, 24, gz - 1, gx + 1, 24, gz + 1, brassTrim, 'forged_metal');
    g.box(gx, 25, gz, gx, 26, gz, brassTrim, 'forged_metal');
    g.box(gx - 1, 27, gz - 1, gx + 1, 30, gz + 1, gobletGlass, 'glass');
  }

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.74,
    metalness: 0.2,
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

export const build = buildWineryTastingPlacard;
export default buildWineryTastingPlacard;
