/**
 * @file src/content/packs/wardrobe/wave15b_v2/c7_cloth_tail_huntcoat_split_hem.js
 * Wave-15B V2 Handcrafted Lower Split Skirt (G-OPT12, L3): Huntcoat Split Hem.
 * Heavy waxed forest-brown riding huntcoat skirt with deep lateral stirrup slits (>=55%), buckled hip straps, and leather trim.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HUNT_ID = 'c7_cloth_tail_huntcoat_split_hem';
const V = 0.01;
const OFF = 0.032;
const MATS = Object.freeze(['leather', 'fabric', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HUNT_ID,
  entryId: HUNT_ID,
  label: 'Huntcoat Split Hem',
  labelZh: '猎装开衩下摆',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const bark = normalizeHexNumber(dp.primary, 0x4b3828);
  const pine = normalizeHexNumber(dp.secondary, 0x354d38);
  const tan = normalizeHexNumber(dp.leather, 0x7a5738);
  const brass = normalizeHexNumber(dp.metal ?? dp.accent, 0xcba14a);

  const pal = {
    primary: hexNumberToString(bark),
    secondary: hexNumberToString(pine),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(tan),
  };

  // Clears 1.14 pelvis (rx=0.1782m, rz=0.1339m) with wide sturdy leather riding skirts
  const vg = new VoxelCraftGrid(54, 56, 44, { voxelSizeMeters: V, materialKeys: MATS });
  const cBark = makeScaledPaint('timber', bark, V, { blendBase: 0.42 });
  const cBarkD = makeScaledPaint('timber', scaleLinearHex(bark, 0.65), V, { blendBase: 0.45 });
  const cPine = makeScaledPaint('silk', pine, V, { blendBase: 0.44 });
  const cTan = makeScaledPaint('timber', tan, V, { blendBase: 0.38 });
  const cBrass = makeScaledPaint('metal', brass, V, { blendBase: 0.24 });

  const cx = 27;
  const cz = 22;

  for (let y = 5; y <= 51; y += 1) {
    const f = (51 - y) / 46;
    const isBelt = y >= 44;
    const rx = 19.2 + f * 4.4;
    const rz = 14.8 + f * 3.8;
    const wall = isBelt ? 2.8 : 2.5;

    for (let z = 2; z <= 41; z += 1) {
      for (let x = 2; x <= 51; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Open lateral riding slits spanning y=5..36 (67% of height)
        if (y <= 36 && Math.abs(dz) <= 5.2 + f * 1.6) continue;
        // Shorter tapered front riding tab vs longer squared rear coat tail
        if (dz > 0 && y < 13) continue;
        if (dz > 0 && y < 20 && Math.abs(dx) > 12 - (20 - y) * 0.6) continue;

        if (isBelt) {
          const isBuckle = dz > 9 && Math.abs(dx) <= 2.5 && y >= 45 && y <= 50;
          const isRivet = (y === 47) && (Math.abs(dx) % 6 === 0);
          vg.set(x, y, z, (isBuckle || isRivet) ? cBrass(x, y, z) : cTan(x, y, z), (isBuckle || isRivet) ? 3 : 1);
          continue;
        }

        const isLeatherEdge = y <= 8 || (dz > 0 && y <= 15) || (y <= 37 && Math.abs(dz) <= 6.8 + f * 1.6);
        const isPanelRib = Math.abs(dx) <= 1.2 || Math.abs(Math.abs(dx) - 9) <= 0.8;
        if (isLeatherEdge) {
          vg.set(x, y, z, cTan(x, y, z), 1);
        } else if (isPanelRib) {
          vg.set(x, y, z, cBarkD(x, y, z), 1);
        } else {
          vg.set(x, y, z, dz > 0 ? cPine(x, y, z) : cBark(x, y, z), dz > 0 ? 2 : 1);
        }
      }
    }
  }

  // Twin buckled leather ammo/tool saddle pouches fused at upper hips (y=37..45)
  for (const side of [-1, 1]) {
    for (let y = 37; y <= 45; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = 0; dx <= 3; dx += 1) {
          const px = Math.round(cx + side * (19.0 + dx));
          const pz = cz + dz;
          const isClasp = y === 40 && Math.abs(dz) <= 1 && dx === 3;
          vg.set(px, y, pz, isClasp ? cBrass(px, y, pz) : cBarkD(px, y, pz), isClasp ? 3 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(HUNT_ID, vg, {
    lodLevel: lod,
    id: HUNT_ID,
    entryId: HUNT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    boneParts: ['pelvis', 'skirt_F', 'skirt_B'],
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
