/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_hem_heavy_armor_underskirt.js
 * Wave-15C V2 Handcrafted Lower Outfit (G-OPT12, L2): Heavy Armor Quilted Underskirt.
 * Padded gambeson-quilted combat underskirt with iron-riveted leather waist belt, steel hem
 * studs, and deep lateral split-skirt slits (>=50% height) for unrestricted armored stride.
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

const SKIRT_ID = 'c7_cloth_hem_heavy_armor_underskirt';
const VOX_M = 0.01;
const L2_GAP = 0.022;
const SKIRT_MATS = Object.freeze(['fabric', 'leather', 'iron', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SKIRT_ID,
  entryId: SKIRT_ID,
  label: 'Heavy Armor Quilted Underskirt',
  labelZh: '重甲衬裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: L2_GAP,
  clearanceM: L2_GAP,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_M,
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

function gambesonTones(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const slateCloth = normalizeHexNumber(s.primary, 0x454d58);
  const quiltDark = scaleLinearHex(slateCloth, 0.60);
  const leather = normalizeHexNumber(s.leather, 0x4d3422);
  const iron = normalizeHexNumber(s.metal, 0x9aa4ae);
  const brass = normalizeHexNumber(s.accent, 0xc89a42);
  return {
    primary: hexNumberToString(slateCloth),
    secondary: hexNumberToString(quiltDark),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(leather),
    raw: { slateCloth, quiltDark, leather, iron, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = gambesonTones(o);

  const vg = new VoxelCraftGrid(62, 42, 48, { voxelSizeMeters: VOX_M, materialKeys: SKIRT_MATS });
  const cCloth = makeScaledPaint('silk', pal.raw.slateCloth, VOX_M, { blendBase: 0.45 });
  const cQuilt = makeScaledPaint('silk', pal.raw.quiltDark, VOX_M, { blendBase: 0.50 });
  const cHide = makeScaledPaint('timber', pal.raw.leather, VOX_M, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', pal.raw.iron, VOX_M, { blendBase: 0.28 });
  const cBrass = makeScaledPaint('metal', pal.raw.brass, VOX_M, { blendBase: 0.25 });

  const cx = 31;
  const cz = 24;

  // Contiguous Cartesian shell loop (y=4..36): zero pinholes, clear vertical center ray at (cx, cz)
  for (let y = 4; y <= 36; y += 1) {
    const isWaistBelt = y >= 30;
    const f = Math.max(0, (30 - y) / 26);
    const rx = 19.6 + f * 5.2;
    const rz = 15.0 + f * 4.0;
    const wall = isWaistBelt ? 2.8 : 2.4;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Real G-OPT12 lateral split-skirt slits spanning y=4..21 (>54% of skirt height)
        if (y <= 21 && Math.abs(dz) <= 5.2) continue;

        const isSlitTrim = y <= 22 && Math.abs(dz) <= 6.8;
        const isHemGuard = y <= 7;
        const isQuiltStitch = ((Math.abs(dx) + y) % 5 === 0) || ((Math.abs(dx - y)) % 5 === 0);

        if (isWaistBelt) {
          const isBuckle = dz > 5 && Math.abs(dx) <= 2.5 && y >= 31 && y <= 35;
          const isRivet = y === 33 && Math.abs(dx) % 5 === 0;
          vg.set(x, y, z, isBuckle ? cBrass(x, y, z) : (isRivet ? cIron(x, y, z) : cHide(x, y, z)), isBuckle ? 4 : (isRivet ? 3 : 2));
        } else if (isHemGuard) {
          const stud = y === 6 && (Math.abs(dx) % 4 === 0);
          vg.set(x, y, z, stud ? cIron(x, y, z) : cHide(x, y, z), stud ? 3 : 2);
        } else if (isSlitTrim) {
          vg.set(x, y, z, cHide(x, y, z), 2);
        } else {
          vg.set(x, y, z, isQuiltStitch ? cQuilt(x, y, z) : cCloth(x, y, z), 1);
        }
      }
    }
  }

  // Flared laminated steel fauld hip-guard lames (y=23..33) + center-front iron tasset apron
  for (let y = 23; y <= 33; y += 1) {
    const lameStep = (33 - y) % 4 === 0 ? 1.4 : 0;
    const rxF = 22.8 + (33 - y) * 0.35 + lameStep;
    const rzF = 17.6 + (33 - y) * 0.25 + lameStep;
    for (let z = Math.floor(cz - rzF - 1); z <= Math.ceil(cz + rzF + 1); z += 1) {
      for (let x = Math.floor(cx - rxF - 1); x <= Math.ceil(cx + rxF + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rxF) ** 2 + (dz / rzF) ** 2;
        const qi = (dx / (rxF - 3.6)) ** 2 + (dz / (rzF - 3.6)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;
        if (y <= 21 && Math.abs(dz) <= 5.2) continue;
        const isTrim = (33 - y) % 4 === 0;
        if (x >= 2 && x < vg.dimX - 2 && z >= 2 && z < vg.dimZ - 2) {
          vg.set(x, y, z, isTrim ? cBrass(x, y, z) : cIron(x, y, z), isTrim ? 4 : 3);
        }
      }
    }
  }
  for (let y = 7; y <= 31; y += 1) {
    const halfW = 7 - Math.floor((31 - y) * 0.14);
    const zFront = Math.round(cz + 16 + (31 - y) * 0.18);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        const isRim = Math.abs(dx) === halfW || y === 7;
        vg.set(cx + dx, y, zFront + dz, isRim ? cBrass(cx + dx, y, zFront + dz) : cIron(cx + dx, y, zFront + dz), isRim ? 4 : 3);
      }
    }
  }

  const handle = buildCraftAssetHandle(SKIRT_ID, vg, {
    lodLevel: lod,
    id: SKIRT_ID,
    entryId: SKIRT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: L2_GAP,
    clearanceM: L2_GAP,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: SKIRT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
