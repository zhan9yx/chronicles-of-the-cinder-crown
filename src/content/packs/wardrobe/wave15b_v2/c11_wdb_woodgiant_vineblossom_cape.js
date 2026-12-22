/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_woodgiant_vineblossom_cape.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Woodgiant Vineblossom Cape.
 * Living woodland leaf mantle draped with woven woody vine garlands, rose-pink blossom clusters, and scalloped petal hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const VINE_ID = 'c11_wdb_woodgiant_vineblossom_cape';
const U = 0.01;
const CLR = 0.064;
const MATS = Object.freeze(['fabric', 'timber', 'silk']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const VINE_CLOTH = Object.freeze([
  Object.freeze({
    id: 'vineblossom_leaf_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.0, -0.09]),
    widthM: 0.48,
    heightM: 0.58,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.015,
    minClearanceM: 0.058,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.64,
    damping: 0.24,
    windDrag: 0.44,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: VINE_ID,
  entryId: VINE_ID,
  label: 'Woodgiant Vineblossom Cape',
  labelZh: '林巨藤花披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLR,
  clearanceM: CLR,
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
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: VINE_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const canopy = normalizeHexNumber(dp.primary, 0x2f693e);
  const sprout = normalizeHexNumber(dp.secondary, 0x6ea854);
  const blossom = normalizeHexNumber(dp.accent, 0xe88ca8);
  const vine = normalizeHexNumber(dp.leather, 0x5c3f26);

  const pal = {
    primary: hexNumberToString(canopy),
    secondary: hexNumberToString(sprout),
    accent: hexNumberToString(blossom),
    metal: hexNumberToString(0x9a8c58),
    leather: hexNumberToString(vine),
  };

  const g = new VoxelCraftGrid(60, 68, 40, { voxelSizeMeters: U, materialKeys: MATS });
  const cLeaf = makeScaledPaint('silk', canopy, U, { blendBase: 0.42 });
  const cLeafD = makeScaledPaint('silk', scaleLinearHex(canopy, 0.65), U, { blendBase: 0.45 });
  const cSprout = makeScaledPaint('silk', sprout, U, { blendBase: 0.36 });
  const cBloom = makeScaledPaint('silk', blossom, U, { blendBase: 0.3 });
  const cVine = makeScaledPaint('timber', vine, U, { blendBase: 0.42 });

  const cx = 30;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 58 && iy >= 2 && iy < 66 && iz >= 2 && iz < 38) g.set(ix, iy, iz, col, m);
  };

  // Multi-tiered overlapping botanical leaf mantle (y=7..58) with rounded clover-lobe hem
  for (let y = 7; y <= 58; y += 1) {
    const f = (58 - y) / 51;
    const halfW = 17.5 + Math.sin(f * Math.PI * 0.85) * 8.5;
    const zBack = cz - 9.5 - f * 5.0;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / Math.max(1, halfW);
      // 3-lobe botanical petal hem
      const lobeMin = 7 + (1 - Math.abs(Math.cos(nx * Math.PI * 1.5))) * 8.0;
      if (y < lobeMin) continue;

      const zArc = zBack + nx * nx * 8.5;
      const tierStep = Math.floor((58 - y) / 11);
      const tierOut = (tierStep % 2 === 0) ? 0.6 : 0;
      for (let t = 0; t < 3; t += 1) {
        const px = cx + dx;
        const pz = zArc - tierOut - t * 0.85;
        // Twining woody vine garland curving in S-wave down back of cape
        const vineX = Math.sin(y * 0.16) * 11.0;
        const onVine = Math.abs(dx - vineX) <= 1.6 && t === 0;
        const isBloom = onVine && ((y % 9 === 0) || (y % 9 === 1));
        const isBorder = y <= lobeMin + 2.0 || (58 - y) % 11 === 0;
        let col = t === 2 ? cLeafD(px, y, pz) : cLeaf(px, y, pz);
        let mat = 1;
        if (isBloom) {
          col = cBloom(px, y, pz);
          mat = 3;
        } else if (onVine) {
          col = cVine(px, y, pz);
          mat = 2;
        } else if (isBorder) {
          col = cSprout(px, y, pz);
          mat = 1;
        }
        put(px, y, pz, col, mat);
      }
    }
  }

  // Braided woody vine collar wreath wrapping around shoulders & blossoming at front clasp
  const rx = 18.8;
  const rz = 13.0;
  const steps = Math.ceil((Math.PI * 2) / (0.35 / rx));
  for (let i = 0; i < steps; i += 1) {
    const th = (i / steps) * Math.PI * 2;
    const ca = Math.cos(th);
    const sa = Math.sin(th);
    const braidY = 55 + Math.sin(th * 8) * 1.4;
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dr = 0; dr < 2; dr += 1) {
        const px = cx + ca * (rx + dr * 0.9);
        const pz = cz + sa * (rz + dr * 0.9);
        const isFlower = (i % 18 < 4) && dy >= 0 && dr === 1;
        const isLeaf = dy === -2;
        put(px, braidY + dy, pz, isFlower ? cBloom(px, braidY + dy, pz) : (isLeaf ? cSprout(px, braidY + dy, pz) : cVine(px, braidY + dy, pz)), isFlower ? 3 : isLeaf ? 1 : 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(VINE_ID, g, {
    lodLevel: lod,
    id: VINE_ID,
    entryId: VINE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLR,
    clearanceM: CLR,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: VINE_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: g,
    clothParts: VINE_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
