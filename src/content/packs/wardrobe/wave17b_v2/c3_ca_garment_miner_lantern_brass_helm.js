/**
 * @file src/content/packs/wardrobe/wave17b_v2/c3_ca_garment_miner_lantern_brass_helm.js
 * Wave-17B V2 Handcrafted Headwear (G-OPT1, L2): Dwarven Brass Rockfall-Guard Miner Lantern Helm.
 * Heavy ribbed brass dome helm with rear rockfall neck-guard skirt, riveted brim, and front caged amber lantern lamp.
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

const HELM_ID = 'c3_ca_garment_miner_lantern_brass_helm';
const UNIT_M = 0.01;
const GAP = 0.025;
const HELM_MATS = Object.freeze(['brass', 'iron', 'glass', 'leather']);
const PROT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HELM_ID,
  entryId: HELM_ID,
  label: 'Dwarven Brass Rockfall-Guard Miner Lantern Helm',
  labelZh: '矮人黄铜防坠岩矿灯盔',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PROT,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function forgeHelmColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const brass = normalizeHexNumber(s.metal, 0xc9963e);
  const iron = normalizeHexNumber(s.secondary, 0x3b4048);
  const lamp = normalizeHexNumber(s.accent, 0xffc84a);
  const strap = normalizeHexNumber(s.leather, 0x4b3322);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(lamp),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(strap),
    k: { brass, brDk: scaleLinearHex(brass, 0.68), iron, lamp, strap },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = forgeHelmColors(o);

  const g = new VoxelCraftGrid(44, 30, 48, { voxelSizeMeters: UNIT_M, materialKeys: HELM_MATS });
  const cBr = makeScaledPaint('metal', pal.k.brass, UNIT_M, { blendBase: 0.24 });
  const cBrD = makeScaledPaint('metal', pal.k.brDk, UNIT_M, { blendBase: 0.30 });
  const cFe = makeScaledPaint('metal', pal.k.iron, UNIT_M, { blendBase: 0.28 });
  const cLamp = makeScaledPaint('glaze', pal.k.lamp, UNIT_M, { blendBase: 0.14 });
  const cStrap = makeScaledPaint('timber', pal.k.strap, UNIT_M, { blendBase: 0.42 });

  const cx = 22;
  const cz = 22;
  const setV = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 42 && iy >= 2 && iy < 28 && iz >= 2 && iz < 46) g.set(ix, iy, iz, col, mat);
  };

  // Hollow ribbed brass miner dome (y=8..23)
  for (let y = 8; y <= 23; y += 1) {
    const f = (y - 8) / 15;
    const rx = 13.0 * Math.sqrt(Math.max(0.06, 1 - f * f * 0.90));
    const rz = 13.6 * Math.sqrt(Math.max(0.06, 1 - f * f * 0.90));
    const cap = y >= 21;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (!cap && (dx / Math.max(1.2, rx - 2.3)) ** 2 + (dz / Math.max(1.2, rz - 2.3)) ** 2 < 1.0) continue;
        const isRib = Math.abs(dx) <= 1.3 || Math.abs(dz) <= 1.2;
        setV(x, y, z, isRib ? cFe(x, y, z) : (y <= 10 ? cBrD(x, y, z) : cBr(x, y, z)), isRib ? 2 : 1);
      }
    }
  }

  // Heavy flared riveted brim + extended rear rockfall neck-guard (y=5..9)
  for (let z = 4; z <= 38; z += 1) {
    for (let x = 6; x <= 38; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const outerRx = dz < 0 ? 15.8 : 14.6;
      const outerRz = dz < 0 ? 17.5 : 15.2;
      if ((dx / outerRx) ** 2 + (dz / outerRz) ** 2 > 1.0) continue;
      if ((dx / 11.4) ** 2 + (dz / 11.8) ** 2 < 1.0) continue;
      const rivet = (Math.abs(dx) % 5 === 0) && (Math.abs(dz) % 5 === 0);
      setV(x, 8, z, rivet ? cFe(x, 8, z) : cBrD(x, 8, z), rivet ? 2 : 1);
      if (dz < -6) {
        setV(x, 7, z - 1, cStrap(x, 7, z), 4);
        setV(x, 6, z - 1, cStrap(x, 6, z), 4);
      }
    }
  }

  // Front caged brass-and-glass glowing amber miner lantern (z=34..43, y=12..19)
  for (let y = 12; y <= 19; y += 1) {
    for (let x = cx - 3; x <= cx + 3; x += 1) {
      for (let z = 34; z <= 42; z += 1) {
        const dx = x - cx;
        const dy = y - 15.5;
        if (Math.hypot(dx, dy) > 3.6) continue;
        const isCage = y === 12 || y === 19 || z === 34 || (z === 42 && (dx === 0 || Math.abs(dy) < 0.8));
        if (isCage) setV(x, y, z, cFe(x, y, z), 2);
        else if (z >= 37 && z <= 41 && Math.hypot(dx, dy) <= 2.4) setV(x, y, z, cLamp(x, y, z), 3);
        else setV(x, y, z, cBr(x, y, z), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(HELM_ID, g, {
    lodLevel: lod,
    id: HELM_ID,
    entryId: HELM_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: HELM_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export function buildVisual(options = {}) {
  return build(options);
}

export default ASSET_ENTRY;
