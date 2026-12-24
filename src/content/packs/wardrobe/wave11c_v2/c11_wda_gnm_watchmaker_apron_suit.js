/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_gnm_watchmaker_apron_suit.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L3): Gnome Watchmaker Apron Suit.
 * Sleeveless burgundy waistcoat beneath a flared dark-timber-toned horologist bib apron
 * with brass pocket watch medallion, shoulder tabs, notched collar, and dual hip pouches.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WAS_ID = 'c11_wda_gnm_watchmaker_apron_suit';
const U = 0.01;
const LAYER = 3;
const MATS = Object.freeze(['fabric', 'timber', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WAS_ID,
  entryId: WAS_ID,
  name: WAS_ID,
  label: 'Gnome Watchmaker Apron Suit',
  labelZh: '侏儒钟表匠围裙礼服',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: LAYER,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: U,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tintValue(base, mult) {
  const rr = Math.min(255, Math.max(0, Math.round(((base >> 16) & 255) * mult)));
  const gg = Math.min(255, Math.max(0, Math.round(((base >> 8) & 255) * mult)));
  const bb = Math.min(255, Math.max(0, Math.round((base & 255) * mult)));
  return (rr << 16) | (gg << 8) | bb;
}

function makeWatchmakerTones(cfg) {
  const p = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const vestBase = normalizeHexNumber(p.primary, 0x6b2835);
  const apronBase = normalizeHexNumber(p.secondary ?? p.leather, 0x4b3526);
  const brassBase = normalizeHexNumber(p.metal ?? p.accent, 0xd9a846);
  return {
    vest: [0.74, 0.87, 1.0, 1.13].map((m) => tintValue(vestBase, m)),
    apron: [0.75, 0.88, 1.0, 1.12].map((m) => tintValue(apronBase, m)),
    brass: [0.78, 0.90, 1.0, 1.12].map((m) => tintValue(brassBase, m)),
    pal: {
      primary: hexNumberToString(vestBase),
      secondary: hexNumberToString(apronBase),
      accent: hexNumberToString(brassBase),
      metal: hexNumberToString(brassBase),
    },
  };
}

function quiltPick(arr, x, y, z, cell) {
  const h = (Math.floor((x + 90) / cell) * 19 + Math.floor((y + 90) / cell) * 11 + Math.floor((z + 90) / cell) * 23);
  return arr[((h % arr.length) + arr.length) % arr.length];
}

function apronProfileAt(y) {
  if (y < 90) {
    // Flared apron hem over upper thigh zone (stays wide of thigh x=[-17,16], z=[-9,8])
    const flare = (90 - y) * 0.42;
    return { rx: 19.4 + flare, rz: 12.8 + flare * 0.8, thick: 2.2 };
  }
  if (y <= 98) {
    return { rx: 19.0, rz: 12.4, thick: 2.2 };
  }
  if (y <= 115) {
    return { rx: 18.2, rz: 11.4, thick: 2.2 };
  }
  if (y <= 143) {
    const chestCurve = Math.exp(-((y - 128) ** 2) / 130) * 2.0;
    return { rx: 18.8 + chestCurve, rz: 12.0 + chestCurve * 0.55, thick: 2.2 };
  }
  if (y <= 146) {
    return { rx: 16.4, rz: 10.2, thick: 2.2 };
  }
  // Collar taper y=147..154
  const rise = (y - 146) / 8;
  return {
    rx: 10.4 - rise * 1.4,
    rz: 8.6 - rise * 1.0,
    thick: 2.2,
  };
}

function stampHipPouches(add, tones) {
  for (const dir of [-1, 1]) {
    const xStart = dir < 0 ? -24 : 19;
    const xEnd = dir < 0 ? -20 : 23;
    for (let y = 94; y <= 105; y += 1) {
      for (let x = xStart; x <= xEnd; x += 1) {
        for (let z = -6; z <= 3; z += 1) {
          const isClasp = (dir < 0 ? x === -24 : x === 23) && y >= 99 && y <= 100 && Math.abs(z + 1) <= 1;
          const isLid = y >= 103;
          const bone = 'spine';
          const mat = isClasp ? 'brass' : 'timber';
          const col = quiltPick(isClasp ? tones.brass : (isLid ? tones.apron : tones.apron), x, y, z, 2);
          add(x, y, z, col, mat, bone, 'ABDOMEN');
        }
      }
    }
  }
}

function stampWatchMedallion(add, tones) {
  // Raised brass pocket watch emblem welded cleanly to front bib (z=12..14)
  for (let y = 114; y <= 126; y += 1) {
    for (let x = -7; x <= 6; x += 1) {
      const dx = x + 3.5;
      const dy = y - 120;
      const d = Math.hypot(dx, dy);
      if (d <= 3.6) {
        const isRim = d >= 2.2;
        const mat = isRim ? 'brass' : 'fabric';
        const col = quiltPick(isRim ? tones.brass : tones.vest, x, y, 14, 2);
        add(x, y, 13, col, mat, 'chest', 'CHEST');
        add(x, y, 14, col, mat, 'chest', 'CHEST');
      }
    }
  }
  // Curved brass watch chain anchored against front bib shell (z=12..13)
  for (let t = 0; t <= 14; t += 1) {
    const f = t / 14;
    const cx = Math.round(-3 + f * 9);
    const cy = Math.round(117 - Math.sin(f * Math.PI) * 5.0 - f * 9);
    const bone = cy <= 115 ? 'spine' : 'chest';
    const reg = cy <= 115 ? 'ABDOMEN' : 'CHEST';
    add(cx, cy, 12, quiltPick(tones.brass, cx, cy, 12, 2), 'brass', bone, reg);
    add(cx, cy, 13, quiltPick(tones.brass, cx, cy, 13, 2), 'brass', bone, reg);
    if (t > 0) {
      add(cx, cy + 1, 13, quiltPick(tones.brass, cx, cy + 1, 13, 2), 'brass', bone, reg);
    }
  }
}

function stampShoulderTabs(add, tones) {
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -19 : 11;
    const x1 = side < 0 ? -12 : 18;
    for (let x = x0; x <= x1; x += 1) {
      for (let z = -6; z <= 3; z += 1) {
        add(x, 146, z, quiltPick(tones.brass, x, 146, z, 2), 'brass', 'chest', 'CHEST');
        add(x, 147, z, quiltPick(tones.apron, x, 147, z, 2), 'timber', 'chest', 'CHEST');
      }
    }
  }
}

function stampWatchmakerSleeves(add, tones) {
  for (const sgn of [-1, 1]) {
    const uBone = sgn < 0 ? 'upperArm.L' : 'upperArm.R';
    const fBone = sgn < 0 ? 'forearm.L' : 'forearm.R';
    const uReg = sgn < 0 ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const fReg = sgn < 0 ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 108; y <= 141; y += 1) {
      const sx = sgn < 0 ? (-22.5 - (141 - y) * 0.175) : (21.5 + (141 - y) * 0.175);
      const sz = -1.8 + (y < 116 ? (116 - y) * 0.15 : 0);
      const isCuff = y <= 111;
      const bone = isCuff ? fBone : uBone;
      const reg = isCuff ? fReg : uReg;
      const rxIn = y >= 134 ? 6.2 : (isCuff ? 5.8 : 6.0);
      const rzIn = y >= 134 ? 8.6 : (isCuff ? 7.4 : 8.0);
      const rxOut = rxIn + (isCuff ? 2.2 : 1.8);
      const rzOut = rzIn + (isCuff ? 2.2 : 1.8);
      for (let z = -13; z <= 11; z += 1) {
        for (let x = -39; x <= 38; x += 1) {
          if (sgn < 0 && x > -21) continue;
          if (sgn > 0 && x < 20) continue;
          const dx = x - sx;
          const dz = z - sz;
          const dIn = Math.abs(dx / rxIn) ** 2.2 + Math.abs(dz / rzIn) ** 2.2;
          const dOut = Math.abs(dx / rxOut) ** 2.2 + Math.abs(dz / rzOut) ** 2.2;
          if (dIn < 1.0 || dOut > 1.0) continue;
          const isTrim = y === 108 || y === 111;
          const mat = isTrim ? 'brass' : (isCuff ? 'timber' : 'fabric');
          const col = quiltPick(isTrim ? tones.brass : (isCuff ? tones.apron : tones.vest), x, y, z, 2);
          add(x, y, z, col, mat, bone, reg);
        }
      }
    }
  }
}

function buildWatchmakerVoxels(tones) {
  const map = new Map();
  const add = (x, y, z, color, material, bone, region) => {
    map.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;

  for (let y = 94; y <= 154; y += 1) {
    const isCollar = y >= 147;
    const bone = y <= 115 ? 'spine' : 'chest';
    const { rx, rz, thick } = apronProfileAt(y);
    const rxOut = rx + thick;
    const rzOut = rz + thick;

    for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
      for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const eOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const eIn = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (eOut > 1.0 || eIn < 1.0) continue;

        // Open notched throat at front of stand-up collar
        if (isCollar && dz > 1.5 && Math.abs(dx) <= 4.2) continue;
        // Deep sleeveless armholes clear of shoulder and upperArm in all poses
        if (!isCollar && y >= 115 && y <= 144 && Math.abs(dx) > 15.2 && dz > -9.2 && dz < 7.6) continue;

        const isBelt = y >= 104 && y <= 108;
        const isBib = dz > 4 && y <= 130 && Math.abs(dx) <= 10.6 + (y < 96 ? (96 - y) * 0.35 : 0);
        const isStrap = dz > 2 && y > 130 && !isCollar && Math.abs(Math.abs(dx) - 7.0) <= 1.8;
        const isBuckle = isBelt && dz > 8 && Math.abs(dx) <= 2.8;
        const isGoldTrim = (y === 154) || (y <= 84 && dz > 3) || (y === 130 && dz > 5 && Math.abs(dx) <= 11);

        let mat = 'fabric';
        let col = quiltPick(tones.vest, x, y, z, 3);
        if (isGoldTrim || isBuckle) {
          mat = 'brass';
          col = quiltPick(tones.brass, x, y, z, 2);
        } else if (isBib || isStrap || isBelt || y < 90) {
          mat = 'timber';
          col = quiltPick(tones.apron, x, y, z, 3);
        }

        const region = bone === 'spine' ? 'ABDOMEN' : (z < -1 ? 'BACK' : 'CHEST');
        add(x, y, z, col, mat, bone, region);
      }
    }
  }

  stampHipPouches(add, tones);
  stampWatchMedallion(add, tones);
  stampShoulderTabs(add, tones);
  stampWatchmakerSleeves(add, tones);

  return Array.from(map.values());
}

function packByBone(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    let arr = buckets.get(v.bone);
    if (!arr) {
      arr = [];
      buckets.set(v.bone, arr);
    }
    arr.push(v);
  }
  return Array.from(buckets.entries(), ([bone, list]) => ({ bone, voxels: list }));
}

function createWearableSpec(opts) {
  const tones = makeWatchmakerTones(opts);
  const vox = buildWatchmakerVoxels(tones);
  return {
    id: WAS_ID,
    name: WAS_ID,
    voxelSizeMeters: U,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: LAYER,
    occludesBodyRegions: [],
    wearableParts: packByBone(vox),
  };
}

function voxToGrid(voxels, lod) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.z > z1) z1 = v.z;
  }
  const stride = lod >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.floor((x1 - x0) / stride) + 3,
    Math.floor((y1 - y0) / stride) + 3,
    Math.floor((z1 - z0) / stride) + 3,
    { voxelSizeMeters: U * stride, materialKeys: MATS }
  );
  const written = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - x0) / stride) + 1;
    const gy = Math.floor((v.y - y0) / stride) + 1;
    const gz = Math.floor((v.z - z0) / stride) + 1;
    const key = `${gx}|${gy}|${gz}`;
    if (stride > 1 && written.has(key)) continue;
    written.add(key);
    const mi = MATS.indexOf(v.material) + 1;
    g.set(gx, gy, gz, v.color, mi > 0 ? mi : 1);
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const wearable = createWearableSpec(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const tones = makeWatchmakerTones(opts);
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = voxToGrid(flat, lod);
  const handle = buildCraftAssetHandle(WAS_ID, grid, {
    lodLevel: lod,
    id: WAS_ID,
    entryId: WAS_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: tones.pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
