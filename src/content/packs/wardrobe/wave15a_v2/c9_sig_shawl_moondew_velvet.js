/**
 * @file src/content/packs/wardrobe/wave15a_v2/c9_sig_shawl_moondew_velvet.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT13, L3): Moondew Velvet Shawl.
 * Deep twilight-plum velvet draped shoulder shawl with scalloped silver-lace border and opal brooch
 * layered cleanly over a fitted silver-trimmed evening bodice, with hoisted 16-field clothParts.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MOONDEW_ID = 'c9_sig_shawl_moondew_velvet';
const VS = 0.01;
const GAP = 0.036;
const VELVET_MATS = Object.freeze(['silk', 'fabric', 'metal', 'glaze']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const MOONDEW_CLOTH = Object.freeze([Object.freeze({
  id: 'moondew_velvet_shawl_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  anchorOffset: Object.freeze([0, 0.01, -0.08]),
  widthM: 0.44,
  heightM: 0.38,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 8]),
  thicknessM: 0.011,
  minClearanceM: 0.036,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso']),
  stiffness: 0.58,
  damping: 0.22,
  windDrag: 0.46,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MOONDEW_ID,
  entryId: MOONDEW_ID,
  label: 'Moondew Velvet Shawl',
  labelZh: '月露丝绒披肩上装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: MOONDEW_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function moondewPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const velvet = normalizeHexNumber(dp.primary, 0x3b2254);
  const lilac = normalizeHexNumber(dp.secondary, 0x7c629c);
  const opal = normalizeHexNumber(dp.accent, 0x7be0dc);
  const silver = normalizeHexNumber(dp.metal, 0xcad2e0);
  return {
    primary: hexNumberToString(velvet),
    secondary: hexNumberToString(lilac),
    accent: hexNumberToString(opal),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(0x2c1b3d),
    raw: { velvet, velvetDk: scaleLinearHex(velvet, 0.65), lilac, opal, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = moondewPalette(o);
  const g = new VoxelCraftGrid(58, 56, 46, { voxelSizeMeters: VS, materialKeys: VELVET_MATS });

  const pVel = makeScaledPaint('silk', pal.raw.velvet, VS, { blendBase: 0.44 });
  const pVelDk = makeScaledPaint('silk', pal.raw.velvetDk, VS, { blendBase: 0.46 });
  const pLil = makeScaledPaint('silk', pal.raw.lilac, VS, { blendBase: 0.38 });
  const pSil = makeScaledPaint('metal', pal.raw.silver, VS, { blendBase: 0.22 });
  const pOpal = makeScaledPaint('glaze', pal.raw.opal, VS, { blendBase: 0.24 });

  const cx = 29;
  const cz = 23;

  // Fitted twilight-lilac evening bodice (y=10..48) with clear vertical interior ray
  for (let y = 10; y <= 48; y += 1) {
    const f = (y - 10) / 38;
    const rx = y > 43 ? 19.2 - ((y - 43) / 5) * 6.8 : 18.0 + Math.sin(f * Math.PI) * 1.6;
    const rz = y > 43 ? 14.2 - ((y - 43) / 5) * 3.8 : 13.5 + Math.sin(f * Math.PI) * 1.1;
    for (let z = 4; z <= 42; z += 1) {
      for (let x = 4; x <= 54; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        // Clean sleeveless armholes in evening bodice beneath draped velvet shawl
        if (y >= 28 && y <= 42 && Math.abs(dx) > rx * 0.78 && Math.abs(dz) < 6.0) continue;
        const isTrim = y === 10 || y === 11 || y === 24;
        g.set(x, y, z, isTrim ? pSil(x, y, z) : (dz < 0 ? pVelDk(x, y, z) : pLil(x, y, z)), isTrim ? 3 : 2);
      }
    }
  }

  // Draped moondew velvet shoulder shawl cascading down upper arms & back (y=24..51)
  for (let y = 24; y <= 51; y += 1) {
    const drop = (51 - y) / 27;
    const rx = 20.6 + Math.sin(drop * Math.PI * 0.85) * 5.2;
    const rz = 15.2 + drop * 3.2;
    const steps = Math.ceil((2 * Math.PI * rx) / 0.35);
    for (let i = 0; i < steps; i += 1) {
      const a = (i / steps) * Math.PI * 2;
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      // Scalloped V-drape border: dips lowest in back (-Z) and front-V
      const dip = sa < 0 ? 24 + Math.abs(Math.sin(a * 6)) * 2.5 : 32 + Math.abs(ca) * 5.0;
      if (y < dip) continue;
      if (sa > 0.6 && y < 38 && Math.abs(ca) < 0.25) continue;
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + ca * (rx - w));
        const pz = Math.round(cz + sa * (rz - w));
        if (px < 2 || px >= 56 || pz < 2 || pz >= 44) continue;
        const isLace = y <= dip + 2.0;
        const isBrooch = sa > 0.72 && y >= 40 && y <= 45 && Math.abs(px - cx) <= 2;
        const isBezel = sa > 0.68 && y >= 39 && y <= 46 && Math.abs(px - cx) <= 3;
        const col = isBrooch ? pOpal(px, y, pz) : isBezel || isLace ? pSil(px, y, pz) : pVel(px, y, pz);
        g.set(px, y, pz, col, isBrooch ? 4 : isBezel || isLace ? 3 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(MOONDEW_ID, g, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: MOONDEW_ID,
    entryId: MOONDEW_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'silk',
    clothParts: MOONDEW_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: g,
    clothParts: MOONDEW_CLOTH,
    materialKeys: VELVET_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
