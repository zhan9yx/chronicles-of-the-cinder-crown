/**
 * @file src/content/packs/wardrobe/wave10c_v2/c4_pi_garment_pandanus_woven_sarong_skirt.js
 * Wave-10C V2 Handcrafted Lower Outfit Split Skirt (G-OPT12, L2): Pandanus Woven Sarong Skirt.
 * Real open lateral slits >= 45% height, pelvis/skirt_F/skirt_B modular bones, coral-shell waist tie.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const PWS_ID = 'c4_pi_garment_pandanus_woven_sarong_skirt';
const STEP = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['fabric', 'bone', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: PWS_ID,
  entryId: PWS_ID,
  label: 'Pandanus Woven Sarong Skirt',
  labelZh: '露兜草编开衩纱笼裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_open', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/pelagic_coral_sanctuary_regatta/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sarongColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const weave = normalizeHexNumber(s.primary, 0x2d7b73);
  const stripe = normalizeHexNumber(s.secondary, 0xd9a85b);
  const shell = normalizeHexNumber(s.accent, 0xf2ece1);
  return {
    primary: hexNumberToString(weave),
    secondary: hexNumberToString(stripe),
    accent: hexNumberToString(shell),
    metal: hexNumberToString(shell),
    leather: hexNumberToString(scaleLinearHex(stripe, 0.55)),
    r: { weave, stripe, shell, tie: 0x6b4728 },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = sarongColors(o);
  const g = new VoxelCraftGrid(50, 60, 44, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cWeave = makeScaledPaint('silk', pal.r.weave, STEP, { blendBase: 0.42 });
  const cStripe = makeScaledPaint('silk', pal.r.stripe, STEP, { blendBase: 0.40 });
  const cShell = makeScaledPaint('glaze', pal.r.shell, STEP, { blendBase: 0.30 });
  const cTie = makeScaledPaint('timber', pal.r.tie, STEP, { blendBase: 0.46 });

  const cx = 21;
  const cz = 19;
  for (let y = 4; y <= 56; y += 1) {
    const f = (56 - y) / 52;
    const rx = 14.8 + f * 3.8;
    const rz = 11.8 + f * 3.2;
    const isWaist = y >= 48;
    const inSplit = y <= 38; // Open lateral slits across 65% of skirt height
    for (let z = 2; z <= 36; z += 1) {
      for (let x = 2; x <= 40; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        // Real open side slits carving apart skirt_F and skirt_B panels
        if (inSplit && Math.abs(dz) <= 4.2 && Math.abs(dx) > rx - 6.0) continue;
        const isShellBead = isWaist && y === 51 && dz > 8 && Math.abs(dx) % 4 === 0;
        const isBand = (y <= 8 || (y >= 20 && y <= 22) || y >= 54);
        const col = isShellBead ? cShell(x, y, z) : (isWaist && y <= 50 ? cTie(x, y, z) : (isBand ? cStripe(x, y, z) : cWeave(x, y, z)));
        const mat = isShellBead ? 2 : (isWaist && y <= 50 ? 3 : 1);
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Dramatic pandanus draped left-hip knot & flared shell-fringed bell hem for islander silhouette
  for (let y = 4; y <= 14; y += 1) {
    const flare = (14 - y) * 0.45;
    for (let x = 3; x <= 46; x += 1) {
      const dx = x - 21;
      if (Math.abs(dx) < 10) continue;
      for (let z = 4; z <= 39; z += 1) {
        const dz = z - 19;
        if ((dx / (17 + flare)) ** 2 + (dz / (14 + flare * 0.8)) ** 2 <= 1.0 &&
            (dx / (15 + flare)) ** 2 + (dz / (12 + flare * 0.8)) ** 2 >= 1.0) {
          if (Math.abs(dz) > 4.2) g.set(x, y, z, y <= 6 ? cShell(x, y, z) : cStripe(x, y, z), y <= 6 ? 2 : 1);
        }
      }
    }
  }
  // Tapered woven pandanus side pouch hugging the +X hip with curved flap, cowrie toggle & waist lashing straps
  // Two braided lashing straps suspending the pouch cleanly from the waist tie band (y=41..50)
  for (const sz of [16, 22]) {
    for (let y = 41; y <= 50; y += 1) {
      const f = (56 - y) / 52;
      const rx = 14.8 + f * 3.8;
      const sx = Math.round(cx + rx - 0.5 + (y < 46 ? (46 - y) * 0.25 : 0));
      for (let zOff = -1; zOff <= 0; zOff += 1) {
        const z = sz + zOff;
        g.set(sx, y, z, cTie(sx, y, z), 3);
        if (sx + 1 < 49 && y <= 47) g.set(sx + 1, y, z, cTie(sx + 1, y, z), 3);
      }
    }
  }
  // Tapered rounded woven pouch body (y=31..43) curving smoothly around the hip
  for (let y = 31; y <= 43; y += 1) {
    const v = (y - 31) / 12; // 0 = bottom tip, 1 = pouch mouth
    const halfZ = 2.6 + Math.sin(v * Math.PI * 0.65) * 2.8;
    const thickX = 1.6 + Math.sin(v * Math.PI * 0.78) * 2.8;
    const f = (56 - y) / 52;
    const baseRx = 14.8 + f * 3.8;
    for (let z = Math.floor(cz - halfZ); z <= Math.ceil(cz + halfZ); z += 1) {
      const dz = z - cz;
      const zCurve = Math.sqrt(Math.max(0, 1 - (dz / (halfZ + 0.4)) ** 2));
      const xStart = Math.floor(cx + baseRx - 2.2);
      const xEnd = Math.round(cx + baseRx + thickX * zCurve);
      for (let x = xStart; x <= xEnd && x < 49; x += 1) {
        const isWeaveStripe = y === 35 || y === 39;
        const isEdge = x === xEnd && Math.abs(dz) > halfZ - 0.8;
        const col = isWeaveStripe ? cStripe(x, y, z) : isEdge ? cTie(x, y, z) : cTie(x, y, z);
        g.set(x, y, z, col, isWeaveStripe ? 1 : 3);
      }
    }
  }
  // Overhanging tapered triangular flap (y=37..43) + cream cowrie-shell toggle clasp
  for (let y = 37; y <= 43; y += 1) {
    const fv = (y - 37) / 6; // 0 = flap point, 1 = flap hinge
    const flapHalfZ = 1.2 + fv * 4.4;
    const f = (56 - y) / 52;
    const baseRx = 14.8 + f * 3.8;
    for (let z = Math.floor(cz - flapHalfZ); z <= Math.ceil(cz + flapHalfZ); z += 1) {
      const dz = z - cz;
      const zCurve = Math.sqrt(Math.max(0, 1 - (dz / (flapHalfZ + 1.0)) ** 2));
      const fx = Math.round(cx + baseRx + 2.4 + zCurve * 2.0);
      if (fx >= 49) continue;
      const isTrim = y === 37 || Math.abs(dz) >= flapHalfZ - 0.7;
      g.set(fx, y, z, isTrim ? cStripe(fx, y, z) : cTie(fx, y, z), isTrim ? 1 : 3);
    }
  }
  // Cowrie-shell toggle button & small cord loop fastening flap tip
  for (let y = 35; y <= 37; y += 1) {
    const x = Math.round(cx + 21.0);
    if (x < 49) {
      g.set(x, y, cz, cShell(x, y, cz), 2);
      if (y === 36 && x + 1 < 49) g.set(x + 1, y, cz, cShell(x + 1, y, cz), 2);
    }
  }
  const handle = buildCraftAssetHandle(PWS_ID, g, {
    lodLevel: lod,
    id: PWS_ID,
    entryId: PWS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    requiredBones: ['pelvis', 'skirt_F', 'skirt_B'],
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, boneParts: ['pelvis', 'skirt_F', 'skirt_B'], garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP }, meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
