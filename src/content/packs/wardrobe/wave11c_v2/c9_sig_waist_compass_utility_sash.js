/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_waist_compass_utility_sash.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Compass Utility Sash.
 * Layered explorer utility belt with stitched trim, grommets, recessed glazed
 * brass star-compass buckle with cardinal ticks & red needle, contoured right-hip
 * flap pouch, left-hip chart-scroll tube, and trailing utility sash tail.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const COMPASS_ID = 'c9_sig_waist_compass_utility_sash';
const UNIT = 0.01;
const MATS = Object.freeze(['fabric', 'brass', 'glass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: COMPASS_ID,
  entryId: COMPASS_ID,
  label: 'Compass Utility Sash',
  labelZh: '星盘罗盘勘探腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: UNIT,
  materialId: 'fabric',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh.R']),
  requiredSockets: Object.freeze(['pelvis']),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(c, scale) {
  const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 255) * scale)));
  const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 255) * scale)));
  const b = Math.min(255, Math.max(0, Math.round((c & 255) * scale)));
  return (r << 16) | (g << 8) | b;
}

function blockGrain(x, y, z, hex) {
  const q = (((x >> 1) * 29 + (y >> 1) * 61 + (z >> 1) * 113) % 5) - 2;
  return shadeHex(hex, 1 + q * 0.045);
}

class VoxelLedger {
  constructor() {
    this.map = new Map();
  }
  stamp(x, y, z, color, material, bone, region) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    this.map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  }
  list() {
    return [...this.map.values()];
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(dp.primary, 0x5c3c27);
  const hideDark = 0x3b2416;
  const hideTrim = 0x82573a;
  const brass = normalizeHexNumber(dp.metal, 0xd4a448);
  const brassHi = 0xf2cf72;
  const glass = normalizeHexNumber(dp.accent, 0x76d9f2);
  const needleRed = 0xc93b32;

  const pal = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(glass),
    metal: hexNumberToString(brass),
  };

  const ledger = new VoxelLedger();
  const cx = -0.5;
  const cz = -1.0;

  // 1. Explorer waist utility belt (y=89..98, pelvis) with stitched trim, overlap strap & brass grommets
  for (let y = 89; y <= 98; y += 1) {
    const isEdge = y === 89 || y === 98;
    const isStitch = y === 91 || y === 96;
    const isMid = y === 93 || y === 94;
    for (let x = -21; x <= 20; x += 1) {
      for (let z = -14; z <= 12; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 19.2) ** 2 + (dz / 12.2) ** 2 < 1.0) continue;
        const overlap = dz > 3 && dx < -3 && dx > -13 && y >= 91 && y <= 96 ? 1.0 : 0.0;
        const rxOut = 21.2 + overlap;
        const rzOut = 14.0 + overlap;
        if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
        if (y === 89 && x === 14 && z === 7) continue;
        const onOuter = (dx / (rxOut - 1.0)) ** 2 + (dz / (rzOut - 1.0)) ** 2 >= 1.0;
        const ang = Math.atan2(dz, dx);
        const grommet = isMid && onOuter && Math.abs(Math.sin(ang * 8)) > 0.96;
        const stitch = isStitch && onOuter && ((Math.round(ang * 18) & 1) === 0);
        if (grommet) {
          ledger.stamp(x, y, z, blockGrain(x, y, z, brass), 'brass', 'pelvis', 'PELVIS');
        } else if (stitch) {
          ledger.stamp(x, y, z, blockGrain(x, y, z, hideTrim), 'fabric', 'pelvis', 'PELVIS');
        } else {
          ledger.stamp(x, y, z, blockGrain(x, y, z, isEdge ? hideDark : hide), 'fabric', 'pelvis', 'PELVIS');
        }
      }
    }
  }

  // Keeper loops flanking compass housing
  for (const kx of [-8, 7]) {
    for (let y = 88; y <= 99; y += 1) {
      const bone = y >= 99 ? 'spine' : 'pelvis';
      const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
      for (let z = 10; z <= 12; z += 1) {
        const isRivet = z === 12 && (y === 91 || y === 96);
        ledger.stamp(kx, y, z, blockGrain(kx, y, z, isRivet ? brassHi : hideDark), isRivet ? 'brass' : 'fabric', bone, region);
      }
    }
  }

  // 2. Central recessed glazed brass star-compass buckle (y=88..100, center x=-0.5, z=11..15)
  const compY = 93.5;
  for (let y = 88; y <= 100; y += 1) {
    const bone = y >= 99 ? 'spine' : 'pelvis';
    const region = y >= 99 ? 'ABDOMEN' : 'PELVIS';
    for (let x = -7; x <= 6; x += 1) {
      const dx = x - cx;
      const dy = y - compY;
      const r = Math.hypot(dx, dy);
      if (r > 6.4) continue;
      // Back plate welded directly into front belt
      ledger.stamp(x, y, 11, blockGrain(x, y, 11, brass), 'brass', bone, region);
      ledger.stamp(x, y, 12, blockGrain(x, y, 12, brass), 'brass', bone, region);
      if (r >= 4.2) {
        ledger.stamp(x, y, 13, blockGrain(x, y, 13, r >= 5.0 ? brassHi : brass), 'brass', bone, region);
        const ang = Math.atan2(dy, dx);
        if (Math.abs(Math.sin(ang * 4)) < 0.25 && r >= 4.6 && r <= 6.0) {
          ledger.stamp(x, y, 14, brassHi, 'brass', bone, region);
        }
      } else {
        // Recessed glazed compass dial
        ledger.stamp(x, y, 13, blockGrain(x, y, 13, glass), 'glass', bone, region);
        const pin = r <= 1.1;
        const north = Math.abs(dx) <= 0.8 && dy >= 1 && dy <= 3.6;
        const south = Math.abs(dx) <= 0.8 && dy <= -1 && dy >= -3.6;
        const ew = Math.abs(dy) <= 0.7 && Math.abs(dx) >= 1.5 && Math.abs(dx) <= 3.4;
        if (pin) ledger.stamp(x, y, 14, brassHi, 'brass', bone, region);
        else if (north) ledger.stamp(x, y, 14, needleRed, 'fabric', bone, region);
        else if (south || ew) ledger.stamp(x, y, 14, brass, 'brass', bone, region);
      }
    }
  }
  // Top winding crown / bail loop (y=100..102, spine)
  for (let x = -2; x <= 1; x += 1) {
    ledger.stamp(x, 100, 12, brassHi, 'brass', 'spine', 'ABDOMEN');
    ledger.stamp(x, 101, 12, brass, 'brass', 'spine', 'ABDOMEN');
    if (x === -1 || x === 0) ledger.stamp(x, 102, 12, brassHi, 'brass', 'spine', 'ABDOMEN');
  }

  // 3. Contoured right-hip rounded flap saddlebag pouch (x=19..24, y=80..94, pelvis, clears hand x=28+)
  for (let x = 19; x <= 24; x += 1) {
    for (let y = 80; y <= 94; y += 1) {
      for (let z = -6; z <= 4; z += 1) {
        const nx = (x - 21.5) / 3.0;
        const ny = (y - 87.0) / 7.2;
        const nz = (z + 1.0) / 5.2;
        if (Math.abs(nx) ** 2.4 + Math.abs(ny) ** 2.4 + Math.abs(nz) ** 2.4 > 1.0) continue;
        const isFlap = y >= 88 && x >= 21;
        const isStrap = Math.abs(z + 1) <= 0.8 && x >= 23 && y >= 82 && y <= 92;
        const isClasp = Math.abs(z + 1) <= 0.8 && x >= 23 && y >= 86 && y <= 88;
        if (isClasp) ledger.stamp(x, y, z, brassHi, 'brass', 'pelvis', 'PELVIS');
        else if (isStrap) ledger.stamp(x, y, z, blockGrain(x, y, z, hideDark), 'fabric', 'pelvis', 'PELVIS');
        else if (isFlap) ledger.stamp(x, y, z, blockGrain(x, y, z, hideTrim), 'fabric', 'pelvis', 'PELVIS');
        else ledger.stamp(x, y, z, blockGrain(x, y, z, hide), 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }
  // Right pouch suspension straps into belt
  for (const sz of [-4, 2]) {
    for (let y = 89; y <= 96; y += 1) {
      ledger.stamp(19, y, sz, blockGrain(19, y, sz, hideDark), 'fabric', 'pelvis', 'PELVIS');
      ledger.stamp(20, y, sz, blockGrain(20, y, sz, hideDark), 'fabric', 'pelvis', 'PELVIS');
    }
  }

  // 4. Left-hip cylindrical chart-scroll tube with brass end-caps (x=-24..-19, y=82..89, z=-9..6)
  for (let z = -9; z <= 6; z += 1) {
    const endCap = z <= -7 || z >= 4;
    const band = z === -3 || z === 1;
    const rad = endCap ? 3.2 : band ? 3.0 : 2.7;
    for (let x = -25; x <= -18; x += 1) {
      for (let y = 82; y <= 89; y += 1) {
        const r = Math.hypot(x + 21.5, y - 85.5);
        if (r > rad) continue;
        if (endCap) {
          ledger.stamp(x, y, z, blockGrain(x, y, z, r > 2.3 ? brassHi : brass), 'brass', 'pelvis', 'PELVIS');
        } else if (band) {
          ledger.stamp(x, y, z, blockGrain(x, y, z, hideDark), 'fabric', 'pelvis', 'PELVIS');
        } else {
          ledger.stamp(x, y, z, blockGrain(x, y, z, hide), 'fabric', 'pelvis', 'PELVIS');
        }
      }
    }
  }
  // Left chart-scroll suspension straps up to belt
  for (const sz of [-3, 1]) {
    for (let y = 87; y <= 96; y += 1) {
      ledger.stamp(-19, y, sz, blockGrain(-19, y, sz, hideDark), 'fabric', 'pelvis', 'PELVIS');
      ledger.stamp(-20, y, sz, blockGrain(-20, y, sz, hideDark), 'fabric', 'pelvis', 'PELVIS');
    }
  }

  // 5. Short trailing explorer leather sash tail dropping from front-right (x=6..10, y=73..90)
  for (let y = 73; y <= 90; y += 1) {
    const bone = 'pelvis';
    const region = 'PELVIS';
    const sway = Math.round((90 - y) * 0.12);
    const flare = y < 90 ? Math.ceil((90 - y) * 0.55) : 0;
    const tip = y <= 75 ? (y === 73 ? 2 : 1) : 0;
    for (let x = 6 + sway + tip; x <= 10 + sway - tip; x += 1) {
      const trim = x === 6 + sway || x === 10 + sway || y <= 75;
      ledger.stamp(x, y, 10 + flare, blockGrain(x, y, 10 + flare, trim ? hideDark : hide), 'fabric', bone, region);
      ledger.stamp(x, y, 11 + flare, blockGrain(x, y, 11 + flare, trim ? hideTrim : hide), 'fabric', bone, region);
      if (y === 76 && x === 8 + sway) {
        ledger.stamp(x, y, 12 + flare, brassHi, 'brass', bone, region);
      }
    }
  }

  const voxels = ledger.list();
  const partMap = {};
  for (const v of voxels) {
    if (!partMap[v.bone]) partMap[v.bone] = [];
    partMap[v.bone].push(v);
  }
  const wearable = {
    id: COMPASS_ID,
    name: COMPASS_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: _d2FilterSeamParts(Object.entries(partMap).map(([bone, list]) => ({ bone, voxels: list }))),
  };
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const div = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / div)),
    Math.max(1, Math.ceil((maxY - minY + 1) / div)),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / div)),
    { voxelSizeMeters: UNIT * div, materialKeys: [...MATS] },
  );
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - minX) / div),
      Math.floor((v.y - minY) / div),
      Math.floor((v.z - minZ) / div),
      v.color,
      MATS.indexOf(v.material) + 1,
    );
  }
  const handle = buildCraftAssetHandle(COMPASS_ID, grid, {
    lodLevel,
    id: COMPASS_ID,
    entryId: COMPASS_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["-10,89,10","-10,89,11","-10,90,10","-10,91,10","-11,89,10","-11,89,11","-12,89,10","-12,89,9","-12,90,9","-12,91,9","-13,89,10","-13,89,9","-13,90,9","-13,91,9","-14,89,8","-14,89,9","-14,90,8","-14,91,8","-15,89,7","-15,89,8","-15,89,9","-15,90,7","-15,90,8","-15,91,7","-15,91,8","-15,92,7","-16,89,7","-16,89,8","-16,90,7","-8,88,10","-8,88,11","-8,89,10","-8,89,11","-8,90,10","-9,89,10","-9,89,11","-9,90,10","-9,91,10","10,73,20","10,73,21","10,74,19","10,74,20","10,75,19","10,76,18","10,76,19","10,77,18","10,78,17","10,78,18","10,79,17","10,80,16","10,81,15","10,81,16","10,82,15","10,82,16","10,83,14","10,83,15","10,84,14","10,84,15","10,85,13","10,85,14","10,86,13","10,86,14","10,87,12","10,87,13","10,88,12","10,89,10","10,89,11","10,89,12","10,90,10","10,90,11","11,74,19","11,74,20","11,75,19","11,76,18","11,76,19","11,77,18","11,78,17","11,78,18","11,79,17","11,80,16","11,81,15","11,81,16","11,82,15","11,83,14","11,84,14","11,85,13","11,89,10","11,89,9","11,90,10","11,90,9","11,91,9","11,92,9","12,76,18","12,76,19","12,77,18","12,89,10","12,89,9","12,90,10","12,90,9","12,91,9","12,92,9","13,89,8","13,89,9","13,90,8","13,90,9","13,91,8","14,89,8","14,89,9","14,90,7","14,90,8","14,90,9","14,91,7","14,91,8","14,92,7","15,89,7","15,89,8","15,90,7","15,91,7","16,89,6","6,87,12","6,87,13","6,88,12","6,90,10","7,78,17","7,78,18","7,79,17","7,80,16","7,81,15","7,81,16","7,82,15","7,83,14","7,83,15","7,84,14","7,84,15","7,85,13","7,85,14","7,86,13","7,86,14","7,87,12","7,87,13","7,88,10","7,88,11","7,88,12","7,89,10","7,89,11","7,89,12","7,90,10","7,90,11","7,91,10","8,76,18","8,76,19","8,77,18","8,78,17","8,78,18","8,79,17","8,80,16","8,81,15","8,81,16","8,82,15","8,82,16","8,83,14","8,83,15","8,84,14","8,84,15","8,85,13","8,85,14","8,86,13","8,86,14","8,87,12","8,87,13","8,88,12","8,89,10","8,89,11","8,89,12","8,90,10","8,90,11","8,91,10","8,92,10","9,74,19","9,74,20","9,75,19","9,76,18","9,76,19","9,77,18","9,78,17","9,78,18","9,79,17","9,80,16","9,80,17","9,81,15","9,81,16","9,82,15","9,82,16","9,83,14","9,83,15","9,84,14","9,84,15","9,85,13","9,85,14","9,86,13","9,86,14","9,87,12","9,87,13","9,88,12","9,89,10","9,89,11","9,89,12","9,90,10","9,90,11","9,91,10","9,92,10"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
