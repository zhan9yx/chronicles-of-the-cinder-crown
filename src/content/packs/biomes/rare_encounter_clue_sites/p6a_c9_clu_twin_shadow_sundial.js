/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_twin_shadow_sundial.js
 * Phase 6 (Wave P6A01) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c9_clu_twin_shadow_sundial` - 双影日晷遗迹 (Twin-Shadow Relic Sundial).
 * Pack: `pack_c9_rare_encounter_clue_sites`.
 *
 * Pure deterministic hard-voxel clue-site monument prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_twin_shadow_sundial';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '双影日晷遗迹',
  nameEn: 'Twin-Shadow Relic Sundial',
  lore: '三层八角黑曜石与浅灰岩台基上矗立着刻满古星刻度的柱式日晷盘，盘面竖立一金一铁交错双晷针，中环悬嵌苍青棱镜观测环，专供追查双影异象线索。',
  category: 'prop',
  pack: 'pack_c9_rare_encounter_clue_sites',
  functionalSlotType: 'clue_site',
  interactionPurpose: 'read_twin_shadow_sundial_alignment',
  tags: Object.freeze(['biomes', 'clue_site', 'sundial', 'celestial', 'prop', 'c9', 'phase6']),
});

const VS = 0.025; // 25mm precision monument prop resolution
const GRID_W = 104; // 2.60m
const GRID_H = 116; // 2.90m
const GRID_D = 104; // 2.60m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"read_dial","kind":"clue","socket":"sock_sundial_inspect","at":[0,1.55,0.95]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 2.35, depthM: 2.35, heightM: 2.85 }),
  semanticMaterialCategory: 'stone_limestone_carved',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_sundial_inspect","role":"clue_inspect","approachLocal":{"position":{"x":0,"y":0,"z":1.55}},"contactLocal":{"position":{"x":0,"y":0,"z":1.3}},"exitLocal":{"position":{"x":0,"y":0,"z":1.65}}}),
  ]),
});

function stampOctagonSlab(g, cx, cz, y0, y1, radius, color, materialKey) {
  const cut = Math.round(radius * 1.42);
  for (let dx = -radius; dx <= radius; dx += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      if (Math.abs(dx) + Math.abs(dz) > cut) continue;
      g.box(cx + dx, y0, cz + dz, cx + dx, y1, cz + dz, color, materialKey);
    }
  }
}

function buildTwinShadowSundialGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const cx = 52;
  const cz = 52;

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.025m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const limestone = isHighDetail ? paint('ashlar', 0xb9b2a1) : shadeColorHex(0xb9b2a1, 1.0); // stone_limestone_carved
  const limestoneDark = isHighDetail ? paint('ashlar', 0x8b8475) : shadeColorHex(0x8b8475, 1.0); // stone_ashlar_shadow
  const obsidian = isHighDetail ? paint('ashlar', 0x2f323a) : shadeColorHex(0x2f323a, 1.0); // stone_obsidian_inlay
  const mossStone = isHighDetail ? paint('ashlar', 0x596b57) : shadeColorHex(0x596b57, 1.0); // stone_moss_dais
  const goldBronze = isHighDetail ? paint('metal', 0xd4a442) : shadeColorHex(0xd4a442, 1.0); // metal_gilded_bronze
  const bronzeAged = isHighDetail ? paint('metal', 0x8c682b) : shadeColorHex(0x8c682b, 1.0); // metal_bronze_aged
  const lunarIron = isHighDetail ? paint('metal', 0x4f5a69) : shadeColorHex(0x4f5a69, 1.0); // metal_lunar_iron
  const prismGlaze = isHighDetail ? paint('glaze', 0x63b5c4) : shadeColorHex(0x63b5c4, 1.0); // glaze_celestial_prism

  // 1. Three-tier stepped octagonal stone dais grounded flush on y = 0
  stampOctagonSlab(g, cx, cz, 0, 5, 44, limestoneDark, 'ashlar');
  stampOctagonSlab(g, cx, cz, 6, 10, 36, limestone, 'ashlar');
  stampOctagonSlab(g, cx, cz, 11, 15, 28, obsidian, 'ashlar');
  // Cardinal gilded-bronze compass rays inlaid flush on tier 2
  g.box(cx - 34, 10, cz - 1, cx + 34, 10, cz + 1, goldBronze, 'brass');
  g.box(cx - 1, 10, cz - 34, cx + 1, 10, cz + 34, goldBronze, 'brass');
  // Subtle mossy patches along lower dais steps
  g.box(cx - 38, 0, cz + 18, cx - 28, 5, cz + 28, mossStone, 'foliage');
  g.box(cx + 26, 0, cz - 32, cx + 36, 5, cz - 22, mossStone, 'foliage');

  // 2. Fluted central stone pedestal column (y=16..56) with stepped base & capital
  stampOctagonSlab(g, cx, cz, 16, 20, 20, limestone, 'ashlar');
  stampOctagonSlab(g, cx, cz, 21, 51, 14, limestoneDark, 'ashlar');
  // Fluted vertical ribs on cardinal & diagonal axes
  for (const [ox, oz] of [[14, 0], [-14, 0], [0, 14], [0, -14], [10, 10], [-10, 10], [10, -10], [-10, -10]]) {
    g.box(cx + ox - 1, 21, cz + oz - 1, cx + ox + 1, 51, cz + oz + 1, limestone, 'ashlar');
  }
  // Recessed obsidian rune bands around pedestal waist
  stampOctagonSlab(g, cx, cz, 33, 37, 15, obsidian, 'ashlar');
  stampOctagonSlab(g, cx, cz, 35, 35, 16, goldBronze, 'brass');

  // Four ornate bronze scroll brackets supporting the overhanging dial table
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    for (let step = 0; step < 12; step += 1) {
      const r = 14 + step;
      const y = 44 + step;
      g.box(
        cx + dx * r - (dz === 0 ? 1 : 2),
        y,
        cz + dz * r - (dx === 0 ? 1 : 2),
        cx + dx * r + (dz === 0 ? 1 : 2),
        y + 2,
        cz + dz * r + (dx === 0 ? 1 : 2),
        bronzeAged,
        'brass'
      );
    }
  }

  // Stepped pedestal capital (y=52..57)
  stampOctagonSlab(g, cx, cz, 52, 54, 19, limestone, 'ashlar');
  stampOctagonSlab(g, cx, cz, 55, 57, 25, limestoneDark, 'ashlar');

  // 3. Broad circular sundial table plate (y=58..64, radius=32)
  for (let dx = -32; dx <= 32; dx += 1) {
    for (let dz = -32; dz <= 32; dz += 1) {
      const dist = Math.hypot(dx, dz);
      if (dist > 32.2) continue;
      if (dist >= 29.5) {
        g.box(cx + dx, 58, cz + dz, cx + dx, 65, cz + dz, goldBronze, 'brass');
      } else if (dist >= 24.5) {
        g.box(cx + dx, 58, cz + dz, cx + dx, 64, cz + dz, obsidian, 'ashlar');
      } else if (dist >= 21.5 && dist <= 23.0) {
        g.box(cx + dx, 58, cz + dz, cx + dx, 64, cz + dz, goldBronze, 'brass');
      } else {
        g.box(cx + dx, 58, cz + dz, cx + dx, 64, cz + dz, limestone, 'ashlar');
      }
    }
  }

  // 12 raised radial bronze hour markers around the obsidian chapter ring
  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    for (let r = 24; r <= 29; r += 1) {
      const mx = cx + Math.round(Math.cos(ang) * r);
      const mz = cz + Math.round(Math.sin(ang) * r);
      g.box(mx, 65, mz, mx + 1, 66, mz + 1, h % 3 === 0 ? goldBronze : bronzeAged, 'brass');
    }
  }

  // 4. Twin crossed gnomons (Solar Gilded Bronze Blade + Lunar Iron Crescent Fin)
  // Central bronze mounting hub
  g.box(cx - 5, 65, cz - 5, cx + 5, 70, cz + 5, bronzeAged, 'brass');
  g.box(cx - 3, 71, cz - 3, cx + 3, 74, cz + 3, goldBronze, 'brass');

  // Solar Gnomon (sweeping North-South gilded triangle fin rising to y=111)
  for (let dy = 0; dy <= 44; dy += 1) {
    const zBack = cz - 18 + Math.round(dy * 0.42);
    const zFront = cz + 18 - Math.round(dy * 0.16);
    if (zFront >= zBack) {
      g.box(cx - 1, 66 + dy, zBack, cx + 1, 66 + dy, zFront, dy % 6 === 0 ? bronzeAged : goldBronze, 'brass');
    }
  }
  // Open circular pierce inside solar gnomon for light-beam sighting
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dz = -6; dz <= 6; dz += 1) {
      if (Math.hypot(dy, dz) <= 5.4) {
        g.clearBox(cx - 1, 84 + dy, cz + 4 + dz, cx + 1, 84 + dy, cz + 4 + dz);
      }
    }
  }

  // Lunar Shadow Gnomon (opposed East-West dark iron curved blade rising to y=104)
  for (let dy = 0; dy <= 38; dy += 1) {
    const xLeft = cx - 18 + Math.round(dy * 0.22);
    const xRight = cx + 16 - Math.round(dy * 0.45);
    if (xRight >= xLeft) {
      g.box(xLeft, 66 + dy, cz - 1, xRight, 66 + dy, cz + 1, lunarIron, 'forged_metal');
    }
  }

  // 5. Suspended equatorial armillary ring & central celestial prism core (y=84..104)
  const ringY = 92;
  for (let a = 0; a < 72; a += 1) {
    const rad = (a / 72) * Math.PI * 2;
    const rx = cx + Math.round(Math.cos(rad) * 18);
    const ry = ringY + Math.round(Math.sin(rad) * 14);
    const rz = cz + Math.round(Math.sin(rad) * 11);
    g.box(rx - 1, ry - 1, rz - 1, rx + 1, ry + 1, rz + 1, a % 4 === 0 ? goldBronze : lunarIron, a % 4 === 0 ? 'brass' : 'forged_metal');
  }
  // Central prism crystal diamond anchored at intersection of both gnomons
  for (let dy = -4; dy <= 4; dy += 1) {
    const r = 4 - Math.abs(dy);
    g.box(cx - r, 91 + dy, cz - r, cx + r, 91 + dy, cz + r, prismGlaze, 'glaze');
  }
  // Solar pinnacle finial
  g.box(cx - 1, 110, cz + 10, cx + 1, 114, cz + 12, goldBronze, 'brass');

  return g;
}

export function buildTwinShadowSundial(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildTwinShadowSundialGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.68,
    metalness: 0.34,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildTwinShadowSundial;
export const buildVisual = buildTwinShadowSundial;
export default buildTwinShadowSundial;
