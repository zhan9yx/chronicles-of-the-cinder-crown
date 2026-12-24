/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_tiefling_bellchime_pleatskirt.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Tiefling Bellchime Pleat Skirt.
 * Crimson-and-ebony accordion-pleated skirt with cinched hip yoke, deep hip splits, and tiny
 * hanging brass bell-chime drops along the pleated flare.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const BELL_ID = 'c11_wdb_tiefling_bellchime_pleatskirt';
const VOX = 0.01;
const MAT_LIST = Object.freeze(['silk', 'fabric', 'brass']);
const MAT_CODE = Object.freeze({ silk: 1, fabric: 2, brass: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: BELL_ID,
  entryId: BELL_ID,
  label: 'Tiefling Bellchime Pleat Skirt',
  labelZh: '提夫林铃铎百褶裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VOX,
  materialId: 'silk',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function clampByte(n) {
  return n < 0 ? 0 : (n > 255 ? 255 : n);
}

function shadeRGB(hex, delta) {
  const r = clampByte(((hex >> 16) & 255) + delta);
  const g = clampByte(((hex >> 8) & 255) + delta);
  const b = clampByte((hex & 255) + delta);
  return (r << 16) | (g << 8) | b;
}

function weaveJitter(x, y, z) {
  return (((((x >> 1) * 13) ^ ((y >> 1) * 23) ^ ((z >> 1) * 31)) & 7) - 3) * 3;
}

function roundedBox(dx, dz, rx, rz) {
  return Math.pow(Math.abs(dx / rx), 3.8) + Math.pow(Math.abs(dz / rz), 3.8);
}

function collectPleatVoxels(pal) {
  const out = new Map();
  const CANON_REGION = { pelvis: 'PELVIS', 'thigh.L': 'THIGH_L', 'thigh.R': 'THIGH_R' };
  const stamp = (x, y, z, color, material, bone, _region) => {
    const k = `${x},${y},${z}`;
    const region = CANON_REGION[bone] || _region;
    if (!out.has(k)) out.set(k, { x, y, z, color: color & 0xffffff, material, bone, region });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Cinched ebony-fabric hip yoke (y = 89..98)
  for (let y = 89; y <= 98; y += 1) {
    const rxO = 22.6;
    const rzO = 16.0;
    const rxI = 20.6;
    const rzI = 14.0;
    for (let x = -24; x <= 23; x += 1) {
      for (let z = -17; z <= 15; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (roundedBox(dx, dz, rxO, rzO) > 1.0) continue;
        if (roundedBox(dx, dz, rxI, rzI) < 1.0) continue;
        const j = weaveJitter(x, y, z);
        const isLace = dz > 12.0 && Math.abs(dx) <= 2.2 && (y === 91 || y === 94 || y === 97);
        const isRim = y === 98 || y === 89;
        if (isLace) {
          stamp(x, y, z, shadeRGB(pal.brass, j), 'brass', 'pelvis', 'yoke_lacing');
        } else if (isRim) {
          stamp(x, y, z, shadeRGB(pal.crimsonDark, j), 'silk', 'pelvis', 'yoke_piping');
        } else {
          stamp(x, y, z, shadeRGB(pal.ebony, j), 'fabric', 'pelvis', 'hip_yoke');
        }
      }
    }
  }

  // Accordion pleated flared thigh skirt (y = 48..88), split cleanly across left/right legs
  for (const side of ['L', 'R']) {
    const isL = side === 'L';
    const bone = `thigh.${side}`;
    const xMin = isL ? -30 : 0;
    const xMax = isL ? -1 : 29;

    for (let y = 48; y <= 88; y += 1) {
      const t = (88 - y) / 40;
      const rxBase = 24.0 + Math.pow(t, 1.06) * 5.0;
      const rzBase = 16.4 + Math.pow(t, 1.06) * 3.8;

      for (let x = xMin; x <= xMax; x += 1) {
        for (let z = Math.floor(cz - rzBase - 2); z <= Math.ceil(cz + rzBase + 2); z += 1) {
          const dx = x - cx;
          const dz = z - cz;
          const ang = Math.atan2(dz, dx);

          // Open deep hip slit on the outer side below y=78
          if (y <= 78 && Math.abs(dx) > rxBase * 0.72 && Math.abs(dz) < 3.6) continue;

          const pleatRidge = Math.sin(ang * 14) * (0.35 + t * 0.95);
          const rxO = rxBase + pleatRidge;
          const rzO = rzBase + pleatRidge * 0.7;
          const rxI = rxBase - 1.9;
          const rzI = rzBase - 1.9;

          if (roundedBox(dx, dz, rxO, rzO) > 1.0) continue;
          if (roundedBox(dx, dz, rxI, rzI) < 1.0) continue;

          const j = weaveJitter(x, y, z);
          const isHemBand = y <= 50;
          const isCrest = Math.sin(ang * 14) > 0.1;

          if (isHemBand) {
            const isBrassTrim = y === 48 && ((Math.abs(x) + Math.abs(z)) % 4 === 0);
            stamp(x, y, z, shadeRGB(isBrassTrim ? pal.brass : pal.ebony, j), isBrassTrim ? 'brass' : 'fabric', bone, 'hem_trim');
            if (y === 48 && Math.abs(dz) > 7.5 && (Math.abs(x) % 5 === 1)) {
              stamp(x, 47, z, shadeRGB(pal.brass, 8), 'brass', bone, 'bell_chime');
              stamp(x, 46, z, shadeRGB(pal.brassBright, 4), 'brass', bone, 'bell_chime');
            }
          } else {
            const tone = isCrest ? pal.crimson : (Math.abs(Math.round(ang * 10)) % 2 === 0 ? pal.ebony : pal.crimsonDark);
            stamp(x, y, z, shadeRGB(tone, j), isCrest ? 'silk' : 'fabric', bone, 'accordion_pleat');
          }
        }
      }
    }

    // Matching tiefling bellchime garter ribbons on shin.L / shin.R for outer_bottom rig contract
    const shinBone = `shin.${side}`;
    const shinReg = isL ? 'SHIN_L' : 'SHIN_R';
    const scx = isL ? -12.0 : 11.0;
    const scz = -1.5;
    for (let y = 39; y <= 43; y += 1) {
      const rxIn = 6.8;
      const rzIn = 8.4;
      const rxOut = rxIn + 1.5;
      const rzOut = rzIn + 1.5;
      for (let x = Math.floor(scx - rxOut - 1); x <= Math.ceil(scx + rxOut + 1); x += 1) {
        for (let z = Math.floor(scz - rzOut - 1); z <= Math.ceil(scz + rzOut + 1); z += 1) {
          const dx = x - scx;
          const dz = z - scz;
          if (roundedBox(dx, dz, rxOut, rzOut) > 1.0) continue;
          if (roundedBox(dx, dz, rxIn, rzIn) < 1.0) continue;
          const isBell = y === 41 && (isL ? dx < -rxIn + 0.5 : dx > rxIn - 0.5) && Math.abs(dz) <= 1.2;
          const isRim = y === 39 || y === 43;
          stamp(
            x, y, z,
            shadeRGB(isBell ? pal.brassBright : (isRim ? pal.ebony : pal.crimson), weaveJitter(x, y, z)),
            isBell ? 'brass' : (isRim ? 'fabric' : 'silk'),
            shinBone,
            shinReg,
          );
        }
      }
    }
  }

  return [...out.values()];
}

function buildWearable(pal) {
  const all = collectPleatVoxels(pal);
  const byBone = new Map();
  for (const v of all) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }
  return {
    id: BELL_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOX,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function toGrid(wearable, lodLevel) {
  let x0 = Infinity; let x1 = -Infinity;
  let y0 = Infinity; let y1 = -Infinity;
  let z0 = Infinity; let z1 = -Infinity;
  const keep = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (v.y & 1)) continue;
      if (v.x < x0) x0 = v.x;
      if (v.x > x1) x1 = v.x;
      if (v.y < y0) y0 = v.y;
      if (v.y > y1) y1 = v.y;
      if (v.z < z0) z0 = v.z;
      if (v.z > z1) z1 = v.z;
      keep.push(v);
    }
  }
  const g = new VoxelCraftGrid(
    Math.max(1, x1 - x0 + 1),
    Math.max(1, y1 - y0 + 1),
    Math.max(1, z1 - z0 + 1),
    { voxelSizeMeters: VOX, materialKeys: MAT_LIST },
  );
  for (const v of keep) {
    g.set(v.x - x0, v.y - y0, v.z - z0, v.color, MAT_CODE[v.material] || 1);
  }
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(dp.primary, 0x871d33);
  const ebony = normalizeHexNumber(dp.secondary, 0x221923);
  const brass = normalizeHexNumber(dp.accent, 0xd8ab46);

  const pal = {
    crimson,
    crimsonDark: shadeRGB(crimson, -26),
    ebony,
    brass,
    brassBright: shadeRGB(brass, 22),
  };
  const dyePalette = {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(ebony),
    accent: hexNumberToString(brass),
  };

  const wearable = buildWearable(pal);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = toGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(BELL_ID, grid, {
    lodLevel,
    id: BELL_ID,
    entryId: BELL_ID,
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
    materialKeys: MAT_LIST,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
