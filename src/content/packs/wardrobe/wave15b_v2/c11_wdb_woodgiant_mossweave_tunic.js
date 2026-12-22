/**
 * @file src/content/packs/wardrobe/wave15b_v2/c11_wdb_woodgiant_mossweave_tunic.js
 * Wave-15B V2 Handcrafted Upper Outfit (G-OPT1, L2): Woodgiant Mossweave Tunic.
 * Forest-moss and woven cedar-bark sleeveless jerkin-tunic with vine shoulder guards and serrated leaf hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MOSS_ID = 'c11_wdb_woodgiant_mossweave_tunic';
const U = 0.01;
const OFF = 0.022;
const MAT_KEYS = Object.freeze(['fabric', 'timber', 'silk']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MOSS_ID,
  entryId: MOSS_ID,
  label: 'Woodgiant Mossweave Tunic',
  labelZh: '林巨苔织长衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const moss = normalizeHexNumber(dp.primary, 0x3b633c);
  const lichen = normalizeHexNumber(dp.secondary, 0x7ba359);
  const bark = normalizeHexNumber(dp.leather, 0x5c3e27);
  const bloom = normalizeHexNumber(dp.accent, 0xd4b65d);

  const pal = {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(lichen),
    accent: hexNumberToString(bloom),
    metal: hexNumberToString(0x8a7954),
    leather: hexNumberToString(bark),
  };

  const vg = new VoxelCraftGrid(58, 66, 40, { voxelSizeMeters: U, materialKeys: MAT_KEYS });
  const cMoss = makeScaledPaint('silk', moss, U, { blendBase: 0.44 });
  const cMossD = makeScaledPaint('silk', scaleLinearHex(moss, 0.65), U, { blendBase: 0.46 });
  const cLichen = makeScaledPaint('silk', lichen, U, { blendBase: 0.38 });
  const cBark = makeScaledPaint('timber', bark, U, { blendBase: 0.42 });
  const cBloom = makeScaledPaint('silk', bloom, U, { blendBase: 0.32 });

  const cx = 29;
  const cz = 20;

  // Rugged layered moss-and-bark sleeveless tunic with serrated leaf hem (clears 1.14)
  for (let y = 5; y <= 58; y += 1) {
    const isSkirt = y <= 22;
    const isBelt = y >= 23 && y <= 27;
    let rx = 18.0;
    let rz = 13.6;
    if (isSkirt) {
      const f = (22 - y) / 17;
      rx = 18.0 + f * 4.5;
      rz = 13.6 + f * 3.0;
    } else if (isBelt) {
      rx = 17.6;
      rz = 13.3;
    } else if (y >= 50) {
      const f = (y - 50) / 8;
      rx = 20.5 * (1 - f * 0.42);
      rz = 14.2 * (1 - f * 0.30);
    } else {
      const f = (y - 27) / 23;
      rx = 17.6 + f * 2.9;
      rz = 13.3 + f * 0.9;
    }

    const wall = 2.6;
    for (let z = 2; z <= 37; z += 1) {
      for (let x = 2; x <= 55; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const barkRib = Math.sin(ang * 12) * 0.45;
        const out = (dx / (rx + barkRib)) ** 2 + (dz / (rz + barkRib * 0.7)) ** 2;
        const inn = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Serrated hanging leaf-petal hem
        const leafMinY = 5 + Math.abs(Math.sin(ang * 6)) * 6.5;
        if (isSkirt && y < leafMinY) continue;
        // Wide sleeveless armholes
        if (y >= 34 && y <= 50 && Math.abs(dx) > rx - 3.0 && Math.abs(dz) < 6.0) continue;
        // Deep scoop neckline
        if (y >= 51 && dz > 5 && Math.abs(dx) < 6.5) continue;

        if (isBelt) {
          const isClasp = dz > 8 && Math.abs(dx) <= 2.2;
          vg.set(x, y, z, isClasp ? cBloom(x, y, z) : cBark(x, y, z), isClasp ? 3 : 2);
          continue;
        }
        // Diagonal twisted vine sash across chest
        const isVine = !isSkirt && Math.abs((y - 40) - dx * 0.65) <= 1.8;
        const isBarkPlate = (y >= 32 && y <= 46) && (Math.abs(dx) > 10) && (y % 4 !== 0);
        const isLichenEdge = y <= leafMinY + 2.2 || (Math.sin(x * 0.7 + y * 0.5) > 0.65);

        if (isVine) {
          vg.set(x, y, z, (x + y) % 5 === 0 ? cBloom(x, y, z) : cBark(x, y, z), 2);
        } else if (isBarkPlate) {
          vg.set(x, y, z, cBark(x, y, z), 2);
        } else if (isLichenEdge) {
          vg.set(x, y, z, cLichen(x, y, z), 1);
        } else {
          vg.set(x, y, z, dz < 0 ? cMossD(x, y, z) : cMoss(x, y, z), 1);
        }
      }
    }
  }

  // Layered leaf-cap shoulder guards curving over both deltoids
  for (const side of [-1, 1]) {
    for (let y = 44; y <= 55; y += 1) {
      const f = (55 - y) / 11;
      const sx = cx + side * (16.5 + f * 7.5);
      for (let dz = -7; dz <= 7; dz += 1) {
        if (dz * dz > (7 - f * 2) ** 2 + 12) continue;
        for (let dx = -2; dx <= 2; dx += 1) {
          const px = Math.round(sx + dx);
          const pz = Math.round(cz + dz);
          if (px >= 2 && px < 56 && pz >= 2 && pz < 38) {
            const isVeined = Math.abs(dz) <= 1 || y === 44;
            vg.set(px, y, pz, isVeined ? cLichen(px, y, pz) : cBark(px, y, pz), isVeined ? 1 : 2);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MOSS_ID, vg, {
    lodLevel: lod,
    id: MOSS_ID,
    entryId: MOSS_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
