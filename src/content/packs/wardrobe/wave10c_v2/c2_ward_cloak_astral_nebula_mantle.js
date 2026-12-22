/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_cloak_astral_nebula_mantle.js
 * Wave-10C V2 Handcrafted Cloak (G-OPT13, L4): Astral Nebula Mantle.
 * Sweeping crescent starlight silk mantle with raised halo collar, glowing constellation rune border + XPBD silk drape.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const AST_ID = 'c2_ward_cloak_astral_nebula_mantle';
const UNIT = 0.01;
const GAP = 0.068;
const A_MATS = Object.freeze(['silk', 'forged_metal', 'emissive_rune']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SILK_CLOTH = Object.freeze([
  Object.freeze({
    id: 'astral_nebula_silk_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, 0.0, -0.15]),
    widthM: 0.52,
    heightM: 1.06,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.006,
    minClearanceM: 0.042,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.62,
    damping: 0.18,
    windDrag: 0.48,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: AST_ID,
  entryId: AST_ID,
  label: 'Astral Nebula Mantle',
  labelZh: '星云辉光长披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: SILK_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;
export const clothParts = SILK_CLOTH;

function nebulaPalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x1a1e47);
  const violet = normalizeHexNumber(s.secondary, 0x4b2a7d);
  const star = normalizeHexNumber(s.accent, 0x9ce2ff);
  const silver = normalizeHexNumber(s.metal, 0xd4dbe8);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(violet),
    accent: hexNumberToString(star),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(scaleLinearHex(indigo, 0.55)),
    c: { indigo, violet, star, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = nebulaPalette(o);
  const g = new VoxelCraftGrid(72, 74, 52, { voxelSizeMeters: UNIT, materialKeys: A_MATS });
  const pIndigo = makeScaledPaint('silk', pal.c.indigo, UNIT, { blendBase: 0.42 });
  const pViolet = makeScaledPaint('silk', pal.c.violet, UNIT, { blendBase: 0.38 });
  const pSilver = makeScaledPaint('metal', pal.c.silver, UNIT, { blendBase: 0.22 });

  const ox = 36;
  const oz = 25;
  for (let py = 3; py <= 69; py += 1) {
    const isHaloCollar = py >= 49;
    const f = isHaloCollar ? (py - 49) / 20 : (49 - py) / 46;
    const wingFlare = (py >= 38 && py <= 51) ? Math.sin(((py - 38) / 13) * Math.PI) * 7.5 : 0;
    const rx = isHaloCollar ? 12.2 + Math.sin(f * Math.PI * 0.72) * 11.2 : 14.0 + f * 17.8 + wingFlare;
    const rz = isHaloCollar ? 11.2 + f * 3.8 : 12.0 + f * 9.8;
    for (let pz = Math.floor(oz - rz - 1); pz <= Math.ceil(oz + rz + 1); pz += 1) {
      for (let px = Math.floor(ox - rx - 1); px <= Math.ceil(ox + rx + 1); px += 1) {
        const dx = px - ox;
        const dz = pz - oz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.5)) ** 2 + (dz / Math.max(2, rz - 2.5)) ** 2 < 1.0) continue;
        // Dramatic high crescent collar opening wide across the front
        if (dz > -2 && isHaloCollar) continue;
        if (dz > 2 && !isHaloCollar && py < 43 && Math.abs(dx) < 8.5 + f * 9.5) continue;
        // Pointed asymmetric sweeping center-back tail cut
        if (py < 15 && Math.abs(dx) > 6 + py * 1.4) continue;

        const isStarRune = dz < -4 && ((px * 7 + py * 11) % 31 === 0);
        const isSilverBorder = py <= 6 || (isHaloCollar && py >= 66) || (wingFlare > 5.0 && Math.abs(dx) > rx - 3.5);
        const isNebulaBand = Math.sin((px - py * 1.1) * 0.24) > 0.30;
        let col = isNebulaBand ? pViolet(px, py, pz) : pIndigo(px, py, pz);
        let mat = 1;
        if (isSilverBorder) { col = pSilver(px, py, pz); mat = 2; }
        else if (isStarRune) { col = pal.c.star; mat = 3; }
        if (px >= 2 && px < 70 && py >= 2 && py < 72 && pz >= 2 && pz < 50) g.set(px, py, pz, col, mat);
      }
    }
  }

  const handle = buildCraftAssetHandle(AST_ID, g, {
    lodLevel: lod,
    id: AST_ID,
    entryId: AST_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: SILK_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return { ...handle, grid: g, materialKeys: A_MATS, dyePalette: pal, clothParts: SILK_CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT }, meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
