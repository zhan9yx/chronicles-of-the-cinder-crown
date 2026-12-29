/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p6a_c4_ms_saga_oath_of_the_cinder_lists.js
 * Phase 6 (Wave P6A12) Pure-Deterministic Hard-Voxel Prop Module:
 * `c4_ms_saga_oath_of_the_cinder_lists` (烬冠比武场誓约盾柱台 / Oath of the Cinder Lists Shield Pillar).
 * Pack: `pack_c4_culture_morningstar_harvest_tourney`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations
 * aligned to `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_ms_saga_oath_of_the_cinder_lists';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c4_culture_morningstar_harvest_tourney',
  name: '烬冠比武场誓约盾柱台',
  nameEn: 'Oath of the Cinder Lists Shield Pillar',
  lore: '晨星丰收比武场入口处的石灰岩誓约盾柱台，八角石阶承托纹章鸢盾与交叉骑枪，柱顶立鎏金晨星日徽，前置橡木誓书台与一对暖焰余烬铜盆。',
  category: 'prop',
  functionalSlotType: 'tourney_oath_monument',
  interactionPurpose: 'read_cinder_lists_oath_chronicle',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['culture', 'morningstar', 'tourney', 'oath', 'shield_pillar', 'prop', 'c4', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 56;  // 1.75m width
const GRID_H = 76;  // 2.375m height
const GRID_D = 52;  // 1.625m depth
const CX = 28;
const CZ = 26;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_oath_chronicle","kind":"text","socket":"sock_oath_pillar_front","at":[0,0.78,0.42]}),
    Object.freeze({"id":"inspect_heraldic_shield","kind":"clue","socket":"sock_oath_pillar_front","at":[0,1.32,0.25]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.62, depth: 1.5, height: 2.3 }),
  semanticMaterialCategory: 'ashlar_and_brass',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_oath_pillar_front',
      role: 'inspect',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.15 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }), yawRad: Math.PI }),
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

export function buildOathOfTheCinderLists(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // 1-voxel fine procedural materials (semantic_material_table.json)
  const stonePlinth = paint('ashlar', 0x6e665a); // semantic: stone
  const sandstone = paint('ashlar', 0xa89982); // semantic: ashlar
  const sandstoneLight = paint('ashlar', 0xc4b59b); // semantic: ashlar
  const oakLectern = paint('timber', 0x593923); // semantic: timber
  const lanceWood = paint('timber', 0x7d5536); // semantic: timber
  const crimsonCloth = paint('silk', 0x992320); // semantic: fabric
  const creamShield = paint('plaster', 0xe0d4ba); // semantic: plaster
  const ironDark = paint('metal', 0x292e36); // semantic: forged_metal
  const steelBright = paint('metal', 0x9aa4b0); // semantic: forged_metal
  const brassGold = paint('metal', 0xd6a642); // semantic: brass
  const brassAged = paint('metal', 0x99732b); // semantic: brass
  const cinderGlow = 0xff9a36; // semantic: emissive_rune

  // 1. Two-tier stepped octagonal tourney dais plinth grounded flush at Y = 0..10
  for (let dz = -20; dz <= 20; dz += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
      if (oct <= 19.5) {
        g.box(CX + dx, 0, CZ + dz, CX + dx, 4, CZ + dz, stonePlinth, 'stone');
      }
      if (oct <= 14.5) {
        g.box(CX + dx, 5, CZ + dz, CX + dx, 9, CZ + dz, sandstone, 'ashlar');
      }
    }
  }
  // Brass trim molding ring along upper dais edge
  g.box(CX - 14, 9, CZ - 14, CX + 14, 10, CZ + 14, sandstoneLight, 'ashlar');

  // 2. Central fluted sandstone & forged-iron tourney oath pillar (Y = 10..64)
  g.box(CX - 7, 10, CZ - 7, CX + 7, 15, CZ + 7, sandstoneLight, 'ashlar');
  g.box(CX - 6, 15, CZ - 6, CX + 6, 58, CZ + 6, sandstone, 'ashlar');
  // Corner iron & brass reinforcing pilasters along pillar shaft
  for (const dx of [-6, 6]) {
    for (const dz of [-6, 6]) {
      g.box(CX + dx, 15, CZ + dz, CX + dx, 58, CZ + dz, ironDark, 'forged_metal');
    }
  }
  // Decorative brass collar bands
  for (const by of [16, 36, 56]) {
    g.box(CX - 7, by, CZ - 7, CX + 7, by + 1, CZ + 7, brassAged, 'brass');
  }
  // Capital cornice & gilded Morningstar sun-crest finial (Y = 58..73)
  g.box(CX - 8, 58, CZ - 8, CX + 8, 62, CZ + 8, sandstoneLight, 'ashlar');
  g.box(CX - 5, 62, CZ - 5, CX + 5, 64, CZ + 5, brassAged, 'brass');
  g.box(CX - 2, 64, CZ - 2, CX + 2, 68, CZ + 2, brassGold, 'brass');
  // 8-point starburst morningstar finial
  g.box(CX - 1, 68, CZ - 1, CX + 1, 73, CZ + 1, brassGold, 'brass');
  g.box(CX - 5, 69, CZ - 1, CX + 5, 71, CZ + 1, brassGold, 'brass');
  g.box(CX - 1, 69, CZ - 5, CX + 1, 71, CZ + 5, brassGold, 'brass');
  g.box(CX - 1, 69, CZ - 1, CX + 1, 71, CZ + 1, cinderGlow, 'emissive_rune');

  // 3. Large quartered heater-shaped heraldic oath shield mounted on +Z pillar face (Y = 30..53)
  const shZ = CZ + 7;
  for (let y = 30; y <= 52; y += 1) {
    const t = (y - 30) / 22;
    const halfW = t < 0.45 ? Math.round(1 + (t / 0.45) * 8) : 9;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isBorder = Math.abs(dx) >= halfW - 1 || y <= 31 || y >= 51;
      const isCrimson = (dx < 0 && y >= 42) || (dx >= 0 && y < 42);
      const col = isBorder ? brassGold : (isCrimson ? crimsonCloth : creamShield);
      const mat = isBorder ? 'brass' : (isCrimson ? 'fabric' : 'plaster');
      g.box(CX + dx, y, shZ, CX + dx, y, shZ + 1, col, mat);
    }
  }
  // Raised gilded sun-boss in center of heraldic shield
  g.box(CX - 2, 40, shZ + 2, CX + 2, 44, shZ + 2, brassGold, 'brass');
  g.box(CX - 1, 41, shZ + 3, CX + 1, 43, shZ + 3, brassAged, 'brass');

  // 4. Twin crossed steel-tipped tourney lances flanking pillar with crimson pennants
  drawLineVoxel(g, CX - 13, 10, CZ + 2, CX + 15, 64, CZ + 2, 0, lanceWood, 'timber');
  drawLineVoxel(g, CX + 13, 10, CZ + 2, CX - 15, 64, CZ + 2, 0, lanceWood, 'timber');
  // Reinforce shaft thickness around pennant mount points for 6-connected visual solidity
  for (let y = 10; y <= 64; y += 1) {
    const t = (y - 10) / 54;
    const xR = Math.round((CX - 13) + 28 * t);
    const xL = Math.round((CX + 13) - 28 * t);
    g.box(xR, y, CZ + 2, xR + 1, y, CZ + 2, lanceWood, 'timber');
    g.box(xL - 1, y, CZ + 2, xL, y, CZ + 2, lanceWood, 'timber');
  }
  // Steel lance tips & conical vamplates
  g.box(CX + 14, 62, CZ + 1, CX + 16, 68, CZ + 3, steelBright, 'forged_metal');
  g.box(CX - 16, 62, CZ + 1, CX - 14, 68, CZ + 3, steelBright, 'forged_metal');
  // Crimson tourney swallowtail pennants mounted flush to lance shafts (x = ±11..±19 at y = 52..59)
  g.box(CX + 11, 52, CZ + 2, CX + 19, 59, CZ + 2, crimsonCloth, 'fabric');
  g.box(CX - 19, 52, CZ + 2, CX - 11, 59, CZ + 2, crimsonCloth, 'fabric');
  g.box(CX + 13, 55, CZ + 2, CX + 18, 56, CZ + 2, brassGold, 'brass');
  g.box(CX - 18, 55, CZ + 2, CX - 13, 56, CZ + 2, brassGold, 'brass');

  // 5. Front carved oak oath-chronicle lectern & twin cinder-ember brass braziers
  const lecZ = CZ + 13;
  g.box(CX - 4, 10, lecZ - 2, CX + 4, 21, lecZ + 2, oakLectern, 'timber');
  g.box(CX - 7, 21, lecZ - 3, CX + 7, 23, lecZ + 3, oakLectern, 'timber');
  // Open vellum Cinder Lists oath tome resting on lectern
  g.box(CX - 6, 23, lecZ - 2, CX + 6, 24, lecZ + 2, crimsonCloth, 'fabric');
  g.box(CX - 5, 24, lecZ - 1, CX - 1, 25, lecZ + 2, creamShield, 'plaster');
  g.box(CX + 1, 24, lecZ - 1, CX + 5, 25, lecZ + 2, creamShield, 'plaster');
  g.box(CX, 24, lecZ - 1, CX, 25, lecZ + 2, brassGold, 'brass');

  // Twin low brass cinder braziers flanking the front plinth corners
  for (const bx of [CX - 14, CX + 14]) {
    const bz = CZ + 12;
    g.box(bx - 3, 5, bz - 3, bx + 3, 14, bz + 3, stonePlinth, 'stone');
    g.box(bx - 4, 14, bz - 4, bx + 4, 17, bz + 4, brassAged, 'brass');
    g.box(bx - 3, 17, bz - 3, bx + 3, 19, bz + 3, ironDark, 'forged_metal');
    g.box(bx - 2, 18, bz - 2, bx + 2, 21, bz + 2, cinderGlow, 'emissive_rune');
  }

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.28,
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

export const build = buildOathOfTheCinderLists;
export default buildOathOfTheCinderLists;
