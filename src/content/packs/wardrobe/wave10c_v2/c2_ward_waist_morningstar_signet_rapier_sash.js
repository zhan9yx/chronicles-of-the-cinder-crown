/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_waist_morningstar_signet_rapier_sash.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Morningstar Signet Rapier Sash.
 * Tilted pleated crimson silk duelist sash, gilded brass 8-point morningstar signet buckle,
 * twin swallowtail sash ends, and left-hip forged iron rapier frog carriage.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c2_ward_waist_morningstar_signet_rapier_sash';
const VS = 0.01;
const OFF = 0.042;
const MATS = Object.freeze(['silk', 'brass', 'iron']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Morningstar Signet Rapier Sash',
  labelZh: '晨星印章佩剑丝带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolvePalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x8a1f2e);
  const gold = normalizeHexNumber(s.metal, 0xe2b74a);
  const gunmetal = normalizeHexNumber(s.secondary, 0x3b4048);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(gunmetal),
    accent: hexNumberToString(gold),
    metal: hexNumberToString(gold),
    ramp: {
      silkDeep: scaleLinearHex(crimson, 0.56),
      silkMid: scaleLinearHex(crimson, 0.80),
      silkBase: crimson,
      silkLit: scaleLinearHex(crimson, 1.24),
      silkPeak: scaleLinearHex(crimson, 1.44),
      brassDk: scaleLinearHex(gold, 0.62),
      brassMid: scaleLinearHex(gold, 0.86),
      brassBase: gold,
      brassLit: scaleLinearHex(gold, 1.20),
      ironDk: scaleLinearHex(gunmetal, 0.60),
      ironBase: gunmetal,
      ironLit: scaleLinearHex(gunmetal, 1.38),
      ironEdge: scaleLinearHex(gunmetal, 1.65),
    },
  };
}

function quantTone(arr, idx) {
  return arr[((idx % arr.length) + arr.length) % arr.length];
}

function synthesizeDuelistSash(pal) {
  const r = pal.ramp;
  const silkTones = [r.silkDeep, r.silkMid, r.silkBase, r.silkLit, r.silkPeak];
  const brassTones = [r.brassDk, r.brassMid, r.brassBase, r.brassLit];
  const ironTones = [r.ironDk, r.ironBase, r.ironLit, r.ironEdge];

  const voxelMap = new Map();
  const stamp = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y) + 4;
    const iz = Math.round(z);
    if (iy < 0) return;
    if (iy < 93 && iz >= 4) return;
    const outBone = iy >= 99 ? 'spine' : 'pelvis';
    const outRegion = outBone === 'spine' ? 'ABDOMEN' : 'PELVIS';
    voxelMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: outBone, region: outRegion });
  };

  const cx = -0.5;
  const cz = -1.0;

  // 1) Asymmetric tilted pleated crimson silk sash wrapping waist (pelvis / spine)
  for (let y = 90; y <= 106; y += 1) {
    const lowFlare = y <= 93 ? 1.1 : 0.0;
    const rxOuter = 19.6 + (y >= 97 ? 0.2 : 0.6) + lowFlare;
    const rzOuter = 12.2 + lowFlare;
    const rxInner = 17.6 + lowFlare;
    const rzInner = 10.2 + lowFlare;
    for (let z = -15; z <= 14; z += 1) {
      for (let x = -22; x <= 21; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const tilt = Math.round(dx * 0.14);
        const ly = y - tilt;
        if (ly < 93 || ly > 103) continue;
        const dOut = (dx / rxOuter) ** 2 + (dz / rzOuter) ** 2;
        const dIn = (dx / rxInner) ** 2 + (dz / rzInner) ** 2;
        if (dOut > 1.0 || dIn < 1.0) continue;

        const bone = y >= 99 ? 'spine' : 'pelvis';
        const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
        const isEdgeTrim = ly === 93 || ly === 103;
        if (isEdgeTrim) {
          const bCol = quantTone(brassTones, Math.floor((x + z + 40) / 3));
          stamp(x, y, z, bCol, 'brass', bone, region);
        } else {
          // Horizontal silk pleat shading in 2-3cm bands
          const pleat = (ly - 94) % 3;
          const blockShift = Math.floor((x + 30) / 4) % 2;
          const tIdx = Math.min(4, Math.max(0, pleat + (dz > 2 ? 1 : 0) + blockShift));
          stamp(x, y, z, silkTones[tIdx], 'silk', bone, region);
        }
      }
    }
  }

  // 2) Sculpted 8-point morningstar signet buckle on front center (pelvis/spine)
  for (let dy = -5; dy <= 5; dy += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const dist = Math.hypot(dx, dy);
      if (dist > 5.4) continue;
      const x = Math.round(cx + dx);
      const y = 98 + dy;
      const bone = y >= 99 ? 'spine' : 'pelvis';
      const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
      const onAxis = Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
      const onDiag = Math.abs(Math.abs(dx) - Math.abs(dy)) <= 1 && dist <= 4.4;
      const starRay = onAxis || onDiag;

      // Backing plate seated flush on sash front
      stamp(x, y, 11, r.ironDk, 'iron', bone, region);
      // Raised gilded bezel & crisp 8-point morningstar rays over dark iron face
      if (dist >= 4.2) {
        stamp(x, y, 12, brassTones[dy >= 0 ? 3 : 2], 'brass', bone, region);
      } else if (dist <= 1.5) {
        stamp(x, y, 12, r.silkPeak, 'silk', bone, region);
        if (dist <= 1.0) stamp(x, y, 13, r.silkPeak, 'silk', bone, region);
      } else if (starRay) {
        stamp(x, y, 12, r.brassLit, 'brass', bone, region);
        if (onAxis && dist >= 1.8 && dist <= 3.6) stamp(x, y, 13, r.brassLit, 'brass', bone, region);
      } else {
        stamp(x, y, 12, r.ironDk, 'iron', bone, region);
      }
    }
  }

  // 3) Twin front-right swallowtail silk sash ends (pelvis -> thigh.R clearing thigh sweep)
  for (let t = 0; t <= 16; t += 1) {
    const y = 94 - t;
    const bone = y >= 90 ? 'pelvis' : 'thigh.R';
    const region = y >= 90 ? 'PELVIS' : 'THIGH_R';
    const flare = t > 9 ? 1 : 0;
    const baseZ = 10 + (t >= 4 ? 1 : 0);
    // Primary tail
    const px = 8 + Math.floor(t * 0.18);
    for (let dx = -1; dx <= 1 + flare; dx += 1) {
      if (t === 16 && dx === 0) continue; // swallowtail notch
      const isBorder = dx === -1 || dx === 1 + flare;
      const col = isBorder && t % 2 === 0 ? r.brassBase : silkTones[(t + Math.abs(dx)) % 4];
      const mat = isBorder && t % 2 === 0 ? 'brass' : 'silk';
      stamp(px + dx, y, baseZ, col, mat, bone, region);
      stamp(px + dx, y, baseZ - 1, r.silkDeep, 'silk', bone, region);
    }
    // Secondary shorter trailing tail
    if (t <= 12) {
      const sx = 12 + Math.floor(t * 0.25);
      for (let dx = -1; dx <= 1; dx += 1) {
        if (t === 12 && dx === 0) continue;
        stamp(sx + dx, y, 9 + (t >= 5 ? 1 : 0), silkTones[Math.min(4, 1 + (t % 3))], 'silk', bone, region);
      }
    }
  }
  // Connect sash ends firmly back to belt front
  for (let x = 7; x <= 14; x += 1) {
    for (let y = 92; y <= 95; y += 1) {
      stamp(x, y, 9, r.silkMid, 'silk', 'pelvis', 'PELVIS');
      stamp(x, y, 10, r.silkLit, 'silk', 'pelvis', 'PELVIS');
    }
  }

  // 4) Left-hip forged iron rapier frog carriage (-X side, clearing thigh.L & hand.L)
  // Upper collar lug joining left side of sash
  for (let y = 90; y <= 96; y += 1) {
    for (let z = -3; z <= 3; z += 1) {
      stamp(-19, y, z, r.ironBase, 'iron', 'pelvis', 'PELVIS');
      stamp(-20, y, z, Math.abs(z) === 3 ? r.brassMid : r.ironLit, Math.abs(z) === 3 ? 'brass' : 'iron', 'pelvis', 'PELVIS');
    }
  }
  // Twin diagonal iron frog carrier straps descending along left hip (bound to thigh.L below y=89)
  for (let step = 0; step <= 18; step += 1) {
    const y = 91 - step;
    const bone = y >= 90 ? 'pelvis' : 'thigh.L';
    const region = y >= 90 ? 'PELVIS' : 'THIGH_L';
    const zFront = Math.round(2 - step * 0.22);
    const zBack = Math.round(-3 - step * 0.48);

    // Front carrier strap
    for (let dx = -21; dx <= -20; dx += 1) {
      const col = step % 4 === 0 ? r.brassBase : ironTones[(step + 1) % 3];
      const mat = step % 4 === 0 ? 'brass' : 'iron';
      stamp(dx, y, zFront, col, mat, bone, region);
      stamp(dx, y, zFront - 1, r.ironDk, 'iron', bone, region);
    }
    // Rear carrier strap
    for (let dx = -21; dx <= -20; dx += 1) {
      const col = step % 5 === 0 ? r.brassMid : ironTones[step % 3];
      const mat = step % 5 === 0 ? 'brass' : 'iron';
      stamp(dx, y, zBack, col, mat, bone, region);
      stamp(dx, y, zBack - 1, r.ironDk, 'iron', bone, region);
    }
    // Bottom cradle cup uniting both straps
    if (step >= 12 && step <= 16) {
      const zMin = Math.min(zBack, zFront);
      const zMax = Math.max(zBack, zFront);
      for (let z = zMin; z <= zMax; z += 1) {
        const isRing = z === zMin || z === zMax || step === 16;
        stamp(-21, y, z, isRing ? r.brassLit : r.silkDeep, isRing ? 'brass' : 'silk', bone, region);
        stamp(-22, y, z, isRing ? r.brassBase : r.ironEdge, isRing ? 'brass' : 'iron', bone, region);
      }
    }
  }
  // Lateral brass D-ring rosette on left hip buckle
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      const dist = Math.hypot(dy, dz);
      if (dist >= 1.2 && dist <= 2.4) {
        stamp(-21, 93 + dy, dz, r.brassLit, 'brass', 'pelvis', 'PELVIS');
      }
    }
  }

  return [...voxelMap.values()];
}

function buildWearableObject(pal) {
  const voxels = synthesizeDuelistSash(pal);
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, list]) => ({ bone, voxels: list }));
  return {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VS,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function packToGrid(wearable, lodLevel) {
  const all = wearable.wearableParts.flatMap((p) => p.voxels);
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of all) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const gx = maxX - minX + 3;
  const gy = maxY - minY + 3;
  const gz = maxZ - minZ + 3;
  const grid = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: VS, materialKeys: MATS });
  const matIdx = new Map(MATS.map((m, i) => [m, i + 1]));
  for (const v of all) {
    if (lodLevel >= 1 && ((v.x + v.y + v.z) & 1) === 1) continue;
    grid.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, matIdx.get(v.material) || 1);
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolvePalette(o);
  const wearable = buildWearableObject(pal);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = packToGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  const drawBatches = Math.max(1, Math.min(4, new Set(wearable.wearableParts.flatMap((p) => p.voxels.map((v) => v.material))).size));
  const stats = { ...(handle.stats || {}), drawBatches };
  if (handle.object3D) handle.object3D.stats = stats;
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
