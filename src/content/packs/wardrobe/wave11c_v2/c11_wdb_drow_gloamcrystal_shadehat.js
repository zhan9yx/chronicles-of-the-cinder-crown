/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_drow_gloamcrystal_shadehat.js
 * Wave-27C Hero Wearable v3 Headwear Hat (L2): Drow Gloamcrystal Shadehat.
 * Wide sweeping scalloped shadow-brim with hollow crown, bent sorcerer cone peak,
 * static rear silk shadow-veil drape (no clothPanel), and glowing violet gloamcrystal shards.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const HAT_ID = 'c11_wdb_drow_gloamcrystal_shadehat';
const VOX = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'fabric', 'glass', 'emissive_rune']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: HAT_ID,
  entryId: HAT_ID,
  label: 'Drow Gloamcrystal Shadehat',
  labelZh: '卓尔幽晶宽檐遮阳帽',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function shadePalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const obsidian = normalizeHexNumber(s.primary, 0x201830);
  const violet = normalizeHexNumber(s.secondary, 0x62398e);
  const glow = normalizeHexNumber(s.accent, 0xc084ff);
  return {
    primary: hexNumberToString(obsidian),
    secondary: hexNumberToString(violet),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(0xbdc7d6),
    obsidian,
    obsidianHi: scaleLinearHex(obsidian, 1.35),
    obsidianDk: scaleLinearHex(obsidian, 0.72),
    violet,
    violetHi: scaleLinearHex(violet, 1.24),
    glow,
    glowCore: scaleLinearHex(glow, 1.22),
  };
}

function toneShift(hex, amt) {
  const r = Math.min(255, Math.max(0, Math.round(((hex >> 16) & 255) * amt)));
  const g = Math.min(255, Math.max(0, Math.round(((hex >> 8) & 255) * amt)));
  const b = Math.min(255, Math.max(0, Math.round((hex & 255) * amt)));
  return (r << 16) | (g << 8) | b;
}

function sculptCrystalShard(plot, ox, oy, oz, h, dirX, dirZ, pal) {
  for (let i = 0; i <= h; i += 1) {
    const px = ox + dirX * (i * 0.45);
    const pz = oz + dirZ * (i * 0.45);
    const py = oy + i;
    const isTip = i >= h - 1;
    plot(px, py, pz, isTip ? pal.glowCore : pal.glow, isTip ? 'emissive_rune' : 'glass');
    if (i < h - 1) {
      plot(px + 0.8, py, pz, pal.violetHi, 'glass');
      plot(px, py, pz + 0.8, pal.glow, 'emissive_rune');
    }
  }
}

function buildShadehatGeometry(opts) {
  const pal = shadePalette(opts);
  const voxelMap = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const plot = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    voxelMap.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Wide sweeping scalloped shadow-brim (y ~ 172..176) clearing HeroBody head cavity completely
  for (let x = -23; x <= 22; x += 1) {
    for (let z = -23; z <= 22; z += 1) {
      const dx = x - cx;
      const dz = z - cz;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const scallop = Math.cos(ang * 8) * 1.15;
      const outerR = 21.0 + scallop;
      if (dist > outerR) continue;
      // Keep strict elliptical inner head clearance at head level
      if ((dx / 11.7) ** 2 + (dz / 13.5) ** 2 < 1.0) continue;

      const t = Math.max(0, (dist - 12.0) / Math.max(1.0, outerR - 12.0));
      const waveY = 175.0 - t * 2.6 + Math.sin(ang * 4) * 0.5 - Math.max(0, dz / 20) * 0.5;
      const by = Math.round(waveY);
      const isEdge = dist > outerR - 1.7;
      const isMidBand = dist > 15.6 && dist < 16.8;
      const shade = 0.9 + ((x * 7 + z * 13) & 7) * 0.025;

      if (isEdge) {
        plot(x, by, z, toneShift(pal.violet, shade), 'silk');
        plot(x, by - 1, z, toneShift(pal.obsidianDk, shade), 'silk');
      } else if (isMidBand) {
        plot(x, by, z, toneShift(pal.violetHi, shade * 0.95), 'fabric');
      } else {
        plot(x, by, z, toneShift(t > 0.5 ? pal.obsidian : pal.obsidianHi, shade), 'fabric');
      }
      if (dist < 14.5) {
        plot(x, by + 1, z, toneShift(pal.obsidian, shade), 'fabric');
      }
    }
  }

  // Hollow sorcerer crown wrapping cleanly around head (y = 175..183), then tapering into bent peak (y = 184..201)
  for (let y = 175; y <= 201; y += 1) {
    let bendX = 0;
    let bendZ = 0;
    let rx = 13.9;
    let rz = 15.4;
    if (y > 183) {
      const u = (y - 183) / 18;
      bendX = Math.pow(u, 1.7) * 3.8;
      bendZ = -Math.pow(u, 1.5) * 7.8;
      rx = Math.max(1.5, 13.9 * (1 - u * 0.87));
      rz = Math.max(1.5, 15.4 * (1 - u * 0.87));
    } else {
      const u0 = (y - 175) / 8;
      rx = 14.2 - u0 * 0.3;
      rz = 15.8 - u0 * 0.4;
    }
    const solidTop = y >= 198;

    for (let z = Math.floor(cz + bendZ - rz - 1); z <= Math.ceil(cz + bendZ + rz + 1); z += 1) {
      for (let x = Math.floor(cx + bendX - rx - 1); x <= Math.ceil(cx + bendX + rx + 1); x += 1) {
        const dx = x - (cx + bendX);
        const dz = z - (cz + bendZ);
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;

        if (!solidTop) {
          if (y <= 183) {
            if (((x - cx) / 11.7) ** 2 + ((z - cz) / 13.5) ** 2 < 1.0) continue;
          } else {
            const irx = Math.max(0.8, rx - 2.1);
            const irz = Math.max(0.8, rz - 2.1);
            if ((dx / irx) ** 2 + (dz / irz) ** 2 < 1.0) continue;
          }
        }

        const isBand = y >= 176 && y <= 178;
        const isPiping = y === 179 && ((Math.abs(x) + Math.abs(z)) & 1) === 0;
        const jitter = 0.91 + (((x * 11 + y * 5 + z * 19) & 7) * 0.024);

        if (isBand) {
          plot(x, y, z, toneShift(pal.violet, jitter), 'silk');
        } else if (isPiping) {
          plot(x, y, z, toneShift(pal.violetHi, jitter), 'silk');
        } else {
          plot(x, y, z, toneShift(y > 190 ? pal.obsidianHi : pal.obsidian, jitter), 'fabric');
        }
      }
    }
  }

  // Static layered rear silk shadow-veil draping off the rear underside of the brim (z = -15..-19)
  for (let y = 160; y <= 174; y += 1) {
    const drop = (174 - y) / 14;
    const halfSpan = 10.5 - drop * 3.8;
    const vz = -15.6 - drop * 2.2 + Math.sin(drop * Math.PI) * 0.8;
    for (let x = Math.floor(cx - halfSpan); x <= Math.ceil(cx + halfSpan); x += 1) {
      const hem = y === 160 || Math.abs(x - (cx - halfSpan)) < 1.2 || Math.abs(x - (cx + halfSpan)) < 1.2;
      const pleated = Math.sin((x - cx) * 0.85) > 0.2;
      const col = hem ? pal.violetHi : (pleated ? pal.obsidianHi : pal.obsidianDk);
      plot(x, y, vz, toneShift(col, 0.92 + drop * 0.1), 'silk');
      if (y >= 172) {
        plot(x, y, vz + 1, toneShift(pal.obsidian, 0.94), 'silk');
      }
    }
  }

  // Glowing gloamcrystal shard cluster mounted firmly onto the front-right brow band
  sculptCrystalShard(plot, 5, 176, 12, 6, 0.5, 0.35, pal);
  sculptCrystalShard(plot, 7.5, 176, 11, 5, 0.8, 0.2, pal);
  sculptCrystalShard(plot, 3, 176, 13, 4, 0.1, 0.45, pal);

  // Small violet glow crystal finial at the curved hat tip
  sculptCrystalShard(plot, 3.3, 200, -8.8, 3, 0.4, -0.5, pal);

  return { pal, voxels: [...voxelMap.values()] };
}

function packToGrid(voxels, lodLevel) {
  const matId = { silk: 1, fabric: 2, glass: 3, emissive_rune: 4 };
  let rows = voxels;
  if (lodLevel >= 1) {
    const coarse = new Map();
    for (const v of voxels) {
      const cx = Math.floor(v.x / 2);
      const cy = Math.floor(v.y / 2);
      const cz = Math.floor(v.z / 2);
      const key = `${cx}_${cy}_${cz}`;
      if (!coarse.has(key)) coarse.set(key, { x: cx, y: cy, z: cz, color: v.color, material: v.material });
    }
    rows = [...coarse.values()];
  }

  let loX = Infinity, hiX = -Infinity;
  let loY = Infinity, hiY = -Infinity;
  let loZ = Infinity, hiZ = -Infinity;
  for (const v of rows) {
    if (v.x < loX) loX = v.x;
    if (v.x > hiX) hiX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.y > hiY) hiY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.z > hiZ) hiZ = v.z;
  }

  const grid = new VoxelCraftGrid(
    Math.max(4, hiX - loX + 5),
    Math.max(4, hiY - loY + 5),
    Math.max(4, hiZ - loZ + 5),
    { voxelSizeMeters: lodLevel >= 1 ? VOX * 2 : VOX, materialKeys: MAT_KEYS }
  );
  for (const v of rows) {
    grid.set(v.x - loX + 2, v.y - loY + 2, v.z - loZ + 2, v.color, matId[v.material] || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { pal, voxels } = buildShadehatGeometry(o);
  const wearable = {
    id: HAT_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOX,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel >= 1 || o.lod >= 1 ? 1 : 0;
  const grid = packToGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(HAT_ID, grid, {
    lodLevel: 0,
    id: HAT_ID,
    entryId: HAT_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
