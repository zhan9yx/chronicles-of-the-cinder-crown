/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p6a_c9_clu_violet_fume_rock_seam.js
 * Phase 6 (Wave P6A01) Pure-Deterministic Hard-Surface Voxel Prop:
 * `c9_clu_violet_fume_rock_seam` - 紫烟矿脉裂岩 (Violet-Fume Mineral Rock Seam).
 * Pack: `pack_c9_rare_encounter_clue_sites`.
 *
 * Pure deterministic hard-voxel geological clue-site prop. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_violet_fume_rock_seam';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '紫烟矿脉裂岩',
  nameEn: 'Violet-Fume Mineral Rock Seam',
  lore: '深色层理玄武岩斜裂出一道贯穿岩体的矿脉缝隙，缝壁凝结淡紫硫磺矿壳与棱角分明的紫晶簇，下层岩台遗留探矿队钉入的铁岩钉与裂口青铜勘探灯。',
  category: 'prop',
  pack: 'pack_c9_rare_encounter_clue_sites',
  functionalSlotType: 'clue_site',
  interactionPurpose: 'inspect_violet_mineral_rock_seam',
  tags: Object.freeze(['biomes', 'clue_site', 'mineral_seam', 'violet_crystal', 'prop', 'c9', 'phase6']),
});

const VS = 0.025; // 25mm geological outcrop prop resolution
const GRID_W = 112; // 2.80m
const GRID_H = 96; // 2.40m
const GRID_D = 104; // 2.60m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"inspect_seam","kind":"clue","socket":"sock_seam_sample","at":[0,0.95,0.9]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'prop',
  placement: 'outdoor_ground',
  footprint: Object.freeze({ widthM: 2.55, depthM: 2.35, heightM: 2.35 }),
  semanticMaterialCategory: 'stone_basalt_crag',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_seam_sample","role":"clue_inspect","approachLocal":{"position":{"x":0,"y":0,"z":1.5}},"contactLocal":{"position":{"x":0,"y":0,"z":1.25}},"exitLocal":{"position":{"x":0,"y":0,"z":1.6}}}),
  ]),
});

function stampCrystalSpire(g, bx, by, bz, dxDir, dyLen, dzDir, radius, outerCol, coreCol) {
  for (let t = 0; t <= dyLen; t += 1) {
    const cx = Math.round(bx + dxDir * t);
    const cy = Math.round(by + t);
    const cz = Math.round(bz + dzDir * t);
    const r = Math.max(0, Math.round(radius * (1 - t / (dyLen + 2))));
    for (let ox = -r; ox <= r; ox += 1) {
      for (let oz = -r; oz <= r; oz += 1) {
        if (Math.abs(ox) + Math.abs(oz) > r + 1) continue;
        const isCore = Math.abs(ox) <= 1 && Math.abs(oz) <= 1 && t > Math.floor(dyLen * 0.35);
        g.set(cx + ox, cy, cz + oz, isCore ? coreCol : outerCol);
      }
    }
  }
}

function buildVioletFumeRockSeamGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.025m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const basalt = isHighDetail ? paint('ashlar', 0x353842) : shadeColorHex(0x353842, 1.0); // stone_basalt_crag
  const shale = isHighDetail ? paint('ashlar', 0x4f5260) : shadeColorHex(0x4f5260, 1.0); // stone_shale_strata
  const crust = isHighDetail ? paint('plaster', 0x9d90a8) : shadeColorHex(0x9d90a8, 1.0); // mineral_sulfur_crust
  const amethyst = isHighDetail ? paint('glaze', 0x7d44a6) : shadeColorHex(0x7d44a6, 1.0); // crystal_amethyst_seam
  const violetCore = isHighDetail ? paint('glaze', 0xb36ee0) : shadeColorHex(0xb36ee0, 1.0); // crystal_violet_core
  const pitonIron = isHighDetail ? paint('metal', 0x3c434d) : shadeColorHex(0x3c434d, 1.0); // metal_forged_piton
  const lanternBronze = isHighDetail ? paint('metal', 0xb8893c) : shadeColorHex(0xb8893c, 1.0); // metal_bronze_lantern
  const woodStake = isHighDetail ? paint('timber', 0x5c3e26) : shadeColorHex(0x5c3e26, 1.0); // timber_survey_stake

  // 1. Stratified stepped basalt & shale bedrock apron (flush on y = 0)
  for (let x = 8; x <= 103; x += 1) {
    for (let z = 10; z <= 94; z += 1) {
      const nx = (x - 56) / 48;
      const nz = (z - 52) / 42;
      const rad = Math.hypot(nx, nz);
      const ridge = Math.sin(x * 0.14 + z * 0.09) * 0.12 + Math.cos(z * 0.17 - x * 0.07) * 0.08;
      if (rad + ridge > 1.02) continue;

      // Diagonal geological fissure seam running SW -> NE across the outcrop
      const seamOffset = (x - 56) * 0.65 - (z - 52) * 0.78;
      const seamDist = Math.abs(seamOffset);

      // Twin leaning basalt crags flanking the mineral seam
      let h = Math.round((1.05 - rad) * 26);
      if (seamOffset < -4) {
        // West-North taller main crag
        const peakW = Math.hypot((x - 38) / 26, (z - 48) / 26);
        if (peakW < 1.15) h = Math.max(h, Math.round((1.15 - peakW) * 74));
      } else if (seamOffset > 4) {
        // East-South secondary stepped crag
        const peakE = Math.hypot((x - 74) / 24, (z - 54) / 24);
        if (peakE < 1.1) h = Math.max(h, Math.round((1.1 - peakE) * 56));
      }

      // Quantize into geological strata shelves
      h = Math.max(3, Math.min(86, Math.round(h / 3) * 3));

      if (seamDist < 5.2 && rad < 0.78) {
        // Deep hollow mineral seam floor & mineral crust lining
        const floorH = Math.max(4, Math.min(18, Math.round((0.8 - rad) * 18)));
        g.box(x, 0, z, x, floorH - 2, z, basalt);
        g.box(x, floorH - 1, z, x, floorH, z, seamDist < 2.2 ? amethyst : crust);
      } else {
        const isSeamRim = seamDist < 8.5 && rad < 0.82;
        for (let y = 0; y <= h; y += 1) {
          const isStrataBand = Math.floor(y / 9) % 2 === 1;
          let col = isStrataBand ? shale : basalt;
          if (isSeamRim && y > h - 6) col = crust;
          g.set(x, y, z, col);
        }
      }
    }
  }

  // 2. Jagged amethyst-violet mineral crystal clusters erupting along the rock seam
  stampCrystalSpire(g, 52, 14, 48, 0.14, 34, -0.10, 4, amethyst, violetCore);
  stampCrystalSpire(g, 58, 14, 54, -0.12, 28, 0.14, 4, amethyst, violetCore);
  stampCrystalSpire(g, 46, 16, 42, -0.18, 24, -0.12, 3, amethyst, violetCore);
  stampCrystalSpire(g, 64, 12, 60, 0.16, 22, 0.10, 3, amethyst, violetCore);
  stampCrystalSpire(g, 40, 12, 36, -0.20, 18, -0.14, 3, amethyst, violetCore);
  stampCrystalSpire(g, 70, 10, 68, 0.22, 16, 0.16, 3, amethyst, violetCore);
  // Secondary perched crystal veins sprouting from the inner crag walls
  stampCrystalSpire(g, 45, 34, 48, 0.28, 18, 0.10, 3, amethyst, violetCore);
  stampCrystalSpire(g, 65, 28, 50, -0.26, 16, -0.08, 3, amethyst, violetCore);

  // 3. Loose scree boulders grounded around the perimeter
  g.box(14, 0, 74, 24, 6, 84, basalt);
  g.box(16, 7, 76, 22, 9, 82, shale);
  g.box(84, 0, 18, 96, 7, 29, basalt);
  g.box(86, 8, 20, 93, 11, 27, crust);

  // 4. Expedition clue props: driven iron survey piton, wooden marker stake & bronze field lantern
  // Iron piton hammered into lower West crag ledge with bronze ring
  g.box(26, 14, 64, 30, 22, 68, pitonIron, 'forged_metal');
  g.box(25, 22, 63, 31, 24, 69, lanternBronze, 'forged_metal');

  // Wooden geological survey stake driven near South-East entrance to seam
  g.box(74, 4, 76, 77, 26, 79, woodStake);
  g.box(72, 20, 75, 80, 24, 76, lanternBronze, 'forged_metal');

  // Bronze expedition field lantern resting flat on a level rock shelf (x=54..62, z=74..82)
  g.box(52, 0, 72, 64, 11, 84, shale);
  g.box(54, 12, 74, 62, 14, 82, lanternBronze, 'forged_metal');
  g.box(55, 15, 75, 61, 23, 81, pitonIron, 'forged_metal');
  g.clearBox(56, 16, 76, 60, 22, 80);
  g.box(57, 16, 77, 59, 21, 79, violetCore);
  g.box(54, 24, 74, 62, 26, 82, lanternBronze, 'forged_metal');
  g.box(56, 27, 76, 60, 29, 80, lanternBronze, 'forged_metal');

  return g;
}

function __w23cOrigBuild(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildVioletFumeRockSeamGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.72,
    metalness: 0.24,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildVioletFumeRockSeam;
export const buildVisual = buildVioletFumeRockSeam;
export default buildVioletFumeRockSeam;

function __w23cRemapMatte(res, semanticKey) {
  if (!res || typeof res !== "object" || !semanticKey) return res;
  const rk = (k) => (k === "matte_voxel" || k === "" ? semanticKey : k);
  if (Array.isArray(res.materialKeys)) res.materialKeys = res.materialKeys.map(rk);
  if (res.meta && Array.isArray(res.meta.materialKeys)) res.meta.materialKeys = res.meta.materialKeys.map(rk);
  for (const buf of (res.object3D?.buffers || res.buffers || [])) {
    if (buf && (buf.materialKey === "matte_voxel" || buf.materialKey === "")) buf.materialKey = semanticKey;
    if (buf && (buf.material === "matte_voxel" || buf.material === "")) buf.material = semanticKey;
  }
  return res;
}
export function buildVioletFumeRockSeam(...args) { return __w23cRemapMatte(__w23cOrigBuild(...args), "stone_basalt"); }
