/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_dawnstar_ritualskirt.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Lampborn Dawnstar Ritual Skirt.
 * Three-tiered alabaster temple column skirt with antique brass bands, glowing dawnstar runes,
 * and articulated left/right thigh-shin split panels.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const DAWNSTAR_ID = 'c11_wdb_lampborn_dawnstar_ritualskirt';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'brass', 'emissive_rune']);
const MAT_INDEX = Object.freeze({ silk: 1, brass: 2, emissive_rune: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: DAWNSTAR_ID,
  entryId: DAWNSTAR_ID,
  label: 'Lampborn Dawnstar Ritual Skirt',
  labelZh: '灯裔晨星祭礼开衩裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VOXEL_M,
  materialId: 'silk',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tintHex(base, delta) {
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (base & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function blockShade(x, y, z) {
  const bx = x >> 1;
  const by = y >> 1;
  const bz = z >> 1;
  const h = ((bx * 37) ^ (by * 19) ^ (bz * 53)) & 7;
  return (h - 3) * 4;
}

function superNorm(dx, dz, rx, rz, p = 3.6) {
  return Math.pow(Math.abs(dx / rx), p) + Math.pow(Math.abs(dz / rz), p);
}

function makeDawnstarVoxels(pal) {
  const bucket = new Map();
  const canonicalRegion = {
    pelvis: 'PELVIS',
    'thigh.L': 'THIGH_L',
    'thigh.R': 'THIGH_R',
    'shin.L': 'SHIN_L',
    'shin.R': 'SHIN_R',
  };
  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (bone === 'pelvis' && iy < 93 && iz >= 4) return;
    const key = `${ix},${iy},${iz}`;
    if (bucket.has(key)) return;
    bucket.set(key, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region: canonicalRegion[bone] || region });
  };

  // Pelvis high temple sash (y = 89..99) clearing body x=[-17..16], z=[-10..8]
  const pcx = -0.5;
  const pcz = -1.0;
  for (let y = 89; y <= 99; y += 1) {
    const rxI = 20.4;
    const rzI = 13.0;
    const rxO = 22.4;
    const rzO = 14.8;
    for (let x = -24; x <= 23; x += 1) {
      for (let z = -17; z <= 15; z += 1) {
        const dx = x - pcx;
        const dz = z - pcz;
        if (superNorm(dx, dz, rxO, rzO, 4.0) > 1.0) continue;
        if (superNorm(dx, dz, rxI, rzI, 4.0) < 1.0) continue;

        const isMedallion = dz > 11.2 && Math.abs(dx) <= 2.5 && y >= 91 && y <= 97;
        const isRuneCore = dz > 12.2 && Math.abs(dx) <= 1.0 && y >= 93 && y <= 95;
        const isTopRim = y >= 98;
        const isBotRim = y <= 90;
        const d = blockShade(x, y, z);

        if (isRuneCore) {
          put(x, y, z, tintHex(pal.glow, d), 'emissive_rune', 'pelvis', 'waist_sigil');
        } else if (isMedallion || isTopRim || isBotRim) {
          put(x, y, z, tintHex(pal.brass, d), 'brass', 'pelvis', 'waist_trim');
        } else {
          const silkTone = (y === 94) ? pal.ivoryWarm : pal.ivory;
          put(x, y, z, tintHex(silkTone, d), 'silk', 'pelvis', 'waist_sash');
        }
      }
    }
  }

  // Articulated 3-tiered split ritual skirt panels: L (x <= -1) and R (x >= 0)
  // Upper section y=45..88 attaches to thigh.L / thigh.R; lower y=22..44 attaches to shin.L / shin.R.
  // Outer curved column wraps around the hero body envelope with >=2.5cm clearance.
  for (const side of ['L', 'R']) {
    const isLeft = side === 'L';
    const xSign = isLeft ? -1 : 1;

    for (let y = 22; y <= 88; y += 1) {
      const u = (88 - y) / 66;
      const isThigh = y >= 45;
      const bone = isThigh ? `thigh.${side}` : `shin.${side}`;
      const tierFlare = y < 38 ? 2.6 : (y < 60 ? 1.3 : 0.0);

      // Skirt outer contour flares gracefully around [-17..16, -10..8] at hip down to ankles
      const hipEase = y >= 80 ? 2.0 : 0.0;
      const rxO = 22.4 + u * 3.8 + tierFlare + hipEase;
      const rzO = 14.8 + u * 2.4 + tierFlare * 0.65 + hipEase;
      const rxI = rxO - 2.0;
      const rzI = rzO - 2.0;

      const xMin = isLeft ? -31 : 0;
      const xMax = isLeft ? -1 : 30;
      const cz = y >= 45 ? -1.0 : (y >= 32 ? -2.2 : -3.4);

      for (let x = xMin; x <= xMax; x += 1) {
        for (let z = Math.floor(cz - rzO - 1); z <= Math.ceil(cz + rzO + 1); z += 1) {
          const dx = x - pcx;
          const dz = z - cz;
          if (superNorm(dx, dz, rxO, rzO, 3.6) > 1.0) continue;
          if (superNorm(dx, dz, rxI, rzI, 3.6) < 1.0) continue;

          // Deep ritual side slit along the outer flank below y=76
          const isOuterFlank = Math.abs(dx) > rxO * 0.72;
          if (y <= 76 && isOuterFlank && Math.abs(dz) < 3.6) continue;

          const d = blockShade(x, y, z);
          const isBand = y === 22 || y === 23 || y === 38 || y === 39 || y === 60 || y === 61 || y === 88;
          const isSlitEdge = y <= 76 && isOuterFlank && Math.abs(dz) < 5.0;
          const isStarRune = (
            ((y >= 26 && y <= 32) || (y >= 46 && y <= 52) || (y >= 68 && y <= 74))
            && (Math.abs(Math.round(dx)) % 6 === 0)
            && Math.abs(dz) > 6.5
          );
          const isVerticalGold = isSlitEdge || (Math.abs(dx) <= 2.2 && dz > 8.5 && y >= 50 && (y % 2 === 0));

          if (isStarRune) {
            put(x, y, z, tintHex(pal.glow, d), 'emissive_rune', bone, 'dawnstar_rune');
          } else if (isBand || isVerticalGold) {
            put(x, y, z, tintHex(y <= 24 || y === 38 || y === 60 ? pal.brassBright : pal.brass, d), 'brass', bone, 'tier_band');
          } else {
            const tierTone = y < 38 ? pal.ivoryDeep : (y < 60 ? pal.ivoryWarm : pal.ivory);
            const shade = (Math.abs(Math.round(dx + dz)) % 6 === 0) ? d - 6 : d;
            put(x, y, z, tintHex(tierTone, shade), 'silk', bone, isThigh ? 'upper_skirt' : 'lower_skirt');
          }
        }
      }
    }

    // Center-front sun-drop clasp at waist bridge (y=85..90)
    const cxDrop = isLeft ? -1 : 0;
    for (let y = 85; y <= 90; y += 1) {
      put(cxDrop, y, 12, tintHex(y === 87 ? pal.glow : pal.brass, 4), y === 87 ? 'emissive_rune' : 'brass', y >= 89 ? 'pelvis' : `thigh.${side}`, 'front_drop');
    }
    // Small inner brass tab anchoring side hem edges cleanly
    put(isLeft ? -2 : 1, 88, 11, pal.brass, 'brass', `thigh.${side}`, 'anchor_tab');
    void xSign;
  }

  return [...bucket.values()];
}

function buildWearableObject(pal) {
  const voxels = makeDawnstarVoxels(pal);
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  const wearableParts = [...byBone.entries()].map(([bone, list]) => ({ bone, voxels: list }));
  return {
    id: DAWNSTAR_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function gridFromWearable(wearable, lodLevel) {
  let minX = Infinity; let maxX = -Infinity;
  let minY = Infinity; let maxY = -Infinity;
  let minZ = Infinity; let maxZ = -Infinity;
  const flat = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (v.y & 1)) continue;
      if (v.x < minX) minX = v.x;
      if (v.x > maxX) maxX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
      if (v.z < minZ) minZ = v.z;
      if (v.z > maxZ) maxZ = v.z;
      flat.push(v);
    }
  }
  const w = Math.max(1, maxX - minX + 1);
  const h = Math.max(1, maxY - minY + 1);
  const d = Math.max(1, maxZ - minZ + 1);
  const grid = new VoxelCraftGrid(w, h, d, { voxelSizeMeters: VOXEL_M, materialKeys: MAT_KEYS });
  for (const v of flat) {
    grid.set(v.x - minX, v.y - minY, v.z - minZ, v.color, MAT_INDEX[v.material] || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ivory = normalizeHexNumber(src.primary, 0xeae2d2);
  const brass = normalizeHexNumber(src.secondary ?? src.metal, 0xd4a23e);
  const glow = normalizeHexNumber(src.accent, 0xffdc78);

  const pal = {
    ivory,
    ivoryWarm: tintHex(ivory, -14),
    ivoryDeep: tintHex(ivory, -26),
    brass,
    brassBright: tintHex(brass, 18),
    glow,
  };
  const dyePalette = {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(glow),
  };

  const wearable = buildWearableObject(pal);
  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = gridFromWearable(wearable, lodLevel);
  const handle = buildCraftAssetHandle(DAWNSTAR_ID, grid, {
    lodLevel,
    id: DAWNSTAR_ID,
    entryId: DAWNSTAR_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlot: 'outer_bottom',
    mountSlots: ['outer_bottom'],
    layer: 2,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
