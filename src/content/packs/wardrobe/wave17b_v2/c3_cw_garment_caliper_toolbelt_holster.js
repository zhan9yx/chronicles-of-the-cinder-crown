/**
 * @file src/content/packs/wardrobe/wave17b_v2/c3_cw_garment_caliper_toolbelt_holster.js
 * Wave-17B V2 Handcrafted Waist Ornament (G-OPT1, L3): Vernier Caliper and Ratchet-Spanner Utility Toolbelt.
 * Thick saddlery utility belt with twin leather holsters, hanging brass caliper jaws, and steel ratchet wrench.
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

const TB_ID = 'c3_cw_garment_caliper_toolbelt_holster';
const V = 0.01;
const L3_OFF = 0.04;
const TB_MATS = Object.freeze(['leather', 'brass', 'steel']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: TB_ID,
  entryId: TB_ID,
  label: 'Vernier Caliper and Ratchet-Spanner Utility Toolbelt',
  labelZh: '游标卡尺与棘轮扳手工具腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_OFF,
  clearanceM: L3_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function toolbeltColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x523522);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  const steel = normalizeHexNumber(s.secondary, 0x7b8691);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(steel),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
    t: { hide, hideDk: scaleLinearHex(hide, 0.58), brass, steel },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = toolbeltColors(o);

  const vg = new VoxelCraftGrid(62, 34, 46, { voxelSizeMeters: V, materialKeys: TB_MATS });
  const cHide = makeScaledPaint('timber', pal.t.hide, V, { blendBase: 0.42 });
  const cDk = makeScaledPaint('timber', pal.t.hideDk, V, { blendBase: 0.48 });
  const cBr = makeScaledPaint('metal', pal.t.brass, V, { blendBase: 0.22 });
  const cSt = makeScaledPaint('metal', pal.t.steel, V, { blendBase: 0.26 });

  const cx = 31;
  const cz = 23;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 1 && ix < 61 && iy >= 1 && iy < 33 && iz >= 1 && iz < 45) vg.set(ix, iy, iz, col, m);
  };

  // Sturdy L3 radial leather toolbelt hoop (y=19..28)
  const rx = 22.0;
  const rz = 16.5;
  for (let y = 19; y <= 28; y += 1) {
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;
        const isEdge = y === 19 || y === 28;
        const isFrontBuckle = dz > 0 && Math.abs(dx) <= 3.5 && y >= 20 && y <= 27;
        if (isFrontBuckle) {
          const hollow = Math.abs(dx) <= 1.5 && y >= 22 && y <= 25;
          put(x, y, z + 1, hollow ? cDk(x, y, z) : cBr(x, y, z), hollow ? 1 : 2);
        } else {
          put(x, y, z, isEdge ? cDk(x, y, z) : cHide(x, y, z), 1);
        }
      }
    }
  }

  // Right hip (-X? +X = Right): boxy leather pouch + hanging steel ratchet-spanner
  for (let y = 8; y <= 21; y += 1) {
    for (let z = cz - 4; z <= cz + 4; z += 1) {
      for (let x = cx + 21; x <= cx + 26; x += 1) {
        const flap = y >= 18;
        put(x, y, z, flap ? cDk(x, y, z) : cHide(x, y, z), 1);
        if (x === cx + 26 && y === 16 && Math.abs(z - cz) <= 1) put(x, y, z, cBr(x, y, z), 2);
      }
    }
  }
  for (let y = 4; y <= 22; y += 1) {
    const isHead = y >= 19 || y <= 6;
    const hw = isHead ? 2 : 1;
    for (let dz = -hw; dz <= hw; dz += 1) {
      if (y === 4 && Math.abs(dz) === 0) continue; // open wrench jaw
      put(cx + 26, y, cz + 3 + dz, cSt(cx + 26, y, cz + 3 + dz), 3);
    }
  }

  // Left hip (-X): leather holster + brass vernier caliper with dual sliding jaws
  for (let y = 10; y <= 21; y += 1) {
    for (let z = cz - 3; z <= cz + 4; z += 1) {
      for (let x = cx - 26; x <= cx - 21; x += 1) {
        put(x, y, z, y >= 18 ? cDk(x, y, z) : cHide(x, y, z), 1);
      }
    }
  }
  for (let y = 5; y <= 23; y += 1) {
    put(cx - 26, y, cz + 1, cBr(cx - 26, y, cz + 1), 2);
    if (y === 19 || y === 12) {
      for (let dz = -2; dz <= 4; dz += 1) put(cx - 26, y, cz + 1 + dz, cBr(cx - 26, y, cz + 1 + dz), 2);
    }
  }

  const res = buildCraftAssetHandle(TB_ID, vg, {
    lodLevel: lod,
    id: TB_ID,
    entryId: TB_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: L3_OFF,
    clearanceM: L3_OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });
  return { ...res, grid: vg, materialKeys: TB_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V }, meta: { ...ASSET_ENTRY, voxelSizeMeters: V } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
