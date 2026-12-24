/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_helf_herbalist_pouch_vest.js
 * Wave-27E Hero Wearable v3 (upper_outfit / outer_top, L3): Half-Elf Herbalist Pouch Vest.
 * Sleeveless moss-green utility vest with dark wood-toned leather-look trim, dual sculpted
 * specimen pouches with brass clasps, and a row of corked glass herb vials on the chest band.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HPV_ID = 'c11_wda_helf_herbalist_pouch_vest';
const SCALE = 0.01;
const LAYER = 3;
const MATS = Object.freeze(['fabric', 'timber', 'brass', 'glass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HPV_ID,
  entryId: HPV_ID,
  name: HPV_ID,
  label: 'Half-Elf Herbalist Pouch Vest',
  labelZh: '半精灵采药双袋马甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  mountSlot: 'outer_top',
  layer: LAYER,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: SCALE,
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

function mulHex(color, k) {
  const r = Math.min(255, Math.max(0, Math.round(((color >> 16) & 255) * k)));
  const g = Math.min(255, Math.max(0, Math.round(((color >> 8) & 255) * k)));
  const b = Math.min(255, Math.max(0, Math.round((color & 255) * k)));
  return (r << 16) | (g << 8) | b;
}

function getHerbalistShades(options) {
  const d = options?.dyePalette && typeof options.dyePalette === 'object' ? options.dyePalette : {};
  const moss = normalizeHexNumber(d.primary, 0x385e40);
  const bark = normalizeHexNumber(d.secondary ?? d.leather, 0x5c3c28);
  const brass = normalizeHexNumber(d.metal ?? d.accent, 0xc9a04a);
  const vialA = 0x5ec9b8;
  const vialB = 0xd98636;
  return {
    moss: [0.76, 0.89, 1.0, 1.12].map((f) => mulHex(moss, f)),
    bark: [0.75, 0.88, 1.0, 1.12].map((f) => mulHex(bark, f)),
    brass: [0.78, 0.90, 1.0, 1.12].map((f) => mulHex(brass, f)),
    glass: [vialA, mulHex(vialA, 0.82), vialB, mulHex(vialB, 0.85)],
    hexMap: {
      primary: hexNumberToString(moss),
      secondary: hexNumberToString(bark),
      accent: hexNumberToString(brass),
      metal: hexNumberToString(brass),
    },
  };
}

function patchTone(list, x, y, z, mod) {
  const a = Math.floor((x + 80) / mod);
  const b = Math.floor((y + 80) / mod);
  const c = Math.floor((z + 80) / mod);
  return list[Math.abs(a * 13 + b * 7 + c * 29) % list.length];
}

function buildHerbalistData(options) {
  const sh = getHerbalistShades(options);
  const gridMap = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 94) return;
    const outBone = bone === 'pelvis' ? 'spine' : bone;
    const outRegion = bone === 'pelvis' ? 'ABDOMEN' : region;
    gridMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: outBone, region: outRegion });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Stage 1: Main sleeveless vest shell (y=90..149)
  for (let y = 90; y <= 149; y += 1) {
    const bone = y <= 98 ? 'pelvis' : (y <= 115 ? 'spine' : 'chest');
    const rxBase = y <= 98 ? 19.2 : (y <= 115 ? 18.2 : (y <= 143 ? 19.2 + Math.exp(-((y - 128) ** 2) / 140) * 2.2 : 16.6 - (y - 143) * 0.8));
    const rzBase = y <= 98 ? 12.2 : (y <= 115 ? 11.4 : (y <= 143 ? 12.0 + Math.exp(-((y - 128) ** 2) / 140) * 1.0 : 10.2 - (y - 143) * 0.3));
    const rxTop = rxBase + 2.2;
    const rzTop = rzBase + 2.2;

    for (let x = Math.floor(cx - rxTop - 1); x <= Math.ceil(cx + rxTop + 1); x += 1) {
      for (let z = Math.floor(cz - rzTop - 1); z <= Math.ceil(cz + rzTop + 1); z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / rxTop) ** 2 + (dz / rzTop) ** 2 > 1.0) continue;
        if ((dx / rxBase) ** 2 + (dz / rzBase) ** 2 < 1.0) continue;

        // Open deep armholes clear of shoulder and upperArm in all poses
        if (y >= 115 && y <= 144 && Math.abs(dx) > 15.0 && dz > -9.2 && dz < 7.6) continue;
        // Open front V-neck plunging to y=132
        if (y >= 132 && dz > 3 && Math.abs(dx) < (y - 130) * 0.56) continue;

        const isHemTrim = y <= 93;
        const isVTrim = y >= 131 && dz > 4 && Math.abs(Math.abs(dx) - (y - 130) * 0.56) <= 1.7;
        const isWaistBand = y >= 101 && y <= 104;
        const isCenterZip = dz > 8 && y >= 94 && y <= 131 && Math.abs(dx) <= 1.2;
        const isButton = isCenterZip && (y % 6 === 0);

        const region = bone === 'pelvis' ? 'PELVIS' : (bone === 'spine' ? 'ABDOMEN' : (z < -1 ? 'BACK' : 'CHEST'));
        if (isButton) {
          plot(x, y, z, patchTone(sh.brass, x, y, z, 2), 'brass', bone, region);
        } else if (isHemTrim || isVTrim || isWaistBand || isCenterZip) {
          plot(x, y, z, patchTone(sh.bark, x, y, z, 3), 'timber', bone, region);
        } else {
          plot(x, y, z, patchTone(sh.moss, x, y, z, 3), 'fabric', bone, region);
        }
      }
    }
  }

  // Stage 2: Twin embossed front specimen pouches welded cleanly onto lower front
  for (const dir of [-1, 1]) {
    const px0 = dir < 0 ? -12 : 4;
    const px1 = dir < 0 ? -5 : 11;
    for (let y = 93; y <= 105; y += 1) {
      const bone = y <= 98 ? 'pelvis' : 'spine';
      const reg = bone === 'pelvis' ? 'PELVIS' : 'ABDOMEN';
      for (let x = px0; x <= px1; x += 1) {
        for (let z = 11; z <= 15; z += 1) {
          const isClasp = z === 15 && y >= 98 && y <= 99 && Math.abs(x - (px0 + px1) / 2) <= 1.2;
          const isFlap = y >= 102 && z >= 14;
          plot(
            x,
            y,
            z,
            patchTone(isClasp ? sh.brass : sh.bark, x, y, z, isClasp ? 2 : 3),
            isClasp ? 'brass' : 'timber',
            bone,
            reg
          );
          if (isFlap) {
            plot(x, y, 16, patchTone(sh.bark, x, y, 16, 2), 'timber', bone, reg);
          }
        }
      }
    }
  }

  // Stage 3: Chest bandolier strap holding 3 tiny glass herb vials (right upper chest)
  for (let i = 0; i < 3; i += 1) {
    const vx = 4 + i * 3;
    for (let y = 123; y <= 130; y += 1) {
      const isCork = y >= 129;
      const isCap = y === 123 || y === 126;
      const mat = isCork ? 'timber' : (isCap ? 'brass' : 'glass');
      const tone = isCork ? sh.bark : (isCap ? sh.brass : sh.glass);
      plot(vx, y, 13, patchTone(tone, vx, y, 13, 1), mat, 'chest', 'CHEST');
      plot(vx + 1, y, 13, patchTone(tone, vx + 1, y, 13, 1), mat, 'chest', 'CHEST');
    }
  }
  // Leather-look strap bridging vials onto chest
  for (let x = 2; x <= 12; x += 1) {
    plot(x, 125, 12, patchTone(sh.bark, x, 125, 12, 2), 'timber', 'chest', 'CHEST');
    plot(x, 126, 12, patchTone(sh.bark, x, 126, 12, 2), 'timber', 'chest', 'CHEST');
  }

  // Stage 4: Rear rolled herb-drying mat tucked along lower back
  for (let x = -11; x <= 10; x += 1) {
    for (let y = 100; y <= 105; y += 1) {
      for (let z = -15; z <= -12; z += 1) {
        const strap = Math.abs(x + 5) <= 0.6 || Math.abs(x - 4) <= 0.6;
        plot(
          x,
          y,
          z,
          patchTone(strap ? sh.brass : sh.moss, x, y, z, 2),
          strap ? 'brass' : 'fabric',
          'spine',
          'ABDOMEN'
        );
      }
    }
  }

  // Stage 5: Matching herbalist under-sleeves & buckled forearm wraps (upperArm.L/R, forearm.L/R)
  for (const side of [-1, 1]) {
    const isL = side < 0;
    const uBone = isL ? 'upperArm.L' : 'upperArm.R';
    const fBone = isL ? 'forearm.L' : 'forearm.R';
    const uReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const fReg = isL ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 114; y <= 125; y += 1) {
      const t = (125 - y) / 11;
      const cxU = isL ? (-24.5 - t * 2.0) : (23.5 + t * 2.0);
      const isTrim = y <= 115 || y >= 124;
      for (let z = -10; z <= 7; z += 1) {
        for (let x = Math.floor(cxU - 9); x <= Math.ceil(cxU + 9); x += 1) {
          if (isL ? x > -23 : x < 22) continue;
          const dx = Math.abs(x - cxU);
          const dz = Math.abs(z + 2.0);
          const d = Math.max(dx / 6.8, dz / 6.8);
          if (d < 1.0 || d > 1.2) continue;
          const col = isTrim ? patchTone(sh.bark, x, y, z, 2) : patchTone(sh.moss, x, y, z, 3);
          plot(x, y, z, col, isTrim ? 'timber' : 'fabric', uBone, uReg);
        }
      }
    }
    const cxF = isL ? -29.0 : 28.0;
    for (let y = 102; y <= 109; y += 1) {
      const isBand = y === 103 || y === 108;
      for (let z = -7; z <= 8; z += 1) {
        for (let x = Math.floor(cxF - 7); x <= Math.ceil(cxF + 7); x += 1) {
          const dx = Math.abs(x - cxF);
          const dz = Math.abs(z - 0.5);
          const d = Math.max(dx / 5.5, dz / 5.8);
          if (d < 1.0 || d > 1.22) continue;
          const col = isBand ? patchTone(sh.brass, x, y, z, 2) : patchTone(sh.bark, x, y, z, 2);
          plot(x, y, z, col, isBand ? 'brass' : 'timber', fBone, fReg);
        }
      }
    }
  }

  const voxels = Array.from(gridMap.values());
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    wearable: {
      id: HPV_ID,
      name: HPV_ID,
      voxelSizeMeters: SCALE,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: LAYER,
      occludesBodyRegions: [],
      wearableParts: Array.from(byBone.entries(), ([bone, list]) => ({ bone, voxels: list })),
    },
    voxels,
    dyePalette: sh.hexMap,
  };
}

function fillVoxelGrid(voxels, lod) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x);
    minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y);
    minZ = Math.min(minZ, v.z); maxZ = Math.max(maxZ, v.z);
  }
  const factor = lod >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.floor((maxX - minX) / factor) + 3,
    Math.floor((maxY - minY) / factor) + 3,
    Math.floor((maxZ - minZ) / factor) + 3,
    { voxelSizeMeters: SCALE * factor, materialKeys: MATS }
  );
  const visited = new Set();
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / factor) + 1;
    const gy = Math.floor((v.y - minY) / factor) + 1;
    const gz = Math.floor((v.z - minZ) / factor) + 1;
    const id = `${gx}:${gy}:${gz}`;
    if (factor > 1 && visited.has(id)) continue;
    visited.add(id);
    g.set(gx, gy, gz, v.color, Math.max(1, MATS.indexOf(v.material) + 1));
  }
  return g;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, dyePalette } = buildHerbalistData(opts);
  if (opts.mode === 'wearable') {
    return wearable;
  }
  const lod = (opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = fillVoxelGrid(voxels, lod);
  const handle = buildCraftAssetHandle(HPV_ID, grid, {
    lodLevel: lod,
    id: HPV_ID,
    entryId: HPV_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: LAYER,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
