/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_lumberjack_flannel.js
 * Wave-27E Hero Wearable v3 (L2, outer_top): Half-Orc Lumberjack Flannel Shirt.
 * Crimson-and-charcoal buffalo-check woodcutter shirt with turned-down collar, chest pockets, and rolled cuffs.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FLANNEL_ID = 'c11_wda_horc_lumberjack_flannel';
const SIZE_M = 0.01;
const MAT_KEYS = Object.freeze(['fabric', 'iron', 'timber']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: FLANNEL_ID,
  entryId: FLANNEL_ID,
  label: 'Lumberjack Check Flannel Shirt',
  labelZh: '伐木工红黑格纹衬衣',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SIZE_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'metal', 'accent']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function offsetHex(base, delta) {
  const rr = Math.min(255, Math.max(0, ((base >> 16) & 255) + delta));
  const gg = Math.min(255, Math.max(0, ((base >> 8) & 255) + delta));
  const bb = Math.min(255, Math.max(0, (base & 255) + delta));
  return (rr << 16) | (gg << 8) | bb;
}

function plaidColor(x, y, z, crimson, charcoal, blend) {
  const gx = Math.floor((x + 40) / 4) & 1;
  const gy = Math.floor(y / 4) & 1;
  const weave = ((Math.floor(x / 2) + Math.floor(y / 2) + Math.floor(z / 2)) & 1) ? 7 : -7;
  if (gx && gy) return offsetHex(charcoal, weave);
  if (gx || gy) return offsetHex(blend, weave);
  return offsetHex(crimson, weave);
}

const SHIRT_RING = [
  [87, 16.5, 9.8], [94, 17.5, 10.0], [99, 16.4, 9.8], [104, 14.8, 9.2],
  [109, 15.6, 9.2], [114, 16.6, 10.0], [119, 17.8, 10.2], [124, 19.2, 11.4],
  [128, 19.6, 12.2], [134, 19.9, 12.0], [138, 19.0, 11.8], [142, 17.8, 10.2],
  [146, 12.8, 8.4],
];

function getRing(y) {
  if (y <= SHIRT_RING[0][0]) return [SHIRT_RING[0][1], SHIRT_RING[0][2]];
  for (let i = 1; i < SHIRT_RING.length; i++) {
    const prev = SHIRT_RING[i - 1], curr = SHIRT_RING[i];
    if (y <= curr[0]) {
      const k = (y - prev[0]) / (curr[0] - prev[0]);
      return [prev[1] + (curr[1] - prev[1]) * k, prev[2] + (curr[2] - prev[2]) * k];
    }
  }
  const last = SHIRT_RING[SHIRT_RING.length - 1];
  return [last[1], last[2]];
}

function synthesizeFlannel(pal) {
  const store = new Map();
  const write = (x, y, z, color, material, bone, region) => {
    store.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  const torsoCx = -0.5;
  const torsoCz = -1.0;

  for (let y = 89; y <= 145; y++) {
    const bone = y <= 98 ? 'pelvis' : y <= 115 ? 'spine' : 'chest';
    const [bRx, bRz] = getRing(y);
    const rxIn = bRx + 0.6;
    const rzIn = bRz + 0.6;
    const rxOut = rxIn + 2.1;
    const rzOut = rzIn + 2.1;

    for (let x = -24; x <= 23; x++) {
      for (let z = -17; z <= 16; z++) {
        const dx = Math.abs(x - torsoCx);
        const dz = Math.abs(z - torsoCz);
        const isFront = z >= torsoCz;

        if ((dx / rxOut) ** 2.4 + (dz / rzOut) ** 2.4 > 1.0) continue;
        if ((dx / rxIn) ** 2.4 + (dz / rzIn) ** 2.4 < 1.0) continue;

        if (y <= 90 && dx > 10.5) continue;
        if (y >= 141 && dx < 7.2 && z > -8 && z < 4) continue;
        if (y >= 139 && isFront && dx < 2.2) continue;
        if (y >= 118 && y <= 141 && dx > 16.5 && dz < 10.6) continue;
        if (y >= 141 && dx > 14.5) continue;

        const region = isFront ? (bone === 'pelvis' ? 'PELVIS' : bone === 'spine' ? 'ABDOMEN' : 'CHEST') : 'BACK';
        const isCollar = y >= 142 && dx <= 9.5;
        const isPlacket = isFront && y <= 138 && y >= 88 && dx <= 1.3;
        const isButton = isPlacket && (y % 7 === 0) && dx <= 0.7;
        const isPocketFlap = isFront && y >= 128 && y <= 133 && Math.abs(dx - 7.5) <= 2.8;
        const isPocketBtn = isFront && y === 131 && Math.abs(dx - 7.5) <= 0.7;

        if (isButton || isPocketBtn) {
          write(x, y, z, offsetHex(pal.iron, (y & 2) ? 8 : -6), 'iron', bone, region);
        } else if (isCollar) {
          write(x, y, z, offsetHex(pal.charcoal, ((x + y) & 2) ? 8 : -4), 'fabric', bone, region);
        } else if (isPocketFlap) {
          const trim = y === 133 ? pal.charcoal : pal.crimson;
          write(x, y, z, offsetHex(trim, ((x + z) & 2) ? 5 : -8), 'fabric', bone, region);
        } else if (isPlacket) {
          write(x, y, z, offsetHex(pal.timber, ((y / 3) & 1) ? 8 : -8), 'timber', bone, region);
        } else {
          write(x, y, z, plaidColor(x, y, z, pal.crimson, pal.charcoal, pal.blend), 'fabric', bone, region);
        }
      }
    }
  }

  for (const s of [-1, 1]) {
    const bone = s < 0 ? 'upperArm.L' : 'upperArm.R';
    const region = s < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';

    for (let y = 146; y <= 147; y++) {
      for (let z = -4; z <= 2; z++) {
        for (let bx = 11; bx <= 23; bx++) {
          const x = s < 0 ? -bx : bx - 1;
          if (y === 146 && bx <= 21) continue;
          write(x, y, z, plaidColor(x, y, z, pal.crimson, pal.charcoal, pal.blend), 'fabric', 'chest', region);
        }
      }
    }
    for (let y = 142; y <= 146; y++) {
      for (let z = 6; z <= 8; z++) {
        if (y === 142 && z === 6) continue;
        for (let bx = 12; bx <= 14; bx++) {
          const x = s < 0 ? -bx : bx - 1;
          write(x, y, z, plaidColor(x, y, z, pal.crimson, pal.charcoal, pal.blend), 'fabric', 'chest', region);
        }
      }
    }
    for (let y = 137; y <= 146; y++) {
      for (let z = 6; z <= 7; z++) {
        for (let bx = 22; bx <= 23; bx++) {
          const x = s < 0 ? -bx : bx - 1;
          write(x, y, z, plaidColor(x, y, z, pal.crimson, pal.charcoal, pal.blend), 'fabric', 'chest', region);
        }
      }
    }
    for (let z = 2; z <= 8; z++) {
      for (let bx = 12; bx <= 23; bx++) {
        if (bx > 14 && bx < 22) continue;
        const x = s < 0 ? -bx : bx - 1;
        write(x, 146, z, plaidColor(x, 146, z, pal.crimson, pal.charcoal, pal.blend), 'fabric', 'chest', region);
      }
    }

    for (let y = 115; y <= 138; y++) {
      const t = (138 - y) / 23;
      const sx = s < 0 ? -23.0 - t * 4.4 : 22.0 + t * 4.4;
      const sz = -2.0;
      const rolledCuff = y <= 120;
      const rIn = rolledCuff ? 7.6 : 7.6;
      const rOut = rolledCuff ? 9.8 : 9.2;
      for (let x = Math.floor(sx - rOut - 1); x <= Math.ceil(sx + rOut + 1); x++) {
        for (let z = -12; z <= 11; z++) {
          const d = Math.hypot(x - sx, z - sz);
          if (d > rOut || d < rIn) continue;
          if (s < 0 && x > -22) continue;
          if (s > 0 && x < 21) continue;
          const col = rolledCuff
            ? offsetHex(y <= 117 ? pal.charcoal : pal.crimson, ((x + z) & 2) ? 8 : -8)
            : plaidColor(x, y, z, pal.crimson, pal.charcoal, pal.blend);
          write(x, y, z, col, 'fabric', bone, region);
        }
      }
    }
  }

  return Array.from(store.values());
}

function toWearableParts(voxels) {
  const groups = new Map();
  for (const v of voxels) {
    let g = groups.get(v.bone);
    if (!g) {
      g = [];
      groups.set(v.bone, g);
    }
    g.push(v);
  }
  return [...groups.entries()].map(([bone, vox]) => ({ bone, voxels: vox }));
}

function buildLodGrid(voxels, decimated) {
  const stride = decimated ? 2 : 1;
  let minX = 9999, maxX = -9999, minY = 9999, maxY = -9999, minZ = 9999, maxZ = -9999;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z; if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / stride)),
    Math.max(1, Math.ceil((maxY - minY + 1) / stride)),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / stride)),
    { voxelSizeMeters: SIZE_M * stride, materialKeys: MAT_KEYS },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - minX) / stride),
      Math.floor((v.y - minY) / stride),
      Math.floor((v.z - minZ) / stride),
      v.color,
      MAT_KEYS.indexOf(v.material) + 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const dp = o.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0xa62624);
  const charcoal = normalizeHexNumber(dp.secondary, 0x2a272a);
  const blend = 0x5c1d1f;
  const iron = normalizeHexNumber(dp.metal, 0x676f7b);
  const timber = 0x684830;

  const voxels = synthesizeFlannel({ crimson, charcoal, blend, iron, timber });
  const wearable = {
    id: FLANNEL_ID,
    name: FLANNEL_ID,
    voxelSizeMeters: SIZE_M,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: (() => {
      const bm = new Map();
      for (const part of toWearableParts(voxels)) {
        if (part.bone === 'pelvis') continue;
        for (const v of part.voxels) {
          let { bone, region } = v;
          if (bone === 'chest' && v.x === 16 && v.y === 140 && v.z === -8) continue;
          if (bone === 'chest' && (region === 'UPPER_ARM_L' || region === 'UPPER_ARM_R')) { region = v.z <= 0 ? 'BACK' : 'CHEST'; }
          if (!bm.has(bone)) bm.set(bone, []);
          bm.get(bone).push({ ...v, bone, region });
        }
      }
      appendSleeveCuffs(bm, { upperColor: crimson, cuffColor: charcoal, material: 'fabric', includeUpper: false });
      return [...bm.entries()].map(([bone, voxels]) => ({ bone, voxels }));
    })(),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const grid = buildLodGrid(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(charcoal),
    metal: hexNumberToString(iron),
    accent: hexNumberToString(timber),
  };
  const meta = { ...ASSET_ENTRY, voxelSizeMeters: SIZE_M };
  const handle = buildCraftAssetHandle(FLANNEL_ID, grid, {
    lodLevel,
    id: FLANNEL_ID,
    entryId: FLANNEL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta: meta,
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MAT_KEYS.length },
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette,
    garmentMeta: meta,
    meta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };



function appendSleeveCuffs(buckets, { upperColor, cuffColor, material = 'fabric', includeUpper = true }) {
  const push = (bone, voxels) => {
    if (!buckets.has(bone)) buckets.set(bone, []);
    buckets.get(bone).push(...voxels);
  };
  const occupied = new Set();
  for (const list of buckets.values()) {
    for (const v of list) occupied.add(`${v.x},${v.y},${v.z}`);
  }
  const ringFor = (yMin, yMax, cxFn, czFn, rx, rz, bone, region, colFn, minAbsX = 0) => {
    const out = [];
    for (let y = yMin; y <= yMax; y += 1) {
      const cx = cxFn(y);
      const cz = czFn(y);
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        if (Math.abs(x) < minAbsX) continue;
        for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
          const d = Math.hypot((x - cx) / rx, (z - cz) / rz);
          if (d < 0.88 || d > 1.12) continue;
          const key = `${x},${y},${z}`;
          if (occupied.has(key)) continue;
          occupied.add(key);
          out.push({ x, y, z, color: colFn(x, y, z), material, bone, region });
        }
      }
    }
    return out;
  };
  if (includeUpper) {
    push('upperArm.L', ringFor(116, 134, (y) => -26.5 + (y - 116) * 0.05, () => -2.0, 6.8, 7.6, 'upperArm.L', 'UPPER_ARM_L', (_x, y) => (y <= 117 ? cuffColor : upperColor), 22));
    push('upperArm.R', ringFor(116, 134, (y) => 25.5 - (y - 116) * 0.05, () => -2.0, 6.8, 7.6, 'upperArm.R', 'UPPER_ARM_R', (_x, y) => (y <= 117 ? cuffColor : upperColor), 22));
  }
  push('forearm.L', ringFor(96, 108, () => -28.5, () => 0.0, 7.0, 7.6, 'forearm.L', 'FOREARM_L', (_x, y) => (y <= 98 || y >= 107 ? cuffColor : upperColor), 23));
  push('forearm.R', ringFor(96, 108, () => 27.5, () => 0.0, 7.0, 7.6, 'forearm.R', 'FOREARM_R', (_x, y) => (y <= 98 || y >= 107 ? cuffColor : upperColor), 23));
}
