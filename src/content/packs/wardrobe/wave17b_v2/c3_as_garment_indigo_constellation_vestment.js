/**
 * @file src/content/packs/wardrobe/wave17b_v2/c3_as_garment_indigo_constellation_vestment.js
 * Wave-17B V2 Handcrafted Upper Outfit (G-OPT1, L2): Astral Order Midnight-Indigo Constellation Monastic Vestment.
 * Flowing ceremonial tunic with carved armholes, wide bell-cuff sleeves, gold zodiac stole, open neck/waist/hem.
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

const VEST_ID = 'c3_as_garment_indigo_constellation_vestment';
const VS = 0.01;
const GAP = 0.023;
const V_MATS = Object.freeze(['silk', 'brass']);
const PROT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: VEST_ID,
  entryId: VEST_ID,
  label: 'Astral Order Midnight-Indigo Constellation Monastic Vestment',
  labelZh: '星象教团午夜靛蓝星座法衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROT,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function astralVestPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x1c2848);
  const stole = normalizeHexNumber(s.secondary, 0x2f4d86);
  const gold = normalizeHexNumber(s.metal, 0xe8be58);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(stole),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(indigo, 0.58)),
    v: { indigo, deep: scaleLinearHex(indigo, 0.65), stole, gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = astralVestPalette(o);

  const g = new VoxelCraftGrid(76, 66, 46, { voxelSizeMeters: VS, materialKeys: V_MATS });
  const cInd = makeScaledPaint('silk', pal.v.indigo, VS, { blendBase: 0.44 });
  const cDeep = makeScaledPaint('silk', pal.v.deep, VS, { blendBase: 0.48 });
  const cStole = makeScaledPaint('silk', pal.v.stole, VS, { blendBase: 0.40 });
  const cGold = makeScaledPaint('metal', pal.v.gold, VS, { blendBase: 0.22 });

  const cx = 38;
  const cz = 23;
  const mark = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 74 && iy >= 2 && iy < 64 && iz >= 2 && iz < 44) g.set(ix, iy, iz, col, m);
  };

  // Hollow ceremonial vestment torso with open neck, carved armholes, open hem
  for (let y = 6; y <= 57; y += 1) {
    const f = (y - 6) / 51;
    const rx = 16.0 + Math.sin(f * Math.PI * 0.8) * 2.0 + (f > 0.72 ? (f - 0.72) * 8.0 : 0);
    const rz = 11.6 + Math.sin(f * Math.PI * 0.78) * 1.8 - (f > 0.82 ? (f - 0.82) * 8.5 : 0);
    for (let z = Math.floor(cz - rz - 2); z <= Math.ceil(cz + rz + 2); z += 1) {
      for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qO = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qI = (dx / Math.max(1.2, rx - 2.2)) ** 2 + (dz / Math.max(1.2, rz - 2.2)) ** 2;
        if (qO > 1.0 || qI < 1.0) continue;
        // Open neck opening
        if (y >= 53 && Math.abs(dx) < 8.4 && Math.abs(dz) < 7.2) continue;
        // Carved armholes on +-X sides
        if (y >= 38 && y <= 51 && Math.abs(dx) > rx - 3.6 && Math.abs(dz) < 5.2) continue;
        const isStole = dz > 0 && Math.abs(dx) >= 4.2 && Math.abs(dx) <= 7.8;
        const isHemTrim = y <= 8 || y >= 55;
        const isStar = ((Math.abs(dx) * 5 + y * 13) % 41 === 0);
        if (isStole) {
          const trim = Math.abs(Math.abs(dx) - 6.0) >= 1.5;
          mark(x, y, z, trim ? cGold(x, y, z) : cStole(x, y, z), trim ? 2 : 1);
        } else {
          mark(x, y, z, isHemTrim || isStar ? cGold(x, y, z) : (dz < 0 ? cDeep(x, y, z) : cInd(x, y, z)), isHemTrim || isStar ? 2 : 1);
        }
      }
    }
  }

  // Contoured downward-sloping wide bell-cuff monastic sleeves
  for (const sgn of [-1, 1]) {
    for (let t = 0; t <= 20; t += 1) {
      const f = t / 20;
      const sx = cx + sgn * (17.2 + t * 0.85);
      const sy = 45.5 - t * 0.72;
      const sz = cz + 0.5;
      const rad = 5.4 + f * 3.0;
      const steps = Math.max(24, Math.ceil((Math.PI * 2) / (0.4 / rad)));
      for (let k = 0; k < steps; k += 1) {
        const th = (k / steps) * Math.PI * 2;
        for (let dr = 0; dr <= 1.8; dr += 0.9) {
          const r = rad - dr;
          const py = sy + Math.sin(th) * r;
          const pz = sz + Math.cos(th) * r;
          const cuff = t >= 18;
          mark(sx, py, pz, cuff ? cGold(sx, py, pz) : (dr > 1 ? cDeep(sx, py, pz) : cInd(sx, py, pz)), cuff ? 2 : 1);
        }
      }
    }
  }

  const h = buildCraftAssetHandle(VEST_ID, g, {
    lodLevel: lod,
    id: VEST_ID,
    entryId: VEST_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...h, grid: g, materialKeys: V_MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export function buildVisual(options = {}) { return build(options); }
export default ASSET_ENTRY;
