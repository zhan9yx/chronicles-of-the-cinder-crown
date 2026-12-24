/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_tail_brocade_formal_train.js
 * Hero Wearable v3 Lower Outfit (L3, outer_bottom): Brocade Formal Train.
 * Regal crimson-gold jacquard silk split overskirt with short arched front tabard,
 * gilded waist belt & clasp, ivory diamond brocade weave, and sweeping rear court train.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BROCADE_ID = 'c7_cloth_tail_brocade_formal_train';
const CELL_SIZE = 0.01;
const MAT_LIST = Object.freeze(['silk', 'fabric', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BROCADE_ID,
  entryId: BROCADE_ID,
  label: 'Brocade Formal Train',
  labelZh: '织锦礼仪拖尾裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 3,
  layerToken: 'L3',
  voxelSizeMeters: CELL_SIZE,
  materialId: 'silk',
  expectedConnectedComponents: 1,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  occludesBodyRegions: Object.freeze([]),
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rgbCss(c) {
  return '#' + (c & 0xffffff).toString(16).padStart(6, '0');
}

function quantNoise(x, y, z, n) {
  const k = Math.imul((x >> 1) + 17, 374761393) ^ Math.imul((y >> 1) + 31, 668265263) ^ Math.imul((z >> 1) + 47, 2147483647);
  return (k >>> 0) % n;
}

function resolveBrocadeSwatches(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const wine = normalizeHexNumber(d.primary, 0x6e1e2b);
  const ivory = normalizeHexNumber(d.secondary, 0xdfd1b4);
  const plum = normalizeHexNumber(d.accent, 0x451522);
  const gold = normalizeHexNumber(d.metal, 0xd8aa44);
  return {
    primary: hexNumberToString(wine),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(plum),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(0x4a2a20),
    wineSet: [scaleLinearHex(wine, 0.72), scaleLinearHex(wine, 0.88), wine, scaleLinearHex(wine, 1.22)],
    ivorySet: [scaleLinearHex(ivory, 0.86), ivory, scaleLinearHex(ivory, 1.08)],
    plumSet: [scaleLinearHex(plum, 0.78), plum, scaleLinearHex(plum, 1.24)],
    goldSet: [scaleLinearHex(gold, 0.76), gold, scaleLinearHex(gold, 1.18)],
  };
}

function createBrocadeWearable(options) {
  const sw = resolveBrocadeSwatches(options);
  const bucket = new Map();
  const stamp = (x, y, z, hexInt, mat, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    const canonRegion = bone === 'pelvis' ? 'PELVIS'
      : bone === 'thigh.L' ? 'THIGH_L'
      : bone === 'thigh.R' ? 'THIGH_R'
      : bone === 'shin.L' ? 'SHIN_L'
      : bone === 'shin.R' ? 'SHIN_R'
      : region;
    bucket.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: hexInt & 0xffffff, material: mat, bone, region: canonRegion });
  };

  // Gilded court belt & plum hip girdle (pelvis y=88..100)
  for (let y = 88; y <= 100; y += 1) {
    const rxOuter = y >= 95 ? 21.0 : 22.2 + (95 - y) * 0.25;
    const rzOuter = y >= 95 ? 13.0 : 13.4 + (95 - y) * 0.65;
    for (let deg = 0; deg < 360; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const cx = Math.cos(rad);
      const cz = Math.sin(rad);
      for (let d = 0; d < 2; d += 1) {
        const px = -0.5 + cx * (rxOuter - d * 1.0);
        const pz = -1.0 + cz * (rzOuter - d * 1.0);
        const isEdgeTrim = y === 88 || y === 89 || y >= 99;
        const isClasp = cz > 0.78 && Math.abs(px + 0.5) <= 3.0 && y >= 91 && y <= 97;
        if (isEdgeTrim || isClasp) {
          stamp(px, y, pz, sw.goldSet[quantNoise(px, y, pz, 3)], 'brass', 'pelvis', 'court_belt');
        } else {
          stamp(px, y, pz, sw.plumSet[quantNoise(px, y, pz, 3)], 'fabric', 'pelvis', 'court_girdle');
        }
      }
    }
  }

  // Sculpted front arched tabard panels (thigh.L / thigh.R, y=54..87)
  for (const s of [-1, 1]) {
    const bone = s < 0 ? 'thigh.L' : 'thigh.R';
    for (let y = 54; y <= 87; y += 1) {
      const t = (87 - y) / 33;
      const centerX = s < 0 ? -9.8 : 8.8;
      const archMinX = s < 0 ? -20.5 - t * 3.0 : 1.0;
      const archMaxX = s < 0 ? -2.0 : 19.5 + t * 3.0;
      const zFront = 13.6 + t * 2.8;
      for (let ix = Math.round(archMinX); ix <= Math.round(archMaxX); ix += 1) {
        const distFromMid = Math.abs(ix - centerX);
        if (y < 60 && distFromMid > 6.5 - (60 - y) * 0.4) continue;
        const pleatZ = Math.round(zFront + Math.sin(ix * 0.42) * (0.4 + t * 0.8));
        for (let dz = 0; dz < 2; dz += 1) {
          const pz = pleatZ - dz;
          const isHem = y <= 56 || (y < 62 && distFromMid > 4.5);
          const isSideTrim = ix <= archMinX + 1 || ix >= archMaxX - 1;
          const diamond = ((Math.abs(ix) + y) % 8 === 0 || (Math.abs(ix) - y + 96) % 8 === 0);
          if (isHem || isSideTrim) {
            stamp(ix, y, pz, sw.goldSet[quantNoise(ix, y, pz, 3)], 'brass', bone, 'tabard_trim');
          } else if (diamond) {
            stamp(ix, y, pz, sw.ivorySet[quantNoise(ix, y, pz, 3)], 'silk', bone, 'tabard_motif');
          } else {
            stamp(ix, y, pz, sw.wineSet[quantNoise(ix, y, pz, 4)], 'silk', bone, 'tabard_body');
          }
        }
      }
    }
  }

  // Sweeping rear split court train (-Z), flaring sharply backward down to y=18
  for (let y = 18; y <= 87; y += 1) {
    const drop = (87 - y) / 69;
    const trainZ = -13.5 - drop * 14.5;
    const halfWidth = 19.0 + drop * 10.5;
    const boneL = y >= 45 ? 'thigh.L' : 'shin.L';
    const boneR = y >= 45 ? 'thigh.R' : 'shin.R';
    for (let ix = Math.round(-0.5 - halfWidth); ix <= Math.round(-0.5 + halfWidth); ix += 1) {
      // Narrow crisp split between left and right train panels for clean leg pose articulation
      if (y <= 82 && Math.abs(ix + 0.5) < 1.0) continue;
      const sideBone = ix <= -1 ? boneL : boneR;
      const archCurve = ((ix + 0.5) / halfWidth) ** 2;
      const pzOuter = Math.round(trainZ + archCurve * (4.2 + drop * 4.0));
      for (let dz = 0; dz < 2; dz += 1) {
        const pz = pzOuter + dz;
        const isGoldBorder = y <= 21 || Math.abs(Math.abs(ix + 0.5) - halfWidth) <= 1.6 || (y <= 82 && Math.abs(ix + 0.5) <= 2.3);
        const isPlumInner = dz === 1 && !isGoldBorder;
        const isJacquard = ((Math.abs(ix) + y) % 9 === 0 || (Math.abs(ix) - y + 120) % 9 === 0);
        if (isGoldBorder) {
          stamp(ix, y, pz, sw.goldSet[quantNoise(ix, y, pz, 3)], 'brass', sideBone, 'train_border');
        } else if (isPlumInner) {
          stamp(ix, y, pz, sw.plumSet[quantNoise(ix, y, pz, 3)], 'fabric', sideBone, 'train_lining');
        } else if (isJacquard) {
          stamp(ix, y, pz, sw.ivorySet[quantNoise(ix, y, pz, 3)], 'silk', sideBone, 'train_jacquard');
        } else {
          stamp(ix, y, pz, sw.wineSet[quantNoise(ix, y, pz, 4)], 'silk', sideBone, 'train_silk');
        }
      }
    }
  }

  // Side hip drapes connecting front tabards to rear train across the pelvis/upper thigh (y=74..87)
  for (const s of [-1, 1]) {
    const bone = s < 0 ? 'thigh.L' : 'thigh.R';
    for (let y = 74; y <= 87; y += 1) {
      const px = s < 0 ? -21 : 20;
      for (let z = -13; z <= 13; z += 1) {
        const isTrim = y <= 76 || z === -13 || z === 13;
        stamp(px, y, z, isTrim ? sw.goldSet[quantNoise(px, y, z, 3)] : sw.wineSet[quantNoise(px, y, z, 4)], isTrim ? 'brass' : 'silk', bone, 'hip_bridge');
        stamp(px - s, y, z, sw.plumSet[quantNoise(px - s, y, z, 3)], 'fabric', bone, 'hip_lining');
      }
    }
  }

  const grouped = new Map();
  for (const v of bucket.values()) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  const wearable = {
    id: BROCADE_ID,
    name: 'Brocade Formal Train',
    voxelSizeMeters: CELL_SIZE,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
  return { wearable, sw, voxels: [...bucket.values()] };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, sw, voxels } = createBrocadeWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lod = (o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  let lx = Infinity, hx = -Infinity, ly = Infinity, hy = -Infinity, lz = Infinity, hz = -Infinity;
  for (const v of voxels) {
    if (v.x < lx) lx = v.x; if (v.x > hx) hx = v.x;
    if (v.y < ly) ly = v.y; if (v.y > hy) hy = v.y;
    if (v.z < lz) lz = v.z; if (v.z > hz) hz = v.z;
  }
  const grid = new VoxelCraftGrid(hx - lx + 3, hy - ly + 3, hz - lz + 3, { voxelSizeMeters: CELL_SIZE, materialKeys: MAT_LIST });
  for (const v of voxels) {
    if (lod >= 1 && (v.y & 1)) continue;
    const mi = Math.max(1, MAT_LIST.indexOf(v.material) + 1);
    grid.set(v.x - lx + 1, v.y - ly + 1, v.z - lz + 1, v.color, mi);
  }
  const handle = buildCraftAssetHandle(BROCADE_ID, grid, {
    lodLevel: lod,
    id: BROCADE_ID,
    entryId: BROCADE_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 3,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_SIZE },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: sw,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
