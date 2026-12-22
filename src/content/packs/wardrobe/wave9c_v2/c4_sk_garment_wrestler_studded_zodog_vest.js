/**
 * @file src/content/packs/wardrobe/wave9c_v2/c4_sk_garment_wrestler_studded_zodog_vest.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT1, L3): Steppe Wrestler Studded Zodog Vest.
 * Sleeveless open-front curved shoulder-and-back harness, rawhide cross-lacing, forged brass rivets, corded hem.
 * ZERO fake sleeves added!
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

const ZODOG_ID = 'c4_sk_garment_wrestler_studded_zodog_vest';
const SCALE = 0.01;
const CLEAR_Z = 0.036;
const ZODOG_MATS = Object.freeze(['leather', 'brass', 'fabric']);
const KEEP_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ZODOG_ID,
  entryId: ZODOG_ID,
  label: 'Wrestler Studded Zodog Vest',
  labelZh: '摔跤手铆钉跤衣背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['armor_chest']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR_Z,
  clearanceM: CLEAR_Z,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK']),
  preserveMask: KEEP_ZONES,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/steppe_naadam_caravan_bazaar/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function zodogColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x7b2224);
  const hide = normalizeHexNumber(s.leather, 0x4b2f21);
  const stud = normalizeHexNumber(s.metal, 0xdca747);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(hide),
    accent: hexNumberToString(stud),
    metal: hexNumberToString(stud),
    leather: hexNumberToString(hide),
    h: { crimson, crimsonDark: scaleLinearHex(crimson, 0.58), hide, stud },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = zodogColors(o);

  // Truly sleeveless open-front curved wrestler bolero/zodog vest
  const g = new VoxelCraftGrid(52, 42, 38, { voxelSizeMeters: SCALE, materialKeys: ZODOG_MATS });
  const pHide = makeScaledPaint('timber', pal.h.crimson, SCALE, { blendBase: 0.44 });
  const pTrim = makeScaledPaint('timber', pal.h.hide, SCALE, { blendBase: 0.42 });
  const pStud = makeScaledPaint('metal', pal.h.stud, SCALE, { blendBase: 0.25 });
  const pCord = makeScaledPaint('silk', pal.h.crimsonDark, SCALE, { blendBase: 0.48 });

  const cx = 26;
  const cz = 19;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 50 && iy >= 2 && iy < 40 && iz >= 2 && iz < 36) g.set(ix, iy, iz, col, m);
  };

  for (let y = 7; y <= 34; y += 1) {
    const f = (y - 7) / 27;
    const rx = 17.8 + Math.sin(f * Math.PI * 0.9) * 2.2;
    const rz = 12.6 + Math.sin(f * Math.PI * 0.85) * 1.6;
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;

        // Wide authentic open-front cutout exposing lower chest/sternum
        if (dz > 1 && y < 27 && Math.abs(dx) < 8.5 - (y - 7) * 0.14) continue;
        // Upper armhole scoop on lateral sides
        if (y >= 16 && y <= 29 && Math.abs(dx) > rx - 3.6 && Math.abs(dz) < 4.8) continue;

        const isBottomCord = y <= 9;
        const isEdge = dz > 0 && Math.abs(Math.abs(dx) - (8.5 - (y - 7) * 0.14)) <= 1.6 && y < 27;
        const isStud = (y % 5 === 0) && (isEdge || dz < -rz + 4.0) && (Math.abs(dx) % 4 === 0);
        if (isStud) put(x, y, z + (dz >= 0 ? 1 : -1), pStud(x, y, z), 2);
        put(x, y, z, isBottomCord ? pCord(x, y, z) : (isEdge ? pTrim(x, y, z) : pHide(x, y, z)), isBottomCord ? 3 : 1);
      }
    }
  }

  // Rawhide cross-lacing cord spanning upper open chest directly across front rim
  for (let i = -6; i <= 6; i += 1) {
    const lx = cx + i;
    const ly1 = 23 + Math.round((i + 6) * 0.35);
    const ly2 = 27 - Math.round((i + 6) * 0.35);
    const lz = cz + 12.8;
    put(lx, ly1, lz, pTrim(lx, ly1, lz), 1);
    put(lx, ly2, lz, pTrim(lx, ly2, lz), 1);
  }

  const handle = buildCraftAssetHandle(ZODOG_ID, g, {
    lodLevel: lod,
    id: ZODOG_ID,
    entryId: ZODOG_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['armor_chest'],
    layer: 3,
    shellOffsetMeters: CLEAR_Z,
    clearanceM: CLEAR_Z,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: ZODOG_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
