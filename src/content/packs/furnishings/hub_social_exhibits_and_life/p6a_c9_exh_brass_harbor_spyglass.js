/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p6a_c9_exh_brass_harbor_spyglass.js
 * Phase 6 (Wave P6A10) Pure-Deterministic Hard-Surface Voxel Furnishing:
 * `c9_exh_brass_harbor_spyglass` - 港口黄铜落地望远镜 (Brass Harbor Pedestal Spyglass).
 * Pack: `pack_c9_hub_social_exhibits_and_life`.
 *
 * Pure deterministic hard-voxel harbor promenade furnishing. Zero `three` imports, zero top-level build calls.
 * Semantic materials aligned with `docs/architecture_research/semantic_material_table.json`.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_brass_harbor_spyglass';
export const ASSET_ID = entryId;

export const ASSET_META = Object.freeze({
  id: entryId,
  name: '港口黄铜落地望远镜',
  nameEn: 'Brass Harbor Pedestal Spyglass',
  lore: '港湾观景台落地黄铜望远镜，八角青石铜嵌底座承托红木三脚立柱与方位刻度转盘，仰角支架托起多节黄铜镜筒、皮革握套、寻星副镜与湛蓝物镜片。',
  category: 'furnishing',
  pack: 'pack_c9_hub_social_exhibits_and_life',
  functionalSlotType: 'social_exhibit',
  interactionPurpose: 'peer_through_brass_harbor_spyglass',
  tags: Object.freeze(['furnishings', 'hub_social', 'spyglass', 'brass', 'harbor', 'c9', 'phase6']),
});

const VS = 0.018; // 18mm precision optical instrument resolution
const GRID_W = 76; // 1.368m
const GRID_H = 112; // 2.016m
const GRID_D = 88; // 1.584m

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({"id":"use_spyglass","kind":"control","socket":"sock_spyglass_view","at":[0,1.48,-0.58]}),
  ]),
});

export const furnishingMeta = Object.freeze({
  assetId: entryId,
  category: 'furnishing',
  placement: 'indoor_or_outdoor',
  footprint: Object.freeze({ widthM: 1.2, depthM: 1.4, heightM: 1.98 }),
  semanticMaterialCategory: 'metal_brass_polished',
  interactionSockets: Object.freeze([
    Object.freeze({"id":"sock_spyglass_view","role":"view_horizon","approachLocal":{"position":{"x":0,"y":0,"z":-1.07}},"contactLocal":{"position":{"x":0,"y":0,"z":-0.82}},"exitLocal":{"position":{"x":0,"y":0,"z":-1.17}}}),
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

function stampDiscZ(g, cx, cy, cz, r, color, materialKey) {
  for (let dx = -r; dx <= r; dx += 1) {
    for (let dy = -r; dy <= r; dy += 1) {
      if (Math.hypot(dx, dy) <= r + 0.25) {
        g.set(cx + dx, cy + dy, cz, color, materialKey);
      }
    }
  }
}

function buildBrassHarborSpyglassGrid(isHighDetail) {
  const g = new VoxelCraftGrid(GRID_W, GRID_H, GRID_D, { voxelSizeMeters: VS });
  const cx = 38;
  const cz = 44;

  // Semantic material palette aligned with docs/architecture_research/semantic_material_table.json
  // 1-voxel (0.018m) paint() sampling in LOD0; smooth hex fallback in LOD1
  const graniteBase = isHighDetail ? paint('ashlar', 0x636970) : shadeColorHex(0x636970, 1.0); // stone_harbor_granite
  const graniteTrim = isHighDetail ? paint('ashlar', 0x91979e) : shadeColorHex(0x91979e, 1.0); // stone_granite_trim
  const mahogany = isHighDetail ? paint('timber', 0x5e3421) : shadeColorHex(0x5e3421, 1.0); // timber_mahogany_turned
  const brassGold = isHighDetail ? paint('metal', 0xd9aa42) : shadeColorHex(0xd9aa42, 1.0); // metal_brass_polished
  const bronzeAged = isHighDetail ? paint('metal', 0x946d2b) : shadeColorHex(0x946d2b, 1.0); // metal_bronze_aged
  const ironDark = isHighDetail ? paint('metal', 0x2e343c) : shadeColorHex(0x2e343c, 1.0); // metal_forged_iron
  const leatherWrap = isHighDetail ? paint('fur', 0x4f2c1c) : shadeColorHex(0x4f2c1c, 1.0); // leather_grip_wrap
  const opticalLens = isHighDetail ? paint('glaze', 0x4fa3c7) : shadeColorHex(0x4fa3c7, 1.0); // glaze_optical_lens

  // 1. Grounded octagonal granite promenade pedestal with inlaid brass compass ring (flush on y = 0)
  stampOctagon(g, cx, cz, 0, 6, 28, graniteBase, 'ashlar');
  stampOctagon(g, cx, cz, 7, 11, 23, graniteTrim, 'ashlar');
  stampOctagon(g, cx, cz, 12, 13, 18, bronzeAged, 'forged_metal');
  // Brass cardinal compass studs on stone ledge
  g.box(cx - 24, 7, cz - 1, cx + 24, 7, cz + 1, brassGold, 'forged_metal');
  g.box(cx - 1, 7, cz - 24, cx + 1, 7, cz + 24, brassGold, 'forged_metal');

  // 2. Turned mahogany tripod-and-column marine stand (y=14..68)
  // Central turned brass-ringed pillar
  stampOctagon(g, cx, cz, 14, 24, 6, mahogany, 'timber');
  stampOctagon(g, cx, cz, 25, 28, 7, bronzeAged, 'forged_metal');
  stampOctagon(g, cx, cz, 29, 54, 5, mahogany, 'timber');
  stampOctagon(g, cx, cz, 55, 60, 7, bronzeAged, 'forged_metal');
  stampOctagon(g, cx, cz, 61, 66, 9, brassGold, 'forged_metal'); // azimuth compass drum

  // Three sweeping mahogany tripod legs anchored firmly onto the octagonal pedestal
  const legAngles = [Math.PI * 0.5, Math.PI * 0.5 + (Math.PI * 2) / 3, Math.PI * 0.5 + (Math.PI * 4) / 3];
  for (const ang of legAngles) {
    for (let s = 0; s <= 46; s += 1) {
      const t = s / 46;
      const r = 19 * (1 - t) + 5 * t;
      const lx = cx + Math.round(Math.cos(ang) * r);
      const lz = cz + Math.round(Math.sin(ang) * r);
      const ly = 12 + s;
      const isCollar = s < 4 || s === 22 || s > 42;
      g.box(lx - 2, ly, lz - 2, lx + 2, ly + 1, lz + 2, isCollar ? bronzeAged : mahogany, isCollar ? 'forged_metal' : 'timber');
    }
  }

  // 3. Yoke cradle, altitude gear sector & hand-crank wheel (y=66..85)
  g.box(cx - 10, 67, cz - 4, cx + 10, 70, cz + 4, bronzeAged, 'forged_metal');
  g.box(cx - 10, 70, cz - 3, cx - 7, 84, cz + 3, brassGold, 'forged_metal');
  g.box(cx + 7, 70, cz - 3, cx + 10, 84, cz + 3, brassGold, 'forged_metal');
  // Elevation axle & side adjustment handwheel
  g.box(cx - 13, 80, cz - 2, cx + 13, 83, cz + 2, ironDark, 'forged_metal');
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dz = -5; dz <= 5; dz += 1) {
      const d = Math.hypot(dy, dz);
      if (d >= 3.5 && d <= 5.2) {
        g.set(cx + 13, 81 + dy, cz + dz, brassGold, 'forged_metal');
      }
    }
  }

  // 4. Stepped-barrel polished-brass harbor spyglass angled upward (+Z is objective end, -Z is eyepiece)
  // Tube runs from z = 14 (eyepiece, y = 74) to z = 78 (objective dew shield, y = 96)
  for (let step = 0; step <= 64; step += 1) {
    const tz = 14 + step;
    const ty = Math.round(74 + step * 0.34);
    let r;
    let col = brassGold;
    let mKey = 'forged_metal';
    if (step < 8) {
      // Flared eyepiece cup & focusing drawtube
      r = step < 3 ? 4 : 3;
      col = step < 3 ? ironDark : bronzeAged;
    } else if (step < 18) {
      // Narrow brass drawtube
      r = 4;
      col = brassGold;
    } else if (step < 38) {
      // Leather-wrapped mid barrel with brass retaining rings
      r = 6;
      const isRing = step === 18 || step === 19 || step === 36 || step === 37;
      col = isRing ? brassGold : leatherWrap;
      mKey = isRing ? 'forged_metal' : 'fur';
    } else if (step < 56) {
      // Main polished-brass optical barrel
      r = 7;
      col = step % 9 === 0 ? bronzeAged : brassGold;
    } else {
      // Flared brass dew shield & objective rim
      r = 8;
      col = step === 64 ? bronzeAged : brassGold;
    }
    stampDiscZ(g, cx, ty, tz, r, col, mKey);
  }
  // Glazed optical sapphire-blue objective lens seated inside dew shield front
  stampDiscZ(g, cx, Math.round(74 + 61 * 0.34), 75, 6, opticalLens, 'glass');
  stampDiscZ(g, cx, Math.round(74 + 62 * 0.34), 76, 6, opticalLens, 'glass');

  // 5. Mounted parallel brass finder scope atop the main optical barrel
  g.box(cx - 1, 88, 36, cx + 1, 95, 38, bronzeAged, 'forged_metal');
  g.box(cx - 1, 93, 52, cx + 1, 100, 54, bronzeAged, 'forged_metal');
  for (let step = 0; step <= 26; step += 1) {
    const fz = 32 + step;
    const fy = Math.round(93 + step * 0.34);
    stampDiscZ(g, cx, fy, fz, 2, step > 22 ? bronzeAged : brassGold, 'forged_metal');
  }
  stampDiscZ(g, cx, Math.round(93 + 25 * 0.34), 57, 1, opticalLens, 'glass');

  return g;
}

export function buildBrassHarborSpyglass(id = entryId, ctx = {}) {
  const rawCtx = typeof id === 'object' && id !== null ? id : ctx;
  const resolvedId = typeof id === 'string' && id ? id : entryId;
  const lodLevel = rawCtx.lodLevel ?? rawCtx.lod ?? 0;
  const isHighDetail = lodLevel === 0;
  const effectiveCtx = { ...rawCtx, lodLevel };

  const g = buildBrassHarborSpyglassGrid(isHighDetail);
  effectiveCtx?.inspectGrid?.(g, 'root');

  return finish(resolvedId, g, effectiveCtx, {
    roughness: 0.48,
    metalness: 0.56,
    groundOffsetY: 0,
    furnishingMeta,
    atomicSpec,
  });
}

export const build = buildBrassHarborSpyglass;
export const buildVisual = buildBrassHarborSpyglass;
export default buildBrassHarborSpyglass;
