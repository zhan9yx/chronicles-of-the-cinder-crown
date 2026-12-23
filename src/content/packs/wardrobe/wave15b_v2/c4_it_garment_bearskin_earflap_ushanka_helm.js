/**
 * @file src/content/packs/wardrobe/wave15b_v2/c4_it_garment_bearskin_earflap_ushanka_helm.js
 * Wave-27C V3 Hero Wearable Headwear (L3): Bearskin Earflap Ushanka Helm.
 * Ironthorn Frostpass iron-domed winter garrison helm with bearskin fur cuff, earflaps, and brass badge.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HELM_ID = 'c4_it_garment_bearskin_earflap_ushanka_helm';
const CELL_M = 0.01;
const CLEARANCE = 0.032;
const HELM_MATERIALS = Object.freeze(['fur', 'forged_metal', 'timber', 'brass']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HELM_ID,
  entryId: HELM_ID,
  label: 'Bearskin Earflap Ushanka Helm',
  labelZh: '霜熊皮护耳铁顶御寒军帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: CLEARANCE,
  clearanceM: CLEARANCE,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['head_cavity']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/ironthorn_frostpass_garrison/frostpassSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildFrostpassPalette(opt) {
  const dp = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const bearHex = normalizeHexNumber(dp.primary, 0x5c3e2b);
  const ironHex = normalizeHexNumber(dp.metal ?? dp.secondary, 0x4b535c);
  const brassHex = normalizeHexNumber(dp.accent, 0xcba047);
  const strapHex = normalizeHexNumber(dp.timber ?? dp.leather, 0x3b2619);

  return {
    primary: hexNumberToString(bearHex),
    secondary: hexNumberToString(ironHex),
    accent: hexNumberToString(brassHex),
    metal: hexNumberToString(ironHex),
    swatches: {
      fur: [
        scaleLinearHex(bearHex, 0.62),
        scaleLinearHex(bearHex, 0.80),
        bearHex,
        scaleLinearHex(bearHex, 1.18),
        scaleLinearHex(bearHex, 1.34),
      ],
      iron: [
        scaleLinearHex(ironHex, 0.72),
        scaleLinearHex(ironHex, 0.88),
        ironHex,
        scaleLinearHex(ironHex, 1.16),
      ],
      brass: [
        scaleLinearHex(brassHex, 0.78),
        brassHex,
        scaleLinearHex(brassHex, 1.15),
      ],
      strap: [
        scaleLinearHex(strapHex, 0.78),
        strapHex,
        scaleLinearHex(strapHex, 1.20),
      ],
    },
  };
}

class HelmBuffer {
  constructor() {
    this.map = new Map();
  }
  put(x, y, z, color, material) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  }
  toList() {
    return [...this.map.values()];
  }
}

function forgeUshankaVoxels(pal) {
  const buf = new HelmBuffer();
  const s = pal.swatches;
  const hx = -0.5;
  const hz = -1.0;

  // Riveted iron dome capping top of skull (y=178..191; HeroBody skull maxY=183)
  for (let y = 178; y <= 191; y += 1) {
    const t = (y - 178) / 13;
    const rx = 12.2 * Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
    const rz = 13.4 * Math.sqrt(Math.max(0.06, 1 - t * t * 0.92));
    const cap = y >= 188;
    for (let z = -16; z <= 14; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - hx;
        const dz = z - hz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if (!cap && (dx / Math.max(1, rx - 2.1)) ** 2 + (dz / Math.max(1, rz - 2.1)) ** 2 < 1.0) continue;
        if (!cap && y <= 183 && x >= -10 && x <= 9 && z >= -13 && z <= 11) continue;

        const isCrossStrap = Math.abs(dx) <= 1.1 || Math.abs(dz) <= 1.1;
        const isFinial = y >= 189 && dx * dx + dz * dz <= 4.5;
        const isRivet = isCrossStrap && (y === 181 || y === 185) && (Math.abs(dx) < 0.8 || Math.abs(dz) < 0.8);
        if (isFinial || isRivet) {
          buf.put(x, y, z, s.brass[(Math.abs(x + z) % s.brass.length)], 'brass');
        } else if (isCrossStrap) {
          buf.put(x, y, z, s.strap[(Math.abs(x + y) % s.strap.length)], 'timber');
        } else {
          buf.put(x, y, z, s.iron[(Math.abs(x * 3 + y * 5 + z) % s.iron.length)], 'forged_metal');
        }
      }
    }
  }

  // Thick shaggy bearskin fur headband (y=172..180) and taller upturned front visor cuff (y=175..184)
  for (let y = 172; y <= 184; y += 1) {
    const isVisorOnly = y >= 181;
    const baseRx = 14.0;
    const baseRz = 15.2;
    for (let z = -18; z <= 17; z += 1) {
      for (let x = -16; x <= 15; x += 1) {
        const dx = x - hx;
        const dz = z - hz;
        if (isVisorOnly && dz < 6.0) continue;
        const wave = Math.sin(x * 1.15 + y * 0.85) * 0.7 + Math.cos(z * 1.05 - y * 0.4) * 0.55;
        const rxe = baseRx + wave;
        const rze = baseRz + wave + (dz > 8 ? 1.1 : 0);
        const qOut = (dx / rxe) ** 2 + (dz / rze) ** 2;
        if (qOut > 1.0) continue;
        const qIn = (dx / 11.6) ** 2 + (dz / 13.5) ** 2;
        if (qIn < 1.0) continue;
        if (y <= 183 && ((dx / 11.6) ** 2 + (dz / 13.5) ** 2) < 1.0) continue;

        const isBadge = dz >= 13.4 && Math.abs(dx) <= 2.3 && y >= 176 && y <= 181;
        if (isBadge) {
          const innerCrest = Math.abs(dx) <= 1.1 && y >= 178 && y <= 179;
          buf.put(x, y, z, innerCrest ? s.brass[2] : s.brass[1], 'brass');
        } else {
          const furIdx = wave > 0.45 ? 4 : (wave > 0.1 ? 3 : (wave < -0.45 ? 0 : (wave < -0.1 ? 1 : 2)));
          buf.put(x, y, z, s.fur[furIdx], 'fur');
        }
      }
    }
  }

  // Hanging bearskin earflaps flanking left & right temples (y=158..175) with timber/brass chin toggles
  for (const dir of [-1, 1]) {
    for (let y = 158; y <= 175; y += 1) {
      const drop = Math.max(0, (173 - y) / 15);
      const halfZ = 5.6 - drop * 1.6;
      for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
        if (y === 158 && Math.abs(dz) > 2) continue;
        for (let layer = 0; layer < 4; layer += 1) {
          const px = Math.round(hx + dir * (10.6 + layer * 0.9 - drop * 0.2));
          const pz = Math.round(hz - 0.5 + dz);
          if (y <= 183 && px >= -10 && px <= 9 && pz >= -13 && pz <= 11) continue;
          const isToggle = y <= 160 && Math.abs(dz) <= 1 && layer === 2;
          const isBand = y === 161 && Math.abs(dz) <= 2 && layer >= 2;
          if (isToggle) {
            buf.put(px, y, pz, s.strap[1], 'timber');
          } else if (isBand) {
            buf.put(px, y, pz, s.brass[1], 'brass');
          } else {
            const shaggy = Math.sin(y * 1.2 + dz * 1.5 + layer) > 0.3 ? 4 : (layer <= 1 ? 1 : 2);
            buf.put(px, y, pz, s.fur[shaggy], 'fur');
          }
        }
      }
    }
  }

  return buf.toList();
}

function buildDecimatedGrid(voxels, lodLevel) {
  let ax = Infinity, ay = Infinity, az = Infinity;
  let bx = -Infinity, by = -Infinity, bz = -Infinity;
  for (const v of voxels) {
    if (v.x < ax) ax = v.x;
    if (v.y < ay) ay = v.y;
    if (v.z < az) az = v.z;
    if (v.x > bx) bx = v.x;
    if (v.y > by) by = v.y;
    if (v.z > bz) bz = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((bx - ax + 1) / stride) + 2),
    Math.max(4, Math.ceil((by - ay + 1) / stride) + 2),
    Math.max(4, Math.ceil((bz - az + 1) / stride) + 2),
    { voxelSizeMeters: CELL_M * stride, materialKeys: HELM_MATERIALS },
  );
  for (const v of voxels) {
    const m = HELM_MATERIALS.indexOf(v.material) + 1;
    grid.set(
      Math.floor((v.x - ax) / stride) + 1,
      Math.floor((v.y - ay) / stride) + 1,
      Math.floor((v.z - az) / stride) + 1,
      v.color,
      m > 0 ? m : 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = buildFrostpassPalette(opts);
  const vox = forgeUshankaVoxels(pal);
  const wearable = {
    id: HELM_ID,
    name: HELM_ID,
    voxelSizeMeters: CELL_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels: vox }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const vg = buildDecimatedGrid(vox, lodLevel);
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: CELL_M };
  const handle = buildCraftAssetHandle(HELM_ID, vg, {
    lodLevel,
    id: HELM_ID,
    entryId: HELM_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: CLEARANCE,
    clearanceM: CLEARANCE,
    optTier: 'G-OPT1',
    materialId: 'fur',
    garmentMeta: meta,
  });

  return {
    ...handle,
    wearable,
    grid: vg,
    materialKeys: HELM_MATERIALS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
