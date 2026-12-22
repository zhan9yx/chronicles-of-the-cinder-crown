/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_ridgeborn_snowpeak_furmantle.js
 * Wave-15A V2 Handcrafted Cloak Backpiece (G-OPT13, L4): Ridgeborn Snowpeak Furmantle.
 * Thick alpine white-bear pelt shoulder mantle with glacial-blue woven wool lining,
 * sculpted shaggy shoulder bolsters, braided leather harness, and bone-fang clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SNOW_ID = 'c11_wdb_ridgeborn_snowpeak_furmantle';
const U = 0.01;
const OFF = 0.064;
const SNOW_MATS = Object.freeze(['fur', 'fabric', 'leather', 'metal']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SNOW_CLOTH = Object.freeze([Object.freeze({
  id: 'snowpeak_pelt_back_drape',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  anchorOffset: Object.freeze([0, 0.02, -0.10]),
  widthM: 0.48,
  heightM: 0.44,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 8]),
  thicknessM: 0.022,
  minClearanceM: 0.058,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso']),
  stiffness: 0.80,
  damping: 0.30,
  windDrag: 0.28,
  materialId: 'fur',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SNOW_ID,
  entryId: SNOW_ID,
  label: 'Ridgeborn Snowpeak Furmantle',
  labelZh: '岭裔雪峰毛皮披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_ring', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: SNOW_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function alpineColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const snow = normalizeHexNumber(s.primary, 0xe8ecf0);
  const slate = normalizeHexNumber(s.secondary, 0x4c6882);
  const hide = normalizeHexNumber(s.leather, 0x543c2c);
  const silver = normalizeHexNumber(s.metal, 0xbecad4);
  return {
    primary: hexNumberToString(snow),
    secondary: hexNumberToString(slate),
    accent: hexNumberToString(silver),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(hide),
    p: { snow, snowSh: scaleLinearHex(snow, 0.78), slate, hide, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = alpineColors(o);
  const vg = new VoxelCraftGrid(60, 50, 44, { voxelSizeMeters: U, materialKeys: SNOW_MATS });

  const cSnow = makeScaledPaint('fur', pal.p.snow, U, { blendBase: 0.34 });
  const cSnowSh = makeScaledPaint('fur', pal.p.snowSh, U, { blendBase: 0.38 });
  const cSlate = makeScaledPaint('silk', pal.p.slate, U, { blendBase: 0.42 });
  const cHide = makeScaledPaint('timber', pal.p.hide, U, { blendBase: 0.44 });
  const cSilv = makeScaledPaint('metal', pal.p.silver, U, { blendBase: 0.22 });

  const cx = 30;
  const cz = 22;

  // Half-length rugged alpine fur mantle (y=10..44) with thick plush shoulder bolsters
  for (let y = 10; y <= 44; y += 1) {
    const f = (44 - y) / 34;
    const isBolster = y >= 33;
    const rx = isBolster ? 24.5 - Math.abs(y - 38) * 0.9 : 21.0 + f * 4.5;
    const rz = isBolster ? 16.5 - Math.abs(y - 38) * 0.4 : 13.8 + f * 4.2;
    const wall = isBolster ? 4.2 : 3.2;

    for (let z = 3; z <= 41; z += 1) {
      for (let x = 3; x <= 57; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 5 && y < 35) continue;
        // Shaggy fur hem tufts along lower edge
        const tuftCut = Math.abs(Math.sin(dx * 0.5)) * 3.0;
        if (y < 10 + tuftCut) continue;

        const out = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inn = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (out > 1.0 || inn < 1.0) continue;

        const isStrap = dz > 9 && y >= 35 && y <= 39 && Math.abs(dx) <= 10;
        const isChain = isStrap && y === 37 && Math.abs(dx) <= 5;
        const isLining = (dx / (rx - wall + 1.2)) ** 2 + (dz / (rz - wall + 1.2)) ** 2 < 1.0 && !isBolster;
        const isShadowTuft = (x * 3 + y * 5 + z) % 7 === 0;

        if (isChain) {
          vg.set(x, y, z, cSilv(x, y, z), 4);
        } else if (isStrap) {
          vg.set(x, y, z, cHide(x, y, z), 3);
        } else if (isLining) {
          vg.set(x, y, z, cSlate(x, y, z), 2);
        } else {
          vg.set(x, y, z, isShadowTuft ? cSnowSh(x, y, z) : cSnow(x, y, z), 1);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(SNOW_ID, vg, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: SNOW_ID,
    entryId: SNOW_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fur',
    clothParts: SNOW_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: SNOW_CLOTH,
    materialKeys: SNOW_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
