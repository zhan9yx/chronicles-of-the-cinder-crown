/**
 * @file src/content/packs/wardrobe/wave15a_v2/c4_ms_garment_tourney_champion_plate_cuirass.js
 * Wave-27D Hero Wearable V3 (upper_outfit / armor_chest, L3): Tourney Champion Plate Cuirass.
 * Gothic fluted burnished steel breastplate with gilded morningstar sunburst crest,
 * articulated fauld skirt lames, gorget collar, winged pauldrons, and rerebrace guards.
 * Zero three imports. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const CUIRASS_ID = 'c4_ms_garment_tourney_champion_plate_cuirass';
const PLATE_VS = 0.01;
const PLATE_MATS = Object.freeze(['forged_metal', 'brass', 'fabric', 'silk']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CUIRASS_ID,
  entryId: CUIRASS_ID,
  label: 'Tourney Champion Plate Cuirass',
  labelZh: '竞技冠军礼仪板甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'armor_chest',
  mountSlots: Object.freeze(['armor_chest']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.032,
  clearanceM: 0.032,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: PLATE_VS,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/cultures/morningstar_harvest_tourney/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePlatePalette(options) {
  const s = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const steel = normalizeHexNumber(s.primary, 0x9aa6b5);
  const crimson = normalizeHexNumber(s.secondary, 0x8e2228);
  const gold = normalizeHexNumber(s.metal, 0xd9a93f);
  const strap = normalizeHexNumber(s.accent, 0x4b2f20);
  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(crimson),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    steelRamp: [0x6e7885, 0x828e9e, steel, 0xb8c3d0],
    brassRamp: [0xa67b24, 0xc29232, gold, 0xedca6a],
    fabricRamp: [0x362015, strap, 0x623f2c],
    silkRamp: [0x69181c, crimson, 0xb03037],
  };
}

class ArmorerShell {
  constructor(palette) {
    this.pal = palette;
    this.voxels = new Map();
  }

  static tone(ramp, x, y, z, cell = 3) {
    const qx = Math.floor(x / cell);
    const qy = Math.floor(y / cell);
    const qz = Math.floor(z / cell);
    return ramp[Math.abs(qx * 31 + qy * 17 + qz * 43) % ramp.length];
  }

  stamp(x, y, z, material, ramp, bone, region, cell = 3) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    this.voxels.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: ArmorerShell.tone(ramp, ix, iy, iz, cell),
      material,
      bone,
      region,
    });
  }

  breastplateProfile(y) {
    if (y < 103) {
      const f = (103 - y) / 14;
      const lameOut = (y % 4 === 0) ? 1.0 : 0.0;
      return { rx: 20.6 + f * 3.8 + lameOut, rz: 13.8 + f * 2.6 + lameOut * 0.6, wall: 2.0 };
    }
    if (y <= 111) {
      return { rx: 19.6, rz: 13.0, wall: 2.1 };
    }
    if (y >= 141) {
      const f = (y - 141) / 8;
      return { rx: 23.0 - f * 9.0, rz: 15.2 - f * 4.8, wall: 2.5 };
    }
    const f = (y - 111) / 30;
    const arch = Math.sin(f * Math.PI * 0.78);
    return { rx: 20.2 + arch * 3.6, rz: 13.4 + arch * 3.0, wall: 2.1 };
  }

  forgeTorso() {
    const cx = -0.5;
    const cz = -1.0;
    for (let y = 93; y <= 149; y += 1) {
      const { rx, rz, wall } = this.breastplateProfile(y);
      for (let z = Math.floor(cz - rz - 4); z <= Math.ceil(cz + rz + 4); z += 1) {
        for (let x = Math.floor(cx - rx - 2); x <= Math.ceil(cx + rx + 2); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const keel = dz > 4 && y >= 112 && y <= 140 ? Math.max(0, 2.2 - Math.abs(dx) * 0.25) : 0;
          const qOut = (dx / rx) ** 2 + (dz / (rz + keel)) ** 2;
          const qIn = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
          if (qOut > 1.0 || qIn < 1.0) continue;

          if (y >= 144 && Math.hypot(dx, z + 2.2) < 8.4) continue;
          if (y >= 112 && y <= 142 && Math.abs(dx) > rx - 5.6 && z >= -10 && z <= 7) continue;
          // Clear shoulder.L / shoulder.R envelope
          if (y >= 138 && y <= 145 && ((x <= -15 && x >= -21) || (x >= 14 && x <= 20)) && z >= -9 && z <= 6) continue;

          const bone = y < 116 ? 'spine' : 'chest';
          const region = bone === 'spine' ? 'ABDOMEN' : (dz < 0 ? 'BACK' : 'CHEST');

          const gorget = y >= 143;
          const waistBelt = y >= 104 && y <= 108;
          const sunburst = dz > 7 && y >= 120 && y <= 136 && (
            Math.hypot(dx, y - 128) <= 4.2 ||
            (Math.abs(dx) <= 1.2 && Math.abs(y - 128) <= 7.8) ||
            (Math.abs(y - 128) <= 1.2 && Math.abs(dx) <= 7.8)
          );
          const lameTrim = y < 103 && y % 4 === 1;
          const crimHem = y === 93 || y === 94;
          const flute = y >= 112 && y <= 140 && Math.abs(dx) > 4 && Math.abs(dx) % 4 === 0;

          if (sunburst || gorget || lameTrim) {
            this.stamp(x, y, z, 'brass', this.pal.brassRamp, bone, region, 2);
          } else if (waistBelt) {
            const buckle = dz > 9 && Math.abs(dx) <= 2.4;
            this.stamp(x, y, z, buckle ? 'brass' : 'fabric', buckle ? this.pal.brassRamp : this.pal.fabricRamp, bone, region, 2);
          } else if (crimHem) {
            this.stamp(x, y, z, 'silk', this.pal.silkRamp, bone, region, 2);
          } else {
            const ramp = flute ? [0x606975, 0x727d8c, 0x8590a0] : this.pal.steelRamp;
            this.stamp(x, y, z, 'forged_metal', ramp, bone, region, 3);
          }
        }
      }
    }
  }

  forgePauldronsAndRerebraces() {
    for (const sgn of [-1, 1]) {
      const side = sgn < 0 ? 'L' : 'R';
      const region = `UPPER_ARM_${side}`;
      const baseX = sgn < 0 ? -23.6 : 22.6;
      const cz = -1.6;

      // Over-the-shoulder bridge keeping torso + pauldron 26-connected above shoulder bone
      for (let y = 145; y <= 147; y += 1) {
        for (let z = -6; z <= 3; z += 1) {
          for (let k = 14; k <= 25; k += 1) {
            const px = sgn < 0 ? -k : k - 1;
            this.stamp(px, y, z, y === 147 ? 'brass' : 'forged_metal', y === 147 ? this.pal.brassRamp : this.pal.steelRamp, 'chest', z < 0 ? 'BACK' : 'CHEST', 2);
          }
        }
      }

      // Multi-lame winged pauldron cap wrapping shoulder and outer upper arm
      for (let y = 122; y <= 145; y += 1) {
        const f = (145 - y) / 23;
        const capX = baseX + sgn * f * 4.5;
        const inRx = 6.6 + (y >= 134 ? 0.6 : 0) - f * 0.4;
        const inRz = 8.4 - f * 0.6;
        const outRx = inRx + 1.8;
        const outRz = inRz + 1.8;
        for (let dx = -10; dx <= 10; dx += 1) {
          for (let dz = -11; dz <= 11; dz += 1) {
            const dOut = (dx / outRx) ** 2 + (dz / outRz) ** 2;
            const dIn = (dx / inRx) ** 2 + (dz / inRz) ** 2;
            if (dOut > 1.0 || dIn < 1.0) continue;
            if (y < 140 && sgn * dx < -2.6) continue;
            const px = Math.round(capX + dx);
            const pz = Math.round(cz + dz);
            if (y >= 138 && y <= 145 && Math.abs(px) <= 22 && pz >= -10 && pz <= 7) continue;
            if (y >= 143 && sgn * px <= 24 && pz >= -7 && pz <= 4) continue;
            if (y >= 122 && y <= 140 && Math.abs(px) <= 21 && pz >= -10 && pz <= 7) continue;
            const isGoldEdge = y === 122 || y === 131 || y === 138 || y === 145;
            if (isGoldEdge) {
              this.stamp(px, y, pz, 'brass', this.pal.brassRamp, `upperArm.${side}`, region, 2);
            } else {
              this.stamp(px, y, pz, 'forged_metal', this.pal.steelRamp, `upperArm.${side}`, region, 3);
            }
          }
        }
      }

      // Fluted crimson & brass pauldron crest fin
      for (let k = 0; k <= 7; k += 1) {
        const fx = Math.round(baseX + sgn * (3.0 + k * 0.8));
        const fy = Math.round(146 + Math.sin((k / 7) * Math.PI) * 3.0);
        for (let dz = -4; dz <= 4; dz += 1) {
          const pz = cz + dz;
          this.stamp(fx, fy - 1, pz, 'forged_metal', this.pal.steelRamp, `upperArm.${side}`, region, 2);
          const isRim = Math.abs(dz) === 4 || k === 0 || k === 7;
          this.stamp(fx, fy, pz, isRim ? 'brass' : 'silk', isRim ? this.pal.brassRamp : this.pal.silkRamp, `upperArm.${side}`, region, 2);
        }
      }
    }
  }

  toWearableParts() {
    const groups = new Map();
    for (const v of this.voxels.values()) {
      let arr = groups.get(v.bone);
      if (!arr) {
        arr = [];
        groups.set(v.bone, arr);
      }
      arr.push(v);
    }
    return Array.from(groups, ([bone, voxels]) => ({ bone, voxels }));
  }

  toCraftGrid(lodLevel) {
    const step = lodLevel >= 1 ? 2 : 1;
    const vs = PLATE_VS * step;
    const indexByMat = new Map(PLATE_MATS.map((m, i) => [m, i + 1]));
    let loX = Infinity;
    let loY = Infinity;
    let loZ = Infinity;
    let hiX = -Infinity;
    let hiY = -Infinity;
    let hiZ = -Infinity;
    for (const v of this.voxels.values()) {
      const x = Math.floor(v.x / step);
      const y = Math.floor(v.y / step);
      const z = Math.floor(v.z / step);
      if (x < loX) loX = x;
      if (y < loY) loY = y;
      if (z < loZ) loZ = z;
      if (x > hiX) hiX = x;
      if (y > hiY) hiY = y;
      if (z > hiZ) hiZ = z;
    }
    const grid = new VoxelCraftGrid(hiX - loX + 3, hiY - loY + 3, hiZ - loZ + 3, {
      voxelSizeMeters: vs,
      materialKeys: PLATE_MATS,
    });
    for (const v of this.voxels.values()) {
      grid.set(
        Math.floor(v.x / step) - loX + 1,
        Math.floor(v.y / step) - loY + 1,
        Math.floor(v.z / step) - loZ + 1,
        v.color,
        indexByMat.get(v.material) || 1
      );
    }
    return grid;
  }
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const pal = resolvePlatePalette(opts);
  const shell = new ArmorerShell(pal);
  shell.forgeTorso();
  shell.forgePauldronsAndRerebraces();

  const wearable = {
    id: CUIRASS_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: PLATE_VS,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'armor_chest',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: shell.toWearableParts(),
  };
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel ?? (opts.lod === 1 ? 1 : 0);
  const grid = shell.toCraftGrid(lodLevel);
  const handle = buildCraftAssetHandle(CUIRASS_ID, grid, {
    lodLevel,
    id: CUIRASS_ID,
    entryId: CUIRASS_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'armor_chest',
    mountSlots: ['armor_chest'],
    layer: 3,
    shellOffsetMeters: 0.032,
    clearanceM: 0.032,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PLATE_VS },
  });
  const drawBatches = handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? PLATE_MATS.length;
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches },
    wearable,
    grid,
    materialKeys: PLATE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: PLATE_VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: PLATE_VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
