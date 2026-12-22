/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_wavy_short.js
 * Wave-9C V2 Handcrafted Hair: Short Tousled S-Wave Curls (c6_rc_hair_wavy_short).
 * Flowing crown wave ridges with crisp tapered sideburns and highlight crests.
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

const ENTRY_ID = 'c6_rc_hair_wavy_short';
const VS = 0.008;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk']);
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Short Tousled S-Wave Cut',
  labelZh: '蓬松微卷短发',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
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
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveWaveDye(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primary = normalizeHexNumber(src.primary, 0x513428);
  const crest = normalizeHexNumber(src.secondary, 0x7c5340);
  return {
    primary: hexNumberToString(primary),
    secondary: hexNumberToString(crest),
    accent: hexNumberToString(scaleLinearHex(primary, 0.7)),
    metal: hexNumberToString(normalizeHexNumber(src.metal, 0xc2a878)),
    leather: hexNumberToString(scaleLinearHex(primary, 0.58)),
    hex: { primary, crest, valley: scaleLinearHex(primary, 0.65) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const hairVariant = HAIR_VARIANTS.includes(o.hairVariant) ? o.hairVariant : 'hair.default';
  const pressed = hairVariant !== 'hair.default';
  const pal = resolveWaveDye(o);

  const grid = new VoxelCraftGrid(44, 44, 46, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  const pValley = makeScaledPaint('silk', pal.hex.valley, VS, { blendBase: 0.56 });
  const pBase = makeScaledPaint('silk', pal.hex.primary, VS, { blendBase: 0.52 });
  const pCrest = makeScaledPaint('silk', pal.hex.crest, VS, { blendBase: 0.46 });

  const cx = 22;
  const cy = 20;
  const cz = 23;

  const setSafe = (x, y, z, c) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi >= 2 && xi < 42 && yi >= 2 && yi < 42 && zi >= 2 && zi < 44) grid.set(xi, yi, zi, c, 1);
  };

  // Sculpt S-wave undulating outer volume over clean inner cranial shell
  for (let py = cy - 9; py <= cy + 18; py += 1) {
    for (let pz = cz - 17; pz <= cz + 17; pz += 1) {
      for (let px = cx - 17; px <= cx + 17; px += 1) {
        const dx = px - cx;
        const dy = py - cy;
        const dz = pz - cz;
        const inEll = (dx / 12.1) ** 2 + (dy / 12.5) ** 2 + (dz / 12.7) ** 2;
        if (inEll < 1.0) continue;

        const swirl = Math.sin(dx * 0.45 + Math.sin(dz * 0.35) * 1.6) * Math.cos(dy * 0.25);
        const crestAmp = pressed ? 0.45 : 1.55;
        const radBoost = Math.max(-0.3, swirl) * crestAmp;
        const outEll = (dx / (14.6 + radBoost * 0.8)) ** 2 + (dy / ((pressed ? 14.2 : 16.0) + radBoost * 0.7)) ** 2 + (dz / (15.1 + radBoost * 0.8)) ** 2;
        if (outEll > 1.0) continue;

        // Open face and taper sideburns cleanly around ears
        if (dz > 5.0 && dy < 5.5 - 0.025 * dx * dx) continue;
        if (Math.abs(dx) > 11.2 && dy < -1.5 && dz > -1.0 && dz < 4.5) continue;
        if (dy < -6.5 && dz < -4.0 && Math.abs(dx) > 9.5) continue;

        const col = swirl > 0.38 ? pCrest(px, py, pz) : swirl < -0.35 ? pValley(px, py, pz) : pBase(px, py, pz);
        setSafe(px, py, pz, col);
      }
    }
  }

  // Distinct sculpted S-wave brow curls sweeping organically from crown vortex
  const curlDefs = [
    { ox: -7.5, amp: -1.8, len: 14 },
    { ox: -2.0, amp: 2.2, len: 16 },
    { ox: 4.0, amp: -2.0, len: 15 },
    { ox: 9.0, amp: 1.6, len: 13 },
  ];
  for (const cd of curlDefs) {
    for (let u = 0; u <= 22; u += 1) {
      const f = u / 22;
      const wx = cx + cd.ox + Math.sin(f * Math.PI * 1.6) * cd.amp;
      const wy = cy + 12.2 - f * (cd.len * 0.55);
      const wz = cz + 6.5 + Math.sin(f * Math.PI * 0.7) * 8.2;
      const rr = Math.max(1.0, 2.1 * (1 - f * 0.45));
      for (let ox = -2; ox <= 2; ox += 1) {
        for (let oy = -2; oy <= 2; oy += 1) {
          if (ox * ox + oy * oy <= rr * rr) {
            setSafe(wx + ox, wy + oy, wz, oy > 0 ? pCrest(wx + ox, wy + oy, wz) : pBase(wx + ox, wy + oy, wz));
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(ENTRY_ID, grid, {
    lodLevel: lod,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT1',
    hairVariant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
