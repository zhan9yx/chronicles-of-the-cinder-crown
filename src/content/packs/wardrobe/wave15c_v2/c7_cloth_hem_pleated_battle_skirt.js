/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_hem_pleated_battle_skirt.js
 * Wave-15C V2 Handcrafted Lower Outfit (G-OPT12, L3): Pleated Battle Skirt.
 * Compact straight-walled armored war-kilt with stepped battle-cut hem, projecting riveted
 * iron hip tasset wings, left-hip belt pouch, and wide open lateral split-skirt slits.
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

const BSKIRT_ID = 'c7_cloth_hem_pleated_battle_skirt';
const VOX = 0.01;
const GAP = 0.032;
const MATS = Object.freeze(['fabric', 'iron', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BSKIRT_ID,
  entryId: BSKIRT_ID,
  label: 'Pleated Battle Skirt',
  labelZh: '褶皱战裙甲摆',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'skirt_F', 'skirt_B', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function warKiltPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x822224);
  const charcoal = normalizeHexNumber(s.secondary, 0x33363c);
  const iron = normalizeHexNumber(s.metal, 0x8c959e);
  const brass = normalizeHexNumber(s.accent, 0xd8a846);
  const leather = normalizeHexNumber(s.leather, 0x422a1b);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(charcoal),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(leather),
    v: { crimson, crimsonDk: scaleLinearHex(crimson, 0.58), charcoal, iron, brass, leather },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = warKiltPalette(o);

  const g = new VoxelCraftGrid(72, 34, 50, { voxelSizeMeters: VOX, materialKeys: MATS });
  const cCrim = makeScaledPaint('silk', pal.v.crimson, VOX, { blendBase: 0.42 });
  const cCrimDk = makeScaledPaint('silk', pal.v.crimsonDk, VOX, { blendBase: 0.48 });
  const cChar = makeScaledPaint('silk', pal.v.charcoal, VOX, { blendBase: 0.46 });
  const cIron = makeScaledPaint('metal', pal.v.iron, VOX, { blendBase: 0.28 });
  const cBrass = makeScaledPaint('metal', pal.v.brass, VOX, { blendBase: 0.24 });
  const cHide = makeScaledPaint('timber', pal.v.leather, VOX, { blendBase: 0.44 });

  const cx = 36;
  const cz = 25;

  // Compact boxy war-kilt (y=5..29) with steep battle-cut pleats and deep open side slits
  for (let y = 5; y <= 29; y += 1) {
    const isBelt = y >= 24;
    const f = Math.max(0, (24 - y) / 19);
    const rxBase = 19.6 + f * 3.0;
    const rzBase = 15.2 + f * 2.2;

    for (let z = Math.floor(cz - rzBase - 3); z <= Math.ceil(cz + rzBase + 3); z += 1) {
      for (let x = Math.floor(cx - rxBase - 3); x <= Math.ceil(cx + rxBase + 3); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const ang = Math.atan2(dz, dx);
        const pleatWave = isBelt ? 0 : Math.sin(ang * 10);
        const pleat = isBelt ? 0 : pleatWave * 1.15;
        const rx = rxBase + pleat;
        const rz = rzBase + pleat * 0.72;
        const wall = isBelt ? 3.0 : 2.8;

        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Wide open lateral slits spanning y=5..19 (>60% of skirt height)
        if (y <= 19 && Math.abs(dz) <= 6.0) continue;

        // Clean stepped battle-cut hem (slightly shorter toward sides, solid center banner tongues)
        const flankCut = Math.abs(dx) > 10 ? 2 : 0;
        if (y < 5 + flankCut) continue;

        if (isBelt) {
          const buckle = dz > 6 && Math.abs(dx) <= 3.0;
          g.set(x, y, z, buckle ? cBrass(x, y, z) : cHide(x, y, z), buckle ? 3 : 4);
        } else if (y === 5 + flankCut || (y <= 7 && Math.abs(dx) <= 10 && y === 5)) {
          g.set(x, y, z, cBrass(x, y, z), 3);
        } else {
          g.set(x, y, z, pleatWave < -0.15 ? cChar(x, y, z) : (dz < 0 ? cCrimDk(x, y, z) : cCrim(x, y, z)), 1);
        }
      }
    }
  }

  // Contoured curved riveted iron hip tasset armor plates hugging the hip flanks (+-X, y=15..26)
  for (const sgn of [-1, 1]) {
    for (let y = 15; y <= 26; y += 1) {
      const f = (26 - y) / 11;
      const tier = Math.floor((26 - y) / 4);
      const wxBase = cx + sgn * (20.2 + f * 2.4 + tier * 0.45);
      const zSpan = 7.2 - f * 1.6;
      for (let dz = -Math.ceil(zSpan); dz <= Math.ceil(zSpan); dz += 1) {
        const zArch = Math.round((dz / Math.max(1, zSpan)) ** 2 * 1.8);
        const wx = Math.round(wxBase - sgn * zArch);
        const isRim = y === 15 || y === 26 || (y % 4 === 2) || Math.abs(dz) === Math.ceil(zSpan);
        const isRivet = (y === 24 || y === 20) && Math.abs(dz) % 3 === 0;
        for (let t = -1; t <= 1; t += 1) {
          const px = wx + sgn * t;
          if (px < 2 || px >= 70) continue;
          g.set(px, y, cz + dz, isRim || isRivet ? cBrass(px, y, cz + dz) : cIron(px, y, cz + dz), isRim || isRivet ? 3 : 2);
        }
      }
    }
  }

  // Armored front belt sporran/pouch projecting at +Z
  for (let y = 13; y <= 24; y += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      for (let dz = 16; dz <= 19; dz += 1) {
        if (y <= 14 && Math.abs(dx) > 2) continue;
        const stud = y === 18 && Math.abs(dx) <= 1 && dz === 19;
        g.set(cx + dx, y, cz + dz, stud ? cBrass(cx + dx, y, cz + dz) : cHide(cx + dx, y, cz + dz), stud ? 3 : 4);
      }
    }
  }

  const handle = buildCraftAssetHandle(BSKIRT_ID, g, {
    lodLevel: lod,
    id: BSKIRT_ID,
    entryId: BSKIRT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
