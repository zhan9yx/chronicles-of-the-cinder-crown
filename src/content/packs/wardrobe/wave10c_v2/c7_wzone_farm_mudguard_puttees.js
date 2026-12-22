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
const MATS = Object.freeze(['fabric', 'leather']);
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
  const cloth = normalizeHexNumber(s.primary, 0x5c4f3b);
  const puttee = normalizeHexNumber(s.leather, 0x6b563a);
  return {
    primary: hexNumberToString(cloth),
    secondary: hexNumberToString(puttee),
    accent: hexNumberToString(scaleLinearHex(puttee, 0.72)),
    metal: hexNumberToString(0x7c7568),
    leather: hexNumberToString(puttee),
    v: { cloth, mud: scaleLinearHex(cloth, 0.62), puttee, cord: scaleLinearHex(puttee, 0.60) },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = farmColors(o);
  const g = new VoxelCraftGrid(40, 74, 34, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cCloth = makeScaledPaint('silk', pal.v.cloth, STEP, { blendBase: 0.44 });
  const cMud = makeScaledPaint('silk', pal.v.mud, STEP, { blendBase: 0.48 });
  const cPuttee = makeScaledPaint('timber', pal.v.puttee, STEP, { blendBase: 0.42 });
  const cCord = makeScaledPaint('timber', pal.v.cord, STEP, { blendBase: 0.46 });

  const cx = 20;
  const cz = 17;
  // Waistband + closed continuous pelvis crotch gusset (y=52..71)
  for (let y = 52; y <= 71; y += 1) {
    const f = (71 - y) / 19;
    const rx = 14.5 + f * 1.4;
    const rz = 11.4 + f * 1.0;
    for (let z = 4; z <= 30; z += 1) {
      for (let x = 3; x <= 37; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        // Closed solid crotch floor on y=52..56 so zero hollow gap from top-down
        const inInner = y > 56 && (dx / (rx - 2.3)) ** 2 + (dz / (rz - 2.3)) ** 2 < 1.0;
        if (inInner) continue;
        const isBelt = y >= 68;
        g.set(x, y, z, isBelt ? cCord(x, y, z) : cCloth(x, y, z), isBelt ? 2 : 1);
      }
    }
  }
  // Dual legs with wrapped knee-to-ankle mudguard puttees (y=2..53)
  for (const s of [-1, 1]) {
    const lx = cx + s * 8.2;
    for (let y = 2; y <= 53; y += 1) {
      const inPuttee = y <= 32;
      const rx = inPuttee ? 5.8 + (y / 32) * 0.8 : 6.6 + ((y - 32) / 21) * 1.2;
      const rz = rx + 0.6;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(lx - rx - 1); x <= Math.ceil(lx + rx + 1); x += 1) {
          const dx = x - lx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - 2.0)) ** 2 + (dz / (rz - 2.0)) ** 2 < 1.0) continue;
          const spiral = (y + Math.round(Math.atan2(dz, dx) * 1.5)) % 4 === 0;
          const col = inPuttee ? (spiral ? cCord(x, y, z) : cPuttee(x, y, z)) : (y < 36 ? cMud(x, y, z) : cCloth(x, y, z));
          g.set(x, y, z, col, inPuttee ? 2 : 1);
        }
      }
    }
  }

  // Sculpted flared knee mudguards and thick ankle/calf wrapped puttees (continuous shell welded into legs)
  for (const side of [-1, 1]) {
    const legCx = 20 + side * 7;
    for (let y = 2; y <= 34; y += 1) {
      const kneeBulge = Math.max(0, 1 - Math.abs(y - 26) / 6) * 2.0;
      const rOuter = 6.8 + Math.max(0, y - 12) * 0.14 + kneeBulge;
      const rInner = Math.max(2.0, rOuter - 2.6);
      for (let dz = -12; dz <= 12; dz += 1) {
        for (let dx = -12; dx <= 12; dx += 1) {
          const d = Math.hypot(dx, dz / 0.9);
          if (d > rOuter || d < rInner) continue;
          const px = legCx + dx;
          const pz = 17 + dz;
          if (px >= 1 && px < 39 && pz >= 1 && pz < 33) {
            const isBand = y % 4 === 0 || (y >= 24 && y <= 29);
            g.set(px, y, pz, isBand ? cMud(px, y, pz) : cPuttee(px, y, pz), isBand ? 2 : 1);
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
