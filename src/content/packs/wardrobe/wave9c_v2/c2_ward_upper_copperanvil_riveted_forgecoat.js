/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_upper_copperanvil_riveted_forgecoat.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT12, L3): Copperanvil Riveted Forgecoat.
 * Thick oiled leather torso plates with brass rivet rows, notched stand collar, split coat-tails, heat-mitt cuffs.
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

const FORGE_ID = 'c2_ward_upper_copperanvil_riveted_forgecoat';
const CELL_M = 0.01;
const CLEARANCE = 0.04;
const MATS = Object.freeze(['leather', 'brass', 'forged_metal', 'fabric']);
const KEEP_PARTS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FORGE_ID,
  entryId: FORGE_ID,
  label: 'Copperanvil Riveted Forgecoat',
  labelZh: '铜砧铆钉锻造大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEARANCE,
  clearanceM: CLEARANCE,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'skirt_F', 'skirt_B', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_PARTS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveForgeColors(opt) {
  const d = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const hide = normalizeHexNumber(d.primary, 0x4b2f21);
  const soot = normalizeHexNumber(d.secondary, 0x2a2422);
  const copper = normalizeHexNumber(d.metal, 0xc87544);
  const iron = normalizeHexNumber(d.accent, 0x626870);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(copper),
    leather: hexNumberToString(hide),
    raw: { hide, soot, copper, iron, hideDk: scaleLinearHex(hide, 0.56) },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const pal = resolveForgeColors(opts);

  const canvas = new VoxelCraftGrid(74, 82, 46, { voxelSizeMeters: CELL_M, materialKeys: MATS });
  const paintHide = makeScaledPaint('timber', pal.raw.hide, CELL_M, { blendBase: 0.45 });
  const paintHideDk = makeScaledPaint('timber', pal.raw.hideDk, CELL_M, { blendBase: 0.42 });
  const paintSoot = makeScaledPaint('silk', pal.raw.soot, CELL_M, { blendBase: 0.50 });
  const paintCopper = makeScaledPaint('metal', pal.raw.copper, CELL_M, { blendBase: 0.25 });
  const paintIron = makeScaledPaint('metal', pal.raw.iron, CELL_M, { blendBase: 0.30 });

  const midX = 37;
  const midZ = 23;
  const put = (x, y, z, c, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 72 && iy >= 2 && iy < 80 && iz >= 2 && iz < 44) canvas.set(ix, iy, iz, c, m);
  };

  // Long split-tail smith coat (y = 6..31 split skirts with wide side slits >= 42% of skirt height)
  for (let y = 6; y <= 72; y += 1) {
    const inSkirt = y <= 31;
    const inBelt = y >= 32 && y <= 37;
    const inYoke = y >= 62 && y <= 67;
    const inCollar = y > 67;

    let rx = 18.2;
    let rz = 13.6;
    if (inSkirt) {
      const flare = (31 - y) / 25;
      rx = 18.6 + flare * 3.8;
      rz = 13.8 + flare * 2.8;
    } else if (inBelt) {
      rx = 18.9;
      rz = 14.0;
    } else if (y < 62) {
      const t = (y - 37) / 25;
      rx = 18.0 + t * 2.8;
      rz = 13.4 + Math.sin(t * Math.PI * 0.8) * 1.8;
    } else if (inYoke) {
      const yt = (y - 62) / 5;
      rx = 20.8 * (1 - yt) + 10.6 * yt;
      rz = 14.6 * (1 - yt) + 9.4 * yt;
    } else {
      rx = 10.6;
      rz = 9.4;
    }

    const wall = inYoke ? 3.5 : 2.3;
    for (let z = Math.floor(midZ - rz - 2); z <= Math.ceil(midZ + rz + 2); z += 1) {
      for (let x = Math.floor(midX - rx - 2); x <= Math.ceil(midX + rx + 2); x += 1) {
        const dx = x - midX;
        const dz = z - midZ;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / Math.max(2, rx - wall)) ** 2 + (dz / Math.max(2, rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Open lateral riding/smithing slits from y=6..24 on both sides (|dz| <= 3.8)
        if (inSkirt && y <= 24 && Math.abs(dz) <= 3.8) continue;
        // Notched front opening on upper stand collar
        if (inCollar && dz > 0 && Math.abs(dx) <= 3.2) continue;

        if (inBelt) {
          const isBuckle = dz > 0 && Math.abs(dx) <= 3.0 && y >= 33 && y <= 36;
          put(x, y, z, isBuckle ? paintCopper(x, y, z) : paintSoot(x, y, z), isBuckle ? 2 : 1);
          continue;
        }
        // Riveted leather apron strip along front panels
        const isRivet = dz > 0 && ((y % 6 === 0 && (Math.abs(dx) === 5 || Math.abs(dx) === 11)) || (y === 8 && Math.abs(dx) % 5 === 0));
        if (isRivet) {
          put(x, y, z + 1, paintCopper(x, y, z), 2);
        }
        const isCenterSeam = dz > 0 && Math.abs(dx) <= 1.2 && y > 37 && y <= 67;
        const isHemTrim = y <= 8 || y === 67;
        const col = isHemTrim ? paintIron(x, y, z) : (isCenterSeam ? paintCopper(x, y, z) : (inSkirt && dz < 0 ? paintHideDk(x, y, z) : paintHide(x, y, z)));
        const mat = isHemTrim ? 3 : (isCenterSeam ? 2 : 1);
        put(x, y, z, col, mat);
      }
    }
  }

  // Heavy forged sleeves with flared heat-mitt gauntleted cuffs
  for (const side of [-1, 1]) {
    for (let step = 0; step <= 32; step += 1) {
      const f = step / 32;
      const sx = midX + side * (19.6 + f * 12.0);
      const sy = 60.0 - (f ** 1.08) * 31.0;
      const sz = midZ + f * 3.8;
      const rad = f > 0.78 ? 5.6 + (f - 0.78) * 5.2 : 5.8 - f * 0.7;
      for (let k = 0; k < 36; k += 1) {
        const ang = (k / 36) * Math.PI * 2;
        const px = sx + Math.cos(ang) * rad * 0.7;
        const py = sy + Math.cos(ang) * rad * 0.72;
        const pz = sz + Math.sin(ang) * rad;
        const isBand = f > 0.78 && (step === 26 || step === 32);
        put(px, py, pz, isBand ? paintCopper(px, py, pz) : (f > 0.78 ? paintSoot(px, py, pz) : paintHide(px, py, pz)), isBand ? 2 : (f > 0.78 ? 4 : 1));
      }
    }
  }

  const handle = buildCraftAssetHandle(FORGE_ID, canvas, {
    lodLevel: lod,
    id: FORGE_ID,
    entryId: FORGE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEARANCE,
    clearanceM: CLEARANCE,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    grid: canvas,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
