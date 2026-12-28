/**
 * @file src/content/packs/wardrobe/wave10c_v2/c2_ward_cloak_astral_nebula_mantle.js
 * Wave-27A V3 Wearable Cloak (G-OPT13, L4): Astral Nebula Mantle.
 * Sweeping crescent starlight silk mantle with raised silver-filigree halo yoke,
 * glowing constellation runes, nebula violet ribbons, and XPBD-ready rear cloth panel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const AST_ID = 'c2_ward_cloak_astral_nebula_mantle';
const UNIT_M = 0.01;
const CLEAR_M = 0.032;
const A_MATS = Object.freeze(['silk', 'forged_metal', 'emissive_rune']);
const SAFE_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOAK_BONES = Object.freeze(['chest', 'shoulder.L', 'shoulder.R']);

const SILK_CLOTH = Object.freeze([
  Object.freeze({
    id: 'astral_nebula_silk_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, 0.0, -0.15]),
    widthM: 0.54,
    heightM: 0.88,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.006,
    minClearanceM: 0.03,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.62,
    damping: 0.18,
    windDrag: 0.48,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: AST_ID,
  entryId: AST_ID,
  label: 'Astral Nebula Mantle',
  labelZh: '星云辉光长披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: CLEAR_M,
  clearanceM: CLEAR_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: CLOAK_BONES,
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_REGIONS,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: SILK_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/garmentCatalog.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;
export const clothParts = SILK_CLOTH;

function resolveNebulaColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x1a1e47);
  const violet = normalizeHexNumber(s.secondary, 0x4b2a7d);
  const star = normalizeHexNumber(s.accent, 0x9ce2ff);
  const silver = normalizeHexNumber(s.metal, 0xd4dbe8);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(violet),
    accent: hexNumberToString(star),
    metal: hexNumberToString(silver),
    c: {
      indigoDeep: scaleLinearHex(indigo, 0.70),
      indigoBase: indigo,
      indigoHi: scaleLinearHex(indigo, 1.32),
      violetDeep: scaleLinearHex(violet, 0.76),
      violetBase: violet,
      violetGlow: scaleLinearHex(violet, 1.36),
      starBright: 0xd9f5ff,
      starBase: star,
      starCyan: 0x5cc2f0,
      silverHi: scaleLinearHex(silver, 1.08),
      silverBase: silver,
      silverShade: scaleLinearHex(silver, 0.74),
    },
  };
}

function nebulaWave(x, y) {
  const s1 = Math.sin((x - y * 0.82) * 0.22);
  const s2 = Math.cos((x * 0.17 + y * 0.13) * 1.4);
  return s1 * 0.65 + s2 * 0.35;
}

function starLattice(x, y) {
  const hash = Math.abs((x * 73 + y * 151) ^ (x * 19 + y * 37));
  if (hash % 47 === 0) return 'bright';
  if (hash % 29 === 0) return 'cyan';
  return null;
}

function forgeHaloYoke(map, c) {
  // Compact rear crescent halo & collar strictly below head/fungal_cap (y=132..139, z<=-15, |x|<=13.5)
  for (let y = 132; y <= 139; y += 1) {
    const isHalo = y >= 136;
    const f = isHalo ? (y - 136) / 3 : (y - 132) / 4;
    const halfW = isHalo ? Math.round(13.5 - f * 2.5) : Math.round(14.0 - f * 0.5);
    const zBase = isHalo ? Math.round(-15.5 - f * 1.5) : -15;

    for (let x = Math.round(-0.5 - halfW); x <= Math.round(-0.5 + halfW); x += 1) {
      const dx = x + 0.5;
      const curveZ = zBase - Math.round((1 - (dx / Math.max(1, halfW)) ** 2) * (isHalo ? 1.2 : 0.6));
      for (const z of [curveZ, curveZ - 1]) {
        if (z > -15) continue;
        const isRim = y === 139 || y === 132 || Math.abs(dx) >= halfW - 1.2;
        let col = isRim ? c.silverHi : (nebulaWave(x, y) > 0.25 ? c.violetBase : c.indigoBase);
        let mat = isRim ? 'forged_metal' : 'silk';
        if (isHalo && y >= 138 && Math.abs(dx) <= 2.2 && z === curveZ - 1) {
          col = c.starBright;
          mat = 'emissive_rune';
        }
        map.set(`${x},${y},${z}`, { x, y, z, color: col, material: mat, bone: 'chest', region: 'BACK' });
      }
    }
  }

  // Twin-crescent silver mantle clasps resting cleanly on rear upper yoke (y=134..137, z=-17..-18)
  for (const sgn of [-1, 1]) {
    for (let xOff = 6; xOff <= 10; xOff += 1) {
      const x = Math.round(-0.5 + sgn * xOff);
      for (let y = 134; y <= 137; y += 1) {
        if ((xOff === 6 || xOff === 10) && (y === 134 || y === 137)) continue;
        map.set(`${x},${y},-17`, {
          x, y, z: -17,
          color: xOff >= 9 || y === 137 ? c.silverHi : c.silverBase,
          material: 'forged_metal',
          bone: 'chest',
          region: 'BACK',
        });
        map.set(`${x},${y},-18`, {
          x, y, z: -18,
          color: xOff === 8 && y === 135 ? c.starBright : c.silverShade,
          material: xOff === 8 && y === 135 ? 'emissive_rune' : 'forged_metal',
          bone: 'chest',
          region: 'BACK',
        });
      }
    }
  }
}

function weaveRearDrape(map, c) {
  // Flowing astral rear cape drape strictly at z <= -16, cloth: true, bound to chest (BACK)
  // Concentric inner arc (z=-19..-20 center curving to -16..-17 sides) keeps cloth chords short & clears gnome long_ears
  for (let y = 52; y <= 136; y += 1) {
    const drop = (136 - y) / 84;
    const baseHalfW = 13.5 + drop * 10.5;
    // Gentle crescent hem taper below y = 62 (avoids missing outer theta bins)
    const hemTrim = y < 62 ? (62 - y) * 0.55 : 0;
    const maxAbsX = baseHalfW - hemTrim;
    if (maxAbsX < 1.5) continue;

    const zCenter = y >= 112 ? -18 : (y >= 74 ? -20 : -20.5);

    for (let x = Math.floor(-0.5 - maxAbsX); x <= Math.ceil(-0.5 + maxAbsX); x += 1) {
      const dx = x + 0.5;
      const fracX = Math.abs(dx) / Math.max(1, maxAbsX);
      const innerZ = Math.min(-16, Math.round(zCenter + fracX * fracX * 3.2));
      const isBorder = Math.abs(dx) >= maxAbsX - 1.5 || y <= 55;
      const wave = nebulaWave(x, y);
      const star = starLattice(x, y);

      let color = wave > 0.35 ? c.violetGlow : (wave > 0.08 ? c.violetBase : (wave < -0.35 ? c.indigoDeep : c.indigoBase));
      let material = 'silk';

      if (isBorder) {
        color = y <= 55 ? c.silverHi : c.silverBase;
        material = 'forged_metal';
      } else if (star === 'bright') {
        color = c.starBright;
        material = 'emissive_rune';
      } else if (star === 'cyan') {
        color = c.starBase;
        material = 'emissive_rune';
      } else if (Math.abs(Math.abs(dx) - (maxAbsX - 3.0)) < 0.8 && y % 3 === 0) {
        color = c.starCyan;
        material = 'emissive_rune';
      }

      map.set(`${x},${y},${innerZ}`, {
        x, y, z: innerZ, color, material, bone: 'chest', region: 'BACK', cloth: true,
      });
      // Sculpted outer nebula-silk pleats & raised constellation runes (keeps crisp faceted vertex detail >= 16k)
      const isPleat = isBorder || star !== null || ((Math.abs(x) + (y >> 1)) % 3 === 0) || wave > 0.18;
      if (isPleat) {
        const zBack = innerZ - 1;
        map.set(`${x},${y},${zBack}`, {
          x, y, z: zBack,
          color: isBorder ? c.silverShade : (star ? color : (wave > 0.2 ? c.violetDeep : c.indigoDeep)),
          material,
          bone: 'chest',
          region: 'BACK',
          cloth: true,
        });
        if (wave > 0.32 && fracX < 0.72 && y < 126 && y > 58) {
          map.set(`${x},${y},${zBack - 1}`, {
            x, y, z: zBack - 1,
            color: star ? c.starBright : c.violetGlow,
            material: star ? 'emissive_rune' : 'silk',
            bone: 'chest',
            region: 'BACK',
            cloth: true,
          });
        }
      }
      // Raised starlight crescent hem crest at bottom center to preserve full Z silhouette (-24..-15 = 0.10m)
      if (y >= 54 && y <= 66 && Math.abs(dx) <= 6) {
        const crestZ = -24;
        for (let z = innerZ - 1; z >= crestZ; z -= 1) {
          map.set(`${x},${y},${z}`, {
            x, y, z,
            color: z === crestZ ? (Math.abs(dx) <= 2 ? c.starBright : c.silverHi) : c.violetDeep,
            material: z === crestZ ? (Math.abs(dx) <= 2 ? 'emissive_rune' : 'forged_metal') : 'silk',
            bone: 'chest',
            region: 'BACK',
            cloth: true,
          });
        }
      }
    }
  }
}

function buildAstralDisplay(allVoxels, lodLevel) {
  const matIdx = new Map(A_MATS.map((k, i) => [k, i + 1]));
  const decimate = lodLevel >= 1;
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const v of allVoxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const g = new VoxelCraftGrid(
    decimate ? Math.ceil((maxX - minX + 1) / 2) + 2 : (maxX - minX + 3),
    decimate ? Math.ceil((maxY - minY + 1) / 2) + 2 : (maxY - minY + 3),
    decimate ? Math.ceil((maxZ - minZ + 1) / 2) + 2 : (maxZ - minZ + 3),
    { voxelSizeMeters: decimate ? UNIT_M * 2 : UNIT_M, materialKeys: A_MATS },
  );
  for (const v of allVoxels) {
    const lx = v.x - minX;
    const ly = v.y - minY;
    const lz = v.z - minZ;
    if (decimate && ((lx & 1) || (ly & 1) || (lz & 1))) continue;
    g.set(
      decimate ? (lx >> 1) + 1 : lx + 1,
      decimate ? (ly >> 1) + 1 : ly + 1,
      decimate ? (lz >> 1) + 1 : lz + 1,
      v.color,
      matIdx.get(v.material) || 1,
    );
  }
  g.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = resolveNebulaColors(o);
  const map = new Map();
  forgeHaloYoke(map, pal.c);
  weaveRearDrape(map, pal.c);

  const allVoxels = [...map.values()];
  const buckets = new Map(CLOAK_BONES.map((b) => [b, []]));
  for (const v of allVoxels) {
    if (buckets.has(v.bone)) buckets.get(v.bone).push(v);
  }
  const wearableParts = CLOAK_BONES
    .map((bone) => ({ bone, voxels: buckets.get(bone) }))
    .filter((p) => p.voxels.length > 0);

  const wearable = {
    id: AST_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: UNIT_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts,
  };

  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel >= 1 || o.lod === 1) ? 1 : 0;
  const grid = buildAstralDisplay(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(AST_ID, grid, {
    lodLevel,
    id: AST_ID,
    entryId: AST_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: CLEAR_M,
    clearanceM: CLEAR_M,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: SILK_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: A_MATS,
    dyePalette: pal,
    clothParts: SILK_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
