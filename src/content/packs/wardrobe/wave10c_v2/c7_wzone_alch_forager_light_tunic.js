/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_alch_forager_light_tunic.js
 * Wave-27D Hero Wearable V3 (upper_outfit / outer_top, L2): Alchemist Forager Light Tunic.
 * Short-sleeved herb-dyed linen tunic with contoured sloping shoulder sleeves,
 * cross-laced collar V-neck, hip herb-belt with carved timber-and-brass satchel pouch,
 * and flared rear leaf-apron tail. Zero three imports. Zero U+00B7/emoji.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const AFT_ID = 'c7_wzone_alch_forager_light_tunic';
const CELL_M = 0.01;
const MAT_SET = Object.freeze(['fabric', 'silk', 'timber', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: AFT_ID,
  entryId: AFT_ID,
  label: 'Alchemist Forager Light Tunic',
  labelZh: '采药人轻便亚麻短衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function herbDyePalette(o) {
  const src = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const lichen = normalizeHexNumber(src.primary, 0x627552);
  const pine = normalizeHexNumber(src.secondary, 0x3b4a32);
  const bark = normalizeHexNumber(src.accent, 0x5c3e26);
  const clasp = normalizeHexNumber(src.metal, 0xc7a354);
  return {
    primary: hexNumberToString(lichen),
    secondary: hexNumberToString(pine),
    accent: hexNumberToString(bark),
    metal: hexNumberToString(clasp),
    tones: {
      linen: [0x4f6142, lichen, 0x738a62, 0x859c74],
      leaf: [0x2d3826, pine, 0x4b5e40, 0x586e4c],
      wood: [0x422b19, bark, 0x704d30],
      brass: [0x9e7d38, clasp, 0xe0bf72],
    },
  };
}

class HerbTunicCompiler {
  constructor(palette) {
    this.pal = palette;
    this.map = new Map();
  }

  bandTone(arr, x, y, z, step = 3) {
    const n = (Math.floor(x / step) * 41) ^ (Math.floor(y / step) * 29) ^ (Math.floor(z / step) * 13);
    return arr[Math.abs(n) % arr.length];
  }

  write(x, y, z, mat, arr, bone, region, step = 3) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    this.map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: this.bandTone(arr, ix, iy, iz, step),
      material: mat,
      bone,
      region,
    });
  }

  compileBody() {
    const t = this.pal.tones;
    const cx = -0.5;
    const cz = -1.0;

    for (let y = 93; y <= 148; y += 1) {
      const u = (y - 93) / 55;
      const rx = y >= 142 ? 22.6 - ((y - 142) / 6) * 8.2 : 20.6 + Math.sin(u * Math.PI * 0.9) * 2.4;
      const rz = y >= 142 ? 14.8 - ((y - 142) / 6) * 4.5 : 13.8 + Math.sin(u * Math.PI * 0.85) * 1.6;
      const thick = y >= 142 ? 2.4 : 2.0;

      for (let z = -18; z <= 17; z += 1) {
        for (let x = -25; x <= 24; x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
          if ((dx / (rx - thick)) ** 2 + (dz / (rz - thick)) ** 2 < 1.0) continue;
          if (y >= 143 && Math.hypot(dx, z + 2.2) < 8.4) continue;
          if (y >= 112 && y <= 142 && Math.abs(dx) > rx - 5.6 && z >= -10 && z <= 7) continue;
          if (y >= 138 && y <= 145 && ((x <= -15 && x >= -21) || (x >= 14 && x <= 20)) && z >= -9 && z <= 6) continue;
          if (y <= 96 && z > 0) continue;

          const bone = y < 116 ? 'spine' : 'chest';
          const region = bone === 'spine' ? 'ABDOMEN' : (dz < 0 ? 'BACK' : 'CHEST');

          const collarV = dz > 9 && y >= 131 && y <= 143 && Math.abs(dx) <= 2.2;
          const lace = collarV && (y % 2 === 0);
          const belt = y >= 100 && y <= 104;
          const buckle = belt && dz > 9 && Math.abs(dx) <= 2.5;
          const hem = y <= 96 || y >= 143;

          if (buckle) {
            this.write(x, y, z, 'brass', t.brass, bone, region, 2);
          } else if (belt || lace) {
            this.write(x, y, z, 'timber', t.wood, bone, region, 2);
          } else if (hem) {
            this.write(x, y, z, 'silk', t.leaf, bone, region, 2);
          } else {
            this.write(x, y, z, 'fabric', t.linen, bone, region, 3);
          }
        }
      }
    }
  }

  compileShortSleeves() {
    const t = this.pal.tones;
    for (const sgn of [-1, 1]) {
      const side = sgn < 0 ? 'L' : 'R';
      const region = `UPPER_ARM_${side}`;
      for (let y = 145; y <= 147; y += 1) {
        const kMax = y === 145 ? 30 : 25;
        for (let z = -6; z <= 3; z += 1) {
          for (let k = 14; k <= kMax; k += 1) {
            const px = sgn < 0 ? -k : k - 1;
            const reg = z < -1 ? 'BACK' : 'CHEST';
            this.write(px, y, z, y === 147 ? 'silk' : 'fabric', y === 147 ? t.leaf : t.linen, 'chest', reg, 2);
          }
        }
      }
      for (let y = 123; y <= 144; y += 1) {
        const f = (144 - y) / 21;
        const ox = sgn < 0 ? -23.0 - f * 3.0 : 22.0 + f * 3.0;
        const inRx = 6.4;
        const inRz = 8.0;
        const outRx = inRx + 1.5;
        const outRz = inRz + 1.5;
        for (let dx = -10; dx <= 10; dx += 1) {
          for (let dz = -11; dz <= 11; dz += 1) {
            const qO = (dx / outRx) ** 2 + (dz / outRz) ** 2;
            const qI = (dx / inRx) ** 2 + (dz / inRz) ** 2;
            if (qO > 1.0 || qI < 1.0) continue;
            const px = Math.round(ox + dx);
            const pz = Math.round(-1.6 + dz);
            if (y >= 123 && y <= 144 && Math.abs(px) <= 21 && pz >= -9 && pz <= 6) continue;
            const cuff = y <= 125;
            this.write(px, y, pz, cuff ? 'silk' : 'fabric', cuff ? t.leaf : t.linen, `upperArm.${side}`, region, cuff ? 2 : 3);
          }
        }
      }
      // Fitted forearm linen cuffs matching herb-dyed tunic palette
      const fRegion = `FOREARM_${side}`;
      for (let y = 96; y <= 109; y += 1) {
        const f = (109 - y) / 13;
        const fx = sgn < 0 ? (-27.8 - f * 1.4) : (26.8 + f * 1.4);
        const fz = -0.2 + f * 2.0;
        const frx = 6.4;
        const frz = 7.4;
        for (let dx = -8; dx <= 8; dx += 1) {
          for (let dz = -9; dz <= 9; dz += 1) {
            const o = (dx / frx) ** 2 + (dz / frz) ** 2;
            const i = (dx / (frx - 1.3)) ** 2 + (dz / (frz - 1.3)) ** 2;
            if (o > 1.0 || i < 1.0) continue;
            const trim = y <= 98 || y >= 108;
            this.write(Math.round(fx + dx), y, Math.round(fz + dz), trim ? 'silk' : 'fabric', trim ? t.leaf : t.linen, `forearm.${side}`, fRegion, 2);
          }
        }
      }
    }
  }

  compileRearTailAndSatchel() {
    const t = this.pal.tones;
    // Flared draped back leaf-apron tail angled clear behind hips/thighs
    for (let y = 80; y <= 96; y += 1) {
      const drop = (96 - y) / 16;
      const halfW = 13 + drop * 4.5;
      const zBack = Math.round(-13 - drop * 3.5);
      for (let x = Math.round(-0.5 - halfW); x <= Math.round(-0.5 + halfW); x += 1) {
        for (let dz = 0; dz < 2; dz += 1) {
          const trim = y <= 82 || Math.abs(x + 0.5) >= halfW - 1.5;
          this.write(x, y, zBack - dz, trim ? 'silk' : 'fabric', trim ? t.leaf : t.linen, 'spine', 'ABDOMEN', 2);
        }
      }
    }

    // Boxy right-hip herb satchel pouch welded directly to outer belt
    for (let y = 96; y <= 104; y += 1) {
      for (let x = 18; x <= 23; x += 1) {
        for (let z = -5; z <= 4; z += 1) {
          const isLid = y >= 102;
          const isClasp = y >= 98 && y <= 100 && x === 23 && Math.abs(z) <= 1;
          if (isClasp) {
            this.write(x, y, z, 'brass', t.brass, 'spine', 'ABDOMEN', 2);
          } else if (isLid) {
            this.write(x, y, z, 'silk', t.leaf, 'spine', 'ABDOMEN', 2);
          } else {
            this.write(x, y, z, 'timber', t.wood, 'spine', 'ABDOMEN', 2);
          }
        }
      }
    }
  }

  parts() {
    const by = new Map();
    for (const v of this.map.values()) {
      if (!by.has(v.bone)) by.set(v.bone, []);
      by.get(v.bone).push(v);
    }
    return [...by.entries()].map(([bone, voxels]) => ({ bone, voxels }));
  }

  grid(lodLevel) {
    const step = lodLevel >= 1 ? 2 : 1;
    const mIdx = new Map(MAT_SET.map((m, i) => [m, i + 1]));
    let mnX = Infinity, mnY = Infinity, mnZ = Infinity;
    let mxX = -Infinity, mxY = -Infinity, mxZ = -Infinity;
    for (const v of this.map.values()) {
      const gx = Math.floor(v.x / step);
      const gy = Math.floor(v.y / step);
      const gz = Math.floor(v.z / step);
      if (gx < mnX) mnX = gx;
      if (gy < mnY) mnY = gy;
      if (gz < mnZ) mnZ = gz;
      if (gx > mxX) mxX = gx;
      if (gy > mxY) mxY = gy;
      if (gz > mxZ) mxZ = gz;
    }
    const g = new VoxelCraftGrid(mxX - mnX + 3, mxY - mnY + 3, mxZ - mnZ + 3, {
      voxelSizeMeters: CELL_M * step,
      materialKeys: MAT_SET,
    });
    for (const v of this.map.values()) {
      g.set(Math.floor(v.x / step) - mnX + 1, Math.floor(v.y / step) - mnY + 1, Math.floor(v.z / step) - mnZ + 1, v.color, mIdx.get(v.material) || 1);
    }
    return g;
  }
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = herbDyePalette(opts);
  const comp = new HerbTunicCompiler(pal);
  comp.compileBody();
  comp.compileShortSleeves();
  comp.compileRearTailAndSatchel();

  const wearable = {
    id: AFT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: CELL_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: comp.parts(),
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel ?? (opts.lod === 1 ? 1 : 0);
  const grid = comp.grid(lodLevel);
  const handle = buildCraftAssetHandle(AFT_ID, grid, {
    lodLevel,
    id: AFT_ID,
    entryId: AFT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  const drawBatches = handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MAT_SET.length;
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches },
    wearable,
    grid,
    materialKeys: MAT_SET,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
