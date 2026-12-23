/**
 * @file src/content/packs/wardrobe/wave11c_v2/c6_mhg_arm_frosthorn_helm.js
 * Wave-27C Hero Wearable v3 Handcrafted Headwear (L3, mountSlot: hat):
 * Frosthorn Great Helm.
 * Hollow glacier-steel domed helm flanked by sweeping curved ice-tipped horns,
 * dark iron brow/nasal trim, and warm wolf-fur lower neck guard.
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

const HELM_ID = 'c6_mhg_arm_frosthorn_helm';
const UNIT_M = 0.01;
const OFFSET_M = 0.038;
const HELM_MATS = Object.freeze(['forged_metal', 'iron', 'ice', 'fur']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HELM_ID,
  entryId: HELM_ID,
  label: 'Frosthorn Great Helm',
  labelZh: '霜角重装钢盔',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT_M,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HAIR_TOP']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['head_cavity', 'face_window']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makeHelmColors(cfg) {
  const d = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const steel = normalizeHexNumber(d.metal, 0x70879e);
  const iron = normalizeHexNumber(d.primary, 0x3a4350);
  const frost = normalizeHexNumber(d.accent, 0x82e0f7);
  const pelt = normalizeHexNumber(d.secondary, 0xb8bec4);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(pelt),
    accent: hexNumberToString(frost),
    metal: hexNumberToString(steel),
    raw: {
      steel,
      steelHi: scaleLinearHex(steel, 1.24),
      steelLo: scaleLinearHex(steel, 0.76),
      iron,
      ironEdge: scaleLinearHex(iron, 1.26),
      frost,
      frostGlow: scaleLinearHex(frost, 1.32),
      frostDeep: scaleLinearHex(frost, 0.74),
      pelt,
      peltDark: scaleLinearHex(pelt, 0.72),
    },
  };
}

function surfaceDither(hex, a, b, c) {
  const code = Math.abs((a * 17 + b * 31 + c * 13) % 7);
  const factor = [0.91, 0.96, 1.0, 1.03, 1.08, 0.94, 1.05][code];
  return scaleLinearHex(hex, factor);
}

class HelmAssembler {
  constructor(centerX, centerZ) {
    this.cx = centerX;
    this.cz = centerZ;
    this.cells = new Map();
  }

  stamp(x, y, z, color, material) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  }

  addShell(r) {
    // Hollow dome clearing head x=[-10,9], y=[157,183], z=[-13,11]
    for (let y = 165; y <= 187; y += 1) {
      const topFade = Math.max(0, (y - 178) / 9);
      const rxO = 13.6 - topFade * 4.2;
      const rzO = 15.8 - topFade * 4.6;
      const rxI = rxO - 2.0;
      const rzI = rzO - 2.0;
      const closedTop = y >= 185;
      for (let x = -16; x <= 15; x += 1) {
        for (let z = -18; z <= 16; z += 1) {
          const dx = x - this.cx;
          const dz = z - this.cz;
          const qO = (dx / rxO) ** 2 + (dz / rzO) ** 2;
          if (qO > 1.0) continue;
          if (!closedTop) {
            const qI = (dx / rxI) ** 2 + (dz / rzI) ** 2;
            if (qI < 1.0) continue;
          }
          // Open front visor face window
          if (y <= 174 && dz > 5.2 && Math.abs(dx) <= 6.8) continue;
          const isBrow = y === 175 && dz > 6.5;
          const isCrest = Math.abs(dx) <= 1.2 && y >= 177;
          const isGem = y >= 176 && y <= 179 && dz > 11.5 && Math.abs(dx) <= 1.1;
          if (isGem) {
            this.stamp(x, y, z, surfaceDither(r.frostGlow, x, y, z), 'ice');
          } else if (isBrow) {
            this.stamp(x, y, z, surfaceDither(r.ironEdge, x, y, z), 'iron');
          } else if (isCrest) {
            this.stamp(x, y, z, surfaceDither(r.steelHi, x, y, z), 'forged_metal');
          } else {
            const base = y >= 184 ? r.steelHi : (y <= 168 ? r.steelLo : r.steel);
            this.stamp(x, y, z, surfaceDither(base, x, y, z), 'forged_metal');
          }
        }
      }
    }
    // Dorsal crest fin
    for (let z = -12; z <= 9; z += 1) {
      const finH = Math.round(2.5 - Math.abs(z + 1) * 0.14);
      for (let dy = 0; dy <= finH; dy += 1) {
        const y = 186 + dy;
        this.stamp(-1, y, z, surfaceDither(dy === finH ? r.frost : r.iron, -1, y, z), dy === finH ? 'ice' : 'iron');
        this.stamp(0, y, z, surfaceDither(dy === finH ? r.frost : r.iron, 0, y, z), dy === finH ? 'ice' : 'iron');
      }
    }
  }

  addFurCollar(r) {
    for (let y = 162; y <= 165; y += 1) {
      for (let x = -15; x <= 14; x += 1) {
        for (let z = -17; z <= 6; z += 1) {
          const dx = x - this.cx;
          const dz = z - this.cz;
          if (dz > 4.5) continue;
          const qO = (dx / 14.2) ** 2 + (dz / 16.2) ** 2;
          const qI = (dx / 11.4) ** 2 + (dz / 13.8) ** 2;
          if (qO > 1.0 || qI < 1.0) continue;
          const base = (y === 162 || y === 165) ? r.peltDark : r.pelt;
          this.stamp(x, y, z, surfaceDither(base, x, y, z), 'fur');
        }
      }
    }
  }

  addFrostHorns(r) {
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 24; s += 1) {
        const f = s / 24;
        const hx = this.cx + side * (12.8 + f * 10.0);
        const hy = 175.0 + Math.pow(f, 1.28) * 16.5;
        const hz = this.cz + 1.0 + Math.sin(f * Math.PI * 0.9) * 4.5;
        const rad = Math.max(1.15, 2.6 * (1.0 - f * 0.56));
        for (let ox = -3; ox <= 3; ox += 1) {
          for (let oy = -3; oy <= 3; oy += 1) {
            for (let oz = -3; oz <= 3; oz += 1) {
              if (Math.hypot(ox, oy, oz) > rad) continue;
              const px = Math.round(hx + ox);
              const py = Math.round(hy + oy);
              const pz = Math.round(hz + oz);
              const isCollar = f < 0.16;
              const isTip = f > 0.58;
              const base = isCollar ? r.iron : (isTip ? r.frostGlow : r.frostDeep);
              const mat = isCollar ? 'iron' : 'ice';
              this.stamp(px, py, pz, surfaceDither(base, px, py, pz), mat);
            }
          }
        }
      }
    }
  }

  list() {
    return Array.from(this.cells.values());
  }
}

function packToGrid(voxels, coarseStep) {
  const vs = UNIT_M * coarseStep;
  const bucket = new Map();
  let x0 = Infinity, x1 = -Infinity;
  let y0 = Infinity, y1 = -Infinity;
  let z0 = Infinity, z1 = -Infinity;
  for (const v of voxels) {
    const bx = Math.floor(v.x / coarseStep);
    const by = Math.floor(v.y / coarseStep);
    const bz = Math.floor(v.z / coarseStep);
    const k = `${bx},${by},${bz}`;
    if (!bucket.has(k)) {
      bucket.set(k, { x: bx, y: by, z: bz, color: v.color, material: v.material });
      if (bx < x0) x0 = bx;
      if (bx > x1) x1 = bx;
      if (by < y0) y0 = by;
      if (by > y1) y1 = by;
      if (bz < z0) z0 = bz;
      if (bz > z1) z1 = bz;
    }
  }
  const grid = new VoxelCraftGrid(x1 - x0 + 3, y1 - y0 + 3, z1 - z0 + 3, {
    voxelSizeMeters: vs,
    materialKeys: HELM_MATS,
  });
  for (const item of bucket.values()) {
    const mid = HELM_MATS.indexOf(item.material) + 1;
    grid.set(item.x - x0 + 1, item.y - y0 + 1, item.z - z0 + 1, item.color, mid > 0 ? mid : 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = makeHelmColors(opts);
  const asm = new HelmAssembler(-0.5, -1.0);
  asm.addShell(pal.raw);
  asm.addFurCollar(pal.raw);
  asm.addFrostHorns(pal.raw);
  const voxels = asm.list();

  const wearable = {
    id: HELM_ID,
    name: HELM_ID,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (opts.mode === 'wearable') return wearable;

  const lod = opts.lodLevel >= 1 || opts.lod >= 1 ? 1 : 0;
  const grid = packToGrid(voxels, lod === 1 ? 2 : 1);
  const handle = buildCraftAssetHandle(HELM_ID, grid, {
    lodLevel: lod,
    id: HELM_ID,
    entryId: HELM_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT1',
    materialId: 'forged_metal',
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: HELM_MATS,
    dyePalette: pal,
    hairCoexistence: 'hair.under_hat',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export function build(options = {}) {
  return buildVisual(options);
}

export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
