/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lizardfolk_reedweave_raincape.js
 * Wave-27E Hero Wearable v3 Cape: Lizardfolk Reedweave Raincape.
 * Long shingled marsh-reed rain poncho cape crowned with woven marsh-bird feathers
 * and dark swamp-bark toggle ribs, featuring a center-back lower split for tail clearance.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const REED_ID = 'c11_wdb_lizardfolk_reedweave_raincape';
const VOX_M = 0.01;
const CLEARANCE_M = 0.03;
const REED_MATS = Object.freeze(['thatch', 'feather', 'timber']);

const REED_CLOTH = Object.freeze({
  pinnedEdge: 'top',
  minClearanceM: 0.025,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: REED_ID,
  entryId: REED_ID,
  label: 'Lizardfolk Reedweave Raincape',
  labelZh: 'Lizardfolk Reedweave Raincape',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLEARANCE_M,
  clearanceM: CLEARANCE_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'thatch',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open', 'tail_split']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  clothPanel: REED_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixReedShade(baseHex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((baseHex >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((baseHex >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((baseHex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function quantBlockHash(x, y, z, step) {
  const bx = Math.floor(x / step);
  const by = Math.floor(y / step);
  const bz = Math.floor(z / step);
  return Math.abs((bx * 73 + by * 151 + bz * 283) % 11);
}

function buildReedCapeVoxels(dyeOpt) {
  const dp = dyeOpt && typeof dyeOpt === 'object' ? dyeOpt : {};
  const reedBase = normalizeHexNumber(dp.primary, 0x73844b);
  const featherBase = normalizeHexNumber(dp.secondary, 0x2f746c);
  const barkBase = normalizeHexNumber(dp.accent, 0x523c28);

  const reedTones = [
    mixReedShade(reedBase, 0.72),
    mixReedShade(reedBase, 0.86),
    reedBase,
    mixReedShade(reedBase, 1.12),
    mixReedShade(reedBase, 1.24),
  ];
  const featherTones = [
    mixReedShade(featherBase, 0.68),
    mixReedShade(featherBase, 0.88),
    featherBase,
    mixReedShade(featherBase, 1.18),
    0x7ab8a8,
  ];
  const barkTones = [
    mixReedShade(barkBase, 0.74),
    barkBase,
    mixReedShade(barkBase, 1.18),
    0x8c7651,
  ];

  const palette = {
    primary: hexNumberToString(reedBase),
    secondary: hexNumberToString(featherBase),
    accent: hexNumberToString(barkBase),
  };

  const store = new Map();
  const putVox = (x, y, z, color, material, clothFlag) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    const isCloth = Boolean(clothFlag && iz <= -14);
    const entry = {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region: 'BACK',
    };
    if (isCloth) entry.cloth = true;
    store.set(`${ix},${iy},${iz}`, entry);
  };

  // 1) Rigid marsh-bird feather collar ruff wrapping neck & upper shoulders (y = 145..154)
  for (let y = 145; y <= 154; y += 1) {
    const t = (y - 145) / 9;
    const rxOut = 16.5 - t * 5.5;
    const rzOut = 11.5 - t * 2.5;
    const rxIn = Math.max(8.5, rxOut - 3.0);
    const rzIn = Math.max(6.2, rzOut - 2.6);
    for (let deg = 0; deg < 360; deg += 4) {
      const ang = (deg * Math.PI) / 180;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      if (sa > 0.78 && y > 149 && Math.abs(ca) < 0.25) continue;
      const barbLift = (y >= 151) ? Math.sin(ang * 14) * 1.1 : 0;
      for (let step = 0; step <= 3; step += 1) {
        const u = step / 3;
        const px = ca * (rxIn + (rxOut - rxIn) * u);
        const pz = -1.5 + sa * (rzIn + (rzOut - rzIn) * u);
        const py = y + (barbLift > 0.5 ? 1 : 0);
        // Clear upper chest / shoulder top
        if (py <= 149 && Math.abs(px) <= 18 && pz >= -10 && pz <= 7) continue;
        if (py <= 145 && Math.abs(px) <= 20 && pz >= -7 && pz <= 4) continue;
        const shade = quantBlockHash(px, py, pz, 2) % 4;
        const isTip = (step === 3 && y >= 150) || (deg % 24 < 6 && step >= 2);
        const col = isTip ? featherTones[4] : featherTones[shade];
        putVox(px, py, pz, col, 'feather', false);
      }
    }
  }

  // 2) Rigid shoulder cowl / yoke bridging from neck collar down to z = -14 (y = 135..147)
  for (let y = 135; y <= 147; y += 1) {
    const f = (147 - y) / 12;
    const halfW = 19.0 + f * 2.5;
    const zBack = -12.0 - f * 3.5;
    for (let x = -Math.ceil(halfW); x <= Math.ceil(halfW); x += 1) {
      const nx = x / halfW;
      if (Math.abs(nx) > 1.0) continue;
      const zCurve = Math.round(zBack + nx * nx * 3.0);
      for (let z = Math.min(zCurve, -15); z <= Math.min(-12, zCurve + 2); z += 1) {
        if (z >= -11 && Math.abs(x) <= 19) continue;
        const isRib = Math.abs(x) <= 1 || Math.abs(x) % 9 === 0;
        const mat = isRib ? 'timber' : (y >= 143 ? 'feather' : 'thatch');
        const col = isRib
          ? barkTones[quantBlockHash(x, y, z, 2) % 3]
          : (y >= 143 ? featherTones[quantBlockHash(x, y, z, 3) % 4] : reedTones[quantBlockHash(x, y, z, 3) % 5]);
        putVox(x, y, z, col, mat, z <= -14 && y <= 136);
      }
    }
  }
  // Over-shoulder straps strictly above shoulders/arms (y = 145..147) connecting front clasp to rear yoke
  for (const sx of [-13, -12, -11, 10, 11, 12]) {
    for (let z = -15; z <= 9; z += 1) {
      const yStrap = z < -9 ? 145 : (z > 4 ? 145 : 147);
      putVox(sx, yStrap, z, barkTones[quantBlockHash(sx, yStrap, z, 2) % 3], 'timber', false);
      putVox(sx, yStrap + 1, z, barkTones[quantBlockHash(sx, yStrap + 1, z, 2) % 3], 'timber', false);
    }
  }
  // Front chest bark toggle clasp strictly forward of chest (z = 10..12, y = 136..145)
  for (let x = -13; x <= 12; x += 1) {
    for (let y = 136; y <= 141; y += 1) {
      const zf = Math.abs(x) <= 5 ? 11 : 10;
      const isToggle = y >= 137 && y <= 140 && Math.abs(x) <= 3;
      const col = isToggle ? barkTones[3] : barkTones[quantBlockHash(x, y, zf, 2) % 3];
      putVox(x, y, zf, col, isToggle ? 'timber' : 'thatch', false);
    }
    if (Math.abs(x) >= 10) {
      for (let y = 140; y <= 146; y += 1) {
        putVox(x, y, 10, barkTones[quantBlockHash(x, y, 10, 2) % 3], 'timber', false);
      }
    }
  }

  // 3) Rear shingled reedweave flowing drape (cloth: true, strictly z <= -14, y = 44..136)
  const tierCount = 6;
  for (let y = 44; y <= 136; y += 1) {
    const down = (136 - y) / 92;
    const tierFloat = (136 - y) / (92 / tierCount);
    const tierIdx = Math.min(tierCount - 1, Math.floor(tierFloat));
    const tierPhase = tierFloat - tierIdx;
    const halfSpan = 20.0 + down * 7.5 + tierPhase * 1.4;
    // Extra rearward flare clears thigh.L and forearm.R in step pose
    const baseZ = -16.0 - down * 6.5 - tierPhase * 2.2;

    for (let x = -Math.ceil(halfSpan); x <= Math.ceil(halfSpan); x += 1) {
      const nx = x / Math.max(1, halfSpan);
      const cornerDrop = 44 + Math.round(Math.pow(Math.abs(nx), 2.4) * 9);
      if (y < cornerDrop) continue;
      if (y < 70 && Math.abs(x) <= Math.round(2.5 + (70 - y) * 0.14)) continue;

      const curveZ = Math.round(baseZ + nx * nx * 2.2);
      const zBackEdge = Math.min(-15, curveZ);
      const thickness = tierPhase > 0.78 ? 3 : 2;
      for (let dz = 0; dz < thickness; dz += 1) {
        const pz = zBackEdge - dz;
        if (pz > -14) continue;
        const isLip = tierPhase > 0.84;
        const isSpineBatten = Math.abs(x) <= 1 && y >= 70;
        const isWeaveBand = (y % 15 === 0) || (Math.abs(x) % 8 === 0 && dz === thickness - 1);
        const isSideTrim = Math.abs(x) >= halfSpan - 1.5;

        let mat = 'thatch';
        let col = reedTones[quantBlockHash(x, y, pz, 3) % reedTones.length];
        if (isSpineBatten || (isWeaveBand && tierIdx % 2 === 0)) {
          mat = 'timber';
          col = barkTones[quantBlockHash(x, y, pz, 2) % 3];
        } else if (isLip) {
          mat = (tierIdx === 0 || tierIdx === tierCount - 1) ? 'feather' : 'thatch';
          col = mat === 'feather'
            ? featherTones[quantBlockHash(x, y, pz, 2) % 4]
            : reedTones[0];
        } else if (isSideTrim) {
          mat = 'feather';
          col = featherTones[quantBlockHash(x, y, pz, 2) % 3];
        } else {
          const stalkShift = Math.abs(Math.floor(x / 2) + tierIdx) % 3;
          col = reedTones[Math.min(reedTones.length - 1, Math.max(0, stalkShift + (dz === 0 ? 0 : 1)))];
        }
        putVox(x, y, pz, col, mat, true);
      }
    }
  }

  return { voxels: [...store.values()], palette };
}

function voxelsToGrid(voxels, matList, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const active = lodLevel >= 1
    ? voxels.filter((v) => ((Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.z)) % 2 === 0) || v.material === 'timber')
    : voxels;

  const src = active.length > 0 ? active : voxels;
  for (let i = 0; i < src.length; i += 1) {
    const v = src[i];
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }

  const pad = 2;
  const w = Math.max(4, maxX - minX + 1 + pad * 2);
  const h = Math.max(4, maxY - minY + 1 + pad * 2);
  const d = Math.max(4, maxZ - minZ + 1 + pad * 2);
  const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VOX_M, materialKeys: matList });
  const matIdx = new Map();
  for (let i = 0; i < matList.length; i += 1) matIdx.set(matList[i], i + 1);

  for (let i = 0; i < src.length; i += 1) {
    const v = src[i];
    grid.set(v.x - minX + pad, v.y - minY + pad, v.z - minZ + pad, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, palette } = buildReedCapeVoxels(opts.dyePalette);

  const wearable = {
    id: REED_ID,
    name: REED_ID,
    voxelSizeMeters: VOX_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = voxelsToGrid(voxels, REED_MATS, lodLevel);
  const handle = buildCraftAssetHandle(REED_ID, grid, {
    lodLevel,
    id: REED_ID,
    entryId: REED_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlot: 'cape',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLEARANCE_M,
    clearanceM: CLEARANCE_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'thatch',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? REED_MATS.length },
    wearable,
    grid,
    materialKeys: REED_MATS,
    dyePalette: palette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
