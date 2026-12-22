/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_sk_garment_sable_trim_brocade_deel.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT12, L2): Sable-Trim Brocade Deel.
 * Authentic diagonal right-over-left overlapping lapel with frog buttons, plush fur collar/cuffs, split horse-riding skirts.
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

const DEEL_ID = 'c3_sk_garment_sable_trim_brocade_deel';
const UNIT_M = 0.01;
const SHELL_M = 0.024;
const DEEL_MATS = Object.freeze(['silk', 'fur', 'brass', 'fabric']);
const PROTECTED_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DEEL_ID,
  entryId: DEEL_ID,
  label: 'Sable-Trim Brocade Deel',
  labelZh: '貂皮滚边织锦长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: SHELL_M,
  clearanceM: SHELL_M,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'skirt_F', 'skirt_B', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECTED_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/neutral_steppe_nomad_khanate/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function deelDye(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x19535f);
  const sash = normalizeHexNumber(s.secondary, 0xb5442b);
  const sable = normalizeHexNumber(s.leather, 0x3b271c);
  const gilt = normalizeHexNumber(s.metal, 0xdca944);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(sash),
    accent: hexNumberToString(gilt),
    metal: hexNumberToString(gilt),
    leather: hexNumberToString(sable),
    raw: { teal, tealLo: scaleLinearHex(teal, 0.62), sash, sable, gilt },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = deelDye(o);

  const vol = new VoxelCraftGrid(72, 84, 46, { voxelSizeMeters: UNIT_M, materialKeys: DEEL_MATS });
  const cSilk = makeScaledPaint('silk', pal.raw.teal, UNIT_M, { blendBase: 0.46 });
  const cSilkLo = makeScaledPaint('silk', pal.raw.tealLo, UNIT_M, { blendBase: 0.50 });
  const cSash = makeScaledPaint('silk', pal.raw.sash, UNIT_M, { blendBase: 0.40 });
  const cFur = makeScaledPaint('fur', pal.raw.sable, UNIT_M, { blendBase: 0.42 });
  const cGilt = makeScaledPaint('metal', pal.raw.gilt, UNIT_M, { blendBase: 0.28 });

  const ox = 36;
  const oz = 23;
  const stamp = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 70 && iy >= 2 && iy < 82 && iz >= 2 && iz < 44) vol.set(ix, iy, iz, col, m);
  };

  // Floor-skimming deel robe with wide waist sash, diagonal Steppe lapel, plush sable collar, split riding skirts
  for (let y = 5; y <= 75; y += 1) {
    const skirtZone = y <= 34;
    const sashZone = y >= 35 && y <= 41;
    const yokeZone = y >= 65 && y <= 70;
    const collarZone = y > 70;

    let rx = 16.8;
    let rz = 12.6;
    if (skirtZone) {
      const u = (34 - y) / 29;
      rx = 16.8 + u * 5.2;
      rz = 12.6 + u * 3.8;
    } else if (sashZone) {
      rx = 17.6;
      rz = 13.3;
    } else if (y < 65) {
      const u = (y - 41) / 24;
      rx = 16.6 + u * 2.4;
      rz = 12.4 + Math.sin(u * Math.PI * 0.75) * 1.4;
    } else if (yokeZone) {
      const u = (y - 65) / 5;
      rx = 19.0 * (1 - u) + 10.2 * u;
      rz = 13.6 * (1 - u) + 9.0 * u;
    } else {
      rx = 10.4;
      rz = 9.2;
    }

    const th = yokeZone ? 3.4 : (collarZone ? 2.6 : 2.1);
    for (let z = Math.floor(oz - rz - 2); z <= Math.ceil(oz + rz + 2); z += 1) {
      for (let x = Math.floor(ox - rx - 2); x <= Math.ceil(ox + rx + 2); x += 1) {
        const dx = x - ox;
        const dz = z - oz;
        const oE = (dx / rx) ** 2 + (dz / rz) ** 2;
        const iE = (dx / Math.max(2, rx - th)) ** 2 + (dz / Math.max(2, rz - th)) ** 2;
        if (oE > 1.0 || iE < 1.0) continue;

        // Open horse-riding side slits spanning y=5..26 (over 70% of skirt height)
        if (skirtZone && y <= 26 && Math.abs(dz) <= 3.6) continue;

        if (collarZone) {
          // Plush sculpted sable fur collar with subtle irregular tufts
          const tuft = ((x * 5 + y * 3) % 7 === 0) ? 1 : 0;
          stamp(x, y, z + (dz > 0 ? tuft : -tuft), cFur(x, y, z), 2);
          continue;
        }
        if (sashZone) {
          const isClasp = dz > 0 && Math.abs(dx) <= 2.5 && y >= 37 && y <= 39;
          stamp(x, y, z, isClasp ? cGilt(x, y, z) : cSash(x, y, z), isClasp ? 3 : 4);
          continue;
        }
        // Authentic diagonal right-over-left overlapping lapel fastened by knotted brass frog buttons
        const lapelX = y >= 42 ? 12 - (y - 42) * 0.42 : 11;
        const onLapel = dz > 0 && Math.abs(dx - lapelX) <= 1.8 && y >= 42 && y <= 69;
        if (onLapel) {
          const isFrog = y % 7 === 0;
          stamp(x, y, z + (isFrog ? 1 : 0), isFrog ? cGilt(x, y, z) : cFur(x, y, z), isFrog ? 3 : 2);
          continue;
        }
        const isHemFur = y <= 7;
        const medallion = (Math.abs(dx) % 8 === 0 && y % 9 === 0);
        stamp(x, y, z, isHemFur ? cFur(x, y, z) : (medallion ? cSilkLo(x, y, z) : cSilk(x, y, z)), isHemFur ? 2 : 1);
      }
    }
  }

  // Flowing nomad sleeves ending in plush sable-trimmed cuff bands
  for (const dir of [-1, 1]) {
    for (let s = 0; s <= 33; s += 1) {
      const t = s / 33;
      const sx = ox + dir * (17.2 + t * 12.2);
      const sy = 63.0 - (t ** 1.1) * 32.0;
      const sz = oz + t * 3.4;
      const rad = 5.4 - t * 0.4 + (t > 0.8 ? 1.1 : 0);
      for (let i = 0; i < 36; i += 1) {
        const theta = (i / 36) * Math.PI * 2;
        const px = sx + Math.cos(theta) * rad * 0.72;
        const py = sy + Math.cos(theta) * rad * 0.72;
        const pz = sz + Math.sin(theta) * rad;
        const cuff = t > 0.84;
        stamp(px, py, pz, cuff ? cFur(px, py, pz) : cSilk(px, py, pz), cuff ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(DEEL_ID, vol, {
    lodLevel: lod,
    id: DEEL_ID,
    entryId: DEEL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: SHELL_M,
    clearanceM: SHELL_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  return {
    ...handle,
    grid: vol,
    materialKeys: DEEL_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
