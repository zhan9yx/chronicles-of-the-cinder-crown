/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_dwf_brewer_cask_kilt.js
 * Wave-17A V2 Handcrafted Lower Outfit (G-OPT12, L2): Oak-Stave Pleated Brewer Cask Kilt.
 * Thick oak-brown dwarf brewer wool kilt sculpted in coopered barrel-stave pleats, bound by
 * dark iron cask hoops, a linen wipe towel, and a brass bung-key charm.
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

const CASK_ID = 'c11_wda_dwf_brewer_cask_kilt';
const VS = 0.01;
const GAP = 0.028;
const BREW_MATS = Object.freeze(['fabric', 'iron', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CASK_ID,
  entryId: CASK_ID,
  label: 'Oak-Stave Pleated Brewer Cask Kilt',
  labelZh: '酿酒橡木桶裙',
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
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function caskTones(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const oak = normalizeHexNumber(s.primary, 0x70492b);
  const grain = normalizeHexNumber(s.secondary, 0x8f623d);
  const linen = normalizeHexNumber(s.accent, 0xded5be);
  const iron = normalizeHexNumber(s.metal, 0x3a3e44);
  const brass = normalizeHexNumber(s.leather, 0xc99f42);
  return {
    primary: hexNumberToString(oak),
    secondary: hexNumberToString(grain),
    accent: hexNumberToString(linen),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(brass),
    c: { oak, oakD: scaleLinearHex(oak, 0.64), grain, linen, iron, brass },
  };
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = caskTones(cfg);
  const vg = new VoxelCraftGrid(58, 42, 46, { voxelSizeMeters: VS, materialKeys: BREW_MATS });

  const cOak = makeScaledPaint('timber', pal.c.oak, VS, { blendBase: 0.40 });
  const cOakD = makeScaledPaint('timber', pal.c.oakD, VS, { blendBase: 0.46 });
  const cGrain = makeScaledPaint('timber', pal.c.grain, VS, { blendBase: 0.38 });
  const cLinen = makeScaledPaint('silk', pal.c.linen, VS, { blendBase: 0.30 });
  const cIron = makeScaledPaint('metal', pal.c.iron, VS, { blendBase: 0.28 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VS, { blendBase: 0.22 });

  const ox = 29;
  const oz = 23;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 40 && iz >= 2 && iz < 44) vg.set(ix, iy, iz, col, m);
  };

  // Barrel-bowed pleated dwarf brewer cask kilt (y=4..36)
  for (let y = 4; y <= 36; y += 1) {
    const u = (y - 4) / 32;
    const bow = Math.sin(u * Math.PI) * 3.8;
    const rx = 18.6 + bow;
    const rz = 13.8 + bow * 0.72;
    const isHoop = (y >= 9 && y <= 11) || (y >= 26 && y <= 28) || (y >= 33 && y <= 35);
    const nSeg = Math.ceil((2 * Math.PI * (rx + 2)) / 0.35);

    for (let k = 0; k < nSeg; k += 1) {
      const th = (k / nSeg) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      // Opt-2 side slits for sturdy dwarf stride (y=4..20)
      if (y <= 20 && Math.abs(sa) <= 0.36) continue;

      const stavePleat = Math.sin(th * 16.0) * 0.8;
      const staveSeam = Math.abs(Math.sin(th * 8.0)) < 0.14;
      for (let t = 0; t <= 2.2; t += 0.65) {
        const px = ox + ca * (rx + stavePleat - t);
        const pz = oz + sa * (rz + stavePleat * 0.7 - t);
        if (isHoop) {
          const rivet = k % 12 === 0 && t < 0.8;
          put(px, y, pz, rivet ? cBrass(px, y, pz) : cIron(px, y, pz), rivet ? 3 : 2);
        } else if (staveSeam) {
          put(px, y, pz, cOakD(px, y, pz), 1);
        } else {
          put(px, y, pz, stavePleat > 0.25 ? cGrain(px, y, pz) : cOak(px, y, pz), 1);
        }
      }
    }
  }

  // Front-left folded brewer wipe towel tucked under upper hoop
  for (let y = 14; y <= 34; y += 1) {
    for (let dx = -12; dx <= -5; dx += 1) {
      const sway = (34 - y) * 0.12;
      const px = ox + dx;
      const pz = oz + 16.8 + sway;
      put(px, y, pz, y <= 16 ? cOakD(px, y, pz) : cLinen(px, y, pz), 1);
    }
  }

  // Brass bung-key charm dangling on right hip
  for (let y = 19; y <= 33; y += 1) {
    const isBit = y <= 22;
    const isBow = y >= 30;
    put(ox + 16, y, oz + 9, cBrass(ox + 16, y, oz + 9), 3);
    if (isBit) put(ox + 18, y, oz + 9, cBrass(ox + 18, y, oz + 9), 3);
    if (isBow) {
      put(ox + 15, y, oz + 10, cBrass(ox + 15, y, oz + 10), 3);
      put(ox + 17, y, oz + 10, cBrass(ox + 17, y, oz + 10), 3);
    }
  }

  const handle = buildCraftAssetHandle(CASK_ID, vg, {
    lodLevel: cfg.lod === 1 ? 1 : 0,
    id: CASK_ID,
    entryId: CASK_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: vg,
    materialKeys: BREW_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
