/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_farm_mudguard_puttees.js
 * Wave-10C V2 Handcrafted Lower Outfit (G-OPT1, L2): Farm Mudguard Puttees & Trousers.
 * Earth-brown linen work trousers with spiral-wrapped knee-to-ankle mudguard puttees and closed crotch gusset.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FMP_ID = 'c7_wzone_farm_mudguard_puttees';
const STEP = 0.01;
const GAP = 0.024;
const MATS = Object.freeze(['fabric', 'leather', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: FMP_ID,
  entryId: FMP_ID,
  label: 'Farm Mudguard Puttees',
  labelZh: '农夫防泥绑腿裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open', 'ankle.L', 'ankle.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function farmColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const cloth = normalizeHexNumber(s.primary, 0x4e6650);
  const puttee = normalizeHexNumber(s.leather, 0x9e6232);
  const brass = normalizeHexNumber(s.metal, 0xd4a442);
  return {
    primary: hexNumberToString(cloth),
    secondary: hexNumberToString(puttee),
    accent: hexNumberToString(scaleLinearHex(puttee, 0.56)),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(puttee),
    v: { cloth, mud: scaleLinearHex(cloth, 0.72), puttee, cord: 0x472916, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = farmColors(o);
  const g = new VoxelCraftGrid(50, 74, 42, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cCloth = makeScaledPaint('silk', pal.v.cloth, STEP, { blendBase: 0.44 });
  const cMud = makeScaledPaint('silk', pal.v.mud, STEP, { blendBase: 0.48 });
  const cPuttee = makeScaledPaint('timber', pal.v.puttee, STEP, { blendBase: 0.40 });
  const cCord = makeScaledPaint('timber', pal.v.cord, STEP, { blendBase: 0.46 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, STEP, { blendBase: 0.24 });

  const cx = 25;
  const cz = 21;
  // Waistband + smoothly tapered hip yoke joining cleanly into both thighs (y=50..71)
  for (let y = 50; y <= 71; y += 1) {
    const tLow = y < 58 ? (58 - y) / 8 : 0;
    const rx = 18.0 - tLow * 1.1 + (y >= 67 ? 0.4 : 0);
    const rz = 14.6 - tLow * 1.4;
    for (let z = 2; z <= 40; z += 1) {
      for (let x = 2; x <= 48; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0) continue;
        const isBelt = y >= 68;
        const isBuckle = isBelt && dz > 11 && Math.abs(dx) <= 2 && y >= 68 && y <= 70;
        const isEyelet = isBelt && dz > 10 && (Math.abs(dx) === 6 || Math.abs(dx) === 10) && y === 69;
        const col = (isBuckle || isEyelet) ? cBrass(x, y, z) : (isBelt ? cCord(x, y, z) : cCloth(x, y, z));
        const mat = (isBuckle || isEyelet) ? 3 : (isBelt ? 2 : 1);
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Dual work legs with separated medial curve and smooth hip-to-thigh join (y=2..55)
  for (const s of [-1, 1]) {
    const lx = cx + s * 9.0;
    for (let y = 2; y <= 55; y += 1) {
      const inPuttee = y <= 32;
      const topFlare = y > 47 ? (y - 47) / 8 : 0;
      const rxOuter = (inPuttee ? 5.8 + (y / 32) * 0.8 : 6.6 + ((y - 32) / 23) * 1.6) + topFlare * 0.7;
      const rxInner = Math.max(4.4, (inPuttee ? 5.2 + (y / 32) * 0.5 : 5.8 + ((y - 32) / 23) * 0.9) - topFlare * 0.4);
      const rz = (inPuttee ? 6.4 + (y / 32) * 0.8 : 7.2 + ((y - 32) / 23) * 1.4) + topFlare * 2.8;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - Math.max(rxOuter, rxInner) - 1); x <= Math.ceil(lx + Math.max(rxOuter, rxInner) + 1); x += 1) {
          const dx = x - lx;
          const dz = z - cz;
          const medial = s * dx < 0;
          const rxUse = medial ? rxInner : rxOuter;
          if (Math.hypot(dx / rxUse, dz / rz) > 1.0) continue;
          if (Math.hypot(dx / Math.max(1.8, rxUse - 2.0), dz / Math.max(1.8, rz - 2.0)) < 1.0) continue;
          if (y >= 51 && medial && Math.hypot((x - cx) / 2.2, dz / 10.0) < 1.0) continue;
          if (x < 1 || x >= 49 || z < 1 || z >= 41) continue;
          const spiral = (y + Math.round(Math.atan2(dz, dx) * 1.5)) % 4 === 0;
          const col = inPuttee ? (spiral ? cCord(x, y, z) : cPuttee(x, y, z)) : (y < 36 ? cMud(x, y, z) : cCloth(x, y, z));
          g.set(x, y, z, col, inPuttee ? 2 : 1);
        }
      }
    }
  }

  // Sculpted flared outer knee mudguards and wrapped calf puttees (cleanly separated across midline!)
  for (const side of [-1, 1]) {
    const legCx = cx + side * 9.0;
    for (let y = 2; y <= 34; y += 1) {
      const kneeBulge = Math.max(0, 1 - Math.abs(y - 26) / 6) * 2.0;
      const rLat = 6.8 + Math.max(0, y - 12) * 0.14 + kneeBulge;
      const rMed = Math.min(6.4, 5.4 + Math.max(0, y - 12) * 0.04 + kneeBulge * 0.25);
      const rZ = (6.6 + Math.max(0, y - 12) * 0.11 + kneeBulge * 0.75);
      for (let dz = -13; dz <= 13; dz += 1) {
        for (let dx = -13; dx <= 13; dx += 1) {
          const medial = side * dx < 0;
          const rxUse = medial ? rMed : rLat;
          const d = Math.hypot(dx / rxUse, dz / rZ);
          const dIn = Math.hypot(dx / Math.max(2.0, rxUse - 2.3), dz / Math.max(2.0, rZ - 2.3));
          if (d > 1.0 || dIn < 1.0) continue;
          const px = Math.round(legCx + dx);
          const pz = cz + dz;
          // Enforce crisp daylight separation between left/right knee mudguards
          if (Math.abs(px - cx) < 2) continue;
          if (px >= 1 && px < 49 && pz >= 1 && pz < 41) {
            const isBand = y % 4 === 0 || (y >= 25 && y <= 28);
            const isStrapBuckle = (y === 26 || y === 27 || y === 12) && side * dx >= Math.floor(rxUse - 2) && Math.abs(dz) <= 1;
            const col = isStrapBuckle ? cBrass(px, y, pz) : (isBand ? cCord(px, y, pz) : cPuttee(px, y, pz));
            g.set(px, y, pz, col, isStrapBuckle ? 3 : 2);
          }
        }
      }
    }
  }
  const handle = buildCraftAssetHandle(FMP_ID, g, {
    lodLevel: lod,
    id: FMP_ID,
    entryId: FMP_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP }, meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
