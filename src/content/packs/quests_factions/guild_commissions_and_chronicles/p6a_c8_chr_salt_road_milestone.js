/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p6a_c8_chr_salt_road_milestone.js
 * Phase 6 (Wave P6A09) Pure-Deterministic Hard-Voxel Prop Module:
 * `c8_chr_salt_road_milestone` (盐道里程石碑 / Salt Road Caravan Milestone).
 * Pack: `pack_c8_guild_commissions_and_chronicles`.
 *
 * Zero `three` imports, zero top-level sync `build()`/`meshWithBakedAO()`,
 * default 1-voxel (0.03125m) `paint(kind, base)` sampling with semantic material annotations.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_salt_road_milestone';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  packId: 'pack_c8_guild_commissions_and_chronicles',
  name: '盐道里程石碑',
  nameEn: 'Salt Road Caravan Milestone',
  lore: '商队盐道沿途的圆顶花岗岩里程石碑，碑身嵌青铜车轮徽记与里数铭牌，侧装拴驼铁环，基座积满风吹凝结的雪白盐霜，脚边倚靠一只麻布盐袋与木盐斗。',
  category: 'prop',
  functionalSlotType: 'milestone',
  interactionPurpose: 'read_salt_road_distance_marker',
  voxelSizeMeters: 0.03125,
  tags: Object.freeze(['quests_factions', 'chronicle', 'salt_road', 'milestone', 'prop', 'c8', 'phase6']),
});

const VS = 0.03125; // 31.25mm fine prop micro-voxel
const GRID_W = 54;  // 1.6875m
const GRID_H = 66;  // 2.0625m
const GRID_D = 48;  // 1.50m
const CX = 25;
const CZ = 24;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_milestone_distance","kind":"text","socket":"sock_milestone_front","at":[0,1.05,0.3]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'prop',
  placement: 'outdoor_roadside',
  groundOffsetY: 0,
  footprintMeters: Object.freeze({ width: 1.55, depth: 1.35, height: 1.95 }),
  semanticMaterialCategory: 'stone_and_brass',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_milestone_front',
      role: 'text',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.9 }), yawRad: Math.PI }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.55 }), yawRad: Math.PI }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.0 }), yawRad: Math.PI }),
    }),
  ]),
});

export function buildSaltRoadMilestone(id = entryId, ctx = {}) {
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Per-voxel 1-cell (0.03125m) surface craft shaders (aligned to semantic_material_table.json)
  const kerbDark = paint('ashlar', 0x4b5057); // semantic: stone
  const graniteMid = paint('ashlar', 0x767c82); // semantic: ashlar
  const graniteLight = paint('ashlar', 0x9aa0a6); // semantic: ashlar
  const saltWhite = paint('plaster', 0xebeef0); // semantic: plaster
  const saltRim = paint('plaster', 0xd2dce0); // semantic: plaster
  const bronzeDark = paint('metal', 0x755729); // semantic: brass
  const brassBright = paint('metal', 0xd4a846); // semantic: brass
  const ironRing = paint('metal', 0x292f38); // semantic: forged_metal
  const burlapSack = paint('silk', 0xa89268); // semantic: fabric
  const ropeTie = paint('silk', 0x5c4228); // semantic: fabric
  const oakMeasure = paint('timber', 0x785536); // semantic: timber

  // 1. Grounded cobbled roadside kerb plinth with wind-blown white salt crusts (Y = 0..10)
  for (let dz = -17; dz <= 17; dz += 1) {
    for (let dx = -19; dx <= 21; dx += 1) {
      const r = Math.hypot((dx - 1) / 19, dz / 16);
      if (r <= 1.0) {
        const h = Math.max(1, Math.round((1 - r * r) * 5));
        const col = r > 0.78 ? kerbDark : (dx * dx + dz * dz) % 7 === 0 ? saltRim : graniteMid;
        const mat = r > 0.78 ? 'stone' : (dx * dx + dz * dz) % 7 === 0 ? 'plaster' : 'ashlar';
        g.box(CX + dx, 0, CZ + dz, CX + dx, h, CZ + dz, col, mat);
      }
    }
  }
  // Dressed square granite milestone plinth (Y = 4..12)
  g.box(CX - 11, 4, CZ - 10, CX + 11, 10, CZ + 10, kerbDark, 'stone');
  g.box(CX - 9, 10, CZ - 8, CX + 9, 12, CZ + 8, graniteLight, 'ashlar');

  // 2. Classic domed Romanesque carved granite milestone column (Y = 12..60)
  for (let y = 12; y <= 50; y += 1) {
    const t = (y - 12) / 38;
    const rx = Math.round(8.2 - t * 1.0);
    const rz = Math.round(7.2 - t * 0.8);
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.08) {
          g.box(CX + dx, y, CZ + dz, CX + dx, y, CZ + dz, y < 18 ? graniteMid : graniteLight, 'ashlar');
        }
      }
    }
  }
  // Projecting granite collar ring at Y = 47..49
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      if ((dx * dx) / 81 + (dz * dz) / 64 <= 1.05) {
        g.box(CX + dx, 47, CZ + dz, CX + dx, 49, CZ + dz, kerbDark, 'stone');
      }
    }
  }
  // Rounded granite dome cap (Y = 50..60)
  for (let dy = 0; dy <= 10; dy += 1) {
    const r = Math.max(1, Math.round(Math.sqrt(Math.max(0, 1 - (dy / 10) * (dy / 10))) * 7.4));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r + 0.25) {
          g.box(CX + dx, 50 + dy, CZ + dz, CX + dx, 50 + dy, CZ + dz, graniteLight, 'ashlar');
        }
      }
    }
  }

  // 3. Inlaid bronze caravan-wheel medallion & brass distance tablet on front (+Z) face
  // Wheel medallion (Y = 36..44)
  const wCy = 40;
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.3 && (d >= 3.0 || d <= 1.3 || dx === 0 || dy === 0)) {
        g.box(CX + dx, wCy + dy, CZ + 7, CX + dx, wCy + dy, CZ + 8, brassBright, 'forged_metal');
      }
    }
  }
  // Distance numeral plaque (Y = 21..33)
  g.box(CX - 5, 21, CZ + 7, CX + 5, 33, CZ + 8, bronzeDark, 'forged_metal');
  // Roman numeral distance bars & directional arrow
  g.box(CX - 3, 27, CZ + 8, CX - 3, 31, CZ + 8, brassBright, 'forged_metal');
  g.box(CX, 27, CZ + 8, CX, 31, CZ + 8, brassBright, 'forged_metal');
  g.box(CX + 3, 27, CZ + 8, CX + 3, 31, CZ + 8, brassBright, 'forged_metal');
  g.box(CX - 3, 23, CZ + 8, CX + 3, 24, CZ + 8, brassBright, 'forged_metal');

  // 4. Forged-iron caravan hitching ring bolted into left (-X) shaft
  g.box(CX - 9, 28, CZ - 1, CX - 7, 30, CZ + 1, ironRing, 'forged_metal');
  g.box(CX - 11, 24, CZ - 2, CX - 10, 29, CZ + 2, ironRing, 'forged_metal');
  g.clearBox(CX - 11, 25, CZ - 1, CX - 10, 28, CZ + 1);

  // 5. Crystalline white wind-blown salt drifts encrusted around base plinth (Y = 5..15)
  g.box(CX - 12, 5, CZ + 4, CX - 5, 13, CZ + 11, saltWhite, 'plaster');
  g.box(CX - 10, 12, CZ + 6, CX - 7, 15, CZ + 9, saltRim, 'plaster');
  g.box(CX + 5, 5, CZ - 10, CX + 12, 12, CZ - 4, saltWhite, 'plaster');
  g.box(CX - 7, 5, CZ - 12, CX + 4, 9, CZ - 8, saltRim, 'plaster');

  // 6. Leaning burlap merchant salt sack & oak salt-measure bucket on right (+X) plinth
  const sx = CX + 14;
  const sz = CZ + 5;
  for (let y = 4; y <= 21; y += 1) {
    const t = (y - 4) / 17;
    const rx = Math.max(2, Math.round(5.5 * Math.sin(t * 2.5 + 0.35)));
    const rz = Math.max(2, Math.round(5.0 * Math.sin(t * 2.5 + 0.35)));
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) <= 1.05) {
          const col = y === 17 ? ropeTie : y >= 19 ? saltWhite : burlapSack;
          const mat = y === 17 ? 'fabric' : y >= 19 ? 'plaster' : 'fabric';
          g.box(sx + dx, y, sz + dz, sx + dx, y, sz + dz, col, mat);
        }
      }
    }
  }
  // Small oak salt-measure scoop box resting beside sack (+X, -Z)
  g.box(CX + 13, 4, CZ - 6, CX + 19, 10, CZ, oakMeasure, 'timber');
  g.box(CX + 14, 9, CZ - 5, CX + 18, 11, CZ - 1, saltWhite, 'plaster');
  g.box(CX + 13, 6, CZ - 6, CX + 19, 6, CZ, ironRing, 'forged_metal');

  ctx.inspectGrid?.(g, 'root');
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.78,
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

export const build = buildSaltRoadMilestone;
export default buildSaltRoadMilestone;
