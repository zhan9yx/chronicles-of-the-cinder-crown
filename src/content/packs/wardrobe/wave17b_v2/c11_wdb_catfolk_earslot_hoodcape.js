/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_catfolk_earslot_hoodcape.js
 * Wave-17B V2 Handcrafted Headwear (G-OPT1, L2): Catfolk Ear-Slotted Hooded Shortcape.
 * Contoured rounded/pointed cowl hood with dual clearly visible carved leather-trimmed cat ear slots,
 * flared shoulder mantle drape, leather throat clasp, and sweeping pointed tail tip.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const HOOD_ID = 'c11_wdb_catfolk_earslot_hoodcape';
const VS_M = 0.01;
const CLEAR_M = 0.023;
const HOOD_MATS = Object.freeze(['fabric', 'leather', 'brass']);
const SAFE_Z = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HOOD_ID,
  entryId: HOOD_ID,
  label: 'Catfolk Ear-Slotted Hooded Shortcape',
  labelZh: '猫裔开耳兜帽短披肩',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_Z,
  declaredOpenings: Object.freeze(['head_socket', 'face_opening', 'ear_slot.L', 'ear_slot.R']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixHoodPalette(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const teal = normalizeHexNumber(d.primary, 0x2c4c4f);
  const trim = normalizeHexNumber(d.secondary, 0x5c3e2c);
  const brass = normalizeHexNumber(d.metal, 0xd4a44a);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(trim),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(trim),
    rgb: { teal, tealSh: scaleLinearHex(teal, 0.68), tealHi: scaleLinearHex(teal, 1.22), trim, trimHi: scaleLinearHex(trim, 1.28), brass },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const lodLv = cfg.lod === 1 ? 1 : 0;
  const pal = mixHoodPalette(cfg);

  const vg = new VoxelCraftGrid(44, 42, 48, { voxelSizeMeters: VS_M, materialKeys: HOOD_MATS });
  const pTeal = makeScaledPaint('silk', pal.rgb.teal, VS_M, { blendBase: 0.44 });
  const pSh = makeScaledPaint('silk', pal.rgb.tealSh, VS_M, { blendBase: 0.48 });
  const pHi = makeScaledPaint('silk', pal.rgb.tealHi, VS_M, { blendBase: 0.40 });
  const pTrim = makeScaledPaint('timber', pal.rgb.trim, VS_M, { blendBase: 0.42 });
  const pTrimHi = makeScaledPaint('timber', pal.rgb.trimHi, VS_M, { blendBase: 0.36 });
  const pBrass = makeScaledPaint('metal', pal.rgb.brass, VS_M, { blendBase: 0.24 });

  const midX = 22;
  const midZ = 23;
  const dot = (x, y, z, c, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 2 && iy < 40 && iz >= 2 && iz < 46) vg.set(ix, iy, iz, c, m);
  };

  // Helper: test whether world voxel falls inside either left/right carved cat-ear slot aperture
  const earSlotDist = (x, y, z) => {
    const ax = Math.abs(x - midX);
    // Ear slots sit high on the crown sides, angled gently forward for clear 3/4 & top-down readability
    const ex = (ax - 7.0) / 2.2;
    const ez = (z - (midZ + 1.0)) / 3.0;
    return ex * ex + ez * ez;
  };

  // Lower flared shortcape cowl collar wrapping neck/shoulders cleanly (y=4..12)
  for (let y = 4; y <= 12; y += 1) {
    const k = (y - 4) / 8;
    const rx = 18.2 - k * 4.4;
    const rz = 16.0 - k * 3.0;
    for (let z = Math.floor(midZ - rz - 1); z <= Math.ceil(midZ + rz + 1); z += 1) {
      for (let x = Math.floor(midX - rx - 1); x <= Math.ceil(midX + rx + 1); x += 1) {
        const dx = x - midX;
        const dz = z - midZ;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.4)) ** 2 + (dz / (rz - 2.4)) ** 2 < 1.0) continue;
        // Front throat notch with brass toggle clasp
        if (dz > 6 && Math.abs(dx) < 3.4) {
          if (y === 8 && Math.abs(dx) <= 3.5) dot(x, y, z, pBrass(x, y, z), 3);
          continue;
        }
        const edge = y <= 5;
        dot(x, y, z, edge ? pTrim(x, y, z) : (dz < 0 ? pSh(x, y, z) : pTeal(x, y, z)), edge ? 2 : 1);
      }
    }
  }

  for (let x = midX - 4; x <= midX + 4; x += 1) {
    dot(x, 8, midZ + 12, pBrass(x, 8, midZ + 12), 3);
    dot(x, 8, midZ + 13, pBrass(x, 8, midZ + 13), 3);
  }

  // Contoured rounded & pointed cowl hood dome (y=11..35) curving back gracefully into a hood point
  // Carves TWO unmistakable open cat-ear slots on the upper crown (y>=24) framed by raised leather rims
  for (let y = 11; y <= 35; y += 1) {
    const u = (y - 11) / 24;
    // Smooth cowl dome taper: full width through head region, then graceful dome curve into a peak
    const dome = u < 0.35
      ? 1.0
      : Math.max(0.14, Math.cos(((u - 0.35) / 0.65) * (Math.PI * 0.46)));
    const zBack = -Math.pow(u, 1.55) * 9.0;
    const rx = 13.8 * dome;
    const rz = 13.4 * (u < 0.35 ? 1.0 : Math.max(0.22, Math.cos(((u - 0.35) / 0.65) * (Math.PI * 0.42))));
    const wall = u > 0.85 ? Math.max(rx, rz) : 2.3;
    const inRx = Math.max(0.0, rx - wall);
    const inRz = Math.max(0.0, rz - wall);
    const isApex = y >= 32;

    for (let z = Math.floor(midZ + zBack - rz - 1); z <= Math.ceil(midZ + zBack + rz + 1); z += 1) {
      for (let x = Math.floor(midX - rx - 1); x <= Math.ceil(midX + rx + 1); x += 1) {
        const dx = x - midX;
        const dz = z - (midZ + zBack);
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (qO > 1.0) continue;
        if (!isApex && inRx > 0.5 && inRz > 0.5) {
          const qI = (dx / inRx) ** 2 + (dz / inRz) ** 2;
          if (qI < 1.0) continue;
        }

        // Arched front face opening with gentle brow peak
        const faceTopY = 25.0 - (Math.abs(dx) / 8.0) ** 2 * 3.0;
        if (dz > 3.6 && y <= faceTopY && Math.abs(dx) < 7.8) continue;

        // Dual clearly carved through-holes for cat ears on the upper curved crown (y=24..34)
        const ed = earSlotDist(x, y, z);
        if (y >= 24 && y <= 34 && ed < 1.0) continue;

        const isFaceRim = dz > 3.0 && Math.abs(dx) <= 8.6 && y <= faceTopY + 1.4 && (Math.abs(dx) >= 6.8 || y >= faceTopY - 0.8);
        const isEarRim = y >= 23 && y <= 34 && ed >= 1.0 && ed <= 2.3;
        const isSeam = Math.abs(dx) <= 0.7 && dz < -1.0 && y >= 20;
        let col = y >= 28 ? pHi(x, y, z) : (dz < -2 ? pSh(x, y, z) : pTeal(x, y, z));
        let mat = 1;
        if (isFaceRim || isEarRim) { col = isEarRim ? pTrimHi(x, y, z) : pTrim(x, y, z); mat = 2; }
        else if (isSeam) { col = pSh(x, y, z); mat = 1; }
        dot(x, y, z, col, mat);
      }
    }
  }

  // Smooth leather-bound stitched cat-ear slot cuffs around BOTH ear apertures (visible from all 6 views!)
  for (const sgn of [-1, 1]) {
    const ecX = midX + sgn * 7.0;
    const ecZ = midZ + 1.0;
    for (let deg = 0; deg < 360; deg += 8) {
      const th = (deg * Math.PI) / 180;
      const rx = 2.6;
      const rz = 3.4;
      const px = ecX + Math.cos(th) * rx;
      const pz = ecZ + Math.sin(th) * rz;
      // Follow the sloping crown contour height so each leather collar hugs the hood dome smoothly
      const distOut = Math.abs(px - midX);
      const baseCrownY = Math.round(32.0 - Math.max(0, distOut - 4.5) * 0.85 - (pz < ecZ ? (ecZ - pz) * 0.45 : 0));
      for (let h = -2; h <= 0; h += 1) {
        const py = baseCrownY + h;
        const isStitch = h === 0 && (deg % 64 === 0);
        dot(px, py, pz, isStitch ? pBrass(px, py, pz) : (h === 0 ? pTrimHi(px, py, pz) : pTrim(px, py, pz)), isStitch ? 3 : 2);
      }
    }
  }

  // Contoured swept pointed hood tail drape curving smoothly from the dome apex (y=34 -> y=17)
  for (let i = 0; i <= 15; i += 1) {
    const t = i / 15;
    const z = midZ - 8.5 - t * 11.5;
    const y = 34.0 - Math.pow(t, 0.88) * 16.5;
    const r = Math.max(1.1, 3.8 * (1 - t * 0.72));
    for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx += 1) {
      for (let dy = -Math.ceil(r * 0.85); dy <= Math.ceil(r * 0.85); dy += 1) {
        if ((dx / r) ** 2 + (dy / (r * 0.85)) ** 2 <= 1.0) {
          const isTassel = i >= 12;
          const isRidge = i < 12 && Math.abs(dx) <= 0.7 && dy >= 0;
          dot(midX + dx, y + dy, z, isTassel ? pBrass(midX + dx, y + dy, z) : (isRidge ? pHi(midX + dx, y + dy, z) : pSh(midX + dx, y + dy, z)), isTassel ? 3 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(HOOD_ID, vg, {
    lodLevel: lodLv,
    id: HOOD_ID,
    entryId: HOOD_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: HOOD_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS_M },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
