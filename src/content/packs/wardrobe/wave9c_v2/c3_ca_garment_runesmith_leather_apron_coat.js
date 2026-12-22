/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_ca_garment_runesmith_leather_apron_coat.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT12, L3): Copperanvil Runesmith Leather Apron-Coat.
 * Heavy smith jacket with front bronze-runed chest bib, wide raised short-forearm sleeves, Opt-2 split apron flaps.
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

const SMITH_ID = 'c3_ca_garment_runesmith_leather_apron_coat';
const V_SZ = 0.01;
const L3_GAP = 0.04;
const SMITH_MATS = Object.freeze(['leather', 'brass', 'fabric', 'emissive_rune']);
const PROTECT_LIST = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SMITH_ID,
  entryId: SMITH_ID,
  label: 'Runesmith Leather Apron-Coat',
  labelZh: '符文铁匠皮革围裙外套',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_GAP,
  clearanceM: L3_GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: V_SZ,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'skirt_F', 'skirt_B', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECT_LIST,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/commonwealth_copperanvil/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function smithColors(opt) {
  const src = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const apron = normalizeHexNumber(src.leather, 0x593420);
  const linen = normalizeHexNumber(src.primary, 0x2c3035);
  const bronze = normalizeHexNumber(src.metal, 0xcd8646);
  const rune = normalizeHexNumber(src.accent, 0xe8a84a);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(apron),
    accent: hexNumberToString(rune),
    metal: hexNumberToString(bronze),
    leather: hexNumberToString(apron),
    v: { apron, apronDk: scaleLinearHex(apron, 0.58), linen, bronze, rune },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = smithColors(o);

  const g = new VoxelCraftGrid(80, 62, 48, { voxelSizeMeters: V_SZ, materialKeys: SMITH_MATS });
  const cApron = makeScaledPaint('timber', pal.v.apron, V_SZ, { blendBase: 0.42 });
  const cApronDk = makeScaledPaint('timber', pal.v.apronDk, V_SZ, { blendBase: 0.46 });
  const cJacket = makeScaledPaint('silk', pal.v.linen, V_SZ, { blendBase: 0.48 });
  const cBronze = makeScaledPaint('metal', pal.v.bronze, V_SZ, { blendBase: 0.28 });
  const cRune = makeScaledPaint('metal', pal.v.rune, V_SZ, { blendBase: 0.15 });

  const cx = 40;
  const cz = 24;
  const set = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 78 && iy >= 2 && iy < 60 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  for (let y = 6; y <= 54; y += 1) {
    const isApron = y <= 24;
    const isYoke = y >= 48;
    const isToolBelt = y >= 25 && y <= 29;
    const rx = isApron ? 19.6 + ((24 - y) / 18) * 5.2 : (isYoke ? 21.0 * (1 - ((y - 48) / 6) * 0.44) : 18.8 + ((y - 29) / 19) * 2.2);
    const rz = isApron ? 14.4 + ((24 - y) / 18) * 3.2 : (isYoke ? 14.8 * (1 - ((y - 48) / 6) * 0.36) : 13.8 + Math.sin(((y - 29) / 19) * Math.PI * 0.8) * 1.6);
    const wall = isYoke ? 3.5 : 2.3;

    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - wall)) ** 2 + (dz / Math.max(2, rz - wall)) ** 2 < 1.0) continue;

        if (isApron && y <= 19 && Math.abs(dz) <= 4.6) continue;

        if (isToolBelt) {
          const loop = dz > 0 && Math.abs(dx) % 5 === 0;
          set(x, y, z + (loop ? 1 : 0), loop ? cBronze(x, y, z) : cApronDk(x, y, z), loop ? 2 : 1);
          continue;
        }
        const onBib = dz > 0 && Math.abs(dx) <= 9.5 && y >= 30 && y <= 46;
        const onStrap = Math.abs(Math.abs(dx) - 8.4) <= 1.6 && y >= 44 && y <= 53;
        if (onBib) {
          const isGlyph = Math.abs(dx) <= 2 && (y === 34 || y === 38 || y === 42 || (Math.abs(dx) === 0 && y >= 34 && y <= 42));
          set(x, y, z + 1, isGlyph ? cRune(x, y, z) : cApron(x, y, z), isGlyph ? 4 : 1);
          continue;
        }
        if (onStrap) {
          set(x, y, z + (dz >= 0 ? 1 : -1), y % 4 === 0 ? cBronze(x, y, z) : cApronDk(x, y, z), y % 4 === 0 ? 2 : 1);
          continue;
        }
        set(x, y, z, isApron ? (y <= 8 ? cBronze(x, y, z) : cApron(x, y, z)) : cJacket(x, y, z), isApron ? (y <= 8 ? 2 : 1) : 3);
      }
    }
  }

  // Broad raised horizontal-ish rolled-forearm smith sleeves
  for (const dir of [-1, 1]) {
    for (let s = 0; s <= 24; s += 1) {
      const u = s / 24;
      const sx = cx + dir * (20.2 + u * 14.8);
      const sy = 46.0 - (u ** 1.05) * 9.0;
      const sz = cz + u * 1.5;
      const r = u > 0.78 ? 6.6 : 5.4 - u * 0.4;
      for (let a = 0; a < 36; a += 1) {
        const ang = (a / 36) * Math.PI * 2;
        const px = sx + Math.cos(ang) * r * 0.72;
        const py = sy + Math.cos(ang) * r * 0.72;
        const pz = sz + Math.sin(ang) * r;
        set(px, py, pz, u > 0.78 ? cApron(px, py, pz) : cJacket(px, py, pz), u > 0.78 ? 1 : 3);
      }
    }
  }

  const handle = buildCraftAssetHandle(SMITH_ID, g, {
    lodLevel: lod,
    id: SMITH_ID,
    entryId: SMITH_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: L3_GAP,
    clearanceM: L3_GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SZ },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: SMITH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_SZ },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_SZ },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
