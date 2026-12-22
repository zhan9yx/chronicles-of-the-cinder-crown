/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_cape_twin_clasp_cavalry.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Twin-Clasp Cavalry Cape.
 * Crisp royal-navy hussar cavalry shoulder cape with twin gilded lion-head shoulder clasps,
 * braided gold aiguillette chest chain, scarlet inner lining, and sweeping cavalier cut hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CAV_ID = 'c7_cloth_cape_twin_clasp_cavalry';
const U = 0.01;
const OFF_M = 0.064;
const CAV_MATS = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const CAV_CLOTH = Object.freeze([Object.freeze({
  id: 'cavalry_shoulder_cape_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  anchorOffset: Object.freeze([0, 0.01, -0.09]),
  widthM: 0.44,
  heightM: 0.48,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 9]),
  thicknessM: 0.013,
  minClearanceM: 0.056,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.66,
  damping: 0.24,
  windDrag: 0.44,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CAV_ID,
  entryId: CAV_ID,
  label: 'Twin-Clasp Cavalry Cape',
  labelZh: '双扣骑兵短披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF_M,
  clearanceM: OFF_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'angled_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CAV_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cavalryColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const navy = normalizeHexNumber(s.primary, 0x1d2d4e);
  const scarlet = normalizeHexNumber(s.secondary, 0x9c2026);
  const gold = normalizeHexNumber(s.metal, 0xe0b43c);
  return {
    primary: hexNumberToString(navy),
    secondary: hexNumberToString(scarlet),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x3a261a),
    c: { navy, navyHi: scaleLinearHex(navy, 1.32), scarlet, gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = cavalryColors(o);
  const g = new VoxelCraftGrid(58, 56, 44, { voxelSizeMeters: U, materialKeys: CAV_MATS });

  const cNavy = makeScaledPaint('silk', pal.c.navy, U, { blendBase: 0.44 });
  const cNavyHi = makeScaledPaint('silk', pal.c.navyHi, U, { blendBase: 0.40 });
  const cScar = makeScaledPaint('silk', pal.c.scarlet, U, { blendBase: 0.42 });
  const cGold = makeScaledPaint('metal', pal.c.gold, U, { blendBase: 0.22 });

  const cx = 29;
  const cz = 23;

  // Mid-length hussar cavalry cape with crisp diagonal sweep & gold-braided border (y=10..50)
  for (let y = 10; y <= 50; y += 1) {
    const f = (50 - y) / 40;
    const rx = 18.5 + f * 6.5;
    const rz = 13.4 + f * 4.5;
    const steps = Math.ceil((2 * Math.PI * rx) / 0.35);

    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Open front chest below shoulder collar line
      if (sa > 0.30 && y < 44) continue;
      // Cavalier diagonal bias hem: dips lowest at left-back (-X/-Z), rises cleanly at right hip (+X)
      const hemFloor = 10 + Math.max(0, ca * 9.0 + sa * 4.0);
      if (y < hemFloor) continue;

      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + ca * (rx - w));
        const pz = Math.round(cz + sa * (rz - w));
        if (px < 2 || px >= 56 || pz < 2 || pz >= 42) continue;

        const isGoldBorder = y <= hemFloor + 2.0 || y >= 49 || (sa > 0.22 && sa <= 0.36);
        const isEpaulet = y >= 45 && y <= 49 && Math.abs(ca) > 0.72;
        const isLining = w === 1 && y < 44;

        if (isGoldBorder || isEpaulet) {
          g.set(px, y, pz, cGold(px, y, pz), 3);
        } else if (isLining) {
          g.set(px, y, pz, cScar(px, y, pz), 2);
        } else {
          g.set(px, y, pz, Math.abs(Math.sin(a * 4)) < 0.15 ? cNavyHi(px, y, pz) : cNavy(px, y, pz), 1);
        }
      }
    }
  }

  // Twin gilded shoulder-clasp medallions linked by a draped catenary gold chest chain (front +Z)
  for (let dx = -12; dx <= 12; dx += 1) {
    const sag = Math.round((1 - (dx / 12) ** 2) * 5.0);
    const cyChain = 45 - sag;
    const czChain = Math.round(cz + Math.sqrt(Math.max(0.05, 1 - (dx / 19.5) ** 2)) * 13.8);
    const isMedallion = Math.abs(Math.abs(dx) - 10) <= 2;
    for (let dy = isMedallion ? -2 : -1; dy <= (isMedallion ? 2 : 0); dy += 1) {
      const px = cx + dx;
      const py = cyChain + dy;
      if (px >= 2 && px < 56 && py >= 2 && py < 54 && czChain < 42) {
        g.set(px, py, czChain, cGold(px, py, czChain), 3);
        g.set(px, py, czChain - 1, cGold(px, py, czChain - 1), 3);
      }
    }
  }

  const handle = buildCraftAssetHandle(CAV_ID, g, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: CAV_ID,
    entryId: CAV_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF_M,
    clearanceM: OFF_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: CAV_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: g,
    clothParts: CAV_CLOTH,
    materialKeys: CAV_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
