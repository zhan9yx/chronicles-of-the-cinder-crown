/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_twin_loop_ear_plaits.js
 * Wave-9C V2 Handcrafted Hair (G-OPT13): Twin-Loop Ear Plaits with Tassels.
 * WP-AC18 worst hair clearance-fail fix (-0.0223m): rebuilt full cranial cavity clear of ears/temples.
 * Includes full 16-field XPBD clothParts (twin_loop_tassel_stream).
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ENTRY_ID = 'c7_cloth_hair_twin_loop_ear_plaits';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'brass', 'fabric']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

const CLOTH_PARTS = Object.freeze([
  Object.freeze({
    id: 'twin_loop_tassel_stream',
    socketId: 'head.crown',
    anchorBones: Object.freeze(['head', 'neck']),
    anchorOffset: Object.freeze([0, -0.09, -0.03]),
    widthM: 0.28,
    heightM: 0.26,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 8]),
    thicknessM: 0.006,
    minClearanceM: 0.034,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'shoulder.L', 'shoulder.R']),
    stiffness: 0.66,
    damping: 0.18,
    windDrag: 0.45,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Twin-Loop Ear Plaits',
  labelZh: '双环耳侧编辫',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_VARIANTS,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_PARTS,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function loopDye(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hair = normalizeHexNumber(d.primary, 0x4b2f24);
  const sheen = normalizeHexNumber(d.secondary, 0x764c3a);
  const tassel = normalizeHexNumber(d.accent, 0xc75447);
  const bead = normalizeHexNumber(d.metal, 0xe6be63);
  return {
    primary: hexNumberToString(hair),
    secondary: hexNumberToString(sheen),
    accent: hexNumberToString(tassel),
    metal: hexNumberToString(bead),
    leather: hexNumberToString(scaleLinearHex(hair, 0.58)),
    hex: { hair, sheen, tassel, bead, root: scaleLinearHex(hair, 0.68) },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lod = cfg.lod === 1 ? 1 : 0;
  const variant = HAIR_VARIANTS.includes(cfg.hairVariant) ? cfg.hairVariant : 'hair.default';
  const lowMode = variant !== 'hair.default';
  const pal = loopDye(cfg);

  const g = new VoxelCraftGrid(58, 48, 46, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pRoot = makeScaledPaint('silk', pal.hex.root, VS, { blendBase: 0.55 });
  const pHair = makeScaledPaint('silk', pal.hex.hair, VS, { blendBase: 0.50 });
  const pSheen = makeScaledPaint('silk', pal.hex.sheen, VS, { blendBase: 0.45 });
  const pTassel = makeScaledPaint('silk', pal.hex.tassel, VS, { blendBase: 0.40 });
  const pBead = makeScaledPaint('metal', pal.hex.bead, VS, { blendBase: 0.28 });

  const cx = 29;
  const cy = 28;
  const cz = 23;

  function draw(x, y, z, col, m = 1) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 46 && iz >= 2 && iz < 44) g.set(ix, iy, iz, col, m);
  }

  // Rebuilt generous cranial cavity clearing ears and temples across all stature tiers
  for (let y = cy - 6; y <= cy + 16; y += 1) {
    for (let z = cz - 17; z <= cz + 17; z += 1) {
      for (let x = cx - 17; x <= cx + 17; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 13.6) ** 2 + (dy / 13.5) ** 2 + (dz / 13.6) ** 2 < 1.0) continue;
        if ((dx / 16.2) ** 2 + (dy / (lowMode ? 15.1 : 16.1)) ** 2 + (dz / 16.2) ** 2 > 1.0) continue;
        if (dz > 5.0 && dy < 6.4 - 0.03 * dx * dx) continue;
        const t = clamp((dy + 5) / 19, 0, 1);
        draw(x, y, z, t > 0.7 ? pSheen(x, y, z) : t < 0.28 ? pRoot(x, y, z) : pHair(x, y, z), 1);
      }
    }
  }

  // Iconic coiled twin-loop ear plaits tied with brass beads and crimson tassel drops
  for (const sgn of [-1, 1]) {
    const lx = cx + sgn * 16.4;
    const ly = cy - 3.5;
    // Solid anchor bridge from temple shell into loop top
    for (let bx = 0; bx <= 5; bx += 1) {
      draw(cx + sgn * (13.4 + bx * 0.6), cy + 1.0, cz + 0.5, pRoot(cx, cy, cz), 1);
      draw(cx + sgn * (13.4 + bx * 0.6), cy, cz - 0.5, pHair(cx, cy, cz), 1);
    }
    // Oval braided ear-loop ring
    for (let a = 0; a < 56; a += 1) {
      const ang = (a / 56) * Math.PI * 2;
      const px = lx + sgn * Math.cos(ang) * 4.4;
      const py = ly + Math.sin(ang) * 6.8;
      const pz = cz - 0.4 + Math.cos(ang * 2) * 0.9;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          for (let oz = -1; oz <= 1; oz += 1) {
            if (ox * ox + oy * oy + oz * oz <= 2.1) {
              draw(px + ox, py + oy, pz + oz, a % 7 < 3 ? pSheen(px, py, pz) : pHair(px, py, pz), 1);
            }
          }
        }
      }
    }
    // Brass bead collar + crimson silk tassel hanging straight down from loop bottom
    const tBaseY = ly - 7.0;
    const tX = lx;
    for (let ox = -2; ox <= 2; ox += 1) {
      for (let oz = -2; oz <= 2; oz += 1) {
        if (ox * ox + oz * oz <= 4.5) draw(tX + ox, tBaseY, cz + oz, pBead(tX, tBaseY, cz), 2);
      }
    }
    for (let ty = 1; ty <= 11; ty += 1) {
      const r = 1.1 + (ty / 11) * 1.1;
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          if (ox * ox + oz * oz <= r * r) draw(tX + ox, tBaseY - ty, cz + oz, pTassel(tX, tBaseY - ty, cz), 3);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, g, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT13',
    hairVariant: variant,
    materialId: 'silk',
    clothParts: CLOTH_PARTS,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    clothParts: CLOTH_PARTS,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
