/**
 * @file src/content/packs/fauna/ranch_livestock_pets_and_coops/p6a_c8_rnch_dovecote_homing_perch.js
 * Phase 6 (Wave P6A06) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c8_rnch_dovecote_homing_perch` - 信鸽栖柱鸽舍 (Dovecote Homing Perch).
 * Pack: `pack_c8_ranch_livestock_pets_and_coops`.
 *
 * Pure deterministic hard-voxel ranch prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_rnch_dovecote_homing_perch';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '信鸽栖柱鸽舍',
  nameEn: 'Dovecote Homing Perch',
  lore: '八角鹅卵石台基上立起斜撑橡木栖柱，柱顶架设双层白灰雪松木信鸽巢阁，四面开有拱形鸽洞与外挑栖木平台，顶覆青灰瓦尖顶与青铜风标铃，基座旁置木桶谷袋。',
  category: 'prop',
  pack: 'pack_c8_ranch_livestock_pets_and_coops',
  functionalSlotType: 'ranch_coop',
  interactionPurpose: 'dispatch_or_receive_homing_pigeons',
  tags: Object.freeze(['fauna', 'ranch', 'dovecote', 'homing_perch', 'prop', 'c8', 'phase6']),
});

const VS = 0.025; // 25mm fine ranch carpentry resolution
const GRID_W = 84; // 2.10m
const GRID_H = 124; // 3.10m
const GRID_D = 84; // 2.10m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"tend_dovecote","kind":"control","socket":"sock_dovecote_perch","at":[0,1.35,0.85]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 1.75, depthM: 1.75, heightM: 3.05 }),
  semanticMaterialCategory: 'timber_oak_post',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_dovecote_perch","role":"ranch_tend","approachLocal":{"position":{"x":0,"y":0,"z":1.3}},"contactLocal":{"position":{"x":0,"y":0,"z":1.05}},"exitLocal":{"position":{"x":0,"y":0,"z":1.4}}}),
  ]),
});

function stampOctagon(g, cx, cz, y0, y1, radius, color, materialKey) {
  const cut = Math.round(radius * 1.42);
  for (let dx = -radius; dx <= radius; dx += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) > cut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, materialKey);
    }
  }
}

function buildDovecoteGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const cx = 42;
  const cz = 42;

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.025m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const stonePlinth = isHighDetail ? paint('ashlar', 0x6c6a64) : shadeColorHex(0x6c6a64, 1.0); // stone_cobble_plinth
  const stoneCap = isHighDetail ? paint('ashlar', 0x999489) : shadeColorHex(0x999489, 1.0); // stone_limestone_cap
  const oakPost = isHighDetail ? paint('timber', 0x5b3f28) : shadeColorHex(0x5b3f28, 1.0); // timber_oak_post
  const cedarTrim = isHighDetail ? paint('timber', 0x96683f) : shadeColorHex(0x96683f, 1.0); // timber_cedar_trim
  const plasterWall = isHighDetail ? paint('plaster', 0xdfd8c7) : shadeColorHex(0xdfd8c7, 1.0); // plaster_lime_whitewash
  const slateRoof = isHighDetail ? paint('tile', 0x3d4c5c) : shadeColorHex(0x3d4c5c, 1.0); // roof_slate_shingle
  const ironWork = isHighDetail ? paint('metal', 0x30353b) : shadeColorHex(0x30353b, 1.0); // metal_forged_iron
  const bronzeVane = isHighDetail ? paint('metal', 0xcfa042) : shadeColorHex(0xcfa042, 1.0); // metal_bronze_vane
  const burlapSack = isHighDetail ? paint('silk', 0xb39a6d) : shadeColorHex(0xb39a6d, 1.0); // fabric_burlap_sack
  const grainSeed = isHighDetail ? paint('thatch', 0xd6b458) : shadeColorHex(0xd6b458, 1.0); // grain_feed_millet
  const nestDark = shadeColorHex(0x28211b, 1.0); // interior_cubby_shadow

  // 1. Grounded stepped octagonal cobblestone plinth (flush on y = 0)
  stampOctagon(g, cx, cz, 0, 5, 28, stonePlinth, 'stone');
  stampOctagon(g, cx, cz, 6, 8, 22, stoneCap, 'ashlar');

  // 2. Heavy chamfered oak central post with 4 diagonal knee braces (y=9..54)
  g.box(cx - 5, 9, cz - 5, cx + 5, 16, cz + 5, oakPost, 'timber');
  g.box(cx - 4, 17, cz - 4, cx + 4, 54, cz + 4, oakPost, 'timber');
  // Forged iron collar bands around post base and waist
  g.box(cx - 5, 16, cz - 5, cx + 5, 18, cz + 5, ironWork, 'forged_metal');
  g.box(cx - 5, 36, cz - 5, cx + 5, 37, cz + 5, ironWork, 'forged_metal');

  // Four diagonal upper knee braces supporting the overhanging dovecote floor
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let s = 0; s < 14; s += 1) {
      const r = 4 + s;
      const y = 39 + s;
      g.box(
        cx + dx * r - (dz === 0 ? 1 : 2),
        y,
        cz + dz * r - (dx === 0 ? 1 : 2),
        cx + dx * r + (dz === 0 ? 1 : 2),
        y + 2,
        cz + dz * r + (dx === 0 ? 1 : 2),
        oakPost,
        'timber'
      );
    }
    // Lower foot buttresses anchoring post to plinth
    for (let s = 0; s < 8; s += 1) {
      const r = 13 - s;
      const y = 9 + s * 2;
      g.box(
        cx + dx * r - 1,
        y,
        cz + dz * r - 1,
        cx + dx * r + 1,
        y + 2,
        cz + dz * r + 1,
        cedarTrim,
        'timber'
      );
    }
  }

  // 3. Overhanging octagonal timber dovecote platform & carved fascia (y=53..57)
  stampOctagon(g, cx, cz, 53, 55, 22, oakPost, 'timber');
  stampOctagon(g, cx, cz, 56, 57, 24, cedarTrim, 'timber');

  // 4. Two-tier whitewashed-plaster & cedar timber-framed pigeon house (y=58..90)
  stampOctagon(g, cx, cz, 58, 89, 19, plasterWall, 'plaster');
  // Timber corner mullions & mid-belt molding
  for (const [ox, oz] of [[18, 7], [18, -7], [-18, 7], [-18, -7], [7, 18], [-7, 18], [7, -18], [-7, -18]]) {
    g.box(cx + ox - 1, 58, cz + oz - 1, cx + ox + 1, 90, cz + oz + 1, oakPost, 'timber');
  }
  stampOctagon(g, cx, cz, 73, 74, 21, cedarTrim, 'timber'); // mid-tier landing ledge
  stampOctagon(g, cx, cz, 89, 91, 21, oakPost, 'timber'); // eaves cornice

  // Recessed arched pigeonhole cubbies & projecting cedar landing perches on all 4 cardinal faces
  for (const tierY of [61, 77]) {
    for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const isZ = dz !== 0;
      for (const offset of [-5, 5]) {
        const hx = isZ ? cx + offset : cx + dx * 18;
        const hz = isZ ? cz + dz * 18 : cz + offset;
        // Recessed dark nest opening
        if (isZ) {
          g.box(hx - 2, tierY, hz - dz * 3, hx + 2, tierY + 7, hz + dz * 1, nestDark, 'timber');
          g.box(hx - 1, tierY + 8, hz - dz * 3, hx + 1, tierY + 9, hz + dz * 1, nestDark, 'timber');
          // Cedar arch trim & projecting perch bar
          g.box(hx - 3, tierY - 1, hz + dz * 1, hx + 3, tierY, hz + dz * 5, cedarTrim, 'timber');
          g.box(hx - 2, tierY - 2, hz + dz * 2, hx - 2, tierY - 1, hz + dz * 4, ironWork, 'forged_metal');
          g.box(hx + 2, tierY - 2, hz + dz * 2, hx + 2, tierY - 1, hz + dz * 4, ironWork, 'forged_metal');
        } else {
          g.box(hx - dx * 3, tierY, hz - 2, hx + dx * 1, tierY + 7, hz + 2, nestDark, 'timber');
          g.box(hx - dx * 3, tierY + 8, hz - 1, hx + dx * 1, tierY + 9, hz + 1, nestDark, 'timber');
          g.box(hx + dx * 1, tierY - 1, hz - 3, hx + dx * 5, tierY, hz + 3, cedarTrim, 'timber');
          g.box(hx + dx * 2, tierY - 2, hz - 2, hx + dx * 4, tierY - 1, hz - 2, ironWork, 'forged_metal');
          g.box(hx + dx * 2, tierY - 2, hz + 2, hx + dx * 4, tierY - 1, hz + 2, ironWork, 'forged_metal');
        }
      }
    }
  }

  // 5. Steep flared octagonal slate-shingle turret roof (y=92..113)
  for (let step = 0; step < 22; step += 1) {
    const rad = Math.max(2, Math.round(25 - step * 1.08));
    stampOctagon(g, cx, cz, 92 + step, 92 + step, rad, slateRoof, 'tile');
  }
  // Bronze cupola cap, homing bell & arrow weathervane finial (y=114..122)
  stampOctagon(g, cx, cz, 113, 115, 4, bronzeVane, 'brass');
  g.box(cx - 1, 115, cz - 1, cx + 1, 122, cz + 1, ironWork, 'forged_metal');
  g.box(cx - 10, 119, cz, cx + 10, 120, cz, bronzeVane, 'brass');
  g.box(cx + 8, 118, cz, cx + 11, 121, cz, bronzeVane, 'brass');
  g.box(cx - 11, 118, cz, cx - 8, 122, cz, bronzeVane, 'brass');

  // 6. Ground-level feed grain burlap sack & wooden millet bucket resting on plinth
  g.box(cx + 10, 9, cz + 8, cx + 20, 21, cz + 18, burlapSack, 'fabric');
  g.box(cx + 12, 22, cz + 10, cx + 18, 24, cz + 16, oakPost, 'timber'); // tied neck
  g.box(cx + 11, 24, cz + 9, cx + 19, 26, cz + 17, burlapSack, 'fabric');
  // Open wooden grain bucket on West plinth edge
  g.box(cx - 21, 9, cz + 7, cx - 12, 18, cz + 16, cedarTrim, 'timber');
  g.box(cx - 21, 11, cz + 7, cx - 12, 12, cz + 16, ironWork, 'forged_metal');
  g.box(cx - 21, 16, cz + 7, cx - 12, 17, cz + 16, ironWork, 'forged_metal');
  g.box(cx - 19, 17, cz + 9, cx - 14, 19, cz + 14, grainSeed, 'thatch');

  return g;
}

export function buildDovecoteHomingPerch(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildDovecoteGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.78,
    metalness: 0.18,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildDovecoteHomingPerch;
export const buildVisual = buildDovecoteHomingPerch;
export default buildDovecoteHomingPerch;
