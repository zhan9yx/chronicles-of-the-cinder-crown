/**
 * @file src/content/packs/wardrobe/wave17b_v2/c3_ca_garment_miner_lantern_brass_helm.js
 * Wave-27C Hero Wearable v3 (Headwear, L2): Dwarven Brass Rockfall-Guard Miner Lantern Helm.
 * Heavy ribbed brass dome helm with rear rockfall neck-guard skirt, riveted iron brim bands,
 * and front caged amber lantern lamp. Zero three imports. Lazy build export. Zero U+00B7/emoji.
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
const HELM_MATS = Object.freeze(['brass', 'iron', 'glass', 'fabric']);
const PROT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HELM_ID,
  entryId: HELM_ID,
  label: 'Dwarven Brass Rockfall-Guard Miner Lantern Helm',
  labelZh: '矮人黄铜防坠岩矿灯盔',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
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
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PROT,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'liner']),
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
  const liner = normalizeHexNumber(s.liner, 0x4b3322);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(iron),
    accent: hexNumberToString(lamp),
    metal: hexNumberToString(brass),
    liner: hexNumberToString(liner),
    k: {
      brass,
      brDk: scaleLinearHex(brass, 0.68),
      brHi: scaleLinearHex(brass, 1.2),
      iron,
      lamp,
      lampCore: scaleLinearHex(lamp, 1.18),
      liner,
    },
  };
}

function sculptMinerHelm(pal) {
  const bucket = new Map();
  const cBr = makeScaledPaint('metal', pal.k.brass, UNIT_M, { blendBase: 0.24 });
  const cBrD = makeScaledPaint('metal', pal.k.brDk, UNIT_M, { blendBase: 0.30 });
  const cBrH = makeScaledPaint('metal', pal.k.brHi, UNIT_M, { blendBase: 0.22 });
  const cFe = makeScaledPaint('metal', pal.k.iron, UNIT_M, { blendBase: 0.28 });
  const cLamp = makeScaledPaint('glaze', pal.k.lamp, UNIT_M, { blendBase: 0.14 });
  const cCore = makeScaledPaint('glaze', pal.k.lampCore, UNIT_M, { blendBase: 0.12 });
  const cLiner = makeScaledPaint('silk', pal.k.liner, UNIT_M, { blendBase: 0.42 });

  const cx = -0.5;
  const cz = -1.0;

  const setVox = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    bucket.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Hollow ribbed brass miner dome clearing HeroBody head (y=173..191)
  for (let y = 173; y <= 191; y += 1) {
    const f = (y - 173) / 18;
    const domeShape = Math.sqrt(Math.max(0.08, 1 - f * f * 0.88));
    const rx = 13.6 * domeShape;
    const rz = 15.6 * domeShape;
    const solidCrown = y >= 184;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (!solidCrown) {
          const inRx = Math.max(1.5, rx - 1.7);
          const inRz = Math.max(1.5, rz - 1.7);
          if ((dx / inRx) ** 2 + (dz / inRz) ** 2 < 1.0) continue;
        }
        const isSpine = Math.abs(dx) <= 1.1 || Math.abs(dz) <= 1.0;
        const mat = isSpine ? 'iron' : 'brass';
        const col = isSpine
          ? cFe(x, y, z)
          : (y >= 187 ? cBrH(x, y, z) : (y <= 175 ? cBrD(x, y, z) : cBr(x, y, z)));
        setVox(x, y, z, col, mat);
      }
    }
  }

  // Heavy flared riveted brim + extended rear rockfall neck-guard skirt
  for (let z = -20; z <= 16; z += 1) {
    for (let x = -16; x <= 15; x += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const outerRx = dz < 0 ? 15.2 : 14.4;
      const outerRz = dz < 0 ? 18.4 : 15.8;
      if ((dx / outerRx) ** 2 + (dz / outerRz) ** 2 > 1.0) continue;
      if ((dx / 11.8) ** 2 + (dz / 13.8) ** 2 < 1.0) continue;
      const rivet = Math.abs(Math.round(dx)) % 5 === 0 && Math.abs(Math.round(dz)) % 5 === 0;
      setVox(x, 173, z, rivet ? cFe(x, 173, z) : cBrD(x, 173, z), rivet ? 'iron' : 'brass');
      // Outer turned lip
      if ((dx / (outerRx - 1.2)) ** 2 + (dz / (outerRz - 1.2)) ** 2 >= 1.0) {
        setVox(x, 174, z, cBr(x, 174, z), 'brass');
      }
      // Rear rockfall neck guard dropping behind the head
      if (dz < -11.5) {
        const drop = Math.min(7, Math.floor((-dz - 11.5) * 1.15) + 1);
        for (let k = 1; k <= drop; k += 1) {
          const nz = z - (k > 3 ? 1 : 0);
          setVox(x, 173 - k, nz, k % 2 === 0 ? cFe(x, 173 - k, nz) : cLiner(x, 173 - k, nz), k % 2 === 0 ? 'iron' : 'fabric');
        }
      }
    }
  }

  // Front caged brass-and-glass glowing amber miner lantern (z=12..19, y=175..182)
  const cGlow = makeScaledPaint('glaze', 0xfff0a0, UNIT_M, { blendBase: 0.08 });
  for (let y = 175; y <= 182; y += 1) {
    for (let x = -4; x <= 3; x += 1) {
      for (let z = 12; z <= 19; z += 1) {
        const dx = x - cx;
        const dy = y - 178.5;
        const rad = Math.hypot(dx, dy);
        if (rad > 3.7) continue;
        if (z <= 11 && Math.abs(x) <= 8 && y <= 178) continue;
        const isRim = rad >= 2.65;
        const isRear = z === 12 || z === 13;
        if (isRim || isRear) {
          setVox(x, y, z, (z === 19 || isRear) ? cFe(x, y, z) : cBr(x, y, z), (z === 19 || isRear) ? 'iron' : 'brass');
        } else if (z >= 14 && z <= 18) {
          setVox(x, y, z, rad <= 1.65 ? cGlow(x, y, z) : cLamp(x, y, z), 'glass');
        } else if (z === 19 && Math.abs(dx) < 0.65 && rad < 2.65) {
          setVox(x, y, z, cFe(x, y, z), 'iron');
        } else if (z === 19) {
          setVox(x, y, z, rad <= 1.65 ? cGlow(x, y, z) : cLamp(x, y, z), 'glass');
        }
      }
    }
  }

  // Connecting brass bracket from dome to lantern housing
  for (let y = 176; y <= 181; y += 1) {
    for (let x = -2; x <= 1; x += 1) {
      setVox(x, y, 12, cBrD(x, y, 12), 'brass');
      setVox(x, y, 13, cBr(x, y, 13), 'brass');
    }
  }

  return [...bucket.values()];
}

function packHelmGrid(voxels, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const margin = 2;
  const resolveMat = (name) => {
    const idx = HELM_MATS.indexOf(name);
    return idx >= 0 ? idx + 1 : 1;
  };
  const step = lodLevel >= 1 ? 2 : 1;
  const gx = Math.max(4, Math.ceil((hiX - loX + 1) / step) + margin * 2);
  const gy = Math.max(4, Math.ceil((hiY - loY + 1) / step) + margin * 2);
  const gz = Math.max(4, Math.ceil((hiZ - loZ + 1) / step) + margin * 2);
  const grid = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: UNIT_M * step, materialKeys: HELM_MATS });
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - loX) / step) + margin,
      Math.floor((v.y - loY) / step) + margin,
      Math.floor((v.z - loZ) / step) + margin,
      v.color,
      resolveMat(v.material),
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const pal = forgeHelmColors(o);
  const voxels = sculptMinerHelm(pal);
  const wearable = {
    id: HELM_ID,
    name: HELM_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const g = packHelmGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(HELM_ID, g, {
    lodLevel,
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
    wearable,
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
