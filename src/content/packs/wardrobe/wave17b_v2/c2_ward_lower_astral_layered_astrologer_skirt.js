/**
 * @file src/content/packs/wardrobe/wave17b_v2/c2_ward_lower_astral_layered_astrologer_skirt.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Starfall Star-Chart Layered Ceremonial Astrologer Skirt.
 * Regal two-tier midnight-indigo scalloped overskirt draped over a long sapphire inner skirt
 * with brass astrolabe arcs and glowing constellation star points.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const ASTRAL_ID = 'c2_ward_lower_astral_layered_astrologer_skirt';
const SCALE = 0.01;
const MATS = Object.freeze(['silk', 'brass', 'emissive_rune']);
const MAT_IDS = Object.freeze({ silk: 1, brass: 2, emissive_rune: 3 });

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ASTRAL_ID,
  entryId: ASTRAL_ID,
  label: 'Starfall Star-Chart Layered Ceremonial Astrologer Skirt',
  labelZh: '星陨星图叠层占星师礼裙',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: SCALE,
  materialId: 'silk',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  occludesBodyRegions: Object.freeze([]),
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixRgb(hex, factor) {
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * factor)));
  return (r << 16) | (g << 8) | b;
}

function starMod(x, y, z) {
  return 0.90 + ((((x >> 1) * 19 + (y >> 1) * 7 + (z >> 1) * 31) & 15) / 80);
}

function astroShell(dx, dz, rx, rz) {
  return Math.pow(Math.abs(dx / rx), 3.8) + Math.pow(Math.abs(dz / rz), 3.8);
}

function generateAstralVoxels(c) {
  const map = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const k = `${x},${y},${z}`;
    const canonicalRegion = bone === 'pelvis' ? 'PELVIS'
      : bone === 'thigh.L' ? 'THIGH_L'
      : bone === 'thigh.R' ? 'THIGH_R'
      : bone === 'shin.L' ? 'SHIN_L'
      : bone === 'shin.R' ? 'SHIN_R'
      : region;
    if (!map.has(k)) map.set(k, { x, y, z, color: color & 0xffffff, material, bone, region: canonicalRegion });
  };

  const cx = -0.5;
  const pcz = -1.0;

  // Ornate astrolabe pelvis belt (y = 93..99)
  for (let y = 93; y <= 99; y += 1) {
    for (let x = -24; x <= 23; x += 1) {
      for (let z = -17; z <= 15; z += 1) {
        const dx = x - cx;
        const dz = z - pcz;
        const rxO = 22.6;
        const rzO = 15.0;
        if (astroShell(dx, dz, rxO, rzO) > 1.0) continue;
        if (astroShell(dx, dz, rxO - 2.0, rzO - 2.0) < 1.0) continue;
        const m = starMod(x, y, z);
        const isBeltRing = y >= 97 || y === 93 || (dz > 12 && Math.abs(dx) <= 3);
        const isStarGem = dz > 13 && Math.abs(dx) <= 1 && y >= 94 && y <= 96;
        if (isStarGem) {
          plot(x, y, z, mixRgb(c.starlight, m), 'emissive_rune', 'pelvis', 'belt_gem');
        } else if (isBeltRing) {
          plot(x, y, z, mixRgb(c.gold, m), 'brass', 'pelvis', 'astrolabe_belt');
        } else {
          plot(x, y, z, mixRgb(c.indigo, m), 'silk', 'pelvis', 'waist_band');
        }
      }
    }
  }

  // Flared waist yoke bridge (y = 88..92) joining belt to skirt top while clearing thigh swing in step pose
  for (let y = 88; y <= 92; y += 1) {
    const f = (92 - y) / 4;
    const rxO = 22.8 + f * 1.8;
    const rzO = 15.2 + f * 2.2;
    for (let x = -26; x <= 25; x += 1) {
      for (let z = -20; z <= 18; z += 1) {
        const dx = x - cx;
        const dz = z - pcz;
        if (astroShell(dx, dz, rxO, rzO) > 1.0) continue;
        if (astroShell(dx, dz, rxO - 2.0, rzO - 2.0) < 1.0) continue;
        const m = starMod(x, y, z);
        plot(x, y, z, mixRgb(y === 88 ? c.sapphire : c.indigo, m), 'silk', 'pelvis', 'waist_yoke');
      }
    }
  }

  // Two-tier articulated split astrologer skirt
  for (const side of ['L', 'R']) {
    const isLeft = side === 'L';
    const xMin = isLeft ? -32 : 0;
    const xMax = isLeft ? -1 : 31;

    // Inner sapphire skirt (y = 36..88)
    for (let y = 36; y <= 88; y += 1) {
      const u = (88 - y) / 52;
      const bone = y >= 45 ? `thigh.${side}` : `shin.${side}`;
      const cz = y >= 45 ? -1.0 : -2.2;
      const rxO = 22.6 + u * 3.6;
      const rzO = 15.0 + u * 2.4;

      for (let x = xMin; x <= xMax; x += 1) {
        for (let z = Math.floor(cz - rzO - 1); z <= Math.ceil(cz + rzO + 1); z += 1) {
          const dx = x - cx;
          const dz = z - cz;
          if (astroShell(dx, dz, rxO, rzO) > 1.0) continue;
          if (astroShell(dx, dz, rxO - 2.0, rzO - 2.0) < 1.0) continue;
          if (y >= 82 && z >= 4 && z <= 10 && Math.abs(x + 0.5) <= 3.5) continue;

          // Subtle lateral slit below y=68
          const isOuter = Math.abs(dx) > rxO * 0.72;
          if (y <= 68 && isOuter && Math.abs(dz) < 3.4) continue;

          const m = starMod(x, y, z);
          const isHemGold = y <= 38 || (y <= 68 && isOuter && Math.abs(dz) < 4.6);
          const isStarDot = ((Math.abs(x * 7 + y * 13) % 41) === 0) && y < 60 && y > 39;
          if (isStarDot) {
            plot(x, y, z, mixRgb(c.starlight, m), 'emissive_rune', bone, 'inner_star');
          } else if (isHemGold) {
            plot(x, y, z, mixRgb(c.gold, m), 'brass', bone, 'inner_trim');
          } else {
            plot(x, y, z, mixRgb(c.sapphire, m), 'silk', bone, 'inner_skirt');
          }
        }
      }
    }

    // Dramatic scalloped midnight-indigo overskirt (y = 58..88) wrapping just outside inner tier
    for (let y = 58; y <= 88; y += 1) {
      const u = (88 - y) / 30;
      const bone = `thigh.${side}`;
      const rxO = 24.6 + u * 3.4;
      const rzO = 16.8 + u * 2.2;

      for (let x = xMin; x <= xMax; x += 1) {
        for (let z = Math.floor(pcz - rzO - 1); z <= Math.ceil(pcz + rzO + 1); z += 1) {
          const dx = x - cx;
          const dz = z - pcz;
          if (astroShell(dx, dz, rxO, rzO) > 1.0) continue;
          if (astroShell(dx, dz, rxO - 2.0, rzO - 2.0) < 1.0) continue;

          const ang = Math.atan2(dz, dx);
          const scallop = 55 + Math.round((Math.sin(ang * 5) + 1) * 3.0);
          if (y < scallop) continue;

          const m = starMod(x, y, z);
          const isBorder = y <= scallop + 1;
          const isConstellation = !isBorder && ((Math.abs(x * 11 + y * 5) % 47) === 0) && y > 62 && y < 84;
          if (isConstellation) {
            plot(x, y, z, mixRgb(c.starlight, m), 'emissive_rune', bone, 'constellation');
          } else if (isBorder) {
            plot(x, y, z, mixRgb(c.gold, m), 'brass', bone, 'overskirt_trim');
          } else {
            plot(x, y, z, mixRgb(y % 6 < 2 ? c.indigoDeep : c.indigo, m), 'silk', bone, 'overskirt');
          }
        }
      }
    }

    // Bridge connector linking overskirt directly to inner skirt waistband at y=88
    for (let x = isLeft ? -25 : 0; x <= (isLeft ? -1 : 24); x += 1) {
      if (Math.abs(x + 0.5) < 21.5) continue;
      plot(x, 88, pcz, mixRgb(c.gold, 1.0), 'brass', `thigh.${side}`, 'tier_bridge');
    }
  }

  return [...map.values()];
}

function makeWearable(c) {
  const voxels = generateAstralVoxels(c);
  const buckets = new Map();
  for (const v of voxels) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  return {
    id: ASTRAL_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: SCALE,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...buckets.entries()].map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function compileGrid(wearable, lodLevel) {
  let minX = Infinity; let maxX = -Infinity;
  let minY = Infinity; let maxY = -Infinity;
  let minZ = Infinity; let maxZ = -Infinity;
  const rows = [];
  for (const part of wearable.wearableParts) {
    for (const v of part.voxels) {
      if (lodLevel >= 1 && (v.y & 1)) continue;
      if (v.x < minX) minX = v.x;
      if (v.x > maxX) maxX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
      if (v.z < minZ) minZ = v.z;
      if (v.z > maxZ) maxZ = v.z;
      rows.push(v);
    }
  }
  const grid = new VoxelCraftGrid(
    Math.max(1, maxX - minX + 1),
    Math.max(1, maxY - minY + 1),
    Math.max(1, maxZ - minZ + 1),
    { voxelSizeMeters: SCALE, materialKeys: MATS },
  );
  for (const v of rows) {
    grid.set(v.x - minX, v.y - minY, v.z - minZ, v.color, MAT_IDS[v.material] || 1);
  }
  grid.pruneFloatingVoxels();
  return grid;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x1a2648);
  const sapphire = normalizeHexNumber(s.secondary, 0x2f5190);
  const gold = normalizeHexNumber(s.accent ?? s.metal, 0xe6c15c);

  const c = {
    indigo,
    indigoDeep: mixRgb(indigo, 0.78),
    sapphire,
    gold,
    starlight: 0xffe99a,
  };
  const dyePalette = {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(sapphire),
    accent: hexNumberToString(gold),
  };

  const wearable = makeWearable(c);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
  const grid = compileGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(ASTRAL_ID, grid, {
    lodLevel,
    id: ASTRAL_ID,
    entryId: ASTRAL_ID,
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
    materialKeys: MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
