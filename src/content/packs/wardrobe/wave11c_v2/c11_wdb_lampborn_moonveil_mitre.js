/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_moonveil_mitre.js
 * Wave-27C Hero Wearable v3 Headwear Hat (L2): Lampborn Moonveil Mitre.
 * Tall twin-peaked ivory silk temple mitre with brass filigree bands, glowing
 * crescent moon emblem, and draped rear silk lappet ribbons.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MITRE_ID = 'c11_wdb_lampborn_moonveil_mitre';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'brass', 'emissive_rune']);
const MAT_INDEX = Object.freeze({ silk: 1, brass: 2, emissive_rune: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: MITRE_ID,
  entryId: MITRE_ID,
  label: 'Lampborn Moonveil Mitre',
  labelZh: '灯裔月纱高冠礼帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VOXEL_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  occludesBodyRegions: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  hairCoexistence: 'hair.under_hat',
  sourceRefPath: 'src/content/packs/wardrobe/wave11c_v2/c11_wdb_lampborn_moonveil_mitre.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadeHex(hex, factor) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function hashTone(x, y, z) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return n - Math.floor(n);
}

class MitreCanvas {
  constructor() {
    this.cells = new Map();
  }

  plot(x, y, z, color, material, bone = 'head', region = 'HEAD') {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (yi < 0) return;
    // Leave clean side openings for feline ears (|x|<=14, y=173..188, z=-5..2)
    if (yi >= 173 && yi <= 188 && zi >= -5 && zi <= 2 && Math.abs(xi + 0.5) >= 8.5) return;
    this.cells.set(`${xi},${yi},${zi}`, {
      x: xi,
      y: yi,
      z: zi,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  }

  erase(x, y, z) {
    this.cells.delete(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
  }

  toArray() {
    return Array.from(this.cells.values());
  }
}

function buildMitrePalette(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const ivory = normalizeHexNumber(s.primary, 0xede5d4);
  const brass = normalizeHexNumber(s.metal, 0xd8a842);
  const glow = normalizeHexNumber(s.accent, 0xffe08a);
  const indigo = normalizeHexNumber(s.secondary, 0x2b3554);
  return {
    primary: hexNumberToString(ivory),
    secondary: hexNumberToString(indigo),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(brass),
    ivory,
    brass,
    glow,
    indigo,
  };
}

function generateMitreVoxels(pal) {
  const canvas = new MitreCanvas();
  const cx = -0.5;
  const cz = -1.0;

  // 1. Hollow twin-peaked mitre body (y=174..206) clear of HeroBody head (x=[-10,9], y=[157,183], z=[-13,11])
  for (let y = 174; y <= 206; y += 1) {
    const t = (y - 174) / 32;
    const rxOut = 13.8 * (1 - t * 0.42) + (y <= 178 ? 0.5 : 0);
    const rzOut = 15.4 * (1 - t * 0.50) + (y <= 178 ? 0.4 : 0);
    const wallThick = y <= 178 ? 1.8 : 1.7;
    const rxIn = Math.max(0.4, rxOut - wallThick);
    const rzIn = Math.max(0.4, rzOut - wallThick);

    for (let x = -15; x <= 14; x += 1) {
      for (let z = -18; z <= 16; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dOut = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        if (dOut > 1.0) continue;

        const dIn = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        const needsCavity = y <= 185;
        if (needsCavity && dIn < 1.0) continue;
        if (!needsCavity && y < 194 && dIn < 0.88) continue;

        // Saddle dip carving twin front & back peaks
        if (y >= 191) {
          const dipDepth = (y - 190) * 0.72;
          if (Math.abs(dz) < dipDepth) continue;
        }

        const n = hashTone(x, y, z);
        const onRim = y === 174 || y === 175 || y === 176;
        const onEdgeTrim = y >= 191 && Math.abs(Math.abs(dz) - (y - 190) * 0.72) < 1.3;
        const onCenterStripe = Math.abs(dx) <= 1.1 && (dz > 2 || dz < -2);
        const onCrossStripe = y === 183 && Math.abs(dz) <= 13;
        const onSideDiamond = Math.abs(Math.abs(dx) - rxOut + 0.8) < 1.5 && Math.abs(dz) <= 1 && y >= 179 && y <= 187;

        let color;
        let mat = 'silk';
        if (onRim) {
          mat = y === 175 ? 'brass' : (y === 174 ? 'silk' : 'brass');
          color = y === 174
            ? shadeHex(pal.indigo, 0.90 + n * 0.22)
            : shadeHex(pal.brass, 0.88 + n * 0.26);
        } else if (onEdgeTrim || onCenterStripe || onCrossStripe || onSideDiamond) {
          mat = 'brass';
          color = shadeHex(pal.brass, 0.86 + n * 0.28);
        } else {
          // Subtle pleated silk vertical shading
          const pleat = 0.92 + 0.08 * Math.sin(Math.atan2(dz, dx) * 14);
          color = shadeHex(pal.ivory, pleat * (0.93 + n * 0.14));
        }

        canvas.plot(x, y, z, color, mat, 'head', 'HEAD');
      }
    }
  }

  // 2. Sculpted glowing crescent moon emblem on front peak (facing +Z)
  for (let y = 186; y <= 198; y += 1) {
    for (let x = -5; x <= 4; x += 1) {
      const dx = x - cx;
      const dy = y - 192;
      const rOuter = Math.hypot(dx, dy);
      const rInner = Math.hypot(dx - 1.6, dy - 0.5);
      if (rOuter <= 4.3 && rInner >= 2.9) {
        const t = (y - 174) / 32;
        const rzSurface = 15.0 * (1 - t * 0.50);
        const rxSurface = 13.4 * (1 - t * 0.42);
        const zFront = Math.round(cz + rzSurface * Math.sqrt(Math.max(0.05, 1 - (dx / rxSurface) ** 2))) + 1;
        const n = hashTone(x, y, zFront);
        canvas.plot(x, y, zFront, shadeHex(pal.glow, 0.92 + n * 0.18), 'emissive_rune', 'head', 'HEAD');
        // Brass halo backing voxel to firmly weld emblem to mitre face
        canvas.plot(x, y, zFront - 1, shadeHex(pal.brass, 0.92 + n * 0.16), 'brass', 'head', 'HEAD');
        canvas.plot(x, y, zFront - 2, shadeHex(pal.brass, 0.90 + n * 0.16), 'brass', 'head', 'HEAD');
      }
    }
  }

  // 3. Peak brass finial pips atop front and back mitre points (welded into peak ridge)
  for (const zSign of [1, -1]) {
    const zBase = zSign > 0 ? Math.round(cz + 6) : Math.round(cz - 6);
    for (let y = 200; y <= 206; y += 1) {
      const n = hashTone(0, y, zBase);
      canvas.plot(-1, y, zBase, shadeHex(pal.brass, 0.95 + n * 0.15), 'brass', 'head', 'HEAD');
      canvas.plot(0, y, zBase, shadeHex(pal.brass, 0.95 + n * 0.15), 'brass', 'head', 'HEAD');
      if (y <= 203) {
        canvas.plot(-1, y, zBase - zSign, shadeHex(pal.brass, 0.92 + n * 0.14), 'brass', 'head', 'HEAD');
        canvas.plot(0, y, zBase - zSign, shadeHex(pal.brass, 0.92 + n * 0.14), 'brass', 'head', 'HEAD');
      }
      if (y === 205 || y === 206) {
        canvas.plot(0, y, zBase + zSign, shadeHex(pal.glow, 0.96 + n * 0.12), 'emissive_rune', 'head', 'HEAD');
        canvas.plot(-1, y, zBase + zSign, shadeHex(pal.glow, 0.96 + n * 0.12), 'emissive_rune', 'head', 'HEAD');
      }
    }
  }

  // 4. Twin draped rear silk lappet ribbons welded to rear lower rim (z=-15..-17)
  for (const side of [-1, 1]) {
    for (let y = 152; y <= 176; y += 1) {
      const f = (176 - y) / 24;
      const swayX = side * (3.2 + f * 1.4);
      const zBack = Math.round(-15.0 - Math.sin(f * Math.PI * 0.85) * 1.2);
      const xCenter = Math.round(cx + swayX);
      const halfW = y <= 156 ? 2 : 1;
      for (let ox = -halfW; ox <= halfW; ox += 1) {
        const px = xCenter + ox;
        const n = hashTone(px, y, zBack);
        let col;
        let mat = 'silk';
        if (y <= 154) {
          mat = 'brass';
          col = shadeHex(pal.brass, 0.88 + n * 0.24);
        } else if (y === 155 || y === 156) {
          col = shadeHex(pal.indigo, 0.92 + n * 0.20);
        } else if (ox === 0 && y % 3 === 0) {
          mat = 'brass';
          col = shadeHex(pal.brass, 0.90 + n * 0.20);
        } else {
          col = shadeHex(pal.ivory, 0.90 + n * 0.18);
        }
        const bone = 'head';
        const region = 'HEAD';
        canvas.plot(px, y, zBack, col, mat, bone, region);
        if (y >= 175) {
          // Weld firmly into rear rim wall above z=-13 occiput bump
          canvas.plot(px, y, zBack + 1, col, mat, 'head', 'HEAD');
        }
      }
    }
  }

  return canvas.toArray();
}

function buildGridFromVoxels(voxels, lodLevel) {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  if (lodLevel >= 1) {
    const step = 2;
    const dimX = Math.max(1, Math.ceil((maxX - minX + 1) / step) + 2);
    const dimY = Math.max(1, Math.ceil((maxY - minY + 1) / step) + 2);
    const dimZ = Math.max(1, Math.ceil((maxZ - minZ + 1) / step) + 2);
    const g = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: VOXEL_M * step, materialKeys: MAT_KEYS });
    const placed = new Set();
    for (const v of voxels) {
      const gx = Math.floor((v.x - minX) / step) + 1;
      const gy = Math.floor((v.y - minY) / step) + 1;
      const gz = Math.floor((v.z - minZ) / step) + 1;
      const key = `${gx},${gy},${gz}`;
      if (placed.has(key)) continue;
      placed.add(key);
      g.set(gx, gy, gz, v.color, MAT_INDEX[v.material] || 1);
    }
    return g;
  }

  const dimX = (maxX - minX + 1) + 2;
  const dimY = (maxY - minY + 1) + 2;
  const dimZ = (maxZ - minZ + 1) + 2;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: VOXEL_M, materialKeys: MAT_KEYS });
  for (const v of voxels) {
    g.set(v.x - minX + 1, v.y - minY + 1, v.z - minZ + 1, v.color, MAT_INDEX[v.material] || 1);
  }
  return g;
}

function splitWearableParts(voxels) {
  const byBone = new Map();
  for (const v of voxels) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return Array.from(byBone.entries()).map(([bone, list]) => ({ bone, voxels: list }));
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = buildMitrePalette(o);
  const voxels = generateMitreVoxels(pal);
  const wearable = {
    id: MITRE_ID,
    name: MITRE_ID,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: splitWearableParts(voxels),
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lod = o.lodLevel >= 1 || o.lod === 1 ? 1 : 0;
  const grid = buildGridFromVoxels(voxels, lod);
  const dyePalette = {
    primary: pal.primary,
    secondary: pal.secondary,
    accent: pal.accent,
    metal: pal.metal,
  };
  const garmentMeta = { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M };
  const handle = buildCraftAssetHandle(MITRE_ID, grid, {
    lodLevel: lod,
    id: MITRE_ID,
    entryId: MITRE_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    materialId: 'silk',
    hairCoexistence: 'hair.under_hat',
    garmentMeta,
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette,
    garmentMeta,
    meta: garmentMeta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
