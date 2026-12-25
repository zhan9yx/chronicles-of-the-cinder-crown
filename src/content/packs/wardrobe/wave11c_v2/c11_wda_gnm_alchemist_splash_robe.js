/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_gnm_alchemist_splash_robe.js
 * Wave-27E Hero Wearable v3 (outer_top, L3): Gnome Alchemist Splash Robe.
 * Mid-thigh waxed parchment-canvas protective lab coat with dark oiled double-breasted
 * cross-chest splash apron, diagonal brass-buckled reagent bandolier, three glowing
 * glass reagent vials on the right hip rack, stitched left patch pocket, high turned
 * collar, and flared gauntlet-style lab cuffs.
 * Zero three imports. Zero U+00B7. Zero emoji. Lazy build export.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const LAB_COAT_ID = 'c11_wda_gnm_alchemist_splash_robe';
const UNIT_M = 0.01;
const GAP_M = 0.036;
const LAB_MATS = Object.freeze(['fabric', 'timber', 'glass', 'brass']);
const KEEP_CLEAR = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: LAB_COAT_ID,
  entryId: LAB_COAT_ID,
  label: 'Gnome Alchemist Splash Robe',
  labelZh: '侏儒炼金防溅工装袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'fabric',
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP_CLEAR,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixAlchemistSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const waxCoat = normalizeHexNumber(s.primary, 0xcabfa5);
  const apron = normalizeHexNumber(s.secondary, 0x5c402c);
  const tealVial = normalizeHexNumber(s.accent, 0x5be3c8);
  const brass = normalizeHexNumber(s.metal, 0xc29c4c);
  return {
    primary: hexNumberToString(waxCoat),
    secondary: hexNumberToString(apron),
    accent: hexNumberToString(tealVial),
    metal: hexNumberToString(brass),
    wax: [0xcabfa5, 0xbab095, 0xd9cfb6, 0xa89d82, 0xc2b69c],
    oiled: [0x5c402c, 0x4b3322, 0x6e4e36, 0x3e291b],
    vialTeal: [0x5be3c8, 0x3bc7ad, 0x82f0da],
    vialAmber: [0xe8a848, 0xf2c46d, 0xc98a2e],
    brassPin: [0xc29c4c, 0xd4ae5e, 0x9e7d38],
  };
}

function patchTone(arr, x, y, z) {
  const bx = Math.floor(x / 4) * 13 + Math.floor(y / 4) * 7 + Math.floor(z / 4) * 5;
  return arr[Math.abs(bx) % arr.length];
}

function boxEllipse(dx, dz, rx, rz, p = 2.6) {
  return Math.abs(dx / rx) ** p + Math.abs(dz / rz) ** p;
}

function coatRadius(y) {
  if (y >= 148) return { rx: 10.6, rzF: 6.2, rzB: 9.8 };
  if (y >= 145) return { rx: 15.8, rzF: 9.4, rzB: 11.4 };
  if (y >= 140) return { rx: 20.6, rzF: 12.6, rzB: 13.6 };
  if (y >= 126) return { rx: 21.8, rzF: 14.0, rzB: 13.8 };
  if (y >= 114) {
    const t = (y - 114) / 12;
    return { rx: 19.6 + t * 2.2, rzF: 12.6 + t * 1.4, rzB: 12.8 + t * 1.0 };
  }
  if (y >= 92) return { rx: 19.8, rzF: 12.0, rzB: 12.4 };
  const f = (92 - y) / 24;
  return { rx: 20.0 + f * 3.4, rzF: 12.2 + f * 2.6, rzB: 12.4 + f * 2.6 };
}

function mapBone(_x, y) {
  if (y <= 115) return 'spine';
  return 'chest';
}

function mapRegion(bone, z) {
  if (bone === 'spine') return 'ABDOMEN';
  return z >= -1 ? 'CHEST' : 'BACK';
}

function buildAlchemistVoxels(sw) {
  const cells = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (bone === 'chest' && iy >= 143 && iy <= 145 && Math.abs(ix) >= 24 && iz >= -3 && iz <= 0) return;
    cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  for (let y = 76; y <= 150; y += 1) {
    const { rx, rzF, rzB } = coatRadius(y);
    const isCollar = y >= 146;
    const isBelt = y >= 101 && y <= 105;
    const cx = -0.5;
    const cz = -1.0;

    for (let ix = Math.floor(cx - rx - 1); ix <= Math.ceil(cx + rx + 1); ix += 1) {
      for (let iz = Math.floor(cz - rzB - 1); iz <= Math.ceil(cz + rzF + 1); iz += 1) {
        const dx = ix - cx;
        const dz = iz - cz;
        const rz = dz >= 0 ? rzF : rzB;
        if (boxEllipse(dx, dz, rx, rz, 2.6) > 1.0) continue;
        if (boxEllipse(dx, dz, Math.max(2, rx - 1.25), Math.max(2, rz - 1.25), 2.6) < 1.0) continue;
        if (isCollar && dz > 2.0 && Math.abs(dx) <= 2.4) continue;
        if (y >= 119 && y <= 142 && Math.abs(dx) >= 17.5 && iz >= -10 && iz <= 7) continue;
        // Clean open front walking split on lower skirt (preserves full coat silhouette)
        if (y < 91 && dz > 5.0 && Math.abs(dx) < 2.2 + (91 - y) * 0.25) continue;

        const bone = mapBone(ix, y);
        const region = mapRegion(bone, iz);
        let col = patchTone(sw.wax, ix, y, iz);
        let mat = 'fabric';

        const isApronFront = dz > 5.0 && y >= 78 && y <= 136 && Math.abs(dx) <= (y < 105 ? 10.5 : 8.5);
        const isBandolier = dz > 4.0 && y >= 104 && y <= 140 && Math.abs(dx - (y - 122) * 0.48) <= 2.0;
        const isHemTrim = y <= 79;

        if (isBelt) {
          if (dz > rzF - 2.5 && Math.abs(dx) <= 2.5) {
            col = patchTone(sw.brassPin, ix, y, iz);
            mat = 'brass';
          } else {
            col = patchTone(sw.oiled, ix, y, iz);
            mat = 'timber';
          }
        } else if (isBandolier) {
          const isBuckle = y === 122 || y === 123;
          col = isBuckle ? patchTone(sw.brassPin, ix, y, iz) : patchTone(sw.oiled, ix, y, iz);
          mat = isBuckle ? 'brass' : 'timber';
        } else if (isApronFront) {
          const isButton = y >= 110 && y <= 134 && (y % 8 === 0) && (Math.abs(dx - 5.5) <= 1.0 || Math.abs(dx + 5.5) <= 1.0);
          col = isButton ? patchTone(sw.brassPin, ix, y, iz) : patchTone(sw.oiled, ix, y, iz);
          mat = isButton ? 'brass' : 'timber';
        } else if (isCollar && y >= 149) {
          col = patchTone(sw.oiled, ix, y, iz);
          mat = 'timber';
        } else if (isHemTrim) {
          col = patchTone(sw.oiled, ix, y, iz);
          mat = 'timber';
        }
        plot(ix, y, iz, col, mat, bone, region);
      }
    }
  }

  // Right-hip rack with 3 glowing glass reagent vials firmly anchored to front apron
  const vialOffsets = [6, 9, 12];
  for (let i = 0; i < vialOffsets.length; i += 1) {
    const vx = Math.round(-0.5 + vialOffsets[i]);
    const isAmber = i === 1;
    for (let y = 92; y <= 101; y += 1) {
      const { rzF } = coatRadius(y);
      const vz = Math.round(-1.0 + rzF) + 1;
      const bone = mapBone(vx, y);
      const region = mapRegion(bone, vz);
      plot(vx, y, vz, y === 101 ? patchTone(sw.brassPin, vx, y, vz) : patchTone(isAmber ? sw.vialAmber : sw.vialTeal, vx, y, vz), y === 101 ? 'brass' : 'glass', bone, region);
      plot(vx, y, vz - 1, patchTone(sw.oiled, vx, y, vz - 1), 'timber', bone, region);
      plot(vx, y, vz - 2, patchTone(sw.oiled, vx, y, vz - 2), 'timber', bone, region);
    }
  }

  // Left-hem asymmetrical stitched patch pocket anchored solidly
  for (let y = 78; y <= 90; y += 1) {
    const { rzF } = coatRadius(y);
    const pz = Math.round(-1.0 + rzF) + 1;
    for (let dx = -14; dx <= -7; dx += 1) {
      const ix = Math.round(-0.5 + dx);
      const bone = mapBone(ix, y);
      const region = mapRegion(bone, pz);
      plot(ix, y, pz, y >= 88 ? patchTone(sw.oiled, ix, y, pz) : patchTone(sw.wax, ix, y, pz), y >= 88 ? 'timber' : 'fabric', bone, region);
      plot(ix, y, pz - 1, patchTone(sw.wax, ix, y, pz), 'fabric', bone, region);
      plot(ix, y, pz - 2, patchTone(sw.wax, ix, y, pz), 'fabric', bone, region);
    }
  }

  // Flared gauntlet-style cuffed lab sleeves with smooth curved shoulder caps
  for (const dir of [-1, 1]) {
    const shBone = dir < 0 ? 'shoulder.L' : 'shoulder.R';
    const shReg = dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';

    // Smooth rounded shoulder cap joining torso into upper sleeve (replaces flat horizontal slab)
    for (let y = 136; y <= 145; y += 1) {
      const f = (145 - y) / 9;
      const inAx = 12.5 + f * 4.5;
      const outAx = 18.8 + f * 6.8;
      const rz = 8.6 + Math.sin(f * Math.PI) * 2.0;
      for (let iz = -11; iz <= 8; iz += 1) {
        const dz = iz + 1.5;
        if (Math.abs(dz) > rz) continue;
        for (let ax = Math.floor(inAx); ax <= Math.ceil(outAx); ax += 1) {
          const ix = Math.round(-0.5 + dir * ax);
          const isShell = y >= 143 || ax >= outAx - 1.6 || ax <= inAx + 1.6 || Math.abs(dz) >= rz - 1.6;
          if (!isShell) continue;
          plot(ix, y, iz, patchTone(sw.wax, ix, y, iz), 'fabric', ax >= 19 ? shBone : 'chest', ax >= 19 ? shReg : (dz >= 0 ? 'CHEST' : 'BACK'));
        }
      }
    }

    for (let y = 97; y <= 143; y += 1) {
      const f = (143 - y) / 46;
      const cx = -0.5 + dir * (21.4 + f * 8.4);
      const cz = y >= 112 ? -2.0 : -2.0 + ((112 - y) / 15) * 4.5;
      const isGauntlet = y <= 105;
      const rx = isGauntlet ? 7.2 + (105 - y) * 0.14 : 7.6;
      const rz = isGauntlet ? 7.6 + (105 - y) * 0.14 : 8.4 - f * 1.2;
      const bone = y >= 142 ? shBone : (y >= 112 ? (dir < 0 ? 'upperArm.L' : 'upperArm.R') : (dir < 0 ? 'forearm.L' : 'forearm.R'));
      const region = y >= 112 ? (dir < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R') : (dir < 0 ? 'FOREARM_L' : 'FOREARM_R');

      for (let ix = Math.floor(cx - rx - 1); ix <= Math.ceil(cx + rx + 1); ix += 1) {
        for (let iz = Math.floor(cz - rz - 1); iz <= Math.ceil(cz + rz + 1); iz += 1) {
          if (boxEllipse(ix - cx, iz - cz, rx, rz, 2.2) > 1.0) continue;
          if (boxEllipse(ix - cx, iz - cz, rx - 1.35, rz - 1.35, 2.2) < 1.0) continue;
          if (dir < 0 && ix >= -20 && y <= 132 && y >= 115) continue;
          if (dir > 0 && ix <= 19 && y <= 132 && y >= 115) continue;
          plot(ix, y, iz, isGauntlet ? patchTone(sw.oiled, ix, y, iz) : patchTone(sw.wax, ix, y, iz), isGauntlet ? 'timber' : 'fabric', bone, region);
        }
      }
    }
  }

  return Array.from(cells.values());
}

function finalizeWearable(voxels) {
  const map = new Map();
  for (const v of voxels) {
    if (!map.has(v.bone)) map.set(v.bone, []);
    map.get(v.bone).push(v);
  }
  return {
    id: LAB_COAT_ID,
    name: LAB_COAT_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: Array.from(map, ([bone, v]) => ({ bone, voxels: v })),
  };
}

function makeVoxelGrid(voxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.ceil(88 / step),
    Math.ceil(92 / step),
    Math.ceil(50 / step),
    { voxelSizeMeters: UNIT_M * step, materialKeys: LAB_MATS },
  );
  const mIdx = { fabric: 1, timber: 2, glass: 3, brass: 4 };
  for (const v of voxels) {
    g.set(
      Math.floor((v.x + 43) / step),
      Math.floor((v.y - 64) / step),
      Math.floor((v.z + 25) / step),
      v.color,
      mIdx[v.material] || 1,
    );
  }
  g.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const sw = mixAlchemistSwatches(opts);
  const voxels = buildAlchemistVoxels(sw);
  const wearable = finalizeWearable(voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = makeVoxelGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(LAB_COAT_ID, grid, {
    lodLevel,
    id: LAB_COAT_ID,
    entryId: LAB_COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = { ...handle.stats, drawBatches: Math.max(1, handle.stats?.drawCalls || 1) };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: LAB_MATS,
    dyePalette: sw,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
