/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_crimsonmane_lionking_battlecoat.js
 * Wave-27A Iconic Hero V3 Upper Outfit (outer_top, L3): Crimsonmane Crag-Lion Battlecoat.
 * Regally flared slate-grey battlecoat crowned by a blazing layered crimson fur mane ruff,
 * dark forged-metal chest gorget with brass trim, and crag-brass hem embroidery.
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

const COAT_ID = 'c11_mhg_crimsonmane_lionking_battlecoat';
const CELL_M = 0.01;
const COAT_MATS = Object.freeze(['fur', 'fabric', 'forged_metal', 'brass', 'forged_metal']);
const UNCOVERED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const RIG_BONES = Object.freeze([
  'spine', 'chest',
  'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COAT_ID,
  entryId: COAT_ID,
  label: 'Crimsonmane Crag-Lion Battlecoat',
  labelZh: '赤鬃狮王战袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: RIG_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: UNCOVERED,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'trim']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildCoatPalette(cfg) {
  const src = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const coat = normalizeHexNumber(src.primary, 0x484b52);
  const mane = normalizeHexNumber(src.secondary, 0xb22a20);
  const brass = normalizeHexNumber(src.accent, 0xd19f42);
  const metal = normalizeHexNumber(src.metal, 0x2d323a);
  const sash = normalizeHexNumber(src.trim, 0x5c3624);
  return {
    primary: hexNumberToString(coat),
    secondary: hexNumberToString(mane),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(metal),
    trim: hexNumberToString(sash),
    hex: {
      coat,
      coatDark: scaleLinearHex(coat, 0.7),
      coatLit: scaleLinearHex(coat, 1.2),
      mane,
      maneFlare: 0xdc4c2a,
      maneDeep: scaleLinearHex(mane, 0.65),
      brass,
      brassBright: 0xe6bf68,
      metal,
      ironEdge: 0x4e5560,
      sash,
      lining: 0x7c1f1a,
    },
  };
}

class LionBattlecoatComposer {
  constructor(palette) {
    this.hex = palette.hex;
    this.cells = new Map();
    this.centerX = -0.5;
    this.centerZ = -0.5;
  }

  plot(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 86 || iy > 152 || Math.abs(ix) > 40 || Math.abs(iz) > 22) return;
    if (iy <= 91 && iz >= 7 && Math.abs(ix) <= 17) return;
    if (iy === 92 && iz >= 8 && Math.abs(ix) >= 10) return;
    if (bone === 'chest') {
      if (iy >= 130 && iy <= 133 && iz <= -9 && Math.abs(ix) >= 18) return;
      if (iy >= 116 && iy <= 144 && iz >= -11 && iz <= 6) {
        if (ix <= -20 && ix >= -31) return;
        if (ix >= 20 && ix <= 30) return;
      }
      if (iy >= 116 && iy <= 144 && iz >= -9 && iz <= 6) {
        if (ix <= -16 && ix >= -31) return;
        if (ix >= 15 && ix <= 30) return;
      }
      if (iy >= 136 && iy <= 143 && iz >= -10 && iz <= -6 && Math.abs(ix) <= 17) return;
    }
    if (bone === 'shoulder.L' || bone === 'shoulder.R') {
      if (iy >= 138 && iy <= 144 && iz >= -8 && iz <= 5) {
        if (ix <= -16 && ix >= -26) return;
        if (ix >= 15 && ix <= 25) return;
      }
    }
    if (bone === 'upperArm.L' || bone === 'upperArm.R') {
      if (iy >= 139 && iy <= 143 && iz >= -7 && iz <= 4 && Math.abs(ix) <= 25) return;
      if (iy >= 139 && iy <= 141 && Math.abs(ix) <= 23 && (iz >= 4 || iz <= -7)) return;
      if (iy >= 112 && iy <= 138 && iz >= -8 && iz <= 4) {
        if (ix <= -18 && ix >= -24) return;
        if (ix >= 17 && ix <= 24) return;
      }
    }
    if (bone === 'forearm.L' || bone === 'forearm.R') {
      if (iy === 112 && iz <= -5) return;
      if (iy >= 106 && iy <= 112 && iz >= -6 && iz <= 2) {
        if (ix <= -23 && ix >= -27) return;
        if (ix >= 23 && ix <= 27) return;
      }
    }
    this.cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  }

  sculptBodyShell() {
    for (let y = 86; y <= 145; y += 1) {
      const lower = y <= 98;
      const belt = y >= 99 && y <= 103;
      const upper = y >= 134;

      let rx = 21.0;
      let rzF = 13.0;
      let rzB = 13.8;
      if (lower) {
        const drop = (98 - y) / 12;
        rx = 20.0 + drop * 1.8;
        rzF = 11.8 + drop * 1.5;
        rzB = 12.8 + drop * 1.6;
      } else if (belt) {
        rx = 19.2;
        rzF = 11.4;
        rzB = 12.4;
      } else if (upper) {
        const rise = (y - 134) / 11;
        rx = 21.8 - rise * 4.4;
        rzF = 12.8 - rise * 3.0;
        rzB = 13.6 - rise * 2.0;
      } else {
        const t = (y - 104) / 30;
        rx = 19.6 + t * 2.4;
        rzF = 11.4 + t * 1.6;
        rzB = 12.4 + t * 1.4;
      }

      const bone = y <= 115 ? 'spine' : 'chest';
      const count = Math.ceil((2 * Math.PI * rx) / 0.5);
      for (let i = 0; i < count; i += 1) {
        const phi = (i / count) * Math.PI * 2;
        const cx = Math.cos(phi);
        const cz = Math.sin(phi);

        // Split lower coat tails clear of step-pose thighs
        if (lower && y <= 96 && Math.abs(cz) <= 0.45) continue;
        if (lower && y <= 94 && cz > 0.62 && Math.abs(cx) <= 0.36) continue;
        if (lower && y <= 92 && cz < -0.62 && Math.abs(cx) <= 0.24) continue;

        // Open collar front neck opening
        if (y >= 136 && cz > 0.58 && Math.abs(cx) < 0.32 + (y - 136) * 0.03) continue;
        if (y >= 143 && cz > 0.42 && Math.abs(cx) < 0.55) continue;

        // Armhole openings
        if (y >= 125 && y <= 139 && Math.abs(cx) > 0.84 && Math.abs(cz) < 0.52) continue;

        for (let d = 0; d < 2; d += 1) {
          const rz = cz >= 0 ? rzF : rzB;
          const x = Math.round(this.centerX + cx * (rx + d));
          const z = Math.round(this.centerZ + cz * (rz + d));
          const region = y <= 115 ? 'ABDOMEN' : (z < -1 ? 'BACK' : 'CHEST');

          if (y >= 138 && d === 0 && cz > 0.1) {
            this.plot(x, y, z, this.hex.lining, 'fabric', bone, region);
            continue;
          }
          if (belt) {
            const clasp = cz > 0.78 && Math.abs(x - this.centerX) <= 3.0;
            this.plot(x, y, z, clasp ? (y === 101 ? this.hex.brassBright : this.hex.brass) : this.hex.sash, clasp ? 'brass' : 'fabric', bone, region);
            continue;
          }
          // Cracked-rock brass hem border
          if (lower && y <= 89) {
            const crack = Math.sin(phi * 14 + y * 0.85) > 0.1;
            this.plot(x, y, z, crack ? this.hex.brass : this.hex.coatDark, crack ? 'brass' : 'fabric', bone, region);
            continue;
          }
          // Vertical gold-piped coat front lapels
          if (!lower && cz > 0.72 && Math.abs(Math.abs(x - this.centerX) - 3.6) <= 1.0 && y < 138) {
            this.plot(x, y, z, this.hex.brass, 'brass', bone, region);
            continue;
          }
          const col = cz < -0.25 ? this.hex.coatDark : ((x + y) % 9 === 0 && d === 1 ? this.hex.coatLit : this.hex.coat);
          this.plot(x, y, z, col, 'fabric', bone, region);
        }
      }
    }
  }

  forgeGorget() {
    for (let y = 128; y <= 138; y += 1) {
      for (let x = -9; x <= 8; x += 1) {
        const edge = y === 128 || y === 138 || x <= -8 || x >= 7;
        const archCut = y >= 135 && Math.abs(x + 0.5) <= 3.5;
        if (archCut) continue;
        const z = 12 + (Math.abs(x + 0.5) < 4.5 ? 1 : 0);
        this.plot(x, y, z, edge ? this.hex.brass : (y === 133 ? this.hex.ironEdge : this.hex.metal), edge ? 'brass' : 'forged_metal', 'chest', 'CHEST');
      }
    }
  }

  weaveManeRuff() {
    for (let y = 131; y <= 148; y += 1) {
      const f = (y - 131) / 17;
      const rx = 22.8 - f * 4.5;
      const rz = 15.6 - f * 3.0;
      const samples = Math.ceil((2 * Math.PI * (rx + 2)) / 0.55);
      for (let s = 0; s < samples; s += 1) {
        const a = (s / samples) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        // Keep front face & throat open so gorget reads cleanly
        if (sa > 0.35) continue;
        const tuft = Math.sin(a * 11 + y * 0.5) * 1.4 + Math.cos(a * 7 - y * 0.35) * 0.8;
        if (y < 135 && tuft < -0.1) continue;
        for (let w = 0; w <= 2; w += 1) {
          const px = Math.round(this.centerX + ca * (rx + tuft + w));
          const pz = Math.round(this.centerZ + sa * (rz + tuft * 0.75 + w));
          // Ensure clearance from neck and head
          if (y >= 145 && pz > -9) continue;
          const bone = Math.abs(px) >= 18 && y >= 139 && y <= 144 ? (px < 0 ? 'shoulder.L' : 'shoulder.R') : 'chest';
          const region = bone === 'chest' ? 'BACK' : (px < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R');
          const c = tuft > 1.0 ? this.hex.maneFlare : (sa < -0.55 && w > 0 ? this.hex.maneDeep : this.hex.mane);
          this.plot(px, y, pz, c, 'fur', bone, region);
        }
      }
    }
  }

  buildArmsAndCuffs() {
    for (const sgn of [-1, 1]) {
      const isL = sgn < 0;
      const shBone = isL ? 'shoulder.L' : 'shoulder.R';
      const uaBone = isL ? 'upperArm.L' : 'upperArm.R';
      const faBone = isL ? 'forearm.L' : 'forearm.R';
      const uaReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
      const faReg = isL ? 'FOREARM_L' : 'FOREARM_R';
      const originX = isL ? -0.5 : 0.5;

      // Crimson fur pauldron cap over shoulder joint
      for (let y = 141; y <= 146; y += 1) {
        for (let z = -9; z <= 6; z += 1) {
          const xMin = isL ? -23 : 16;
          const xMax = isL ? -17 : 22;
          for (let x = xMin; x <= xMax; x += 1) {
            if (y <= 144 && z >= -7 && z <= 4 && Math.abs(x) <= 21) continue;
            if (y <= 144 && Math.abs(x) <= 18 && z >= -8 && z <= 5) continue;
            const flare = (x + y + z) % 3 === 0;
            this.plot(x, y, z, flare ? this.hex.maneFlare : this.hex.mane, 'fur', shBone, uaReg);
          }
        }
      }

      // Upper arm battlecoat sleeve
      for (let y = 113; y <= 140; y += 1) {
        const f = (140 - y) / 27;
        const ax = originX + sgn * (23.8 + f * 3.8);
        const az = -2.0;
        const rx = 6.2 + (1 - f) * 0.4;
        const rz = 7.4;
        for (let k = 0; k < 36; k += 1) {
          const th = (k / 36) * Math.PI * 2;
          const px = Math.round(ax + Math.cos(th) * rx);
          const pz = Math.round(az + Math.sin(th) * rz);
          if (Math.abs(px) <= 21 && y >= 120 && y <= 139) continue;
          if (Math.abs(px) <= 22 && y <= 122) continue;
          const seam = Math.abs(Math.sin(th)) < 0.16 && Math.cos(th) * sgn > 0;
          this.plot(px, y, pz, seam ? this.hex.brass : (y % 4 === 0 ? this.hex.coatLit : this.hex.coat), seam ? 'brass' : 'fabric', uaBone, uaReg);
        }
      }

      // Heavy iron & brass bracer cuff
      for (let y = 95; y <= 112; y += 1) {
        const f = (112 - y) / 17;
        const ax = originX + sgn * (28.5 + f * 1.8);
        const az = -0.2 + f * 2.5;
        const rx = 6.4;
        const rz = 7.2;
        for (let k = 0; k < 34; k += 1) {
          const th = (k / 34) * Math.PI * 2;
          const px = Math.round(ax + Math.cos(th) * rx);
          const pz = Math.round(az + Math.sin(th) * rz);
          const rim = y <= 97 || y >= 111;
          this.plot(px, y, pz, rim ? this.hex.brassBright : (y % 3 === 0 ? this.hex.ironEdge : this.hex.metal), rim ? 'brass' : 'forged_metal', faBone, faReg);
        }
      }
    }
  }

  finalize() {
    const groups = new Map();
    for (const v of this.cells.values()) {
      let arr = groups.get(v.bone);
      if (!arr) {
        arr = [];
        groups.set(v.bone, arr);
      }
      arr.push(v);
    }
    const wearableParts = [];
    for (const bone of RIG_BONES) {
      const voxels = groups.get(bone);
      if (voxels && voxels.length > 0) wearableParts.push({ bone, voxels });
    }
    return {
      id: COAT_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: CELL_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    };
  }
}

function buildDisplayGrid(wearable, lodLevel) {
  const lut = new Map();
  COAT_MATS.forEach((key, idx) => lut.set(key, idx + 1));
  const g = new VoxelCraftGrid(84, 72, 48, { voxelSizeMeters: CELL_M, materialKeys: COAT_MATS });
  const skip = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (skip && ((v.x + v.y + v.z) & 1)) continue;
      const gx = v.x + 42;
      const gy = v.y - 84;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 84 && gy >= 0 && gy < 72 && gz >= 0 && gz < 48) {
        g.set(gx, gy, gz, v.color, lut.get(v.material) || 1);
      }
    }
  }
  return g;
}

export function buildVisual(opts = {}) {
  const options = opts && typeof opts === 'object' ? opts : {};
  const palette = buildCoatPalette(options);
  const composer = new LionBattlecoatComposer(palette);
  composer.sculptBodyShell();
  composer.forgeGorget();
  composer.weaveManeRuff();
  composer.buildArmsAndCuffs();
  const wearable = composer.finalize();

  if (options.mode === 'wearable') return wearable;

  const lodLevel = options.lodLevel ?? options.lod ?? 0;
  const grid = buildDisplayGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(COAT_ID, grid, {
    lodLevel,
    id: COAT_ID,
    entryId: COAT_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: COAT_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
