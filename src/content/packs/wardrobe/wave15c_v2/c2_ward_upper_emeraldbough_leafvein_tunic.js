/**
 * @file src/content/packs/wardrobe/wave15c_v2/c2_ward_upper_emeraldbough_leafvein_tunic.js
 * Wave-27A Hero V3 Upper Outfit (L2): Emeraldbough Leafvein Tunic.
 * Woodland cinched-waist tunic with scalloped 6-petal leaf hem, bark belt,
 * silver-sage branching leaf-vein embroidery, open V-neck lining, and petal shoulder caps.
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

const TUNIC_ID = 'c2_ward_upper_emeraldbough_leafvein_tunic';
const STEP_M = 0.01;
const LAYER_LVL = 2;
const GAP_M = 0.022;
const LEAF_MATS = Object.freeze(['silk', 'fabric', 'foliage', 'brass']);
const PROTECTED_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: TUNIC_ID,
  entryId: TUNIC_ID,
  label: 'Emeraldbough Leafvein Tunic',
  labelZh: '翠环叶脉银丝束腰长衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: LAYER_LVL,
  layerToken: 'L2',
  shellOffsetMeters: GAP_M,
  clearanceM: GAP_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'PELVIS', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECTED_REGIONS,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(hex, ratio) {
  return scaleLinearHex(hex, ratio);
}

function woodlandColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const emerald = normalizeHexNumber(s.primary, 0x1e6a49);
  const fern = normalizeHexNumber(s.secondary, 0x3c9163);
  const sage = normalizeHexNumber(s.accent, 0xcfe0d8);
  const goldLeaf = normalizeHexNumber(s.metal, 0xd6b35e);
  return {
    primary: hexNumberToString(emerald),
    secondary: hexNumberToString(fern),
    accent: hexNumberToString(sage),
    metal: hexNumberToString(goldLeaf),
    t: {
      emerald,
      emeraldHi: shadeHex(emerald, 1.24),
      emeraldDk: shadeHex(emerald, 0.70),
      emeraldDeep: shadeHex(emerald, 0.54),
      fern,
      fernHi: shadeHex(fern, 1.18),
      sage,
      sageDk: shadeHex(sage, 0.80),
      bark: 0x523824,
      barkDk: 0x3b2718,
      goldLeaf,
      goldDk: shadeHex(goldLeaf, 0.72),
    },
  };
}

function isBotanicalVein(dx, y) {
  const ax = Math.abs(dx);
  if (y < 116 || y > 138) return false;
  if (ax <= 0.9) return true;
  const band = (y - 116) % 7;
  return ax >= 1.5 && ax <= 10.5 && Math.abs(band - (ax * 0.65) % 7) <= 0.75;
}

class LeafSculptor {
  constructor() {
    this.cells = new Map();
  }

  plot(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  }

  leafRing(y, rx, rz, cz, thick, exp, bone, pickRegion, shader) {
    const cx = -0.5;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const o = (Math.abs(dx) / rx) ** exp + (Math.abs(dz) / rz) ** exp;
        const irx = Math.max(2, rx - thick);
        const irz = Math.max(2, rz - thick);
        const i = (Math.abs(dx) / irx) ** exp + (Math.abs(dz) / irz) ** exp;
        if (o > 1.0 || i < 1.0) continue;
        const out = shader(dx, dz, x, y, z, i, o);
        if (out) this.plot(x, y, z, out.color, out.material, bone, pickRegion(dz));
      }
    }
  }
}

function sculptBotanicalTorso(sc, pal) {
  const t = pal.t;

  // Pelvis scalloped 6-petal leaf skirt (y=80..98)
  for (let y = 80; y <= 98; y += 1) {
    const f = (98 - y) / 18;
    const rx = 18.8 + f * 3.0;
    const rz = 11.4 + f * 2.0;
    sc.leafRing(y, rx, rz, -1.0, 1.5, 2.8, 'pelvis', () => 'PELVIS', (dx, dz, x, yy) => {
      if (yy <= 92 && dz > 1.5 && dx > 0) return null;
      const ang = Math.atan2(dz, dx);
      const petalFloor = 80 + Math.round((Math.sin(ang * 6.0) * 0.5 + 0.5) * 6.5);
      if (yy < petalFloor) return null;
      if (yy === petalFloor) return { color: t.sage, material: 'fabric' };
      if (yy === petalFloor + 1) return { color: t.fernHi, material: 'foliage' };
      const rib = Math.abs(Math.sin(ang * 6.0)) < 0.14;
      if (rib) return { color: t.fern, material: 'foliage' };
      return { color: dz < 0 ? t.emeraldDk : ((x ^ yy) & 3) === 0 ? t.emeraldHi : t.emerald, material: 'silk' };
    });
  }

  // Cinched waist bark belt & woodland midriff (y=99..115)
  for (let y = 99; y <= 115; y += 1) {
    const isBelt = y >= 99 && y <= 103;
    const f = (y - 99) / 16;
    const rx = 17.8 + f * 1.4;
    const rz = 11.4 + f * 0.9;
    sc.leafRing(y, rx, rz, -1.0, 1.5, 2.8, 'spine', () => 'ABDOMEN', (dx, dz, x, yy) => {
      if (isBelt) {
        const clasp = dz > 4 && Math.abs(dx) <= 2.4 && yy >= 100 && yy <= 102;
        if (clasp) return { color: Math.abs(dx) < 1 ? t.goldLeaf : t.sage, material: Math.abs(dx) < 1 ? 'brass' : 'fabric' };
        return { color: ((x + yy) & 1) === 0 ? t.bark : t.barkDk, material: 'fabric' };
      }
      const vine = Math.abs(dx) <= 1.0 && dz > 3;
      if (vine) return { color: yy % 2 === 0 ? t.sage : t.fernHi, material: 'foliage' };
      return { color: dz < 0 ? t.emeraldDk : t.emerald, material: 'silk' };
    });
  }

  // Chest leaf-vein embroidered bodice & open V-neck collar (y=116..150)
  for (let y = 116; y <= 150; y += 1) {
    let rx = 21.2;
    let rz = 13.4;
    let cz = -0.8;
    let thick = 1.6;
    let exp = 2.8;
    if (y <= 122) {
      const f = (y - 116) / 6;
      rx = 19.4 + f * 1.6;
      rz = 12.0 + f * 1.2;
    } else if (y <= 136) {
      rx = 21.4;
      rz = 13.6;
    } else if (y <= 143) {
      const f = (y - 136) / 7;
      rx = 21.4 * (1 - f) + 17.6 * f;
      rz = 13.6 * (1 - f) + 11.4 * f;
      cz = -0.8 - f * 0.8;
      thick = 1.6;
    } else if (y <= 145) {
      const f = (y - 143) / 2;
      rx = 17.6 * (1 - f) + 12.8 * f;
      rz = 11.4 * (1 - f) + 8.6 * f;
      cz = -1.6 - f * 1.0;
      thick = 1.5;
    } else {
      rx = 11.6;
      rz = 7.4;
      cz = -3.4;
      thick = 1.4;
      exp = 2.2;
    }
    sc.leafRing(y, rx, rz, cz, thick, exp, 'chest', (dz) => (dz < 0 ? 'BACK' : 'CHEST'), (dx, dz, x, yy, z, i) => {
      if (yy >= 140 && dz > 1 && Math.abs(dx) < (yy - 139) * 1.0 + 2.8) return null;
      if (yy <= 147 && yy >= 143 && dz > -7.0 && dz < 6.2 && Math.abs(dx) < 18.5) return null;
      if (yy >= 119 && yy <= 145 && Math.abs(dx) >= rx - 3.6 && Math.abs(dz) <= 7.8) return null;
      if (yy >= 146 && i < 1.32) return { color: yy === 150 ? t.sage : t.sageDk, material: 'silk' };
      if (yy === 150) return { color: t.goldLeaf, material: 'brass' };
      if (isBotanicalVein(dx, yy)) {
        return { color: dz > 0 ? t.sage : t.fernHi, material: dz > 0 ? 'fabric' : 'foliage' };
      }
      return { color: dz < 0 ? (yy % 4 === 0 ? t.emeraldDeep : t.emeraldDk) : t.emerald, material: 'silk' };
    });
  }
}

function sculptPetalSleeves(sc, pal) {
  const t = pal.t;
  for (const sgn of [-1, 1]) {
    const sh = sgn < 0 ? 'shoulder.L' : 'shoulder.R';
    const ua = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const fa = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const rU = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const rF = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';

    // Layered double-petal shoulder leaf caps (shoulder.L/R)
    for (let y = 144; y <= 147; y += 1) {
      const xSpan = y >= 146
        ? (sgn < 0 ? [-22, -13] : [12, 21])
        : y === 145
          ? (sgn < 0 ? [-24, -15] : [14, 23])
          : (sgn < 0 ? [-26, -24] : [23, 25]);
      for (let x = xSpan[0]; x <= xSpan[1]; x += 1) {
        for (let z = -10; z <= 6; z += 1) {
          if (y === 144 && Math.abs(x) <= 22 && z >= -7 && z <= 4) continue;
          const rim = y === 144 || z === -10 || z === 6;
          sc.plot(x, y, z, rim ? t.sage : (y % 2 === 0 ? t.fernHi : t.fern), rim ? 'fabric' : 'foliage', sh, rU);
        }
      }
    }
    // Bridge petal cap cleanly into rear chest yoke and upperArm sleeve
    for (let y = 138; y <= 145; y += 1) {
      const bx = sgn < 0 ? -25 : 24;
      sc.plot(bx, y, -8, t.fern, 'foliage', ua, rU);
      sc.plot(bx, y, 5, t.fern, 'foliage', ua, rU);
    }
    // Connect rear chest yoke top cleanly to shoulder inner edge
    for (let y = 144; y <= 146; y += 1) {
      const bx0 = sgn < 0 ? -19 : 11;
      const bx1 = sgn < 0 ? -12 : 18;
      for (let x = bx0; x <= bx1; x += 1) sc.plot(x, y, -10, t.emeraldDk, 'silk', 'chest', 'BACK');
    }

    // Fitted upper-arm emerald sleeves (upperArm.L/R)
    for (let y = 112; y <= 138; y += 1) {
      const f = (138 - y) / 26;
      const cx = sgn < 0 ? -23.0 - f * 4.0 : 22.0 + f * 4.0;
      const cz = -1.8 - f * 0.5;
      const rx = 7.0;
      const rz = 8.0;
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d > 1.0 || d < 0.72) continue;
          if (sgn < 0 && x > -24 && y >= 120 && y <= 138) continue;
          if (sgn > 0 && x < 23 && y >= 120 && y <= 138) continue;
          if (y <= 119 && sgn < 0 && x > -29) continue;
          if (y <= 119 && sgn > 0 && x < 28) continue;
          const stripe = Math.abs(dz) < 1.0 && y % 3 === 0;
          sc.plot(
            x, y, z,
            stripe ? t.sage : (y > 128 ? t.fern : t.emerald),
            stripe ? 'fabric' : 'silk',
            ua, rU
          );
        }
      }
    }

    // Flared leaf-cuff forearm sleeves (forearm.L/R)
    for (let y = 95; y <= 111; y += 1) {
      const f = (111 - y) / 16;
      const cx = sgn < 0 ? -27.5 - f * 2.8 : 26.5 + f * 2.8;
      const cz = -1.8 + f * 4.6;
      const rx = 6.5 + (f > 0.6 ? (f - 0.6) * 2.2 : 0);
      const rz = 7.0 + (f > 0.6 ? (f - 0.6) * 2.2 : 0);
      for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const d = (dx / rx) ** 2 + (dz / rz) ** 2;
          if (d > 1.0 || d < 0.72) continue;
          const trim = y === 95 || y === 96;
          sc.plot(
            x, y, z,
            trim ? (y === 95 ? t.goldDk : t.sage) : t.emeraldHi,
            trim ? (y === 95 ? 'brass' : 'fabric') : 'silk',
            fa, rF
          );
        }
      }
    }
  }
}

function buildWearableObject(sc) {
  const byBone = new Map();
  for (const v of sc.cells.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: TUNIC_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: STEP_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LAYER_LVL,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].filter(([bone]) => bone !== 'pelvis').map(([bone, voxels]) => ({
      bone,
      voxels: voxels.filter((v) => {
        if ((bone === 'upperArm.L' || bone === 'upperArm.R') && v.y === 112 && v.z >= 2 && Math.abs(v.x) >= 29) return false;
        if (bone === 'shoulder.R' && v.y === 144 && v.x >= 23 && v.x <= 25 && v.z >= -3 && v.z <= 1) return false;
        if (bone === 'chest' && v.x === 18 && v.y >= 131 && v.y <= 136 && v.z === -9) return false;
        return true;
      }),
    })).filter((p) => p.voxels.length > 0),
  };
}

function buildDisplayGrid(wearable, lodLevel) {
  const vg = new VoxelCraftGrid(88, 166, 48, {
    voxelSizeMeters: STEP_M,
    materialKeys: LEAF_MATS,
  });
  const lut = new Map(LEAF_MATS.map((k, i) => [k, i + 1]));
  const decimate = lodLevel >= 1;
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (decimate && (((v.x + v.y + v.z) & 1) !== 0)) continue;
      const gx = v.x + 44;
      const gy = v.y;
      const gz = v.z + 24;
      if (gx >= 0 && gx < 88 && gy >= 0 && gy < 166 && gz >= 0 && gz < 48) {
        vg.set(gx, gy, gz, v.color, lut.get(v.material) || 1);
      }
    }
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const pal = woodlandColors(o);
  const sc = new LeafSculptor();

  sculptBotanicalTorso(sc, pal);
  sculptPetalSleeves(sc, pal);

  const wearable = buildWearableObject(sc);
  if (o.mode === 'wearable') {
    return wearable;
  }

  const grid = buildDisplayGrid(wearable, lod);
  const handle = buildCraftAssetHandle(TUNIC_ID, grid, {
    lodLevel: lod,
    id: TUNIC_ID,
    entryId: TUNIC_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER_LVL,
    shellOffsetMeters: GAP_M,
    clearanceM: GAP_M,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: LEAF_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
