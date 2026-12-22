/**
 * @file src/content/packs/wardrobe/wave15b_v2/c8_end_gear_embermane_flamelion.js
 * Wave-15B V2 Handcrafted Upper Armor (G-OPT1, L3): Embermane Flamelion Chestplate.
 * Endgame volcanic lion-plate armor with glowing magma runes, forged gold lion-head chest relief, and flared mane ruff.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const LION_ID = 'c8_end_gear_embermane_flamelion';
const V = 0.01;
const OFF = 0.032;
const MAT_KEYS = Object.freeze(['forged_metal', 'brass', 'fur', 'emissive_rune']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: LION_ID,
  entryId: LION_ID,
  label: 'Embermane Flamelion Chestplate',
  labelZh: '烬鬃重胸铠',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: V,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const obsidian = normalizeHexNumber(dp.primary, 0x2a2426);
  const flame = normalizeHexNumber(dp.accent, 0xe85a1c);
  const gold = normalizeHexNumber(dp.metal ?? dp.secondary, 0xd9a13b);
  const mane = normalizeHexNumber(dp.leather, 0x8f2918);

  const pal = {
    primary: hexNumberToString(obsidian),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(flame),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(mane),
  };

  const vg = new VoxelCraftGrid(64, 62, 42, { voxelSizeMeters: V, materialKeys: MAT_KEYS });
  const cObs = makeScaledPaint('metal', obsidian, V, { blendBase: 0.34 });
  const cObsHi = makeScaledPaint('metal', scaleLinearHex(obsidian, 1.45), V, { blendBase: 0.32 });
  const cGold = makeScaledPaint('metal', gold, V, { blendBase: 0.22 });
  const cMane = makeScaledPaint('fur', mane, V, { blendBase: 0.38 });
  const cFlame = makeScaledPaint('glaze', flame, V, { blendBase: 0.2 });

  const cx = 32;
  const cz = 21;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 62 && iy >= 2 && iy < 60 && iz >= 2 && iz < 40) vg.set(ix, iy, iz, col, m);
  };

  // Heavy heroic obsidian plate breastplate + dual split hip tassets (y=6..49)
  for (let y = 6; y <= 49; y += 1) {
    const isTasset = y < 18;
    const isChest = y >= 26 && y <= 45;
    let rx = 18.6;
    let rz = 13.8;
    if (isTasset) {
      const f = (18 - y) / 12;
      rx = 18.6 + f * 3.0;
      rz = 13.8 + f * 2.2;
    } else if (isChest) {
      const f = Math.sin(((y - 26) / 19) * Math.PI);
      rx = 18.8 + f * 3.5;
      rz = 14.0 + f * 3.0;
    } else if (y > 45) {
      const f = (y - 45) / 4;
      rx = 19.8 * (1 - f * 0.25);
      rz = 14.4 * (1 - f * 0.2);
    }

    const wall = 3.0;
    for (let z = 2; z <= 39; z += 1) {
      for (let x = 2; x <= 61; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        // Articulated armored hip tassets with front/back leg gaps
        if (isTasset && Math.abs(dx) < 5.5) continue;
        // Cut clean armholes
        if (y >= 34 && y <= 47 && Math.abs(dx) > rx - 3.2 && Math.abs(dz) < 6.5) continue;

        // Sculpted golden lion crest & glowing ember fissure on front chest
        const isLionCrest = isChest && dz > 9 && (dx * dx + (y - 36) ** 2 <= 36);
        const isEmberRune = isChest && dz > 9 && (Math.abs(dx) <= 1.2 && y >= 31 && y <= 41 || Math.abs(y - 36) <= 1 && Math.abs(dx) <= 4);
        const isGoldTrim = y === 18 || y === 26 || (isTasset && (y === 6 || Math.abs(dx) <= 6.5));

        if (isEmberRune) {
          put(x, y, z, cFlame(x, y, z), 4);
        } else if (isLionCrest || isGoldTrim) {
          put(x, y, z, cGold(x, y, z), 2);
        } else {
          put(x, y, z, (y % 5 === 0) ? cObsHi(x, y, z) : cObs(x, y, z), 1);
        }
      }
    }
  }

  // Flared flaming lion-mane ruff encircling collar & upper shoulders (y=46..57)
  for (let y = 46; y <= 57; y += 1) {
    const f = (y - 46) / 11;
    const rx = 22.5 - f * 5.0;
    const rz = 16.0 - f * 3.0;
    const steps = Math.ceil((Math.PI * 2) / (0.35 / rx));
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      if (sa > 0.6 && y > 50 && Math.abs(ca) < 0.35) continue;
      const spike = Math.abs(Math.sin(th * 9)) * (2.5 + f * 1.5);
      for (let t = 0; t < 3; t += 1) {
        const px = cx + ca * (rx + spike - t * 0.9);
        const pz = cz + sa * (rz + spike * 0.7 - t * 0.9);
        const isEmberTip = spike > 2.2 && t === 0;
        put(px, y, pz, isEmberTip ? cFlame(px, y, pz) : cMane(px, y, pz), isEmberTip ? 4 : 3);
      }
    }
  }

  // Massive lion-head flared shoulder pauldrons with ember crest ridges
  for (const side of [-1, 1]) {
    for (let dy = -6; dy <= 5; dy += 1) {
      for (let dz = -8; dz <= 8; dz += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          const d = Math.hypot(dx * 0.95, dy * 0.9, dz * 0.8);
          if (d > 6.8 || d < 4.2 || dy < -4) continue;
          const px = cx + side * (22.5 + dx * side * 0.75);
          const py = 44 + dy;
          const pz = cz + dz;
          const isCrest = Math.abs(dz) <= 1 && dy >= 2;
          const isRim = dy === -4 || Math.abs(dz) >= 7;
          put(px, py, pz, isCrest ? cFlame(px, py, pz) : (isRim ? cGold(px, py, pz) : cObs(px, py, pz)), isCrest ? 4 : isRim ? 2 : 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(LION_ID, vg, {
    lodLevel: lod,
    id: LION_ID,
    entryId: LION_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: V },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: V },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
