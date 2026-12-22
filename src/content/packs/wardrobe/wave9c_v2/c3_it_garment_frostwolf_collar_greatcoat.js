/**
 * @file src/content/packs/wardrobe/wave9c_v2/c3_it_garment_frostwolf_collar_greatcoat.js
 * Wave-9C V2 Handcrafted Upper Outfit (G-OPT12, L3): Frostwolf Collar Greatcoat.
 * Thick layered wool greatcoat with ruffed directional wolf-fur mantle collar, iron toggles, Opt-2 split heavy skirts.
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

const COAT_ID = 'c3_it_garment_frostwolf_collar_greatcoat';
const V_M = 0.01;
const CLEAR_M = 0.042;
const COAT_MATS = Object.freeze(['fabric', 'fur', 'iron', 'leather']);
const EXCLUDED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Frostwolf Collar Greatcoat',
  labelZh: '霜狼毛领大衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: V_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'skirt_F', 'skirt_B', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'HIP', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: EXCLUDED,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/marches_ironthorn/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function coatPalette(opts) {
  const p = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const slate = normalizeHexNumber(p.primary, 0x353e48);
  const pelt = normalizeHexNumber(p.secondary, 0x9aa2a8);
  const belt = normalizeHexNumber(p.leather, 0x2f251f);
  const iron = normalizeHexNumber(p.metal, 0x5c646b);
  return {
    primary: hexNumberToString(slate),
    secondary: hexNumberToString(pelt),
    accent: hexNumberToString(iron),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(belt),
    raw: { slate, slateDeep: scaleLinearHex(slate, 0.58), pelt, belt, iron },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = coatPalette(o);

  const g = new VoxelCraftGrid(76, 86, 48, { voxelSizeMeters: V_M, materialKeys: COAT_MATS });
  const pWool = makeScaledPaint('silk', pal.raw.slate, V_M, { blendBase: 0.48 });
  const pWoolDk = makeScaledPaint('silk', pal.raw.slateDeep, V_M, { blendBase: 0.52 });
  const pFur = makeScaledPaint('fur', pal.raw.pelt, V_M, { blendBase: 0.40 });
  const pIron = makeScaledPaint('metal', pal.raw.iron, V_M, { blendBase: 0.30 });
  const pBelt = makeScaledPaint('timber', pal.raw.belt, V_M, { blendBase: 0.44 });

  const cx = 38;
  const cz = 24;
  const draw = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 74 && iy >= 2 && iy < 84 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  // Heavy wool double-breasted greatcoat with L3 clearance and organic wolf-fur mantle collar
  for (let y = 5; y <= 76; y += 1) {
    const skirtPart = y <= 34;
    const beltPart = y >= 35 && y <= 40;
    const furCollar = y >= 64;

    let rx = 19.0;
    let rz = 14.2;
    if (skirtPart) {
      const f = (34 - y) / 29;
      rx = 19.2 + f * 4.8;
      rz = 14.2 + f * 3.4;
    } else if (beltPart) {
      rx = 19.4;
      rz = 14.6;
    } else if (furCollar) {
      const f = (y - 64) / 12;
      rx = 22.8 * (1 - f * 0.48);
      rz = 16.4 * (1 - f * 0.40);
    } else {
      const f = (y - 40) / 24;
      rx = 18.8 + f * 3.0;
      rz = 14.0 + Math.sin(f * Math.PI * 0.85) * 1.8;
    }

    const th = furCollar ? 3.8 : 2.4;
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / Math.max(2, rx - th)) ** 2 + (dz / Math.max(2, rz - th)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;

        // Opt-2 open lateral striding slits (y=5..26)
        if (skirtPart && y <= 26 && Math.abs(dz) <= 3.8) continue;

        if (furCollar) {
          // Organic directional fur lock ridges breaking up any smooth collar torus
          const lock = Math.sin(Math.atan2(dz, dx) * 11 + y * 0.45);
          if (y === 64 && lock < -0.15) continue;
          draw(x, y, z + (lock > 0.35 ? (dz >= 0 ? 1 : -1) : 0), pFur(x, y, z), 2);
          continue;
        }
        if (beltPart) {
          const clasp = dz > 0 && Math.abs(dx) <= 2.6;
          draw(x, y, z, clasp ? pIron(x, y, z) : pBelt(x, y, z), clasp ? 3 : 4);
          continue;
        }
        // Double-breasted iron toggle closures across chest
        const isToggle = dz > 0 && y > 41 && y <= 63 && y % 6 === 0 && (Math.abs(dx) >= 3 && Math.abs(dx) <= 5);
        if (isToggle) {
          draw(x, y, z + 1, pIron(x, y, z), 3);
        }
        const isHem = y <= 7;
        draw(x, y, z, isHem ? pBelt(x, y, z) : (dz < 0 ? pWoolDk(x, y, z) : pWool(x, y, z)), isHem ? 4 : 1);
      }
    }
  }

  // Thick fur-cuffed greatcoat sleeves
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 33; s += 1) {
      const f = s / 33;
      const sx = cx + sgn * (20.2 + f * 11.8);
      const sy = 62.0 - (f ** 1.08) * 31.0;
      const sz = cz + f * 3.2;
      const rad = 6.0 - f * 0.6 + (f > 0.8 ? 1.2 : 0);
      for (let a = 0; a < 36; a += 1) {
        const ang = (a / 36) * Math.PI * 2;
        const px = sx + Math.cos(ang) * rad * 0.72;
        const py = sy + Math.cos(ang) * rad * 0.72;
        const pz = sz + Math.sin(ang) * rad;
        draw(px, py, pz, f > 0.82 ? pFur(px, py, pz) : pWool(px, py, pz), f > 0.82 ? 2 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(COAT_ID, g, {
    lodLevel: lod,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: COAT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
