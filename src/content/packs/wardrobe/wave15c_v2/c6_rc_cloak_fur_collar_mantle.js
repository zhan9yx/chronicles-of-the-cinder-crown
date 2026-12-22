/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_cloak_fur_collar_mantle.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Fur Collar Mantle.
 * Thick plush timber-wolf fur ruff collar mounted over a spruce-wool back mantle lined in
 * deep burgundy, secured with crossed leather chest straps and full 16-field XPBD cloth panel.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const MANTLE_ID = 'c6_rc_cloak_fur_collar_mantle';
const VOX_SIZE = 0.01;
const GAP_M = 0.064;
const MAT_KEYS = Object.freeze(['fur', 'fabric', 'leather', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const MANTLE_CLOTH = Object.freeze([
  Object.freeze({
    id: 'fur_collar_mantle_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.48,
    heightM: 0.78,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.014,
    minClearanceM: 0.042,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.74,
    damping: 0.24,
    windDrag: 0.32,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MANTLE_ID,
  entryId: MANTLE_ID,
  label: 'Fur Collar Mantle',
  labelZh: '毛领厚披肩斗篷',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: MANTLE_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function furMantlePalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const spruce = normalizeHexNumber(s.primary, 0x263a34);
  const wolfFur = normalizeHexNumber(s.secondary, 0xbab4a8);
  const burgundy = normalizeHexNumber(s.accent, 0x6b222a);
  const iron = normalizeHexNumber(s.metal, 0x8b939c);
  const strap = normalizeHexNumber(s.leather, 0x472f1e);
  return {
    primary: hexNumberToString(spruce),
    secondary: hexNumberToString(wolfFur),
    accent: hexNumberToString(burgundy),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(strap),
    raw: { spruce, wolfFur, furTip: scaleLinearHex(wolfFur, 0.65), burgundy, iron, strap },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = furMantlePalette(o);

  const g = new VoxelCraftGrid(64, 56, 46, { voxelSizeMeters: VOX_SIZE, materialKeys: MAT_KEYS });
  const cSpruce = makeScaledPaint('silk', pal.raw.spruce, VOX_SIZE, { blendBase: 0.45 });
  const cFur = makeScaledPaint('fur', pal.raw.wolfFur, VOX_SIZE, { blendBase: 0.38 });
  const cFurTip = makeScaledPaint('fur', pal.raw.furTip, VOX_SIZE, { blendBase: 0.46 });
  const cBurg = makeScaledPaint('silk', pal.raw.burgundy, VOX_SIZE, { blendBase: 0.44 });
  const cStrap = makeScaledPaint('timber', pal.raw.strap, VOX_SIZE, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', pal.raw.iron, VOX_SIZE, { blendBase: 0.26 });

  const cx = 32;
  const cz = 22;

  // Flowing dorsal mantle drape (y=6..38) behind shoulders and back
  for (let y = 6; y <= 38; y += 1) {
    const f = (38 - y) / 32;
    const halfSpanX = 16.5 + f * 9.5;
    const zBack = cz - 11.5 - f * 5.2;
    for (let dx = -Math.ceil(halfSpanX); dx <= Math.ceil(halfSpanX); dx += 1) {
      const nx = dx / halfSpanX;
      const curveZ = zBack + (nx * nx) * 7.8;
      const ripple = Math.sin(nx * Math.PI * 3) * (1.2 * f);
      for (let t = 0; t <= 2; t += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(curveZ + ripple + t);
        if (px < 2 || px >= 62 || pz < 2 || pz >= 44) continue;
        const isHemFur = y <= 9;
        const isInner = t === 2 && !isHemFur;
        const col = isHemFur
          ? ((px + y) % 3 === 0 ? cFurTip(px, y, pz) : cFur(px, y, pz))
          : isInner
            ? cBurg(px, y, pz)
            : cSpruce(px, y, pz);
        g.set(px, y, pz, col, isHemFur ? 1 : 2);
      }
    }
  }

  // Thick tufted timber-wolf fur ruff collar wrapping neck & shoulders (y=36..49)
  const collarSteps = 128;
  for (let a = 0; a < collarSteps; a += 1) {
    const ang = (a / collarSteps) * Math.PI * 2;
    // Open front throat V-gap around +Z
    if (Math.sin(ang) > 0.72 && Math.abs(Math.cos(ang)) < 0.36) continue;
    const baseX = cx + Math.cos(ang) * 16.5;
    const baseZ = cz + Math.sin(ang) * 13.5;
    const baseY = 42.5 - Math.sin(ang) * 2.2;
    const tuftR = 4.6 + Math.sin(a * 0.65) * 0.85;
    for (let dy = -Math.ceil(tuftR); dy <= Math.ceil(tuftR); dy += 1) {
      for (let dr = -Math.ceil(tuftR); dr <= Math.ceil(tuftR); dr += 1) {
        const dist = Math.hypot(dy, dr);
        if (dist > tuftR) continue;
        const px = Math.round(baseX + Math.cos(ang) * dr);
        const py = Math.round(baseY + dy);
        const pz = Math.round(baseZ + Math.sin(ang) * dr);
        if (px < 2 || px >= 62 || py < 2 || py >= 54 || pz < 2 || pz >= 44) continue;
        const isTip = dist > tuftR - 1.4;
        g.set(px, py, pz, isTip ? cFurTip(px, py, pz) : cFur(px, py, pz), 1);
      }
    }
  }

  // Leather chest buckle strap bridging across the open front collar throat
  for (let dx = -7; dx <= 7; dx += 1) {
    for (let y = 37; y <= 39; y += 1) {
      const pz = cz + 13;
      const isBuckle = Math.abs(dx) <= 1 && y === 38;
      g.set(cx + dx, y, pz, isBuckle ? cIron(cx + dx, y, pz) : cStrap(cx + dx, y, pz), isBuckle ? 4 : 3);
      g.set(cx + dx, y, pz - 1, cStrap(cx + dx, y, pz - 1), 3);
    }
  }

  const handle = buildCraftAssetHandle(MANTLE_ID, g, {
    lodLevel: lod,
    id: MANTLE_ID,
    entryId: MANTLE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: MANTLE_CLOTH,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  });

  return {
    ...handle,
    grid: g,
    clothParts: MANTLE_CLOTH,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
