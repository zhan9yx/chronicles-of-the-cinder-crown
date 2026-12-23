/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_mhg_arm_thundermane_cape.js
 * Wave-27A Hero V3 Cloak Backpiece (cape, L4): Thundermane Cape.
 * Storm-indigo beast-pelt mantle with bristling golden thunder-mane collar spikes,
 * brass lightning clasp yoke (y>=133), jagged bolt-notched silhouette drape
 * (cloth: true, z <= -14), and crackling cyan spine rune veins.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CAPE_KEY = 'c6_mhg_arm_thundermane_cape';
const UNIT_M = 0.01;
const MAT_PALETTE = Object.freeze(['fur', 'emissive_rune', 'brass', 'brass', 'fabric']);
const BONE_LIST = Object.freeze(['chest', 'shoulder.L', 'shoulder.R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CAPE_KEY,
  entryId: CAPE_KEY,
  label: 'Thundermane Cape',
  labelZh: '雷鬃披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.036,
  clearanceM: 0.036,
  optTier: 'G-OPT13',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT_M,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: BONE_LIST,
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([Object.freeze({
    id: 'thundermane_storm_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest']),
    pinnedEdge: 'top',
    minClearanceM: 0.025,
    materialId: 'fur',
  })]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function stormSwatches(options) {
  const dp = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const indigo = normalizeHexNumber(dp.primary, 0x263452);
  const gold = normalizeHexNumber(dp.secondary, 0xe3b838);
  const arc = normalizeHexNumber(dp.accent, 0x5ce8ff);
  const brass = normalizeHexNumber(dp.metal, 0xd4a93b);
  return {
    dye: {
      primary: hexNumberToString(indigo),
      secondary: hexNumberToString(gold),
      accent: hexNumberToString(arc),
      metal: hexNumberToString(brass),
    },
    stormVoid: 0x172033,
    stormDark: 0x1f2b44,
    stormMain: indigo,
    stormLift: 0x354870,
    maneDark: 0xb8891f,
    maneGold: gold,
    maneBright: 0xf7d968,
    arcDeep: 0x28b8db,
    arcCore: arc,
    arcWhite: 0xbef8ff,
    ironDark: 0x353944,
    ironStud: 0x585f70,
    brassClasp: brass,
    liningCloth: 0x1c2130,
  };
}

function makeRegistry() {
  const tbl = new Map();
  return {
    write(x, y, z, color, material, bone, region, cloth = false) {
      const ix = Math.round(x);
      const iy = Math.round(y);
      const iz = Math.round(z);
      const node = { x: ix, y: iy, z: iz, color, material, bone, region };
      if (cloth) node.cloth = true;
      tbl.set(`${ix},${iy},${iz}`, node);
    },
    all() {
      return [...tbl.values()];
    },
  };
}

function buildThunderManeYoke(reg, p) {
  // Bristling golden thunder-mane collar rising behind neck/shoulders (strictly clear of body)
  for (let y = 145; y <= 159; y += 1) {
    const f = (y - 145) / 14;
    const rx = 20.0 - f * 4.2;
    const rz = 14.5 - f * 2.2;
    const z0 = -1.5;
    for (let i = 0; i < 120; i += 1) {
      const ang = (i / 120) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      // Open front chest above gorget band
      if (sa > 0.2) continue;
      // Spiky mane crown silhouette above y=147
      const spikeWave = Math.abs(Math.sin(ang * 7.0));
      if (y > 147 && spikeWave < (y - 147) / 12.0) continue;

      const rearSpur = spikeWave * 2.8;
      for (let d = 0; d < 2; d += 1) {
        const vx = Math.round(ca * (rx + rearSpur - d * 0.9));
        const vz = Math.round(z0 + sa * (rz + rearSpur * 0.7 - d * 0.9));
        if (Math.hypot(vx / 8.8, (vz + 2.5) / 6.8) < 1.0) continue;
        if (y === 145 && Math.abs(vx) < 15 && vz > -10) continue;

        const isArcTip = y >= 154 || (y >= 149 && spikeWave > 0.86 && d === 0);
        const mCol = (y + vx) % 4 === 0 ? p.maneBright : (y < 148 ? p.maneDark : p.maneGold);
        reg.write(vx, y, vz, isArcTip ? (y >= 156 ? p.arcWhite : p.arcCore) : mCol, isArcTip ? 'emissive_rune' : 'fur', 'chest', 'BACK', false);
      }
    }
  }
  // Over-shoulder arched mantle bridges (y=146..147) linking front brass clasp to rear mane
  for (const sgn of [-1, 1]) {
    for (let z = -15; z <= 12; z += 1) {
      const bx = sgn * (z > 0 ? 11 : 12);
      const by = (z >= -8 && z <= 6) ? 147 : 144;
      reg.write(bx, by, z, p.maneGold, 'fur', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      reg.write(bx + sgn, by, z, p.maneBright, 'fur', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      reg.write(bx, by + 1, z, p.ironStud, 'brass', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
      if (z === -8 || z === 6) {
        for (let dy = 144; dy <= 147; dy += 1) {
          reg.write(bx, dy, z + (z < 0 ? -1 : 1), p.maneGold, 'fur', 'chest', z < 0 ? 'BACK' : 'CHEST', false);
        }
      }
    }
  }
  // Front brass lightning clasp bar (z=12..13, y=139..142)
  for (let x = -11; x <= 11; x += 1) {
    for (let y = 139; y <= 142; y += 1) {
      const isGem = Math.abs(x) <= 1 && (y === 140 || y === 141);
      const isStud = Math.abs(x) === 7 && y === 140;
      const col = isGem ? p.arcCore : (isStud ? p.ironStud : p.brassClasp);
      const mat = isGem ? 'emissive_rune' : (isStud ? 'brass' : 'brass');
      reg.write(x, y, 12, col, mat, 'chest', 'CHEST', false);
      if (Math.abs(x) <= 5) reg.write(x, y, 13, col, mat, 'chest', 'CHEST', false);
    }
  }
  // Vertical struts connecting front clasp up to over-shoulder bridges
  for (const sgn of [-1, 1]) {
    for (let y = 142; y <= 146; y += 1) {
      reg.write(sgn * 11, y, 12, p.maneGold, 'fur', 'chest', 'CHEST', false);
      reg.write(sgn * 12, y, 12, p.ironDark, 'brass', 'chest', 'CHEST', false);
    }
  }
  // Rear yoke lock bar (z=-14..-15, y=139..146) binding drape cleanly to mane
  for (let x = -18; x <= 18; x += 1) {
    for (let y = 139; y <= 146; y += 1) {
      const col = y >= 144 ? p.maneBright : p.maneGold;
      reg.write(x, y, -14, col, 'fur', 'chest', 'BACK', false);
      reg.write(x, y, -15, y === 143 ? p.ironStud : p.maneDark, y === 143 ? 'brass' : 'fur', 'chest', 'BACK', false);
    }
  }
  // Storm-iron outer shoulder crest tips (shoulder.L / shoulder.R, cleanly outside arm)
  for (const sgn of [-1, 1]) {
    const shBone = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const shReg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    for (let y = 144; y <= 147; y += 1) {
      for (let z = -14; z <= -6; z += 1) {
        const px = sgn * 18;
        reg.write(px, y, z, y === 147 ? p.arcCore : p.maneGold, y === 147 ? 'emissive_rune' : 'fur', shBone, shReg, false);
        if (z <= -10) reg.write(px + sgn, y, z, p.maneBright, 'fur', shBone, shReg, false);
      }
    }
  }
}

function buildLightningDrape(reg, p) {
  // Bolt-notched storm-pelt drape strictly z <= -14, cloth: true, bound to chest (BACK)
  for (let y = 74; y <= 140; y += 1) {
    const prog = (140 - y) / 66;
    const span = 19.5 + prog * 5.8 - (y < 92 ? (92 - y) * 0.45 : 0);
    const zBack = -14.2 - prog * 4.6;
    const mainZig = Math.sin(y * 0.38) * 3.8;
    const sideZig = Math.cos(y * 0.29) * 2.2;

    for (let x = -Math.ceil(span); x <= Math.ceil(span); x += 1) {
      const xn = x / Math.max(1, span);
      // Twin dramatic lightning-bolt bottom cutouts
      let hemCut = 74;
      if (Math.abs(xn) > 0.32 && Math.abs(xn) < 0.72) hemCut = 86;
      else if (Math.abs(xn) <= 0.14) hemCut = 80;
      if (y < hemCut) continue;

      const zRow = Math.round(zBack + xn * xn * 3.6);
      for (let layer = 0; layer < 2; layer += 1) {
        const pz = Math.min(-14, zRow - layer);
        const onCenterBolt = Math.abs(x - mainZig) <= 1.15 && layer === 0;
        const onBranchBolt = y >= 94 && y <= 126 && Math.abs(Math.abs(x) - (10.0 + sideZig)) <= 0.9 && layer === 0;
        const isGoldTrim = Math.abs(Math.abs(x) - span) <= 1.6 || y <= hemCut + 2;

        if (onCenterBolt) {
          reg.write(x, y, pz, (y % 3 === 0) ? p.arcWhite : p.arcCore, 'emissive_rune', 'chest', 'BACK', true);
        } else if (onBranchBolt) {
          reg.write(x, y, pz, p.arcDeep, 'emissive_rune', 'chest', 'BACK', true);
        } else if (isGoldTrim) {
          reg.write(x, y, pz, y <= hemCut + 1 ? p.maneBright : p.maneGold, 'fur', 'chest', 'BACK', true);
        } else {
          const furCol = layer === 1 ? p.liningCloth : ((Math.abs(x) + y * 2) % 6 === 0 ? p.stormLift : ((x + y) % 3 === 0 ? p.stormVoid : p.stormMain));
          const furMat = layer === 1 ? 'fabric' : 'fur';
          reg.write(x, y, pz, furCol, furMat, 'chest', 'BACK', true);
        }
      }
    }
  }
}

function assembleWearable(options = {}) {
  const palette = stormSwatches(options);
  const reg = makeRegistry();
  buildThunderManeYoke(reg, palette);
  buildLightningDrape(reg, palette);

  const grouped = new Map();
  for (const b of BONE_LIST) grouped.set(b, []);
  for (const v of reg.all()) {
    grouped.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const b of BONE_LIST) {
    const voxels = grouped.get(b);
    if (voxels.length > 0) wearableParts.push({ bone: b, voxels });
  }

  return {
    palette,
    wearable: {
      id: CAPE_KEY,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: UNIT_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
      wearableParts,
    },
  };
}

function createGridFromWearable(wearable, lodLevel) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  const list = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      list.push(v);
      minX = Math.min(minX, v.x);
      minY = Math.min(minY, v.y);
      minZ = Math.min(minZ, v.z);
      maxX = Math.max(maxX, v.x);
      maxY = Math.max(maxY, v.y);
      maxZ = Math.max(maxZ, v.z);
    }
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const vg = new VoxelCraftGrid(
    Math.max(4, Math.ceil((maxX - minX + 3) / stride)),
    Math.max(4, Math.ceil((maxY - minY + 3) / stride)),
    Math.max(4, Math.ceil((maxZ - minZ + 3) / stride)),
    { voxelSizeMeters: UNIT_M * stride, materialKeys: MAT_PALETTE }
  );
  for (const v of list) {
    vg.set(
      Math.floor((v.x - minX + 1) / stride),
      Math.floor((v.y - minY + 1) / stride),
      Math.floor((v.z - minZ + 1) / stride),
      v.color,
      Math.max(1, MAT_PALETTE.indexOf(v.material) + 1)
    );
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, palette } = assembleWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = createGridFromWearable(wearable, lodLevel);
  const handle = buildCraftAssetHandle(CAPE_KEY, grid, {
    lodLevel,
    id: CAPE_KEY,
    entryId: CAPE_KEY,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.036,
    clearanceM: 0.036,
    optTier: 'G-OPT13',
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: palette.dye,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
