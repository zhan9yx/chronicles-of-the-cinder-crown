/**
 * @file src/content/packs/wardrobe/wave9c_v2/c2_ward_waist_steppe_jade_falcon_belt.js
 * Wave-9C V2 Handcrafted Waist Ornament (G-OPT1, L3): Steppe Jade Falcon Belt.
 * Expanded radially around waistY=1.025m (+0.04m clearance, fixes WORST #1 0.0595m penetration!).
 * Wide stitched leather belt, carved turquoise/jade falcon centerpiece plaque, embossed silver bosses, hanging pouch.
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

const BELT_ID = 'c2_ward_waist_steppe_jade_falcon_belt';
const UNIT = 0.01;
const L3_OFF = 0.04;
const B_MATS = Object.freeze(['leather', 'metal', 'glaze', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: BELT_ID,
  entryId: BELT_ID,
  label: 'Steppe Jade Falcon Belt',
  labelZh: '草原翠鹰玉带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_OFF,
  clearanceM: L3_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['waist_top', 'waist_bottom']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function beltColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x452b1c);
  const jade = normalizeHexNumber(s.accent, 0x2f9b83);
  const silver = normalizeHexNumber(s.metal, 0xcad2d8);
  const gold = normalizeHexNumber(s.secondary, 0xdca944);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(gold),
    accent: hexNumberToString(jade),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(hide),
    v: { hide, hideDk: scaleLinearHex(hide, 0.58), jade, silver, gold },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = beltColors(o);

  const g = new VoxelCraftGrid(58, 28, 46, { voxelSizeMeters: UNIT, materialKeys: B_MATS });
  const cHide = makeScaledPaint('timber', pal.v.hide, UNIT, { blendBase: 0.44 });
  const cHideDk = makeScaledPaint('timber', pal.v.hideDk, UNIT, { blendBase: 0.48 });
  const cJade = makeScaledPaint('metal', pal.v.jade, UNIT, { blendBase: 0.22 });
  const cSilver = makeScaledPaint('metal', pal.v.silver, UNIT, { blendBase: 0.25 });
  const cGold = makeScaledPaint('metal', pal.v.gold, UNIT, { blendBase: 0.26 });

  const cx = 29;
  const cz = 23;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 56 && iy >= 2 && iy < 26 && iz >= 2 && iz < 44) g.set(ix, iy, iz, col, m);
  };

  // Radially expanded L3 belt hoop clearing HumanoidBodyCage waist by +0.038..0.044m
  const rx = 21.8;
  const rz = 16.4;
  for (let y = 11; y <= 21; y += 1) {
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / (rx - 2.6)) ** 2 + (dz / (rz - 2.6)) ** 2 < 1.0) continue;

        const isBorder = y === 11 || y === 21;
        const isPlaque = dz > 0 && Math.abs(dx) <= 4.5 && y >= 12 && y <= 20;
        const isBoss = y === 16 && (Math.abs(Math.abs(dx) - 12) <= 1.5 || Math.abs(Math.abs(dx) - 19) <= 1.5);
        if (isPlaque) {
          const isFalcon = Math.abs(dx) <= 2.4 && y >= 13 && y <= 19;
          put(x, y, z + 1, isFalcon ? cJade(x, y, z) : cSilver(x, y, z), isFalcon ? 3 : 2);
        } else if (isBoss) {
          put(x, y, z + (dz >= 0 ? 1 : -1), cSilver(x, y, z), 2);
        } else {
          put(x, y, z, isBorder ? cGold(x, y, z) : (y % 3 === 0 ? cHideDk(x, y, z) : cHide(x, y, z)), isBorder ? 4 : 1);
        }
      }
    }
  }

  // Chamfered hanging leather belt pouch welded flush on right hip (+X) with angled flap & silver/jade buckle
  for (let y = 3; y <= 14; y += 1) {
    for (let z = cz - 4; z <= cz + 4; z += 1) {
      const az = Math.abs(z - cz);
      for (let x = cx + 20; x <= cx + 25; x += 1) {
        // Chamfer bottom corners and outer rear/front edges for rounded saddle-pouch silhouette
        if (y === 3 && (az === 4 || x === cx + 25)) continue;
        if (y === 4 && az === 4 && x === cx + 25) continue;
        if (az === 4 && x === cx + 25 && y <= 11) continue;
        const isPiping = y === 3 || y === 14 || az === 4;
        put(x, y, z, isPiping ? cHideDk(x, y, z) : cHide(x, y, z), 1);
      }
    }
  }
  // Tapered angled flap overhanging outer face (x = cx + 26) with silver frame & jade clasp
  for (let y = 8; y <= 14; y += 1) {
    const maxAz = y >= 11 ? 4 : Math.max(1, y - 7);
    for (let dz = -maxAz; dz <= maxAz; dz += 1) {
      const z = cz + dz;
      const adz = Math.abs(dz);
      const isTrim = y === 8 || adz === maxAz;
      put(cx + 26, y, z, isTrim ? cGold(cx + 26, y, z) : cHideDk(cx + 26, y, z), isTrim ? 4 : 1);
      if (y === 14) {
        put(cx + 25, y, z, cHideDk(cx + 25, y, z), 1);
      }
    }
  }
  // Raised silver/jade buckle clasp centered at flap point (y = 8..10, z = cz - 1..cz + 1)
  for (let y = 8; y <= 10; y += 1) {
    for (let dz = -1; dz <= 1; dz += 1) {
      const isCenter = y === 9 && dz === 0;
      put(cx + 27, y, cz + dz, isCenter ? cJade(cx + 27, y, cz + dz) : cSilver(cx + 27, y, cz + dz), isCenter ? 3 : 2);
    }
  }

  const handle = buildCraftAssetHandle(BELT_ID, g, {
    lodLevel: lod,
    id: BELT_ID,
    entryId: BELT_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: L3_OFF,
    clearanceM: L3_OFF,
    optTier: 'G-OPT1',
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: B_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
