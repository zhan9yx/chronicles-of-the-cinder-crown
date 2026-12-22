/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_pauldron_hide_mantle.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT13, L3): Pauldron Hide Mantle.
 * Frontier hunter's layered rawhide jerkin armored with an asymmetric layered beast-pelt
 * left pauldron, diagonal fur shoulder sash, bone-toggled belt, and 16-field XPBD pelt drape.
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

const HIDE_ID = 'c6_rc_pauldron_hide_mantle';
const VS = 0.01;
const L3_GAP = 0.036;
const MATS = Object.freeze(['leather', 'fur', 'bone', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const PELT_CLOTH = Object.freeze([
  Object.freeze({
    id: 'pauldron_hide_pelt_tail',
    socketId: 'back.high',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L']),
    anchorOffset: Object.freeze([-0.08, 0.02, -0.14]),
    widthM: 0.36,
    heightM: 0.56,
    pinnedEdge: 'top',
    gridSize: Object.freeze([7, 9]),
    thicknessM: 0.015,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['chest', 'spine', 'pelvis']),
    stiffness: 0.70,
    damping: 0.26,
    windDrag: 0.34,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HIDE_ID,
  entryId: HIDE_ID,
  label: 'Pauldron Hide Mantle',
  labelZh: '护肩兽皮披挂战衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_GAP,
  clearanceM: L3_GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R',
  ]),
  requiredSockets: Object.freeze(['back.high']),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: PELT_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function hunterPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const rawhide = normalizeHexNumber(s.leather, 0x6f4b2f);
  const pelt = normalizeHexNumber(s.primary, 0x8f7458);
  const bone = normalizeHexNumber(s.accent, 0xe4dac4);
  const iron = normalizeHexNumber(s.metal, 0x737b82);
  return {
    primary: hexNumberToString(pelt),
    secondary: hexNumberToString(rawhide),
    accent: hexNumberToString(bone),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(rawhide),
    raw: { rawhide, rawhideDk: scaleLinearHex(rawhide, 0.58), pelt, peltDk: scaleLinearHex(pelt, 0.62), bone, iron },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = hunterPalette(o);

  const g = new VoxelCraftGrid(80, 62, 48, { voxelSizeMeters: VS, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', pal.raw.rawhide, VS, { blendBase: 0.44 });
  const cHideDk = makeScaledPaint('timber', pal.raw.rawhideDk, VS, { blendBase: 0.48 });
  const cPelt = makeScaledPaint('fur', pal.raw.pelt, VS, { blendBase: 0.40 });
  const cPeltDk = makeScaledPaint('fur', pal.raw.peltDk, VS, { blendBase: 0.46 });
  const cBone = makeScaledPaint('ashlar', pal.raw.bone, VS, { blendBase: 0.28 });
  const cIron = makeScaledPaint('metal', pal.raw.iron, VS, { blendBase: 0.26 });

  const cx = 40;
  const cz = 24;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 78 && iy >= 2 && iy < 60 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, m);
  };

  // Sleeveless frontier rawhide jerkin torso (y=7..54, rx>=18.5, rz>=14.5 -> 0 penetration at 1.14)
  for (let y = 7; y <= 54; y += 1) {
    let rx = 18.8;
    let rz = 14.6;
    if (y <= 18) {
      const f = (18 - y) / 11;
      rx = 18.8 + f * 2.2;
      rz = 14.6 + f * 1.6;
    } else if (y <= 47) {
      const f = (y - 18) / 29;
      rx = 18.6 + f * 2.6;
      rz = 14.4 + f * 1.6;
    } else {
      const f = (y - 47) / 7;
      rx = 21.2 * (1 - f * 0.44);
      rz = 16.0 * (1 - f * 0.34);
    }

    const wall = 2.6;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Asymmetric diagonal beast-pelt sash draped from left shoulder (-X) to right hip (+X)
        const onSash = Math.abs((y - 31) + dx * 0.88) <= 4.2;
        const isBelt = y >= 17 && y <= 21;
        const isLacing = dz > 6 && Math.abs(dx) <= 1.5 && y >= 22 && y <= 46 && (y % 3 === 0);

        if (isBelt) {
          const buckle = dz > 6 && Math.abs(dx) <= 2.2;
          put(x, y, z, buckle ? cIron(x, y, z) : cHideDk(x, y, z), buckle ? 4 : 1);
        } else if (onSash) {
          const bonePin = dz > 5 && Math.abs(dx + 8) <= 1.6 && Math.abs(y - 38) <= 1.8;
          put(x, y, z, bonePin ? cBone(x, y, z) : ((x + y) % 3 === 0 ? cPeltDk(x, y, z) : cPelt(x, y, z)), bonePin ? 3 : 2);
        } else if (isLacing) {
          put(x, y, z, cBone(x, y, z), 3);
        } else {
          put(x, y, z, dz < 0 ? cHideDk(x, y, z) : cHide(x, y, z), 1);
        }
      }
    }
  }

  // Genuine open oval side armholes carved cleanly through rawhide torso flank walls (y=35..48)
  for (const sgn of [-1, 1]) {
    const holeCY = 41.5;
    const holeRY = 6.2;
    const holeRZ = 6.4;
    for (let y = 34; y <= 49; y += 1) {
      for (let z = cz - 8; z <= cz + 8; z += 1) {
        const dy = (y - holeCY) / holeRY;
        const dz = (z - cz) / holeRZ;
        const d2 = dy * dy + dz * dz;
        for (let xOff = 13; xOff <= 26; xOff += 1) {
          const gx = cx + sgn * xOff;
          if (!g.inBounds(gx, y, z)) continue;
          if (d2 <= 1.0) {
            g.clear(gx, y, z);
          } else if (d2 <= 1.30 && xOff >= 16 && xOff <= 23 && g.get(gx, y, z) !== 0) {
            g.set(gx, y, z, cHideDk(gx, y, z), 1);
          }
        }
      }
    }
  }

  // Balanced, coherent layered hide + beast-pelt shoulder pauldrons arched above both open armholes
  for (const sgn of [-1, 1]) {
    const isHeroSide = sgn === -1;
    const reach = isHeroSide ? 11 : 10;
    for (let i = 0; i <= reach; i += 1) {
      const f = i / reach;
      const ox = cx + sgn * (15.0 + f * 8.8);
      const archY = 53.5 - Math.sin(f * Math.PI * 0.55) * 4.5 - f * 2.2;
      const zSpan = (isHeroSide ? 9.5 : 8.8) - f * 1.6;
      for (let dz = -Math.ceil(zSpan); dz <= Math.ceil(zSpan); dz += 1) {
        const zCurve = Math.round((dz / Math.max(1, zSpan)) ** 2 * 2.0);
        const py = Math.round(archY - zCurve);
        if (py < 45) continue;
        const isFurEdge = isHeroSide ? (i <= 5 || i >= reach - 1) : (i <= 3 || i === reach);
        const isStud = i === Math.floor(reach * 0.65) && Math.abs(dz) % 4 === 0;
        for (let dy = 0; dy <= 1; dy += 1) {
          const gy = py + dy;
          const col = isStud
            ? cIron(ox, gy, cz + dz)
            : isFurEdge
              ? ((Math.round(ox) + gy + dz) % 3 === 0 ? cPeltDk(ox, gy, cz + dz) : cPelt(ox, gy, cz + dz))
              : cHide(ox, gy, cz + dz);
          put(ox, gy, cz + dz, col, isStud ? 4 : (isFurEdge ? 2 : 1));
        }
      }
    }
    // Anchor upper shoulder strap directly into collar ridge above armhole
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let xOff = 13; xOff <= 17; xOff += 1) {
        put(cx + sgn * xOff, 50, cz + dz, cHideDk(cx + sgn * xOff, 50, cz + dz), 1);
        put(cx + sgn * xOff, 51, cz + dz, cPelt(cx + sgn * xOff, 51, cz + dz), 2);
      }
    }
  }

  const handle = buildCraftAssetHandle(HIDE_ID, g, {
    lodLevel: lod,
    id: HIDE_ID,
    entryId: HIDE_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: L3_GAP,
    clearanceM: L3_GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: PELT_CLOTH,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: g,
    clothParts: PELT_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
