/**
 * @file src/content/packs/wardrobe/wave9c_v2/c11_wda_hum_newsboy_soft_cap.js
 * Wave-27C Hero Wearable v3 Headwear (L2): Human Newsboy Soft Cap.
 * Hollow 8-panel billowing rounded tweed crown with raised panel seams, covered top button,
 * silk-lined brow band, and gently curved duckbill visor.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const CAP_ID = 'c11_wda_hum_newsboy_soft_cap';
const SCALE_M = 0.01;
const MATS = Object.freeze(['fabric', 'silk', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CAP_ID,
  entryId: CAP_ID,
  label: 'Newsboy Soft Cap',
  labelZh: '报童软呢八角帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({
    supportedVariants: Object.freeze(['hair.under_hat']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function pickCapColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const tweed = normalizeHexNumber(s.primary, 0x525b61);
  const seam = normalizeHexNumber(s.secondary, 0x31383d);
  const band = normalizeHexNumber(s.accent, 0x453124);
  const brass = normalizeHexNumber(s.metal, 0xc79d4b);
  return {
    primary: hexNumberToString(tweed),
    secondary: hexNumberToString(seam),
    accent: hexNumberToString(band),
    metal: hexNumberToString(brass),
    tweed,
    tweedLt: scaleLinearHex(tweed, 1.18),
    tweedDk: scaleLinearHex(tweed, 0.84),
    seam,
    band,
    brass,
  };
}

function weaveTint(color, x, y, z) {
  const pattern = ((x + z) & 1) === 0 ? 1.03 : 0.96;
  const micro = (((x * 13 + y * 29 + z * 7) & 15) - 7) * 0.008;
  const k = pattern + micro;
  const r = Math.min(255, Math.max(0, Math.round(((color >> 16) & 255) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((color >> 8) & 255) * k)));
  const b = Math.min(255, Math.max(0, Math.round((color & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function assembleNewsboyVoxels(opts) {
  const pal = pickCapColors(opts);
  const voxels = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const put = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxels.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Hollow 8-panel billowing newsboy crown (y = 173..186) seated cleanly above eyes/brows
  for (let y = 173; y <= 186; y += 1) {
    const f = (y - 173) / 13;
    const puff = Math.sin(f * Math.PI * 0.88) * 3.0;
    const capTaper = f > 0.68 ? Math.sqrt(Math.max(0.06, 1 - ((f - 0.68) / 0.32) ** 2)) : 1.0;
    const rx = (13.3 + puff) * capTaper;
    const rz = (14.6 + puff) * capTaper;
    const zShift = f * 1.1;
    const closedTop = y >= 184;
    const isBand = y <= 175;
    const innerRx = closedTop ? 0 : Math.max(11.6, rx - 2.1);
    const innerRz = closedTop ? 0 : Math.max(13.5, rz - 2.1);

    for (let z = Math.floor(cz + zShift - rz - 1); z <= Math.ceil(cz + zShift + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - (cz + zShift);
        const outerEq = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (outerEq > 1.0) continue;

        if (!closedTop) {
          if (y <= 183) {
            const headEq = ((x - cx) / innerRx) ** 2 + ((z - cz) / innerRz) ** 2;
            if (headEq < 1.0) continue;
          } else {
            const shellEq = (dx / Math.max(1.5, rx - 2.1)) ** 2 + (dz / Math.max(1.5, rz - 2.1)) ** 2;
            if (shellEq < 1.0) continue;
          }
        }

        const theta = Math.atan2(dz, dx);
        const sector = Math.floor(((theta + Math.PI) / (Math.PI / 4))) & 7;
        const onSeam = Math.abs(Math.sin(theta * 4)) < 0.13;

        if (isBand) {
          put(x, y, z, weaveTint(pal.band, x, y, z), 'silk');
        } else if (onSeam) {
          put(x, y, z, weaveTint(pal.seam, x, y, z), 'fabric');
        } else {
          const panelColor = sector % 2 === 0 ? pal.tweedLt : (sector % 4 === 1 ? pal.tweed : pal.tweedDk);
          put(x, y, z, weaveTint(panelColor, x, y, z), 'fabric');
        }
      }
    }
  }

  // Covered center crown button with tiny brass rivet
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (dx * dx + dz * dz > 5) continue;
      put(cx + dx, 187, cz + 1 + dz, weaveTint(pal.seam, dx, 187, dz), 'fabric');
      if (dx === 0 && dz === 0) {
        put(cx, 188, cz + 1, pal.brass, 'brass');
      }
    }
  }

  // Curved stitched duckbill visor projecting cleanly forward from brow band (z = 12..21)
  for (let z = 12; z <= 21; z += 1) {
    const f = (z - 12) / 9;
    const halfW = 10.6 * Math.sqrt(Math.max(0.08, 1 - f ** 1.75));
    for (let x = Math.floor(cx - halfW); x <= Math.ceil(cx + halfW); x += 1) {
      const nx = (x - cx) / 10.6;
      const vy = Math.round(173.8 - f * 2.4 - (nx * nx) * 1.5);
      const isEdge = f > 0.84 || Math.abs(Math.abs(x - cx) - halfW) < 1.1;
      put(x, vy, z, weaveTint(isEdge ? pal.seam : pal.band, x, vy, z), isEdge ? 'fabric' : 'silk');
      put(x, vy + 1, z, weaveTint(isEdge ? pal.seam : pal.tweed, x, vy + 1, z), 'fabric');
    }
  }

  // Tiny side brass visor snap buttons
  for (const side of [-1, 1]) {
    put(cx + side * 12, 174, 6, pal.brass, 'brass');
  }

  return { pal, list: [...voxels.values()] };
}

function buildGridFromVoxels(voxels, lodLevel) {
  const matTable = { fabric: 1, silk: 2, brass: 3 };
  let items = voxels;
  if (lodLevel >= 1) {
    const folded = new Map();
    for (const v of voxels) {
      const kx = v.x >> 1;
      const ky = v.y >> 1;
      const kz = v.z >> 1;
      const key = `${kx}|${ky}|${kz}`;
      if (!folded.has(key)) folded.set(key, { x: kx, y: ky, z: kz, color: v.color, material: v.material });
    }
    items = [...folded.values()];
  }

  let loX = Infinity, hiX = -Infinity;
  let loY = Infinity, hiY = -Infinity;
  let loZ = Infinity, hiZ = -Infinity;
  for (const v of items) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }

  const grid = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 5),
    Math.max(4, hiY - loY + 5),
    Math.max(4, hiZ - loZ + 5),
    { voxelSizeMeters: lodLevel >= 1 ? SCALE_M * 2 : SCALE_M, materialKeys: MATS }
  );
  for (const v of items) {
    grid.set(v.x - loX + 2, v.y - loY + 2, v.z - loZ + 2, v.color, matTable[v.material] || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { pal, list } = assembleNewsboyVoxels(cfg);
  const wearable = {
    id: CAP_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels: list }],
  };
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod >= 1 ? 1 : 0;
  const grid = buildGridFromVoxels(list, lodLevel);
  const handle = buildCraftAssetHandle(CAP_ID, grid, {
    lodLevel: 0,
    id: CAP_ID,
    entryId: CAP_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
