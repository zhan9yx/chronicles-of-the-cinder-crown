/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_gnm_goggle_leather_aviator.js
 * Wave-27C Hero Wearable v3 Headwear Hat (G-OPT1, L2): Fleece-Lined Goggle Aviator Cap.
 * Warm chestnut stitched aviator cap (fabric) with cream shearling brow trim (fur),
 * hanging earflaps, brass snap rivets, and emerald glass flight goggles perched on front.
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

const CAP_ID = 'c11_wda_gnm_goggle_leather_aviator';
const METRIC = 0.01;
const MAT_KEYS = Object.freeze(['fabric', 'fur', 'brass', 'glass']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CAP_ID,
  entryId: CAP_ID,
  label: 'Fleece-Lined Goggle Leather Aviator Cap',
  labelZh: '风镜软皮飞帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: METRIC,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveAviatorColors(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const hide = normalizeHexNumber(d.primary, 0x74472a);
  const hideDk = scaleLinearHex(hide, 0.64);
  const fleece = normalizeHexNumber(d.secondary, 0xebe2d3);
  const lens = normalizeHexNumber(d.accent, 0x3eb87e);
  const brass = normalizeHexNumber(d.metal, 0xcba144);
  const strap = normalizeHexNumber(d.fabric, 0x3f2718);
  return {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(fleece),
    accent: hexNumberToString(lens),
    metal: hexNumberToString(brass),
    fabric: hexNumberToString(strap),
    tones: { hide, hideDk, fleece, lens, brass, strap },
  };
}

function insideHeadCage(x, y, z) {
  if (y < 156 || y > 183) return false;
  if (x < -10 || x > 9 || z < -13 || z > 11) return false;
  if (y <= 162) return x >= -7 && x <= 6 && z >= -10 && z <= 9;
  if (y <= 167) return x >= -10 && x <= 9 && z >= -12 && z <= 10;
  if (y <= 173) return x >= -10 && x <= 8 && z >= -13 && z <= 10;
  if (y <= 178) return x >= -10 && x <= 9 && z >= -12 && z <= 11;
  if (y <= 180) return x >= -8 && x <= 7 && z >= -10 && z <= 10;
  return x >= -5 && x <= 3 && z >= -9 && z <= 8;
}

function assembleAviatorVoxels(tones) {
  const cHide = makeScaledPaint('silk', tones.hide, METRIC, { blendBase: 0.36 });
  const cHideD = makeScaledPaint('silk', tones.hideDk, METRIC, { blendBase: 0.42 });
  const cFur = makeScaledPaint('silk', tones.fleece, METRIC, { blendBase: 0.22 });
  const cGlass = makeScaledPaint('glaze', tones.lens, METRIC, { blendBase: 0.14 });
  const cBrass = makeScaledPaint('metal', tones.brass, METRIC, { blendBase: 0.18 });
  const cStrap = makeScaledPaint('silk', tones.strap, METRIC, { blendBase: 0.40 });

  const cells = new Map();
  const mark = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (insideHeadCage(ix, iy, iz)) return;
    cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Rounded dome aviator cap shell (y=172..187), open underneath for head
  for (let y = 172; y <= 187; y += 1) {
    const u = (y - 172) / 15;
    const shape = Math.sqrt(Math.max(0.0, 1 - u * u * 0.94));
    const rx = 11.4 * shape;
    const rz = 13.6 * shape;
    const isTrim = y <= 174;
    const nSeg = Math.max(12, Math.ceil((2 * Math.PI * Math.max(rx, rz)) / 0.42));
    for (let i = 0; i < nSeg; i += 1) {
      const a = (i / nSeg) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const seam = Math.abs(ca) < 0.12 || Math.abs(sa) < 0.12;
      for (let t = 0; t <= 1.2; t += 0.6) {
        const px = cx + ca * (rx + t);
        const pz = cz + sa * (rz + t);
        if (isTrim && sa > 0.15) {
          mark(px, y, pz, cFur(px, y, pz), 'fur');
        } else if (seam && u > 0.18) {
          mark(px, y, pz, cHideD(px, y, pz), 'fabric');
        } else {
          mark(px, y, pz, sa < -0.25 ? cHideD(px, y, pz) : cHide(px, y, pz), 'fabric');
        }
      }
    }
  }

  // Seal top crown cap smoothly at y=187..188
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dz = -4; dz <= 4; dz += 1) {
      if ((dx / 3.2) ** 2 + (dz / 4.0) ** 2 <= 1.0) {
        mark(cx + dx, 187, cz + dz, cHide(cx + dx, 187, cz + dz), 'fabric');
      }
    }
  }
  mark(cx, 188, cz, cBrass(cx, 188, cz), 'brass');

  // Hanging shearling-lined earflaps on left & right sides (y=160..173)
  for (const side of [-1, 1]) {
    for (let y = 160; y <= 173; y += 1) {
      const f = (173 - y) / 13;
      const halfZ = Math.round(4.0 - f * 1.6);
      const baseX = Math.round(cx + side * (11.5 - f * 0.2));
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const edge = Math.abs(dz) === halfZ || y === 160;
        const pz = cz + dz;
        mark(baseX, y, pz, edge ? cFur(baseX, y, pz) : cHide(baseX, y, pz), edge ? 'fur' : 'fabric');
        mark(baseX + side, y, pz, edge ? cFur(baseX + side, y, pz) : cHideD(baseX + side, y, pz), edge ? 'fur' : 'fabric');
      }
      if (y === 162 || y === 163) {
        mark(baseX + side * 2, y, cz, cBrass(baseX + side * 2, y, cz), 'brass');
      }
    }
  }

  // Goggle strap encircling cap at y=177..178
  for (let i = 0; i < 120; i += 1) {
    const a = (i / 120) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const u = (177 - 172) / 15;
    const shape = Math.sqrt(Math.max(0.1, 1 - u * u * 0.94));
    const px = cx + ca * (11.4 * shape + 1.5);
    const pz = cz + sa * (13.6 * shape + 1.5);
    mark(px, 177, pz, cStrap(px, 177, pz), 'fabric');
    mark(px, 178, pz, cStrap(px, 178, pz), 'fabric');
  }

  // Twin brass-rimmed emerald glass flight goggles perched on forehead
  for (const side of [-1, 1]) {
    const gx = cx + side * 4.4;
    const gy = 178.0;
    const gz = 12.6;
    for (let dy = -3.0; dy <= 3.0; dy += 0.6) {
      for (let dx = -3.0; dx <= 3.0; dx += 0.6) {
        const d = Math.hypot(dx, dy);
        if (d > 3.2) continue;
        const isRim = d >= 2.1;
        mark(
          gx + dx,
          gy + dy,
          gz + (isRim ? 0.8 : 0.4),
          isRim ? cBrass(gx + dx, gy + dy, gz) : cGlass(gx + dx, gy + dy, gz),
          isRim ? 'brass' : 'glass'
        );
        if (isRim) {
          mark(gx + dx, gy + dy, gz, cBrass(gx + dx, gy + dy, gz), 'brass');
        }
      }
    }
  }
  // Center brass goggle bridge joining left & right lenses
  for (let bx = -2; bx <= 2; bx += 1) {
    mark(cx + bx, 178, 13, cBrass(cx + bx, 178, 13), 'brass');
    mark(cx + bx, 177, 13, cStrap(cx + bx, 177, 13), 'fabric');
  }

  return [...cells.values()];
}

function rasterizeGrid(voxels, halfRes) {
  const matId = new Map();
  MAT_KEYS.forEach((m, i) => matId.set(m, i + 1));
  const step = halfRes ? 0.5 : 1;
  const vs = halfRes ? 0.02 : METRIC;
  let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
  let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
  for (const v of voxels) {
    const ix = Math.floor(v.x * step);
    const iy = Math.floor(v.y * step);
    const iz = Math.floor(v.z * step);
    mnX = Math.min(mnX, ix); mnY = Math.min(mnY, iy); mnZ = Math.min(mnZ, iz);
    mxX = Math.max(mxX, ix); mxY = Math.max(mxY, iy); mxZ = Math.max(mxZ, iz);
  }
  const grid = new VoxelCraftGrid(
    Math.max(2, mxX - mnX + 3),
    Math.max(2, mxY - mnY + 3),
    Math.max(2, mxZ - mnZ + 3),
    { voxelSizeMeters: vs, materialKeys: MAT_KEYS }
  );
  for (const v of voxels) {
    grid.set(
      Math.floor(v.x * step) - mnX + 1,
      Math.floor(v.y * step) - mnY + 1,
      Math.floor(v.z * step) - mnZ + 1,
      v.color,
      matId.get(v.material) || 1
    );
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = resolveAviatorColors(opts);
  const voxels = assembleAviatorVoxels(pal.tones);

  const wearable = {
    id: CAP_ID,
    name: CAP_ID,
    voxelSizeMeters: METRIC,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const grid = rasterizeGrid(voxels, (opts.lodLevel ?? opts.lod ?? 0) >= 1);
  const handle = buildCraftAssetHandle(CAP_ID, grid, {
    lodLevel: 0,
    id: CAP_ID,
    entryId: CAP_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlot: 'hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: METRIC },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: METRIC },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: METRIC },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
