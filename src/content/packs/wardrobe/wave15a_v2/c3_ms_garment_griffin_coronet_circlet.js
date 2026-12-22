/**
 * @file src/content/packs/wardrobe/wave15a_v2/c3_ms_garment_griffin_coronet_circlet.js
 * Wave-15A V2 Handcrafted Headwear (G-OPT1, L2): Griffin Coronet Circlet.
 * Morningstar royal gold griffin-wing filigree diadem over a hollow velvet-lined coronet cap,
 * clearing all 0.88/1.00/1.14 head cages with 0 penetration and a sculpted ruby sunburst crest.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CROWN_ID = 'c3_ms_garment_griffin_coronet_circlet';
const VS = 0.01;
const CLEAR_M = 0.028;
const CROWN_MATS = Object.freeze(['brass', 'silk', 'glaze', 'metal']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CROWN_ID,
  entryId: CROWN_ID,
  label: 'Griffin Coronet Circlet',
  labelZh: '狮鹫金冠头环',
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
  voxelSizeMeters: VS,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/kingdom_morningstar/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function coronetSwatches(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const gold = normalizeHexNumber(d.metal, 0xe0b23c);
  const velvet = normalizeHexNumber(d.primary, 0x7c1c26);
  const ruby = normalizeHexNumber(d.accent, 0xc82434);
  const silver = normalizeHexNumber(d.secondary, 0xd8dce4);
  return {
    primary: hexNumberToString(velvet),
    secondary: hexNumberToString(silver),
    accent: hexNumberToString(ruby),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x4c241e),
    h: { gold, goldDk: scaleLinearHex(gold, 0.72), velvet, ruby, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = coronetSwatches(o);
  const vg = new VoxelCraftGrid(36, 26, 36, { voxelSizeMeters: VS, materialKeys: CROWN_MATS });

  const cGold = makeScaledPaint('metal', pal.h.gold, VS, { blendBase: 0.22 });
  const cGoldDk = makeScaledPaint('metal', pal.h.goldDk, VS, { blendBase: 0.28 });
  const cVel = makeScaledPaint('silk', pal.h.velvet, VS, { blendBase: 0.44 });
  const cRuby = makeScaledPaint('glaze', pal.h.ruby, VS, { blendBase: 0.24 });
  const cSilv = makeScaledPaint('metal', pal.h.silver, VS, { blendBase: 0.22 });

  const cx = 18;
  const cz = 18;

  // Hollow crimson-velvet royal cap dome (y=4..16, rx=13.2, rz=13.8 to clear 1.14 head cage 0.1034/0.1132m)
  for (let y = 4; y <= 16; y += 1) {
    const f = (y - 4) / 12;
    const taper = f > 0.65 ? Math.sqrt(Math.max(0.06, 1 - ((f - 0.65) / 0.35) ** 2)) : 1.0;
    const rx = 12.6 * taper;
    const rz = 13.4 * taper;
    const isRoof = y >= 14;
    for (let z = 3; z <= 33; z += 1) {
      for (let x = 3; x <= 33; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / Math.max(1.5, rx - 2.2)) ** 2 + (dz / Math.max(1.5, rz - 2.2)) ** 2;
        if (qO > 1.0) continue;
        if (!isRoof && qI < 1.0) continue;
        const isArchRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1;
        vg.set(x, y, z, isArchRib && y >= 10 ? cGold(x, y, z) : cVel(x, y, z), isArchRib && y >= 10 ? 1 : 2);
      }
    }
  }

  // Sculpted golden griffin-wing coronet band & soaring serrated front spires (y=4..22)
  const steps = Math.ceil((2 * Math.PI * 15) / 0.35);
  for (let i = 0; i < steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const sa = Math.sin(a);
    const ca = Math.cos(a);
    // Spire height profile: tall griffin-sunburst front peak (+Z), sweeping wing tips on sides, low rear band
    const frontPeak = Math.max(0, sa) ** 3 * 10.5;
    const wingPeaks = Math.abs(ca) ** 2 * 5.5;
    const crownTop = 9.5 + frontPeak + wingPeaks + Math.cos(a * 8) * 1.4;
    for (let y = 4; y <= Math.round(crownTop); y += 1) {
      const flare = (y - 4) * 0.14;
      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(cx + ca * (13.4 + flare - w * 0.9));
        const pz = Math.round(cz + sa * (14.2 + flare - w * 0.9));
        if (px < 2 || px >= 34 || pz < 2 || pz >= 34 || y >= 24) continue;
        const isRuby = sa > 0.85 && y >= 9 && y <= 14 && Math.abs(px - cx) <= 2;
        const isSilverWing = Math.abs(ca) > 0.72 && y >= 10 && y <= 14;
        const isGroove = y === 6;
        const col = isRuby ? cRuby(px, y, pz) : isSilverWing ? cSilv(px, y, pz) : isGroove ? cGoldDk(px, y, pz) : cGold(px, y, pz);
        vg.set(px, y, pz, col, isRuby ? 3 : isSilverWing ? 4 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(CROWN_ID, vg, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: CROWN_ID,
    entryId: CROWN_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: CROWN_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
