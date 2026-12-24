/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_helf_scholar_lapel_robe.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L3): Half-Elf Scholar Lapel Robe.
 * Ceremonial deep-indigo silk archivist robe featuring flared wing lapels, sweeping
 * bell sleeves, and split front/back skirt panels with forged-metal hem trim.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HSR_ID = 'c11_wda_helf_scholar_lapel_robe';
const VOX = 0.01;
const LAYER = 3;
const MATS = Object.freeze(['silk', 'forged_metal', 'fabric']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HSR_ID,
  entryId: HSR_ID,
  name: HSR_ID,
  label: 'Half-Elf Scholar Lapel Robe',
  labelZh: '半精灵学者翻领开衩长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: LAYER,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VOX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function adjustHex(hex, ratio) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * ratio)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * ratio)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * ratio)));
  return (r << 16) | (g << 8) | b;
}

function createScholarPalettes(cfg) {
  const raw = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const indigo = normalizeHexNumber(raw.primary, 0x243b5c);
  const ivory = normalizeHexNumber(raw.secondary, 0xded5bf);
  const mithril = normalizeHexNumber(raw.metal ?? raw.accent, 0xcad6ea);
  return {
    indigo: [0.72, 0.85, 1.0, 1.15].map((m) => adjustHex(indigo, m)),
    ivory: [0.78, 0.90, 1.0, 1.08].map((m) => adjustHex(ivory, m)),
    metal: [0.76, 0.88, 1.0, 1.10].map((m) => adjustHex(mithril, m)),
    summary: {
      primary: hexNumberToString(indigo),
      secondary: hexNumberToString(ivory),
      accent: hexNumberToString(mithril),
      metal: hexNumberToString(mithril),
    },
  };
}

function weaveTone(paletteArr, x, y, z, step = 4) {
  const ix = Math.floor((x + 100) / step);
  const iy = Math.floor((y + 100) / step);
  const iz = Math.floor((z + 100) / step);
  return paletteArr[Math.abs(ix * 11 + iy * 7 + iz * 19) % paletteArr.length];
}

function drapeSkirtAndTorso(plot, pal) {
  const cx = -0.5;
  const cz = -1.0;

  for (let y = 94; y <= 146; y += 1) {
    const inSkirt = y < 98;
    const drop = inSkirt ? (98 - y) / 40 : 0;

    let rx = 18.4;
    let rz = 11.8;
    if (inSkirt) {
      rx = 18.8 + Math.pow(drop, 1.15) * 5.2;
      rz = 12.2 + Math.pow(drop, 1.1) * 4.4;
    } else if (y >= 116 && y <= 143) {
      const swell = Math.exp(-((y - 128) ** 2) / 140);
      rx = 19.2 + swell * 2.0;
      rz = 12.0 + swell * 1.1;
    } else if (y > 143) {
      rx = 16.6;
      rz = 10.2;
    }
    const rxOut = rx + 2.1;
    const rzOut = rz + 2.1;

    for (let z = Math.floor(cz - rzOut - 1); z <= Math.ceil(cz + rzOut + 1); z += 1) {
      for (let x = Math.floor(cx - rxOut - 1); x <= Math.ceil(cx + rxOut + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const eOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        const eIn = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (eOut > 1.0 || eIn < 1.0) continue;

        // Lateral open skirt slits for clean stride clearance (y <= 88)
        if (y <= 88 && Math.abs(dx) > rx - 4.0 && Math.abs(dz) < 7.2) continue;
        // Front/back center split below waist for stride clearance
        if (y <= 86 && dz > 0 && Math.abs(dx) <= 1.6) continue;
        if (y <= 86 && dz <= 0 && Math.abs(dx) <= 1.6) continue;
        // Front lapel opening plunging to y=114
        if (dz > 5 && y >= 114 && Math.abs(dx) < (y - 112) * 0.24) continue;
        // Armhole clearance on torso sides
        if (y >= 115 && y <= 144 && Math.abs(dx) > 15.2 && dz > -9.2 && dz < 7.6) continue;

        const bone = y <= 115 ? 'spine' : 'chest';
        const region = bone === 'spine' ? 'ABDOMEN' : (z < -1 ? 'BACK' : 'CHEST');

        const onLapel = dz > 5 && y >= 112 && Math.abs(Math.abs(dx) - (y - 110) * 0.26) <= 1.9;
        const onHem = y <= 80;
        const onSlitTrim = y <= 88 && Math.abs(dz) >= 7.2 && Math.abs(dz) <= 9.0 && Math.abs(dx) > rx - 4.5;
        const onSash = y >= 98 && y <= 102;
        const onSilver = (y <= 78) || (onSash && dz > 8 && Math.abs(dx) <= 3.2);

        if (onSilver) {
          plot(x, y, z, weaveTone(pal.metal, x, y, z, 2), 'forged_metal', bone, region);
        } else if (onLapel || onSlitTrim || onHem || onSash) {
          plot(x, y, z, weaveTone(pal.ivory, x, y, z, 3), 'fabric', bone, region);
        } else {
          plot(x, y, z, weaveTone(pal.indigo, x, y, z, 4), 'silk', bone, region);
        }
      }
    }
  }
}

function raiseWingLapels(plot, pal) {
  const cx = -0.5;
  const cz = -1.0;
  for (let y = 147; y <= 157; y += 1) {
    const rise = (y - 147) / 10;
    const rx = 11.2 + rise * 3.8;
    const rz = 9.0 + rise * 1.8;
    const bone = 'chest';
    for (let z = -12; z <= 10; z += 1) {
      for (let x = -16; x <= 15; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 2.5 && Math.abs(dx) < 3.6 + rise * 2.8) continue;
        const o = (dx / (rx + 2.0)) ** 2 + (dz / (rz + 2.0)) ** 2;
        const i = (dx / rx) ** 2 + (dz / rz) ** 2;
        if (o <= 1.0 && i >= 1.0) {
          const isRim = y >= 155;
          plot(
            x,
            y,
            z,
            weaveTone(isRim ? pal.metal : pal.ivory, x, y, z, 2),
            isRim ? 'forged_metal' : 'fabric',
            bone,
            z < -1 ? 'BACK' : 'CHEST'
          );
        }
      }
    }
  }
}

function flareBellSleeves(plot, pal) {
  for (const side of [-1, 1]) {
    const left = side < 0;
    const shBone = left ? 'shoulder.L' : 'shoulder.R';
    const armBone = left ? 'upperArm.L' : 'upperArm.R';
    const faBone = left ? 'forearm.L' : 'forearm.R';
    const reg = left ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const faReg = left ? 'FOREARM_L' : 'FOREARM_R';

    // Connective shoulder cap seam at y=145..146 (above body shoulder.L/R maxY=144)
    const xA = left ? -16 : 15;
    const xB = left ? -25 : 24;
    for (let x = Math.min(xA, xB); x <= Math.max(xA, xB); x += 1) {
      for (let z = -7; z <= 4; z += 1) {
        for (let y = 145; y <= 146; y += 1) {
          const isEdge = Math.abs(x - xB) <= 1;
          plot(
            x,
            y,
            z,
            weaveTone(isEdge ? pal.ivory : pal.indigo, x, y, z, 2),
            isEdge ? 'fabric' : 'silk',
            shBone,
            reg
          );
        }
      }
    }
    const dropX = left ? -25 : 24;
    for (let z = -7; z <= 4; z += 1) {
      plot(dropX, 144, z, weaveTone(pal.indigo, dropX, 144, z, 2), 'silk', shBone, reg);
    }

    // Broad bell-flared sleeve tube along upperArm (y=116..143), clear of upperArm bounds
    const acx = left ? -25.0 : 24.0;
    const acz = -2.0;
    for (let y = 116; y <= 143; y += 1) {
      const drop = (143 - y) / 27;
      const rIn = 8.4 + drop * 1.2;
      const rOut = rIn + 2.0 + Math.pow(drop, 1.8) * 1.8;
      const isCuffIvory = y >= 116 && y <= 118;
      for (let x = Math.floor(acx - rOut - 1); x <= Math.ceil(acx + rOut + 1); x += 1) {
        if (left && x > -21) continue;
        if (!left && x < 20) continue;
        for (let z = Math.floor(acz - rOut - 1); z <= Math.ceil(acz + rOut + 1); z += 1) {
          const d = Math.hypot((x - acx) * 0.94, z - acz);
          if (d > rOut || d < rIn) continue;
          const mat = isCuffIvory ? 'fabric' : 'silk';
          const ramp = isCuffIvory ? pal.ivory : pal.indigo;
          plot(x, y, z, weaveTone(ramp, x, y, z, 3), mat, armBone, reg);
        }
      }
    }

    // Lower bell-sleeve cuff extension on forearm.L/R (y=102..111)
    const fcx = left ? -28.5 : 27.5;
    const fcz = 0.5;
    for (let y = 102; y <= 110; y += 1) {
      const drop = (111 - y) / 9;
      const rIn = 6.8 + drop * 0.6;
      const rOut = rIn + 1.6;
      const isMetal = y <= 103;
      const isIvory = y === 104 || y === 105;
      for (let x = Math.floor(fcx - rOut - 1); x <= Math.ceil(fcx + rOut + 1); x += 1) {
        for (let z = Math.floor(fcz - rOut - 1); z <= Math.ceil(fcz + rOut + 1); z += 1) {
          const d = Math.hypot((x - fcx) * 0.95, z - fcz);
          if (d > rOut || d < rIn) continue;
          const mat = isMetal ? 'forged_metal' : (isIvory ? 'fabric' : 'silk');
          const ramp = isMetal ? pal.metal : (isIvory ? pal.ivory : pal.indigo);
          plot(x, y, z, weaveTone(ramp, x, y, z, 3), mat, faBone, faReg);
        }
      }
    }
  }
}

function assembleScholarWearable(options) {
  const pal = createScholarPalettes(options);
  const store = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    if (y === 143 && z === 6 && (x === 20 || x === -21)) return;
    store.set(`${x},${y},${z}`, { x, y, z, color, material, bone, region });
  };

  drapeSkirtAndTorso(plot, pal);
  raiseWingLapels(plot, pal);
  flareBellSleeves(plot, pal);

  const voxels = Array.from(store.values());
  const partsMap = new Map();
  for (const v of voxels) {
    if (!partsMap.has(v.bone)) partsMap.set(v.bone, []);
    partsMap.get(v.bone).push(v);
  }
  return {
    wearable: {
      id: HSR_ID,
      name: HSR_ID,
      voxelSizeMeters: VOX,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: LAYER,
      occludesBodyRegions: [],
      wearableParts: Array.from(partsMap.entries(), ([bone, list]) => ({ bone, voxels: list })),
    },
    voxels,
    dyePalette: pal.summary,
  };
}

function createVoxelGrid(voxels, lod) {
  let xMin = Infinity, xMax = -Infinity;
  let yMin = Infinity, yMax = -Infinity;
  let zMin = Infinity, zMax = -Infinity;
  for (const v of voxels) {
    if (v.x < xMin) xMin = v.x;
    if (v.x > xMax) xMax = v.x;
    if (v.y < yMin) yMin = v.y;
    if (v.y > yMax) yMax = v.y;
    if (v.z < zMin) zMin = v.z;
    if (v.z > zMax) zMax = v.z;
  }
  const q = lod >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.floor((xMax - xMin) / q) + 3,
    Math.floor((yMax - yMin) / q) + 3,
    Math.floor((zMax - zMin) / q) + 3,
    { voxelSizeMeters: VOX * q, materialKeys: MATS }
  );
  const done = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - xMin) / q) + 1;
    const gy = Math.floor((v.y - yMin) / q) + 1;
    const gz = Math.floor((v.z - zMin) / q) + 1;
    const key = `${gx}_${gy}_${gz}`;
    if (q > 1 && done.has(key)) continue;
    done.add(key);
    grid.set(gx, gy, gz, v.color, Math.max(1, MATS.indexOf(v.material) + 1));
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, dyePalette } = assembleScholarWearable(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = createVoxelGrid(voxels, lod);
  const handle = buildCraftAssetHandle(HSR_ID, grid, {
    lodLevel: lod,
    id: HSR_ID,
    entryId: HSR_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
