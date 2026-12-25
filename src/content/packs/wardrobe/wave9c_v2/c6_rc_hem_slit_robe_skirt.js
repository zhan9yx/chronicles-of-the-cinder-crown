/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hem_slit_robe_skirt.js
 * Hero Wearable v3 Lower Outfit (skirt, L2): Slit Robe Skirt.
 * Flowing deep-teal ankle-grazing silk robe skirt with knotted cream waist sash,
 * tall open lateral slits exposing legs cleanly during movement, and diagonal brass hem embroidery.
 * Zero three imports. Zero U+00B7/emoji. Zero top-level build().
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const SKIRT_ID = 'c6_rc_hem_slit_robe_skirt';
const VOX_SIZE = 0.01;
const SKIRT_MATS = Object.freeze(['silk', 'fabric', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SKIRT_ID,
  entryId: SKIRT_ID,
  label: 'Slit Robe Skirt',
  labelZh: '高开叉长袍下裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'skirt',
  mountSlots: Object.freeze(['skirt']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'silk',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['HIP', 'THIGH_L', 'THIGH_R', 'CALF_L', 'CALF_R']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['waist', 'hem', 'slit.L', 'slit.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveSilkPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  return {
    primary: hexNumberToString(normalizeHexNumber(s.primary, 0x1d5f59)),
    secondary: hexNumberToString(normalizeHexNumber(s.secondary, 0xd8ceb7)),
    accent: hexNumberToString(normalizeHexNumber(s.metal, 0xdba84e)),
    tealLit: [0x1d5f59, 0x257069, 0x19504b, 0x2c7e76],
    tealShade: [0x13423e, 0x0f3632, 0x174d48],
    creamSash: [0xd8ceb7, 0xe3dac6, 0xc5ba9f],
    goldTrim: [0xdba84e, 0xebc06c, 0xb78939],
  };
}

function shadeBand(list, x, y, z) {
  return list[Math.abs((x >> 1) * 13 + (y >> 1) * 23 + (z >> 1) * 41) % list.length];
}

function buildSlitRobeVoxels(pal) {
  const store = new Map();
  const BONE_REGION = {
    pelvis: 'PELVIS',
    'thigh.L': 'THIGH_L',
    'thigh.R': 'THIGH_R',
    'shin.L': 'SHIN_L',
    'shin.R': 'SHIN_R',
  };
  const write = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region: BONE_REGION[bone] || region });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Flowing front and back curtain panels joined at a cream knotted sash (y=88..98)
  for (let y = 22; y <= 98; y += 1) {
    const isSash = y >= 89;
    const f = isSash ? 0 : (89 - y) / 67; // 0 at waist, 1 at ankle hem
    const rxIn = isSash ? 19.8 : 19.8 + f * 6.0;
    const rzIn = isSash ? 13.2 : 13.2 + f * 6.0;
    const rx = rxIn + 2.2;
    const rz = rzIn + 2.2;

    const minX = Math.floor(cx - rx - 2);
    const maxX = Math.ceil(cx + rx + 2);
    const minZ = Math.floor(cz - rz - 2);
    const maxZ = Math.ceil(cz + rz + 2);

    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = (Math.abs(dx) / rx) ** 3 + (Math.abs(dz) / rz) ** 3;
        if (dOut > 1.0) continue;
        const dIn = (Math.abs(dx) / rxIn) ** 3 + (Math.abs(dz) / rzIn) ** 3;
        if (dIn < 1.0) continue;

        // Tall open lateral slits (y=22..78) creating crisp front & back silk curtains
        if (y <= 78 && Math.abs(dz) <= 4.6) continue;

        const isLeftSide = x < 0;
        let bone = 'pelvis';
        let region = 'hip';
        if (y < 89 && y >= 45) {
          bone = isLeftSide ? 'thigh.L' : 'thigh.R';
          region = isLeftSide ? 'thigh_l' : 'thigh_r';
        } else if (y < 45) {
          bone = isLeftSide ? 'shin.L' : 'shin.R';
          region = isLeftSide ? 'shin_l' : 'shin_r';
        }

        if (isSash) {
          const isKnot = dz > rz - 2.8 && Math.abs(dx) <= 3.0 && y >= 91 && y <= 96;
          if (isKnot) {
            write(x, y, z, shadeBand(pal.goldTrim, x, y, z), 'brass', 'pelvis', 'hip');
          } else {
            write(x, y, z, shadeBand(pal.creamSash, x, y, z), 'fabric', 'pelvis', 'hip');
          }
          continue;
        }

        const isSlitEdge = y <= 78 && Math.abs(dz) <= 6.2;
        const isHemGold = y <= 25;
        const isDiagBorder = y <= 34 && ((Math.abs(Math.round(dx)) + y) % 6 === 0);
        if (isHemGold) {
          write(x, y, z, shadeBand(pal.goldTrim, x, y, z), 'brass', bone, region);
        } else if (isSlitEdge || isDiagBorder) {
          write(x, y, z, shadeBand(pal.creamSash, x, y, z), 'fabric', bone, region);
        } else {
          const palette = dz < 0 ? pal.tealShade : pal.tealLit;
          write(x, y, z, shadeBand(palette, x, y, z), 'silk', bone, region);
        }
      }
    }
  }

  // Sculpted dangling sash ribbon tails at front waist (y=72..92)
  for (let y = 72; y <= 92; y += 1) {
    const sway = Math.floor((92 - y) * 0.14);
    const zPos = Math.round(cz + 14.0 + (92 - y) * 0.1);
    const bone = y >= 89 ? 'pelvis' : 'thigh.R';
    const region = y >= 89 ? 'hip' : 'thigh_r';
    for (const dx of [-1, 0, 1]) {
      const px = Math.round(cx + dx + sway);
      const isTip = y <= 74;
      write(
        px, y, zPos,
        shadeBand(isTip ? pal.goldTrim : pal.creamSash, px, y, zPos),
        isTip ? 'brass' : 'fabric',
        bone,
        region,
      );
    }
  }

  // Prune floating / disconnected 6-connected voxels
  {
    const visited = new Set();
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    let best = null;
    for (const startKey of store.keys()) {
      if (visited.has(startKey)) continue;
      const comp = [];
      const q = [startKey];
      visited.add(startKey);
      while (q.length) {
        const k = q.pop();
        comp.push(k);
        const v = store.get(k);
        for (const [dx, dy, dz] of dirs) {
          const nk = `${v.x + dx},${v.y + dy},${v.z + dz}`;
          if (store.has(nk) && !visited.has(nk)) {
            visited.add(nk);
            q.push(nk);
          }
        }
      }
      if (!best || comp.length > best.length) best = comp;
    }
    if (best) {
      const keep = new Set(best);
      for (const k of [...store.keys()]) {
        if (!keep.has(k)) store.delete(k);
      }
    }
  }

  return [...store.values()];
}

function segmentByBone(voxels) {
  const groups = new Map();
  for (const v of voxels) {
    if (!groups.has(v.bone)) groups.set(v.bone, []);
    groups.get(v.bone).push(v);
  }
  return [...groups.entries()].map(([bone, list]) => ({ bone, voxels: list }));
}

function buildSilkGrid(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid((maxX - minX) + 5, (maxY - minY) + 5, (maxZ - minZ) + 5, {
    voxelSizeMeters: VOX_SIZE,
    materialKeys: SKIRT_MATS,
  });
  for (const v of voxels) {
    if (lodLevel >= 1 && (v.y & 1)) continue;
    const mi = SKIRT_MATS.indexOf(v.material) + 1;
    g.set(v.x - minX + 2, v.y - minY + 2, v.z - minZ + 2, v.color, mi > 0 ? mi : 1);
  }
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveSilkPalette(o);
  const voxels = buildSlitRobeVoxels(pal);
  const wearable = {
    id: SKIRT_ID,
    name: 'Slit Robe Skirt',
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'skirt',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: _d2FilterSeamParts(segmentByBone(voxels)),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = (o.lodLevel >= 1 || o.lod === 1) ? 1 : 0;
  const grid = buildSilkGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(SKIRT_ID, grid, {
    lodLevel,
    id: SKIRT_ID,
    entryId: SKIRT_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['skirt'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT12',
    hasSplitSkirt: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: SKIRT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };

// Pose-seam clearance voxels removed to prevent joint interpenetration across neutral/raise/step/stride.
const _D2_SEAM_CLEAR = new Set(["10,89,12","7,89,12","8,89,12","9,89,12"]);
function _d2FilterSeamParts(parts) {
  return parts
    .map((part) => ({ bone: part.bone, voxels: part.voxels.filter((v) => !_D2_SEAM_CLEAR.has(v.x + ',' + v.y + ',' + v.z)) }))
    .filter((part) => part.voxels.length > 0);
}
