/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_lizardfolk_fishskin_jerkin.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT1, L2): Lizardfolk Fishskin Jerkin.
 * Sleeveless iridescent teal-emerald fishscale leather jerkin with bone-laced V-neck,
 * woven reed sash, shell-bead collar, and scalloped dorsal-fin shoulder guards.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const JERK_ID = 'c11_wdb_lizardfolk_fishskin_jerkin';
const STEP = 0.01;
const OFF = 0.022;
const FISH_MATS = Object.freeze(['scale', 'leather', 'bone', 'fabric']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: JERK_ID,
  entryId: JERK_ID,
  label: 'Lizardfolk Fishskin Jerkin',
  labelZh: '蜥蜴人鱼皮鳞甲背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function fishskinColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x266a64);
  const jade = normalizeHexNumber(s.secondary, 0x4ca488);
  const reed = normalizeHexNumber(s.accent, 0xb89f68);
  const hide = normalizeHexNumber(s.leather, 0x4b3828);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(jade),
    accent: hexNumberToString(reed),
    metal: hexNumberToString(0xdfd5bc),
    leather: hexNumberToString(hide),
    c: { teal, tealDk: scaleLinearHex(teal, 0.65), jade, reed, hide, shell: 0xe6dec6 },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = fishskinColors(cfg);
  const grid = new VoxelCraftGrid(54, 54, 42, { voxelSizeMeters: STEP, materialKeys: FISH_MATS });

  const cTeal = makeScaledPaint('scale', pal.c.teal, STEP, { blendBase: 0.34 });
  const cTealDk = makeScaledPaint('scale', pal.c.tealDk, STEP, { blendBase: 0.38 });
  const cJade = makeScaledPaint('scale', pal.c.jade, STEP, { blendBase: 0.32 });
  const cReed = makeScaledPaint('silk', pal.c.reed, STEP, { blendBase: 0.42 });
  const cHide = makeScaledPaint('timber', pal.c.hide, STEP, { blendBase: 0.44 });
  const cShell = makeScaledPaint('glaze', pal.c.shell, STEP, { blendBase: 0.28 });

  const ox = 27;
  const oz = 21;

  // Sleeveless fishskin scale jerkin constructed via angular polar scan (y=6..48)
  let row = 6;
  while (row <= 48) {
    const u = (row - 6) / 42;
    const widthR = row > 42 ? 19.4 - ((row - 42) / 6) * 6.8 : 18.6 + Math.sin(u * Math.PI) * 1.4;
    const depthR = row > 42 ? 14.4 - ((row - 42) / 6) * 3.8 : 13.8 + Math.sin(u * Math.PI) * 1.0;
    const nSteps = Math.ceil((2 * Math.PI * 21) / 0.35);

    for (let k = 0; k < nSteps; k += 1) {
      const ang = (k / nSteps) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      // Deep V-neck chest opening on front (+Z)
      if (sa > 0.65 && row > 36 && Math.abs(ca) < (row - 35) * 0.045) continue;
      // Wide scalloped armholes on left/right upper sides
      if (row >= 30 && row <= 44 && Math.abs(ca) > 0.86 && Math.abs(sa) < 0.42) continue;

      for (let w = 0; w < 2; w += 1) {
        const px = Math.round(ox + ca * (widthR - w));
        const pz = Math.round(oz + sa * (depthR - w));
        if (px < 2 || px >= 52 || pz < 2 || pz >= 40) continue;

        const isSash = Math.abs((row - 24) - (px - ox) * 0.55) <= 2.2;
        const isLace = sa > 0.72 && row >= 26 && row <= 36 && Math.abs(px - ox) <= 2 && row % 3 === 0;
        const isBeads = row === 44 || row === 45;
        const isHem = row <= 9;
        const shimmer = ((px + row * 2) % 5 === 0);

        if (isLace || (isBeads && k % 6 === 0)) {
          grid.set(px, row, pz, cShell(px, row, pz), 3);
        } else if (isSash) {
          grid.set(px, row, pz, cReed(px, row, pz), 4);
        } else if (isHem) {
          grid.set(px, row, pz, cHide(px, row, pz), 2);
        } else {
          grid.set(px, row, pz, shimmer ? cJade(px, row, pz) : (sa < -0.3 ? cTealDk(px, row, pz) : cTeal(px, row, pz)), 1);
        }
      }
    }
    row += 1;
  }

  // Sculpted dorsal-fin scale shoulder caps crowning left and right shoulders (y=42..50)
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 8; k += 1) {
      const fx = Math.round(ox + sgn * (15 + k * 0.95));
      const fyBase = 44 + Math.round(Math.sin((k / 8) * Math.PI) * 3.2);
      for (let dz = -5; dz <= 5; dz += 1) {
        const fz = oz + dz;
        const arch = Math.round((1 - (dz / 6) ** 2) * 2.2);
        for (let dy = -1; dy <= arch; dy += 1) {
          const py = fyBase + dy;
          if (fx >= 2 && fx < 52 && py >= 2 && py < 52 && fz >= 2 && fz < 40) {
            grid.set(fx, py, fz, dy === arch ? cJade(fx, py, fz) : cTealDk(fx, py, fz), 1);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(JERK_ID, grid, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: JERK_ID,
    entryId: JERK_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: FISH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
