/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_woodpin_updo.js
 * Wave-27F Hero Wearable v3 Hair: Figure-Eight Woodpin Updo (c6_rc_hair_woodpin_updo).
 * Sleek swept-back chignon knotted into a figure-eight bun at the rear crown,
 * pierced diagonally by a carved timber hairpin tipped with brass collars and glazed jade beads.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ASSET_KEY = 'c6_rc_hair_woodpin_updo';
const CELL_M = 0.01;
const GAP_M = 0.012;
const MATERIAL_SET = Object.freeze(['silk', 'timber', 'brass', 'glaze']);
const MAT_LOOKUP = Object.freeze({ silk: 1, timber: 2, brass: 3, glaze: 4 });
const SAFE_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const MODE_LIST = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ASSET_KEY,
  entryId: ASSET_KEY,
  label: 'Figure-Eight Woodpin Updo',
  labelZh: 'Woodpin Updo',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'silk',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: SAFE_MASK,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: MODE_LIST,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveUpdoColors(cfg) {
  const dp = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const hairBase = normalizeHexNumber(dp.primary, 0x2c1f27);
  const hairSheen = normalizeHexNumber(dp.secondary, 0x624858);
  const woodTone = normalizeHexNumber(dp.accent, 0x8f562e);
  const brassCap = normalizeHexNumber(dp.metal, 0xdcb45c);
  const jadeGlaze = 0x3f9b86;
  const hairScale = [
    scaleLinearHex(hairBase, 0.62),
    scaleLinearHex(hairBase, 0.78),
    hairBase,
    scaleLinearHex(hairBase, 1.22),
    scaleLinearHex(hairSheen, 0.72),
    scaleLinearHex(hairSheen, 0.85),
    hairSheen,
    scaleLinearHex(hairSheen, 1.15),
  ];
  const woodScale = [scaleLinearHex(woodTone, 0.74), woodTone, scaleLinearHex(woodTone, 1.18)];
  const brassScale = [scaleLinearHex(brassCap, 0.80), brassCap, scaleLinearHex(brassCap, 1.14)];
  const jadeScale = [scaleLinearHex(jadeGlaze, 0.78), jadeGlaze, scaleLinearHex(jadeGlaze, 1.22)];
  return {
    primary: hexNumberToString(hairBase),
    secondary: hexNumberToString(hairSheen),
    accent: hexNumberToString(woodTone),
    metal: hexNumberToString(brassCap),
    hairScale,
    woodScale,
    brassScale,
    jadeScale,
  };
}

function insideBodyMask(x, y, z) {
  if (y >= 144 && y <= 158 && x >= -6 && x <= 5 && z >= -7 && z <= 2) return true;
  if (y >= 116 && y <= 149 && x >= -19 && x <= 18 && z >= -11 && z <= 10) return true;
  if (y >= 156 && y <= 183) {
    const a = (x + 0.5) / 10.9;
    const b = (y - 170.0) / 14.3;
    const c = (z + 1.0) / 13.2;
    if (a * a + b * b + c * c <= 1.0) return true;
    if (y >= 156 && y <= 162 && x >= -6 && x <= 5 && z >= 3 && z <= 10) return true;
    if (y >= 165 && y <= 178 && x >= -10 && x <= 9 && z >= -13 && z <= 11) return true;
    if (y === 179 && x >= -8 && x <= 7 && z >= -10 && z <= 10) return true;
    if (y === 180 && x >= -7 && x <= 6 && z >= -9 && z <= 10) return true;
    if (y === 181 && x >= -5 && x <= 3 && z >= -9 && z <= 8) return true;
    if (y === 182 && x >= -4 && x <= 1 && z >= -6 && z <= 3) return true;
    if (y === 183 && x >= -1 && x <= 1 && z >= -4 && z <= 0) return true;
  }
  return false;
}

function composeUpdoVoxels(opts) {
  const variant = MODE_LIST.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const lowBun = variant !== 'hair.default';
  const pal = resolveUpdoColors(opts);
  const map = new Map();

  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 152 || insideBodyMask(ix, iy, iz)) return;
    // Keep front face, eyes, brows, nose completely clear
    if (iz >= 5 && iy < 173 && Math.abs(ix + 0.5) <= 9.6) return;
    if (iz >= 8 && iy < 172 && Math.abs(ix + 0.5) <= 10.4) return;
    const bone = iy >= 156 ? 'head' : 'neck';
    const region = iy >= 156 ? 'HEAD' : 'NECK';
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color >>> 0, material, bone, region });
  };

  const cx = -0.5;
  const cy = 169.5;
  const cz = -1.0;

  // Sleek combed-back cranial wrap
  for (let y = 159; y <= (lowBun ? 185 : 187); y += 1) {
    for (let z = -17; z <= 13; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 14.0) ** 2 + (dy / (lowBun ? 16.0 : 17.5)) ** 2 + (dz / 16.4) ** 2 > 1.0) continue;
        if (dz > 4.2 && dy < 4.6 - 0.025 * dx * dx) continue;
        if (dz > 9.5 && dy < 11.5 && Math.abs(dx) < 8.5) continue;
        if (dy < -7.5 && dz > -4.0) continue;
        const combedBand = clamp((Math.floor(dy / 2) + 4) / 8 + (Math.floor(dz / 3) % 2) * 0.08, 0, 1);
        plot(x, y, z, pal.hairScale[clamp(Math.floor(combedBand * 7.4), 0, 7)], 'silk');
      }
    }
  }

  // Folded figure-eight chignon anchored firmly into the rear crown
  const bunY = lowBun ? 171.0 : 173.5;
  const bunZ = -15.4;
  for (let step = 0; step < 96; step += 1) {
    const theta = (step / 96) * Math.PI * 2;
    const fx = cx + Math.sin(theta) * (lowBun ? 5.6 : 8.4);
    const fy = bunY + Math.sin(2 * theta) * (lowBun ? 2.6 : 4.4);
    const fz = bunZ + Math.cos(theta) * 2.1;
    const rad = lowBun ? 2.3 : 3.2;
    for (let ox = -3; ox <= 3; ox += 1) {
      for (let oy = -3; oy <= 3; oy += 1) {
        for (let oz = -3; oz <= 3; oz += 1) {
          if (ox * ox + oy * oy + oz * oz <= rad * rad) {
            const sheen = clamp(0.35 + (oy + 2) * 0.14 + Math.cos(theta * 2) * 0.12, 0, 1);
            plot(fx + ox, fy + oy, fz + oz, pal.hairScale[clamp(Math.floor(sheen * 7.5), 0, 7)], 'silk');
          }
        }
      }
    }
  }

  // Solid center collar linking chignon directly to rear crown shell
  for (let y = bunY - 3; y <= bunY + 3; y += 1) {
    for (let x = -4; x <= 3; x += 1) {
      for (let z = -15; z <= -12; z += 1) {
        plot(x, y, z, pal.hairScale[1], 'silk');
      }
    }
  }

  // Carved diagonal timber hairpin piercing straight through the figure-eight core
  const pinSpan = lowBun ? 13 : 17;
  for (let s = -pinSpan; s <= pinSpan; s += 1) {
    const px = cx + s * 0.92;
    const py = bunY + s * 0.34;
    const pz = bunZ - 0.3;
    const absS = Math.abs(s);
    let mat = 'timber';
    let color = pal.woodScale[clamp(Math.floor((s + pinSpan) / 2) % 3, 0, 2)];
    let rad = 1.05;

    if (s >= pinSpan - 2) {
      // Ornamental glazed jade finial bead at upper right tip
      mat = 'glaze';
      color = pal.jadeScale[s === pinSpan ? 2 : 1];
      rad = 1.85;
    } else if (s >= pinSpan - 5) {
      // Brass collar just below the jade finial
      mat = 'brass';
      color = pal.brassScale[(s + 2) % 3];
      rad = 1.45;
    } else if (absS >= pinSpan - 1) {
      // Brass needle ferrule at lower left tip
      mat = 'brass';
      color = pal.brassScale[1];
      rad = 0.95;
    }

    for (let oy = -2; oy <= 2; oy += 1) {
      for (let oz = -2; oz <= 2; oz += 1) {
        if (oy * oy + oz * oz <= rad * rad) {
          plot(px, py + oy, pz + oz, color, mat);
        }
      }
    }
  }

  return { voxels: [...map.values()], pal, variant };
}

function finalizeWearable(voxels) {
  const partsMap = new Map();
  for (const vx of voxels) {
    if (!partsMap.has(vx.bone)) partsMap.set(vx.bone, []);
    partsMap.get(vx.bone).push(vx);
  }
  const wearableParts = [];
  for (const bone of ['head', 'neck']) {
    const list = partsMap.get(bone);
    if (list && list.length > 0) wearableParts.push({ bone, voxels: list });
  }
  return {
    id: ASSET_KEY,
    name: ASSET_KEY,
    voxelSizeMeters: CELL_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function buildVoxelGrid(voxels, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const vx of voxels) {
    if (vx.x < x0) x0 = vx.x;
    if (vx.y < y0) y0 = vx.y;
    if (vx.z < z0) z0 = vx.z;
    if (vx.x > x1) x1 = vx.x;
    if (vx.y > y1) y1 = vx.y;
    if (vx.z > z1) z1 = vx.z;
  }
  const div = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil((x1 - x0 + 1) / div) + 2,
    Math.ceil((y1 - y0 + 1) / div) + 2,
    Math.ceil((z1 - z0 + 1) / div) + 2,
    { voxelSizeMeters: CELL_M * div, materialKeys: MATERIAL_SET },
  );
  for (const vx of voxels) {
    g.set(
      Math.floor((vx.x - x0) / div) + 1,
      Math.floor((vx.y - y0) / div) + 1,
      Math.floor((vx.z - z0) / div) + 1,
      vx.color,
      MAT_LOOKUP[vx.material] || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, pal, variant } = composeUpdoVoxels(opts);
  const wearable = finalizeWearable(voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = buildVoxelGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ASSET_KEY, grid, {
    lodLevel,
    id: ASSET_KEY,
    entryId: ASSET_KEY,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    hairVariant: variant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATERIAL_SET.length },
    wearable,
    grid,
    materialKeys: MATERIAL_SET,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
